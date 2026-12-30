#!/usr/bin/env node
/*
 * Takes screenshots of the running game: node tools/shots.js <outdir> [name ...]
 *   DPR=2 VIEW=phone node tools/shots.js out market night
 * Every shot is a map, a tile to stand on, a time of day (0 noon, .5 midnight) and,
 * for some, a few machines placed around you.
 */
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + (process.env.GAME || ROOT + '/index.html') + '?play&weather=';
const SHOTS = {
  apartment: { map: 'apartment', x: 6, y: 5 }, station: { map: 'station', x: 11, y: 7 }, office: { map: 'office', x: 8, y: 7 },
  market: { map: 'earth', x: 59, y: 50 }, night: { map: 'earth', x: 59, y: 50, t: 0.5 }, dusk: { map: 'earth', x: 59, y: 50, t: 0.33 },
  pub: { map: 'pub', x: 9, y: 8 },
  hall: { map: 'earth', x: 69, y: 21 }, harbour: { map: 'earth', x: 40, y: 66 }, green: { map: 'earth', x: 46, y: 25 }, middle: { map: 'earth', x: 62, y: 37 }, pier: { map: 'earth', x: 62, y: 84 }, gate: { map: 'earth', x: 143, y: 92 }, crossroads: { map: 'earth', x: 136, y: 61 },
  light: { map: 'earth', x: 92, y: 86 }, farm: { map: 'earth', machines: ['miner', 'lumber', 'gemdrill', 'woodburner', 'engine', 'solar', 'battery', 'lab', 'warehouse', 'chemplant', 'pad'] },
  farmnight: { map: 'earth', t: 0.5, machines: ['miner', 'lumber', 'gemdrill', 'woodburner', 'engine', 'solar', 'battery', 'lab', 'warehouse', 'chemplant', 'pad'] },
  rain: { map: 'earth', x: 62, y: 37, weather: 'rain' },
  moon: { map: 'moon', machines: ['excavator'] }, venus: { map: 'venus', machines: ['methanestation'] }, mars: { map: 'mars', machines: ['tidrill', 'smelter'] },
  belt: { map: 'belt', machines: ['astminer'] }, europa: { map: 'europa', machines: ['icedrill', 'skimmer'] }, titan: { map: 'titan', machines: ['heliumcollector', 'crusher'] },
  sol: { map: 'sol', machines: ['heater', 'dyson', 'amdrive', 'starforge', 'stargate'] },
  proxima: { map: 'proxima' }, ooliMarket: { map: 'proxima', x: 85, y: 43 }, ooliRim: { map: 'proxima', x: 63, y: 32 }, ooliBridge: { map: 'proxima', x: 60, y: 51 },
  barnard: { map: 'barnard' }, sirius: { map: 'sirius' }, hub: { map: 'hub' }, core: { map: 'core' }
};
module.exports = { SHOTS, URL };
async function setup(page, s) {
  return page.evaluate((s) => {
    const S = SC.S; if (SC.inPrologue && SC.inPrologue() && !/apartment|station|office/.test(s.map)) { S.flags.prologueDone = true; S.flags.woke = true; S.prologue = 99; }
    S.flags.greeted = true; S.flags.inBed = false; S.flags.aAlarm = !!s.lit;
    S.quest = Math.max(S.quest, 1); S.map = s.map;
    const m = SC.MAPS[s.map];
    if (s.machines) { let i = 0; S.buildings[s.map] = []; const sp = m.spawn;
      for (const type of s.machines) { let done = false;
        for (let r = 2; r < 12 && !done; r++) for (let dy = -r; dy <= r && !done; dy++) for (let dx = -r; dx <= r && !done; dx++) {
          const x = sp.x + dx, y = sp.y + dy; if (Math.abs(dx) < 2 && Math.abs(dy) < 3) continue;
          if (Math.abs(dy) > 5) continue;
          if (SC.canPlace(type, x, y)) { S.buildings[s.map].push({ type, x, y, tier: 0 }); done = true; } } } }
    const x = s.x === undefined ? m.spawn.x : s.x, y = s.y === undefined ? m.spawn.y : s.y;
    S.player.x = (x + .5) * 32; S.player.y = (y + .5) * 32; S.player.dir = 'down';
    if (/room/.test(SC.data.maps[s.map].generator)) S.quest = 0;
    S.time = (s.t || 0.02) * 240 + 240 * 10;
    SC.ui.dirtyQuest = true; SC.dialogue.queue = []; SC.dialogue.open = false; SC.dialogue.onDone = null;
    document.getElementById('dialogue').classList.remove('open');
  }, s);
}
module.exports.setup = setup;
if (require.main === module) (async () => {
  const [out, ...names] = process.argv.slice(2);
  const phone = process.env.VIEW === 'phone', dpr = +(process.env.DPR || 2);
  const browser = await chromium.launch();
  const todo = names.length ? names : Object.keys(SHOTS);
  const one = async (n) => {
    const s = SHOTS[n]; if (!s) { console.error('no shot', n); return; }
    const page = await browser.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: dpr });
    page.on('pageerror', e => console.log(n, 'ERR', e.message)); page.on('console', m => m.type() === 'error' && !/fonts/.test(m.text()) && !/ERR_/.test(m.text()) && console.log(n, m.text()));
    await page.goto(URL + (s.weather || 'clear'), { waitUntil: 'load' }); await page.waitForTimeout(900);
    await setup(page, s);
    if (!process.env.HUD) await page.addStyleTag({ content: '.hud{display:none!important}' });
    await page.waitForTimeout(+(process.env.WAIT || 1500));
    await page.screenshot({ path: path.join(out, n + '.png') }); await page.close();
  };
  // A few pages at a time: rendering is on the CPU here
  await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await one(todo.shift()); }));
  await browser.close();
})();
