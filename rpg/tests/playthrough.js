#!/usr/bin/env node
/*
 * End-to-end checks for the RPG, driven through a real browser.
 *
 *   node rpg/tests/playthrough.js            (needs Playwright: npm i -D playwright)
 *
 * Plays from a new game to the end of the current content using real clicks
 * and keys where it matters (talking, harvesting, building, using the Lab and
 * Launch Pad), grants resources in between to keep it quick, and checks that
 * saving, reloading and migrating an old save work. Exits non-zero on failure.
 */
const path = require('path');
const { chromium } = require('playwright');

const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
let failures = 0;
function check(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failures++; }

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  const state = () => page.evaluate(() => { const s = game.state(); return { quest: s.quest, res: s.res, map: s.map, buildings: s.buildings.earth.length, level: s.level, rocket: s.rocket }; });
  const dialogueOpen = () => page.evaluate(() => document.getElementById('dialogue').classList.contains('open'));
  const closeDialogue = async () => { for (let i = 0; i < 12 && await dialogueOpen(); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(80); } };
  const screenPos = (tx, ty) => page.evaluate(([tx, ty]) => {
    const v = SC.view; return { x: ((tx + 0.5) * 32 - v.camX) * v.scale, y: ((ty + 0.5) * 32 - v.camY) * v.scale };
  }, [tx, ty]);
  // Tap a tile, or the first tile of a building's footprint that isn't hidden under the HUD
  const tap = async (tx, ty, type) => {
    const p = await page.evaluate(([tx, ty, type]) => {
      const v = SC.view, tiles = type ? SC.footprint(type, tx, ty) : [{ x: tx, y: ty }];
      for (const t of tiles) {
        const x = ((t.x + 0.5) * 32 - v.camX) * v.scale, y = ((t.y + 0.5) * 32 - v.camY) * v.scale;
        if (document.elementFromPoint(x, y) === SC.canvas) return { x, y };
      }
      return null;
    }, [tx, ty, type || null]);
    if (!p) throw new Error('nothing tappable at ' + tx + ',' + ty);
    await page.mouse.click(p.x, p.y);
  };

  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await closeDialogue();

  // Harvest a tree by hand: tap it, the player walks over and swings
  const tree = await page.evaluate(() => {
    const s = game.state(), px = s.player.x / 32, py = s.player.y / 32;
    return game.nodes().filter(n => n.type === 'tree').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
  });
  await tap(tree.x, tree.y);
  await page.waitForTimeout(5000);
  check((await state()).res.wood >= 1, 'harvesting a tree by hand gives Wood');

  // Talk to the Foreman by tapping her
  const npc = await page.evaluate(() => SC.map().npc);
  await tap(npc.x, npc.y);
  await page.waitForTimeout(3000);
  await closeDialogue();
  check((await state()).quest === 1, 'talking to the Foreman completes the first quest');

  // First haul, then build a Miner through the build menu
  await page.evaluate(() => { game.gain('metal', 5); game.gain('wood', 5); game.checkQuest(); });
  await page.waitForTimeout(300); await closeDialogue();
  await page.evaluate(() => { game.gain('metal', 60); game.gain('wood', 40); });
  await page.keyboard.press('KeyB'); await page.waitForTimeout(300);
  await page.click('#buildMenu .bm-item:not([disabled])');
  const spot = await page.evaluate(() => {
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 2; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (SC.canPlace('miner', p.x + dx, p.y + dy)) return { x: p.x + dx, y: p.y + dy };
    return null;
  });
  const sp = await screenPos(spot.x, spot.y);
  await page.mouse.move(sp.x, sp.y); await page.mouse.click(sp.x, sp.y);
  await page.waitForTimeout(400); await closeDialogue();
  check((await state()).buildings === 1, 'placing a Miner from the build menu');

  // Gems, Lab, research Rocketry in the Lab
  await page.evaluate(() => { game.gain('gem', 10); game.checkQuest(); });
  await page.waitForTimeout(300); await closeDialogue();
  const lab = await page.evaluate(() => {
    game.gain('metal', 300); game.gain('wood', 200); game.gain('gem', 200);
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 2; r < 10; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (SC.canPlace('lab', p.x + dx, p.y + dy)) { game.placeBuilding('lab', p.x + dx, p.y + dy); return { x: p.x + dx, y: p.y + dy }; }
  });
  await page.waitForTimeout(300); await closeDialogue();
  await page.evaluate(() => game.gain('science', 30));
  await tap(lab.x, lab.y, 'lab');
  await page.waitForTimeout(3000);
  await page.click('#actionPanel .btn.primary');
  await page.waitForTimeout(300); await closeDialogue();
  check((await state()).quest === 6, 'researching Rocketry in the Lab');

  // Launch Pad, rocket, launch
  const pad = await page.evaluate(() => {
    game.gain('metal', 300); game.gain('gem', 100); game.gain('wood', 50);
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 3; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (SC.canPlace('pad', p.x + dx, p.y + dy)) { game.placeBuilding('pad', p.x + dx, p.y + dy); return { x: p.x + dx, y: p.y + dy }; }
  });
  await page.waitForTimeout(300); await closeDialogue();
  await tap(pad.x, pad.y, 'pad'); await page.waitForTimeout(3000);
  await page.click('#actionPanel .btn.primary'); await page.waitForTimeout(300);
  check((await state()).rocket === true, 'assembling the rocket');
  await tap(pad.x, pad.y, 'pad'); await page.waitForTimeout(1500);
  await page.click('#actionPanel .btn.primary'); await page.waitForTimeout(2000);
  await closeDialogue();
  check((await state()).map === 'moon', 'launching to the Moon');

  // Lunarite and the end of the current content
  await page.evaluate(() => { game.gain('lunarite', 10); game.checkQuest(); });
  await page.waitForTimeout(400); await closeDialogue();
  check((await state()).quest === 9, 'finishing the Moon quest');

  // Save and reload
  await page.evaluate(() => SC.save());
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  const after = await state();
  check(after.quest === 9 && after.map === 'moon' && after.res.lunarite >= 10, 'progress survives a reload');

  // An old spike save migrates into the new save format
  await page.evaluate(() => {
    window.removeEventListener('beforeunload', SC.save); // otherwise the current game is saved on the way out
    localStorage.clear();
    localStorage.setItem('spaceCompanyRpgSpike.v2', JSON.stringify({ v: 1, map: 'earth', player: { x: 750, y: 600, dir: 'down' }, res: { metal: 42 }, seen: { metal: true },
      xp: 3, level: 2, quest: 2, flags: { talked: true }, unlocked: ['miner'], unseenUnlocks: [], buildings: { earth: [], moon: [] }, nodes: { earth: [], moon: [] }, rocket: false, time: 10, savedAt: Date.now() }));
  });
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  const migrated = await page.evaluate(() => { const s = game.state(); return { v: s.v, metal: s.res.metal, quest: s.quest, nodes: s.nodes.earth.length, expect: SC.MAPS.earth.nodes.length }; });
  check(migrated.v === 3 && migrated.metal >= 42 && migrated.quest === 2 && migrated.nodes === migrated.expect, 'an old spike save is migrated and filled in');

  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(failures ? failures + ' check(s) failed' : 'All checks passed');
  process.exit(failures ? 1 : 0);
})();
