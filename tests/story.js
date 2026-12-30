/*
 * The first slice of the story (docs/STORY.md): farm or rockets, things to catch on the way, the four trips to town, Robin, the
 * crowd at the launch, L-7's messages, Gus's notebook and his workshop, and what comes with you to another life.
 *   node tests/story.js [folder for pictures]
 */
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
let failures = 0; const check = (ok, text) => { console.log((ok ? 'PASS ' : 'FAIL ') + text); if (!ok) failures++; };
(async () => {
  const browser = await chromium.launch(), url = 'file://' + path.resolve(__dirname, '../index.html') + '?play';
  const open = async (o = {}) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 1200, height: 800 } }, o)), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(url); await page.waitForTimeout(900);
    await page.evaluate(() => {
      SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue();
      const S = SC.S; Object.assign(S.flags, { prologueDone: true, inBed: false, woke: true, greeted: true, pAda: true }); S.prologue = SC.data.prologue.length; S.map = 'earth'; S.player.x = 146.5 * 32; S.player.y = 92.5 * 32;
      // Hear somebody out. pick: what to answer (its number, or a function of the replies)
      window.hear = pick => { const said = []; for (let i = 0; SC.dialogue.open && i < 400; i++) { if (SC.dialogue.asking) { const k = typeof pick === 'function' ? pick(SC.dialogue.asking) : pick || 0; SC.choose(k); } else { if (said[said.length - 1] !== SC.dialogue.line) said.push(SC.dialogue.line); SC.advanceDialogue(); } } return said.join(' / '); };
      window.who = id => SC.map().npcs.find(n => n.id === id) || SC.MAPS.earth.npcs.find(n => n.id === id); window.talk = (id, pick) => { SC.talkTo(who(id)); return hear(pick); };
      window.prop = id => { const m = SC.map(), i = m.props.findIndex(p => p.id === id); return SC.useProp(m.props[i], i); };
      window.stand = (x, y) => { const p = SC.safeSpot(x, y); S.player.x = (p.x + 0.5) * 32; S.player.y = (p.y + 0.5) * 32; };
      // Have a go at something, and get it right (or not)
      window.go = (w, well) => { S.player.x = (w.fx + 0.5) * 32; S.player.y = (w.fy + 1.5) * 32; SC.touchWild(w); let n = 0; while (SC.rt.skill && n++ < 900) { const o = SC.rt.skill; if (!o.over && o.age > 0.2 && (Math.abs(o.pos - o.mid) < o.w0 * 0.15) === well) SC.pressSkill(); SC.tickSkill(0.02); } return n; };
      window.rich = () => Object.keys(SC.data.resources).forEach(k => { S.caps[k] = 99999; S.seen[k] = true; S.res[k] = 9999; }); window.next = () => { const q = S.quest; SC.checkQuest(); return S.quest !== q ? hear() : ''; };
    });
    await page.waitForTimeout(500); return { page, errors, pic: async n => { if (out) { require('fs').mkdirSync(out, { recursive: true }); await page.waitForTimeout(350); await page.screenshot({ path: out + '/' + n + '.png' }); } } };
  };

  const farm = async () => {
    const { page, errors, pic } = await open();
    await page.evaluate(() => { SC.talkTo(who('ada')); for (let i = 0; i < 40 && !(SC.dialogue.asking && SC.dialogue.asking[0][0] === SC.data.farm.rockets); i++) SC.dialogue.asking ? SC.choose(0) : SC.advanceDialogue(); }); await pic('ask');
    const a = await page.evaluate(() => { const S = SC.S; const said = hear(1); return { said, farming: S.flags.farming, talked: !!S.flags.talked, net: SC.kit('net'), book: SC.hasBook(), quest: S.quest, obj: SC.currentQuest().obj() }; });
    check(a.farming && !a.talked && a.net === 1 && a.book && a.quest === 0 && /turnips/i.test(a.obj), 'you can say you\'d rather have the farm');
    const b = await page.evaluate(() => { const S = SC.S, plots = SC.map().props.filter(p => p.kind === 'plot'), reach = plots.every(p => SC.findPath(146, 92, (x, y) => Math.abs(x - p.x) + Math.abs(y - p.y) === 1)); plots.slice(0, 4).forEach(p => SC.useProp(p)); const s1 = SC.plotStage(plots[0]); S.time += 40; const s2 = SC.plotStage(plots[0]); S.time += 40; const s3 = SC.plotStage(plots[0]); return { n: plots.length, reach, stages: [SC.plotStage(plots[5]), s1, s2, s3] }; });
    await page.evaluate(() => stand(149, 89)); await pic('patch');
    const c = await page.evaluate(() => { const S = SC.S; SC.useProp(SC.map().props.find(p => p.kind === 'plot')); const line = hear(); const chats = [0, 1, 2].map(() => talk('ada', 1)); const still = !S.flags.talked; const go = talk('ada', 0); return { line, turnips: S.finds.turnip, chats, still, go, talked: S.flags.talked, quest: S.quest }; });
    check(b.n === 6 && b.reach && b.stages.join() === '0,1,2,3' && c.turnips === 1 && /turnips are up/.test(c.line), 'turnips: planted, waited for and pulled up ' + JSON.stringify(b)); check(c.still && new Set(c.chats).size === 3 && c.talked && c.quest === 1, 'Iris mentions it, never the same way twice, and you can change your mind');
    check(!errors.length, 'farm: no page errors ' + errors.join('; '));
  };

  const wild = async () => {
    const { page, errors, pic } = await open();
    const r = await page.evaluate(() => {
      const S = SC.S, D = SC.data.wild, bad = []; S.flags.talked = true; S.quest = 3; SC.tickWild(0.1); const box = SC.kit('net') === 1 && SC.hasBook(); SC.rt.wild = [];
      // Walk the length of the valley, and see what turns up
      const seen = {}; let most = 0; for (let lap = 0; lap < 6; lap++) { S.time = lap * 40; for (let x = 60; x < 140; x += 0.25) { const p = SC.safeSpot(Math.floor(x), lap % 2 ? 90 : 24); S.player.x = (p.x + 0.5) * 32; S.player.y = (p.y + 0.5) * 32; SC.tickWild(0.05); SC.rt.wild.forEach(w => { seen[w.k] = 1; if (SC.blocked(w.x, w.y)) bad.push(w.k + ' in a wall'); }); most = Math.max(most, SC.rt.wild.length); } }
      for (const k in D) { if (D[k].how !== 'grow' && !Pixels.has('wl_' + (D[k].how === 'dig' ? 'dig' : k))) bad.push('no picture of ' + k); if (D[k].how !== 'grow' && !D[k].gus) bad.push('nothing about ' + k); }
      // A butterfly, caught; a cricket, missed twice; a beetle that's too quick; something buried and no spade
      SC.rt.wild = []; const xp = S.xp + S.level * 1000, w1 = SC.addWild('blue', 146, 92); go(w1, true); const got = S.finds.blue === 1 && S.xp + S.level * 1000 > xp && SC.rt.wild.indexOf(w1) < 0;
      const w2 = SC.addWild('cricket', 146, 92); go(w2, false); const once = SC.rt.wild.indexOf(w2) >= 0 && !w2.off; w2.fx = w2.x; w2.fy = w2.y; go(w2, false); const twice = w2.off === true && !S.finds.cricket;
      const w3 = SC.addWild('beetle', 146, 92); w3.fx = 146; w3.fy = 92; S.player.x = 146.5 * 32; S.player.y = 93.5 * 32; SC.touchWild(w3); const quick = !SC.rt.skill && !S.finds.beetle;
      const w4 = SC.addWild('penny', 146, 92); SC.touchWild(w4); const said = hear(); S.meta.kit.spade = 1; go(w4, true); const dug = S.finds.penny === 1, coins = S.coins;
      const w5 = SC.addWild('hive', 146, 92); go(w5, true); const paid = S.coins > coins;
      // Walking off
      const w6 = SC.addWild('blue', 146, 92); S.player.x = 146.5 * 32; S.player.y = 93.5 * 32; SC.touchWild(w6); SC.rt.keys.KeyA = true; SC.tickSkill(0.02); const off = !SC.rt.skill && SC.rt.wild.indexOf(w6) >= 0; SC.rt.keys = {}; SC.rt.wild = [];
      return { box, seen: Object.keys(seen), most, bad: [...new Set(bad)], got, once, twice, quick, said, dug, paid, off };
    });
    console.log('     on the way: ' + r.seen.join(', '));
    check(r.box, 'an older save is given the net and the notebook'); check(r.seen.length >= 6 && r.most <= 5 && !r.bad.length, 'things turn up as you walk ' + r.bad.join('; ')); check(r.got && r.once && r.twice && r.quick && r.off, 'catching: a hit, two misses, one too quick, and walking away ' + JSON.stringify(r)); check(/trowel/.test(r.said) && r.dug && r.paid, 'digging wants a trowel; putting a hive right pays');
    // Selling, and better kit
    const s = await page.evaluate(() => { const S = SC.S; S.finds = { blue: 3, penny: 2, ring: 1 }; S.coins = 100; SC.openTrades(who('mo')); const P = document.getElementById('actionPanel'), press = t => { const b = [...P.querySelectorAll('.prow')].find(r => r.textContent.includes(t)); if (!b) return false; SC.updatePanel(); b.querySelector('button').click(); return true; }; const all = press('The lot'), coins = S.coins, ring = S.finds.ring; window.press = press; return { all, coins, ring, text: P.textContent }; });
    await pic('mo'); const k = await page.evaluate(() => { const S = SC.S; press('A finer net'); press('Walking boots'); SC.closePanel(); S.side.ore = S.side.pickaxe = 'done'; S.coins = 200; const p0 = SC.kitPace(); SC.talkTo(who('bram')); press('A proper spade'); SC.closePanel(); return { net: SC.kit('net'), boots: SC.kit('boots'), spade: SC.kit('spade'), p0 }; });
    check(s.all && s.coins === 128 && s.ring === 1, 'Mo buys the lot, but not the ring ' + s.coins); check(k.net === 2 && k.boots === 1 && k.spade === 2 && k.p0 > 1.1, 'better kit from Mo and Bram ' + JSON.stringify(k));
    // By hand, with the keyboard
    await page.evaluate(() => { SC.S.player.x = 146.5 * 32; SC.S.player.y = 93.5 * 32; SC.rt.wild = []; SC.addWild('blue', 146, 92); }); await page.waitForTimeout(200); await pic('near'); await page.keyboard.press('KeyE'); await page.waitForTimeout(300); await pic('skill');
    const done = await page.evaluate(async () => { const n = SC.S.finds.blue; for (let i = 0; i < 400 && SC.rt.skill; i++) { const o = SC.rt.skill; if (!o.over && Math.abs(o.pos - o.mid) < o.w0 * 0.25) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); await new Promise(r => setTimeout(r, 8)); } return SC.S.finds.blue - n; }); check(done === 1, 'E to start, and Space in the bright part');
    check(!errors.length, 'on the way: no page errors ' + errors.join('; '));
  };

  const town = async () => {
    const { page, errors, pic } = await open();
    const r = await page.evaluate(() => {
      const S = SC.S, o = {}, has = t => S.unlocked.includes(t), put = t => { S.buildings.earth.push({ type: t, x: 172 + S.buildings.earth.length * 3, y: 100, acc: 0, tier: 0 }); S.unlocked = S.unlocked.filter(k => k !== t || !SC.data.buildings[t].unique); };
      talk('ada'); o.start = S.quest === 1; rich(); o.haul = next(); o.noMiner = !has('miner') && S.quest === 2 && /•.*Bram/.test(SC.currentQuest().obj()) && SC.errandBusy(who('bram')); o.box = SC.kit('net') === 1 && SC.hasBook();
      o.bram = talk('bram'); o.miner = has('miner') && /✓.*Bram/.test(SC.currentQuest().obj()); put('miner'); next(); next(); o.noLab = S.quest === 4 && !has('lab');
      // Robin, the first time you go by
      S.time = 0; stand(68, 22); for (let i = 0; i < 1200 && !SC.dialogue.open; i++) SC.update(0.05); o.met = SC.dialogue.open && SC.dialogue.who === 'Robin'; const R = who('robin'); o.robinAt = [R.fx, R.fy, R.life.what, SC.dialogue.who, SC.hour()]; return o;
    });
    await pic('robin');
    const q = await page.evaluate(() => {
      const S = SC.S, o = { robin: hear(1), stage: S.flags.robin }, has = t => S.unlocked.includes(t), put = t => { S.buildings.earth.push({ type: t, x: 172 + S.buildings.earth.length * 3, y: 100, acc: 0, tier: 0 }); if (SC.data.buildings[t].unique) S.unlocked = S.unlocked.filter(k => k !== t); };
      o.again = talk('robin', 2); o.third = talk('robin');
      o.ask = talk('okafor'); o.not = !has('lab'); S.finds.cricket = 1; o.shown = talk('okafor'); o.lab = has('lab') && S.finds.cricket === 0; put('lab'); next();
      SC.doResearch('storage'); o.noShelf = S.quest === 5 && !has('warehouse'); SC.save(); o.saved = !JSON.parse(localStorage.getItem('spaceCompanyRpg')).unlocked.includes('warehouse');
      S.coins = 25; o.mo = talk('mo'); SC.updatePanel(); [...document.querySelectorAll('#actionPanel .prow')].find(p => /umbrellas/.test(p.textContent)).querySelector('button').click(); o.sold = hear(); o.shelf = has('warehouse') && S.coins === 5; put('warehouse'); S.flags.storageUpgraded = true; next(); o.six = S.quest === 6;
      S.quest = 9; ['energy', 'oil', 'machines'].forEach(k => S.research.push(k)); SC.doResearch('rocketry'); o.noPad = !has('pad'); o.form = talk('pemberton'); o.pad = has('pad'); o.note = S.meta.book.notes.form12 === 1; return o;
    });
    check(r.start && r.noMiner && r.box && r.miner, 'the Miner: Bram makes the drill bit'); check(r.met && q.stage >= 1 && /week/.test(q.robin) && /Tuesday/.test(q.again) && q.third && !/Hello, Tuesday/.test(q.third), 'Robin says hello as you go by, and has more to say later ' + JSON.stringify([r.met, r.robinAt, q.stage, q.again, q.third]));
    check(r.noLab && q.not && /twenty-five/.test(q.ask) && q.lab && /cricket/i.test(q.shown), 'the Lab: Class 3 want something that moves'); check(q.noShelf && q.saved && q.shelf && q.six, 'the Warehouse: twenty coins for the shelves ' + JSON.stringify([q.noShelf, q.saved, q.shelf, q.six])); check(q.noPad && q.pad && q.note && /Mabel/.test(q.form), 'the Launch Pad: Form 12, and who didn\'t collect it');
    // The crowd
    await page.evaluate(() => { const S = SC.S; S.quest = 11; S.rocket = true; S.time = 5; S.buildings.earth = [{ type: 'pad', x: 172, y: 97, acc: 0, tier: 0 }]; stand(172, 100); });
    const c = await page.evaluate(() => { for (let i = 0; i < 2600; i++) SC.update(0.05); const out = SC.folk().filter(n => SC.data.crowd[n.id]), there = out.filter(n => n.x >= 0 && Math.hypot(n.x - 172, n.y - 99) < 14); return { all: Object.keys(SC.data.crowd).length, out: out.length, there: there.length, late: out.filter(n => there.indexOf(n) < 0).map(n => n.id + ' ' + n.x + ',' + n.y + ' ' + n.life.what), said: talk('pip'), again: talk('pip') }; });
    await pic('crowd'); check(c.out === c.all && c.there >= c.all - 1 && c.said !== c.again, 'half the village comes to see it go ' + JSON.stringify(c));
    const home = await page.evaluate(() => { SC.S.flags.launched = true; SC.S.quest = 13; SC.S.quest = 13; for (let i = 0; i < 1200; i++) SC.update(0.05); return SC.folk().filter(n => n.life.what === 'watch').length; }); check(home === 0, 'and goes home again');
    check(!errors.length, 'town: no page errors ' + errors.join('; '));
  };

  const moon = async () => {
    const { page, errors, pic } = await open();
    const r = await page.evaluate(() => {
      const S = SC.S, o = {}; S.flags.talked = true; S.meta.kit = { net: 1 }; S.meta.book = { got: true }; S.quest = 13; S.map = 'moon'; S.flags.visited_moon = S.flags.launched = true; stand(46, 58); SC.tickLives(0.1);
      o.steps0 = SC.currentQuest().obj(); talk('l7'); o.none = !S.unlocked.includes('excavator'); prop('bigDish'); o.early = hear(); prop('cabinets'); o.orders = hear(); o.steps1 = SC.currentQuest().obj(); return o;
    });
    check(r.none && !/dish/.test(r.early.replace(/The big dish, pointed/, '')) && /fourteenth/.test(r.orders) && !/orders|dish/.test(r.steps0) && /dish/.test(r.steps1), 'L-7 can\'t help until its posting is over, and you\'re only told what you\'ve found out');
    await page.evaluate(() => { stand(70, 18); prop('bigDish'); hear(); }); await page.waitForTimeout(300); await pic('dish');
    const t = await page.evaluate(() => { const o = SC.rt.skill, S = SC.S; let n = 0; const need = o && o.need; while (SC.rt.skill && n++ < 2000) { const o = SC.rt.skill; if (!o.over && o.age > 0.2 && Math.abs(o.pos - o.mid) < o.w0 * 0.2) SC.pressSkill(); SC.tickSkill(0.02); } SC.advanceDialogue(); return { need, open: SC.dialogue.open }; }); await pic('tape');
    const h = await page.evaluate(() => { const S = SC.S, o = {}; o.tape = hear(); S.map = 'moon'; o.home = talk('l7', 1); o.got = S.unlocked.includes('excavator'); S.map = 'earth'; prop('initials'); o.told = hear(); o.again = (prop('initials'), hear()); return o; });
    check(t.need === 3 && /wrap up/.test(h.tape) && /only me/.test(h.tape), 'the messages'); check(h.got && /Nine hundred and four thousand/.test(h.home), 'it comes home, and gives you the plans'); check(/You tell it the number/.test(h.told) && !/You tell it/.test(h.again), 'and there\'s somewhere to take the number');
    // Things on the Moon
    const w = await page.evaluate(() => { const S = SC.S, seen = {}; S.map = 'moon'; SC.tickWild(0.1); for (let x = 20; x < 90; x += 0.25) { const p = SC.safeSpot(Math.floor(x), 40 + Math.floor(x) % 9); S.player.x = (p.x + 0.5) * 32; S.player.y = (p.y + 0.5) * 32; SC.tickWild(0.05); SC.rt.wild.forEach(w => seen[w.k] = SC.data.wild[w.k].on); } return seen; }); check(Object.keys(w).length >= 2 && Object.values(w).every(m => m === 'moon'), 'the Moon has things of its own: ' + Object.keys(w).join(', '));
    await page.evaluate(() => { hear(); SC.openBook('moon'); }); await pic('book-moon'); const b = await page.evaluate(() => { const P = document.getElementById('actionPanel'); return { text: P.textContent, open: P.classList.contains('open') }; }); check(b.open && /afternoon/.test(b.text) && /904,106. Told her/.test(b.text), 'it\'s in the notebook');
    check(!errors.length, 'Moon: no page errors ' + errors.join('; '));
  };

  const shed = async () => {
    const { page, errors, pic } = await open();
    const r = await page.evaluate(() => { const S = SC.S, o = {}; S.flags.talked = true; S.quest = 1; SC.giveBox(); stand(156, 90); prop('workshop'); o.said = hear(); o.lock = SC.rt.panelOpen; const P = document.getElementById('actionPanel'); window.dial = s => { [...P.querySelectorAll('.dial')].forEach((b, i) => { while (b.textContent !== s[i]) b.click(); }); P.querySelector('.row-btns .btn').click(); }; dial('1234'); o.shut = S.map === 'earth' && !S.flags.shed; return o; }); await pic('lock');
    check(/sheet/.test(r.said) && r.lock && r.shut, 'the workshop has a padlock, and it isn\'t 1234');
    await page.evaluate(() => { prop('plaza'); hear(); SC.closePanel(); }); const note = await page.evaluate(() => { SC.openBook('earth'); return document.getElementById('actionPanel').textContent; }); await pic('book'); check(/twenty past, because of a rocket/.test(note) && /What wouldn.t he want to forget/.test(note), 'the notebook has a note, and you have a question');
    await page.evaluate(() => { SC.closePanel(); prop('workshop'); dial('0620'); }); await page.waitForTimeout(1300); await pic('shed');
    const s = await page.evaluate(() => { const S = SC.S, o = { map: S.map }; prop('mabelShip'); o.log = hear(); o.note = S.meta.book.notes.shed; const m = SC.map(), free = m.props.filter(p => p.kind !== 'deco' && p.kind !== 'way').every(p => SC.findPath(6, 8, (x, y) => x >= p.x - 1 && x <= p.x + p.footprint[0] && y >= p.y - p.footprint[1] && y <= p.y + 1)); o.free = free; return o; }); await pic('ship');
    check(s.map === 'shed' && /Best one yet/.test(s.log) && /Day 32/.test(s.log) && s.note === 1 && s.free, 'it opens from the first day, if you know ' + JSON.stringify([s.map, s.note, s.free])); await page.evaluate(() => prop('shedDoor')); await page.waitForTimeout(1200); check(await page.evaluate(() => SC.S.map === 'earth' && !SC.blocked(SC.playerTile().x, SC.playerTile().y)), 'and lets you out again');
    // Another life
    await page.evaluate(() => { const S = SC.S; S.meta.kit.boots = 1; S.research = ['storage']; ['drill', 'class3', 'shelves', 'permit'].forEach(k => S.flags['errand_' + k] = true); S.flags.l7home = true; S.quest = 14; S.coins = 50; S.flags.robin = 1; SC.ascend(); }); await page.waitForTimeout(2200);
    const n = await page.evaluate(() => { const S = SC.S, o = {}; hear(); Object.assign(S.flags, { prologueDone: true }); S.prologue = SC.data.prologue.length; S.map = 'earth'; stand(146, 92); o.lives = S.meta.rebirths; o.kit = SC.kit('boots') === 1 && SC.kit('net') === 1; o.coins = S.coins; o.half = SC.researchCost('storage'); o.full = SC.data.research.storage.cost; o.farm = !S.flags.farming; talk('ada'); rich(); const m = next(); o.sent = /You again/.test(m) && S.unlocked.includes('miner'); prop('plaza'); hear(); o.second = S.meta.book.notes.plaza; o.robin = !S.flags.robin; S.quest = 13; S.map = 'moon'; o.l7 = talk('l7'); o.quick = S.unlocked.includes('excavator'); return o; });
    check(n.lives === 1 && n.kit && n.coins === 0 && Object.keys(n.half).every(k => n.half[k] === Math.ceil(n.full[k] / 2)) && n.sent && n.second === 2 && n.robin && n.quick, 'another life: your kit and the notebook come with you, people half remember, and Robin has never met you ' + JSON.stringify(n));
    check(!errors.length, 'workshop: no page errors ' + errors.join('; '));
  };

  // On a phone: tap a thing, tap the bar, and open the book from the menu
  const phone = async () => {
    const { page, errors, pic } = await open({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const at = await page.evaluate(() => { const S = SC.S; S.flags.talked = true; S.quest = 1; SC.giveBox(); SC.rt.wild = []; const w = SC.addWild('cricket', 146, 91); w.wait = 99; S.player.x = 146.5 * 32; S.player.y = 94.5 * 32; return null; }); await page.waitForTimeout(500);
    const p = await page.evaluate(() => { const v = SC.view, w = SC.rt.wild[0]; return [((w.fx + 0.5) * 32 - v.camX) * v.scale, ((w.fy + 0.5) * 32 - v.camY) * v.scale]; }); await page.touchscreen.tap(...p); let on = false; for (let i = 0; i < 40 && !on; i++) { await page.waitForTimeout(100); on = await page.evaluate(() => !!SC.rt.skill); } await pic('phone-skill');
    const here = await page.evaluate(() => SC.playerTile()); await page.waitForTimeout(200); await page.touchscreen.tap(200, 500); await page.waitForTimeout(700); const after = await page.evaluate(() => ({ p: SC.playerTile(), on: !!SC.rt.skill, n: SC.S.finds.cricket || 0, missed: SC.rt.wild[0] && SC.rt.wild[0].missed })); check(on && !after.on && (after.n || after.missed) && after.p.x === here.x && after.p.y === here.y, 'phone: tap it, then tap the bar, without walking off ' + JSON.stringify(after));
    await page.touchscreen.tap(...await page.evaluate(() => { const r = document.getElementById('gameBtn').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })); await page.waitForTimeout(200); await page.locator('#gameMenu .notebook').tap(); await pic('phone-book'); check(await page.evaluate(() => document.getElementById('actionPanel').classList.contains('book')), 'phone: the notebook\'s in the menu'); check(!errors.length, 'phone: no page errors ' + errors.join('; '));
  };
  const which = { farm, wild, town, moon, shed, phone }; if (process.env.ONLY) await which[process.env.ONLY](); else for (const pair of [[farm, wild], [town, moon], [shed, phone]]) await Promise.all(pair.map(f => f().catch(e => check(false, f.name + ': ' + e.message.split('\n')[0]))));
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
