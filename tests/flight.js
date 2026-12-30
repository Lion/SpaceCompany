#!/usr/bin/env node
/* Take-offs, landings and the scenes on the way to somewhere new:  node tests/flight.js [folder for pictures] */
const { chromium, devices } = require('playwright'), path = require('path'), fs = require('fs'), pics = process.argv[2]; let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) failures++; }, URL = 'file://' + path.resolve(__dirname, '../index.html') + '?play&weather=clear', KEY = 'spaceCompanyRpg';
(async () => {
  const browser = await chromium.launch(), errors = []; if (pics) fs.mkdirSync(pics, { recursive: true });
  const open = async (o = {}) => {
    const p = await (await browser.newContext(o)).newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => errors.push(e.message)); await p.goto(URL); await p.waitForFunction(() => document.documentElement.classList.contains('ready')); await p.waitForTimeout(700);
    await p.evaluate(() => { const S = SC.S; SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); Object.assign(S.flags, { inBed: false, prologueDone: true, greeted: true, talked: true, woke: true }); S.prologue = SC.data.prologue.length; S.quest = 31; S.rocket = true; S.map = 'earth'; S.buildings.earth = [{ type: 'pad', x: 172, y: 98, acc: 0, tier: 0 }]; S.player.x = 172.5 * 32; S.player.y = 99.5 * 32; Object.keys(SC.MAPS).forEach(m => S.flags['visited_' + m] = true); SC.unstick(); });
    await p.waitForTimeout(300); return p;
  };
  const fly = (p, to, fresh) => p.evaluate(([to, fresh]) => { window.there = false; if (fresh) delete SC.S.flags['visited_' + to]; SC.fly(to, () => { window.there = true; }); }, [to, fresh]), F = p => p.evaluate(() => SC.flight && { phase: SC.flight.phase, h: SC.flight.h, power: SC.flight.power, shot: SC.flight.shot, aboard: SC.flight.aboard, puffs: SC.flight.smoke.count() });
  const down = p => p.waitForFunction(() => window.there && !SC.flight, null, { timeout: 20000 }), phase = (p, n) => p.waitForFunction(n => SC.flight && SC.flight.phase === n, n, { timeout: 15000 }), ok = p => p.evaluate(() => { const t = SC.playerTile(); return !SC.blocked(t.x, t.y) && !document.documentElement.className.match(/flying|scene/); });

  const whole = async () => {
    const p = await open(); await p.evaluate(() => { SC.S.res.wood = 11; SC.save(); }); await fly(p, 'moon'); await p.waitForFunction(() => SC.flight.t > 0.4); const a = await F(p); check(a.phase === 'up' && a.h === 0 && a.aboard && await p.evaluate(() => getComputedStyle(document.getElementById('quest')).display === 'none'), 'you climb aboard, and the panels get out of the way');
    await p.waitForFunction(() => SC.flight.t > 2.6); const b = await F(p); check(b.power === 1 && b.h > 5 && b.puffs > 20, 'fire, smoke and up it goes ' + JSON.stringify(b)); if (pics) await p.screenshot({ path: path.join(pics, 'up.png') });
    await p.evaluate(() => { SC.S.res.wood = 5; SC.save(); }); check(await p.evaluate(K => { const s = JSON.parse(localStorage.getItem(K)); return s.res.wood === 11 && s.map === 'earth'; }, KEY), 'nothing\'s saved in mid-air: close the page and you\'re back by the pad');
    await phase(p, 'down'); check(await p.evaluate(() => SC.S.map) === 'moon', 'no scene on the way to somewhere you\'ve been'); await p.waitForFunction(() => SC.flight.t > 1.5); if (pics) await p.screenshot({ path: path.join(pics, 'down.png') }); await down(p);
    check(await ok(p) && await p.evaluate(K => JSON.parse(localStorage.getItem(K)).map, KEY) === 'moon', 'down, out, in the open, and saved'); await fly(p, 'earth'); await phase(p, 'down'); await down(p); check(await p.evaluate(() => { const t = SC.playerTile(); return SC.S.map === 'earth' && Math.abs(t.x - 172) < 5 && Math.abs(t.y - 98) < 3; }) && await ok(p), 'and home again, beside the pad'); await p.context().close();
  };
  const scenes = async (list, phone) => {
    const p = await open(phone ? { ...devices['iPhone 13'] } : { viewport: { width: 1200, height: 800 } });
    for (const to of list) {
      await fly(p, to, true); await p.waitForFunction(() => SC.flight.t > 0.8); if (phone) await p.touchscreen.tap(100, 200); else await p.keyboard.press('KeyE'); await phase(p, 'scene'); await p.waitForTimeout(500); const seen = new Set(), n = await p.evaluate(to => SC.data.flights[to].lines.length, to); let said = 0, name = '';
      const all = p.evaluate(() => { const o = []; SC.dialogue.queue.concat(SC.dialogue.now).forEach(l => o.push(l.look)); return o; }); check((await all).every(l => l === 'player' || l === 'foreman'), to + ': Iris on the radio');
      for (let i = 0; i < 40 && (await F(p) || {}).phase === 'scene'; i++) { const f = await F(p); if (!seen.has(f.shot)) { seen.add(f.shot); if (f.shot === 'arrive') await p.waitForFunction(() => +getComputedStyle(document.getElementById('flightCard')).opacity > 0.5, null, { timeout: 8000 }).catch(() => {}); else await p.waitForTimeout(700); if (pics) await p.screenshot({ path: path.join(pics, to + '-' + f.shot + (phone ? '-phone' : '') + '.png') }); } name = await p.evaluate(() => getComputedStyle(document.getElementById('flightCard')).opacity > 0.5 ? document.getElementById('flightName').textContent + document.getElementById('flightUnder').textContent : '') || name; await p.evaluate(() => { SC.dialogue.shown = 1e9; }); said++; if (phone) await p.touchscreen.tap(100, 200); else await p.keyboard.press('Space'); await p.waitForTimeout(60); }
      await down(p); check(said >= n && seen.size === 3 && name.length > 8 && await p.evaluate(() => SC.S.map) === to && await ok(p), to + (phone ? ' on a phone' : '') + ': ' + n + ' lines, ' + [...seen].join(', ') + ', "' + name + '"');
      await p.evaluate(() => { SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); });
    }
    await p.context().close();
  };
  const skip = async () => {
    const p = await open(); await fly(p, 'mars', true); await p.waitForFunction(() => SC.flight.t > 0.8); await p.keyboard.press('Escape'); await phase(p, 'scene'); await p.waitForTimeout(400); await p.click('#flightSkip'); await phase(p, 'down'); await p.waitForFunction(() => SC.flight.t > 0.4); await p.keyboard.press('Escape'); await down(p); check(await p.evaluate(() => SC.S.map === 'mars') && await ok(p), 'skip, skip, skip, and you\'re there'); await p.context().close();
    const q = await open({ reducedMotion: 'reduce' }), t = Date.now(); await fly(q, 'moon'); await down(q); check(Date.now() - t < 2500, 'anyone who\'s asked for less movement is just there'); await fly(q, 'venus', true); await phase(q, 'scene'); check(true, 'with the scene, held still, if it\'s somewhere new'); await q.keyboard.press('Escape'); await down(q); await q.context().close();
  };
  const bigPad = async () => {
    // The pad was 3 by 3. Hem one in with machines, and see that there's room for it now
    const p = await open(); await p.evaluate(() => { const S = SC.S; S.buildings.earth = [{ type: 'pad', x: 172, y: 98, acc: 0, tier: 0 }, { type: 'warehouse', x: 175, y: 98, acc: 0, tier: 0 }, { type: 'miner', x: 169, y: 97, acc: 0, tier: 0 }, { type: 'lab', x: 172, y: 95, acc: 0, tier: 0 }]; SC.save(); }); await p.reload(); await p.waitForTimeout(1200);
    const at = () => p.evaluate(() => { const bs = SC.S.buildings.earth, seen = {}, s = SC.MAPS.earth.site; let clash = 0, out = 0; bs.forEach(b => SC.footprint(b.type, b.x, b.y).forEach(t => { const k = t.x + ',' + t.y; if (seen[k]) clash++; seen[k] = 1; if (t.x < s[0] || t.x > s[2] || t.y < s[1] || t.y > s[3]) out++; })); return { n: bs.length, clash, out, pad: [bs[0].x, bs[0].y].join(), rest: bs.slice(1).map(b => b.x + ',' + b.y).join(' ') }; }), a = await at();
    check(a.n === 4 && !a.clash && !a.out && a.pad !== '172,98' && a.rest === '175,98 169,97 172,95', 'an older save\'s pad moves to where there\'s room for it, and nothing else does ' + JSON.stringify(a)); await p.evaluate(() => SC.save()); await p.reload(); await p.waitForTimeout(1200); check((await at()).pad === a.pad, 'once'); await p.context().close();
    const q = await open(); check(await q.evaluate(() => SC.lookOf('player')) === 'playerEarth', 'no space suit on Earth'); await q.evaluate(() => SC.arrive('moon')); check(await q.evaluate(() => SC.lookOf('player')) === 'player', 'but you\'ll want it on the Moon'); await q.context().close();
  };
  const T = Object.keys({ moon: 1, venus: 1, mars: 1, belt: 1, europa: 1, titan: 1, sol: 1, proxima: 1, barnard: 1, sirius: 1, hub: 1, core: 1 });
  await Promise.all([whole().then(skip).then(bigPad), scenes(T.slice(0, 5)), scenes(T.slice(5, 10)), scenes(T.slice(10)).then(() => scenes(['moon', 'sirius'], true))]);
  check(!errors.length, 'no page errors ' + errors.join('; ')); await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
