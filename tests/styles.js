#!/usr/bin/env node
/*
 * Checks the art styles, in a real browser:   node tests/styles.js
 *  - every style draws every place (day and night), building, machine tier, portrait and icon without errors or missing art
 *  - switching style in the middle of a game keeps the save, the place and where you stand, and a new visit keeps the choice
 * Exits non-zero on failure.
 */
const path = require('path'), { chromium } = require('playwright');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
let failures = 0;
const check = (ok, msg, more) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg + (ok || !more ? '' : '\n     ' + more)); if (!ok) failures++; };

(async () => {
  const browser = await chromium.launch();
  const open = async (query, size) => {
    const ctx = await browser.newContext(size || { viewport: { width: 1280, height: 800 } }), page = await ctx.newPage(), problems = new Set();
    page.on('pageerror', e => problems.add(e.message)); page.on('console', m => { if (/warn|error/.test(m.type())) problems.add(m.text()); });
    await page.goto(URL + query); await page.waitForFunction(() => window.SC && SC.style, null, { timeout: 30000 });
    return { ctx, page, problems };
  };

  /* ---------- Every style draws everything ---------- */
  const drawsAll = async (style) => {
    const { ctx, page, problems } = await open('?weather=clear&style=' + style);
    const r = await page.evaluate(async (style) => {
      const S = SC.S, D = SC.data, draw = SC.render, machines = new Set(), out = { places: 0, frames: 0, bad: [] };
      SC.update = () => {}; Object.assign(S.flags, { prologueDone: true, greeted: true, talked: true, inBed: false }); SC.dialogue.queue = []; SC.dialogue.open = false;
      const ready = () => new Promise(done => SC.setStyle(style, done));
      for (const id in SC.MAPS) {
        S.map = id; await ready(); out.places++;
        // Every machine that can be built here, at every tier
        const kept = S.buildings[id]; S.buildings[id] = []; let i = 0;
        for (const t in D.buildings) if (D.buildableOn(t, id)) D.buildings[t].tiers.forEach((_, tier) => { S.buildings[id].push({ type: t, x: 4 + (i % 7) * 5, y: 5 + Math.floor(i / 7) * 5, tier }); machines.add(t + tier); i++; });
        // Things that have been used up look different: do half of them
        S.nodes[id].forEach((n, i) => { if (i % 2) n.hp = 0; });
        const m = SC.MAPS[id], v = SC.view;
        for (const time of id === 'earth' ? [0, 120] : [0]) {
          S.time = time;
          for (let y = 4; y < m.H + 6; y += 14) for (let x = 6; x < m.W + 10; x += 22) {
            S.player.x = Math.min(x, m.W - 1) * 32; S.player.y = Math.min(y, m.H - 1) * 32;
            try { draw(performance.now() / 1000 + out.frames * 0.1); out.frames++; } catch (e) { out.bad.push(id + ': ' + e.message); }
          }
          if (!isFinite(v.camX + v.camY + v.scale) || v.scale <= 0) out.bad.push(id + ': camera');
        }
        S.buildings[id] = kept;
      }
      for (const id in D.resources) if (!SC.resourceIcon(id)) out.bad.push('no icon for ' + id);
      for (const id in D.buildings) if (!SC.buildingIcon(id).width) out.bad.push('no picture of ' + id);
      const looks = new Set(['player', 'playerCasual', 'irisOffice', 'foreman']); for (const id in SC.MAPS) SC.MAPS[id].npcs.forEach(n => looks.add(n.look || 'foreman'));
      looks.forEach(l => [0, 1, 2].forEach(f => { try { SC.portrait(document.createElement('canvas'), l, f); } catch (e) { out.bad.push('portrait ' + l + ': ' + e.message); } }));
      if (style !== 'painted') looks.forEach(l => { const A = style === 'pixel' ? Pixels : Rendered; if (!A.has('p_' + l)) out.bad.push('no portrait of ' + l); });
      out.looks = looks.size; out.machines = machines.size; out.all = Object.values(D.buildings).reduce((n, b) => n + b.tiers.length, 0); return out;
    }, style);
    await page.waitForTimeout(800);
    const bad = r.bad.concat([...problems]); if (r.machines !== r.all) bad.push('only ' + r.machines + ' of ' + r.all + ' machines were drawn');
    check(!bad.length, style + ': draws all ' + r.places + ' places (' + r.frames + ' views), ' + r.machines + ' machines, ' + r.looks + ' people and every icon', bad.slice(0, 12).join('\n     '));
    await ctx.close();
  };

  /* ---------- Changing style in the middle of a game ---------- */
  const switching = async (size, name) => {
    const { ctx, page, problems } = await open('?weather=clear', size);
    const ids = await page.evaluate(() => SC.styles.map(s => s.id));
    check(await page.evaluate(() => SC.style) === ids[0], name + ': a new player starts in the first style');
    await page.evaluate(() => {
      const S = SC.S; Object.assign(S.flags, { prologueDone: true, greeted: true, talked: true, inBed: false }); SC.dialogue.queue = []; while (SC.dialogue.open) { SC.dialogue.onDone = null; SC.advanceDialogue(); }
      S.map = 'earth'; S.res.metal = 7; const sp = SC.safeSpot(40, 20); S.player.x = (sp.x + .5) * 32; S.player.y = (sp.y + .5) * 32;
    });
    await page.waitForTimeout(1200);
    const state = () => page.evaluate(() => { const S = SC.S; return JSON.stringify([S.map, Math.round(S.player.x), Math.round(S.player.y), S.res.metal, S.quest, S.version, S.nodes.earth.length, S.flags.prologueDone]); });
    const before = await state(); let same = true, seen = [], pressed = true;
    for (const id of ids.slice(1).concat(ids)) {
      const frames = await page.evaluate(() => { window.__n = 0; if (!window.__r) { window.__r = SC.render; SC.render = t => { window.__n++; window.__r(t); }; } return 0; });
      await page.evaluate(() => { SC.dialogue.queue = []; while (SC.dialogue.open) { SC.dialogue.onDone = null; SC.advanceDialogue(); } });     // on a phone the switch makes way for whoever is talking
      await page.click('#styles button[data-id="' + id + '"]'); await page.waitForFunction(id => SC.style === id, id, { timeout: 30000 });
      await page.waitForTimeout(500);
      if (await state() !== before) same = false; seen.push(id);
      const ui = await page.evaluate(id => ({ on: document.querySelectorAll('#styles [aria-pressed="true"]').length === 1 && document.querySelector('#styles [aria-pressed="true"]').dataset.id === id, n: window.__n,
        // Tapping the middle of the player's tile still finds the player's tile
        hit: (() => { const v = SC.view, p = SC.playerTile(), t = SC.toTile(((p.x + .5) * 32 - v.camX) * v.scale, ((p.y + .5) * 32 - v.camY) * v.scale); return t.x === p.x && t.y === p.y; })() }), id);
      if (!ui.on || !ui.n || !ui.hit) pressed = false;
    }
    check(same, name + ': switching through ' + seen.join(', ') + ' leaves the game exactly as it was');
    check(pressed, name + ': the switch shows the style that\'s on, the game keeps drawing and taps land where they should');
    if (!size) {
      await page.keyboard.press('v'); await page.waitForFunction(id => SC.style === id, ids[0], { timeout: 30000 }); check(true, name + ': V goes to the next style, and from the last to the first');
      // Two quick clicks: the last one wins
      await page.evaluate(ids => { SC.setStyle(ids[2]); SC.setStyle(ids[1]); }, ids); await page.waitForTimeout(800);
      check(await page.evaluate(() => SC.style) === ids[1], name + ': of two quick changes, the last one wins');
      await page.evaluate(id => new Promise(r => SC.setStyle(id, r)), ids[2]); await page.evaluate(() => SC.save()); await page.reload(); await page.waitForFunction(() => window.SC && SC.style);
      check(await page.evaluate(() => SC.style) === ids[2], name + ': the next visit starts in the style you left');
    }
    check(!problems.size, name + ': no errors while switching', [...problems].slice(0, 8).join('\n     '));
    await ctx.close();
  };

  await Promise.all([drawsAll('blender'), drawsAll('painted'), drawsAll('pixel')]);
  await Promise.all([switching(null, 'desktop'), switching({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }, 'phone')]);
  await browser.close();
  console.log(failures ? failures + ' FAILED' : 'All good'); process.exit(failures ? 1 : 0);
})();
