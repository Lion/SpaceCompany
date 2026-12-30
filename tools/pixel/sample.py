#!/usr/bin/env python3
"""A sample of Brightspire's own buildings, packed into one street by the river of light: python3 tools/pixel/sample.py out.png"""
import math, os, sys
import numpy as np
from PIL import Image
out = sys.argv[1]; sys.argv = ['x', '--show']; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]
import build, px, sirius_glass as G
W, H = 660, 336; Y, X = np.mgrid[0:H, 0:W]; im = np.zeros((H, W, 3), np.uint8); R = np.random.default_rng(5)
def noise(sx, sy, seed):
    g = np.random.default_rng(seed).random((H // sy + 3, W // sx + 3)); u, v = X / sx, Y / sy; a, b = u.astype(int), v.astype(int); f, h = u - a, v - b; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); return (g[b, a] * (1 - f) + g[b, a + 1] * f) * (1 - h) + (g[b + 1, a] * (1 - f) + g[b + 1, a + 1] * f) * h
# The ground: glass poured in big slow sheets and left to set. Here and there a crease, where one pour met the next, and a bubble
P = [np.array(c) for c in px.ramp('8a95cf', '9eaadc', 'adb9e6', 'bdcaf0', 'dbe6fb')]; n = noise(150, 46, 1) * .8 + noise(44, 18, 2) * .2; f = (n * 3.2 + .3) % 1
im[:] = P[2]; im[n > .56] = P[1]; im[n < .36] = P[3]; im[(f < .016)] = P[0]; im[(f > .016) & (f < .036)] = P[4]
for _ in range(46): x, y, r = R.integers(8, W - 8), R.integers(8, 250), R.choice([1, 1, 2]); im[y - r:y + r + 1, x - r:x + r + 1] = P[1]; im[y - r, x - r:x + r] = P[4]
# The river of light, in its channel. It runs in threads, brightest down the middle, and it has a skin of sparks
bank = 254 + 7 * np.sin(X / 57.) + 3 * np.sin(X / 19.); d = Y - bank; L = [np.array(c) for c in px.ramp('e08a34', 'ffab38', 'ffc650', 'ffdc7c', 'fff0b0', 'ffffff')]; K = G.AQUA
r = d > 0; wide = 62.; u = d / wide; th = noise(130, 11, 3) * .62 + noise(38, 7, 4) * .38; v = 1 - np.abs(u - .5) * 2 + (th - .5) * 1.1
for k, at in ((0, -9), (1, .06), (2, .24), (3, .5), (4, .78), (5, 1.06)): im[r & (v > at)] = L[k]
s_ = np.sin(d * .62 + noise(80, 20, 9) * 9); im[r & (s_ > .93) & (v > .3) & (noise(30, 6, 11) > .5)] = L[5]; im[r & (s_ < -.95) & (v > .5) & (noise(30, 6, 12) > .55)] = L[2]
for e, col in ((-9, K[5]), (-7, K[4]), (-5, K[3]), (-2, K[1]), (0, L[0])): im[(d > e) & (d <= e + 3) & (d <= 1)] = col
far = Y - (bank + wide); im[far > 0] = P[2]; 
for e, col in ((0, K[1]), (2, K[5]), (4, K[3]), (7, P[4])): im[(far > e) & (far <= e + 3)] = col
im[far > 10] = P[2]; im[(far > 10) & (n > .5)] = P[1]
for _ in range(70):
    x = R.integers(4, W - 4); y = int(bank[0, x] + R.integers(4, 58)); im[y, x - 1:x + 2] = L[5]; im[y - 1:y + 2, x] = L[5]
for _ in range(26): x = R.integers(4, W - 4); y = int(bank[0, x] - R.integers(2, 30)); im[y:y + 2, x:x + 2] = L[4]
def throw(name, x, y):
    for bx, by, rx, ry, K in G.THROW[name]:
        m = ((X - x - bx) / rx) ** 2 + ((Y - y - by) / ry) ** 2; w = noise(9, 5, 7) * .5; a = m + w < 1.05; b = m + w < .45; im[a & (d < -9)] = (im[a & (d < -9)] * .45 + np.array(K[3]) * .55).astype(np.uint8); im[b & (d < -9)] = (im[b & (d < -9)] * .4 + np.array(K[4]) * .6).astype(np.uint8)
def put(n, x, y, fr=0):
    A = px.ART[n]; c = px.C(); A['fn'](c, fr) if A['frames'] > 1 else A['fn'](c); px.edge(c); a = c.a; ys, xs = np.nonzero(a[..., 3]); v, u = ys - px.OY + y, xs - px.OX + x; k = (v >= 0) & (v < H) & (u >= 0) & (u < W); im[v[k], u[k]] = a[ys[k], xs[k], :3]
S = [('g_home', 46, 168), ('g_terrace', 184, 166), ('g_shop', 332, 172), ('g_assembly', 440, 166), ('g_flame', 580, 180)]
for n, x, y in S: throw(n[2:], x, y)
T = [('g_marker', 96, 206), ('g_marker', 262, 210), ('g_marker', 494, 212), ('g_seat', 150, 214), ('g_seat', 566, 232), ('g_stall', 396, 226)]
for n, x, y in T: throw(n[2:], x, y)
F = [('c_s_cinder', 116, 226, 8), ('c_s_corona', 214, 206, 8), ('c_s_wick', 300, 212, 8), ('c_s_spark', 338, 226, 32), ('c_s_dusk', 372, 204, 8), ('c_ember', 446, 214, 32), ('c_s_nova', 524, 210, 44), ('c_player', 470, 236, 44), ('c_s_pilot', 604, 226, 8)]
for n, x, y, fr in sorted([(n, x, y, 0) for n, x, y in S + T] + F, key=lambda t: t[2]): put(n, x, y, fr)
# Along the bottom: the same buildings in solid black
Z = 3; big = Image.fromarray(im).resize((W * Z, H * Z), 0); strip = np.full((200, W, 3), 246, np.uint8)
for n, x, y in [('g_home', 50, 172), ('g_terrace', 182, 172), ('g_shop', 328, 172), ('g_assembly', 444, 172), ('g_flame', 580, 172)]:
    c = px.C(); px.ART[n]['fn'](c); ys, xs = np.nonzero(c.a[..., 3]); v, u = ys - px.OY + y, xs - px.OX + x; k = (v >= 0) & (v < 200) & (u >= 0) & (u < W); strip[v[k], u[k]] = 20
o = Image.new('RGB', (W * Z, H * Z + 200 * Z // 2 + 10), (246, 246, 246)); o.paste(big, (0, 0)); s = Image.fromarray(strip).resize((W * Z // 2, 200 * Z // 2), 0); o.paste(s, (W * Z // 4, H * Z + 10)); o.save(out)
