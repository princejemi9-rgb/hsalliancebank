# TODO

## Balance stability fix (completed)
- [x] Remove balance deletions from `scripts/logout.js`.
- [x] Remove `Math.random()` balance generation from `scripts/app.js` and replace with deterministic defaults.

## Profile photo persistence (in progress)
- [x] Update `scripts/profile.js` to upload selected photo to **Firebase Storage**.
- [x] Save uploaded photo download URL to Firestore under the user document (e.g. `photoURL`).
- [x] On `profile.html` load, read `photoURL` from Firestore and set `#profileImage`.
- [x] Keep object URL only for temporary preview (before upload).


