/*
 * Deposits: what may be built where, rich ground, what an older save keeps, and what alliances are worth.
 *   node tests/deposits.js [folder for pictures]
 */
const { chromium } = require('playwright');
const path = require('path');
const PICS = process.argv[2];
(async () => {
  const browser = await chromium.launch(); let failed = 0;
  const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failed++; };
  const page = await (await browser.newContext({ viewport: { width: 1200, height: 900 } })).newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html') + '?play'); await page.waitForTimeout(700);
  await page.evaluate(() => { SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); const S = SC.S; S.flags.inBed = false; S.flags.talked = true; S.map = 'earth'; S.quest = 3; S.time = 60; S.player.x = 172.5 * 32; S.player.y = 98.5 * 32; Object.keys(SC.data.resources).forEach(r => S.caps[r] = 1e12); });
  const EARTH = { miner: 'ore', lumber: 'wood', gemdrill: 'gem' };

  const r = await page.evaluate((EARTH) => {
    const S = SC.S, m = SC.map(), out = { problems: m.problems, room: {}, wrong: [], reach: [] }, keys = Object.keys(m.ore).map(k => k.split(',').map(Number)), st = m.site;
    const inSite = (x, y) => x >= st[0] && x <= st[2] && y >= st[1] && y <= st[3];
    for (const type in EARTH) {
      // Anywhere it says yes has to be all its own kind; and how many fit, packed in as they come
      let n = 0; const before = S.buildings.earth.length;
      for (let y = st[1]; y <= st[3]; y++) for (let x = st[0]; x <= st[2]; x++) {
        if (!SC.canPlace(type, x, y)) continue; if (!SC.footprint(type, x, y).every(t => (m.ore[t.x + ',' + t.y] || {}).kind === EARTH[type])) out.wrong.push([type, x, y]);
        S.buildings.earth.push({ type, x, y, acc: 0, tier: 0 }); n++;
      }
      out.room[type] = n; S.buildings.earth.length = before;
    }
    // Nothing else goes on a deposit, and there's plenty of open ground for it
    out.lab = keys.filter(k => SC.canPlace('lab', k[0], k[1])).length; out.keep = SC.placeProblem('lab', ...keys.find(k => inSite(...k) && !SC.blocked(...k) && !SC.blocked(k[0] + 1, k[1]) && !SC.blocked(k[0] - 1, k[1])));
    let open = 0; for (let y = st[1]; y <= st[3]; y++) for (let x = st[0]; x <= st[2]; x++) if (SC.canPlace('lab', x, y)) { open++; S.buildings.earth.push({ type: 'lab', x, y, tier: 0 }); } out.open = open; S.buildings.earth.length = 0;
    // Every outcrop can be walked up to
    const seen = {}, q = [[172, 98]]; seen['172,98'] = 1; while (q.length) { const [x, y] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const a = x + d[0], b = y + d[1], k = a + ',' + b; if (!seen[k] && !SC.blocked(a, b)) { seen[k] = 1; q.push([a, b]); } }); }
    m.nodes.forEach(n => { if (n.big && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(d => seen[(n.x + d[0]) + ',' + (n.y + d[1])])) out.reach.push([n.type, n.x, n.y]); });
    out.loose = m.nodes.filter(n => n.type !== 'tree' && n.type !== 'oil' && !m.ore[n.x + ',' + n.y]).length; out.big = m.nodes.filter(n => n.big).length;
    // Metal per second from one Miner, on plain ground and on the best there is
    const rate = (x, y) => { S.buildings.earth = [{ type: 'miner', x, y, acc: 0, tier: 0 }]; S.res.metal = 0; for (let i = 0; i < 100; i++) SC.produce(0.1, true); S.buildings.earth = []; return S.res.metal / 10; };
    const spots = keys.filter(k => SC.canPlace('miner', k[0], k[1])).map(k => [SC.richness({ type: 'miner', x: k[0], y: k[1] }, 'earth'), k]).sort((a, b) => a[0] - b[0]);
    out.plain = rate(...spots[0][1]); out.rich = rate(...spots[spots.length - 1][1]); out.off = rate(172, 106);
    // Alliances
    out.allies = {}; Object.keys(SC.data.factions).forEach(id => { const got = Object.keys(SC.data.factions[id].allied.bonus), base = got.map(SC.prodMult); S.factions[id] = SC.data.FRIENDLY; const a = got.map(SC.prodMult); S.factions[id] = SC.data.ALLIED; const b = got.map(SC.prodMult); S.factions[id] = 0; out.allies[id] = got.every((g, i) => Math.abs(a[i] / base[i] - 3) < 1e-9 && Math.abs(b[i] / base[i] - 10) < 1e-9); });
    out.nobody = Object.keys(SC.data.resources).filter(r => !Object.values(SC.data.factions).some(F => F.allied.bonus[r]));
    return out;
  }, EARTH);
  check(!r.problems.length && !r.wrong.length, 'machines that dig only go on their own deposit ' + JSON.stringify([r.problems, r.wrong.slice(0, 5)]));
  check(Object.values(r.room).every(n => n >= 25), 'there\'s room for plenty of each: ' + JSON.stringify(r.room));
  check(r.lab === 0 && /^Keep this for/.test(r.keep) && r.open >= 60, 'nothing else goes on a deposit ("' + r.keep + '"), and ' + r.open + ' Labs would fit elsewhere');
  check(!r.reach.length && !r.loose && r.big > 60, 'all ' + r.big + ' outcrops can be reached, and there are no loose chunks lying about ' + JSON.stringify(r.reach));
  check(Math.abs(r.plain - 0.5) < 0.01 && Math.abs(r.rich - 0.75) < 0.01 && Math.abs(r.off - 0.5) < 0.01, 'a Miner on rich ground digs half as fast again (' + [r.plain, r.rich] + '), and one off a deposit still works (' + r.off + ')');
  check(Object.values(r.allies).every(Boolean), 'friends are worth three times as much, and allies ten; no faction supplies ' + r.nobody.join(', '));

  // Oil: one pump on top of each seep, gushers give more, and the seep comes back if the pump goes
  const o = await page.evaluate(() => {
    const S = SC.S, m = SC.map(), oil = m.nodes.filter(n => n.type === 'oil'), out = { n: oil.length, rich: oil.filter(n => n.rich).length }, a = oil.find(n => !n.rich), b = oil.find(n => n.rich); S.buildings.earth = []; S.research.push('oil'); Object.keys(SC.data.resources).forEach(r => S.res[r] = 1e6);
    let wrong = 0; for (let y = m.site[1]; y <= m.site[3]; y++) for (let x = m.site[0]; x <= m.site[2]; x++) if (SC.canPlace('pump', x, y) !== oil.some(n => n.x === x && n.y === y)) wrong++; out.wrong = wrong;
    out.beside = SC.placeProblem('pump', a.x + 1, a.y); out.built = SC.placeBuilding('pump', a.x, a.y) && !SC.canPlace('pump', a.x, a.y) && SC.entityAt(a.x, a.y).kind === 'building';
    const rate = () => { S.res.oil = 0; for (let i = 0; i < 100; i++) SC.produce(0.1, true); return S.res.oil / 10; }; out.plain = rate(); SC.demolish(S.buildings.earth[0]); out.back = SC.canPlace('pump', a.x, a.y) && SC.entityAt(a.x, a.y).kind === 'node';
    SC.placeBuilding('pump', b.x, b.y); out.gush = rate(); SC.demolish(S.buildings.earth[0]); S.res.metal = 0; return out;
  });
  check(o.n >= 14 && o.rich >= 3 && !o.wrong && o.built && o.back && /oil seep/.test(o.beside) && Math.abs(o.gush / o.plain - 1.5) < 0.01, 'one pump goes on top of each of ' + o.n + ' oil seeps, and the ' + o.rich + ' gushers give half as much again ' + JSON.stringify(o));

  // Placing by mouse: the deposit lights up, and rich ground says so
  const pic = async (n) => { if (PICS) { require('fs').mkdirSync(PICS, { recursive: true }); await page.screenshot({ path: path.join(PICS, n + '.png') }); } };
  await page.evaluate(() => { SC.S.player.x = 169.5 * 32; SC.S.player.y = 89.5 * 32; SC.rt.buildMode = 'miner'; }); await page.waitForTimeout(400);
  const at = await page.evaluate(() => { const k = Object.keys(SC.map().ore).map(k => k.split(',').map(Number)).find(k => k[0] < 178 && k[1] > 80 && k[1] < 93 && SC.canPlace('miner', ...k) && SC.richness({ type: 'miner', x: k[0], y: k[1] }, 'earth') === 1.5), v = SC.view; return k && [((k[0] + .5) * 32 - v.camX) * v.scale, ((k[1] + .5) * 32 - v.camY) * v.scale]; });
  check(!!at, 'the ore bank by the yard has a rich spot big enough for a Miner'); if (at) { await page.mouse.move(...at); await page.waitForTimeout(300); await pic('miner'); }

  // An older save: every machine is still there and still working after the move to deposits
  const old = await page.evaluate(() => {
    SC.rt.buildMode = null; const S = SC.S; S.buildings.earth = []; const types = ['miner', 'lab', 'miner', 'gemdrill', 'lumber', 'pump', 'solar']; let n = 0;
    for (let y = 81; y < 122; y += 5) for (let x = 151; x < 203; x += 7) S.buildings.earth.push({ type: types[n++ % types.length], x, y, acc: 0, tier: 0 });
    const s = JSON.parse(JSON.stringify(S)); s.v = 14; s.nodes.earth = [{ hp: 2, regrowAt: 0 }]; window.onbeforeunload = null; SC.save = () => {}; localStorage.setItem('spaceCompanyRpg', JSON.stringify(s)); return s.buildings.earth;
  });
  const p2 = await page.context().newPage(); p2.on('pageerror', e => errors.push(e.message)); await p2.goto(page.url()); await p2.waitForTimeout(800);
  const now = await p2.evaluate(() => ({ v: SC.S.v, b: SC.S.buildings.earth, nodes: SC.S.nodes.earth.length === SC.MAPS.earth.nodes.length, stuck: SC.blocked(SC.playerTile().x, SC.playerTile().y) }));
  const stayed = now.b.filter((b, i) => b.x === old[i].x && b.y === old[i].y).length;
  check(now.v === await p2.evaluate(() => SC.SAVE_VERSION) && now.b.length === old.length && stayed >= old.length - 4 && now.nodes && !now.stuck, 'an older save keeps all its machines (' + now.b.length + '), ' + stayed + ' exactly where they were');
  check(!errors.length, 'no page errors ' + errors.join('; '));
  await browser.close(); console.log(failed ? failed + ' failed' : 'All good'); process.exit(failed ? 1 : 0);
})();
