#!/usr/bin/env node
/* Measures how long a frame takes while walking about: node tools/fps.js [shot ...]  (STYLE=pixel, VIEW=phone, DPR=2, GPU=1) */
const { chromium } = require('playwright');
const { SHOTS, URL, setup } = require('./shots.js');
(async () => {
  const phone = process.env.VIEW === 'phone', names = process.argv.slice(2);
  const b = await chromium.launch(process.env.GPU ? { headless: false } : {});
  for (const n of names.length ? names : ['market', 'night', 'farm', 'ooliMarket']) {
    const p = await b.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: +(process.env.DPR || 1) });
    await p.goto(URL + '&weather=clear'); await p.waitForTimeout(700); await setup(p, SHOTS[n]); await p.waitForTimeout(+(process.env.WARM || 1500));
    const r = await p.evaluate(() => new Promise(done => {
      const js = [], gaps = []; let last = 0, t0 = performance.now(); const real = SC.render;
      SC.render = t => { const a = performance.now(); real(t); js.push(performance.now() - a); };
      (function f(now) { if (last) gaps.push(now - last); last = now; SC.S.player.x += Math.sin(now / 900) * 3; if (now - t0 < 6000) requestAnimationFrame(f); else { js.sort((a, b) => a - b); gaps.sort((a, b) => a - b); done({ fps: +(1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)).toFixed(1), jsMedian: +js[js.length >> 1].toFixed(2), js95: +js[Math.floor(js.length * .95)].toFixed(2), jsMax: +js[js.length - 1].toFixed(1) }); } })(performance.now());
    }));
    console.log(n, JSON.stringify(r)); await p.close();
  }
  await b.close();
})();
