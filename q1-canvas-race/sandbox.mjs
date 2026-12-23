import http from 'http';
import { WebSocketServer } from 'ws';

const html = `<!doctype html>
<html>
<body style="margin:0;background:#111;color:#eee;font-family:sans-serif">
  <canvas id="c" width="500" height="240" style="border:1px solid #444"></canvas>
  <div id="status">INIT</div>
  <script>
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    const statusEl = document.getElementById('status');
    let target = { x: 100, y: 70, w: 120, h: 80, active: false };
    let lastClick = null;

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = target.active ? '#16a34a' : '#6b7280';
      ctx.fillRect(target.x, target.y, target.w, target.h);
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);

    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      lastClick = { x: e.clientX - r.left, y: e.clientY - r.top };
      statusEl.textContent = 'CLICKED:' + JSON.stringify(lastClick);
    });

    const ws = new WebSocket('ws://' + location.host);
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (typeof msg.balance === 'number' && (!Number.isFinite(msg.balance) || Math.abs(msg.balance) > 1e6 || !Number.isInteger(msg.balance * 100))) {
        statusEl.textContent = 'BOUNDARY_ERROR:' + msg.balance;
        return;
      }
      target = { ...target, ...msg };
    };
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(html);
});

const wss = new WebSocketServer({ server });
wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ x: 100, y: 70, w: 120, h: 80, active: false }));
  setTimeout(() => {
    ws.send(JSON.stringify({ x: 140, y: 70, w: 120, h: 80, active: true, balance: 250.0 }));
  }, 400);
  setTimeout(() => {
    ws.send(JSON.stringify({ balance: 1e7 }));
  }, 1400);
});

server.listen(4173, () => console.log('Canvas WS sandbox on http://localhost:4173'));