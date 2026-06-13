import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc, setDoc } from
  "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from
  "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const storage = getStorage();

const form = document.getElementById("profileForm");
const uploadPhotoInput = document.getElementById("uploadPhoto");
const profileImageEl = document.getElementById("profileImage");

// Local preview for uploaded photo (temporary, until upload finishes)
function previewSelectedPhoto(file) {
  if (!file || !profileImageEl) return;
  const url = URL.createObjectURL(file);
  profileImageEl.src = url;
}

function setDefaultProfilePhoto() {
  if (!profileImageEl) return;
  profileImageEl.src = "images/Screenshot 2026-06-13 005730.png";
}


if (uploadPhotoInput) {
  uploadPhotoInput.addEventListener("change", async (e) => {
    const user = auth.currentUser;
    if (!user) return;

    const file = e.target.files && e.target.files[0];
    if (!file) return;

    // Preview immediately
    previewSelectedPhoto(file);

    // Upload to Firebase Storage and persist the download URL
    try {
      const filePath = `users/${user.uid}/profile-${Date.now()}-${file.name}`;
      const r = storageRef(storage, filePath);

      await uploadBytes(r, file);
      const downloadURL = await getDownloadURL(r);

      await setDoc(
        doc(db, "users", user.uid),
        {
          photoURL: downloadURL,
          updatedAt: new Date(),
        },
        { merge: true }
      );

      // Ensure the UI uses the persisted URL after upload completes
      profileImageEl.src = downloadURL;
    } catch (err) {
      console.error("Photo upload failed:", err);

      // Keep the temporary preview if we have it, but show a helpful error.
      const msg =
        err && err.message
          ? err.message
          : "Unknown upload error (check Firebase Storage rules + bucket config).";
      alert("Photo upload failed. " + msg);

      setDefaultProfilePhoto();
    }

  });
}

// Load saved name & profile fields from Firestore
onAuthStateChanged(auth, async (user) => {
  if (!user) return;

  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const d = snap.data();

    if (d.name) profileName.value = d.name;
    if (d.email) profileEmail.value = d.email;
    if (d.phone) profilePhone.value = d.phone;
    if (d.address) profileAddress.value = d.address;

    if (d.photoURL) {
      // Persisted Storage URL. This should survive refresh/logout.
      profileImageEl.src = d.photoURL;
    } else {
      setDefaultProfilePhoto();
    }
  } else {
    setDefaultProfilePhoto();
  }
});


// Load saved name to the top UI (legacy localStorage usage)
function loadUserName() {
  const savedName = localStorage.getItem("userName");
  const userNameEl = document.getElementById("userName");
  if (userNameEl && savedName) {
    userNameEl.textContent = savedName;
  }
}

document.addEventListener("DOMContentLoaded", loadUserName);

form?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const user = auth.currentUser;
  if (!user) return;

  const name = profileName.value;
  localStorage.setItem("userName", name);

  const userNameEl = document.getElementById("userName");
  if (userNameEl) userNameEl.textContent = name;

  await setDoc(
    doc(db, "users", user.uid),
    {
      name: name,
      email: profileEmail.value,
      phone: profilePhone.value,
      address: profileAddress.value,
      updatedAt: new Date(),
    },
    { merge: true }
  );

  alert("Profile saved and synced");
});

