#!/usr/bin/env node
/*
 * Writes the code-drawn 16x32 characters (js/art/tallchars.js) to a PNG atlas.
 *
 *   node tools/export_tallchars.js [out.png] [--scale N] [--looks a,b,c]
 *
 * Layout: one row per look; columns are, for each direction (down, up, left,
 * right), idle 0-1 then walk 0-3. With no arguments writes assets/tallchars.png
 * at 1x. Nothing at runtime needs the PNG: the game composes the same pixels
 * in the browser. It's for artists, diffs and other engines.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const TallChars = require('../js/art/tallchars.js');

const args = process.argv.slice(2);
let out = path.join(__dirname, '..', 'assets', 'tallchars.png'), scale = 1, only = null, gap = 0;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--scale') scale = +args[++i];
  else if (args[i] === '--looks') only = args[++i].split(',');
  else if (args[i] === '--gap') gap = +args[++i];
  else out = args[i];
}

function crcTable() { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
const CRC = crcTable();
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const looks = only || Object.keys(TallChars.looks);
const dirs = ['down', 'up', 'left', 'right'];
const frames = [['idle', 0], ['idle', 1], ['walk', 0], ['walk', 1], ['walk', 2], ['walk', 3]];
const cw = 16 * scale + gap, ch = 32 * scale + gap;
const W = cw * dirs.length * frames.length, H = ch * looks.length;
const img = new Uint8ClampedArray(W * H * 4);
looks.forEach((look, row) => dirs.forEach((dir, di) => frames.forEach(([anim, f], fi) => {
  const s = TallChars.compose(look, dir, anim, f), ox = (di * frames.length + fi) * cw, oy = row * ch;
  for (let y = 0; y < 32 * scale; y++) for (let x = 0; x < 16 * scale; x++) {
    const si = (Math.floor(y / scale) * 16 + Math.floor(x / scale)) * 4, ti = ((oy + y) * W + ox + x) * 4;
    for (let k = 0; k < 4; k++) img[ti + k] = s.data[si + k];
  }
})));
fs.writeFileSync(out, png(W, H, img));
console.log('wrote', out, W + 'x' + H, looks.length + ' looks');
