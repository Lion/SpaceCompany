#!/usr/bin/env node
// Screenshots of the four comparison scenes: node experiments/shoot.js <outdir> [scale]
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + (process.argv[4] ? '?fx=' + process.argv[4] : '');
const out = path.resolve(process.argv[2] || 'shots');
const dsf = +(process.argv[3] || 1);
require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: dsf });
  page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  const ev = (fn, a) => page.evaluate(fn, a);
  const closeDlg = async () => { for (let i = 0; i < 40 && await ev(() => document.getElementById('dialogue').classList.contains('open')); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(60); } };
  const hideHud = () => ev(() => { document.querySelectorAll('.toast,#toasts > *').forEach(e => e.remove()); SC.S.time = 30; });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1600); await closeDlg(); await hideHud(); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, 'apartment.png') });
  await ev(() => SC.skipPrologue()); await page.waitForTimeout(1500); await closeDlg();
  // A few machines so building art is in the shot
  await ev(() => {
    const s = game.state(); s.time = 30;
    const p = { x: Math.floor(s.player.x / 32), y: Math.floor(s.player.y / 32) };
    ['miner', 'lumber', 'lab'].forEach((t, k) => { for (let r = 2; r < 9; r++) for (let dx = -r; dx <= r; dx++) { if (SC.canPlace(t, p.x + dx, p.y + 2 + k) && game.placeBuilding(t, p.x + dx, p.y + 2 + k)) return; } });
  });
  await hideHud(); await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, 'valley.png') });
  for (const w of ['mars', 'proxima']) {
    await ev((w) => game.travel(w), w); await page.waitForTimeout(1500); await closeDlg(); await hideHud(); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, w + '.png') });
  }
  await browser.close();
})();
