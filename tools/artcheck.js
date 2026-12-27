#!/usr/bin/env node
/*
 * Paints every sprite, person and portrait once and reports any that fail,
 * are missing, are cut off by the edge of their canvas, or are slow to paint.
 *   node tools/artcheck.js            (add a name to paint contact sheets: node tools/artcheck.js sheet out.png tb_hartley)
 */
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1400, height: 1100 } });
  page.on('pageerror', e => console.log('PAGE ERROR', e.stack.split('\n').slice(0, 3).join(' | ')));
  await page.route(/fonts\.g/, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await page.waitForTimeout(500);
  if (process.argv[2] === 'sheet') {
    await page.evaluate(([pre, bg, R]) => {
      SC.render = SC.tickDialogue = SC.say = () => {}; document.body.innerHTML = ''; Art.scale(R);
      const re = new RegExp('^(' + pre + ')'), names = Art.names().filter(n => re.test(n)), c = Paint.canvas(1400, 1100), g = c.getContext('2d'); document.body.append(c); c.style.width = 'auto'; c.style.height = 'auto';
      g.fillStyle = bg; g.fillRect(0, 0, 1400, 1100); let x = 6, y = 6, h = 0; g.font = '11px sans-serif'; g.textBaseline = 'alphabetic';
      names.forEach(n => { const d = Art.frames(n); for (const s of (n === 'tree' ? [0, 1, 2, 3, 4] : [0])) { const sp = Art.get(n, Math.min(2, d - 1), s); if (x + sp.c.width > 1394) { x = 6; y += h + 16; h = 0; } g.drawImage(sp.c, x, y); g.fillStyle = '#222'; g.fillText(n.slice(0, 16), x, y + sp.c.height + 10); x += Math.max(sp.c.width, 40) + 6; h = Math.max(h, sp.c.height); } });
    }, [process.argv[4], process.argv[5] || '#a9c878', +(process.argv[6] || 3)]);
    await page.screenshot({ path: process.argv[3] }); await b.close(); return;
  }
  const r = await page.evaluate(() => {
    SC.render = () => {}; const out = { bad: [], cut: [], slow: [] }, want = new Set(), D = SC.data;
    for (const id in D.buildings) D.buildings[id].tiers.forEach(t => want.add(t.sprite));
    for (const id in D.nodes) { want.add(D.nodes[id].sprite); want.add(D.nodes[id].spriteDone); }
    for (const id in SC.MAPS) (SC.MAPS[id].props || []).forEach(p => { want.add(p.sprite); if (p.doneSprite) want.add(p.doneSprite); if (p.kind === 'cache') want.add(p.sprite + 'Open'); });
    for (const id in D.sideQuests) if (D.sideQuests[id].item) want.add(D.sideQuests[id].item.sprite);
    ['starship1', 'starship2', 'starship3', 'starship4', 'rocket', 'lander', 'marker', 'markerQuest', 'markerReady', 'alert', 'bird', 'sleeper'].forEach(n => want.add(n));
    Art.names().forEach(n => want.add(n));
    let total = 0;
    want.forEach(n => {
      try {
        const t = performance.now(), sp = Art.get(n, 1, 1), ms = performance.now() - t; total += ms; if (!sp) { out.bad.push(n + ': missing'); return; } if (sp.lit) Art.litOf(sp);
        if (ms > 25) out.slow.push(n + ' ' + ms.toFixed(0) + 'ms');
        const c = sp.c, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let e = [0, 0, 0, 0];
        for (let x = 0; x < c.width; x++) { if (d[x * 4 + 3] > 120) e[0]++; if (d[((c.height - 1) * c.width + x) * 4 + 3] > 120) e[2]++; } for (let y = 0; y < c.height; y++) { if (d[(y * c.width) * 4 + 3] > 120) e[3]++; if (d[(y * c.width + c.width - 1) * 4 + 3] > 120) e[1]++; }
        if (Math.max(...e) > 5) out.cut.push(n + ' [t r b l] ' + e);
      } catch (e) { out.bad.push(n + ': ' + e.stack.split('\n').slice(0, 2).join(' ')); }
    });
    const looks = Object.keys(People.looks); SC.data && Object.values(SC.MAPS).forEach(m => (m.npcs || []).forEach(n => { if (!People.looks[n.look]) out.bad.push('no look ' + n.look); }));
    looks.forEach(l => { try { ['down', 'up', 'left', 'right'].forEach(d => { for (let f = 0; f < 8; f++) Art.character(l, d, 'walk', f); }); Art.portrait(l, 144, 0); } catch (e) { out.bad.push(l + ': ' + e.message); } });
    Icons.names.forEach(n => { try { Icons.url(n); } catch (e) { out.bad.push('icon ' + n + ' ' + e.message); } });
    for (const id in D.resources) if (Icons.names.indexOf(id) < 0) out.bad.push('no icon ' + id);
    out.count = want.size; out.total = Math.round(total) + 'ms'; return out;
  });
  console.log(JSON.stringify(r, null, 1)); await b.close(); process.exit(r.bad.length ? 1 : 0);
})();
