import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Change this to YOUR admin email.
const ADMIN_EMAIL = "princejemi9@gmail.com";
let currentUser = null;

function setLockedError(msg) {
  const el = document.getElementById("adminLock");
  if (!el) return;
  el.style.display = "block";
  el.textContent = msg;
}

function numberFromInput(id, fallback = 0) {
  const el = document.getElementById(id);
  const value = Number(el?.value);
  return Number.isFinite(value) ? value : fallback;
}

const GLOBAL_BALANCE_DOC = doc(db, 'bankConfig', 'globalBalances');

function globalCacheKey(key) {
  return `hsAlliance:global:${key}`;
}

function applyThemeToPage(value) {
  const isOn = String(value).toLowerCase() === "on" || String(value).toLowerCase() === "dark";
  const root = document.documentElement;

  if (isOn) {
    document.documentElement.classList.add("dark-mode");
    if (!document.getElementById("dark-mode-style")) {
      const link = document.createElement("link");
      link.id = "dark-mode-style";
      link.rel = "stylesheet";
      link.href = "styles/dark-mode.css";
      document.head.appendChild(link);
    }
    root.style.background = "#001b4d";
    document.body.style.background = "#0b1437";
    document.body.style.color = "#fff";
    root.classList.add("dark-mode");
  } else {
    root.style.background = "";
    document.body.style.background = "";
    document.body.style.color = "";
    root.classList.remove("dark-mode");
    const existing = document.getElementById("dark-mode-style");
    if (existing) existing.remove();
  }
}

async function saveAdminChanges() {
  if (!currentUser) throw new Error("No authenticated admin user.");

  const firstNameEl = document.getElementById("userFirstName");
  const currencySelect = document.getElementById("adminCurrencySelect");
  const themeSelect = document.getElementById("adminThemeSelect");
  const darkModeSelect = document.getElementById("adminDarkModeEnabled");

  const checkingBalance = numberFromInput("adminCheckingAmountOverride", 2950068);
  const savingsBalance = numberFromInput("adminSavingsAmount", 7000);
  const firstName = String(firstNameEl?.value || "Chala").trim();
  const theme = String(themeSelect?.value || "light");
  const darkMode = String(darkModeSelect?.value || (theme === "dark" ? "on" : "off"));
  const currency = String(currencySelect?.value || "USD");

  const payload = {
    firstName,
    dashboardFirstName: firstName,
    accountName: `${firstName} Sunan`.trim(),
    checkingBalance,
    savingsBalance,
    balances: {
      checkingBalance,
      savingsBalance
    },
    preferredCurrency: currency,
    theme,
    darkMode,
    updatedAt: new Date().toISOString()
  };

  // Save balances globally so every login account on this browser sees the same admin-controlled amount.
  // Firestore bankConfig is attempted, but localStorage is also kept as a reliable UI fallback.
  try {
    await setDoc(GLOBAL_BALANCE_DOC, {
      checkingBalance,
      savingsBalance,
      balances: { checkingBalance, savingsBalance },
      scope: "global",
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.warn("Could not save global bankConfig balance. The local admin cache will still be used.", error);
  }

  // Keep admin profile preferences on the admin user for compatibility with existing profile code.
  await setDoc(doc(db, "users", currentUser.uid), payload, { merge: true });

  // LocalStorage is now only a UI fallback, not the source of truth.
  localStorage.setItem("dashboardFirstName", firstName);
  localStorage.setItem("accountName", payload.accountName);
  localStorage.setItem("preferredCurrency", currency);
  localStorage.setItem("theme", theme);
  localStorage.setItem("darkMode", darkMode);
  // Cache the same global balances for immediate display before Firestore responds.
  localStorage.removeItem("checkingBalance");
  localStorage.removeItem("savingsBalance");
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('hsAlliance:') && !key.startsWith('hsAlliance:global:')) {
      localStorage.removeItem(key);
    }
  }
  localStorage.setItem(globalCacheKey("checkingBalance"), String(checkingBalance));
  localStorage.setItem(globalCacheKey("savingsBalance"), String(savingsBalance));
  // Keep legacy keys because dashboard charts and older code still read them.
  localStorage.setItem("checkingBalance", String(checkingBalance));
  localStorage.setItem("savingsBalance", String(savingsBalance));
  localStorage.setItem("fullName", payload.accountName);

  applyThemeToPage(darkMode);
}

async function prefillAdminForm(user) {
  let globalData = {};
  try {
    const globalSnap = await getDoc(GLOBAL_BALANCE_DOC);
    globalData = globalSnap.exists() ? globalSnap.data() : {};
  } catch (error) {
    console.warn("Could not read global bankConfig balance. Falling back to local/admin user data.", error);
  }

  const userSnap = await getDoc(doc(db, "users", user.uid));
  const userData = userSnap.exists() ? userSnap.data() : {};
  const data = { ...userData, ...globalData };

  const firstNameEl = document.getElementById("userFirstName");
  const savingsEl = document.getElementById("adminSavingsAmount");
  const checkingEl = document.getElementById("adminCheckingAmountOverride");
  const currencyEl = document.getElementById("adminCurrencySelect");
  const themeEl = document.getElementById("adminThemeSelect");
  const darkModeEl = document.getElementById("adminDarkModeEnabled");

  const checking = data?.checkingBalance ?? data?.balances?.checkingBalance ?? localStorage.getItem(globalCacheKey("checkingBalance")) ?? localStorage.getItem("checkingBalance") ?? 2950068;
  const savings = data?.savingsBalance ?? data?.balances?.savingsBalance ?? localStorage.getItem(globalCacheKey("savingsBalance")) ?? localStorage.getItem("savingsBalance") ?? 7000;

  if (firstNameEl) firstNameEl.value = data?.firstName || data?.dashboardFirstName || localStorage.getItem("dashboardFirstName") || "Chala";
  if (checkingEl) checkingEl.value = Number(checking);
  if (savingsEl) savingsEl.value = Number(savings);
  if (currencyEl) currencyEl.value = data?.preferredCurrency || localStorage.getItem("preferredCurrency") || "USD";
  if (themeEl) themeEl.value = data?.theme || localStorage.getItem("theme") || "light";
  if (darkModeEl) darkModeEl.value = data?.darkMode || localStorage.getItem("darkMode") || "off";
}

onAuthStateChanged(auth, async (user) => {
  const email = user?.email || "";

  if (!ADMIN_EMAIL) {
    setLockedError("Admin email not configured. Set ADMIN_EMAIL in scripts/admin.js.");
    return;
  }

  if (!user || email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    setLockedError("Access denied. Admin only.");
    const form = document.getElementById("adminForm");
    if (form) form.style.display = "none";
    return;
  }

  currentUser = user;
  await prefillAdminForm(user);
});

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("adminForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await saveAdminChanges();
      alert("Admin changes saved to Firestore.");
    } catch (error) {
      console.error(error);
      alert("Could not save admin changes. Check console/Firebase rules.");
    }
  });

  const bankApplyBtn = document.getElementById("adminApplyBankPrefs");
  if (bankApplyBtn) {
    bankApplyBtn.addEventListener("click", async () => {
      try {
        await saveAdminChanges();
        alert("Bank controls saved to Firestore.");
      } catch (error) {
        console.error(error);
        alert("Could not save bank controls. Check console/Firebase rules.");
      }
    });
  }
});
