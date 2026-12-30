"""
Who lives on the Moon, Venus, Mars and in the Belt. The same kit as people.py: a look each, and nobody shares one.
Two of them are machines, and have heads of their own: Dot, who sweeps, and the Maintenance Bot, who writes poetry.
"""
from px import *
import people, people_faces
from people import LOOKS, PAGE, HEADS, HAIRS as H_, SKIN as SK, DENIM, person, squash, body, mirror, over, tint
from people_faces import KIND, mass, bust, _reg

COPPER = ramp('3c1c34', '6a3238', '9c5438', 'c98048', 'eab070', 'ffe0a8'); MINT = ramp('1c4456', '2f6a70', '4f9c8c', '86c8a8', 'bce8c4', 'ecfce0'); LEMON = ramp('6a4438', '9a7038', 'cca044', 'f0d060', 'faea94', 'fffcd4')
PLUM = ramp('2a1634', '46224c', '6c3260', '94506e', 'bc7c88', 'e4b4ac'); MOSS = ramp('22303c', '364a40', '556a44', '7c9050', 'aab86c', 'd8dc9c'); FOG = ramp('3a3a5c', '585c7e', '80889e', 'a8b4bc', 'd0dad8', 'f4f8ee'); ASH = ramp('201a34', '342c48', '4c4460', '6a627a', '908a9c', 'c0bcc4')
SILVER = [WHITE[0], WHITE[1], WHITE[2], WHITE[3], WHITE[4], WHITE[5]]; GREY = ramp('343050', '504c6c', '74708c', '9c98ac', 'c4c2cc', 'eceaea')

def folk(pg, n, skin, hair, style, top, legs, mood, eyes, lashes=0, **k):
    n = 'w_' + n; LOOKS[n] = dict(skin=SK[skin], hair=hair, style=style, top=top, legs=legs, shoes=k.pop('shoes', IRON), mood=mood, eyes=eyes, lashes=lashes, **k); PAGE[n] = pg; return n
NEW = [
  # the Moon
  folk('moon', 'beryl', 0, GREY, 'bob', PLUM, DARKWOOD, ('kind', 'smile'), BLUE, 1, skirt=PLUM, ears=ORANGE, glasses=GOLD[3], extras=dict(coat=FOG, buttons=GOLD)),
  folk('moon', 'winnie', 3, H_['black'], 'curly', LEMON, DENIM, ('up', 'grin'), WOOD, 1, extras=dict(bib=TEAL, strap=RED)),
  folk('moon', 'fergus', 0, RED, 'short', WHITE, SLATE, ('kind', 'smile'), GREEN, wide=1, beard=('tash', RED), hat=('cap', WHITE, PINK), extras=dict(stripes=PINK, apron=WHITE, tie=PINK)),
  # Venus
  folk('venus', 'ines', 1, H_['dark'], 'messy', WOOD, CREAM, ('stern', 'open'), WOOD, 1, goggles=1, gy=-26, shoes=DARKWOOD, gloves=DARKWOOD, extras=dict(scarf=WHITE, belt=DARKWOOD)),
  folk('venus', 'mungo', 3, H_['white'], 'bald', INDIGO, INDIGO, ('kind', None), WOOD, wide=1, beard=('short', WHITE), glasses=GOLD[3], extras=dict(stripes=WHITE, apron=MINT)),
  folk('venus', 'nadia', 2, H_['auburn'], 'sweep', PURPLE, DENIM, ('calm', 'smirk'), GREEN, 1, hat=('kerchief', ORANGE, GOLD), extras=dict(bib=PURPLE, strap=GOLD)),
  folk('venus', 'sunniva', 0, H_['white'], 'long', MINT, SLATE, ('up', 'small'), TEAL, 1, skirt=TEAL, shoes=WOOD, gloves=WOOD, extras=dict(apron=WOOD, medal=BLUE)),
  # Mars
  folk('mars', 'priya', 2, H_['black'], 'pony', GREEN, WOOD, ('kind', 'smile'), WOOD, 1, tie=GOLD, shoes=DARKWOOD, gloves=WOOD, extras=dict(apron=STRAW, scarf=PINK)),
  folk('mars', 'theo', 3, H_['dark'], 'curly', WHITE, DARKWOOD, ('up', 'open'), WOOD, glasses=RED[2], extras=dict(apron=DARKWOOD, tie=TEAL)),
  folk('mars', 'anselm', 1, H_['white'], 'sweep', BLUE, SLATE, ('up', 'small'), BLUE, beard=('tash', WHITE), glasses=IRON[2], extras=dict(coat=WHITE, medal=METAL, tie=GREEN)),
  folk('mars', 'hettie', 0, STRAW, 'pony', RED, RED, ('up', 'grin'), GREEN, 1, tie=RED, goggles=1, gy=-25, gloves=DARKWOOD, extras=dict(stripes=WHITE, belt=IRON, collar=WHITE)),
  folk('mars', 'wilf', 0, GREY, 'short', LEMON, LEMON, ('kind', None), SLATE, wide=1, beard=('short', GREY), hat=('brim', LEMON, LEMON), shoes=GREEN, extras=dict(buttons=IRON)),
  folk('mars', 'june', 1, H_['auburn'], 'buns', ORANGE, ORANGE, ('stern', 'smirk'), GREEN, 1, child=1, shoes=WHITE, extras=dict(collar=WHITE, panel=WHITE, strap=BLUE)),
  folk('mars', 'caspian', 1, H_['auburn'], 'short', CREAM, CREAM, ('calm', 'smirk'), GREEN, beard=('short', H_['auburn']), hat=('flat', BLUE, BLUE), extras=dict(splash=RED, scarf=BLUE)),
  folk('mars', 'edda', 0, H_['white'], 'buns', STRAW, WOOD, ('up', 'open'), BLUE, 1, glasses=PURPLE[2], shoes=WOOD, extras=dict(coat=SAND, scarf=PURPLE, strap=DARKWOOD)),
  folk('mars', 'rufus', 2, H_['dark'], 'short', TEAL, DARKWOOD, ('kind', 'smile'), WOOD, ears=IRON, beard=('short', H_['dark']), extras=dict(coat=PLUM, tie=GOLD)),
  folk('mars', 'constance', 3, H_['black'], 'bun', PINK, IRON, ('up', 'small'), WOOD, 1, skirt=PURPLE, shoes=GOLD, extras=dict(collar=WHITE, medal=GOLD, belt=GOLD)),
  # the Belt
  folk('belt', 'mags', 0, GREY, 'pony', MOSS, DENIM, ('stern', 'firm'), GREEN, 1, tie=MOSS, wide=1, hat=('brim', MOSS, RED), shoes=DARKWOOD, extras=dict(coat=MOSS, scarf=RED, belt=WOOD)),
  folk('belt', 'tansy', 2, H_['dark'], 'short', TEAL, WOOD, ('up', 'grin'), WOOD, 1, hat=('hardhat', TEAL, TEAL), shoes=WOOD, gloves=GOLD, extras=dict(bib=ORANGE, belt=DARKWOOD)),
  folk('belt', 'barnaby', 0, WOOD, 'sweep', WHITE, SLATE, ('up', 'small'), BLUE, glasses=IRON[2], extras=dict(coat=SLATE, tie=PURPLE, strap=RED)),
  folk('belt', 'idris', 2, H_['dark'], 'short', CREAM, WOOD, ('kind', 'small'), GREEN, wide=1, beard=('tash', H_['dark']), hat=('beanie', RED, CREAM), extras=dict(bib=MOSS, scarf=STRAW))]

# Paint-splashed clothes, and headphones, laid over a finished figure
SPLASH = [(-3, -11, 2, 2), (2, -9, 2, 1), (-4, -7, 1, 2), (1, -6, 2, 2), (-1, -3, 2, 1)]
def dress(fn, L):
    ears, sp = L.get('ears'), L.get('extras', {}).get('splash')
    def g(c, fr):
        fn(c, fr); row, i = divmod(fr, 12); dy = [0, -1, -1, 0, 0, -1, -1, 0][i] if i < 8 else (1 if i == 9 else 0)
        if sp: [c.r(x, y + (dy if y < -4 else 0), w, h, sp[3 - (k % 2)]) for k, (x, y, w, h) in enumerate(SPLASH)]
        if ears:
            for x in {0: (-10, 7), 1: (-10, 7), 2: (-2,), 3: (-2,)}[row]: c.r(x, -21 + dy, 3 + (row > 1), 6, ears[3]); c.r(x, -21 + dy, 1, 6, ears[4]); c.r(x, -16 + dy, 3 + (row > 1), 1, ears[2])
            pts = [(-9, -21), (-8, -25), (-5, -28), (4, -28), (7, -25), (8, -21)] if row < 2 else [(-1, -21), (-1, -28)]
            for a, b in zip(pts, pts[1:]): c.line(a[0], a[1] + dy, b[0], b[1] + dy, IRON[2], 2)
    return g
def face(n):
    L = LOOKS[n]; base = KIND[L.get('kind', 'human')]; ears, sp = L.get('ears'), L.get('extras', {}).get('splash')
    def f(c, _):
        base(c, n)
        if ears:
            o = C(); [o.line(a, b, x, y, IRON[2], 3) for (a, b), (x, y) in zip([(-20, -32), (-18, -42), (-12, -50), (-4, -54), (4, -54), (12, -50), (18, -42)], [(-18, -42), (-12, -50), (-4, -54), (4, -54), (12, -50), (18, -42), (20, -32)])]
            for s in (-1, 1): mass(o, rect(17 if s > 0 else -22, -36, 6, 13), ears, lo=2)
            over(c, o)
        if sp: [c.r(x, y, w, h, sp[3]) for x, y, w, h in ((-13, -10, 4, 3), (-3, -8, 3, 2), (9, -11, 3, 3), (12, -7, 4, 1), (-9, -25, 3, 2))]
    return f

# ---- the Maintenance Bot: an old copper boiler of a robot, in a beret
def tin_head(c, d, blink, L, dy):
    R = COPPER; c.r(-8, -24 + dy, 16, 11, R[3]); c.r(-7, -25 + dy, 14, 1, R[4]); c.r(-8, -24 + dy, 2, 11, R[4]); c.r(5, -24 + dy, 3, 11, R[2]); c.r(-7, -13 + dy, 14, 1, R[1]); [c.p(x, -14 + dy, R[1]) for x in (-6, -2, 2, 6)]
    if d != 'u':
        x, w = (-6, 12) if d == 'd' else (0, 8); c.r(x, -21 + dy, w, 5, INDIGO[0])
        for X in ((-4, 2) if d == 'd' else (4,)): c.r(X, (-19 if blink else -20) + dy, 3, 1 if blink else 3, GOLD[4]); c.glowr(X, -20 + dy, 3, 3, GOLD[4])
        c.line(-3 if d == 'd' else 3, -15 + dy, 3 if d == 'd' else 6, -15 + dy, R[1])
    else: [c.r(-3, y + dy, 6, 1, R[2]) for y in (-21, -19, -17)]
    o = C(); s = 1 if d != 'u' else -1; o.el(s, -25.5 + dy, 9.6, 3.6, PURPLE[2]); o.el(s * 2, -27 + dy, 8, 2.8, PURPLE[3]); o.r(s - 3, -29 + dy, 5, 1, PURPLE[4]); o.r(s * 2, -31 + dy, 1, 2, PURPLE[2]); over(c, o)
def tin_face(c, n):
    R = COPPER; bust(c, dict(LOOKS[n], extras={})); c.r(-5, -18, 11, 5, R[1]); c.r(-5, -16, 11, 1, R[3]); mass(c, rect(-9, -11, 19, 6), WHITE, lo=1, base=4); [c.r(x, y, w, 1, INDIGO[2]) for x, y, w in ((-7, -9, 12), (-7, -7, 8))]
    m = rect(-18, -42, 37, 25) & ~rect(-18, -42, 1, 1) & ~rect(18, -42, 1, 1); o = C(); mass(o, m, R, lo=5); o.r(-15, -39, 3, 18, R[5]); [o.r(x, -20, 2, 2, R[1]) for x in range(-14, 16, 7)]; over(c, o)
    for s in (-1, 1): o = C(); mass(o, rect(18 if s > 0 else -21, -34, 4, 9), IRON, lo=1); over(c, o)
    o = C(); o.r(-13, -36, 27, 12, INDIGO[0]); o.r(-13, -36, 27, 1, INDIGO[1]); over(c, o)
    for x in (-9, 4): c.r(x, -34, 7, 7, GOLD[4]); c.r(x, -34, 7, 2, ORANGE[3]); c.r(x + 1, -31, 2, 2, GOLD[5]); c.glowr(x, -34, 7, 7, GOLD[4])
    c.m(-5, -23, ["r.........r", ".rr.....rr.", "...rrrrr..."], dict(r=R[0])); o = C(); mass(o, oval(3, -43, 22, 6.5), PURPLE, lo=3); mass(o, oval(5, -47, 17, 6), PURPLE, lo=3); o.r(5, -55, 2, 4, PURPLE[1]); over(c, o)
HEADS['tin'] = tin_head; KIND['tin'] = tin_face
LOOKS['w_mbot'] = dict(kind='tin', skin=COPPER, top=COPPER, legs=IRON, shoes=DARKWOOD, gloves=IRON, wide=1, extras=dict(scarf=CREAM, belt=IRON)); PAGE['w_mbot'] = 'mars'; NEW.append('w_mbot')

for n in NEW:
    L = LOOKS[n]; f = dress(person(L), L); art('c_' + n, PAGE[n], frames=48, shadow=None)(squash(f) if L.get('child') else f); _reg(n, face(n))

# ---- Dot: a dome on a skirt of bristles, with one eye and a broom
def dot(c, fr):
    row, i = divmod(fr, 12); d = 'durr'[row]; o = C(); W = MINT; mv = i < 8; dy = [0, 0, -1, -1, 0, 0, -1, -1][i] if mv else 0; blink = i == 11; q = [0, 1, 2, 1, 0, -1, -2, -1][i] if mv else 0
    for x in range(-8, 8): o.r(x, -4, 1, 4 + (x + fr) % 2, STRAW[3 if (x + (fr if mv else 0)) % 3 else 1])
    o.r(-9, -7 + dy, 18, 4, IRON[2]); o.r(-9, -7 + dy, 18, 1, IRON[4]); t = C(); t.ball(0, -8, 9, 11, W); t.a[OY - 7:] = 0; o.put(t, 0, dy)
    o.r(-9, -9 + dy, 18, 2, ORANGE[3]); o.r(-9, -9 + dy, 6, 1, ORANGE[5]); o.r(-1, -22 + dy, 2, 3, IRON[3]); o.ball(0, -23 + dy, 1.6, 1.6, PINK, False)
    if d != 'u':
        x = 0 if d == 'd' else 4; o.el(x, -13 + dy, 4.4, 3.6, INDIGO[0])
        if blink: o.r(x - 2, -13 + dy, 5, 1, PINK[4])
        else: o.el(x, -13 + dy, 2.4, 2.4, PINK[4]); o.p(x - 1, -14 + dy, WHITE[5]); o.glow(oval(x, -13 + dy, 2.4, 2.4), PINK[4])
        o.r(x - 4, -18 + dy, 8, 1, W[1])                                     # the frown
    else: [o.r(-3, y + dy, 6, 1, W[2]) for y in (-14, -12)]
    b = C(); x = 11 if d != 'r' else 7; b.line(x + q, -22 + dy, x, -4, WOOD[4], 2); b.line(x + 1 + q, -22 + dy, x + 1, -4, WOOD[2]); b.poly([(x - 3, -5), (x + 5, -5), (x + 6, 0), (x - 4, 0)], STRAW[3]); b.r(x - 3, -5, 8, 1, RED[3]); [b.r(X, -3, 1, 3, STRAW[2]) for X in (x - 1, x + 2)]; b.r(x - 1, -11 + dy, 4, 3, W[3]); over(o, b)
    c.put(mirror(o) if row == 2 else o)
art('c_w_dot', 'moon', frames=48, shadow=None)(dot)
@art('p_w_dot', 'moon', shadow=None)
def dot_face(c):
    o = C(); W = MINT; m = oval(0, -14, 23, 34) & (YY < -12); mass(o, m, W, lo=6); o.curve([(-16, -26), (-13, -38), (-5, -43)], W[5], 3); o.r(-24, -13, 48, 6, ORANGE[3]); o.r(-24, -13, 48, 1, ORANGE[5]); o.r(-24, -8, 48, 1, ORANGE[1]); o.r(-1, -54, 3, 7, IRON[3]); o.ball(.5, -55, 3, 3, PINK)
    o.el(0, -29, 13, 11, INDIGO[0]); o.el(0, -29, 7.4, 7.4, PINK[2]); o.el(0, -29, 6.4, 6.4, PINK[4]); o.el(0, -28.6, 2.6, 2.6, INDIGO[0]); o.r(-4, -34, 3, 3, WHITE[5]); o.glow(oval(0, -29, 7, 7), PINK[4]); o.poly([(-13, -43), (13, -39), (13, -35), (-13, -38)], W[1])
    b = C(); b.r(21, -50, 4, 46, WOOD[3]); b.r(21, -50, 1, 46, WOOD[5]); over(o, b); o.a[OY - 5:] = 0; o.g[OY - 5:] = 0; c.put(o)
