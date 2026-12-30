#!/usr/bin/env node
/* The title screen: starting, carrying on, starting again without losing anything, and getting out of the way:  node tests/title.js [folder for pictures] */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium, devices } = require('playwright'), root = path.resolve(__dirname, '..'), pics = process.argv[2];
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' }, KEY = 'spaceCompanyRpg', BACKUP = KEY + '.backup'; let failures = 0, newer = null, slow = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) failures++; }, wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const server = http.createServer(async (q, r) => {
    const f = q.url.split('?')[0].replace(/\/$/, '/index.html'); let body; try { body = fs.readFileSync(path.join(root, path.normalize(f))); } catch (e) { r.writeHead(404); return r.end(); }
    if (f === '/index.html' && newer && q.url.includes('v=' + newer)) body = String(body).replace(/data-version="\w*"/, 'data-version="' + newer + '"');
    if (f === '/version.json' && newer) body = JSON.stringify({ version: newer });
    if (slow && f === '/js/data/maps.js') await wait(slow);
    r.writeHead(200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(body);
  }).listen(0, '127.0.0.1'); await new Promise(r => server.once('listening', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), errors = [];
  const open = async (o = {}) => { const ctx = await browser.newContext(o), p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(e.message)); return p; };
  const ready = p => p.waitForFunction(() => window.SC && SC.render && document.documentElement.classList.contains('ready')), go = async (p, u = url) => { await p.goto(u); await ready(p); await p.waitForTimeout(150); };
  const menu = p => p.evaluate(() => [...document.querySelectorAll('#title .title-menu button')].map(b => b.textContent)), up = p => p.evaluate(() => !!SC.onTitle), playing = p => p.waitForFunction(() => !SC.onTitle && !document.getElementById('title')), raw = (p, k = KEY) => p.evaluate(k => localStorage.getItem(k), k);
  // A game well under way, with machines, last played a minute ago
  const save = (p, map = 'earth') => p.evaluate(([map, KEY]) => { const S = SC.S; Object.assign(S.flags, { inBed: false, prologueDone: true, woke: true, greeted: true, talked: true }); S.prologue = SC.data.prologue.length; S.quest = 4; S.level = 7; S.map = map; const s = SC.MAPS.earth.spawn; S.player.x = (s.x + .5) * 32; S.player.y = (s.y + 2.5) * 32; S.res.wood = 12; S.seen.wood = S.seen.metal = true; S.buildings.earth = [{ type: 'miner', x: s.x + 6, y: s.y + 4, tier: 0 }]; S.savedAt = Date.now() - 60000; const t = JSON.stringify(S); SC.save = () => {}; window.removeEventListener('beforeunload', SC.save); addEventListener('beforeunload', () => localStorage.setItem(KEY, t)); localStorage.setItem(KEY, t); }, [map, KEY]);
  const saved = async (o, map) => { const p = await open(o); await go(p, url + '?play'); await save(p, map); await go(p); return p; };

  const newPlayer = async () => {
    const p = await open(); await go(p); check(await up(p) && (await menu(p)).join() === 'Start game', 'a new player sees one button: ' + (await menu(p)).join(', '));
    check(await p.evaluate(() => getComputedStyle(document.getElementById('quest')).visibility) === 'hidden', 'and none of the game\'s own panels');
    const t = await p.evaluate(() => SC.S.time); await p.keyboard.press('KeyE'); await p.keyboard.press('KeyB'); await p.waitForTimeout(5600); check(await p.evaluate(() => SC.S.time) === t && !await raw(p) && await p.evaluate(() => !SC.dialogue.open && !SC.rt.keys.KeyE), 'nothing happens, and nothing is saved, while it\'s up');
    await p.reload(); await ready(p); check(!await raw(p) && (await menu(p)).join() === 'Start game', 'nor when you leave from it');
    await p.keyboard.press('Tab'); check(await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return e.closest('#title') && e.textContent === 'Start game' && s.outlineStyle === 'solid' && parseFloat(s.outlineWidth) >= 2; }), 'Tab reaches the button first, and you can see it has');
    await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Enter'); await playing(p); await p.waitForTimeout(800); check(await p.evaluate(() => SC.S.map === 'apartment' && SC.S.flags.woke && SC.dialogue.open), 'Enter starts, asleep in the flat on a Monday');
    await p.waitForTimeout(5200); check(JSON.parse(await raw(p)).v === await p.evaluate(() => SC.SAVE_VERSION) && !await raw(p, BACKUP), 'and now it\'s saved');
    await p.reload(); await ready(p); check((await menu(p))[0] === 'Continue' && /^Still in bed/.test(await p.textContent('.title-where')), 'next time: Continue. ' + await p.textContent('.title-where')); await p.context().close();
  };

  const carryOn = async () => {
    const p = await saved(), was = await raw(p); check((await menu(p)).join() === 'Continue,New game', 'with a save, Continue comes first'); check(/^Level 7, in the valley\./.test(await p.textContent('.title-where')), await p.textContent('.title-where'));
    await p.waitForTimeout(1500); check(await raw(p) === was, 'the save isn\'t touched on the title');
    await p.click('text=Continue'); await playing(p); const metal = await p.evaluate(() => SC.S.res.metal || 0), wood = await p.evaluate(() => SC.S.res.wood);
    const q = await saved(); await go(q, url + '?play'); const straight = await q.evaluate(() => SC.S.res.metal || 0); check(metal > 5 && Math.abs(metal - straight) < 3 && wood === 12, 'time away counts just as it does without a title (' + metal.toFixed(1) + ' and ' + straight.toFixed(1) + ' metal)'); await p.context().close(); await q.context().close();
  };

  const again = async () => {
    const p = await saved(), was = await raw(p); await p.dblclick('text=New game'); await p.waitForTimeout(1500); check(await up(p) && await raw(p) === was, 'clicking New game twice in a hurry loses nothing');
    if ((await menu(p))[0] === 'Continue') await p.click('text=New game'); check(/beginning/.test(await p.textContent('.asking')) && await p.evaluate(() => document.activeElement.textContent) === 'Keep my game', 'it asks first, with the safe answer ready');
    await p.keyboard.press('Escape'); check((await menu(p))[0] === 'Continue' && await raw(p) === was, 'and no means no');
    await p.click('text=New game'); await p.waitForTimeout(600); await p.click('button:text("Start again")'); await playing(p); await p.waitForTimeout(700); check(await p.evaluate(() => SC.S.map === 'apartment' && SC.S.level === 1 && !SC.S.res.wood) && await raw(p, BACKUP) === was, 'yes starts from the beginning, and keeps a copy of the old game'); await p.context().close();
    // A game being moved here from the old address: nothing starts until it's unpacked
    const m = await saved(); await m.evaluate(() => { SC.moving = true; }); await m.keyboard.press('Enter'); await m.click('text=Continue'); await m.waitForTimeout(1500); const held = await up(m); await m.evaluate(() => { SC.moving = false; }); await playing(m); check(held, 'nothing starts while a game is being moved'); await m.context().close();
    // A save this version can't read isn't thrown away either
    const o = await open(); await o.addInitScript(k => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 999, map: 'earth', level: 40 })); }, KEY); await go(o); check((await menu(o)).join() === 'Start game', 'a save from a newer version isn\'t offered'); await o.click('text=Start game'); await playing(o); check(/999/.test(await raw(o, BACKUP)), 'but it is kept'); await o.context().close();
  };

  const touching = async () => {
    const p = await saved({ ...devices['iPhone 13'] }), at = () => p.evaluate(() => [SC.S.player.x, SC.S.player.y, SC.rt.path, SC.rt.follow, SC.S.map].join()), was = await at(); await p.tap('text=Continue'); await playing(p); await p.waitForTimeout(700); check(await at() === was, 'the tap that starts the game doesn\'t walk you anywhere');
    check(await p.evaluate(() => { const s = SC.audio(); return s && s.ctx.state; }) === 'running', 'and it wakes the sound up'); await p.waitForFunction(() => SC.musicState().song, null, { timeout: 4000 }).catch(() => 0); await p.context().close();
    const m = await saved(), song = () => m.evaluate(() => SC.musicState().song); check(!await song(), 'no music before you touch anything'); await m.mouse.click(300, 300); await m.waitForFunction(() => SC.musicState().song, null, { timeout: 4000 }).catch(() => 0); check(await song() === 'someday', 'a touch anywhere starts the title\'s tune');
    await m.click('text=Continue'); await playing(m); await m.waitForTimeout(1500); check(await song() === 'someday', 'which plays on into the game'); await m.reload(); await ready(m); await m.waitForSelector('.title-switches button');
    await m.click('.title-switches [aria-label=Music]'); await m.click('.title-switches [aria-label=Sound]'); check(await m.evaluate(() => !SC.musicOn() && !SC.soundOn() && [...document.querySelectorAll('.title-switches button')].every(b => b.getAttribute('aria-pressed') === 'false')) && !await song(), 'both can be switched off here'); await m.reload(); await ready(m); check(await m.evaluate(() => !SC.musicOn() && !SC.soundOn()), 'and stay off'); await m.context().close();
  };

  const comingBack = async () => {
    const p = await saved(); await p.click('text=Continue'); await playing(p); await p.evaluate(() => { SC.S.res.wood = 77; }); newer = 'newer1';
    // (what js/update.js does when it finds a new version)
    await p.evaluate(() => { SC.save(); const u = new URL(location.href); u.searchParams.set('v', 'newer1'); location.replace(u.href); }); await p.waitForURL(/v=newer1/); await ready(p); check(!await up(p) && await p.evaluate(() => Math.floor(SC.S.res.wood)) === 77, 'a new version puts you straight back in the game');
    await p.reload(); await ready(p); check(await up(p), 'reloading it yourself brings the title up'); newer = null; await p.context().close();
    const q = await saved(); newer = 'newer2'; await q.goto(url); await q.waitForURL(/v=newer2/); await ready(q); check(await up(q), 'a new version that arrives on the title stays on the title'); newer = null; await q.context().close();
  };

  const first = async () => {
    slow = 4000; const p = await open(), t = Date.now(); p.goto(url).catch(() => {}); await p.waitForSelector('#title.drawn'); const seen = Date.now() - t; check(seen < 2500 && await p.evaluate(() => !SC.S), 'it\'s up before the rest of the game has loaded (' + seen + ' ms)');
    await p.click('text=Start game'); await p.waitForTimeout(300); await playing(p); check(await p.evaluate(() => SC.S.map) === 'apartment', 'and a button pressed that early still counts'); slow = 0; await p.context().close();
    const still = await open({ reducedMotion: 'reduce' }); await go(still); const shot = () => still.locator('#title canvas').screenshot(), a = await shot(); await still.waitForTimeout(700); check(a.equals(await shot()), 'it keeps still for anyone who\'s asked for that'); await still.context().close();
  };

  const fits = async () => {
    const sizes = { small: [320, 568], phone: [390, 844], short: [375, 667], side: [844, 390], sideSmall: [568, 320], ipad: [768, 1024], ipadSide: [1180, 820], desk: [1440, 900], wide: [2560, 1080], low: [1280, 640] };
    const name = 'SpaceDude'; { const p = await saved(), bad = []; for (const s in sizes) { await p.setViewportSize({ width: sizes[s][0], height: sizes[s][1] });
      for (const ask of [false, true]) { if (ask) await p.click('text=New game'); await p.waitForTimeout(80); if (pics) { fs.mkdirSync(pics, { recursive: true }); await p.screenshot({ path: path.join(pics, name.replace(' ', '') + '-' + s + (ask ? '-ask' : '') + '.png') }); }
        bad.push(...await p.evaluate(() => { const out = [], R = e => e.getBoundingClientRect(), all = [...document.querySelectorAll('#title button')], hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; all.concat([...document.querySelectorAll('.title-where, .asking')]).forEach(e => { const r = R(e); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(e.textContent + ' is off the screen'); }); all.forEach((e, i) => { const r = R(e); if (r.width < 44 || r.height < 44) out.push(e.textContent + ' is small'); all.slice(i + 1).concat([...document.querySelectorAll('.title-where')]).forEach(f => { if (hit(r, R(f))) out.push(e.textContent + ' overlaps ' + f.textContent); }); }); return out; }).then(q => q.map(x => s + (ask ? ' (asking)' : '') + ': ' + x))); if (ask) await p.click('text=Keep my game'); } }
      const spelt = await p.evaluate(() => SC.titleScreen.art.letters().map(l => l === 'rocket' ? 'A' : l).join('')); check(!bad.length && spelt === name.replace(' ', '').toUpperCase(), name + ' fits everywhere, spelt ' + spelt + ' ' + bad.join('; '));
      { const lines = await p.evaluate(() => { const at = Object.keys(SC.data.maps).map(m => [m, SC.titleScreen.where({ map: m, level: 3, flags: {} })]); return { dull: at.filter(q => !SC.data.title.where[q[0]]).map(q => q[0]), long: at.filter(q => q[1].length > 75).map(q => q[1]), same: at.length - new Set(at.map(q => q[1])).size }; }); check(!lines.dull.length && !lines.long.length && !lines.same, 'every place has a line of its own ' + JSON.stringify(lines)); } await p.context().close(); }
  };

  // (these change what the server sends, so they take turns)
  await Promise.all([newPlayer(), carryOn(), again(), touching()]); await comingBack(); await first(); await fits();
  check(!errors.length, 'no page errors ' + errors.join('; ')); await browser.close(); server.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
