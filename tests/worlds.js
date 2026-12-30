#!/usr/bin/env node
/*
 * Worlds drawn by hand (js/data/worlds, docs/WORLDS.md): everything has its place, everyone is somebody, has a
 * home that can be walked to and gets through two days without getting stuck, there's room for machines, and
 * older saves arrive in one piece.
 *   node tests/worlds.js [map id ...] [--pics folder]        (all of them, if you don't say which)
 */
const { chromium } = require('playwright'), path = require('path'), args = process.argv.slice(2), pi = args.indexOf('--pics'), PICS = pi >= 0 ? args.splice(pi, 2)[1] : null;
let failures = 0;
(async () => {
  const browser = await chromium.launch(), url = 'file://' + path.join(__dirname, '..', 'index.html') + '?weather=clear&play';
  const open = async (id, errors) => {
    const page = await (await browser.newContext({ viewport: { width: 1200, height: 800 } })).newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto(url); await page.waitForTimeout(1300);
    if (id) await page.evaluate(id => { SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); const S = SC.S, m = SC.MAPS[id]; Object.assign(S.flags, { prologueDone: true, inBed: false, talked: true, woke: true, greeted: true }); S.prologue = SC.data.prologue.length; S.quest = 40; S.map = id; m.npcs.forEach(n => { if (n.intro) S.flags['met_' + n.id] = true; }); S.player.x = (m.spawn.x + 0.5) * 32; S.player.y = (m.spawn.y + 0.5) * 32; SC.update = () => { }; }, id);
    return page;
  };
  const first = await open(null, []), worlds = (await first.evaluate(() => Object.keys(SC.data.worlds).filter(k => k !== 'earth' && SC.data.worlds[k].ground))).filter(k => !args.length || args.includes(k)); await first.close();
  if (!worlds.length) console.log('No worlds drawn by hand yet' + (args.length ? ' called ' + args.join(', ') : ''));

  const test = async id => {
    const errors = [], out = [], check = (ok, what) => { out.push((ok ? 'PASS ' : 'FAIL ') + id + ': ' + what); if (!ok) failures++; };
    const layout = async () => {
      const page = await open(id, errors), r = await page.evaluate(id => {
        const S = SC.S, m = SC.map(), W = SC.data.worlds[id], bad = [], people = [], seen = new Uint8Array(m.W * m.H), at = (x, y) => y * m.W + x, q = [[m.spawn.x, m.spawn.y]]; SC.rt.squeeze = true;       // (people let you by)
        const solid = (x, y) => { const e = SC.entityAt(x, y); return !SC.walkableTile(SC.tileAt(x, y)) || (e && !(e.npc && (e.npc.life || e.npc.wander))); }, flood = () => { while (q.length) { const [x, y] = q.pop(); if (x < 0 || y < 0 || x >= m.W || y >= m.H || seen[at(x, y)] || (solid(x, y) && !(x === m.spawn.x && y === m.spawn.y))) continue; seen[at(x, y)] = 1; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } };
        SC.tickLives(0.05); flood(); m.props.forEach(p => { if (p.to && p.to.x !== undefined && !p.to.map) { q.push([p.to.x, p.to.y]); flood(); } });
        const beside = (x, y, w = 1, h = 1) => { for (let a = x - 1; a <= x + w; a++) for (let b = y - h; b <= y + 1; b++) if ((a < x || a >= x + w || b > y || b <= y - h) && a >= 0 && b >= 0 && a < m.W && b < m.H && seen[at(a, b)]) return true; return false; };
        // Nothing left out of the plan, and everything that does something can be walked up to
        m.problems.forEach(p => bad.push(p)); m.props.forEach(p => { if (p.kind !== 'deco' && p.kind !== 'rug' && !p.floats && !beside(p.x, p.y, ...p.footprint)) bad.push('can\'t get to ' + (p.name || p.sprite) + ' at ' + p.x + ',' + p.y); });
        m.nodes.forEach(n => { if (!beside(n.x, n.y)) bad.push('can\'t get to ' + n.type + ' at ' + n.x + ',' + n.y); }); m.npcs.forEach(n => { if (!n.life && !beside(n.x, n.y)) bad.push('can\'t get to ' + n.name); });
        let cut = []; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) if (!seen[at(x, y)] && !solid(x, y)) cut.push(x + ',' + y);
        // Words: short enough for a phone, and something to say about everything
        const lines = p => (p.lines || []).filter(l => typeof l === 'string'); m.props.forEach(p => { if (p.kind === 'flavour' && !lines(p).length) bad.push('nothing to read on ' + p.sprite + ' at ' + p.x + ',' + p.y); lines(p).forEach(l => { if (l.length > 230) bad.push('too long: ' + l.slice(0, 50)); }); });
        const said = {}; m.props.forEach(p => { if (p.kind !== 'flavour' && p.kind !== 'lore') return; const k = lines(p).join('|'); if (said[k] && !/^(crate|barrels)/.test(p.sprite)) bad.push('said twice: ' + k.slice(0, 60)); said[k] = 1; });
        // Small things you can use aren't hidden behind something bigger
        const boxes = m.props.filter(p => p.tall || (p.footprint[0] > 1 && p.kind !== 'rug')).map(p => [p, SC.boxOf({ kind: 'prop', prop: p, x: p.x, y: p.y })]); m.props.forEach(p => { if (p.kind === 'deco' || p.kind === 'rug' || p.tall) return; const b = SC.boxOf({ kind: 'prop', prop: p, x: p.x, y: p.y }), area = (b.x1 - b.x0) * (b.y1 - b.y0); boxes.forEach(([o, c]) => { if (o === p || o.y <= p.y) return; const w = Math.min(b.x1, c.x1) - Math.max(b.x0, c.x0), h = Math.min(b.y1, c.y1) - Math.max(b.y0, c.y0); if (w > 0 && h > 0 && w * h > area * 0.6) bad.push((p.name || p.sprite) + ' at ' + p.x + ',' + p.y + ' is hidden behind ' + (o.name || o.sprite)); }); });
        // Coming in to land
        const sp = m.spawn, room = [-1, 0, 1].every(dx => !solid(sp.x + dx, sp.y + 1)) && !!SC.safeSpot(sp.x, sp.y), far = Math.min(...(m.keep || []).map(k => Math.hypot(Math.max(k[0] - sp.x, 0, sp.x - k[2]), Math.max(k[1] - sp.y, 0, sp.y - k[3]))), 999);
        // Everybody
        const L = W.lives || {}, houses = m.props.filter(p => p.tall && p.name).map(p => p.name), elsewhere = {}; Object.keys(SC.MAPS).forEach(k => (SC.MAPS[k].npcs || []).forEach(n => { if (n.cat || (n.from || k) === id) return; const w = elsewhere[n.look] = elsewhere[n.look] || k; elsewhere['#' + n.id] = k; })); const looks = {};
        m.npcs.forEach(n => { if (looks[n.look]) people.push(n.name + ' looks just like ' + looks[n.look]); looks[n.look] = n.name; if (elsewhere[n.look]) people.push(n.name + ' looks like somebody on ' + elsewhere[n.look]); if (elsewhere['#' + n.id]) people.push('the id ' + n.id + ' is used on ' + elsewhere['#' + n.id]); });
        for (const k in L) { const P = L[k], n = m.npcs.concat(SC.folk()).find(n => n.id === k), says = P.says || (SC.data.voices[k] || {}).says || []; if (!n) { people.push(k + ' isn\'t here'); continue; } const who = n.name;
          if (!P.look && !n.look) people.push(who + ' has no picture'); if (says.length < 4) people.push(who + ' has only ' + says.length + ' lines'); if (!P.wants && !(SC.data.voices[k] || {}).wants) people.push(who + ' wants nothing'); if (!P.night) people.push(who + ' has nothing to say late on'); if (P.up === undefined || P.to === undefined) people.push(who + ' never sleeps'); if (!P.job && P.work) people.push(who + ' has work but no job');
          const spot = (W.places || {})[P.home], f = m.props.find(p => p.tall && p.name === P.home); if (!f && !spot) people.push(who + ' has no home (' + P.home + ')'); else if (f ? !seen[at(SC.folk().find(o => o.id === k) && f.x + (f.footprint[0] >> 1), f.y + 1)] && !beside(f.x, f.y, ...f.footprint) : !beside(spot[0], spot[1])) people.push('no way to ' + P.home);
          (P.at || []).concat(P.likes || []).forEach(q => { if (q !== 'post' && !(W.places || {})[q] && houses.indexOf(q) < 0) people.push(who + ': where is ' + q + '?'); }); (P.with || []).forEach(o => { if (!L[o]) people.push(who + ' likes nobody called ' + o); }); if (!(P.with || []).length) people.push(who + ' has no friends'); }
        for (const p in W.places || {}) { const [x, y] = W.places[p]; if (!seen[at(x, y)] && !beside(x, y)) people.push('can\'t get to the place called ' + p); }
        // Room for machines: every kind that belongs here, and none where it shouldn't be
        const fits = {}, B = SC.data.buildings; S.player.x = 48; S.player.y = 48; for (const t in B) { if (!B[t].maps || B[t].maps === 'any' || !SC.data.buildableOn(t, id)) continue; let n = 0; const kept = S.buildings[id]; S.buildings[id] = kept.slice(); for (let y = 0; y < m.H && n < 40; y++) for (let x = 0; x < m.W && n < 40; x++) if (SC.canPlace(t, x, y)) { n++; S.buildings[id].push({ type: t, x, y, tier: 0 }); if ((m.keep || []).some(k => x >= k[0] && x <= k[2] && y >= k[1] && y <= k[3])) bad.push(t + ' can go in the town'); } fits[t] = n; S.buildings[id] = kept; }
        return { bad, cut, room, far, people, folk: Object.keys(L).length, npcs: m.npcs.length, fits, W: m.W, H: m.H, props: m.props.length };
      }, id);
      out.push('  ' + id + ': ' + r.W + 'x' + r.H + ', ' + r.props + ' things, ' + r.npcs + ' people');
      check(!r.bad.length, 'everything on the plan is there, can be reached and says something ' + r.bad.slice(0, 10).join('; ')); check(!r.cut.length, 'nowhere to get shut in (' + r.cut.length + ' tiles ' + r.cut.slice(0, 8).join(' ') + ')');
      check(r.room && r.far >= 12, 'you land in the open, ' + Math.round(r.far) + ' tiles from town'); check(!r.people.length, r.folk + ' people with a look, a home, friends and a story of their own ' + r.people.slice(0, 12).join('; ')); check(Object.values(r.fits).every(n => n >= 12), 'room for machines: ' + JSON.stringify(r.fits)); await page.close();
    };
    const days = async () => {
      const page = await open(id, errors), folk = await page.evaluate(id => Object.keys(SC.data.worlds[id].lives || {}).length, id); if (!folk) return page.close();
      const r = await page.evaluate(id => {
        const S = SC.S, m = SC.map(), W = SC.data.worlds[id], D = W.day, dt = 0.1, bad = {}, moved = {}, last = {}, door = {}, hours = {}, homed = {}; m.props.forEach(p => { if (p.tall && p.name) for (let x = p.x - 1; x <= p.x + p.footprint[0]; x++) door[x + ',' + (p.y + 1)] = 1; }); (W.indoors || []).forEach(q => { door[q.out.join()] = 1; });
        (m.npcs || []).forEach(n => { if (n.intro) S.flags['met_' + n.id] = true; }); SC.tickLives(dt); const bonds = Object.keys(S.bonds).length, N = Math.round(D.length * 2 / dt), t0 = performance.now();
        for (let k = 0; k < N; k++) {
          S.time += dt; SC.tickLives(dt); const h = Math.floor(SC.hour()); if (k % Math.round(D.length / 24 / dt) === 0) { const c = hours[h] = {}; SC.folk().forEach(n => { const w = n.life.there ? n.life.what : 'walk'; c[w] = (c[w] || 0) + 1; }); }
          SC.folk().forEach(n => { const L = n.life, q = last[n.id], here = n.x < 0 ? '' : n.x + ',' + n.y; if (L.there && L.what === 'sleep') homed[n.id] = 1; if (q && n.x < 0 && !door[q]) bad[n.name + ' vanished at ' + q] = 1; last[n.id] = here; if (k % 5 || !here) return;
            const e = SC.entityAt(n.x, n.y); if (!SC.walkableTile(m.tiles[n.y][n.x])) bad[n.name + ' on tile ' + m.tiles[n.y][n.x]] = 1; if (e && e.kind !== 'npc') bad[n.name + ' inside ' + (e.prop ? e.prop.sprite : e.kind) + ' at ' + here] = 1; const o = moved[n.id] = moved[n.id] || { at: '', t: 0 }; if (L.there || L.chat || here !== o.at) { o.at = here; o.t = 0; } else if (++o.t > 120) bad[n.name + ' stuck at ' + here + ' ' + L.what] = 1; });
        }
        // Somebody with a quest on stays by their spot
        SC.folk().forEach(n => { delete S.flags['met_' + n.id]; }); const busy = SC.folk().filter(n => SC.sideBusy(n) || (n.intro && !S.flags['met_' + n.id])); let far = 0; for (let k = 0; k < 900; k++) { S.time += dt; SC.tickLives(dt); if (k > 700) busy.forEach(n => { if (n.x < 0 || Math.hypot(n.x - n.life.post.x, n.y - n.life.post.y) > 8) far = n.name; }); }
        return { bad: Object.keys(bad), ms: (performance.now() - t0) / N, bonds: Object.keys(S.bonds).length - bonds, hours, sleepless: SC.folk().filter(n => !homed[n.id]).map(n => n.name), far };
      }, id);
      [2, 6, 10, 13, 17, 21].forEach(h => out.push('  ' + id + ' ' + String(h).padStart(2) + ':00  ' + Object.entries(r.hours[h] || {}).sort((a, b) => b[1] - a[1]).map(e => e.join(' ')).join(', ')));
      check(!r.bad.length, 'two days of comings and goings, and nobody gets stuck or walks through a wall ' + r.bad.slice(0, 10).join('; ')); check(!r.sleepless.length, 'everybody gets some rest ' + r.sleepless.join(', ')); check(r.bonds > folk / 8, r.bonds + ' new friendships'); check(!r.far, 'people with a quest stay where you can find them ' + (r.far || '')); check(r.ms < 5, 'it\'s light work (' + r.ms.toFixed(2) + ' ms a step)');
      await page.close();
    };
    // Rooms you can go into, whatever runs between the stops, and tunnels: in and out again, with whoever's there of an evening
    const ways = async () => {
      const page = await open(id, errors), r = await page.evaluate(async id => {
        const S = SC.S, m = SC.map(), W = SC.data.worlds[id], bad = [], done = () => new Promise(r => setTimeout(r, 1150)), chat = () => { for (let i = 0; SC.dialogue.open && i < 60; i++) { if (SC.dialogue.asking) SC.choose(0); else SC.advanceDialogue(); } }, out = { rooms: 0, stops: 0, tunnels: 0, in: 0 }; (m.npcs || []).forEach(n => { if (n.intro) S.flags['met_' + n.id] = true; });
        const D = W.day, late = W.pub ? 20 : 12; if (W.lives) { SC.tickLives(0.1); for (let i = 0; i < D.length * 10 && Math.abs(SC.hour() - late) > 0.1; i++) { S.time += 0.1; SC.tickLives(0.1); } }
        for (const p of m.props.filter(p => p.kind === 'way')) { SC.useProp(p); await done(); const R = SC.map(), q = SC.playerTile(); if (R.id !== p.to.map) { bad.push('no way in at ' + p.name); continue; } SC.tickLives(0.1); out.rooms++; out.in += R.npcs.filter(n => n.life).length; if (SC.blocked(q.x, q.y)) bad.push('stuck in ' + R.name);
          R.npcs.forEach(n => { if (n.life && !n.life.there) return; const bar = R.props.find(p => p.kind === 'counter' && p.npc === n.id); if (!SC.findPath(q.x, q.y, (x, y) => bar ? y === bar.y + 1 && x >= bar.x && x < bar.x + bar.footprint[0] : Math.abs(x - n.x) + Math.abs(y - n.y) <= 1)) bad.push('can\'t get to ' + n.name + ' in ' + R.name); }); R.props.forEach(p => { if (p.kind !== 'deco' && p.kind !== 'rug' && !SC.findPath(q.x, q.y, (x, y) => x >= p.x - 1 && x <= p.x + p.footprint[0] && y >= p.y - p.footprint[1] && y <= p.y + 1)) bad.push('can\'t get to ' + p.sprite + ' in ' + R.name); });
          const back = R.props.find(p => p.kind === 'way'); SC.useProp(back); await done(); const o = SC.playerTile(); if (S.map !== id || SC.blocked(o.x, o.y) || Math.hypot(o.x - p.x - 1, o.y - p.y) > 5) bad.push('came out of ' + p.name + ' at ' + [S.map, o.x, o.y]); }
        const stops = m.props.filter(p => p.kind === 'bus'); stops.forEach(p => { S.flags['bus_' + p.id] = true; if (!W.stops || !W.stops[p.id]) bad.push('the stop called ' + p.id + ' isn\'t in stops'); }); for (const p of stops) { SC.useProp(p); chat(); await done(); const o = SC.playerTile(), to = stops.find(q => q !== p); out.stops++; if (to && Math.hypot(o.x - to.x, o.y - to.y) > 4) bad.push('the ride from ' + p.id + ' ends up at ' + [o.x, o.y]); }
        for (const p of m.props.filter(p => p.kind === 'passage')) { SC.useProp(p); chat(); await done(); const o = SC.playerTile(); out.tunnels++; if (Math.hypot(o.x - p.to.x, o.y - p.to.y) > 2) bad.push('the tunnel comes out at ' + [o.x, o.y]); }
        return { bad, out };
      }, id); if (r.out.rooms + r.out.stops + r.out.tunnels) check(!r.bad.length, 'in and out of ' + r.out.rooms + ' rooms (' + r.out.in + ' people in), ' + r.out.stops + ' stops and ' + r.out.tunnels + ' ends of tunnels ' + r.bad.slice(0, 6).join('; ')); await page.close();
    };
    const saves = async () => {
      const page = await open(id, errors), made = await page.evaluate(id => {
        const S = SC.S, m = SC.MAPS[id], W = SC.data.worlds[id], was = SC.data.landmarksWere[id] || {}, x = m.spawn.x - W.moved.x, y = m.spawn.y - W.moved.y, types = Object.keys(SC.data.buildings).filter(t => SC.data.buildings[t].maps && SC.data.buildings[t].maps !== 'any' && SC.data.buildableOn(t, id)); S.buildings[id] = []; let n = 0;
        if (types.length) for (let b = -9; b <= 9; b += 6) for (let a = -12; a <= 12; a += 6) if (a || b) S.buildings[id].push({ type: types[n++ % types.length], x: x + a, y: y + b, acc: 0, tier: 0 });
        S.map = id; S.player.x = (x + 0.5) * 32; S.player.y = (y + 0.5) * 32; S.found[id] = {}; Object.keys(was).concat([999]).forEach(i => S.found[id][i] = true); const s = JSON.parse(JSON.stringify(S)); s.v = 15; SC.save = () => { }; localStorage.setItem('spaceCompanyRpg', JSON.stringify(s)); const names = Object.values(was).map(k => (W.renamed || {})[k] || k); return { n: S.buildings[id].length, keep: names.filter(k => m.props.some(p => p.id === k && p.kind === 'lore')), gone: names.filter(k => !m.props.some(p => p.id === k && p.kind === 'lore')) };
      }, id), p2 = await page.context().newPage(); p2.on('pageerror', e => errors.push(e.message)); await p2.goto(url); await p2.waitForTimeout(900);
      const r = await p2.evaluate(id => { const S = SC.S, m = SC.MAPS[id], p = SC.playerTile(), hit = {}; let clash = 0; S.buildings[id].forEach(b => SC.footprint(b.type, b.x, b.y).forEach(t => { const k = t.x + ',' + t.y; if (hit[k] || !SC.walkableTile(m.tiles[t.y][t.x]) || m.props.some(q => q.kind !== 'rug' && !q.pass && t.x >= q.x && t.x < q.x + q.footprint[0] && t.y <= q.y && t.y > q.y - q.footprint[1]) || (m.keep || []).some(q => t.x >= q[0] && t.x <= q[2] && t.y >= q[1] && t.y <= q[3])) clash++; hit[k] = 1; })); return { v: S.v === SC.SAVE_VERSION, n: S.buildings[id].length, clash, far: Math.max(0, ...S.buildings[id].map(b => Math.hypot(b.x - m.spawn.x, b.y - m.spawn.y))), at: Math.hypot(p.x - m.spawn.x, p.y - m.spawn.y), stuck: SC.blocked(p.x, p.y), map: S.map, found: Object.keys(S.found[id] || {}).map(i => m.props[i].id) }; }, id);
      check(r.v && r.map === id && r.at < 3 && !r.stuck, 'an older save arrives at the landing site ' + JSON.stringify([r.at, r.stuck])); check(r.n === made.n && !r.clash && r.far < 45, 'with all ' + made.n + ' machines round it, clear of everything (the furthest ' + Math.round(r.far) + ' tiles off, ' + r.clash + ' in the way)'); check(made.keep.every(k => r.found.includes(k)) && r.found.length === made.keep.length, 'and its landmarks still found: ' + r.found.join(', ') + (made.gone.length ? ' (not there any more: ' + made.gone.join(', ') + ')' : ''));
      await p2.close(); await page.close();
    };
    const pics = async () => { if (!PICS) return; const page = await open(id, errors); require('fs').mkdirSync(PICS, { recursive: true }); for (const [n, x, y] of await page.evaluate(id => [['landing', SC.MAPS[id].spawn.x, SC.MAPS[id].spawn.y]].concat((SC.data.maps[id].places || []).map(p => [p.name.replace(/\W+/g, '-'), p.x, p.y])), id)) { await page.evaluate(([x, y]) => { const s = SC.safeSpot(x, y); SC.S.player.x = (s.x + 0.5) * 32; SC.S.player.y = (s.y + 0.5) * 32; for (let i = 0; i < 20; i++) SC.tickLives(0.05); }, [x, y]); await page.waitForTimeout(500); await page.screenshot({ path: path.join(PICS, id + '-' + n + '.png') }); } await page.close(); };
    await Promise.all([layout(), days(), saves(), ways(), pics()]); check(!errors.length, 'no page errors ' + errors.slice(0, 3).join('; ')); console.log(out.join('\n'));
  };
  for (let i = 0; i < worlds.length; i += 2) await Promise.all(worlds.slice(i, i + 2).map(test));
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
