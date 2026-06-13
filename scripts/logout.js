import { auth } from "./firebase.js";
import { signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

async function doLogout() {
  try {
    await signOut(auth);
  } catch (e) {
    // Even if signOut fails, continue redirect.
    console.warn("signOut failed", e);
  } finally {
    sessionStorage.clear();

    // Reset admin UI demo values so they don't “stick” after logout/login.
    // (These are used by dashboard/app.js, admin.js, and profile UI.)
    localStorage.removeItem("dashboardFirstName");
    localStorage.removeItem("accountName");

    localStorage.removeItem("preferredCurrency");
    localStorage.removeItem("theme");
    localStorage.removeItem("darkMode");

    // Force reload so every page re-reads the cleared storage.
    // Some browsers keep module state across back/forward.
    // Card UI state (only for demo) should not persist across sessions.
    localStorage.removeItem("cardState");

    // Remove injected dark mode stylesheet if present.
    const dm = document.getElementById("dark-mode-style");
    if (dm) dm.remove();
    document.documentElement.classList.remove("dark-mode");

    // Hard navigation to avoid back/forward cache keeping old DOM/state.
    location.replace("login.html");

    return;


  }
}

document.addEventListener("DOMContentLoaded", doLogout);

