"""
The rest of the Galactic Hub, in the manner of alien_hub.py: more shapes for each power, so no row repeats; what the station itself
has grown; and everything that stands about in the lanes. The rule for shops: an open shell with its tongue out is selling something.
"""
from px import *
from seafront import word
from hub import CORL
from outer_people import AMBER, PEARL, ROSEQ, SKY, NIGHT, LILAC
from alien_hub import *
from alien_hub import light_
P_ = 'hubgrown'; WARMW = (255, 214, 150); CYN = (125, 244, 255)

# ================================================================ Carnelian: hides and horns
@art('ah_carLong', P_, depth=18)
def car_long(c):
    """A long den, laid over somebody's ribs. It's restful, once you stop counting them."""
    hide(c, [(-50, 9), (-49, -14), (-40, -28), (-8, -34), (26, -31), (44, -20), (51, 9)], [(-12, -32, -14, 8), (16, -31, 18, 8)], ramp('34142c', '5c2038', '8c3440', 'bc5444', 'e48858', 'ffc890'))
    for i, x in enumerate((-20, 0, 20, 38)): h = 47 - i * 6; tusk(c, x + 7, 8, -13, h, 4, 1.1)
    tusk(c, 50, 8, 9, 22, 4, -.4); slit(c, -36, 9, 18, 28); tusk(c, -49, 9, 9, 36, 5, 1.1); veins(c, [[(8, 2), (11, -9), (8, -17)], [(28, 4), (31, -8)]]); c.light(-36, 12, 3, 'fire')
@art('ah_carHorn', P_, depth=18)
def car_horn(c):
    """The Print Shop: one enormous curled horn, with the works going on in the open end."""
    S = []
    for t in np.linspace(0, 1, 120): a = .9 - t * 8.6; k = 1 - t; R_ = 4 + 29 * k ** .75; S.append((2 + math.cos(a) * R_ * 1.05, -34 + math.sin(a) * R_, 2.4 + 14 * k ** .9, a))
    for lo, hi in ((60, 120), (0, 60)):
        for q, (dx, dy, f) in ((1, (0, 0, 1.08)), (2, (0, 0, .98)), (3, (-.16, -.18, .8)), (4, (-.34, -.38, .42))): [c.el(x + r * dx, y + r * dy, r * f, r * f, HORN[q]) for x, y, r, _ in S[lo:hi]]
        for n in range(lo + 4, hi, 7): x, y, r, a = S[n]; u, v = math.cos(a), math.sin(a); c.curve([(x - u * r, y - v * r), (x + v * r * .35, y - u * r * .35), (x + u * r, y + v * r)], HORN[1], 1)
    x, y = 14, -8; c.el(x, y, 19, 18, HORN[1]); c.el(x - .5, y - .5, 18, 17, HORN[4]); c.el(x, y, 14.4, 13.6, HIDE[0]); c.el(x, y + 1, 12.6, 12, ORANGE[2]); c.el(x, y + 2.4, 10, 9.6, ORANGE[3]); c.el(x, y + 4, 7, 7, GOLD[4]); c.glow(oval(x, y + 1, 12.6, 12), EMB); c.poly([(2, 6), (27, 6), (30, 11), (-1, 11)], HORN[3]); c.r(1, 6, 27, 1, HORN[5]); tusk(c, -26, 9, 6, 20, 4, .6)
    c.poly([(33, 4), (42, 1), (45, 8), (35, 11)], WHITE[4]); c.line(36, 5, 42, 3, HIDE[2]); c.line(37, 8, 42, 6, HIDE[2]); c.poly([(-39, 11), (-30, 5), (-23, 8), (-30, 12)], WHITE[4]); c.smoke(3, -66); c.light(17, 8, 3, 'fire')
@art('ah_carSpire', P_, depth=14)
def car_spire(c):
    """A watch-fire: as many horns as would stand up, tied round the middle, with somebody living in the bottom."""
    for x, dx, h, w in ((-18, 9, 76, 6), (18, -9, 76, 6), (-9, 1, 92, 6), (10, -2, 88, 6)): tusk(c, x, 6, dx, h, w, .3)
    hide(c, [(-25, 9), (-19, -24), (-6, -32), (8, -31), (20, -23), (26, 9)], [(12, -28, 15, 8)]); [c.r(-15, y, 31, 3, HIDE[2]) or c.r(-15, y, 31, 1, HIDE[4]) for y in (-50, -44)]
    c.poly([(-15, -78), (15, -78), (9, -66), (-9, -66)], HORN[2]); c.r(-16, -80, 32, 3, HORN[4]); c.poly([(-11, -80), (-9, -92), (-4, -86), (0, -102), (5, -88), (9, -94), (11, -80)], ORANGE[3]); c.poly([(-6, -80), (-3, -88), (0, -94), (4, -85), (6, -80)], GOLD[5]); c.glow(rect(-13, -103, 26, 23), GLOW['fire']); slit(c, -1, 9, 17, 25); tusk(c, -15, 9, 8, 30, 4, 1.1); c.light(0, -84, 6, 'fire'); c.light(0, 12, 2, 'fire')

# ================================================================ Prasnian: jade plates and gilt edges
@art('ah_praFan', P_, depth=18)
def pra_fan(c):
    """The Portrait House: a tail, spread. There's an eye on every plate, so that he's always looking."""
    for ring, n, L, w in ((0, 9, 74, 11), (1, 7, 52, 10)):
        for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)):
            a = math.pi * (.06 + .88 * i / (n - 1)); dx, dy = -math.cos(a), -math.sin(a); q = lambda l, s: (dx * l - dy * s, 2 + dy * l * .96 + dx * s); P = [q(12, -4), q(L * .62, -w), q(L * .9, -w * .7), q(L, 0), q(L * .9, w * .7), q(L * .62, w), q(12, 4)]; o = C(); m = polygon(P); o.fill(m, JADEQ[3 if dx < .3 else 2]); o.fill(m & polygon([q(12, 0), q(L, 0), q(L * .9, -w * .7), q(L * .62, -w), q(12, -4)]), JADEQ[4 if dx < .3 else 3]); o.line(*q(12, 0), *q(L * .6, 0), JADEQ[1]); e = m & ~(np.roll(m, 1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1) & np.roll(m, -1, 0)); o.fill(e, GILT[3 if dx > .2 else 4])
            x, y = q(L * .78, 0); o.el(x, y, 5, 5, GILT[2]); o.el(x, y, 4, 4, GILT[4]); o.el(x, y, 2.6, 2.6, INDIGO[1]); o.p(x - 1, y - 1, GRN); o.glow(oval(x, y, 2.6, 2.6), GRN); c.put(o)
    c.a[YY >= 10] = 0; plate(c, 0, 8, 17, 36); bow(c, 13, 13); c.light(0, 12, 3, '#96ffaa')
@art('ah_praBell', P_, depth=14)
def pra_bell(c):
    """The Herald's Loft: a bulb to live in, and a flower to shout out of."""
    c.curve([(0, -20), (-9, -52), (4, -70)], JADEQ[1], 9); c.curve([(-1, -20), (-10, -52), (3, -70)], JADEQ[3], 6); c.curve([(-3, -20), (-12, -52), (1, -70)], JADEQ[4], 2)
    c.poly([(-4, -66), (10, -64), (36, -88), (28, -112), (-6, -106), (-16, -92)], JADEQ[3]); c.poly([(-4, -66), (2, -65), (-1, -104), (-6, -106), (-16, -92)], JADEQ[4]); c.poly([(6, -65), (10, -64), (36, -88), (34, -96), (22, -86)], JADEQ[2]); c.el(8, -100, 26, 12, GILT[2]); c.el(7.4, -100.8, 25, 11, GILT[4]); c.el(8, -99.6, 21, 8.4, JADEQ[0]); c.el(9, -98, 15, 5.4, JADEQ[2]); c.glow(oval(8, -99.6, 21, 8.4), GRN); [c.poly([(8 + math.cos(a - .2) * 24, -100 + math.sin(a - .2) * 11), (8 + math.cos(a) * 33, -101 + math.sin(a) * 17), (8 + math.cos(a + .2) * 24, -100 + math.sin(a + .2) * 11)], GILT[4]) for a in np.arange(9) * math.pi * 2 / 9 + .2]; c.ball(12, -99, 3, 3, GILT, False)
    [plate(c, x, 6, 12, 38, -x * .3) for x in (-20, 20)]; plate(c, 0, 5, 17, 44); [plate(c, x, 10, 12, 27, x * .3) for x in (-24, 24)]; bow(c, 12, 12); c.light(8, -98, 3, '#96ffaa'); c.light(0, 12, 2, '#96ffaa')
@art('ah_praSpire', P_, depth=14)
def pra_spire(c):
    """Rank, in the form of a building: the higher you live the less you're allowed to say about the stairs."""
    for i, y in enumerate(range(-76, 7, 13)): w = 7 + i * 1.5; [plate(c, x, y + 8, w * .62, 27, x * .12) for x in (-w * 1.05, w * 1.05)]; plate(c, 0, y + 9, w * .8, 29); (c.fill(oval(0, y - 1, 1.6, 3.4), GRN), c.glow(oval(0, y - 1, 1.6, 3.4), GRN)) if i in (2, 3, 4) else None
    bow(c, 10, 11); c.ball(0, -99, 3.4, 3.4, GILT); c.light(0, 12, 2, '#96ffaa')

# ================================================================ Hyacinite: grown, and some of it isn't touching
def hexa(c, x, base, w, h, R, lid=5):
    """A six-sided crystal, standing up, with a flat top that shines."""
    c.poly([(x - w, base - 3), (x - w * .4, base), (x - w * .4, base - h), (x - w, base - h - 3)], R[4]); c.poly([(x - w * .4, base), (x + w * .5, base), (x + w * .5, base - h), (x - w * .4, base - h)], R[3]); c.poly([(x + w * .5, base), (x + w, base - 3), (x + w, base - h - 3), (x + w * .5, base - h)], R[1]); c.r(round(x - w * .4), base - h, 1, h, R[5]); c.poly([(x - w, base - h - 3), (x - w * .4, base - h), (x + w * .5, base - h), (x + w, base - h - 3), (x + w * .5, base - h - lid - 2), (x - w * .4, base - h - lid - 2)], R[5]); c.poly([(x - w * .5, base - h - 2), (x + w * .5, base - h - 2), (x + w * .3, base - h - lid), (x - w * .3, base - h - lid)], WHITE[5]); c.glow(polygon([(x - w, base - h - 3), (x + w, base - h - 3), (x + w * .5, base - h - lid - 2), (x - w * .4, base - h - lid - 2)]), PAL)
@art('ah_hyaLib', P_, depth=22)
def hya_lib(c):
    """The Library of Questions: steps of crystal, and the books. They're the flat ones. They'll come down if you ask them something."""
    for x, h, R in ((-30, 62, INDIGO), (-13, 78, PURPLE), (6, 88, INDIGO), (25, 70, TEAL), (41, 44, INDIGO), (-45, 38, PURPLE)): hexa(c, x, 6, 11, h, R)
    for x, h, R in ((-37, 26, SKY), (-20, 46, SKY), (20, 48, PURPLE), (36, 28, SKY)): hexa(c, x, 10, 11, h, R)
    for x, y, w, R in ((-34, -78, 9, ROSEQ), (-6, -104, 10, SKY), (22, -98, 8, ROSEQ), (42, -66, 9, SKY), (6, -120, 7, LILAC)): c.poly([(x - w, y), (x - w * .3, y - 5), (x + w, y - 3), (x + w * .3, y + 3)], R[5]); c.poly([(x - w, y), (x + w * .3, y + 3), (x + w * .3, y + 6), (x - w, y + 3)], R[3]); c.poly([(x + w * .3, y + 3), (x + w, y - 3), (x + w, y), (x + w * .3, y + 6)], R[2]); c.glow(polygon([(x - w, y), (x - w * .3, y - 5), (x + w, y - 3), (x + w * .3, y + 3)]), PAL)
    shard(c, [(-13, 10), (13, 10), (13, -42), (0, -58)], SKY); facet(c, 0, 11, 11, 28); c.light(0, 10, 4, '#becfff')
@art('ah_hyaRing', P_, depth=14)
def hya_ring(c):
    """A cell for thinking about one thing. It's the round one in the middle. It's been going round for a while."""
    c.poly([(-26, 9), (-20, -2), (20, -2), (27, 9), (12, 12), (-12, 12)], INDIGO[2]); c.poly([(-26, 9), (-20, -2), (20, -2), (14, 3), (-14, 3)], INDIGO[4])
    for a in np.linspace(-2.6, 3.0, 9): x, y = math.cos(a - 1.57) * 27, -42 + math.sin(a - 1.57) * 30; u, v = math.cos(a - 1.57), math.sin(a - 1.57); P = [(x - v * 6 - u * 5, y + u * 6 - v * 5), (x - v * 7 + u * 4, y + u * 7 + v * 4), (x + u * 14, y + v * 14), (x + v * 7 + u * 4, y - u * 7 + v * 4), (x + v * 6 - u * 5, y - u * 6 - v * 5)]; R = [PURPLE, SKY, ROSEQ][int(a * 3 + 9) % 3]; c.poly(P, R[3]); c.poly(P[:3] + [(x - u * 5, y - v * 5)], R[4 if u < .3 else 2]); c.line(*P[1], *P[2], R[5]); c.glow(polygon(P), PAL)
    c.ball(0, -42, 13, 13, LILAC); c.glow(oval(0, -42, 13, 13), (220, 180, 255)); facet(c, 0, 11, 9, 21); c.light(0, -42, 4, '#dcb4ff')

# ================================================================ Kitrinos: roe
@art('ah_kitBank', P_, depth=20)
def kit_bank(c):
    """The Bank of Everything: one very big bubble, banded, with a slot in it. You'll notice there's only the one slot, and it's for in."""
    for x, y, r, k in ((-43, -4, 12, 1), (43, -4, 12, 2), (-36, -62, 8, 0), (37, -60, 7, 0)): bub(c, x, y, r, k)
    c.ball(0, -36, 46, 45, ROE); m = oval(0, -36, 46, 45) & (YY < 11); c.a[YY >= 11] = 0
    for w in (17, 36): c.fill(m & oval(0, -36, w, 45) & ~oval(0, -36, w - 2.4, 45), GILT[2]); c.fill(m & oval(0, -36, w - .2, 45) & ~oval(0, -36, w - 1.4, 45), GILT[4])
    c.fill(m & (np.abs(YY + 38) < 5), GILT[2]); c.fill(m & (np.abs(YY + 39) < 4), GILT[4]); c.fill(m & (YY == -43), GILT[5]); [c.ball(x, -38, 2, 2, GILT, False) for x in range(-40, 42, 9)]; c.r(-13, -64, 26, 5, GILT[1]); c.r(-11, -63, 22, 3, NIGHT[0]); c.r(-13, -65, 26, 1, GILT[5]); c.el(7, -71, 5, 5, GILT[2]); c.el(6.4, -71.4, 4, 4, GILT[4]); c.el(6.6, -71, 2, 2, GILT[2]); burst(c, 0, 11, 14); c.light(0, 10, 4, '#ffd26e')
@art('ah_kitShow', P_, depth=16)
def kit_show(c):
    """The Show Home: a bubble with nothing the matter with it, on a gold stalk. The fruit is plastic."""
    c.poly([(-20, 10), (-8, -6), (8, -6), (20, 10)], GILT[2]); c.poly([(-20, 10), (-8, -6), (0, -6), (-5, 10)], GILT[4]); c.el(0, -38, 34, 33, GILT[2]); c.el(-.4, -38.6, 32.6, 31.6, (255, 236, 190)); g = oval(0, -38, 31, 30); c.fill(g, (252, 214, 150)); c.fill(g & (YY > -30), (236, 176, 120)); c.fill(g & (YY == -30), ROE[4]); c.glow(g, WARMW)
    c.ball(-14, -28, 8, 5, TEAL); c.ball(-14, -32, 9, 3, TEAL); c.ball(12, -26, 9, 4, ROSEQ); [c.ball(x, -31, 2.6, 2.6, R, False) for x, R in ((8, RED), (13, LEAF), (16, ORANGE))]; c.curve([(-1, -67), (2, -58), (0, -54)], GILT[3]); c.ball(0, -52, 4, 4, YOLK and ROE); c.curve([(-26, -50), (-20, -62), (-8, -66)], WHITE[5], 3); c.el(24, -20, 3, 4, WHITE[5]); burst(c, 0, 11, 9); [c.m(x, y, ['..a..', '.aaa.', 'aaaaa', '.aaa.', '..a..'], dict(a=WHITE[5])) for x, y in ((28, -72), (-38, -58))]; c.light(0, -30, 4, '#ffd26e')
@art('ah_kitPod', P_, depth=12)
def kit_pod(c):
    """The Guard Lodge: one bubble, one guard, one slit to look out of, warmly."""
    c.ball(0, -14, 21, 23, ROE); c.a[YY >= 10] = 0; c.fill(oval(0, -14, 21, 23) & (YY > 3) & (YY < 10), GILT[2]); c.r(-14, -28, 29, 9, GILT[1]); c.r(-13, -27, 27, 7, NIGHT[0]); [c.r(x, -26, 5, 5, WHITE[5]) or c.r(x + 2, -25, 2, 3, INK) for x in (-8, 3)]; c.glowr(-13, -27, 27, 7, YOLK); burst(c, 0, 11, 9); c.r(-1, -46, 2, 9, GILT[3]); c.ball(0, -48, 4, 4, RED); c.light(0, 10, 2, '#ffd26e')

# ================================================================ Moviton: on legs, one eye open
@art('ah_movNest', P_, depth=14)
def mov_nest(c):
    """The Net Loft: somebody's hull, as far off the ground as it'll go, with the net let down in case."""
    for a, k, f in ((-14, -36, -30), (14, 38, 32), (-4, -14, -13), (6, 18, 16)): leg(c, a, -40, k, -34, f)
    m = polygon([(-20, -34), (20, -34), (13, 6), (-9, 8)]); [c.line(x, -36, x * .55 + 2, 7, HORN[2]) for x in range(-18, 22, 6)]; [c.curve([(-20 + i * 2, y), (0, y + 5), (20 - i * 2, y)], HORN[3]) for i, y in enumerate(range(-30, 6, 7))]
    c.ball(0, -54, 34, 21, HULLM); h = oval(0, -54, 34, 21); c.fill(h & (YY == -50), CORL[4]); [c.fill(h & oval(0, -54, w, 21) & ~oval(0, -54, w - 1.1, 21), HULLM[1]) for w in (12, 25)]; peep(c, -18, -60, 6); hatch(c, 8, -38, 9); c.poly([(12, -72), (28, -98), (36, -94), (22, -68)], CORL[3]); c.poly([(12, -72), (28, -98), (31, -96), (17, -70)], CORL[5]); c.ball(-2, 5, 5, 4, PEARL); c.ball(8, 7, 4, 3.4, PEARL); c.light(8, -40, 3, '#ff7d6b')
@art('ah_movStack', P_, depth=14)
def mov_stack(c):
    """Three shells, three tenants. They've each told you there's only one."""
    leg(c, -18, -4, -30, -10, -28); leg(c, 20, -4, 31, -11, 29)
    for x, y, r, s in ((0, -12, 25, 1), (5, -48, 19, -1), (-3, -76, 14, 1)):
        c.ball(x, y, r, r * .86, HULLM); m = oval(x, y, r, r * .86); dx, dy = (XX - x) * s - r * .15, YY - y; d = np.hypot(dx, dy * 1.1); a = np.arctan2(dy, dx); q = np.mod(np.log(np.maximum(d, 1)) * 3.2 - a, 2 * np.pi); c.fill(m & (q < .9), HULLM[1]); c.fill(m & (q > .9) & (q < 1.7) & (XX < x + r * .3), HULLM[5]); c.ball(x + r * .15 * s, y, 3, 3, CORL, False)
    peep(c, 20, -58, 6); peep(c, -14, -84, 5); c.curve([(-3, -88), (-8, -100), (2, -106)], HULLM[3], 2); c.ball(3, -107, 3, 3, CORL); c.glow(oval(3, -107, 3, 3), CRLQ); hatch(c, 0, 11, 10); c.light(0, 8, 3, '#ff7d6b')

# ================================================================ What the station has grown
def shell(c, w=42, h=34, y=-13, R=NEB, I=ROSEQ, lip=11, tongue=True, n=15):
    """An open shell. Goods go on the lower lip. The tongue's out if it's selling."""
    rib = np.mod(np.arctan2(YY - y + 3, XX + .5) * n / np.pi, 1) < .5; m = oval(0, y - 1, w, h) & (YY < y); c.fill(m, R[3]); c.fill(m & rib, R[4]); q = m & (XX > w * .4); c.fill(q, R[2]); c.fill(q & rib, R[3]); c.fill(m & ~oval(1, y + .6, w, h), R[5]); i = oval(0, y, w * .84, h * .74) & (YY < y); c.fill(i, I[1]); c.fill(i & rib, I[2]); c.fill(oval(0, y, w * .62, h * .5) & (YY < y), I[3]); c.glow(i, WARMW)
    c.el(0, y + 9, w, lip + 1, R[1]); c.el(0, y + 6, w, lip, R[3]); c.fill(oval(0, y + 6, w, lip) & (XX < -w * .2), R[4]); c.el(0, y + 5, w * .9, lip * .74, I[4]); c.fill(oval(0, y + 5, w * .9, lip * .74) & (YY > y + 8), I[3])
    if tongue: c.poly([(-11, y + 8), (11, y + 8), (14, 7), (8, 11), (-8, 11), (-14, 7)], I[3]); c.poly([(-11, y + 8), (0, y + 8), (-3, 11), (-8, 11), (-14, 7)], I[4]); c.line(0, y + 10, 0, 8, I[2])
    [c.ball(x * w * .72, 6, w * .19, 4, R, False) for x in (-1, 1)]
def steam(c, x, y): c.smoke(x, y)
GRAPE = ramp('1c1038', '38205c', '5c3488', '8850b4', 'b884dc', 'e8c8fc'); SEA = ramp('0c2c4c', '144c70', '207898', '3cacb8', '84dcd0', 'd8fcf0'); SANDQ = ramp('5c3448', '8c5454', 'c08464', 'e4b47c', 'f8dca4', 'fffae0')
@art('ah_noodle', P_, depth=16)
def noodle(c):
    """Zsu's: noodles hung up to dry along the top lip, and a bowl you could wash in. People have."""
    shell(c, 43, 46, -13, SANDQ, RED); [c.curve([(x, -46 + abs(x) * .3), (x + (-1) ** i * 2, -36), (x + 1, -27 + (i % 3) * 3 + abs(x) * .1)], AMBER[5], 2) for i, x in enumerate(range(-26, 28, 5))]; c.ball(0, -13, 21, 14, CYQ, False);
    c.el(0, -20, 22, 6, CYQ[4]); c.el(0, -20, 19, 4.4, AMBER[4]); [c.curve([(x, -20), (x + 4, -24), (x + 8, -19)], AMBER[5]) for x in (-15, -7, 1, 7)]; c.ball(6, -22, 3, 2, CORL, False); c.line(10, -22, 24, -38, HORN[4], 2); c.line(13, -21, 29, -34, HORN[3], 2); steam(c, 0, -30); c.light(0, -8, 4)
@art('ah_tea', P_, depth=16)
def tea(c):
    """The Tea House: a flower that opens at seven, holds about a bath's worth, and is never hurried."""
    for a in (-1, 1): c.poly([(0, -6), (a * 22, -14), (a * 47, -4), (a * 38, 6), (a * 14, 8)], LEAF[3 if a < 0 else 2]); c.line(0, 0, a * 42, -4, LEAF[4 if a < 0 else 1])
    for i, a in enumerate((-1.25, 1.25, -.8, .8, -.36, .36)): x = math.sin(a); c.poly([(x * 8, -8), (x * 33 - 9, -36), (x * 46, -62 + abs(x) * 22), (x * 33 + 9, -36)], BLOSSOM[[2, 2, 3, 3, 4, 3][i]]); c.line(x * 10, -12, x * 44, -58 + abs(x) * 21, BLOSSOM[[3, 1, 4, 2, 5, 2][i]])
    t = C(); t.ball(0, -18, 29, 25, BLOSSOM); t.a[YY < -26] = 0; c.put(t); c.el(0, -27, 28, 8, BLOSSOM[5]); c.el(0, -27, 25, 6, JADEQ[2]); c.el(-3, -28, 16, 3, JADEQ[4]); c.glow(oval(0, -27, 25, 6), GRN); steam(c, -6, -36); steam(c, 9, -38); m = oval(0, -8, 15, 11) & (YY < -3); c.fill(m, GRAPE[0]); c.fill(m & (YY > -9), GRAPE[1]); c.glow(m, WARMW); [c.ball(x, -6, 3, 2.6, R, False) for x, R in ((-8, WHITE), (0, SKY), (8, WHITE))]; c.poly([(-15, -4), (15, -4), (10, 9), (6, 11), (-6, 11), (-10, 9)], ROSEQ[4]); c.poly([(0, -4), (15, -4), (10, 9), (6, 11), (0, 11)], ROSEQ[3]); c.light(0, -4, 3)
@art('ah_barber', P_, depth=16)
def barber(c):
    """Snell's: a shell with a fringe. The left half's had a trim. The right half's been waiting since Tuesday."""
    shell(c, 38, 40, -13, SEA, LILAC); r = random.Random(3)
    for x in range(-34, 35, 3): t = 1 - (x / 40) ** 2; y0 = -15 - 39 * math.sqrt(max(.05, t)); L = 9 if x < 0 else 26 + r.randint(-3, 5); k = r.choice([2, 3, 3, 4]); c.curve([(x * .9, y0 + 2), (x * 1.12, y0 - 7), (x * 1.16 + (2 if x > 0 else 0), y0 - 4 + L)], ORANGE[k], 3)
    c.ball(0, -20, 6, 5, PEARL, False); c.dome(0, -21, 7, 9, PURPLE, False); c.r(-9, -17, 19, 6, WHITE[4]); [c.line(-26, -18, -17, y, METAL[5], 2) for y in (-27, -9)]; c.el(-29, -20, 3, 3, GOLD[4]); c.el(-29, -14, 3, 3, GOLD[4]); c.light(0, -8, 3)
@art('ah_clinic', P_, depth=16)
def clinic(c):
    """The Clinic: a jelly, big enough to stand in, that hums when you're all right. It's humming."""
    for x in range(-30, 32, 6): c.curve([(x, -20), (x + (3 if x < 0 else -3), -6), (x * 1.06, 10)], CYQ[2 + (x // 6) % 2], 3) if abs(x) > 9 else None
    c.dome(0, -18, 37, 42, CYQ); m = oval(0, -18, 37, 42) & (YY < -18); c.el(-2, -38, 13, 12, CYQ[4]); c.el(-2, -38, 10, 9, WHITE[5]); [c.el(x, y, 4, 4, CORL[4]) for x, y in ((-6, -40), (2, -40))]; c.poly([(-10, -38), (6, -38), (-2, -29)], CORL[4]); c.glow(oval(-2, -38, 13, 12), CRLQ)
    [c.ball(x, -17, 5, 4, WHITE, False) for x in range(-35, 37, 10)]; b = rect(-9, -13, 19, 24); c.fill(b & (oval(.5, -2, 10, 13)), SEA[0]); c.fill(oval(.5, 4, 8, 6) & (YY < 10), SEA[2]); c.glow(oval(.5, -2, 10, 13), CYN); c.r(-13, 9, 27, 3, WHITE[4]); c.light(0, -36, 5, '#a4f6ff')
@art('ah_luggage', P_, depth=16)
def luggage(c):
    """Left Luggage: clams. You put your bag in, it shuts, and it opens for you or it doesn't open."""
    def clam(x, y, w, R, open_, item=None):
        c.el(x, y + 2, w, w * .42, R[1]); c.el(x, y, w, w * .42, R[3]); c.fill(oval(x, y, w, w * .42) & (XX < x - w * .2), R[4])
        if open_: c.el(x, y - 3, w * .9, w * .34, NIGHT[1]); item(x, y - 4) if item else None
        t = C(); t.ball(x, y - (7 if open_ else 1), w, w * .5, R, False); t.a[YY >= y - (6 if open_ else 1)] = 0; [t.line(x + q * w * .16, y - w * .5 - (6 if open_ else 0) + abs(q) * 1.5, x + q * w * .34, y - (7 if open_ else 2), R[2]) for q in (-2, -1, 0, 1, 2)]; c.put(t) if not open_ else c.put(t, 0, -w * .16)
    clam(-19, -40, 15, ROSEQ, False); clam(15, -42, 16, SEA, True, lambda x, y: c.r(x - 7, y - 4, 13, 5, ORANGE[3])); clam(-3, -53, 13, SANDQ, False); clam(-29, -14, 18, GRAPE, True, lambda x, y: (c.r(x - 6, y - 5, 12, 6, RED[3]), c.r(x - 6, y - 5, 12, 1, RED[5]))); clam(27, -16, 18, SANDQ, False); c.line(23, -48, 27, -58, HORN[4], 2); shell(c, 27, 26, -10, NEB, ROSEQ, 8, True, 11); c.box(-8, -19, 16, 9, AMBER, 0); c.r(-2, -22, 5, 3, AMBER[4]); c.light(0, -4, 3)
@art('ah_lost', P_, depth=16)
def lost(c):
    """Lost Property: a chambered shell, one chamber for every kind of thing. Shoes are three turns in."""
    x0, y0 = 4, -28; c.ball(x0, y0, 36, 34, SANDQ); m = oval(x0, y0, 36, 34); dx, dy = XX - x0 - 4, YY - y0 - 2; d = np.hypot(dx, dy * 1.05); a = np.arctan2(dy, dx); s = np.mod(np.log(np.maximum(d, 1.5)) * 3.3 - a, 2 * np.pi); c.fill(m & (s < .55), SANDQ[1]); c.fill(m & (s > .55) & (s < 1.2) & (XX < x0 + 10), SANDQ[5]); c.fill(m & (np.mod(a * 14 / (2 * np.pi), 1) < .05) & (d > 12), SANDQ[2])
    for x, y, R, k in ((-15, -42, SKY, 0), (1, -51, RED, 1), (19, -48, LEAF, 2), (29, -34, GOLD, 0), (-22, -26, PURPLE, 1)): c.el(x, y, 6.4, 6.4, SANDQ[1]); c.el(x, y, 5.2, 5.2, NIGHT[2]); c.glow(oval(x, y, 5.2, 5.2), WARMW); (c.ball(x, y + 1, 3, 3, R, False) if k == 0 else c.r(x - 3, y - 1, 6, 4, R[4]) if k == 1 else c.poly([(x, y - 3), (x + 3, y + 3), (x - 3, y + 3)], R[4]))
    c.el(-14, -3, 18, 15, SANDQ[1]); c.el(-14.4, -3.6, 17, 14, SANDQ[4]); c.el(-14, -3, 13.4, 11, NIGHT[1]); c.el(-14, 2, 11, 6, AMBER[3]); c.glow(oval(-14, -3, 13.4, 11), WARMW); c.poly([(-26, 3), (-2, 3), (2, 11), (-30, 11)], ROSEQ[4]); c.r(-29, 10, 30, 1, ROSEQ[2]); c.r(-22, -4, 7, 4, ORANGE[3]); c.ball(-8, -2, 3, 3, SKY, False); c.light(-14, 4, 3)
@art('ah_snooze', P_, depth=16)
def snooze_(c):
    """The Snooze: a bank of pods, somebody in each, all with their eye shut. One's still out, saying goodnight."""
    c.ball(0, -24, 49, 48, GRAPE, False); c.a[(YY >= 10)] = 0
    for j, (y, X) in enumerate(((-56, (-15, 15)), (-34, (-30, 0, 30)), (-12, (-31, 31)))):
        for i, x in enumerate(X): R = [SKY, ROSEQ, LILAC, JADEQ, SANDQ, CYQ, ROSEQ][(j * 3 + i) % 7]; c.el(x, y, 14, 9.6, GRAPE[0]); c.el(x - .4, y - .5, 13, 8.6, R[4]); c.fill(oval(x, y, 12, 8) & (YY > y + 2), R[3]); c.curve([(x - 6, y - 1), (x, y + 4), (x + 6, y - 1)], GRAPE[1], 1); [c.p(x + q, y + 3 - abs(q) // 3, GRAPE[1]) for q in (-4, 0, 4)]; c.glow(oval(x, y, 12, 8), (190, 160, 255))
    c.ball(0, 0, 15, 11, SANDQ, False); c.el(0, -2, 12, 6, GRAPE[0]); c.ball(-3, -4, 5, 5, LEAF); c.r(-6, -5, 2, 2, INK); c.r(-2, -5, 2, 2, INK); c.dome(-3, -7, 5, 5, RED, False); c.ball(2, -13, 2, 2, WHITE, False); c.fill(oval(1, 2, 12, 5) & (YY > -1), WHITE[4]); c.fill(oval(1, 2, 12, 5) & (YY > 3), WHITE[3]); [c.m(x, y, ['aaa', '.a.', 'aaa'], dict(a=WHITE[5])) for x, y in ((30, -74), (37, -83))]; c.light(0, 4, 3, '#dcb4ff')
@art('ah_bar', P_, depth=20)
def bar_(c):
    """The Long Way Round: somebody's saucer. They came in to ask the way, eleven years ago. The ramp's still down."""
    for x in (-34, 34): c.ball(x, 4, 9, 7, NEB, False)
    c.dome(0, -34, 26, 25, CYQ); c.glow(oval(0, -34, 26, 25) & (YY < -34), CYN); [c.ball(x, -36, 5, 6, R, False) or c.r(x - 2, -38, 2, 2, INK) or c.r(x + 1, -38, 2, 2, INK) for x, R in ((-12, LEAF), (1, ORANGE), (13, PURPLE))]; c.ball(0, -20, 60, 17, METAL); c.fill(oval(0, -20, 60, 17) & (np.abs(YY + 18) < 3), GRAPE[1]); [c.ball(x, -18, 3, 3, [CORL, GOLD, CYQ, ROSEQ][i % 4], False) or c.glow(oval(x, -18, 3, 3), [CRLQ, YOLK, CYN, (255, 160, 220)][i % 4]) for i, x in enumerate(range(-52, 54, 9))]
    c.el(0, -8, 34, 9, METAL[1]); c.fill(oval(0, -7, 13, 12) & (YY < 0) & (YY > -14), NIGHT[1]); c.glow(oval(0, -7, 13, 12) & (YY < 0) & (YY > -14), (255, 170, 210)); c.poly([(-11, -3), (11, -3), (18, 11), (-18, 11)], ROSEQ[3]); c.poly([(-11, -3), (0, -3), (-2, 11), (-18, 11)], ROSEQ[4]); [c.line(-12 - i * 2, i * 4, 12 + i * 2, i * 4, ROSEQ[2]) for i in range(3)]
    c.curve([(-20, -56), (-28, -66), (-24, -74)], METAL[3], 2); c.curve([(20, -56), (28, -66), (24, -74)], METAL[3], 2); c.fill(oval(0, -78, 56, 10), GRAPE[0]); c.fill(oval(0, -78, 56, 10) & ~oval(0, -78, 54, 8.6), ROSEQ[4]); word(c, 0, -80, 'THE LONG WAY ROUND', GOLD[4]); c.glow(oval(0, -78, 56, 10), (255, 160, 220)); c.light(0, -20, 6, '#ffa0dc')
@art('ah_announce', P_, depth=12)
def announce_(c):
    """The Announcer's Box: five trumpet-shells on a stalk. Whatever goes in the bottom comes out as "krrrsh"."""
    c.curve([(0, 6), (-4, -30), (0, -52)], NEB[1], 9); c.curve([(-1, 6), (-5, -30), (-1, -52)], NEB[3], 6); c.curve([(-3, 6), (-7, -30), (-3, -52)], NEB[5], 1); c.ball(0, 2, 19, 11, NEB); c.a[YY >= 11] = 0; hatchy = oval(0, 1, 8, 8) & (YY < 10); c.fill(oval(0, 1, 10, 10) & (YY < 10), ROSEQ[4]); c.fill(hatchy, GRAPE[0]); c.glow(hatchy, WARMW)
    for x, y, dx, dy, r, R in ((0, -50, -24, -8, 10, ROSEQ), (0, -50, 24, -10, 10, SEA), (0, -36, -20, 7, 7, SANDQ), (0, -38, 21, 6, 8, LILAC), (0, -54, 1, -20, 12, AMBER)):
        for t in np.linspace(0, 1, 14): c.el(x + dx * t, y + dy * t, 2 + (r - 2) * t * t, 2 + (r - 2) * t * t, R[3 if t < .9 else 4])
        a, b = x + dx, y + dy; c.el(a, b, r + 1, r + 1, R[4]); c.el(a, b, r - 2, r - 2, R[1]); c.el(a + .5, b + 1, r * .4, r * .4, R[0])
    c.light(0, 6, 2)
@art('ah_queue', P_, depth=12)
def queue_(c):
    """The Queue Office: a small shell with a very long tongue, and a number on every inch of it."""
    shell(c, 25, 29, -11, ROSEQ, GRAPE, 8, False, 11); c.ball(0, -19, 5, 5, SANDQ, False); c.r(-3, -20, 2, 2, INK); c.r(1, -20, 2, 2, INK); c.dome(0, -22, 5, 4, INDIGO, False); P = [(-2, -6), (4, 2), (-8, 6), (2, 9)]; c.curve([(0, -7), (14, -2), (6, 3)], CREAM[5], 6); c.curve([(6, 3), (-10, 4), (-16, 9)], CREAM[5], 6); c.r(-28, 6, 18, 6, CREAM[5]); [c.r(x, y, 2, 3, RED[3]) for x, y in ((2, -8), (8, -4), (4, 2), (-4, 4), (-12, 7), (-18, 7), (-24, 7))]; c.r(-9, -44, 19, 9, GRAPE[0]); [c.m(x, -42, g, dict(a=GOLD[4])) for x, g in ((-7, ['aaa', '..a', '.aa', '..a', 'aaa']), (-1, ['aaa', 'a..', 'aaa', '..a', 'aaa']), (5, ['aaa', 'a..', 'aaa', '..a', 'aaa']))]; c.glowr(-9, -44, 19, 9, GOLD[4]); c.light(0, -6, 2)
@art('ah_lampRoom', P_, depth=14)
def lamproom(c):
    """The Lamp Room: a great big sleepy lamp, with all the little ones asleep underneath."""
    for x in range(-24, 26, 8): c.curve([(x, -20), (x * 1.1, -8), (x * 1.05, 9)], CYQ[3], 2) if abs(x) > 6 else None
    for x, y in ((-19, -8), (19, -8), (-13, 2), (14, 2)): c.dome(x, y, 5, 6, CYQ, False); c.r(x - 5, y, 10, 1, WHITE[5]); c.glow(oval(x, y, 5, 6) & (YY < y), CYN); [c.r(x + q, y + 1, 1, 4, CYQ[4]) for q in (-3, 0, 3)]
    c.dome(0, -18, 31, 36, AMBER); m = oval(0, -18, 31, 36) & (YY < -18); c.el(-3, -33, 15, 11, AMBER[5]); c.glow(m, WARMW); [c.ball(x, -17, 4.6, 3.6, NEB, False) for x in range(-28, 32, 9)]; c.curve([(-9, -26), (-5, -22), (-1, -26)], AMBER[1], 1); c.curve([(4, -26), (8, -22), (12, -26)], AMBER[1], 1); c.fill(oval(.5, 1, 8, 13) & (YY < 10), GRAPE[1]); c.glow(oval(.5, 1, 8, 13) & (YY < 10), WARMW); c.r(-10, 9, 21, 2, NEB[4]); c.light(0, -26, 6)
@art('ah_fireproof', P_, depth=12)
def fireproof_(c):
    """The Fireproof Room: a stone egg, singed. Two buckets. One's for luck."""
    R = ramp('1c1828', '342c40', '544858', '7c6c78', 'a89ca0', 'd8d0cc'); c.ball(0, -20, 22, 30, R); c.a[YY >= 10] = 0; m = oval(0, -20, 22, 30) & (YY < 10); [c.curve([p, q, r], ORANGE[4], 1) for p, q, r in (((-14, -34), (-8, -28), (-11, -20)), ((10, -42), (6, -34), (12, -26)), ((15, -12), (10, -8), (14, 0)))]; c.fill(m & (YY < -40), R[1]); c.poly([(-9, -46), (-6, -60), (-2, -53), (1, -66), (5, -54), (8, -58), (9, -46)], ORANGE[3]); c.poly([(-5, -46), (-2, -54), (1, -59), (5, -50), (5, -46)], GOLD[5]); c.glow(rect(-10, -67, 20, 21), GLOW['fire'])
    d = oval(0, -1, 9, 12) & (YY < 10); c.fill(oval(0, -1, 11, 14) & (YY < 10), R[4]); c.fill(d, HIDE[0]); c.fill(oval(0, 3, 7, 8) & (YY < 10), ORANGE[3]); c.glow(d, EMB); [(c.poly([(x - 5, 1), (x + 5, 1), (x + 4, 10), (x - 4, 10)], CYQ[2]), c.el(x, 1, 5, 1.6, CYQ[4])) for x in (-24, 25)]; c.light(0, -50, 5, 'fire')
@art('ah_band', P_, depth=16)
def band_(c):
    """The Bandstand: one tall shell, to throw the silence to the back."""
    for i in sorted(range(-4, 5), key=lambda i: -abs(i)): a = i * .33; x, y = math.sin(a) * 40, -14 - math.cos(a) * 52; R = [ROSEQ, NEB][i % 2]; c.poly([(-4 + i * 3, 2), (x - 9, y + 5), (x, y - 5), (x + 9, y + 5), (4 + i * 3, 2)], R[4 if i < 1 else 3]); c.line(i * 3, 0, x, y - 3, R[5 if i < 1 else 2]); c.ball(x, y - 3, 3, 3, AMBER, False); c.glow(oval(x, y - 3, 3, 3), YOLK)
    c.el(0, 4, 38, 9, NEB[1]); c.el(0, 1, 38, 9, NEB[4]); c.el(0, 1, 34, 7, GRAPE[3]); c.el(-3, 0, 24, 4, GRAPE[4]); c.curve([(12, 1), (14, -16), (10, -24)], GOLD[3], 2); c.ball(10, -25, 3, 3, IRON); c.light(0, -8, 5)
@art('ah_shed', P_, depth=14)
def shed_(c):
    """The Potting Shed: a seed the size of a room. It's thinking of coming up, but it doesn't want to disturb the shelves."""
    c.poly([(-23, 10), (-27, -10), (-17, -34), (0, -46), (18, -34), (27, -10), (23, 10)], LEAF[2]); c.poly([(-23, 10), (-27, -10), (-17, -34), (0, -46), (-7, -26), (-10, 10)], LEAF[4]); c.poly([(-10, 10), (-7, -26), (0, -46), (7, -26), (11, 10)], LEAF[3]); [c.curve([(x, 10), (x * 1.3, -14), (0, -45)], LEAF[1], 1) for x in (-14, 13)]; c.curve([(0, -46), (-3, -58), (-13, -60)], LEAF[3], 3); c.poly([(-12, -58), (-24, -66), (-28, -58), (-18, -54)], LEAF[4]); c.poly([(-2, -54), (10, -66), (16, -60), (6, -52)], LEAF[3])
    d = oval(0, -2, 9, 14) & (YY < 10); c.fill(oval(0, -2, 11, 16) & (YY < 10), LEAF[5]); c.fill(d, GRAPE[0]); c.fill(d & (YY > 2), WOOD[2]); c.glow(d, WARMW); [c.ball(x, 7, 5, 4, SANDQ, False) or c.m(x - 1, -2, ['.a.', 'aba', '.a.', '.c.', '.c.'], dict(a=R[4], b=GOLD[4], c=LEAF[3])) for x, R in ((-26, ROSEQ), (27, PURPLE))]; c.light(0, 4, 2.4)
def coral(name, pts, R, seed, eye):
    """Rooms to let, all the way up: coral, with a light on in every hole."""
    @art(name, P_, depth=14)
    def f(c):
        r = random.Random(seed)
        for x0, y0, x1, y1, w in pts: n = 24; [(c.el(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w * (1 - i / n * .34), w * (1 - i / n * .34), R[2])) for i in range(n + 1)]; [(c.el(x0 + (x1 - x0) * i / n - w * .2, y0 + (y1 - y0) * i / n - w * .12, w * .72 * (1 - i / n * .34), w * .78 * (1 - i / n * .34), R[3])) for i in range(n + 1)]; [(c.el(x0 + (x1 - x0) * i / n - w * .42, y0 + (y1 - y0) * i / n - w * .2, w * .28 * (1 - i / n * .3), w * .5 * (1 - i / n * .3), R[4])) for i in range(n + 1)]
        for x0, y0, x1, y1, w in pts:
            L = math.hypot(x1 - x0, y1 - y0); k = max(1, int(L // 15)); [(lambda x, y: (c.el(x, y, 4.4, 5, R[1]), c.el(x, y, 3.2, 3.8, eye[r.choice([3, 4])]), c.glow(oval(x, y, 3.2, 3.8), eye[4])))(x0 + (x1 - x0) * (i + .7) / k + r.choice([-2, 1, 3]), y0 + (y1 - y0) * (i + .7) / k) for i in range(k)]; c.ball(x1, y1 - w * .4, w * .5, w * .3, R, False)
        c.a[YY >= 11] = 0; d = oval(0, 0, 8, 11) & (YY < 10); c.fill(oval(0, 0, 10.4, 13.4) & (YY < 10), R[5]); c.fill(d, GRAPE[0]); c.fill(oval(0, 5, 6, 6) & (YY < 10), eye[3]); c.glow(d, WARMW); c.r(-11, 10, 22, 2, R[4]); c.light(0, 6, 2)
coral('ah_coral0', [(0, 0, 0, -52, 15), (-8, -14, -24, -58, 9), (8, -20, 24, -76, 9), (0, -50, -6, -92, 9)], CORL, 3, AMBER)
coral('ah_coral1', [(-10, 0, -14, -44, 13), (10, 0, 12, -66, 13), (0, 0, 0, -28, 14), (-14, -40, -28, -66, 7), (12, -60, 26, -88, 7)], ROSEQ, 7, CYQ)
coral('ah_coral2', [(0, 0, 0, -34, 20), (-14, -24, -18, -54, 11), (14, -24, 18, -48, 11), (0, -34, 2, -72, 11)], SEA, 5, AMBER)
coral('ah_coral3', [(0, 0, -3, -70, 13), (4, -36, 21, -56, 8), (-4, -20, -22, -38, 8), (-3, -66, 8, -104, 8)], LILAC, 9, ROSEQ)

# ================================================================ Things in the lanes
@art('ah_fountain', P_, 8, depth=14)
def fountain_(c, f):
    """The Fountain of Accord: five spouts, one for each. They take it in turns."""
    c.el(0, 2, 60, 17, NEB[1]); c.el(0, -2, 60, 17, NEB[3]); m = oval(0, -2, 60, 17); rib = np.mod(np.arctan2((YY + 2) * 3.4, XX + .5) * 16 / np.pi, 1) < .5; c.fill(m & rib, NEB[4]); c.fill(m & (YY < -14), NEB[5]); w = oval(0, -3, 50, 12.6); c.fill(w, INDIGO[1]); [c.fill(w & (np.abs(np.hypot(XX / 50, (YY + 3) / 12.6) - k) < .03), INDIGO[3]) for k in ((f / 8) % .34 + .2, (f / 8) % .34 + .54)]; c.glow(w, (120, 110, 230))
    S = [(-36, -5, RED, EMB), (-19, -10, JADEQ, GRN), (0, -4, SKY, PAL), (19, -10, GOLD, YOLK), (36, -5, CORL, CRLQ)]; up = [0, 2, 4, 1, 3, 0, 2, 4]
    for i, (x, y, R, G) in enumerate(S):
        k = ((i * 2 - f) % 8) / 8; h = 22 + 40 * max(0, math.sin((f / 8 + i / 5) * 2 * math.pi)); c.ball(x, y, 6, 5, NEB, False); c.el(x, y - 3, 3.4, 1.8, R[1])
        for t in np.arange(0, 1, 1 / (h / 2.6)): y_ = y - 3 - h * t; c.r(x - (1 if t < .8 else 2), y_, 2 if t < .8 else 4, 2, R[4 if int(t * 9 + f) % 3 else 5])
        for s in (-1, 1):
            for t in np.linspace(.1, 1, 7): u = (t + f / 8 * .14); X, Y = x + s * u * 11, y - 3 - h + u * u * h * .9 - u * 6; c.r(round(X), round(Y), 2, 2, R[4 + (int(t * 7) + f) % 2])
        c.glow(rect(x - 14, y - h - 14, 28, h + 8), G)
    c.light(0, -20, 7, '#becfff')
@art('ah_board', P_, 6, depth=6)
def board_(c, f):
    """Departures: a soap film between two stalks. Everything on it is either boarding or a small mystery."""
    for s in (-1, 1): c.curve([(s * 34, 8), (s * 47, -14), (s * 43, -34)], NEB[2], 5); c.curve([(s * 34 - 1, 8), (s * 47 - 1, -14), (s * 43 - 1, -34)], NEB[4], 2); c.ball(s * 34, 7, 7, 4, NEB, False)
    c.el(0, -34, 47, 23, NEB[2]); c.el(-.4, -34.6, 46, 22, NEB[5]); g = oval(0, -34, 43, 19); c.fill(g, INDIGO[0]); c.fill(g & (XX + YY * 2 < -92), INDIGO[1]); c.glow(g, (90, 90, 190))
    for j in range(4):
        y = -46 + j * 7; w = [24, 34, 36, 30][j]; R = [CYQ, ROSEQ, GOLD, CYQ][j]; hot = (f // 1) % 6 == j; x = -w
        for i, n in enumerate((7, 3, 6 + j % 3)): [c.r(x + q * 3, y, 2, 4 if not hot else 3, R[5 if hot else 4]) for q in range(n) if x + q * 3 < w]; x += n * 3 + 5
        c.glowr(-w, y, 2 * w, 4, R[4])
    c.light(0, -30, 4, '#a4f6ff')
@art('ah_pot', P_, depth=6)
def pot(c):
    """An anemone. It's a sort of plant that's a sort of animal. It waves."""
    c.ball(0, 2, 12, 8, NEB, False); [c.curve([(x * .5, -2), (x * .9, -14), (x * 1.5 + 2, -21 + abs(x) * .6)], ROSEQ[4 if x < 2 else 3], 3) for x in (-10, 10, -6, 6, -2, 2)]; [c.ball(x * 1.5 + 2, -22 + abs(x) * .6, 2.6, 2.4, CYQ, False) or c.glow(oval(x * 1.5 + 2, -22 + abs(x) * .6, 2.6, 2.4), CYN) for x in (-10, -6, -2, 2, 6, 10)]
@art('ah_rope', P_, depth=3)
def rope_(c):
    """A bit of queue: two stalks holding hands."""
    [c.ball(x, 7, 5, 3, NEB, False) or c.curve([(x, 6), (x + s, -4), (x, -13)], NEB[4], 3) or c.ball(x, -15, 3.4, 3.4, ROSEQ, False) for x, s in ((-17, 2), (17, -2))]; c.curve([(-15, -12), (0, 3), (15, -12)], ROSEQ[3], 3); c.curve([(-15, -13), (0, 2), (15, -13)], ROSEQ[5], 1)
@art('ah_snail', P_, depth=6)
def snail(c):
    """A luggage snail. It'll get there. It's strapped on very well."""
    c.poly([(-24, 9), (-18, 4), (12, 3), (20, -6), (26, -4), (24, 5), (16, 9)], SANDQ[4]); c.r(-22, 8, 40, 2, SANDQ[2]); [c.line(23, -4, x, -16, SANDQ[4], 2) or c.ball(x, -17, 2.4, 2.4, WHITE, False) or c.p(x, -17, INK) for x in (20, 27)]; c.ball(-3, -9, 17, 14, GRAPE); c.box(-15, -30, 18, 11, AMBER, 4); c.box(-10, -41, 13, 8, SEA, 3); c.r(-8, -34, 3, 16, RED[3]); c.curve([(-20, -8), (-3, -20), (14, -8)], RED[3], 2)
@art('ah_pods', P_, depth=6)
def pods(c):
    """Freight. Whatever's in it, it's asleep."""
    for x, y, w, h, R in ((-12, 0, 13, 9, SEA), (13, 1, 12, 8, GRAPE), (0, -13, 13, 9, SANDQ)): c.ball(x, y, w, h, R); c.fill(oval(x, y, w, h) & (np.abs(XX - x) < 1.4), R[1]); c.r(round(x) - 3, y - 1, 7, 3, CREAM[5])
@art('ah_vend', P_, depth=6)
def vend_(c):
    """You press a bubble and it thinks about it. Then something comes out of the bottom, and it isn't what you pressed."""
    c.poly([(-13, 10), (-15, -20), (-8, -36), (8, -36), (15, -20), (13, 10)], ROSEQ[2]); c.poly([(-13, 10), (-15, -20), (-8, -36), (-2, -36), (-7, -18), (-6, 10)], ROSEQ[4]); [c.ball(x, y, 4, 4, R) or c.glow(oval(x, y, 4, 4), R[4]) for x, y, R in ((-6, -26, CYQ), (5, -27, GOLD), (-7, -16, LEAF), (4, -17, PURPLE), (10, -9, CYQ), (-3, -8, ORANGE))]; c.el(0, 3, 9, 4, GRAPE[0]); c.el(0, 5, 6, 2.6, ROSEQ[5]); c.ball(0, -39, 5, 4, AMBER, False); c.glow(oval(0, -39, 5, 4), YOLK); c.light(0, -20, 2, '#ffc4d4')
@art('ah_pond', P_, 4, shadow=None)
def pond_(c, f):
    m = lambda k: oval(-14, 1, 46 - k, 18 - k * .8) | oval(24, -1, 36 - k, 19 - k * .8); c.fill(m(0) & (YY < 20), NEB[1]); c.fill(np.roll(m(0), -2, 0), NEB[4]); c.fill(np.roll(m(2), -2, 0), NEB[5]); w = m(6); c.fill(w, NIGHT[1]); c.fill(w & np.roll(w, 3, 0), NIGHT[2]); r = random.Random(4)
    for i in range(34): x, y = r.randint(-52, 54), r.randint(-14, 15); (c.p(x, y, [WHITE[5], CYQ[4], GOLD[4]][i % 3]) if w[y + OY, x + OX] and (i + f) % 4 else None)
    x = [-20, -8, 6, 18][f]; y = [4, 1, 2, 6][f]; [c.p(x + a, y + b, CYQ[5]) for a, b in ((0, 0), (3, -2), (6, 0), (3, 2), (-3, -2), (-3, 2), (8, 0))]; c.glow(w, (90, 100, 190)); [c.ball(a, b, 5, 3, R, False) for a, b, R in ((-40, 10, ROSEQ), (47, 9, SEA), (-2, 15, NEB))]
@art('ah_tablet', P_, depth=4)
def tablet(c):
    """A page of crystal, in the air, at whatever height you are."""
    c.el(0, 7, 9, 4, INDIGO[2]); c.el(0, 6, 7, 3, INDIGO[4]); c.poly([(-15, -26), (9, -31), (15, -9), (-9, -4)], SKY[5]); c.poly([(-9, -4), (15, -9), (15, -6), (-9, -1)], SKY[2]); [c.line(-10 + i, -22 + i * 5, 7 + i, -26 + i * 5, INDIGO[3]) for i in range(3)]; c.glow(polygon([(-15, -26), (9, -31), (15, -9), (-9, -4)]), PAL); c.light(0, -14, 2, '#becfff')
@art('ah_ticker', P_, 4, depth=5)
def ticker_(c, f):
    """How it's all doing: bubbles. The ones on the right have been going up since you came."""
    c.el(0, 7, 36, 4, GILT[2]); c.el(0, 5, 36, 4, GILT[4])
    for i, h in enumerate((9, 16, 12, 22, 18, 30, 40)): x = -28 + i * 9.4; y = 1 - h + [0, -1, -2, -1][(f + i) % 4]; c.line(x, 4, x, y, GILT[3]); c.ball(x, y, 4.6, 4.6, [ROE, ROE, RED, ROE, RED, JADEQ, JADEQ][i]); c.glow(oval(x, y, 4.6, 4.6), [YOLK, YOLK, CRLQ, YOLK, CRLQ, GRN, GRN][i])
    c.light(20, -24, 3, '#ffd26e')
@art('ah_hidePosters', P_, depth=5)
def hposters(c):
    """A hide on a frame, for telling people things."""
    tusk(c, -34, 9, 6, 48, 4, .4); tusk(c, 34, 9, -6, 48, 4, .4); hide(c, [(-31, 2), (-29, -32), (0, -28), (29, -32), (31, 2), (0, -2)], [], ramp('3c1a30', '6c2c34', '8c4038', 'a85c44', 'd08858', 'ffdc94'))
    for x, y, w, h, R in ((-26, -26, 15, 14, CREAM), (-8, -24, 13, 17, AMBER), (9, -26, 15, 12, SEA), (-23, -10, 12, 9, ORANGE), (11, -11, 13, 9, CREAM)): c.r(x, y, w, h, R[4]); c.r(x, y, w, 1, R[5]); [c.r(x + 2, y + h - 4 + q * 2, w - 5, 1, HIDE[1]) for q in (0,)]
    word(c, -18, -23, 'QT', RED[2]); c.poly([(-5, -21), (-2, -15), (1, -21)], HIDE[2]); c.el(16, -20, 4, 3, SEA[1])
@art('ah_barricade', P_, depth=8)
def barricade_(c):
    """A barricade: horns, half a boat, somebody's bed, and a cushion for whoever's on watch."""
    c.ball(8, 6, 26, 14, HULLM, False); c.a[YY >= 10] = 0; hide(c, [(-34, 9), (-28, -10), (-8, -14), (4, 9)], [(-20, -11, -18, 8)]); [tusk(c, x, 9, dx, h, 4, .5) for x, dx, h in ((-30, -8, 34), (-12, 11, 30), (8, -9, 38), (22, 12, 30))]; c.ball(6, -8, 10, 5, PURPLE); c.r(-28, 3, 60, 3, HORN[2]); c.r(-28, 3, 60, 1, HORN[4])
def glowpole(name, draw, h, col):
    @art(name, P_, depth=4)
    def f(c): draw(c); c.light(0, -h, 4, col)
def emb_(c): tusk(c, -6, 8, 5, 30, 3, .5); tusk(c, 6, 8, -5, 30, 3, .5); c.poly([(-10, -26), (10, -26), (6, -17), (-6, -17)], HIDE[2]); c.r(-11, -28, 22, 3, HORN[4]); c.poly([(-7, -28), (-5, -37), (-1, -32), (1, -43), (4, -33), (7, -28)], ORANGE[3]); c.poly([(-3, -28), (0, -36), (4, -28)], GOLD[5]); c.glow(rect(-9, -44, 18, 16), GLOW['fire'])
def jad_(c): c.curve([(0, 8), (-5, -12), (0, -30)], JADEQ[1], 4); c.curve([(-1, 8), (-6, -12), (-1, -30)], JADEQ[4], 1); plate(c, -9, 9, 6, 14, -4); plate(c, 9, 9, 6, 14, 4); [plate(c, x, -26, 6, 17, x) for x in (-6, 6)]; c.ball(0, -36, 6, 7, GILT); c.fill(oval(0, -36, 4.4, 5.4), GRN); c.glow(oval(0, -36, 4.4, 5.4), GRN); plate(c, 0, -24, 6, 11)
def cry_(c): shard(c, [(-5, 9), (5, 9), (4, -20), (0, -30)], INDIGO); c.poly([(-6, -40), (0, -50), (6, -40), (0, -31)], SKY[4]); c.poly([(-6, -40), (0, -50), (0, -31)], WHITE[5]); c.glow(polygon([(-6, -40), (0, -50), (6, -40), (0, -31)]), PAL)
def roe_(c): c.el(0, 8, 8, 3, GILT[2]); c.curve([(0, 7), (6, -14), (0, -30)], GILT[2], 3); c.curve([(-1, 7), (5, -14), (-1, -30)], GILT[4], 1); [bub(c, x, y, r) for x, y, r in ((-6, -30, 6), (7, -32, 6), (0, -41, 8))]
def cor_(c): c.line(0, 8, -5, -10, HULLM[2], 3); c.line(-5, -10, 3, -28, HULLM[3], 3); c.ball(-5, -10, 3, 3, CORL, False); c.r(-6, 7, 12, 3, HULLM[2]); peep(c, 4, -33, 7)
glowpole('ah_lampCar', emb_, 32, 'fire'); glowpole('ah_lampPra', jad_, 34, '#96ffaa'); glowpole('ah_lampHya', cry_, 38, '#becfff'); glowpole('ah_lampKit', roe_, 36, '#ffd26e'); glowpole('ah_lampMov', cor_, 30, '#ff7d6b')
@art('ah_curl', P_, depth=5)
def curl(c):
    """Jade, trained into a curl. It salutes, very slowly."""
    c.ball(0, 5, 10, 5, GILT, False); c.curve([(0, 4), (-13, -12), (-3, -26)], JADEQ[2], 5); c.curve([(-3, -26), (9, -32), (9, -20)], JADEQ[2], 4); c.curve([(-1, 4), (-14, -12), (-4, -26)], JADEQ[4], 2); c.curve([(-4, -27), (8, -33), (8, -21)], JADEQ[4], 1); c.ball(6, -20, 3, 3, GILT, False); plate(c, 6, 4, 5, 14, 5)
