#!/usr/bin/env node
/*
 * The sound, listened to by numbers: node tests/sound.js [folder for recordings]
 * Every bed, call and footstep makes a sound that isn't too loud, surfaces sound different from
 * each other, each place has its own mix, and it starts, stops and stays off when it should.
 */
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const dir = process.argv[2]; let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) failures++; };
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '../index.html') + '?play&weather=clear'); await page.waitForFunction(() => window.SC && document.documentElement.classList.contains('ready')); await page.waitForTimeout(500);
  await page.evaluate(() => {
    SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); Object.assign(SC.S.flags, { prologueDone: true, inBed: false, talked: true, woke: true, greeted: true }); SC.S.prologue = SC.data.prologue.length; SC.S.quest = 2; SC.S.map = 'earth'; SC.S.player.x = 172.5 * 32; SC.S.player.y = 98.5 * 32;
    window.at = (map, x, y, hour) => { SC.S.map = map; SC.S.player.x = (x + 0.5) * 32; SC.S.player.y = (y + 0.5) * 32; if (hour !== undefined) SC.S.time = Math.ceil(SC.S.time / 240) * 240 + ((hour + 12) % 24) * 10; SC.tickLives(0.1); };
    // How loud (rms, peak, in dB) and how bright (how often it crosses zero)
    window.hear = async (what, s) => { const b = await SC.soundSample(what, s), d = b.getChannelData(0), e = b.getChannelData(1); let q = 0, p = 0, z = 0, bad = 0; for (let i = 0; i < d.length; i++) { q += d[i] * d[i]; p = Math.max(p, Math.abs(d[i]), Math.abs(e[i])); if (i && d[i] * d[i - 1] < 0) z++; if (!isFinite(d[i])) bad++; } const dB = v => Math.round(200 * Math.log10(v + 1e-9)) / 10; return { rms: dB(Math.sqrt(q / d.length)), peak: dB(p), hz: Math.round(z / 2 / s), bad }; };
    window.wav = async (what, s) => { const b = await SC.soundSample(what, s), L = b.getChannelData(0), R = b.getChannelData(1), o = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { o[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; } const u = new Uint8Array(o.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); };
  });
  const save = async (name, what, s) => { if (!dir) return; const d = Buffer.from(await page.evaluate(([w, s]) => wav(w, s), [what, s]), 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(path.join(dir, name + '.wav'), Buffer.concat([h, d])); };

  // One at a time
  const solo = await page.evaluate(async () => { const k = SC.soundKit(), out = { step: {}, bed: {}, call: {} }; for (const n of k.surfaces) out.step[n] = await hear({ step: n }, 3); for (const n of k.bedNames) out.bed[n] = await hear({ bed: n }, 6); for (const n of k.calls) out.call[n] = await hear({ call: n }, 6); return out; });
  for (const kind in solo) { const bad = Object.entries(solo[kind]).filter(([, q]) => q.bad || q.peak > -3 || q.peak < (kind === 'call' ? -46 : -40)); console.log('  ' + kind + ': ' + Object.entries(solo[kind]).map(([n, q]) => n + ' ' + q.peak + '/' + q.rms + 'dB ' + q.hz + 'Hz').join(', ')); check(!bad.length, 'every ' + kind + ' can be heard and none is too loud ' + JSON.stringify(bad)); }
  const st = Object.values(solo.step).map(q => q.rms); check(Math.max(...st) - Math.min(...st) < 14, 'footsteps are about as loud as each other'); check(new Set(Object.values(solo.step).map(q => Math.round(q.hz / 25))).size >= 8, 'and don\'t sound the same');

  // What's underfoot
  const feet = await page.evaluate(() => { const m = SC.MAPS.earth, out = {}; SC.S.map = 'earth'; for (let y = 0; y < m.H; y += 1) for (let x = 0; x < m.W; x += 1) if (SC.walkableTile(m.tiles[y][x])) { const s = SC.surfaceAt(x, y); out[s] = (out[s] || 0) + 1; } const other = {}; for (const id in SC.MAPS) { SC.S.map = id; const p = SC.MAPS[id].spawn; other[id] = SC.surfaceAt(p.x, p.y); } SC.S.map = 'earth'; return { out, other }; });
  console.log('  ' + JSON.stringify(feet)); check(['grass', 'dirt', 'sand', 'stone', 'wood', 'gravel'].every(s => feet.out[s] > 20) && feet.other.pub === 'wood' && feet.other.office === 'carpet' && feet.other.europa === 'ice' && feet.other.hub === 'metal', 'the ground decides the footstep');

  // Where you are decides what you hear
  const places = { pier: ['earth', 66, 60, 13], strand: ['earth', 60, 51, 18.5], beach: ['earth', 18, 40, 10], river: ['earth', 118, 60, 10], lake: ['earth', 178, 42, 10], site: ['earth', 172, 93, 12], night: ['earth', 150, 60, 23], pub: ['pub', 9, 8, 20.5], office: ['office', 8, 8], apartment: ['apartment', 6, 6], mars: ['mars', 44, 30], hub: ['hub', 26, 25], proxima: ['proxima', 60, 40] }, mix = {}, loud = {};
  for (const n in places) { mix[n] = await page.evaluate(a => { at(...a); if (a[0] === 'earth' && a[1] === 172) { SC.S.buildings.earth = [{ type: 'miner', x: 170, y: 88, acc: 0, tier: 0 }]; SC.rt.status.set(SC.S.buildings.earth[0], 'ok'); } return SC.soundMix(); }, places[n]); loud[n] = await page.evaluate(() => hear(null, 8)); await save(n, null, 14); }
  for (const n in mix) console.log('  ' + n.padEnd(10) + JSON.stringify(loud[n]) + ' ' + Object.entries(mix[n].beds).map(([k, v]) => k + ' ' + v[0].toFixed(2)).join(', ') + ' | ' + Object.keys(mix[n].calls).join(' ') + ' | ' + mix[n].talkers.length + ' talking');
  const b = (n, k) => (mix[n].beds[k] || [0])[0], c = (n, k) => !!mix[n].calls[k];
  check(b('beach', 'sea') > 0.35 && b('site', 'sea') < 0.2 && b('strand', 'water') > 0.3 && c('strand', 'rigging') && b('river', 'stream') > 0.2 && b('lake', 'water') > 0.2 && !b('lake', 'sea') && !b('lake', 'stream') && b('site', 'machines') > 0.05 && c('night', 'cricket') && !c('beach', 'cricket') && !c('night', 'bird') && c('site', 'bird') && c('pub', 'glass') && c('office', 'keys') && c('apartment', 'tick') && b('mars', 'gale') > 0.3 && !b('hub', 'gale') && mix.proxima.beds.deep, 'the sea by the sea, rigging in the harbour, crickets at night, and nothing where it shouldn\'t be');
  check(Object.values(loud).every(q => q.peak < -1 && q.rms > -56 && q.rms < -18 && !q.bad), 'nowhere is silent, and nowhere is too loud');
  const walk = await page.evaluate(() => { const out = []; for (let x = 60; x >= 16; x -= 4) { at('earth', x, 36, 12); out.push((SC.soundMix().beds.sea || [0])[0]); } return out; }); check(walk.every((v, i) => !i || v >= walk[i - 1] - 0.02) && walk[walk.length - 1] > walk[0] + 0.4, 'the sea gets louder as you walk to it (' + walk.map(v => v.toFixed(2)).join(' ') + ')');
  const cost = await page.evaluate(() => { at('earth', 60, 51, 12); const t = performance.now(); for (let i = 0; i < 50; i++) SC.soundMix(); return (performance.now() - t) / 50; }); check(cost < 6, 'listening is light work (' + cost.toFixed(2) + ' ms, four times a second)');
  for (const s in solo.step) await save('step-' + s, { step: s }, 3);

  // On and off
  const before = await page.evaluate(() => SC.soundState()); await page.evaluate(() => at('earth', 172, 98, 12)); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(700); const after = await page.evaluate(() => SC.soundState());
  check(!before && after && after.state === 'running' && after.beds.length, 'sound starts with the first key or touch, not before ' + JSON.stringify([before, after]));
  await page.evaluate(() => { SC.S.buildings.earth = []; SC.dialogue.queue = []; SC.dialogue.onDone = null; while (SC.dialogue.open) SC.advanceDialogue(); at('earth', 172, 98, 12); window.company = SC.map().npcs.splice(0); /* (neighbours have footsteps too: only yours are being counted) */ window.steps = 0; const f = SC.surfaceAt; SC.surfaceAt = function () { window.steps++; return f.apply(this, arguments); }; }); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1500); await page.keyboard.up('ArrowRight'); const n = await page.evaluate(() => window.steps); await page.waitForTimeout(500); const n2 = await page.evaluate(() => { SC.map().npcs.push(...window.company); return window.steps; }); check(n >= 3 && n <= 9 && n2 === n, 'your feet are heard when you walk and not when you stop (' + n + ' in a second and a half)');
  await page.click('#gameBtn'); await page.click('#gameMenu .music'); await page.click('#gameMenu .sound'); await page.waitForTimeout(1000); const off = await page.evaluate(() => [SC.soundOn(), SC.soundState().state, document.querySelector('#gameMenu .sound').textContent, document.getElementById('gameMenu').classList.contains('open')]); check(!off[0] && off[1] === 'suspended' && off[2] === 'SoundOff' && off[3], 'the switch in the menu turns it off ' + JSON.stringify(off));
  await page.reload(); await page.waitForTimeout(1200); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300); check(await page.evaluate(() => !SC.soundOn() && !SC.soundState()), 'and it stays off next time');
  check(!errors.length, 'no page errors ' + errors.join('; ')); await browser.close(); console.log(failures ? failures + ' failed' : 'All good'); process.exit(failures ? 1 : 0);
})();
