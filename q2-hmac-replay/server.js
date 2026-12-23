import express from 'express';
import crypto from 'crypto';

const app = express();
app.use(express.json());

const SECRET = 'frugal-local-demo-secret';
const usedNonces = new Set();
const txStore = new Map();

app.post('/api/tx', (req, res) => {
  const id = 'tx_' + crypto.randomUUID();
  const nonce = crypto.randomBytes(16).toString('hex');
  const serverTs = (BigInt(Date.now()) * 1000n).toString();
  txStore.set(id, { status: 'CREATED', body: req.body });

  res.setHeader('X-Transaction-Id', id);
  res.setHeader('X-Challenge-Nonce', nonce);
  res.setHeader('X-Server-Timestamp-Us', serverTs);
  res.status(201).json({ id, nonce, serverTs });
});

app.put('/api/tx/:id', (req, res) => {
  const { id } = req.params;
  const mac = req.header('X-Frugal-Mac') || '';
  const tsUs = req.header('X-Timestamp-Us') || '';
  const salt = req.header('X-Salt') || '';

  if (!txStore.has(id)) return res.status(404).json({ error: 'Unknown tx' });

  const rawPayload = JSON.stringify(req.body);
  const expectedMac = crypto
    .createHmac('sha512', SECRET)
    .update(`${rawPayload}|${tsUs}|${salt}`)
    .digest('hex');

  const valid =
    mac.length === expectedMac.length &&
    crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expectedMac));

  if (!valid) return res.status(401).json({ error: 'Invalid HMAC' });

  const replayKey = `${id}:${tsUs}:${mac}`;
  if (usedNonces.has(replayKey)) {
    return res.status(409).json({ error: 'Replay detected' });
  }
  usedNonces.add(replayKey);

  txStore.set(id, { status: 'UPDATED', body: req.body });
  res.status(200).json({ id, status: 'UPDATED' });
});

app.listen(4174, () => console.log('HMAC mock server on http://localhost:4174'));