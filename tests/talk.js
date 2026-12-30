/*
 * Conversations, side quests and cats: every side quest played from start to finish, replies picked by
 * tap and by keyboard, every line and reply fits on a phone, and the cats behave like themselves.
 *   node tests/talk.js [folder for pictures]
 */
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
let failures = 0; const check = (ok, text) => { console.log((ok ? 'PASS ' : 'FAIL ') + text); if (!ok) failures++; };
(async () => {
  const browser = await chromium.launch(), url = 'file://' + path.resolve(__dirname, '../index.html') + '?play';
  const open = async (viewport, touch) => {
    const ctx = await browser.newContext({ viewport, hasTouch: !!touch, isMobile: !!touch }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(url); await page.waitForTimeout(1200);
    await page.evaluate(() => { SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); SC.S.flags.prologueDone = true; SC.S.flags.inBed = false; SC.S.map = 'earth'; SC.S.quest = 40; SC.S.flags.talked = true; SC.rt.action = null; SC.rt.path = null; const m = SC.map(); SC.S.player.x = (m.spawn.x + .5) * 32; SC.S.player.y = (m.spawn.y + .5) * 32; });
    await page.waitForTimeout(600); return { page, errors, ctx, pic: async n => { if (out) { require('fs').mkdirSync(out, { recursive: true }); await page.screenshot({ path: out + '/' + n + '.png' }); } } };
  };
  const quests = async () => {
    const { page, errors } = await open({ width: 1200, height: 800 });
    const r = await page.evaluate(() => {
      const S = SC.S, Q = SC.data.sideQuests, bad = [], who = id => { for (const m of Object.keys(SC.MAPS)) { const n = (SC.MAPS[m].npcs || []).find(n => n.id === id) || (SC.MAPS[m].npc && SC.MAPS[m].npc.id === id && SC.MAPS[m].npc); if (n) return n; } };
      const finish = pick => { for (let i = 0; SC.dialogue.open && i < 500; i++) { if (SC.dialogue.asking) SC.choose(pick ? pick(SC.dialogue.asking) : 0); else SC.advanceDialogue(); } if (SC.dialogue.open) bad.push('never ends'); };
      ['moon', 'venus', 'mars', 'belt', 'europa', 'proxima', 'barnard', 'sirius'].forEach(m => S.flags['visited_' + m] = true); Object.keys(SC.data.resources).forEach(k => { S.caps[k] = 9999; S.seen[k] = true; });
      let declined = 0; const tom = who('pubTom'); delete S.flags.visited_moon; SC.talkTo(tom); if (/Gerald/.test(SC.dialogue.line)) bad.push('Big Tom gives away Gerald'); finish(); S.flags.visited_moon = true;
      for (const id of Object.keys(Q)) {
        const q = Q[id], g = SC.sideGiver(id); if (!g) { bad.push(id + ' has nobody to give it'); continue; }
        // everything before it, so that it's on offer
        g.quests.forEach(k => { if (k !== id && S.side[k] !== 'done') S.side[k] = 'done'; }); if (q.after) S.side[q.after] = 'done'; delete S.side[id];
        if (SC.sideMarker(g) !== 'new') { bad.push(id + ' not on offer'); continue; }
        // "Not now" leaves it on offer
        const no = q.intro.filter(l => l.ask && l.ask.some(o => o[2] && o[2].run)); if (no.length) { SC.talkTo(g); finish(opts => { const i = opts.findIndex(o => o[2] && o[2].run); return i < 0 ? 0 : i; }); if (S.side[id]) bad.push(id + ' taken though declined'); else declined++; }
        if (q.type === 'duel') {
          SC.talkTo(g); finish(opts => { const R = q.rounds.find(R => R.replies[0] === opts[0][0]); return R ? (R.best + 1) % R.replies.length : 0; }); if (S.side[id] !== 'active') bad.push(id + ' lost badly but is ' + S.side[id]);
          SC.talkTo(g); finish(opts => { const R = q.rounds.find(R => R.replies[0] === opts[0][0]); return R ? R.best : 0; });
        } else {
          SC.talkTo(g); finish(); if (S.side[id] !== 'active') { bad.push(id + ' not started'); continue; }
          if (!SC.sideObjective(id)) bad.push(id + ' no objective');
          if (q.type === 'deliver') Object.keys(q.cost).forEach(k => SC.gain(k, q.cost[k] * 3)); if (q.type === 'fetch') S.sideData[id].got = true;
          if (q.type === 'find') { const i = SC.MAPS[q.map].props.findIndex(p => p.id === q.landmark); S.found[q.map] = Object.assign(S.found[q.map] || {}, { [i]: true }); }
          if (q.type === 'talk') { const n = who(q.target); S.flags['met_' + n.id] = true; SC.talkTo(n); finish(); }
          if (q.type === 'chain') for (const s of q.steps) { const n = who(s.who); if (!n) { bad.push(id + ' nobody called ' + s.who); break; } S.flags['met_' + n.id] = true; if (SC.sideMarker(n) !== 'ready') bad.push(id + ' ' + s.who + ' not marked'); SC.talkTo(n); finish(); }
          if (q.type === 'cats') SC.data.cats.forEach(c => S.flags['cat_' + c.id] = 1);
          if (!SC.sideReady(id)) { bad.push(id + ' never ready'); continue; }
          SC.talkTo(g); finish();
        }
        if (S.side[id] !== 'done') bad.push(id + ' not finished'); if (SC.rt.panelOpen) SC.closePanels && SC.closePanels();
      }
      return { bad, n: Object.keys(Q).length, declined, pace: SC.perkEffect('walkSpeed') };
    });
    check(!r.bad.length && r.n > 25 && r.declined >= 5 && r.pace > 1.2, 'all ' + r.n + ' side quests play from start to finish, and ' + r.declined + ' can be put off ' + r.bad.join('; '));
    check(!errors.length, 'side quests: no page errors ' + errors.join('; '));
  };
  // Everybody has their own lines (docs/VOICE.md)
  const voices = async () => {
    const { page, errors } = await open({ width: 1200, height: 800 });
    const r = await page.evaluate(() => {
      const bad = [], said = {}, phrase = {}, norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean); let lines = 0, folk = 0;
      const text = l => !l ? [] : typeof l === 'string' ? [l] : Array.isArray(l) ? l.flatMap(text) : l.ask ? l.ask.flatMap(o => typeof o[1] === 'function' ? [] : text(o[1])) : text(l.say);      // (what you say doesn't count)
      const own = (who, list) => list.forEach(s => { if (!norm(s).length) return; lines++; if (s.length > 230) bad.push(who + ' goes on: ' + s.slice(0, 40)); if (/\b(boss|color|gotten|awesome|mom|cookie|sidewalk|trash|guys)\b/i.test(s)) bad.push(who + ': ' + s.slice(0, 60)); if (said[s] && said[s] !== who) bad.push(who + ' and ' + said[s] + ' both say: ' + s.slice(0, 50)); said[s] = who;
        const w = norm(s); for (let i = 0; i + 7 <= w.length; i++) { const p = w.slice(i, i + 7).join(' '); if (phrase[p] && phrase[p] !== who) { bad.push(who + ' and ' + phrase[p] + ' share "' + p + '"'); break; } phrase[p] = who; } });
      const Q = SC.data.sideQuests, V = SC.data.voices;
      for (const m in SC.MAPS) (SC.MAPS[m].npcs || []).forEach(n => { if (n.cat || n.faction || n.id === 'adaOffice') return; folk++; const v = n.cast || V[n.id]; if (!v) return bad.push('no voice: ' + m + ' ' + n.id); if (!v.wants || !v.says) return bad.push(n.name + ' wants nothing');
        if (v.says.length < (n.id === 'overlord' ? 2 : 3)) bad.push(n.name + ' has little to say'); if (v.used) bad.push(n.name + ' is two people'); v.used = true; own(m + ' ' + n.name, v.says.concat(v.before || [], n.rumours || [], text(n.intro)).concat((n.quests || []).flatMap(k => text([Q[k].intro, Q[k].reminder, Q[k].thanks, Q[k].start, Q[k].lose])))); });
      Object.keys(SC.data.lives).forEach(id => { const n = SC.MAPS.earth.npcs.find(n => n.id === id); own('earth ' + n.name, [SC.data.lives[id].night]); });
      Object.values(SC.data.worlds).forEach(W => { if (W.id !== 'earth') Object.keys(W.lives || {}).forEach(id => { const n = SC.MAPS[W.id].npcs.find(n => n.id === id); own(W.id + ' ' + n.name, [W.lives[id].night]); }); });
      own('Iris', SC.data.quests.map(q => q.hint).filter(Boolean));
      // The next line each time, then the last two in turn
      const c = SC.MAPS.earth.npcs.find(n => n.cast), got = []; for (let i = 0; i < c.cast.says.length + 3; i++) got.push(c.cast.says.indexOf(SC.chat(c))); const k = c.cast.says.length;
      return { bad, lines, folk, order: got.join() === [...Array(k).keys(), k - 2, k - 1, k - 2].join() };
    });
    check(!r.bad.length && r.folk > 130, r.folk + ' people, ' + r.lines + ' lines, and nobody says anybody else\'s ' + r.bad.slice(0, 12).join(' | ')); check(r.order, 'you hear somebody\'s next line each time, then the last two in turn'); check(!errors.length, 'voices: no page errors ' + errors.join('; '));
  };
  const cats = async () => {
    const { page, errors, pic } = await open({ width: 1200, height: 800 });
    const list = await page.evaluate(() => { const m = SC.map(); return m.cats.map(c => { const p = SC.findPath(Math.floor(SC.S.player.x / 32), Math.floor(SC.S.player.y / 32), (x, y) => Math.abs(x - c.x) + Math.abs(y - c.y) <= 1); return { id: c.cat, at: [c.x, c.y], way: c.way, reach: !!p }; }); });
    console.log('     ' + JSON.stringify(list)); check(list.length === 6 && list.every(c => c.reach), 'six cats, and you can walk to every one');
    const near = (id, dx, dy) => page.evaluate(([id, dx, dy]) => { const c = SC.map().cats.find(c => c.cat === id), sp = SC.safeSpot(c.x + dx, c.y + dy); SC.S.player.x = (sp.x + .5) * 32; SC.S.player.y = (sp.y + .5) * 32; SC.rt.path = null; }, [id, dx, dy]);
    const dist = id => page.evaluate(id => { const c = SC.map().cats.find(c => c.cat === id); return Math.hypot(SC.S.player.x / 32 - .5 - c.fx, SC.S.player.y / 32 - .5 - c.fy); }, id);
    await near('otto', 4, 1); for (let i = 0; i < 40 && await dist('otto') > 1.8; i++) await page.waitForTimeout(200); check(await dist('otto') < 2.3, 'Otto comes over to say hello');
    // ...and then leaves you alone
    const trail = await page.evaluate(async () => { const c = SC.map().cats.find(c => c.cat === 'otto'), h = [c.hx, c.hy]; let t = 0; while (!(c.bored > 0) && t++ < 100) await new Promise(r => setTimeout(r, 100)); const bored = c.bored; let near = 0, n = 0; for (const [dx, dy] of [[9, 0], [9, 3], [5, 4], [0, 6]]) { const sp = SC.safeSpot(h[0] + dx, h[1] + dy); SC.S.player.x = (sp.x + .5) * 32; SC.S.player.y = (sp.y + .5) * 32; for (let i = 0; i < 8; i++) { await new Promise(r => setTimeout(r, 200)); n++; if (Math.hypot(SC.S.player.x / 32 - .5 - c.fx, SC.S.player.y / 32 - .5 - c.fy) < 2) near++; } } return [t < 60, Math.round(bored), near, n]; });
    check(trail[0] && trail[1] > 100 && trail[2] <= trail[3] / 4, 'and after a moment he goes home instead of following you ' + JSON.stringify(trail)); await near('otto', 1, 0);
    const prompt = await page.evaluate(() => { const c = SC.map().cats.find(c => c.cat === 'otto'); return SC.promptFor({ kind: 'npc', npc: c }) + ' ' + SC.iconFor({ kind: 'npc', npc: c }); }); check(prompt === 'Stroke pet', 'the icon over a cat is a paw (' + prompt + ')'); await pic('otto');
    for (const id of ['otto', 'mario', 'nova', 'molly', 'luna']) {
      await near(id, 1, 0); await page.evaluate(id => SC.talkTo(SC.map().cats.find(c => c.cat === id)), id); await page.waitForTimeout(100); await page.evaluate(() => { SC.advanceDialogue(); SC.advanceDialogue(); SC.advanceDialogue(); }); await page.waitForTimeout(500); await pic(id);
      const met = await page.evaluate(id => { for (let i = 0; SC.dialogue.open && i < 60; i++) SC.advanceDialogue(); return SC.S.flags['cat_' + id] && SC.rt.floaters.some(f => f.heart); }, id); check(met, 'stroking ' + id); if (id === 'otto') { await page.waitForTimeout(250); await pic('hearts'); }
    }
    await near('cosmo', 6, 0); const c0 = await dist('cosmo'); let far = 0;
    await page.evaluate(() => { const c = SC.map().cats.find(c => c.cat === 'cosmo'); SC.walkTo((x, y) => Math.abs(x - c.x) + Math.abs(y - c.y) <= 1); }); for (let i = 0; i < 14; i++) { await page.waitForTimeout(100); far = Math.max(far, await dist('cosmo')); } const ran = await page.evaluate(() => { const c = SC.map().cats.find(c => c.cat === 'cosmo'); return c.x !== c.hx || c.y !== c.hy; });
    await page.evaluate(() => { SC.rt.path = null; SC.rt.keys = {}; }); await near('cosmo', 3, 0); await page.waitForTimeout(6500); const c1 = await dist('cosmo'); await pic('cosmo');
    check(ran && c1 < 2.3, 'Cosmo runs off when you walk up, and comes to you when you stand still (' + [c0, far, c1].map(v => v.toFixed(1)) + ')');
    // Luna sleeps; a sparrow comes; she misses it. A noise sends her indoors
    const luna = await page.evaluate(() => { while (SC.dialogue.open) SC.advanceDialogue(); const c = SC.map().cats.find(c => c.cat === 'luna'), saw = new Set(); SC.S.player.x = 29.5 * 32; SC.S.player.y = 67.5 * 32; for (let i = 0; i < 1200; i++) { SC.tickCats(.05); if (c.act) saw.add(c.act); if (SC.map().sparrow) saw.add(SC.map().sparrow.away ? 'missed' : 'sparrow'); } SC.noise(); for (let i = 0; i < 100; i++) SC.tickCats(.05); const hid = c.act === 'in' && c.x < 0; for (let i = 0; i < 700; i++) SC.tickCats(.05); return { saw: [...saw], hid, out: c.act !== 'in' && c.x > 0 }; });
    check(['nap', 'sparrow', 'stalk', 'leap', 'missed', 'dignity', 'home'].every(k => luna.saw.includes(k)) && luna.hid && luna.out, 'Luna naps, misses a sparrow, and goes in when it\'s noisy ' + JSON.stringify(luna));
    // Nor does one get in the way of a tap on your machines
    const tap = await page.evaluate(() => { const c = SC.map().cats.find(c => c.cat === 'otto'), x = 172, y = 102, bad = []; SC.S.buildings.earth.push({ type: 'miner', x, y, tier: 0 }); SC.rt.prompt = null; const F = SC.footprint('miner', x, y), taken = (a, b) => F.some(t => t.x === a && t.y === b); for (const [dx, dy] of [[1, 0], [2, 0], [-1, 0], [0, 1], [1, 1], [0, -1], [2, 1], [-1, 1]]) { if (taken(x + dx, y + dy)) continue; c.x = c.fx = x + dx; c.y = c.fy = y + dy; const e = SC.pick((x + .5) * 32, (y + .5) * 32, 52); if (!e || !e.b) bad.push([dx, dy, e && e.kind]); const o = SC.pick((c.x + .5) * 32, (c.y + .5) * 32, 16); if (!o || o.npc !== c) bad.push(['cat', dx, dy, o && o.kind]); } SC.S.buildings.earth.pop(); return bad; }); check(!tap.length, 'a cat beside a machine: a tap on either picks the right one ' + JSON.stringify(tap));
    // Nobody gets stuck on a cat
    const walk = await page.evaluate(() => { const c = SC.map().cats.find(c => c.cat === 'molly'); return !SC.blocked(c.x, c.y); }); check(walk, 'you can always get past a cat');
    check(!errors.length, 'cats: no page errors ' + errors.join('; '));
  };
  const talk = async (name, viewport, touch) => {
    const { page, errors, pic } = await open(viewport, touch);
    // Every line and set of replies there is, in the box
    const lines = await page.evaluate(() => { const all = [], add = l => { if (typeof l === 'string') return; if (Array.isArray(l)) { let last = null; l.forEach(x => { if (x && x.ask) { all.push([typeof last === 'string' ? last : last.me || last.say, x.ask.map(o => o[0])]); x.ask.forEach(o => add([].concat(o[1]))); } else { const t = typeof x === 'string' ? x : x && (x.me || x.say); if (t) all.push([t, null]); } last = x; }); } };
      const dig = (o, seen) => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (Array.isArray(o)) add(o.filter(x => x)); Object.values(o).forEach(v => dig(v, seen)); }; const seen = new Set(); [SC.data.sideQuests, SC.data.cats, SC.data.civs, SC.data.voices, SC.data.casts, Object.values(SC.data.lives).map(P => [P.night]), Object.values(SC.data.worlds).map(W => W.id === 'earth' ? [] : Object.values(W.people || {}).map(P => [P.night].concat(P.says || [], P.before || [], P.rumours || []))), SC.data.stalls, SC.data.moreHouses, Object.values(SC.data.flights).map(F => F.lines.map(l => l[1]))].forEach(d => dig(d, seen)); Object.values(SC.MAPS).forEach(m => (m.npcs || []).concat(m.npc || []).forEach(n => [n.intro, n.rumours].forEach(a => a && add(a)))); return all; });
    const over = await page.evaluate(lines => { const bad = [], box = document.getElementById('dialogue'); lines.forEach(([t, r]) => { SC.say('Somebody', r ? [t, { ask: r.map(x => [x, []]) }] : [t]); SC.advanceDialogue(); if (r) SC.advanceDialogue(); const b = box.getBoundingClientRect(); if (box.scrollHeight > box.clientHeight + 2 || b.top < 0 || b.bottom > innerHeight + 1 || b.left < 0 || b.right > innerWidth + 1) bad.push(t.slice(0, 60) + (r ? ' [' + r.length + ']' : '')); SC.dialogue.queue = []; SC.dialogue.asking = null; SC.dialogue.shown = 1e9; for (let i = 0; SC.dialogue.open && i < 9; i++) SC.advanceDialogue(); }); return bad; }, lines);
    check(lines.length > 200 && !over.length, name + ': all ' + lines.length + ' lines and replies fit ' + over.slice(0, 6).join(' | '));
    // Picking a reply
    await page.evaluate(() => { window.picked = null; SC.say('Iris', ['Well?', { ask: [['One', 'You said one.'], ['Two', 'You said two.', { run: () => window.picked = 2 }], ['Three', []]] }, 'Right.'], () => window.ended = true, 'foreman'); SC.advanceDialogue(); }); await page.waitForTimeout(150);
    const box = page.locator('#dlgAsk button'); check(await box.count() === 3, name + ': replies appear once the line is out'); await pic(name + '-ask'); await page.waitForTimeout(300);
    if (touch) { await page.touchscreen.tap(viewport.width / 2, 40); await page.waitForTimeout(80); const still = await box.count() === 3, h = await box.first().evaluate(b => b.getBoundingClientRect().height); await box.nth(1).tap(); check(still && h >= 44, name + ': tapping elsewhere picks nothing, and replies are big enough to tap'); }
    else { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(50); await page.keyboard.press('Enter'); }
    await page.waitForTimeout(100); const got = await page.evaluate(() => [window.picked, SC.dialogue.line, document.getElementById('dlgAsk').children.length]); check(got[0] === 2 && got[1] === 'You said two.' && got[2] === 0, name + ': the reply gets its answer');
    await page.evaluate(() => { for (let i = 0; SC.dialogue.open && i < 20; i++) SC.advanceDialogue(); }); check(await page.evaluate(() => window.ended && !SC.dialogue.open), name + ': and then the conversation carries on and ends'); check(!errors.length, name + ': no page errors ' + errors.join('; '));
  };
  await Promise.all([quests(), voices(), cats(), talk('desktop', { width: 1200, height: 800 }), talk('upright', { width: 390, height: 664 }, true), talk('sideways', { width: 750, height: 342 }, true), talk('small', { width: 320, height: 568 }, true)]);
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
