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
    await page.goto('file://' + path.resolve(__dirname, '../index.html') + '?play&weather=clear');
    await page.waitForFunction(() => window.SC && document.documentElement.classList.contains('ready')); await page.waitForTimeout(1000);
    await page.evaluate(() => {
      const S = SC.S; SC.dialogue.queue = []; SC.dialogue.open = false; SC.dialogue.onDone = null; document.getElementById('dialogue').classList.remove('open');
      Object.assign(S.flags, { inBed: false, prologueDone: true, greeted: true, talked: true, woke: true }); S.prologue = SC.data.prologue.length; S.map = 'earth'; S.quest = 4;
      S.unlocked = ['miner', 'lumber', 'gemdrill', 'lab']; ['wood', 'metal', 'gem'].forEach(r => { S.seen[r] = true; S.res[r] = 40; });
      S.player.x = 172 * 32; S.player.y = 98 * 32; SC.ui.dirtyQuest = SC.ui.dirtyBuild = SC.ui.dirtyResources = true;
    });
    await page.waitForTimeout(500);
    const pos = () => page.evaluate(() => [SC.S.player.x, SC.S.player.y, !!SC.rt.path].join()), start = await pos();
    const isOpen = id => page.evaluate(id => { const e = document.getElementById(id); return /buildMenu|level|gameMenu/.test(id) ? e.classList.contains('open') : !e.classList.contains('collapsed'); }, id);
    const pic = async n => { if (pics) await page.screenshot({ path: path.join(pics, 'touch-' + name + '-' + n + '.png') }); };
    await pic('start');
    const cover = await page.evaluate(() => { let n = 0; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) if (document.elementFromPoint((i + .5) * innerWidth / 40, (j + .5) * innerHeight / 40).id !== 'world') n++; return n / 16; });
    check(cover < 20, name + ': the world keeps the screen (controls cover ' + cover.toFixed(1) + '%)');
    for (const [id, opens] of [['buildBtn', 'buildMenu'], ['menuBtn', 'level'], ['gameBtn', 'gameMenu'], ['quest', 'quest'], ['resources', 'resources']]) {
      const b = await page.locator('#' + id).boundingBox(); let through = 0, shut = 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if (await page.evaluate(([x, y]) => document.elementFromPoint(x, y).id === 'world', [b.x + 1 + (b.width - 2) * i / 4, b.y + 1 + (b.height - 2) * j / 2])) through++;
      // Near a corner, well away from the lettering
      await page.touchscreen.tap(b.x + b.width - 3, b.y + 4); for (let t = 0; t < 20 && !await isOpen(opens); t++) await page.waitForTimeout(50); if (!await isOpen(opens)) shut++;
      await pic(opens);
      if (/Btn$/.test(id)) await page.touchscreen.tap(viewport.width * 0.4, viewport.height - 12);
      else await page.locator('#' + id + ' button').first().tap();
      for (let t = 0; t < 20 && await isOpen(opens); t++) await page.waitForTimeout(50);
      check(!through && !shut && b.height >= 44 && !await isOpen(opens) && await pos() === start, name + ': ' + id + ' takes taps edge to edge, opens, folds away, and you stay put (' + [through, shut, Math.round(b.height), await pos() === start] + ')');
    }
    // The map: a tap anywhere on the small one opens it, fog hides where you haven't been, and dragging moves the map and not you
    const mb = await page.locator('#miniMapBtn').boundingBox(), sheetOpen = () => page.evaluate(() => document.getElementById('mapSheet').classList.contains('open'));
    const clear = await page.evaluate(() => ['quest', 'menuBtn', 'gameBtn', 'buildBtn', 'resources'].every(id => { const a = document.getElementById(id).getBoundingClientRect(), b = document.getElementById('miniMapBtn').getBoundingClientRect(); return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom; }));
    await page.touchscreen.tap(mb.x + 4, mb.y + 4); await page.waitForTimeout(400); const mapUp = await sheetOpen(); await pic('map');
    const fog = await page.evaluate(() => { const c = document.getElementById('bigMap'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, t = 0; for (let i = 0; i < d.length; i += 400) { t++; if ((d[i] === 10 && d[i + 1] === 8) || (d[i] === 18 && d[i + 1] === 14)) n++; } return n / t; });
    const shot = () => page.evaluate(() => document.getElementById('bigMap').toDataURL().length), z0 = await shot();
    await page.locator('#mapOut').tap(); await page.waitForTimeout(100); const z1 = await shot(); await page.locator('#mapClose').tap(); await page.waitForTimeout(150);
    check(clear && mapUp && fog > 0.2 && fog < 0.98 && z0 !== z1 && !await sheetOpen() && await pos() === start, name + ': the small map opens the whole one, with fog over the unexplored, and closes again (' + [clear, mapUp, fog.toFixed(2), z0 !== z1] + ')');
    // Placing: nothing is built by touching the world. Drag, tap, then press Place (or Cancel)
    const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), mid = [viewport.width / 2, viewport.height / 2];
    const drag = async (dx, dy) => { await touch('touchStart', ...mid); for (let i = 1; i <= 8; i++) { await touch('touchMove', mid[0] + dx * i / 8, mid[1] + dy * i / 8); await page.waitForTimeout(20); } await touch('touchEnd'); await page.waitForTimeout(60); };
    const state = () => page.evaluate(() => ({ n: SC.S.buildings.earth.length, x: SC.mouse.tx, y: SC.mouse.ty, on: !!SC.rt.buildMode, open: document.getElementById('placeBar').classList.contains('open'), ok: !document.getElementById('placeGo').disabled, seen: SC.rt.buildMode ? [((SC.mouse.tx + .5) * 32 - SC.view.camX) * SC.view.scale, ((SC.mouse.ty + .5) * 32 - SC.view.camY) * SC.view.scale] : null })), choose = async () => { await page.locator('#buildBtn').tap(); await page.locator('#buildMenu .bm-item:not([disabled])').first().tap(); await page.waitForTimeout(150); };
    await choose(); const p0 = await state(); await pic('place'); await drag(90, 0); const p1 = await state(); await page.touchscreen.tap(mid[0] - 60, mid[1] - 40); await page.waitForTimeout(80); const p2 = await state();
    await page.locator('#placeStop').tap(); await page.waitForTimeout(80); const p3 = await state();
    check(p0.on && p0.open && p0.ok && p1.x > p0.x && p1.y === p0.y && (p2.x !== p1.x || p2.y !== p1.y) && p2.n === p0.n && p2.on && !p3.on && !p3.open && p3.n === p0.n && await pos() === start, name + ': dragging and tapping only move the preview, and Cancel builds nothing ' + JSON.stringify([p0, p1, p2, p3].map(p => [p.n, p.x, p.y])));
    // Held at the edge, the view goes along, and the preview stays in sight
    await choose(); await touch('touchStart', ...mid); for (let i = 1; i <= 10; i++) { await touch('touchMove', mid[0] - i * viewport.width / 21, mid[1]); await page.waitForTimeout(16); } await page.waitForTimeout(700); const e1 = await state(); await touch('touchEnd'); await page.waitForTimeout(100);
    const moved = await page.evaluate(() => SC.S.player.x - (SC.view.camX + SC.view.w / SC.view.scale / 2)); check(moved > 40 && e1.seen[0] > 0 && e1.seen[0] < viewport.width, name + ': the view follows a building dragged to the edge (' + Math.round(moved) + ')');
    await page.locator('#placeStop').tap(); await choose(); const b0 = await state(); await page.locator('#placeGo').tap(); await page.waitForTimeout(900); const b1 = await state(), where = await page.evaluate(() => { const b = SC.S.buildings.earth.slice(-1)[0]; return [b.x, b.y, SC.rt.look]; });
    check(b1.n === b0.n + 1 && where[0] === b0.x && where[1] === b0.y && !where[2] && !b1.on && await pos() === start, name + ': Place builds it where it was shown, and the view comes back to you');
    // Signs, doors and people: the top of the picture, the bubble and a near miss all count
    const things = await page.evaluate(() => { const m = SC.map(), out = [], seen = {}; m.props.forEach((p, i) => { const k = p.sprite; if (seen[k] || !SC.interactable({ kind: 'prop', prop: p, index: i }) || p.kind === 'way' || p.kind === 'passage' || p.kind === 'bus' || p.kind === 'cache' || !/fingerpost|siteSign|signpost|milestone|well|h_bakery|h_forge|scarecrow|chalkboard/.test(k)) return; seen[k] = 1; out.push(i); }); return out; });
    await page.evaluate(() => { const m = SC.map(); m.npcs = m.npcs.filter(n => !n.wander && !n.life); });      // (nobody strolling in front of them)
    let missed = []; const tapThing = async (i, where) => {
      const at = await page.evaluate(([i, where]) => {
        const S = SC.S, p = SC.map().props[i], e = SC.entityAt(p.x, p.y), tiles = SC.tilesOf(e); let spot = null;
        for (let r = 1; r < 5 && !spot; r++) for (const [dx, dy] of [[0, r], [r, r], [-r, r], [r, 0], [-r, 0]]) { const x = p.x + dx, y = p.y + dy; if (!SC.blocked(x, y)) { spot = [x, y]; break; } }
        if (!spot) return null; S.player.x = (spot[0] + .5) * 32; S.player.y = (spot[1] + .5) * 32; S.player.dir = 'up'; SC.rt.path = null; SC.rt.touchUsed = true; SC.render(performance.now() / 1000);
        const v = SC.view, b = SC.boxOf(e), w = b.x1 - b.x0, q = SC.rt.prompt, to = (x, y) => [(x - v.camX) * v.scale, (y - v.camY) * v.scale], same = q && SC.nearbyTarget().prop === p;
        return where === 'top' ? to((b.x0 + b.x1) / 2, b.y0 + 4) : where === 'icon' ? (same ? to(q.x, q.y) : null) : w < 30 && !SC.interactable(SC.entityAt(Math.floor((b.x1 + 5) / 32), Math.floor((b.y0 + b.y1) / 64))) ? to(b.x1 + 5, (b.y0 + b.y1) / 2) : null;   // (unless that's something else's spot)
      }, [i, where]);
      if (!at || at[1] < 60 || at[1] > viewport.height - 130 || at[0] < 20 || at[0] > viewport.width - 20 || !await page.evaluate(([x, y]) => [-14, 0, 14].every(d => document.elementFromPoint(x, y + d).id === 'world'), at)) return;       // (a browser gives a tap that close to a button to the button)
      const want = await page.evaluate(i => SC.map().props[i].lines[0], i); await page.touchscreen.tap(at[0], at[1]); let got = null; for (let t = 0; t < 30 && !got; t++) { await page.waitForTimeout(40); got = await page.evaluate(() => SC.dialogue.open ? SC.dialogue.line : null); }
      tries++; if (got !== want) missed.push([await page.evaluate(i => SC.map().props[i].sprite, i), where, got]);
      await page.evaluate(() => { SC.dialogue.queue = []; SC.dialogue.onDone = null; SC.dialogue.open = false; document.getElementById('dialogue').classList.remove('open'); });
    }; let tries = 0;
    for (const i of things) for (const where of ['top', 'icon', 'side']) await tapThing(i, where);
    await page.evaluate(() => { const p = SC.map().props.find(p => p.sprite === 'fingerpost'); SC.S.player.x = (p.x + 1.5) * 32; SC.S.player.y = (p.y + 1.5) * 32; SC.rt.path = null; }); await page.waitForTimeout(150); await pic('sign');
    check(tries >= 8 && !missed.length, name + ': signs and doors open wherever you tap them (' + tries + ' taps' + (missed.length ? ', missed ' + JSON.stringify(missed) : '') + ')');
    // (nor a cat, who'd come over to say hello and get tapped instead of the ground)
    await page.evaluate(() => { const m = SC.map(); m.npcs = m.npcs.filter(n => !n.cat); SC.S.player.x = 171.5 * 32; SC.S.player.y = 98.5 * 32; SC.rt.path = null; }); await page.waitForTimeout(100);
    await page.evaluate(() => { const d = Pixels.draw; window.pins = 0; Pixels.draw = function (g, n) { if (n === 'pin') window.pins++; return d.apply(this, arguments); }; });
    await page.touchscreen.tap(viewport.width / 2 + 60, viewport.height / 2 + 30); await page.waitForTimeout(300); await pic('pin'); const pinned = await page.evaluate(() => window.pins); await page.waitForTimeout(3000);
    const gone = await page.evaluate(async () => { const a = window.pins; await new Promise(r => setTimeout(r, 300)); return !SC.rt.path && window.pins === a; });
    check(pinned > 0 && gone, name + ': a pin marks where you are walking to, and goes when you arrive');
    check(await pos() !== start, name + ': tapping the ground still walks there');
    // Dragging: you go after the finger, turn when it turns, stop when it lifts, and don't open what you started on
    const at = () => page.evaluate(() => [SC.S.player.x, SC.S.player.y, SC.dialogue.open || SC.rt.panelOpen || !!SC.rt.path || !!SC.rt.follow]), put = (x, y) => page.evaluate(([x, y]) => { SC.S.player.x = (x + .5) * 32; SC.S.player.y = (y + .5) * 32; SC.rt.path = SC.rt.action = null; SC.S.buildings.earth = []; }, [x, y]);
    await put(171, 98); await page.waitForTimeout(150); const d0 = await at(); await touch('touchStart', ...mid); for (let i = 1; i <= 6; i++) { await touch('touchMove', mid[0] + i * 15, mid[1]); await page.waitForTimeout(16); } await page.waitForTimeout(600); const d1 = await at(); await pic('drag');
    await touch('touchMove', mid[0], mid[1] + 90); await page.waitForTimeout(500); const d2 = await at(); await touch('touchEnd'); await page.waitForTimeout(80); const d3 = await at(); await page.waitForTimeout(300); const d4 = await at();
    check(d1[0] > d0[0] + 50 && Math.abs(d1[1] - d0[1]) < 45 && d2[1] > d1[1] + 40 && !d4[2] && d3[0] === d4[0] && d3[1] === d4[1], name + ': you follow a dragged finger, and stop when it lifts ' + JSON.stringify([d0, d1, d2, d3, d4].map(p => p.slice(0, 2).map(Math.round))));
    await page.evaluate(() => { const m = SC.map(); m.npcs = m.npcs.filter(n => !n.cat); }); await put(171, 98); await page.waitForTimeout(100); await touch('touchStart', mid[0] - 70, mid[1]); await page.waitForTimeout(800); const h1 = await at(); await touch('touchEnd'); check(h1[0] < d0[0] - 40, name + ': holding still on the ground works too');
    // Straight at the workshop, with the finger held on the far side of it: you stop at the wall, and don't set off round it
    const wall = await page.evaluate(() => { const S = SC.S, w = SC.map().props.find(p => p.sprite === 'h_workshop'), x = (w.x + 1.5) * 32, v = SC.view; S.player.x = x; S.player.y = (w.y + 3.5) * 32; SC.rt.follow = {}; let off = 0; for (let n = 0; n < 240; n++) { SC.rt.follow.x = (x - v.camX) * v.scale; SC.rt.follow.y = ((w.y - 4) * 32 - v.camY) * v.scale; SC.update(1 / 60); off = Math.max(off, Math.abs(S.player.x - x)); } const out = { off, gap: S.player.y / 32 - (w.y + 1), path: !!SC.rt.path, moving: S.player.moving }; SC.rt.follow = null; return out; });
    check(wall.off < 2 && wall.gap > -0.4 && wall.gap < 0.8 && !wall.path && !wall.moving, name + ': and stop at a wall rather than wander round it ' + JSON.stringify(wall));
    const sign = await page.evaluate(() => { const S = SC.S, m = SC.map(), p = m.props.find(p => p.sprite === 'siteSign'); S.player.x = (p.x + 1.5) * 32; S.player.y = (p.y + 1.5) * 32; SC.rt.path = null; SC.render(performance.now() / 1000); const v = SC.view; return [((p.x + 1.5) * 32 - v.camX) * v.scale, ((p.y + .5) * 32 - v.camY) * v.scale]; });
    await touch('touchStart', ...sign); for (let i = 1; i <= 6; i++) { await touch('touchMove', sign[0], sign[1] + i * 20); await page.waitForTimeout(16); } await page.waitForTimeout(300); await touch('touchEnd'); await page.waitForTimeout(100); const s1 = await at();
    await page.evaluate(() => { const p = SC.map().props.find(p => p.sprite === 'siteSign'); SC.S.player.x = (p.x + 1.5) * 32; SC.S.player.y = (p.y + 1.5) * 32; }); await page.waitForTimeout(100); await touch('touchStart', ...sign); await page.waitForTimeout(500); await touch('touchEnd'); await page.waitForTimeout(150); const s2 = await page.evaluate(() => SC.dialogue.open);
    check(!s1[2] && s2, name + ': a drag that starts on a sign doesn\'t read it, and a slow tap does');
    check(!errors.length, name + ': no page errors ' + errors.join('; ')); await ctx.close();
  };
  await Promise.all([run('upright', { width: 390, height: 664 }), run('sideways', { width: 750, height: 342 }), run('small', { width: 320, height: 568 })]);
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
