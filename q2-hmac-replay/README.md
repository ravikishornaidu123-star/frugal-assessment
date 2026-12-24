**Q2: Cryptographic Replay Testing, Stateful Nonces & Hash-Chain API Chaining**

**Overview**
Local Express mock server and Node test client demonstrating:
- `POST /api/tx` returning transaction ID, challenge salt, and microsecond timestamp headers
- `PUT /api/tx/:id` verified with `X-Frugal-Mac` (`HMAC-SHA512`) and constant-time comparison
- Duplicate replay inside 150 ms asserting `409`/`422` and logging a high-risk alert on `200`/`201`

**Project Structure**
- `server.js` — Local Express HMAC mock gateway
- `test.mjs` — Sequence chaining and 150 ms replay test script

**How to Run**

**Terminal 1 (Start Mock Server)**
```bash
npm init -y
npm install express
node server.js
