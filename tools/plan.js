#!/usr/bin/env node
/*
 * Draws the plan of a map, one small square to a tile, to check a layout before looking at the art:
 *   node tools/plan.js out.png [map] [x0 y0 x1 y1]
 * Lists anything that couldn't be placed, and any walkable tile that can't be reached.
 */
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const [out, id = 'earth', ...box] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?play'); await p.waitForFunction(() => window.SC && SC.MAPS);
  const r = await p.evaluate(([id, box]) => {
    const m = SC.MAPS[id], [x0, y0, x1, y1] = box.length ? box.map(Number) : [0, 0, m.W - 1, m.H - 1], k = Math.max(5, Math.min(18, Math.floor(1500 / (x1 - x0 + 1)))), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = (x1 - x0 + 1) * k; c.height = (y1 - y0 + 1) * k;
    const COL = { 0: '#8fce7a', 1: '#4f9fd6', 2: '#f0dba6', 3: '#c89a68', 10: '#b9b0c8', 11: '#201840', 12: '#d8c8b0', 13: '#6b7a62', 14: '#a06c48' };
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect((x - x0) * k, (y - y0) * k, w * k, h * k); };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const ch = m.town && m.town.rows[y - m.town.y0] && m.town.rows[y - m.town.y0][x - m.town.x0]; R(x, y, 1, 1, ch === 's' ? '#f0e4c4' : ch === 'f' ? '#94613f' : ch === '=' ? '#ffffff' : COL[m.tiles[y][x]] || '#888'); }
    const NODE = { tree: '#2f7a3c', rock: '#777788', crystal: '#40e0ff', oil: '#221a2c' };
    m.nodes.forEach(n => R(n.x + .15, n.y + .15, .7, .7, NODE[n.type] || '#f0f'));
    m.props.forEach(q => { const [w, h] = q.footprint; if (q.tall) { R(q.x, q.y - h + 1, w, h, '#b8433f'); R(q.x + .2, q.y - h + 1.2, w - .4, h - .4, '#e8866a'); (q.holes || []).forEach(s => { const [x, y] = s.split(','); R(+x, +y, 1, 1, '#d8c8b0'); }); g.fillStyle = '#201020'; g.font = Math.round(k * .8) + 'px sans-serif'; g.fillText(q.sprite.replace('h_', ''), (q.x - x0) * k + 1, (q.y - y0) * k); }
      else R(q.x + .2, q.y - h + 1.2, w - .4, h - .4, q.pass ? '#7ab860' : q.kind === 'lore' ? '#ffd020' : q.kind === 'cache' ? '#ff40c0' : q.kind === 'flavour' ? '#ff9040' : '#5a4a7a'); });
    m.npcs.forEach(n => R(n.x + .1, n.y + .1, .8, .8, n.wander ? '#ffffff' : '#ff2020')); R(m.spawn.x, m.spawn.y, 1, 1, '#0000ff');
    if (m.site) { g.strokeStyle = '#ff0000'; g.lineWidth = 2; g.strokeRect((m.site[0] - x0) * k, (m.site[1] - y0) * k, (m.site[2] - m.site[0] + 1) * k, (m.site[3] - m.site[1] + 1) * k); }
    // What can be reached from the landing site
    const solid = new Set(); m.nodes.forEach(n => solid.add(n.x + ',' + n.y)); m.props.forEach(q => { if (!q.pass && q.kind !== 'rug') for (let y = q.y - q.footprint[1] + 1; y <= q.y; y++) for (let x = q.x; x < q.x + q.footprint[0]; x++) if (!(q.holes || []).includes(x + ',' + y)) solid.add(x + ',' + y); }); m.npcs.forEach(n => !n.wander && solid.add(n.x + ',' + n.y));
    const seen = new Set([m.spawn.x + ',' + m.spawn.y]), q = [[m.spawn.x, m.spawn.y]], ok = (x, y) => m.tiles[y] && SC.walkableTile(m.tiles[y][x]) && !solid.has(x + ',' + y);
    while (q.length) { const [x, y] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const s = (x + a) + ',' + (y + b); if (!seen.has(s) && ok(x + a, y + b)) { seen.add(s); q.push([x + a, y + b]); } }); }
    const cut = []; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) if (ok(x, y) && !seen.has(x + ',' + y)) { cut.push(x + ',' + y); R(x + .3, y + .3, .4, .4, '#ff0000'); }
    g.fillStyle = '#000'; g.font = '11px sans-serif'; for (let x = Math.ceil(x0 / 10) * 10; x <= x1; x += 10) { g.fillText(x, (x - x0) * k, 10); g.fillRect((x - x0) * k, 0, 1, 4); } for (let y = Math.ceil(y0 / 10) * 10; y <= y1; y += 10) g.fillText(y, 0, (y - y0) * k + 10);
    return { png: c.toDataURL(), W: m.W, H: m.H, nodes: m.nodes.length, props: m.props.length, buildings: m.props.filter(q => q.tall).length, problems: m.problems || [], cut: cut.length, where: cut.slice(0, 40).join(' ') };
  }, [id, box]);
  require('fs').writeFileSync(out, Buffer.from(r.png.split(',')[1], 'base64')); delete r.png; console.log(JSON.stringify(r, null, 1)); await b.close();
})();
