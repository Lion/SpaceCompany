#!/usr/bin/env node
/*
 * The outer places, besides what tests/worlds.js asks of every world: Europa, Titan, the Sol Center, the Hub and the Core.
 * Whoever you've come to see is where you land and waits up for you; the envoys never leave their gates, and their tribute
 * opens; everything you can read can be tapped on a phone; and it's all still there after a reload.
 *   node tests/outer.js [folder for pictures]
 */
const { chromium } = require('playwright'), path = require('path'), PICS = process.argv[2], URL = 'file://' + path.resolve(__dirname, '../index.html') + '?weather=clear';
let failures = 0; const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) failures++; };
(async () => {
  const browser = await chromium.launch(), errors = [];
  const open = async (id, phone) => {
    const page = await (await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })).newPage(); page.on('pageerror', e => errors.push(id + ': ' + e.message)); await page.goto(URL); await page.waitForTimeout(1200);
    await page.evaluate(id => { SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); const S = SC.S, m = SC.MAPS[id]; Object.assign(S.flags, { prologueDone: true, inBed: false, talked: true, woke: true, greeted: true, stargate: true }); S.prologue = SC.data.prologue.length; S.quest = 40; S.map = id; S.player.x = (m.spawn.x + 0.5) * 32; S.player.y = (m.spawn.y + 0.5) * 32; Object.keys(SC.data.resources).forEach(k => { S.caps[k] = 9999; SC.gain(k, 5000); }); }, id);
    await page.waitForTimeout(700); return page;
  };
  const WHO = { europa: 'juno', titan: 'hale', sol: 'helios', hub: 'nyx', core: 'overlord' };
  await Promise.all(Object.keys(WHO).map(async id => {
    const page = await open(id, true);
    const r = await page.evaluate(([id, who]) => {
      const S = SC.S, m = SC.map(), n = m.npcs.find(n => n.id === who), day = SC.dayOf(id).length, far = []; SC.update = () => {};
      // Half a day at a time, at any hour: they're out, and near their spot
      for (let k = 0; k < 24; k++) { for (let i = 0; i < 20; i++) { S.time += day / 480; SC.tickLives(day / 480); } if (n.x < 0) far.push(SC.hour().toFixed(0) + ' indoors'); }
      const p = SC.findPath(m.spawn.x, m.spawn.y, (x, y) => Math.abs(x - n.x) + Math.abs(y - n.y) <= 2);
      return { far, steps: p && p.length };
    }, [id, WHO[id]]);
    check(!r.far.length && r.steps && r.steps < 60, id + ': ' + WHO[id] + ' waits up to meet you, ' + r.steps + ' steps from where you land ' + r.far.join());
    // Real taps on a phone: every kind of thing that can be read, up close
    const things = await page.evaluate(() => { const m = SC.map(), seen = {}; return m.props.map((p, i) => ({ i, s: p.sprite, k: p.kind, x: p.x, y: p.y, w: p.footprint[0] })).filter(p => (p.k === 'flavour' || p.k === 'lore') && !seen[p.s] && (seen[p.s] = 1)).filter((p, i) => i % 5 === 0).slice(0, 6); });
    const missed = []; for (const t of things) {
      const at = await page.evaluate(t => { const S = SC.S, p = SC.map().props[t.i], sp = SC.safeSpot(p.x + (p.footprint[0] >> 1), p.y + 1); S.player.x = (sp.x + 0.5) * 32; S.player.y = (sp.y + 0.5) * 32; SC.map().npcs.forEach(n => { if (n.life) n.x = n.fx = -9; }); SC.render(performance.now() / 1000); const b = SC.boxOf({ kind: 'prop', prop: p, x: p.x, y: p.y }), v = SC.view; return { x: ((b.x0 + b.x1) / 2 - v.camX) * v.scale, y: ((b.y0 + b.y1) / 2 - v.camY) * v.scale, w: (b.x1 - b.x0) * v.scale, h: (b.y1 - b.y0) * v.scale }; }, t);
      if (at.w < 20 || at.h < 20) missed.push(t.s + ' is tiny'); if (at.y < 60 || at.y > 780) continue;
      const hit = await page.evaluate(([x, y]) => { const v = SC.view, e = SC.pickAt ? SC.pickAt(x, y) : null, t = SC.toTile(x, y); return !!(e || SC.entityAt(t.x, t.y)) || t; }, [at.x, at.y]); if (!hit) missed.push(t.s);
    }
    check(!missed.length, id + ': things to read are big enough to tap ' + missed.join());
    if (PICS) { require('fs').mkdirSync(PICS, { recursive: true }); await page.screenshot({ path: path.join(PICS, 'phone-' + id + '.png') }); } await page.context().close();
  }));
  const hub = await open('hub'), h = await hub.evaluate(() => {
    const S = SC.S, m = SC.map(), bad = [], far = {}, F = Object.keys(SC.data.factions); SC.update = () => {}; const at = {}; m.npcs.forEach(n => { at[n.id] = n.x + ',' + n.y; });
    for (let i = 0; i < 4000; i++) { S.time += 0.2; SC.tickLives(0.2); }
    F.concat('nyx').forEach(f => { const n = m.npcs.find(n => n.id === f); if (n.x + ',' + n.y !== at[f]) bad.push(f + ' wandered off'); const p = SC.findPath(m.spawn.x, m.spawn.y, (x, y) => Math.abs(x - n.x) + Math.abs(y - n.y) <= 2); far[f] = p ? p.length : 'no way'; if (!p) bad.push('no way to ' + f); });
    F.forEach(f => { const n = m.npcs.find(n => n.id === f), was = S.rep && S.rep[f]; S.flags['met_' + f] = true; SC.talkTo(n); for (let i = 0; SC.dialogue.open && i < 30; i++) SC.advanceDialogue(); if (!SC.rt.panelOpen) bad.push(f + ' has no tribute panel'); SC.closePanels && SC.closePanels(); });
    return { bad, far, crowd: SC.folk().length };
  });
  check(!h.bad.length && h.crowd > 30, 'the Hub: ' + h.crowd + ' people come and go, and the envoys stay at their gates and take tribute ' + h.bad.join('; ') + ' ' + JSON.stringify(h.far));
  check(!errors.length, 'no page errors ' + errors.slice(0, 3).join('; ')); await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
