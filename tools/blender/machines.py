"""
Everything the player builds. Company style: cream shells, orange and teal trim, dark rubber
feet, one big moving part that says what the machine does. The second tier is bigger, busier
and picks up a glow. Six frames, looping.
"""
from kit import *
from kit import _finish
import nature as N, houses as H
from icons import _torus, fins
import hartley as HV; H.barrel, H.crate_ = HV.barrel, HV.crate_

CR, OR, TE, DK, GR, YE = '#fbf4e6', '#ff7d4d', '#3fb8b0', '#454b60', '#98a2b6', '#ffc93a'
P = lambda c: mat(c, 'paint')
M = lambda c: mat(c, 'metal')
def G(c, g=1.2, l=6): return mat(c, 'glass', glow=g, lit=l)
TAU = 2 * math.pi

def feet(w, d, y=0): [box(.2, .2, .1, (sx * (w / 2 - .12), y + sy * (d / 2 - .12), 0), P(DK), r=.03) for sx in (-1, 1) for sy in (-1, 1)]
def deck(w, d, c=GR, h=.12, z=.06, y=0): feet(w, d, y); box(w, d, h, (0, y, z), M(c), r=.04); return z + h
def ribs(x, y, z, w, h, n, c=DK, parent=None): [box(w, .03, h / n * .5, (x, y, z + i * h / n), P(c), r=.008, parent=parent) for i in range(n)]
def light(x, y, z, c='#7dffb0', r=.035): return ball(r, (x, y, z), G(c, 1.6, 9), sub=3)
def gauge(x, y, z, r=.09): slab(H.disc_pts(r, 20), .03, (x, y, z), P('#ffffff'), r=.006); _torus(r, r * .2, (x, y - .015, z), (math.pi / 2, 0, 0), M(DK)); tube([(x, y - .03, z), (x + r * .5, y - .03, z + r * .5)], r * .11, P('#e2543f'))
def pipe(pts, r=.06, c=GR, col=None): tube(pts, r, M(c)); [ball(r * 1.35, p, M(col or c), sub=3) for p in (pts[0], pts[-1])]
def spot(x, y, r=1.7, c='win'): point('light', (x, y, 0), r=r, c=c)
def smoke(x, y, z, **k): point('smoke', (x, y, z), **k)

def gear(r, t, n, m, parent=None, at=(0, 0, 0), hole=.3):
    pts = []
    for i in range(n): 
        for a, q in ((0, .82), (.18, 1), (.5, 1), (.68, .82)): t_ = TAU * (i + a) / n; pts.append((r * q * math.cos(t_), r * q * math.sin(t_)))
    e = empty(at, parent); slab(pts, t, m=m, r=.012, parent=e); cyl(r * hole, t * 1.3, (0, t * .65, 0), M(DK), rot=(90, 0, 0), r=.01, parent=e, n=20); return e
def bit(r, h, c, parent=None, at=(0, 0, 0)):
    """A drill bit, point down, with a spiral you can see turning."""
    e = empty(at, parent); lathe([(0, -h), (r * .35, -h * .7), (r, 0), (r * .8, .04), (0, .04)], m=M(c), parent=e, n=24); pts = [(r * 1.02 * (1 - t * .92) * math.cos(t * 15), r * 1.02 * (1 - t * .92) * math.sin(t * 15), -h * t * .96) for t in [i / 26 for i in range(27)]]; tube(pts, r * .13, M(DK), parent=e); return e
def pile(x, y, c, k='stone', n=6, r=.09, seed=0, glow=0):
    R = random.Random(seed); [N.boulder(r * R.uniform(.7, 1.1), (x + R.uniform(-.16, .16), y + R.uniform(-.12, .12), r * (.5 + (i > 3) * .9)), mat(c, k, glow=glow), seed + i) for i in range(n)]
def ingots(x, y, c, k='metal', s=.7): [box(.26 * s, .13 * s, .09 * s, (x + dx * s, y + dy * s, z * s), mat(c, k), r=.018, taper=.78) for dx, dy, z in ((-.13, 0, 0), (.15, .02, 0), (.01, .01, .09))]

# ---------------------------------------------------------------- drills
def drill(c=OR, bitc='#c8d0de', ore='#ff9a5a', big=0, ground='#8d8478', orek='metal', trim=TE, glow=None):
    def f():
        h = 1.35 + .42 * big; x0 = -.32; top = deck(1.75, 1.15); y = .05
        for sx in (-1, 1): tube([(x0 + sx * .36, y, top), (x0 + sx * .20, y, h)], .05, P(c)); tube([(x0 + sx * .36, y + .3, top), (x0 + sx * .20, y + .12, h)], .045, P(c))
        for t in (.35, .68): w = .36 - .16 * t; tube([(x0 - w, y - .01, top + (h - top) * t), (x0 + w, y - .01, top + (h - top) * t)], .03, P(CR))
        box(.62, .42, .26, (x0, y + .05, h - .04), P(CR), r=.06); box(.64, .44, .07, (x0, y + .05, h + .02), P(trim), r=.02); light(x0, y - .1, h + .26, glow or '#ff6b5a')
        cyl(.34, .09, (x0, y, top - .03), mat(ground, 'soil'), r=.03); [N.boulder(.07, (x0 + .3 * math.cos(a), y + .28 * math.sin(a), top + .05), mat(ground, 'stone'), i) for i, a in enumerate((0.3, 1.5, 2.7, 3.9, 5.1))]
        shaft_ = empty((x0, y, 0)); cyl(.055, .75, (0, 0, .5), M(GR), parent=shaft_); b = bit(.2 + .05 * big, .48, bitc, shaft_, (0, 0, .62)); 
        # The motor and its hopper
        box(.72, .8, .5 + .12 * big, (.48, .12, top), P(CR), r=.08); box(.74, .3, .1, (.48, -.0, top + .5 + .12 * big), P(c), r=.03); ribs(.62, -.295, top + .12, .3, .26, 4); gauge(.30, -.30, top + .28, .085); pile(.5, -.46, ore, orek, 5, .075, 3)
        if big: cyl(.09, .42, (.68, .3, top + .55), M(DK)); smoke(.68, .3, 1.2, small=1); pipe([(.2, .2, 1.0), (.0, .2, 1.25), (x0, .16, 1.3)], .05, GR); gb = [light(.22 + i * .13, -.30, top + .52, '#7dffb0' if i % 2 else YE, .028) for i in range(3)]
        spot(.2, -.6)
        def pose(f): t = f / 6; shaft_.location.z = .13 * math.cos(TAU * t) - .02; b.rotation_euler.z = -TAU * t / 1; 
        pose(0); return pose
    return f
def wheel_dig(c=OR, ore='#dfe8ff', big=0, orek='crystal', trim=TE):
    """A bucket wheel on tracks (the Moon's excavators)."""
    def f():
        for sy in (-1, 1): 
            box(1.0, .2, .26, (.32, sy * .36, 0), P(DK), r=.12); [cyl(.09, .22, (.32 + (i - 1.5) * .25, sy * .36 + .11, .13), M(GR), rot=(90, 0, 0), r=.02) for i in range(4)]
        box(.92, .74, .16, (.32, 0, .24), M(GR), r=.04); box(.6, .62, .5, (.46, 0, .38), P(CR), r=.09); H.window(.5, -.33, .52, .3, .22, frame=c, sill=False); box(.64, .66, .08, (.46, 0, .87), P(c), r=.03); light(.66, 0, .98, YE)
        R_ = .42 + .08 * big; ax = (-.42, -.04, .56 + .08 * big); tube([(.2, .22, .5), (-.42, .2, ax[2])], .06, P(c)); tube([(.2, -.26, .5), (-.42, -.22, ax[2])], .06, P(c)); w = empty(ax); _torus(R_ * .8, .06, (0, 0, 0), (math.pi / 2, 0, 0), P(trim)).parent = w; cyl(.12, .34, (0, .17, 0), M(DK), rot=(90, 0, 0), parent=w)
        for i in range(8): a = TAU * i / 8; e = empty((R_ * math.cos(a), 0, R_ * math.sin(a)), w, rot=(0, -math.degrees(a), 0)); box(.13, .28, .17, (.0, 0, -.085), M('#d5dce8'), r=.03, parent=e); tube([(0, 0, 0), (-R_ * .8, 0, 0)], .022, M(GR), parent=e)
        pile(-.72, -.42, ore, orek, 6, .085, 2, .25); pile(.95, -.2, ore, orek, 4, .07, 7, .25)
        if big: pipe([(.2, .1, .9), (0, .1, 1.2), (-.3, .1, 1.1)], .06, trim); [light(.26 + i * .14, -.33, .42, '#8fe6ff', .03) for i in range(3)]
        spot(0, -.6)
        def pose(f): w.rotation_euler.y = TAU / 8 * f / 6
        pose(0); return pose
    return f
def lumber(big=0):
    def f():
        top = deck(1.8, 1.1); wd = mat('#a5673c', 'wood'); lt = mat('#eebf86', 'wood')
        lg = empty((0, .06, top + .17)); cyl(.17, 1.0, (-.5, 0, 0), wd, rot=(0, 90, 0), r=.03, parent=lg); [cyl(.135, .012, (x, 0, 0), lt, rot=(0, 90, 0), r=.003, parent=lg) for x in (.5, -.512)]
        [box(.24, .07, .045, (.62, -.3 + (i % 2) * .09, .19 + (i // 2) * .048), lt, r=.01, rot=(0, 0, 90)) for i in range(0)]; [box(.62, .09, .05, (.5, -.42 + (i % 2) * .11, top + (i // 2) * .055), lt, r=.012) for i in range(5)]
        if not big:
            s = empty((.05, -.02, top + .2)); pts = []
            for i in range(18): a = TAU * i / 18; pts += [(.34 * math.cos(a), .34 * math.sin(a)), (.40 * math.cos(a + .1), .40 * math.sin(a + .1))]
            sb = slab(pts, .03, m=M('#dfe5ee'), r=.004, parent=s); s.rotation_euler.z = math.radians(90 - 28); cyl(.09, .08, (0, .04, 0), P(OR), rot=(90, 0, 0), parent=s); [cyl(.03, .035, (.22 * math.cos(a), .017, .22 * math.sin(a)), M(DK), rot=(90, 0, 0), parent=s, r=.004, n=14) for a in (0, 2.1, 4.2)]
            box(.5, .4, .46, (-.62, -.12, top), P(CR), r=.07); box(.52, .42, .08, (-.62, -.12, top + .44), P(TE), r=.025); gauge(-.62, -.335, top + .24, .09); light(-.46, -.12, top + .56, YE)
            def pose(f): sb.rotation_euler.y = -TAU / 18 * f / 6 * 1 - 0; lg.location.x = .06 * math.sin(TAU * f / 6); 
            for o in list(s.children): 
                if o is not sb: o.parent = sb
        else:
            for sx in (-1, 1): box(.14, .5, .95, (sx * .52, .02, top), P(CR), r=.04)
            box(1.24, .56, .24, (0, .02, top + .92), P(OR), r=.07); box(.5, .1, .12, (0, -.28, top + .98), P(TE), r=.03); cr = empty((0, .02, 0)); box(.24, .24, .2, (0, 0, top + .76), M(DK), r=.04, parent=cr); tube([(0, -.02, top + .3), (0, -.02, top + .8)], .022, mat('#8ff4ff', 'clay', glow=5, lit=14), parent=cr); ball(.07, (0, -.06, top + .32), mat('#eaffff', 'clay', glow=5, lit=16), parent=cr, sub=3); [light(-.3 + i * .15, -.3, top + 1.17, '#7dffb0', .03) for i in range(5)]
            def pose(f): cr.location.x = .28 * math.sin(TAU * f / 6)
        spot(0, -.6); pose(0); return pose
    return f
def arm(gem='#6fd8ff', gem2='#2f8fe0', c='#8f7be8', big=0, stone='#8f93a6'):
    """A jewelled robot arm grinding at a rock."""
    def f():
        top = deck(1.8, 1.1); N.boulder(.34, (-.45, 0, top + .16), mat(stone, 'stone'), 3); m = mat(gem, 'crystal', glow=.4, lit=1.6, col2=gem2, sss=.3); N.prism(.5, .1, (-.52, -.02, top + .26), m, (6, -14, 0)); N.prism(.38, .085, (-.32, -.1, top + .22), m, (12, 18, 0)); N.prism(.3, .07, (-.62, -.16, top + .14), m, (20, -26, 0))
        cyl(.3, .22, (.45, .05, top), P(CR), r=.05); cyl(.31, .06, (.45, .05, top + .06), P(c), r=.02); a1 = empty((.45, .05, top + .26)); box(.16, .18, .72 + .1 * big, (0, 0, 0), P(CR), r=.06, parent=a1); ball(.14, (0, 0, 0), P(c), parent=a1, sub=3); a2 = empty((0, 0, .74 + .1 * big), a1); ball(.13, (0, 0, 0), P(c), parent=a2, sub=3); box(.72, .15, .15, (-.36, 0, -.075), P(CR), r=.05, parent=a2); a3 = empty((-.72, 0, 0), a2); ball(.11, (0, 0, 0), P(c), parent=a3, sub=3); b = bit(.13 + .03 * big, .34, '#e8f4ff', a3, (0, 0, -.06)); sp = ball(.1, (0, 0, -.44), mat('#ffffff', 'clay', glow=3, lit=9), parent=a3, sub=2, lump=.5)
        [ball(.07, (.35 + i * .16, -.42, top + .05), mat(gem, 'crystal', glow=.5), rz=.09, sub=2) for i in range(3)]; light(.62, -.16, top + .2, '#7dffb0')
        if big: _torus(.42, .035, (-.45, 0, top + .5), (.25, 0, 0), mat(gem, 'paint', glow=1.2, lit=6)); [light(.3 + i * .1, -.25, top + .1, gem, .025) for i in range(4)]
        spot(-.2, -.6)
        def pose(f): t = TAU * f / 6; a1.rotation_euler.y = math.radians(-4 + 4 * math.sin(t)); a2.rotation_euler.y = math.radians(-14 + 6 * math.sin(t + .7)); a3.rotation_euler.y = -a1.rotation_euler.y - a2.rotation_euler.y; b.rotation_euler.z = -t; sp.scale = (1 + .5 * math.sin(t * 2),) * 3
        pose(0); return pose
    return f
def pumpjack(c=TE, fluid='#2c2838', big=0, trim=OR):
    def f():
        top = deck(.92, 1.05, h=.1); s = 1 + .22 * big; box(.42, .44, .34, (.18, .12, top), P(CR), r=.06); [tube([(sx * .1, .1 + sy, top), (0, .12, .92 * s)], .04, P(c)) for sx in (-1, 1) for sy in (-.12, .14)]
        be = empty((0, .12, .95 * s)); box(.92 * s, .13, .13, (0, 0, -.06), P(c), r=.04, parent=be); ball(.14, (-.46 * s, 0, 0), P(trim), rz=.2, ry=.08, parent=be, sub=3); box(.17, .22, .22, (.42 * s, 0, -.12), P(trim), r=.05, parent=be); rod = empty((-.40 * s, .02, 0)); cyl(.025, .62, (0, 0, .34), M(GR), parent=rod); cyl(.11, .22, (-.40 * s, .02, top), M(DK), r=.02); cyl(.14, .05, (-.40 * s, .02, top), P(trim), r=.015)
        cyl(.13, .26, (.12, -.33, top), P('#e8c23a' if fluid == '#2c2838' else CR), r=.03); cyl(.1, .01, (.12, -.33, top + .26), mat(fluid, 'glass', glow=0 if fluid == '#2c2838' else 1), r=.002); light(.32, -.11, top + .38, '#7dffb0'); spot(0, -.5, 1.3)
        def pose(f): a = .26 * math.sin(TAU * f / 6); be.rotation_euler.y = a; rod.location.z = .40 * s * math.sin(a) * 1.0
        pose(0); return pose
    return f
def gasser(c='#f2cf4a', trim=OR, big=0, ball_c=None):
    """A little pump that fills a glass bulb with something that glows."""
    def f():
        top = deck(.92, 1.0, h=.1); s = 1 + .2 * big; cyl(.3, .22, (0, .04, top), P(CR), r=.05); cyl(.31, .07, (0, .04, top + .05), P(trim), r=.02); g = mat(ball_c or c, 'crystal', glow=.7, lit=3.2, sss=.3); b = ball(.27 * s, (0, .04, top + .48 * s), g); [tube([(.30 * s * math.cos(a), .04 + .30 * s * math.sin(a), top + .2), (.33 * s * math.cos(a), .04 + .33 * s * math.sin(a), top + .5 * s), (.1 * math.cos(a), .04 + .1 * math.sin(a), top + .86 * s)], .026, M('#dfe5ee')) for a in (.5, 1.75, 3.0, 4.25, 5.5)]; cyl(.13, .1, (0, .04, top + .82 * s), P(trim), r=.03)
        be = [cyl(.15 - .015 * i, .055, (0, .04, top + .94 * s + i * .05), P(DK if i % 2 else CR), r=.02) for i in range(4)]; pipe([(.3, -.05, top + .1), (.44, -.2, top + .2), (.4, -.34, 0.02)], .05, GR, trim); light(-.2, -.25, top + .16, '#7dffb0', .03); spot(0, -.4, 1.7, 'lamp')
        def pose(f):
            t = TAU * f / 6; k = 1 + .06 * math.sin(t); b.scale = (k, k, k)
            for i, o in enumerate(be): o.location.z = top + .94 * s + i * (.05 + .022 * math.sin(t))
        pose(0); return pose
    return f

# ---------------------------------------------------------------- fire, power and pipes
def burner():
    b = mat('#c8694a', 'stone'); R = random.Random(2); cyl(.58, .1, (-.25, .05, 0), mat('#8d8478', 'stone'), r=.03)
    for j in range(5):
        r = .52 * math.cos(j * .26); n = max(6, int(15 * r / .52))
        for i in range(n): a = TAU * (i + .5 * (j % 2)) / n; box(TAU * r / n - .015, .16, .175, (-.25 + r * math.cos(a), .05 + r * math.sin(a), .08 + j * .17), b, r=.035, rot=(0, 0, math.degrees(a) + 90))
    ball(.5, (-.25, .05, .1), mat('#7a4030', 'soil'), rz=.82); cyl(.13, .5, (-.25, .05, .82), M(DK), r2=.11, r=.02); cyl(.16, .07, (-.25, .05, 1.28), M(DK), r=.02); smoke(-.25, .05, 1.4, big=1)
    slab([(-.2, 0), (.2, 0), (.2, .24), (.12, .36), (0, .4), (-.12, .36), (-.2, .24)], .12, (-.25, -.46, .1), M(DK), r=.02); fl = slab([(-.14, 0), (.14, 0), (.14, .2), (.08, .29), (0, .32), (-.08, .29), (-.14, .2)], .06, (-.25, -.51, .12), mat('#ff7a1e', 'clay', glow=2.2, lit=7, col2='#ffd860'), r=.01)
    N.ball if False else None; w = mat('#a5673c', 'wood'); [cyl(.075, .5, (.32 + .16 * (i % 3) + .08 * (i // 3), .25, .08 + .14 * (i // 3)), w, rot=(90, 0, 0), r=.015, n=18) for i in range(5)]; [cyl(.058, .01, (.32 + .16 * (i % 3) + .08 * (i // 3), -.252, .08 + .14 * (i // 3)), mat('#eebf86', 'wood'), rot=(90, 0, 0), r=.002, n=18) for i in range(5)]; pile(.66, -.42, '#4b4656', 'stone', 5, .07, 4); point('light', (-.25, -.6, 0), r=2.2, c='fire')
    def pose(f): fl.scale = (1, 1, 1 + .05 * math.sin(TAU * f / 6))
    pose(0); return pose
def furnace(c=OR, fire='#ff7a1e', fire2='#ffd860', w=1.75, trim=TE, tall=0, stacks=2, out=None, outk='stone', big=0, ring=False):
    """A long furnace: hot window, chimneys, something coming out of the end."""
    def f():
        top = deck(w, 1.1); L = w * .62; x0 = -w * .13; h = .62 + tall; box(L, .8, h, (x0, .08, top), P(CR), r=.12); box(L + .04, .84, .1, (x0, .08, top + .06), P(c), r=.03); box(L * .94, .7, .1, (x0, .08, top + h - .03), P(c), r=.04)
        n = 2 if w < 2.2 else 3; hot = mat(fire, 'clay', glow=1.8, lit=6, col2=fire2); fl = []
        for i in range(n): x = x0 + (i - (n - 1) / 2) * L / n * .92; box(L / n * .72, .06, h * .5, (x, -.33, top + h * .26), M(DK), r=.03); fl.append(box(L / n * .58, .05, h * .38, (x, -.36, top + h * .31), hot, r=.03)); ribs(x, -.392, top + h * .34, L / n * .58, h * .36, 3)
        for i in range(stacks): x = x0 + (i - (stacks - 1) / 2) * L * .5; cyl(.12, .42 + .1 * (i % 2), (x, .24, top + h), M(DK), r=.02); cyl(.145, .06, (x, .24, top + h + .38 + .1 * (i % 2)), P(c), r=.02); smoke(x, .24, top + h + .6 + .1 * (i % 2))
        bx = w / 2 - .24; pipe([(x0 + L / 2 - .05, .2, top + h * .7), (bx, .2, top + h * .75), (bx, .2, top + .3)], .07, GR, trim); box(.4, .6, .28, (bx, .02, top), P(trim), r=.05); 
        if out: ingots(bx, -.05 - .34, out, outk) if outk in ('metal', 'gold') else pile(bx, -.42, out, outk, 5, .075, 5, .3 if outk == 'crystal' else 0)
        light(bx, -.1, top + .33, '#7dffb0'); gauge(bx, -.29, top + .15, .075)
        if ring: _torus(.34 + h * .1, .05, (x0, .08, top + h * .5 + .1), (0, math.pi / 2, 0), mat(fire2, 'paint', glow=1.4, lit=7))
        point('light', (x0, -.7, 0), r=2.4, c='fire' if fire == '#ff7a1e' else 'lamp')
        def pose(f):
            for i, o in enumerate(fl): o.scale = (1, 1, 1 + .07 * math.sin(TAU * f / 6 + i * 2)); o.location.y = -.36 - .006 * math.sin(TAU * f / 6 + i)
        pose(0); return pose
    return f
def engine():
    top = deck(2.7, 1.05); cyl(.36, 1.35, (-1.08, .08, top + .44), P(TE), rot=(0, 90, 0), r=.08); [cyl(.375, .08, (x, .08, top + .44), M(YE), rot=(0, 90, 0), r=.015) for x in (-.98, -.45, .1)]; ball(.33, (-1.08, .08, top + .44), P(CR), rx=None) if False else cyl(.3, .06, (-1.14, .08, top + .44), P(CR), rot=(0, 90, 0), r=.02); [box(.16, .5, .2, (x, .08, top), M(DK), r=.03) for x in (-.8, -.05)]
    lathe([(.12, 0), (.11, .4), (.2, .56), (.2, .62), (.14, .62)], (-.75, .08, top + .74), M(DK)); smoke(-.75, .08, top + 1.4, big=1); lathe([(.12, 0), (.13, .12), (.07, .2), (0, .22)], (-.2, .08, top + .78), M(YE)); box(.52, .8, .74, (.5, .08, top), P(CR), r=.07); box(.62, .9, .08, (.5, .08, top + .74), P(OR), r=.03); fl = box(.3, .05, .24, (.5, -.34, top + .14), mat('#ff7a1e', 'clay', glow=2, lit=7, col2='#ffd860'), r=.03); ribs(.5, -.372, top + .16, .3, .22, 3); gauge(.5, -.34, top + .56, .08)
    w = empty((1.05, -.1, top + .42)); _torus(.36, .055, (0, 0, 0), (math.pi / 2, 0, 0), P(OR)).parent = w; [tube([(0, 0, 0), (.35 * math.cos(a), 0, .35 * math.sin(a))], .03, M(GR), parent=w) for a in [k * TAU / 5 for k in range(5)]]; ball(.08, (0, -.02, 0), M(YE), parent=w, sub=3); box(.2, .5, .42, (1.05, .22, top), P(CR), r=.05); pi = tube([(0, 0, 0), (-.62, 0, 0)], .03, M('#dfe5ee')); light(.72, -.1, top + .86, YE); point('light', (.5, -.7, 0), r=2.2, c='fire')
    def pose(f): a = -TAU * f / 6; w.rotation_euler.y = -a / 5 * 5; p = (1.05 + .2 * math.cos(a), -.2, top + .42 + .2 * math.sin(a)); pi.location = p; pi.rotation_euler.y = math.asin(.2 * math.sin(a) / .62) * 1
    pose(0); return pose
def solar():
    cyl(.16, .06, m=P(DK), r=.02); cyl(.05, .4, (0, .05, 0), M(GR)); e = empty((0, .02, .5), rot=(24, 0, 0)); box(.92, .92 * 1.15, .06, (0, 0, 0), P(CR), r=.03, parent=e); c = mat('#2f62c4', 'glass'); c2 = mat('#3f7ae0', 'glass'); [box(.265, .31, .03, ((i - 1) * .285, (j - 1) * .335, .045), c if (i + j) % 2 else c2, r=.015, parent=e) for i in range(3) for j in range(3)]; light(.3, -.42, .1, '#7dffb0', .03)
def battery():
    top = .05; box(.8, .72, .1, m=P(DK), r=.04); cyl(.33, .84, (0, 0, top), P(CR), r=.06); cyl(.335, .16, (0, 0, top + .7), P(TE), r=.05); cyl(.14, .1, (0, 0, top + .86), M(YE), r=.02); bars = [H.slab(H.disc_pts(.1, 4), .02) if False else box(.34, .05, .1, (0, -.32, top + .1 + i * .15), mat('#6dff9a', 'glass', glow=1.4 + .0 * i, lit=6), r=.02) for i in range(4)]; slab([(.02, 0), (.09, .11), (.02, .11), (.05, .22), (-.08, .08), (-.01, .08), (-.03, 0)], .03, (0, -.345, top + .72), P(YE), r=.004); spot(0, -.4, 1.1, '125,255,160')
    def pose(f): [setattr(o, 'scale', (1, 1, 1) if i <= [0, 1, 2, 3, 3, 3][f] else (1, .35, 1)) for i, o in enumerate(bars)]
    pose(0); return pose
def lab(big=0):
    def f():
        y = .28; H.stone_base(2.7, 1.75, y, h=.12, col='#aab2c4'); box(2.7, 1.75, .95 + .3 * big, (0, y, .08), P(CR), r=.16); h = 1.03 + .3 * big; box(2.74, 1.79, .12, (0, y, h - .1), P(TE), r=.05); yf = y - .885
        H.door(-.62, yf, .06, .46, .74, OR, '#ffffff', arch=False); H.window(.42, yf, .42, 1.1, .44, frame='#ffffff', sill=False, glass='#a8f0ff')
        dm = mat('#a8ecf4', 'glass', alpha=.5); ball(.62, (.55, y + .05, h), dm, rz=.62, cut=0); _torus(.62, .05, (.55, y + .05, h + .02), (0, 0, 0), P(OR)); fl = empty((.55, y + .0, h + .06)); lathe([(0, 0), (.2, .02), (.24, .1), (.08, .34), (.07, .46), (.09, .47)], m=mat('#b48cff', 'glass', glow=.8, lit=4), parent=fl); bu = [ball(r, (0, 0, 0), mat('#e2d2ff', 'clay', glow=1.5, lit=5), parent=fl, sub=2) for r in (.045, .035, .04, .03)]
        cyl(.05, .55, (-.85, y + .2, h), M(GR)); d = empty((-.85, y + .2, h + .6)); e2 = empty((0, 0, 0), d, rot=(50, 0, 0)); lathe([(0, 0), (.2, .04), (.34, .16), (.31, .16), (.18, .06), (0, .03)], m=P('#ffffff'), parent=e2); tube([(0, 0, 0), (0, 0, .3)], .015, M(GR), parent=e2); ball(.05, (0, 0, .31), G('#ff6b5a'), parent=e2, sub=3); emb = H.emblem('star', (-.62, yf - .06, h - .04), .13, YE) if False else None
        if big: [cyl(.13, .5, (x, y + .45, h), P(OR if i else CR), r=.04) for i, x in enumerate((-.35, -.1))]; [light(-1.2 + i * .2, yf - .02, h - .03, '#8fe6ff', .035) for i in range(13)]; box(.5, .06, .26, (1.05, yf - .0, .28), mat('#1c3a5a', 'glass', glow=0), r=.03) if False else None
        H.sign(-.62, yf - .06, .92 + .12 * big, .62, .26, '#7d5fd8', label='LAB', size=.2); point('light', (0, yf - .4, 0), r=2.6, c='180,220,255')
        def pose(f):
            t = f / 6; d.rotation_euler.z = math.radians(-35 + 25 * math.sin(TAU * t))
            for i, o in enumerate(bu): q = (t + i / 4) % 1; o.location = (.08 * math.sin(i * 2.1 + q * 5) * (1 - q * .5), .05 * math.cos(i * 3), .1 + q * .62)
        pose(0); return pose
    return f
def warehouse():
    y = .25; H.stone_base(2.75, 1.75, y, h=.12, col='#aab2c4'); box(2.7, 1.7, .8, (0, y, .08), P('#ffd9a0'), r=.05); m = mat(OR, 'paint'); n = 11
    for i in range(n): x = -1.4 + 2.8 * (i + .5) / n; pts = [(1.02 * math.cos(math.radians(a)) , .74 * math.sin(math.radians(a))) for a in range(0, 181, 12)]; o = slab([(p[0], p[1]) for p in pts], .24, (x, y, .84), m if i % 2 else mat('#ff9468', 'paint'), r=.03, rot=(0, 0, 90))
    yf = y - .86; box(1.2, .08, .82, (-.35, yf, .06), P('#ffffff'), r=.03); [box(1.06, .05, .13, (-.35, yf - .035, .08 + i * .145), M('#c3ccdb'), r=.02) for i in range(5)]; H.crate_(.78, yf - .12, .36); H.crate_(1.12, yf - .16, .28, '#6fd8ff'); H.crate_(.86, yf - .10, .26, None, .34); H.barrel(-1.18, yf - .14, .4, .16, TE); H.sign(-.35, yf - .12, .95, .8, .26, TE, label='STORE', size=.18); point('light', (-.3, yf - .4, 0), r=2.4, c='win'); [ball(.05, (x, yf - .08, .94), mat('#ffe2a0', 'glass', glow=.5, lit=16), sub=3) for x in (-1.05, .35)]
def chem(big=0, c='#ff6f61', c2='#ffc93a'):
    def f():
        top = deck(2.8, 1.9, y=.3); y = .35; tanks = [(-.92, .42, .95, CR, c), (-.05, .36, 1.2 + .15 * big, CR, TE)]
        for x, r, h, a, b in tanks: lathe([(r * .9, 0), (r, .08), (r, h * .8), (r * .7, h * .95), (0, h)], (x, y, top), P(a)); [lathe([(r * 1.015, z), (r * 1.025, z + .05), (r * 1.015, z + .1)], (x, y, top), P(b)) for z in (.12, h * .62)]; gauge(x, y - r - .02, top + h * .42, .1); cyl(.09, .1, (x, y, top + h - .03), M(DK), r=.02)
        cyl(.13, 1.25 + .2 * big, (.72, y + .4, top), M(DK), r2=.1, r=.02); cyl(.13, .08, (.72, y + .4, top + 1.2 + .2 * big), P(c), r=.02); smoke(.72, y + .4, top + 1.4 + .2 * big, big=1); box(.95, .85, .5, (.85, y - .22, top), P(c), r=.08); box(.7, .05, .26, (.85, y - .66, top + .13), mat('#ffb04a', 'glass', glow=1.0, lit=4), r=.04); bub = [ball(.05, (0, 0, 0), mat('#ffe9a8', 'clay', glow=1.6, lit=6), sub=2) for _ in range(5)]
        pipe([(-.92, y, top + .98), (-.75, y, top + 1.3), (-.3, y, top + 1.42), (-.05, y, top + 1.28 + .15 * big)], .055, c2); pipe([(.3, y - .05, top + .3), (.5, y - .3, top + .3)], .06, GR); pipe([(-.92, y - .42, top + .2), (-.92, y - .72, top + .12), (.2, y - .74, top + .12), (.42, y - .5, top + .2)], .05, TE); light(.85, y - .3, top + .55, '#ff6b5a'); H.barrel(1.18, -.42, .34, .14, '#e2543f', z=top - .05)
        if big: ball(.3, (.95, y - .15, top + .72), mat('#ffcf5a', 'crystal', glow=.6, lit=3)); _torus(.31, .03, (.95, y - .15, top + .72), (0, 0, 0), M(DK)); [light(.55 + i * .15, y - .665, top + .44, '#7dffb0', .025) for i in range(5)]
        point('light', (.6, -.6, 0), r=2.4, c='fire')
        def pose(f):
            for i, o in enumerate(bub): q = (f / 6 + i / 5) % 1; o.location = (.62 + i * .115, y - .685, top + .17 + q * .18); s = .5 + .7 * math.sin(q * math.pi); o.scale = (s, s, s)
        pose(0); return pose
    return f
def pad():
    st = mat('#b9c0ce', 'stone'); y = D; s = 1.42; lathe([(1.40, 0), (1.42, .05), (1.36, .11), (0, .11)], (0, y, 0), st, n=56); lathe([(1.18, .11), (1.18, .125), (1.02, .125), (1.02, .11)], (0, y, 0), P(OR), n=56); lathe([(.62, .11), (.62, .13), (0, .13)], (0, y, 0), M('#5c6378'), n=48); [box(.34, .09, .02, (.82 * math.cos(a), y + .82 * math.sin(a), .11), P('#ffffff'), r=.006, rot=(0, 0, math.degrees(a))) for a in [k * TAU / 8 for k in range(8)]]; [light(1.29 * math.cos(a), y + 1.29 * math.sin(a), .12, YE, .045) for a in [k * TAU / 8 + .39 for k in range(8)]]
    t = P(OR); X, Y = -1.05, y + .55
    for z in range(5): [tube([(X + sx * .15, Y + sy * .15, .08 + z * .42), (X + sx * .15, Y + sy * .15, .5 + z * .42)], .03, t) for sx in (-1, 1) for sy in (-1, 1)]; tube([(X - .15, Y - .15, .08 + z * .42), (X + .15, Y - .15, .5 + z * .42)], .02, P(CR)); [tube([(X - .15, Y + sy * .15, .5 + z * .42), (X + .15, Y + sy * .15, .5 + z * .42)], .022, t) for sy in (-1, 1)]
    box(.4, .4, .1, (X, Y, 2.17), P(CR), r=.03); box(.62, .12, .09, (X + .35, Y - .05, 1.62), P(CR), r=.03); light(X, Y, 2.32, '#ff6b5a', .05); box(.36, .3, .4, (1.15, y - 1.02, 0), P(CR), r=.05); light(1.15, y - 1.16, .45, '#7dffb0', .03); point('light', (0, y - .3, 0), r=2.8, c='lamp')

for n, f, pg in [('miner', drill(), 'earth'), ('miner2', drill(YE, '#ffd9a0', big=1), 'earth'), ('lumber', lumber(), 'earth'), ('lumber2', lumber(1), 'earth'), ('gemdrill', arm(), 'earth'), ('gemdrill2', arm(c='#ff6f9c', big=1), 'earth'), ('woodburner', burner, 'earth'),
                 ('woodburner2', furnace(out='#4b4656'), 'earth'), ('engine', engine, 'earth'), ('battery', battery, 'common'), ('pump', pumpjack(), 'earth'), ('pump2', pumpjack(OR, big=1, trim=TE), 'earth'), ('lab', lab(), 'earth'), ('lab2', lab(1), 'earth'), ('chemplant', chem(), 'earth'), ('chemplant2', chem(1, '#e8527a'), 'earth'),
                 ('methanestation', furnace('#e8b83a', '#ffc21e', '#fff2a0', 2.7, OR, stacks=3), 'common'),
                 ('excavator', wheel_dig(), 'moon'), ('excavator2', wheel_dig('#5b8fe8', big=1, trim=YE), 'moon'), ('methanepump', gasser(), 'venus'), ('methanepump2', gasser(trim=TE, big=1), 'venus'),
                 ('tidrill', drill('#9a6cf0', '#e2d2ff', '#c39cff', ground='#b0603e'), 'mars'), ('tidrill2', drill('#7a4be0', '#ffffff', '#c39cff', 1, '#b0603e', glow='#c39cff'), 'mars'), ('smelter', furnace('#f0563f', '#ff5f4a', '#ffc0a0', 2.7, TE, stacks=2, out='#ff8f7a', outk='crystal'), 'mars'), ('smelter2', furnace('#c8364f', '#ff5f4a', '#ffd0a0', 2.75, YE, .2, 3, '#ff8f7a', 'crystal', 1, True), 'mars'),
                 ('icedrill', drill('#4fa8e8', '#ffffff', '#cff3ff', ground='#dff4ff', orek='ice'), 'europa'), ('icedrill2', wheel_dig('#3f8fd8', '#cff3ff', 1, 'ice', '#ffffff'), 'europa')]: add(n, pg, f, frames=1 if n == 'warehouse' else 6)
for n, f, pg in [('solar', solar, 'common'), ('warehouse', warehouse, 'earth'), ('pad', pad, 'earth')]: add(n, pg, f)

# ---------------------------------------------------------------- the belt and beyond
def crab(c='#ffc93a', big=0, trim=OR):
    """The asteroid miner: a gold crab that chews rock."""
    def f():
        top = .34; [tube([(x, sy * .28, .4), (x + (x and math.copysign(.12, x)), sy * .58, .42), (x + (x and math.copysign(.2, x)), sy * .64, 0)], .055, M(DK)) for x in (-.75, 0, .75) for sy in (-1, 1)]; ball(.95, (.05, 0, .55), P(CR), ry=.52, rz=.34); shell_ = ball(.99, (.05, 0, .62), P(c), ry=.55, rz=.34, cut=.02); H.window(.35, -.52, .46, .36, .16, frame=trim, sill=False); [cyl(.1, .1, (x, .1, .92), M(DK), r=.02) for x in (.3, .6)]
        cl = []
        for sy in (-1, 1): e = empty((-.95, sy * .2, .5)); ball(.17, (-.08, 0, 0), P(trim), ry=.12, rz=.14, parent=e, sub=3); slab([(0, .06), (-.36, .14), (-.5, 0), (-.34, .02), (0, -.08)], .14, (-.1, 0, 0), P(c), r=.03, rot=(-90, 0, 0), parent=e); cl.append((e, sy))
        N.boulder(.24, (-1.18, -.05, .2), mat('#7d7468', 'stone'), 4); pile(1.12, -.36, '#ffcf4a', 'gold', 4, .075, 2); pile(.78, -.5, '#eef2f8', 'metal', 4, .07, 8); light(.05, -.1, .98, '#ff6b5a')
        if big: [lathe([(.1, 0), (.12, .2), (0, .34)], (x, .15, .92), P(trim)) for x in (-.4, -.05)]; [light(-.3 + i * .16, -.53, .72, '#7dffb0', .028) for i in range(4)]
        spot(0, -.7, 2)
        def pose(f):
            for e, sy in cl: e.rotation_euler.z = sy * (.18 + .3 * math.sin(TAU * f / 6))
        pose(0); return pose
    return f
def skimmer(c='#8fd8ff', trim=TE, big=0, bal=OR):
    """A balloon on a mast that sips gas from the clouds."""
    def f():
        top = deck(.95, 1.0, h=.1); box(.6, .55, .34, (0, .05, top), P(CR), r=.07); box(.62, .57, .08, (0, .05, top + .12), P(trim), r=.02); gauge(-.12, -.24, top + .26, .08); light(.16, -.24, top + .28, '#7dffb0'); h = 1.55 + .35 * big; cyl(.045, h, (0, .05, top + .2), M(GR)); [tube([(sx * .36, .05, top + .1), (0, .05, h * .8)], .012, M(GR)) for sx in (-1, 1)]; b = empty((0, .05, h + .42)); ball(.36, (0, 0, 0), P(CR), rx=None if False else None, parent=b) if False else ball(.36, (0, 0, 0), P(CR), rz=.3, parent=b); [ball(.363, (0, 0, 0), P(bal), ry=.11, rz=.303, rot=(0, 0, a), parent=b) for a in (20, 80, 140)]; cyl(.1, .08, (0, 0, -.36), M(DK), parent=b, r=.02); [tube([(sx * .3, -.05, -.05), (sx * .62, -.05, .12), (sx * .7, -.05, .3)], .02, M(GR), parent=b) for sx in (-1, 1)]; g = mat(c, 'crystal', glow=.9, lit=4); [ball(.07, (sx * .7, -.05, .33), g, parent=b, sub=3) for sx in (-1, 1)]; bl = [ball(.055, (0, 0, 0), g, sub=2) for _ in range(4)]; spot(0, -.4, 1.4, '150,215,255' if c == '#8fd8ff' else '255,180,235')
        def pose(f):
            b.location.z = h + .42 + .035 * math.sin(TAU * f / 6); b.rotation_euler.y = .05 * math.cos(TAU * f / 6)
            for i, o in enumerate(bl): q = (f / 6 + i / 4) % 1; o.location = (0, -.01, h * 1.02 - q * (h - .55))
        pose(0); return pose
    return f
def crusher(big=0, c='#8f6bd8'):
    def f():
        top = deck(2.7, 1.1); h = .75 + .15 * big; box(1.25, .85, h, (-.35, .08, top), P(CR), r=.08); lathe([(.36, h - .05), (.62, h + .4), (.66, h + .42), (.56, h + .4), (.3, h)], (-.35, .08, top), P(c), sq=.8); g1 = [gear(.27, .16, 9, M(GR), at=(-.35 + sx * .25, -.36, top + h * .48)) for sx in (-1, 1)]; rk = [N.boulder(.13, (-.35 + dx, .05, top + h + .36), mat('#6b5490', 'stone'), i) for i, dx in enumerate((-.25, 0, .24))]; [ball(.03, (-.35 + dx, -.08, top + h + .44), G('#c79cff'), sub=2) for dx in (-.2, .05, .26)]
        be = box(1.0, .42, .08, (.82, -.02, top + .1), P(DK), r=.04); it = [N.boulder(.08, (0, 0, 0), mat('#c79cff', 'crystal', glow=.8, lit=3), i) for i in range(4)]; [cyl(.075, .46, (x, .21, top + .14), M(GR), rot=(90, 0, 0)) for x in (.42, 1.22)]; light(.12, -.36, top + h - .1, '#ff6b5a'); 
        if big: _torus(.56, .045, (-.35, .08, top + h + .18), (0, 0, 0), mat('#c79cff', 'paint', glow=1.4, lit=6)); cyl(.11, .5, (.3, .35, top + h * .6), M(DK)); smoke(.3, .35, top + h + .3)
        spot(0, -.7, 2, '200,165,255')
        def pose(f):
            for i, g in enumerate(g1): g.rotation_euler.y = (1 if i else -1) * TAU / 9 * f / 6
            for i, o in enumerate(it): q = (f / 6 + i) / 4; o.location = (.4 + q * .85, -.04, top + .26 - max(0, q - .92) * 1.5)
            for i, o in enumerate(rk): o.location.z = top + h + .34 + .03 * math.sin(TAU * f / 6 + i * 2)
        pose(0); return pose
    return f
def coil(core='#ff9a3c', c=OR, big=0, trim=YE):
    """A long tube wrapped in glowing coils (plasma, antimatter)."""
    def f():
        top = deck(2.7, 1.1); L = 1.7; z = top + .5; [box(.36, .82, .95, (sx * 1.05, .08, top - .02), P(CR), r=.1) for sx in (-1, 1)]; [box(.38, .84, .12, (sx * 1.05, .08, top + .72), P(c), r=.04) for sx in (-1, 1)]; cyl(.25, L, (-L / 2, .08, z), mat(core, 'clay', glow=2.2, lit=6), rot=(0, 90, 0), r=.05); rs = []
        n = 5 + 2 * big
        for i in range(n): rs.append(_torus(.37 + .03 * big, .055, (-.72 + 1.44 * i / (n - 1), .08, z), (0, math.pi / 2, 0), P(trim if i % 2 else c)))
        p = [ball(.09, (0, 0, 0), mat('#ffffff', 'clay', glow=5, lit=12), sub=3) for _ in range(2)]; [light(sx * 1.05, -.35, top + .5, '#7dffb0') for sx in (-1, 1)]; [gauge(sx * 1.05, -.345, top + .28, .09) for sx in (-1, 1)]
        if big: [lathe([(.05, 0), (.045, .3), (.0, .32)], (sx * 1.05, .08, top + .9), M(DK)) for sx in (-1, 1)]; [ball(.09, (sx * 1.05, .08, top + 1.26), G(core, 2.5, 9), sub=3) for sx in (-1, 1)]
        spot(0, -.7, 2.6, {'#ff9a3c': 'fire'}.get(core, '255,120,220'))
        def pose(f):
            for i, r in enumerate(rs): k = 1 + .07 * math.sin(TAU * (f / 6 - i / n)); r.scale = (k, k, 1)
            for i, o in enumerate(p): q = (f / 6 + i / 2) % 1; o.location = (-.8 + 1.6 * q, -.17, z + .03)
        pose(0); return pose
    return f
def dyson(stage):
    def f():
        y = .35; top = deck(2.8, 1.85, y=y, h=.14); [box(.16, .16, .9, (sx * 1.15, y + .1, top), P(CR), r=.04) for sx in (-1, 1)]; [cyl(.1, .16, (sx * 1.15, y + .18, top + .92), M(YE), rot=(90, 0, 0)) for sx in (-1, 1)]; c = (0, y + .1, top + 1.0); s = empty(c); sun = ball(.36, c, mat('#ffb02e', 'clay', glow=2.6, lit=6, col2='#ff7a1e'), lump=.06)
        rings = [empty((0, 0, 0), s, rot=r) for r in ((70, 0, 0), (70, 60, 0), (70, -60, 0))][:max(1, stage)]; pl = mat('#4a78d8', 'glass'); 
        for k, e in enumerate(rings):
            _torus(.74, .03, (0, 0, 0), (0, 0, 0), M(YE)).parent = e; n = 12; m = {1: 3, 2: 12, 3: 12}[stage]
            for i in range(m): a = TAU * i / n; o = box(.30, .035, .24, (.74 * math.cos(a), .74 * math.sin(a), -.12), pl, r=.012, rot=(0, 0, math.degrees(a) + 90), parent=e); 
        tube([(-1.15, y + .1, top + .98), (-.78, y + .1, top + 1.0)], .045, M(GR)); tube([(1.15, y + .1, top + .98), (.78, y + .1, top + 1.0)], .045, M(GR)); box(.9, .3, .3, (0, -.42, top), P(CR), r=.05); [light(-.3 + i * .15, -.58, top + .18, YE if i % 2 else '#7dffb0', .03) for i in range(5)]; spot(0, -.7, 3.4, 'fire')
        def pose(f):
            t = TAU * f / 6
            for k, e in enumerate(rings): e.rotation_euler = (math.radians(70), math.radians((0, 60, -60)[k]), 0); e.rotation_euler.rotate_axis('Z', t / 12 * (1 if k % 2 == 0 else -1))
        pose(0); return pose
    return f
def starforge():
    y = D * .9; top = .16; lathe([(1.86, 0), (1.88, .08), (1.8, .16), (0, .16)], (0, y, 0), M('#8a93a8'), n=60, sq=1.0); lathe([(1.5, .16), (1.5, .19), (1.36, .19), (1.36, .16)], (0, y, 0), mat('#ff9a3c', 'paint', glow=1.3, lit=5), n=60)
    ar = []
    for k, a in enumerate((35, 145, 215, 325)): r = math.radians(a); e = empty((1.5 * math.cos(r), y + 1.35 * math.sin(r), top), rot=(0, 0, a + 180)); box(.34, .34, .34, m=P(CR), r=.06, parent=e); a1 = empty((0, 0, .34), e, rot=(0, 18, 0)); box(.15, .15, .85, m=P(OR), r=.04, parent=a1); ball(.11, (0, 0, .85), P(TE), parent=a1, sub=3); a2 = empty((0, 0, .85), a1, rot=(0, 72, 0)); box(.11, .11, .48, m=P(CR), r=.03, parent=a2); sp = ball(.07, (0, 0, .52), mat('#aef4ff', 'clay', glow=4, lit=14), parent=a2, sub=2, lump=.4); ar.append((a1, a2, sp, k))
    [box(.1, .8, .05, (x, y, top + .02), M(DK), r=.01) for x in (-.4, .4)]; box(.6, .34, .5, (-1.45, .0, .0), P(CR), r=.06); box(.4, .03, .2, (-1.45, -.18, .22), mat('#8ff4ff', 'glass', glow=1, lit=5), r=.02); point('light', (0, y - .5, 0), r=3.6, c='fire')
    def pose(f):
        for a1, a2, sp, k in ar: t = TAU * f / 6 + k * 1.6; a1.rotation_euler.y = math.radians(18 + 7 * math.sin(t)); a2.rotation_euler.y = math.radians(72 + 9 * math.cos(t)); s = .6 + .7 * abs(math.sin(t * 2)); sp.scale = (s, s, s)
    pose(0); return pose
def starship(parts):
    """The starship, taking shape: hull, wings, engines, then the star drive."""
    def f():
        w = P(CR); lathe([(.3, .1), (.4, .3), (.42, .8), (.34, 1.35), (.2, 1.75), (0, 1.95)], m=w if parts > 0 else M(GR)); lathe([(.345, 1.32), (.21, 1.74), (.01, 1.97)], m=P(OR)); lathe([(.428, .62), (.434, .68), (.428, .76)], m=P(TE)); e = empty((0, -.38, 1.08), rot=(-6, 0, 0)); _torus(.13, .03, (0, 0, 0), (math.pi / 2, 0, 0), P(TE)).parent = e; ball(.125, (0, .02, 0), H._pane('#ffd98a', 6), ry=.05, parent=e)
        if parts > 1: [slab([(0, .1), (.62, -.05), (.68, .25), (.3, .72), (0, .95)][::1] if sx > 0 else [(0, .95), (-.3, .72), (-.68, .25), (-.62, -.05), (0, .1)], .09, (sx * .34, 0, .15), P(OR), r=.03) for sx in (-1, 1)]; [box(.12, .12, .5, (sx * .98, 0, .1), w, r=.04) for sx in (-1, 1)]
        if parts > 2: [lathe([(.13, 0), (.17, -.04), (.12, .16), (.13, .34), (0, .4)], (x, -.12, .02), M(DK)) for x in (-.24, .24)]; [ball(.1, (x, -.12, .0), mat('#8ff4ff', 'clay', glow=3, lit=10), rz=.08, sub=3) for x in (-.24, .24)]
        if parts > 3: r = _torus(.72, .055, (0, 0, .72), (.3, .15, 0), mat('#5ff0c8', 'paint', glow=2, lit=8)); ball(.06, (0, 0, 2.0), G('#5ff0c8'), sub=3); point('light', (0, -.3, 0), r=2.4, c='120,255,220')
    return f
def extractor(big=0):
    def f():
        top = deck(.95, 1.0, h=.1, c='#6d6a90'); g = mat('#5ff0c8', 'crystal', glow=1.2, lit=4); [tube([(.4 * math.cos(a), .02 + .4 * math.sin(a), top), (.36 * math.cos(a), .02 + .36 * math.sin(a), .8), (.12 * math.cos(a), .02 + .12 * math.sin(a), 1.1 + .15 * big)], .045, P(CR)) for a in (.78, 2.35, 3.93, 5.5)]; o = ball(.2 + .04 * big, (0, .02, .62), g); rr = [_torus(.32, .025, (0, .02, .62), (0, 0, 0), mat('#ffffff', 'metal')) for _ in range(1 + big)]; cyl(.15, .12, (0, .02, 1.08 + .15 * big), P('#8f6bff'), r=.03); light(0, .02, 1.26 + .15 * big, '#5ff0c8', .05); lathe([(.24, top), (.2, top + .1), (.08, top + .16)], (0, .02, 0), P('#8f6bff')); spot(0, -.4, 1.8, '120,255,220')
        def pose(f):
            t = TAU * f / 6; o.location.z = .62 + .04 * math.sin(t); [setattr(r, 'rotation_euler', (.5 + i * 1.2, .5 * math.sin(t) + i, t * (1 if i == 0 else -1))) for i, r in enumerate(rr)]
        pose(0); return pose
    return f
def beacon(c, c2):
    def f():
        lathe([(.42, 0), (.4, .1), (.26, .16), (.2, .24)], m=P(CR)); lathe([(.19, .2), (.13, .8), (.1, 1.35), (.16, 1.42), (.14, 1.48), (0, 1.48)], m=P(CR)); [lathe([(.185 - .055 * k, .34 + .36 * k), (.18 - .055 * k, .42 + .36 * k), (.172 - .055 * k, .46 + .36 * k)], m=P(c2)) for k in range(3)]; o = ball(.19, (0, 0, 1.72), mat(c, 'crystal', glow=2, lit=8)); rs = [_torus(.3, .022, (0, 0, 1.72), (0, 0, 0), mat(c, 'paint', glow=1.2, lit=4)) for _ in range(2)]; [ball(.05, (.33 * math.cos(a), .33 * math.sin(a), .12), G(c), sub=3) for a in (3.6, 4.7, 5.8)]; spot(0, -.4, 2.6, ','.join(str(int(c[i:i + 2], 16)) for i in (1, 3, 5)))
        def pose(f): t = TAU * f / 6; o.scale = (1 + .08 * math.sin(t),) * 3; [setattr(r, 'rotation_euler', (1.1 * (1 if i else -1), .4 * math.sin(t + i * 3), 0)) for i, r in enumerate(rs)]
        pose(0); return pose
    return f
def stargate():
    y = D * .7; box(3.5, 1.5, .16, (0, y, 0), M('#8a93a8'), r=.06); box(2.3, .5, .1, (0, y - .85, 0), M('#aab2c4'), r=.04); z = 1.62; R_ = 1.38; g = empty((0, y, z)); _torus(R_, .19, (0, 0, 0), (math.pi / 2, 0, 0), P(CR)).parent = g; _torus(R_ - .17, .05, (0, -.05, 0), (math.pi / 2, 0, 0), mat('#5ff0c8', 'paint', glow=1.6, lit=6)).parent = g
    for i in range(9): a = TAU * i / 9 + math.pi / 2; e = empty((R_ * math.cos(a), -.1, R_ * math.sin(a)), g, rot=(0, -math.degrees(a) + 90, 0)); slab([(-.16, -.2), (.16, -.2), (.24, .18), (-.24, .18)], .26, m=P(OR if i % 3 == 0 else '#8f6bff'), r=.04, parent=e); ball(.055, (0, -.14, 0), G('#5ff0c8', 2.4, 9), parent=e, sub=3)
    [box(.5, .8, .62, (sx * 1.15, y, .1), P(CR), r=.09) for sx in (-1, 1)]; ev = mat('#2fd8b8', 'crystal', glow=.9, lit=3, col2='#4a6bff'); cyl(R_ - .16, .04, (0, y + .1, z), ev, rot=(90, 0, 0), r=.01, n=60); sw = empty((0, y - .0, z)); m = mat('#d8fff4', 'clay', glow=2.2, lit=6)
    for k in range(3): tube([(((R_ - .25) * t) * math.cos(k * TAU / 3 + t * 3.4), 0, ((R_ - .25) * t) * math.sin(k * TAU / 3 + t * 3.4)) for t in [j / 12 for j in range(13)]], .05, m, parent=sw, taper=.3)
    ball(.16, (0, 0, 0), mat('#ffffff', 'clay', glow=4, lit=10), ry=.05, parent=sw, sub=3); point('light', (0, y - 1, 0), r=4.4, c='120,255,220')
    def pose(f): sw.rotation_euler.y = -TAU / 3 * f / 6
    pose(0); return pose
def wonder(kind):
    def f():
        y = D * .95; st = mat('#f3e7cf', 'stone')
        for i, (r, h) in enumerate(((1.88, .16), (1.62, .16), (1.36, .16))): lathe([(r, i * .16), (r + .015, i * .16 + .05), (r - .03, i * .16 + h), (0, i * .16 + h)], (0, y, 0), st, n=60)
        z = .48; it = empty((0, y, 0))
        if kind == 'precious':
            [lathe([(.13, 0), (.09, .06), (.08, 1.0), (.14, 1.08), (.14, 1.14)], (1.05 * math.cos(a), y + 1.05 * math.sin(a), z), mat('#fffaf0', 'stone')) for a in [k * TAU / 8 + .39 for k in range(8)]]; lathe([(1.26, 1.62), (1.28, 1.7), (1.2, 1.8), (.9, 1.82), (.9, 1.62)], (0, y, 0), mat(YE, 'gold')); m = mat('#ff5f8f', 'crystal', glow=.6, lit=3, col2='#c03fd8', sss=.3); g = lathe([(0, 0), (.62, .62), (.62, .7), (.4, .95), (0, .97)], (0, 0, 1.5), m, n=8, parent=it); [N.prism(.5, .1, (.85 * math.cos(a), y + .85 * math.sin(a), z), mat(c, 'crystal', glow=.5, lit=2), (0, 0, 0)) for a, c in ((3.7, '#6fd8ff'), (4.4, '#ffcf4a'), (5.1, '#9dffb0'), (5.75, '#c39cff'))]; c = '255,170,210'
        elif kind == 'tech':
            lathe([(.7, 0), (.62, .5), (.5, .9), (.62, 1.0)], (0, y, z), P(CR)); [lathe([(r, zz), (r + .015, zz + .05), (r, zz + .1)], (0, y, z), P(TE)) for r, zz in ((.68, .12), (.58, .62))]; b = ball(.72, (0, 0, 2.0), mat('#5fb8f0', 'crystal', glow=.5, lit=2.6, col2='#4a5fe0')); b.parent = it; [_torus(rr, .035, (0, y, 2.0), r_, mat('#ffffff', 'paint', glow=.5, lit=2)) for rr, r_ in ((.95, (1.2, .3, 0)), (1.08, (1.7, -.4, 0)))]; [ball(.07, (0, 0, 0), mat('#ffffff', 'clay', glow=3, lit=9), sub=3) for _ in range(0)]; el = [ball(.09, (0, 0, 0), mat('#c8f4ff', 'clay', glow=3, lit=10), sub=3) for _ in range(3)]; [light(.66 * math.cos(a), y + .66 * math.sin(a), z + .32, '#8fe6ff', .045) for a in [3.5 + k * .35 for k in range(8)]]; c = '150,210,255'
        else:
            for k in range(3): a = k * TAU / 3 + math.pi / 2; tube([(1.05 * math.cos(a), y + 1.05 * math.sin(a), z), (.8 * math.cos(a), y + .8 * math.sin(a), z + 1.1), (.28 * math.cos(a), y + .28 * math.sin(a), z + 1.9)], .13, P(CR), taper=.6)
            b = ball(.52, (0, 0, 1.5), mat('#8dff9a', 'clay', glow=1.8, lit=6, col2='#3fd8a0'), lump=.05); b.parent = it; rr = [_torus(.78, .045, (0, y, 1.5), (0, 0, 0), mat(YE, 'gold')) for _ in range(2)]; slab([(.04, 0), (.3, .42), (.1, .42), (.18, .82), (-.24, .32), (-.03, .32), (-.09, 0)], .12, (0, y, 2.4), P(YE), r=.03); c = '150,255,170'
        [light(1.75 * math.cos(a), y + 1.75 * math.sin(a), .18, YE, .04) for a in [math.pi + k * math.pi / 8 for k in range(9)]]; point('light', (0, y - 1.2, 0), r=4, c=c)
        def pose(f):
            t = TAU * f / 6
            if kind == 'precious': it.rotation_euler.z = t / 8; it.location.z = .05 * math.sin(t)
            elif kind == 'tech': [setattr(o, 'location', (.98 * math.cos(t / 3 + k * TAU / 3), y + .98 * math.sin(t / 3 + k * TAU / 3) * .5, 2.0 + .82 * math.sin(t / 3 + k * TAU / 3 + 1))) for k, o in enumerate(el)]
            else: b.scale = (1 + .05 * math.sin(t),) * 3; [setattr(o, 'rotation_euler', (1.2 + k * .8, .35 * math.sin(t + k * 2), 0)) for k, o in enumerate(rr)]
        pose(0); return pose
    return f
for n, f, pg in [('astminer', crab(), 'belt'), ('astminer2', crab('#ff9a3c', 1, TE), 'belt'), ('skimmer', skimmer(), 'europa'), ('skimmer2', skimmer(big=1, bal=TE, trim=OR), 'europa'), ('heliumcollector', skimmer('#ffb8e8', '#e86bb0', 0, '#ff8fc8'), 'titan'), ('heliumcollector2', skimmer('#ffb8e8', TE, 1, '#e86bb0'), 'titan'), ('crusher', crusher(), 'titan'), ('crusher2', crusher(1, '#6f4bd0'), 'titan'),
                 ('heater', coil(), 'sol'), ('heater2', coil(big=1, c='#e8432f'), 'sol'), ('amdrive', coil('#ff5fcf', '#8f6bff', 0, '#ffffff'), 'sol'), ('amdrive2', coil('#ff5fcf', '#5f3fd8', 1, YE), 'sol'), ('dyson', dyson(1), 'sol'), ('dyson2', dyson(2), 'sol'), ('dyson3', dyson(3), 'sol'), ('starforge', starforge, 'sol'), ('stargate', stargate, 'sol'),
                 ('extractor', extractor(), 'stars'), ('extractor2', extractor(1), 'stars'), ('beacon', beacon('#ff7a64', OR), 'ooli'), ('beacon2', beacon('#8caaff', '#5f7ae8'), 'barnard'), ('beacon3', beacon('#fff4c8', YE), 'sirius'), ('wonder_precious', wonder('precious'), 'earth'), ('wonder_tech', wonder('tech'), 'earth'), ('wonder_energy', wonder('energy'), 'earth')]: add(n, pg, f, frames=6, rig='day' if pg == 'earth' else 'space')
for i in range(1, 5): add(f'starship{i}', 'sol', starship(i), rig='space')
