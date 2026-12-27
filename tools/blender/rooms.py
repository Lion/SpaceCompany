"""The prologue's interiors: the flat, the station and the office. Readable first: each thing
is one clear, slightly oversized shape."""
from kit import *
import nature as N, houses as H
from icons import _torus
from machines import P, M, G, CR, OR, TE, DK, GR, YE, light, spot
W = lambda c: mat(c, 'wood')
C = lambda c: mat(c, 'cloth')
OAK, OAKD = '#c08a58', '#8a5a3c'
def scr(c='#8fe0ff', g=1.1, l=4): return mat(c, 'glass', glow=g, lit=l)

# ---- hung on the wall (y at the wall, no ground shadow)
def on_wall(z=.45): return empty((0, -.1, z))
def frame(w, h, c, inner, e): box(w, .07, h, (0, 0, -h / 2), W(c), r=.025, parent=e); box(w - .12, .03, h - .12, (0, -.035, -h / 2 + .06), P(inner), r=.01, parent=e)
def calendar(): e = on_wall(); box(.56, .04, .8, (0, 0, -.4), P('#fffaf0'), r=.015, parent=e); box(.56, .05, .2, (0, -.005, .2), P('#e2543f'), r=.015, parent=e); [box(.06, .02, .06, (-.18 + i * .12, -.03, .06 - j * .13), P('#e2543f' if i == 0 else '#c9c0b4'), r=.004, parent=e) for i in range(4) for j in range(3)]; _torus(.055, .013, (-.18, -.035, .09 - .13), (math.pi / 2, 0, 0), P('#e2543f')).parent = e
def picture(): e = on_wall(); frame(.8, .7, OAKD, '#24386a', e); [ball(.03, (x, -.06, z), mat('#fff2b0', 'clay', glow=1), sub=2, parent=e) for x, z in ((-.22, .16), (.05, .2), (.24, .1))]; ball(.09, (-.1, -.05, -.12), mat('#f3c09a', 'skin'), ry=.03, parent=e); ball(.12, (.1, -.05, -.08), mat('#e8bfa0', 'skin'), ry=.03, parent=e); ball(.12, (.1, -.045, .0), P('#f1efe9'), ry=.02, rz=.06, parent=e)
def window(rain=True):
    e = on_wall(.86); box(1.8, .1, 1.3, (0, .02, -.65), P('#efe9e0' if rain else '#c3ccdb'), r=.04, parent=e); box(1.6, .03, 1.1, (0, -.04, -.55), mat('#8fa0b8' if rain else '#1d2450', 'glass', glow=.5 if rain else .2, lit=.9, col2='#5c6a84' if rain else '#5a4a8a'), r=.02, parent=e)
    for i, (x, w, h) in enumerate(((-.62, .3, .4), (-.3, .26, .62), (.0, .3, .34), (.3, .24, .7), (.6, .32, .48))): box(w, .02, h, (x, -.055, -.54), P('#66748c' if rain else '#2a2f58'), r=.004, parent=e); [box(.05, .015, .05, (x + dx, -.068, -.54 + z), mat('#ffd98a', 'clay', glow=1.4, lit=3), r=.002, parent=e) for dx in (-.06, .06) for z in [k * .13 + .06 for k in range(int(h / .14))] if (i * 7 + int(z * 50) + int(dx * 100)) % (3 if rain else 2) == 0]
    if not rain: [ball(.013, (x, -.06, z), mat('#ffffff', 'clay', glow=2, lit=4), sub=1, parent=e) for x, z in ((-.5, .38), (-.1, .44), (.2, .4), (.62, .36))]
    [box(.06, .05, 1.14, (x, -.06, -.57), P('#fffaf0' if rain else '#dfe5ee'), r=.012, parent=e) for x in (0,)]; box(1.9, .24, .07, (0, -.1, -.7), P('#fffaf0' if rain else '#dfe5ee'), r=.02, parent=e)
    dr = [ball(.018, (0, 0, 0), mat('#dff0ff', 'clay', glow=.8), rz=.06, sub=2, parent=e) for _ in range(9 if rain else 0)]; sat = None if rain else ball(.028, (0, 0, 0), mat('#ffffff', 'clay', glow=4, lit=8), sub=2, parent=e)
    if rain: [ball(.26, (sx * .92, -.05, .1), C('#7f8f6f'), ry=.08, rz=.62, parent=e, sub=3) for sx in (-1, 1)]
    def pose(f):
        for i, o in enumerate(dr): q = (f / 6 + i * .37) % 1; o.location = (-.7 + i * .175, -.075, .5 - q * 1.0)
        if sat: q = f / 6; sat.location = (-.3 + .3 * q, -.07, .28 + .1 * q)
    pose(0); return pose
def clock(): e = on_wall(.5); cyl(.34, .08, (0, .04, 0), P(DK), rot=(90, 0, 0), parent=e); cyl(.29, .03, (0, -.03, 0), P('#fffaf0'), rot=(90, 0, 0), parent=e); [box(.02, .01, .05, (.23 * math.sin(a), -.07, .23 * math.cos(a) - .025), P(DK), r=.002, parent=e) for a in [k * math.pi / 6 for k in range(12)]]; tube([(0, -.075, 0), (-.13, -.075, -.08)], .022, P(DK), parent=e); tube([(0, -.075, 0), (-.18, -.075, .1)], .016, P(DK), parent=e); ball(.03, (0, -.08, 0), P('#e2543f'), parent=e, sub=3)
def poster(kind):
    def f():
        e = on_wall(.95 if kind == 'cat' else .62)
        if kind == 'cat': box(.74, .03, .98, (0, 0, -.49), P('#ffd98a'), r=.01, parent=e); box(.62, .02, .6, (0, -.02, -.18), P('#8fd8ff'), r=.008, parent=e); tube([(-.28, -.04, .3), (.28, -.04, .32)], .025, W(OAKD), parent=e); ball(.13, (0, -.05, .1), C('#ff9a4a'), ry=.04, parent=e); ball(.1, (0, -.05, -.06), C('#ff9a4a'), ry=.04, rz=.13, parent=e); [lathe([(.045, 0), (0, .09)], (sx * .07, -.05, .19), C('#ff9a4a'), parent=e, n=12) for sx in (-1, 1)]; [ball(.018, (sx * .045, -.095, .12), P(DK), parent=e, sub=2) for sx in (-1, 1)]; [tube([(sx * .07, -.05, 0), (sx * .09, -.05, .29)], .028, C('#ff9a4a'), parent=e) for sx in (-1, 1)]; [box(w, .01, .04, (0, -.025, z), P(DK), r=.003, parent=e) for w, z in ((.5, -.3), (.36, -.39))]
        else: box(.74, .03, 1.06, (0, 0, -.53), P('#24306a'), r=.01, parent=e); r = empty((0, -.05, .12), e, rot=(0, 18, 0)); H.rocketlet(r, .3); [ball(.022, (x, -.03, z), mat('#ffe9a8', 'clay', glow=.8), sub=2, parent=e) for x, z in ((-.27, .4), (.27, .3), (-.28, .0), (.24, -.12))]; [ball(q, (-.1 - i * .03, -.03, -.24 - i * .06), P('#ffb04a'), ry=.02, parent=e, sub=3) for i, q in enumerate((.07, .055, .04))]; [box(w, .01, .05, (0, -.025, z), P('#ffd98a'), r=.003, parent=e) for w, z in ((.54, -.38), (.4, -.48))]
    return f
def timetable(): e = on_wall(.55); box(1.7, .1, .8, (0, 0, -.4), P(DK), r=.04, parent=e); box(1.56, .02, .66, (0, -.05, -.33), P('#1b2033'), r=.01, parent=e); [(box(.82, .01, .07, (-.28, -.065, z), mat(YE, 'clay', glow=1.2, lit=3), r=.003, parent=e), box(.34, .01, .07, (.5, -.065, z), mat(c, 'clay', glow=1.2, lit=3), r=.003, parent=e)) for z, c in ((.18, '#7dff9a'), (-.03, '#ff6b5a'), (-.24, '#7dff9a'))]

# ---- the flat
def bed(asleep=False):
    y = .5 * D; box(.96, 2.0 * D * .92, .26, (0, y, .06), W(OAK), r=.05); box(.98, .1, .74, (0, y + .92 * D, 0), W(OAKD), r=.05); box(.98, .1, .4, (0, y - .92 * D, 0), W(OAKD), r=.04); box(.86, 1.78 * D, .16, (0, y, .28), C('#fbf6ea'), r=.07); ball(.36, (0, y + .66 * D, .50), C('#ffffff'), ry=.2, rz=.09); box(.92, 1.18 * D, .16, (0, y - .24 * D, .34), C('#5f8fc4'), r=.075); box(.93, .2, .17, (0, y + .32 * D, .35), C('#dfe9f4'), r=.07); [box(.93, .07, .165, (0, y - .24 * D + dy, .345), C('#7fb0dc'), r=.06) for dy in (-.5, -.1, .3)]
    if asleep:
        import people as Q; d = Q.Doll(skin='#f3c09a', hair=('messy', '#6b4028'), top='#a8cdf0', legs='#a8cdf0'); d.root.location = (0, y + .30 * D, .34); d.root.scale = (.92,) * 3; d.tilt.rotation_euler = (math.radians(-68), 0, 0); d.pose('down', blink=True); [setattr(e, 'scale', (1.2, 1, .1)) for e in d.eyes]; [setattr(o, 'hide_render', True) for l in d.leg for o in l.children]; ball(.40, (0, y + .10, .42), C('#5f8fc4'), ry=.52, rz=.26)
def nightstand(ring=0):
    box(.64, .56, .5, m=W(OAK), r=.05); box(.5, .03, .18, (0, -.28, .24), W('#d29f6c'), r=.02); ball(.035, (0, -.31, .33), M(YE), sub=3); e = empty((0, -.02, .5)); cyl(.17, .1, (0, .05, .2), P('#e2543f'), rot=(90, 0, 0), parent=e); cyl(.135, .02, (0, -.05, .2), P('#fffaf0'), rot=(90, 0, 0), parent=e); [ball(.075, (sx * .11, 0, .37), M(YE), rz=.055, parent=e, sub=3) for sx in (-1, 1)]; [ball(.03, (sx * .1, 0, .03), M(DK), parent=e, sub=2) for sx in (-1, 1)]; tube([(0, -.075, .2), (0, -.075, .3)], .012, P(DK), parent=e); tube([(0, -.075, .2), (.06, -.075, .17)], .012, P(DK), parent=e)
    if not ring: return
    z = [_torus(.27 + .05 * i, .012, (0, 0, .24), (math.pi / 2, 0, 0), mat('#ffcf5a', 'clay', glow=1)) for i in range(2)]; [setattr(o, 'parent', e) for o in z]
    def pose(f): e.rotation_euler.y = .2 * (-1) ** f; e.location.z = .5 + .04 * (f % 2); [setattr(o, 'scale', (1 + .12 * ((f + i) % 3),) * 3) for i, o in enumerate(z)]
    pose(0); return pose
def bookshelf():
    box(.92, .4, 1.5, (0, .1, 0), W(OAKD), r=.03); R = random.Random(4); cs = ['#e2543f', '#3fb8b0', '#ffc93a', '#6f7fe0', '#fff2dc', '#58ad5a']
    for j in range(3):
        box(.78, .06, .38, (0, -.08, .1 + j * .46), P('#4a3226'), r=.01); x = -.36
        while x < .30: w = R.uniform(.06, .1); box(w, .16, R.uniform(.26, .35), (x + w / 2, -.13, .1 + j * .46), C(R.choice(cs)), r=.01); x += w + .005
    ball(.12, (.25, .05, 1.61), P('#5fa6cf'), sub=3); cyl(.07, .04, (.25, .05, 1.48), M(YE)); box(.34, .24, .06, (-.18, .04, 1.5), C('#e2543f'), r=.01); box(.3, .22, .05, (-.17, .04, 1.56), C('#ffc93a'), r=.01)
def fridge(): box(.8, .66, 1.5, (0, .02, .03), P('#dff0ea'), r=.1); box(.76, .04, .48, (0, -.33, 1.0), P('#eef8f4'), r=.05); box(.76, .04, .86, (0, -.33, .08), P('#eef8f4'), r=.05); [box(.045, .06, h, (-.28, -.37, z), M(GR), r=.02) for z, h in ((1.08, .28), (.58, .28))]; [box(.1, .02, .1, (x, -.355, z), P(c), r=.02, rot=(0, a, 0)) for x, z, c, a in ((.1, .68, '#ff7d6b', 10), (.2, .52, YE, -8), (.05, 1.2, '#6f7fe0', 5))]
def sink(dirty):
    def f():
        box(1.9, .7, .72, m=P('#e6d8c0'), r=.04); [box(.42, .03, .5, (-.69 + i * .46, -.35, .1), P('#f3e8d4'), r=.025) for i in range(4)]; [ball(.026, (-.55 + i * .46, -.38, .5), M(GR), sub=2) for i in range(4)]; box(1.96, .76, .07, (0, 0, .72), mat('#a9b4c4', 'stone'), r=.02); box(.74, .5, .03, (.4, -.04, .785), M('#c8d2de'), r=.06); box(.6, .38, .02, (.4, -.04, .81), M('#6c788c'), r=.05); tube([(.4, .24, .8), (.4, .24, 1.12), (.4, .06, 1.16), (.4, .04, 1.06)], .03, M('#dfe5ee'))
        if dirty: R = random.Random(3); [cyl(.19 - .01 * (i % 3), .035, (-.5 + R.uniform(-.03, .03), -.02 + R.uniform(-.02, .02), .8 + i * .05), P(['#fffaf0', '#cfe3ee', '#ffe2b0'][i % 3]), r2=.21, r=.012) for i in range(8)]; [cyl(.08, .13, (x, y, .8), P(c), r2=.09, r=.015) for x, y, c in ((-.12, -.18, '#e2543f'), (-.82, -.12, '#3fb8b0'))]; [cyl(.16, .03, (.36, -.05, .82 + i * .05), P('#fffaf0'), r=.01, rot=(8, 6 * i, 0)) for i in range(3)]; ball(.05, (-.44, -.05, 1.22), mat('#a86a3a', 'clay'), sub=2)
        else: [cyl(.18, .025, (-.78 + i * .09, .02, .98), P('#fffaf0'), rot=(0, 80, 0), r=.01) for i in range(5)]; box(.56, .4, .05, (-.6, .02, .79), P(TE), r=.02); cyl(.08, .13, (-.12, -.1, .79), P(OR), r2=.09, r=.015); [ball(r, (.4 + x, y, .85), mat('#e8f8ff', 'glass', alpha=.8), sub=2) for x, y, r in ((-.1, -.1, .05), (.08, 0, .04), (0, .05, .035))]
    return f
def plant(sad=False, big=False):
    lathe([(.17, 0), (.24, .3), (.27, .31), (.27, .38), (.2, .38), (.19, .3)], m=mat('#d9784f' if not big else '#fbf4e6', 'clay')); m = mat('#b59a4a' if sad else '#56a545', 'leaf', sss=.1)
    for i in range(9):
        a = i * 2.4; t = i / 9; l = .5 - .16 * t; el = (-25 if sad else 45 + 35 * t); r = .12; z = .42 + (.0 if sad else .16 * t); e = empty((0, 0, z), rot=(0, 0, math.degrees(a))); tube([(0, 0, 0), (r, 0, .16), (r + .06, 0, .2)], .014, m, parent=e); o = ball(l * .5, (r + l * .42 * math.cos(math.radians(el)), 0, .18 + l * .42 * math.sin(math.radians(el))), m, ry=.11, rz=.022, rot=(0, -el, 0), parent=e, sub=3)
def radiator(): [box(.13, .16, .62, (-.36 + i * .145, 0, .08), P('#e9e2d4'), r=.05) for i in range(6)]; box(.9, .08, .06, (0, 0, .14), P('#d6cdbc'), r=.02); cyl(.05, .1, (.42, 0, .55), M(YE), rot=(0, 90, 0), r=.01)
def rug(c1, c2, w=2.7, d=2.6): 
    def f(): y = D; box(w, d * D, .03, (0, y, 0), C(c1), r=.01); box(w - .3, (d - .3) * D, .034, (0, y, 0), C(c2), r=.01); box(w - .46, (d - .46) * D, .038, (0, y, 0), C(c1), r=.01); [ball(.2, (x, y + yy, .03), C(c2), rz=.01, ry=.28, sub=3) for x in (-.6, .6) for yy in (-.7, .7)]; ball(.36, (0, y, .03), C(c2), ry=.5, rz=.012, sub=3); [box(.03, .1, .015, (-w / 2 + .1 + i * (w - .2) / 18, y + s * (d * D / 2 + .03), 0), C('#efe2c6'), r=.004) for i in range(19) for s in (-1, 1)]
    return f
def tv():
    box(1.6, .62, .42, m=W(OAK), r=.05); [box(.7, .03, .26, (sx * .37, -.31, .08), W('#d29f6c'), r=.02) for sx in (-1, 1)]; box(1.02, .5, .78, (0, .02, .46), P('#e27a4a'), r=.12); s = box(.74, .04, .54, (-.08, -.24, .58), mat('#7fb8ff', 'glass', glow=1.4, lit=5, col2='#4a6fd0'), r=.08); [cyl(.045, .05, (.40, -.25, z), P(CR), rot=(90, 0, 0), r=.01) for z in (1.0, .86)]; [tube([(0, .05, 1.22), (sx * .24, .05, 1.62)], .014, M(GR)) for sx in (-1, 1)]; an = ball(.09, (-.2, -.275, .72), mat('#ffe0c0', 'clay', glow=1.3, lit=4), ry=.02, rz=.12, sub=3); b = [box(.3, .015, .05, (.08, -.27, z), mat('#e8f4ff', 'clay', glow=1.6, lit=5), r=.004) for z in (.98, .88)]; box(.6, .015, .07, (-.08, -.27, .62), mat('#ff6b5a', 'clay', glow=1.2, lit=4), r=.004)
    def pose(f): an.location.z = .76 + .012 * (f % 2); b[1].scale.x = .6 + .13 * f
    pose(0); return pose
def sofa(): c = C('#b56a78'); c2 = C('#c87f8a'); box(1.86, .5, .3, (0, .02, .08), c, r=.1); box(1.86, .24, .74, (0, .3, .08), c, r=.12); [box(.28, .72, .52, (sx * .84, .04, .06), c, r=.12) for sx in (-1, 1)]; [box(.68, .5, .18, (sx * .36, -.04, .34), c2, r=.08) for sx in (-1, 1)]; ball(.2, (-.46, .1, .62), C(YE), ry=.1, rz=.18, rot=(14, 12, 0)); [box(.07, .07, .08, (sx * .82, sy * .24, 0), W(OAKD), r=.01) for sx in (-1, 1) for sy in (-1, 1)]
def fishbowl():
    box(.66, .56, .5, m=W(OAK), r=.05); box(.5, .03, .3, (0, -.28, .1), W('#d29f6c'), r=.02); ball(.3, (0, 0, .78), mat('#a8e4f8', 'glass', alpha=.38), rz=.27); ball(.285, (0, 0, .74), mat('#5fc4e8', 'glass', alpha=.45, lit=.6), rz=.2); _torus(.19, .022, (0, 0, 1.02), (0, 0, 0), mat('#e8fbff', 'glass')); [ball(.035, (x, y, .57), P(c), sub=2) for x, y, c in ((-.1, -.1, '#ffd34d'), (.05, -.14, '#ff8fb0'), (.13, -.05, '#ffffff'), (-.02, 0, TE))]; tube([(.1, .05, .56), (.13, .05, .7), (.09, .05, .82)], .014, mat('#58ad5a', 'leaf')); fi = empty((0, 0, .77)); ball(.075, (.14, 0, 0), mat('#ff8a2e', 'clay', glow=.5), ry=.035, rz=.055, parent=fi, sub=3) if False else None; q = empty((0, 0, 0), fi); ball(.075, (0, 0, 0), mat('#ff8a2e', 'clay', glow=.5), ry=.035, rz=.055, parent=q, sub=3); slab([(.05, 0), (.13, -.055), (.13, .055)], .015, m=mat('#ffb04a', 'clay', glow=.5), r=.003, parent=q)
    def pose(f): a = TAU * f / 6; q.location = (.13 * math.cos(a), .1 * math.sin(a), .015 * math.sin(a)); q.rotation_euler.z = a - math.pi / 2 + math.pi
    pose(0); return pose
TAU = 2 * math.pi
def lamp(): cyl(.2, .05, m=W(OAKD), r=.02); cyl(.025, 1.0, (0, 0, .04), M(YE)); lathe([(.3, 1.0), (.2, 1.4), (.19, 1.4), (.28, 1.0)], m=mat('#ffe2ae', 'cloth', glow=.7, lit=3.4)); ball(.1, (0, 0, 1.12), mat('#fff2cc', 'clay', glow=3, lit=10), sub=3)
def table(): cyl(.44, .07, (0, 0, .5), W(OAK), r=.025); cyl(.07, .48, (0, 0, .03), W(OAKD)); cyl(.24, .05, m=W(OAKD), r=.02); cyl(.08, .12, (-.1, -.06, .57), P(TE), r2=.09, r=.015); box(.26, .2, .03, (.14, .06, .57), C('#fffaf0'), r=.004, rot=(0, 0, 18))
def chair(c=OAK): box(.46, .46, .07, (0, 0, .34), W(c), r=.025); [box(.06, .06, .35, (sx * .18, sy * .18, 0), W(OAKD), r=.012) for sx in (-1, 1) for sy in (-1, 1)]; [box(.06, .06, .5, (sx * .18, .2, .38), W(OAKD), r=.012) for sx in (-1, 1)]; box(.44, .05, .16, (0, .2, .68), W(c), r=.02)
def doormat(): box(.86, .5 * D, .03, m=mat('#a86a44', 'thatch'), r=.01); box(.72, .36 * D, .034, m=mat('#c08a58', 'thatch'), r=.008); text('HOME', .2, (0, -.02, .05), C('#5a3a28'), rot=(0, 0, 0), t=.004)
def letter(): e = empty((0, 0, .02), rot=(0, 0, 12)); box(.56, .5, .035, m=C('#fffaf0'), r=.008, parent=e); [tube([(sx * .27, .24, .04), (0, -.04, .045)], .01, C('#c9b89a'), parent=e) for sx in (-1, 1)]; cyl(.06, .02, (0, -.04, .035), P('#d2404a'), r=.008, parent=e)
def door(c='#8a5a3c', w=.9, col2='#a8703f', exit_=False):
    def f():
        k = 2 if w > 1 else 1; box(w + .16, .12, 1.02, (0, -.1, 0), P('#fff2dc' if not exit_ else '#c3ccdb'), r=.03)
        for i in range(k): x = (i - (k - 1) / 2) * w / k; box(w / k - .04, .08, .94, (x, -.15, 0), W(c) if not exit_ else P(c), r=.02); [box(w / k * .62, .03, h, (x, -.19, z), W(col2) if not exit_ else mat('#a8d8ee', 'glass'), r=.02) for z, h in ((.1, .3), (.48, .36))]; ball(.04, (x + (w / k * .36) * (1 if i == 0 else -1), -.21, .44), M(YE), sub=3)
        if exit_: box(.62, .08, .22, (0, -.2, 1.04), mat('#3fc46a', 'paint', glow=1, lit=5), r=.03); text('EXIT', .16, (0, -.25, 1.15), mat('#ffffff', 'clay', glow=1.5, lit=5))
    return f

# ---- the station
def tickets(): box(.8, .6, 1.3, m=P(TE), r=.08); box(.82, .1, .2, (0, -.28, 1.06), P(CR), r=.03); text('TICKETS', .125, (0, -.34, 1.16), P(DK)); s = box(.52, .04, .3, (0, -.31, .68), scr(), r=.03); [box(.07, .03, .06, (-.2 + i * .1, -.32, .54), P(c), r=.012) for i, c in enumerate((OR, YE, '#ffffff', '#ffffff', '#58ad5a'))]; box(.36, .05, .1, (0, -.31, .32), P(DK), r=.02); box(.18, .12, .015, (0, -.38, .36), P('#fff2b0'), r=.003, rot=(-12, 0, 0))
def pigeon():
    m = mat('#98a2b6', 'clay'); ball(.17, (0, 0, .19), m, ry=.12, rz=.12, rot=(0, 18, 0)); ball(.05, (-.18, 0, .16), mat('#6c768c', 'clay'), rz=.03, rx=None) if False else ball(.12, (-.16, 0, .16), mat('#6c768c', 'clay'), ry=.06, rz=.03, sub=3); e = empty((.13, 0, .3)); ball(.075, (0, 0, .03), mat('#6f8f9c', 'clay'), parent=e, sub=3); lathe([(.02, 0), (0, .06)], (.06, 0, .03), mat('#ffb04a', 'clay'), rot=(0, 95, 0), parent=e); [ball(.015, (.045, sy * .055, .05), P(DK), parent=e, sub=2) for sy in (-1, 1)]; [tube([(0, sy * .05, .1), (.01, sy * .05, 0)], .013, mat('#ff8a6a', 'clay')) for sy in (-1, 1)]
    def pose(f): e.rotation_euler.y = (.9 if f in (2, 3) else .0) ; e.location = ((.17, 0, .22) if f in (2, 3) else (.13, 0, .3))
    pose(0); return pose
def train():
    y = .5 * D; b = P('#3f8fd8'); box(9.7, 1.5, 1.05, (0, y, .22), b, r=.2); box(9.74, 1.54, .16, (0, y, .42), P('#fffaf0'), r=.05); box(9.5, 1.3, .12, (0, y, 1.25), P('#dfe9f4'), r=.05); yf = y - .77; [box(1.0, .05, .42, (x, yf, .72), mat('#ffe9b0', 'glass', glow=.8, lit=3), r=.07) for x in (-4.1, -2.9, -1.7, 1.7, 2.9, 4.1)]; [box(.58, .06, .86, (sx * .31, yf, .28), P(YE), r=.05) for sx in (-1, 1)]; [box(.36, .03, .4, (sx * .31, yf - .03, .66), mat('#ffe9b0', 'glass', glow=.8, lit=3), r=.04) for sx in (-1, 1)]; [box(1.5, .2, .14, (x, yf + .1, .08), P(DK), r=.05) for x in (-3.4, 3.4)]; [ball(.09, (sx * 4.84, yf + .3, .5), G('#fff2b0'), sub=3) for sx in (-1, 1)]; [box(1.3, .8, .12, (x, y, 1.36), P(GR), r=.04) for x in (-3, 0, 3)]; text('BUSINESS DISTRICT', .17, (-2.9, yf - .03, .58) if False else (2.9, yf - .035, .5), P('#3f8fd8'))

# ---- the office
def desk(kind):
    def f():
        box(1.84, .8, .07, (0, .02, .56), W('#d9b184'), r=.03); [box(.4, .66, .56, (sx * .68, .04, 0), P('#aab4c6'), r=.03) for sx in (-1, 1)]; [box(.32, .03, .14, (sx * .68, -.3, .06 + j * .17), P('#c3ccdb'), r=.015) for sx in (-1, 1) for j in range(3)]
        cyl(.13, .03, (0, .12, .63), P(DK)); cyl(.03, .16, (0, .12, .64), P(DK)); box(.74, .07, .5, (0, .1, .76), P(DK), r=.03); s = box(.64, .02, .4, (0, .06, .81), scr('#9fe8ff' if kind == 'mine' else '#6fe0a8', 1.3, 5) if kind != 'off' else mat('#2a3148', 'glass'), r=.015); box(.54, .16, .03, (-.02, -.2, .63), P('#eef2f8'), r=.012)
        if kind == 'mine': [box(w, .01, .035, (-.24 + w / 2, .045, z), mat('#2f5f9a', 'clay', glow=.3), r=.002) for w, z in ((.4, 1.1), (.28, 1.03), (.44, .96), (.2, .89))]; ball(.08, (.62, .1, .74), P(OR), sub=3); H.rocketlet(empty((.64, .06, .84)), .2); cyl(.07, .11, (-.6, -.12, .63), P(TE), r2=.08); [box(.3, .22, .02, (-.62, .16, .63 + i * .022), C('#ffffff'), r=.003, rot=(0, 0, i * 9)) for i in range(3)]
        elif kind == 'on': [box(w, .01, .035, (-.24 + w / 2, .045, z), mat('#e8fff2', 'clay', glow=1, lit=3), r=.002) for w, z in ((.3, 1.1), (.44, 1.03), (.2, .96))]; cyl(.07, .11, (.6, -.12, .63), P(YE), r2=.08); N.leafy((-.62, .12, .8), .12, mat('#58ad5a', 'leaf'), 30, .1, size=.5); cyl(.08, .1, (-.62, .12, .63), P(OR))
        else: [box(.34, .26, .02, (.6, .02, .63 + i * .022), C('#ffffff'), r=.003, rot=(0, 0, i * 7 - 10)) for i in range(5)]; cyl(.07, .11, (-.6, -.1, .63), P('#ffffff'), r2=.08); box(.12, .01, .12, (.2, .05, 1.02), P(YE), r=.003)
    return f
def ochair(): [box(.07, .3, .05, (.14 * math.sin(a), .14 * math.cos(a), .04), P(DK), r=.02, rot=(0, 0, -math.degrees(a))) for a in [k * TAU / 5 for k in range(5)]]; [ball(.04, (.28 * math.sin(a), .28 * math.cos(a), .035), P(DK), sub=2) for a in [k * TAU / 5 for k in range(5)]]; cyl(.03, .26, (0, 0, .06), M(GR)); box(.5, .48, .11, (0, 0, .32), C('#4f6f9c'), r=.05); box(.46, .11, .5, (0, .25, .46), C('#5f82b4'), r=.05); [box(.06, .28, .05, (sx * .27, 0, .54), P(DK), r=.02) for sx in (-1, 1)]
def coffee():
    box(.86, .64, .62, m=P('#c3ccdb'), r=.04); box(.9, .68, .06, (0, 0, .62), W('#d9b184'), r=.02); box(.5, .42, .56, (0, .05, .68), P('#d2404a'), r=.08); box(.36, .1, .26, (0, -.15, .72), P(DK), r=.03); cyl(.08, .12, (0, -.2, .72), P('#fffaf0'), r2=.09, r=.01); cyl(.075, .01, (0, -.2, .835), mat('#5a3424', 'glass'), r=.002); light(.16, -.17, 1.14, '#7dffb0', .03); cyl(.2, .16, (0, .06, 1.24), mat('#8a5a3c', 'glass', alpha=.8), r2=.23); st = [ball(.05, (0, 0, 0), mat('#ffffff', 'clay', glow=.4, alpha=.7), sub=2, lump=.2) for _ in range(3)]
    def pose(f):
        for i, o in enumerate(st): q = (f / 6 + i / 3) % 1; o.location = (.04 * math.sin(q * 6 + i), -.24, .88 + q * .34); s = .5 + q * .7; o.scale = (s * (1 - q * .4),) * 3
    pose(0); return pose
def printer(): box(.82, .66, .5, m=P('#aab4c6'), r=.04); box(.86, .7, .34, (0, 0, .5), P('#f3f5f9'), r=.06); box(.6, .4, .1, (0, .08, .84), P('#dfe5ee'), r=.03); box(.5, .24, .03, (0, -.36, .58), P(DK), r=.01); [box(.42, .26, .014, (0, -.38, .615 + i * .018), C('#ffffff'), r=.003, rot=(0, 0, i * 3)) for i in range(3)]; box(.22, .03, .09, (.22, -.35, .72), scr(), r=.01); light(-.28, -.35, .77, '#ff6b5a', .028)
def cabinet(): box(.8, .62, 1.3, m=P('#8f9cb4'), r=.04); [(box(.7, .04, .28, (0, -.31, .06 + i * .31), P('#a9b5ca'), r=.02), box(.22, .04, .05, (0, -.345, .17 + i * .31), M('#e6ebf2'), r=.015), box(.16, .02, .07, (0, -.335, .25 + i * .31), P('#fffaf0'), r=.004)) for i in range(4)]; box(.5, .34, .1, (0, 0, 1.3), C('#d9b184'), r=.01)
def cooler(): box(.54, .52, .84, m=P('#eef2f8'), r=.07); [cyl(.03, .06, (sx * .1, -.27, .62), P(c), rot=(90, 0, 0), r=.008) for sx, c in ((-1, '#4fa8e8'), (1, '#ff6b5a'))]; box(.34, .08, .04, (0, -.27, .42), P(GR), r=.01); lathe([(.1, .84), (.22, .96), (.235, 1.1), (.235, 1.32), (.2, 1.42), (0, 1.44)], m=mat('#7fcaf0', 'glass', alpha=.75)); [ball(.03, (x, -.18, z), mat('#e8fbff', 'glass'), sub=2) for x, z in ((-.05, 1.1), (.08, 1.22), (0, 1.32))]; cyl(.05, .1, (.22, -.2, .84), P('#ffffff'), r2=.06)

for n, f, k in [('calendar', calendar, 1), ('nPicture', picture, 1), ('windowRain', lambda: window(True), 6), ('window', lambda: window(False), 6), ('clock', clock, 1), ('poster', poster('cat'), 1), ('rocketPoster', poster('rocket'), 1), ('timetable', timetable, 1)]: add(n, 'rooms', f, rig='room', shadow=False, frames=k)
for n, f in dict(bedBlue=bed, bedAsleep=lambda: bed(True), alarmOff=nightstand, nBookshelf=bookshelf, fridge=fridge, sink=sink(True), sinkClean=sink(False), plantSad=lambda: plant(True), nPlant=plant, nRadiator=radiator, rugWorn=rug('#a8604a', '#d9a86a'), sofa=sofa, lamp=lamp, nTable=table, nChair=chair, doormat=doormat, letter=letter, nDoor=door(), ticketMachine=tickets, train=train,
                 door=door('#7f8ca6', 1.6, exit_=True), deskMine=desk('mine'), desk=desk('off'), deskOn=desk('on'), printer=printer, cabinet=cabinet, officeChair=ochair, cooler=cooler).items(): add(n, 'rooms', f, rig='room')
for n, f in dict(alarm=lambda: nightstand(1), tv=tv, fishbowl=fishbowl, pigeon=pigeon, coffee=coffee).items(): add(n, 'rooms', f, rig='room', frames=6)
from ground import patch, planks, flags, setts, pebbly
patch('g_wood', 'rooms', planks(['#a8784e', '#9a6c45', '#b58458', '#8f6340'], 4, .02, .015, .05, 'wood', 2), rig='room', base='#4a3022')
patch('g_carpet', 'rooms', lambda put: [put.one(m_, mat(c, 'cloth'), x, y, .0, (0, 0, put.R.uniform(0, 6)), 1) for m_ in [__import__('ground')._disc(.05, .03)] for c in ('#6f87b4', '#6680ae', '#7a92bc') for x, y in put.spots(1300)], size=4, rig='room', base='#6a83b0', bk='cloth')
patch('g_platform', 'rooms', flags(['#c9c3bc', '#c1bbb5', '#d3cdc6', '#bab4b0'], cell=2, r=.03, gap=.025), rig='room', base='#8d8884')
