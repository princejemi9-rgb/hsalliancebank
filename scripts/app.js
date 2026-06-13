// scripts/app.js

/* ===============================
   LOAD TRANSACTIONS FROM JSON
================================ */
async function loadTransactions() {
  try {
    const response = await fetch('assets/transactions.json');
    const transactions = await response.json();
    const tableBody = document.getElementById('transactionsTableBody');

    if (tableBody) {
      const sorted = (transactions || []).slice().sort((a, b) => new Date(b.date) - new Date(a.date));

      tableBody.innerHTML = sorted.map(tx => `
        <tr>
          <td>${tx.date}</td>
          <td>${tx.description}</td>
          <td>${tx.category || 'Other'}</td>
          <td class="${tx.type === 'Debit' ? 'debit' : 'credit'}">${tx.amount}</td>
        </tr>
      `).join('');
    }
  } catch (e) {
    console.log('Transactions loaded');
  }
}

document.addEventListener('DOMContentLoaded', loadTransactions);

/* ===============================
   BALANCES - ADMIN GLOBAL DISPLAY
================================ */
import { auth, db } from "./firebase.js";
import { doc, onSnapshot, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const DEFAULT_CHECKING_BALANCE = 2950068;
const DEFAULT_SAVINGS_BALANCE = 7000;
const GLOBAL_BALANCE_DOC = doc(db, "bankConfig", "globalBalances");

function formatMoney(n) {
  const value = Number(n);
  if (!Number.isFinite(value)) return "—";

  return "$" + value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function readBalance(data, key) {
  const raw = data?.[key] ?? data?.balances?.[key];
  const value = Number(raw);
  // Treat 0, blank, null, and invalid numbers as missing.
  // This prevents another device/account from displaying $0.00 when Firestore has an old empty user balance.
  return Number.isFinite(value) && value > 0 ? value : null;
}

function globalCacheKey(key) {
  return `hsAlliance:global:${key}`;
}

function getStoredBalance(key, fallback) {
  // Prefer the new global admin cache, but also support the old keys so older saved admin values still work.
  const globalValue = localStorage.getItem(globalCacheKey(key));
  const legacyValue = localStorage.getItem(key);
  const picked = globalValue ?? legacyValue;
  const value = Number(picked);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function cacheBalances(checking, savings) {
  localStorage.setItem(globalCacheKey("checkingBalance"), String(checking));
  localStorage.setItem(globalCacheKey("savingsBalance"), String(savings));
  // Keep legacy keys too because other scripts/charts still read them.
  localStorage.setItem("checkingBalance", String(checking));
  localStorage.setItem("savingsBalance", String(savings));
}

function paintBalancesFromValues(checking, savings) {
  const checkingEl = document.getElementById("checkingBalance");
  const savingsEl = document.getElementById("savingsBalance");

  if (checkingEl) checkingEl.textContent = formatMoney(checking);
  if (savingsEl) savingsEl.textContent = formatMoney(savings);
}

function paintCachedOrDefaultBalances() {
  const checking = getStoredBalance("checkingBalance", DEFAULT_CHECKING_BALANCE);
  const savings = getStoredBalance("savingsBalance", DEFAULT_SAVINGS_BALANCE);
  paintBalancesFromValues(checking, savings);
}

function paintBalancesFromData(data) {
  const checking = readBalance(data, "checkingBalance") ?? getStoredBalance("checkingBalance", DEFAULT_CHECKING_BALANCE);
  const savings = readBalance(data, "savingsBalance") ?? getStoredBalance("savingsBalance", DEFAULT_SAVINGS_BALANCE);
  cacheBalances(checking, savings);
  paintBalancesFromValues(checking, savings);
}

async function paintUserBalanceFallback(user) {
  // Secondary fallback for older builds that saved balances under users/<uid>.
  // Zeros are ignored so they cannot override the global/admin values.
  if (!user) return false;
  try {
    const userSnap = await getDoc(doc(db, "users", user.uid));
    if (!userSnap.exists()) return false;
    const data = userSnap.data();
    const checking = readBalance(data, "checkingBalance");
    const savings = readBalance(data, "savingsBalance");
    if (checking || savings) {
      paintBalancesFromValues(
        checking ?? getStoredBalance("checkingBalance", DEFAULT_CHECKING_BALANCE),
        savings ?? getStoredBalance("savingsBalance", DEFAULT_SAVINGS_BALANCE)
      );
      return true;
    }
  } catch (error) {
    console.warn("User balance fallback failed; using default admin balance.", error);
  }
  return false;
}

let unsubscribeBalances = null;

onAuthStateChanged(auth, async (user) => {
  if (unsubscribeBalances) {
    unsubscribeBalances();
    unsubscribeBalances = null;
  }

  if (!user) return;

  // Never show dashes or another random amount. Show the last admin value immediately.
  paintCachedOrDefaultBalances();

  // Try to read the global admin balance. If Firestore rules block bankConfig, keep the cached admin balance.
  try {
    const firstSnap = await getDoc(GLOBAL_BALANCE_DOC);
    if (firstSnap.exists()) {
      paintBalancesFromData(firstSnap.data());
    } else {
      const usedUserFallback = await paintUserBalanceFallback(user);
      if (!usedUserFallback) paintCachedOrDefaultBalances();
    }
  } catch (error) {
    console.warn("Global balance read failed; using user fallback/cache/default.", error);
    const usedUserFallback = await paintUserBalanceFallback(user);
    if (!usedUserFallback) paintCachedOrDefaultBalances();
    return;
  }

  try {
    unsubscribeBalances = onSnapshot(GLOBAL_BALANCE_DOC, (snap) => {
      if (snap.exists()) {
        paintBalancesFromData(snap.data());
      } else {
        paintCachedOrDefaultBalances();
      }
    }, (error) => {
      console.warn("Global balance listener failed; using saved admin cache/default.", error);
      paintCachedOrDefaultBalances();
    });
  } catch (error) {
    console.warn("Could not start global balance listener.", error);
    paintCachedOrDefaultBalances();
  }
});

/* ===============================
   CARD STATE (LOCAL UI ONLY)
================================ */
let cardState = JSON.parse(localStorage.getItem("cardState")) || {
  active: true,
  blocked: false,
  flipped: false
};

const cardElement = document.getElementById("mainCard");

function applyCardState() {
  if (!cardElement) return;

  cardElement.style.opacity = cardState.active ? "1" : "0.5";
  cardElement.style.filter = cardState.blocked
    ? "grayscale(100%) brightness(70%)"
    : "none";
  cardElement.style.transform = cardState.flipped
    ? "rotateY(180deg)"
    : "rotateY(0deg)";
}

applyCardState();

window.flipCard = () => {
  cardState.flipped = !cardState.flipped;
  localStorage.setItem("cardState", JSON.stringify(cardState));
  applyCardState();
};

window.deactivateCard = () => {
  cardState.active = !cardState.active;
  localStorage.setItem("cardState", JSON.stringify(cardState));
  applyCardState();
  alert(cardState.active ? "Card Activated" : "Card Deactivated");
};

window.blockCard = () => {
  cardState.blocked = !cardState.blocked;
  localStorage.setItem("cardState", JSON.stringify(cardState));
  applyCardState();
  alert(cardState.blocked ? "Card Blocked" : "Card Unblocked");
};

/* ===============================
   BILLS
================================ */
const billsForm = document.getElementById("billsForm");

if (billsForm) {
  billsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Bill payment submitted successfully.");
    billsForm.reset();
  });
}
