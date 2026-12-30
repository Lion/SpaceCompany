#!/usr/bin/env node
/*
 * End-to-end checks for the RPG, driven through a real browser.
 *
 *   node tests/playthrough.js        (needs Playwright: npm i -D playwright)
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

const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?play';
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
  const closeDialogue = async () => { for (let i = 0; i < 40 && await dialogueOpen(); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(80); } };
  const settle = async () => { await page.waitForTimeout(350); await closeDialogue(); };
  const closePanel = async () => { if (!(await ev(() => SC.rt.panelOpen || SC.rt.buildMode || document.querySelector('#buildMenu.open, #level.open, #mapSheet.open, #gameMenu.open')))) return; await page.keyboard.press('Escape'); await page.waitForTimeout(150); };

  // Tap a tile, or the first tile of a building's footprint that isn't under the HUD
  const tap = async (tx, ty, type, again) => {
    const p = await ev(([tx, ty, type]) => {
      const v = SC.view, tiles = type ? SC.footprint(type, tx, ty) : [{ x: tx, y: ty }];
      for (const t of tiles) {
        const x = ((t.x + 0.5) * 32 - v.camX) * v.scale, y = ((t.y + 0.5) * 32 - v.camY) * v.scale;
        if (document.elementFromPoint(x, y) === SC.canvas) return { x, y };
      }
      return null;
    }, [tx, ty, type || null]);
    if (!p && !again) {
      // Off screen (the maps are big): step closer first, as a player would
      await ev(([tx, ty]) => { const sp = SC.safeSpot(tx, ty + 2); SC.S.player.x = (sp.x + 0.5) * 32; SC.S.player.y = (sp.y + 0.5) * 32; }, [tx, ty]);
      await page.waitForTimeout(150);
      return tap(tx, ty, type, 1);
    }
    // Under the open resources list: fold it away for this tap
    if (!p && again === 1 && await ev(([x, y]) => { const v = SC.view, e = document.elementFromPoint(((x + 0.5) * 32 - v.camX) * v.scale, ((y + 0.5) * 32 - v.camY) * v.scale); return !!e && !!e.closest('#resources'); }, [tx, ty])) {
      await page.click('.res-head'); await page.waitForTimeout(150); await tap(tx, ty, type, 2); await page.click('.res-head'); return;
    }
    if (!p && again < 40) { await page.waitForTimeout(150); return tap(tx, ty, type, again + 1); }     // a message in the way: wait for it to go
    if (!p) throw new Error('nothing tappable at ' + tx + ',' + ty + ': ' + await ev(([x, y]) => { const v = SC.view, e = document.elementFromPoint(((x + 0.5) * 32 - v.camX) * v.scale, ((y + 0.5) * 32 - v.camY) * v.scale); return e ? e.id + ' ' + e.outerHTML.slice(0, 200) : 'off screen'; }, [tx, ty]));
    await page.mouse.click(p.x, p.y);
  };
  // Open a building by tapping it (the player walks over and the panel opens)
  const open = async (b) => {
    await tap(b.x, b.y, b.type);
    for (let i = 0; i < 120 && !(await ev(() => SC.rt.panelOpen)); i++) {
      // Walled in by the test's own buildings? Step next to it, then tap again
      if (i === 15 && !(await ev(() => SC.rt.path))) {
        await ev((b) => {
          const real = SC.S.buildings[SC.S.map].find(x => x.type === b.type && x.x === b.x && x.y === b.y);
          const t = SC.footprint(b.type, b.x, b.y)[0], sp = SC.safeSpot(t.x, t.y + 1);
          SC.S.player.x = (sp.x + 0.5) * 32; SC.S.player.y = (sp.y + 0.5) * 32;
          SC.interact({ kind: 'building', b: real, x: b.x, y: b.y });
        }, b);
      }
      await page.waitForTimeout(100);
    }
  };
  const clickRow = async (text, label) => { await page.click(`#actionPanel .prow:has-text("${text}") button:has-text("${label}")`); await page.waitForTimeout(200); };
  // Place a building near the player through the API, returning where it went
  const place = (type) => ev((type) => {
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 2; r < 45; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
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

  /* ---------- The prologue: the apartment, the station and the office ---------- */
  check(await ev(() => SC.S.map) === 'apartment' && await ev(() => SC.currentQuest().title) === 'Another Monday', 'a new game starts in a dingy apartment on a Monday morning');
  const useProp = async (id) => {
    const pr = await ev((id) => SC.map().props.find(p => p.id === id), id);
    await tap(pr.x, pr.y); for (let i = 0; i < 90 && !(await dialogueOpen()) && !(await ev(() => document.getElementById('fade').classList.contains('on'))); i++) await page.waitForTimeout(100);
    await page.waitForTimeout(100); await closeDialogue();
  };
  const bed0 = await ev(() => ({ inBed: SC.S.flags.inBed, tile: SC.playerTile(), prompt: SC.promptFor(SC.nearbyTarget()) }));
  await page.keyboard.down('ArrowDown'); await page.waitForTimeout(300); await page.keyboard.up('ArrowDown');
  check(bed0.inBed && bed0.prompt === 'Turn off alarm' && JSON.stringify(await ev(() => SC.playerTile())) === JSON.stringify(bed0.tile), 'you wake up in bed, and can\'t get up until the alarm is off');
  await useProp('letter');
  check(await ev(() => !SC.S.flags.aLetter), 'the letter waits until the chores are done');
  await useProp('alarm'); await useProp('plant'); await useProp('dishes'); await useProp('fish');
  check(await ev(() => SC.currentQuest().title) === 'You\'ve got mail', 'turning off the alarm and doing the chores');
  await useProp('letter');
  check(await ev(() => SC.S.flags.aLetter), 'reading the letter about Great-Uncle Gus\'s farm');
  check(await ev(() => { const d = SC.map().props.find(p => p.id === 'aptDoor'); return !SC.blocked(d.x, d.y - 1) && SC.nearbyTarget && true; }), 'once read, the letter is picked up and nothing blocks the door');
  // Walk onto the doormat and press E: it's the door you reach
  await ev(() => { const d = SC.map().props.find(p => p.id === 'aptDoor'); SC.S.player.x = (d.x + 0.5) * 32; SC.S.player.y = (d.y - 0.5) * 32; SC.S.player.dir = 'down'; });
  check(await ev(() => { const t = SC.nearbyTarget(); return t && t.prop && t.prop.id; }) === 'aptDoor', 'standing on the doormat facing down, E opens the front door');
  await useProp('aptDoor'); await page.waitForTimeout(1300); await closeDialogue();
  check(await ev(() => SC.S.map) === 'station', 'heading out to the station');
  await useProp('train');
  check(await ev(() => SC.S.map) === 'station', 'no getting on the train without a ticket');
  await useProp('ticket'); await useProp('train'); await page.waitForTimeout(1300); await closeDialogue();
  check(await ev(() => SC.S.map) === 'office' && await ev(() => SC.currentQuest().title) === 'Clock in', 'buying a ticket and catching the train to the office');
  await useProp('window');
  check(await ev(() => !SC.S.flags.pWindow), 'looking out of the window too early does nothing yet');
  await useProp('computer'); await useProp('coffee');
  await useProp('printer');
  check(await ev(() => SC.S.flags.pJammed && !SC.S.flags.pPrint), 'the printer jams the first time');
  await useProp('printer'); await useProp('cabinet');
  check(await ev(() => SC.currentQuest().title) === 'Is this it?', 'checking email, making coffee, printing and filing the report');
  await useProp('door');
  check(await ev(() => SC.S.map) === 'office', 'the door won\'t let you leave before your decision');
  await useProp('window');
  const ada0 = await ev(() => SC.map().npc);
  await tap(ada0.x, ada0.y); for (let i = 0; i < 90 && !(await dialogueOpen()); i++) await page.waitForTimeout(100);
  await closeDialogue();
  check(await ev(() => SC.S.flags.pAda) && await ev(() => SC.currentQuest().title) === 'Leave it all behind', 'deciding to quit and persuading Iris to join');
  await useProp('door'); await page.waitForTimeout(1500); await closeDialogue();
  check(await ev(() => SC.S.map) === 'earth' && await ev(() => SC.S.flags.prologueDone) && await quest() === 0, 'walking out of the door into the valley');

  /* ---------- Exploring ---------- */
  const valley = await ev(() => { const m = SC.map(); return { W: m.W, H: m.H, lore: m.props.filter(p => p.kind === 'lore').length, caches: m.props.filter(p => p.kind === 'cache').length }; });
  check(valley.W === 216 && valley.lore >= 4 && valley.caches >= 5, 'the valley is bigger, with landmarks and supply caches to find');
  const visit = async (kind) => {
    const pr = await ev((kind) => { const m = SC.map(), i = m.props.findIndex(p => p.kind === kind); return Object.assign({ i }, m.props[i]); }, kind);
    // (somebody may be standing in front of it, and get talked to instead: say hello and try again)
    const got = () => ev((i) => SC.found(SC.S.map, i), pr.i);
    for (let go = 0; go < 4 && !(await got()); go++) {
      await tap(pr.x, pr.y); for (let i = 0; i < 150 && !(await got()) && !(await dialogueOpen()); i++) await page.waitForTimeout(100);
      await closeDialogue();
    }
  };
  await visit('cache');
  const afterCache = await ev(() => ({ n: SC.discoveries(), metal: SC.have('metal') }));
  await visit('lore');
  check(afterCache.n === 1 && afterCache.metal >= 20 && await ev(() => SC.discoveries()) === 2, 'opening a supply cache and reading a landmark count as discoveries');
  await ev(() => { const sp = SC.MAPS.earth.spawn; SC.S.player.x = (sp.x + 0.5) * 32; SC.S.player.y = (sp.y + 0.5) * 32; SC.S.res.metal = 0; SC.S.res.wood = 0; SC.S.res.gem = 0; SC.ui.dirtyResources = true; });

  // Machines belong inside the launch site's fence, which is a good long walk from the village
  const site = await ev(() => {
    const m = SC.map(), s = m.site, sp = m.spawn, q = m.props.find(p => p.id === 'plaza'), keep = Object.assign({}, SC.S.player);
    const inside = (x, y) => x >= s[0] && x <= s[2] && y >= s[1] && y <= s[3];
    let ok = 0, wrong = 0, refused = 0;
    for (let y = 0; y < m.H; y += 2) for (let x = 0; x < m.W; x += 2) { const p = SC.placeProblem('lab', x, y); if (p === null) { if (inside(x, y)) ok++; else wrong++; } else if (p === SC.OFF_SITE) refused++; }
    const walk = SC.findPath(sp.x, sp.y, (x, y) => Math.abs(x - q.x) + Math.abs(y - q.y) < 4);
    return { ok, wrong, refused, walk: walk && walk.length, sign: m.props.some(p => p.sprite === 'siteSign'), spawn: inside(sp.x, sp.y), stray: m.props.filter(p => /^h_/.test(p.sprite) && inside(p.x, p.y)).map(p => p.sprite).join() };
  });
  check(site.ok > 300 && !site.wrong && site.refused > 1000 && site.walk > 100 && site.sign && site.spawn && site.stray === 'h_workshop', 'machines can only go inside the signposted launch site, ' + site.walk + ' steps from the village square (' + site.ok + ' free spots sampled)');
  // Everything a new company needs is inside the fence
  const supplies = await ev(() => { const m = SC.map(), s = m.site, n = {}; m.nodes.forEach(q => { if (q.x >= s[0] && q.x <= s[2] && q.y >= s[1] && q.y <= s[3]) n[q.type] = (n[q.type] || 0) + 1; }); return n; });
  check(supplies.tree >= 25 && supplies.rock >= 12 && supplies.crystal >= 8 && supplies.oil >= 5, 'the launch site has its own trees, rocks, crystals and oil (' + JSON.stringify(supplies) + ')');
  // The bus runs once you've been to both stops; the smugglers' tunnel goes there and back
  const stand = (id) => ev((id) => { const p = SC.map().props.find(p => p.id === id); SC.S.player.x = (p.x + 0.5) * 32; SC.S.player.y = (p.y + 1.5) * 32; SC.useProp(p, SC.map().props.indexOf(p)); }, id);
  const at = () => ev(() => SC.playerTile());
  await stand('site'); await closeDialogue(); await page.waitForTimeout(1200);
  const noBus = await at();
  await stand('village'); await closeDialogue(); await page.waitForTimeout(1300);
  const bus = await at();
  check(noBus.x > 140 && bus.x > 140, 'the bus only runs once you have found both stops, then takes you between them');
  await stand('cellarDoor'); await closeDialogue(); await page.waitForTimeout(1300);
  const cove = await at();
  const back = await ev(() => { const p = SC.map().props.find(p => p.sprite === 'caveMouth'); SC.useProp(p, 0); });
  await page.waitForTimeout(1300); const quay = await at();
  check(cove.x < 25 && Math.abs(quay.x - 37) < 3 && Math.abs(quay.y - 63) < 3, 'a hidden tunnel leads from the west quay to a secret cove, and back');
  // The pub on the harbour front: in, a word with the landlady, a song, and out again
  await ev(() => { SC.S.player.x = 61.5 * 32; SC.S.player.y = 48.5 * 32; });
  await useProp('pub'); await page.waitForTimeout(900);
  const inside = await ev(() => ({ map: SC.S.map, build: document.getElementById('buildBtn').style.display, worlds: Object.keys(SC.S.flags).filter(k => k === 'visited_pub').length }));
  await useProp('bar'); await useProp('piano');
  const pub = await ev(() => { SC.save(); return { sang: SC.S.flags.shanty, gossip: SC.S.flags.rumour_peg, saved: JSON.parse(JSON.stringify(SC.S)).map, reach: SC.map().npcs.every(n => SC.findPath(9, 9, (x, y) => Math.abs(x - n.x) + Math.abs(y - n.y) === 1)) }; });
  await useProp('pubDoor'); await page.waitForTimeout(900);
  const street = await at();
  check(inside.map === 'pub' && inside.build === 'none' && !inside.worlds && pub.sang === 1 && pub.gossip === 1 && pub.saved === 'pub' && pub.reach && await ev(() => SC.S.map) === 'earth' && Math.abs(street.x - 60) <= 1 && Math.abs(street.y - 48) <= 1, 'the pub: walking in, a word at the bar, a sea shanty round the piano, and out to the harbour again (' + JSON.stringify([inside, pub, street]) + ')');
  const pace = await ev(() => { const m = SC.map(), k = JSON.stringify(SC.S.player), sp = (t) => { for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) if (m.tiles[y][x] === t) { SC.S.player.x = (x + 0.5) * 32; SC.S.player.y = (y + 0.5) * 32; return SC.pace(); } }; const r = [sp(12), sp(3), sp(0)]; Object.assign(SC.S.player, JSON.parse(k)); return r; });
  check(pace[0] > pace[2] && pace[1] > pace[2], 'streets and roads are quicker to walk than grass');
  await ev(() => { const sp = SC.MAPS.earth.spawn; SC.S.player.x = (sp.x + 0.5) * 32; SC.S.player.y = (sp.y + 0.5) * 32; });

  // Harvest a tree by hand
  const tree = await ev(() => {
    const s = game.state(), px = s.player.x / 32, py = s.player.y / 32;
    return game.nodes().filter(n => n.type === 'tree').sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
  });
  await tap(tree.x, tree.y);
  await page.waitForTimeout(5000);
  check(await ev(() => SC.have('wood')) >= 1, 'harvesting a tree by hand gives Wood');

  /* ---------- Side quests in Hartley, the village up the hill ---------- */
  const village = await ev(() => { const m = SC.map(); return { givers: m.npcs.filter(n => n.quests || n.trades).map(n => n.id), hall: m.props.some(p => p.id === 'palace' && p.tall) }; });
  check(['tom', 'pip', 'bram', 'okafor', 'ned', 'mo'].every(id => village.givers.includes(id)) && village.hall, 'Hartley has its village hall and six people with jobs or wares');
  // The town is hand-made: every paved tile, and everyone with a job, can be walked to from the farm
  const townReach = await ev(() => {
    // Citizens out for a stroll may stand in a gap for a moment: they don't count as blocking it
    const passing = (x, y) => { const e = SC.entityAt(x, y); return !!e && e.kind === 'npc' && (!!e.npc.wander || !!e.npc.life); };
    const m = SC.map(), sp = m.spawn, W = m.W, seen = new Uint8Array(W * m.H), q = [sp.x + sp.y * W].concat(m.props.filter(p => p.kind === 'passage').map(p => p.to.x + p.to.y * W)); q.forEach(k => { seen[k] = 1; });
    while (q.length) { const c = q.pop(), x = c % W, y = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ny * W; if (nx < 0 || ny < 0 || nx >= W || ny >= m.H || seen[k] || (SC.blocked(nx, ny) && !passing(nx, ny))) continue; seen[k] = 1; q.push(k); } }
    let streets = 0, cut = 0; for (let y = 0; y < m.H; y++) for (let x = 0; x < W; x++) if (m.tiles[y][x] === 12 && !SC.entityAt(x, y)) { streets++; if (!seen[x + y * W]) cut++; }
    const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen[(x + dx) + (y + dy) * W]);
    // (the smugglers' cove is only reached through its tunnel)
    const givers = m.npcs.filter(n => (n.quests || n.trades) && n.x >= 0).every(n => near(n.x, n.y));
    // Caches and landmarks tucked away in the town's nooks can be reached too
    const V = m.village, secrets = m.props.filter(p => (p.kind === 'cache' || p.kind === 'lore') && p.x >= V[0] && p.x <= V[2] && p.y >= V[1] && p.y <= V[3]);
    return { streets, cut, givers, buildings: m.props.filter(p => p.tall).length, secrets: secrets.length, lost: secrets.filter(p => !near(p.x, p.y)).map(p => p.id || p.kind) };
  });
  check(townReach.streets > 300 && townReach.cut === 0 && townReach.givers && townReach.buildings >= 40 && townReach.secrets >= 10 && !townReach.lost.length,
    'Hartley\'s streets, everyone with a job and every secret can be walked to from the farm (' + townReach.buildings + ' buildings, ' + townReach.streets + ' paved tiles, ' + townReach.secrets + ' caches and landmarks' + (townReach.lost.length ? '; cut off: ' + townReach.lost.join(', ') : '') + ')');
  const npcById = (id) => ev((id) => SC.map().npcs.find(n => n.id === id), id);
  const talkToNpc = async (id, again) => {
    for (let i = 0; i < 3; i++) { await closeDialogue(); await page.waitForTimeout(150); }      // (nothing left over from before)
    // (they might be indoors, or on their way out of the door: give them a moment, then knock)
    const about = () => ev((id) => { const n = SC.map().npcs.find(n => n.id === id); if (n && n.x >= 0 && (!n.life || n.life.show >= 1)) return { x: n.x, y: n.y }; const d = n && n.trades && n.life.there && SC.map().props.find(p => p.name === n.life.goal.inside); return d ? { x: d.x + (d.footprint[0] >> 1), y: d.y } : null; }, id);
    const opened = async () => (await dialogueOpen()) || (await ev(() => SC.rt.panelOpen));
    // (or they might go in just as you get there: try again)
    for (let go = 0; go < 3 && !(await opened()); go++) {
      let n = await about(); for (let i = 0; i < 700 && !n; i++) { await page.waitForTimeout(100); n = await about(); }
      if (!n) break; await tap(n.x, n.y); for (let i = 0; i < 150 && !(await opened()); i++) await page.waitForTimeout(100);
    }
    // (somebody else might have answered, in a crowd: hear them out, then try again)
    const other = await ev(id => { const n = SC.map().npcs.find(n => n.id === id), d = SC.dialogue; return !!n && d.open && d.look !== undefined && d.who !== n.name && d.who !== 'You' && SC.map().npcs.some(o => o.name === d.who) ? d.who : null; }, id);
    await closeDialogue(); if (other && !again) { console.log('  (' + other + ' answered instead of ' + id + ')'); return talkToNpc(id, true); }
  };
  // Tap-to-walk still arrives when the game runs slowly (10 frames a second, the longest step there is)
  const slowWalk = await ev(() => {
    const keep = JSON.stringify(SC.S.player), t0 = SC.S.time, m = SC.map(), p = SC.playerTile();
    const goal = [[8, 0], [-8, 0], [0, 8], [0, -8], [5, 5], [-5, 5], [5, -5], [-5, -5]].map(d => [p.x + d[0], p.y + d[1]]).find(g => !SC.blocked(g[0], g[1]) && SC.findPath(p.x, p.y, (x, y) => x === g[0] && y === g[1]));
    SC.rt.path = SC.findPath(p.x, p.y, (x, y) => x === goal[0] && y === goal[1]); SC.rt.pathTarget = null;
    let n = 0; while (SC.rt.path && n < 300) { SC.update(0.1); n++; }
    const at = SC.playerTile(); SC.rt.path = null; SC.S.player = Object.assign(SC.S.player, JSON.parse(keep));
    return at.x === goal[0] && at.y === goal[1];
  });
  check(slowWalk, 'tap-to-walk arrives even on very slow frames');
  // On open ground you go straight there at any angle, and in town you always arrive, never through a wall
  const angles = await ev(() => {
    const keep = JSON.stringify(SC.S.player), m = SC.map(), go = (x, y, tx, ty, dt) => {
      SC.S.player.x = (x + 0.5) * 32; SC.S.player.y = (y + 0.5) * 32; if (!SC.walkTo((X, Y) => X === tx && Y === ty)) return null;
      const turns = SC.rt.path ? SC.rt.path.length : 0; let n = 0, both = 0, bad = 0, taken = false; while (SC.rt.path && n++ < 6000) { const a = SC.S.player.x, b = SC.S.player.y; SC.update(dt); if (Math.abs(SC.S.player.x - a) > 0.01 && Math.abs(SC.S.player.y - b) > 0.01) both++; if (!SC.walkableTile(SC.tileAt(Math.floor(SC.S.player.x / 32), Math.floor((SC.S.player.y + 6) / 32)))) bad++; if (SC.entityAt(tx, ty)) taken = true; }
      const at = SC.playerTile(); return { turns, both: both / Math.max(1, n), ok: !bad && ((at.x === tx && at.y === ty) || (taken && Math.abs(at.x - tx) <= 1 && Math.abs(at.y - ty) <= 1)) };
    };
    const open = go(171, 98, 180, 102, 1 / 60); let walks = 0, lost = 0, r = 7; const rnd = n => (r = (r * 1103515245 + 12345) % 2147483648) % n;
    for (let i = 0; i < 400 && walks < 60; i++) { const a = [36 + rnd(50), 18 + rnd(50)], b = [36 + rnd(50), 18 + rnd(50)]; if (SC.blocked(...a) || SC.blocked(...b)) continue; const w = go(...a, ...b, walks % 2 ? 1 / 30 : 0.1); if (!w) continue; walks++; if (!w.ok) lost++; }
    SC.rt.path = null; Object.assign(SC.S.player, JSON.parse(keep)); return { open, walks, lost };
  });
  check(angles.open && angles.open.ok && angles.open.turns === 1 && angles.open.both > 0.9 && angles.walks >= 50 && !angles.lost, 'tap-to-walk goes straight there at any angle, and finds its way round the town (' + JSON.stringify(angles) + ')');
  // Biscuit the cat: accept, find him out in the valley, bring him back
  check(await ev(() => SC.sideMarker(SC.map().npcs.find(n => n.id === 'pip'))) === null, 'side quests appear only once you\'re ready (none before talking to Iris)');

  // Talk to the Foreman
  const npc = await ev(() => SC.map().npc);

  await tap(npc.x, npc.y); await page.waitForTimeout(3000); await closeDialogue();
  check(await quest() === 1, 'talking to the Foreman completes the first quest');
  check(await ev(() => SC.sideMarker(SC.map().npcs.find(n => n.id === 'pip'))) === 'new', 'Pip has a gold ? over them: a side quest');
  await talkToNpc('pip');
  check(await ev(() => SC.sideState('biscuit')) === 'active' && await ev(() => SC.map().props.some(p => p.questId === 'biscuit')), 'accepting Pip\'s quest puts Biscuit out in the valley');
  const cat = await ev(() => { const p = SC.map().props.find(p => p.questId === 'biscuit'); return { x: p.x, y: p.y }; });
  await tap(cat.x, cat.y); for (let i = 0; i < 150 && !(await dialogueOpen()); i++) await page.waitForTimeout(100); await closeDialogue();
  check(await ev(() => SC.sideReady('biscuit')) && await ev(() => SC.sideMarker(SC.map().npcs.find(n => n.id === 'pip'))) === 'ready', 'finding Biscuit; Pip now has a green tick');
  const gems0 = await ev(() => SC.have('gem'));
  await talkToNpc('pip');
  check(await ev(() => SC.sideState('biscuit')) === 'done' && await ev(() => SC.have('gem')) > gems0, 'handing Biscuit back to Pip for a reward');
  // Old Ned wants you to find the well; Mo trades
  await talkToNpc('ned');
  check(await ev(() => SC.sideState('gusStory')) === 'active' && (await ev(() => document.querySelector('#quest').textContent)).includes('The old well'), 'side quests in progress show under the main quest');
  await ev(() => { SC.S.res.wood = 30; SC.S.seen.wood = true; SC.S.seen.metal = true; SC.S.seen.gem = true; SC.ui.dirtyResources = true; });
  await talkToNpc('mo');
  check(await ev(() => SC.rt.panelOpen && document.querySelector('#actionPanel h3').textContent) === 'Mo, the General Store', 'Mo opens the General Store');
  const metal0 = await ev(() => SC.have('metal'));
  await clickRow('12 Metal', 'Trade'); await closePanel();
  check(await ev(() => SC.have('metal')) === metal0 + 12 && await ev(() => SC.have('wood')) === 10, 'trading 20 Wood for 12 Metal');
  await ev(() => { SC.S.res.wood = 0; SC.S.res.metal = 0; SC.S.res.gem = 0; SC.ui.dirtyResources = true; const sp = SC.MAPS.earth.spawn; SC.S.player.x = (sp.x + 0.5) * 32; SC.S.player.y = (sp.y + 0.5) * 32; });

  // First haul, then up to the forge for a drill bit, then a Miner from the build menu
  const toSign = () => ev(() => { const sp = SC.MAPS.earth.spawn; SC.S.player.x = (sp.x + 0.5) * 32; SC.S.player.y = (sp.y + 0.5) * 32; SC.rt.path = null; });
  await fill({ metal: 5, wood: 5 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 2 && await ev(() => !SC.S.unlocked.includes('miner') && SC.kit('net') === 1 && SC.hasBook()), 'Iris hands over a net and a notebook, and sends you to town for a drill bit');
  await talkToNpc('bram'); check(await ev(() => SC.S.unlocked.includes('miner')), 'Bram makes the drill bit'); await toSign();
  await fill({ metal: 50, wood: 50 });
  await page.keyboard.press('KeyB'); await page.waitForTimeout(300);
  await page.click('#buildMenu .bm-item:not([disabled])');
  const spot = await ev(() => {
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 2; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (SC.canPlace('miner', p.x + dx, p.y + dy)) return { x: p.x + dx, y: p.y + dy };
  });
  // (walk over to the ore bank: it has to be on the screen to click it)
  await ev(([x, y]) => { for (let r = 2; r < 6; r++) for (let d = -r; d <= r; d++) for (const [a, b] of [[r, d], [-r, d], [d, r], [d, -r]]) if (!SC.blocked(x + a, y + b)) { SC.S.player.x = (x + a + 0.5) * 32; SC.S.player.y = (y + b + 0.5) * 32; return; } }, [spot.x, spot.y]); await page.waitForTimeout(600);
  const sp = await ev(([x, y]) => { const v = SC.view; return { x: ((x + 0.5) * 32 - v.camX) * v.scale, y: ((y + 0.5) * 32 - v.camY) * v.scale }; }, [spot.x, spot.y]);
  await page.mouse.move(sp.x, sp.y); await page.mouse.click(sp.x, sp.y); await settle();
  check(await ev(() => SC.buildingCount('miner')) === 1 && await quest() === 3, 'placing a Miner from the build menu');

  // Storage limits
  await fill({ metal: 999 });
  check(await ev(() => SC.have('metal')) === 50, 'resources stop at their storage limit (50)');

  // Gems, then a Lab
  await fill({ gem: 10 }); await ev(() => game.checkQuest()); await settle();
  await talkToNpc('okafor'); check(await ev(() => !SC.S.unlocked.includes('lab')), 'Class 3 want something that moves'); await ev(() => { SC.S.finds.cricket = 1; });
  await talkToNpc('okafor'); check(await ev(() => SC.S.unlocked.includes('lab') && !SC.S.finds.cricket), 'a cricket will do'); await toSign();
  await fill({ metal: 50, wood: 50, gem: 50 });
  const lab = await place('lab'); await settle();
  check(await quest() === 5, 'building a Lab');

  // Room to grow: research Storage in the Lab, build a Warehouse, raise Metal storage
  await fill({ science: 10 });
  await open(lab);
  await clickRow('Storage', 'Research');
  await closePanel();
  await ev(() => { SC.S.coins = 25; }); await talkToNpc('mo'); await page.locator('#actionPanel .prow', { hasText: 'umbrellas' }).locator('button').click(); await settle(); await closePanel(); check(await ev(() => SC.S.unlocked.includes('warehouse') && SC.S.coins === 5), 'Mo sells you the shelves'); await toSign();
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
    let near = SC.placeProblem('pump', x, y) === null ? { x, y } : null, far = null;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (SC.placeProblem('pump', x + dx, y + dy) === null) near = near || { x: x + dx, y: y + dy };
    const s = game.state(), p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    for (let r = 2; r < 6 && !far; r++) for (let dx = -r; dx <= r && !far; dx++) { const pr = SC.placeProblem('pump', p.x + dx, p.y - r); if (pr && pr.indexOf('oil seep') !== -1) far = pr; }
    return { near, far };
  }, [seep.x, seep.y]);
  check(!!pumpCheck.near && !!pumpCheck.far, 'pumps can only be placed on top of an oil seep');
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
  await talkToNpc('pemberton'); check(await ev(() => SC.S.unlocked.includes('pad')), 'Mr. Pemberton stamps Form 12'); await toSign();
  await fill({ metal: 100, wood: 50, gem: 50 });
  const pad = await place('pad'); await settle();
  check(await quest() === 10, 'researching Rocketry and building a Launch Pad');

  // Bram's pickaxe: a lasting perk
  const pick = await ev(() => { const t0 = SC.harvestTime(); SC.S.side.ore = 'done'; SC.S.res.metal = 60; SC.S.res.gem = 20; const bram = SC.MAPS.earth.npcs.find(n => n.id === 'bram');
    SC.sideTalk(bram); SC.advanceDialogue(); while (SC.dialogue.open) SC.advanceDialogue(); SC.sideTalk(bram); while (SC.dialogue.open) SC.advanceDialogue(); return { before: t0, after: SC.harvestTime(), state: SC.sideState('pickaxe') }; });
  check(pick.state === 'done' && Math.abs(pick.after - pick.before / 1.25) < 1e-9, 'Bram\'s gem-tipped pickaxe makes harvesting 25% faster');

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
  const padRows = await ev(() => [...document.querySelectorAll('#actionPanel .prow b')].map(b => b.textContent));
  check(padRows.some(t => t.startsWith('The Moon')) && !padRows.some(t => /Venus|Mars|Belt/.test(t)), 'only the Moon is on the flight list at first');
  // Up, the scene if it's somewhere new, and down again. (tests/flight.js watches the whole thing)
  const landed = async () => {
    for (let i = 0; i < 100 && await ev(() => !!SC.flight); i++) { await page.waitForTimeout(200); await page.keyboard.press('Escape'); }
    await ev(() => SC.toggleGameMenu(false)); await page.waitForTimeout(500); await closeDialogue();
  };
  await clickRow('The Moon', 'Launch'); await landed();
  check(await ev(() => SC.S.map) === 'moon' && await quest() === 12, 'launching to the Moon (uses Rocket Fuel)');

  // One small step
  await fill({ lunarite: 10 }); await ev(() => game.checkQuest()); await page.waitForTimeout(400); await closeDialogue();
  check(await quest() === 13, 'finishing the Moon quest');

  /* ---------- The inner solar system ---------- */
  const caps = (c) => ev((c) => Object.assign(SC.S.caps, c), c);
  await caps({ lunarite: 400, fuel: 200, methane: 400, titanium: 400, silicon: 400, gold: 400, silver: 400, metal: 800, gem: 400 });
  const talk = async () => {
    const n = await ev(() => SC.map().npc); await tap(n.x, n.y);
    for (let i = 0; i < 250 && !(await dialogueOpen()); i++) await page.waitForTimeout(100);
    await closeDialogue();
  };
  const nearNode = (type) => ev((type) => { const n = game.nodes().find(n => n.type === type); SC.S.player.x = (n.x - 2.5) * 32; SC.S.player.y = (n.y + 0.5) * 32; SC.unstick(); return n; }, type);
  const flyFromHere = async (rowText) => {
    const l = await ev(() => SC.map().lander);
    if (l) { await tap(l.x, l.y); for (let i = 0; i < 120 && !(await ev(() => SC.rt.panelOpen)); i++) { await page.waitForTimeout(100); if (await dialogueOpen()) { await closeDialogue(); await tap(l.x, l.y); } } }      // (somebody walked in front of it)
    else await open(pad);
    await clickRow(rowText, (await ev(() => SC.S.map)) !== 'earth' && rowText === 'The Valley' ? 'Fly home' : 'Launch');
    await landed();
  };

  // Moonbase: L-7's orders, the messages on the big dish, and the Excavator
  await talk();
  check(await ev(() => SC.S.flags.met_l7 && !SC.S.unlocked.includes('excavator')), 'L-7 is still on its posting');
  const go = async id => { const q = await ev(id => { const p = SC.map().props.find(p => p.id === id), s = SC.safeSpot(p.x, p.y + 1); SC.S.player.x = (s.x + 0.5) * 32; SC.S.player.y = (s.y + 0.5) * 32; return { x: p.x, y: p.y }; }, id); await page.waitForTimeout(600); await tap(q.x, q.y); for (let i = 0; i < 100 && !(await dialogueOpen()); i++) await page.waitForTimeout(100); await settle(); };
  await go('cabinets'); await go('bigDish');
  // Turn the dish: three times in the bright part (with the space bar, as you would)
  await ev(() => new Promise(done => { const t0 = Date.now(), f = () => { const o = SC.rt.skill; if (!o || Date.now() - t0 > 40000) return done(); if (!o.over && o.age > 0.2 && Math.abs(o.pos - o.mid) < o.w0 * 0.25) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); setTimeout(f, 8); }; f(); }));
  await page.waitForTimeout(500); await settle(); await ev(() => { const s = SC.map().spawn; SC.S.player.x = (s.x + 0.5) * 32; SC.S.player.y = (s.y + 0.5) * 32; }); await page.waitForTimeout(500); await talk(); await settle();
  check(await ev(() => SC.S.unlocked.includes('excavator')), 'the posting is over, and L-7 hands over the Lunarite Excavator');
  await ev(() => SC.toggleBuildMenu(true)); await page.waitForTimeout(150);
  const moonMenu = await ev(() => [...document.querySelectorAll('#buildMenu .bm-name')].map(e => e.textContent));
  await ev(() => SC.toggleBuildMenu(false));
  check(moonMenu.some(t => t.startsWith('Lunarite Excavator')) && !moonMenu.some(t => t.startsWith('Miner')), 'the build menu on the Moon only offers what can be built there');
  await fill({ metal: 200, lunarite: 50 }); await place('excavator'); await settle();
  check(await quest() === 14 && await ev(() => SC.S.flags.moonbase), 'building an Excavator on the Moon');

  // Under the clouds: research at the Lab back home, then fly to Venus
  await flyFromHere('The Valley');
  check(await ev(() => SC.S.map) === 'earth', 'flying home from the lander');
  await fill({ science: 300, lunarite: 50 });
  await open(lab); await clickRow('Venus Exploration', 'Research'); await closePanel();
  check(await ev(() => SC.researched('venus')), 'researching Venus Exploration at the Lab');
  await fill({ fuel: 40 }); await flyFromHere('Venus');
  check(await ev(() => SC.S.map) === 'venus' && await quest() === 15, 'flying to Venus (burns 40 Rocket Fuel)');

  // Something in the air: Dr. Vega, a Methane Pump by a vent, then a Power Station
  await talk();
  const vent = await nearNode('vent');
  const pumpRule = await ev(() => {
    // Open ground well away from any vent
    const m = SC.map();
    for (let y = 1; y < m.H - 1; y++) for (let x = 1; x < m.W - 1; x++) {
      if (SC.blocked(x, y) || m.nodes.some(n => Math.abs(n.x - x) <= 2 && Math.abs(n.y - y) <= 2)) continue;
      return SC.placeProblem('methanepump', x, y);
    }
    return null;
  });
  check(/methane vent/.test(pumpRule || ''), 'Methane Pumps have to go next to a vent');
  await fill({ metal: 300, lunarite: 100 }); await place('methanepump');
  await fill({ methane: 20 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 16 && await ev(() => SC.S.unlocked.includes('methanestation')), 'pumping Methane on Venus unlocks the Methane Power Station');
  await fill({ metal: 300, gem: 100, lunarite: 100 }); await place('methanestation'); await settle();
  check(await quest() === 17, 'building a Methane Power Station');

  // The red planet
  await ev(() => { SC.S.res.science = 400; SC.S.res.methane = 40; SC.doResearch('mars'); });
  await fill({ fuel: 60 }); await flyFromHere('Mars');
  check(await ev(() => SC.S.map) === 'mars' && await quest() === 18, 'flying from Venus to Mars');
  await talk();
  await fill({ metal: 400, lunarite: 200, methane: 200 }); await nearNode('silica'); await place('smelter');      // (over the river)
  await ev(() => { const s = SC.map().spawn; SC.S.player.x = (s.x + 0.5) * 32; SC.S.player.y = (s.y + 0.5) * 32; }); await place('tidrill');
  await fill({ titanium: 20, silicon: 20 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 19, 'meeting Commander Mara, building a Titanium Drill and a Silicon Extractor');

  // Space machines upgrade in place
  await ev(() => { SC.S.res.science = 500; SC.S.res.titanium = 60; SC.doResearch('spaceMachines'); });
  await fill({ metal: 400, silicon: 80, titanium: 80 });
  const drill = await ev(() => { const b = SC.S.buildings.mars.find(b => b.type === 'tidrill'); return { type: 'tidrill', x: b.x, y: b.y }; });
  await open(drill); await clickRow('Upgrade to Titanium Excavator', 'Upgrade'); await closePanel();
  check(await ev(() => SC.S.buildings.mars.find(b => b.type === 'tidrill').tier) === 1, 'upgrading a Titanium Drill after researching Space Machines');

  // Rocks in space
  await ev(() => { SC.S.res.science = 600; SC.S.res.titanium = 40; SC.S.res.silicon = 40; SC.doResearch('asteroids'); });
  await fill({ fuel: 80 }); await flyFromHere('The Asteroid Belt');
  check(await ev(() => SC.S.map) === 'belt' && await quest() === 20, 'flying to the Asteroid Belt');
  const reach = await ev(() => { const p = SC.playerTile(); return game.nodes().every(n => SC.findPath(p.x, p.y, (x, y) => Math.abs(x - n.x) + Math.abs(y - n.y) === 1) !== null); });
  check(reach, 'every asteroid in the Belt can be walked to');
  check(await ev(() => SC.map().props.some(p => p.sprite === 'campfire')), 'Sol has a camp out in the Belt');
  await talk();
  await fill({ metal: 400, titanium: 100, silicon: 100 }); await place('astminer');
  await fill({ gold: 20, silver: 20 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 21, 'meeting Prospector Sol and mining Gold and Silver');

  // Flying home lands the player in the open beside the launch pad, even if
  // the spawn point has been built over
  await ev(() => { const b = SC.S.buildings.earth; const sp = SC.MAPS.earth.spawn; b.push({ type: 'warehouse', x: sp.x - 1, y: sp.y, acc: 0, tier: 0 }); });
  await flyFromHere('The Valley');
  const home = await ev(() => { const p = SC.playerTile(), pad = SC.S.buildings.earth.find(b => b.type === 'pad');
    return SC.S.map === 'earth' && !SC.blocked(p.x, p.y) && Math.abs(p.x - pad.x) <= 3 && Math.abs(p.y - pad.y) <= 3; });
  check(home, 'flying home lands beside the launch pad, in the open');
  await ev(() => SC.S.buildings.earth.pop());

  // The Wanderer, built at the pad
  await fill({ titanium: 80, silicon: 60, gold: 40, silver: 40, fuel: 80 });
  await open(pad); await clickRow('Build The Wanderer', 'Build'); await page.waitForTimeout(400); await closeDialogue();
  check(await quest() === 22, 'building The Wanderer finishes the inner solar system');

  /* ---------- The outer solar system ---------- */
  await caps({ fuel: 400, hydrogen: 400, helium: 400, ice: 400, meteorite: 400, plasma: 400, science: 99999, metal: 3000, gem: 1000, oil: 400 });
  const research = (id, res) => ev(([id, res]) => { Object.keys(res).forEach(r => { SC.S.res[r] = Math.max(SC.S.res[r] || 0, res[r]); SC.S.seen[r] = true; }); return SC.doResearch(id); }, [id, res]);

  // Fuel Refining upgrades the Chemical Plant in place
  await research('fuelRefining', { science: 800, methane: 100 });
  await fill({ metal: 400, titanium: 60, silicon: 40 });
  const plant = await ev(() => { const b = SC.S.buildings.earth.find(b => b.type === 'chemplant'); return { type: 'chemplant', x: b.x, y: b.y }; });
  await open(plant); await clickRow('Upgrade to Fuel Refinery', 'Upgrade'); await closePanel();
  check(await ev(() => SC.S.buildings.earth.find(b => b.type === 'chemplant').tier) === 1, 'researching Fuel Refining and upgrading a Chemical Plant');

  // Europa
  await research('jupiter', { science: 1000, titanium: 60, gold: 20 });
  await fill({ fuel: 100 }); await flyFromHere('Europa');
  check(await ev(() => SC.S.map) === 'europa' && await quest() === 23, 'flying to Europa');
  await talk();
  await fill({ metal: 800, titanium: 200, silicon: 100, gold: 50 }); await place('icedrill'); await place('skimmer');
  await fill({ ice: 40, hydrogen: 40 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 24, 'meeting Diver Juno, building an Ice Drill and a Gas Skimmer');

  // A Wonder back home boosts production
  await research('wonders', { science: 1200, gold: 40, ice: 40 });
  await flyFromHere('The Valley');
  const gemBefore = await ev(() => SC.prodMult('gem'));
  await fill({ gem: 400, gold: 150, silver: 150, metal: 800 }); await place('preciousWonder'); await settle();
  check(await quest() === 25 && gemBefore === 1 && await ev(() => SC.prodMult('gem')) === 1.5, 'building the Precious Wonder speeds up Gems');

  // Titan: flights further out burn more than Rocket Fuel
  await research('saturn', { science: 1500, hydrogen: 60 });
  await fill({ fuel: 120, hydrogen: 30 });
  const h0 = await ev(() => SC.have('hydrogen'));
  await flyFromHere('Titan');
  check(await ev(() => SC.S.map) === 'titan' && await quest() === 26 && h0 - await ev(() => SC.have('hydrogen')) >= 25, 'flying to Titan burns Hydrogen as well as Rocket Fuel');
  await talk();
  await fill({ metal: 1500, titanium: 300, hydrogen: 100, silicon: 200, ice: 100 }); await place('heliumcollector'); await place('crusher');
  await fill({ helium: 40, meteorite: 30 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 27 && await ev(() => SC.S.unlocked.includes('techWonder') && SC.S.unlocked.includes('energyWonder')), 'meeting Professor Hale unlocks two more Wonders');

  await flyFromHere('The Valley');
  await fill({ silicon: 300, gold: 150, ice: 150, metal: 1000 }); await place('techWonder');
  await fill({ helium: 200, titanium: 300, meteorite: 100, metal: 1200 }); await place('energyWonder'); await settle();
  check(await quest() === 28, 'building the Tech and Energetic Wonders');

  // The Sol Center
  await research('sol', { science: 2500, helium: 60, meteorite: 30 });
  await fill({ fuel: 150, hydrogen: 60, helium: 30 }); await flyFromHere('The Sol Center');
  check(await ev(() => SC.S.map) === 'sol' && await quest() === 29, 'flying to the Sol Center');
  await talk();
  await fill({ metal: 1500, titanium: 300, helium: 100, silicon: 200 }); await place('heater');
  await fill({ plasma: 20 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 30, 'meeting Keeper Helios and making Plasma');

  // The Dyson Assembly grows as segments are added
  const dy = await place('dyson'); await settle();
  await open(dy);
  for (let i = 0; i < 10; i++) { await fill({ titanium: 40, silicon: 30, gold: 10, ice: 20, plasma: 4 }); await clickRow('Add a segment', 'Add'); }
  await page.waitForTimeout(300); await closeDialogue();
  check(await quest() === 31 && await ev(() => SC.dyson().tier) === 1 && await ev(() => SC.tier(SC.dyson()).produce.energy) === 40, 'ten segments complete the Dyson Ring, which makes Energy');
  await closePanel();
  await ev(() => { const d = SC.dyson(); d.segments = 24; });
  await open(dy); await fill({ titanium: 40, silicon: 30, gold: 10, ice: 20, plasma: 4 }); await clickRow('Add a segment', 'Add');
  await page.waitForTimeout(400); await closeDialogue();
  check(await quest() === 32 && await ev(() => SC.dyson().tier) === 2 && await ev(() => SC.S.flags.dysonSphere), 'the Dyson Sphere finishes the outer solar system');
  await closePanel();

  /* ---------- Interstellar ---------- */
  await caps({ antimatter: 400, exotic: 600, titanium: 3000, meteorite: 1000, silicon: 1000, gold: 1000, silver: 1000, helium: 1000, plasma: 400, metal: 9000 });
  // Antimatter at the Sol Center
  await ev(() => { SC.S.res.science = 3000; SC.S.res.plasma = 40; });
  await open(dy);
  const labHere = await ev(() => !!SC.S.buildings.sol.find(b => b.type === 'lab'));
  await closePanel();
  check(!labHere && await research('antimatter', { science: 3000, plasma: 40 }) && await ev(() => SC.S.unlocked.includes('amdrive')), 'researching Antimatter unlocks the Antimatter Drive');
  await fill({ metal: 2000, titanium: 400, meteorite: 100 }); await place('amdrive');
  await fill({ antimatter: 20 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 33, 'building an Antimatter Drive and storing Antimatter');

  // The Star Forge builds the starship part by part
  await research('starForge', { science: 3500, antimatter: 20 });
  await fill({ metal: 3000, titanium: 600, meteorite: 200, plasma: 60 });
  const forge = await place('starforge'); await settle();
  check(await quest() === 34, 'researching and building the Star Forge');
  await open(forge);
  const PARTS = [['Hull', { titanium: 400, meteorite: 120 }], ['Shields', { silicon: 300, gold: 150, plasma: 40 }],
    ['Antimatter Engine', { antimatter: 40, helium: 200, titanium: 200 }], ['Star Charts', { silicon: 200, silver: 200, science: 1500 }]];
  for (const [name, cost] of PARTS) { await fill(cost); await clickRow(name, 'Forge'); await page.waitForTimeout(150); }
  await page.waitForTimeout(300); await closeDialogue(); await closePanel();
  check(await quest() === 35 && await ev(() => SC.S.flags.starship), 'forging all four parts of the starship');

  // Proxima b: first contact and a Beacon
  await research('proxima', { science: 4000, antimatter: 30 });
  await fill({ antimatter: 40 }); await flyFromHere('Proxima b');
  check(await ev(() => SC.S.map) === 'proxima' && await quest() === 36, 'flying to Proxima b burns Antimatter');
  // An alien city: streets, houses, a plaza, and citizens who wander and chat
  const city = await ev(() => {
    const m = SC.map(), p = SC.playerTile();
    const streets = []; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) if (m.tiles[y][x] === 12 && !SC.entityAt(x, y)) streets.push([x, y]);
    const reach = (gx, gy) => SC.findPath(p.x, p.y, (x, y) => Math.abs(x - gx) + Math.abs(y - gy) <= 1) !== null;
    return { W: m.W, houses: m.props.filter(q => q.tall && /^o_/.test(q.sprite)).length, plaza: m.props.some(q => q.id === 'plaza'), citizens: m.npcs.filter(n => n.life).length,
      streetsReachable: streets.filter((s, i) => i % 7 === 0).every(s => reach(s[0], s[1])), nodesReachable: m.nodes.every(n => reach(n.x, n.y)) };
  });
  check(city.W > 200 && city.houses >= 20 && city.plaza && city.citizens >= 12, 'Proxima b is much bigger, with the city of Ool-Kanar: houses, a plaza and citizens (' + city.houses + ' houses, ' + city.citizens + ' citizens)');
  check(city.streetsReachable && city.nodesReachable, 'every street and everything to harvest in and around the city can be walked to');
  const before = await ev(() => SC.folk().map(n => n.x + ',' + n.y).join(' '));
  await page.waitForTimeout(4000);
  check(before !== await ev(() => SC.folk().map(n => n.x + ',' + n.y).join(' ')), 'citizens go about their day');
  const chat = await ev(() => { const c = SC.folk().find(n => !n.quests && !n.trades && !n.intro); SC.talkTo(c); return SC.dialogue.who === c.name && SC.dialogue.open; });
  await closeDialogue();
  check(chat, 'a passing citizen stops for a chat');
  await talk();
  await fill({ metal: 2000, titanium: 300, antimatter: 20 }); await place('extractor');
  await fill({ exotic: 20 }); await ev(() => game.checkQuest()); await settle();
  check(await quest() === 37, 'meeting Envoy Ooli and harvesting Exotic Matter');
  const tiBefore = await ev(() => SC.prodMult('titanium'));
  await fill({ metal: 2000, exotic: 40, antimatter: 20 }); await place('beaconProxima'); await settle();
  check(await quest() === 38 && tiBefore === 1 && await ev(() => SC.prodMult('titanium')) === 1.5, 'the Alpha Centauri Beacon boosts Titanium everywhere');

  // Barnard's Star and Sirius
  await research('barnard', { science: 5000, exotic: 40 });
  await fill({ antimatter: 60 }); await flyFromHere('Barnard\'s World');
  await talk(); await fill({ metal: 3000, exotic: 60, antimatter: 30 }); await place('beaconBarnard'); await settle();
  check(await quest() === 39, 'claiming Barnard\'s Star');
  await research('sirius', { science: 6000, exotic: 60 });
  await fill({ antimatter: 100 }); await flyFromHere('Sirius Prime');
  await talk(); await fill({ metal: 3000, exotic: 80, antimatter: 40 }); await place('beaconSirius'); await settle();
  check(await quest() === 40 && await ev(() => SC.S.unlocked.includes('stargate')) && await ev(() => SC.prodMult('science')) === 3, 'claiming Sirius unlocks the Stargate (and Science stacks with the Tech Wonder)');

  // The Stargate at the Sol Center
  await fill({ antimatter: 100 }); await flyFromHere('The Sol Center');
  await fill({ exotic: 200, antimatter: 100, meteorite: 300, titanium: 1000 }); await place('stargate');
  await page.waitForTimeout(400); await closeDialogue();
  check(await quest() === 41 && await ev(() => SC.S.flags.stargate), 'building the Stargate finishes the interstellar chapter');
  await closePanel();

  /* ---------- The galaxy ---------- */
  await caps({ exotic: 2000, antimatter: 2000, metal: 20000, science: 99999, fuel: 2000, gold: 2000, silver: 2000, plasma: 2000, silicon: 2000, titanium: 3000, meteorite: 2000, hydrogen: 2000, helium: 2000 });
  await fill({ exotic: 30 }); await flyFromHere('The Galactic Hub');
  check(await ev(() => SC.S.map) === 'hub' && await ev(() => SC.map().npcs.filter(n => n.faction).length === 5 && SC.map().npcs.length > 35), 'flying through the Stargate to the Galactic Hub, home to five envoys and a crowd');
  const talkTo = async (id) => {
    const n = await ev((id) => SC.map().npcs.find(n => n.id === id), id); await tap(n.x, n.y);
    for (let i = 0; i < 250 && !(await dialogueOpen()) && !(await ev(() => SC.rt.panelOpen)); i++) await page.waitForTimeout(100);
    await closeDialogue();
  };
  await talkTo('nyx'); await settle();
  check(await quest() === 42, 'meeting Gatekeeper Nyx');

  // Tribute builds reputation; Friendly and Allied grant their effects
  const metalMult = await ev(() => SC.prodMult('metal'));
  await talkTo('kitrinos');                 // introduction, then the faction panel opens by itself
  for (let i = 0; i < 20 && !(await ev(() => SC.rt.panelOpen)); i++) await page.waitForTimeout(100);
  check(await ev(() => SC.rt.panelOpen && document.querySelector('#actionPanel h3').textContent) === 'Kitrinos Corporation', 'an envoy\'s introduction opens their tribute panel');
  for (let i = 0; i < 3; i++) { await fill({ metal: 3000 }); await clickRow('An investment of Metal', 'Offer'); }
  check(await ev(() => SC.standing('kitrinos')) === 1 && await ev(() => SC.prodMult('metal')) === metalMult * 3, 'three tributes make the Kitrinos Corporation Friendly, tripling Metal');
  const capBefore = await ev(() => SC.cap('gold'));
  for (let i = 0; i < 3; i++) { await fill({ metal: 3000 }); await clickRow('An investment of Metal', 'Offer'); }
  check(await ev(() => SC.standing('kitrinos')) === 2 && await ev(() => SC.cap('gold')) === capBefore * 5, 'Allied with the Kitrinos Corporation: ten times the storage (it was double when they were Friendly)');
  await closePanel(); await closeDialogue();
  // Two more alliances, through the API
  await ev(() => { ['moviton', 'hyacinite'].forEach(id => { SC.S.flags['met_' + id] = true; }); });
  for (const [id, cost] of [['moviton', { antimatter: 25 }], ['hyacinite', { exotic: 30 }]]) {
    for (let i = 0; i < 3; i++) await ev(([id, cost]) => { Object.keys(cost).forEach(r => SC.S.res[r] = Math.max(SC.S.res[r], cost[r])); SC.payTribute(id, 2); }, [id, cost]);
    await closeDialogue();
  }
  await settle();
  check(await quest() === 44 && await ev(() => SC.S.flags.allied3), 'becoming Allied with three factions');
  const coreCost = await ev(() => SC.travelCost('core'));
  check(coreCost.exotic === 50 && coreCost.antimatter === 50, 'the Moviton alliance halves flight costs');

  // The Overlord, Dark Matter and rebirth
  await fill({ exotic: 50, antimatter: 50 }); await flyFromHere('The Galactic Core');
  await talk(); await page.waitForTimeout(400); await closeDialogue();
  check(await quest() === 45 && await ev(() => document.querySelector('#actionPanel h3').textContent) === 'The end of the journey', 'meeting the Overlord ends the journey');
  await page.click('#actionPanel button:has-text("Talk to the Overlord")'); await page.waitForTimeout(200);
  const dm = await ev(() => SC.darkMatterPreview());
  check(dm >= 40, 'a full run earns a good amount of Dark Matter (' + dm + ')');
  page.once('dialog', d => d.accept());
  await clickRow('Begin a new life', 'Ascend'); await page.waitForTimeout(1500);
  const reborn = await ev(() => { const s = SC.S; return { quest: s.quest, map: s.map, dm: s.meta.darkMatter, lives: s.meta.rebirths, buildings: s.buildings.earth.length, metal: s.res.metal || 0, step: SC.currentQuest().title }; });
  await closeDialogue();
  check(reborn.map === 'office' && reborn.step === 'Clock in', 'ascending wakes you up back at your desk in the office');
  await ev(() => SC.skipPrologue()); await page.waitForTimeout(1300); await closeDialogue();
  check(reborn.quest === 0 && reborn.dm === dm && reborn.lives === 1 && reborn.buildings === 0 && reborn.metal === 0, 'ascending starts a new life and keeps the Dark Matter');
  check(await ev(() => SC.prodMult('metal')) === 1 + dm / 100, 'unspent Dark Matter boosts production');
  // Gifts carry into the next life
  await ev(() => { SC.S.meta.darkMatter = 200; SC.buyUpgrade('headStart'); SC.buyUpgrade('vaults'); SC.buyUpgrade('strongArms'); });
  check(await ev(() => SC.harvestYield()) === 2, 'the Overlord\'s Grip doubles hand harvests');
  await ev(() => { SC.S.meta.rebirths++; SC.resetState(true); SC.ui.dirtyResources = SC.ui.dirtyQuest = SC.ui.dirtyBuild = true; });
  const perks = await ev(() => ({ cap: SC.cap('metal'), metal: SC.S.res.metal, miner: SC.S.unlocked.includes('lab'), dm: SC.S.meta.darkMatter }));
  check(perks.cap === 200 && perks.metal === 50 && perks.miner && perks.dm === 200 - 15 - 25 - 10, 'Head Start and Vaults shape the next life');
  await ev(() => SC.save());

  // Offline progress uses the same production rules
  const offline = await ev(() => {
    SC.S.buildings.earth.push({ type: 'miner', x: 26, y: 18, acc: 0, tier: 0 });
    SC.S.res.metal = 0; SC.S.savedAt = Date.now() - 60000;
    SC.applyOfflineProgress(); return SC.have('metal') > 0;
  });
  check(offline, 'machines keep producing while the game is closed');

  // Save and reload
  await ev(() => SC.save());
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  check(await quest() === 0 && await ev(() => SC.S.meta.rebirths) === 2 && await ev(() => SC.S.meta.upgrades.vaults) === 1 && await ev(() => SC.cap('metal')) === 200, 'a new life (Dark Matter and gifts) survives a reload');

  // An old spike save migrates into the current format
  await ev(() => {
    window.removeEventListener('beforeunload', SC.save);
    localStorage.clear();
    localStorage.setItem('spaceCompanyRpgSpike.v2', JSON.stringify({ v: 1, map: 'earth', player: { x: 750, y: 600, dir: 'down' }, res: { metal: 42 }, seen: { metal: true },
      xp: 3, level: 2, quest: 6, flags: { talked: true, rocketry: true }, unlocked: ['miner', 'lumber', 'gemdrill', 'lab', 'pad'], unseenUnlocks: [],
      buildings: { earth: [{ type: 'miner', x: 26, y: 18, acc: 0 }], moon: [] }, nodes: { earth: [], moon: [] }, rocket: false, time: 10, savedAt: Date.now() }));
  });
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  const mig = await ev(() => { const s = game.state(), E = SC.data.maps.earth, sh = { x: E.shift.x + E.moved.x, y: E.shift.y + E.moved.y }; return { v: s.v === SC.SAVE_VERSION ? 'ok' : s.v, metal: s.res.metal, quest: s.quest, nodes: s.nodes.earth.length, expect: SC.MAPS.earth.nodes.length, tier: s.buildings.earth[0].tier, wh: s.unlocked.indexOf('warehouse') !== -1,
    moved: s.buildings.earth[0].x === 26 + sh.x && s.buildings.earth[0].y === 18 + sh.y, skip: s.flags.prologueDone && s.map === 'earth' }; });
  check(mig.moved && mig.skip, 'old saves keep their buildings in place on the bigger map, and skip the office');
  check(mig.v === 'ok' && mig.metal >= 42 && mig.quest === 5 && mig.nodes === mig.expect && mig.tier === 0 && !mig.wh, 'an old spike save is migrated into the Earth chapter (and the Warehouse waits for Mo\'s shelves)');

  // A save from the end of the Earth chapter (version 4, quest 13 was the old ending) carries on
  await ev(() => {
    SC.save(); window.removeEventListener('beforeunload', SC.save); const s = JSON.parse(localStorage.getItem('spaceCompanyRpg')); s.v = 4; s.quest = 13; s.map = 'moon'; s.flags = { talked: true, launched: true };
    delete s.buildings.venus; delete s.nodes.mars; delete s.nodes.hub;
    localStorage.clear(); localStorage.setItem('spaceCompanyRpg', JSON.stringify(s));
  });
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  const mig4 = await ev(() => { const s = game.state(); return s.v === SC.SAVE_VERSION && s.quest === 13 && s.flags.visited_moon && Array.isArray(s.buildings.venus) && Array.isArray(s.nodes.hub) && s.nodes.mars.length === SC.MAPS.mars.nodes.length && SC.currentQuest().title === 'Moonbase'; });
  check(mig4, 'a finished Earth chapter save carries on into the inner solar system');

  // A save from before the cities (version 10): a building on Proxima b moves with the bigger map
  await ev(() => {
    SC.save(); window.removeEventListener('beforeunload', SC.save);
    const s = JSON.parse(localStorage.getItem('spaceCompanyRpg')); s.v = 10; s.buildings.proxima = [{ type: 'extractor', x: 30, y: 20, acc: 0, tier: 0 }];
    localStorage.clear(); localStorage.setItem('spaceCompanyRpg', JSON.stringify(s));
  });
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  const moved = await ev(() => { const b = SC.S.buildings.proxima[0], o = SC.data.mapShiftFor('proxima', 1.4), n = SC.data.maps.proxima.shift, w = SC.data.worlds.proxima.moved; return Math.hypot(b.x - (30 + n.x - o.x + w.x), b.y - (20 + n.y - o.y + w.y)) < 6 && SC.S.v === SC.SAVE_VERSION; });
  check(moved, 'buildings on the alien worlds move with them when they grow');

  // A save from before the hand-made towns (version 12): a machine where Hartley's market now has a stall,
  // and the player standing inside Ool-Kanar's palace, both end up somewhere safe
  const stall = await ev(() => SC.MAPS.earth.props.find(p => /^stall_/.test(p.sprite)));
  const palace = await ev(() => SC.MAPS.proxima.props.find(p => p.id === 'palace'));
  await ev(([stall, palace]) => {
    SC.save(); window.removeEventListener('beforeunload', SC.save);
    const s = JSON.parse(localStorage.getItem('spaceCompanyRpg')); s.v = 12; s.map = 'proxima'; s.player = { x: (palace.x + 1.5) * 32, y: (palace.y - 1 + 0.5) * 32, dir: 'down' };
    s.buildings.earth = [{ type: 'miner', x: stall.x + 1, y: stall.y, acc: 0, tier: 0 }];
    localStorage.clear(); localStorage.setItem('spaceCompanyRpg', JSON.stringify(s));
  }, [stall, palace]);
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  const safe = await ev(() => {
    const b = SC.S.buildings.earth[0], m = SC.MAPS.earth, p = SC.playerTile();
    const clear = SC.footprint(b.type, b.x, b.y).every(t => SC.walkableTile(m.tiles[t.y][t.x]) && !m.props.some(q => !q.pass && q.kind !== 'rug' && t.x >= q.x && t.x < q.x + q.footprint[0] && t.y <= q.y && t.y > q.y - q.footprint[1]));
    return { clear, standing: SC.S.map === 'proxima' && !SC.blocked(p.x, p.y), v: SC.S.v === SC.SAVE_VERSION };
  });
  check(safe.clear && safe.standing && safe.v, 'after the towns were rebuilt, old machines and players inside them are moved somewhere safe');

  // A save from before the big valley (version 13): machines go with the landing site, any that would be
  // outside the fence are brought inside, and a lost cat is lost somewhere sensible again
  await ev(() => {
    SC.save(); window.removeEventListener('beforeunload', SC.save);
    const s = JSON.parse(localStorage.getItem('spaceCompanyRpg')); s.v = 13; s.map = 'earth'; s.player = { x: 46.5 * 32, y: 38.5 * 32, dir: 'down' };
    s.buildings.earth = [{ type: 'miner', x: 52, y: 41, acc: 0, tier: 1 }]; for (let y = 4; y < 68; y += 8) for (let x = 3; x < 92; x += 8) s.buildings.earth.push({ type: (x + y) % 3 ? 'lumber' : 'warehouse', x, y, acc: 0, tier: 0 });
    s.found.earth = { 3: true }; s.side.biscuit = 'active'; s.sideData.biscuit = { item: { x: 5, y: 5 } }; delete s.flags.sq_biscuit;
    localStorage.clear(); localStorage.setItem('spaceCompanyRpg', JSON.stringify(s));
  });
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1000);
  const big = await ev(() => {
    const m = SC.MAPS.earth, s = m.site, bs = SC.S.buildings.earth, used = {}, p = SC.playerTile(); let bad = 0, clash = 0;
    bs.forEach(b => SC.footprint(b.type, b.x, b.y).forEach(t => { const k = t.x + ',' + t.y; if (used[k]) clash++; used[k] = 1;
      if (t.x < s[0] || t.x > s[2] || t.y < s[1] || t.y > s[3] || !SC.walkableTile(m.tiles[t.y][t.x]) || m.props.some(q => !q.pass && q.kind !== 'rug' && t.x >= q.x && t.x < q.x + q.footprint[0] && t.y <= q.y && t.y > q.y - q.footprint[1])) bad++; }));
    const cat = m.props.find(q => q.questId === 'biscuit');
    return { n: bs.length, bad, clash, first: bs[0].x === 52 + SC.data.maps.earth.moved.x && bs[0].y === 41 + SC.data.maps.earth.moved.y, player: SC.S.map === 'earth' && !SC.blocked(p.x, p.y), found: !SC.S.found.earth, cat: !!cat && cat.x === 28, nodes: SC.S.nodes.earth.length === m.nodes.length, v: SC.S.v === SC.SAVE_VERSION };
  });
  check(big.n > 90 && !big.bad && !big.clash && big.first && big.player && big.found && big.cat && big.nodes && big.v, 'an older save moves all ' + big.n + ' of its machines inside the new launch site' + (big.bad || big.clash ? ': ' + JSON.stringify(big) : ''));

  // Wood being used and topped up at the same time still counts as a full store,
  // so raising the storage limit is possible (it used to hover at 49.9 for ever)
  const fullStore = await ev(() => {
    const S = SC.S, keep = JSON.stringify({ b: S.buildings.earth, res: S.res, caps: S.caps });
    // (built mills first, burner last: the order that used to leave it short)
    S.buildings.earth = [{ type: 'lumber', x: 3, y: 1, tier: 0, acc: 0 }, { type: 'lumber', x: 5, y: 1, tier: 0, acc: 0 }, { type: 'lumber', x: 7, y: 1, tier: 0, acc: 0 }, { type: 'woodburner', x: 1, y: 1, tier: 0, acc: 0 }];
    S.caps.wood = 50; S.res.wood = 49; S.res.metal = 50;
    for (let i = 0; i < 300; i++) SC.produce(1 / 60, true);
    const out = { wood: SC.have('wood'), shown: SC.util.fmt(SC.have('wood')), afford: SC.canAfford(SC.storageUpgradeCost('wood')) };
    const k = JSON.parse(keep); S.buildings.earth = k.b; S.res = Object.assign(S.res, k.res); S.caps = Object.assign(S.caps, k.caps);
    return out;
  });
  check(fullStore.shown === '50' && fullStore.afford, 'a store that machines are emptying and refilling still counts as full (' + fullStore.wood.toFixed(3) + ' Wood, shown as ' + fullStore.shown + ')');

  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(failures ? failures + ' check(s) failed' : 'All checks passed');
  process.exit(failures ? 1 : 0);
})();
