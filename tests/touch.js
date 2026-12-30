#!/usr/bin/env node
/*
 * The controls on a phone, with real taps, at three screen sizes:
 *   node tests/touch.js [folder for pictures]
 * Every part of a button or card must take its own tap (never walk you across the map), the
 * menus must open and fold away, and the world must keep most of the screen.
 */
const path = require('path'), { chromium, devices } = require('playwright');
const pics = process.argv[2]; let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) failures++; };
(async () => {
  const browser = await chromium.launch();
  const run = async (name, viewport) => {
    const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport }), page = await ctx.newPage(), errors = [];
    page.setDefaultTimeout(5000); page.on('pageerror', e => errors.push(e.message));
    await page.goto('file://' + path.resolve(__dirname, '../index.html') + '?weather=clear');
    await page.waitForFunction(() => window.SC && document.documentElement.classList.contains('ready')); await page.waitForTimeout(1000);
    await page.evaluate(() => {
      const S = SC.S; SC.dialogue.queue = []; SC.dialogue.open = false; SC.dialogue.onDone = null; document.getElementById('dialogue').classList.remove('open');
      Object.assign(S.flags, { inBed: false, prologueDone: true, greeted: true, talked: true, woke: true }); S.prologue = SC.data.prologue.length; S.map = 'earth'; S.quest = 4;
      S.unlocked = ['miner', 'lumber', 'gemdrill', 'lab']; ['wood', 'metal', 'gem'].forEach(r => { S.seen[r] = true; S.res[r] = 40; });
      S.player.x = 172 * 32; S.player.y = 98 * 32; SC.ui.dirtyQuest = SC.ui.dirtyBuild = SC.ui.dirtyResources = true;
    });
    await page.waitForTimeout(500);
    const pos = () => page.evaluate(() => [SC.S.player.x, SC.S.player.y, !!SC.rt.path].join()), start = await pos();
    const isOpen = id => page.evaluate(id => { const e = document.getElementById(id); return /buildMenu|level/.test(id) ? e.classList.contains('open') : !e.classList.contains('collapsed'); }, id);
    const pic = async n => { if (pics) await page.screenshot({ path: path.join(pics, 'touch-' + name + '-' + n + '.png') }); };
    await pic('start');
    const cover = await page.evaluate(() => { let n = 0; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) if (document.elementFromPoint((i + .5) * innerWidth / 40, (j + .5) * innerHeight / 40).id !== 'world') n++; return n / 16; });
    check(cover < 20, name + ': the world keeps the screen (controls cover ' + cover.toFixed(1) + '%)');
    for (const [id, opens] of [['buildBtn', 'buildMenu'], ['menuBtn', 'level'], ['quest', 'quest'], ['resources', 'resources']]) {
      const b = await page.locator('#' + id).boundingBox(); let through = 0, shut = 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if (await page.evaluate(([x, y]) => document.elementFromPoint(x, y).id === 'world', [b.x + 1 + (b.width - 2) * i / 4, b.y + 1 + (b.height - 2) * j / 2])) through++;
      // Near a corner, well away from the lettering
      await page.touchscreen.tap(b.x + b.width - 3, b.y + 4); for (let t = 0; t < 20 && !await isOpen(opens); t++) await page.waitForTimeout(50); if (!await isOpen(opens)) shut++;
      await pic(opens);
      if (id === 'buildBtn' || id === 'menuBtn') await page.touchscreen.tap(viewport.width * 0.4, viewport.height - 12);
      else await page.locator('#' + id + ' button').first().tap();
      for (let t = 0; t < 20 && await isOpen(opens); t++) await page.waitForTimeout(50);
      check(!through && !shut && b.height >= 44 && !await isOpen(opens) && await pos() === start, name + ': ' + id + ' takes taps edge to edge, opens, folds away, and you stay put (' + [through, shut, Math.round(b.height), await pos() === start] + ')');
    }
    // The map: a tap anywhere on the small one opens it, fog hides where you haven't been, and dragging moves the map and not you
    const mb = await page.locator('#miniMapBtn').boundingBox(), sheetOpen = () => page.evaluate(() => document.getElementById('mapSheet').classList.contains('open'));
    const clear = await page.evaluate(() => ['quest', 'menuBtn', 'buildBtn', 'resources'].every(id => { const a = document.getElementById(id).getBoundingClientRect(), b = document.getElementById('miniMapBtn').getBoundingClientRect(); return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom; }));
    await page.touchscreen.tap(mb.x + 4, mb.y + 4); await page.waitForTimeout(400); const mapUp = await sheetOpen(); await pic('map');
    const fog = await page.evaluate(() => { const c = document.getElementById('bigMap'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, t = 0; for (let i = 0; i < d.length; i += 400) { t++; if ((d[i] === 226 && d[i + 1] === 205) || (d[i] === 214 && d[i + 1] === 191)) n++; } return n / t; });
    const shot = () => page.evaluate(() => document.getElementById('bigMap').toDataURL().length), z0 = await shot();
    await page.locator('#mapOut').tap(); await page.waitForTimeout(100); const z1 = await shot(); await page.locator('#mapClose').tap(); await page.waitForTimeout(150);
    check(clear && mapUp && fog > 0.2 && fog < 0.98 && z0 !== z1 && !await sheetOpen() && await pos() === start, name + ': the small map opens the whole one, with fog over the unexplored, and closes again (' + [clear, mapUp, fog.toFixed(2), z0 !== z1] + ')');
    await page.locator('#buildBtn').tap(); await page.locator('#buildMenu .bm-item:not([disabled])').first().tap(); await page.waitForTimeout(300);
    const label = await page.locator('#buildLabel').textContent(); await page.locator('#buildBtn').tap(); await page.waitForTimeout(60);
    check(label === 'Cancel' && await page.evaluate(() => !SC.rt.buildMode), name + ': the Build button cancels while you are placing something');
    await page.evaluate(() => { const d = Pixels.draw; window.pins = 0; Pixels.draw = function (g, n) { if (n === 'pin') window.pins++; return d.apply(this, arguments); }; });
    await page.touchscreen.tap(viewport.width / 2 + 60, viewport.height / 2 + 30); await page.waitForTimeout(300); await pic('pin'); const pinned = await page.evaluate(() => window.pins); await page.waitForTimeout(3000);
    const gone = await page.evaluate(async () => { const a = window.pins; await new Promise(r => setTimeout(r, 300)); return !SC.rt.path && window.pins === a; });
    check(pinned > 0 && gone, name + ': a pin marks where you are walking to, and goes when you arrive');
    check(await pos() !== start, name + ': tapping the ground still walks there');
    check(!errors.length, name + ': no page errors ' + errors.join('; ')); await ctx.close();
  };
  await Promise.all([run('upright', { width: 390, height: 664 }), run('sideways', { width: 750, height: 342 }), run('small', { width: 320, height: 568 })]);
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
