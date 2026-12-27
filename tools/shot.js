#!/usr/bin/env node
/*
 * Screenshots of any place in the running game, for looking at the art.
 *   node tools/shot.js out.png map x y [time=night|day|dusk] [w=1280] [h=800] [dpr=1] [clean=1] [q=url query] [eval=js]
 *   node tools/shot.js --list jobs.json      (a list of the same arguments, one browser)
 * x y are tiles; the player stands there. root=<dir> shoots another checkout.
 */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const jobs = process.argv[2] === '--list' ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : [process.argv.slice(2)];
(async () => {
  const browser = await chromium.launch();
  const queue = jobs.slice();
  const worker = async () => { for (let job; (job = queue.shift());) {
    const [out, map, x, y] = job, o = { w: 1280, h: 800, dpr: 1, clean: 1, time: 'day', q: 'weather=clear', dir: 'down', wait: 700 };
    job.slice(4).forEach(s => { const i = String(s).indexOf('='); o[s.slice(0, i)] = s.slice(i + 1); });
    const ctx = await browser.newContext({ viewport: { width: +o.w, height: +o.h }, deviceScaleFactor: +o.dpr });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('PAGE ERROR', e.stack.split('\n').slice(0, 4).join(' | ')));
    page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) console.log(m.type(), m.text().slice(0, 200)); });
    await page.route(/fonts\.g/, r => r.abort());
    await page.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
    await page.goto('file://' + path.resolve(o.root || path.join(__dirname, '..'), 'index.html') + '?' + o.q);
    await page.waitForFunction(() => window.game && window.SC && SC.S);
    await page.evaluate(([map, x, y, o]) => {
      const S = SC.S, rooms = ['apartment', 'station', 'office'];
      if (!rooms.includes(map)) { S.prologue = SC.data.prologue.length; S.flags.prologueDone = S.flags.woke = S.flags.greeted = S.flags.talked = true; S.quest = Math.max(S.quest, 1); }
      else { S.flags.woke = true; }
      S.flags.inBed = false; S.map = map;
      const sp = SC.data.maps[map].spawn;
      S.player.x = ((x === '' || x == null ? sp.x : +x) + 0.5) * 32; S.player.y = ((y === '' || y == null ? sp.y : +y) + 0.5) * 32; S.player.dir = o.dir;
      const t = { day: 10, night: 120, dusk: 85 }[o.time]; S.time = t === undefined ? +o.time : t;
      SC.dialogue.open = false; SC.dialogue.queue = [];
      document.getElementById('dialogue').classList.remove('open');
      if (+o.clean) document.querySelectorAll('.hud').forEach(e => e.style.visibility = 'hidden');
      if (o.eval) (0, eval)(o.eval);
    }, [map, x, y, o]);
    await page.waitForTimeout(+o.wait);
    if (+o.clean) await page.evaluate(() => { document.getElementById('dialogue').classList.remove('open'); SC.dialogue.open = false; document.getElementById('fade').classList.remove('on'); });
    await page.waitForTimeout(300);
    await page.screenshot({ path: out, clip: o.clip ? (([a, b, c, d]) => ({ x: a, y: b, width: c, height: d }))(o.clip.split(',').map(Number)) : undefined });
    await ctx.close();
  } };
  await Promise.all([1, 2, 3, 4].map(worker));   // four at a time
  await browser.close();
})();
