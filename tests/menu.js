#!/usr/bin/env node
/* The menu in the corner: settings, a new game, and back to the title screen:  node tests/menu.js */
const { chromium, devices } = require('playwright'), path = require('path'); let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) failures++; }, URL = 'file://' + path.resolve(__dirname, '../index.html') + '?play', KEY = 'spaceCompanyRpg';
(async () => {
  const browser = await chromium.launch(), errors = [];
  const run = async (name, o) => {
    const p = await (await browser.newContext(o)).newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(e.message)); await p.goto(URL); await p.waitForFunction(() => document.documentElement.classList.contains('ready')); await p.waitForTimeout(800);
    await p.evaluate(() => { const S = SC.S; SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); Object.assign(S.flags, { inBed: false, prologueDone: true, greeted: true, talked: true, woke: true }); S.prologue = SC.data.prologue.length; S.quest = 6; S.level = 7; S.map = 'earth'; S.res.wood = 12; S.player.x = 172.5 * 32; S.player.y = 99.5 * 32; });
    await p.waitForTimeout(700); const isOpen = () => p.evaluate(() => document.getElementById('gameMenu').classList.contains('open')), press = s => o.hasTouch ? p.tap(s) : p.click(s), where = () => p.evaluate(() => [SC.S.map, SC.S.level].join());
    const side = await p.evaluate(() => { const a = document.getElementById('menuBtn').getBoundingClientRect(), b = document.getElementById('gameBtn').getBoundingClientRect(); return b.left >= a.right && b.left - a.right < 24 && Math.abs(a.top - b.top) < 2 && b.width >= 44 && b.right <= innerWidth; }); check(side, name + ': it\'s beside the level');
    await press('#gameBtn'); check(await isOpen(), name + ': it opens'); const words = await p.evaluate(() => [...document.querySelectorAll('#gameMenu button')].map(b => b.textContent)); check(!/restart|classic/i.test(await p.evaluate(() => document.body.innerText)) && words.length === 6, name + ': ' + words.join(', '));
    const fits = await p.evaluate(() => { const b = document.getElementById('gameMenu'), r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && [...b.querySelectorAll('button')].every(q => q.getBoundingClientRect().height >= 44); }); check(fits, name + ': and fits');
    for (const [c, f] of [['sound', 'soundOn'], ['music', 'musicOn']]) { await press('#gameMenu .' + c); check(!await p.evaluate(f => SC[f](), f), name + ': ' + c + ' off'); }
    await press('#gameMenu .calm'); check(await p.evaluate(() => SC.reducedMotion), name + ': less movement');
    if (!o.hasTouch) { await p.keyboard.press('Escape'); const shut = !await isOpen(); await p.keyboard.press('Escape'); check(shut && await isOpen(), name + ': Esc puts it away, and gets it out'); }
    const was = await where(); await p.dblclick('#gameMenu .fresh').catch(() => 0); await p.waitForTimeout(1300); check(await where() === was && was === 'earth,7', name + ': two quick taps on New game lose nothing');
    if (!await isOpen()) await press('#gameBtn');      // (the question's shorter than the menu: the second tap can land outside it)
    if (await p.locator('#gameMenu .fresh').count()) await press('#gameMenu .fresh'); await press('#gameMenu .keep'); check(await p.locator('#gameMenu .leave').count() === 1 && await where() === was, name + ': no means no');
    await press('#gameMenu .leave'); await p.waitForFunction(() => window.SC && SC.onTitle && document.querySelector('.title-where')); check(/^Level 7/.test(await p.textContent('.title-where')) && !/play/.test(p.url()), name + ': out to the title, with your game safe. ' + await p.textContent('.title-where'));
    await p.click('text=Continue'); await p.waitForFunction(() => !SC.onTitle && !document.getElementById('title')); check(await where() === was && await p.evaluate(() => SC.reducedMotion && !SC.soundOn() && !SC.musicOn() && Math.floor(SC.S.res.wood) >= 12), name + ': and back in, as you left it');
    await press('#gameBtn'); await press('#gameMenu .fresh'); await p.waitForTimeout(600); await press('#gameMenu .again'); await p.waitForFunction(() => SC.dialogue.open && SC.S.map === 'apartment'); await p.waitForTimeout(300); check(await p.evaluate(K => SC.S.level === 1 && !SC.S.res.wood && SC.S.flags.inBed && JSON.parse(localStorage.getItem(K)).map === 'apartment' && JSON.parse(localStorage.getItem(K + '.backup')).level === 7, KEY), name + ': a new game starts in bed, and the old one\'s kept somewhere safe'); await p.context().close();
  };
  await Promise.all([run('desktop', { viewport: { width: 1200, height: 800 } }), run('phone', { ...devices['iPhone 13'] }), run('sideways', { viewport: { width: 667, height: 375 }, hasTouch: true })]);
  check(!errors.length, 'no page errors ' + errors.join('; ')); await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
