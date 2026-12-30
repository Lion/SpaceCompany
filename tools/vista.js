#!/usr/bin/env node
/*
 * A picture of a whole map, or part of one, in the game's own art:
 *   node tools/vista.js out.png [map] [x0 y0 x1 y1] [time of day, 0 noon to .5 midnight]
 * It moves the camera about and joins the pieces up.
 */
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const [out, id = 'earth', a, b, c, d, t = 0.02] = process.argv.slice(2), VW = 1536, VH = 1152;
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: VW, height: VH } });
  page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto('file://' + path.resolve(__dirname, '../index.html') + '?play&weather=clear'); await page.waitForFunction(() => window.SC && SC.render && document.documentElement.classList.contains('ready'));
  await page.addStyleTag({ content: '.hud,#dialogue{display:none!important}' });
  const m = await page.evaluate(([id, t]) => { const S = SC.S; S.map = id; Object.assign(S.flags, { inBed: true, /* (hides you) */ prologueDone: true, greeted: true, talked: true, woke: true }); S.prologue = 99; S.time = 2400 + t * 240; SC.dialogue.queue = []; SC.dialogue.open = false; return { W: SC.map().W, H: SC.map().H }; }, [id, +t]);
  await page.waitForTimeout(700);
  const k = await page.evaluate(() => SC.view.scale * 32), box = a === undefined ? [0, 0, m.W, m.H] : [a, b, c, d].map(Number), tw = VW / k, th = VH / k, W = (box[2] - box[0]) * k, H = (box[3] - box[1]) * k, f = Math.min(1, 2400 / Math.max(W, H));
  await page.evaluate(([w, h]) => { const c = window.__big = document.createElement('canvas'); c.width = w; c.height = h; }, [Math.round(W * f), Math.round(H * f)]);
  for (let y = box[1]; y < box[3]; y += th - 2) for (let x = box[0]; x < box[2]; x += tw - 2) {
    await page.evaluate(([x, y, t]) => { SC.S.time = 2400 + t * 240; SC.S.player.x = x * 32; SC.S.player.y = y * 32; }, [Math.min(x + tw / 2, m.W - 1), Math.min(y + th / 2, m.H - 1), +t]);
    await page.waitForTimeout(260);
    await page.evaluate(([x0, y0, k, f]) => new Promise(r => requestAnimationFrame(() => { const v = SC.view, s = document.getElementById('game') || document.querySelector('canvas'), g = window.__big.getContext('2d'); g.drawImage(s, 0, 0, s.width, s.height, (v.camX / 32 - x0) * k * f, (v.camY / 32 - y0) * k * f, v.w * f, v.h * f); r(); })), [box[0], box[1], k, f]);
  }
  const size = await page.evaluate(() => { const c = window.__big; document.body.appendChild(c); c.style.cssText = 'position:fixed;left:0;top:0;z-index:9999;width:' + c.width + 'px;height:' + c.height + 'px;max-width:none'; return { width: c.width, height: c.height }; });
  await page.setViewportSize(size); await page.screenshot({ path: out }); await browser.close();
})();
