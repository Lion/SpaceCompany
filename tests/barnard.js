#!/usr/bin/env node
/*
 * The Silent City: what tests/worlds.js doesn't look at. In at the door of the dance and out again, down the well and
 * back, across the ice, the lost music box, everybody's friends, and words that fit on a phone.
 *   node tests/barnard.js [folder for pictures]
 */
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
let failures = 0; const check = (ok, text) => { console.log((ok ? 'PASS ' : 'FAIL ') + text); if (!ok) failures++; };
(async () => {
  const browser = await chromium.launch(), url = 'file://' + path.resolve(__dirname, '../index.html') + '?play&weather=clear', errors = [];
  if (out) require('fs').mkdirSync(out, { recursive: true });
  const open = async opts => {
    const page = await (await browser.newContext(opts)).newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto(url); await page.waitForTimeout(1200);
    await page.evaluate(() => { SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); const S = SC.S, m = SC.MAPS.barnard; Object.assign(S.flags, { prologueDone: true, inBed: false, talked: true, woke: true, greeted: true, visited_barnard: true, met_watcher: true }); S.prologue = SC.data.prologue.length; S.quest = 40; S.map = 'barnard'; S.player.x = (m.spawn.x + .5) * 32; S.player.y = (m.spawn.y + .5) * 32; SC.rt.path = null;
      window.at = (x, y) => { const s = SC.safeSpot(x, y); S.player.x = (s.x + .5) * 32; S.player.y = (s.y + .5) * 32; SC.rt.path = null; return s; }; window.shut = () => { for (let i = 0; SC.dialogue.open && i < 80; i++) { if (SC.dialogue.asking) SC.choose(0); else SC.advanceDialogue(); } }; });
    return page;
  };
  const places = async () => {
    const page = await open({ viewport: { width: 1200, height: 800 } }), pic = async n => { if (out) { await page.waitForTimeout(500); await page.screenshot({ path: out + '/' + n + '.png' }); } };
    const r = await page.evaluate(() => {
      const m = SC.map(), way = (a, b) => SC.findPath(a[0], a[1], (x, y) => Math.abs(x - b[0]) + Math.abs(y - b[1]) <= 1), sp = [m.spawn.x, m.spawn.y], w = (() => { for (let i = 0; i < 4200; i++) { SC.S.time += .1; SC.tickLives(.1); } return m.npcs.find(n => n.id === 'watcher'); })(), q = SC.data.sideQuests.musicBox.item.at;
      return { watcher: Math.hypot(w.x - sp[0], w.y - sp[1]), city: !!way(sp, [104, 76]), ice: ['96,87', '183,78', '188,40'].every(k => { const [x, y] = k.split(','); return m.town.rows[+y][+x] === ':' && SC.walkableTile(m.tiles[+y][+x]); }), steps: [SC.surfaceAt(96, 87), SC.surfaceAt(104, 60)], box: !!way(sp, q) && !SC.entityAt(q[0], q[1]), shutIn: !way(sp, [189, 15]) };
    });
    check(r.watcher < 14, 'the Watcher is there when you land, whatever the time (' + r.watcher.toFixed(0) + ' tiles away)'); check(r.city, 'you can walk from the landing site to the Empty Square'); check(r.ice, 'you can walk on the canal and the sea'); check(r.steps.join() === 'glide,stone', 'ice and stone sound different underfoot'); check(r.box, 'the music box can be reached'); check(r.shutIn, 'the warm place can\'t be walked to');
    const use = async id => { await page.evaluate(id => { const p = SC.map().props.find(p => p.id === id); at(p.x + (p.footprint[0] >> 1), p.y + 1); SC.interact({ kind: 'prop', prop: p, x: p.x, y: p.y }); }, id); await page.waitForTimeout(250); await page.evaluate(() => shut()); };
    const where = () => page.evaluate(() => { shut(); const p = SC.playerTile(); return { map: SC.S.map, x: p.x, y: p.y, blocked: SC.blocked(p.x, p.y) }; });
    await use('well'); await page.waitForTimeout(1500); let p = await where(); check(p.map === 'barnard' && p.x > 182 && p.y < 22 && !p.blocked, 'down the well, to somewhere warm ' + JSON.stringify(p)); await pic('spring');
    await page.evaluate(() => { const p = SC.map().props.find(p => p.sprite === 'bp_steps'); at(p.x, p.y + 1); SC.interact({ kind: 'prop', prop: p, x: p.x, y: p.y }); shut(); }); await page.waitForTimeout(1500); p = await where(); check(p.x < 30 && !p.blocked, 'and back up it ' + JSON.stringify(p));
    // The dance, of an evening
    await page.evaluate(() => { const D = SC.dayOf('barnard'), d = D.length / 24; let h = SC.hour(undefined, 'barnard'); SC.S.time += ((21 - h + 24) % 24) * d; }); await page.waitForTimeout(600);
    await use('assembly'); await page.waitForTimeout(1200); p = await where(); const n = await page.evaluate(() => SC.map().npcs.filter(n => n.x >= 0).length); check(p.map === 'ballroom' && n >= 2 && !p.blocked, 'in to the dance, where there are ' + n + ' people'); await pic('dance');
    await use('ballDoor'); await page.waitForTimeout(900); p = await where(); check(p.map === 'barnard' && !p.blocked && Math.hypot(p.x - 117, p.y - 73) < 3, 'and out again ' + JSON.stringify(p));
    // Friends go both ways often enough that nobody's left out
    const lonely = await page.evaluate(() => { const L = SC.data.worlds.barnard.lives, liked = {}; Object.values(L).forEach(P => (P.with || []).forEach(k => liked[k] = 1)); return Object.keys(L).filter(k => !liked[k] && !L[k].with.some(o => L[o].with.indexOf(k) >= 0) && k !== 'watcher'); });
    check(lonely.length < 9, 'most people are somebody\'s friend (not yet: ' + lonely.join(', ') + ')');
    for (const [name, x, y] of [['square', 104, 77], ['market', 104, 83], ['lamprow', 105, 47], ['landing', 36, 133], ['wedding', 150, 139], ['sea', 186, 64], ['organ', 67, 15], ['wood', 31, 88], ['snowmen', 81, 146], ['longrest', 119, 136]]) { if (!out) break; await page.evaluate(([x, y]) => { SC.S.time = Math.ceil(SC.S.time / 420) * 420 - 420 * 3 / 24; at(x, y); }, [x, y]); await pic(name); }
    await page.close();
  };
  const phone = async () => {
    const page = await open({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const over = await page.evaluate(() => { const box = document.getElementById('dialogue'), bad = []; let n = 0; const all = []; [SC.MAPS.barnard, SC.MAPS.ballroom].forEach(m => m.props.forEach(p => (p.lines || []).forEach(l => all.push(l)))); Object.values(SC.data.worlds.barnard.lives).forEach(P => all.push(P.night, ...(P.says || []))); all.filter(Boolean).forEach(l => { n++; SC.say('Somebody', [l]); SC.advanceDialogue(); if (box.scrollHeight > box.clientHeight + 2 || box.getBoundingClientRect().top < 0) bad.push(l.slice(0, 40)); shut(); }); return { bad, n }; });
    check(over.n > 200 && !over.bad.length, 'all ' + over.n + ' signs, notes and lines fit on a phone ' + over.bad.slice(0, 5).join(' | '));
    // How long a frame takes here, against the valley
    const cost = async (map, x, y) => page.evaluate(async ([map, x, y]) => { SC.S.map = map; await new Promise(r => SC.startView(r)); at(x, y); await new Promise(r => setTimeout(r, 900)); const t = performance.now(); for (let i = 0; i < 60; i++) SC.render(performance.now() / 1000); return (performance.now() - t) / 60; }, [map, x, y]);
    const here = await cost('barnard', 104, 77), there = await cost('earth', 60, 50); check(here < Math.max(8, there * 1.5), 'as smooth as the valley (' + here.toFixed(1) + ' ms a frame, against ' + there.toFixed(1) + ')');
    if (out) { await page.evaluate(() => { SC.S.map = 'barnard'; }); await page.evaluate(() => at(104, 78)); await page.waitForTimeout(1200); await page.screenshot({ path: out + '/phone.png' }); }
    await page.close();
  };
  await Promise.all([places(), phone()]); check(!errors.length, 'no page errors ' + errors.slice(0, 3).join('; '));
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
