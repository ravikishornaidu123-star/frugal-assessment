**Q1: Dynamic HTML5 Canvas State Drifts & Asynchronous Race Interceptions**

**Overview**
Playwright automation against a local HTML5 Canvas + WebSocket sandbox featuring:
- Network/CDP jitter injection (`1000ms × Fibonacci`, capped at `8000ms`)
- `requestAnimationFrame` pixel-color polling (no static sleeps or bounding-box checks)
- Chained pointer action (`Hover -> Drag 15px X -> Click`) inside a circuit-breaker offset retry wrapper
- Boundary validation asserting error handling for injected `1e+7` / fractional state corruption

**Project Structure**
- `package.json` — Dependencies (`playwright`, `ws`) and npm scripts
- `sandbox.mjs` — Local HTTP + WebSocket HTML5 Canvas testbed
- `runner.mjs` — Playwright automation runner with jitter, pixel polling, and assertions

**How to Run**

**Terminal 1 (Start Sandbox)**
```bash
npm install
npx playwright install chromium
node sandbox.mjs
