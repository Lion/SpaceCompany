#!/usr/bin/env node
/*
 * Draws everything there is in a real browser and lists what's missing:   node tests/art.js
 * Every place (day and night, all over the map), building, machine tier, portrait and icon,
 * at desktop and phone size. Exits non-zero on failure.
 */
const path = require('path'), { chromium } = require('playwright');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?play&weather=clear';
let failures = 0;
const check = (ok, msg, more) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg + (ok || !more ? '' : '\n     ' + more)); if (!ok) failures++; };

(async () => {
  const browser = await chromium.launch();
  const draws = async (name, size) => {
    const ctx = await browser.newContext(size), page = await ctx.newPage(), problems = new Set();
    page.on('pageerror', e => problems.add(e.message)); page.on('console', m => { if (/warn|error/.test(m.type())) problems.add(m.text()); });
    await page.goto(URL); await page.waitForSelector('html.ready', { timeout: 30000 });
    const r = await page.evaluate(async () => {
      const S = SC.S, D = SC.data, draw = SC.render, machines = new Set(), out = { places: 0, frames: 0, bad: [] };
      SC.update = () => {}; Object.assign(S.flags, { prologueDone: true, greeted: true, talked: true, inBed: false }); SC.dialogue.queue = []; SC.dialogue.open = false;
      for (const id in SC.MAPS) {
        S.map = id; await new Promise(done => SC.startView(done)); out.places++;
        // Every machine that can be built here, at every tier, round the landing site
        const m = SC.MAPS[id], v = SC.view, sp = m.spawn, kept = S.buildings[id]; S.buildings[id] = []; let i = 0;
        for (const t in D.buildings) if (D.buildableOn(t, id)) D.buildings[t].tiers.forEach((_, tier) => { S.buildings[id].push({ type: t, x: Math.max(1, sp.x - 15) + (i % 7) * 5, y: Math.max(1, sp.y - 10) + Math.floor(i / 7) * 5, tier }); machines.add(t + tier); i++; });
        // Things that have been used up look different: do half of them
        S.nodes[id].forEach((n, i) => { if (i % 2) n.hp = 0; });
        for (const time of id === 'earth' ? [0, 120] : [0]) {
          S.time = time;
          for (let y = 4; y < m.H + 6; y += 14) for (let x = 6; x < m.W + 10; x += 22) {
            S.player.x = Math.min(x, m.W - 1) * 32; S.player.y = Math.min(y, m.H - 1) * 32;
            try { draw(performance.now() / 1000 + out.frames * 0.1); out.frames++; } catch (e) { out.bad.push(id + ': ' + e.stack.split('\n').slice(0, 4).join(' ')); }
          }
          if (!isFinite(v.camX + v.camY + v.scale) || v.scale <= 0) out.bad.push(id + ': camera');
          // Tapping the middle of the player's tile finds the player's tile
          const p = SC.playerTile(), t = SC.toTile(((p.x + .5) * 32 - v.camX) * v.scale, ((p.y + .5) * 32 - v.camY) * v.scale); if (t.x !== p.x || t.y !== p.y) out.bad.push(id + ': taps land on the wrong tile');
        }
        S.buildings[id] = kept;
      }
      for (const id in D.resources) if (!SC.resourceIcon(id)) out.bad.push('no icon for ' + id);
      for (const id in D.buildings) if (!SC.buildingIcon(id).width) out.bad.push('no picture of ' + id);
      const looks = new Set(['player', 'playerCasual', 'playerEarth', 'irisOffice', 'foreman']); for (const id in SC.MAPS) SC.MAPS[id].npcs.forEach(n => looks.add(n.look || 'foreman'));
      looks.forEach(l => { if (!Pixels.has('p_' + l)) out.bad.push('no portrait of ' + l); [0, 1, 2].forEach(f => SC.portrait(document.createElement('canvas'), l, f)); });
      out.looks = looks.size; out.machines = machines.size; out.all = Object.values(D.buildings).reduce((n, b) => n + b.tiers.length, 0); return out;
    });
    await page.waitForTimeout(800);
    const bad = r.bad.concat([...problems]); if (r.machines !== r.all) bad.push('only ' + r.machines + ' of ' + r.all + ' machines were drawn');
    check(!bad.length, name + ': draws all ' + r.places + ' places (' + r.frames + ' views), ' + r.machines + ' machines, ' + r.looks + ' people and every icon', bad.slice(0, 12).join('\n     '));
    await ctx.close();
  };
  await Promise.all([draws('desktop', { viewport: { width: 1280, height: 800 } }), draws('phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })]);
  await browser.close();
  console.log(failures ? failures + ' FAILED' : 'All good'); process.exit(failures ? 1 : 0);
})();
