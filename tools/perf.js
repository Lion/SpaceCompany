#!/usr/bin/env node
/*
 * Start-up time, download size and frame rate, on this machine.
 *   node tools/perf.js [root] [w] [h] [dpr] [cpu slowdown]
 * Without a graphics card (most servers) everything is drawn by the processor, so
 * frame rates here are a floor, not what a laptop sees. Script time per frame is comparable.
 */
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const [root = path.join(__dirname, '..'), w = 1280, h = 800, dpr = 1, slow = 1] = process.argv.slice(2);
(async () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), files = ['index.html', 'css/style.css', ...[...html.matchAll(/src="([^"]+\.js)"/g)].map(m => m[1]), ...(fs.existsSync(path.join(root, 'assets/fonts')) ? ['assets/fonts/grandstander.woff2', 'assets/fonts/nunito.woff2'] : [])];
  const zlib = require('zlib'), raw = files.map(f => fs.readFileSync(path.join(root, f))), size = raw.reduce((s, b) => s + b.length, 0), gz = raw.reduce((s, b, i) => s + (/woff2/.test(files[i]) ? b.length : zlib.gzipSync(b).length), 0);
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
  if (+slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +slow });
  await page.route(/fonts\.g/, r => r.abort());
  await page.addInitScript(() => { const raf = window.requestAnimationFrame; let n = 0; window.__f = []; window.requestAnimationFrame = cb => raf(t => { if (!n++) window.__first = performance.now(); cb(t); }); });
  await page.goto('file://' + path.resolve(root, 'index.html')); await page.waitForFunction(() => window.__first);
  const start = await page.evaluate(() => Math.round(window.__first)), out = { download: (size / 1024).toFixed(0) + ' KB (' + (gz / 1024).toFixed(0) + ' KB gzipped)', 'first frame': start + ' ms' };
  for (const [map, x, y, t] of [['earth', '', '', 10], ['earth', 45, 18, 10], ['earth', 45, 18, 120], ['mars', '', '', 0], ['proxima', '', '', 0]]) {
    out[map + ' ' + (x || 'spawn') + (t === 120 ? ' night' : '')] = await page.evaluate(async ([map, x, y, t]) => {
      const S = SC.S, sp = SC.MAPS[map].spawn; S.flags.prologueDone = S.flags.woke = S.flags.greeted = S.flags.talked = true; S.flags.inBed = false; S.map = map; S.time = t; SC.dialogue.queue = []; SC.dialogue.open = false; document.getElementById('dialogue').classList.remove('open');
      S.player.x = ((x || sp.x) + 0.5) * 32; S.player.y = ((y || sp.y) + 0.5) * 32;
      const t0 = performance.now(); SC.render(t0 / 1000); const enter = performance.now() - t0; await new Promise(r => setTimeout(r, 900));
      const real = SC.render, js = []; SC.render = q => { const a = performance.now(); real(q); js.push(performance.now() - a); }; let n = 0, a = performance.now(), last = a, worst = 0;
      await new Promise(r => { (function f() { const now = performance.now(); n++; worst = Math.max(worst, now - last); last = now; S.player.x += 3; if (now - a > 1500) r(); else requestAnimationFrame(f); }()); });
      SC.render = real; js.sort((p, q) => p - q);
      return Math.round(n / ((performance.now() - a) / 1000)) + ' fps walking, script ' + js[js.length >> 1].toFixed(1) + ' ms (95th ' + js[Math.floor(js.length * 0.95)].toFixed(1) + '), arriving ' + enter.toFixed(0) + ' ms';
    }, [map, x, y, t]);
  }
  console.log(root, w + 'x' + h + '@' + dpr, JSON.stringify(out, null, 1)); await b.close();
})();
