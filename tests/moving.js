#!/usr/bin/env node
/* Moving house: a game packed at the old address arrives whole at the new one, and nobody loses one:  node tests/moving.js [pictures folder] */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), root = path.resolve(__dirname, '..'), pics = process.argv[2];
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', mp3: 'audio/mpeg', png: 'image/png' }; let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) failures++; };
const OLD = 'https://lion.github.io/SpaceCompany/', NEW = 'https://spacedude.app/';
const serve = r => { let f = new URL(r.request().url()).pathname.replace(/^\/SpaceCompany/, '').replace(/\/$/, '/index.html'); try { return r.fulfill({ body: fs.readFileSync(path.join(root, path.normalize(f))), contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); } catch (e) { return r.fulfill({ status: 404, body: '' }); } };
(async () => {
  const browser = await chromium.launch();
  const fresh = async (opts) => { const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 780 }, hasTouch: true }, opts)); await ctx.route(/^https:\/\/(lion\.github\.io|spacedude\.app)\//, serve); const page = await ctx.newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(e.message)); return page; };
  const ready = p => p.waitForFunction(() => window.SC && SC.S && document.documentElement.classList.contains('ready'), null, { timeout: 30000 });
  // Give the page a game of its own: `wood` tells one from another
  const play = async (p, url, wood) => { await p.goto(url); await ready(p); await p.evaluate(w => { Object.assign(SC.S.flags, { inBed: false, prologueDone: true, greeted: true, talked: true, woke: true }); SC.S.map = 'earth'; SC.S.quest = 5; SC.S.player = { x: 144 * 32, y: 95 * 32, dir: 'down' }; SC.S.res.wood = w; SC.S.res.metal = 1234.5; SC.save(); }, wood); };
  const wood = p => p.evaluate(() => Math.floor(SC.S.res.wood)), arrived = async p => { await p.waitForFunction(() => /spacedude/.test(location.hostname) && !location.hash && window.SC && !SC.moving && SC.S && document.documentElement.classList.contains('ready'), null, { timeout: 30000 }); };
  await Promise.all([
    (async () => { // the ordinary move
      const p = await fresh(); await play(p, OLD + '?stay=1&play', 77); check(!(await p.$('#moving')), 'the old address can still be played if you insist');
      await p.goto(OLD); await p.waitForSelector('#moving a'); if (pics) await p.screenshot({ path: pics + '/moving.png' }); const whole = await p.evaluate(() => localStorage.getItem('spaceCompanyRpg'));
      const len = await p.evaluate(() => document.querySelector('#moving a').href.length); check(len < 30000, 'a game fits in a link (' + len + ' characters)');
      await p.waitForTimeout(300); await p.keyboard.press('Enter'); await arrived(p); check(await wood(p) === 77 && await p.evaluate(() => SC.S.quest === 5 && SC.S.map === 'earth' && Math.floor(SC.S.res.metal) >= 1234), 'a game moves over whole');
      check(!(await p.$('#moving')) && !/game=/.test(p.url()), 'with nothing left over in the address');
      await p.waitForSelector('#title.drawn'); check(/Continue/.test(await p.evaluate(() => document.getElementById('title').innerText)), 'and waits on the title, ready to go on');
      await p.reload(); await ready(p); check(await wood(p) >= 77, 'and it\'s still there the next time');
      await p.goto(OLD); await p.waitForSelector('#moving .quiet'); check(/already/.test(await p.textContent('#moving')), 'back at the old address, it says you\'ve already moved');
      check(await p.evaluate(() => localStorage.getItem('spaceCompanyRpg')) === whole, 'and the old game is still there, untouched');
      check(!p.errors.length, 'no page errors ' + p.errors.join('; ')); })(),
    (async () => { // two games: keep either, lose neither
      const p = await fresh({ viewport: { width: 1100, height: 700 } }); await play(p, NEW + '?play', 500); await play(p, OLD + '?stay=1&play', 77);
      await p.goto(OLD); await p.click('#moving a'); await p.waitForSelector('#moving .quiet'); if (pics) await p.screenshot({ path: pics + '/two.png' });
      check(/Two games/.test(await p.textContent('#moving')), 'with a game at both ends, it asks'); await p.click('#moving .quiet'); await arrived(p); check(await wood(p) === 500, 'and keeps the one that\'s here');
      await p.goto(OLD); await p.click('#moving .quiet'); await p.waitForSelector('#moving .quiet'); await p.click('#moving button'); await arrived(p);
      check(await wood(p) === 77 && await p.evaluate(() => Math.floor(JSON.parse(localStorage.getItem('spaceCompanyRpg.beforeMove')).res.wood)) === 500, 'or takes the one that\'s brought, and puts the other by'); })(),
    (async () => { // nobody to move, bad boxes, and strangers
      const p = await fresh(); await p.goto(OLD); await p.waitForURL(/spacedude/); await arrived(p); check(true, 'without a game, you go straight there');
      await play(p, NEW + '?play', 500); await p.goto('about:blank'); await p.goto(NEW + '#game=pe30'); await arrived(p); check(await wood(p) === 500, 'a link from anywhere else is ignored');
      await play(p, OLD + '?stay=1&play', 1); await p.evaluate(u => { location.href = u; }, NEW + '#game=zgarbage'); await p.waitForSelector('#moving .quiet'); await p.click('#moving .quiet'); await arrived(p); check(await wood(p) === 500, 'a damaged link changes nothing'); })(),
    (async () => { // an older browser, that can't squash
      const p = await fresh(); await p.addInitScript(() => { delete window.CompressionStream; delete window.DecompressionStream; }); await play(p, OLD + '?stay=1&play', 42);
      await p.goto(OLD); await p.waitForSelector('#moving a'); await p.tap('#moving a'); await arrived(p); check(await wood(p) === 42, 'older browsers can move too'); })()
  ]);
  await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
