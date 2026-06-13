import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA3wmOvPzR_IQmZeD65jbpmZ3VtY7uejwg",
  authDomain: "luminabank-e3888.firebaseapp.com",
  projectId: "luminabank-e3888",
  appId: "1:581373490070:web:47a8c0ccbbcd8b069363b7",
  storageBucket: "luminabank-e3888.appspot.com"
};


export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
