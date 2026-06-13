// account-ui.js
// Centralized account-name display. Firestore is the source of truth;
// localStorage is only a quick UI cache so pages do not show "Customer" first.

import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const DEFAULT_ACCOUNT_NAME = "Chala Sunan";

function cleanName(value) {
  const name = String(value || "").trim();
  if (!name || name.toLowerCase() === "customer") return DEFAULT_ACCOUNT_NAME;
  return name;
}

function deriveAccountName(data = {}) {
  return cleanName(
    data.accountName ||
    data.fullName ||
    [data.firstName, data.lastName].filter(Boolean).join(" ") ||
    (data.firstName ? `${data.firstName} Sunan` : "") ||
    localStorage.getItem("accountName") ||
    localStorage.getItem("fullName") ||
    localStorage.getItem("dashboardFirstName")
  );
}

export function getAccountDisplayName() {
  return cleanName(
    localStorage.getItem("accountName") ||
    localStorage.getItem("fullName") ||
    localStorage.getItem("dashboardFirstName") ||
    DEFAULT_ACCOUNT_NAME
  );
}

function applyAccountName(name) {
  const displayName = cleanName(name);

  document.querySelectorAll("[data-account-name]").forEach(el => {
    el.textContent = displayName;
  });

  document.querySelectorAll("[data-account-name-input]").forEach(el => {
    const prefix = el.getAttribute("data-account-name-prefix") || "";
    el.value = `${prefix}${displayName}`;
  });
}

export function patchAccountNameInDOM() {
  // Paint cached/default name immediately to prevent "Customer" flashing.
  applyAccountName(getAccountDisplayName());

  onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      const name = snap.exists() ? deriveAccountName(snap.data()) : getAccountDisplayName();
      localStorage.setItem("accountName", name);
      localStorage.setItem("fullName", name);
      applyAccountName(name);
    } catch (error) {
      console.warn("Could not load account name from Firestore", error);
      applyAccountName(getAccountDisplayName());
    }
  });
}
