// Smoke test: loads the built game on desktop (1440×900) and phone (390×844), fails on any page error.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const root = new URL('../dist/', import.meta.url).pathname, out = new URL('./out/', import.meta.url).pathname; await mkdir(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.svg': 'image/svg+xml' };
const srv = createServer(async (req, res) => { try { const p = join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')); const body = await readFile(p); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); } }).listen(4173);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let failed = false;
for (const [name, vp, mobile] of [['desktop', { width: 1440, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
  const page = await browser.newPage({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const [label, q] of [['intro', ''], ['fault', 'shot=40&q=low'], ['explore-start', 'stage=find&q=low'], ['explore', 'stage=find&xauto=1&q=low']]) {
    await page.goto(`http://localhost:4173/?${q}`); await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
    await page.waitForTimeout(2500);
    const state = await page.evaluate(() => ({ ready: window.__ready, issues: window.__aurikx?.issues ?? [], action: document.getElementById('act').style.display }));
    if (label === 'explore' && !(await page.evaluate(() => !!window.__aurikx?.exploreWorld))) errors.push('exploration did not start');
    if (state.ready !== true) errors.push(`not ready: ${state.ready}`); if (state.issues.length) errors.push('data issues: ' + state.issues.join(' | '));
    await page.screenshot({ path: `${out}${name}-${label}.jpg`, quality: 80, type: 'jpeg' });
  }
  // the full path: home → pick your mineral → induction (hook in bold, safety briefing)
  await page.goto('http://localhost:4173/?q=low'); await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  await page.click('.scard.play >> nth=1'); await page.waitForSelector('#mineral.on'); await page.screenshot({ path: `${out}${name}-mineral.jpg`, quality: 80, type: 'jpeg' });
  await page.click('.mcard.play'); await page.click('#start'); await page.waitForSelector('#induct.on');
  await page.click('#inSkip'); const locked = await page.isDisabled('#inNext'); if (!locked) errors.push('safety briefing could be skipped');
  await page.click('#inAgree'); await page.screenshot({ path: `${out}${name}-induction.jpg`, quality: 80, type: 'jpeg' }); await page.click('#inNext');
  if (!(await page.evaluate(() => window.__aurikx.game.shift.running))) errors.push('shift did not start after induction');
  if (errors.length) { failed = true; console.error(`✗ ${name}:`, errors); } else console.log(`✓ ${name}: no errors`);
  await page.close();
}
await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
