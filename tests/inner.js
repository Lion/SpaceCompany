#!/usr/bin/env node
/*
 * The Moon, Venus, Mars and the Belt, beyond what tests/worlds.js checks everywhere: whoever has plans for you is waiting
 * by the lander at any hour, there's something to dig in sight, the side quests can be finished, the hidden places can be
 * got into and out of, and L-7 stays on its own side of the Moon until it's asked to tea.
 *   node tests/inner.js
 */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const browser = await chromium.launch(), errors = []; let failures = 0; const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failures++; };
  const HOSTS = { moon: ['l7', ['lunarite'], 'excavator'], venus: ['vega', ['vent'], 'methanepump'], mars: ['mara', ['tiore', 'silica'], 'tidrill'], belt: ['sol', ['goldrock', 'silverrock'], 'astminer'] };
  const open = async id => {
    const page = await (await browser.newContext({ viewport: { width: 1200, height: 800 } })).newPage(); page.on('pageerror', e => errors.push(id + ': ' + e.message)); await page.goto('file://' + path.join(__dirname, '..', 'index.html') + '?play'); await page.waitForTimeout(1200);
    await page.evaluate(id => { SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); const S = SC.S, m = SC.MAPS[id]; Object.assign(S.flags, { prologueDone: true, inBed: false, talked: true, woke: true, greeted: true }); S.flags['visited_' + id] = true; S.prologue = SC.data.prologue.length; S.quest = 30; S.map = id; S.player.x = (m.spawn.x + 0.5) * 32; S.player.y = (m.spawn.y + 0.5) * 32; SC.update = () => { };
      window.finish = () => { for (let i = 0; SC.dialogue.open && i < 80; i++) { if (SC.dialogue.asking) SC.choose(0); else SC.advanceDialogue(); } }; window.who = id => SC.folk().find(n => n.id === id); }, id); return page;
  };
  const world = async id => {
    const page = await open(id), [host, nodes, machine] = HOSTS[id];
    const r = await page.evaluate(([id, host, nodes, machine]) => {
      const S = SC.S, m = SC.map(), n0 = m.npcs.find(n => n.id === host), sp = m.spawn, out = { first: m.npc === n0, far: 0, hidden: 0 };
      // Two days and nights before you've said hello
      for (let i = 0; i < SC.dayOf(id).length * 20; i++) { S.time += 0.1; SC.tickLives(0.1); if (n0.x < 0) out.hidden++; else out.far = Math.max(out.far, Math.hypot(n0.x - sp.x, n0.y - sp.y)); }
      const walk = (x0, y0) => { const d = { [x0 + ',' + y0]: 0 }, q = [[x0, y0]]; for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const k = (x + a) + ',' + (y + b), e = SC.entityAt(x + a, y + b); if (d[k] === undefined && SC.walkableTile(SC.tileAt(x + a, y + b)) && (!e || e.kind === 'npc')) { d[k] = d[x + ',' + y] + 1; q.push([x + a, y + b]); } }); } return d; }, D = walk(sp.x, sp.y), by = (d, x, y, w = 1) => { let best = 1e9; for (let a = -1; a <= w; a++) for (let b = -1; b <= 1; b++) best = Math.min(best, d[(x + a) + ',' + (y + b)] === undefined ? 1e9 : d[(x + a) + ',' + (y + b)]); return best; };
      out.dig = nodes.map(t => Math.min(...m.nodes.filter(n => n.type === t).map(n => by(D, n.x, n.y))));
      let near = 1e9; Object.keys(D).forEach(k => { if (D[k] < near) { const [x, y] = k.split(',').map(Number); if (SC.canPlace(machine, x, y)) near = D[k]; } }); out.machine = near;
      // Hidden places: not to be walked into, but in and out by the passage
      const P = m.props.filter(p => p.kind === 'passage'); out.secrets = P.length / 2; out.passages = P.every(p => !SC.blocked(p.to.x, p.to.y)); const inn = P.find(p => by(D, p.x, p.y, 2) < 1e9), back = P.find(p => p !== inn);
      if (inn) { const E = walk(inn.to.x, inn.to.y); out.shut = D[inn.to.x + ',' + inn.to.y] === undefined; out.out = by(E, back.x, back.y, 2) < 1e9 && D[back.to.x + ',' + back.to.y] !== undefined; out.prize = m.props.some(p => p.kind === 'lore' && by(E, p.x, p.y) < 1e9 && by(D, p.x, p.y) === 1e9); }
      return out;
    }, [id, host, nodes, machine]);
    check(r.first && !r.hidden && r.far < 9, id + ': whoever has plans for you is by the lander, day and night ' + JSON.stringify([r.hidden, +r.far.toFixed(1)]));
    check(Math.min(...r.dig) <= 14 && Math.max(...r.dig) <= 45 && r.machine <= 45, id + ': something to dig in sight of the lander, and room for the first machine ' + JSON.stringify([r.dig, r.machine]));
    if (r.secrets) check(r.secrets === 1 && r.passages && r.shut && r.out && r.prize, id + ': a hidden place you can only crawl into, with something in it, and a way back out');
    await page.close();
  };
  const quests = async () => {
    const page = await open('moon'), r = await page.evaluate(() => {
      const S = SC.S, out = {}, go = id => { S.map = id; SC.tickLives(0.1); }; Object.keys(SC.data.resources).forEach(k => { S.caps[k] = 9999; S.seen[k] = true; }); ['l7', 'vega', 'mara', 'sol'].forEach(k => S.flags['met_' + k] = true); ['moon', 'venus', 'mars', 'belt'].forEach(k => S.flags['visited_' + k] = true);
      // Everybody's quests, from asking to thanks
      const ask = (map, id, q) => { go(map); const n = who(id); SC.talkTo(n); finish(); return S.side[q] === 'active'; }, give = (map, id, q) => { go(map); SC.talkTo(who(id)); finish(); return S.side[q] === 'done'; };
      go('moon'); let over = 0; for (let i = 0; i < 9600; i++) { S.time += 0.1; SC.tickLives(0.1); const n = who('l7'); if (n.x >= 0 && n.y < 38) over++; } out.over = over;
      out.neighbours = [ask('moon', 'beryl', 'neighbours'), (SC.talkTo(who('l7')), finish(), true), give('moon', 'beryl', 'neighbours')];
      let tea = 0; for (let i = 0; i < 24000 && !tea; i++) { S.time += 0.1; SC.tickLives(0.1); const n = who('l7'); if (n.x >= 0 && n.y < 34) tea = 1; } out.tea = tea;
      out.sock = [ask('venus', 'mungo', 'oddSock')]; const sock = SC.MAPS.venus.props.find(p => p.questId === 'oddSock'), p = SC.MAPS.venus.spawn; out.path = !!SC.findPath(p.x, p.y, (x, y) => Math.abs(x - sock.x) + Math.abs(y - sock.y) === 1); SC.pickQuestItem(sock); finish(); out.sock.push(give('venus', 'mungo', 'oddSock'));
      out.row = [ask('belt', 'mags', 'oldRow'), (SC.talkTo(who('sol')), finish(), true), give('belt', 'mags', 'oldRow')];
      out.mars = ['heaters', 'roverPart', 'tea'].map(q => !!SC.sideGiver(q)); go('mars'); out.trades = (who('mbot').trades || []).length; return out;
    });
    check(!r.over && r.tea, 'L-7 keeps to its own side until it\'s asked to tea, and then goes ' + JSON.stringify([r.over, r.tea])); check(r.neighbours.every(Boolean), 'the lights over the crack: asked, told, thanked'); check(r.sock.every(Boolean) && r.path, 'the other sock: it can be got to, and given back'); check(r.row.every(Boolean), 'a message for Sol, and one back'); check(r.mars.every(Boolean) && r.trades === 2, 'Mars still has its three side quests and its trader'); await page.close();
  };
  // Worlds go live one at a time: a save moves into each when it's ready, once, and the others are left alone
  const lay = async () => {
    const ctx = await browser.newContext(), url = 'file://' + path.join(__dirname, '..', 'index.html') + '?play', go = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push('laid: ' + e.message)); await p.goto(url); await p.waitForTimeout(1200); return p; };
    let p = await go(); const from = await p.evaluate(() => {
      const S = SC.S, b = { type: 'solar', x: 5, y: 5, acc: 0, tier: 0 }; Object.assign(S.flags, { prologueDone: true, inBed: false, woke: true, greeted: true, talked: true }); S.map = 'earth'; S.quest = 30; S.player.x = 144 * 32; S.player.y = 95 * 32;
      S.buildings.moon = [Object.assign({}, b)]; S.buildings.mars = [{ type: 'solar', x: SC.MAPS.mars.spawn.x + 4, y: SC.MAPS.mars.spawn.y + 2, acc: 0, tier: 0 }]; const all = !!(S.laid.moon && S.laid.mars); delete S.laid.moon; const s = JSON.stringify(S); SC.save = () => {}; SC.moving = true; localStorage.setItem('spaceCompanyRpg', s); return { all, mars: S.buildings.mars[0].x, v: S.v }; });
    await p.close(); p = await go(); const at = () => p.evaluate(() => { const S = SC.S, r = { moon: S.buildings.moon.map(b => b.x + ',' + b.y).join(), mars: S.buildings.mars[0] && S.buildings.mars[0].x, laid: !!S.laid.moon }; SC.save(); return r; });
    const one = await at(); await p.close(); p = await go(); const two = await at();
    check(from.all && from.v === 16, 'a new game starts in the worlds as they are now'); check(one.laid && one.moon !== '5,5' && one.mars === from.mars, 'a world drawn since you last played moves your machines, and only there ' + JSON.stringify(one)); check(two.moon === one.moon, 'and only once'); await ctx.close();
  };

  await Promise.all(Object.keys(HOSTS).map(world).concat([quests(), lay()])); check(!errors.length, 'no page errors ' + errors.slice(0, 3).join('; ')); await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
