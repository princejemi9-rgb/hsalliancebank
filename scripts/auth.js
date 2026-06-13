import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
  doc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {

  /* LOGIN */
  const loginBtn = document.getElementById("loginBtn");
  if (loginBtn) {
    loginBtn.onclick = async () => {
      const email = loginEmail.value.trim();
      const password = loginPassword.value.trim();

      try {
        await signInWithEmailAndPassword(auth, email, password);
        location.href = "dashboard.html";
      } catch {
        showError(loginError, "Invalid login credentials");
      }
    };
  }

  /* REGISTER */
  const registerBtn = document.getElementById("registerBtn");
  if (registerBtn) {
    registerBtn.onclick = async () => {
      const email = registerEmail.value.trim();
      const password = registerPassword.value.trim();

      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);

        await setDoc(doc(db, "users", cred.user.uid), {
          email,
          createdAt: new Date(),
          checkingBalance: 2950068,
          savingsBalance: 7000,
          balances: {
            checkingBalance: 2950068,
            savingsBalance: 7000
          }
        });

        showSuccess(registerSuccess, "Account created");
        setTimeout(() => location.href = "login.html", 1500);

      } catch (e) {
        showError(registerError, e.message);
      }
    };
  }

  /* RESET */
  const resetBtn = document.getElementById("resetBtn");
  if (resetBtn) {
    resetBtn.onclick = async () => {
      try {
        await sendPasswordResetEmail(auth, loginEmail.value);
        showSuccess(loginError, "Reset email sent");
      } catch {
        showError(loginError, "Reset failed");
      }
    };
  }
});

function showError(el, msg) {
  if (!el) return;
  el.style.display = "block";
  el.textContent = msg;
}

function showSuccess(el, msg) {
  if (!el) return;
  el.style.display = "block";
  el.textContent = msg;
}
