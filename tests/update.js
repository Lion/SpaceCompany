#!/usr/bin/env node
/* A page left open, or remembered by the browser, moves itself to a new version, once, and keeps the save:  node tests/update.js */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), root = path.resolve(__dirname, '..');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp' }; let version = null, pages = 0, failures = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) failures++; };
(async () => {
  const server = http.createServer((q, r) => {
    const f = q.url.split('?')[0].replace(/\/$/, '/index.html'); let body; try { body = fs.readFileSync(path.join(root, path.normalize(f))); } catch (e) { r.writeHead(404); return r.end(); }
    if (f === '/index.html') { pages++; if (version && /[?&]v=/.test(q.url) && !version.stuck) body = String(body).replace(/data-version="\w*"/, 'data-version="' + version.v + '"'); }
    if (f === '/version.json' && version) body = JSON.stringify({ version: version.v });
    r.writeHead(200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); r.end(body);
  }).listen(0, '127.0.0.1'); await new Promise(r => server.once('listening', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/?play', browser = await chromium.launch(), ctx = await browser.newContext(), page = await ctx.newPage(), ready = () => page.waitForFunction(() => window.SC && document.documentElement.classList.contains('ready'));
  await page.goto(url); await ready(); await page.waitForTimeout(800); check(pages === 1, 'an up-to-date page stays put');
  await page.evaluate(() => { SC.S.res.wood = 7; SC.save(); });
  version = { v: 'newer1' }; await page.goto(url); await page.waitForURL(/v=newer1/, { timeout: 8000 }).catch(() => {}); await ready(); await page.waitForTimeout(800);
  check(await page.evaluate(() => SC.VERSION) === 'newer1' && await page.evaluate(() => Math.floor(SC.S.res.wood)) === 7, 'an old copy loads the new version, with the save intact');
  version = { v: 'newer2', stuck: true }; pages = 0; await page.goto(url); await page.waitForTimeout(3000); check(pages <= 2, 'and never goes round in circles');
  await browser.close(); server.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
