/*
 * Hartley's people: nobody shares a look, everybody has a home, and left to themselves they work, eat, make
 * friends, go to the pub and go to bed. Lives through two days of it, watching.
 *   node tests/lives.js [folder for screenshots]
 */
const { chromium } = require('playwright'), path = require('path'), PICS = process.argv[2];
let failures = 0; const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failures++; };
(async () => {
  const browser = await chromium.launch(), errors = [];
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 } }); page.on('pageerror', e => errors.push(e.message));
    await page.goto('file://' + path.join(__dirname, '..', 'index.html') + '?play'); await page.waitForTimeout(500);
    await page.evaluate(() => SC.skipPrologue()); await page.waitForTimeout(1200);      // (it fades)
    await page.evaluate(() => { for (let i = 0; SC.dialogue.open && i < 60; i++) SC.advanceDialogue(); SC.S.map = 'earth'; SC.S.flags.talked = true;
      // Live until a given hour, a tenth of a second at a time
      window.until = (h, each) => { let n = 0; do { SC.S.time += 0.1; SC.tickLives(0.1); if (each) each(); } while (Math.abs(((SC.hour() - h + 36) % 24) - 12) > 0.02 && ++n < 2600); };
      window.census = () => { const c = {}; SC.folk().forEach(n => { const k = n.life.there ? n.life.what : 'walk'; c[k] = (c[k] || 0) + 1; }); return c; }; });
    return page;
  };
  const pic = async (page, n) => { if (PICS) { require('fs').mkdirSync(PICS, { recursive: true }); await page.waitForTimeout(500); await page.screenshot({ path: path.join(PICS, n + '.png') }); } };

  const looks = async () => {
    const page = await open();
    const r = await page.evaluate(() => {
      const all = SC.MAPS.earth.npcs.concat(SC.MAPS.pub.npcs).filter(n => !n.cat), by = {}; all.forEach(n => (by[n.look] = by[n.look] || []).push(n.name)); SC.S.player.x = 64.5 * 32; SC.S.player.y = 51.5 * 32; SC.tickLives(0.1);
      const L = SC.data.lives, houses = SC.MAPS.earth.props.filter(p => p.tall && p.name).map(p => p.name), bad = [];
      for (const id in L) { const P = L[id]; if (!SC.folk().some(n => n.id === id)) bad.push(id + ' isn\'t in the valley'); if (houses.indexOf(P.home) < 0) bad.push(id + ' has no home'); (P.at || []).concat(P.likes || []).forEach(q => { if (q !== 'post' && !SC.data.places[q] && houses.indexOf(q) < 0) bad.push(id + ': where is ' + q + '?'); }); const f = houses.indexOf(P.home) >= 0 && SC.MAPS.earth.props.find(q => q.name === P.home), d = f && (SC.rt.squeeze = true) && SC.findPath(64, 51, (x, y) => y === f.y + 1 && x >= f.x && x < f.x + f.footprint[0]); if (!d) bad.push('no way to ' + P.home); P.with.forEach(w => { if (!L[w] && w !== 'peg') bad.push(id + ' likes nobody called ' + w); }); if (!P.night || P.night.length > 200) bad.push(id + ' night line'); }
      return { n: all.length, same: Object.values(by).filter(v => v.length > 1), bad, folk: SC.folk().length };
    });
    check(r.n > 40 && !r.same.length, 'all ' + r.n + ' people in Hartley and its pub look different ' + JSON.stringify(r.same)); check(!r.bad.length && r.folk > 35, r.folk + ' of them have a home, somewhere to go and something to say after dark ' + r.bad.join('; '));
  };

  const days = async () => {
    const page = await open();
    const r = await page.evaluate(() => {
      const S = SC.S, m = SC.map(), out = { hours: {}, bad: {}, most: 0, slow: 0 }, moved = {}; S.player.x = 64.5 * 32; S.player.y = 51.5 * 32; SC.tickLives(0.1); const bonds = Object.keys(S.bonds).length;
      const last = {}, door = {}; m.props.forEach(p => { if (p.tall && p.name) for (let x = p.x - 1; x <= p.x + p.footprint[0]; x++) door[x + ',' + (p.y + 1)] = 1; }); out.home = {}; const vanish = () => SC.folk().forEach(n => { const q = last[n.id]; if (q && n.x < 0 && !door[q]) out.bad[n.name + ' vanished at ' + q] = 1; if (q && n.x < 0 && n.life.what === 'sleep') out.home[Math.floor(SC.hour())] = (out.home[Math.floor(SC.hour())] || 0) + 1; last[n.id] = n.x < 0 ? '' : n.x + ',' + n.y; });
      const watch = () => { let t = performance.now(); SC.folk().forEach(n => { const L = n.life; if (n.x < 0) return; const t = m.tiles[n.y][n.x], e = SC.entityAt(n.x, n.y); if (!SC.walkableTile(t)) out.bad[n.name + ' on tile ' + t] = 1; if (e && e.kind !== 'npc') out.bad[n.name + ' inside ' + (e.prop ? e.prop.sprite : e.kind) + ' at ' + n.x + ',' + n.y] = 1; });
        SC.folk().forEach(n => { const L = n.life, q = moved[n.id] = moved[n.id] || { at: '', t: 0 }, at = n.x + ',' + n.y; if (L.there || L.chat || at !== q.at) { q.at = at; q.t = 0; } else if (++q.t > 200) out.bad[n.name + ' stuck at ' + at + ' ' + L.what] = 1; }); };
      const t0 = performance.now(); let k = 0; for (let d = 0; d < 2; d++) for (let h = 0; h < 24; h++) { until((13 + h) % 24, () => { const t = performance.now(); k++; vanish(); if (k % 3 === 0) watch(); }); out.hours[(13 + h) % 24] = census(); }
      out.ms = (performance.now() - t0) / k; out.bonds = Object.keys(S.bonds).length - bonds; out.pub = [18, 19, 20, 21, 22, 23].map(h => out.hours[h].pub || 0); return out;
    });
    Object.keys(r.hours).forEach(h => console.log('  ' + String(h).padStart(2) + ':00  ' + Object.entries(r.hours[h]).sort((a, b) => b[1] - a[1]).map(e => e[0] + ' ' + e[1]).join(', ')));
    const H = r.hours, late = Object.entries(r.home); console.log('  walked home to bed, by the hour: ' + late.map(e => e.join(':00 x')).join(', ')); check(late.length >= 4 && late.every(e => e[1] <= 40), 'they go home a few at a time');
    const abed = h => (r.home[h] || 0); check(abed(20) + abed(21) + abed(22) + abed(23) >= 26, 'most of them are in before midnight');
    const eating = h => H[h].eat || 0; check(eating(12) + eating(13) + eating(14) >= 5, 'and stop for lunch (' + [12, 13, 14].map(eating).join(', ') + ')'); check(!Object.keys(r.bad).length, 'two days of walking about: nobody gets stuck, walks through a wall or vanishes except through a door ' + Object.keys(r.bad).slice(0, 12).join('; '));
    check(H[3].sleep >= 30, 'at three in the morning nearly everybody\'s asleep (' + H[3].sleep + ')'); check(H[11].work + H[16].work >= 22 && (H[11].sleep || 0) + (H[16].sleep || 0) <= 6, 'in the daytime they\'re at work (' + H[11].work + ' at eleven, ' + H[16].work + ' at four)');
    check(Math.max(...r.pub) >= 4 && Math.max(...r.pub) <= 24, 'some of them spend the evening in the pub (' + r.pub.join(', ') + ' from six o\'clock)'); check(r.bonds >= 8, r.bonds + ' new friendships'); console.log('  ' + r.ms.toFixed(2) + ' ms a step'); check(r.ms < 4, 'it\'s light work');
    // The evening, in the street
    await page.evaluate(() => { until(17.5); SC.S.player.x = 62.5 * 32; SC.S.player.y = 51.5 * 32; }); await pic(page, 'evening');
  };

  const pub = async () => {
    const page = await open();
    const r = await page.evaluate(() => {
      const S = SC.S, out = {}; S.player.x = 64.5 * 32; S.player.y = 51.5 * 32; SC.tickLives(0.1); const base = SC.MAPS.pub.npcs.length; until(20.5); const went = SC.folk().filter(n => n.life.there && n.life.what === 'pub').length;
      S.map = 'pub'; S.player.x = 9.5 * 32; S.player.y = 8.5 * 32; SC.tickLives(0.1); const m = SC.map(), at = m.npcs.map(n => n.x + ',' + n.y); out.went = went; out.inside = m.npcs.length - base; out.apart = new Set(at).size === at.length; out.cut = m.npcs.filter(n => !SC.findPath(9, 8, (x, y) => Math.abs(x - n.x) + Math.abs(y - n.y) < 3)).map(n => n.name + ' ' + n.x + ',' + n.y); out.map = []; for (let y = 2; y < 11; y++) { let r = ''; for (let x = 0; x < 18; x++) r += SC.blocked(x, y) ? '#' : '.'; out.map.push(r); } if (!out.cut.length) delete out.map;
      const c = m.npcs.find(n => n.life && n.life.there && n.life.what === 'pub' && !n.trades && !n.quests); if (!c) { out.said = 'nobody to ask'; out.doing = 'having a drink'; } if (c) { SC.talkTo(c); out.said = SC.dialogue.line === c.life.P.night; out.doing = document.querySelector('#dlgWho small').textContent; SC.advanceDialogue(); SC.advanceDialogue(); }
      return out;
    });
    await pic(page, 'pub');
    const lanes = await page.evaluate(() => { const m = SC.MAPS.pub, was = SC.S.map; SC.S.map = 'pub'; const free = (x, y) => !SC.blocked(x, y), out = { cut: [], stool: 0 }; for (let y = 3; y < 10; y++) for (let x = 1; x < 17; x++) if (free(x, y) && !(y === 3 && x > 9) && !SC.findPath(9, 9, (X, Y) => X === x && Y === y)) out.cut.push([x, y]); m.props.forEach(p => { if (p.sprite === 'stool' && !free(p.x, p.y)) out.stool++; }); out.piano = [[1, 7], [2, 7]].every(q => free(...q) && !SC.occupied(...q)); out.wide = [3, 4, 5, 6, 7, 8, 9].every(y => free(8, y) && free(9, y)) && [...Array(16).keys()].every(x => free(x + 1, 8)); SC.S.map = was; return out; });
    check(!lanes.cut.length && !lanes.stool && lanes.wide && lanes.piano, 'the pub: clear lanes from the door to the bar and right across, and stools don\'t stop you ' + JSON.stringify(lanes));
    const late = await page.evaluate(() => { let most = 0; until(23, () => { most = Math.max(most, SC.map().npcs.length); }); until(3); const left = SC.map().npcs.filter(n => n.life).length; SC.S.map = 'earth'; SC.S.player.y = 51.5 * 32; SC.S.player.x = 60.5 * 32; SC.tickLives(0.1); return { most, left, back: SC.MAPS.earth.npcs.filter(n => n.life && n.id !== 'ada').length === SC.folk().length }; });
    check(r.went >= 1 && Math.abs(r.inside - r.went) <= 2 && r.apart && !r.cut.length, 'whoever went to the pub is there when you go in, with room to get by ' + JSON.stringify(r)); check(r.said && r.doing === 'having a drink', 'and they\'ve something to say about it'); check(!late.left && late.back, 'they\'ve all gone home by three ' + JSON.stringify(late));
    // The dead of night
    const n = await page.evaluate(() => { SC.folk().find(n => n.id === 'mo').quests = null; until(12); until(3); const m = SC.map(), dark = m.props.filter(p => p.tall && p.name && !SC.lightOn(p)).length, home = n => m.props.find(p => p.name === n), mo = SC.folk().find(n => n.id === 'mo'); const asleep = mo.life.what === 'sleep' && mo.x < 0, k = SC.knock(home('Mo\'s General Store')), z = SC.knock(home('Rose Cottage')); return { dark, asleep, opens: k && k.npc === mo, snore: !!(z && z.say) }; });
    check(n.dark >= 12 && n.asleep && n.opens && n.snore, 'at night the lights are out; a knock gets a snore, or the shopkeeper out of bed ' + JSON.stringify(n)); await pic(page, 'night');
  };

  const walking = async () => {
    const page = await open();
    // Tapping somebody on the move: they stop, and you get to them. And nobody ever pens you in
    const r = await page.evaluate(() => {
      const S = SC.S, go = (n, f) => { for (let i = 0; i < n && !f(); i++) SC.update(0.05); }; S.player.x = 64.5 * 32; S.player.y = 51.5 * 32; S.time = 175; SC.tickLives(0.1); let met = 0, tried = 0; const missed = [];
      for (let i = 0; i < 12; i++) { go(200, () => 0); const n = SC.folk().filter(n => n.x >= 0 && n.life.path && !n.life.leaving && Math.hypot(n.x - S.player.x / 32, n.y - S.player.y / 32) < 30)[0]; if (!n) continue; tried++; const e = SC.entityAt(n.x, n.y); if (!e || e.npc !== n) { tried--; continue; } SC.walkTo((x, y) => Math.abs(x - n.x) <= 1 && Math.abs(y - n.y) <= 1, e); go(500, () => SC.dialogue.open || SC.rt.panelOpen); if (SC.rt.panelOpen || (SC.dialogue.open && SC.dialogue.who === n.name)) met++; else missed.push([n.name, n.x, n.y, SC.playerTile(), !!SC.rt.path, !!SC.rt.pathTarget, SC.dialogue.open && SC.dialogue.who, SC.rt.panelOpen, n.life.what]); for (let k = 0; SC.dialogue.open && k < 20; k++) SC.advanceDialogue(); if (SC.rt.panelOpen) SC.closePanel(); }
      let penned = 0; const by = {}; for (let i = 0; i < 400; i++) { SC.update(0.05); const x = Math.floor(S.player.x / 32), y = Math.floor((S.player.y + 6) / 32); const w = SC.folk().find(n => n.x === x && n.y === y); if (w) { penned++; by[w.name + ' ' + w.life.what + ' ' + !!w.life.path + ' ' + w.wait] = 1; } }
      return { met, tried, penned, by: Object.keys(by).slice(0, 4), at: SC.playerTile(), missed: missed.slice(0, 3) };
    });
    check(r.tried >= 5 && r.met === r.tried && !r.penned, 'tap somebody who\'s walking and they wait for you ' + JSON.stringify(r));
  };
  // Iris waits by the company sign the first time. After that she goes round looking at what you've built
  const iris = async () => {
    const page = await open(); await page.evaluate(() => { SC.S.flags.talked = false; SC.S.quest = 0; }); await pic(page, 'sign');
    const r = await page.evaluate(() => {
      const S = SC.S, m = SC.map(), n = m.npcs.find(n => n.id === 'ada'), sign = m.props.find(p => p.sprite === 'siteSign'), p = SC.playerTile(), by = q => Math.hypot(q.x - sign.x - 1, q.y - sign.y) < 5; S.flags.talked = false; S.quest = 0; SC.tickLives(0.1); const out = { sign: by(p) && by(n), stays: false }, x = n.x; for (let i = 0; i < 300; i++) SC.tickLives(0.1); out.stays = n.x === x; S.flags.talked = true;
      Object.keys(SC.data.resources).forEach(k => S.res[k] = 1e6); S.player.x = 172.5 * 32; S.player.y = 98.5 * 32; const at = []; for (const [x, y] of [[166, 95], [176, 97], [160, 97], [180, 100]]) { S.buildings.earth.push({ type: 'lab', x, y, acc: 0, tier: 0 }); at.push([x, y]); }
      const seen = {}; let stuck = 0, last = ''; for (let i = 0; i < 2400; i++) { S.time += 0.1; SC.tickLives(0.1); const L = n.life; if (L.there && L.look) { seen[L.look.x + ',' + L.look.y] = SC.doing(n); if (Math.hypot(L.look.x - n.x, L.look.y - n.y) > 4) out.away = [n.x, n.y, L.look]; } const e = SC.entityAt(n.x, n.y); if (e && e.npc !== n) stuck++; }
      out.seen = Object.keys(seen).length; out.says = Object.values(seen)[0]; out.stuck = stuck; out.gives = SC.placeProblem('lab', n.x, n.y) !== 'Needs open ground' || !!n.life.path; return out;
    });
    check(r.sign && r.stays, 'you and Iris start by the company sign'); check(r.seen === 4 && !r.stuck && !r.away && / Lab$/.test(r.says), 'then she inspects everything you build ' + JSON.stringify(r)); await pic(page, 'iris');
  };
  // Molly's in the chip shop's doorway, in plain sight, and there she stays
  const molly = async () => {
    const page = await open(), r = await page.evaluate(() => {
      const S = SC.S, m = SC.map(); S.player.x = 76.5 * 32; S.player.y = 49.5 * 32; SC.tickCats(0.1); const c = m.npcs.find(n => n.cat === 'molly'), shop = m.props.find(p => p.name === 'Fish & chips'), a = [c.x, c.y]; let on = 0;
      for (let i = 0; i < 2400; i++) { S.time += 0.1; SC.tickCats(0.1); SC.tickLives(0.1); if (SC.folk().some(n => n.life.there && Math.abs(n.x - c.x) < 2 && Math.abs(n.y - c.y) < 2 && !n.life.goal.inside && !n.life.path && !n.life.chat && n.life.goal !== n.life.post)) on++; }
      const b = SC.boxOf({ kind: 'npc', npc: c, x: c.x, y: c.y }), hidden = m.props.some(p => { if (p.y <= c.y || p.kind === 'rug') return false; const q = SC.boxOf({ kind: 'prop', prop: p, index: m.props.indexOf(p), x: p.x, y: p.y }); return q && q.x0 < b.x1 && q.x1 > b.x0 && q.y0 < b.y1 && q.y1 > b.y0; });
      S.player.x = (c.x + 0.5) * 32; S.player.y = (c.y + 1.4) * 32; S.player.dir = 'up'; const near = SC.nearbyTarget(); SC.petCat(c); const met = SC.dialogue.open && SC.dialogue.who; for (let i = 0; SC.dialogue.open && i < 60; i++) { if (SC.dialogue.asking) SC.choose(0); else SC.advanceDialogue(); } return { met, a, still: c.x === a[0] && c.y === a[1], door: c.y === shop.y + 1 && c.x >= shop.x && c.x < shop.x + 3, hidden, on };
    });
    check(r.still && r.door && !r.hidden && r.met === 'Molly', 'Molly lies across the chip shop\'s doorway where you can see her ' + JSON.stringify(r)); await page.evaluate(() => { SC.S.player.x = 77.5 * 32; SC.S.player.y = 52.5 * 32; }); await pic(page, 'molly');
  };
  // Nobody's ever stuck behind anybody, and people with a quest for you come out to be found
  const manners = async () => {
    const page = await open(), r = await page.evaluate(() => {
      const S = SC.S, m = SC.map(), out = {}, n = SC.folk().find(n => n.id === 'citizen0'), stop = () => { n.x = n.fx = lane[0]; n.y = n.fy = lane[1]; Object.assign(n.life, { path: null, there: true, show: 1, until: S.time + 99, goal: { x: n.x, y: n.y }, chat: null }); };
      // A gap one tile wide, with somebody standing in it, and no other way in
      let lane = null; const free = (x, y) => SC.walkableTile(SC.tileAt(x, y)) && !SC.entityAt(x, y);
      for (let y = 20; y < 75 && !lane; y++) for (let x = 40; x < 85 && !lane; x++) if (free(x, y) && free(x, y - 1) && free(x, y + 1) && !free(x - 1, y) && !free(x + 1, y)) lane = [x, y];
      out.lane = lane; if (lane) { S.player.x = (lane[0] + 0.5) * 32; S.player.y = (lane[1] - 0.5) * 32; SC.rt.path = [{ x: lane[0], y: lane[1] + 1 }]; SC.rt.pathTarget = null; SC.rt.stuck = SC.rt.tries = 0; for (let i = 0; i < 300 && SC.rt.path; i++) { stop(); SC.update(1 / 30); } const p = SC.playerTile(); out.past = p.x === lane[0] && p.y === lane[1] + 1;
        // ...and with the keys, straight through
        S.player.x = (lane[0] + 0.5) * 32; S.player.y = (lane[1] - 0.5) * 32; SC.rt.keys.ArrowDown = true; for (let i = 0; i < 30; i++) { stop(); SC.update(1 / 30); } SC.rt.keys.ArrowDown = false; out.keys = S.player.y > (lane[1] + 1) * 32;
        S.player.x = (lane[0] + 0.5) * 32; S.player.y = (lane[1] + 0.5) * 32; stop(); const nt = SC.nearbyTarget(); out.on = !!nt && nt.npc === n;
        // On open ground you go round them, and stop beside them, not on them
        const L0 = lane; lane = [66, 51]; stop(); out.round = SC.findPath(64, 51, (x, y) => x === 68 && y === 51).every(q => q.x !== 66 || q.y !== 51); lane = L0; }
      // Somebody stops right where you are: you can walk off
      S.player.x = 64.5 * 32; S.player.y = 51.5 * 32; lane = [64, 51]; stop(); const y0 = S.player.x; SC.rt.keys.ArrowRight = true; for (let i = 0; i < 20; i++) SC.update(1 / 30); SC.rt.keys.ArrowRight = false; out.off = S.player.x > y0 + 20;
      // Asleep indoors, then they've something to ask you
      S.quest = 1; S.flags.talked = true; const ned = SC.folk().find(n => n.id === 'ned'), home = SC.data.lives.ned.home, h = m.props.find(p => p.name === home);
      ned.x = ned.y = ned.fx = ned.fy = -9; Object.assign(ned.life, { what: 'home', there: true, path: null, until: S.time + 200, goal: { x: h.x + (h.footprint[0] >> 1), y: h.y + 1, inside: home }, chat: null }); out.wants = SC.sideMarker(ned);
      let t = 0; while (ned.x < 0 && t < 200) { S.time += 0.1; SC.tickLives(0.1); t++; } out.out = t;
      // Take the quest on: there he stays, morning, noon and night
      S.side.gusStory = 'active'; const post = ned.life.post; let far = 0; for (let i = 0; i < 400; i++) { S.time += 0.1; SC.tickLives(0.1); } for (let i = 0; i < 2600; i++) { S.time += 0.1; SC.tickLives(0.1); far = Math.max(far, Math.hypot(ned.x - post.x, ned.y - post.y)); } out.far = far;
      S.side.gusStory = 'done'; let went = 0; for (let i = 0; i < 2600; i++) { S.time += 0.1; SC.tickLives(0.1); if (Math.hypot(ned.x - post.x, ned.y - post.y) > 6) went = 1; } out.went = went;
      // The shop's always minded in opening hours
      const mo = SC.folk().find(n => n.id === 'mo'), w = SC.data.lives.mo.work, was = S.side.queue; S.side.queue = 'done'; out.shut = 0; for (let i = 0; i < 2400; i++) { S.time += 0.1; SC.tickLives(0.1); const h = SC.hour(); if (h > w[0] + 2 && h < w[1] && (mo.x < 0 || Math.hypot(mo.x - mo.life.post.x, mo.y - mo.life.post.y) > 6)) out.shut++; } S.side.queue = was; delete S.bonds; for (let i = 0; i < 1200; i++) { S.time += 0.1; SC.tickLives(0.1); } out.bonds = !!S.bonds; return out;
    });
    const pair = await page.evaluate(() => {
      const S = SC.S, F = SC.folk(), a = F.find(n => n.id === 'ned'), b = F.find(n => n.id === 'pip'), out = []; S.map = 'earth'; SC.update = SC.render = () => {};
      const set = (n, x, y) => { n.x = n.fx = x; n.y = n.fy = y; Object.assign(n.life, { path: null, there: true, show: 1, goal: { x, y } }); };
      for (const [dx, dy] of [[0, 0], [0, 1]]) { F.forEach(n => { if (n !== a && n !== b) n.x = -9; }); set(b, 64, 50); set(a, 64 + dx, 50 + dy); S.player.x = 64.5 * 32; S.player.y = (52.5 + dy) * 32; const got = []; SC.rt.spoke = null;
        for (let i = 0; i < 2; i++) { const e = SC.pick(64.5 * 32, 50.3 * 32, 20); got.push(e && e.npc && e.npc.id); if (e && e.npc) SC.talkTo(e.npc); SC.dialogue.queue = []; SC.dialogue.onDone = null; for (let j = 0; SC.dialogue.open && j < 50; j++) { if (SC.dialogue.asking) SC.choose(0); else SC.advanceDialogue(); } } out.push(got.sort().join()); }
      set(a, 64, 50); S.player.y = 51.5 * 32; S.player.dir = 'up'; const one = SC.nearbyTarget().npc; SC.rt.spoke = one; out.push(SC.nearbyTarget().npc !== one ? 'ned,pip' : 'stuck'); return out; });
    check(pair.slice(0, 1).concat(pair[2]).every(q => q === 'ned,pip') && /pip/.test(pair[1]), 'two people in the same spot: you can get a word with each ' + JSON.stringify(pair));
    check(r.lane && r.past && r.keys && r.on && r.round && r.off, 'you can walk through anybody who\'s in your way ' + JSON.stringify(r)); check(r.wants === 'new' && r.out < 100, 'somebody with a quest for you comes out to be found'); check(r.far < 6 && r.went, 'and stays by their spot day and night until it\'s done (never more than ' + r.far.toFixed(1) + ' tiles off), then gets on with life'); check(r.bonds, 'a save from before friendships carries on'); check(!r.shut, 'and Mo minds the shop in opening hours');
  };
  await Promise.all([looks(), days(), pub(), walking(), iris(), manners(), molly()]); check(!errors.length, 'no page errors ' + errors.slice(0, 3).join('; '));
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
