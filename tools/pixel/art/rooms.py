"""The prologue: a small flat, a tired station and a beige office. Also crates, chests, signs and markers."""
from px import *

BEIGE = ramp('4e3a58', '77627a', 'a18d92', 'c9b7a6', 'e6d8bf', 'fbf3dc')
MAUVE = ramp('44204a', '6c305c', '984c70', 'bd6d84', 'dc969c', 'f6c8ba')
SCREEN = ramp('12203c', '1a3a58', '2a7084', '4cc0b0', '9af0cc', 'e8fff0')
def keyed(R, more=None): d = dict(zip('012345', R)); d.update(more or {}); return d

# ---------------------------------------------------------------- the flat

def nightstand(c):
    c.box(-8, -4, 16, 9, WOOD, 4); c.r(-6, -2, 12, 5, WOOD[2]); c.r(-6, -2, 12, 1, WOOD[1]); c.r(-6, 2, 12, 1, WOOD[4]); c.r(-1, 0, 2, 1, GOLD[4]); c.r(-7, 4, 2, 1, WOOD[1]); c.r(5, 4, 2, 1, WOOD[1])
CLOCK = [' gg    gg ', 'gGg    gGg', 'gg rrrr gg', '  rrwwrr  ', ' rrwwwwrr ', ' rwwkwwwR ', ' rwwkkkwR ', ' rrwwwwRR ', '  rrwwRR  ', '  RRRRRR  ', '  k    k  ']
CKEY = {'g': GOLD[3], 'G': GOLD[5], 'r': RED[3], 'R': RED[2], 'w': WHITE[5], 'k': INK}
@art('alarmOff', 'rooms')
def alarm_off(c): nightstand(c); c.m(-5, -15, CLOCK, CKEY)
@art('alarm', 'rooms', frames=6)
def alarm(c, f):
    nightstand(c); d = (-1, 1, 0, 1, -1, 0)[f]; c.m(-5 + d, -15 - f % 2, CLOCK, CKEY); k = f % 3
    for s in (-1, 1):
        for i in range(2):
            x = s * (8 + i * 2 + k % 2) + (0 if s > 0 else -1); c.r(x, -11 - i, 1, 3 + 2 * i, GOLD[5 if i == k % 2 else 4])

def bed(c, asleep=False):
    # headboard, mattress, footboard
    c.box(-12, -42, 24, 8, WOOD, 4); [c.r(x, -45, 3, 11, WOOD[2]) for x in (-12, 9)]; [(c.r(x, -46, 3, 1, WOOD[5]), c.r(x, -45, 1, 11, WOOD[4])) for x in (-12, 9)]; c.r(-8, -40, 16, 1, WOOD[1])
    c.r(-11, -34, 22, 40, BEIGE[4]); c.r(-11, -34, 1, 40, BEIGE[5]); c.r(9, -34, 2, 40, BEIGE[2])
    c.poly([(-9, -35), (8, -36), (10, -33), (9, -25), (-8, -24), (-10, -27)], WHITE[4]); c.r(-8, -34, 13, 1, WHITE[5]); c.r(-8, -26, 16, 1, WHITE[2]); c.r(7, -33, 2, 7, WHITE[3]); c.line(-5, -30, -2, -31, WHITE[3])
    # the quilt: patched more than once
    c.r(-12, -22, 24, 26, BLUE[2]); c.r(-12, -22, 2, 26, BLUE[3]); c.r(9, -22, 3, 26, BLUE[1])
    for j in range(3):
        for i in range(3):
            x, y = -10 + i * 7, -17 + j * 7; k = (i + j) % 2; c.r(x, y, 6, 6, BLUE[3 if k else 2]); c.r(x, y, 6, 1, BLUE[4 if k else 3]); c.r(x, y + 6, 6, 1, BLUE[1])
    c.r(-3, -10, 6, 6, RED[3]); c.r(-3, -10, 6, 1, RED[4]); c.r(-1, -8, 2, 2, GOLD[4]); c.r(4, -3, 6, 6, STRAW[3]); c.r(4, -3, 6, 1, STRAW[4])
    c.r(-12, -23, 24, 5, CREAM[4]); c.r(-12, -23, 24, 1, CREAM[5]); c.r(-12, -19, 24, 1, CREAM[2]); c.r(9, -22, 3, 3, CREAM[3])
    if asleep:
        c.m(-6, -42, ['   hh h h    ', '  hhhhhhhh   ', ' hhHHhhhhhh  ', ' hHHhhhhhhd  ', 'hhhhhhhhhhhd ', 'hhhshhsshhhd ', 'hhssssssshhd ', ' hssssssssd  ', ' skkssskkst  ', ' ssssssssst  ', ' spssssspst  ', '  sssmmsst   ', '   sssstt    '], {'h': WOOD[2], 'H': WOOD[4], 'd': WOOD[1], 's': SKIN[0][4], 't': SKIN[0][3], 'k': SKIN[0][0], 'p': (246, 160, 140), 'm': SKIN[0][2]})
        c.r(-7, -28, 13, 5, INDIGO[4]); c.r(-7, -28, 13, 1, INDIGO[5]); c.r(4, -28, 2, 5, INDIGO[3]); c.r(-12, -23, 24, 1, CREAM[5]); c.m(-10, -24, [' ss', 'sss', 'stt'], {'s': SKIN[0][4], 't': SKIN[0][3]}); c.m(7, -24, ['ss ', 'sst', 'stt'], {'s': SKIN[0][4], 't': SKIN[0][3]})
        for y in range(-18, 3): w = 8 if y < -10 else 7 if y < -3 else 6; c.dim(rect(-w, y, 2, 1), .75, (190, 225, 255)); c.dim(rect(w - 2, y, 3, 1), .72)
    c.box(-12, 4, 24, 7, WOOD, 3); [(c.r(x, 0, 3, 11, WOOD[2]), c.r(x, 0, 3, 1, WOOD[5]), c.r(x, 1, 1, 10, WOOD[4])) for x in (-12, 9)]; c.r(-7, 6, 14, 1, WOOD[1])
art('bedBlue', 'rooms')(lambda c: bed(c)); art('bedAsleep', 'rooms')(lambda c: bed(c, True))

@art('nBookshelf', 'rooms')
def bookshelf(c):
    c.box(-11, -25, 22, 27, DARKWOOD, 3); r = random.Random(4); cols = [RED, TEAL, GOLD, INDIGO, CREAM, GREEN, PINK]
    for j in range(3):
        y = -23 + j * 8; c.r(-9, y, 18, 7, DARKWOOD[0]); x = -9
        while x < 8:
            w = r.choice([2, 2, 3]); w = min(w, 9 - x); h = r.choice([4, 5, 6, 6]); q = r.choice(cols)
            if j == 1 and 0 <= x < 4: x += 2; continue
            c.r(x, y + 7 - h, w, h, q[3]); c.r(x, y + 7 - h, 1, h, q[4]); c.r(x, y + 8 - h + h // 2, w, 1, q[2] if h < 6 else q[5]); x += w
        c.r(-9, y + 7, 18, 1, DARKWOOD[4])
    c.m(0, -12, ['b  ', 'bb ', 'cbb'], {'b': GREEN[4], 'c': ORANGE[3]})
    # a globe and a heap of magazines on top
    c.ball(5.5, -31, 3.5, 3.5, BLUE, False); c.m(4, -33, ['aa', ' a'], {'a': GREEN[3]}); c.r(4, -28, 3, 1, GOLD[2]); c.r(-9, -29, 9, 2, RED[3]); c.r(-9, -29, 9, 1, RED[4]); c.r(-8, -31, 8, 2, CREAM[4]); c.r(-8, -30, 8, 1, CREAM[2])

@art('fridge', 'rooms')
def fridge(c):
    R = ramp('3c4664', '5f7484', '93aca8', 'c0d4c4', 'e2ecd8', 'fbfff0'); c.box(-10, -28, 20, 32, R, 3); c.r(-10, -17, 20, 1, R[1]); c.r(-10, -16, 20, 1, R[5]); c.r(-8, -25, 1, 6, METAL[1]); c.r(-7, -25, 1, 6, METAL[4]); c.r(-8, -14, 1, 8, METAL[1]); c.r(-7, -14, 1, 8, METAL[4])
    c.r(-2, -14, 6, 7, CREAM[5]); c.r(-2, -7, 6, 1, CREAM[2]); c.m(-1, -12, [' a ', 'aba', 'c c'], {'a': RED[3], 'b': BLUE[3], 'c': GOLD[2]}); c.r(0, -15, 2, 2, GOLD[3]); c.r(5, -23, 2, 2, PINK[3]); c.r(1, -24, 2, 2, TEAL[3]); c.r(-10, 3, 20, 1, R[0]); c.r(-3, 1, 6, 1, R[2])

def counter(c, dirty):
    c.box(-24, -11, 48, 17, BEIGE, 0, 3)
    for i in range(4): x = -23 + i * 12; c.r(x, -8, 10, 12, BEIGE[4]); c.r(x, -8, 10, 1, BEIGE[5]); c.r(x + 9, -8, 1, 12, BEIGE[2]); c.r(x, 3, 10, 1, BEIGE[2]); c.r(x + (8 if i % 2 == 0 else 1), -4, 1, 3, METAL[1])
    c.r(-24, 4, 48, 2, BEIGE[0]); c.r(-24, -19, 48, 8, SLATE[4]); c.r(-24, -19, 48, 1, SLATE[5]); c.r(-24, -12, 48, 2, SLATE[2])
    c.r(1, -18, 18, 6, METAL[1]); c.r(2, -17, 16, 5, METAL[2]); c.r(2, -13, 16, 1, METAL[4]); c.r(1, -18, 18, 1, METAL[3])
    c.curve([(10, -18), (10, -26), (6, -22)], METAL[4], 1); c.r(9, -23, 2, 5, METAL[3]); c.r(12, -20, 2, 2, RED[3]); c.p(6, -20, BLUE[4])
    if dirty:
        for i, (y, d, R) in enumerate(((-13, 0, CREAM), (-15, 1, BLUE), (-17, -1, CREAM), (-19, 1, PINK), (-21, 0, CREAM))): c.r(-20 + d, y, 11, 2, R[4]); c.r(-20 + d, y, 11, 1, R[5]); c.r(-18 + d, y + 1, 9, 1, R[2])
        c.r(-18, -22, 6, 1, ORANGE[2]); c.p(-16, -23, ORANGE[3])
        for x, R in ((-7, TEAL), (-23, RED)): c.r(x, -16, 4, 5, R[3]); c.r(x, -16, 4, 1, R[1]); c.r(x, -15, 1, 4, R[4]); c.p(x + 4, -14, R[2])
        c.r(5, -17, 8, 3, CREAM[4]); c.r(5, -17, 8, 1, CREAM[5]); c.r(6, -15, 8, 2, CREAM[3]); c.r(14, -16, 2, 1, METAL[5])
    else:
        c.r(-22, -14, 15, 3, TEAL[2]); c.r(-22, -14, 15, 1, TEAL[4]); [(c.el(x, -17, 1.6, 4, CREAM[4]), c.r(x - 1, -20, 1, 5, CREAM[5])) for x in (-19, -16, -13, -10)]; c.r(-4, -16, 4, 5, ORANGE[3]); c.r(-4, -16, 4, 1, ORANGE[5]); c.p(16, -20, WHITE[5]); c.p(17, -21, WHITE[5])
art('sink', 'rooms')(lambda c: counter(c, True)); art('sinkClean', 'rooms')(lambda c: counter(c, False))

@art('plantSad', 'rooms')
def plant_sad(c):
    R = ramp('4a3038', '6e5436', '97803e', 'b8a450', 'd6c878', 'eee4a8'); pot(c, 0)
    for pts, k in (((-1, -4), (-4, -15), (-11, -4)), 3), (((1, -4), (5, -16), (11, -3)), 2), (((0, -4), (-1, -16), (-6, -10)), 4), (((0, -4), (2, -14), (7, -8)), 3): c.curve(pts, R[k], 2); x, y = pts[2]; c.m(round(x) - 1, round(y), ['bb ', 'abb', ' b '], {'a': R[k + 1], 'b': R[k - 1]})
    c.m(-11, 2, ['ab ', ' b '], {'a': R[4], 'b': R[2]}); c.m(8, 3, ['ab'], {'a': R[3], 'b': R[2]})
def pot(c, x, R=ORANGE, w=5):
    for j in range(8): q = w - j // 3; c.r(x - q, -4 + j, 2 * q, 1, R[2]); c.r(x - q, -4 + j, 2, 1, R[4]); c.r(x + q - 2, -4 + j, 2, 1, R[1])
    c.r(x - w - 1, -5, 2 * w + 2, 2, R[3]); c.r(x - w - 1, -5, 2 * w + 2, 1, R[5]); c.r(x - w + 1, -5, 2 * w - 2, 1, DARKWOOD[1])
@art('nPlant', 'rooms')
def plant(c):
    pot(c, 0)
    for x, y, m, k in ((-7, -15, -6, 2), (8, -14, 6, 2), (-5, -20, -4, 3), (5, -20, 4, 3), (0, -22, 0, 4), (-8, -9, -5, 3), (9, -8, 5, 2)):
        n = (-y - 4); [c.r(round(x * (i / n) + m * (i / n) * (1 - i / n) * .5) - (1 if .25 < i / n < .8 else 0), -5 - i, 3 if .25 < i / n < .8 else 1, 1, LEAF[k]) for i in range(n)]; [c.p(round(x * (i / n) + m * (i / n) * (1 - i / n) * .5) - (1 if .25 < i / n < .8 else 0), -5 - i, LEAF[k + 1]) for i in range(n // 3, n)]

@art('sofa', 'rooms')
def sofa(c):
    c.box(-20, -13, 40, 10, MAUVE, 7); c.r(-1, -19, 1, 14, MAUVE[1]); c.r(0, -19, 1, 12, MAUVE[5])
    for x in (-19, 1): c.r(x, -6, 18, 6, MAUVE[4]); c.r(x, -6, 18, 1, MAUVE[5]); c.r(x + 17, -6, 1, 6, MAUVE[2]); c.r(x, 0, 18, 1, MAUVE[1])
    c.r(-20, 1, 40, 3, MAUVE[2]); c.r(-20, 3, 40, 1, MAUVE[1])
    for x in (-24, 18): c.r(x, -12, 6, 16, MAUVE[3]); c.r(x, -12, 1, 16, MAUVE[4]); c.r(x + 5, -10, 1, 14, MAUVE[1]); c.r(x, -13, 6, 4, MAUVE[4]); c.r(x + 1, -13, 4, 1, MAUVE[5]); c.r(x, -9, 6, 1, MAUVE[2])
    for x in (-23, 20): c.r(x, 4, 3, 2, WOOD[1])
    c.poly([(-17, -12), (-9, -14), (-6, -7), (-14, -5)], GOLD[3]); c.line(-17, -12, -10, -14, GOLD[5]); c.line(-13, -6, -7, -7, GOLD[1]); c.r(8, 1, 5, 3, BLUE[3]); c.r(8, 1, 5, 1, BLUE[4]); c.m(8, 1, ['k k k'], {'k': CREAM[5]}); c.line(12, -4, 15, -3, MAUVE[2])

@art('lamp', 'rooms', shadow=('oval', 5, 3, 9, 3))
def lamp(c):
    c.el(0, 1, 5, 2.4, WOOD[2]); c.el(-.5, .4, 4, 1.6, WOOD[4]); c.r(-1, -14, 2, 15, GOLD[2]); c.r(-1, -14, 1, 15, GOLD[4])
    for j in range(12): w = 4 + j * 3 // 11; c.r(-w, -27 + j, 2 * w, 1, GOLD[4]); c.r(-w, -27 + j, 2, 1, GOLD[5]); c.r(w - 3, -27 + j, 3, 1, GOLD[3])
    c.r(-7, -16, 14, 1, GOLD[2]); c.r(-4, -27, 8, 1, GOLD[5]); [c.p(x, -15, GOLD[3]) for x in range(-6, 7, 2)]; c.line(3, -11, 3, -9, GOLD[4]); c.glowr(-8, -27, 16, 12, GLOW['lamp'])

@art('nTable', 'rooms', shadow=('oval', 5, 3, 11, 4))
def table(c):
    c.tube(-2, -6, 4, 8, WOOD); c.r(-6, 1, 12, 2, WOOD[2]); c.r(-6, 1, 12, 1, WOOD[4]); c.r(-7, 3, 3, 1, WOOD[1]); c.r(4, 3, 3, 1, WOOD[1])
    c.el(0, -8, 11, 6, WOOD[1]); c.el(0, -10, 11, 6, WOOD[4]); c.fill(oval(0, -10, 11, 6) & ~oval(0, -9.4, 10, 5), WOOD[5]); c.line(-8, -8, 2, -8, WOOD[3]); c.line(-1, -13, 6, -13, WOOD[3])
    c.r(-6, -14, 4, 5, TEAL[3]); c.r(-6, -14, 4, 1, TEAL[1]); c.r(-6, -13, 1, 4, TEAL[4]); c.p(-2, -12, TEAL[2]); c.m(-5, -17, ['a ', ' a'], {'a': WHITE[4]}); c.el(4.5, -10, 4, 2.4, CREAM[5]); c.fill(oval(4.5, -10, 4, 2.4) & (YY > -10), CREAM[3]); c.m(3, -12, ['abb', 'bcb'], {'a': STRAW[4], 'b': ORANGE[2], 'c': ORANGE[1]})
@art('nChair', 'rooms')
def chair(c):
    for x in (-6, 4): c.r(x, -19, 2, 23, WOOD[2]); c.r(x, -19, 1, 23, WOOD[4])
    for y in (-18, -14): c.r(-4, y, 8, 2, WOOD[3]); c.r(-4, y, 8, 1, WOOD[5])
    c.r(-6, -8, 12, 4, WOOD[4]); c.r(-6, -8, 12, 1, WOOD[5]); c.r(-6, -4, 12, 2, WOOD[2]); c.r(-4, 0, 8, 1, WOOD[2]); c.r(-5, -9, 10, 3, RED[3]); c.r(-5, -9, 10, 1, RED[4])

@art('nRadiator', 'rooms', depth=2)
def radiator(c):
    for i in range(7): x = -11 + i * 3; c.r(x, -12, 3, 11, WHITE[3]); c.r(x, -13, 2, 1, WHITE[5]); c.r(x, -12, 1, 11, WHITE[5]); c.r(x + 2, -12, 1, 11, WHITE[1])
    c.r(-11, -10, 21, 1, WHITE[2]); c.r(-11, -3, 21, 1, WHITE[2]); c.r(10, -11, 2, 2, GOLD[3]); c.r(-10, -1, 2, 1, WHITE[1]); c.r(7, -1, 2, 1, WHITE[1]); c.r(-6, -14, 8, 5, RED[2]); c.r(-6, -14, 8, 1, RED[4]); c.r(-6, -11, 3, 5, RED[2]); c.r(-6, -6, 4, 1, CREAM[4])

@art('rugWorn', 'rooms', shadow=None)
def rug(c):
    c.r(-32, -55, 64, 61, RED[2]); c.r(-29, -52, 58, 55, STRAW[3]); c.r(-27, -50, 54, 51, RED[2]); c.r(-25, -48, 50, 47, RED[1]); c.r(-24, -47, 48, 45, RED[2])
    for x in range(-31, 31, 3): c.r(x, -56, 1, 1, CREAM[3]); c.r(x, 6, 1, 1, CREAM[3])
    d = np.abs(XX + .5) / 21 + np.abs(YY + 24.5) / 20; c.fill(d < 1, RED[3]); c.fill(d < .88, INDIGO[1]); c.fill(d < .78, INDIGO[2]); c.fill(d < .46, STRAW[3]); c.fill(d < .34, RED[2]); c.fill(d < .16, STRAW[4])
    for sx in (-1, 1):
        for sy in (-1, 1): X, Y = sx * 18, -24.5 + sy * 17; q = np.abs(XX + .5 - X) + np.abs(YY + .5 - Y); c.fill(q < 5, STRAW[3]); c.fill(q < 3, INDIGO[2])
    [c.r(x, y, 3, 2, STRAW[2]) for x in range(-21, 20, 8) for y in (-51, 0)]
    # threadbare in the middle of where people walk, and one darned corner
    for x, y, w in ((-14, -45, 10), (-12, -44, 6)): c.dim(rect(x, y, w, 1), .72, (240, 200, 160))
    c.r(20, -6, 8, 7, GREEN[2]); c.r(20, -6, 8, 1, GREEN[4]); [c.p(x, y, CREAM[4]) for x, y in ((19, -5), (19, -2), (28, -4), (28, -1), (22, 1), (25, 1))]; c.r(-32, 4, 5, 2, RED[1])
@art('doormat', 'rooms', shadow=None)
def doormat(c):
    c.r(-9, -6, 18, 11, STRAW[2]); c.r(-9, -6, 18, 1, STRAW[4]); c.r(-9, 4, 18, 1, STRAW[1]); [c.r(x, -5, 1, 9, STRAW[1]) for x in (-8, 7)]; c.m(-5, -3, ['a a aaa  a', 'a a  a   a', 'aaa  a   a', 'a a  a    ', 'a a aaa  a'], {'a': DARKWOOD[1]})
@art('letter', 'rooms', shadow=None)
def letter(c):
    c.poly([(-8, -4), (6, -6), (8, 3), (-6, 5)], CREAM[5]); c.line(-8, -4, 0, 1, CREAM[2]); c.line(0, 1, 6, -6, CREAM[2]); c.line(-6, 4, 7, 2, CREAM[3]); c.r(-1, 0, 3, 3, RED[2]); c.p(-1, 0, RED[4])
def doorway(c, x0, w, R, frame):
    c.r(x0, -18, w, 21, frame[3]); c.r(x0, -18, w, 1, frame[5]); c.r(x0, -17, 1, 20, frame[4]); c.r(x0 + w - 2, -17, 2, 20, frame[2])
@art('nDoor', 'rooms', shadow=None)
def ndoor(c):
    doorway(c, -13, 26, WOOD, BEIGE); c.r(-10, -15, 20, 18, WOOD[3]); c.r(-10, -15, 20, 1, WOOD[1]); c.r(-10, -14, 1, 17, WOOD[4]); c.r(9, -14, 1, 17, WOOD[2])
    for x in (-7, 2): c.r(x, -12, 6, 6, WOOD[2]); c.r(x, -6, 6, 1, WOOD[5]); c.r(x, -4, 6, 5, WOOD[2]); c.r(x, 1, 6, 1, WOOD[5])
    c.r(7, -6, 2, 2, GOLD[4]); c.r(-1, -12, 2, 2, GOLD[3]); c.r(-10, -16, 20, 0, WOOD[1])
@art('door', 'rooms', shadow=None)
def door(c):
    doorway(c, -21, 42, SLATE, SLATE)
    for x in (-18, 1): c.r(x, -15, 17, 18, METAL[2]); c.r(x + 1, -14, 15, 15, BLUE[3]); c.r(x + 1, -14, 15, 1, BLUE[1]); c.fill(rect(x + 1, -13, 15, 14) & ((XX + YY - x) % 13 < 3), BLUE[4]); c.r(x, 1, 17, 2, METAL[3])
    c.r(-3, -9, 1, 6, METAL[5]); c.r(2, -9, 1, 6, METAL[5]); c.r(-8, -18, 16, 4, GREEN[1]); c.m(-6, -17, ['aaa a a a aaa', 'aa   a  a  a ', 'aaa a a a  a '], {'a': GREEN[5]}); c.glowr(-8, -18, 16, 4, GREEN[4])

@art('nPicture', 'rooms', shadow=None)
def picture(c):
    c.r(-9, -11, 18, 10, WOOD[2]); c.r(-9, -11, 18, 1, WOOD[4]); c.r(-7, -9, 14, 6, INDIGO[1]); c.m(-7, -9, ['  a      a  bb', '      a    bbb', ' a         bb ', 'dd    a   ccc ', 'dddd  ddccccdd', 'dddddddddddddd'], {'a': CREAM[5], 'b': GOLD[4], 'c': PURPLE[3], 'd': PURPLE[2]})
@art('calendar', 'rooms', shadow=None)
def calendar(c):
    c.r(-6, -12, 12, 12, CREAM[5]); c.r(-6, -12, 12, 4, RED[3]); c.r(-6, -12, 12, 1, RED[4]); [c.p(x, -12, WHITE[5]) for x in (-4, 3)]; [c.r(x, y, 1, 1, BEIGE[2]) for y in (-6, -4, -2) for x in range(-4, 5, 2)]; c.r(-1, -5, 3, 3, RED[2]); c.p(0, -4, CREAM[5]); c.r(-6, -1, 12, 1, CREAM[3])
@art('clock', 'rooms', shadow=None)
def clock(c):
    c.el(0, -7, 7, 5.6, INDIGO[1]); c.el(0, -7, 5.4, 4.3, WHITE[5]); c.r(-1, -10, 1, 4, INK); c.r(-1, -7, 4, 1, INK); [c.p(x, y, INDIGO[3]) for x, y in ((-5, -7), (4, -7))]; c.p(-1, -4, RED[3])
@art('poster', 'rooms', shadow=None)
def poster(c):
    c.r(-8, -22, 16, 15, BLUE[4]); c.r(-8, -22, 16, 1, BLUE[5]); c.r(-8, -9, 16, 2, CREAM[5]); c.r(-5, -8, 10, 1, INK); c.m(-5, -20, ['a        a', 'ba      ab', 'bba    abb', 'bbbbaabbbb', 'bbbbbbbbbb', 'bkkbbbbkkb', 'bkkbppbkkb', 'cbbbkkbbbc', ' cbbbbbbc ', '  cccccc  '], {'a': ORANGE[4], 'b': ORANGE[3], 'c': ORANGE[2], 'k': INK, 'p': PINK[3]})
@art('rocketPoster', 'rooms', shadow=None)
def rocket_poster(c):
    c.r(-8, -17, 16, 16, INDIGO[1]); c.r(-8, -17, 16, 1, INDIGO[3]); c.r(7, -17, 1, 16, INDIGO[0]); c.m(-7, -16, ['     b    a ', ' a  bbb     ', '   bbwwb    ', '   wwwwc  a ', '   wttwc    ', 'a  wttwc    ', '   wwwwc    ', '  rwwwwcr   ', ' rr wwc rr  ', ' r  fff  r a', '    ff      ', ' a   f      '], {'a': CREAM[5], 'b': RED[3], 'w': WHITE[5], 'c': WHITE[2], 't': BLUE[3], 'r': RED[2], 'f': GOLD[4]}); c.r(-8, -3, 16, 2, GOLD[3]); c.r(-6, -2, 11, 1, INK); c.r(5, -17, 3, 3, CREAM[4]); c.p(5, -15, CREAM[2])

def skyline(c, x, y, w, h, night, f):
    """The view: the same city, wet or dry."""
    R = [INDIGO[0], INDIGO[1], INDIGO[2]] if night else [SLATE[2], SLATE[3], SLATE[4]]; r = random.Random(6); c.r(x, y, w, h, R[2]); c.r(x, y, w, h // 3, R[1]) if night else None
    if night: c.m(x + w - 12, y + 2, [' aaa ', 'aaaba', 'aaaaa', 'abaaa', ' aaa '], {'a': CREAM[5], 'b': CREAM[3]}); [c.p(x + a, y + b, WHITE[4]) for i, (a, b) in enumerate(((5, 3), (13, 6), (22, 2), (3, 8))) if (f + i) % 6]
    for far in (1, 0):
        q = x - 1
        while q < x + w:
            bw = r.choice([5, 6, 7]); t = r.randint(7, 12) if far else r.randint(4, 8); e = min(x + w, q + bw); s = max(x, q); c.r(s, y + h - t, e - s, t, (R[1] if not night else INDIGO[1]) if far else R[0])
            if not far:
                for a in range(s + 1, e - 1, 2):
                    for b in range(y + h - t + 1, y + h - 1, 2):
                        if r.random() < (.45 if night else .14) and not (r.random() < .2 and f % 3 == 0): c.p(a, b, GOLD[4] if night else CREAM[4]); c.g[b + OY, a + OX] = (*GOLD[4], 255)
            q += bw
def frame(c, x, y, w, h, F): 
    for a, b, W_, H_ in ((x - 2, y - 2, w + 4, 2), (x - 2, y, 2, h), (x + w, y, 2, h), (x + w // 2 - 1, y, 2, h)): c.r(a, b, W_, H_, F[4])
    c.r(x - 2, y - 2, w + 4, 1, F[5]); c.r(x + w + 1, y, 1, h, F[2]); c.r(x + w // 2, y, 1, h, F[2]); c.r(x - 3, y + h, w + 6, 3, F[4]); c.r(x - 3, y + h, w + 6, 1, F[5]); c.r(x - 3, y + h + 2, w + 6, 1, F[2])
@art('window', 'rooms', frames=6, shadow=None)
def window(c, f): skyline(c, -19, -22, 38, 21, True, f); c.fill(rect(-19, -22, 38, 21) & ((XX + YY) % 19 < 2) & (YY < -12), INDIGO[2]); frame(c, -19, -22, 38, 21, WHITE)
@art('windowRain', 'rooms', frames=6, shadow=None)
def window_rain(c, f):
    skyline(c, -19, -22, 38, 21, False, f); r = random.Random(3)
    for i in range(11): x, y = -17 + i * 3 + r.randrange(2), (r.randrange(20) + f * 20 // 6 * (1 + i % 2)) % 20 - 22; [c.p(x, y + j, WHITE[4] if i % 3 else WHITE[5]) for j in range(3) if y + j < -2]
    frame(c, -19, -22, 38, 21, BEIGE); c.r(-27, -24, 54, 2, WOOD[3]); c.r(-27, -24, 54, 1, WOOD[5])
    for s in (-1, 1):       # curtains, tied back
        for y in range(-22, 0):
            t = (y + 22) / 22; w = 11 - (6 * min(1, t / .6) if t < .6 else 6 - (t - .6) * 7); x0 = -26 if s < 0 else 26 - round(w)
            for i in range(round(w)): u = i if s < 0 else round(w) - 1 - i; c.p(x0 + i, y, GREEN[[4, 3, 3, 1][u % 4]] if s < 0 else GREEN[[3, 3, 2, 1][u % 4]])
        c.r(-26 if s < 0 else 21, -10, 5, 2, GOLD[3]); c.r(-26 if s < 0 else 21, -10, 5, 1, GOLD[4])

@art('tv', 'rooms', frames=6)
def tv(c, f):
    c.box(-19, -4, 38, 9, WOOD, 4); c.r(-16, -2, 15, 5, WOOD[1]); c.r(1, -2, 15, 5, WOOD[1]); c.r(-14, 0, 9, 3, IRON[2]); c.r(-14, 0, 9, 1, IRON[3]); [c.r(3 + i * 3, -1, 2, 4, q[3]) for i, q in enumerate((RED, TEAL, GOLD, BLUE))]; c.r(-19, 4, 38, 1, WOOD[0])
    c.line(-1, -23, -8, -28, METAL[4]); c.line(1, -23, 7, -27, METAL[4]); c.p(-8, -28, METAL[5]); c.p(7, -27, METAL[5]); c.box(-14, -22, 28, 16, ORANGE, 0, 3); c.r(-12, -6, 3, 1, ORANGE[1]); c.r(9, -6, 3, 1, ORANGE[1])
    c.r(-12, -20, 19, 12, IRON[1]); c.r(-11, -19, 17, 10, INDIGO[1]); c.r(9, -19, 3, 3, CREAM[4]); c.r(9, -15, 3, 3, CREAM[4]); c.p(10, -18, INK); c.p(10, -14, INK); [c.r(9, y, 3, 1, ORANGE[1]) for y in (-11, -9)]
    # the news: a rocket on its pad, and then not on its pad
    y = (-17, -17, -18, -19, -21, -19)[f]
    if f < 5:
        t = C(); t.m(-5, y, [' a ', 'aba', 'aba', 'aaa', 'c c'], {'a': WHITE[5], 'b': BLUE[3], 'c': RED[3]}); 
        if f > 1: t.m(-5, y + 5, ['fff', ' f '], {'f': GOLD[4]})
        t.a[YY < -19] = 0; t.a[YY >= -11] = 0; c.put(t); c.r(-11, -11, 17, 2, GREEN[2]); c.r(1, -16, 4, 3, CREAM[4]); [c.p(x, z, WHITE[4]) for x, z in ((-9, -18), (3, -18))]
    else: c.r(-11, -19, 17, 10, BLUE[3]); c.el(-3, -15, 2.4, 2.6, SKIN[0][4]); c.r(-5, -18, 5, 2, WOOD[2]); c.r(-6, -12, 7, 3, RED[2]); c.r(2, -17, 3, 4, CREAM[5])
    c.r(-11, -10, 17, 1, RED[2] if f % 2 else RED[3]); c.p(-11, -19, WHITE[4]); c.glowr(-11, -19, 17, 10, BLUE[4])
@art('fishbowl', 'rooms', frames=6)
def fishbowl(c, f):
    c.box(-8, -5, 16, 9, WOOD, 4); c.r(-6, -3, 12, 5, WOOD[2]); c.r(-6, 1, 12, 1, WOOD[4]); c.r(-1, -1, 2, 1, GOLD[4])
    c.el(0, -14, 7, 7, WHITE[4]); c.fill(oval(0, -14, 6, 6), BLUE[4]); c.fill(oval(0, -14, 6, 6) & (YY < -17), BLUE[5]); c.fill(oval(0, -14, 6, 6) & (YY == -17), WHITE[5]); c.fill(oval(0, -14, 6, 6) & (YY > -11), SAND[4]); c.fill(oval(0, -14, 6, 6) & (YY > -11) & (XX % 3 == 0), PINK[3]); c.curve([(3, -11), (5, -14), (3, -16)], GREEN[3]); c.r(-4, -21, 8, 1, WHITE[5])
    x = (-4, -3, -2, -2, -3, -4)[f]; c.m(x, -14 - (f in (2, 3)), ['bb b', 'kbbc', 'bb b'] if f < 3 else ['b bb', 'cbbk', 'b bb'], {'b': ORANGE[3], 'k': INK, 'c': ORANGE[2]}); c.p(-4, -18, WHITE[5]); c.r(-5, -16, 1, 3, WHITE[5]); 
    if f in (1, 2, 3): c.p(0, -15 - f, WHITE[5])

# ---------------------------------------------------------------- the station

@art('ticketMachine', 'rooms')
def tickets(c):
    c.box(-10, -20, 20, 24, TEAL, 6, 3); c.r(-10, -20, 20, 4, CREAM[4]); c.r(-10, -17, 20, 1, CREAM[2]); c.r(-10, -19, 20, 2, RED[3]); c.r(-10, -19, 20, 1, RED[4]); c.r(-4, -20, 8, 4, GOLD[4]); c.r(-4, -17, 8, 1, GOLD[2]); c.r(1, -20, 1, 1, GOLD[1]); c.r(1, -18, 1, 1, GOLD[1]); c.r(-7, -14, 14, 7, IRON[1]); c.r(-6, -13, 12, 5, SCREEN[3]); c.r(-6, -13, 12, 1, SCREEN[4]); c.r(-4, -11, 6, 1, SCREEN[1]); c.r(-4, -9, 4, 1, SCREEN[1]); c.glowr(-6, -13, 12, 5, SCREEN[4])
    [(c.r(-7 + i * 3, -5, 2, 2, q[3]), c.p(-7 + i * 3, -5, q[5])) for i, q in enumerate((GOLD, GOLD, RED))]; c.r(4, -5, 3, 1, INK); c.r(4, -3, 3, 1, GOLD[4]); c.r(-6, 0, 11, 3, IRON[0]); c.r(-6, 0, 11, 1, TEAL[1]); c.r(-2, 1, 4, 2, CREAM[5]); c.r(-10, 3, 20, 1, TEAL[0]); c.r(6, 1, 2, 1, TEAL[4])
@art('timetable', 'rooms', shadow=None)
def timetable(c):
    c.r(-20, -14, 40, 13, IRON[2]); c.r(-20, -14, 40, 1, IRON[4]); c.r(-19, -13, 38, 11, IRON[0]); r = random.Random(8)
    for j, (y, R) in enumerate(((-12, GOLD), (-9, GOLD), (-6, GOLD))):
        x = -17
        for w in ((2, 5, 4), (3, 4, 6), (4, 2, 5))[j]: c.r(x, y, w, 2, R[3]); c.r(x, y, w, 1, R[4]); x += w + 1
        for X, w in ((3, 2), (6, 2)): c.r(X, y, w, 2, GOLD[4])
        c.r(11, y, 6, 2, (GREEN[3], RED[3], GREEN[3])[j])
    c.glowr(-18, -12, 36, 9, GOLD[4])

@art('train', 'rooms', depth=4)
def train(c):
    B_ = 117
    # roof, seen a little from above
    c.poly([(-B_ + 6, -46), (B_ - 6, -46), (B_, -38), (B_, -31), (-B_, -31), (-B_, -38)], SLATE[4]); c.r(-B_ + 6, -46, 2 * B_ - 12, 2, SLATE[5]); c.r(-B_ + 1, -34, 2 * B_ - 2, 3, SLATE[3]); [c.r(x, -44, 1, 10, SLATE[3]) for x in range(-96, 100, 24) if abs(x) > 12]
    for x in (-84, -14, 56): c.box(x, -41, 28, 5, SLATE, 3, 2); [c.r(x + 3 + i * 4, -39, 2, 2, SLATE[0]) for i in range(6)]
    # side: cream above, blue below, a gold stripe between
    c.r(-B_, -31, 2 * B_, 26, BLUE[2]); c.r(-B_, -31, 2 * B_, 15, CREAM[4]); c.r(-B_, -31, 2 * B_, 1, CREAM[5]); c.r(-B_, -30, 2 * B_, 1, CREAM[2]); c.r(-B_, -16, 2 * B_, 2, GOLD[3]); c.r(-B_, -16, 2 * B_, 1, GOLD[4]); c.r(-B_, -14, 2 * B_, 1, BLUE[1]); c.r(-B_, -13, 2 * B_, 1, BLUE[3]); c.r(-B_, -7, 2 * B_, 2, BLUE[1])
    c.dim(rect(B_ - 8, -46, 8, 41), .8); r = random.Random(12)
    for x in (-100, -78, -56, -34, 20, 42, 64, 86):
        c.r(x - 1, -28, 18, 11, CREAM[2]); c.r(x, -27, 16, 9, GOLD[4]); c.r(x, -27, 16, 2, GOLD[5]); c.r(x + 8, -27, 1, 9, CREAM[3]); c.r(x - 1, -17, 18, 1, CREAM[5])
        for X in (x + 2, x + 10):                          # commuters, on their way to work
            if r.random() < .72:
                h, k = r.choice([WOOD, DARKWOOD, STRAW, RED]), r.choice(SKIN); q = r.choice([SLATE, INDIGO, MAUVE, GREEN]); c.r(X, -24, 4, 4, k[3]); c.r(X, -25, 4, 2, h[2]); c.r(X, -25, 1, 4, h[2]); c.r(X - 1, -20, 6, 2, q[2])
        c.glowr(x, -27, 16, 9)
    for x in (-114, 105): c.r(x, -27, 9, 9, CREAM[2]); c.r(x + 1, -26, 7, 8, BLUE[3]); c.fill(rect(x + 1, -26, 7, 8) & ((XX + YY) % 7 < 2), BLUE[4]); c.glowr(x + 1, -26, 7, 8)
    # the doors
    c.r(-15, -29, 30, 24, IRON[1])
    for x in (-13, 1): c.r(x, -27, 12, 22, ORANGE[3]); c.r(x, -27, 1, 22, ORANGE[4]); c.r(x + 11, -27, 1, 22, ORANGE[1]); c.r(x, -27, 12, 1, ORANGE[5]); c.r(x + 2, -25, 8, 10, GOLD[4]); c.r(x + 2, -25, 8, 2, GOLD[5]); c.r(x + 2, -15, 8, 1, ORANGE[5]); c.glowr(x + 2, -25, 8, 10)
    c.r(-2, -14, 1, 4, CREAM[5]); c.r(1, -14, 1, 4, CREAM[5]); c.r(-15, -5, 30, 1, GOLD[4]); c.r(18, -27, 0, 0, INK)
    c.r(-4, -34, 8, 3, IRON[0]); c.r(-3, -33, 6, 1, GOLD[4]); c.glowr(-3, -33, 6, 1, GOLD[4])
    for x in (-60, 50): c.m(x, -12, ['  aaaaaa', ' aa  aa ', 'aaaaaa  '], {'a': BLUE[5]})   # the line's badge
    c.r(-B_ + 6, -5, 2 * B_ - 12, 2, IRON[0])                 # underneath
    for x in (-98, -78, 66, 86): c.el(x + 6, -4.5, 5, 3.5, IRON[1]); c.r(x + 5, -6, 2, 3, IRON[4])
    for x in (-44, 24): c.r(x, -4, 20, 3, IRON[1]); c.r(x, -4, 20, 1, IRON[3])
    for x in (-B_ - 1, B_): c.r(x, -11, 1, 3, GOLD[5] if x < 0 else RED[3]); c.glowr(x, -11, 1, 3, GOLD[5] if x < 0 else RED[3])

@art('pigeon', 'rooms', frames=6, shadow=('oval', 2, 1, 6, 1.6))
def pigeon(c, f):
    P = [['       bb ', '      bkb ', '      tbbo', ' aabbbtt  ', 'aaabbbbt  ', 'dddaabbb  ', '  dabbb   ', '    o o   '], ['          ', '      bbb ', '      tkbo', ' aabbbttb ', 'aaabbbbt  ', 'dddaabbb  ', '  dabbb   ', '    o o   '], ['          ', '          ', '  aabb    ', ' aabbbtt  ', 'aaabbbbtb ', 'dddaabbbkb', '  dabb  bo', '    o o   ']]
    c.m(-6, -7, P[(0, 0, 1, 2, 2, 1)[f]], {'a': SLATE[3], 'b': SLATE[4], 'd': SLATE[1], 't': PURPLE[3], 'k': ORANGE[2], 'o': ORANGE[3]})

# ---------------------------------------------------------------- the office

def desk(kind):
    def f(c):
        c.r(-22, -13, 44, 8, BEIGE[4]); c.r(-22, -13, 44, 1, BEIGE[5]); c.r(-22, -5, 44, 3, BEIGE[2]); c.r(-22, -5, 44, 1, BEIGE[3])
        c.r(-13, -2, 26, 5, BEIGE[1]); c.r(-13, -2, 26, 1, BEIGE[0])
        for x in (-22, 11): c.r(x, -2, 11, 7, BEIGE[3]); c.r(x, -2, 1, 7, BEIGE[4]); c.r(x + 10, -2, 1, 7, BEIGE[1]); c.r(x + 1, 1, 9, 1, BEIGE[1]); c.r(x + 4, -1, 3, 1, METAL[1]); c.r(x + 4, 2, 3, 1, METAL[1]); c.r(x, 4, 11, 1, BEIGE[1])
        c.r(-3, -10, 6, 1, BEIGE[1]); c.r(-1, -12, 2, 2, BEIGE[1]); c.box(-9, -22, 18, 11, BEIGE, 1, 3); c.r(-7, -20, 14, 7, SCREEN[0])
        if kind != 'off':
            c.r(-7, -20, 14, 7, SCREEN[2] if kind == 'on' else BLUE[3]); q = SCREEN if kind == 'on' else BLUE; c.r(-7, -20, 14, 1, q[4]); [c.r(-5, -18 + j * 2, w, 1, q[5]) for j, w in enumerate((8, 5, 9))]; c.glowr(-7, -20, 14, 7, q[4])
        else: c.r(-6, -19, 3, 1, SCREEN[2]); c.p(-6, -18, SCREEN[2])
        c.r(-8, -9, 15, 3, CREAM[5]); c.r(-8, -7, 15, 1, CREAM[2]); [c.p(x, -8, BEIGE[2]) for x in range(-7, 7, 2)]; c.r(9, -9, 2, 2, CREAM[5])
        if kind == 'mine':                                     # a model rocket, a mug and too much paper
            c.m(14, -23, ['  r  ', ' rrr ', ' wwg ', ' wbg ', ' wwg ', ' wwg ', 'rwwgr', 'r f r'], {'r': RED[3], 'w': WHITE[5], 'g': WHITE[2], 'b': BLUE[3], 'f': GOLD[3]}); c.r(14, -15, 6, 2, WOOD[2]); c.r(14, -15, 6, 1, WOOD[4]); c.r(-19, -15, 4, 5, TEAL[3]); c.r(-19, -15, 4, 1, TEAL[0]); c.r(-19, -14, 1, 4, TEAL[4]); c.p(-15, -13, TEAL[2]); c.p(-17, -17, WHITE[4]); c.p(-18, -18, WHITE[4]); c.r(13, -10, 7, 3, CREAM[5]); c.r(13, -8, 7, 1, CREAM[3]); c.r(6, -22, 2, 2, GOLD[4])
        elif kind == 'on': c.m(-20, -19, [' a a ', 'aabaa', ' bab ', ' ooo ', ' ooo ', ' OO  '], {'a': LEAF[4], 'b': LEAF[2], 'o': ORANGE[3], 'O': ORANGE[1]}); c.r(13, -11, 5, 4, GOLD[4]); c.r(13, -8, 5, 1, GOLD[2]); c.r(14, -10, 3, 1, INK)
        else: [(c.r(12, -11 - i * 2, 8, 2, CREAM[4 + i % 2]), c.r(12, -10 - i * 2, 8, 1, CREAM[2])) for i in range(5)]; c.r(-18, -12, 5, 4, SLATE[3]); c.r(-18, -12, 5, 1, SLATE[5]); c.r(-19, -13, 7, 1, SLATE[1])
    return f
for n, k in (('desk', 'off'), ('deskOn', 'on'), ('deskMine', 'mine')): art(n, 'rooms')(desk(k))
@art('officeChair', 'rooms', shadow=('oval', 5, 3, 9, 3))
def office_chair(c):
    c.line(-5, 3, 0, 0, IRON[2], 2); c.line(5, 3, 0, 0, IRON[2], 2); c.r(-1, -3, 2, 6, IRON[3]); [c.r(x, 3, 2, 1, IRON[0]) for x in (-6, -1, 4)]; c.r(-6, -7, 12, 4, INDIGO[2]); c.r(-6, -7, 12, 1, INDIGO[4]); c.r(-6, -4, 12, 1, INDIGO[0]); c.r(-5, -20, 10, 12, INDIGO[2]); c.r(-4, -21, 8, 1, INDIGO[4]); c.r(-5, -20, 1, 12, INDIGO[3]); c.r(-3, -19, 5, 5, INDIGO[3]); c.r(4, -20, 1, 12, INDIGO[1]); c.r(-1, -8, 2, 1, IRON[2]); c.r(-7, -11, 2, 5, IRON[1]); c.r(5, -11, 2, 5, IRON[1]); c.r(-7, -11, 2, 1, IRON[4]); c.r(5, -11, 2, 1, IRON[4])
@art('printer', 'rooms')
def printer(c):
    c.box(-10, -10, 20, 15, BEIGE, 0, 3); c.r(-8, -6, 16, 4, BEIGE[4]); c.r(-8, -2, 16, 1, BEIGE[1]); c.r(-8, -1, 16, 4, BEIGE[4]); c.r(-8, 3, 16, 1, BEIGE[1]); c.r(-2, -5, 4, 1, METAL[1]); c.r(-2, 0, 4, 1, METAL[1]); c.box(-10, -17, 20, 7, WHITE, 4, 3); c.r(-7, -14, 11, 3, IRON[0]); c.r(-6, -13, 9, 5, CREAM[5]); [c.r(-5, y, w, 1, BEIGE[2]) for y, w in ((-12, 6), (-10, 4))]; c.r(6, -15, 2, 2, GREEN[4]); c.glowr(6, -15, 2, 2, GREEN[4]); c.r(6, -12, 2, 1, RED[3])
@art('cabinet', 'rooms')
def cabinet(c):
    c.box(-10, -22, 20, 27, SLATE, 5, 3)
    for y in (-20, -12, -4): c.r(-8, y, 16, 7, SLATE[4]); c.r(-8, y, 16, 1, SLATE[5]); c.r(-8, y + 6, 16, 1, SLATE[1]); c.r(7, y, 1, 6, SLATE[2]); c.r(-2, y + 3, 5, 1, SLATE[0]); c.r(-6, y + 2, 3, 2, CREAM[5])
    c.r(-7, -13, 7, 1, CREAM[5]); c.m(-9, -25, [' a a ', 'aabaa', 'cbbc ', 'cccc '], {'a': LEAF[4], 'b': LEAF[2], 'c': RED[3]}) if 0 else None
@art('cooler', 'rooms')
def cooler(c):
    c.box(-7, -12, 14, 16, WHITE, 0, 3); c.r(-5, -9, 10, 7, WHITE[2]); c.r(-5, -9, 10, 1, WHITE[1]); c.r(-4, -9, 2, 3, BLUE[3]); c.r(2, -9, 2, 3, RED[3]); c.r(-5, -3, 10, 1, WHITE[5]); c.r(-4, -5, 3, 2, CREAM[5]); c.tube(-5, -25, 10, 12, BLUE); c.r(-4, -27, 8, 2, BLUE[3]); c.r(-4, -27, 8, 1, BLUE[5]); c.r(-5, -20, 10, 1, BLUE[5]); c.r(-3, -13, 6, 1, BLUE[1]); c.p(1, -17, WHITE[5]); c.p(-1, -15, WHITE[5]); c.r(-7, 3, 14, 1, WHITE[1])
@art('coffee', 'rooms', frames=6)
def coffee(c, f):
    c.box(-11, -8, 22, 13, BEIGE, 4, 3); [(c.r(x, -6, 9, 9, BEIGE[4]), c.r(x + 8, -6, 1, 9, BEIGE[2])) for x in (-10, 0)]; c.r(-3, -3, 1, 2, METAL[1]); c.r(1, -3, 1, 2, METAL[1])
    c.box(-8, -24, 14, 14, IRON, 3, 2); c.r(-6, -18, 10, 7, IRON[0]); c.r(-6, -22, 4, 2, SCREEN[3]); c.glowr(-6, -22, 4, 2, SCREEN[4]); c.r(1, -22, 2, 2, RED[3] if f % 3 else RED[5]); c.r(-2, -18, 3, 2, METAL[3]); c.r(-3, -14, 5, 3, CREAM[5]); c.p(2, -13, CREAM[3]); c.r(-3, -12, 5, 1, CREAM[3]); c.r(-1, -16 + f % 2, 1, 1 + (f % 2 == 0), WOOD[3]); c.r(-6, -11, 10, 1, METAL[2]); c.r(7, -15, 3, 4, RED[3]); c.r(7, -15, 3, 1, RED[5]); c.r(7, -17, 3, 2, CREAM[5])
    for i in range(3): j = (f + i * 2) % 6; c.p(-1 + (0, 1, 1, 0, -1, -1)[j] + i, -19 - j if j else -19, WHITE[4]) if j > 2 else None

# ---------------------------------------------------------------- found everywhere

def crate(c, x=-8, y=-7, w=16, h=12, top=5):
    c.r(x, y - top, w, top, WOOD[4]); c.r(x, y - top, w, 1, WOOD[5]); c.r(x + w // 2, y - top + 1, 1, top - 1, WOOD[2]); c.r(x + 3, y - top + 1, 1, top - 1, WOOD[3]); c.r(x + w - 4, y - top + 1, 1, top - 1, WOOD[3])
    c.r(x, y, w, h, WOOD[1]); [c.r(x + 2, j, w - 4, 2, WOOD[2]) for j in range(y + 2, y + h - 2, 3)]
    for i in range(h - 4): X = x + 2 + round(i * (w - 7) / (h - 5)); c.r(X, y + h - 3 - i, 3, 1, WOOD[3]); c.p(X, y + h - 3 - i, WOOD[5])
    for a, b, W_, H_ in ((x, y, w, 2), (x, y + h - 2, w, 2), (x, y, 2, h), (x + w - 2, y, 2, h)): c.r(a, b, W_, H_, WOOD[3])
    c.r(x, y, w, 1, WOOD[5]); c.r(x, y, 1, h, WOOD[4]); c.r(x, y + h - 1, w, 1, WOOD[1]); [c.p(a, b, WOOD[0]) for a in (x + 1, x + w - 2) for b in (y + 1, y + h - 2)]
@art('crate', 'common')
def crate_(c): crate(c)
@art('crateOpen', 'common')
def crate_open(c):
    crate(c, -7, -3, 14, 12, 7); c.r(-6, -9, 12, 6, DARKWOOD[0]); c.r(-6, -5, 12, 2, STRAW[3]); c.m(-6, -7, ['  a   a  a  ', 'a aa a aa aa'], {'a': STRAW[4]})
    c.r(9, -5, 4, 14, WOOD[3]); c.r(9, -5, 1, 14, WOOD[5]); c.r(12, -5, 1, 14, WOOD[1]); c.r(9, -2, 4, 1, WOOD[1]); c.r(9, 5, 4, 1, WOOD[1])      # the lid, leaning on it
def chest(c, y=-5):
    c.box(-8, y + 3, 16, 7, WOOD, 0); [c.r(x, y + 3, 2, 7, GOLD[2]) for x in (-8, 6)]; [c.r(x, y + 3, 1, 7, GOLD[4]) for x in (-8, 6)]; c.r(-8, y + 9, 16, 1, WOOD[0])
@art('chest', 'common')
def chest_(c):
    chest(c); m = rect(-8, -11, 16, 8) & ~(rect(-8, -11, 1, 2) | rect(7, -11, 1, 2)); c.fill(m, WOOD[3]); c.fill(m & (YY < -8), WOOD[4]); c.fill(m & (YY == -11), WOOD[5]); c.fill(m & (YY == -6), WOOD[2]); [c.fill(m & (XX >= x) & (XX < x + 2), GOLD[3]) for x in (-8, 6)]; [c.fill(m & (XX == x), GOLD[5]) for x in (-8, 6)]; c.r(-8, -4, 16, 2, GOLD[2]); c.r(-8, -4, 16, 1, GOLD[4]); c.r(-2, -5, 4, 5, GOLD[4]); c.r(1, -5, 1, 5, GOLD[2]); c.r(-1, -3, 1, 2, INK)
@art('chestOpen', 'common')
def chest_open(c): chest(c); c.r(-8, -17, 16, 8, WOOD[2]); c.r(-8, -17, 16, 1, GOLD[4]); c.r(-6, -15, 12, 6, DARKWOOD[1]); [c.r(x, -17, 2, 8, GOLD[3]) for x in (-8, 6)]; c.r(-8, -9, 16, 7, DARKWOOD[0]); c.r(-8, -9, 1, 7, WOOD[4]); c.r(7, -9, 1, 7, WOOD[2]); c.r(-6, -5, 12, 2, DARKWOOD[2]); c.r(-8, -3, 16, 1, GOLD[4]); c.r(-2, -2, 4, 3, GOLD[3])
@art('signpost', 'common')
def signpost(c):
    c.r(-1, -16, 3, 20, WOOD[2]); c.r(-1, -16, 1, 20, WOOD[4]); c.r(-1, -17, 3, 1, WOOD[5]); c.poly([(-9, -14), (7, -14), (11, -10.5), (7, -7), (-9, -7)], WOOD[3]); c.r(-9, -14, 16, 1, WOOD[5]); c.r(-9, -8, 17, 1, WOOD[1]); c.r(-6, -12, 5, 1, WOOD[1]); c.r(0, -12, 6, 1, WOOD[1]); c.r(-6, -10, 9, 1, WOOD[1]); c.m(-5, 1, ['a  a  ', 'ab ba a', ' bbb ba'], {'a': LEAF[4], 'b': LEAF[2]})
@art('monolith', 'common')
def monolith(c):
    R = ramp('17102c', '261c46', '392c66', '54448e', '7c6cba', 'b0a4e2'); c.r(-8, -26, 16, 28, R[2]); c.r(-8, -26, 6, 28, R[3]); c.r(7, -25, 1, 27, R[1]); c.poly([(-8, -26), (-2, -30), (8, -26), (-2, -22)], R[4]); c.line(-8, -26, -2, -30, R[5]); c.r(-2, -22, 1, 24, R[4]); c.poly([(-11, 4), (-8, 0), (9, 0), (11, 4)], STONE[2]); c.r(-8, 0, 16, 1, STONE[4])
    G = PURPLE[5]
    for x, y, m in ((-6, -19, ['aa', ' a', 'aa']), (-6, -13, ['a ', 'aa', 'a ']), (-6, -7, ['aa', 'a ', 'aa']), (2, -18, ['a a', ' a ', 'a a', ' a ']), (2, -11, [' a ', 'aaa', ' a '])): c.m(x, y, m, {'a': G}); [c.glowr(x + i, y + j, 1, 1, G) for j, q in enumerate(m) for i, ch in enumerate(q) if ch == 'a']
def bubble(R, mark, key, tail=True):
    def f(c):
        c.el(0, -6.5, 6, 5.5 if tail else 6, R[3]); c.fill(oval(0, -6.5, 6, 5.5 if tail else 6) & (XX + YY < -9), R[4]); c.fill(oval(0, -6.5, 6, 5.5 if tail else 6) & (XX + YY > 0), R[2]); c.m(-3, -11, ['aa', 'a '], {'a': R[5]})
        if tail: c.r(-1, -2, 2, 2, R[3]); c.p(-1, 0, R[2])
        c.m(-len(mark[0]) // 2 + (len(mark[0]) % 2 == 0) * 0, -6 - len(mark) // 2, mark, key)
    return f
MARK = {'k': INK, 'w': WHITE[5], 'g': GREEN[0]}
art('marker', 'common', shadow=None)(bubble(CREAM[:2] + ramp('dcc8a8', 'f8ecd0', 'fffaea', 'ffffff'), ['k k k', 'k k k'], MARK))
art('markerQuest', 'common', shadow=None)(bubble(GOLD, ['kk', 'kk', 'kk', 'kk', '  ', 'kk'], MARK)); art('markerReady', 'common', shadow=None)(bubble(GREEN, ['     w', '    ww', 'w  ww ', 'wwww  ', ' ww   '], MARK)); art('alert', 'common', shadow=None)(bubble(RED, ['ww', 'ww', 'ww', 'ww', '  ', 'ww'], MARK, False))
# Over people's heads: having a chat, being fond of somebody, ready for bed, playing a tune
PALE = CREAM[:2] + ramp('cfd2e6', 'eef0fa', 'ffffff', 'ffffff')
art('moodChat', 'common', shadow=None)(bubble(PALE, ['kkkkk', '     ', 'kkk  '], MARK)); art('moodHeart', 'common', shadow=None)(bubble(PALE, ['rr rr', 'rrrrr', ' rrr ', '  r  '], {'r': RED[3]}))
art('moodTired', 'common', shadow=None)(bubble(PALE, ['bbb  ', ' b   ', 'bbbbb', '   b ', '  bbb'], {'b': INDIGO[3]})); art('moodTune', 'common', shadow=None)(bubble(PALE, [' kkkk', ' k  k', 'kk kk', 'kk kk'], MARK))
# What you can do with the thing in reach: a speech bubble with a picture in it. The tail's point is at (0, 0)
ACT = {'k': INK, 'w': WHITE[5], 's': STONE[4], 'd': STONE[2], 'o': WOOD[4], 'n': WOOD[2], 'r': RED[3], 'g': GOLD[4], 'y': GOLD[5], 'b': ramp('3f7fd0')[0], 'c': ramp('9fd4ff')[0], 't': ramp('2f9d8a')[0], 'v': ramp('7a4fc0')[0], 'f': ramp('ffd9b0')[0]}
ACTS = {
    'net': ['   kkkkkk   ', '  kwcwcwck  ', ' kcwcwcwcwk ', ' kwcwcwcwck ', ' kcwcwcwcwk ', '  kwcwcwck  ', '   kkkkkk   ', '      kok   ', '       kok  ', '        kok ', '         kk '],
    'spade': ['   kkkkk    ', '   konok    ', '   kkokk    ', '    kok     ', '    kok     ', '    kok     ', '  kkkokkk   ', '  ksssssk   ', '  ksssssk   ', '   ksssk    ', '    kkk     '],
    'mend': ['  kk        ', ' kssk   kk  ', ' ksk   kssk ', 'kssk   kssk ', 'ksssk kssk  ', ' ksssssssk  ', '  kksssskk  ', '    kssssk  ', '     ksssk  ', '      kssk  ', '       kk   '],
    'pet': ['   kk  kk   ', '  kvvkkvvk  ', '  kvvkkvvk  ', 'kkkvvkkvvkkk', 'kvvkkkkkkvvk', 'kvvkkvvkkvvk', ' kkkvvvvkkk ', '  kvvvvvvk  ', '  kvvvvvvk  ', '  kvvkkvvk  ', '   kk  kk   '],
    'talk': ['  kkkkkkkk  ', ' kwwwwwwwwk ', 'kwwwwwwwwwwk', 'kwkkwkkwkkwk', 'kwkkwkkwkkwk', 'kwwwwwwwwwwk', ' kwwwwwwwwk ', '  kwwkkkkk  ', '  kwk       ', '  kk        '],
    'look': ['  kkkkk     ', ' kccccck    ', 'kcwwccck    ', 'kcwccccck   ', 'kcccccck    ', 'kcccccck    ', ' kccccck    ', '  kkkkkonk  ', '       konk ', '        konk', '         kk '],
    'read': [' kkkk  kkkk ', 'kwwwwkkwwwwk', 'kwddwwwwddwk', 'kwwwwkkwwwwk', 'kwddwkkwddwk', 'kwwwwkkwwwwk', 'kwddwkkwddwk', 'krwwwkkwwwrk', ' krrrkkrrrk ', '  kkkkkkkk  '],
    'pick': ['  kkkkkk    ', ' kssssssk   ', '  kkkksssk  ', '     konskk ', '    konkssk ', '   konk ksk ', '  konk  ksk ', ' konk   ksk ', 'konk     k  ', 'knk         ', ' k          '],
    'axe': ['     kkkk   ', '    kssssk  ', '   kssssook ', '   ksssoosk ', '   kssooksk ', '    kookssk ', '    konkkk  ', '   konk     ', '  konk      ', ' konk       ', ' kkk        '],
    'hand': ['    kk      ', '   kffk     ', '   kffk     ', '   kffkkk   ', '   kffkffkk ', ' kkkffkffffk', 'kffkfffffffk', 'kfffffffffk ', ' kffffffffk ', '  kfffffffk ', '   kkkkkkk  '],
    'door': [' kkkkkkkk   ', ' kooooook   ', ' konnnnok   ', ' konnnnok   ', ' konnnnok   ', ' koooooyk   ', ' konnnnok   ', ' konnnnok   ', ' konnnnok   ', ' kooooook   ', 'kkkkkkkkkk  '],
    'chest': ['  kkkkkkkk  ', ' kooooooook ', 'kogooooogok ', 'kogooooogok ', 'kkkkkykkkkk ', 'kngnnynngnk ', 'kngnnnnngnk ', 'kngnnnnngnk ', 'kkkkkkkkkkk '],
    'rocket': ['     kk     ', '    krrk    ', '   krrrrk   ', '   kwwwwk   ', '   kwbbwk   ', '   kwbbwk   ', '   kwwwwk   ', '  krwwwwrk  ', ' krrwwwwrrk ', ' krkkkkkkrk ', '  k gyyg k  ', '     yy     '],
    'bus': [' kkkkkkkkkk ', 'krrrrrrrrrrk', 'krccrccrccrk', 'krccrccrccrk', 'krrrrrrrrrrk', 'kwwwwwwwwwwk', 'krrrrrrrrrgk', 'kkkkkkkkkkkk', ' kddk  kddk ', '  kk    kk  '],
    'mug': ['  www ww    ', ' wwwwwwww   ', 'kwwwwwwwwk  ', 'kgggggggkkk ', 'kgygygygk k ', 'kgygygygk k ', 'kgygygygk k ', 'kgygygygkkk ', 'kgggggggk   ', ' kkkkkkk    '],
    'music': ['     kkkkkk ', '     kvvvvk ', '     kkkkvk ', '     k  kvk ', '     k  kvk ', '     k  kvk ', '  kkkk kkvk ', ' kvvvkkvvvk ', ' kvvvkkvvvk ', '  kkk  kkk  '],
    'gear': ['    kkkk    ', ' kk kssk kk ', 'kssksssskssk', 'kssssssssssk', ' ksskkkkssk ', 'kssk    kssk', 'kssk    kssk', ' ksskkkkssk ', 'kssssssssssk', 'kssksssskssk', ' kk kssk kk ', '    kkkk    '],
    'flask': ['   kkkkkk   ', '    kwwk    ', '    kwwk    ', '    kwwk    ', '   kwwwwk   ', '  kwwwwwwk  ', '  kttttttk  ', ' kttwtttttk ', ' kttttttwtk ', ' kttttttttk ', '  kkkkkkkk  '],
    'box': ['  kkkkkkkk  ', ' koooggoook ', 'koooogoooook', 'kkkkkkkkkkkk', 'knnnnggnnnnk', 'knnnnggnnnnk', 'knnnnnnnnnnk', 'knnnnnnnnnnk', 'knnnnnnnnnnk', 'kkkkkkkkkkkk'],
    'bag': ['    kkkk    ', '   k    k   ', '  kk    kk  ', ' kkkkkkkkkk ', ' krrrrrrrrk ', ' krwrrrrwrk ', ' krrwwwwrrk ', ' krrrrrrrrk ', ' krrrrrrrrk ', '  kkkkkkkk  '],
    'drop': ['     kk     ', '    kbbk    ', '    kbbk    ', '   kbbbbk   ', '  kbbbbbbk  ', ' kbcbbbbbbk ', ' kbcbbbbbbk ', ' kbccbbbbbk ', '  kbbbbbbk  ', '   kkkkkk   ']
}
def act(mark):
    def f(c):
        w, h = max(len(r) for r in mark), len(mark); C = ramp('dcc8a8', 'f8ecd0', 'fffaea', 'ffffff')
        c.r(-9, -20, 18, 18, INK); c.r(-10, -19, 20, 16, INK); c.r(-9, -19, 18, 16, C[2]); c.r(-9, -4, 18, 1, C[0]); c.r(-9, -19, 18, 1, C[3])
        c.r(-3, -3, 6, 2, INK); c.r(-2, -1, 4, 1, INK); c.r(-1, 0, 2, 1, INK); c.r(-2, -4, 4, 2, C[1]); c.r(-1, -2, 2, 1, C[1])
        c.m(-(w // 2), -12 - (h + 1) // 2 + 1, mark, ACT)
    return f
for n, mark in ACTS.items(): art('act_' + n, 'common', shadow=None)(act(mark))
art('heart', 'common', shadow=None)(lambda c: c.m(-4, -7, [' kk kk  ', 'kpqkrrk ', 'kqrrrrk ', 'krrrrrk ', ' krrrk  ', '  krk   ', '   k    '], {'k': INK, 'p': WHITE[5], 'q': PINK[4], 'r': RED[3]}))
@art('pin', 'common', shadow=None)
def pin(c):
    # Where you're walking to: the point is at (0, 0)
    c.m(-6, -16, ['    bbbb    ', '  baaabbbb  ', ' baaabbbbbc ', ' baabwwbbbc ', 'baabwwwwbbbc', 'bbbbwwwwbbcc', 'bbbbbwwbbbcc', ' bbbbbbbbcc ', ' bbbbbbbbcc ', '  bbbbbbcc  ', '  bbbbbbcc  ', '   bbbbcc   ', '    bbcc    ', '    bbcc    ', '     bc     '], {'a': ramp('ff9a86')[0], 'b': ramp('f0302e')[0], 'c': ramp('b81a34')[0], 'w': WHITE[5]})
