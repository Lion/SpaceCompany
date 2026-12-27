"""The resource icons: about 20 pixels square. Each has its own shape as well as its own colour."""
from px import *
def icon(name): return art('i_' + name, 'ui', shadow=None)
Y = -8                                                       # the middle of every icon

@icon('metal')
def metal(c):
    """Three bars, stacked."""
    def bar(x, y, R): c.poly([(x + 2, y), (x + 9, y), (x + 11, y + 6), (x, y + 6)], R[3]); c.r(x + 2, y, 7, 2, R[5]); c.r(x + 2, y + 2, 7, 1, R[4]); c.r(x, y + 5, 11, 1, R[1]); c.r(x + 8, y + 2, 2, 3, R[2])
    for x, y in ((-10, -5), (-1, -5), (-6, -12)): bar(x, y, METAL)
@icon('gold')
def gold(c):
    """One fat ingot."""
    ingot(c, GOLD); c.m(-3, -5, ['aa a', 'a  a'], {'a': GOLD[1]})
def ingot(c, R): c.poly([(-6, -13), (8, -13), (10, -3), (-10, -3)], R[3]); c.poly([(-6, -13), (8, -13), (6, -9), (-8, -9)], R[4]); c.r(-6, -13, 14, 1, R[5]); c.poly([(6, -9), (8, -13), (10, -3)], R[2]); c.r(-9, -4, 18, 1, R[1]); c.r(-7, -8, 5, 1, R[5])
@icon('silver')
def silver(c):
    """A stack of coins."""
    for y in (-3, -7, -11): c.fill(oval(0, y, 9, 4) | oval(0, y - 3, 9, 4) | rect(-9, y - 3, 18, 3), WHITE[2]); m = oval(0, y - 3, 9, 4); c.fill((oval(0, y, 9, 4) | rect(-9, y - 3, 18, 3)) & (XX < -4), WHITE[3]); c.fill(m, WHITE[5]); c.fill((oval(0, y, 9, 4)) & ~oval(0, y - 1, 9, 4), WHITE[1])
    c.fill(oval(0, -14, 6.6, 2.6), WHITE[3]); c.fill(oval(0, -13.6, 5.6, 1.8), WHITE[4]); c.r(-1, -15, 2, 2, WHITE[2])
@icon('titanium')
def titanium(c):
    """A big hexagonal nut."""
    R = PURPLE[:2] + ramp('7d74b4', 'a7a4d8', 'd2d2f2', 'ffffff'); P = [(-10, -8), (-5, -16), (5, -16), (10, -8), (5, 0), (-5, 0)]; c.poly(P, R[3])
    for i, k in enumerate((5, 5, 3, 1, 2, 4)): c.poly([P[i], P[(i + 1) % 6], (0, -8)], R[k])
    c.poly([(-8, -8), (-4, -14), (4, -14), (8, -8), (4, -2), (-4, -2)], R[3]); c.fill(polygon([(-8, -8), (-4, -14), (4, -14), (8, -8), (4, -2), (-4, -2)]) & (XX + YY < -11), R[4]); c.el(0, -8, 4.4, 4.4, R[5]); c.el(0, -8, 3.6, 3.6, R[1]); c.fill(oval(0, -8, 3.6, 3.6) & (YY < -9), R[0]); c.r(-1, -6, 3, 1, R[2])
@icon('wood')
def wood(c):
    def log(x, y): c.pipe(x, y, 13, 7, WOOD); c.r(x + 3, y + 3, 5, 1, WOOD[1]); c.r(x + 1, y + 5, 6, 1, WOOD[1]); c.el(x + 13, y + 3.5, 3.4, 3.5, WOOD[4]); c.fill(oval(x + 13, y + 3.5, 3.4, 3.5) & ~oval(x + 13, y + 3.5, 2.4, 2.4), WOOD[5]); c.el(x + 13, y + 3.5, 1, 1, WOOD[2])
    log(-10, -16); log(-8, -10); log(-10, -4)
@icon('charcoal')
def charcoal(c):
    R = ramp('120c20', '1e1730', '302842', '4a4260', '746c8c', 'aca6c0')
    for x, y, r in ((-5, -5, 5.4), (5, -5, 5), (0, -12, 5.4)): c.poly([(x - r, y + 1), (x - r + 2, y - r + 1), (x + 2, y - r), (x + r, y - 1), (x + r - 2, y + r - 1), (x - 3, y + r)], R[2]); c.poly([(x - r + 2, y - r + 1), (x + 2, y - r), (x, y - 1), (x - r + 1, y)], R[4]); c.poly([(x, y - 1), (x + r, y - 1), (x + r - 2, y + r - 1), (x, y + r)], R[1]); c.line(x - 2, y + 1, x + 1, y + 3, ORANGE[3]); c.p(x - 1, y + 2, GOLD[4])
@icon('gem')
def gem(c):
    """Cut like a ring stone."""
    R = PINK[:2] + ramp('d83c78', 'f7689a', 'ffa8c4', 'fff0f4'); c.poly([(-6, -16), (6, -16), (10, -11), (0, 0), (-10, -11)], R[3]); c.poly([(-6, -16), (6, -16), (3, -11), (-3, -11)], R[5]); c.poly([(-6, -16), (-3, -11), (-10, -11)], R[4]); c.poly([(-10, -11), (-3, -11), (0, 0)], R[4]); c.poly([(3, -11), (10, -11), (0, 0)], R[2]); c.poly([(6, -16), (10, -11), (3, -11)], R[3]); c.r(-10, -11, 20, 1, R[2]); c.r(-3, -11, 6, 1, R[4]); c.r(-7, -13, 2, 1, R[5])
@icon('lunarite')
def lunarite(c):
    """A crescent of moonstone."""
    m = oval(0, -8, 9, 9) & ~oval(5, -10, 7, 7); c.fill(m, INDIGO[3]); c.fill(m & (XX + YY < -13), INDIGO[4]); c.fill(m & (XX + YY < -18), INDIGO[5]); c.fill(m & (XX + YY > -3), INDIGO[2]); [c.el(x, y, r, r, INDIGO[2]) for x, y, r in ((-6, -7, 1.4), (-3, -2, 1.4), (-4.5, -13, 1))]; c.m(3, -14, [' a ', 'aba', ' a '], {'a': INDIGO[5], 'b': WHITE[5]}); c.p(7, -8, INDIGO[5])
@icon('silicon')
def silicon(c):
    """A chip."""
    for i in range(4):
        for x, y, w, h in ((-7 + i * 4, -18, 2, 3), (-7 + i * 4, -1, 2, 2), (-10, -15 + i * 4, 3, 2), (7, -15 + i * 4, 3, 2)): c.r(x, y, w, h, GOLD[3]); c.r(x, y, w, 1, GOLD[5])
    c.r(-8, -16, 16, 16, GREEN[2]); c.r(-8, -16, 16, 1, GREEN[4]); c.r(-8, -16, 1, 16, GREEN[3]); c.r(7, -15, 1, 15, GREEN[1]); c.r(-8, -1, 16, 1, GREEN[1]); c.r(-4, -12, 8, 8, SLATE[1]); c.r(-4, -12, 8, 1, SLATE[3]); c.r(-3, -11, 3, 3, SLATE[4]); c.p(5, -14, GREEN[5])
@icon('ice')
def ice(c):
    """Two ice cubes."""
    for x, y, r in ((-9, -8, 10), (0, -17, 9)): c.r(x, y, r, r, BLUE[4]); c.r(x + 2, y - 2 if y > -10 else y, r, 2, BLUE[5]) if y > -10 else None; c.r(x, y, r, 1, WHITE[5]); c.r(x, y, 1, r, WHITE[5]); c.r(x + r - 2, y + 1, 2, r - 1, BLUE[3]); c.r(x + 1, y + r - 2, r - 1, 2, BLUE[3]); c.r(x + 2, y + 2, 3, 2, WHITE[5]); c.r(x + 2, y + 4, 1, 2, WHITE[5]); c.r(x + r - 5, y + r - 5, 2, 2, WHITE[4])
    c.poly([(5, -2), (8, -2), (9, 1), (4, 1)], BLUE[4])
@icon('meteorite')
def meteorite(c):
    """A burning rock, falling."""
    c.poly([(9, -18), (3, -4), (-6, -9), (1, -14), (0, -17), (5, -15)], ORANGE[3]); c.poly([(5, -13), (2, -5), (-4, -9)], GOLD[4]); c.p(9, -18, RED[3]); c.line(8, -17, 7, -14, RED[3]); c.ball(-3, -5, 6.4, 6.2, DARKWOOD, False, 0); c.fill(oval(-3, -5, 6.4, 6.2) & (XX + YY > -4), DARKWOOD[1]); c.el(-5, -7, 1.6, 1.4, DARKWOOD[1]); c.el(-1, -4, 2, 1.6, DARKWOOD[0]); c.p(-5, -2, DARKWOOD[1]); c.p(-1, -9, ORANGE[3]); c.p(2, -8, ORANGE[3])
@icon('oil')
def oil(c):
    """A drop."""
    R = ramp('0e0a1c', '181228', '282040', '40365e', '6c62a0', 'c0b8ec')
    for j in range(19):
        w = [1, 1, 1, 2, 2, 3, 4, 5, 6, 7, 7, 8, 8, 8, 8, 7, 6, 5, 3][j]; c.r(-w, -18 + j, 2 * w, 1, R[2]); c.r(w - max(1, w // 3), -18 + j, max(1, w // 3), 1, R[1])
    c.r(-5, -9, 2, 6, R[4]); c.r(-5, -8, 1, 3, R[5]); c.r(-4, -3, 2, 1, R[4]); c.r(2, -4, 3, 1, PURPLE[3]); c.r(3, -5, 2, 1, TEAL[3])
@icon('fuel')
def fuel(c):
    """A jerrycan."""
    c.box(-8, -13, 15, 14, RED, 0, 3); c.poly([(-8, -13), (-5, -16), (3, -16), (7, -13)], RED[4]); c.r(-5, -16, 8, 1, RED[5]); c.r(4, -18, 4, 4, GOLD[3]); c.r(4, -18, 4, 1, GOLD[5]); c.r(-4, -18, 6, 1, RED[2]); c.r(-4, -18, 1, 3, RED[2]); c.r(1, -18, 1, 3, RED[2]); c.line(-5, -10, 3, -2, RED[1], 2); c.line(3, -10, -5, -2, RED[1], 2); c.r(-3, -8, 5, 5, CREAM[4]); c.m(-2, -8, ['  a ', ' aa ', ' aba', 'abb ', ' ab '], {'a': ORANGE[2], 'b': GOLD[3]})
@icon('energy')
def energy(c):
    c.poly([(1, -19), (8, -19), (3, -11), (8, -11), (-5, 2), (-2, -7), (-7, -7)], GOLD[3]); c.poly([(1, -19), (5, -19), (0, -10), (-3, -8), (-7, -7)], GOLD[5]); c.poly([(3, -11), (8, -11), (-5, 2), (0, -7)], GOLD[2]); c.r(-1, -11, 5, 3, GOLD[4])
@icon('science')
def science(c):
    """A flask."""
    c.poly([(-2, -13), (2, -13), (9, -1), (7, 1), (-7, 1), (-9, -1)], WHITE[4]); c.poly([(-4.5, -7), (4.5, -7), (8, -1), (6, 0), (-6, 0), (-8, -1)], GREEN[3]); c.r(-4, -7, 9, 1, GREEN[5]); c.poly([(2, -6), (5, -6), (8, -1), (6, 0), (2, 0)], GREEN[2]); c.r(-2, -18, 4, 6, WHITE[4]); c.r(1, -17, 1, 6, WHITE[2]); c.r(-3, -19, 6, 2, WHITE[5]); c.r(-3, -18, 6, 1, WHITE[2]); [c.r(x, y, w, w, GREEN[5]) for x, y, w in ((-3, -4, 2), (1, -2, 1), (0, -9, 1), (-1, -11, 1))]; c.line(-5, -4, -6, -2, WHITE[5])
def balloon_tank(R, mark):
    """Gas bottles: the same family, each with its own letters."""
    def f(c):
        c.tube(-6, -12, 12, 12, R); c.dome(0, -11, 6, 4, R, False); c.r(-4, -14, 3, 1, R[5]); c.r(-6, -1, 12, 1, R[0]); c.r(-2, -18, 4, 3, METAL[3]); c.r(-2, -18, 4, 1, METAL[5]); c.r(-4, -19, 8, 1, METAL[4]); c.r(-6, -9, 12, 7, CREAM[5]); c.r(4, -9, 2, 7, CREAM[3]); c.m(-(len(mark[0]) // 2), -8, mark, {'a': R[1]})
    return f
@icon('hydrogen')
def hydrogen(c): balloon_tank(BLUE, ['a  a', 'a  a', 'aaaa', 'a  a', 'a  a'])(c)
@icon('helium')
def helium(c):
    """A party balloon."""
    c.curve([(0, -2), (-2, 0), (1, 1)], WHITE[4]); c.ball(0, -10, 7.4, 8, PINK); c.poly([(-2, -3), (0, -4), (2, -3), (2, -1), (-2, -1)], PINK[2]); c.r(-4, -15, 2, 3, WHITE[5])
@icon('methane')
def methane(c):
    """The blue flame of a gas ring."""
    for x, h, w in ((-6, 9, 2.6), (6, 9, 2.6), (0, 17, 4.4)):
        for k, q in ((2, 1), (3, .8), (5, .45)): c.fill(polygon([(x, -h * q - 1), (x + w * q, -h * .36 * q - 1), (x + w * q * .7, -1), (x - w * q * .7, -1), (x - w * q, -h * .36 * q - 1)]), BLUE[k])
    c.r(-1, -4, 2, 3, ORANGE[4]); c.r(-9, -1, 18, 4, IRON[2]); c.r(-9, -1, 18, 1, IRON[4]); [c.r(x, 0, 2, 1, IRON[0]) for x in (-7, -1, 5)]; c.r(-9, 2, 18, 1, IRON[1])
@icon('plasma')
def plasma(c):
    """A crackling ball in a dish."""
    c.ball(0, -9, 8, 8, PURPLE, False); c.el(0, -9, 3, 3, PINK[4]); c.el(0, -9, 1.6, 1.6, WHITE[5]); [c.m(x, y, m, {'a': PINK[5]}) for x, y, m in ((-6, -14, ['a  ', ' a ', ' aa']), (3, -14, ['  a', ' a ', 'aa ']), (-6, -7, [' aa', 'a  ']), (3, -7, ['aa ', '  a', '  a']))]; c.r(-5, -15, 2, 1, WHITE[5]); c.poly([(-6, -1), (6, -1), (8, 2), (-8, 2)], IRON[2]); c.r(-6, -2, 12, 1, IRON[4])
@icon('antimatter')
def antimatter(c):
    """A black hole in a bright ring."""
    ring = oval(0, -8, 10, 4) & ~oval(0, -8, 7.6, 2.2); c.fill(ring, PINK[3]); c.ball(0, -8, 6, 7, PURPLE, False); c.el(0, -8, 4.6, 5.6, INK); c.el(1, -7, 3, 3.6, INDIGO[0]); c.fill(ring & (YY >= -8), PINK[4]); c.fill(ring & (YY >= -8) & (XX < 1) & (XX > -6), WHITE[5]); c.fill(ring & (YY >= -6) & (XX > 3), PINK[3]); c.r(-3, -13, 2, 1, PURPLE[5])
@icon('exotic')
def exotic(c):
    """A cluster of crystals."""
    for x, y, b, w, h in ((-5, -10, -6, 4, 9), (6, -12, 5, 4, 11), (0, -18, 0, 5, 17)): 
        L, M = x - w / 2, x + w / 2; c.poly([(x, y), (M + .5, y + 4), (M + .5, 0), (L - .5, 0), (L - .5, y + 4)], TEAL[3]); c.poly([(x, y), (L - .5, y + 4), (L - .5, 0), (x - .5, 0)], TEAL[4]); c.poly([(x + w * .2, y + 1), (M + .5, y + 4), (M + .5, 0), (x + w * .2, 0)], TEAL[2]); c.line(x - 1, y + 2, x - 1, y + 6, TEAL[5])
    c.r(-9, -1, 18, 2, DARKWOOD[2]); c.r(-9, -1, 18, 1, DARKWOOD[4]); [c.p(x, y, GOLD[5]) for x, y in ((-8, -13), (9, -15), (-5, -17))] if 0 else None
