import { auth } from "./firebase.js";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Keep in sync with scripts/admin.js
const ADMIN_EMAIL = "princejemi9@gmail.com";

function setNavVisibilityForAdmin(isAdmin) {
  // Default to hidden; reveal only for admin.
  // Use the <a> element directly to avoid issues with unexpected <li> structure.
  document.querySelectorAll("a[data-nav='admin']").forEach(a => {
    a.style.display = isAdmin ? "" : "none";
  });
}

// Hide immediately to avoid flash while Firebase auth loads.
setNavVisibilityForAdmin(false);


onAuthStateChanged(auth, (user) => {
  const page = location.pathname;

  const protectedPages = [
    "dashboard",
    "cards",
    "profile",
    "bills",
    "transactions",
    "admin",
    "logout"
  ];


  const isProtected = protectedPages.some(p => page.includes(p));

  const isAdmin = !!(user && user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());

  // Ensure Admin nav is never visible for non-admin users (even if pages are cached).
  // Apply immediately on auth state change.
  setNavVisibilityForAdmin(isAdmin);


  if (!user && isProtected) {
    location.href = "login.html";
  }

  if (user && (page.includes("login") || page.includes("register"))) {
    location.href = "dashboard.html";
  }

  // Hard gate admin page
  if (user && page.includes("admin") && !isAdmin) {
    location.href = "dashboard.html";
  }
});

