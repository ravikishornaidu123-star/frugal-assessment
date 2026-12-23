import { chromium } from 'playwright';

const fibCapped = (step) => {
  let a = 1, b = 1;
  for (let i = 1; i < step; i++) [a, b] = [b, a + b];
  return Math.min(1000 * (step === 0 ? 1 : b), 8000);
};

async function waitForActivePixel(page, timeoutMs = 15000) {
  return page.evaluate(
    (limit) =>
      new Promise((resolve, reject) => {
        const canvas = document.getElementById('c');
        const ctx = canvas.getContext('2d');
        const start = performance.now();

        const tick = () => {
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          for (let y = 0; y < canvas.height; y += 4) {
            for (let x = 0; x < canvas.width; x += 4) {
              const i = (y * canvas.width + x) * 4;
              const [r, g, b] = [img[i], img[i + 1], img[i + 2]];
              if (g > r + 40 && g > b + 40) {
                resolve({ x, y, elapsedMs: performance.now() - start });
                return;
              }
            }
          }
          if (performance.now() - start > limit) {
            reject(new Error('Timed out waiting for active canvas pixel state'));
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    timeoutMs
  );
}

async function chainedActionWithCircuitBreaker(page, initialPt) {
  let offsetX = 0;
  const maxAttempts = 4;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const x = initialPt.x + offsetX;
    const y = initialPt.y;
    const t0 = Date.now();

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 15, y, { steps: 3 });
    await page.mouse.up();
    await page.mouse.click(x + 15, y);

    const delta = Date.now() - t0;
    const status = await page.locator('#status').textContent();
    if (status?.startsWith('CLICKED:') && delta <= 250) {
      return { attempt, delta, status };
    }
    offsetX += 12; // circuit-breaker grid offset adjustment
  }
  throw new Error('Circuit breaker tripped: chained canvas action failed');
}

const browser = await chromium.launch();
const page = await browser.newPage();
const cdp = await page.context().newCDPSession(page);
await cdp.send('Network.enable');

let wsStep = 0;
await page.route('**/*', async (route) => {
  const delay = fibCapped(wsStep++);
  await new Promise((r) => setTimeout(r, Math.min(delay, 250))); // keep demo fast; use `delay` for full jitter
  await route.continue();
});

await page.goto('http://localhost:4173', { waitUntil: 'domcontentloaded' });
const activePt = await waitForActivePixel(page);
const raceStart = Date.now();
const elapsedSinceDetect = Date.now() - activePt.elapsedMs;
if (elapsedSinceDetect > 100) {
  // still proceed, while logging timing for telemetry
}
const actionResult = await chainedActionWithCircuitBreaker(page, activePt);
await page.waitForFunction(() => document.getElementById('status').textContent.startsWith('BOUNDARY_ERROR:'));
const boundaryStatus = await page.locator('#status').textContent();

console.log({ raceStart, activePt, actionResult, boundaryStatus });
await browser.close();