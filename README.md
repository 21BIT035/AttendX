# AttendX — local MERN application, mobile QR edition

This is the updated existing AttendX project, using React/JSX, Vite, Tailwind, Ant Design, Lucide, Recharts, Express, Mongoose, JWT and bcryptjs. Four roles: one Admin, Faculty, Student, Parent. No Docker, cloud database or mock frontend persistence. Data lives in the local MongoDB service.

## 1. Prerequisites and start

Install Node.js 20+ (22 recommended), MongoDB Community Server and optionally MongoDB Compass. A **native single-node replica set** is required for transactional attendance closure and duplicate protection. See [LOCAL_SETUP.md](LOCAL_SETUP.md) for Windows commands and Compass configuration. Do not expose MongoDB or the backend port to the network.

From the extracted `AttendX` directory, open PowerShell in VS Code. For a first-time installation:

```powershell
cd backend
npm ci
npm run setup:local
```

`setup:local` initializes an already configured local rs0 service and creates `.env` with a random JWT secret if missing. It never overwrites your existing environment or database. The ZIP does not include the uploaded `.env` (which contained secrets). If you previously installed AttendX, keep a secure backup of your current `.env`, merge the new `PUBLIC_ATTENDANCE_URL` field, and retain your actual MongoDB URI and a strong JWT secret.

**Choose one** database initialization:

- Demo (fresh empty database only): `npm run seed` — creates demo accounts and synthetic historical attendance for development. Never run this against live college data.
- Real institution (fresh empty database only): set `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` (12–72 bytes), `CAMPUS_LATITUDE`, `CAMPUS_LONGITUDE` in backend `.env`, then `npm run bootstrap`. Remove the initial admin password from `.env` after initialization. No synthetic attendance is created. Add departments, classes, faculty, subjects and students via the UI. Assign faculty classes/subjects before generating QR.
- Existing database: do not seed/bootstrap again. See upgrade notes below.

```powershell
# Terminal 1 (backend)
npm run dev
```

```powershell
# Terminal 2 (from AttendX root)
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` for desktop-only configuration, or the trusted HTTPS LAN address configured below for the full QR workflow. API health: `http://127.0.0.1:5000/api/health`.

Compass URI:

```text
mongodb://127.0.0.1:27017/attendx?replicaSet=rs0&directConnection=true
```

## 2. Mobile QR over local Wi-Fi (required for GPS)

The phone must reach the computer on the same network. `localhost` on the phone points to the phone, not the computer. Modern browsers require a secure context for geolocation: plain HTTP over LAN is not sufficient. **Configure a trusted HTTPS LAN origin**, not an untrusted certificate warning or insecure browser flag. See the step-by-step certificate instructions in [LOCAL_SETUP.md](LOCAL_SETUP.md).

Example only (replace this with your own IPv4 address):

```dotenv
# backend/.env — merge with the generated MONGO_URI and JWT_SECRET
CLIENT_URL=https://192.168.1.10:5173
PUBLIC_ATTENDANCE_URL=https://192.168.1.10:5173
```

```dotenv
# frontend/.env.local — use paths to your own local certificate files
VITE_API_BASE_URL=/api
ATTENDX_HTTPS_CERT=C:/AttendX-certs/attendx.pem
ATTENDX_HTTPS_KEY=C:/AttendX-certs/attendx-key.pem
```

Restart both terminals after editing. Vite listens on LAN port 5173, proxies `/api` to the loopback-only backend on port 5000, and serves deep links. Use the exact same HTTPS LAN origin for the faculty dashboard and student QR page. Set a DHCP reservation or update the certificate/config if the PC's IP changes. Only allow port 5173 on your private trusted network. No cloud service is required.

## 3. Demo credentials

These only work after a fresh demo seed (or if they already exist). Default `DEMO_PASSWORD=demo1234` for all accounts; if you change it before seeding, use your configured value. In real use, disable demo login suggestions (`VITE_ENABLE_DEMO=false`) and use bootstrap plus generated credentials.

| Role | Email | Password |
|---|---|---|
| Admin | admin@drngpasc.ac.in | demo1234 |
| Faculty | faculty@drngpasc.ac.in | demo1234 |
| Student | student@drngpasc.ac.in | demo1234 |
| Parent | parent@drngpasc.ac.in | demo1234 |

Additional seeded accounts: faculty2 through faculty10, student2 through student100, parent2 through parent20 at `@drngpasc.ac.in`. Some demo students may be inactive. First student roll number: `CS2A-01`, assigned to first faculty's Data Structures subject. Admin-created users receive random temporary passwords, shown once in the credentials modal; share privately. Email is the unique login ID. Admin can reset passwords from Settings. No email service is required or configured.

## 4. Attendance workflow

1. Faculty opens Generate QR Attendance, selects an assigned department/class/subject, period, date, start time and duration, QR expiry, and GPS radius. Enter classroom coordinates or use current location; default is configured campus centre. The radius cannot exceed the admin limit. The date is validated in India time; the actual timer starts when Generate QR & start attendance succeeds (selected start time is descriptive schedule metadata).
2. The backend starts an active session, freezes the enrolled active roster, creates a cryptographically random token, stores its hash and gives a URL like `https://YOUR_LAN_IP:5173/attendance/session/AX1.<session-id>.<token>`. Refreshing rotates the token and invalidates the old link. QR expiry can be shorter than session duration. Refresh while active for another valid QR. Closing or elapsed duration invalidates the link. Existing draft sessions can be started from the same page.
3. Student uses the phone's own camera or external QR reader and opens the link. No student dashboard scanner exists. Student enters registered roll number **and their existing account password** to protect against impersonation. Name, email and roll number come from MongoDB after credential and roster verification. No new student record is created by scanning.
4. Tap Verify my location and grant browser permission. GPS accuracy must be at most 100 metres and no worse than the session radius. Server computes Haversine distance to classroom centre; missing, invalid, inaccurate or outside-radius positions are rejected. Location enforcement is mandatory for the mobile workflow even if old database settings said otherwise.
5. Confirm the checkbox and submit. Backend revalidates token, short-lived student proof, current enrollment/account status, expiry, GPS and duplicate status inside a MongoDB transaction; a unique `(studentId, sessionId)` index protects against double attendance. The student sees a success message only after the database write succeeds.
6. Faculty's live lists refresh every 5 seconds. Non-submissions are pending until closure; clicking Close session or reaching the configured duration generates absent records for the frozen roster. Reports and percentage use closed sessions. Faculty may correct their own closed records; admin may correct any, with audit fields. A closure is performed by the backend sweeper (5-second interval) if the session is left open.

## 5. Role permissions and upgrade notes

- One main admin: unique partial role index prevents multiple admin accounts. Admin can manage all institutional records and view reports.
- Faculty: manage students only within explicitly assigned classes, including adding, editing, activating and deactivating; no parent-link changes. Only their own sessions/records can be managed. Existing historical roster members can appear in their records, but cannot be edited if no longer assigned. Department/subject/class choices are controlled by actual assignments. Admin provisions faculty through Faculty Management; account email is the unique login ID.
- Student: own dashboard, attendance reports and notifications. No scanner in the dashboard.
- Parent: Admin must select exactly one existing student by Student ID when creating/editing a parent. A student cannot have multiple parent accounts. Parent API scope requires the reciprocal one-to-one link; cannot change it via profile. If upgrading from the earlier demo database (which linked multiple students to a parent), ambiguous parent accounts see no child data until the Admin edits each account and explicitly selects the correct child. Relinking clears previous parent notification history to prevent another child's information being visible. Do not guess which child belongs to a parent. New seeds have one child per parent. Back up MongoDB before upgrade.
- Historical attendance cannot be deleted via student/faculty/class/subject CRUD; deactivate accounts instead. Existing relationships are preserved rather than replacing the database. The original project uses stable string IDs for Mongoose refs (not ObjectIds); this edition intentionally retains them for backward compatibility. The QR token's session identifier remains a UUID. A full ObjectId migration would require a separately tested data migration.

## 6. Main API endpoints

All responses use `{data: ...}` or `{error: ...}`. Dashboard session cookies are HTTP-only. Requests changing data need `X-AttendX-Request: 1` and a configured origin. Mobile endpoints are public but require the session token and a student credential-derived proof for location and submit. They never accept a client-chosen student ID as identity.

| Method | Endpoint | Function |
|---|---|---|
| POST | /api/auth/login, /api/auth/logout | Account login/logout |
| GET | /api/auth/me, /api/data | Current role and scoped data |
| PATCH | /api/auth/profile | Own profile |
| POST | /api/auth/password | Own password update |
| GET | /api/{admin,faculty,student,parent}/dashboard | Role analytics |
| GET/POST/PATCH/DELETE | /api/admin/{students,faculty,departments,classes,subjects,parents} | Admin CRUD, item paths use ID |
| POST | /api/admin/changes | Transactional edits, faculty limited to assigned student CRUD |
| POST | /api/qr/sessions | Faculty draft session |
| POST | /api/qr/sessions/:id/{start,refresh,stop} | Owner-only session commands |
| POST | /api/mobile/session | Check QR and return public session details |
| POST | /api/mobile/verify | Verify roll number + password, issue short-lived proof |
| POST | /api/mobile/location | Verify GPS (session token, proof, coordinates, accuracy) |
| POST | /api/mobile/submit | Confirm and write attendance |
| GET/PATCH | /api/attendance | Scoped reads; correction uses /:id |
| GET | /api/parent/children/:id | One linked child only |
| GET/PATCH | /api/geofence | Configuration (admin writes) |
| GET/POST | /api/notifications | In-app notifications |
| GET | /api/reports/export/{csv,pdf,xlsx} | Scoped exports |

## 7. Verification and limits

```powershell
cd backend
npm test
```

Run HTTP integration tests only against a disposable seeded database, with the backend started and a valid `PUBLIC_ATTENDANCE_URL` configured:

```powershell
$env:TEST_API_URL='http://127.0.0.1:5000/api'
npm test
```

Frontend: `cd frontend` then `npm run build` (and `npm run preview` if desired). See [VERIFICATION.md](VERIFICATION.md) for actual checks and the manual mobile QA checklist.

Browser GPS can be inaccurate or spoofed, and passwords can be shared; this is not absolute proof of physical presence. Keep QR duration short, account credentials private and Wi-Fi access controlled. The local HTTPS certificate must be trusted by each phone. MongoDB is local only; use appropriate backups. The supplied source is not a certified production release: live MongoDB/HTTP, Vite browser rendering and physical phone GPS could not be executed in the delivery environment because packages and services were unavailable.
