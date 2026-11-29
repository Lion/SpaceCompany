#!/usr/bin/env node
/*
 * End-to-end checks for the RPG, driven through a real browser.
 *
 *   node rpg/tests/playthrough.js            (needs Playwright: npm i -D playwright)
 *
 * Plays from a new game to the end of the current content. Real clicks and
 * keys are used where it matters (harvesting, talking, the build menu, every
 * building panel: research, storage, upgrades, the rocket); resources are
 * granted in between to keep it quick. Also checks storage limits, power,
 * offline progress, saving, reloading and migrating old saves.
 * Exits non-zero on failure.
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

  const ev = (fn, arg) => page.evaluate(fn, arg);
  const quest = () => ev(() => game.state().quest);
  const dialogueOpen = () => ev(() => document.getElementById('dialogue').classList.contains('open'));
  const closeDialogue = async () => { for (let i = 0; i < 14 && await dialogueOpen(); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(80); } };
  const settle = async () => { await page.waitForTimeout(350); await closeDialogue(); };
  const closePanel = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(150); };

  // Tap a tile, or the first tile of a building's footprint that isn't under the HUD
  const tap = async (tx, ty, type) => {
    const p = await ev(([tx, ty, type]) => {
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
  // Open a building by tapping it (the player walks over and the panel opens)
  const open = async (b) => { await tap(b.x, b.y, b.type); for (let i = 0; i < 40 && !(await ev(() => SC.rt.panelOpen)); i++) await page.waitForTimeout(100); };
  const clickRow = async (text, label) => { await page.click(`#actionPanel .prow:has-text("${text}") button:has-text("${label}")`); await page.waitForTimeout(200); };
  // Place a building near the player through the API, returning where it went
  const place = (type) => ev((type) => {
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 2; r < 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (SC.canPlace(type, p.x + dx, p.y + dy) && game.placeBuilding(type, p.x + dx, p.y + dy)) return { type, x: p.x + dx, y: p.y + dy };
    }
    return null;
  }, type);
  const fill = (res) => ev((res) => { Object.keys(res).forEach(r => { SC.S.res[r] = Math.min(SC.cap(r), (SC.S.res[r] || 0) + res[r]); SC.S.seen[r] = true; }); SC.ui.dirtyResources = true; }, res);

  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await ev(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await closeDialogue();

  // Harvest a tree by hand
  const tree = await ev(() => {
    const s = game.state(), px = s.player.x / 32, py = s.player.y / 32;
    return game.nodes().filter(n => n.type === 'tree').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
  });
  await tap(tree.x, tree.y);
  await page.waitForTimeout(5000);
  check(await ev(() => SC.have('wood')) >= 1, 'harvesting a tree by hand gives Wood');

  // Talk to the Foreman
  const npc = await ev(() => SC.map().npc);
  await tap(npc.x, npc.y); await page.waitForTimeout(3000); await closeDialogue();
  check(await quest() === 1, 'talking to the Foreman completes the first quest');

  // First haul, then a Miner from the build menu
  await fill({ metal: 5, wood: 5 }); await ev(() => game.checkQuest()); await settle();
  await fill({ metal: 50, wood: 50 });
  await page.keyboard.press('KeyB'); await page.waitForTimeout(300);
  await page.click('#buildMenu .bm-item:not([disabled])');
  const spot = await ev(() => {
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 2; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (SC.canPlace('miner', p.x + dx, p.y + dy)) return { x: p.x + dx, y: p.y + dy };
  });
  const sp = await ev(([x, y]) => { const v = SC.view; return { x: ((x + 0.5) * 32 - v.camX) * v.scale, y: ((y + 0.5) * 32 - v.camY) * v.scale }; }, [spot.x, spot.y]);
  await page.mouse.move(sp.x, sp.y); await page.mouse.click(sp.x, sp.y); await settle();
  check(await ev(() => SC.buildingCount('miner')) === 1 && await quest() === 3, 'placing a Miner from the build menu');

  // Storage limits
  await fill({ metal: 999 });
  check(await ev(() => SC.have('metal')) === 50, 'resources stop at their storage limit (50)');

  // Gems, then a Lab
  await fill({ gem: 10 }); await ev(() => game.checkQuest()); await settle();
  await fill({ metal: 50, wood: 50, gem: 50 });
  const lab = await place('lab'); await settle();
  check(await quest() === 5, 'building a Lab');

  // Room to grow: research Storage in the Lab, build a Warehouse, raise Metal storage
  await fill({ science: 10 });
  await open(lab);
  await clickRow('Storage', 'Research');
  await closePanel();
  await fill({ metal: 50, wood: 50 });
  const wh = await place('warehouse');
  await fill({ metal: 50 });
  await open(wh);
  await clickRow('Metal', 'Raise');
  await closePanel(); await settle();
  check(await ev(() => SC.cap('metal')) === 100 && await quest() === 6, 'research Storage, build a Warehouse and raise Metal storage to 100');

  // Power up: Woodburner + Charcoal Engine actually make energy over time
  await fill({ science: 25 }); await open(lab); await clickRow('Basic Energy', 'Research'); await closePanel();
  await fill({ metal: 100, wood: 50, gem: 50 });
  await place('woodburner'); await fill({ metal: 100, gem: 50 }); await place('engine');
  await fill({ wood: 50 });
  for (let i = 0; i < 40 && await quest() === 6; i++) { await page.waitForTimeout(250); await ev(() => game.checkQuest()); }
  await settle();
  check(await quest() === 7 && await ev(() => SC.have('energy')) > 0, 'a Woodburner and Charcoal Engine generate Energy');

  // Black gold: oil seeps are locked until researched, then pumps must go next to one
  const seep = await ev(() => game.nodes().find(n => n.type === 'oil'));
  check(!!seep, 'oil seeps exist on the map');
  check(await ev(([x, y]) => SC.promptFor(SC.entityAt(x, y)), [seep.x, seep.y]) === 'Inspect', 'oil seeps can only be inspected before Oil Processing');
  await fill({ science: 40 }); await open(lab); await clickRow('Oil Processing', 'Research'); await closePanel();
  check(await ev(([x, y]) => SC.promptFor(SC.entityAt(x, y)), [seep.x, seep.y]) === 'Collect oil', 'oil can be collected after Oil Processing');
  const pumpCheck = await ev(([x, y]) => {
    let near = null, far = null;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (SC.placeProblem('pump', x + dx, y + dy) === null) near = near || { x: x + dx, y: y + dy };
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 2; r < 6 && !far; r++) for (let dx = -r; dx <= r && !far; dx++) { const pr = SC.placeProblem('pump', p.x + dx, p.y - r); if (pr && pr.indexOf('oil') !== -1) far = pr; }
    return { near, far };
  }, [seep.x, seep.y]);
  check(!!pumpCheck.near && !!pumpCheck.far, 'pumps can only be placed next to an oil seep');
  await fill({ metal: 100, gem: 50 });
  await ev(([x, y]) => { game.placeBuilding('pump', x, y); }, [pumpCheck.near.x, pumpCheck.near.y]);
  await fill({ oil: 10 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 8, 'building a pump and storing Oil');

  // Heavy industry: research Resource Machines, then upgrade the Miner from its panel
  await fill({ science: 80 }); await open(lab); await clickRow('Resource Machines', 'Research'); await closePanel();
  const miner = await ev(() => { const b = SC.S.buildings.earth.find(b => b.type === 'miner'); return { type: 'miner', x: b.x, y: b.y }; });
  await fill({ metal: 100, gem: 50, oil: 50 });
  await open(miner); await clickRow('Upgrade to Heavy Drill', 'Upgrade'); await closePanel(); await settle();
  check(await ev(() => SC.S.buildings.earth.find(b => b.type === 'miner').tier) === 1 && await quest() === 9, 'upgrading a Miner to a Heavy Drill from its panel');

  // Power: with no Energy, powered machines stop and show it
  await ev(() => { SC.S.res.energy = 0; SC.S.res.charcoal = 0; SC.S.res.wood = 0; });
  await page.waitForTimeout(600);
  check(await ev(() => SC.rt.status.get(SC.S.buildings.earth.find(b => b.type === 'miner'))) === 'noPower', 'a Heavy Drill stops when there is no Energy');

  // Ready for launch: Rocketry and a Launch Pad
  await fill({ science: 150 }); await open(lab); await clickRow('Rocketry', 'Research'); await closePanel();
  await fill({ metal: 100, wood: 50, gem: 50 });
  const pad = await place('pad'); await settle();
  check(await quest() === 10, 'researching Rocketry and building a Launch Pad');

  // Rocket fuel: a Chemical Plant (needs more Metal than 100, so raise storage first)
  await ev(() => { SC.S.caps.metal = 400; SC.S.caps.gem = 200; SC.S.caps.oil = 200; });
  await fill({ metal: 400, gem: 200, oil: 100 });
  await place('chemplant');
  await fill({ fuel: 20 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 11, 'building a Chemical Plant and storing Rocket Fuel');

  // Liftoff: assemble and launch from the pad's panel
  await fill({ metal: 400, gem: 200, fuel: 20 });
  await open(pad); await clickRow('Assemble rocket', 'Assemble');
  check(await ev(() => SC.S.rocket) === true, 'assembling the rocket');
  await clickRow('Launch to the Moon', 'Launch');
  await page.waitForTimeout(2000); await closeDialogue();
  check(await ev(() => SC.S.map) === 'moon' && await quest() === 12, 'launching to the Moon (uses Rocket Fuel)');

  // One small step
  await fill({ lunarite: 10 }); await ev(() => game.checkQuest()); await page.waitForTimeout(400); await closeDialogue();
  check(await quest() === 13, 'finishing the Moon quest');

  // Flying home lands the player in the open beside the launch pad, even if
  // the spawn point has been built over
  await ev(() => { const b = SC.S.buildings.earth; const sp = SC.MAPS.earth.spawn; b.push({ type: 'warehouse', x: sp.x - 1, y: sp.y, acc: 0, tier: 0 }); });
  await ev(() => SC.travel('earth')); await page.waitForTimeout(1300);
  const home = await ev(() => { const p = SC.playerTile(), pad = SC.S.buildings.earth.find(b => b.type === 'pad');
    return SC.S.map === 'earth' && !SC.blocked(p.x, p.y) && Math.abs(p.x - pad.x) <= 3 && Math.abs(p.y - pad.y) <= 3; });
  check(home, 'flying home lands beside the launch pad, in the open');
  await ev(() => { SC.S.buildings.earth.pop(); SC.travel('moon'); }); await page.waitForTimeout(1300);

  // Offline progress uses the same production rules
  const offline = await ev(() => {
    const before = SC.have('metal'); SC.S.res.energy = 100; SC.S.res.metal = 0; SC.S.savedAt = Date.now() - 60000;
    SC.applyOfflineProgress(); return SC.have('metal') > 0;
  });
  check(offline, 'machines keep producing while the game is closed');

  // Save and reload
  await ev(() => SC.save());
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  check(await quest() === 13 && await ev(() => SC.S.map) === 'moon' && await ev(() => SC.cap('metal')) === 400, 'progress survives a reload');

  // An old spike save migrates into the current format
  await ev(() => {
    window.removeEventListener('beforeunload', SC.save);
    localStorage.clear();
    localStorage.setItem('spaceCompanyRpgSpike.v2', JSON.stringify({ v: 1, map: 'earth', player: { x: 750, y: 600, dir: 'down' }, res: { metal: 42 }, seen: { metal: true },
      xp: 3, level: 2, quest: 6, flags: { talked: true, rocketry: true }, unlocked: ['miner', 'lumber', 'gemdrill', 'lab', 'pad'], unseenUnlocks: [],
      buildings: { earth: [{ type: 'miner', x: 26, y: 18, acc: 0 }], moon: [] }, nodes: { earth: [], moon: [] }, rocket: false, time: 10, savedAt: Date.now() }));
  });
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  const mig = await ev(() => { const s = game.state(); return { v: s.v, metal: s.res.metal, quest: s.quest, nodes: s.nodes.earth.length, expect: SC.MAPS.earth.nodes.length, tier: s.buildings.earth[0].tier, wh: s.unlocked.indexOf('warehouse') !== -1 }; });
  check(mig.v === 4 && mig.metal >= 42 && mig.quest === 5 && mig.nodes === mig.expect && mig.tier === 0 && mig.wh, 'an old spike save is migrated into the Earth chapter');

  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(failures ? failures + ' check(s) failed' : 'All checks passed');
  process.exit(failures ? 1 : 0);
})();
