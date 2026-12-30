"""
The cast. Everyone shares one small rig (big head, round body, mitten hands, chunky boots)
built from empties, so a walk cycle is just a few angles per frame.
"""
from kit import *
from kit import _finish
from nature import leafy, _leaf

HEAD = .315          # head radius
DIRS = {'down': 0, 'right': 90, 'up': 180, 'left': 270}

def shell(r, region, m, parent, at=(0, 0, 0), out=1.09, inn=.9, sx=1, sz=.95, ridges=0, sub=5, lump=0):
    """A cap that hugs the head wherever region(direction) says (hair, hoods, helmets)."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    for v in bm.verts:
        c = v.co.normalized(); k = max(0, min(1, region(c) * 7 + .5)); k = k * k * (3 - 2 * k); a = math.atan2(c.x, -c.y)
        o = out + (ridges * math.sin(a * 11 + c.z * 3) * (1 - abs(c.z)) if ridges else 0) + (lump * noise.noise(c * 3) if lump else 0)
        q = inn + (o - inn) * k; v.co = Vector((c.x * r * q * sx, c.y * r * q, c.z * r * q * sz))
    return _finish(bm, 'shell', at, m, (0, 0, 0), parent)

def on_head(az, el, r=HEAD, k=1.0):
    a, e = math.radians(az), math.radians(el); return (math.sin(a) * math.cos(e) * r * k, -math.cos(a) * math.cos(e) * r * k, math.sin(e) * r * k * .95)

class Doll:
    def __init__(s, **k):
        s.k = k; g = k.get
        s.size = g('size', 1.0)
        s.root = empty(); s.root.scale = (s.size,) * 3
        s.tilt = empty(parent=s.root, rot=(-19, 0, 0))          # leans back so you see faces, not just hats
        s.turn = empty(parent=s.tilt); s.hip = empty((0, 0, .22), s.turn)
        s.floaty = g('floaty', False)
        s.build()
    # ---- parts
    def build(s):
        g = s.k.get; skin = mat(g('skin', '#f2bd94'), g('skinkind', 'skin'), glow=g('skinglow', 0), lit=g('skinlit', 0)); top = mat(g('top', '#4f8fd0'), g('topkind', 'cloth'))
        legs = mat(g('legs', '#4a5578'), 'cloth'); shoe = mat(g('shoes', '#6a4634'), 'clay'); trim = mat(g('trim', '#ffffff'), 'cloth')
        s.skin, s.top, s.trim = skin, top, trim
        bw = g('wide', 1)
        # Body: a soft pear, with a hem
        s.body = empty(parent=s.hip)
        if g('robe'):
            lathe([(.27 * bw, -.19), (.285 * bw, -.12), (.235 * bw, .06), (.17 * bw, .26), (.10, .34), (0, .35)], m=top, parent=s.body, sq=.86)
            lathe([(.288 * bw, -.185), (.292 * bw, -.15), (.28 * bw, -.12)], m=trim, parent=s.body, sq=.86)
        else:
            lathe([(.02, -.06), (.17 * bw, -.05), (.205 * bw, .04), (.2 * bw, .13), (.165 * bw, .24), (.11, .32), (0, .34)], m=top, parent=s.body, sq=.88)
            lathe([(.02, -.075), (.165 * bw, -.07), (.205 * bw, .01), (.2 * bw, .035), (.1, .04)], m=legs, parent=s.body, sq=.885)
            if g('skirt'): lathe([(.27 * bw, -.13), (.275 * bw, -.10), (.2 * bw, .06), (.17 * bw, .1)], m=mat(g('skirt'), 'cloth'), parent=s.body, sq=.88)
        # Arms
        s.arm = []
        for sx in (-1, 1):
            a = empty((sx * .165 * bw, 0, .245), s.body); s.arm.append(a)
            tube([(0, 0, 0), (sx * .055, -.005, -.09), (sx * .075, -.02, -.165)], .056, top, parent=a, taper=.9)
            ball(.058, (sx * .08, -.025, -.2), mat(g('gloves'), 'clay') if g('gloves') else skin, parent=a, sub=3, rz=.062)
            if g('cuffs'): cyl(.062, .035, (sx * .075, -.02, -.175), mat(g('cuffs'), 'cloth'), parent=a, r=.012, n=18)
        # Legs
        s.leg = []
        for sx in (-1, 1):
            l = empty((sx * .088, 0, 0), s.hip); s.leg.append(l)
            if s.floaty or g('robe') == 'floor': continue
            tube([(0, 0, 0), (0, 0, -.14)], .066, legs, parent=l); ball(.082, (0, -.028, -.165), shoe, ry=.112, rz=.062, parent=l, sub=3, cut=-.05)
        s.neck = empty((0, 0, .31), s.body); s.head = empty((0, 0, .26), s.neck)
        s.eyes = []
        s.face = []
        kind = g('kind', 'human'); getattr(s, 'head_' + kind)(skin)
        for fn in g('extras', []): fn(s)
    def eyeset(s, az=21, el=-7, w=.036, h=.058, col='#2b2233', glow=0, shine=True, sclera=None):
        m = mat(col, 'glass', glow=glow, lit=glow * 2)
        for sx in (-1, 1):
            e = empty(on_head(sx * az, el, k=.985), s.head, rot=(0, 0, sx * az)); s.eyes.append(e)
            if sclera: ball(w * 1.5, (0, .004, 0), mat(sclera, 'clay'), ry=.014, rz=h * 1.28, parent=e, sub=3)
            ball(w, (0, -.004 if sclera else 0, 0), m, ry=.016, rz=h, parent=e, sub=3)
            if shine: ball(w * .36, (-.011, -.018, h * .38), mat('#ffffff', 'clay', glow=.6), ry=.006, parent=e, sub=2)
    def smile(s, el=-27, w=11, col='#8a3f38', r=.0085):
        tube([on_head(-w, el + 3.5, k=1.0), on_head(0, el, k=1.005), on_head(w, el + 3.5, k=1.0)], r, mat(col, 'clay'), parent=s.head)
    def head_human(s, skin):
        g = s.k.get; ball(HEAD, (0, 0, 0), skin, rz=HEAD * .95, parent=s.head, sub=4)
        for sx in (-1, 1): ball(.055, (sx * HEAD * .98, .02, -.03), skin, ry=.035, parent=s.head, sub=3)
        s.eyeset(); s.smile()
        ch = mat(g('blush', '#ee8f7d'), 'skin')
        for sx in (-1, 1): c = ball(.044, on_head(sx * 37, -20, k=.985), ch, ry=.01, rz=.03, rot=(0, 0, sx * 37), parent=s.head, sub=3)
        ball(.021, on_head(0, -14, k=1.0), skin, parent=s.head, sub=2)
        if g('brow', 1):
            b = mat(g('browcol') or g('hair', ('', '#5a3a28'))[1], 'cloth')
            for sx in (-1, 1): tube([on_head(sx * 14, 14, k=1.0), on_head(sx * 21, 17, k=1.01), on_head(sx * 28, 14, k=1.0)], .0095, b, parent=s.head)
        if g('hair'): s.hair(*g('hair'))
    # ---- hair
    def hair(s, style, col):
        m = mat(col, 'cloth', sss=.05); H_ = s.head
        front = lambda c, base, part=0, wave=.10: (c.z - (base + wave * math.cos((c.x - part) * 9))) if c.y < .15 else (c.z + .55)
        def side(c, lo): return max(front(c, .34), min(abs(c.x) - .80, c.z - lo) if c.y < .15 else c.z + .5)
        if style == 'short': shell(HEAD, lambda c: side(c, -.12), m, H_, ridges=.018, out=1.12); [ball(.07, (x, -.05 + y, .29), m, rz=.09, rot=(20, r_, 0), parent=H_, sub=3) for x, y, r_ in [(-.06, 0, -30), (.05, -.03, 25), (0, .06, 0)]]
        elif style == 'under': shell(HEAD, lambda c: front(c, .30, .15), m, H_, ridges=.02, out=1.075)
        elif style == 'messy':
            shell(HEAD, lambda c: side(c, -.12), m, H_, ridges=.03, out=1.13)
            for i, (az, el) in enumerate([(-30, 48), (0, 55), (32, 46), (-75, 40), (75, 38), (-120, 45), (120, 45), (180, 50), (10, 80), (-40, 75), (60, 78)]):
                p = on_head(az, el, k=1.08); ball(.062, p, m, ry=.05, rz=.11, rot=(-(90 - el) * .75 * math.cos(math.radians(az)) * -1 + 10, (90 - el) * .8 * math.sin(math.radians(az)), 0), parent=H_, sub=3)
        elif style == 'bob': shell(HEAD, lambda c: max(front(c, .30, .2, .06), min(abs(c.x) - .70, c.z + .62) if c.y < .15 else c.z + .72), m, H_, ridges=.012, out=1.16)
        elif style in ('long', 'pony', 'bun', 'buns'):
            shell(HEAD, lambda c: side(c, -.30 if style == 'long' else -.1), m, H_, ridges=.014, out=1.12)
            if style == 'long': ball(.25, (0, .15, -.17), m, ry=.14, rz=.28, parent=H_, sub=4, lump=.1)
            if style == 'pony': ball(.075, (0, .33, .16), mat(s.k.get('tie', '#ff6f61'), 'cloth'), parent=H_, sub=3); ball(.12, (0, .43, .0), m, ry=.09, rz=.2, rot=(-25, 0, 0), parent=H_, sub=3)
            if style == 'bun': ball(.13, (0, .12, .34), m, parent=H_, sub=3, lump=.12)
            if style == 'buns': [ball(.115, (sx * .24, .06, .25), m, parent=H_, sub=3, lump=.12) for sx in (-1, 1)]
        elif style == 'curly':
            shell(HEAD, lambda c: side(c, -.25), m, H_, out=1.12)
            for i in range(46):
                z = 1 - 1.35 * (i + .5) / 46; a = i * 2.4; q = math.sqrt(max(0, 1 - z * z)); c = Vector((q * math.cos(a), q * math.sin(a), z))
                if c.y < .1 and c.z < .42 and abs(c.x) < .86: continue
                ball(.078, c * HEAD * 1.12, m, parent=H_, sub=2)
        elif style == 'bald':
            shell(HEAD, lambda c: min(.12 - c.z, c.z + .5, c.y + .1 if abs(c.x) < .75 else 1), m, H_, ridges=.03, out=1.12)
    # ---- posing
    def pose(s, d, legs=0, arms=0, bob=0, roll=0, lean=0, blink=False, breath=0, armup=None, nod=0):
        s.turn.rotation_euler = (0, 0, math.radians(DIRS[d])); s.hip.location.z = (.22 + bob); s.hip.rotation_euler = (math.radians(lean), math.radians(roll), 0)
        s.leg[0].rotation_euler.x = legs; s.leg[1].rotation_euler.x = -legs
        s.leg[0].location.z = max(0, -math.sin(legs)) * .05; s.leg[1].location.z = max(0, math.sin(legs)) * .05
        s.arm[0].rotation_euler = (-arms * .9, math.radians(6 + breath * 90), 0); s.arm[1].rotation_euler = (arms * .9, -math.radians(6 + breath * 90), 0)
        if armup is not None:
            for a, sg in zip(s.arm, (1, -1)): a.rotation_euler = (armup, sg * .28, 0)
        s.body.scale = (1 + breath * .5, 1 + breath * .5, 1 + breath); s.head.rotation_euler = (math.radians(nod), -math.radians(roll) * .6, 0); s.head.location.z = .26 - breath * .2
        for e in s.eyes: e.scale = (1.15, 1, .12 if blink else 1)
    def frame(s, f):
        """Frame order in every sheet: for each of down, up, left, right: 8 walking, then 4 standing."""
        d = ['down', 'up', 'left', 'right'][f // 12]; i = f % 12
        if i < 8:
            t = 2 * math.pi * i / 8
            if s.floaty: s.pose(d, 0, math.sin(t) * .25, bob=.03 * math.sin(t), lean=-7, roll=3 * math.sin(t))
            else: s.pose(d, math.sin(t) * .72, math.sin(t) * .75, bob=.032 * abs(math.cos(t)) - .008, roll=3.2 * math.sin(t), lean=-3)
        else: s.pose(d, breath=[0, .022, .035, .012][i - 8], blink=i == 11, bob=[0, .012, .02, .008][i - 8] if s.floaty else 0)

# ---------------------------------------------------------------- hats and things people carry

def scarf(col):
    def f(s):
        bpy.ops.mesh.primitive_torus_add(major_radius=.125, minor_radius=.052, location=(0, -.01, .30)); o = bpy.context.object; smooth(o.data); o.data.materials.append(mat(col, 'cloth')); o.parent = s.body; o.scale = (1.15, 1, .85)
        ball(.052, (.09, -.16, .22), mat(col, 'cloth'), ry=.03, rz=.10, rot=(12, -12, 0), parent=s.body, sub=3)
    return f
def apron(col, pocket='#ffffff'):
    def f(s):
        shell(.212, lambda c: min(-c.y - .35, .5), mat(col, 'cloth'), s.body, (0, 0, .06), out=1.07, inn=.8, sz=1.0); box(.14, .02, .08, (0, -.2, .02), mat(pocket, 'cloth'), r=.01, parent=s.body, rot=(6, 0, 0))
    return f
def flatcap(col):
    def f(s): shell(HEAD, lambda c: c.z - .42 + .1 * c.y, mat(col, 'cloth'), s.head, out=1.2, sz=.98); ball(.2, (0, -.24, .17), mat(col, 'cloth'), ry=.14, rz=.03, rot=(14, 0, 0), parent=s.head, sub=3)
    return f
def brim(col, band, r=.41, h=.24, droop=.01):
    def f(s): 
        m = mat(col, 'thatch' if col in ('#e6c069',) else 'cloth'); e = empty((0, .03, .045), s.head, rot=(-13, 0, 0)); lathe([(r, .12 - droop), (r * .985, .135 - droop), (r * .7, .155), (.285, .17), (.265, .27), (.2, .17 + h), (.08, .19 + h), (0, .19 + h)], m=m, parent=e); lathe([(.296, .172), (.29, .225), (.276, .235)], m=mat(band, 'cloth'), parent=e)
    return f
def hardhat(col):
    def f(s):
        m = mat(col, 'paint'); shell(HEAD, lambda c: c.z - .36, m, s.head, out=1.2, sz=1.0); lathe([(.40, .09), (.405, .11), (.33, .145), (.3, .15)], m=m, parent=s.head); box(.07, .56, .035, (0, 0, .345), m, r=.015, parent=s.head)
        cyl(.05, .035, (0, -.33, .2), mat('#fff2c4', 'glass', glow=.7, lit=8), rot=(75, 0, 0), r=.01, parent=s.head)
    return f
def beard(col, big=1.0):
    def f(s): shell(HEAD, lambda c: min(-.34 - c.z + .75 * max(0, abs(c.x) - .3), .2 - c.y), mat(col, 'cloth'), s.head, out=1.10 + .10 * (big - 1), ridges=.03); ball(.062, on_head(-9, -17, k=1.03), mat(col, 'cloth'), rz=.028, ry=.03, rot=(0, 14, 0), parent=s.head, sub=3); ball(.062, on_head(9, -17, k=1.03), mat(col, 'cloth'), rz=.028, ry=.03, rot=(0, -14, 0), parent=s.head, sub=3); s.big = ball(.17, (0, -.2, -.25), mat(col, 'cloth'), ry=.11, rz=.15 * big, parent=s.head, sub=3, lump=.12)
    return f
def glasses(col='#3a3444'):
    def f(s):
        for sx in (-1, 1):
            bpy.ops.mesh.primitive_torus_add(major_radius=.078, minor_radius=.0105, location=on_head(sx * 21, -6, k=1.05), rotation=(math.pi / 2, 0, math.radians(sx * 21))); o = bpy.context.object; smooth(o.data); o.data.materials.append(mat(col, 'metal')); o.parent = s.head
        tube([on_head(-8, -3, k=1.06), on_head(8, -3, k=1.06)], .0095, mat(col, 'metal'), parent=s.head)
    return f
def coat(col, lining='#ffffff'):
    """An open coat over the top."""
    def f(s): 
        m = mat(col, 'cloth'); shell(.215, lambda c: (abs(c.x) - .26 if c.y < 0 else 1), m, s.body, (0, 0, .1), out=1.1, inn=.75, sz=1.16)
        for sx in (-1, 1): lathe([(.02, 0), (.05, 0)], m=m, parent=s.body) if False else None
        for a, sx in zip(s.arm, (-1, 1)): tube([(0, 0, .01), (sx * .055, -.005, -.09), (sx * .075, -.02, -.155)], .064, m, parent=a, taper=.95)
    return f
def buttons(col, n=3):
    def f(s): [ball(.016, (0, -.176 - .012 * (n - i) + .02 * (i == n - 1), .07 + i * .07), mat(col, 'gold'), parent=s.body, sub=2) for i in range(n)]
    return f
def tie(col):
    def f(s): slab([(-.022, .26), (.022, .26), (.032, .1), (0, .05), (-.032, .1)][::-1], .02, (0, -.185, 0), mat(col, 'cloth'), r=.006, rot=(-9, 0, 0), parent=s.body); [ball(.045, (sx * .05, -.13, .29), mat('#ffffff', 'cloth'), rz=.025, parent=s.body, sub=3) for sx in (-1, 1)]
    return f
def pack(col, light='#7dffb0'):
    def f(s): 
        m = mat(col, 'paint'); box(.26, .13, .26, (0, .2, .01), m, r=.05, parent=s.body); [cyl(.045, .2, (sx * .08, .28, .03), mat('#dfe6ee', 'paint'), parent=s.body, r=.04, n=20) for sx in (-1, 1)]; ball(.022, (0, .275, .26), mat(light, 'glass', glow=1.5, lit=10), parent=s.body, sub=2)
    return f
def satchel(col):
    def f(s): tube([(-.13, -.14, .27), (0, -.21, .16), (.17, -.13, .02)], .016, mat(col, 'clay'), parent=s.body); box(.06, .14, .13, (.225, 0, -.06), mat(col, 'clay'), r=.025, parent=s.body)
    return f
def flowercrown(cols):
    def f(s):
        for i in range(9): a = math.pi * 2 * i / 9; ball(.05, (math.cos(a) * .3, math.sin(a) * .3, .2), mat(cols[i % len(cols)], 'clay'), parent=s.head, sub=2, lump=.2)
    return f

def space_helmet(shellc='#f7f4ee', stripe='#ff7d4d', ear='#3fb8b0', glass=None):
    """The company helmet: a round white shell, open at the front, with a stripe and an aerial."""
    def f(s):
        m = mat(shellc, 'paint'); op = lambda c: math.hypot(c.x / .80, (c.z + .10) / .60) - 1 if c.y < 0 else 1
        shell(HEAD, lambda c: op(c) * .55, m, s.head, out=1.24, inn=.86, sz=.99)
        # The rubber rim round the opening
        n = 40; pts = []
        for i in range(n):
            a = 2 * math.pi * i / n; x = .80 * math.cos(a); z = -.10 + .60 * math.sin(a); y = -math.sqrt(max(.02, 1 - min(.98, x * x + z * z))); k = HEAD * 1.17; pts.append((x * k, y * k, z * k * .98))
        tube(pts[::2], .024, mat(ear, 'paint'), parent=s.head, cyclic=True)
        st = mat(stripe, 'paint'); shell(HEAD, lambda c: min(.17 - abs(c.x), op(c) - .05, c.z + .6) * 1.2, st, s.head, out=1.262, inn=.9, sz=.99)
        for sx in (-1, 1): cyl(.085, .06, (sx * .35, .02, -.02), mat(ear, 'paint'), rot=(0, sx * 90, 0), r=.02, parent=s.head)
        tube([(.39, .02, .02), (.42, .02, .3)], .012, mat('#5b6072', 'metal'), parent=s.head); ball(.032, (.42, .02, .32), mat('#ff5d4d', 'glass', glow=.6, lit=8), parent=s.head, sub=3)
    return f
def chest(col='#3fb8b0'):
    def f(s): box(.13, .03, .09, (0, -.195, .1), mat(col, 'paint'), r=.015, parent=s.body, rot=(-6, 0, 0)); ball(.016, (-.035, -.217, .155), mat('#ffd34d', 'glass', glow=1), parent=s.body, sub=2); ball(.016, (.03, -.217, .155), mat('#ff6b5a', 'glass', glow=1), parent=s.body, sub=2)
    return f
def ring_collar(col):
    def f(s): bpy.ops.mesh.primitive_torus_add(major_radius=.15, minor_radius=.036, location=(0, 0, .31)); o = bpy.context.object; smooth(o.data); o.data.materials.append(mat(col, 'paint')); o.parent = s.body
    return f

# Tools for the harvest swing
def tool(kind, parent, at):
    e = empty(at, parent); w = mat('#a5673c', 'wood'); st = mat('#c3ccdb', 'metal')
    tube([(0, 0, -.06), (0, 0, .52)], .024, w, parent=e)
    if kind == 'axe': box(.05, .1, .1, (0, 0, .42), mat('#e2543f', 'paint'), r=.015, parent=e); slab([(-.05, -.06), (-.22, -.13), (-.24, .13), (-.05, .06)], .04, (0, 0, .47), st, r=.012, rot=(0, 0, 90), parent=e)
    else: tube([(0, -.27, .38), (0, -.14, .47), (0, 0, .5), (0, .14, .47), (0, .27, .38)], .034, st, parent=e); box(.07, .09, .09, (0, 0, .45), mat('#e2543f', 'paint'), r=.015, parent=e)
    return e

LOOKS = {}
def look(name, **k): LOOKS[name] = k

look('player', skin='#f3c09a', hair=('under', '#6b4028'), top='#f7f4ee', legs='#f1ede4', shoes='#ff7d4d', gloves='#3fb8b0', topkind='paint', extras=[space_helmet(), ring_collar('#3fb8b0'), chest(), pack('#e9e4d8')])
look('playerCasual', skin='#f3c09a', hair=('messy', '#6b4028'), top='#e9f0f7', legs='#4b5468', shoes='#3a3440', extras=[tie('#d2504a')])
look('foreman', skin='#b97a55', hair=('pony', '#33241f'), tie='#ff7d4d', top='#ff9b3d', legs='#39506e', shoes='#6a4634', gloves='#f3d15c', extras=[hardhat('#ffc93a'), buttons('#fff2c4'), scarf('#3fb8b0')])
look('irisOffice', skin='#b97a55', hair=('pony', '#33241f'), tie='#ff7d4d', top='#f6d27a', legs='#39506e', shoes='#6a4634', extras=[scarf('#3fb8b0')])
look('villager1', skin='#f0b48c', hair=('short', '#a5673c'), top='#c8553d', legs='#4b6aa0', shoes='#5a4030', wide=1.15, extras=[brim('#e6c069', '#a5433a'), beard('#a5673c', .6)])
look('villager2', skin='#8d5a3f', hair=('bald', '#2c2226'), top='#6d6a78', legs='#45404f', shoes='#3a3036', gloves='#5a4030', wide=1.2, extras=[apron('#7a4d33', '#5f3a26'), beard('#2c2226', 1.1)])
look('villager3', skin='#d9a074', hair=('curly', '#4a2f27'), top='#54a36c', legs='#6a4c3c', shoes='#4a3428', extras=[apron('#fff2dc', '#f0c86a'), flatcap('#8a5a3c')])
look('villager4', skin='#7a4a35', hair=('bun', '#241a1c'), top='#7d5fb8', skirt='#7d5fb8', legs='#5a3c30', shoes='#c8553d', extras=[glasses('#f0c25a'), scarf('#ffd061')])
look('villager5', skin='#f6cba8', hair=('bob', '#d8743f'), top='#3f9d99', skirt='#fff2dc', legs='#f6cba8', shoes='#3a5a80', extras=[satchel('#a5673c')])
look('villager6', skin='#efb896', hair=('long', '#e8bd62'), top='#ef7f8e', skirt='#ef7f8e', legs='#efb896', shoes='#8a4a50', extras=[flowercrown(['#ffffff', '#ffd34d', '#ff9ab0'])])
look('elder', skin='#eebc9c', hair=('bald', '#f1efe9'), browcol='#f1efe9', top='#5b7f5c', legs='#6d6256', shoes='#4a3a30', extras=[beard('#f1efe9', 1.35), glasses(), scarf('#c8553d')])
look('child', size=.80, skin='#e7ab80', hair=('buns', '#3a2520'), top='#ffd04d', legs='#4f8fd0', shoes='#ef5b4d', extras=[pack('#ef5b4d', '#ffe27a')])
look('busker', skin='#c98d65', hair=('long', '#3b2a35'), top='#9a4a5e', legs='#3c4560', shoes='#4a3428', extras=[brim('#4a3a52', '#e0a23a', .38, .2, .02), scarf('#e0a23a')])

def make(name): return Doll(**LOOKS[name])

def render_look(name, out, bounds=(-.66, -1.55, .66, .32)):
    d = make(name); z = LOOKS[name].get('size', 1); b = [v * max(1, z) for v in bounds]
    return bake(out, 'c_' + name, frames=48, pose=d.frame, shadow=False, glow=False, bounds=LOOKS[name].get('bounds', b))

def render_tool(name, kind, out):
    d = make(name); g = tool(kind, d.arm[1], (.07, -.06, -.19)); g.rotation_euler = (math.radians(100), 0, 0)
    seq = [(-2.0, -4, 0), (-2.75, -9, .01), (-2.95, -11, .015), (-1.5, 5, -.01), (-.55, 15, -.035), (-.75, 11, -.02)]
    def pose(f):
        dr = ['down', 'up', 'left', 'right'][f // 6]; a, lean, bob = seq[f % 6]; d.pose(dr, .12, 0, bob=bob, lean=lean, armup=a)
        d.arm[0].rotation_euler = (a, .1, -.5); d.arm[1].rotation_euler = (a, -.1, .3)
    return bake(out, f'c_{name}_{kind}', frames=24, pose=pose, shadow=False, glow=False, bounds=(-1.0, -1.75, 1.0, .5))

def render_portrait(name, out, size=2.0, prefix='p_'):
    """Head and shoulders for the dialogue box, closer to eye level."""
    d = make(name); d.tilt.rotation_euler.x = math.radians(-33); d.pose('down', breath=.01); d.turn.rotation_euler.z = math.radians(-14)
    bpy.context.view_layer.update(); z = d.size; c = d.head.matrix_world.translation; sx, sy = c.x, -(c.y * SY + c.z * SZ); r = .56 * z * LOOKS[name].get('pz', 1)
    return bake(out, prefix + name, shadow=False, glow=False, bounds=(sx - r, sy - r * .98, sx + r, sy + r * 1.02), ppt=round(224 / (2 * r)))
