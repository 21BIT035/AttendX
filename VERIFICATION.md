# Verification — mobile QR edition

## Executed in delivery environment

- `node tools/check-source.mjs` with installed global TypeScript parser: 78 JS/JSX files, zero parser or relative import path errors (TypeScript is only used by this offline checker, application remains JS/JSX).
- `cd backend && npm test`: 16 offline tests passed; 2 HTTP integration tests skipped without TEST_API_URL. Includes QR random token/expiry, mobile HTTPS URL validation, GPS coordinate/radius/accuracy checks, parent exact-link scope, faculty CRUD permission logic, demo seed relationships, summaries and native replica setup logic.
- `npm ci --offline` attempted in both folders: failed ENOTCACHED, packages not cached. `npm ping --fetch-retries=0 --fetch-timeout=5000`: EAI_AGAIN (DNS registry resolution). `npm run build`: Vite not installed; build blocked. MongoDB executable/service and actual mobile devices unavailable. This is not evidence of successful end-to-end operation.

## To execute on your PC

1. Follow LOCAL_SETUP.md, run npm ci, seed disposable development DB and run backend. Run npm test with TEST_API_URL=http://127.0.0.1:5000/api and a configured PUBLIC_ATTENDANCE_URL. The integration tests exercise actual login, permissions, student/parent scoping, QR session, invalid roll, wrong password, GPS outside/inside, confirmation, concurrent duplicate rejection, report exports and logout.
2. In frontend, run npm run build; start app and use browser devtools to check all four dashboards, chart rendering and navigation. Check modal open/delete/cancel on Admin Faculty, Departments, Students, Classes, Subjects and Parents. Verify CRUD responses, generated credentials and status changes. Delete only unreferenced records; historical records should be protected.
3. Create multiple faculty accounts, verify their own logins and assignments, add/edit a student in a permitted class, attempt editing a student outside that class (must fail), and create parent with one child. Verify a second link is rejected; parent direct API to another child returns not found. For existing multi-link demo parents, ensure no child data is shown until admin chooses one.
4. Using a physical phone on the same trusted HTTPS LAN, open a fresh QR, verify registered roll + password, verify name/email, grant GPS, confirm, submit. Verify live list within five seconds. Repeat same token/account (duplicate rejected). Test denied location, invalid roll, wrong password, stale QR after refresh, expiry, inactive session, inaccurate GPS and outside radius. Close session and confirm present/absent records, percentages, notifications and exports. Test Android portrait and desktop/mobile layout widths.

## Design and migration decisions

- Password on public mobile page added to prevent roll-number impersonation. Browser geolocation is not proof of physical presence; server validates the reported position but cannot rule out GPS spoofing. Mandatory GPS replaces the old optional demo toggle. Existing String Mongoose identifiers kept to avoid destructive ObjectId migration. Native rs0 transactions retained. Existing invalid parent links are denied access pending admin correction. Historical seed data only created by demo seed; bootstrap contains no simulated attendance.
- Scope is the supplied local development app, not load-tested production deployment. No guarantee of runtime correctness until the integration and browser tests above pass.
