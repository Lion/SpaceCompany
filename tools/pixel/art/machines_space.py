"""
The big machines out by the Sun and among the stars: plasma and antimatter coils, the Dyson
works, the Star Forge and the ship it builds, the Stargate, the extractors and the beacons.
"""
import math
import numpy as np
from px import *
from px import edge
from machines import part, cut, wave, body, lid, deck, hazard, bulb, gauge, vents, shard, stack, tank, run, limb, knob, ring, plinth, TAU, SIL

SUN = ramp('8a2440', 'c8443c', 'f07a34', 'ffb03c', 'ffdc6a', 'fffad0')
ANTI = ramp('4a1a5c', '86308c', 'cc4cb0', 'f47ccc', 'ffb8e4', 'fff0fa')
AQUA = ramp('143c5c', '1c6a7c', '2ca898', '52dcb4', 'a0f8d0', 'f0fff4')
NIGHT = ramp('1c1840', '2c2a5e', '444688', '6468b0', '949cd8', 'd0d8f8')

# ---------------------------------------------------------------- glowing coils: plasma and antimatter
def coil(P, T, U, G, big=0, anti=False):
    def fn(c, f):
        deck(c, -34, 68, 6, 8, 3, NIGHT if anti else SLATE); hazard(c, -14, 6, 28); y = -9 - big; r = 6 + (big > 0)
        with part(c) as t:
            t.r(-20, y - r, 40, 2 * r, P[2])
            for j, k in ((1, 3), (3, 4), (5, 5)): t.r(-20, y - r + j, 40, 2 * r - 2 * j, P[k]) if 2 * r > 2 * j else None
            for i in range(-20, 20):
                h = 2.2 * math.sin(i * .5 - TAU * f / 6) + 1.2 * math.sin(i * .9 + TAU * f / 3); t.r(i, round(y - r + 2 + h * .5), 1, 1, P[4]); t.r(i, round(y + h), 1, 2, WHITE[5])
            t.glowr(-20, y - r, 40, 2 * r, G)
        n = 4 + big
        for i in range(n):
            q = 1 + (wave(f, 1, -i / n) > .4); x = round(-17 + i * 31 / (n - 1)); R = U if i % 2 else T
            with part(c) as t: t.r(x, y - r - 2 - q, 3, 2 * r + 4 + 2 * q, R[3]); t.r(x, y - r - 2 - q, 1, 2 * r + 4 + 2 * q, R[4]); t.r(x + 2, y - r - 1, 1, 2 * r + 3 + q, R[2]); t.r(x, y - r - 2 - q, 3, 2, R[5]); t.r(x, y + r + q, 3, 2, R[1])
        for x in (-33, 19):
            h = 20 + 2 * big; body(c, x, 4 - h, 14, h, CREAM, 3, T); lid(c, x - 1, 1 - h, 16, 4 + big, T); gauge(c, x + 3, 7 - h, .5 + .4 * wave(f, 1, .3 * (x > 0))); vents(c, x + 3, 16 - h, 8, 2)
            if big:
                with part(c) as t: t.tube(x + 6, -4 - h, 2, 5, METAL)
                with part(c) as t: t.ball(x + 7, -7 - h, 3.4, 3.4, P); t.glow(oval(x + 7, -7 - h, 3.4, 3.4), G)
                if (f + (x > 0)) % 2: s = 1 if x < 0 else -1; [c.r(x + 7 + s * a, -7 - h + b, 2, 1, P[5]) for a, b in ((5, 0), (7, -1), (9, 1))]
            for i in range(3): bulb(c, x + 2 + i * 4, 6, (GREEN, GOLD, P)[i], (f + i) % 3 > 0)
        if anti:
            with part(c) as t: t.el(.5, y, 5, 5, NIGHT[1]); t.el(.5, y, 3.8, 3.8, P[3]); t.el(.2, y - .3, 2.6, 2.6, P[5]); t.glow(oval(.5, y, 3.8, 3.8), G)
            a = TAU * f / 6; [c.r(round(math.cos(a + k * math.pi) * 9), round(y + math.sin(a + k * math.pi) * 4), 2, 2, WHITE[5]) for k in (0, 1)]
        c.light(0, 12, 2.6, 'fire' if not anti else '255,120,220')
    return fn
FIRE = (255, 170, 80); MAG = (255, 130, 220); CYA = (130, 255, 220)
art('heater', 'sol', 6)(coil(SUN, ORANGE, WHITE, FIRE)); art('heater2', 'sol', 6)(coil(SUN, RED, TEAL, FIRE, 1))
art('amdrive', 'sol', 6)(coil(ANTI, PURPLE, WHITE, MAG, 0, True)); art('amdrive2', 'sol', 6)(coil(ANTI, INDIGO, GOLD, MAG, 1, True))

# ---------------------------------------------------------------- the Dyson works: assembly, ring, sphere
def sun(c, x, y, r, f, G=FIRE):
    with part(c) as t:
        for k in range(8): a = TAU * (k + (f % 6) / 6) / 8; q = r + 2.4 + (k % 2); w = .22; t.poly([(x + math.cos(a - w) * (r - 1), y + math.sin(a - w) * (r - 1)), (x + math.cos(a) * q, y + math.sin(a) * q), (x + math.cos(a + w) * (r - 1), y + math.sin(a + w) * (r - 1))], SUN[2])
        for q, k in ((r, 2), (r - 1, 3), (r - 3, 4), (r - 6, 5)): q > 0 and t.el(x - (r - q) * .3, y - (r - q) * .3, q, q, SUN[k])
        t.glow(t.a[..., 3] > 0, G)
def panels(c, cx, cy, rx, ry, f, front, n=12, only=None, tilt=0., dirn=1):
    """Solar panels strung round a hoop; they come round one at a time."""
    ring(c, cx, cy, rx, ry, GOLD, front, 1.6, None, tilt)
    for i in range(n):
        if only and i % n not in only: continue
        a = TAU * (i + dirn * f / 6) / n; u, v = math.cos(a) * (rx - 1), math.sin(a) * (ry - 1)
        if (v >= 0) != front: continue
        x, y = cx + u * math.cos(tilt) - v * math.sin(tilt), cy + u * math.sin(tilt) + v * math.cos(tilt); w = max(1.2, 3.8 * abs(math.sin(a))); h = 4.2
        with part(c) as t: R = BLUE if front else INDIGO; t.poly([(x - w, y - h), (x + w, y - h), (x + w, y + h), (x - w, y + h)], R[3 if front else 2]); t.poly([(x - w, y - h), (x + w, y - h), (x - w, y + h * .4)], R[4 if front else 3]); t.r(round(x - w), round(y), round(2 * w), 1, R[1])
def dyson(stage):
    def fn(c, f):
        y = -21; deck(c, -34, 68, 5, 10, 4); hazard(c, -32, 6, 14); hazard(c, 18, 6, 14)
        for s in (-1, 1):
            X = s * 29 - 4; body(c, X, -18, 8, 21, CREAM, 3, TEAL); [c.r(X + 2, -13 + i * 4, 4, 1, CREAM[1]) for i in range(3)]
        if stage < 3: panels(c, 0, y, 27, 9, f, False, 12, (0, 1, 2, 3) if stage == 1 else None); sun(c, 0, y, 10 + (stage > 1), f); panels(c, 0, y, 27, 9, f, True, 12, (0, 1, 2, 3) if stage == 1 else None)
        else: # the finished shell: panels all round, the star blazing through the seams
            y = -25; r = 20; ring(c, 0, y, 27, 6, GOLD, False, 3)
            with part(c) as t:
                o = oval(0, y, r, r); t.fill(o, SUN[4]); v = np.clip((YY + .5 - y) / r, -1, 1); u = (XX + .5) / r; lat = np.arcsin(v) / math.pi * 6; w = np.sqrt(np.clip(1 - v * v, .02, 1)); row = np.floor(lat).astype(int); lon = np.arcsin(np.clip(u / w, -1, 1)) / math.pi * 5 + f / 6 + (row % 2) * .5
                pan = o & ((lat % 1) > .2) & ((lon % 1) > .2); L = -u * .6 - v * .7
                t.fill(pan, BLUE[2]); t.fill(pan & (L > -.1), BLUE[3]); t.fill(pan & (L > .5), BLUE[4]); t.fill(pan & (L < -.52), INDIGO[2]); t.fill(pan & (L > .1) & ((lat % 1) < .42), BLUE[4]); t.fill(o & ~pan & (L < -.3), SUN[3]); t.fill(o & ~oval(0, y, r - 1, r - 1), SUN[2]); t.glow(o & ~pan, FIRE)
            ring(c, 0, y, 27, 6, GOLD, True, 3); [bulb(c, round(math.sin(a) * 25) - 1, round(y + math.cos(a) * 5) - 1, RED, (f + k) % 3 > 0) for k, a in enumerate((-.9, -.45, 0, .45, .9))]; y = -21
        for s in (-1, 1): knob(c, s * 28.5, y + .5, 4.4, ORANGE); c.r(round(s * 28.5) - 1, y - 1, 2, 2, GOLD[5])
        if stage == 1: 
            limb(c, -14, 1, -20 + round(wave(f)), -8, ORANGE, 4); limb(c, -20 + round(wave(f)), -8, -13, -10 + round(wave(f)), CREAM, 3); c.r(-13, -10 + round(wave(f)), 2, 2, WHITE[5]) if f % 2 else [c.r(-13 + a, -10 + b + round(wave(f)), 2, 2, GOLD[5]) for a, b in ((0, 0), (-2, -2), (2, -2), (2, 2))]
        body(c, -11, -3, 22, 10, CREAM, 3, ORANGE); gauge(c, -9, -3, .5 + .4 * wave(f)); [bulb(c, 0 + i * 3, -1, (GREEN, GOLD, RED)[i], (f + i) % 3 > 0) for i in range(3)]; c.r(0, 2, 9, 1, CREAM[1])
        if stage > 1: [bulb(c, x, 6, GOLD, (f + i) % 3 > 0) for i, x in enumerate((-15, 13))]
        c.light(0, 12, 3.4, 'fire')
    return fn
for i in (1, 2, 3): art('dyson' + (str(i) if i > 1 else ''), 'sol', 6)(dyson(i))

# ---------------------------------------------------------------- the Star Forge: the ship is put at (0, -22)
@art('starforge', 'sol', 6, shadow=('oval', 6, -11, 45, 22))
def starforge(c, f):
    def arm(sx, back):
        a = wave(f, 1, .25 * back + .1 * (sx > 0)); x0, y0 = sx * (30 if back else 38), -28 if back else -4
        body(c, x0 - 6, y0 - 7, 12, 11, CREAM, 3, TEAL); x1, y1 = x0 + sx * round(1 + a), y0 - 25 - 3 * (not back); x2, y2 = sx * (17 if back else 20) + round(2 * a), y1 + 8 + round(1.6 * wave(f, 1, .5 * back + .2))
        limb(c, x0, y0 - 9, x1, y1, ORANGE, 5); limb(c, x1, y1, x2, y2, CREAM, 5); knob(c, x0 + .5, y0 - 9, 4, TEAL); knob(c, x1 + .5, y1 + .5, 4, TEAL)
        with part(c) as t: t.poly([(x2 + sx, y2 - 3), (x2 + sx, y2 + 3), (x2 - sx * 5, y2 + 2), (x2 - sx * 5, y2)], IRON[3]); 
        X = x2 - sx * 7; on = (f + 3 * back + (sx > 0)) % 3
        if on: q = on; [c.r(X - 1 + u, y2 + 1 + v, 2, 1, (WHITE[5], BLUE[4], GOLD[4])[i % 3]) for i, (u, v) in enumerate([(0, 0), (0, 1), (-q, -q), (q, -q), (-q - 1, q + 1), (q + 1, q)])]; c.r(X - 1, y2, 3, 3, WHITE[5]); c.glowr(X - 2, y2 - 1, 5, 5, (190, 240, 255))
    with part(c) as t:
        m = oval(0, -13, 45, 23); t.fill(oval(0, -13, 45, 23) | rect(-45, -18, 90, 5), NIGHT[1]); t.fill(m & (np.abs(XX) < 20), NIGHT[2]); [t.fill(m & (XX == x), NIGHT[0]) for x in (-34, -20, -7, 7, 20, 34)]
        t.el(0, -18, 45, 23, SLATE[5]); t.el(0, -17.4, 44, 22.4, SLATE[3]); t.fill(oval(0, -17.4, 44, 22.4) & (XX + YY * 1.5 < -52), SLATE[4])
        for k in range(12): a = TAU * (k + .5) / 12; t.line(math.cos(a) * 34, -18 + math.sin(a) * 17, math.cos(a) * 43, -18 + math.sin(a) * 21.6, SLATE[2])
        t.el(0, -18, 33, 16.6, IRON[1]); t.el(0, -18, 32, 16, SUN[2]); t.el(0, -18, 30.6, 15.2, SUN[4]); t.el(0, -18, 28.6, 14, IRON[1]); t.glow(oval(0, -18, 32, 16) & ~oval(0, -18, 28.6, 14), FIRE)
        t.el(0, -18, 27.6, 13.3, NIGHT[2]); t.el(0, -18, 17, 8, NIGHT[1]); t.el(0, -18, 15.6, 7.2, NIGHT[3]); t.el(0, -18, 10, 4.6, NIGHT[1])
        [t.r(x, -19 + abs(x) // 12, 5, 2, GOLD[3]) for x in (-25, 20)]; [t.r(x, y, 3, 2, GOLD[3]) for x, y in ((-2, -30), (-2, -8))]
        for k in range(9): a = math.pi * (k + .5) / 9; bulb(t, round(math.cos(a) * 41) - 1, round(-18 + math.sin(a) * 20) - 1, GOLD, (f + k) % 3 > 0)
    for s in (-1, 1): arm(s, 1)
    for s in (-1, 1): arm(s, 0)
    body(c, -22, -2, 14, 11, CREAM, 4, ORANGE)
    with part(c) as t: t.r(-20, 0, 10, 5, (18, 60, 84)); [t.r(-19 + i * 2, 4 - h, 1, h, BLUE[4]) for i, h in enumerate((1 + f % 3, 3, 2 + (f + 1) % 3 // 2, 1 + (f + 2) % 3))]; t.glowr(-20, 0, 10, 5, (140, 230, 255))
    c.light(0, -13, 3.6, 'fire')

# ---------------------------------------------------------------- the starship, taking shape
def starship(n):
    def fn(c):
        if n > 3: ring(c, 0, -14, 25, 7, AQUA, False, 3, CYA)
        if n > 1:
            for s in (-1, 1):
                with part(c) as t: P = lambda *q: [(s * a, b) for a, b in q]; R = ORANGE; t.poly(P((7, -20), (22, -7), (24, 0), (20, 2), (7, -3)), R[3 if s < 0 else 2]); t.poly(P((7, -20), (22, -7), (22, -5), (7, -16)), R[5 if s < 0 else 4]); t.poly(P((12, -9), (18, -4), (18, -2), (12, -5)), CREAM[4])
                with part(c) as t: x = s * 23; t.tube(x - 2, -13, 5, 15, CREAM); t.r(x - 2, -8, 5, 2, TEAL[3]); t.dome(x + .5, -12, 2.5, 5, RED); t.r(x - 1, 2, 3, 1, IRON[1])
        if n > 2:
            for x in (-6, 5):
                with part(c) as t: t.poly([(x - 2, -4), (x + 3, -4), (x + 4, 2), (x - 3, 2)], IRON[2]); t.poly([(x - 2, -4), (x, -4), (x - 1, 2), (x - 3, 2)], IRON[4]); t.r(x - 2, 1, 5, 2, AQUA[5]); t.r(x - 1, 3, 3, 1, AQUA[3]); t.glowr(x - 2, 1, 5, 3, CYA)
        else:
            with part(c) as t: t.poly([(-4, -4), (5, -4), (6, 2), (-5, 2)], IRON[2]); t.poly([(-4, -4), (-1, -4), (-2, 2), (-5, 2)], IRON[4])
        with part(c) as t:
            for y in range(-34, -2):
                w = 9.4 * math.sqrt(max(0, 1 - ((y + 12.5) / 22) ** 2)) if y < -12 else 9.4 - (y + 12) * .24; q = max(1, round(w))
                for x in range(-q, q): u = (x + .5) / q; R = ORANGE if y < -27 else TEAL if y in (-26, -25, -9, -8) else CREAM; t.p(x, y, R[3 if u < -.8 else 5 if -.62 < u < -.36 else 4 if u < .1 else 3 if u < .5 else 2 if u < .8 else 1])
            [t.p(x, -11, CREAM[1]) for x in (-6, -3, 2, 5)]
        with part(c) as t: t.el(0, -18, 4.8, 4.4, TEAL[3]); t.el(0, -18, 3.5, 3.2, GOLD[4]); t.r(-2, -20, 2, 1, WHITE[5]); t.r(-3, -19, 1, 2, WHITE[5]); t.glow(oval(0, -18, 3.5, 3.2))
        with part(c) as t: t.poly([(-1, -10), (1, -10), (2, 1), (-2, 1)], ORANGE[4]); t.r(0, -9, 1, 10, ORANGE[2])
        if n > 3:
            ring(c, 0, -14, 25, 7, AQUA, True, 3, CYA); knob(c, .5, -34.5, 2.6, AQUA); c.glow(oval(.5, -34.5, 2.4, 2.4), CYA); [c.r(x, y, 2, 1, WHITE[5]) for x, y in ((-17, -10), (4, -8), (17, -11))]; c.light(0, 5, 2.4, '120,255,220')
    return fn
for i in (1, 2, 3, 4): art(f'starship{i}', 'sol', shadow=None)(starship(i))

# ---------------------------------------------------------------- the Stargate
@art('stargate', 'sol', 6)
def stargate(c, f):
    y, r = -34, 36; u, v = XX + .5, YY + .5 - y; d = np.hypot(u, v); an = np.arctan2(v, u)
    with part(c) as t: t.r(-42, -2, 84, 9, SLATE[2]); t.r(-42, -6, 84, 6, SLATE[4]); t.r(-42, -6, 84, 1, SLATE[5]); t.r(-42, 6, 84, 2, SLATE[1]); [t.r(x, 0, 1, 7, SLATE[1]) for x in (-28, 27)]
    with part(c) as t:
        o = d <= r - 6; t.fill(o, AQUA[1]); s = ((an / TAU * 3 + d / 22 - f / 6 + 5) % 1)
        t.fill(o & (s < .55), AQUA[2]); t.fill(o & (s < .34) & (d > 5), AQUA[3]); t.fill(o & (s < .13) & (d > 6), AQUA[5]); t.fill(o & (d > r - 9) & (s > .3), BLUE[1]); t.fill(d < 9, AQUA[3]); t.fill(d < 6.5, AQUA[4]); t.fill(d < 4, WHITE[5])
        for k in range(5): a, q = k * 2.4 + .4, 12 + (k * 7 + 14 - f * 1.0) % 15; t.r(round(math.cos(a) * q), round(y + math.sin(a) * q), 2, 2, WHITE[5])
        t.glow(o, CYA)
    with part(c) as t:
        m = (d <= r) & (d > r - 7); t.fill(m, CREAM[3]); t.fill(m & (d > r - 1.6), CREAM[5]); t.fill(m & (u * .5 + v * .8 > r * .35), CREAM[2]); t.fill(m & (u * .5 + v * .8 < -r * .4), CREAM[4]); t.fill(m & (d < r - 5.4), AQUA[4]); t.glow(m & (d < r - 5.4), CYA)
    for k in range(9):
        a = TAU * k / 9 - math.pi / 2; ca, sa = math.cos(a), math.sin(a); e = lambda p, q: (ca * p - sa * q, y + sa * p + ca * q); R = ORANGE if k % 3 == 0 else PURPLE; lit = sa * .8 + ca * .5 < .1; on = (k - f * 1.5) % 9 < 4.5
        with part(c) as t: t.poly([e(r - 8, -3), e(r + 3, -5), e(r + 3, 5), e(r - 8, 3)], R[3 if lit else 2]); t.poly([e(r + .8, -4.6), e(r + 3, -5), e(r + 3, 5), e(r + .8, 4.6)], R[4 if lit else 3]); x, q = e(r - 3, 0); bulb(t, round(x) - 1, round(q) - 1, AQUA, on, CYA)
    for s in (-1, 1):
        body(c, s * 31 - 9, -16, 18, 20, CREAM, 4, ORANGE); c.r(s * 31 - 5, -12, 10, 8, NIGHT[1]); [c.r(s * 31 - 4, -11 + i * 2, 3 + (i * 3 + f + (s > 0)) % 5, 1, AQUA[3]) for i in range(3)]; c.glowr(s * 31 - 5, -12, 10, 8, CYA)
    for i in range(3):
        with part(c) as t: w = 34 + i * 5; t.r(-w // 2, -3 + i * 4, w, 4, SLATE[3]); t.r(-w // 2, -3 + i * 4, w, 2, STONE[5]); t.r(-w // 2, i * 4 - 1, w, 1, AQUA[3]); t.glowr(-w // 2, i * 4 - 1, w, 1, CYA)
    c.light(0, 0, 4.4, '120,255,220')

# ---------------------------------------------------------------- exotic matter, and the beacons
def extractor(big=0):
    def fn(c, f):
        b = round(1.4 * wave(f)); y = -9 - big + b; deck(c, -13, 26, 6, 6, 3, NIGHT); r = 5.4 + big
        for s in (-1, 1):
            with part(c) as t: t.curve([(s * 9 + .5, 2), (s * 14, -14 - big), (s * 3 + .5, -20 - 2 * big)], CREAM[3 if s < 0 else 2], 3); t.curve([(s * 9 - .5, 2), (s * 14 - 1, -14 - big), (s * 3 - .5, -20 - 2 * big)], CREAM[5 if s < 0 else 3], 1)
        with part(c) as t: t.poly([(-6, 3), (-3, -1), (4, -1), (7, 3)], PURPLE[3]); t.poly([(-6, 3), (-3, -1), (-1, -1), (-3, 3)], PURPLE[4]); t.r(-1, -3, 3, 2, AQUA[4])
        tl = .5 * wave(f, 1, .1); ring(c, .5, y, 10, 3.6, WHITE, False, 1.7, None, tl); big and ring(c, .5, y, 10, 3.6, GOLD, False, 1.7, None, -tl + 1.2)
        with part(c) as t: t.ball(.5, y, r, r, AQUA); t.glow(oval(.5, y, r, r), CYA)
        ring(c, .5, y, 10, 3.6, WHITE, True, 1.7, None, tl); big and ring(c, .5, y, 10, 3.6, GOLD, True, 1.7, None, -tl + 1.2)
        with part(c) as t: t.tube(-3, -22 - 2 * big, 7, 5, PURPLE); t.r(-4, -22 - 2 * big, 9, 2, PURPLE[5]); 
        with part(c) as t: bulb(t, 0, -24 - 2 * big, AQUA, f < 3, CYA)
        if f % 2: c.r(0, -16 - 2 * big, 1, max(1, round(y - r) + 16 + 2 * big), AQUA[5])
        hazard(c, -11, 6, 8); [bulb(c, 2 + i * 4, 6, AQUA, (f + i) % 3 > 0, CYA) for i in range(2 + (big > 0))]; c.light(0, 7, 1.8, '120,255,220')
    return fn
art('extractor', 'stars', 6)(extractor()); art('extractor2', 'stars', 6)(extractor(1))
LAMP = ramp('6a3a4c', 'a8703c', 'e4b44c', 'ffe07a', 'fff2b4', 'ffffff')
def beacon(L, T, col, kind):
    def fn(c, f):
        g = tuple(int(q) for q in col.split(',')); y = -29
        with part(c) as t: t.el(0, 5, 10.5, 4, CREAM[1]); t.r(-10, 2, 21, 3, CREAM[2]); t.el(0, 2, 10.5, 4, CREAM[4]); t.r(-10, 3, 1, 2, CREAM[3])
        for k, x in enumerate((-8, -1, 6)): bulb(c, x, 5 + (k == 1), L, (f + k) % 3 > 0, g)
        with part(c) as t:
            for j in range(-20, 3):
                w = 2.6 + (j + 20) * .15; q = round(w); R = T if (j + 20) % 8 in (3, 4, 5) else CREAM
                for x in range(-q, q + 1): u = x / q; t.p(x, j, R[4 if u < -.2 else 3 if u < .5 else 2 if u < .9 else 1])
        with part(c) as t: t.r(-5, -22, 11, 3, METAL[3]); t.r(-5, -22, 11, 1, METAL[5]); t.r(-4, -20, 9, 1, METAL[1])
        a = .55 * wave(f, 1, 1 / 12); ring(c, .5, y, 9.6, 3.2, T, False, 1.7, g, a)
        if kind == 0:
            with part(c) as t: t.ball(.5, y, 5.6, 5.6, L); t.glow(oval(.5, y, 5.6, 5.6), g)
        elif kind == 1: shard(c, .5, y + 6, 8, 14, L, 0, g)
        else:
            with part(c) as t:
                for k in range(8): q = TAU * k / 8; e = 8.6 if (k + f // 1) % 2 else 7; t.poly([(.5 + math.cos(q - .35) * 4, y + math.sin(q - .35) * 4), (.5 + math.cos(q) * e, y + math.sin(q) * e), (.5 + math.cos(q + .35) * 4, y + math.sin(q + .35) * 4)], L[3])
                t.el(.5, y, 5, 5, L[4]); t.el(0, y - .5, 3, 3, L[5]); t.glow(t.a[..., 3] > 0, g)
        ring(c, .5, y, 9.6, 3.2, T, True, 1.7, g, a); c.light(0, 7, 2.6, col)
    return fn
CORAL = ramp('6a1c3c', 'a8344a', 'e45c54', 'ff8c70', 'ffc09c', 'fff2dc')
art('beacon', 'ooli', 6)(beacon(CORAL, ORANGE, '255,122,100', 0)); art('beacon2', 'barnard', 6)(beacon(BLUE, INDIGO, '140,170,255', 1)); art('beacon3', 'sirius', 6)(beacon(LAMP, GOLD, '255,244,200', 2))
