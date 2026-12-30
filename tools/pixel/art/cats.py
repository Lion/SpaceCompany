"""
The six cats: Otto, Mario, Nova, Cosmo, Molly and Luna. Same frames as people (see people.py): for each of down,
up, left and right, eight of walking and four of sitting about. Paws are at about y = 4.
"""
from px import *
from people import mirror

BLACK = ramp('0e0b18', '1c1828', '2b2639', '3d374e', '575069', '7d7590')
FUR = ramp('8b7f8e', 'c4b8c2', 'ded5da', 'f1ebea', 'fdfaf6', 'ffffff')
GINGER = ramp('6e2a1c', 'a8481f', 'd0692a', 'ec8c3c', 'f9b062', 'ffd394')
GOLDEN = ramp('8a4a22', 'b8692e', 'd98f48', 'ecb068', 'f8cd90', 'ffe8c0')
TAWNY = ramp('2a1c1c', '4a332a', '6e4e38', '8f6c4a', 'b08c60', 'd0b084')
SMOKE = ramp('34303e', '544f60', '726d7c', '8f8a97', 'aba6b0', 'c9c4ca')
SAND = ramp('6e4e38', '94704e', 'b08c62', 'c9a677', 'dfc194', 'f2dcb4')
GREY = ramp('38343c', '55505a', '736d76', '928b91', 'b1aaac', 'd0cac8')
CREAM = ramp('8f6a4c', 'b98f68', 'd8b088', 'ebc9a0', 'f7dfbd', 'fff0d8')
PEACH = ramp('8a6a68', 'b08e86', 'cdaea2', 'e2c8ba', 'f0ddd0', 'fbf0e6')
EYES = dict(copper=ramp('8a4a1a', 'e0923c', 'ffd08a'), green=ramp('1d5a34', '4db45a', 'a6e86e'), gold=ramp('8a5a10', 'e8b02c', 'ffe07a'), olive=ramp('4e5a12', 'c4c83a', 'f0f08a'), lime=ramp('4a6a18', 'b8d048', 'eef59a'))
#   coat, white: the colour of chest, muzzle and paws; patches: [colour, x, y, size]; fluff: long hair
#   dabs: white either side of the nose, a black chin, a white throat and black front paws; smudge: one white dab, to one side
#   fold: folded ears, a studded collar, a dark tail. Sitting sideways she's curled up asleep; sitting with her back to you, about to pounce
#   chin: only the chin is pale; flame: a streak of the second patch colour up the forehead; mask: a face of the first patch colour, with a white chin
CATS = dict(
    Otto=dict(coat=BLACK, white=FUR, eyes='green', fluff=1, w=1, smudge=1),
    Mario=dict(coat=GOLDEN, white=ramp('b88a68', 'dcb48c', 'f2d4ae', 'fbe0b8', 'ffeccb', 'fffaf0'), eyes='gold', stripes=1, fluff=1, chin=1),
    Nova=dict(coat=TAWNY, white=SAND, eyes='gold', patches=[[TAWNY[0]] + TAWNY[:5], GINGER], small=1, fluff=1, flame=1),
    Cosmo=dict(coat=GREY, white=FUR, eyes='lime', patches=[CREAM, GREY[1:] + GREY[-1:]], small=1, fluff=1, mask=1),
    Molly=dict(coat=BLACK, white=FUR, eyes='olive', w=4, loaf=1, dabs=1, sleepy=1),
    Luna=dict(coat=SMOKE, white=[SMOKE[1], SMOKE[2], SMOKE[3], SMOKE[4], SMOKE[4], SMOKE[5]], eyes='copper', w=1, fold=1))

def el(cx, cy, rx, ry): return oval(cx, cy, rx, ry)
def paint(o, m, R, y0, y1):
    """Fur: light on top, dark underneath."""
    h = max(1, y1 - y0); o.fill(m, R[3]); o.fill(m & (YY < y0 + h * .25), R[4]); o.fill(m & (YY > y0 + h * .72), R[2])
def coat(o, m, K, y0, y1, seed=0):
    paint(o, m, K['coat'], y0, y1)
    if K.get('patches'):
        for i, (x, y, r) in enumerate([(-6, -2, 3.2), (3, -4, 2.6), (-1, 1, 2.4), (8, -11, 3), (-4, -14, 3.4), (3, -8, 2.2), (-9, -6, 2.4), (6, -2, 2.4)]): paint(o, m & (el(x + seed, y, r, r * .8) | el(x + seed + 1.6, y + 1, r * .6, r * .6)), K['patches'][i % 3 == 1], y0, y1)
    if K.get('stripes'): o.fill(m & ((XX + YY // 3 + seed) % 4 == 0) & (YY < y0 + (y1 - y0) * .62), K['coat'][2])
def outline(c, o):
    m = o.a[..., 3] > 0; d = m.copy()
    for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)): d |= np.roll(m, s, ax)
    c.fill(d & ~m, INK); c.put(o)

def asleep(o, R, up):
    """Luna, curled up: a round back, folded ears, and the dark end of her tail over her nose."""
    b = el(-2, -1 - up / 2, 11.6, 7.4 + up); top = -8.4 - up * 1.5
    o.fill(b, R[3]); o.fill(b & el(-3, -3.6 - up / 2, 10.6, 5.8 + up), R[4]); o.fill(el(-4, top + 2, 4.6, 1.2), R[5]); o.fill(b & (YY > 2), R[2])
    for x in (-8, -4.5, -1): o.curve([(x, top + 1 + abs(x + 2) * .15), (x + 1.2, top + 3), (x + .6, top + 5)], R[2])
    # the face
    x, y = 6, -1.4; m = el(x, y, 6.6, 4.6) | el(x, y + 1.4, 6.9, 3.2); o.fill(el(x, y + .4, 7.8, 5.6), R[0]); o.fill(m, R[4]); o.fill(m & (YY < y - 2), R[5]); o.fill(m & (YY > y + 2), R[3])
    for s in (-1, 1): X = round(x + s * 4.2); Y = round(y - 4 + s * .6); o.fill(el(X, Y, 2.9, 2.3), R[0]); o.fill(el(X, Y, 2.3, 1.7), R[4]); o.r(X - 1 + (s > 0), Y + 1, 3, 1, R[2]); o.p(X + s * 2, Y, R[2])
    y = round(y)
    for e in (-4, 2): o.p(x + e, y, INK); o.r(x + e + 1, y + 1, 2, 1, INK); o.p(x + e + 3, y, INK)
    o.p(x, y + 1, PINK[3]); o.fill(el(x, y + 3, 2.6, 1.2), R[5]); o.p(x, y + 2, PINK[2])
    # Her thigh, and the tail coming out from under it: the same fur, a faint shadow at the root and a firm one by the dark tip
    o.fill(el(-6, -.4, 6, 4.8), R[3]); o.fill(el(-6.6, -1.6, 4.8, 3), R[4]); o.curve([(-9, -4.6), (-1, -7), (-.6, .6)], R[2])
    n = 70; P = [(-1 + np.cos(a) * 11, -.6 + np.sin(a) * 6, 3 - 1.4 * q, q) for q, a in ((k / n, 2.75 - 2.25 * k / n) for k in range(n + 1))]
    for x, y, r, q in P:
        if q > .12: o.fill(el(x, y - .9, r + .4, r * .85 + .5) & (o.a[..., 3] > 0), R[2 if q < .5 else 1])
    for x, y, r, q in P: o.fill(el(x, y, r, r * .85), R[3])
    for x, y, r, q in P:
        o.p(round(x), round(y + r * .75), R[2])
        if .1 < q < .78: o.p(round(x), round(y - r * .55), R[4])
    tip = [p for p in P if p[3] > .78]
    for x, y, r, q in tip: o.fill(el(x, y, r, r * .85), R[1])
    for x, y, r, q in tip[::2]: o.p(round(x), round(y - r * .5), R[2])

def head(o, K, d, x, y, blink):
    """d: facing us; u: away; r: to the right. (x, y): the middle of the face."""
    W, E = K['white'], EYES[K['eyes']]; R = K['coat']; f = K.get('fluff', 0); fat = K.get('loaf', 0)
    ears = ((-4, -1), (4, 1)) if d != 'r' else ((-3, -1), (3, 0))
    for ex, s in ears if not K.get('fold') else ():
        o.poly([(x + ex - 2.6, y - 3), (x + ex + s * 1.4, y - 8.4 - f), (x + ex + 2.6, y - 3)], R[3 if s < 0 else 2])
        if d != 'u': o.poly([(x + ex - 1, y - 4), (x + ex + s, y - 6.6), (x + ex + 1.4, y - 4)], PINK[3])
    m = el(x, y, 6.6 + f * .5 + fat * .6, 5.2) | (el(x, y + 2, 7.4, 3.4) if f or fat else el(x, y + 1.6, 6.2, 3)); coat(o, m, K, y - 5, y + 5, round(x))
    if K.get('fold'):
        for ex, s in ears: X = round(x + ex) - 1; Y = round(y) - 6; o.r(X, Y, 3, 1, R[4]); o.r(X - (s < 0), Y + 1, 4, 1, R[3]); o.r(X - (s < 0), Y + 2, 4, 1, R[1])
        o.r(round(x) - 4, round(y) + 5, 9, 1, BLACK[1]); [o.p(round(x) + q, round(y) + 5, WHITE[5]) for q in (-3, 0, 3)]
        if d != 'u': o.r(round(x) + (2 if d == 'r' else 0), round(y) + 6, 2, 2, ORANGE[4])
    if d == 'u': return
    fx = x + (3 if d == 'r' else 0)
    mz = el(fx, y + 2.8, 3.4 if d == 'd' else 3, 2.3)
    if K.get('dabs'): mz = el(fx - 1.6, y + 2.8, 1.7, 1.3) | el(fx + 1.6, y + 2.8, 1.7, 1.3) | (el(fx, y + 6, 6, 2) & (YY > y + 4))
    if K.get('smudge'): mz = el(fx - 1.6, y + 3, 1.9, 1.7) | el(fx - .6, y + 1.4, 1.3, 1.7)
    if K.get('chin'): mz = el(fx, y + 4, 3, 1.7)
    if not K.get('patches'): o.fill(m & mz, W[4]); o.fill(m & mz & (YY > y + 3), W[3])
    elif K.get('mask'): paint(o, m & (el(fx - .6, y + 1, 4.6, 4.2) | el(fx - 2, y - 3, 2.6, 3)), CREAM, y - 5, y + 7); o.fill(m & el(fx - .6, y + 4.4, 2.6, 1.3), FUR[4])
    elif K.get('flame'): paint(o, m & polygon([(fx - .6, y - 5), (fx + 1.6, y - 5), (fx + 1.4, y + 2), (fx - 1, y + 2)]), GINGER, y - 6, y + 9); o.fill(m & el(fx, y + 4, 2.2, 1.2), FUR[3])
    else: paint(o, m & el(fx - 3.4, y - 1, 3.4, 4), K['patches'][0], y - 5, y + 3); o.fill(m & el(fx, y + 3, 2.4, 1.7), K['patches'][1][4])
    for X in ((x - 4, x + 2) if d == 'd' else (x + 1,)):
        X = round(X)
        if blink: o.r(X, round(y) + 1, 3, 1, INK)
        else:
            o.r(X, round(y) - 1, 3, 3, E[1]); o.r(X + 1, round(y) - 1, 1, 3, INK); o.p(X, round(y) - 1, WHITE[5]); o.r(X, round(y) + 1, 1, 1, E[2])
            if K.get('sleepy'): o.r(X, round(y) - 1, 3, 1, R[1])
    if d == 'r': o.r(round(x + 5), round(y) - 1, 1, 3, E[1]) if not blink else o.r(round(x + 5), round(y) + 1, 1, 1, INK)
    o.r(round(fx) - (d == 'd'), round(y) + 2, 2, 1, PINK[3]); o.p(round(fx) - (d == 'd'), round(y) + 3, INK if not K.get('patches') else BLACK[2])

def tail(o, K, pts, tip=True):
    R = K['coat']; w = 5 if K.get('fluff') else 3; [o.line(*a, *b, R[2], w) for a, b in zip(pts, pts[1:])]; [o.line(a[0] - .6, a[1] - .4, b[0] - .6, b[1] - .4, R[3], w - 1) for a, b in zip(pts, pts[1:])]
    if K.get('patches'): x, y = pts[-1]; o.fill((o.a[..., 3] > 0) & el(x, y, 2.6, 2.6), K['patches'][0][3])
    if K.get('fold'): x, y = pts[-1]; o.fill((o.a[..., 3] > 0) & el(x, y, 3, 4), R[1])
    if K.get('stripes'): m = np.zeros_like(XX, bool); [m.__ior__(el(x, y, 2, .8)) for x, y in pts[1:]]; o.fill(m & (o.a[..., 3] > 0), R[1])

def cat(K):
    def fn(c, fr):
        row, i = divmod(fr, 12); d = 'durr'[row]; walk = i < 8; blink = i == 11; o = C(); W, R = K['white'], K['coat']; w = K.get('w', 0); s = K.get('small', 0); bob = -1 if walk and i % 4 in (1, 2) else (1 if i == 9 else 0); paws = W if not K.get('patches') and not K.get('dabs') else R
        step = [0, 1, 2, 1, 0, -1, -2, -1][i] if walk else 0; sway = [0, 1, 1, 0][i % 4]
        if K.get('loaf') and not walk:
            # Flat out on her side, belly and all, whichever way you look at her: breathing, and the odd flick of the tail
            up = i == 9; tail(o, K, [(-13, 1), (-18, 3), (-21, 2 if i != 10 else -1), (-23, 0 if i != 10 else -4)])
            o.r(-13, 1, 7, 3, R[1]); o.r(3, 1, 9, 3, R[1])                                                 # the far legs
            m = (el(-2, -2 - up * .5, 13, 6 + up * .5) | el(-8, -1, 7.4, 6) | el(6, -1, 6, 5)) & (YY < 5); coat(o, m, K, -8, 5)
            o.fill(m & el(-2, 3, 10, 4.2), W[4]); o.fill(m & el(-2, 5, 9, 2), W[2])                          # a great deal of tummy
            for x, n in ((-16, 8), (3, 9)): o.r(x, 3, n, 3, R[3]); o.r(x, 5, n, 1, R[2])
            o.r(-18, 3, 3, 3, W[4]); o.r(12, 3, 2, 3, R[4])
            head(o, K, 'd', 12, -4, blink or i == 8); outline(c, mirror(o) if row == 2 else o); return
        if K.get('fold') and not walk and d == 'r':
            # Curled up asleep, nose under tail
            asleep(o, K['coat'], .8 if i in (9, 10) else 0); outline(c, mirror(o) if row == 2 else o); return
        if K.get('fold') and not walk and d == 'u':
            # Flat to the ground, bottom in the air, about to pounce
            q = [0, 1, 0, -1][i % 4]; tail(o, K, [(-8, -4), (-13, -6), (-15, -10 + q)]); o.r(-7 + q, 0, 3, 5, R[2]); m = el(-5 + q, -3, 6, 5) | el(2, 0, 8, 4); coat(o, m, K, -8, 4)
            o.r(4, 3, 6, 2, W[3]); head(o, K, 'r', 9, -3, False); outline(c, o); return
        if d == 'r':
            L = 7 + w * .8 - s * .6; y = -2 + bob
            for x, ph in ((-L + 2.4, 1), (L - 3.4, -1)): o.r(round(x + 1.6 - step * ph), y + 2, 2, 3 - (bob < 0) + 0, R[1])                    # the far legs
            tail(o, K, [(-L + 1, y - 1), (-L - 3, y - 2), (-L - 4, y - 7), (-L - 2 + sway, y - 11)])
            m = el(-1, y, L, 3.6 + w * .5) | el(L - 4, y - 1, 3.6, 3.8) | el(-L + 3, y - .4, 3.6, 3.6); coat(o, m, K, y - 4, y + 4)
            if not K.get('patches'): o.fill(m & el(L - 2, y + 1.4, 3, 3.4), W[4]); o.fill(m & el(0, y + 4.4, L - 2, 2.2), W[2] if not K.get('smudge') else R[1])
            for x, ph in ((-L + 2, 1), (L - 4, -1)): X = round(x + step * ph); o.r(X, y + 2, 3, 2 - bob, R[3] if x < 0 else (W[4] if not K.get('patches') and not K.get('dabs') else R[3])); o.r(X, 3, 3, 2, W[4] if K.get('dabs') and x < 0 else paws[4 if paws is W else 3])
            if K.get('fluff'): o.fill(el(L - 2.4, y - .4, 3.4, 4.4), W[4]); [o.p(round(L - 4) + q, y + 4, W[3]) for q in (0, 2, 4)]
            head(o, K, 'r', L - 1, y - 6, blink)
        elif walk:
            y = -2 + bob; 
            if d == 'd': tail(o, K, [(2, y - 4), (6 + w, y - 8), (6 + w + sway, y - 13)])
            for x, ph in ((-3.6 - w * .6, 1), (1.6 + w * .6, -1)): o.r(round(x), y + 2, 3, 2 - bob + (step * ph > 0), paws[4 if paws is W else 3])
            m = el(0, y - 1, 5.6 + w - s * .5, 5); coat(o, m, K, y - 6, y + 4)
            if d == 'd':
                if not K.get('patches'): o.fill(m & (el(0, y - 1, 4.6, 3.6) if K.get('fluff') else el(0, y + 1, 3.6 + w * .5, 4.6)), W[4])
                head(o, K, 'd', 0, y - 7, blink)
            else: head(o, K, 'u', 0, y - 7, False); tail(o, K, [(0, y + 1), (sway, y - 4), (2 + sway, y - 9)])
        else:
            hd = i == 9; y = 0
            if d == 'd': tail(o, K, [(3, 3), (8 + w, 3), (9 + w, 0), (7 + w + sway, -3)])
            m = el(0, 0, 6.2 + w - s * .5, 5) | el(0, -3, 4.8 + w * .6, 5); coat(o, m & (YY < 5), K, -8, 5)
            if d == 'd':
                if K.get('fluff'): o.fill(m & (el(0, -4, 5, 3.6) | polygon([(-3, -2), (3, -2), (0, 2)])), W[4]); o.fill(m & el(0, -1, 3, 1.4), W[3]); o.p(-1, 2, W[3])
                elif not K.get('patches'): o.fill(m & el(0, -1.4, 3 + K.get('fluff', 0) * 1.4, 5.4) & (YY < 5), W[4]); o.fill(m & el(0, 1.4, 3, 2.6) & (abs(XX) == 0), W[2])
                else: paint(o, m & el(2, -1, 2, 3), K['patches'][0], -4, 3)
                for x in (-4, 1): o.r(x, 3, 3, 2, paws[4 if paws is W else 3])
                head(o, K, 'd', 0, -10 + hd, blink)
            else: head(o, K, 'u', 0, -10 + hd, False); tail(o, K, [(0, 3), (5, 4), (8 + w, 2 - sway)])
        outline(c, mirror(o) if row == 2 else o)
    return fn

def portrait(K):
    def fn(c):
        o = C(); R, W, E = K['coat'], K['white'], EYES[K['eyes']]; f, fat = K.get('fluff', 0), K.get('loaf', 0); q = C()
        def fur(m, P, t, b, y0, y1): q.fill(m, P[b]); q.fill(m & (XX + (YY - y0) * .6 < -4), P[t]); q.fill(m & (YY > y0 + (y1 - y0) * .78), P[b - 1])
        body = el(0, -4, 19 + fat * 4, 14); fur(body, R, 4, 3, -18, 4)
        if not K.get('patches'): q.fill(body & el(0, -6, 9 + f * 4, 14), W[4]); q.fill(body & el(3, -5, 8 + f * 4, 12) & (XX > 3), W[3])
        if f: [q.poly([(x - 3, -15), (x, -6 + abs(x) // 4 * -1), (x + 3, -15)], W[4 if x < 4 else 3]) for x in (-12, -7, -2, 3, 8, 13)]
        for s in (-1, 1) if not K.get('fold') else ():
            q.poly([(s * 4, -39), (s * 16, -54 - f * 2), (s * 19, -32)], R[4 if s < 0 else 2]); q.poly([(s * 9, -39), (s * 15, -49), (s * 16.5, -35)], PINK[2]); q.poly([(s * 10.6, -39), (s * 14.6, -46), (s * 15.4, -36)], PINK[3])
            if f: q.line(s * 9, -38, s * 13, -45, W[4], 2); q.line(s * 15, -53, s * 16, -57, R[2])
        w = 19 + fat * 2.4 + K.get('fold', 0) * 1.4; m = el(0, -29, w, 14) | el(0, -24, w + .6 + f, 10.4); fur(m, R, 4, 3, -43, -14)
        if f: [q.poly([(s * (w - 2), -27 + j), (s * (w + 5), -21 + j), (s * (w - 4), -19 + j)], R[3 if s < 0 else 2]) for s in (-1, 1) for j in (0, 5)]
        if K.get('fold'):
            for s in (-1, 1): q.fill(el(s * 12, -41, 6.4, 4), R[4 if s < 0 else 3]); q.fill(el(s * 13.6, -38.4, 5.8, 3.2), R[1]); q.fill(el(s * 13.2, -39.2, 5, 2.4), R[2])
            q.fill(el(0, -11, 14, 3.4) & (YY > -11), BLACK[1]); [q.r(x, -10 + (abs(x) < 7), 2, 2, WHITE[5]) for x in (-10, -5, 4, 9)]; q.poly([(-3, -7), (4, -7), (3, -3), (0, -1), (-2, -3)], ORANGE[3]); q.r(-1, -6, 2, 2, ORANGE[5])
        if K.get('flame'):
            A, B = K['patches']; [fur(m & el(x, y, rx, ry), A, 4, 3, -43, -14) for x, y, rx, ry in ((-13, -39, 5, 3), (12, -40, 6, 3), (-19, -23, 3, 5), (18, -26, 3, 6), (5, -41, 2, 5))]
            fur(m & polygon([(-3, -44), (2, -45), (4, -34), (2, -24), (-3, -24), (-5, -34)]), B, 4, 3, -43, -10); fur(m & (el(-8, -19, 6, 4.4) | el(8, -19, 6, 4.4)), W, 4, 3, -30, -10)
        elif K.get('mask'):
            A, B = K['patches']; fur(m & (el(0, -24, 14, 10) | polygon([(-12, -26), (-9, -44), (0, -45), (3, -26)])), A, 4, 3, -43, -9); [fur(m & el(x, y, rx, ry), B, 4, 2, -43, -14) for x, y, rx, ry in ((9, -40, 4, 4), (19, -28, 3, 5), (-19, -24, 2, 4))]
        elif K.get('patches'):
            A, B = K['patches']; fur(m & (polygon([(-1, -45), (-24, -45), (-24, -20), (-9, -22), (-3, -30)])), A, 4, 3, -43, -14); fur(m & (el(12, -40, 7, 6) | el(15, -21, 5, 5)), A, 4, 3, -43, -14); fur(m & (el(-13, -20, 7, 4.6) | el(4, -42, 4, 5)), B, 4, 3, -43, -14)
        if K.get('stripes'):
            for x0, y0, x1, y1 in ((0, -43, 0, -36), (-6, -42, -4, -37), (6, -42, 4, -37), (-20, -30, -14, -28), (-20, -25, -14, -24), (20, -30, 14, -28), (20, -25, 14, -24)): q.line(x0, y0, x1, y1, R[2], 2)
        mz = el(0, -20.5, 9.6, 6.6)
        if K.get('dabs'): mz = el(-4, -20, 4.4, 3) | el(4, -20, 4.4, 3) | (el(0, -10, 15, 7) & (YY > -16))
        if K.get('smudge'): mz = polygon([(-2, -26), (2, -26), (1, -20), (0, -15), (-8, -15), (-8, -20), (-4, -22)]) | el(-4.5, -18, 4.4, 3.4)
        if K.get('chin'): mz = el(0, -17, 8, 3.6)
        P = K['patches'][1] if K.get('patches') else W; q.fill(m & (mz if not K.get('patches') else el(0, -20, 7, 5) if not K.get('fluff') else np.zeros_like(m)), P[4])
        if K.get('flame'): mz = np.zeros_like(m); q.fill(m & el(0, -17, 5, 2.6), FUR[4])
        if K.get('mask'): mz = np.zeros_like(m); q.fill(m & el(-1, -16.6, 6, 2.8), FUR[4]); q.fill(m & el(1, -15.4, 5, 1.4), FUR[3]); q.fill(m & el(2, -17, 8, 3) & mz, P[3])
        for x in (-10, 10):
            shy = 1 if K['eyes'] == 'lime' else 0; e = el(x, -29, 4.8 + shy * .6, 4.6 + shy * .6); q.fill(el(x, -29, 6 + shy * .6, 5.8 + shy * .6), INK); q.fill(e, E[1]); q.fill(e & (YY > -29), E[2]); q.fill(e & el(x, -29, 1.6 + f * 1.4 + shy * 1.4, 4.4), INK); q.r(x - 3, -32, 2, 2, WHITE[5]); q.p(x + 2, -27, WHITE[5])
            if K.get('sleepy'): q.fill(el(x, -29, 6, 5.8) & (YY < -29), R[3]); q.r(x - 5, -29, 11, 1, INK)
        if K is CATS['Mario']: q.line(-15, -36, -6, -33, R[1], 2); q.line(15, -36, 6, -33, R[1], 2)
        q.m(-2, -24, ['ppppp', '.ppp.', '..p..'], dict(p=PINK[3])); q.p(-1, -24, PINK[5]); q.m(-4, -21, ['....k....', 'k...k...k', '.kkk.kkk.'], dict(k=BLACK[1] if P is not BLACK else FUR[0]))
        if K.get('smudge'): [q.p(x, y, BLACK[5]) for x, y in ((1, -19), (2, -19), (3, -19), (4, -20), (4, -21))]
        for s in (-1, 1): [q.line(s * 11, y, s * 23, y + dy, FUR[4]) for y, dy in ((-22, -2), (-20, 0), (-18, 2))]
        q.a[OY - 5:] = 0; outline(c, q); c.a[OY - 5:] = 0
    return fn
for n, K in CATS.items(): art('c_cat' + n, 'common', frames=48, shadow=None)(cat(K)); art('p_cat' + n, 'common', shadow=None)(portrait(K))
