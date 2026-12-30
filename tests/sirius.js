#!/usr/bin/env node
/*
 * Brightspire, over and above what tests/worlds.js looks at: everybody really is drawn differently, the pub and
 * the Shade can be got into and out of, Flicker can be found and taken home, every sign can be read, both
 * shifts are up at the right times, and it all fits (and keeps up) on a phone.
 *   node tests/sirius.js [folder for pictures]
 */
const { chromium } = require('playwright'), path = require('path'), PICS = process.argv[2];
let failures = 0; const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failures++; };
(async () => {
  const browser = await chromium.launch(), errors = [];
  const open = async (o) => {
    const page = await (await browser.newContext(o)).newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto('file://' + path.join(__dirname, '..', 'index.html') + '?play&weather=clear'); await page.waitForTimeout(1200);
    await page.evaluate(() => { SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); const S = SC.S, m = SC.MAPS.sirius; Object.assign(S.flags, { prologueDone: true, inBed: false, talked: true, woke: true, greeted: true, visited_sirius: true, met_ember: true }); S.prologue = SC.data.prologue.length; S.quest = 40; S.map = 'sirius'; S.player.x = (m.spawn.x + 0.5) * 32; S.player.y = (m.spawn.y + 0.5) * 32;
      window.talkOut = () => { for (let i = 0; SC.dialogue.open && i < 200; i++) { if (SC.dialogue.asking) SC.choose(0); else SC.advanceDialogue(); } }; window.stand = (x, y) => { const s = SC.safeSpot(x, y); S.player.x = (s.x + 0.5) * 32; S.player.y = (s.y + 0.5) * 32; SC.rt.path = null; }; });
    await page.waitForTimeout(900); return page;
  };
  const pic = async (page, n) => { if (PICS) { require('fs').mkdirSync(PICS, { recursive: true }); await page.waitForTimeout(500); await page.screenshot({ path: path.join(PICS, n + '.png') }); } };

  const desk = async () => {
    const page = await open({ viewport: { width: 1200, height: 800 } });
    const r = await page.evaluate(() => {
      const m = SC.map(), out = { same: [], bad: [] }, seen = {};
      // (the sheets keep identical pictures only once, so two that are alike are in the same place)
      m.npcs.forEach(n => ['c_', 'p_'].forEach(p => { const q = PIXEL_DATA.sprites[p + n.look]; if (!q || !Pixels.has(p + n.look)) return out.bad.push('no ' + p + n.look); const k = p + JSON.stringify(q.f[0].slice(0, 5)); if (q.f[0][3] * q.f[0][4] < 200) out.bad.push(p + n.look + ' is blank'); if (seen[k]) out.same.push(n.name + ' and ' + seen[k]); seen[k] = n.name; }));
      m.props.concat(SC.MAPS.snuffers.props).forEach(p => { if (p.sprite && !Pixels.has(p.sprite)) out.bad.push('no picture of ' + p.sprite); }); out.people = m.npcs.length;
      const signs = m.props.filter(p => p.label === 'Read' || /notice|sign/.test(p.sprite)); out.signs = signs.length; signs.forEach(p => { stand(p.x, p.y + 1); const q = SC.playerTile(); if (Math.hypot(q.x - p.x, q.y - p.y) > 2.3) out.bad.push('sign out of reach at ' + p.x + ',' + p.y); if (!(p.lines || []).length || p.lines.some(l => l.length > 200)) out.bad.push('sign at ' + p.x + ',' + p.y); });
      return out;
    });
    check(r.people >= 37 && !r.same.length && !r.bad.length, r.people + ' people, no two drawn alike, and a picture of everything ' + r.same.concat(r.bad).slice(0, 8).join('; ')); check(r.signs >= 10, r.signs + ' signs, all within reach and short enough');
    // Every way in: you can walk up to it, and nothing big is standing in front of it
    const doors = await page.evaluate(() => { const m = SC.map(), out = [], homes = m.props.filter(p => p.tall), t = m.spawn; homes.forEach(h => { const mid = h.x + (h.footprint[0] >> 1), what = (h.name || h.id) + ' at ' + h.x + ',' + h.y; if (!SC.findPath(t.x, t.y, (x, y) => y === h.y + 1 && x >= h.x && x < h.x + h.footprint[0])) out.push('no way to ' + what);
      const over = homes.find(q => q !== h && q.y > h.y && q.y < h.y + 4 && q.x <= mid && q.x + q.footprint[0] > mid); if (over) out.push(over.name + ' hides ' + what); }); const seen = {}; homes.forEach(h => { const k = h.sprite; if (seen[k]) out.push(h.name + ' is the same as ' + seen[k]); seen[k] = h.name; }); return { n: homes.length, out }; });
    check(doors.n > 80 && !doors.out.length, doors.n + ' ways in, all of them in plain sight and no two buildings alike ' + doors.out.slice(0, 6).join('; '));
    // In at the pub, and out again
    const door = await page.evaluate(() => { const m = SC.map(), p = m.props.find(p => p.id === 'snuffers'), W = SC.data.worlds.sirius.indoors[0]; stand(p.x + 2, p.y + 1); SC.interact({ kind: 'prop', prop: p, x: p.x, y: p.y }); return { out: W.out, x: p.x + 2, y: p.y + 1 }; }); await page.waitForTimeout(1300);
    const inn = await page.evaluate(() => { talkOut(); const m = SC.map(), t = SC.playerTile(); return { map: SC.S.map, stuck: SC.blocked(t.x, t.y), far: m.props.filter(p => p.lines && !SC.findPath(t.x, t.y, (x, y) => x >= p.x - 1 && x <= p.x + p.footprint[0] && y >= p.y - p.footprint[1] && y <= p.y + 1)).map(p => p.sprite) }; }); await pic(page, 'pub');
    await page.evaluate(() => { const p = SC.map().props.find(p => p.id === 'snuffersOut'); SC.interact({ kind: 'prop', prop: p, x: p.x, y: p.y }); }); await page.waitForTimeout(1300); const back = await page.evaluate(() => ({ map: SC.S.map, at: SC.playerTile() }));
    check(door.out[0] === door.x && door.out[1] === door.y && inn.map === 'snuffers' && !inn.stuck && !inn.far.length && back.map === 'sirius' && Math.hypot(back.at.x - door.x, back.at.y - door.y) < 3, 'the Snuffer\'s Arms: in, a feel about, and out where you came in ' + JSON.stringify([door, inn, back]));
    // Through the crack
    const go = async id => { await page.evaluate(id => { const p = SC.map().props.find(p => p.id === id); stand(p.x, p.y + 1); SC.interact({ kind: 'prop', prop: p, x: p.x, y: p.y }); talkOut(); }, id); await page.waitForTimeout(1100); return page.evaluate(() => { talkOut(); return SC.playerTile(); }); };
    const inside = await go('shadeIn'), ways = await page.evaluate(() => { const t = SC.playerTile(); return ['snowman'].every(id => { const p = SC.map().props.find(p => p.id === id); return !!SC.findPath(t.x, t.y, (x, y) => Math.abs(x - p.x) + Math.abs(y - p.y) === 1); }); }); await pic(page, 'shade'); const outside = await go('shadeOut');
    check(inside.y < 31 && inside.x > 176 && ways && outside.y > 33, 'a crack in the cliff leads into the Shade and back ' + JSON.stringify([inside, outside]));
    // Flicker
    const f = await page.evaluate(() => { const S = SC.S, m = SC.map(), kid = m.npcs.concat(SC.folk()).find(n => n.id === 'sparkKid'); SC.talkTo(kid); talkOut(); const q = m.props.find(p => p.questId === 'emberPet'); if (!q) return { state: S.side.emberPet }; const way = !!SC.findPath(m.spawn.x, m.spawn.y, (x, y) => Math.abs(x - q.x) + Math.abs(y - q.y) === 1); SC.interact({ kind: 'prop', prop: q, index: m.props.indexOf(q), x: q.x, y: q.y }); talkOut(); SC.talkTo(kid); talkOut(); return { at: [q.x, q.y], way, state: S.side.emberPet }; });
    check(f.way && f.state === 'done', 'Flicker can be found in the Choir, and goes home ' + JSON.stringify(f));
    // Two shifts: somebody's always up
    const up = await page.evaluate(() => { SC.update = () => { }; const D = SC.dayOf('sirius').length, by = {}; for (let i = 0; i < D * 10; i++) { SC.S.time += 0.1; SC.tickLives(0.1); if (i % 50 === 0) { const h = Math.floor(SC.hour()), n = SC.folk().filter(n => n.life.what !== 'sleep').length; by[h] = Math.min(by[h] === undefined ? 99 : by[h], n); } } return Array.from({ length: 24 }, (_, h) => by[h]); });
    check(up.length === 24 && Math.min(...up) >= 5, 'at any hour at least ' + Math.min(...up) + ' people are up (' + up.join(' ') + ')'); await page.close();
  };
  const phone = async () => {
    const page = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); await page.evaluate(() => stand(111, 62)); await page.waitForTimeout(1500); await pic(page, 'phone');
    const r = await page.evaluate(() => new Promise(done => { const m = SC.map(), small = []; m.npcs.filter(n => n.x >= 0 && Math.hypot(n.x - 111, n.y - 62) < 9).forEach(n => { const b = SC.boxOf({ kind: 'npc', npc: n, x: n.x, y: n.y }), k = SC.view.scale; if (Math.min(b.x1 - b.x0, b.y1 - b.y0) * k < 30) small.push(n.name); }); let n = 0, t0 = 0, work = 0; const draw = SC.render; SC.render = function () { const t = performance.now(); draw.apply(this, arguments); work += performance.now() - t; n++; }; setTimeout(() => done({ ms: work / Math.max(1, n), n, small, wide: document.documentElement.scrollWidth }), 2500); }));
    check(r.wide <= 390 && !r.small.length, 'it fits on a phone, and people are big enough to tap ' + JSON.stringify(r)); check(r.n > 0 ? r.ms < 22 : true, 'drawing the Hearth takes ' + r.ms.toFixed(1) + ' ms'); await page.close();
  };
  await Promise.all([desk(), phone()]); check(!errors.length, 'no page errors ' + errors.slice(0, 3).join('; '));
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
