# Windows local setup — no Docker

## Native MongoDB service

1. Install MongoDB Community Server as a Windows service (default port 27017), plus optional MongoDB Compass. Install Node.js 20+.
2. Open PowerShell as Administrator and inspect `Get-CimInstance Win32_Service -Filter "Name='MongoDB'" | Select-Object PathName`. Locate the actual `mongod.cfg` referenced by the service, often `C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg`. Back up the file. Do not overwrite your existing database path.
3. Ensure `net.bindIp` is `127.0.0.1` and the port is 27017. Add or merge the following top-level YAML section (do not duplicate it):

```yaml
replication:
  replSetName: rs0
```

4. Restart the service (`Restart-Service MongoDB`), then `Get-Service MongoDB` should show Running. From `AttendX/backend`, run `npm ci` and `npm run setup:local`. This initializes an unconfigured replica set and waits for PRIMARY, creates a fresh `.env` if necessary, and prints the Compass URI. If you already use a different replica set, do not reconfigure it; consult the existing URI and database administrator. If your service requires authentication, supply valid credentials using your own URI and configure the replica set with the existing administrative credentials instead of the unauthenticated helper.
5. Open MongoDB Compass, Add new connection, paste:

```text
mongodb://127.0.0.1:27017/attendx?replicaSet=rs0&directConnection=true
```

   Compass is a database viewer, not the MongoDB server. The application persists records even when Compass is closed. Standalone URI without replica set is not enough for this project's transactions.
6. Follow README for demo seed OR real admin bootstrap, and start `npm run dev` in backend and frontend terminals. No need to seed every time. Preserve existing `.env` or regenerate only if necessary; changing JWT secret logs existing sessions out.

## LAN and mobile HTTPS

Chrome mobile requires HTTPS with a certificate it trusts to use geolocation. An HTTP QR URL to a private LAN IP cannot reliably request GPS. Do not turn off browser security or GPS checks.

1. From PowerShell on the PC, run `ipconfig`. Find the active Wi-Fi or Ethernet IPv4 address (for example `192.168.1.10`). Use your real address in every following example. Connect the phone to the same LAN (not a guest network that isolates clients). If the school network blocks peer connections, use an approved private test Wi-Fi network.
2. Obtain a certificate covering that IP address, signed by a CA trusted by the testing phone. For an isolated development LAN, one option is mkcert (install it from its official repository/package manager). This is a local dev CA, not a public certificate. For institutional deployment, use the institution's approved trusted certificate and network configuration.
3. Example PowerShell commands once mkcert is installed:

```powershell
New-Item -ItemType Directory -Force C:\AttendX-certs
mkcert -install
mkcert -cert-file C:\AttendX-certs\attendx.pem -key-file C:\AttendX-certs\attendx-key.pem 192.168.1.10 localhost 127.0.0.1
mkcert -CAROOT
```

   `mkcert -CAROOT` prints the CA directory. On the test Android phone, install **only the public `rootCA.pem` certificate** from that directory as a user CA certificate (Settings > Security / Encryption & credentials > Install a certificate > CA certificate; names vary by Android version). Do this only with the device owner's approval and on a controlled testing device. Never copy `rootCA-key.pem` or the server private key to the phone, and never share the CA private key. Remove the test CA when testing is complete. Some managed phones restrict user CAs; in that case use an institution-approved certificate instead. Confirm Chrome trusts the page without a certificate warning.
4. In `backend/.env` set both `CLIENT_URL` and `PUBLIC_ATTENDANCE_URL` to `https://YOUR_IP:5173` (actual IP, no placeholder, no additional path). Keep `MONGO_URI`, `JWT_SECRET` and `PORT=5000`.
5. In `frontend/.env.local` set:

```dotenv
VITE_API_BASE_URL=/api
ATTENDX_HTTPS_CERT=C:/AttendX-certs/attendx.pem
ATTENDX_HTTPS_KEY=C:/AttendX-certs/attendx-key.pem
VITE_ENABLE_DEMO=true
```

   Set `VITE_ENABLE_DEMO=false` with real institution accounts. Certificates/private keys stay outside the project. Vite uses the configured cert and listens on all LAN interfaces; backend and database are loopback-only. Do not change the API base to localhost on mobile.
6. Start backend and frontend. Windows Firewall may prompt; allow Node/Vite on the private network only (TCP 5173). Do not expose 5000 or 27017. On the phone, manually open `https://YOUR_IP:5173` and ensure no cert warning. Faculty also opens that exact URL. QR generation will refuse missing, localhost or HTTP public URLs. The QR token is not exposed to students via dashboard APIs.
7. For test attendance, choose a permitted class, subject, current date, and classroom GPS centre. Faculty may use its current location or enter known coordinates. Keep the actual phone nearby and give GPS permission. The default campus coordinates are demo data; update them if you are testing elsewhere. Radius and GPS accuracy are strictly enforced. Do not use fabricated coordinates for real attendance.

## Troubleshooting

- `Transaction numbers are only allowed on a replica set member`: configure rs0 and restart/initialize, then ensure PRIMARY. Do not remove transaction logic.
- `ECONNREFUSED 127.0.0.1:27017`: MongoDB service stopped or wrong port.
- `JWT_SECRET` error: set a random secret (at least 32 chars). `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` prints one. Never reuse the old short example secret.
- `EAI_AGAIN` / npm dependency failure: check network, corporate proxy, registry access; run `npm ci` in each folder. Do not disable TLS verification.
- `Invalid request origin`: verify both environment files match exact origin and restart the servers. Use the LAN HTTPS URL for full functionality.
- `GPS unavailable` / permission denied: use trusted HTTPS, enable location services and browser location permission. Retry with accurate position. If accuracy is poor, move near a window or open area. Never bypass GPS.
- `Invalid QR` after refresh: rescan newest code. Expired/closed QR cannot be submitted. An older version's token-only QR is no longer supported by the mobile page; close old sessions and create new ones.
- `No linked student` in a legacy parent dashboard: Admin > Parent Management > Edit > select the correct single Student ID and save. The backend blocks ambiguous links; no automatic guess is made.
- Phone cannot reach server: confirm actual IP, firewall, LAN isolation, certificate SAN matches IP, Vite output and port 5173. If IP changes, regenerate cert and update URLs.
