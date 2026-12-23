import crypto from 'crypto';

const BASE = 'http://localhost:4174';
const SECRET = 'frugal-local-demo-secret';

const postRes = await fetch(`${BASE}/api/tx`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ amount: 500, currency: 'USD' })
});
const txId = postRes.headers.get('x-transaction-id');
const salt = postRes.headers.get('x-challenge-nonce');

const body = { amount: 750, currency: 'USD' };
const rawBody = JSON.stringify(body);
const tsUs = (BigInt(Date.now()) * 1000n).toString();
const mac = crypto
  .createHmac('sha512', SECRET)
  .update(`${rawBody}|${tsUs}|${salt}`)
  .digest('hex');

const headers = {
  'Content-Type': 'application/json',
  'X-Frugal-Mac': mac,
  'X-Timestamp-Us': tsUs,
  'X-Salt': salt
};

const firstPut = await fetch(`${BASE}/api/tx/${txId}`, { method: 'PUT', headers, body: rawBody });
console.log('First PUT:', firstPut.status);

await new Promise((r) => setTimeout(r, 100)); // inside 150ms replay window

const replayPut = await fetch(`${BASE}/api/tx/${txId}`, { method: 'PUT', headers, body: rawBody });
console.log('Replay PUT:', replayPut.status);

if (replayPut.status === 200 || replayPut.status === 201) {
  console.error('HIGH-RISK DATA-MUTATION VULNERABILITY ALERT: Replay succeeded!');
  process.exitCode = 1;
} else if (![409, 422].includes(replayPut.status)) {
  throw new Error(`Unexpected replay status: ${replayPut.status}`);
} else {
  console.log('PASS: Replay blocked with', replayPut.status);
}