"""
The title screen: Hartley across the water at dusk, the rocket on its headland, the cats on the harbour wall, and
the lettering for the name. js/ui/title.js puts it together and brings it to life. All of it is on the 'title' page,
which has a small manifest of its own (assets/pixel/title.js) so it can be shown before anything else has loaded:

    python3 tools/pixel/build.py title        only this page (a second or two)

(0, 0) is the waterline for the far things and the top of the wall for the near ones.
"""
from px import *
import machines, cats
TAU = math.tau; INK2 = (30, 18, 50)

def ground(name, frames=1, **k): return art(name, 'title', frames, outline=k.pop('outline', False), shadow=None, **k)
def dusk(c, k=(.66, .56, .78), t=(26, 10, 44), keep=()):
    """The light going: what the sun leaves behind. Colours in `keep` are lamps, and stay as they are."""
    m = c.a[..., 3] > 0
    for q in keep: m &= ~(c.a[..., :3] == np.array(q, np.uint8)).all(-1)
    c.a[m, :3] = np.clip(c.a[m, :3] * np.array(k) + np.array(t), 0, 255).astype(np.uint8)
LIT = (255, 214, 112); LIT2 = (255, 240, 176)

# ---------------------------------------------------------------- the lettering
# Every capital, so the name can be anything. Two pixels to a mark
LETTERS = r"""
A .######. ######## ###..### ###..### ######## ######## ###..### ###..### ###..###
B #######. ######## ###..### #######. ######## ###..### ###..### ######## #######.
C .######. ######## ###..### ###..... ###..... ###..... ###..### ######## .######.
D ######.. #######. ###.#### ###..### ###..### ###..### ###.#### #######. ######..
E ####### ####### ###.... ######. ######. ###.... ###.... ####### #######
F ####### ####### ###.... ######. ######. ###.... ###.... ###.... ###....
G .######. ######## ###..... ###..... ###.#### ###..### ###..### ######## .######.
H ###..### ###..### ###..### ######## ######## ###..### ###..### ###..### ###..###
I ### ### ### ### ### ### ### ### ###
J ....### ....### ....### ....### ....### ....### ###.### ####### .#####.
K ###..### ###..### ###.###. ######.. #####... ######.. ###.###. ###..### ###..###
L ###.... ###.... ###.... ###.... ###.... ###.... ###.... ####### #######
M ###.....### ####...#### #####.##### ########### ###.###.### ###..#..### ###.....### ###.....### ###.....###
N ###...### ####..### #####.### ######### ######### ###.##### ###..#### ###...### ###...###
O .######. ######## ###..### ###..### ###..### ###..### ###..### ######## .######.
P #######. ######## ###..### ###..### ######## #######. ###..... ###..... ###.....
Q .######. ######## ###..### ###..### ###..### ###..### ###.#### ######## .#######
R #######. ######## ###..### ###..### #######. ######.. ###.###. ###..### ###..###
S .######. ######## ###..... #######. .####### .....### ###..### ######## .######.
T ######### ######### ...###... ...###... ...###... ...###... ...###... ...###... ...###...
U ###..### ###..### ###..### ###..### ###..### ###..### ###..### ######## .######.
V ###..### ###..### ###..### ###..### ###..### ######## .######. ..####.. ...##...
W ###.....### ###.....### ###.....### ###..#..### ###.###.### ########### #####.##### ####...#### ###.....###
X ###..### ###..### ######## .######. ..####.. .######. ######## ###..### ###..###
Y ###..### ###..### ###..### ######## .######. ..####.. ..####.. ..####.. ..####..
Z ######## ######## ....#### ...####. ..####.. .####... ####.... ######## ########
"""
FACE = [CREAM[5], CREAM[5], (255, 246, 206), GOLD[5], (255, 236, 150), GOLD[4], GOLD[4], (255, 202, 88), (252, 188, 78), ORANGE[3]]
def solid(c, m, deep=4):
    """A shape as a letter: lit along its top edges, going from cream to amber, standing on its own dark side."""
    up = lambda q, dy, dx=0: np.roll(np.roll(q, dy, 0), dx, 1)
    side = np.zeros_like(m)
    for j in range(1, deep + 1): side |= up(m, j)
    c.fill(side, (150, 52, 70)); c.fill(side & ~up(m, 1) & ~up(m, 2), (104, 34, 72))
    if m.any() is None: return
    return side
def outlined(c, m, col, r=1):
    o = m.copy()
    for _ in range(r):
        q = o.copy()
        for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)): q |= np.roll(o, s, ax)
        o = q
    c.fill(o & ~m, col)
SQUARE = 'BDEFHIKLMNPR'        # these stand up straight on the left: a D is not an O
def letter(n, rows):
    def fn(c):
        w = len(rows[0]); m = np.zeros((H, W), bool); g = lambda i, j: 0 <= i < w and 0 <= j < 9 and rows[j][i] == '#'
        for j in range(9):
            for i in range(w):
                if g(i, j): m |= rect(i * 2, j * 2 - 18, 2, 2)
                # corners: take the point off the outside ones, and fill the inside ones
                for dx in (-1, 1):
                    for dy in (-1, 1):
                        px_, py_ = i * 2 + (dx > 0), j * 2 - 18 + (dy > 0)
                        if g(i, j) and not (dx < 0 and i == 0 and n in SQUARE) and not g(i + dx, j) and not g(i, j + dy) and not g(i + dx, j + dy): m &= ~rect(px_, py_, 1, 1)
                        if not g(i, j) and g(i + dx, j) and g(i, j + dy) and g(i + dx, j + dy): m |= rect(px_, py_, 1, 1)
        side = solid(c, m); c.fill(m, GOLD[4])
        for k in range(18): c.fill(m & (YY == k - 18), FACE[min(9, k * 10 // 18)])
        top = m & ~np.roll(m, 1, 0); foot = m & ~np.roll(m, -1, 0); right = m & ~np.roll(m, -1, 1); left = m & ~np.roll(m, 1, 1)
        c.fill(right, (236, 158, 66)); c.fill(foot, (222, 128, 58)); c.fill(left & (YY > -14), (255, 232, 150)); c.fill(top, WHITE[5])
        outlined(c, m | side, INK2, 1)
    return fn
for line in LETTERS.strip().split('\n'): n, *rows = line.split(); ground('tl_' + n)(letter(n, rows))

@ground('tl_rocket', 3)
def letter_rocket(c, f):
    """The first A of the name, which has other plans."""
    w = lambda y: 9.6 * math.sin(min(1, (y + 27) / 21) * math.pi / 2) ** .8                            # half its width, from the nose down
    m = np.zeros((H, W), bool)
    for y in range(-26, -2): q = max(1, round(w(y))); m |= rect(9 - q, y, 2 * q, 1)
    fins = polygon([(2, -12), (-2, -5), (-2, 0), (4, 0), (6, -4)]) | polygon([(16, -12), (20, -5), (20, 0), (14, 0), (12, -4)])
    gap = polygon([(9, -7), (5, 1), (13, 1)]); body = m & ~gap; al = body | fins; side = np.zeros_like(al)
    for j in range(1, 5): side |= np.roll(al, j, 0)
    fire = [(7, 3), (9, 4), (6, 5)][f]
    c.fill(side, (150, 52, 70)); c.fill(side & ~np.roll(al, 1, 0) & ~np.roll(al, 2, 0), (104, 34, 72))
    c.fill(fins, ORANGE[3]); c.fill(fins & (XX < 9) & (XX < 1), ORANGE[4]); c.fill(fins & (XX > 17), ORANGE[2]); c.fill(fins & (YY == -1), RED[2])
    for y in range(-26, -2):
        q = max(1, round(w(y)))
        for x in range(9 - q, 9 + q):
            if not body[y + OY, x + OX]: continue
            u = (x + .5 - 9) / q; R = ORANGE if y < -19 else TEAL if y in (-19, -18, -8, -7) else CREAM; c.p(x, y, R[3 if u < -.8 else 5 if -.62 < u < -.3 else 4 if u < .3 else 3 if u < .72 else 2])
    c.el(9, -12.5, 4.4, 4.4, TEAL[2]); c.el(9, -12.5, 3.4, 3.4, GOLD[4]); c.r(7, -15, 2, 2, WHITE[5]); c.p(7, -13, GOLD[5])
    al |= side; outlined(c, al, INK2, 1)
    t = C(); t.poly([(6, 1), (12, 1), (9, 5 + fire[0])], ORANGE[3]); t.poly([(7, 1), (11, 1), (9, 2 + fire[1])], GOLD[4]); t.r(8, 1, 2, 3, GOLD[5]); c.put(t)

# ---------------------------------------------------------------- Hartley, a mile off
WALLS = [ramp('5a4060', '7d5f78', 'b08d8c', 'e2c6a4', 'f6e8c8', 'fffae6'), ramp('54324f', '7a4a66', 'b8747c', 'e8a596', 'f8c8b0', 'ffe4d8'), ramp('2a3a62', '45608a', '6f93b0', 'a0c4d0', 'c8e4e4', 'f0fbf6'),
         ramp('4a4674', '6e6a98', '9c9ac0', 'cdcfe4', 'ebebf4', 'ffffff'), ramp('5c4340', '8a6a3e', 'c09a58', 'e6c67c', 'f6e0a4', 'fff3c8'), ramp('2c4a4c', '4a7068', '78a08c', 'a8ccac', 'd0e8c8', 'f0fae0')]
ROOFS = [RED, SLATE, ORANGE, PURPLE, INDIGO, TEAL]
def win(c, x, y, w, h, on):
    c.r(x, y, w, h, LIT if on else (74, 84, 138))
    if on: c.r(x, y, w, 1, LIT2)
    else: c.p(x, y, (120, 140, 190)); c.pts.append(['win', x, y, w, h])
def house(c, x, b, w, h, wall, roof, r, gable=False, shop=None):
    """A house a dozen pixels wide. (x, b): the foot of its left corner."""
    R, T = WALLS[wall], ROOFS[roof]; rh = r.choice([6, 7, 8]) if not gable else w // 2 + 1; y = b - h
    c.r(x - 1, y - 1, w + 2, h + 1, INK2); c.r(x, y, w, h, R[3]); c.r(x, y, w, 1, R[2]); c.r(x + w - 2, y, 2, h, R[2]); c.r(x, y + 1, 1, h - 1, R[4])
    q = polygon([(x - 1, y), (x + w / 2, y - rh), (x + w + 1, y)]) if gable else polygon([(x - 2, y + 1), (x, y - rh), (x + w, y - rh), (x + w + 2, y + 1)])
    ch = x + (2 if r.random() < .5 else w - 5)
    if not gable or w > 13: c.r(ch - 1, y - rh - 5, 5, 9, INK2); c.r(ch, y - rh - 4, 3, 8, RED[2]); c.r(ch, y - rh - 4, 1, 8, RED[3]); c.r(ch, y - rh - 4, 3, 1, CREAM[4])
    if ch and r.random() < .55 and not gable: c.pts.append(['smoke', ch + 1, y - rh - 6])
    outlined(c, q, INK2)
    if gable: c.fill(q, R[3]); c.fill(q & (XX > x + w * .6), R[2]); [c.line(x - 1 + (w + 2) * s, y, x + w / 2, y - rh, T[4 - s * 2], 2) for s in (0, 1)]; win(c, x + w // 2 - 1, y - 3, 2, 3, r.random() < .5)
    else: c.fill(q, T[3]); [c.fill(q & (YY == y - j), T[2]) for j in range(0, rh, 3)]; c.fill(q & (YY == y - rh), T[4]); c.fill(q & (YY == y - rh + 1) & (XX < x + w * .5), T[4]); c.fill(q & (XX > x + w - 3), T[2])
    n = max(1, (w - 3) // 5); gap = (w - n * 3) / (n + 1); f = 0
    for j in range(y + 3, b - (6 if h > 12 else 5), 7):
        for i in range(n): win(c, round(x + gap + i * (3 + gap)), j, 3, 3, r.random() < .5)
    if shop: S = ROOFS[shop]; c.r(x, b - 8, w, 2, S[2]); c.r(x + 2, b - 6, w - 7, 4, LIT); c.r(x + 2, b - 6, w - 7, 1, LIT2); [c.r(x + 1 + i * 2, b - 7, 1, 2, WHITE[4] if i % 2 else S[3]) for i in range((w - 6) // 2 + 1)]; c.r(x + w - 4, b - 5, 3, 5, S[1])
    else: D = r.choice([RED, TEAL, BLUE, ORANGE]); d = x + (w // 2 - 1 if n % 2 == 0 else 1 + (w - 5) * (r.random() < .5)); c.r(int(d), b - 5, 3, 5, D[2]); c.r(int(d), b - 5, 3, 1, D[4])
def tree(c, x, y, s, R=LEAF, seed=1): c.r(x - 1, y - s, 2, s, DARKWOOD[1]); foliage(c, [(x + s * .3, y - s * 1.3, s * .7, s * .7), (x - s * .4, y - s * 1.3, s * .7, s * .65), (x, y - s * 1.8, s * .75, s * .7)], R, seed)
def slope(c, prof, x0, x1, R, base=0, seed=1):
    """A hillside under a line of heights: broad tones, terraced, with a lit brow."""
    r = random.Random(seed)
    for x in range(x0, x1):
        t = round(prof(x)); c.r(x, t, 1, base - t, R[2]); c.r(x, t, 1, 2, R[4]); c.r(x, t + 2, 1, 2 + (x // 5 + seed) % 2, R[3])
def lerp(P):
    xs, ys = zip(*P); return lambda x: float(np.interp(x, xs, ys))

@ground('tt_village')
def village(c):
    r = random.Random(23); brow = lerp([(-145, -128), (-110, -126), (-70, -112), (-30, -96), (10, -72), (40, -50), (62, -26), (76, -12)])
    slope(c, lambda x: brow(x) + math.sin(x * .16) * 1.5, -145, 76, LEAF, -10)
    # woods along the top, against the sky
    for i, x in enumerate(range(-144, 52, 9)):
        if r.random() < .75: tree(c, x + r.choice([-2, 0, 2]), round(brow(x)) + 5, r.choice([5, 6, 7]), PINE if r.random() < .5 else LEAF, i)
    rows = [(-94, -134, -52, 10), (-72, -138, -14, 11), (-51, -136, 22, 12), (-30, -140, 44, 13)]
    for k, (b, x0, x1, h) in enumerate(rows):
        # each street on its own bank
        c.r(x0 - 12, b, x1 - x0 + 20, 2, SAND[2]); c.r(x0 - 12, b + 2, x1 - x0 + 19, 1, STONE[1]); c.r(x0 - 12, b + 3, x1 - x0 + 18, 4, LEAF[1]); x = x0
        while x < x1 - 10:
            w = r.choice([12, 13, 15, 16]);
            if r.random() < .16: tree(c, x + 4, b, 5, r.choice([LEAF, AUTUMN, BLOSSOM]), x); x += 10; continue
            house(c, x, b, w, h + r.choice([0, 0, 2]), r.randrange(6), r.choice([0, 0, 1, 1, 2, 3, 4, 5]), r, r.random() < .28); x += w + r.choice([1, 1, 2, 6])
        c.pts.append(['street', x0, x1, b])
    # The town hall, with its clock
    X, b = -22, -72; c.r(X - 2, b - 40, 14, 40, INK2); c.r(X - 1, b - 39, 12, 39, STONE[3]); c.r(X - 1, b - 39, 3, 39, STONE[4]); c.r(X + 8, b - 39, 3, 39, STONE[2]); c.r(X - 2, b - 40, 14, 2, STONE[5]); c.r(X - 2, b - 24, 14, 1, STONE[1])
    q = polygon([(X - 2, b - 40), (X + 5, b - 56), (X + 12, b - 40)]); outlined(c, q, INK2); c.fill(q, TEAL[2]); c.fill(q & (XX < X + 5), TEAL[3]); c.r(X + 4, b - 61, 2, 6, GOLD[3]); c.el(X + 5, b - 32, 4.4, 4.4, INK2); c.el(X + 5, b - 32, 3.6, 3.6, LIT2); c.r(X + 4, b - 34, 1, 3, INK2); c.r(X + 4, b - 32, 3, 1, INK2); win(c, X + 3, b - 20, 4, 6, True); win(c, X + 3, b - 10, 4, 5, False)
    # The Strand: the shops, the pub in the middle of them, and the quay they stand on
    x = -142
    for i, (w, wall, roof, shop) in enumerate([(16, 1, 1, 3), (18, 4, 0, 5), (15, 2, 1, 4), (17, 0, 5, 0), (16, 3, 3, 2), (18, 5, 2, 5), (16, 1, 4, 4)]): house(c, x, -9, w, 15, wall, roof, r, i % 3 == 2, shop); x += w + 1 + (i == 3) * 5
    house(c, x + 1, -9, 34, 15, 0, 0, r); c.r(x + 1, -18, 34, 3, INDIGO[1]); [c.r(x + 5 + i * 3, -17, 2, 1, GOLD[4]) for i in range(9)]; [c.r(x + 3 + i * 8, -15, 6, 4, LIT) for i in (0, 1, 3)]; c.r(x + 19, -15, 5, 6, RED[2]); c.pts.append(['smoke', x + 5, -36]); x += 37
    for i, (w, wall, roof, shop) in enumerate([(16, 5, 3, 5), (15, 3, 4, 4)]): house(c, x, -9, w, 14, wall, roof, r, i % 2 == 1, shop); x += w + 1
    c.stones(-145, -9, 238, 9, STONE, 8, 4, 3); c.r(-145, -10, 238, 2, SAND[4]); c.r(-145, -1, 238, 1, STONE[0]); c.r(92, -10, 1, 10, STONE[1])
    for x in range(-136, 92, 19): c.r(x, -19, 1, 10, INK2); c.r(x - 1, -21, 3, 3, LIT); c.p(x, -21, LIT2); c.pts.append(['lamp', x, -20])
    # Steps down to a bit of beach
    dusk(c, keep=(LIT, LIT2))

@ground('tt_light')
def light(c):
    """The lighthouse, at the end of the harbour wall."""
    c.stones(-34, -6, 40, 7, STONE, 8, 3, 5); c.r(-34, -7, 41, 1, SAND[4]); c.ball(-6, 0, 6, 4, STONE, False); c.ball(9, 0, 8, 5, STONE, False); c.ball(2, -3, 9, 5, STONE, False)
    for y in range(-42, -4):
        h = 4.4 + (y + 42) * .06; R = [WHITE, RED][((y + 42) // 8) % 2]
        for x in range(round(2 - h), round(2 + h)): u = (x + h - 2) / (2 * h); c.p(x, y, R[4 if u < .3 else 3 if u < .65 else 2])
    c.r(-4, -44, 13, 2, IRON[1]); c.r(-1, -51, 7, 7, LIT); c.r(1, -50, 3, 5, LIT2); c.r(-1, -51, 1, 7, IRON[1]); c.r(5, -51, 1, 7, IRON[1]); c.dome(2.5, -51, 5, 5, RED, False); c.r(2, -58, 1, 3, GOLD[3]); c.r(1, -9, 3, 5, BLUE[2]); win(c, 1, -30, 2, 3, True)
    c.a[YY > 1] = 0; edge(c); dusk(c, keep=(LIT, LIT2)); c.pts = [['beam', 2, -48]]

@ground('tt_head')
def head(c):
    """The headland, with Gus's farm on it, of no commercial value. The rocket stands at (-54, -39)."""
    r = random.Random(5); brow = lerp([(-112, -2), (-104, -16), (-98, -30), (-88, -36), (-20, -38), (20, -46), (60, -62), (100, -70), (145, -76)])
    slope(c, lambda x: brow(x) + math.sin(x * .13) * 1.2, -112, 146, LEAF, 0)
    # the cliff: warm rock, lit from where the sun went
    foot = lerp([(-112, -1), (-100, -24), (-86, -29), (-30, -26), (10, -20), (60, -13), (145, -8)])
    for x in range(-112, 146):
        t = round(foot(x) + math.sin(x * .5) * 1.4 + math.sin(x * .21) * 2); k = int((math.sin(x * .33) + math.sin(x * .71 + 1) * .7 + 1.7) * 3.2); R = SAND
        c.r(x, t, 1, -t, R[3 if k < 4 else 2 if k < 8 else 1]); c.r(x, t, 1, 1, LEAF[1]); c.r(x, min(-3, t + 1), 1, 1, R[4 if k < 6 else 2]); 
        if k > 9: c.r(x, t + 3, 1, max(1, -t - 9), R[0])
        for j, d in ((8, 5), (17, 7)):
            if j < -t - 2 and (x // d + j) % 3: c.p(x, t + j, R[4 if k < 6 else 0])
    for i in range(16): x = -100 + i * 16 + r.randrange(6); c.ball(x, 0, r.choice([4, 5, 7]), r.choice([3, 4]), STONE, False)
    c.a[YY > 0] = 0
    # fields, with hedges between, and the lane down to the shore
    for x0, x1, a, b, R in ((-24, 18, -34, -29, STRAW), (30, 74, -40, -24, STRAW), (80, 112, -58, -42, GREEN), (84, 138, -36, -20, STRAW), (118, 146, -62, -46, GREEN)):
        for x in range(x0, x1): u = (x - x0) * .18; top, end = round(a - u), round(b - u * .6); c.r(x, top, 1, end - top, R[2]); c.r(x, top, 1, 1, R[3]); [c.p(x, y, R[1]) for y in range(top + 3, end, 4)]; c.r(x, end, 1, 2, LEAF[1])
        for x in (x0, x1): y = round(a - (x - x0) * .18); c.r(x - 1, y - 1, 2, round(b - a) + 3, LEAF[1]); c.ball(x, y, 3, 3, LEAF, False)
    c.curve([(24, -45), (28, -30), (2, -24)], SAND[3], 2)
    # the farm: a barn, a cottage, trees, a fence and a very small wind turbine nobody has mentioned
    x, b = 22, -47; c.r(x - 1, b - 17, 28, 18, INK2); c.r(x, b - 16, 26, 16, RED[2]); [c.r(x + i, b - 16, 1, 16, RED[1]) for i in range(4, 26, 5)]; q = polygon([(x - 3, b - 15), (x + 4, b - 27), (x + 22, b - 27), (x + 29, b - 15)]); outlined(c, q, INK2); c.fill(q, SLATE[2]); c.fill(q & (YY < b - 24), SLATE[4]); c.r(x + 8, b - 11, 11, 11, CREAM[3]); c.r(x + 9, b - 10, 9, 10, RED[1]); c.line(x + 9, b - 10, x + 17, b - 1, CREAM[3]); c.line(x + 17, b - 10, x + 9, b - 1, CREAM[3]); win(c, x + 12, b - 20, 4, 4, True)
    house(c, 62, -60, 18, 12, 0, 2, r)
    for i, (x, s) in enumerate([(12, 7), (54, 6), (88, 9), (98, 7), (108, 10), (118, 8), (130, 11), (141, 9)]): tree(c, x, round(brow(x)) + 3, s, [LEAF, PINE, LEAF, AUTUMN][i % 4], 30 + i)
    for x in range(-8, 24, 6): y = round(brow(x)); c.r(x, y - 5, 1, 6, CREAM[3]); c.r(x, y - 4, 6, 1, CREAM[2])
    # the pad and its tower
    for x in (-74, -36): c.r(x, -38, 4, 5, STONE[1])
    c.r(-78, -41, 48, 4, INK2); c.r(-77, -40, 46, 3, STONE[3]); c.r(-77, -40, 46, 1, STONE[5]); [c.r(x, -39, 3, 2, ORANGE[3]) for x in range(-76, -32, 6)]
    for i in range(7): y = -84 + i * 6; c.line(-76, y, -70, y + 6, ORANGE[2]); c.line(-70, y, -76, y + 6, ORANGE[3])
    c.r(-77, -86, 1, 46, ORANGE[4]); c.r(-70, -86, 1, 46, ORANGE[2]); c.r(-78, -87, 10, 2, CREAM[4]); c.r(-70, -72, 7, 2, CREAM[3]); c.r(-70, -54, 6, 2, CREAM[3]); c.r(-74, -92, 1, 5, IRON[3])
    for x in (-79, -31): c.r(x, -45, 1, 6, IRON[2]); c.r(x - 1, -47, 3, 2, LIT); c.pts.append(['lamp', x, -46])
    c.pts.append(['red', -74, -93]); c.pts.append(['pad', -54, -41]); c.pts.append(['street', -70, 60, -20]); dusk(c, keep=(LIT, LIT2))

def far_rocket(c):
    """The rocket from a long way off (the real one is in ships.py)."""
    with machines.part(c) as t: t.poly([(-4, -3), (4, -3), (6, 4), (-6, 4)], IRON[2]); t.poly([(-4, -3), (-1, -3), (-2, 4), (-6, 4)], IRON[4]); t.r(-6, 3, 12, 1, IRON[1])
    for s in (-1, 1):
        with machines.part(c) as t: t.poly([(s * 6, -16), (s * 13, -6), (s * 13, 3), (s * 6, -3)], ORANGE[3 if s < 0 else 2]); t.line(s * 7, -15, s * 12, -7, ORANGE[5 if s < 0 else 3]); t.r(12 if s > 0 else -13, -6, 1, 8, ORANGE[4 if s < 0 else 1])
    with machines.part(c) as t:
        w = lambda y: 9.6 * math.sqrt(max(0, 1 - ((y + 14) / 32) ** 2)) if y < -14 else 9.6 - (y + 14) * .22
        for y in range(-46, -2):
            q = max(1, round(w(y + .5)))
            for x in range(-q, q): u = (x + .5) / q; R = ORANGE if y < -34 else TEAL if y in (-33, -32, -10, -9, -8) else CREAM; t.p(x, y, R[3 if u < -.82 else 5 if -.62 < u < -.36 else 4 if u < .1 else 3 if u < .5 else 2 if u < .82 else 1])
    with machines.part(c) as t: t.el(0, -23, 5.2, 5.2, TEAL[3]); t.el(-.5, -23.5, 4.4, 4.4, TEAL[4]); t.el(0, -23, 3.6, 3.6, GOLD[4]); t.r(-2, -25, 2, 1, WHITE[5]); t.r(-3, -24, 1, 2, WHITE[5]); t.glow(oval(0, -23, 3.6, 3.6))
    with machines.part(c) as t: t.poly([(-1, -14), (1, -14), (2, 2), (-2, 2)], ORANGE[4]); t.r(0, -12, 1, 13, ORANGE[2])
    [c.p(x, -17, CREAM[1]) for x in (-6, -3, 2, 5)]
@ground('tt_rocket')
def rocket(c):
    """The game's own rocket, with the last of the sun down one side."""
    o = C(); far_rocket(o); o.pts = []; dusk(o, (.92, .82, .88), (14, 4, 20), keep=(GOLD[4], WHITE[5])); c.put(o, 0, -4)
    m = c.a[..., 3] > 0; edge(c); m2 = c.a[..., 3] > 0; rim = m & ~np.roll(np.roll(m, 1, 1), 0, 0); c.fill(rim & (XX < -2), (255, 190, 120))
@ground('tt_boat')
def boat(c):
    q = polygon([(-15, -6), (16, -8), (12, 2), (-12, 2)]); c.fill(q, TEAL[2]); c.fill(q & (YY < -4), WHITE[4]); c.fill(q & (YY > -1), TEAL[1]); c.r(-10, -14, 9, 8, CREAM[4]); c.r(-10, -14, 9, 2, ORANGE[3]); c.r(-8, -11, 5, 3, LIT); c.r(4, -22, 1, 15, WOOD[2]); c.line(4, -21, 13, -9, WOOD[1]); c.r(4, -23, 3, 2, RED[3])
    c.a[YY > 0] = 0; edge(c); dusk(c, keep=(LIT,)); c.pts.append(['lamp', -6, -10])
@ground('tt_yacht')
def yacht(c):
    q = polygon([(-11, -4), (12, -5), (8, 2), (-8, 2)]); c.fill(q, WHITE[4]); c.fill(q & (YY > -2), RED[2]); c.poly([(0, -30), (0, -6), (-10, -6)], ORANGE[3]); c.poly([(0, -20), (0, -6), (-4, -6)], ORANGE[4]); c.poly([(2, -27), (2, -6), (11, -6)], CREAM[4]); c.r(1, -32, 1, 28, WOOD[2]); c.a[YY > 0] = 0; edge(c); dusk(c)

@ground('tt_moon')
def moon(c): m = oval(0, 0, 11, 11) & ~oval(6, -4, 10, 10); c.fill(m, CREAM[4]); c.fill(m & ~oval(4, -2, 11.6, 11.6), CREAM[5]); c.fill(m & (YY > 6), CREAM[3])
@ground('tt_gull', 4)
def gull(c, f): c.m(-4, -2, [['bb.....bb', '..bb.bb..', '....b....'], ['.bb...bb.', 'b..b.b..b', '....b....'], ['.........', '.bbb.bbb.', 'b...b...b'], ['.bb...bb.', 'b..b.b..b', '....b....']][f], {'b': WHITE[4]})

# ---------------------------------------------------------------- the harbour wall, close to
@ground('tt_wall')
def wall(c):
    """A stretch 96 wide that joins up with itself. The top is the coping; the last two courses repeat all the way down."""
    r = random.Random(12)
    def block(x, y, w, h, k):
        for X in ((x, x - 96) if x + w > 96 else (x,)): a, b = max(0, X), min(96, X + w); c.r(a, y, b - a, h, R[k]); c.r(a, y, b - a, 1, R[k + 1]); c.r(a, y + h - 1, b - a, 1, R[k - 1]); (X >= 0 and c.r(X, y + 1, 1, h - 2, R[k + 1])); (X + w <= 96 and c.r(X + w - 1, y, 1, h, R[k - 2] if k > 1 else R[0]))
    R = STONE; x = 0
    for w in (26, 22, 25, 23): block(x, 0, w, 9, 4); c.r(x, 0, w - 1, 2, R[5]); x += w
    c.r(0, 9, 96, 2, R[0])
    for j, ws in enumerate([(18, 24, 16, 22, 16), (22, 17, 21, 14, 22), (15, 22, 19, 24, 16), (24, 16, 22, 18, 16), (18, 20, 23, 15, 20), (16, 24, 17, 22, 17)]):
        x = [0, 9, 4, 12, 6, 2][j]
        for w in ws: block(x, 11 + j * 12, w, 12, 3 - (r.random() < .35)); x += w
    for x, y, k in ((12, 22, 5), (58, 34, 4), (80, 46, 5), (34, 58, 4), (70, 70, 3)): c.leaves([(x + r.randrange(-4, 5), y + r.randrange(-3, 4), 2) for _ in range(k)], LEAF, x)
    dusk(c, (.60, .50, .74), (20, 6, 44))

def warm(c, side=1):
    """Rim light: the edge that faces the sunset."""
    m = c.a[..., 3] > 0; c.fill(m & ~np.roll(m, -side, 1), (255, 196, 124)); c.fill(m & ~np.roll(m, 1, 0), (255, 214, 150))
@ground('tt_cat', 12)
def cat(c, f):
    """Mario, watching the rocket. Frames 0-7: his tail goes from side to side below the wall. 8 and 9: an ear. 10 and 11: he looks round."""
    R = cats.GOLDEN; o = C(); q = f % 8 if f < 8 else 0; s = math.sin(q / 8 * TAU); turn = f >= 10
    # body: a pear, with a bit of a hip each side
    b = oval(0, -9, 10, 10) | oval(-6, -5, 6.5, 6) | oval(6, -5, 6.5, 6) | oval(0, -17, 7.4, 8); o.fill(b & (YY < 1), R[3]); o.fill(b & (XX < -4) & (YY < 1), R[2]); o.fill(b & oval(2, -14, 6, 9), R[4]); [o.fill(b & (YY == y) & (abs(XX) < 5 - abs(y + 12) * .2) & (abs(XX) > 0), R[2]) for y in (-19, -16, -13, -10, -7)]
    [o.fill(b & (abs(YY - y + abs(XX) * .3) < .8) & (abs(XX) > 7), R[1]) for y in (-3, -7)]
    o.fill(b & (YY == 0), R[1])
    # head
    hx, hy = (1 if turn else 0), -29
    for k in (-1, 1):
        flick = 2 if (f == 8 and k > 0) or (f == 9 and k > 0) else 0; e = polygon([(hx + k * 2, hy - 4), (hx + k * (7 + flick), hy - 12 + flick), (hx + k * 9, hy - 1)]); o.fill(e, R[2 if k < 0 else 3])
        if turn: o.fill(polygon([(hx + k * 4, hy - 5), (hx + k * 6.6, hy - 9), (hx + k * 7.6, hy - 3)]), PINK[2])
    h = oval(hx, hy, 9.6, 7.8); o.fill(h, R[3]); o.fill(h & oval(hx + 1, hy - 2, 7, 5), R[4]); o.fill(h & (YY > hy + 5), R[2])
    if turn:
        for x in (-4, 3): o.r(hx + x, hy - 1, 3, 3, (232, 176, 44)) if f == 10 else o.r(hx + x, hy + 1, 3, 1, INK); f == 10 and (o.r(hx + x + 1, hy - 1, 1, 3, INK), o.p(hx + x, hy - 1, WHITE[5]))
        o.fill(oval(hx + .5, hy + 4, 3.4, 2.4), R[5]); o.r(hx, hy + 2, 2, 1, PINK[3]); o.p(hx, hy + 4, INK); [o.r(hx + x, hy - 6, 1, 3, R[2]) for x in (-2, 0, 2)]
    else: [o.r(hx + x, hy - 6 + abs(x) // 2, 1, 5, R[2]) for x in (-4, -2, 0, 2, 4)]
    # tail, over the edge
    P = [(6, -3), (9, 1), (9 + s * 2, 8), (8 + s * 5, 15), (7 + s * 9, 21), (9 + s * 13, 26)]
    for i in range(41):
        t = i / 40 * 5; j = min(4, int(t)); u = t - j; x, y = [P[j][k] * (1 - u) + P[j + 1][k] * u for k in (0, 1)]; o.fill(oval(x, y, 2.9, 2.7), R[1 if i % 9 in (7, 8) else 3])
    dusk(o, (.94, .74, .74), (14, 0, 18)); warm(o); c.put(o); edge(c, .25)
@ground('tt_luna', 3)
def luna(c, f):
    """Luna, asleep. She has seen a rocket."""
    o = C(); cats.asleep(o, cats.SMOKE, [0, .5, 1][f]); dusk(o, (.86, .76, .88), (14, 4, 30)); warm(o); c.put(o, 0, -4); edge(c, .25)
@ground('tt_tea', outline=False)
def tea(c):
    """Somebody's tea, on somebody's book."""
    c.box(-11, -4, 22, 4, INDIGO, 1); c.r(-10, -3, 20, 2, CREAM[4]); c.r(-10, -2, 20, 1, CREAM[2]); c.r(-11, -5, 22, 1, INDIGO[3]); c.r(-11, -5, 2, 5, INDIGO[2])
    for x in range(-3, 6): c.r(x, -14, 1, 9, RED[4 if x < -1 else 3 if x < 3 else 2])
    c.r(-3, -14, 9, 1, WHITE[4]); c.r(-2, -13, 7, 1, WOOD[2]); c.r(-3, -9, 9, 2, CREAM[4]); [c.p(7, y, RED[3]) for y in (-12, -7)]; c.r(8, -11, 1, 4, RED[3]); c.r(6, -12, 2, 1, RED[3]); c.r(6, -7, 2, 1, RED[3])
    dusk(c, (.86, .74, .84), (18, 6, 30)); warm(c); edge(c, .25); c.pts = [['steam', 1, -16]]
@ground('tt_lamp')
def lamp(c):
    c.r(-1, -58, 3, 58, IRON[2]); c.r(-1, -58, 1, 58, IRON[4]); c.r(-4, -4, 9, 4, IRON[2]); c.r(-4, -4, 9, 1, IRON[4]); c.r(-3, -30, 7, 2, IRON[3]); c.r(-7, -57, 15, 2, IRON[2]); c.r(-6, -72, 13, 15, INK2); c.r(-5, -71, 11, 14, LIT); c.r(-2, -70, 5, 12, LIT2); c.r(-5, -65, 11, 1, IRON[2]); c.r(0, -71, 1, 14, IRON[2]); c.poly([(-9, -72), (0, -80), (1, -80), (10, -72)], IRON[2]); c.line(-8, -73, 0, -80, IRON[4]); c.r(0, -84, 1, 4, IRON[3]); edge(c, .2); c.pts = [['lamp', 0, -64]]
@ground('tt_geranium')
def geranium(c):
    c.poly([(-7, -9), (8, -9), (5, 0), (-4, 0)], ORANGE[2]); c.r(-8, -11, 17, 3, ORANGE[3]); c.r(-8, -11, 17, 1, ORANGE[4]); foliage(c, [(-4, -15, 6, 5), (5, -15, 6, 5), (0, -18, 7, 5)], LEAF, 4)
    for x, y in ((-6, -20), (2, -23), (7, -18), (-2, -16)): c.ball(x, y, 3, 2.6, RED, False); c.r(x - 1, y - 2, 2, 1, PINK[4])
    dusk(c, (.84, .72, .82), (18, 6, 30)); warm(c); edge(c, .25)

# ---------------------------------------------------------------- clouds: long and flat, lit from underneath
def cloud(name, w, seed):
    @ground(name)
    def fn(c):
        r = random.Random(seed); m = np.zeros((H, W), bool)
        for _ in range(w // 9): x = r.uniform(-w / 2, w / 2) * .8; m |= oval(x, r.uniform(-2, 1), r.uniform(w * .12, w * .26), r.uniform(2, 4.4))
        for _ in range(3): x = r.uniform(-w / 2, w / 2) * .5; m |= oval(x, -4, w * .1, 4.5)
        m &= YY < 3; c.fill(m, (122, 68, 134)); up = m & ~np.roll(m, 2, 0); lo = m & ~np.roll(m, -2, 0); c.fill(up, (98, 54, 128)); c.fill(lo, (240, 128, 128)); c.fill(m & ~np.roll(m, -1, 0), (255, 172, 128))
for i, w in enumerate((92, 64, 120, 44)): cloud('tt_cloud%d' % i, w, 40 + i)
