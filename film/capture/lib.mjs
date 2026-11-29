// Nagrywanie ekranów prototypu: klatki 2× z CDP screencast, sklejane ffmpeg do stałych 30 kl./s.
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

export const BASE = 'http://localhost:4179/';
export const OUT = path.resolve(import.meta.dirname, '../wideo/public/app');
const TMP = path.resolve(import.meta.dirname, 'tmp');
export const W = 393, H = 852;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch() {
  return puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: 'new',
    args: ['--hide-scrollbars', '--force-device-scale-factor=2', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
  });
}

// Kropka pokazująca dotknięcie; rysowana w stronie, więc trafia do nagrania.
const TOUCH_DOT = `(() => {
  const s = document.createElement('style');
  s.textContent = '.__tap{position:fixed;z-index:99999;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(40,40,60,.28);box-shadow:0 0 0 2px rgba(255,255,255,.75);pointer-events:none;transition:opacity .25s,transform .25s;opacity:0;transform:scale(.6)}.__tap.on{opacity:1;transform:scale(1)}';
  document.documentElement.appendChild(s);
  const d = document.createElement('div'); d.className = '__tap'; document.documentElement.appendChild(d);
  const at = (e) => { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; };
  addEventListener('pointerdown', (e) => { at(e); d.classList.add('on'); }, true);
  addEventListener('pointermove', (e) => { if (d.classList.contains('on')) at(e); }, true);
  const off = () => d.classList.remove('on');
  addEventListener('pointerup', off, true); addEventListener('pointercancel', off, true);
})()`;

export async function open(browser, { persona = 'marta', theme = 'light', query = '', reset = true, dot = true } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 2, hasTouch: false, isMobile: false });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
  if (reset) {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  }
  await page.goto(`${BASE}?osoba=${persona}${query}`, { waitUntil: 'networkidle0' });
  if (dot) await page.evaluate(TOUCH_DOT);
  await sleep(900);
  return page;
}

export async function still(page, name) {
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: path.join(OUT, name + '.png') });
  console.log('still', name);
}

// Nagrywa to, co robi fn, do OUT/name.mp4.
export async function record(page, name, fn) {
  const dir = path.join(TMP, name);
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); mkdirSync(OUT, { recursive: true });
  const cdp = await page.createCDPSession();
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const file = path.join(dir, String(frames.length).padStart(5, '0') + '.jpg');
    frames.push({ file, t: f.metadata.timestamp, at: Date.now() });
    writeFileSync(file, Buffer.from(f.data, 'base64'));
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 96, everyNthFrame: 1 });
  await sleep(250);
  const t0 = Date.now();
  await fn(page);
  await sleep(400);
  await cdp.send('Page.stopScreencast');
  await cdp.detach();
  const endAt = Date.now(); const wall = (endAt - t0) / 1000;
  let list = ''; let total = 0;
  frames.forEach((f, i) => {
    const next = frames[i + 1];
    const d = next ? Math.max(0.001, next.t - f.t) : Math.max(0.3, (endAt - f.at) / 1000);
    total += d; list += `file '${f.file}'\nduration ${d.toFixed(4)}\n`;
  });
  list += `file '${frames.at(-1).file}'\n`;
  const txt = path.join(dir, 'list.txt');
  writeFileSync(txt, list);
  const out = path.join(OUT, name + '.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', txt, '-t', total.toFixed(3), '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-movflags', '+faststart', out]);
  console.log('clip', name, frames.length, 'klatek,', wall.toFixed(1), 's');
}

// Kliknięcie w środek elementu z widocznym dotknięciem.
export async function tap(page, target, { hold = 110, after = 700 } = {}) {
  const el = typeof target === 'string' ? await page.waitForSelector(target, { visible: true, timeout: 8000 }) : target;
  await el.evaluate((e) => e.scrollIntoView({ block: 'nearest' }));
  const b = await el.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down(); await sleep(hold); await page.mouse.up();
  await sleep(after);
}

export const byText = (page, text, sel = 'button, a, [role="button"], [role="tab"]') =>
  page.waitForFunction((t, s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent !== null || e.getClientRects().length).find((e) => (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').includes(t)), { timeout: 8000 }, text, sel).then((h) => h.asElement());

export async function tapText(page, text, opts) { await tap(page, await byText(page, text, opts?.sel), opts); }

export async function drag(page, x1, y1, x2, y2, { steps = 24, ms = 420, after = 700 } = {}) {
  await page.mouse.move(x1, y1); await page.mouse.down(); await sleep(60);
  for (let i = 1; i <= steps; i++) { await page.mouse.move(x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps); await sleep(ms / steps); }
  await sleep(40); await page.mouse.up(); await sleep(after);
}

export async function scroll(page, dy, { ms = 900, after = 500 } = {}) {
  const steps = Math.round(ms / 16);
  await page.evaluate(async (dy, steps) => {
    const els = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.getClientRects().length);
    const el = els.sort((a, b) => b.clientHeight - a.clientHeight)[0] || document.scrollingElement;
    const from = el.scrollTop;
    for (let i = 1; i <= steps; i++) { const k = i / steps; el.scrollTop = from + dy * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); await new Promise((r) => requestAnimationFrame(r)); }
  }, dy, steps);
  await sleep(after);
}

export async function dump(page, sel = 'button, a, [role="button"], [role="tab"], input, textarea') {
  return page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} "${(e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50)}" @${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`; }).join('\n'), sel);
}
