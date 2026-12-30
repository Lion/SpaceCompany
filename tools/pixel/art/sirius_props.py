"""
What stands about in Brightspire and in the country round it. In the city it's all blown glass (sirius_glass.py):
the First Flame and its ribbon, lamps that count themselves, seats with dips worn in them, stalls that float,
glass rails over the river. Out in the wild it's older than that.
"""
from sirius_glass import *
from sirius import PEARL, LEAFG, AZURE, FLAME, flame, sun
from sirius_city import ROSE, SKY, PEARLY, SMOKE, INKY, WARE
from gardens import joined
from seafront import word, FONT
from nature import stone, foliage

W_ = dict(dark=ramp('140f2c', '221b44', '352c60', '4a407c', '6a60a0', '9c94cc'), brown=ramp('3c2440', '64404c', '8c6050', 'b08460', 'd0a87c', 'f0d0a4'))
CYANW = ramp('14406a', '1f6ea0', '34a0cc', '64ccec', 'a0ecfc', 'ecffff'); MAGW = ROSE
def round_(c, x, y, r, R=AZURE, lit=True): c.el(x + .5, y + .5, r + 1.4, r + 1.4, LEAFG[3]); m = oval(x + .5, y + .5, r, r); c.fill(m, R[3]); c.fill(m & (XX + YY < x + y), R[4]); c.glow(m) if lit else None
FONT.update({'4': 'a.aa.aaaa..a..a', '0': 'aaaa.aa.aa.aaaa'})
GLASS = dict(P=MAGW, B=CYANW, G=ramp('1a5a4a', '2f9070', '56c890', '92eeb0', 'caffd0', 'f6fff4'), Y=ramp('7a4a1c', 'b87a20', 'f0b430', 'ffdc64', 'fff2a8', 'fffff0'), R=ramp('6a1638', 'a82848', 'e84a50', 'ff8468', 'ffbca0', 'fff0e4'), V=ramp('3c2478', '6440b0', '9468e0', 'bc98f8', 'dcc8ff', 'f8f0ff'))
CRYS = ramp('2a3a7a', '4a68b4', '7ca0e4', 'aecbfa', 'dcecff', 'ffffff')
def prop(name, depth=4, frames=1, **k): return art('s_' + name, 'brightspire', frames, depth=depth, **k)

# ---------------------------------------------------------------- the First Flame, and the ribbon that has been going round it ever since. Five tiles wide
@art('s_firstflame', 'brightspire', 8, depth=26, shadow=thrown([(0, 12, 74, 12, AMBER), (0, 12, 50, 8, HOT)]))
def firstflame(c, f):
    path = lambda t: (math.cos(t) * (57 - t * 3.3), 1 - t * 10.2 + math.sin(t) * (15 - t * .6), 7.4 - t * .4); steps = [k / 14 * math.pi for k in range(0, 56)]; s = [math.sin(f * math.pi / 4 + k * 1.7) for k in range(8)]
    def ribbon(front):
        seg = []
        for t in steps + [99]:
            if t != 99 and (math.sin(t) >= -.12 if front else math.sin(t) <= .12): seg.append(path(t))
            elif seg:
                if len(seg) > 1: glass(c, pull(seg, .62) & (YY < 24), AQUA if front else DUSK, 2)
                seg = []
    c.fill(oval(0, 5, 53, 14), AQUA[2]); c.fill(oval(0, 3, 53, 13), AQUA[4]); c.fill(oval(0, 3, 49, 11.6), HOT[1]); c.fill(oval(0, 3, 45, 10), HOT[2]); c.fill(oval(0, 3, 34, 7), HOT[3]); ribbon(False)
    for R, k, w in ((HOT[1], 1, 1), (HOT[2], .84, .8), (HOT[3], .64, .6), (HOT[5], .4, .34)):
        c.poly([(-27 * w, 1), (-31 * w + s[0], -22 * k), (-22 * w, -44 * k), (-25 * w + s[1] * 2, -62 * k), (-13 * w, -54 * k), (-8 * w + s[2] * 2, -86 * k), (-1 * w + s[3] * 3, -122 * k), (8 * w, -82 * k), (14 * w + s[4] * 2, -98 * k), (17 * w, -57 * k), (29 * w + s[5], -39 * k), (27 * w, -13 * k), (21 * w, 1), (0, 6)], R)
    ribbon(True)
    for i in range(6): y = -84 - ((f * 5 + i * 17) % 46); x = round(24 * math.sin(i * 2.4 + y * .06)); c.r(x, y, 2, 2, HOT[3 if i % 2 else 5])
    c.glow((c.a[..., 0] > 240) & (c.a[..., 2] < 190), GLOW['fire'])
    if f == 0: c.light(0, -40, 7, 'fire'); c.pts.append(['light', 0, .5, .5, 6, 'fire'])

# ---------------------------------------------------------------- the street
def gprop(name, *cols, w=12, depth=4, **k): return art('s_' + name, 'brightspire', depth=depth, shadow=thrown([((i - (len(cols) - 1) / 2) * w * 1.3 + 3, 9, w, 3, R) for i, R in enumerate(cols)]), **k)
def lampof(name, R, beads):
    @gprop(name, HOT)
    def f(c): lay(c, [(0, 6, 4), (0, -4, 2.2), (-2, -18, 1.8), (1, -30, 1.6), (8, -35, 1.6), (12, -29, 1.4)], R, 1); bead(c, 11, -21, 4.4, HOT); [bead(c, x, y, 1.6, q) for x, y, q in zip((-6, -6, -5), (-12, -17, -22), beads)]; c.light(11, -21, 1.6, 'fire')
lampof('lamp', AQUA, (CORAL, CORAL, LIME)); lampof('lampR', ROSE, (AMBER, LIME, LIME)); lampof('lampV', DUSK, (AQUA, SKY, AQUA))
@gprop('lampforty', HOT, AMBER, w=16, depth=6)
def forty(c):                                      # two stalks, wound together, and forty beads to count
    lay(c, [(-10, 6, 4), (0, 3, 6), (11, 6, 4)], AQUA, 2)
    for s, R in ((0, AQUA), (math.pi, PEARLY)): lay(c, [(math.sin(s + i * .9) * (6 - i * .4), 2 - i * 5, 2.4) for i in range(10)], R, 1)
    lay(c, [(0, -44, 2), (-6, -52, 2), (0, -60, 2), (7, -53, 1.6)], AQUA, 1); bead(c, 1, -49, 5, HOT)
    for i in range(40): a = i * math.pi / 20; c.r(round(math.cos(a) * 19), round(-49 + math.sin(a) * 15), 2, 2, (CORAL, LIME, SKY, AMBER)[i // 10][4]); c.glowr(round(math.cos(a) * 19), round(-49 + math.sin(a) * 15), 2, 2, HOT[4])
    c.light(1, -49, 2.6, 'fire')
def seat(name, R, Q):
    @gprop(name, R, R, w=14, depth=5)
    def f(c): m = pull([(-20, 2, 6), (-10, 0, 8), (0, 2, 6.4), (10, 0, 8), (20, 2, 6)]) & (YY < 9); glass(c, m, R, 2); [c.fill(oval(x, -5, 7.4, 2.8), R[1]) or c.fill(oval(x, -4.4, 6, 1.8), Q[2]) or c.fill(oval(x - 1, -4, 3.4, .9), Q[4]) for x in (-10, 10)]      # a dollop, with two dips worn in it. Still warm
seat('bench', DUSK, CORAL); seat('benchA', AQUA, AMBER); seat('benchC', CORAL, AMBER)
@gprop('table', LIME, w=20, depth=5)
def table(c): c.line(0, 8, 0, -4, HOT[4], 2); c.el(0, 8, 7, 2, HOT[3]); c.fill(oval(0, -3, 17, 5), LIME[1]); c.fill(oval(0, -5, 17, 5), LIME[3]); c.fill(oval(-3, -5.6, 11, 3), LIME[4]); [lay(c, [(x, -7, 3), (x, -10, 2.4)], R, 1) or c.r(x - 1, -13, 2, 1, HOT[4]) for x, R in ()]; bead(c, -7, -9, 3, CORAL); bead(c, 6, -8, 3, SKY)
@gprop('sign', AQUA)
def sign(c):                                       # a tongue of glass, with something to say
    lay(c, [(0, 6, 5), (1, -6, 2.4), (-2, -20, 2), (3, -33, 1.8), (9, -34, 1.4)], AQUA, 1); lay(c, [(-9, -20, 6.4), (2, -21, 7), (13, -20, 5), (20, -24, 1)], PEARLY, 1); [c.r(x, y, w, 1, INKY[2]) for x, y, w in ((-11, -23, 9), (0, -23, 9), (-12, -20, 14), (4, -20, 7), (-10, -17, 10), (2, -17, 5))]; bead(c, 10, -31, 2, HOT)
@gprop('notice', DUSK, LIME, w=14, depth=5)
def notice(c):                                     # a clear pane, held in a curl, with things stuck to it
    lay(c, [(-15, 6, 5), (-19, -10, 4), (-15, -26, 3), (0, -32, 2.4), (14, -27, 2.4), (19, -12, 3.4), (15, 6, 5)], DUSK, 1); m = pull([(-9, -10, 9), (9, -10, 9)]); c.fill(m, SKY[4]); c.fill(m & ~roll(m, 1, 1), WHITE[5]); [c.r(x, y, w, h, R[4]) or c.r(x + 1, y + 2, w - 2, 1, INKY[2]) or c.r(x + 1, y + 4, w - 3, 1, INKY[2]) for x, y, w, h, R in ((-14, -17, 9, 7, CREAM), (-3, -18, 8, 9, LIME), (-11, -8, 8, 6, CORAL), (6, -15, 8, 8, AMBER), (-1, -7, 9, 5, CREAM))]; pearl(c, 0, -33, 3)
@gprop('jars', CORAL, SKY, w=14, depth=5)
def jars(c):                                       # today's, still setting
    lay(c, [(-15, 3, 6), (-16, -5, 6), (-14, -14, 2.6), (-18, -20, 3)], CORAL, 2); lay(c, [(0, 4, 5), (1, -8, 7), (0, -17, 2.4), (3, -22, 3.4)], LIME, 2); lay(c, [(15, 3, 6), (15, -3, 6), (16, -12, 2), (12, -17, 2.6)], SKY, 2)
@gprop('gathers', AMBER, ROSE, w=8)
def gathers(c): [bead(c, x, y, r, R) for x, y, r, R in ((-6, 2, 6, ROSE), (5, 3, 5, SKY), (0, -6, 4.6, AMBER), (9, -4, 3, LIME))]
@gprop('statue', PEARLY, w=16, depth=5)
def plinth(c):                                     # nobody on it yet
    lay(c, [(-13, 5, 5), (0, 2, 8), (13, 5, 5)], PEARLY, 2); lay(c, [(-7, -5, 5), (0, -6, 6), (7, -5, 5)], PEARLY, 2); c.fill(oval(0, -11, 9, 2.4), PEARLY[2]); c.curve([(-13, 0), (0, 5), (13, 0)], CORAL[2], 3); c.poly([(-2, 3), (-10, -2), (-9, 7)], CORAL[3]); c.poly([(1, 3), (9, -2), (8, 7)], CORAL[2]); c.r(-2, 1, 4, 4, CORAL[4])
@gprop('fountain', AMBER, AQUA, w=22, depth=10)
def fountain(c):                                   # two lights poured from two lips into one dish
    c.fill(oval(0, 4, 27, 8), AQUA[1]); c.fill(oval(0, 2, 27, 8), AQUA[4]); c.fill(oval(0, 2, 23, 6), HOT[2]); c.fill(oval(-2, 1.4, 17, 4), HOT[4]); lay(c, [(-4, 2, 6), (-9, -16, 4), (-14, -34, 3), (-22, -36, 2)], CORAL, 2); lay(c, [(4, 2, 6), (9, -20, 4), (13, -44, 3), (21, -46, 2)], AQUA, 2)
    for x, t in ((-22, -34), (21, -44)): c.line(x, t, x * .8, 1, HOT[4], 2); c.line(x + 1, t, x * .8 + 1, 1, HOT[5]); c.el(x * .8, 2, 4, 1.6, HOT[5])
    c.glow((c.a[..., 0] > 240) & (c.a[..., 2] < 220) & (c.a[..., 1] > 160), HOT[4])
def leaf(R, name):
    @prop(name, 2, shadow=thrown([(0, 4, 42, 12, SHADE)]))
    def f(c):                                      # one big dark leaf of glass, on a stalk at each end. Under it there's something quite like shade
        lay(c, [(-46, 7, 4), (-46, -14, 2.4), (-40, -34, 2)], R, 1); lay(c, [(46, 7, 4), (47, -14, 2.4), (40, -36, 2)], R, 1); lay(c, [(-50, -34, 2), (-28, -44, 8), (0, -48, 11), (28, -45, 8), (52, -40, 1)], R, 3); c.curve([(-46, -36), (0, -44), (48, -41)], R[1]); [c.line(x, -45, x + 7, -53, R[1]) or c.line(x, -44, x + 8, -38, R[1]) for x in (-24, -8, 8, 22)]
    return f
leaf(DUSK, 'sailV'); leaf(INKY, 'sailB')
@prop('lanterns', 2, shadow=None)
def lanterns(c):                                   # strung over the street, four tiles of it: beads and pearls, turn about
    c.curve([(-48, -52), (0, -36), (48, -52)], HOT[4]); [pearl(c, x, y, 2.6) if i % 2 else bead(c, x, y, 3, (CORAL, LIME, SKY, AMBER)[i // 2 % 4]) for i, (x, y) in enumerate((x, round(-40 - 12 * (x / 48) ** 2)) for x in range(-42, 43, 12))]
def rail(name, s, n):
    @art('s_' + name, 'brightspire', depth=2, shadow=None)
    def f(c):                                      # the edge of a bridge: one long pull, up and over
        t = 9 - 24 * n; lay(c, [(s * 4, 8, 3.4), (s * 4, 2, 2.6), (s * 2, -8 - 12 * n, 2.2), (s * 4, t + 2, 2.6), (s * 4, t - 4, 3)], AQUA, 1); [bead(c, s * 3, round(4 - (4 + 24 * n) * k / (n + 1)), 2.4, R) for k, R in zip(range(n + 2), (HOT, CORAL, LIME, SKY, ROSE, HOT, HOT))]
rail('railL', 1, 4); rail('railR', -1, 4)

# ---------------------------------------------------------------- gardens: a low rim of glass instead of a hedge, and flowers of glass
def lowwall(n):
    def f(c):
        m = joined(n, 4, -5, 1); up = lambda k: np.roll(m, k, 0); front = np.zeros_like(m)
        for k in range(1, 7): front |= up(k)
        front &= ~m; a = m | front; c.fill(front, AQUA[2]); c.fill(front & ~np.roll(front, -2, 0), AQUA[1]); c.fill(front & up(1), AQUA[3]); c.fill(front & ((XX + 144) % 12 < 2), AQUA[3]); out = np.zeros_like(a)
        c.fill(m, AQUA[4]); c.fill(m & ~np.roll(m, -1, 1), AQUA[3]); c.fill(m & ~np.roll(m, -1, 0), AQUA[3]); c.fill(m & ~up(1), WHITE[5]); c.fill(m & ~np.roll(m, 1, 1), WHITE[5]); c.fill(m & ((XX + 144) % 12 == 4) & ((YY + 145) % 12 < 9), WHITE[5])
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): out |= np.roll(np.roll(a, d[0], 0), d[1], 1)
        c.fill(out & ~a, AQUA[0]); c.a[(XX < -12) | (XX > 11) | (YY < -12) | ((YY > 11) if n & 4 else (YY > 14))] = 0
    return f
for n in range(16): art(f's_wall{n}', 'brightspire', outline=False, depth=2)(lowwall(n))
@prop('gate', 2, shadow=None)
def gate(c): lay(c, [(-10, 7, 3), (-11, -8, 2.4), (-9, -20, 2), (-3, -23, 1.4)], AQUA, 1); lay(c, [(10, 7, 3), (11, -8, 2.4), (9, -20, 2), (3, -23, 1.4)], AQUA, 1); bead(c, 0, -22, 2.4, HOT)
@prop('post', 3)
def post(c): lay(c, [(0, 7, 3), (0, -2, 2)], CORAL, 1); lay(c, [(-3, -10, 6), (4, -10, 5)], CORAL, 2); c.r(-5, -11, 9, 2, SHADE[0]); bead(c, 0, -18, 2, HOT)
@prop('boxes')
def boxes(c):                                      # for putting over your head
    c.box(-10, 0, 13, 9, W_['brown'], 5, 3); c.box(2, 1, 10, 8, W_['brown'], 4, 4); c.box(-7, -12, 12, 9, W_['brown'], 4, 4); c.r(-5, -8, 2, 3, IRON[1]); c.r(0, -8, 2, 3, IRON[1]); c.r(-3, 3, 1, 4, WOOD[1]); c.r(6, 4, 1, 3, WOOD[1])
@prop('stonebook')
def stonebook(c): stone(c, STONE, 0, 6, 12, 5); c.box(-9, -6, 19, 9, STONE, 5, 3); c.r(-9, -1, 19, 1, STONE[1]); word(c, 0, -5, 'END', STONE[1])
@prop('bucket')
def bucket(c): c.poly([(-7, -5), (7, -5), (5, 8), (-5, 8)], RED[3]); c.poly([(2, -5), (7, -5), (5, 8), (1, 8)], RED[2]); c.el(0, -5, 7, 2.6, RED[4]); c.el(0, -5, 5.6, 1.8, SAND[3]); c.el(-1, -6, 4, 1.6, SAND[5]); c.curve([(-7, -5), (0, -18), (7, -5)], METAL[4]); c.r(-5, 0, 9, 1, CREAM[5])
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
candletree(ORANGE, 'poplar'); candletree(ramp('5a1e3c', '94304a', 'd04c50', 'f07c54', 'ffb070', 'ffe0a0'), 'poplarR', 5); candletree(LEAFG, 'poplarY', 3)
candletree(ORANGE, 'poplar'); candletree(ramp('5a1e3c', '94304a', 'd04c50', 'f07c54', 'ffb070', 'ffe0a0'), 'poplarR', 5); candletree(LEAFG, 'poplarY', 3)
def glasstree(R, name):
    @prop(name, shadow=('oval', 7, 7, 14, 5))
    def f(c):                                      # what the sand grows into, if you leave it out in this light
        c.tube(-2, -14, 5, 22, CRYS); [c.curve([(0, -4), (s * 6, -8), (s * 10, -18)], CRYS[2 if s > 0 else 4], 2) for s in (-1, 1)]
        for x, y, r in ((-10, -19, 6), (10, -18, 6), (-5, -28, 7), (7, -29, 6.4), (0, -20, 7), (1, -37, 5)): c.poly([(x, y - r), (x + r, y), (x, y + r), (x - r, y)], R[3]); c.poly([(x, y - r), (x, y), (x - r, y)], R[4]); c.poly([(x, y), (x + r, y), (x, y + r)], R[2]); c.line(x - r + 2, y - 1, x - 1, y - r + 2, R[5]); c.glow(oval(x, y, r, r), R[4])
    return f
glasstree(GLASS['B'], 'glasstreeB'); glasstree(GLASS['P'], 'glasstreeP')
glasstree(GLASS['B'], 'glasstreeB'); glasstree(GLASS['P'], 'glasstreeP')
def shards(L, name, dp=5):
    @prop(name, dp)
    def f(c):
        for cx, b, w, h, l in L: tip = (cx + l, b - h); c.poly([(cx - w / 2, b), (cx - w / 2 + l * .7, b - h * .74), tip, (cx + l * .3, b)], CRYS[4]); c.poly([(cx, b), tip, (cx + w / 2 + l * .7, b - h * .78), (cx + w / 2, b)], CRYS[2]); c.line(cx, b - 1, cx + l * .8, b - h * .84, CRYS[5])
        c.glow(c.a[..., 3] > 0, (190, 215, 255)); c.el(0, 8, max(8, len(L) * 3), 2.4, SLATE[4])
    return f
shards([(-5, 7, 6, 18, -2), (5, 7, 6, 13, 2), (0, 8, 6, 22, 1)], 'shardA'); shards([(-8, 7, 6, 13, -3), (7, 7, 7, 26, 4), (-1, 8, 7, 34, -1), (2, 9, 5, 12, 1)], 'shardB'); shards([(-3, 7, 5, 9, -2), (4, 8, 5, 12, 1)], 'shardC')
shards([(-5, 7, 6, 18, -2), (5, 7, 6, 13, 2), (0, 8, 6, 22, 1)], 'shardA'); shards([(-8, 7, 6, 13, -3), (7, 7, 7, 26, 4), (-1, 8, 7, 34, -1), (2, 9, 5, 12, 1)], 'shardB'); shards([(-3, 7, 5, 9, -2), (4, 8, 5, 12, 1)], 'shardC')
shards([(-5, 7, 6, 18, -2), (5, 7, 6, 13, 2), (0, 8, 6, 22, 1)], 'shardA'); shards([(-8, 7, 6, 13, -3), (7, 7, 7, 26, 4), (-1, 8, 7, 34, -1), (2, 9, 5, 12, 1)], 'shardB'); shards([(-3, 7, 5, 9, -2), (4, 8, 5, 12, 1)], 'shardC')
@prop('pebbles', 2)
def pebbles(c): [stone(c, SLATE, x, y, w, h) for x, y, w, h in ((-6, 3, 6, 5), (5, 5, 5, 3.6), (2, -2, 3.6, 3))]

# ---------------------------------------------------------------- stalls: a dish that floats at a handy height, with everything on a thread so that it doesn't wander off
def stall(name, R, goods, ys=(20, 32, 24, 35, 23, 30)):
    @gprop(name, R, R, w=26, depth=12)
    def f(c):
        for x in (-26, 26): c.line(x, 6, x * .8, -6, HOT[4]); c.el(x, 7, 6, 2, HOT[3]); c.el(x, 7, 3, 1, HOT[5]); c.glow(oval(x, 7, 6, 2), HOT[3])
        m = oval(0, -8, 42, 8); c.fill(oval(0, -4, 34, 8), R[1]); c.fill(m, R[3]); c.fill(m & (XX < -8), R[4]); c.fill(oval(0, -9, 36, 5.6), R[2]); c.fill(oval(0, -8, 34, 4.4), SHADE[1]); c.fill(m & ~roll(m, 0, 1), R[5])
        for i, (x, h) in enumerate(zip((-30, -18, -6, 6, 18, 30), ys)): c.curve([(x * .8, -8), (x * .9 + (3 if i % 2 else -3), -8 - h * .5), (x, -8 - h)], HOT[4]); o = C(); goods(o, x, -14 - h, i); c.put(edged(c, o, INKY))
    return f
SH = (['..aaa..', '..aaa..', '...a...', '.aaaaa.', 'a.aaa.a', '..aaa..', '..a.a..', '.aa.aa.'], ['a...a..', 'aaaaa..', 'aaaaa..', '.aaa...', '.aaaa.a', '.aaaaaa', '.a..a..'], ['...a...', '..aaa..', '.aaaaa.', '..aaa..', 'aaaaaaa', '...a...', '..aaa..'])
stall('stall_ices', AQUA, lambda c, x, y, i: c.r(x, y, 2, 7, WOOD[4]) or (c.el(x + 1, y - 4, 4, 6, (ROSE, SKY, AMBER, LIME, CORAL, SKY)[i][4]) or c.r(x - 1, y - 8, 1, 5, WHITE[5]) if i == 3 else c.el(x + 1, y + 7, 4, 1.4, (ROSE, SKY, AMBER, LIME, CORAL, SKY)[i][4])))
stall('stall_shadow', DUSK, lambda c, x, y, i: c.el(x, y, 7, 7.4, CREAM[4]) or c.m(x - 3, y - 4, SH[i % 3], dict(a=INKY[0])))
stall('stall_toast', AMBER, lambda c, x, y, i: c.r(x - 5, y - 5, 10, 10, W_['brown'][2]) or c.r(x - 6, y - 5, 12, 4, W_['brown'][2]) or c.r(x - 4, y - 3, 8, 7, STRAW[(2, 3, 1, 3, 2, 0)[i]]))
stall('stall_cards', SKY, lambda c, x, y, i: c.r(x - 6, y - 4, 12, 9, CREAM[5]) or c.r(x - 5, y - 3, 10, 7, INKY[0]) or c.p(x - 3 + i, y - 1 + i % 3, WHITE[5]))
stall('stall_gloves', CORAL, lambda c, x, y, i: c.m(x - 4, y - 4, ['.aa....', 'aaaa...', 'aaaa.b.', 'aaaabb.', 'aaabbb.', 'aaabb..', 'ccccc..', 'ccccc..'], dict(a=(CORAL, SKY, LIME, DUSK, ROSE, AMBER)[i][3], b=(CORAL, SKY, LIME, DUSK, ROSE, AMBER)[i][2], c=CREAM[4])))
stall('stall_flames', LIME, lambda c, x, y, i: glass(c, pull([(x, y + 1, 5), (x, y - 5, 3), (x + 2, y - 10, 1.2)]), (CORAL, AQUA, AMBER, DUSK, ROSE, SKY)[i], 2) or c.glow(oval(x, y, 5, 7), HOT[4]))
# ---------------------------------------------------------------- landmarks in the wild
@prop('firstlamp', 8)
def firstlamp(c):                                  # knee high, on a heap of stones, and still going
    [stone(c, SLATE, x, y, w, h) for x, y, w, h in ((-11, 5, 8, 6), (10, 6, 8, 5), (0, 3, 10, 7), (-4, 8, 7, 4), (7, 9, 5, 3))]; c.r(-1, -13, 3, 10, WOOD[3]); c.r(-1, -13, 1, 10, WOOD[5]); c.r(-3, -15, 7, 2, W_['brown'][3]); c.r(-3, -15, 7, 1, W_['brown'][5]); flame(c, 0, -14); c.light(0, -18, 1.8, 'fire')
@prop('sundial', 8)
def sundial(c):
    c.el(.5, 5, 22, 9, PEARL[1]); c.el(.5, 2, 22, 9, PEARL[4]); c.el(.5, 1.4, 19, 7, PEARL[5]); [c.r(round(16 * math.cos(a)), round(1.4 + 5.6 * math.sin(a)), 2, 2, LEAFG[2]) for a in np.arange(12) * math.pi / 6]; c.poly([(0, 1), (13, 5), (12, 6), (-1, 3)], INDIGO[3]); c.poly([(0, 1), (-14, 4), (-13, 5), (1, 3)], PURPLE[4]); c.poly([(-2, 2), (1, -20), (3, 2)], LEAFG[3]); c.poly([(-2, 2), (1, -20), (0, 2)], LEAFG[5]); sun(c, 1, -21, 3, LEAFG, 8)
@gprop('busstop', AQUA, w=24, depth=5)
def busstop(c):                                    # half a shelter, melted down one side, and a vase of forks
    lay(c, [(-18, 6, 4), (-21, -14, 3), (-16, -32, 3), (-2, -37, 4), (8, -33, 3), (12, -25, 2.4), (11, -19, 2.8)], SKY, 2); c.dim(oval(8, -32, 7, 5), .5, (24, 14, 28)); lay(c, [(16, 6, 4), (17, -2, 2.4), (14, -7, 2)], SKY, 1); m = pull([(-10, 2, 6), (0, 3, 6), (10, 2, 6)]) & (YY < 9); glass(c, m, DUSK, 2); c.dim(oval(6, -1, 7, 4), .5, (24, 14, 28))
    lay(c, [(-5, -3, 3), (-5, -8, 2.4)], CORAL, 1); [c.line(-5 + d, -9, -5 + d * 2, -17, METAL[4]) or c.r(-6 + d * 2, -20, 3, 3, METAL[3]) or c.r(-5 + d * 2, -20, 1, 2, METAL[5]) for d in (-2, 0, 2)]
@gprop('finishline', SKY, CORAL, SKY, w=24, depth=6)
def finishline(c):
    for s in (-1, 1): lay(c, [(s * 46, 6, 5), (s * 48, -18, 3.4), (s * 43, -42, 2.8), (s * 32, -48, 2.2), (s * 28, -41, 1.8)], SKY, 2)
    c.curve([(-30, -43), (0, -36), (30, -43)], HOT[4]); [c.el(x, y, 3.4, 3.4, INKY[1] if i % 2 else WHITE[5]) for i, (x, y) in enumerate((x, round(-36 - 6 * (x / 28) ** 2)) for x in range(-27, 28, 6))]; c.curve([(-46, -9), (0, -3), (46, -9)], CORAL[2], 2); c.curve([(-46, -10), (0, -4), (46, -10)], CORAL[4])
@prop('cone', 3)
def cone_(c): lay(c, [(0, 5, 5), (0, -4, 2.6), (1, -12, 1)], AMBER, 1); c.r(-3, 0, 6, 2, WHITE[5]); bead(c, 1, -13, 1.6, HOT)
def lounger(R, name):
    @gprop(name, R)
    def f(c): lay(c, [(-11, 4, 4), (0, 4, 5), (8, -1, 5), (12, -12, 3.4), (15, -16, 2)], R, 2); c.curve([(-10, 1), (1, 1), (8, -5)], R[5], 2)
    return f
lounger(CORAL, 'deckchairR'); lounger(SKY, 'deckchairB')
@gprop('scope', SKY, depth=6)
def scope(c): lay(c, [(-11, 7, 3), (-3, -8, 2.4), (0, -14, 2)], AQUA, 1); lay(c, [(11, 7, 3), (3, -8, 2.4), (0, -14, 2)], AQUA, 1); lay(c, [(-13, -7, 3), (-3, -15, 4.4), (8, -24, 6), (15, -31, 8)], SKY, 2); c.fill(oval(17, -33, 5, 5), INKY[1]); c.r(15, -36, 2, 2, WHITE[5]); bead(c, -14, -6, 2, HOT)
@prop('trophy', 4)
def trophy(c): c.box(-8, 1, 17, 8, PEARL, 4, 4); c.r(-2, -7, 5, 5, LEAFG[3]); c.r(-5, -4, 11, 2, LEAFG[4]); m = polygon([(-8, -20), (9, -20), (6, -10), (2, -7), (-1, -7), (-5, -10)]); c.fill(m, LEAFG[3]); c.fill(m & (XX < -2), LEAFG[5]); c.fill(m & (XX > 4), LEAFG[2]); [c.curve([(s * 8, -18), (s * 14, -17), (s * 6, -10)], LEAFG[4]) for s in (-1, 1)]; c.el(.5, -20, 8.4, 2, LEAFG[1]); c.el(.5, -20, 6, 1.2, CYANW[4])
@prop('ring', 4)
def lifering(c): c.r(-1, -14, 3, 23, WOOD[3]); c.r(-1, -14, 1, 23, WOOD[5]); m = oval(.5, -9, 8.4, 8.4) & ~oval(.5, -9, 4, 4); c.fill(m, RED[3]); c.fill(m & ((np.abs(XX) < 2) | (np.abs(YY + 9) < 2)), WHITE[5]); c.fill(m & (XX + YY > 3), RED[2]); c.fill(m & ((np.abs(XX) < 2) | (np.abs(YY + 9) < 2)), WHITE[4])
@prop('snowbox', 5)
def snowbox(c):                                    # a parcel from Barnard's World, a hat, a carrot and a note
    c.box(-13, -3, 22, 12, W_['brown'], 6, 3); c.r(-3, -9, 3, 18, CYANW[3]); c.poly([(-13, -9), (-18, -14), (-6, -14), (-4, -9)], W_['brown'][4]); c.fill(oval(2, 9, 17, 3) & (YY > 7), CYANW[4]); c.r(1, -19, 11, 9, IRON[1]); c.r(-2, -11, 17, 2, IRON[2]); c.r(1, -13, 11, 2, RED[3]); c.poly([(12, 3), (22, 7), (12, 8)], ORANGE[3]); c.r(-11, 0, 7, 5, CREAM[5]); c.r(-10, 2, 5, 1, SLATE[2])
@prop('snowfriend', 4)
def realsnowman(c):                                # ...and, if you go and look, him
    c.ball(0, 2, 10, 8, WHITE, False); c.ball(0, -10, 7.4, 7, WHITE, False); c.r(-4, -12, 2, 2, INK); c.r(3, -12, 2, 2, INK); c.poly([(0, -10), (9, -8), (0, -7)], ORANGE[3]); [c.p(x, y, INK) for x, y in ((-3, -6), (-1, -5), (1, -5), (3, -6))]; c.r(-7, -18, 15, 2, IRON[1]); c.r(-5, -26, 11, 8, IRON[2]); c.r(-5, -26, 2, 8, IRON[4]); c.r(-5, -20, 11, 2, RED[3]); c.line(-9, 0, -17, -6, WOOD[2]); c.line(9, 0, 17, -7, WOOD[2]); c.line(-15, -5, -16, -9, WOOD[2]); c.line(15, -5, 17, -10, WOOD[2]); [c.r(0, y, 2, 2, INK) for y in (-1, 3)]
@prop('crack', 6)
def crack(c):                                      # two slabs of the cliff that don't quite meet
    for P, k in (([(-25, 9), (-22, -16), (-12, -29), (-2, -22), (-7, -6), (-5, 9)], 3), ([(4, 9), (7, -8), (1, -24), (13, -30), (23, -14), (25, 9)], 2)): m = polygon(P); c.fill(m, SLATE[k]); c.fill(m & ~roll(m, 3, 3), SLATE[k + 1]); c.fill(m & ~roll(m, 1, 1), SLATE[5]); c.fill(m & ~roll(m, -3, 0), SLATE[k - 1])
    under = polygon([(-6, 9), (-8, -6), (-2, -23), (2, -23), (7, -8), (5, 9)]); c.fill(under & (c.a[..., 3] == 0), (14, 8, 28)); c.line(-16, -18, -12, 2, SLATE[2]); c.line(14, -20, 17, -4, SLATE[1])
@prop('wreck', 16)
def wreck(c):                                      # the front half of the Second Helping. The back half is a bakery
    m = polygon([(-60, 8), (-56, -14), (-40, -26), (-8, -30), (14, -24), (8, -16), (20, -10), (12, -2), (24, 8)]); c.fill(m, PURPLE[3]); c.fill(m & (YY < -16), PURPLE[4]); c.fill(m & (YY > -3), PURPLE[2]); c.rivets(-52, -14, 58, 10, PURPLE); c.poly([(-56, -14), (-40, -26), (-34, -25), (-40, -10), (-57, -6)], CYANW[2]); c.poly([(-53, -14), (-41, -23), (-44, -15)], CYANW[4]); [round_(c, x, -12, 4, TEAL, False) for x in (-26, -10)]; [c.r(x, y, 7, 2, IRON[2]) for x, y in ((8, -21), (10, -8), (14, 2))]; c.poly([(-60, 8), (-54, 3), (24, 3), (32, 9)], SLATE[4])
    c.box(34, -6, 15, 14, METAL, 5, 3); c.r(37, -2, 9, 7, IRON[1]); flame(c, 41, 5); [c.dim(oval(x, y, r, r * .7), .5, (30, 16, 34)) for x, y, r in ((12, -14, 7), (-46, 2, 6))]; c.m(24, -2, ['.aa.', 'abba', 'abba', '.aa.'], dict(a=W_['brown'][3], b=STRAW[4]))
@prop('meteor', 6)
def meteorhole(c): c.el(0, 4, 21, 8, SLATE[2]); c.el(0, 3, 19, 6.4, IRON[2]); c.el(0, 5, 17, 4.4, SLATE[3]); stone(c, IRON, 0, 2, 9, 8); [c.r(x, y, 2, 1, FLAME[3]) for x, y in ((-3, -2), (2, 1), (-5, 3))]; c.glow(c.a[..., 0] == FLAME[3][0], GLOW['fire'])
@prop('organ', 14)
def organ(c):                                      # the tall spires of the Choir, four tiles of them, tuned by the wind
    for cx, b, w, h, l in ((-34, 6, 13, 44, -4), (32, 6, 13, 52, 5), (-19, 7, 14, 70, -2), (17, 7, 15, 82, 2), (-1, 8, 17, 104, 0), (-9, 10, 9, 28, -2), (9, 10, 9, 34, 2), (26, 10, 8, 20, 2), (-28, 10, 8, 18, -2)):
        tip = (cx + l, b - h); c.poly([(cx - w / 2, b), (cx - w / 2 + l * .7, b - h * .82), tip, (cx + l * .3, b)], CRYS[4]); c.poly([(cx - w * .18, b), (cx - w * .18 + l * .6, b - h * .7), (cx + l * .8, b - h * .9), (cx, b)], CRYS[5]); c.poly([(cx, b), tip, (cx + w / 2 + l * .7, b - h * .84), (cx + w / 2, b)], CRYS[2]); c.poly([(cx + w * .3, b), (cx + w * .3 + l * .6, b - h * .8), (cx + w / 2 + l * .7, b - h * .84), (cx + w / 2, b)], CRYS[1])
        for q in (.3, .55): c.line(cx - w / 2 + 1 + l * q * .7, b - h * q, cx + l * q, b - h * q + 3, CRYS[3])
    c.glow(c.a[..., 0] > 160, (190, 215, 255)); [stone(c, SLATE, x, 9, 7, 4) for x in (-36, -14, 6, 34)]
@prop('coatcupboard', 6)
def cupboard(c): c.box(-12, -28, 25, 36, W_['dark'], 5, 3); c.r(-10, -26, 10, 31, W_['dark'][2]); c.r(1, -26, 10, 31, W_['dark'][2]); [c.r(x, y, 6, 11, W_['dark'][1]) for x in (-8, 3) for y in (-23, -9)]; c.r(-2, -11, 2, 3, LEAFG[4]); c.r(2, -11, 2, 3, LEAFG[4]); c.r(4, 4, 6, 4, GLASS['R'][3])
# ---------------------------------------------------------------- inside the Snuffer's Arms, where there's very little to see
DARK = W_['dark']
@prop('darkbar', 6)
def darkbar(c):
    glass(c, pull([(-54, 1, 9), (-20, 0, 10), (20, 1, 10), (54, 0, 9)]), INKY, 3); c.fill(oval(0, -10, 58, 4), INKY[3]); c.fill(oval(-10, -11, 44, 2), INKY[4])
    for x in (-32, -20, -8): lay(c, [(x, -10, 3), (x, -24, 2), (x + 5, -30, 2), (x + 8, -25, 1.6)], DUSK, 1)
    for x in (20, 29, 42): lay(c, [(x, -13, 3), (x, -18, 3.4)], DUSK, 1)
@prop('darktable', 5)
def darktable(c): lay(c, [(0, 7, 8), (0, 0, 4)], INKY, 2); c.fill(oval(0, 0, 21, 7), INKY[1]); c.fill(oval(0, -2, 21, 7), INKY[3]); c.fill(oval(-4, -3, 14, 4), INKY[4]); [lay(c, [(x, -4, 3), (x, -8, 3)], DUSK, 1) for x in (-7, 8)]
@prop('wayout', 4, shadow=None)
def wayout(c): lay(c, [(-9, 4, 6), (0, -8, 13), (9, 4, 6)], DUSK, 3); mouth(c, 0, 9, 14, 22, HOT)
@prop('coat', 4)
def coat(c): c.r(-1, -34, 3, 43, DARK[2]); c.r(-6, 8, 13, 2, DARK[2]); c.poly([(-7, -26), (7, -26), (10, 4), (-10, 4)], DARK[3]); c.poly([(-7, -26), (-2, -26), (-4, 4), (-10, 4)], DARK[4]); c.line(0, -24, 0, 3, DARK[1]); c.el(.5, -32, 9, 2.4, DARK[4]); c.r(-4, -40, 10, 8, DARK[3]); c.r(-4, -40, 2, 8, DARK[5])
@prop('candle', 4, 6)
def candle(c, f):                                  # a regular
    c.el(0, 8, 9, 3, LEAFG[2]); c.el(0, 7, 9, 3, LEAFG[4]); c.r(-4, -12, 9, 19, CREAM[4]); c.r(-4, -12, 2, 19, CREAM[5]); c.r(3, -12, 2, 19, CREAM[2]); c.r(-6, -9, 2, 6, CREAM[4]); c.r(-2, -6, 1, 2, INK); c.r(2, -6, 1, 2, INK); c.r(-1, -3, 3, 1, RED[2]); flame(c, (f % 3) - 1 if f % 2 else 0, -11, 2)
    if f == 0: c.light(0, -20, 3.4, 'fire')
@prop('eyes', shadow=None, outline=False)
def eyes_(c): [c.r(x, -3, 3, 3, GOLD[4]) or c.r(x + 1, -3, 1, 3, INK) or c.glowr(x, -3, 3, 3, GOLD[4]) for x in (-5, 2)]

# ---------------------------------------------------------------- the Gilt, in a hurry: threads of light on the river, four tiles of them, coming and going
def flow(name, seed):
    @art('s_' + name, 'brightspire', 6, depth=1, outline=False, shadow=None)
    def f(c, k):
        r = random.Random(seed)
        for i in range(26):
            x, y, l, p, t = r.uniform(-46, 20), r.uniform(-52, 4), r.uniform(16, 46), r.random() * 6, r.random(); mid = abs(y + 20) < 13; a = math.sin((k + p) / 6 * math.pi * 2) * .5 + .5; L_ = l * (.45 + .55 * a); x -= k * 1.6
            for q in range(int(L_)): yy = round(y + 1.8 * math.sin((x + q) / 11 + seed)); c.r(max(-47, round(x + q)), yy, 1, (3 if t > .75 and 8 < q < L_ - 9 else 2) if mid and 3 < q < L_ - 4 else 1, HOT[5 if mid and t > .4 else 4 if t > .3 else 1])
        for i in range(5): x, y = r.randint(-44, 44), r.randint(-50, 4); on = (k + i) % 6 < 2; c.r(x - 1, y, 3, 1, WHITE[5]) if on else None; c.r(x, y - 1, 1, 3, WHITE[5]) if on else None
        c.glow(c.a[..., 0] > 250, HOT[4])
    return f
flow('flowA', 3); flow('flowB', 8)
