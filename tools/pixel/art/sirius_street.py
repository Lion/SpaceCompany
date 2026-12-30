"""
Brightspire's High Street: tall shops that share their walls (three tiles each, wall to wall), the low terrace
across the road, the arcades round the Hearth, and what stands outside the doors. Also the plainer houses.
"""
from px import *
from sirius import PEARL, LEAFG, AZURE, FLAME, flame, sun, awin, sdoor, drum, band, sdome, cone, urn, finial
from sirius_homes import W_, CYANW, MAGW, LIL, home, wall, plate, round_, bulb, shopglass, awning
from sirius_props import prop, GLASS, CRYS
from seafront import word

def shop(name, W, roof, text, sign, aw, tall=1, top='tile', goods=None, more=None, door=ORANGE, wins=3):
    """Thirty-six pixels each way, so that it touches its neighbours. tall: floors above the shop. top: tile, wall or gable."""
    @home(name, depth=18)
    def f(c):
        h = 30 + tall * 17; y = 8 - h; c.r(-36, y, 72, h, W[4]); c.r(-36, y, 2, h, W[5]); c.r(31, y, 5, h, W[3]); c.r(34, y, 2, h, W[2]); c.dim(rect(-36, y, 72, 3), .84, (150, 90, 60))
        for k in range(tall):
            for i in range(wins): awin(c, -36 + round((i + .5) * 72 / wins) - 3, y + 5 + k * 17, 6, 9)
            if k: c.r(-36, y + 1 + k * 17, 72, 2, LEAFG[4]); c.r(-36, y + 2 + k * 17, 72, 1, LEAFG[2])
        if top == 'tile': m = polygon([(-37, y), (-30, y - 15), (31, y - 15), (37, y)]); c.tiles(m, roof, 6, 5, len(name)); c.r(-37, y - 1, 74, 2, LEAFG[4]); c.r(-30, y - 16, 61, 2, roof[4])
        if top == 'gable': m = polygon([(-37, y), (0, y - 22), (37, y)]); c.tiles(m, roof, 6, 5, len(name)); c.line(-37, y - 1, 0, y - 23, PEARL[4], 2); c.line(0, y - 23, 36, y - 1, PEARL[2], 2); round_(c, 0, y - 8, 4, AZURE)
        if top == 'wall': c.r(-37, y - 4, 74, 5, W[4]); c.r(-37, y - 4, 74, 1, W[5]); c.r(-37, y, 74, 1, W[1]); [c.r(x, y - 9, 8, 5, W[4]) or c.r(x, y - 9, 8, 1, W[5]) or c.r(x + 7, y - 8, 1, 4, W[2]) for x in range(-36, 34, 13)]
        c.r(-36, -22, 72, 10, sign[1]); c.r(-36, -22, 72, 1, LEAFG[4]); c.r(-36, -13, 72, 1, LEAFG[2]); word(c, 0, -19, text, CREAM[5]); c.glow(rect(-36, -21, 72, 8) & (c.a[..., 0] > 200), GLOW['lamp'])
        shopglass(c, -32, 23, -3, 9); shopglass(c, 10, 22, -3, 9)
        if goods: goods(c)
        awning(c, -36, -12, 72, aw); c.r(-36, 6, 72, 3, W[2]); c.r(-36, 6, 72, 1, W[4]); sdoor(c, 0, h=12, w=11, R=door, torches=False)
        if more: more(c, y)
    return f
def row(c, fn, xs=(-28, -21, -14, 14, 21, 28)): [fn(x, i) for i, x in enumerate(xs)]
def pot(c, x, b, R): c.r(x - 2, b - 4, 4, 4, R[3]); c.r(x - 2, b - 4, 1, 4, R[5])
shop('buckets', W_['brick'], AZURE, 'BUCKETS', RED, RED, 1, 'gable', lambda c: row(c, lambda x, i: c.poly([(x - 3, 0), (x + 3, 0), (x + 2, 5), (x - 2, 5)], (RED, AZURE, LEAFG)[i % 3][3]) or c.r(x - 3, 0, 6, 1, SAND[5])))
shop('rare', W_['rose'], RED, 'THE RARE STEAK', IRON, RED, 2, 'tile', lambda c: [c.r(x - 5, 2, 10, 3, IRON[3]) or flame(c, x, 3) for x in (-20, 21)], lambda c, y: (c.el(0, y - 20, 15, 8, WHITE[2]), c.el(0, y - 21, 15, 8, WHITE[4]), c.el(0, y - 21, 11, 5.4, RED[2]), c.el(-1, y - 22, 10, 4.6, RED[4]), c.r(-5, y - 24, 4, 2, CREAM[5]), c.smoke(24, y - 16)))
shop('candles', W_['lilac'], PURPLE, 'WAX & WANE', PURPLE, PURPLE, 1, 'tile', lambda c: row(c, lambda x, i: c.r(x - 1, 0, 3, 5, CREAM[4]) or c.r(x, -2, 1, 2, FLAME[4])))
def specs(c, y):
    for x in (-15, 15): m = polygon([(x - 13, y - 24), (x + 13, y - 24), (x + 11, y - 13), (x + 5, y - 10), (x - 5, y - 10), (x - 11, y - 13)]); c.fill(np.roll(m, 1, 1) | np.roll(m, -1, 1) | np.roll(m, 1, 0) | np.roll(m, -1, 0), LEAFG[4]); c.fill(m, IRON[1]); c.fill(m & (np.abs(XX - x + YY - y + 16) < 3), IRON[3])
    c.r(-3, y - 23, 7, 3, LEAFG[4])
shop('shades', W_['lemon'], GOLD, 'SHADES', IRON, GOLD, 2, 'wall', lambda c: row(c, lambda x, i: c.r(x - 3, 1, 3, 2, (MAGW, CYANW, GREEN)[i % 3][3]) or c.r(x + 1, 1, 3, 2, (MAGW, CYANW, GREEN)[i % 3][3])), specs, IRON)
shop('tailor', W_['mint'], GREEN, 'FIREPROOF TAILOR', GREEN, GREEN, 1, 'wall', lambda c: [c.poly([(x - 4, 0), (x + 4, 0), (x + 5, 5), (x - 5, 5)], q[3]) or c.r(x - 1, -2, 2, 2, SKIN[0][3]) for x, q in ((-26, RED), (-14, AZURE), (15, PURPLE), (27, LEAFG))])
def dribble(c, y): c.r(-6, y - 26, 12, 18, CREAM[4]); c.r(2, y - 26, 4, 18, CREAM[2]); c.el(0, y - 26, 6, 2.4, CREAM[5]); flame(c, 0, y - 25, 2, LEAF, GREEN[4]); [c.r(x, y - 9, 3, n, CREAM[3]) for x, n in ((-8, 6), (5, 9))]
shop('wick', W_['sky'], TEAL, "WICK'S WARES", TEAL, TEAL, 2, 'tile', lambda c: row(c, lambda x, i: flame(c, x, 5, 1, (GREEN, FLAME, MAGW, CYANW, FLAME, GREEN)[i], (GREEN, FLAME, MAGW, CYANW, FLAME, GREEN)[i][3])), dribble, PURPLE)
shop('tea', W_['rose'], TEAL, 'VERY HOT TEA', ORANGE, ORANGE, 2, 'gable', lambda c: row(c, lambda x, i: c.r(x - 3, 2, 5, 3, WHITE[4]) or c.r(x + 2, 2, 1, 2, WHITE[3]) or c.p(x - 1, 0, WHITE[3])), lambda c, y: c.smoke(20, y - 12))
shop('mirrors', W_['sky'], INDIGO, 'MIRRORS', INDIGO, AZURE, 1, 'wall', lambda c: row(c, lambda x, i: c.el(x, 1.5, 3, 4, LEAFG[4]) or c.el(x, 1.5, 2, 3, CYANW[4])))
shop('trims', W_['lemon'], RED, 'TRIMS & WICKS', RED, MAGW, 2, 'tile', lambda c: [c.el(x, 1, 3, 3.4, SKIN[0][4]) or flame(c, x, -1) for x in (-26, -14, 16, 27)], lambda c, y: (c.r(-35, -12, 4, 16, WHITE[5]), [c.line(-35, k, -32, k - 3, RED[3]) for k in range(-9, 5, 5)]))
shop('bank', W_['grey'], LEAFG, 'THE WARM BANK', IRON, LEAFG, 1, 'gable', lambda c: row(c, lambda x, i: c.r(x - 3, 3, 6, 2, LEAFG[4]) or c.r(x - 2, 1, 5, 2, LEAFG[5])))

# ---------------------------------------------------------------- the low terrace across the road: awnings at the back, on to the High Street, front doors to the south
def low(name, W, aw, roofR, door, left=0, thing=None):
    @home(name, depth=14)
    def f(c):
        c.r(-36, -16, 72, 24, W[4]); c.r(-36, -16, 2, 24, W[5]); c.r(33, -16, 3, 24, W[2]); c.dim(rect(-36, -16, 72, 3), .8, (150, 90, 60)); m = rect(-37, -31, 74, 15); c.tiles(m, roofR, 7, 5, len(name) + left); c.r(-37, -17, 74, 2, LEAFG[3]); c.r(-37, -17, 74, 1, LEAFG[5])
        for x in range(-37, 37): s = (x + 37) // 7 % 2; k = (x + 37) % 7; q = aw if s else WHITE; [c.p(x, y, q[5 if y == -39 + (k in (0, 6)) else 4 if y < -35 else 3]) for y in range(-39 + (k in (0, 6)), -31)]
        c.r(-37, -32, 74, 1, aw[1]); x = -20 if left else 18; sdoor(c, x, h=16, w=11, R=door, torches=False); [awin(c, q, -10, 7, 9) for q in ((0, 20) if left else (-28, -8))]; urn(c, 0 if not left else -34, 8) if False else None
        if thing: thing(c)
    return f
low('lowA', W_['apricot'], RED, AZURE, TEAL, 0, lambda c: (c.stones(-24, -44, 9, 14, W_['brick'], 6, 4, 1), flame(c, -20, -43), c.smoke(-20, -46)))
low('lowB', W_['mint'], AZURE, ORANGE, RED, 1, lambda c: [c.r(x, -28, 6, 4, WOOD[3]) or c.m(x, -33, ['.a..b.', 'aa.bb.', '.gggg.', 'gggggg'], dict(a=MAGW[4], b=GOLD[4], g=GREEN[3])) for x in (4, 14, 24)])
low('lowC', W_['lilac'], LEAFG, TEAL, PURPLE, 0, lambda c: (c.line(-30, -30, -30, -42, WOOD[3], 2), c.line(6, -30, 6, -42, WOOD[2], 2), c.line(-30, -41, 6, -41, CREAM[3]), [c.r(x, -40, 7, 7, q[4]) or c.r(x, -40, 7, 1, q[5]) for x, q in ((-26, RED), (-17, AZURE), (-8, GOLD))]))
low('lowD', W_['lemon'], GREEN, PURPLE, AZURE, 1, lambda c: (c.el(14, -27, 11, 4, LEAFG[2]), sdome(c, 14, -27, 10, 9, CYANW, (.5,)), flame(c, 14, -36)))
low('lowE', W_['rose'], PURPLE, RED, GREEN, 0, lambda c: (c.r(-26, -29, 20, 4, WOOD[2]), c.r(-26, -29, 20, 1, WOOD[4]), [c.m(x, -36, ['.b.', 'bab', '.b.', '.g.', 'ggg'], dict(a=GOLD[4], b=q[3], g=GREEN[3])) for x, q in ((-24, MAGW), (-18, CYANW), (-12, RED))]))
low('lowF', W_['sky'], MAGW, LEAFG, ORANGE, 1, lambda c: (c.stones(22, -46, 9, 16, W_['brown'], 6, 4, 3), flame(c, 26, -45), c.r(-6, -28, 14, 3, CREAM[4]), c.r(-6, -30, 5, 2, WHITE[5])))

# ---------------------------------------------------------------- the arcades, down the sides of the Hearth: two tiles wide, five deep
def arcade(name, s):
    @prop(name, 6)
    def f(c):                                      # s: which side its arches are on, towards the square
        c.r(-23, -108, 46, 118, PEARL[3]); c.tiles(rect(-22, -112, 44, 96), AZURE, 7, 6, 4); c.fill(rect(-22, -112, 14, 96) & (c.a[..., 0] == AZURE[3][0]), AZURE[4]); c.fill(rect(10, -112, 12, 96) & (c.a[..., 0] == AZURE[3][0]), AZURE[2]); c.r(-1, -113, 3, 97, LEAFG[4]); c.r(-1, -113, 1, 97, LEAFG[5]); c.r(-24, -114, 48, 3, LEAFG[4]); c.r(-24, -114, 48, 1, LEAFG[5])
        x = 21 if s > 0 else -25; c.r(x, -112, 4, 97, LEAFG[3]); c.r(x, -112, 1, 97, LEAFG[5])
        for y in range(-92, -10, 24): c.r(x + (3 if s > 0 else -3), y, 5, 13, PEARL[4]); c.r(x + (3 if s > 0 else -3), y, 1, 13, PEARL[5]); c.r(x + (2 if s > 0 else -4), y - 2, 7, 2, LEAFG[4]); c.r(x + (2 if s > 0 else -4), y + 12, 7, 2, LEAFG[2])
        c.r(-24, -17, 48, 4, LEAFG[3]); c.r(-24, -17, 48, 1, LEAFG[5]); c.r(-23, -13, 46, 22, PEARL[4]); c.r(18, -13, 5, 22, PEARL[2]); q = (np.hypot(XX - .5, YY + 1) < 11) & (YY < 0) | rect(-10, -1, 21, 10); c.fill(np.roll(q, 1, 1) | np.roll(q, -1, 1) | np.roll(q, -1, 0), LEAFG[4]); c.fill(q, IRON[2]); c.fill(q & (YY > 3), PEARL[2]); flame(c, 0, 3, 1); c.r(-24, 8, 48, 2, PEARL[2])
    return f
arcade('arcadeL', 1); arcade('arcadeR', -1)

# ---------------------------------------------------------------- outside the doors
@prop('lanterns', 2)
def lanterns(c):                                   # strung across the street, four tiles of it
    for x in (-47, 46): c.r(x, -34, 2, 44, LEAFG[3]); c.r(x, -34, 1, 44, LEAFG[5]); c.r(x - 1, 8, 4, 2, PEARL[3])
    c.curve([(-46, -32), (0, -16), (46, -32)], WOOD[2])
    for i, x in enumerate(range(-36, 40, 12)): y = round(-32 + 8 * (1 - (x / 46) ** 2)); q = (RED, LEAFG, CYANW, MAGW, GREEN, ORANGE, PURPLE)[i]; c.r(x - 1, y + 1, 3, 1, LEAFG[2]); c.el(x + .5, y + 5, 3.4, 3.6, q[3]); c.r(x - 1, y + 3, 1, 3, q[5]); c.r(x - 1, y + 8, 3, 1, LEAFG[2]); c.glow(oval(x + .5, y + 5, 3.4, 3.6), q[4])
@prop('gate', 2, shadow=None)
def gate(c):                                       # stands open
    for x in (-13, 9): c.r(x, -12, 5, 19, PEARL[4]); c.r(x, -12, 1, 19, PEARL[5]); c.r(x + 4, -12, 1, 19, PEARL[2]); c.r(x - 1, -14, 7, 2, LEAFG[4]); c.r(x - 1, -14, 7, 1, LEAFG[5]); c.ball(x + 2.5, -16, 2, 2, LEAFG, False)
    for x, s in ((-8, 1), (8, -1)): [c.r(x + s * i, -7 + i, 1, 11, LEAFG[3 if i % 2 else 5]) for i in range(4)]
@prop('table', 5)
def table(c):
    for x in (-15, 15): c.r(x - 4, 0, 8, 3, RED[3]); c.r(x - 4, 0, 8, 1, RED[5]); c.r(x - 3, 3, 1, 6, WOOD[2]); c.r(x + 2, 3, 1, 6, WOOD[2])
    c.r(-1, -2, 3, 11, LEAFG[2]); c.el(.5, -3, 11, 4, PEARL[2]); c.el(.5, -4, 11, 4, PEARL[5]); c.r(-6, -8, 4, 4, WHITE[4]); c.r(3, -7, 4, 3, AZURE[3]); flame(c, 0, -5)
@prop('aboard', 3)
def aboard(c): c.r(-7, -14, 15, 22, WOOD[2]); c.r(-7, -14, 15, 1, WOOD[5]); c.r(-5, -12, 11, 17, IRON[1]); word(c, 0, -10, 'HOT', FLAME[4]); [c.r(-3, y, w, 1, CREAM[4]) for y, w in ((-3, 7), (-1, 5), (1, 6))]
@prop('crates', 5)
def crates(c): c.box(-12, 0, 13, 9, W_['brown'], 4, 3); c.box(2, 1, 11, 8, W_['brown'], 4, 4); [c.ball(x, -5, 2, 2, q, False) for x, q in ((-9, GLASS['R']), (-5, GLASS['Y']), (-2, GLASS['B']))]; [c.ball(x, -4, 2, 2, q, False) for x, q in ((5, GLASS['P']), (9, GLASS['G']))]

# ---------------------------------------------------------------- the plainer houses
def plain(name, kind, W, roof, trim_, door, seed=1):
    @home(name)
    def f(c):
        if kind == 'dome': drum(c, -25, -13, 51, 21, W); band(c, -27, -16, 55, trim_); sdome(c, .5, -16, 26, 23, roof, (.4, .76) if seed % 2 else (), seed % 2 == 0); finial(c, 0, -39)
        if kind == 'cone': drum(c, -24, -16, 49, 24, W); band(c, -26, -19, 53, trim_); cone(c, 0, -19, 56, 26, roof, seed); finial(c, 0, -45)
        if kind == 'onion': drum(c, -22, -20, 45, 28, W); band(c, -24, -23, 49, trim_); bulb(c, .5, -23, 34, 27, roof)
        if kind == 'box': wall(c, -25, -24, 51, 32, W); c.tiles(polygon([(-30, -24), (-20, -40), (21, -40), (31, -24)]), roof, 6, 5, seed); c.r(-31, -25, 63, 2, LEAFG[4]); c.stones(11, -50, 9, 14, W_['brick'], 6, 4, seed); flame(c, 15, -49); [awin(c, x, -21, 5, 7) for x in (-16, -3, 11)]
        sdoor(c, 0, R=door, torches=False); [awin(c, x, -8, 6, 10) for x in (-20, 14)]; urn(c, -12 if seed % 2 else 11, 8)
    return f
for i, a in enumerate([('dome', W_['sky'], PURPLE, LEAFG, RED), ('box', W_['apricot'], TEAL, LEAFG, PURPLE), ('cone', W_['mint'], ORANGE, LEAFG, TEAL), ('onion', W_['lemon'], AZURE, RED, ORANGE), ('dome', W_['rose'], GREEN, ORANGE, AZURE), ('box', W_['lilac'], RED, LEAFG, GREEN), ('cone', W_['sky'], MAGW, LEAFG, RED), ('onion', W_['rose'], LEAFG, AZURE, PURPLE), ('dome', W_['lemon'], CYANW, PURPLE, ORANGE), ('box', W_['mint'], PURPLE, ORANGE, RED), ('cone', W_['lilac'], GREEN, AZURE, ORANGE), ('onion', W_['mint'], PURPLE, LEAFG, TEAL)]): plain(f'v{i}', *a, i + 1)
