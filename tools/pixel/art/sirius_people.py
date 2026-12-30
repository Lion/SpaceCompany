"""
Brightspire's people. Everybody is on fire, so what tells them apart is how they burn: each has a flame of
their own shape and colour (STYLES), and then a hat, a beard, spectacles and clothes like anybody else.

A flame is drawn once, on a head whose middle is (0, -19) and which is 8 across, and used twice: as it is
for the figure that walks about, and at about double the size for the portrait.
"""
from px import *
import people as P, people_faces as F
from people import over, body, lay, mirror, squash, tint, flesh, FACE, HATS, BEARD, SKIN, NAVY, DENIM, HAIRS

def fl(*pts): return list(pts)
# Each: the back of it (behind the head), its hot middle, and the fringe. Points above -27 flicker.
STYLES = dict(
  tuft=([[(-8, -18), (-8, -24), (-5, -28), (-3, -26), (0, -34), (4, -27), (6, -29), (8, -23), (8, -18)]], [[(-3, -20), (-2, -26), (0, -31), (3, -25), (3, -20)]], 'lick'),
  tall=([[(-8, -17), (-8, -24), (-5, -28), (-3, -33), (0, -41), (3, -34), (6, -28), (8, -23), (8, -17)]], [[(-4, -20), (-3, -29), (0, -36), (3, -28), (4, -20)]], 'lick'),
  low=([[(-8, -17), (-8, -24), (-6, -28), (-3, -27), (-1, -29), (2, -27), (5, -29), (8, -24), (8, -17)]], [[(-4, -22), (-1, -27), (3, -22)]], 'even'),
  twin=([[(-8, -17), (-9, -25), (-7, -35), (-3, -27), (0, -26), (3, -27), (8, -35), (9, -25), (8, -17)]], [[(-7, -23), (-6, -31), (-4, -24)], [(4, -24), (7, -31), (7, -23)]], 'part'),
  swept=([[(-8, -17), (-9, -24), (-6, -28), (2, -30), (12, -33), (9, -27), (13, -26), (8, -21), (8, -17)]], [[(-5, -23), (0, -27), (9, -30), (4, -23)]], 'side'),
  mohawk=([[(-7, -17), (-7, -23), (-3, -26), (-4, -34), (-1, -32), (0, -39), (2, -33), (4, -35), (3, -26), (7, -23), (7, -17)]], [[(-2, -23), (-2, -31), (0, -35), (2, -30), (2, -23)]], 'none'),
  crown=([[(-8, -17), (-10, -30), (-6, -26), (-5, -34), (-2, -27), (0, -37), (2, -27), (5, -34), (6, -26), (10, -30), (8, -17)]], [[(-6, -23), (-5, -30), (-3, -24), (0, -33), (3, -24), (5, -30), (6, -23)]], 'even'),
  bob=([[(-8, -23), (-5, -28), (-1, -31), (1, -28), (5, -30), (8, -23), (11, -15), (9, -9), (6, -12), (6, -20), (-6, -20), (-6, -12), (-9, -9), (-11, -15)]], [[(-4, -23), (-1, -29), (3, -23)]], 'side'),
  long=([[(-8, -23), (-4, -29), (1, -32), (5, -28), (8, -23), (11, -14), (9, -10), (11, -5), (6, -8), (6, -20), (-6, -20), (-6, -8), (-11, -4), (-9, -10), (-11, -14)]], [[(-4, -23), (1, -30), (4, -23)]], 'part'),
  bolt=([[(-8, -17), (-13, -24), (-9, -24), (-12, -31), (-6, -27), (-5, -36), (-1, -29), (3, -38), (4, -29), (11, -34), (9, -26), (14, -26), (8, -17)]], [[(-6, -23), (-5, -31), (-2, -25), (2, -33), (3, -25), (8, -29), (6, -22)]], 'spike'),
  burst=([[(-8, -17), (-12, -22), (-8, -23), (-12, -30), (-6, -27), (-6, -34), (-2, -29), (0, -36), (2, -29), (6, -34), (6, -27), (12, -30), (8, -23), (12, -22), (8, -17)]], [[(-5, -22), (-4, -29), (0, -26), (4, -29), (5, -22)]], 'spike'),
  huge=([[(-8, -14), (-13, -20), (-12, -29), (-8, -27), (-8, -36), (-3, -31), (0, -42), (4, -32), (9, -37), (9, -28), (13, -30), (13, -20), (8, -14)]], [[(-7, -22), (-7, -31), (-3, -26), (0, -36), (4, -26), (8, -31), (8, -21)]], 'lick'),
  bare=([], [], 'none'))
FRINGE = dict(     # letters, twenty wide, from row 4: a = flame, A = its shade, b = hot
  lick=dict(d=(4, ["......aaabbbaaa.....", "....aaaabbbbaaaa....", "...aaa.abbbb.aaaA...", "..aaA...abb....AA...", "...A.....b......A..."])),
  even=dict(d=(4, ["......aaabbbaaa.....", "....aaaabbbbaaaa....", "...aaaaabbbbaaaaA...", "..aaA.aA.aA.aA.AA...", "...A............A..."])),
  part=dict(d=(4, ["......aaaaaaaaa.....", "....aaabbaabbaaa....", "...aaabba..abbaaA...", "..aaaba......baaA...", "..aaA..........AA..."])),
  side=dict(d=(4, ["......aaabbbaaa.....", "....aabbbbbbaaaa....", "...aabbbbbbaaaaaA...", "..aabbba.....aaAA...", "..aaA...........A..."])),
  spike=dict(d=(4, ["......aabbbbaaa.....", "....aaabbbbbbaaa....", "...aaA.abbaA.baaA...", "..aA....ab....AaA...", ".........b.........."])),
  none=dict(d=(4, [".......a.bb.a......."])))
BACK = dict(r=(4, ["......aaabbbaaa.....", "....aaaabbbbaaaa....", "..aaaaaaabbbaaa.A...", "..aaaaaaaAbA..A.....", "..aaaaaAA...........", "...aaaA.............", "...aaA.............."]), u=(4, ["......aaabbbaaa.....", "....aaaabbbbaaaa....", "...aaaaaabbaaaaaA...", "..aaaaaaaaaaaaaaAA..", "..aaaaaaaaaaaaaAAA..", "..aaaaaAaaaaaaaAAA..", "...aaAaaaaAaaaAAA...", "....aAaaaAAaaAAA....", ".....AA.aA..AA......"]))
HATS.update(
  chef=dict(d=(-6, ["......yyy..yYY......", "....yyyyyyyYYYYo....", "...yyyyyyYyyYYYoo...", "...yyyyYYYYYYYYoo...", "...oyyyYYYYYYYooo...", "....oyyYYYYYYYoo....", "....yyyyYYYYYYoo....", "....yyyyYYYYYYoo....", "....bbbbbbbbbbBB....", "....bbbbbbbbbbBB...."]), r=None, u=None),
  night=dict(d=(-3, ["..............yYo...", "...........yyYYYYo..", ".........yyYYYYoYYo.", ".......yyYYYYYYo.Yo.", "......yyYYYYYYYYo.bb", ".....yyYYYYYYYYYYobb", "...yyyYYYYYYYYYYYoo.", "..bbbbbbbbbbbbbbbBB.", "..bbbbbbbbbbbbbbbBB."]), r=None, u=None),
  topper=dict(d=(-7, ["....yyyyYYYYYYoo....", "....yyyyYYYYYYoo....", "....yyyYYYYYYYoo....", "....yyyYYYYYYYoo....", "....yyyYYYYYYYoo....", "....yyyYYYYYYYoo....", "....bbbbbbbbbbBB....", "....bbbbbbbbbbBB....", ".yyyyyYYYYYYYYYYoo..", "..ooooooooooooooO..."]), r=None, u=None))
for h in ('chef', 'night', 'topper'):
    for k in 'ru': HATS[h][k] = HATS[h]['d']

def wave(pts, w, X=lambda x: x, Y=lambda y: y): return [(X(x + (w if y < -27 else 0)), Y(y)) for x, y in pts]
def marks(c, L, X, Y, S, w=0, big=False):
    """What some of them have besides: sparks, a halo, a bowl to burn in."""
    A = L['f1']
    for x, y, q in L.get('sparks', ()): x, y = round(X(x + (w if y % 2 else -w))), round(Y(y)); c.m(x - 1, y - 1, ['.a.', 'aba', '.a.'], dict(a=q[4], b=WHITE[5])) if not big else c.m(x - 2, y - 2, ['..a..', '..b..', 'abcba', '..b..', '..a..'], dict(a=q[3], b=q[4], c=WHITE[5])); c.glow(rect(x - 2, y - 2, 5, 5), q[4])
    if L.get('ring'):
        x, y = X(0), Y(-33 + (w > 0)); m = oval(x, y, 8 * S, 2.8 * S) & ~oval(x, y, 5.6 * S, 1.3 * S); c.fill(m, GOLD[4]); c.fill(m & (YY > y), GOLD[3]); c.fill(m & (YY < y - 1.4 * S) & (XX < x), GOLD[5]); c.glow(m, GOLD[5])
    if L.get('bowl'):
        o = C(); m = polygon([(X(-7), Y(-27)), (X(7), Y(-27)), (X(5), Y(-22)), (X(-5), Y(-22))]); F.mass(o, m, GOLD, lo=2); o.r(X(-8), Y(-28), round(16 * S), max(2, round(1.6 * S)), GOLD[4]); o.r(X(-8), Y(-28), round(16 * S), 1, GOLD[5]); over(c, o)
    if L.get('logs'):
        for a, b, R in (((-9, -25), (6, -29), WOOD), ((9, -25), (-6, -29), DARKWOOD)): o = C(); o.line(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), R[3], round(3 * S)); o.line(X(a[0]), Y(a[1]) - S, X(b[0]), Y(b[1]) - S, R[4]); o.el(X(a[0]), Y(a[1]), 1.8 * S, 1.8 * S, R[5]); o.el(X(a[0]), Y(a[1]), .9 * S, .9 * S, R[3]); over(c, o)
def hot(L): B = L['f2']; return B if B is not L['f1'] else [B[1], B[2], B[3], B[4], B[4], B[5]]
def head(c, d, blink, L, dy, t):
    S, A, B = L['skin'], L['f1'], hot(L); back, core, fr = STYLES[L['burn']]; w = [0, 1, 0, -1][t % 4]; Y = lambda y: y + dy; q = {'d': 0, 'u': 0, 'r': -2}[d]; X = lambda x: x + q
    for p in back:
        m = polygon(wave(p, w, X, Y)); c.fill(m, A[3]); c.fill(m & ~np.roll(m, -2, 1), A[2]); c.fill(m & ~np.roll(m, 1, 1), A[4]); c.glow(m, A[4])
    for p in core: m = polygon(wave(p, w, X, Y)); c.fill(m, B[4]); c.fill(m & np.roll(m, -3, 0) & np.roll(m, -1, 1) & np.roll(m, 1, 1), B[5]); c.glow(m, B[5])
    if L.get('bun'): o = C(); o.ball(X(0), Y(-30), 5, 4.6, A, False); o.poly([(X(-3), Y(-32)), (X(w), Y(-39)), (X(3), Y(-32))], A[3]); o.el(X(-1), Y(-31), 2.4, 2.2, B[4]); o.glow(o.a[..., 3] > 0, A[4]); over(c, o)
    if L.get('tail') and d != 'd': o = C(); x = -8 if d == 'r' else 0; o.poly([(x + 1, -23 + dy), (x - 5, -20 + dy), (x - 6 + w, -9 + dy), (x - 2, -14 + dy), (x + 2 + w, -6 + dy), (x + 3, -19 + dy)], A[3]); o.line(x - 2, -20 + dy, x - 3, -13 + dy, B[4], 2); o.glow(o.a[..., 3] > 0, A[4]); over(c, o)
    r, rows = FACE['d' if d == 'u' else d]; k = dict(S=S[4], s=S[3], d=S[2], E=S[4] if blink else INK, e=S[2] if blink else INK, P=L.get('blush', A)[4], m=S[1])
    if d == 'u': k.update(E=S[4], e=S[4], P=S[4], m=S[4])
    lay(c, r, rows, k, dy=dy)
    if L.get('match'): c.fill(polygon([(-8, -20 + dy), (-8, -25 + dy), (-5, -29 + dy), (5, -29 + dy), (8, -25 + dy), (8, -20 + dy), (4, -22 + dy), (-4, -22 + dy)]), A[3]); c.r(-6, -26 + dy, 4, 3, A[4]); c.r(-5, -26 + dy, 2, 1, A[5]); c.r(4, -26 + dy, 3, 5, A[2]); (c.r(-8, -22 + dy, 16, 5, A[2]) if d == 'u' else None)
    elif fr != 'none': r, rows = FRINGE[fr]['d'] if d == 'd' else BACK[d]; lay(c, r, rows, dict(a=A[3] if d != 'd' else A[4], A=A[2], b=B[4]), dy=dy); c.glow(rect(-10, -26 + dy, 20, 4) & (c.a[..., 0] == A[3][0]), A[4])
    if L.get('beard') and d != 'u': b, R = L['beard']; r, rows = BEARD[b][d]; lay(c, r, rows, dict(h=R[5], H=R[4], D=R[3], m=S[1]), dy=dy)
    if L.get('glasses') and d != 'u':
        G = L['glasses']
        for x, y in ([(-6, -20), (1, -20)] if d == 'd' else [(2, -20)]):
            if L.get('dark'): c.r(x, y + dy, 5, 4, IRON[0]); c.r(x, y + dy, 5, 1, IRON[2]); c.p(x + 1, y + 1 + dy, IRON[4])
            else: c.r(x, y + dy, 5, 1, G); c.r(x, y + 4 + dy, 5, 1, G); c.r(x, y + 1 + dy, 1, 3, G); c.r(x + 4, y + 1 + dy, 1, 3, G)
        c.r(-1, -19 + dy, 2, 1, G) if d == 'd' else c.r(-3, -19 + dy, 5, 1, G)
    marks(c, L, X, Y, 1, w)
    wear(c, d, L, dy)
    if L.get('flame') and not L.get('bun'):       # a small one of their own, on top of whatever they're wearing
        x, y = X(0), -(31 if L.get('hat') else 26) + dy; o = C(); o.m(x - 2, y - 6, ['..a..', '.aa..', '.aba.', 'aabba', 'abcba', '.bcb.'] if w < 1 else ['..a..', '..aa.', '.aba.', 'abbaa', 'abcba', '.bcb.'], dict(a=A[3], b=B[4], c=B[5])); o.glow(o.a[..., 3] > 0, A[4]); over(c, o)
def wear(c, d, L, dy):
    if L.get('hat'):
        n, H, Bn = L['hat']; r, rows = HATS[n][d]; lay(c, r, rows, dict(y=H[4], Y=H[3], o=H[2], O=H[1], b=Bn[3], B=Bn[2]), dy=dy)
    if L.get('goggles'):
        y = L.get('gy', -25) + dy; c.r(-8, y + 1, 16, 2, IRON[1])
        for x in ((-6, 1) if d == 'd' else (2,) if d == 'r' else ()): c.r(x, y, 5, 4, GOLD[3]); c.r(x, y, 5, 1, GOLD[4]); c.r(x + 1, y + 1, 3, 2, BLUE[4]); c.p(x + 1, y + 1, BLUE[5])

def figure(L):
    def fn(c, fr):
        row, i = divmod(fr, 12); d = 'durr'[row]; f = i if i < 8 else None; o = C(); blink = i == 11; dy = [0, -1, -1, 0, 0, -1, -1, 0][i] if f is not None else (1 if i == 9 else 0)
        body(o, d, f, L, 0 if i == 9 else dy, i)
        if L.get('sash') and d != 'u': K = L['sash']; o.line(-4 if d == 'd' else -2, -12 + dy, 4 if d == 'd' else 3, -5 + dy, K[3], 3); o.line(-4 if d == 'd' else -2, -13 + dy, 4 if d == 'd' else 3, -6 + dy, K[4])
        if L.get('board') and d == 'd': o.r(-6, -11 + dy, 12, 6, GREEN[1]); o.r(-6, -11 + dy, 12, 1, GREEN[4]); o.m(-5, -9 + dy, ['aa.a.a.aa.', 'a.a.a..a..', 'aa.a.a.a..'], dict(a=WHITE[5])); o.glowr(-6, -11 + dy, 12, 6, GREEN[4])
        if L.get('kind') == 'ooli': P.ooli_head(o, d, blink, L, dy); wear(o, d, L, dy - 1)
        else: head(o, d, blink, L, dy, i)
        if L.get('pole') and d != 'u': p = C(); x = 9 if d == 'd' else 5; p.r(x, -30 + dy, 2, 29, WOOD[3]); p.r(x, -30 + dy, 1, 29, WOOD[5]); p.r(x - 1, -32 + dy, 4, 3, GOLD[3]); p.m(x - 1, -37 + dy, ['.a..', '.ab.', 'abba', '.bb.'], dict(a=ORANGE[3], b=GOLD[5])); p.glowr(x - 1, -37 + dy, 4, 4, GLOW['fire']); over(o, p)
        c.put(mirror(o) if row == 2 else o)
    return fn

# ---------------------------------------------------------------- portraits
FACES = ('small', 'smile', 'grin', 'open', 'firm', 'smirk')
def portrait(L):
    X = lambda x: x * 1.95; Y = lambda y: max(-60, -34 + (y + 19) * 1.75); S = L['skin']; A = L.get('f1'); mood, mo = L['mood']; big = L.get('hat')
    def fn(c):
        if L.get('kind') == 'ooli': P.LOOKS['s_proof'] = L; F.ooli(c, 's_proof'); del P.LOOKS['s_proof']; return F.hat(c, *big)
        B = hot(L); back, core, fr = STYLES[L['burn']]; F.bust(c, L); F.neck(c, L)
        if L.get('sash'): c.line(-14, -13, 8, -5, L['sash'][3], 5); c.line(-14, -15, 9, -7, L['sash'][5])
        if L.get('board'): o = C(); F.mass(o, rect(-14, -13, 29, 9), GREEN, lo=1, base=2); o.m(-12, -11, ['aaa.a.a.a.aaa', 'a...a.a.a..a.', 'aa...a..a..a.', 'a...a.a.a..a.', 'aaa.a.a.a..a.'], dict(a=WHITE[5])); over(c, o)
        o = C(); hm = np.zeros((H, W), bool)
        for p in back: m = polygon(wave(p, 0, X, Y)); hm |= m; F.mass(o, m, A, lo=4)
        for p in core: F.mass(o, polygon(wave(p, 0, X, Y)), B, lo=2, base=4)
        if L.get('tail'): F.mass(o, polygon([(13, -44), (24, -40), (27, -22), (22, -26), (20, -12), (14, -24)]), A, lo=3)
        if L.get('bun'): b = oval(0, -51, 9, 7) | polygon([(-6, -54), (1, -61), (6, -54)]); F.mass(o, b, A, lo=3); o.el(-2, -52, 4, 3, B[4]); hm |= b
        over(c, o); c.glow(hm, A[4]) if A else None
        f = F.face(c, S); F.blush(c, S)
        if L.get('match'): o = C(); F.mass(o, (oval(0, -40, 17, 14) & (YY < -38)) | polygon([(-17, -40), (17, -40), (15, -33), (8, -37), (0, -35), (-8, -37), (-15, -33)]), A, lo=4); o.curve([(-11, -44), (-8, -49), (-2, -51)], A[5], 2); over(c, o)
        elif fr != 'none':
            pts = dict(lick=[(-14, -28), (-11, -36), (-7, -33), (-3, -39), (1, -32), (5, -39), (9, -34), (12, -36), (14, -28)], even=[(-14, -30), (-11, -37), (-8, -34), (-5, -38), (-2, -34), (2, -38), (5, -34), (8, -38), (11, -34), (14, -30)], part=[(-15, -24), (-13, -33), (-7, -38), (0, -42), (7, -38), (13, -33), (15, -24)], side=[(-15, -26), (-13, -33), (-5, -34), (4, -39), (10, -41), (14, -33), (15, -26)], spike=[(-14, -27), (-11, -38), (-6, -34), (-3, -40), (0, -31), (4, -40), (8, -34), (11, -38), (14, -27)])[fr]
            q = f & ~polygon([(-14, -16)] + pts + [(14, -16)]) & (YY < -25); o = C(); F.mass(o, q, A, lo=2); o.fill(q & F.sh(polygon([(-9, -48), (7, -48), (3, -36), (0, -33), (-4, -38)]), 0, 0) & (YY < -37), B[4]); c.fill(F.sh(q, 0, 1) & f & ~q, S[3]); c.put(o); c.glow(q, A[4])
        elif not big: c.curve([(-9, -43), (-6, -46), (-1, -46)], S[5], 2)
        if L.get('dark'):
            for x in (-14, 3): o = C(); F.mass(o, rect(x, -34, 11, 8) & ~rect(x, -27, 1, 1) & ~rect(x + 10, -27, 1, 1), IRON, lo=1, base=1); o.line(x + 2, -29, x + 5, -33, IRON[4]); over(c, o)
            c.r(-3, -33, 6, 2, IRON[1]); c.r(-16, -33, 2, 1, IRON[1]); c.r(14, -33, 3, 1, IRON[1])
        elif L.get('sleepy'): F.eyes(c, -32, S, L['eyes'], rows=["......", "......", "k....k", ".kkkk.", "......"])
        else: F.eyes(c, -33, S, L['eyes'])
        if L.get('lashes'): [c.p(x, -32, INK) or c.p(x + (-1 if x < 0 else 1), -33, INK) for x in (-12, 11)]
        c.r(0, -25, 2, 1, S[2]); F.brows(c, -37, (A or S)[1], mood); F.mouth(c, -23 if mo in ('grin', 'open') else -22, S, mo) if mo else None
        if L.get('beard'): b, R = L['beard']; F.tash(c, R) if b == 'tash' else F.beard(c, R, b == 'long', S)
        if L.get('glasses') and not L.get('dark'): F.specs(c, L['glasses'])
        marks(c, L, X, Y, 1.9, 0, True)
        if big: hats(c, *big)
        if L.get('goggles'): F.goggles(c, -46 if not big else -49)
        if L.get('flame') and not L.get('bun'): y = -46 if not big else -50; o = C(); o.poly([(-3, y), (-5, y - 5), (0, y - 12), (4, y - 5), (3, y)], A[3]); o.poly([(-1, y), (-2, y - 4), (0, y - 8), (2, y - 4), (2, y)], B[5]); over(c, o); c.glow(rect(-5, y - 13, 10, 14), A[4])
    return fn
def hats(c, n, H, B):
    if n not in ('chef', 'night', 'topper'): return F.hat(c, n, H, B)
    o = C()
    if n == 'chef':
        for x, y, r in ((-10, -51, 8), (10, -51, 8), (0, -53, 8)): F.mass(o, oval(x, y, r, 6.4), H, lo=3, base=4)
        F.mass(o, rect(-13, -50, 27, 12), H, lo=4, base=4); [o.r(x, -49, 1, 7, H[3]) for x in (-7, 0, 7)]; F.mass(o, rect(-15, -42, 31, 5), B, lo=2, base=4)
    if n == 'night':
        F.mass(o, polygon([(-19, -40), (-12, -52), (2, -59), (15, -56), (23, -44), (19, -42), (14, -47), (18, -40)]), H, lo=3); [o.line(x, -41, x * .7 + 4, -52, H[2], 2) for x in (-12, -3, 6)]; F.mass(o, polygon([(-20, -43), (19, -43), (20, -37), (-21, -37)]), B, lo=2, base=4); o.ball(22, -41, 4, 4, B)
    if n == 'topper':
        F.mass(o, polygon([(-14, -60), (15, -60), (13, -40), (-12, -40)]), H, lo=4); o.curve([(-10, -57), (-10, -50), (-9, -46)], H[5], 2); o.r(-12, -45, 26, 4, B[3]); o.r(-12, -45, 11, 4, B[4]); F.mass(o, oval(0, -39.5, 22, 3), H, lo=1)
    over(c, o)

# ---------------------------------------------------------------- who burns how
SKN = {k: flesh(v) for k, v in dict(peach='ffd9a8', rose='ffc8b4', butter='fbe6b4', ice='cfeaf8', pink='ffd2cc', mint='e2f6c4', tan='f0b888', brown='c98a62', dark='a8684e', grey='d8d4d6', lilac='e6d4f6', white='fdf3e2', ember='e08a62').items()}
PHOS = ramp('1c5a3c', '3a9a52', '6fd06a', 'a6ee86', 'd4fcb0', 'fbffe8'); GREYF = ramp('4a4456', '6c6678', '908a98', 'b4aeb6', 'd2ccd0', 'f0ecec'); PALE = ramp('6a7ab0', '8fa6d6', 'b4cdf0', 'd6e8fb', 'eef7ff', 'ffffff'); CINN = ramp('5a1030', '921a34', 'c82a38', 'ee4a3e', 'ff8258', 'ffc898'); COAL = ramp('2a1420', '55202a', '8e2f2c', 'c24a30', 'ea7a3c', 'ffc070')
MINT = ramp('14505a', '1f7a7c', '34a89c', '60d0b8', '9cecd0', 'e0fff0'); CYAN = ramp('123a78', '1a6cc0', '2aa0ee', '5cd0ff', 'a4ecff', 'f0ffff'); MAG = ramp('5a1468', '96209a', 'd63cc0', 'ff6cd8', 'ffa8ea', 'ffe8fb'); LIL = ramp('3c4478', '5a68a4', '7c8ecb', 'a3b4e6', 'c6d2f4', 'eaf0ff')
WHO = {}
def who(n, skin, burn, f1, f2, top, mood, eyes=WOOD, **k):
    k.setdefault('extras', {}); L = WHO['s_' + n] = dict(skin=SKN[skin], burn=burn, f1=f1, f2=f2, top=top, mood=mood, eyes=eyes, shoes=k.pop('shoes', DARKWOOD), **k)
    fn = figure(L); art('c_s_' + n, 'sparks', frames=48, shadow=None)(squash(fn) if L.get('child') else fn); art('p_s_' + n, 'sparks', shadow=None)(cut(portrait(L)))
def cut(f):
    def g(c): o = C(); f(o); o.a[OY - 5:] = 0; o.g[OY - 5:] = 0; c.put(o)
    return g
who('spark', 'peach', 'tuft', ORANGE, GOLD, STRAW, ('up', 'grin'), RED, legs=BLUE, shoes=RED, child=1, extras=dict(bib=BLUE))
who('cinder', 'tan', 'low', GOLD, WHITE, NAVY, ('kind', 'smile'), WOOD, tail=1, lashes=1, pole=1, legs=IRON, hat=('flat', TEAL, TEAL), extras=dict(buttons=GOLD, collar=GOLD, belt=WOOD))
who('wick', 'mint', 'tall', LEAF, GOLD, CREAM, ('up', 'smirk'), GREEN, beard=('tash', LEAF), legs=PURPLE, extras=dict(coat=PURPLE, tie=GOLD))
who('glow', 'white', 'burst', STRAW, WHITE, GOLD, ('up', 'grin'), ORANGE, robe=1, trim=WHITE, shoes=GOLD, sparks=((-13, -34, GOLD), (13, -35, GOLD)))
who('blaze', 'ember', 'mohawk', RED, ORANGE, IRON, ('stern', 'firm'), RED, wide=1, legs=DENIM, gloves=WOOD, extras=dict(apron=WOOD))
who('brand', 'ember', 'swept', RED, ORANGE, WHITE, ('kind', 'smile'), RED, wide=1, legs=DENIM, glasses=IRON[2], gloves=TEAL, extras=dict(apron=TEAL, tie=RED))
who('ash', 'grey', 'low', GREYF, ORANGE, SLATE, ('calm', 'small'), SLATE, robe=1, trim=WHITE, shoes=SLATE, extras=dict(collar=WHITE))
who('kindle', 'butter', 'bob', ORANGE, GOLD, GREEN, ('up', 'open'), GREEN, lashes=1, glasses=RED[2], skirt=GREEN, legs=DARKWOOD, extras=dict(strap=WOOD, collar=CREAM))
who('corona', 'lilac', 'crown', PURPLE, PINK, WHITE, ('calm', 'smirk'), PURPLE, lashes=1, robe=1, trim=GOLD, shoes=GOLD, extras=dict(pads=GOLD, medal=PINK, cape=PURPLE))
who('fizz', 'pink', 'burst', MAG, CYAN, WHITE, ('up', 'open'), BLUE, legs=NAVY, sparks=((-12, -36, CYAN), (12, -36, GOLD), (0, -41, PHOS)), extras=dict(stripes=RED))
who('pilot', 'ice', 'bare', BLUE, WHITE, WOOD, ('kind', None), BLUE, flame=1, beard=('long', WHITE), robe=1, trim=DARKWOOD, extras=dict(scarf=BLUE))
who('scorch', 'rose', 'low', RED, GOLD, WHITE, ('stern', None), WOOD, wide=1, beard=('tash', ORANGE), hat=('chef', WHITE, WHITE), legs=IRON, extras=dict(buttons=RED, scarf=RED))
who('flare', 'brown', 'low', ORANGE, GOLD, NAVY, ('stern', 'firm'), WOOD, flame=1, hat=('cap', NAVY, GOLD), legs=NAVY, shoes=IRON, extras=dict(buttons=GOLD, belt=IRON, medal=GOLD))
who('lumen', 'ice', 'long', INDIGO, CYAN, IRON, ('up', 'open'), INDIGO, robe=1, trim=INDIGO, shoes=INDIGO, extras=dict(cape=NAVY, medal=CYAN))
who('tinder', 'pink', 'low', PINK, WHITE, RED, ('kind', 'smile'), PINK, lashes=1, bun=1, skirt=PINK, bare=1, shoes=RED, extras=dict(collar=WHITE))
who('prism', 'white', 'crown', CYAN, MAG, STRAW, ('up', 'open'), PURPLE, goggles=1, gy=-24, legs=PURPLE, extras=dict(coat=WHITE, tie=MAG), sparks=((-11, -35, PHOS), (11, -35, ORANGE)))
who('singe', 'ice', 'low', MINT, WHITE, TEAL, ('kind', 'smile'), TEAL, hat=('beanie', WHITE, CYAN), legs=SLATE, gloves=CYAN, extras=dict(scarf=CYAN, coat=TEAL))
who('volt', 'butter', 'bolt', STRAW, WHITE, PURPLE, ('up', 'grin'), PURPLE, lashes=1, glasses=GOLD[3], skirt=SLATE, legs=DARKWOOD, extras=dict(cape=PURPLE, apron=STRAW))
who('beacon', 'peach', 'tall', GOLD, WHITE, ORANGE, ('up', 'open'), ORANGE, wide=1, legs=NAVY, shoes=IRON, gloves=WHITE, extras=dict(stripes=STRAW, belt=WHITE))
who('cinnabar', 'pink', 'swept', CINN, PINK, CREAM, ('kind', 'smirk'), WOOD, beard=('short', CINN), legs=PURPLE, hat=('flat', PURPLE, PURPLE), extras=dict(scarf=PURPLE))
who('tallow', 'white', 'bare', GOLD, WHITE, CREAM, ('stern', 'small'), TEAL, flame=1, lashes=1, glasses=TEAL[2], skirt=TEAL, legs=DARKWOOD, bun=1, extras=dict(coat=TEAL, collar=WHITE))
who('halo', 'white', 'tuft', PALE, GOLD, WHITE, ('kind', 'smile'), BLUE, ring=1, robe=1, trim=PALE, shoes=GOLD)
who('bill', 'tan', 'huge', ORANGE, GOLD, WOOD, ('kind', None), WOOD, wide=1, logs=1, beard=('long', ORANGE), legs=DARKWOOD, extras=dict(belt=DARKWOOD, bib=GREEN))
who('sizzle', 'butter', 'low', CYAN, WHITE, WHITE, ('up', 'grin'), BLUE, goggles=1, gy=-25, hat=('beanie', RED, RED), bare=1, shoes=STRAW, extras=dict(stripes=BLUE))
who('dwarf', 'white', 'crown', PALE, PALE, PALE, ('stern', 'firm'), INDIGO, child=1, wide=1, robe=1, trim=GOLD, shoes=SLATE, extras=dict(medal=GOLD, belt=SLATE))
who('nova', 'rose', 'huge', CINN, MAG, CINN, ('up', 'grin'), RED, lashes=1, robe=1, trim=GOLD, shoes=GOLD, extras=dict(cape=MAG, pads=WHITE, medal=WHITE))
who('match', 'butter', 'bare', CINN, CINN, STRAW, ('kind', 'open'), WOOD, match=1, legs=STRAW, shoes=STRAW, gloves=STRAW)
who('phoebe', 'mint', 'long', PHOS, WHITE, LIL, ('kind', 'small'), GREEN, sleepy=1, lashes=1, hat=('night', LIL, WHITE), robe=1, trim=WHITE, shoes=PINK, extras=dict(buttons=WHITE))
who('torch', 'dark', 'tall', ORANGE, STRAW, WHITE, ('up', 'grin'), WOOD, bowl=1, bare=1, shoes=RED, legs=RED, extras=dict(sash=RED, panel=RED))
who('dusk', 'brown', 'bob', PURPLE, ORANGE, ORANGE, ('calm', 'smile'), PURPLE, lashes=1, skirt=PURPLE, legs=INDIGO, shoes=INDIGO, extras=dict(scarf=INDIGO))
who('neon', 'lilac', 'mohawk', MAG, MAG, IRON, ('up', 'grin'), BLUE, board=1, legs=IRON, shoes=CYAN, gloves=CYAN)
who('candela', 'peach', 'swept', GOLD, WHITE, RED, ('up', 'grin'), ORANGE, wide=1, robe=1, trim=WHITE, sash=WHITE, hat=('topper', RED, GOLD), shoes=GOLD, extras=dict(medal=GOLD))
who('gloam', 'grey', 'low', LIL, WHITE, SLATE, ('calm', 'firm'), SLATE, glasses=IRON[1], dark=1, flame=1, hat=('bowler', IRON, SLATE), legs=IRON, shoes=IRON, extras=dict(coat=SLATE, tie=INDIGO))
who('snuff', 'dark', 'low', COAL, ORANGE, CREAM, ('kind', None), WOOD, wide=1, beard=('short', COAL), flame=1, hat=('kerchief', IRON, RED), legs=IRON, extras=dict(apron=IRON))
who('marigold', 'tan', 'tuft', ORANGE, STRAW, BLUE, ('kind', 'smile'), GREEN, lashes=1, wide=1, hat=('kerchief', STRAW, ORANGE), skirt=BLUE, legs=DARKWOOD, extras=dict(apron=WHITE))
who('proof', 'white', 'bare', GOLD, GOLD, NAVY, ('up', 'smile'), kind='ooli', wide=1, iris=TEAL, feel=ORANGE, trim=GOLD, hat=('cap', WHITE, NAVY), legs=WHITE, shoes=NAVY, extras=dict(apron=WHITE, pads=GOLD, buttons=GOLD)); WHO['s_proof']['skin'] = PURPLE
