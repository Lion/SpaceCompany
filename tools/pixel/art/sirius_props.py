"""
What stands about in Brightspire and in the country round it: the First Flame, numbered lamps, gardens of
glass, sun-sails, stalls, and the landmarks out in the wild.
"""
from px import *
from sirius import PEARL, LEAFG, AZURE, FLAME, flame, torch, sun, arch, grow, awin, band, drum
from sirius_homes import W_, CYANW, MAGW, LIL, plate, round_
from gardens import joined
from seafront import word, FONT
from nature import stone, foliage

FONT.update({'4': 'a.aa.aaaa..a..a', '0': 'aaaa.aa.aa.aaaa'})
GLASS = dict(P=MAGW, B=CYANW, G=ramp('1a5a4a', '2f9070', '56c890', '92eeb0', 'caffd0', 'f6fff4'), Y=ramp('7a4a1c', 'b87a20', 'f0b430', 'ffdc64', 'fff2a8', 'fffff0'), R=ramp('6a1638', 'a82848', 'e84a50', 'ff8468', 'ffbca0', 'fff0e4'), V=ramp('3c2478', '6440b0', '9468e0', 'bc98f8', 'dcc8ff', 'f8f0ff'))
CRYS = ramp('2a3a7a', '4a68b4', '7ca0e4', 'aecbfa', 'dcecff', 'ffffff')
def prop(name, depth=4, frames=1, **k): return art('s_' + name, 'brightspire', frames, depth=depth, **k)

# ---------------------------------------------------------------- the First Flame, five tiles wide
@prop('firstflame', 26, 8)
def firstflame(c, f):
    for j, (rx, ry, y) in enumerate(((56, 19, 6), (47, 16, 1), (38, 13, -4))): c.el(.5, y + 4, rx, ry, PEARL[1]); c.fill(oval(.5, y + 3, rx, ry), PEARL[3]); c.fill(oval(.5, y + 3, rx, ry) & (XX < -8), PEARL[4]); c.el(.5, y, rx, ry, LEAFG[3]); c.el(.5, y - 1, rx - .5, ry - .4, PEARL[5]); c.el(.5, y, rx - 3, ry - 1.6, PEARL[4])
    for a in range(8): t = a * math.pi / 4 + .39; x, y = round(51 * math.cos(t)), round(4 + 16.5 * math.sin(t)); (c.r(x - 1, y - 6, 3, 7, LEAFG[3]), c.r(x - 1, y - 6, 1, 7, LEAFG[5]), c.r(x - 2, y - 7, 5, 2, LEAFG[4])) if y > 2 else None
    m = polygon([(-31, -20), (32, -20), (20, -4), (-19, -4)]); c.fill(m, LEAFG[3]); c.fill(m & (XX < -8), LEAFG[4]); c.fill(m & (XX > 14), LEAFG[2]); c.fill(m & (np.abs(XX + 20 - (YY + 20) * .7) < 1.2), LEAFG[5]); [sun(c, x, -12, 2.6, LEAFG, 8) for x in (-13, 1, 15)]; c.r(-14, -4, 29, 3, LEAFG[2]); c.el(.5, -20, 32, 9, LEAFG[4]); c.el(.5, -19.4, 28, 7, FLAME[1]); c.el(.5, -19, 26, 6, FLAME[3])
    s = [math.sin(f * math.pi / 4 + k * 1.7) for k in range(6)]
    for R, k, w in ((FLAME[2], 1, 1), (FLAME[3], .82, .8), (FLAME[4], .6, .58), (FLAME[5], .36, .36)):
        c.poly([(-26 * w, -19), (-28 * w + s[0], -34 * k - 6), (-20 * w, -30 - 20 * k), (-17 * w + s[1] * 2, -34 - 36 * k), (-9 * w, -28 - 32 * k), (-3 * w + s[2] * 3, -30 - 72 * k), (7 * w, -28 - 38 * k), (14 * w + s[3] * 2, -30 - 48 * k), (18 * w, -28 - 20 * k), (27 * w + s[4], -26 - 18 * k), (26 * w, -19), (0, -15)], R)
    for i in range(5): y = -60 - ((f * 5 + i * 17) % 50); x = round(24 * math.sin(i * 2.4 + y * .06)); c.r(x, y, 2, 2, FLAME[4 if i % 2 else 5])
    c.glow((c.a[..., 1] > 90) & (YY < -14) & (c.a[..., 0] > 230), GLOW['fire'])
    if f == 0: c.light(0, -40, 7, 'fire'); c.pts.append(['light', 0, .5, .5, 6, 'fire'])

# ---------------------------------------------------------------- the street
@prop('lamp')
def lamp(c): R = LEAFG; c.r(-1, -20, 3, 21, R[3]); c.r(-1, -20, 1, 21, R[5]); c.r(1, -20, 1, 21, R[1]); c.r(-4, 0, 9, 4, PEARL[4]); c.r(-4, 0, 9, 1, PEARL[5]); c.r(-4, 3, 9, 1, PEARL[1]); c.r(-4, -23, 9, 2, R[4]); c.r(-3, -21, 7, 1, R[2]); c.r(-4, -13, 9, 7, AZURE[1]); c.r(-4, -13, 9, 1, LEAFG[4]); c.r(-4, -7, 9, 1, LEAFG[2]); [c.p(x, y, CREAM[5]) for x, y in ((-2, -11), (-2, -10), (-2, -9), (0, -11), (2, -11), (1, -9), (2, -9))]; flame(c, 0, -22, 2); c.light(0, -26, 1.6, 'fire')
@prop('lampforty', 6)
def forty(c): 
    R = LEAFG; c.r(-7, 2, 15, 6, PEARL[4]); c.r(-7, 2, 15, 1, PEARL[5]); c.r(-7, 7, 15, 1, PEARL[1]); c.r(-5, -1, 11, 3, PEARL[4]); c.r(-5, -1, 11, 1, PEARL[5]); c.r(-1, -34, 4, 33, R[3]); c.r(-1, -34, 1, 33, R[5]); c.r(2, -34, 1, 33, R[1]); c.r(-6, -37, 14, 3, R[4]); c.r(-6, -37, 14, 1, R[5]); c.curve([(-1, -26), (-10, -26), (-9, -34)], R[3]); c.curve([(2, -26), (11, -26), (10, -34)], R[2]); plate(c, 1, -20, 'NO 40', AZURE); flame(c, 1, -36, 2); c.light(0, -40, 2.4, 'fire')
@prop('boxes')
def boxes(c):                                      # for putting over your head
    c.box(-10, 0, 13, 9, W_['brown'], 5, 3); c.box(2, 1, 10, 8, W_['brown'], 4, 4); c.box(-7, -12, 12, 9, W_['brown'], 4, 4); c.r(-5, -8, 2, 3, IRON[1]); c.r(0, -8, 2, 3, IRON[1]); c.r(-3, 3, 1, 4, WOOD[1]); c.r(6, 4, 1, 3, WOOD[1])
@prop('bench', 5)
def bench(c): [c.r(x, 1, 4, 8, LEAFG[2]) or c.r(x, 1, 1, 8, LEAFG[4]) for x in (-20, 16)]; c.r(-22, -11, 44, 7, PEARL[4]); c.r(-22, -11, 44, 1, PEARL[5]); c.r(-22, -5, 44, 1, PEARL[2]); [sun(c, x, -8, 1.6, LEAFG, 8) for x in (-12, 0, 12)]; c.r(-22, -1, 44, 4, PEARL[3]); c.r(-22, -1, 44, 2, PEARL[5]); c.r(-22, 3, 44, 1, PEARL[1])
@prop('sign')
def sign(c):
    c.r(-1, -30, 3, 39, LEAFG[3]); c.r(-1, -30, 1, 39, LEAFG[5]); c.r(1, -30, 1, 39, LEAFG[1]); c.r(-3, 7, 7, 2, PEARL[3]); flame(c, 0, -29)
    for y, s in ((-27, 1), (-18, -1)): c.poly([(-s * 5, y), (s * 11, y), (s * 15, y + 3.5), (s * 11, y + 7), (-s * 5, y + 7)], PEARL[4]); c.r(min(-s * 5, s * 11), y, 16, 1, PEARL[5]); c.r(min(-s * 5, s * 11), y + 6, 16, 1, PEARL[2]); c.r(-4 if s > 0 else -9, y + 2, 13, 1, AZURE[2]); c.r(-3 if s > 0 else -8, y + 4, 9, 1, AZURE[2])
@prop('notice', 5)
def notice(c): [c.r(x, -14, 3, 23, LEAFG[3]) or c.r(x, -14, 1, 23, LEAFG[5]) for x in (-14, 12)]; c.r(-15, -20, 31, 19, LEAFG[2]); c.r(-15, -20, 31, 1, LEAFG[5]); c.r(-13, -18, 27, 15, STONE[3]); [c.r(x, y, w, h, STONE[5]) or c.r(x + 1, y + 2, w - 2, 1, STONE[1]) or c.r(x + 1, y + 4, w - 3, 1, STONE[1]) for x, y, w, h in ((-11, -16, 8, 7), (-1, -17, 7, 10), (-10, -8, 7, 5), (7, -14, 6, 8))]
@prop('stonebook')
def stonebook(c): stone(c, STONE, 0, 6, 12, 5); c.box(-9, -6, 19, 9, STONE, 5, 3); c.r(-9, -1, 19, 1, STONE[1]); word(c, 0, -5, 'END', STONE[1])
@prop('bucket')
def bucket(c): c.poly([(-7, -5), (7, -5), (5, 8), (-5, 8)], RED[3]); c.poly([(2, -5), (7, -5), (5, 8), (1, 8)], RED[2]); c.el(0, -5, 7, 2.6, RED[4]); c.el(0, -5, 5.6, 1.8, SAND[3]); c.el(-1, -6, 4, 1.6, SAND[5]); c.curve([(-7, -5), (0, -18), (7, -5)], METAL[4]); c.r(-5, 0, 9, 1, CREAM[5])
@prop('jars', 5)
def jars(c):
    for x, y, R in ((-15, 1, GLASS['P']), (0, -1, LEAFG), (14, 1, GLASS['B'])): c.ball(x + .5, y, 6.4, 7.4, R); c.r(x - 3, y - 10, 7, 4, R[3]); c.r(x - 4, y - 11, 9, 2, R[4]); c.r(x - 4, y - 11, 4, 1, R[5]); c.r(x - 3, y + 7, 7, 1, R[1])
@prop('statue', 5)
def plinth(c):                                     # nobody on it yet
    c.box(-11, -2, 23, 12, PEARL, 5, 4); c.r(-13, 7, 27, 4, PEARL[3]); c.r(-13, 7, 27, 1, PEARL[5]); c.r(-7, 1, 15, 4, LEAFG[3]); c.r(-7, 1, 15, 1, LEAFG[5]); c.r(-5, 3, 11, 1, LEAFG[1]); c.line(-11, -7, -3, 0, RED[3], 2); c.poly([(-4, -6), (-12, -12), (-10, -3)], RED[4]); c.poly([(-2, -6), (6, -12), (4, -3)], RED[3]); c.r(-4, -8, 4, 4, RED[2])
def sail(R, name):
    @prop(name, 2, shadow=('oval', 0, 4, 40, 14))
    def f(c):                                      # a sheet of cloth on four poles. Under it there's something quite like shade
        for x, y in ((-46, 8), (45, 8)): c.r(x, y - 46, 3, 46, LEAFG[3]); c.r(x, y - 46, 1, 46, LEAFG[5]); c.ball(x + 1.5, y - 47, 2, 2, LEAFG, False)
        m = polygon([(-46, -37), (-34, -56), (36, -56), (47, -37), (24, -32), (0, -30), (-24, -32)]); c.fill(m, R[3]); c.fill(m & (((XX * 1.0 - (YY + 37) * XX / 90.) // 12) % 2 == 0), R[4]); c.fill(m & ~np.roll(m, -2, 0), R[2]); c.fill(m & ~np.roll(m, 1, 0), R[5]); c.line(-46, -37, -46, -38, R[1]); [c.poly([(x, -33 + abs(x) // -12 * -1 - 2), (x + 6, -33 + abs(x) // -12 * -1 - 2), (x + 3, -27)], LEAFG[4]) for x in (-28, -9, 4, 22)]
    return f
sail(LIL, 'sailV'); sail(ramp('2c3f78', '3f62a4', '5c8acc', '86b4ea', 'b4d8fa', 'e8f8ff'), 'sailB'); sail(ramp('6a3060', 'a0527c', 'd07c98', 'f0a8b4', 'ffd0cc', 'fff0e8'), 'sailR')

# ---------------------------------------------------------------- gardens: a low white wall instead of a hedge, and flowers of glass
def lowwall(n):
    def f(c):
        m = joined(n, 4, -6, 1); up = lambda k: np.roll(m, k, 0); front = np.zeros_like(m)
        for k in range(1, 8): front |= up(k)
        front &= ~m; a = m | front; c.fill(front, PEARL[3]); c.fill(front & ~np.roll(front, -2, 0), PEARL[1]); c.fill(front & up(1), PEARL[2]); c.fill(front & ((XX + 144) % 12 == 5) & ~np.roll(front, -2, 0) == False, PEARL[3]) if False else None
        c.fill(m, PEARL[4]); c.fill(m & ~np.roll(m, -1, 0), LEAFG[3]); c.fill(m & ~np.roll(m, -1, 1), PEARL[2]); c.fill(m & ~up(1), PEARL[5]); c.fill(m & ~np.roll(m, 1, 1), PEARL[5]); out = np.zeros_like(a)
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): out |= np.roll(np.roll(a, d[0], 0), d[1], 1)
        c.fill(out & ~a, (88, 52, 66)); c.a[(XX < -12) | (XX > 11) | (YY < -12) | ((YY > 11) if n & 4 else (YY > 14))] = 0
    return f
for n in range(16): art(f's_wall{n}', 'brightspire', outline=False, depth=2)(lowwall(n))
def blooms(kind, R, S_=GLASS['G']):
    def f(c):
        for x, y in ((-6, -4), (6, -5), (0, 2)):
            c.r(x, y, 1, 7, S_[1]); c.m(x - 3, y + 3, ['a   b', 'aa bb', ' aab '], dict(a=S_[3], b=S_[2]))
            if kind == 'tulip': c.m(x - 3, y - 7, ['a..b..c', 'ab.b.cc', 'abbbbcc', 'aebbbcc', 'aebbbcc', '.abbcc.', '..ccc..'], dict(a=R[4], b=R[3], c=R[2], e=R[5]))
            if kind == 'bell': c.m(x - 2, y - 7, ['.bb..', '.abc.', 'aebbc', 'aebbc', 'abbbc', 'a.b.c'], dict(a=R[4], b=R[3], c=R[2], e=R[5]))
            if kind == 'star': c.m(x - 3, y - 7, ['...a...', '..aab..', 'aaeebbb', '.aeebb.', '..abb..', '.ab.bc.', '.a...c.'], dict(a=R[4], b=R[3], c=R[2], e=R[5]))
        c.glow(YY < -2, R[4])
    return f
for q, R in GLASS.items():
    for k in ('tulip', 'bell', 'star'): art(f's_{k}{q}', 'brightspire', depth=2)(blooms(k, R))
def globe(R):
    def f(c): c.r(-2, 3, 5, 6, LEAFG[3]); c.r(-5, 7, 11, 2, LEAFG[2]); c.r(-5, 7, 11, 1, LEAFG[4]); c.ball(.5, -5, 9, 9, R); c.curve([(-5, -1), (1, 3), (6, -1)], R[4]); c.r(-4, -10, 3, 2, R[5]); c.glow(oval(.5, -5, 8, 8), R[4])
    return f
for q in 'PBVY': art(f's_globe{q}', 'brightspire', depth=3)(globe(GLASS[q]))
def slab(sp):
    def f(c):
        for x, y, w, h in sp: c.fill(oval(x + .5, y + 1.5, w, h), LEAFG[2]); c.fill(oval(x + .5, y + .5, w, h), PEARL[3]); c.fill(oval(x, y, w - 1, h - 1), PEARL[5])
    return f
for n, sp in dict(A=[(-3, -6, 6, 4), (3, 5, 6, 4)], B=[(4, -6, 6, 4), (-3, 5, 6, 4)], H=[(-6, -1, 5, 4), (6, 2, 5, 4)]).items(): art('s_slab' + n, 'brightspire', outline=False, shadow=None)(slab(sp))
@prop('post', 3)
def post(c): c.r(-1, -4, 3, 13, LEAFG[3]); c.r(-1, -4, 1, 13, LEAFG[5]); c.box(-6, -12, 13, 9, STONE, 3, 3); c.r(-4, -9, 9, 2, IRON[1]); c.r(-2, -6, 5, 1, STONE[1]); flame(c, 7, -13)
@prop('birdbath', 4)
def birdbath(c): c.ball(0, 7, 6, 3, PEARL, False); c.r(-2, -2, 5, 9, PEARL[3]); c.r(-2, -2, 1, 9, PEARL[5]); c.ball(0, -3, 10, 5, PEARL, False); c.el(0, -4.5, 8, 3, FLAME[1]); c.el(0, -4, 7, 2, FLAME[3]); flame(c, -3, -4); flame(c, 4, -3)
@prop('gnome', 4)
def gnome(c):                                      # with a fire extinguisher, being ignored
    c.box(-5, -2, 11, 9, GREEN, 3); c.r(-5, 3, 11, 1, GOLD[3]); c.r(-5, 7, 4, 2, IRON[2]); c.r(2, 7, 4, 2, IRON[2]); c.ball(.5, -7, 5, 5, SKIN[0], False); c.poly([(-3, -6), (4, -6), (1, 1)], WHITE[5]); c.r(-2, -8, 1, 1, INK); c.r(3, -8, 1, 1, INK); c.poly([(-4, -10), (5, -10), (1, -20)], AZURE[3]); flame(c, 1, -18); c.r(7, -3, 5, 10, RED[3]); c.r(7, -3, 1, 10, RED[5]); c.r(8, -5, 3, 2, IRON[2])

# ---------------------------------------------------------------- trees
def candletree(R, name, tall=0):
    @prop(name, shadow=('oval', 6, 7, 12, 5))
    def f(c):                                      # a tall thin one, shaped like the flame it's trying to be
        W = ramp('6a4428', '9a6a3a', 'c8965a', 'e8c088', 'fae0b4', 'fff4dc'); c.tube(-2, -6, 5, 14, W); c.r(-4, 7, 9, 2, W[2]); foliage(c, [(0, -9 - k * (5.4 + tall * .4), q, q * .9) for k, q in enumerate((7, 9, 9.4, 8.4, 6.6, 4.4))], R, 5 + tall, 1.3); y = -38 - tall * 2; c.poly([(-3, y + 2), (-1, y - 5), (2, y - 13), (3, y - 4), (4, y + 2)], R[4]); c.poly([(1, y + 2), (2, y - 13), (3, y - 4), (4, y + 2)], R[3])
    return f
candletree(ORANGE, 'poplar'); candletree(ramp('5a1e3c', '94304a', 'd04c50', 'f07c54', 'ffb070', 'ffe0a0'), 'poplarR', 5); candletree(LEAFG, 'poplarY', 3)
def glasstree(R, name):
    @prop(name, shadow=('oval', 7, 7, 14, 5))
    def f(c):                                      # what the sand grows into, if you leave it out in this light
        c.tube(-2, -14, 5, 22, CRYS); [c.curve([(0, -4), (s * 6, -8), (s * 10, -18)], CRYS[2 if s > 0 else 4], 2) for s in (-1, 1)]
        for x, y, r in ((-10, -19, 6), (10, -18, 6), (-5, -28, 7), (7, -29, 6.4), (0, -20, 7), (1, -37, 5)): c.poly([(x, y - r), (x + r, y), (x, y + r), (x - r, y)], R[3]); c.poly([(x, y - r), (x, y), (x - r, y)], R[4]); c.poly([(x, y), (x + r, y), (x, y + r)], R[2]); c.line(x - r + 2, y - 1, x - 1, y - r + 2, R[5]); c.glow(oval(x, y, r, r), R[4])
    return f
glasstree(GLASS['B'], 'glasstreeB'); glasstree(GLASS['P'], 'glasstreeP')
@prop('shrub', 3)
def shrub(c): foliage(c, [(-5, 1, 7, 6), (6, 2, 6, 5), (0, -4, 7, 6)], LEAFG, 3, 1.0); [flame(c, x, y) for x, y in ((-5, -5), (5, -3))]
def shards(L, name, dp=5):
    @prop(name, dp)
    def f(c):
        for cx, b, w, h, l in L: tip = (cx + l, b - h); c.poly([(cx - w / 2, b), (cx - w / 2 + l * .7, b - h * .74), tip, (cx + l * .3, b)], CRYS[4]); c.poly([(cx, b), tip, (cx + w / 2 + l * .7, b - h * .78), (cx + w / 2, b)], CRYS[2]); c.line(cx, b - 1, cx + l * .8, b - h * .84, CRYS[5])
        c.glow(c.a[..., 3] > 0, (190, 215, 255)); c.el(0, 8, max(8, len(L) * 3), 2.4, SLATE[4])
    return f
shards([(-5, 7, 6, 18, -2), (5, 7, 6, 13, 2), (0, 8, 6, 22, 1)], 'shardA'); shards([(-8, 7, 6, 13, -3), (7, 7, 7, 26, 4), (-1, 8, 7, 34, -1), (2, 9, 5, 12, 1)], 'shardB'); shards([(-3, 7, 5, 9, -2), (4, 8, 5, 12, 1)], 'shardC')
@prop('pebbles', 2)
def pebbles(c): [stone(c, SLATE, x, y, w, h) for x, y, w, h in ((-6, 3, 6, 5), (5, 5, 5, 3.6), (2, -2, 3.6, 3))]

# ---------------------------------------------------------------- stalls, four tiles wide
def stall(name, cols, goods, board=None):
    @prop(name, 12)
    def f(c):
        for x in (-44, 41): c.tube(x, -30, 4, 39, LEAFG)
        c.r(-40, -22, 81, 20, IRON[1]); c.dim(rect(-40, -22, 81, 5), .7); goods(c); c.r(-44, -2, 90, 3, PEARL[5]); c.r(-44, 0, 90, 1, PEARL[1]); c.r(-43, 1, 87, 8, PEARL[4]); c.r(30, 1, 14, 8, PEARL[3]); c.r(-43, 8, 87, 1, PEARL[1])
        if board: plate(c, 0, 0, board, cols)
        for x in range(-46, 48):
            s, k = divmod(x + 46, 9); q = cols if s % 2 == 0 else PEARL; hem = [0, 1, 2, 3, 4, 3, 2, 1, 0][k]
            for y in range(-35, -21 + hem): c.p(x, y, q[5 if y == -35 else 4 if y < -29 else 3 if k < 7 else 2])
            c.p(x, -21 + hem, LEAFG[2])
    return f
stall('stall_ices', CYANW, lambda c: [c.r(x, -7, 2, 5, WOOD[4]) or (c.r(x - 3, -16, 7, 9, q[4]), c.r(x - 3, -16, 2, 9, q[5]), c.r(x - 2, -17, 5, 1, q[4])) if i in (2,) else c.r(x, -8, 2, 6, WOOD[4]) or c.el(x + 1, -3, 5, 1.6, q[3]) for i, (x, q) in enumerate(zip(range(-34, 40, 14), (MAGW, CYANW, GLASS['Y'], GLASS['G'], RED, CYANW)))], 'ICES')
stall('stall_shadow', PURPLE, lambda c: [c.r(x - 5, -17, 11, 15, CREAM[4]) or c.m(x - 3, -16, m, dict(a=IRON[0])) for x, m in ((-30, ['..aaa..', '..aaa..', '...a...', '.aaaaa.', 'a.aaa.a', '..aaa..', '..a.a..', '..a.a..', '.aa.aa.']), (-14, ['a...a..', 'aaaaa..', 'aaaaa..', '.aaa...', '.aaaa.a', '.aaaa.a', '.aaaaaa', '.a..a..', '.a..a..']), (2, ['...a...', '..aaa..', '.aaaaa.', '..aaa..', '.aaaaa.', 'aaaaaaa', '...a...', '...a...', '..aaa..']), (18, ['.aa....', 'aaaa..a', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...', '...a...', '..aa...']), (33, ['.......', '.a...a.', '.......', '.......', 'a.....a', '.aaaaa.', '.......', '.......', '.......']))], 'SHADOWS')
stall('stall_toast', ORANGE, lambda c: [c.box(x - 4, -10 - (j % 2) * 7, 9, 8, W_['brown'], 0, 3 - (x + j) % 3 // 2) or c.r(x - 3, -9 - (j % 2) * 7, 7, 5, STRAW[3 - (x + j) % 3]) for j in range(2) for x in range(-34 + j * 5, 40, 11)], 'TOAST')
stall('stall_cards', TEAL, lambda c: [c.r(x, y, 8, 6, IRON[0]) or c.r(x, y, 8, 1, IRON[3]) or c.r(x, y, 1, 6, IRON[2]) or c.p(x + 2 + (x % 4), y + 2 + (y % 2), WHITE[5]) for y in (-19, -11) for x in range(-38, 36, 11)], 'THE DARK')
stall('stall_gloves', RED, lambda c: [c.m(x - 4, -15, ['.aa....', 'aaaa...', 'aaaa.b.', 'aaaabb.', 'aaabbb.', 'aaabb..', 'ccccc..', 'ccccc..'], dict(a=q[3], b=q[2], c=CREAM[4])) for x, q in zip(range(-34, 40, 11), (RED, AZURE, GREEN, PURPLE, RED, ORANGE, TEAL))], 'GLOVES')

# ---------------------------------------------------------------- landmarks in the wild
@prop('firstlamp', 8)
def firstlamp(c):                                  # knee high, on a heap of stones, and still going
    [stone(c, SLATE, x, y, w, h) for x, y, w, h in ((-11, 5, 8, 6), (10, 6, 8, 5), (0, 3, 10, 7), (-4, 8, 7, 4), (7, 9, 5, 3))]; c.r(-1, -13, 3, 10, WOOD[3]); c.r(-1, -13, 1, 10, WOOD[5]); c.r(-3, -15, 7, 2, W_['brown'][3]); c.r(-3, -15, 7, 1, W_['brown'][5]); flame(c, 0, -14); c.light(0, -18, 1.8, 'fire')
@prop('sundial', 8)
def sundial(c):
    c.el(.5, 5, 22, 9, PEARL[1]); c.el(.5, 2, 22, 9, PEARL[4]); c.el(.5, 1.4, 19, 7, PEARL[5]); [c.r(round(16 * math.cos(a)), round(1.4 + 5.6 * math.sin(a)), 2, 2, LEAFG[2]) for a in np.arange(12) * math.pi / 6]; c.poly([(0, 1), (13, 5), (12, 6), (-1, 3)], INDIGO[3]); c.poly([(0, 1), (-14, 4), (-13, 5), (1, 3)], PURPLE[4]); c.poly([(-2, 2), (1, -20), (3, 2)], LEAFG[3]); c.poly([(-2, 2), (1, -20), (0, 2)], LEAFG[5]); sun(c, 1, -21, 3, LEAFG, 8)
@prop('busstop', 5)
def busstop(c):                                    # one post, half a roof, and a vase of forks
    c.r(-18, -30, 3, 38, IRON[2]); c.r(-18, -30, 1, 38, IRON[4]); c.r(15, -9, 3, 17, IRON[1]); c.line(16, -9, 12, -13, IRON[2], 2); c.poly([(-22, -33), (4, -33), (0, -29), (3, -27), (-22, -27)], AZURE[2]); c.r(-22, -33, 26, 2, AZURE[4]); [c.dim(oval(x, -30, 4, 4), .4, (24, 14, 28)) for x in (0, -7)]; c.r(-12, 0, 24, 3, WOOD[2]); c.r(-12, 0, 24, 1, WOOD[4]); [c.r(x, 3, 2, 5, IRON[1]) for x in (-10, 8)]; c.dim(rect(3, -1, 10, 6), .5, (24, 14, 28)); c.el(3, 9, 14, 2.6, IRON[3])
    c.ball(-3.5, -3, 3.4, 4, GLASS['B'], False); [c.line(-3 + d, -7, -3 + d * 2, -15, METAL[4]) or c.r(-4 + d * 2, -18, 3, 3, METAL[3]) or c.r(-3 + d * 2, -18, 1, 2, METAL[5]) for d in (-2, 0, 2)]; c.r(-17, -24, 8, 9, CREAM[4]); c.dim(rect(-12, -19, 4, 5), .4)
@prop('finishline', 6)
def finishline(c):
    for x in (-46, 43): c.tube(x, -44, 4, 52, LEAFG); c.ball(x + 2, -46, 3.4, 3.4, RED, False)
    m = rect(-42, -44, 85, 12); c.fill(m, WHITE[4]); c.fill(m & (((XX + 60) // 4 + (YY + 60) // 4) % 2 == 0), IRON[1]); c.r(-22, -42, 45, 9, RED[2]); word(c, 0, -40, 'FINISH', WHITE[5]); c.curve([(-43, -9), (0, -3), (43, -9)], RED[3], 2); c.curve([(-43, -10), (0, -4), (43, -10)], RED[5])
@prop('cone', 3)
def cone_(c): c.r(-6, 5, 13, 3, ORANGE[2]); c.poly([(-4, 5), (.5, -9), (5, 5)], ORANGE[3]); c.r(-2, -2, 5, 3, WHITE[5]); c.line(-2, 3, 0, -6, ORANGE[5])
@prop('trophy', 4)
def trophy(c): c.box(-8, 1, 17, 8, PEARL, 4, 4); c.r(-2, -7, 5, 5, LEAFG[3]); c.r(-5, -4, 11, 2, LEAFG[4]); m = polygon([(-8, -20), (9, -20), (6, -10), (2, -7), (-1, -7), (-5, -10)]); c.fill(m, LEAFG[3]); c.fill(m & (XX < -2), LEAFG[5]); c.fill(m & (XX > 4), LEAFG[2]); [c.curve([(s * 8, -18), (s * 14, -17), (s * 6, -10)], LEAFG[4]) for s in (-1, 1)]; c.el(.5, -20, 8.4, 2, LEAFG[1]); c.el(.5, -20, 6, 1.2, CYANW[4])
def deckchair(R, name):
    @prop(name, 4)
    def f(c): c.line(-8, 9, 6, -9, WOOD[3], 2); c.line(9, 9, -4, 0, WOOD[2], 2); m = polygon([(-9, 3), (5, 3), (12, -13), (-1, -13)]); c.fill(m, R[3]); c.fill(m & (((XX - (3 - YY) // 2) + 60) % 6 < 3), WHITE[5]); c.line(-9, 4, 5, 4, WOOD[4], 2); c.line(-1, -14, 12, -14, WOOD[4], 2)
    return f
deckchair(RED, 'deckchairR'); deckchair(AZURE, 'deckchairB')
@prop('ring', 4)
def lifering(c): c.r(-1, -14, 3, 23, WOOD[3]); c.r(-1, -14, 1, 23, WOOD[5]); m = oval(.5, -9, 8.4, 8.4) & ~oval(.5, -9, 4, 4); c.fill(m, RED[3]); c.fill(m & ((np.abs(XX) < 2) | (np.abs(YY + 9) < 2)), WHITE[5]); c.fill(m & (XX + YY > 3), RED[2]); c.fill(m & ((np.abs(XX) < 2) | (np.abs(YY + 9) < 2)), WHITE[4])
@prop('snowbox', 5)
def snowbox(c):                                    # a parcel from Barnard's World, a hat, a carrot and a note
    c.box(-13, -3, 22, 12, W_['brown'], 6, 3); c.r(-3, -9, 3, 18, CYANW[3]); c.poly([(-13, -9), (-18, -14), (-6, -14), (-4, -9)], W_['brown'][4]); c.fill(oval(2, 9, 17, 3) & (YY > 7), CYANW[4]); c.r(1, -19, 11, 9, IRON[1]); c.r(-2, -11, 17, 2, IRON[2]); c.r(1, -13, 11, 2, RED[3]); c.poly([(12, 3), (22, 7), (12, 8)], ORANGE[3]); c.r(-11, 0, 7, 5, CREAM[5]); c.r(-10, 2, 5, 1, SLATE[2])
@prop('snowfriend', 4)
def realsnowman(c):                                # ...and, if you go and look, him
    c.ball(0, 2, 10, 8, WHITE, False); c.ball(0, -10, 7.4, 7, WHITE, False); c.r(-4, -12, 2, 2, INK); c.r(3, -12, 2, 2, INK); c.poly([(0, -10), (9, -8), (0, -7)], ORANGE[3]); [c.p(x, y, INK) for x, y in ((-3, -6), (-1, -5), (1, -5), (3, -6))]; c.r(-7, -18, 15, 2, IRON[1]); c.r(-5, -26, 11, 8, IRON[2]); c.r(-5, -26, 2, 8, IRON[4]); c.r(-5, -20, 11, 2, RED[3]); c.line(-9, 0, -17, -6, WOOD[2]); c.line(9, 0, 17, -7, WOOD[2]); c.line(-15, -5, -16, -9, WOOD[2]); c.line(15, -5, 17, -10, WOOD[2]); [c.r(0, y, 2, 2, INK) for y in (-1, 3)]
@prop('crack', 6)
def crack(c): c.stones(-24, -26, 48, 34, SLATE, 11, 7, 3); c.a[(polygon([(-24, -26), (-14, -26), (-24, -12)]) | polygon([(24, -26), (12, -26), (24, -10)]))] = 0; c.poly([(-7, 8), (-9, -8), (-2, -20), (3, -15), (7, -4), (6, 8)], IRON[0]); c.poly([(-5, 8), (-6, -6), (-1, -14), (3, -4), (3, 8)], (14, 8, 28)); c.line(3, -16, 8, -4, SLATE[5])
@prop('wreck', 16)
def wreck(c):                                      # the front half of the Second Helping. The back half is a bakery
    m = polygon([(-60, 8), (-56, -14), (-40, -26), (-8, -30), (14, -24), (8, -16), (20, -10), (12, -2), (24, 8)]); c.fill(m, PURPLE[3]); c.fill(m & (YY < -16), PURPLE[4]); c.fill(m & (YY > -3), PURPLE[2]); c.rivets(-52, -14, 58, 10, PURPLE); c.poly([(-56, -14), (-40, -26), (-34, -25), (-40, -10), (-57, -6)], CYANW[2]); c.poly([(-53, -14), (-41, -23), (-44, -15)], CYANW[4]); [round_(c, x, -12, 4, TEAL, False) for x in (-26, -10)]; [c.r(x, y, 7, 2, IRON[2]) for x, y in ((8, -21), (10, -8), (14, 2))]; c.poly([(-60, 8), (-54, 3), (24, 3), (32, 9)], SLATE[4])
    c.box(34, -6, 15, 14, METAL, 5, 3); c.r(37, -2, 9, 7, IRON[1]); flame(c, 41, 5); [c.dim(oval(x, y, r, r * .7), .5, (30, 16, 34)) for x, y, r in ((12, -14, 7), (-46, 2, 6))]; c.m(24, -2, ['.aa.', 'abba', 'abba', '.aa.'], dict(a=W_['brown'][3], b=STRAW[4]))
@prop('scope', 6)
def scope(c): [c.line(0, -12, x, 9, LEAFG[2 if x > 0 else 3], 2) for x in (-10, 0, 10)]; o = C(); o.line(-12, -6, 14, -30, LEAFG[1], 9); o.line(-13, -7, 13, -31, LEAFG[3], 7); o.line(-13, -9, 11, -31, LEAFG[5], 2); o.line(10, -35, 18, -27, LEAFG[4], 4); o.line(-15, -6, -11, -2, IRON[2], 4); c.put(o)
@prop('meteor', 6)
def meteorhole(c): c.el(0, 4, 21, 8, SLATE[2]); c.el(0, 3, 19, 6.4, IRON[2]); c.el(0, 5, 17, 4.4, SLATE[3]); stone(c, IRON, 0, 2, 9, 8); [c.r(x, y, 2, 1, FLAME[3]) for x, y in ((-3, -2), (2, 1), (-5, 3))]; c.glow(c.a[..., 0] == FLAME[3][0], GLOW['fire'])
@prop('organ', 14)
def organ(c):                                      # the tall spires of the Choir, four tiles of them, tuned by the wind
    for cx, b, w, h, l in ((-34, 6, 13, 44, -4), (32, 6, 13, 52, 5), (-19, 7, 14, 70, -2), (17, 7, 15, 82, 2), (-1, 8, 17, 104, 0), (-9, 10, 9, 28, -2), (9, 10, 9, 34, 2), (26, 10, 8, 20, 2), (-28, 10, 8, 18, -2)):
        tip = (cx + l, b - h); c.poly([(cx - w / 2, b), (cx - w / 2 + l * .7, b - h * .82), tip, (cx + l * .3, b)], CRYS[4]); c.poly([(cx - w * .18, b), (cx - w * .18 + l * .6, b - h * .7), (cx + l * .8, b - h * .9), (cx, b)], CRYS[5]); c.poly([(cx, b), tip, (cx + w / 2 + l * .7, b - h * .84), (cx + w / 2, b)], CRYS[2]); c.poly([(cx + w * .3, b), (cx + w * .3 + l * .6, b - h * .8), (cx + w / 2 + l * .7, b - h * .84), (cx + w / 2, b)], CRYS[1])
        for q in (.3, .55): c.line(cx - w / 2 + 1 + l * q * .7, b - h * q, cx + l * q, b - h * q + 3, CRYS[3])
    c.glow(c.a[..., 0] > 160, (190, 215, 255)); [stone(c, SLATE, x, 9, 7, 4) for x in (-36, -14, 6, 34)]
@prop('gilt', 2, 6)
def giltfall(c, f):                                # the Gilt going over a drop, two tiles wide: a sheet of light
    G = [(196, 118, 32), (240, 168, 52), (255, 208, 92), (255, 234, 150), (255, 252, 226)]; c.r(-24, -26, 48, 40, G[1])
    for x in range(-24, 24):
        h = (x * 7 + 3) % 13
        for y in range(-26, 14): k = (y - f * 6 + h * 5) % 36; c.p(x, y, G[4 if k < 3 else 3 if k < 9 else 2 if k < 20 else 1])
    for i in range(9): x = -22 + i * 5 + (f + i) % 3; c.el(x, 13 - (i + f) % 2, 4, 2.6, G[4])
    c.glow(c.a[..., 3] > 0, (255, 214, 120))
@prop('coatcupboard', 6)
def cupboard(c): c.box(-12, -28, 25, 36, W_['dark'], 5, 3); c.r(-10, -26, 10, 31, W_['dark'][2]); c.r(1, -26, 10, 31, W_['dark'][2]); [c.r(x, y, 6, 11, W_['dark'][1]) for x in (-8, 3) for y in (-23, -9)]; c.r(-2, -11, 2, 3, LEAFG[4]); c.r(2, -11, 2, 3, LEAFG[4]); c.r(4, 4, 6, 4, GLASS['R'][3])

# ---------------------------------------------------------------- inside the Snuffer's Arms, where there's very little to see
DARK = W_['dark']
@prop('darkbar', 6)
def darkbar(c):
    c.box(-59, -12, 118, 22, DARK, 5, 2); c.r(-59, -17, 118, 1, DARK[4]); [c.r(x, -8, 18, 14, DARK[1]) or c.r(x, -8, 18, 1, DARK[3]) for x in range(-54, 50, 22)]
    for x in (-30, -20, -10): c.r(x, -31, 3, 15, DARK[4]); c.r(x - 1, -34, 5, 5, LEAFG[1]); c.r(x - 1, -34, 5, 1, LEAFG[3])
    for x in (20, 27, 40): c.r(x, -23, 5, 7, DARK[3]); c.r(x, -23, 1, 7, DARK[5])
@prop('darktable', 5)
def darktable(c): c.r(-14, 2, 3, 8, DARK[1]); c.r(12, 2, 3, 8, DARK[1]); c.el(0, 1, 21, 7, DARK[1]); c.el(0, -1, 21, 7, DARK[3]); c.fill(oval(0, -1, 21, 7) & (YY < -5), DARK[4]); c.r(-9, -8, 5, 6, DARK[4]); c.r(-9, -8, 1, 6, DARK[5]); c.r(6, -7, 5, 6, DARK[2]); c.r(6, -7, 1, 6, DARK[5])
@prop('coat', 4)
def coat(c): c.r(-1, -34, 3, 43, DARK[2]); c.r(-6, 8, 13, 2, DARK[2]); c.poly([(-7, -26), (7, -26), (10, 4), (-10, 4)], DARK[3]); c.poly([(-7, -26), (-2, -26), (-4, 4), (-10, 4)], DARK[4]); c.line(0, -24, 0, 3, DARK[1]); c.el(.5, -32, 9, 2.4, DARK[4]); c.r(-4, -40, 10, 8, DARK[3]); c.r(-4, -40, 2, 8, DARK[5])
@prop('candle', 4, 6)
def candle(c, f):                                  # a regular
    c.el(0, 8, 9, 3, LEAFG[2]); c.el(0, 7, 9, 3, LEAFG[4]); c.r(-4, -12, 9, 19, CREAM[4]); c.r(-4, -12, 2, 19, CREAM[5]); c.r(3, -12, 2, 19, CREAM[2]); c.r(-6, -9, 2, 6, CREAM[4]); c.r(-2, -6, 1, 2, INK); c.r(2, -6, 1, 2, INK); c.r(-1, -3, 3, 1, RED[2]); flame(c, (f % 3) - 1 if f % 2 else 0, -11, 2)
    if f == 0: c.light(0, -20, 3.4, 'fire')
@prop('eyes', shadow=None, outline=False)
def eyes_(c): [c.r(x, -3, 3, 3, GOLD[4]) or c.r(x + 1, -3, 1, 3, INK) or c.glowr(x, -3, 3, 3, GOLD[4]) for x in (-5, 2)]
