# Production cleanup plan (Option 2: full Firestore per-user data)

## Information gathered
- Current balances stability fix was applied earlier:
  - `scripts/logout.js` no longer clears `checkingBalance`/`savingsBalance`.
  - `scripts/app.js` now removes Math.random() and uses deterministic localStorage/default values.
- Admin panel (`admin.html`, `scripts/admin.js`) currently **writes balances into localStorage/sessionStorage**.
- `scripts/profile.js` was upgraded to persist photo via **Firebase Storage + Firestore `users/<uid>.photoURL`**, and default image was aligned to what exists in `profile.html`.
- `scripts/app.js` still reads balances from `localStorage` (not Firestore).
- Transaction UI currently loads mock data from `assets/transactions.json`.
- Card UI / other pages likely use localStorage or mock data (needs inspection).

## Plan (code + schema)
### 1) Define Firestore schema (single source of truth)
Under `users/<uid>`:
- profile:
  - `name`, `email`, `phone`, `address`, `photoURL`
- balances:
  - `checkingBalance`, `savingsBalance`
  - `checkingBalanceCurrency`, `savingsBalanceCurrency` (optional)
- account & card status:
  - `accountStatus` (e.g. 'Active'|'Frozen')
  - `cardStatus` (e.g. { active: true, blocked: false }) or simplified fields
- transactions:
  - Either:
    - `transactions` array (simple, if data small), OR
    - subcollection `users/<uid>/transactions` (recommended if many rows)

### 2) Update core pages to read from Firestore
- `scripts/app.js` (dashboard balances + greeting):
  - Replace localStorage reads with Firestore reads.
  - Remove defaults/random generation; if balance fields are missing, show defaults but also persist them once per user.
- `scripts/profile.js`:
  - Ensure all profile fields come from Firestore only (optional: keep localStorage `userName` for legacy UI labels).
  - Keep Storage upload flow and update Firestore `photoURL`.
- transactions page script (likely `scripts/data.js` / inline in `dashboard.html`):
  - Replace JSON fetch (`assets/transactions.json`) with Firestore data.
- cards/bills/send/receive pages:
  - Replace mock/localStorage reads with Firestore reads as needed.

### 3) Update admin to write Firestore + fix duplicate “Checking Account” display
- `scripts/admin.js`:
  - Admin form inputs should write into Firestore `users/<uid>` fields.
  - Remove all localStorage/sessionStorage writes for balances.
  - Remove the duplicated “Checking Account” element on `admin.html` (once we locate the duplicate block).
- Admin should also edit:
  - profile: `name/email/phone/address/photoURL`
  - balances: `checkingBalance`, `savingsBalance`
  - `cardStatus` and `accountStatus`
  - transactions (write/update list)

### 4) UI/UX final polish across all pages
- Unify spacing, typography, card styles using existing CSS variables.
- Ensure responsive layout on mobile:
  - Sidebar collapses/overlays consistently.
  - Buttons/inputs stack properly.
- Remove empty/broken sections and any duplicated fields.
- Verify all image src paths are valid.

### 5) Testing checklist
- Logout/login must keep stable balances and profile.
- Refresh must keep profile photo.
- Admin updates must persist and show immediately.
- No random balances anywhere.

## Dependent files to edit (initial)
- `scripts/app.js`
- `scripts/admin.js`
- `admin.html`
- likely: `scripts/data.js`, `scripts/cards*.js` (inspect), `transactions.html`/`dashboard.html` inline sections
- `scripts/profile.js`
- page HTMLs & shared CSS (styles/*.css)

## Followup steps
- After Firestore refactor, run smoke checks in browser:
  - navigate each page
  - upload profile photo
  - update balances via admin
  - verify transaction list


