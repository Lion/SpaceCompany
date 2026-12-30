"""
Everyone who walks about. A person is a look (LOOKS): a head for each way they can face, made of
little letter pictures laid over each other (skin, hair, beard, glasses, hat), on a body that walks.
Frames: down, up, left, right; eight steps of walking, three breaths and a blink for each.
Portraits are in people_faces.py and use the same looks.
"""
from px import *

def tint(h, warm=(255, 240, 190), cool=(38, 22, 74)):
    """A ramp out of one colour: violet in the dark, warm in the light."""
    b = np.array(ramp(h)[0], float); mix = lambda t, k: tuple(int(v) for v in b * (1 - k) + np.array(t, float) * k)
    return [mix(cool, .76), mix(cool, .54), mix(cool, .27), tuple(int(v) for v in b), mix(warm, .38), mix(warm, .74)]
def mirror(c): o = C(); o.a = c.a[:, ::-1].copy(); o.g = c.g[:, ::-1].copy(); return o
def over(c, o, dark=.42):
    """Lay o on top, with a dark edge where it crosses what's already there."""
    m = o.a[..., 3] > 0; src = o.a
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        n = np.roll(np.roll(m, dy, 0), dx, 1) & ~m & (c.a[..., 3] > 0); s = np.roll(np.roll(src, dy, 0), dx, 1); c.a[n, :3] = (s[n, :3] * dark + np.array([38, 20, 52]) * (1 - dark)).astype(np.uint8)
    c.put(o)
def lay(c, row, rows, key, x0=-10, y0=-29, dy=0): c.m(x0, y0 + row + dy, rows, key)

# ---------------------------------------------------------------- heads: 20 letters wide, row 0 is y = -29
FACE = dict(
    d=(4, ["......SSSSSSSS......", "....SSSSSSSSSSSs....", "...SSSSSSSSSSSSSs...", "...SSSSSSSSSSSSSs...", "...SSSSSSSSSSSSSs...", "..sSSSSSSSSSSSSSss..",
           "..sSSSESSSSSSESSsd..", "..sSSSeSSSSSSeSSsd..", "...SSPSSSSSSSSPSs...", "...sSSSSSmmSSSSSs...", "....ssSSSSSSSSss....", "......ssssssss......"]),
    r=(4, ["......SSSSSSSS......", "....SSSSSSSSSSSS....", "...sSSSSSSSSSSSSS...", "...sSSSSSSSSSSSSS...", "...sSSSSSSSSSSSSS...", "...sSSSSSSSSSSSSS...",
           "...sSSSSssSSSSESS...", "...sSSSsdSSSSSeSSS..", "...ssSSSssSSSPSSS...", "....ssSSSSSSSSSm....", ".....sssSSSSSSs.....", ".......sssssss......"]),
    u=(4, ["......SSSSSSSS......", "....SSSSSSSSSSSs....", "...SSSSSSSSSSSSss...", "...SSSSSSSSSSSSss...", "...SSSSSSSSSSSSss...", "..sSSSSSSSSSSSSsss..",
           "..sSSSSSSSSSSSssdd..", "..ssSSSSSSSSSSssdd..", "...sSSSSSSSSSssss...", "...ssSSSSSSSSssss...", "....ssssssssssss....", "......dddddddd......"]))
CAP = [".......hhhhHH.......", ".....hhhhhhHHHH.....", "....hhhhhHHHHHHD....", "...hhhHHHHHHHHHDD...", "..hhHHHHHHHHHHHHDD.."]
NAPE = ["..HHHHHHHHHHHHHHDD..", "..HHHHHHHHHHHHHHDD..", "..DHHHHHHHHHHHHDDD..", "..DHHHHHHHHHHHHDDD..", "...DHHDHHHHHDHDDD...", "...DDHHHHHHHHDDD....", "....DDDDDDDDDDD....."]
HAIR = dict(
  short=dict(d=(2, CAP + ["..HHHHDHHHHDHHHHDD..", "..HHD..DHD...DHHDD..", "..HD..........DDDD.."]),
             r=(2, CAP + ["..HHHHHHHHHHHHDHHH..", "..HHHHHHHHHHD...D...", "..DHHHHHHHHD........", "..DHHHHHD...........", "..DHHHHD............", "...DHHHD............", "....DDD............."]), u=(2, CAP + NAPE)),
  messy=dict(d=(0, [".......h....h.......", "....h.hhhhhHH.H.....", "...hhhhhhhhHHHHHH...", "..hhhhhhhHHHHHHHHD..", ".hhhhhHHHHHHHHHHHDD.", "..hhHHHHHHHHHHHHHDD.", ".hhHHHHHHHDHHHHHHDD.", ".HHHHDHHHHDHHDHHHDD.", "..HHD.DHHD..D.DHHD..", ".HHD...DD......DHDD.", "..D.............DD.."]),
             r=(0, [".......h...h........", "....hhhhhhhHHHH.....", "..hhhhhhhHHHHHHHH...", "..hhhhhHHHHHHHHHHHH.", ".hhhHHHHHHHHHHHHHH..", ".hHHHHHHHHHHHHHHHHH.", "HHHHHHHHHHHHHDHHHHH.", ".HHHHHHHHHHHD.DHHD..", "HHHHHHHHHHHD...DD...", ".DHHHHHHHD..........", "..DHHHHHHD..........", ".DDHHHHHD...........", "...DHHHD............", "....DDD............."]),
             u=(0, [".......h....h.......", "....h.hhhhhHH.H.....", "...hhhhhhhhHHHHHH...", "..hhhhhhhHHHHHHHHD..", ".hhhhhHHHHHHHHHHHDD.", "..hhHHHHHHHHHHHHHDD.", ".hhHHHHHHHHHHHHHHDD.", ".HHHHHHHHHHHHHHHHDD.", "..HHHHDHHHHHDHHHDD..", ".HHHHHHDHHHHHDHHDDD.", "..DHHHHHHHHHHHHDDD..", ".DDHHDHHHDHHHDHDD...", "...DDHHDHHHDHDDD....", "....DD.DDD.DD......."])),
  bob=dict(d=(2, CAP + ["..HHHHHHHHHDHHHHDD..", ".HHHHHHHHHD.DHHHHDD.", ".HHHHD........DHHDD.", ".HHHD.........DHHDD.", ".HHHD.........DHHDD.", ".HHHD.........DHHDD.", ".DHHHD........DHHDD.", ".DDHHD.......DHHDD..", "...DDD.......DDDD..."]),
           r=(2, CAP + ["..HHHHHHHHHHHHHHHD..", ".HHHHHHHHHHHHDHHHD..", ".HHHHHHHHHHHD..DHD..", ".HHHHHHHHHHD........", ".HHHHHHHHHHD........", ".HHHHHHHHHHD........", ".DHHHHHHHHD.........", "..DHHHHHHHD.........", "...DDDDDDD.........."]),
           u=(2, CAP + ["..HHHHHHHHHHHHHHDD..", ".HHHHHHHHHHHHHHHHDD.", ".HHHHHHHHHHHHHHHHDD.", ".HHHHHHHHHHHHHHHHDD.", ".HHHHDHHHHHHDHHHHDD.", ".HHHHDHHHHHHDHHHDDD.", ".DHHHHDHHHHDHHHHDDD.", ".DDHHHDHHHHDHHHDDD..", "...DDDDDDDDDDDDDD..."])),
  bald=dict(d=(9, ["..H.............DD..", "..HH...........DDD..", "...H...........DD..."]), r=(9, ["...HHHD.............", "...HHHHD............", "...DHHHD............", "....DHD............."]), u=(9, ["..HHHH......HHHHDD..", "..HHHHHHHHHHHHHHDD..", "...DHHHHHHHHHHHDD...", "....DDHHHHHHHDDD...."])),
)
def _more():
    H_ = HAIR; b = H_['bob']; s = H_['short']
    # smooth hair swept back, for buns and ponytails
    sweep = dict(d=(2, CAP + ["..HHHHHHHDHHHHHHDD..", "..HHHHHDD..DDHHHDD..", "..HHDD........DDDD..", "..D.............DD.."]), r=(2, CAP + ["..HHHHHHHHHHHHHHHD..", "..HHHHHHHHHHHDDHD...", "..DHHHHHHHHDD.......", "..DHHHHHHD..........", "..DHHHHHD...........", "...DHHHD............", "....DDDD............"]), u=(2, CAP + NAPE))
    H_['sweep'] = sweep
    # longer than a bob: down over the shoulders (the body draws the ends)
    H_['long'] = dict(d=(2, b['d'][1][:12] + [".HHHD........DHHHDD.", ".HHHD........DHHHDD.", ".HHHD........DHHHDD.", ".DHHD........DHHDD..", "..DD..........DDD..."]), r=(2, b['r'][1][:11] + [".HHHHHHHHHHD........", ".HHHHHHHHHD.........", ".HHHHHHHHHD.........", ".DHHHHHHHHD.........", ".DHHHHHHHD..........", "..DHHDHHD...........", "...DD.DD............"]),
                      u=(2, b['u'][1][:11] + [".HHHHHDHHHHDHHHHDDD.", ".HHHHHDHHHHDHHHHDDD.", ".HHHHHHDHHDHHHHHDDD.", ".DHHHHHDHHDHHHHDDD..", "..DHHDHHHHHDHHDDDD..", "...DD.DDDD.DDDDD...."]))
_more()
def curls(c, dy, d, R):
    """A cloud of curls."""
    P = [(-8.6, -20), (8.4, -20), (-9, -16), (9, -16), (-6, -24), (6, -24), (-2, -26.5), (3, -26), (0, -24.8), (-3.6, -24), (3.6, -24)] if d == 'd' else [(-7, -20), (-8, -15.5), (-4, -14.5), (-6, -24), (6, -24), (-2, -26.5), (3, -26), (-4, -19), (0, -23), (5, -24), (-1, -23)] if d == 'r' else [(-7, -20), (7, -20), (-7, -15.5), (7, -15.5), (-6, -24), (6, -24), (-2, -26.5), (3, -26), (-3, -14.5), (3, -14.5), (-3, -18), (3, -18.5), (0, -22), (0, -16)]
    for x, y in P: c.el(x, y + dy + .4, 3.6, 3.4, R[2]); c.el(x - .4, y + dy, 3, 2.8, R[3]); c.r(round(x - 2), round(y - 2) + dy, 3, 1, R[4]); c.r(round(x - 2), round(y - 1) + dy, 1, 1, R[4])

BEARD = dict(
  short=dict(d=(11, ["...HD..........HD...", "...HHD........HHD...", "...HHHHHHmmHHHHHD...", "....HHHHHHHHHHDD....", ".....DHHHHHHDDD....."]), r=(11, ["......HD............", "......HHD......D....", "......HHHHHHHHm.....", "......DHHHHHHHHD....", ".......DDHHHHDD....."])),
  long=dict(d=(11, ["...HD..........HD...", "...HHHHHhhhHHHHHD...", "...HHHHhHmmHhHHHD...", "...DHHHHHHHHHHHDD...", "....HHHHHHHHHHDD....", "....DHHHHHHHHHD.....", ".....DHHHHHHDD......", "......DDHHDD........"]), r=(11, ["......HD............", "......HHHHHhhhHH....", "......HHHHHHHHmH....", "......DHHHHHHHHH....", ".......HHHHHHHHD....", ".......DHHHHHHHD....", "........DHHHHHD.....", ".........DDHD......."])))
HATS = dict(
  hardhat=dict(d=(-1, [".........YY.........", ".......yYYYYo.......", ".....yyYyYYYYYo.....", "....yyYYyYYYYYoo....", "...yyYYYyYYYYYYoo...", "...yYYYYyYYYYYYoo...", "...yYYYYyYYYYYYoo...", ".yyyyyyyyyyyyYYYYoo.", ".ooooooooooooooooOO."]),
               r=(-1, [".........YY.........", "......yyYYYYYo......", "....yyyYYYYYYYYo....", "...yyyYYYYYYYYYYo...", "...yyYYYYYYYYYYYoo..", "..yyYYYYYYYYYYYYYo..", "..yYYYYYYYYYYYYYoo..", "..yYYYYyyyyyyyyyyyyy", "..oooooooooooooooooo"]), u=None),
  brim=dict(d=(-1, [".......yYYYYo.......", ".....yyYYYYYYoo.....", "....yyYYYYYYYYoo....", "....yYYYYYYYYYYo....", "....yYYYYYYYYYYo....", "....bbbbbbbbbbBB....", "yyyyybbbbbbbbbBYYYYo", ".yyyyYYYYYYYYYYYYoo.", "...ooooooooooooOO..."]), r=None, u=None),
  bowler=dict(d=(0, [".......yyYYYo.......", "....yyyYYYYYYYoo....", "...yyYYYYYYYYYYoo...", "...yYYYYYYYYYYYoo...", "...yYYYYYYYYYYYoo...", "...bbbbbbbbbbbbBB...", ".yyyYYYYYYYYYYYYooo.", "..ooooooooooooooOO.."]), r=None, u=None),
  flat=dict(d=(0, [".....yyyyYYYYY......", "...yyyyYYYYYYYYYo...", "..yyyYYYYYYYYYYYoo..", "..yYYYYYYYYYYYYYoo..", "..yYYYYYYYYYYYYYoo..", "...ooooooooooooooo..", "....yyyyYYYYYYYo....", ".....oooooooooo....."]),
            r=(0, ["......yyyyYYYY......", "...yyyyYYYYYYYYYY...", "..yyyYYYYYYYYYYYYo..", "..yYYYYYYYYYYYYYYo..", "..yYYYYYYYYYYYYYYYo.", "..ooooooooooooooooo.", "............yyyYYYYo", ".............ooooooo"]), u=(0, [".....yyyyYYYYY......", "...yyyyYYYYYYYYYo...", "..yyyYYYYYYYYYYYoo..", "..yYYYYYYYYYYYYYoo..", "..yYYYYYYYYYYYYYoo..", "...yYYYYYYYYYYYYo...", "...ooooooooooooooo.."])))
HATS.update(
  beanie=dict(d=(-2, ["........bbB.........", ".......bbbBB........", ".....yyyYYYYYo......", "....yyYYYYYYYYoo....", "...yyYYYYYYYYYYoo...", "...yYYYYYYYYYYYoo...", "..bbbbbbbbbbbbbBBB..", "..bbbbbbbbbbbbbBBB.."]), r=None, u=None),
  cap=dict(d=(0, ["......yyyYYYYo......", "....yyyYYYYYYYoo....", "..yyyYYYYbbYYYYYoo..", "..yYYYYYYbbYYYYYoo..", "...bbbbbbbbbbbbBB...", "...bbbbbbbbbbbbBB...", "....OOOOOOOOOOOO....", ".....OOOOOOOOOO....."]),
           r=(0, ["......yyyYYYYo......", "....yyyYYYYYYYoo....", "..yyyYYYYYYYYYYYoo..", "..yYYYYYYYYYYYYYoo..", "...bbbbbbbbbbbbBB...", "...bbbbbbbbbbbbBB...", "............OOOOOOO.", "..............OOOOO."]),
           u=(0, ["......yyyYYYYo......", "....yyyYYYYYYYoo....", "..yyyYYYYYYYYYYYoo..", "..yYYYYYYYYYYYYYoo..", "...bbbbbbbbbbbbBB...", "...bbbbbbbbbbbbBB..."])),
  kerchief=dict(d=(1, ["......yyyYYYYo......", "....yyyYYYYYYYoo....", "...yyYYYYbYYYYYoo...", "..yyYYbYYYYYYbYYoo..", "..yYYYYYYYYYYYYYoo..", "..yYYooooooooYYYoo..", "..yYo........oYYoo.."]),
                r=(1, ["......yyyYYYYo......", "....yyyYYYYYYYoo....", "...yyYYYYbYYYYYYo...", "..yyYYbYYYYYYbYYYo..", "..yYYYYYYYYYYYYYYo..", "..yYYYYYYYYYooooo...", "..yYYYbYYYYo........", "..yYYYYYYYo.........", ".yyYYYYYYo..........", ".yo.oYYYo..........."]),
                u=(1, ["......yyyYYYYo......", "....yyyYYYYYYYoo....", "...yyYYYYbYYYYYoo...", "..yyYYbYYYYYYbYYoo..", "..yYYYYYYYYYYYYYoo..", "..yYYYYYYbYYYYYYoo..", "..yYYbYYYYYYYbYYoo..", "...yYYYYYYYYYYYoo...", "....yYYYYYYYYYoo....", "......oYYYYYoo......", ".......yYoYo........"])))
BEARD['tash'] = dict(d=(14, ["....HHHHHHHHHHDD....", "....HD..DmmD..DD...."]), r=(14, [".........HHHHHHHD...", ".........HD..DD....."]))
for h in HATS.values():
    for k in 'ru': h[k] = h[k] or h['d']

def ear_ball(c, x, y, R, r=3): c.ball(x, y, r, r, R, False)
def human_head(c, d, blink, L, dy):
    S = L['skin']; H = L.get('hair', WOOD); st = L.get('style', 'short'); k = dict(S=S[4], s=S[3], d=S[2], E=S[4] if blink else INK, e=S[1] if blink else INK, P=(238, 140, 122) if S is SKIN[0] else S[2], m=S[2]); hk = dict(h=H[4], H=H[3], D=H[2])
    if st == 'bun': ear_ball(c, 0, -30 + dy, H, 4)
    if st == 'buns': [ear_ball(c, x, -26 + dy, H, 3.6) for x in ((-7, 7) if d != 'r' else (-5, 4))]
    if st == 'pony' and d == 'r': c.poly([(-7, -24 + dy), (-13, -23 + dy), (-14, -16 + dy), (-11, -11 + dy), (-9, -15 + dy), (-7, -18 + dy)], H[3]); c.poly([(-12, -22 + dy), (-14, -16 + dy), (-11, -11 + dy), (-11, -17 + dy)], H[2]); c.line(-9, -22 + dy, -11, -19 + dy, H[4]); c.r(-8, -23 + dy, 2, 4, L['tie'][3])
    if st == 'curly' and d == 'd': [c.el(x, -17 + dy, 3.4, 5, H[2]) for x in (-7, 7)]
    r, rows = FACE[d]; lay(c, r, rows, k, dy=dy)
    if st == 'curly': curls(c, dy, d, H)
    else: r, rows = HAIR[{'pony': 'sweep', 'bun': 'sweep', 'buns': 'sweep'}.get(st, st)][d]; lay(c, r, rows, hk, dy=dy)
    if st == 'bald' and d != 'u': c.r(-4 if d == 'd' else 0, -24 + dy, 3, 1, S[5])
    if st == 'pony' and d == 'u': c.r(-2, -22 + dy, 4, 2, L['tie'][3]); c.poly([(-3, -20 + dy), (3, -20 + dy), (4, -14 + dy), (1, -8 + dy), (-1, -8 + dy), (-4, -14 + dy)], H[3]); c.line(-2, -19 + dy, -3, -14 + dy, H[4]); c.line(2, -18 + dy, 2, -11 + dy, H[2], 2)
    if st == 'pony' and d == 'd': c.m(7, -22 + dy, ['T..', 'THH', '.HH', '.HD', '.HD', '.D.'], dict(T=L['tie'][3], H=H[3], D=H[2]))
    if L.get('beard') and d != 'u': b, B = L['beard']; r, rows = BEARD[b][d]; lay(c, r, rows, dict(h=B[5], H=B[4] if B is WHITE else B[3], D=B[3] if B is WHITE else B[2], m=S[2]), dy=dy)
    if L.get('glasses') and d != 'u':
        G = L['glasses']; o = [(-6, -20), (1, -20)] if d == 'd' else [(2, -20)]
        for x, y in o: c.r(x, y + dy, 5, 1, G); c.r(x, y + 4 + dy, 5, 1, G); c.r(x - 1 + (d == 'd'), y + 1 + dy, 1, 3, G) if False else None; c.r(x, y + 1 + dy, 1, 3, G); c.r(x + 4, y + 1 + dy, 1, 3, G)
        c.r(-1, -19 + dy, 2, 1, G) if d == 'd' else c.r(-3, -19 + dy, 5, 1, G)
    if L.get('hat'):
        n, Y, Bn = L['hat']; r, rows = HATS[n][d]; lay(c, r, rows, dict(y=Y[4], Y=Y[3], o=Y[2], O=Y[1], b=Bn[3], B=Bn[2]), dy=dy)
        if n == 'hardhat' and d == 'd': c.r(-2, -26 + dy, 4, 3, WHITE[5]); c.r(-2, -24 + dy, 4, 1, WHITE[3])
    if L.get('goggles'):
        y = L.get('gy', -23) + dy; c.r(-8, y + 1, 16, 2, IRON[1]) if not L.get('hat') else None
        for x in ((-6, 1) if d == 'd' else (2,) if d == 'r' else ()): c.r(x, y, 5, 4, GOLD[3]); c.r(x, y, 5, 1, GOLD[4]); c.r(x + 1, y + 1, 3, 2, BLUE[4]); c.p(x + 1, y + 1, BLUE[5])
    if L.get('crown'):
        for i, x in enumerate(range(-7, 8, 3)): q = (WHITE, GOLD, PINK)[i % 3]; y = round(-24 + abs(x + .5) * .22) + dy; c.m(x - 1, y, ['ab', 'bc'], dict(a=q[5], b=q[4], c=q[2])); c.p(x + 1, y + 1, LEAF[3])

def helmet_head(c, d, blink, L, dy):
    """The company helmet."""
    S = SKIN[0]; k = dict(W=WHITE[4], V=WHITE[5], w=WHITE[3], g=WHITE[2], O=RED[4], o=RED[3], T=TEAL[3], t=TEAL[2], H=WOOD[2], h=WOOD[3], S=S[4], s=S[3], E=S[4] if blink else INK, e=S[1] if blink else INK, P=(244, 150, 130), R=RED[3], q=RED[4], i=IRON[2], m=S[2])
    M = dict(d=[".................qR.", ".......WWOoww....RR.", ".....WWWWOowwww..i..", "....WVVWWOowwwwg.i..", "...WVVWWWOowwwwwgi..", "...WVWWTTTTTTwwwgi..", "..WVWWTHHHHHHTwwggt.", "..WWWTHHHhhHHHTwggtt", "..WWWTHSHHSHHSTwggtt", ".TWwTSSSSSSSSSStggtt", ".TWwTSSESSSSESStggtt", ".TWwTSSeSSSSeSStggt.", "..WwwTPSSSSSSPTggg..", "...wwTSSSmmSSsTgg...", "...gwwTTssssTTggg...", "....ggwwTTTTgggg....", "......gggggggg......"],
             r=["......qR............", "......RRWWOowww.....", ".......iWWWOoowww...", "....WWWiWWWWWOowww..", "...WVVWiWWWWWWOoTTT.", "...WVWWiWWWWWWTTHHT.", "..WWWWttttWWWTHHHHHT", "..WWWtTTTTtWWTHHHSST", "..WWWtTTTTtWTHHSSSST", "..WWWtTTTTtwTHSSSESS", "..WwwtTTTTtwTsSSSeSS", "..wwwwttttwwTsSSPSSS", "...wwwwwwwwwwTsSSSmT", "...gwwwwwwwwwwTssST.", "....gggwwwwwwgTTTT..", "......gggggggg......"],
             u=[".Rq.................", ".RR....WWOoww.......", "..i..WWWWOowwww.....", "..i.WVVWWOowwwwg....", "..iWVVWWWOowwwwwg...", "..iWVWWWWOowwwwwg...", ".tWVWWWWWOowwwwwggt.", "ttWWWWWWWOowwwwwggtt", "ttWWWWWWWOowwwwwggtt", "ttWWWWWWWOowwwwwggtt", "ttWwWWWWWOowwwwgggtt", ".tWwwWWWWOowwwwgggt.", "..wwwwwwwOowwwgggg..", "...wwwwwwOowwgggg...", "....gwwwwOowgggg....", "......gggoogggg....."])[d]
    lay(c, 0 if d != 'r' else 0, M, k, dy=dy)

# ---- the rest of the galaxy
def eye1(c, x, y, r, I, blink, S):
    """One big eye."""
    if blink: c.r(round(x - r), round(y), round(2 * r), 1, S[1]); c.r(round(x - r) + 1, round(y) + 1, round(2 * r) - 2, 1, S[2]); return
    c.el(x, y, r, r, WHITE[5]); c.fill(oval(x, y, r, r) & (YY < y - r + 1), WHITE[3]); c.el(x + .4, y + .3, r * .62, r * .66, I[3]); c.r(round(x - .6), round(y - .8), 2, 3, INK); c.p(round(x - 1.6), round(y - 1.6), WHITE[5])
def ooli_head(c, d, blink, L, dy):
    S, F, I = L['skin'], L['feel'], L['iris']; xs = {'d': (-6, 6), 'u': (-6, 6), 'r': (-1, 5)}[d]
    for i, x in enumerate(xs): b = xs[0] / 2 if i == 0 else xs[1] / 2; c.curve([(b, -24 + dy), (b, -28 + dy), (x, -29 + dy)], S[2] if d != 'u' else S[1]); c.ball(x + .5, -30 + dy, 2, 2, F, False); c.p(x - 1, -31 + dy, F[5])
    c.ball(0, -19 + dy, 8, 7.4, S); 
    if d == 'd': eye1(c, 0, -19 + dy, 4.4, I, blink, S); c.r(-1, -13 + dy, 2, 1, S[1]); [c.p(x, y + dy, S[5]) for x, y in ((-7, -17), (6, -21))]
    if d == 'r':
        t = C(); eye1(t, 5.4, -19 + dy, 4, I, blink, S); t.a[:, OX + 8:] = 0; c.put(t); c.r(4, -13 + dy, 2, 1, S[1])
    if d == 'u': c.r(-4, -17 + dy, 2, 1, S[4]); c.r(1, -20 + dy, 2, 1, S[4]); c.r(2, -16 + dy, 2, 1, S[2])
def ghost_head(c, d, blink, L, dy):
    H, E = L['skin'], L['eye']; c.poly([(-3, -26 + dy), (-1, -31 + dy), (3, -32 + dy), (2, -26 + dy)], H[3]); c.line(-2, -27 + dy, 0, -31 + dy, H[4]); c.ball(0, -19 + dy, 8.4, 8, H)
    if d != 'u':
        x = 0 if d == 'd' else 4; w = 5.6 if d == 'd' else 3.8; c.el(x, -17.5 + dy, w + 1, 5.6, H[1]); c.el(x, -17.5 + dy, w, 4.7, INDIGO[0]); c.fill(oval(x, -17.5 + dy, w + 1, 5.6) & ~oval(x, -17 + dy, w + 1, 5.6), H[5])
        for X in ((-4, 2) if d == 'd' else (4,)):
            if blink: c.r(X, -17 + dy, 2, 1, E[3])
            else: c.r(X, -19 + dy, 2, 3, E[4]); c.p(X, -19 + dy, WHITE[5]); c.glowr(X, -19 + dy, 2, 3, E[4])
    else: c.line(0, -25 + dy, 0, -13 + dy, H[2]); c.line(-1, -24 + dy, -1, -14 + dy, H[4])
    if L.get('icy'):
        for i, (x, h) in enumerate(((-7, 4), (-4, 6), (0, 8), (4, 6), (7, 4))): y = round(-25 + abs(x) * .35) + dy; c.poly([(x - 1.6, y + 2), (x, y - h), (x + 1.6, y + 2)], BLUE[4]); c.r(round(x) - 1, y - h // 2, 1, h // 2 + 1, BLUE[5]); c.glow(rect(x - 2, y - h, 4, h + 2), BLUE[4])
def flame_head(c, d, blink, L, dy, t=0):
    S, A, B_ = L['skin'], L['f1'], L['f2']; w = [0, 1, 0, -1][t % 4]
    c.poly([(-8, -18 + dy), (-8, -24 + dy), (-6, -30 + dy), (-4, -26 + dy), (-2 + w, -36 + dy), (3, -28 + dy), (5 + w, -32 + dy), (8, -24 + dy), (8, -18 + dy)], A[3]); c.poly([(4, -20 + dy), (4, -28 + dy), (5 + w, -31 + dy), (8, -24 + dy), (8, -18 + dy)], A[2]); c.poly([(-4, -20 + dy), (-3, -27 + dy), (-1 + w, -32 + dy), (2, -26 + dy), (4, -20 + dy)], B_[4]); c.poly([(-2, -20 + dy), (0, -27 + dy), (2, -20 + dy)], B_[5])
    c.glow(rect(-9, -37 + dy, 18, 16), A[4]); r, rows = FACE['d' if d == 'u' else d]; k = dict(S=S[4], s=S[3], d=S[2], E=S[4] if blink else INK, e=S[2] if blink else INK, P=A[4], m=S[1])
    if d == 'u': k.update(E=S[4], e=S[4], P=S[4], m=S[4])
    lay(c, r + 3, rows[3:], k, dy=dy)
    if d == 'd': lay(c, 6, ["..aa..a.bbbb.a..AA..", "..aA.....bb.....AA..", "...A............A..."], dict(a=A[4], A=A[2], b=B_[4]), dy=dy)
    elif d == 'r': lay(c, 6, ["..aaaaaaaabb.a.AAA..", "..aaaaaaAA......A...", "..aaaaAA............", "...aAA.............."], dict(a=A[3], A=A[2], b=B_[4]), dy=dy)
    else: lay(c, 6, ["..aabbbbaaabbbaaAA..", "..aaabbaaaaabaaaAA..", "..aaaaaAaaaaaaaAAA..", "...aaAaaaaAaaaAAA...", "....aAaaaAAaaAAA....", ".....AA.aA..AA......"], dict(a=A[3], A=A[2], b=B_[4]), dy=dy)
def cat_head(c, d, blink, L, dy):
    S = L['skin']
    for x, s in (((-6, -1), (6, 1)) if d != 'r' else ((-3, -1), (4, 1))):
        c.poly([(x - 3.4, -22 + dy), (x + s * 1.5, -32 + dy), (x + 3.4, -22 + dy)], S[3 if s < 0 else 2])
        if d != 'u': c.poly([(x - 1.6, -23 + dy), (x + s, -29 + dy), (x + 1.8, -23 + dy)], PINK[3])
    c.ball(0, -19 + dy, 8.2, 7.2, S)
    if d == 'u': c.r(-1, -25 + dy, 2, 4, S[2]); return
    for x in ((-5, 2) if d == 'd' else (3,)):
        if blink: c.r(x, -18 + dy, 3, 1, S[1])
        else: c.r(x, -20 + dy, 3, 3, GOLD[4]); c.r(x + 1, -20 + dy, 1, 3, INK); c.glowr(x, -20 + dy, 3, 3, GOLD[4])
    if d == 'd': c.r(-1, -16 + dy, 2, 1, PINK[4]); c.r(-2, -15 + dy, 1, 1, S[1]); c.r(1, -15 + dy, 1, 1, S[1]); [c.r(x, -24 + dy, 1, 3, GOLD[3]) for x in (-1, 0)]; [c.r(x, -16 + dy, 3, 1, S[5]) for x in (-9, 6)]
    else: c.r(7, -17 + dy, 2, 1, PINK[4]); c.r(3, -15 + dy, 4, 1, S[1]); c.r(-1, -16 + dy, 3, 1, S[5])
def horned_head(c, d, blink, L, dy):
    S, Hn, E = L['skin'], L.get('horn', CREAM), L.get('eye', GOLD)
    for s in ((-1, 1) if d != 'r' else (1,)):
        o = C(); q = 0 if d != 'r' else -8; o.curve([(s * 5 + q, -22 + dy), (s * 10 + q, -23 + dy), (s * 9 + q, -29 + dy)], Hn[4 if s < 0 else 3], 3); o.r(round(s * 9 + q) - (s > 0), -31 + dy, 2, 2, Hn[5]); o.r(round(s * 8 + q) - 1, -24 + dy, 3, 1, Hn[2]); over(c, o) if d != 'u' else c.put(o)
    c.ball(0, -19 + dy, 8.2, 7.2, S)
    if d == 'r': c.curve([(1, -23 + dy), (-3, -28 + dy), (2, -31 + dy)], Hn[4], 3); c.p(2, -32 + dy, Hn[5])
    if d == 'u': return
    for i, x in enumerate((-5, 2) if d == 'd' else (3,)):
        if blink: c.r(x, -18 + dy, 3, 1, S[1])
        else: c.r(x, -20 + dy, 3, 3, E[4]); c.r(x + (1 if i or d == 'r' else 1), -20 + dy, 1, 3, INK)
        c.line(x - (0 if i else 1), -22 + dy + (i if d == 'd' else 0), x + 3, -21 + dy - (i if d == 'd' else -1) , S[1])
    c.r(-2 if d == 'd' else 4, -15 + dy, 4, 1, S[1]); c.p(-3 if d == 'd' else 3, -14 + dy, WHITE[5]); c.p(2 if d == 'd' else 7, -14 + dy, WHITE[5])
def gem_head(c, d, blink, L, dy):
    S = L['skin']; 
    for x, h, w in ((-8, 4, 1.8), (8, 4, 1.8), (-4.5, 7, 2), (4.5, 7, 2), (0, 10, 2.4)): c.poly([(x - w, -22 + dy), (x - w + .6, -22 - h + 2 + dy), (x, -23 - h + dy), (x + w, -22 - h + 3 + dy), (x + w, -22 + dy)], S[3]); c.line(x - w + 1, -22 - h + 2 + dy, x - w + 1, -23 + dy, S[5]); c.line(x + w - 1, -21 - h + 2 + dy, x + w - 1, -23 + dy, S[2])
    c.poly([(-8, -17 + dy), (-7, -23 + dy), (-3, -26 + dy), (4, -26 + dy), (8, -22 + dy), (8, -16 + dy), (4, -12 + dy), (-4, -12 + dy)], S[3]); c.poly([(-7, -23 + dy), (-3, -26 + dy), (4, -26 + dy), (0, -23 + dy), (-4, -20 + dy)], S[4]); c.poly([(4, -26 + dy), (8, -22 + dy), (8, -16 + dy), (4, -12 + dy), (6, -19 + dy)], S[2]); c.r(-5, -24 + dy, 3, 1, S[5]); c.glow(rect(-9, -35 + dy, 18, 24), S[3])
    if d != 'u':
        for x in ((-4, 3) if d == 'd' else (5,)): c.r(x, (-18 if blink else -19) + dy, 1, 1 if blink else 3, S[1] if blink else INK); (c.p(x - 1, -19 + dy, S[5]) if not blink else 0)
        c.r(-1 if d == 'd' else 5, -14 + dy, 2, 1, S[1])
def fish_head(c, d, blink, L, dy):
    S = L['skin']
    for s in ((-1, 1) if d != 'r' else (-1,)):
        x = s * 10.5 if d != 'r' else -6; o = C(); o.ball(x, -21 + dy, 4.6, 5.4, S, False)
        if d != 'u': o.el(x + (.3 if s < 0 else -.3), -20.5 + dy, 2.7, 3.6, PINK[3]); o.el(x + .8, -20 + dy, 1.8, 2.8, PINK[4])
        c.put(o)
    c.ball(0, -18.5 + dy, 8.2, 7.2, S)
    if d == 'r': o = C(); o.ball(-4, -21 + dy, 4, 5, S, False); o.el(-4, -20.5 + dy, 2.2, 3.2, PINK[3]); over(c, o)
    if d == 'u': return
    for x in ((-5, 3) if d == 'd' else (4,)):
        if blink: c.r(x, -17 + dy, 2, 1, S[1])
        else: c.r(x, -20 + dy, 2, 4, INK); c.p(x, -20 + dy, WHITE[5])
    c.r(-1 if d == 'd' else 5, -14 + dy, 2, 1, S[1]); c.p(-6 if d == 'd' else 2, -15 + dy, S[5])
def robot_head(c, d, blink, L, dy):
    c.r(-1, -30 + dy, 2, 4, IRON[3]); c.ball(0, -31 + dy, 2, 2, RED, False); c.glowr(-2, -33 + dy, 4, 4, RED[4]); c.r(-8, -25 + dy, 16, 12, WHITE[3]); c.r(-7, -26 + dy, 14, 1, WHITE[4]); c.r(-7, -13 + dy, 14, 1, WHITE[2]); c.r(-8, -25 + dy, 14, 2, WHITE[5]); c.r(6, -24 + dy, 2, 11, WHITE[2])
    if d != 'r': c.r(-10, -21 + dy, 2, 5, ORANGE[3]); c.r(8, -21 + dy, 2, 5, ORANGE[2]); c.r(-10, -21 + dy, 2, 1, ORANGE[4])
    if d == 'u': [c.r(-4, y + dy, 8, 1, WHITE[2]) for y in (-20, -18, -16)]; return
    x, w = (-6, 11) if d == 'd' else (1, 7); c.r(x, -22 + dy, w, 7, INDIGO[0]); c.r(x, -22 + dy, w, 1, INDIGO[1])
    for X in ((-4, 2) if d == 'd' else (4,)): c.r(X, (-18 if blink else -20) + dy, 2, 1 if blink else 3, BLUE[4]); c.glowr(X, -20 + dy, 2, 3, BLUE[4]); (c.p(X, -20 + dy, BLUE[5]) if not blink else 0)
    c.r(-1 if d == 'd' else 5, -16 + dy, 2, 1, BLUE[3])
    if d == 'r': c.ball(-3, -18.5 + dy, 3, 3, ORANGE, False); c.r(-4, -19 + dy, 2, 2, ORANGE[1])
def overlord_head(c, d, blink, L, dy):
    H = L['top']; c.poly([(-13, -20 + dy), (-10, -33 + dy), (0, -37 + dy), (10, -33 + dy), (13, -20 + dy), (9, -14 + dy), (-9, -14 + dy)], H[2]); c.ball(0, -25 + dy, 12, 11, H, False); c.line(-8, -33 + dy, -11, -23 + dy, H[4])
    if d != 'u':
        x = 0 if d == 'd' else 5; w = 8 if d == 'd' else 5.6; c.el(x, -23 + dy, w, 6.4, PINK[1]); c.el(x, -23 + dy, w - 1, 5.6, IRON[0])
        for i, X in enumerate((-6, 2) if d == 'd' else (4,)):
            if blink: c.r(X, -22 + dy, 4, 1, PINK[2])
            else: c.m(X, -25 + dy, ['a...', 'abb.', '.bbb'] if i == 0 and d == 'd' else ['...a', '.bba', 'bbb.'], dict(a=PINK[4], b=PINK[3])); c.glowr(X, -25 + dy, 4, 3, (255, 107, 214))
    c.r(-11, -33 + dy, 22, 4, GOLD[3]); c.r(-11, -33 + dy, 22, 1, GOLD[4]); c.r(-11, -30 + dy, 22, 1, GOLD[1]); c.r(8, -32 + dy, 3, 2, GOLD[2])
    for x, h in ((-10, 5), (-5, 7), (0, 10), (5, 7), (9, 5)): c.poly([(x - 2.5, -32 + dy), (x, -33 - h + dy), (x + 2.5, -32 + dy)], GOLD[3]); c.line(x - 1, -33 + dy, x, -33 - h + 1 + dy, GOLD[5]); c.r(x - 1, -34 - h + dy, 2, 2, PINK[4] if x == 0 else PURPLE[4])
    c.r(-2, -32 + dy, 4, 3, PINK[3]); c.p(-1, -32 + dy, PINK[5])

# ---------------------------------------------------------------- bodies
SWING = [0, 1, 2, 1, 0, -1, -2, -1]
def sleeve(o, pts, R, G):
    """An arm: sleeve, then hand (or glove)."""
    (a, b), (e, f) = pts; n = 6
    for i in range(n + 1): x, y = a + (e - a) * i / n, b + (f - b) * i / n; q = i > n - 2; K = G if q else R; X = round(x) - 1; Y = round(y); cut = i in (0, n); L_ = X + (cut and a < 0); o.r(L_, Y + (i == 0), 3 - cut, 2 - (i == 0), K[3]); o.r(L_, Y + (i == 0), 1, 2 - (i == 0), K[4])
def body(c, d, f, L, dy, t):
    """d: which way (d, u, r). f: step 0-7, or None when standing."""
    T = L['top']; P = L.get('legs', SLATE); Sh = L.get('shoes', WOOD); G = L.get('gloves', L['skin']); w = 1 if L.get('wide') else 0; s = 0 if f is None else SWING[f]; robe = L.get('robe'); X = L.get('extras', {}); TR = L.get('trim', GOLD); LG = L['skin'] if L.get('bare') else P
    lift = (lambda k: 0) if f is None else (lambda k: max(0, [0, 1, 2, 1, 0, 0, 0, 0][(f + k) % 8]))
    if X.get('cape') and d == 'd': c.poly([(-8 - w, -11 + dy), (8 + w, -11 + dy), (9 + w, -2), (-9 - w, -2)], X['cape'][2]); c.r(-9 - w, -4, 2, 2, X['cape'][3])
    if X.get('pack') and d == 'd': c.r(-7, -13 + dy, 14, 4, X['pack'][2])
    # legs
    if robe != 'floor':
        if d != 'r':
            for k, x in ((0, -4 - w), (4, 1)):
                l = lift(k); c.r(x, -5 - l, 3 + w, 4, LG[3]); c.r(x + 2 + w, -5 - l, 1, 4, LG[2]); c.r(x - (k == 0), -2 - l, 4 + w, 2, Sh[3]); c.r(x - (k == 0), -2 - l, 2, 1, Sh[4]); c.r(x - (k == 0), -1 - l, 4 + w, 1, Sh[2])
            c.r(-4 - w, -5 + dy, 8 + 2 * w, 1, LG[2])
        else:
            for k, x0 in ((4, -1), (0, -1)):
                q = 0 if f is None else [3, 1, 0, -2, -4, -2, 0, 2][(f + k) % 8]; l = 0 if f is None else [0, 0, 0, 0, 0, 1, 2, 1][(f + k) % 8]; b = 3 if k == 0 else 2
                if f is None: q = 1 if k else 0
                for j in range(4): X_ = x0 - 1 + round(q * j / 3); c.r(X_, -5 + j - (l if j > 1 else 0), 4, 1, LG[b]); c.p(X_, -5 + j - (l if j > 1 else 0), LG[b + 1])
                c.r(x0 - 1 + q, -2 - l, 5, 2, Sh[b]); c.r(x0 - 1 + q, -2 - l, 3, 1, Sh[b + 1]); c.r(x0 - 1 + q, -1 - l, 5, 1, Sh[b - 1])
    hw = 5 + w if d != 'r' else 4 + w; y0 = -13 + dy
    # far arm
    if d == 'r' and robe != 'floor' and not X.get('cape') and not L.get('noarms'): o = C(); sleeve(o, ((1, -11 + dy), (1 + s * 2, -7 + dy)), [T[0], T[0], T[1], T[2], T[2], T[3]], [G[0], G[1], G[1], G[2], G[2], G[3]]); c.put(o)
    # torso, robe or skirt
    def cloth(x, y, wd, R=T): c.r(x, y, wd, 1, R[3]); c.r(x, y, max(1, wd // 5), 1, R[4]); c.r(x + wd - max(2, wd // 5), y, max(2, wd // 5), 1, R[2])
    bot = -5 + dy if not (robe or L.get('skirt')) else -3 if L.get('skirt') else -2 if robe != 'floor' else -1
    for y in range(y0, bot + 1):
        u = (y - y0) / max(1, bot - y0); q = hw - (1 if y == y0 else 0)
        if robe or L.get('skirt'): q = hw - (y == y0) + (round(u * 3.4 - 1) if u > .3 else 0)
        sw = round(s * .5 * u) if (robe or L.get('skirt')) else 0; cloth(-q + sw, y, 2 * q, L['skirt'] if L.get('skirt') and u > .5 else T)
    if robe or L.get('skirt'):
        q = hw + 2; sw = round(s * .5); K = L['skirt'] if L.get('skirt') else TR; c.r(-q + sw, bot, 2 * q, 1, K[3] if robe else K[2]); c.r(-q + sw, bot, 3, 1, K[4]) if robe else None
        for x in (-3, 2): c.line(x + sw, bot - 3, x + sw - (x < 0), bot - 1, T[2] if robe else K[2])
        if robe == 'floor':
            for x in range(-q + sw, q + sw): 
                if (x + t) % 4 == 0: c.a[bot + OY, x + OX] = 0
    else: c.r(-hw, bot, 2 * hw, 1, P[1]) if not X.get('apron') else None
    front, side, back = d == 'd', d == 'r', d == 'u'
    if X.get('stripes'): [cloth(-hw, y, 2 * hw, X['stripes']) for y in range(y0 + 2, bot, 2)]
    if X.get('bib'):
        K = X['bib']; x, wd = (-3, 6) if not side else (0, 4); c.r(x, y0 + 3, wd, bot - y0 - 2, K[3]); c.r(x, y0 + 3, wd, 1, K[4]); [c.r(q, y0, 1, 3, K[2]) for q in ((x, x + wd - 1) if not side else (1,))]; c.r(-hw, bot, 2 * hw, 1, K[2]); (c.p(x, y0 + 3, GOLD[4]), c.p(x + wd - 1, y0 + 3, GOLD[4])) if front else None
    if X.get('coat') and not back: K = X['coat']; x = (-2, 4) if front else (1, 3); [cloth(-hw, y, x[0] + hw, K) or (cloth(x[0] + x[1], y, hw - x[0] - x[1], K) if front or True else 0) for y in range(y0 + 1, bot + 2)]; c.r(x[0] - 1, y0 + 1, 1, bot - y0, K[2])
    if X.get('coat') and back: [cloth(-hw, y, 2 * hw, X['coat']) for y in range(y0 + 1, bot + 2)]; c.line(0, bot - 2, 0, bot + 1, X['coat'][1])
    if X.get('apron') and not back:
        K = X['apron']; x, wd = (-3, 6) if front else (0, 4); c.r(x, y0 + 2, wd, bot - y0 - 1, K[4]); c.r(x + wd - 1, y0 + 2, 1, bot - y0 - 1, K[3]); c.r(x, bot - 2, wd, 1, K[2]) if front else None
    if X.get('apron') and back: c.r(-hw, bot - 2, 2 * hw, 1, X['apron'][4]); c.m(-2, bot - 2, ['a.a', '.a.', 'a.a'], dict(a=X['apron'][5]))
    if X.get('buttons') and front: [c.p(0, y, X['buttons'][5]) for y in (y0 + 4, y0 + 6)]
    if X.get('lace'): K = X['lace']; [c.p(x, y, K[4 + (x < 2)]) for y in range(y0 + 1, bot, 2) for x in range(-hw + 1, hw - 1, 3) if (x + y) % 2]; [c.p(x + round(s * .5), bot, K[5]) for x in range(-hw - 2, hw + 2, 2)]
    if X.get('belt'): c.r(-hw, bot, 2 * hw, 1, X['belt'][1]); c.r(-1 if front else 1, bot, 2, 1, GOLD[4]) if not back else None
    if X.get('collar'): K = X['collar']; q = hw - 1; c.r(-q, y0, 2 * q, 1, K[3]); c.r(-q, y0, 3, 1, K[4])
    if X.get('panel') and not back: x = -3 if front else 1; K = X['panel']; c.r(x, y0 + 3, 6 if front else 3, 3, K[2]); c.r(x, y0 + 3, 6 if front else 3, 1, K[3]); c.p(x + 1, y0 + 4, GOLD[4]); c.p(x + (4 if front else 2), y0 + 4, RED[4])
    if X.get('tie') and not back: x = -1 if front else 2; K = X['tie']; c.r(x, y0 + 1, 2, 1, K[4]); c.r(x, y0 + 2, 2, 4, K[3]); c.p(x + 1, y0 + 5, K[2]); (c.p(x - 1, y0, WHITE[5]), c.p(x + 2, y0, WHITE[5]))
    if X.get('strap'): K = X['strap']; c.line(-hw + 1, y0 + 1, hw - 2, bot - 1, K[1 if back else 2]) if not side else c.line(-2, y0 + 1, 1, bot - 1, K[2]); 
    if X.get('medal') and not back: x = -1 if front else 1; K = X['medal']; c.m(x, y0 + 3, ['ab', 'bc'], dict(a=K[5], b=K[4], c=K[2]))
    # near arms
    if L.get('noarms'): pass
    elif d != 'r':
        for sgn, k in ((-1, 0), (1, 4)):
            q = 0 if f is None else [0, 1, 1, 1, 0, -1, -1, -1][(f + k) % 8]; o = C(); x = -7 - w if sgn < 0 else 6 + w; e = x + (sgn if (robe or L.get('skirt')) else 0)
            sleeve(o, ((x, y0 + 1), (e, y0 + 6 + q * (1 if front else -1))), X.get('coat') or T, G); over(c, o)
    if X.get('cape') and d != 'd':
        K = X['cape']; o = C()
        if back: [o.r(-hw - round((y - y0) * .35), y, 2 * hw + 2 * round((y - y0) * .35), 1, K[3]) for y in range(y0, -2)]; [o.r(-hw - round((y - y0) * .35), y, 2, 1, K[4]) for y in range(y0, -2)]; [o.line(x, y0 + 4, x + (x > 0) - (x < 0), -4, K[2]) for x in (-3, 2, 5)]; o.r(-hw - 3, -3, 2 * hw + 6, 1, K[2])
        else: o.poly([(-1, y0), (-4 - w, y0 + 1), (-9 - max(0, s) , -2), (-3, -2), (0, y0 + 4)], K[3]); o.line(-4, y0 + 3, -7, -3, K[2]); o.line(-5, y0 + 2, -9, -3, K[4])
        over(c, o)
    if d == 'r' and not L.get('noarms'): o = C(); sleeve(o, ((-1, y0 + 2), (-1 - s * 2, y0 + 6 - abs(s) // 2)), X.get('coat') or T, G); over(c, o)
    if X.get('pads'):
        K = X['pads']
        for x in ((-7 - w, 6 + w) if d != 'r' else (-1,)): o = C(); o.ball(x + .5, y0 + 1.5, 3, 2.2, K, False); over(c, o)
    if X.get('strap') and d != 'u': K = X['strap']; o = C(); o.r(4 if front else -3, bot - 2, 4, 4, K[3]); o.r(4 if front else -3, bot - 2, 4, 1, K[4]); over(c, o)
    if X.get('pack') and d != 'd':
        K = X['pack']; o = C()
        if back: o.r(-4, y0 + 1, 8, 8, K[3]); o.r(-4, y0 + 1, 8, 1, K[5]); o.r(-4, y0 + 2, 1, 7, K[4]); o.r(3, y0 + 2, 1, 7, K[2]); o.r(-2, y0 + 5, 4, 2, K[2])
        else: o.r(-7, y0 + 1, 4, 8, K[3]); o.r(-7, y0 + 1, 4, 1, K[5]); o.r(-7, y0 + 7, 4, 2, K[2])
        over(c, o)
    if X.get('scarf'):
        K = X['scarf']; q = hw - 1; o = C(); o.r(-q, y0 - 1, 2 * q, 2, K[3]); o.r(-q, y0 - 1, 3, 1, K[4]); o.r(-q + 1, y0 + 1, 2 * q - 2, 1, K[2])
        if front: o.r(1, y0 + 1, 3, 4, K[3]); o.r(3, y0 + 1, 1, 4, K[2]); o.r(1, y0 + 4, 3, 1, K[4])
        if side: o.poly([(-3, y0), (-8 - abs(s), y0 + 1), (-8 - abs(s), y0 + 4), (-3, y0 + 2)], K[3])
        if back: o.r(-3, y0 + 1, 3, 3, K[3])
        over(c, o)

HEADS = dict(human=human_head, helmet=helmet_head, ooli=ooli_head, ghost=ghost_head, flame=flame_head, cat=cat_head, horned=horned_head, gem=gem_head, fish=fish_head, robot=robot_head)
def parasol(c, d, K, dy):
    """A paper one, open over the shoulder."""
    x, y = {'d': (6, -31), 'u': (-6, -31), 'r': (-6, -31)}[d]; y += dy; m = oval(x, y, 13, 10); c.fill(m, K[4]); c.fill(m & ~sh2(m, -2, -2), K[3]); c.fill(m & (YY < y - 6), K[5])
    for i in range(10): a = i * np.pi / 5 + .3; c.line(x, y, x + np.cos(a) * 12, y + np.sin(a) * 9, K[2])
    c.el(x, y, 2.4, 2, K[1]); c.r(round(x) - 1, round(y) - 1, 2, 1, K[5]); c.line(x, y, x + (2 if d != 'r' else 4), -9 + dy, WOOD[3])
def sh2(m, dx, dy): return np.roll(np.roll(m, dy, 0), dx, 1)
def person(L):
    head = HEADS[L.get('kind', 'human')]; small = L.get('small', 0)
    def fn(c, fr):
        row, i = divmod(fr, 12); d = 'durr'[row]; f = i if i < 8 else None; o = C(); blink = i == 11
        dy = [0, -1, -1, 0, 0, -1, -1, 0][i] if f is not None else (1 if i == 9 else 0)
        if L.get('floaty'): dy = [-1, -2, -2, -1, 0, 0, 0, -1][i] if f is not None else [-1, 0, -1, -1][i - 8]
        if L.get('parasol') and d != 'u': parasol(o, d, L['parasol'], dy)
        if i == 9 and not L.get('floaty'): body(o, d, None, L, 0, i); hd = 1
        else: body(o, d, f, L, dy, i); hd = dy
        a = [o, d, blink, L, hd + small] + ([i] if head is flame_head else [])
        if L.get('hair') and L.get('style') == 'long' and d == 'd': h = C(); lay(h, 13, HAIR['long']['d'][1][11:], dict(h=L['hair'][4], H=L['hair'][3], D=L['hair'][2]), dy=hd); 
        head(*a)
        if L.get('parasol') and d == 'u': p = C(); parasol(p, d, L['parasol'], dy); over(o, p)
        c.put(mirror(o) if row == 2 else o)
    return fn

W5 = WHITE; HAIRS = dict(brown=WOOD, dark=ramp('1c1230', '2a1c38', '3d2838', '573a40', '7d5650', 'a88068'), ginger=RED, auburn=ramp('3c1c34', '622c38', '8f4538', 'b8683f', 'dc9552', 'f8c680'), blond=STRAW, white=[WHITE[1], WHITE[2], WHITE[2], WHITE[4], WHITE[5], WHITE[5]], black=ramp('140e28', '1e1634', '2c2242', '433456', '695a7c', '9c8cac'))
DENIM = ramp('1d2248', '2a3560', '3d4f7c', '56709c', '7e9abc', 'b4cad8')
LOOKS = dict(
  player=dict(kind='helmet', skin=SKIN[0], top=WHITE, legs=WHITE, shoes=ORANGE, gloves=TEAL, extras=dict(collar=TEAL, panel=TEAL, belt=ORANGE, pack=CREAM)),
  playerEarth=dict(skin=SKIN[0], hair=WOOD, style='messy', top=CREAM, legs=INDIGO, shoes=DARKWOOD, extras=dict(coat=TEAL, pack=ORANGE)),
  playerCasual=dict(skin=SKIN[0], hair=WOOD, style='messy', top=WHITE, legs=SLATE, shoes=DARKWOOD, extras=dict(tie=RED, belt=DARKWOOD)),
  foreman=dict(skin=SKIN[2], hair=HAIRS['dark'], style='pony', tie=ORANGE, top=ORANGE, legs=DENIM, shoes=WOOD, gloves=GOLD, hat=('hardhat', GOLD, GOLD), extras=dict(scarf=TEAL, buttons=CREAM, belt=WOOD)),
  irisOffice=dict(skin=SKIN[2], hair=HAIRS['dark'], style='pony', tie=ORANGE, top=GOLD, legs=DENIM, shoes=WOOD, extras=dict(scarf=TEAL, belt=WOOD)),
  villager1=dict(skin=SKIN[0], hair=HAIRS['auburn'], style='short', beard=('short', HAIRS['auburn']), top=RED, legs=DENIM, shoes=WOOD, wide=1, hat=('brim', STRAW, RED), extras=dict(belt=WOOD)),
  villager2=dict(skin=SKIN[2], hair=HAIRS['black'], style='bald', beard=('short', HAIRS['black']), top=SLATE, legs=IRON, shoes=DARKWOOD, gloves=WOOD, wide=1, extras=dict(apron=WOOD)),
  villager3=dict(skin=SKIN[1], hair=HAIRS['dark'], style='curly', top=GREEN, legs=WOOD, shoes=DARKWOOD, hat=('flat', WOOD, WOOD), extras=dict(apron=CREAM)),
  villager4=dict(skin=SKIN[3], hair=HAIRS['black'], style='bun', top=PURPLE, skirt=PURPLE, legs=DARKWOOD, shoes=RED, glasses=GOLD[3], extras=dict(scarf=GOLD)),
  villager5=dict(skin=SKIN[0], hair=RED, style='bob', top=TEAL, skirt=CREAM, bare=1, shoes=INDIGO, extras=dict(strap=WOOD)),
  villager6=dict(skin=SKIN[0], hair=STRAW, style='long', crown=1, top=PINK, skirt=PINK, bare=1, shoes=DARKWOOD),
  elder=dict(skin=SKIN[0], hair=HAIRS['white'], style='bald', beard=('long', WHITE), glasses=IRON[2], top=GREEN, legs=DARKWOOD, shoes=DARKWOOD, extras=dict(scarf=RED)),
  child=dict(skin=SKIN[1], hair=HAIRS['dark'], style='buns', top=GOLD, legs=BLUE, shoes=RED, child=1, extras=dict(pack=RED)),
  fisher1=dict(skin=SKIN[1], hair=HAIRS['white'], style='short', beard=('long', WHITE), hat=('brim', GOLD, GOLD), top=GOLD, legs=GOLD, shoes=IRON, wide=1, extras=dict(buttons=CREAM)),
  fisher2=dict(skin=SKIN[3], hair=HAIRS['black'], style='short', beard=('short', HAIRS['black']), hat=('flat', INDIGO, INDIGO), top=INDIGO, legs=IRON, shoes=DARKWOOD, wide=1, extras=dict(collar=CREAM)),
  fisher3=dict(skin=SKIN[0], hair=RED, style='pony', tie=GOLD, hat=('brim', GOLD, GOLD), top=BLUE, legs=GOLD, shoes=IRON, extras=dict(strap=CREAM)),
  fiddler=dict(skin=SKIN[1], hair=HAIRS['dark'], style='long', hat=('bowler', GREEN, RED), top=RED, legs=WOOD, shoes=DARKWOOD, extras=dict(scarf=GOLD)),
  landlady=dict(skin=SKIN[2], hair=HAIRS['auburn'], style='bun', top=RED, skirt=GREEN, legs=DARKWOOD, shoes=DARKWOOD, wide=1, extras=dict(apron=CREAM)),
  busker=dict(skin=SKIN[2], hair=HAIRS['black'], style='long', hat=('bowler', PURPLE[:3] + [PURPLE[1]] + PURPLE[2:4], GOLD), top=ramp('3c1a3c', '5e2748', '8a3f58', 'b05a68', 'd48a80', 'f0bc9c'), legs=SLATE, shoes=DARKWOOD, extras=dict(scarf=GOLD)),
  robot=dict(kind='robot', skin=WHITE, top=WHITE, legs=METAL, shoes=IRON, gloves=ORANGE, extras=dict(panel=BLUE, belt=METAL)),
  scientist=dict(skin=SKIN[2], hair=HAIRS['black'], style='buns', goggles=1, top=GOLD, legs=SLATE, shoes=IRON, gloves=TEAL, extras=dict(coat=WHITE)),
  commander=dict(skin=SKIN[3], hair=HAIRS['black'], style='short', top=RED, legs=IRON, shoes=IRON, gloves=CREAM, extras=dict(pads=GOLD, medal=GOLD, collar=CREAM, belt=GOLD, pack=RED)),
  prospector=dict(skin=SKIN[0], hair=HAIRS['white'], style='bald', beard=('long', WHITE), hat=('brim', WOOD, GOLD), goggles=1, gy=-27, top=ORANGE, legs=DENIM, shoes=WOOD, wide=1, extras=dict(belt=WOOD)),
  diver=dict(skin=SKIN[0], hair=BLUE, style='pony', tie=WHITE, goggles=1, top=INDIGO, legs=INDIGO, shoes=GOLD, gloves=GOLD, extras=dict(collar=GOLD, belt=GOLD, pack=GOLD)),
  professor=dict(skin=SKIN[0], hair=HAIRS['white'], style='curly', glasses=IRON[2], top=ramp('3c1f44', '5a3158', '80486c', 'a56a84', 'cc98a0', 'eccabc'), legs=WOOD, shoes=DARKWOOD, extras=dict(tie=GOLD, strap=WOOD)),
  keeper=dict(skin=SKIN[1], hair=CREAM, style='bald', beard=('long', [CREAM[1], CREAM[2], CREAM[3], CREAM[4], CREAM[5], CREAM[5]]), top=ORANGE, robe=1, trim=GOLD, shoes=WOOD, extras=dict(medal=GOLD, cape=RED)),
  envoy=dict(kind='ooli', skin=GREEN, iris=ORANGE, feel=GOLD, top=PURPLE, robe=1, trim=GOLD, shoes=GOLD, extras=dict(medal=GOLD, cape=PINK)),
  watcher=dict(kind='ghost', skin=INDIGO, eye=BLUE, icy=1, robe='floor', floaty=1, top=INDIGO, trim=BLUE, extras=dict(medal=BLUE, cape=BLUE[:1] + BLUE[:5])),
  ember=dict(kind='flame', skin=[SKIN[0][1], SKIN[0][2], SKIN[0][3], ramp('ffd49a')[0], ramp('ffe8bc')[0], ramp('fff8e0')[0]], f1=ORANGE, f2=GOLD, top=WHITE, robe=1, trim=GOLD, shoes=GOLD, extras=dict(medal=GOLD, cape=ORANGE)),
  nyx=dict(kind='cat', skin=PURPLE[:3] + [PURPLE[2]] + PURPLE[3:5], top=INDIGO[:1] + INDIGO[:5], robe=1, trim=GOLD, shoes=INDIGO, extras=dict(cape=PURPLE, medal=GOLD)),
  carnelian=dict(kind='horned', skin=RED, eye=GOLD, top=DARKWOOD, legs=IRON, shoes=IRON, gloves=ORANGE, wide=1, extras=dict(pads=ORANGE, scarf=GOLD, belt=GOLD)),
  prasnian=dict(kind='horned', skin=GREEN, horn=GOLD, eye=ORANGE, top=CREAM, robe=1, trim=GOLD, shoes=GOLD, wide=1, extras=dict(pads=GOLD, cape=GREEN[:1] + GREEN[:5], medal=GOLD)),
  hyacinite=dict(kind='gem', skin=INDIGO, top=WHITE, robe=1, trim=INDIGO, shoes=INDIGO, extras=dict(medal=INDIGO)),
  kitrinos=dict(kind='fish', skin=GOLD, top=SLATE[:1] + SLATE[:5], legs=IRON, shoes=IRON, wide=1, extras=dict(tie=GOLD, belt=GOLD)),
  moviton=dict(kind='fish', skin=SLATE, top=PURPLE[:3] + [PURPLE[2]] + PURPLE[3:5], legs=IRON, shoes=IRON, gloves=RED, extras=dict(scarf=RED, strap=WOOD)),
  overlord=dict(kind='overlord', skin=IRON, top=PURPLE))
OOLI = [(GREEN, PINK, ORANGE, CREAM, RED, dict(scarf=CREAM)), (RED[:2] + PINK[2:], TEAL, GOLD, TEAL, BLUE, dict(apron=GOLD)), (PURPLE, GOLD, ORANGE, ORANGE, GREEN, {}), (TEAL, PINK, CREAM, GOLD, PURPLE, dict(scarf=CREAM)), (STRAW, PURPLE, GOLD, RED, TEAL, dict(strap=WOOD)), (PINK, INDIGO, GOLD, TEAL, ORANGE, dict(pads=GOLD, medal=GOLD))]
for i, (sk, tp, tr, fe, ir, ex) in enumerate(OOLI): LOOKS[f'ooliCitizen{i}'] = dict(kind='ooli', skin=sk, top=tp, trim=tr, feel=fe, iris=ir, shoes=tr if tr is not CREAM else WOOD, extras=ex, **(dict(robe=1) if i % 2 == 0 else dict(legs=tp[:1] + tp[:5])))
for i, (h, e, ex) in enumerate([('8fa4e6', BLUE, {}), ('a8b8e0', GOLD, {}), ('c0a8e8', PINK, dict(scarf=PINK)), ('7fb8d8', TEAL, dict(strap=SLATE)), ('96a0c8', BLUE, {}), ('b0c8e8', PURPLE, dict(medal=BLUE))]): LOOKS[f'barnardCitizen{i}'] = dict(kind='ghost', skin=tint(h, (240, 246, 255)), eye=e, robe='floor', floaty=1, top=tint(h, (240, 246, 255)), trim=WHITE, small=1 if i in (1, 4) else 0, extras=ex)
def flesh(h): return tint(h, (255, 252, 236), (120, 60, 90))
for i, (sk, a, b, tp, ex) in enumerate([('ffd9a8', ORANGE, GOLD, WHITE, dict(scarf=ORANGE)), ('ffc8a0', RED, ORANGE, CREAM, {}), ('fbe6b4', GOLD, STRAW, PURPLE[1:] + [PURPLE[5]], dict(medal=GOLD)), ('cfeaf8', BLUE, BLUE, WHITE, dict(apron=GOLD)), ('ffd2cc', PINK, PINK, CREAM, dict(scarf=PINK)), ('e2f6c4', LEAF, LEAF, WHITE, dict(medal=LEAF))]): LOOKS[f'siriusCitizen{i}'] = dict(kind='flame', skin=flesh(sk), f1=a, f2=b, top=tp, robe=1, trim=a, shoes=a, extras=ex)

# Hartley. Everybody here is somebody: nobody shares a look. mood, eyes, lashes: for the portrait
H_ = HAIRS; SK = SKIN; NAVY = INDIGO[:1] + INDIGO[:5]
def folk(n, skin, hair, style, top, legs, mood, eyes, lashes=0, **k): LOOKS['h_' + n] = dict(skin=SK[skin], hair=hair, style=style, top=top, legs=legs, shoes=k.pop('shoes', DARKWOOD), mood=mood, eyes=eyes, lashes=lashes, **k)
folk('tamsyn', 0, H_['auburn'], 'bob', TEAL, DENIM, ('up', 'open'), GREEN, 1, hat=('cap', TEAL, GOLD), extras=dict(collar=CREAM, buttons=GOLD))
folk('kit', 1, H_['dark'], 'messy', PURPLE, SLATE, ('calm', 'smirk'), WOOD, glasses=IRON[2], extras=dict(scarf=ORANGE))
folk('jago', 0, WOOD, 'short', CREAM, WOOD, ('kind', None), BLUE, wide=1, beard=('tash', WOOD), hat=('flat', GREEN, GREEN), extras=dict(bib=WOOD))
folk('trelawney', 0, H_['white'], 'curly', PINK, DARKWOOD, ('up', 'grin'), BLUE, 1, skirt=PURPLE, glasses=GOLD[3], extras=dict(medal=GOLD, collar=WHITE))
folk('hocking', 1, H_['dark'], 'bun', CREAM, DARKWOOD, ('calm', 'smile'), WOOD, 1, skirt=SLATE, glasses=IRON[2], extras=dict(coat=TEAL))
folk('col', 2, H_['black'], 'short', WHITE, DENIM, ('stern', None), WOOD, wide=1, small=1, beard=('short', H_['black']), hat=('beanie', RED, CREAM), extras=dict(stripes=BLUE))
folk('wenna', 2, WOOD, 'long', TEAL, CREAM, ('up', 'grin'), GREEN, 1, hat=('brim', STRAW, TEAL), extras=dict(strap=DARKWOOD))
folk('zeb', 0, H_['white'], 'messy', SLATE, IRON, ('kind', None), SLATE, beard=('long', WHITE), extras=dict(coat=WOOD, scarf=GREEN))
folk('dewi', 1, H_['auburn'], 'short', ORANGE, IRON, ('up', None), GREEN, beard=('short', H_['auburn']), hat=('beanie', GREEN, GREEN))
folk('rosie', 0, STRAW, 'long', PINK, DARKWOOD, ('kind', 'smile'), BLUE, 1, crown=1, skirt=PINK, bare=1)
folk('ash', 3, H_['black'], 'short', RED, SLATE, ('up', 'smile'), WOOD, hat=('cap', RED, GOLD), extras=dict(strap=CREAM, collar=CREAM))
folk('perce', 0, H_['white'], 'bald', CREAM, DENIM, ('up', 'open'), BLUE, goggles=1, gy=-25, beard=('tash', WHITE), extras=dict(bib=DENIM))
folk('pascoe', 0, H_['auburn'], 'curly', LEAF, DARKWOOD, ('calm', 'smile'), GREEN, 1, wide=1, skirt=WOOD, extras=dict(apron=PINK))
folk('hendra', 3, H_['black'], 'bun', BLUE, DARKWOOD, ('kind', 'smile'), WOOD, 1, skirt=BLUE, extras=dict(apron=WHITE, medal=METAL, collar=WHITE))
folk('nance', 0, H_['dark'], 'bald', IRON, IRON, ('stern', None), SLATE, wide=1, glasses=GOLD[3], beard=('tash', H_['dark']), extras=dict(tie=GREEN, medal=GOLD))
folk('morwenna', 1, STRAW, 'pony', GREEN, DENIM, ('kind', 'smile'), BLUE, 1, tie=ORANGE, hat=('beanie', ORANGE, CREAM), extras=dict(strap=WOOD))
folk('bray', 2, H_['white'], 'short', WOOD, DARKWOOD, ('calm', None), WOOD, beard=('short', WHITE), hat=('flat', PURPLE, PURPLE), extras=dict(scarf=GOLD))
folk('hedley', 1, STRAW, 'short', ORANGE, ORANGE, ('kind', 'open'), BLUE, hat=('brim', ORANGE, ORANGE), extras=dict(buttons=CREAM, collar=BLUE))
folk('elowen', 3, H_['dark'], 'curly', GOLD, RED, ('up', 'open'), WOOD, 1, extras=dict(scarf=TEAL))
folk('sorrel', 0, RED, 'pony', LEAF, WOOD, ('up', 'grin'), GREEN, 1, tie=LEAF, glasses=RED[2], extras=dict(pack=ORANGE, belt=WOOD))
folk('clem', 0, STRAW, 'messy', GOLD, GOLD, ('kind', 'smile'), BLUE, beard=('short', STRAW), shoes=IRON, extras=dict(scarf=BLUE, buttons=IRON))
folk('bettrys', 2, H_['dark'], 'sweep', CREAM, DARKWOOD, ('up', 'smirk'), WOOD, 1, skirt=ORANGE, hat=('kerchief', RED, CREAM), extras=dict(apron=ORANGE))
folk('quill', 0, H_['white'], 'bun', INDIGO, DARKWOOD, ('stern', 'smirk'), PURPLE, 1, skirt=INDIGO, glasses=PURPLE[2], extras=dict(scarf=PINK))
folk('tripp', 2, H_['dark'], 'short', NAVY, NAVY, ('stern', None), WOOD, beard=('tash', H_['dark']), hat=('cap', NAVY, METAL), extras=dict(buttons=GOLD, belt=IRON))
folk('sister', 3, H_['black'], 'long', RED, DARKWOOD, ('calm', 'smirk'), WOOD, 1, skirt=RED, extras=dict(medal=WHITE, cape=NAVY))
folk('digory', 1, H_['dark'], 'short', WHITE, DARKWOOD, ('calm', 'smirk'), GREEN, beard=('short', H_['dark']), hat=('kerchief', INDIGO, GOLD), extras=dict(stripes=RED, coat=DARKWOOD))
folk('lowena', 0, WOOD, 'buns', ORANGE, DARKWOOD, ('up', 'open'), GREEN, 1, skirt=GREEN, extras=dict(apron=CREAM, scarf=CREAM))
folk('perran', 3, H_['black'], 'bald', TEAL, IRON, ('calm', None), WOOD, beard=('long', H_['black']), extras=dict(apron=WHITE))
folk('loveday', 3, H_['black'], 'curly', GREEN, DARKWOOD, ('up', 'grin'), WOOD, 1, skirt=PURPLE, glasses=GOLD[3], extras=dict(scarf=PINK))
folk('hicks', 0, RED, 'short', WHITE, NAVY, ('up', None), BLUE, wide=1, beard=('long', RED), hat=('beanie', NAVY, NAVY), extras=dict(stripes=NAVY))
folk('sal', 1, RED, 'sweep', BLUE, IRON, ('stern', 'smirk'), GREEN, 1, hat=('kerchief', BLUE, WHITE), extras=dict(bib=IRON))
folk('bigtom', 2, WOOD, 'bald', RED, DENIM, ('kind', None), WOOD, wide=1, beard=('short', WOOD), extras=dict(bib=DENIM))
folk('flo', 0, H_['white'], 'bob', TEAL, DARKWOOD, ('up', 'smirk'), BLUE, 1, skirt=TEAL, hat=('flat', RED, RED), extras=dict(buttons=CREAM))
folk('cousin', 1, H_['dark'], 'long', LEAF, WOOD, ('calm', 'smirk'), GREEN, hat=('bowler', IRON, ORANGE), extras=dict(coat=SLATE, scarf=ORANGE))
folk('jenna', 0, H_['dark'], 'bob', CREAM, DENIM, ('kind', 'smile'), GREEN, 1, extras=dict(coat=PINK))
LILAC = ramp('3c4478', '5a68a4', '7c8ecb', 'a3b4e6', 'c6d2f4', 'eaf0ff')
folk('tallie', 0, ramp('4e2f22', '7d5232', 'a67646', 'c99a60', 'e4bd80', 'f8deac'), 'long', LILAC, DARKWOOD, ('kind', 'smile'), SLATE, 1, skirt=LILAC, bare=1, child=1, shoes=METAL, parasol=CREAM, extras=dict(lace=WHITE))

PAGE = dict(player='common', foreman='common', playerCasual='rooms', playerEarth='folk', busker='rooms', irisOffice='rooms', robot='camps', scientist='camps', commander='mars', prospector='belt', diver='europa', professor='titan', keeper='sol', envoy='ooli', watcher='barnard', ember='sirius', overlord='core')
def page(n): return PAGE.get(n) or 'folk' if n.startswith('h_') else PAGE.get(n) or ('hartley' if n.startswith('villager') or n in ('elder', 'child', 'landlady', 'fiddler') or n.startswith('fisher') else 'ooli' if n.startswith('ooli') else 'barnard' if n.startswith('barnard') else 'sirius' if n.startswith('sirius') else 'hub')
def squash(fn):
    """A child: the same head on a shorter body."""
    def g(c, fr):
        o = C(); fn(o, fr); a = o.a; top = a[:OY - 10].copy(); legs = a[OY - 6:OY + 4].copy(); c.a[OY - 6:OY + 4] = legs; t = C(); t.a[4:OY - 6] = top[:OY - 10]; c.put(t)
    return g
for n, L in LOOKS.items():
    if n != 'overlord': art('c_' + n, page(n), frames=48, shadow=None)(squash(person(L)) if L.get('child') else person(L))

@art('c_overlord', 'core', frames=48, shadow=None)
def overlord(c, fr):
    row, i = divmod(fr, 12); d = 'durr'[row]; o = C(); T = PURPLE; dy = [0, -1, -1, -2, -2, -1, -1, 0][i] if i < 8 else (-1 if i != 9 else 0); s = SWING[i] if i < 8 else 0; K = PINK[:1] + PINK[:5]
    o.poly([(-10, -17 + dy), (10, -17 + dy), (17 + s, -1), (-17 + s, -1)], K[2]); o.line(-11, -14 + dy, -16 + s, -3, K[4], 2); o.line(9, -14 + dy, 14 + s, -3, K[1], 2)
    if d != 'u':
        o.poly([(-8, -17 + dy), (8, -17 + dy), (11 + s, 0), (-11 + s, 0)], T[1]); o.poly([(-8, -17 + dy), (-4, -17 + dy), (-6 + s, 0), (-11 + s, 0)], T[2]); q = 0 if d == 'd' else 4
        o.line(q - 1, -13 + dy, q - 1 + s, -2, GOLD[3]); o.line(q, -13 + dy, q + s, -2, GOLD[2]); o.m(q - 2, -11 + dy, ['.aa.', 'abbc', '.bc.'], dict(a=PINK[5], b=PINK[3], c=PINK[2])); o.glowr(q - 2, -11 + dy, 4, 3, (255, 107, 214))
    else: [o.line(x, -13 + dy, x * 1.6 + s, -3, K[1]) for x in (-5, 0, 5)]
    o.r(-16 + s, -2, 32, 1, GOLD[3])
    for x in range(-17, 18):
        if (x + i) % 5 == 0: o.a[OY - 1, x + s + OX] = 0
    for x in ((-13, 12) if d != 'r' else (0,)):
        h = C(); h.ball(x, -8 + dy + (s if x < 0 else -s) // 2, 3, 3.4, T[:1] + T[:5], False); over(o, h); h = C(); h.ball(x * .9, -15.5 + dy, 5.4, 3.6, GOLD, False); over(o, h)
    overlord_head(o, d, i == 11, LOOKS['overlord'], dy)
    for k, x in ((0, -19), (4, 18)): y = -26 + round(2 * math.sin((i + k) * .78)); o.m(x - 1, y, ['.a.', 'abc', '.c.'], dict(a=PURPLE[5], b=PURPLE[4], c=PURPLE[2])); o.glowr(x - 1, y, 3, 3, PURPLE[4])
    c.put(mirror(o) if row == 2 else o)

# ---- swinging a pick and an axe
def swing(kind, who='player'):
    def fn(c, fr):
        row, i = divmod(fr, 6); d = 'durr'[row]; L = dict(LOOKS[who], noarms=1); dy = [0, -1, -1, 0, 1, 0][i]; T = L.get('extras', {}).get('coat') or L['top']; G = L.get('gloves') or L['skin']; head = HEADS[L.get('kind', 'human')]
        def tool(t, x, y, a, n=9):
            r = math.radians(a); ux, uy = math.cos(r), math.sin(r); hx, hy = x + ux * n, y + uy * n; vx, vy = -uy, ux
            t.line(x - ux * 3, y - uy * 3, hx, hy, WOOD[3], 2); t.line(x - ux * 3, y - uy * 3, hx, hy, WOOD[4])
            if kind == 'pick':
                for k in range(-7, 8): b = k * k * .085; w = 1 if abs(k) == 7 else 2; t.r(round(hx + vx * k - ux * b), round(hy + vy * k - uy * b), w, w, METAL[4 if k < 0 else 3])
            else:
                q = lambda u, v: (hx + ux * u + vx * v, hy + uy * u + vy * v); t.poly([q(-2, 1), q(-4, 5), q(-4, 7), q(4, 7), q(4, 5), q(2, 1)], METAL[3]); t.poly([q(-4, 5), q(-4, 7), q(4, 7), q(4, 5)], METAL[5])
            t.r(round(hx) - 1, round(hy) - 1, 3, 3, RED[3]); t.r(round(hx) - 1, round(hy) - 1, 2, 1, RED[4])
        o = C(); body(o, d, None, L, dy, 0); t = C(); a = C(); sh = -11 + dy
        if d == 'r':
            h, A = [((6, -9), -48), ((2, -26), -105), ((-3, -27), -140), ((9, -12), -22), ((9, -8), 28), ((8, -8), 22)][i]; head(o, 'r', False, L, dy); tool(t, *h, A); over(o, t); sleeve(a, ((0, sh), h), T, G); over(o, a)
        else:
            up = i in (1, 2); h, A, n = [((2, -8), -38, 9), ((0, -30), -90, 9), ((1, -31), -84, 9), ((0, -10), 88, 5), ((0, -8), 88, 7), ((0, -8), 88, 6)][i]
            tool(t, *h, A, n); arms = [((x, sh), (h[0] + (5 if x > 0 else -5), h[1]) if up else (h[0] + (2 if x > 0 else -2), h[1])) for x in (-7, 6)]
            if up or d == 'u': b = C(); b.put(t); over(b, o); o = b
            if up: [sleeve(a, q, T, G) for q in arms]; over(o, a); head(o, d, False, L, dy); g = C(); [(g.r(x, -32 + dy, 3, 3, G[3]), g.r(x, -32 + dy, 3, 1, G[4])) for x in (-3, 1)]; over(o, g)
            else:
                head(o, d, False, L, dy)
                if d == 'd': over(o, t); [sleeve(a, q, T, G) for q in arms]
                else: [sleeve(a, ((x, sh), (x, -8 + dy)), T, G) for x in (-7, 6)]
                over(o, a)
        c.put(mirror(o) if row == 2 else o)
    return fn
for k in ('pick', 'axe'): art('c_player_' + k, 'common', frames=24, shadow=None)(swing(k)); art('c_playerEarth_' + k, 'folk', frames=24, shadow=None)(swing(k, 'playerEarth'))
for _n, _r in [(n, r) for n, h in HAIR.items() for r in h.values()] + [(n, r) for n, h in {**BEARD, **HATS}.items() for r in h.values()] + [('face', r) for r in FACE.values()]:
    for q in _r[1]: assert len(q) == 20, (_n, q, len(q))
