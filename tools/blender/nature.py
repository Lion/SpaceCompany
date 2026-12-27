"""Trees, rocks, crops, flowers and everything you can harvest."""
from kit import *
from kit import _finish

# ---------------------------------------------------------------- foliage

def _leaf(w=.075, l=.12, t=.022):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    for v in bm.verts:
        x, y, z = v.co; k = 1 - .35 * max(0, y); v.co = Vector((x * w * k, y * l, z * t + .3 * l * (y * .5) ** 2))
    me = bpy.data.meshes.new('leaf'); bm.to_mesh(me); bm.free(); smooth(me); return me

def leafy(c, r, m, n=170, rz=None, leaf=None, parent=None, seed=0, down=-.55, core=None, size=1):
    """A ball of foliage: a soft core covered in overlapping leaves, like a felt pom-pom."""
    R = random.Random(seed); rz = rz or r; me = leaf or _leaf(); out = []
    out.append(ball(r * .93, c, core or m, rz=rz * .93, lump=.12, seed=seed, sub=3, parent=parent))
    for i in range(n):
        z = 1 - (1 - down) * (i + .5) / n; a = i * 2.39996 + R.random() * .5; q = math.sqrt(max(0, 1 - z * z))
        nrm = Vector((q * math.cos(a), q * math.sin(a), z)); k = 1 + .12 * noise.noise(nrm * 2 + Vector((seed, 0, 0)))
        p = Vector(c) + Vector((nrm.x * r * k, nrm.y * r * k, nrm.z * rz * k))
        # Leaves hang down and out like shingles
        down_v = (Vector((0, 0, -1)) - nrm * -nrm.z); down_v = down_v.normalized() if down_v.length > .05 else Vector((math.cos(a), math.sin(a), 0))
        y = (down_v + nrm * .30 + Vector((R.uniform(-.5, .5), R.uniform(-.5, .5), 0)) * .6).normalized(); x = y.cross(nrm).normalized(); zz = x.cross(y)
        o = link(me, 'leaf', p, m, parent=parent); o.rotation_euler = Matrix((x, y, zz)).transposed().to_euler(); s = R.uniform(.8, 1.25) * size; o.scale = (s, s, s); out.append(o)
    return out

def trunk(h, r, m, lean=0, seed=0):
    tube([(0, 0, -.02), (lean * .4 + .01, 0, h * .5), (lean, 0, h)], r, m, taper=.72)
    for i in range(4):
        a = i * 1.57 + .5 + seed; tube([(math.cos(a) * r * 2.1, math.sin(a) * r * 2.1, -.02), (math.cos(a) * r * 1.0, math.sin(a) * r * 1.0, .05), (math.cos(a) * r * .3, 0, .2)], r * .55, m, taper=.6)

def tree_round(leafc='#6fbf4a', bark='#8a5a3c', seed=0, fruit=None, big=1):
    m = mat(leafc, 'leaf', sss=.12); b = mat(bark, 'wood')
    trunk(.55 * big, .1 * big, b, .02, seed)
    leafy((0, 0, 1.02 * big), .52 * big, m, 190, .47 * big, seed=seed)
    leafy((-.30 * big, -.08, .82 * big), .33 * big, m, 90, .29 * big, seed=seed + 1)
    leafy((.31 * big, -.04, .86 * big), .34 * big, m, 90, .3 * big, seed=seed + 2)
    leafy((.05, .02, 1.40 * big), .30 * big, m, 80, .26 * big, seed=seed + 3)
    if fruit:
        f = mat(fruit, 'clay', sss=.1)
        for x, y, z in [(-.32, -.38, .85), (.30, -.38, .92), (.02, -.55, 1.05), (-.16, -.44, 1.28), (.24, -.36, 1.30), (.46, -.26, .78)]: ball(.062 * big, (x * big, y * big, z * big), f, sub=3)

def tree_pine(leafc='#3f8f5c', bark='#7a4e38', seed=0, big=1.2):
    m = mat(leafc, 'leaf', sss=.08); trunk(.4, .095, mat(bark, 'wood'), 0, seed); me = _leaf(.07, .15)
    R = random.Random(seed)
    for k, (z0, z1, r) in enumerate([[v * big for v in q] for q in ((.30, .95, .56), (.66, 1.25, .46), (1.0, 1.55, .35), (1.3, 1.88, .22))]):
        lathe([(r * .82, z0 + .05), (r * .6, z0 + (z1 - z0) * .4), (r * .2, z1 - .06), (0, z1)], m=m, n=20)
        rows = 5
        for j in range(rows):
            t = j / rows; rr = r * (1 - t) ** .85; zz = z0 + (z1 - z0) * t; n = max(5, int(26 * rr / .56 / big ** .4))
            for i in range(n):
                a = 2 * math.pi * (i + .5 * (j % 2)) / n + k * .3; nrm = Vector((math.cos(a), math.sin(a), .55)).normalized()
                y = Vector((math.cos(a) * .72, math.sin(a) * .72, -.62 + R.uniform(-.12, .12))).normalized(); x = y.cross(nrm).normalized(); zv = x.cross(y)
                o = link(me, 'leaf', (math.cos(a) * rr * .92, math.sin(a) * rr * .92, zz + .05), m); o.rotation_euler = Matrix((x, y, zv)).transposed().to_euler(); s = R.uniform(.85, 1.15); o.scale = (s,) * 3

def stump(bark='#8a5a3c', wood='#e0b07a'):
    b = mat(bark, 'wood'); cyl(.23, .24, m=b, r2=.19, r=.03); cyl(.17, .02, (0, 0, .235), mat(wood, 'wood'), r=.008); cyl(.11, .012, (0, 0, .252), mat('#c98f58', 'wood'), r=.004); cyl(.05, .012, (0, 0, .26), mat(wood, 'wood'), r=.004)
    for a in (20, 140, 215, 300): a = math.radians(a); tube([(math.cos(a) * .36, math.sin(a) * .36, -.02), (math.cos(a) * .2, math.sin(a) * .2, .06), (math.cos(a) * .1, math.sin(a) * .1, .16)], .06, b, taper=.7)
    leafy((-.27, -.2, .03), .1, mat('#6fbf4a', 'leaf'), 26, .08, seed=3, size=.7)

def bush(leafc='#5fae48', seed=0, berries=None, r=.3):
    m = mat(leafc, 'leaf', sss=.1)
    leafy((0, 0, r * .75), r, m, 110, r * .8, seed=seed); leafy((r * .85, -.04, r * .55), r * .68, m, 60, r * .55, seed=seed + 1); leafy((-r * .85, .02, r * .5), r * .62, m, 60, r * .5, seed=seed + 2)
    if berries:
        f = mat(berries, 'clay')
        for i in range(9):
            a = -math.pi * (i + .5) / 9; ball(.042, (math.cos(a) * r * 1.05, math.sin(a) * r * .9 - .02, r * (.65 + .4 * ((i * 37) % 7) / 7)), f, sub=2)

# ---------------------------------------------------------------- ground cover

def flower(at, petal, heart='#ffd34d', h=.3, r=.1, n=6, m_stem=None, leafy_=True, face=35):
    st = m_stem or mat('#5f9f3e', 'leaf'); x, y, z = at
    tube([(x, y, z), (x + .015, y, z + h * .5), (x, y - .02, z + h)], .016, st)
    if leafy_:
        for s in (-1, 1): ball(.075, (x + s * .06, y, z + h * .3), st, ry=.03, rz=.018, rot=(0, -s * 28, s * 15), sub=2)
    e = empty((x, y - .02, z + h), rot=(face, 0, 0)); p = mat(petal, 'clay', sss=.15)
    for i in range(n):
        a = 2 * math.pi * i / n; ball(r * .52, (math.cos(a) * r * .72, math.sin(a) * r * .72, 0), p, rz=r * .2, parent=e, sub=2)
    ball(r * .42, (0, 0, .015), mat(heart, 'clay'), rz=r * .28, parent=e, sub=3)

def blade(at, h, lean, m, w=.02):
    x, y, z = at; tube([(x, y, z - .01), (x + lean * .35, y, z + h * .6), (x + lean, y - .01, z + h)], w, m, taper=.15)

def tuft(c='#6fbf4a', n=13, h=.3, seed=0, sp=.2):
    R = random.Random(seed); m = mat(c, 'leaf', sss=.1)
    for i in range(n):
        x = R.uniform(-sp, sp); blade((x, R.uniform(-.1, .1), 0), h * R.uniform(.6, 1), x * .8 + R.uniform(-.05, .05), m, .022)

def flowers(cols, seed=0, h=.24):
    R = random.Random(seed); tuft('#69b448', 7, .15, seed, .24)
    for i, (x, y) in enumerate([(-.2, .12), (.18, .16), (0, -.02), (-.24, -.2), (.22, -.18)]): flower((x + R.uniform(-.03, .03), y, 0), cols[i % len(cols)], h=h * R.uniform(.8, 1.15), r=.095, n=5 + i % 2, face=40)

def sunflowers():
    m = mat('#5f9f3e', 'leaf')
    for x, y, h in [(-.17, .08, .62), (.17, -.04, .52)]:
        flower((x, y, 0), '#ffc02e', '#7a4a26', h, .17, 11, m, face=62)
        ball(.12, (x + .1, y - .02, h * .4), m, ry=.05, rz=.02, rot=(0, -25, 0), sub=2); ball(.12, (x - .1, y - .02, h * .55), m, ry=.05, rz=.02, rot=(0, 25, 0), sub=2)

def cabbage(c='#7cc25a', c2='#c9ec9a'):
    m = mat(c, 'leaf', sss=.15); 
    for ring, (n, r, t, s) in enumerate([(7, .24, 62, .17), (6, .16, 40, .15), (5, .08, 18, .12)]):
        mm = mat([c, '#97d26c', c2][ring], 'leaf', sss=.15)
        for i in range(n):
            a = 360 * i / n + ring * 25; ar = math.radians(a); ball(s, (math.cos(ar) * r, math.sin(ar) * r, .1 + ring * .045), mm, ry=s * .95, rz=.028, rot=(0, -(90 - t) if False else -30 - ring * 18, a), sub=3)
    ball(.12, (0, 0, .2), mat(c2, 'leaf', sss=.2), rz=.1)

def carrots():
    m = mat('#58a544', 'leaf', sss=.1)
    for x, y in [(-.25, .05), (0, -.05), (.25, .06)]:
        ball(.075, (x, y, .02), mat('#ff8a34', 'clay'), rz=.07)
        for k in range(7): a = k * .9; tube([(x, y, .06), (x + math.cos(a) * .05, y + math.sin(a) * .04, .2), (x + math.cos(a) * .13, y + math.sin(a) * .09, .28 + .03 * (k % 3))], .022, m, taper=.6)

def wheat():
    R = random.Random(4); st = mat('#d9a93c', 'thatch'); hd = mat('#f3cb5c', 'clay')
    for i in range(9):
        x, y = -.36 + (i % 5) * .18 + R.uniform(-.03, .03), -.12 + (i // 5) * .3 + R.uniform(-.05, .05); h = R.uniform(.55, .7); lean = R.uniform(-.06, .08)
        tube([(x, y, 0), (x + lean * .4, y, h * .6), (x + lean, y, h)], .014, st)
        for k in range(4):
            for s in (-1, 1): ball(.034, (x + lean + s * .026, y, h - .02 + k * .048), hd, rz=.044, rot=(0, s * 25, 0), sub=2)
        ball(.03, (x + lean, y, h + .19), hd, rz=.05, sub=2)

def hay():
    m = mat('#e8bf52', 'thatch'); s = mat('#b98a34', 'cloth')
    box(1.1, .62, .5, m=m, r=.09)
    for x in (-.27, .27): box(.05, .65, .52, (x, 0, -.005), s, r=.02)
    R = random.Random(2)
    for i in range(26): x = R.uniform(-.56, .56); blade((x, -.32, R.uniform(.02, .45)), .08, R.uniform(-.08, .08), m, .012)

# ---------------------------------------------------------------- rocks, crystals and other things to harvest

def boulder(r, at, m, seed=0, rz=None, facets=True):
    """A chunky stone: a lumpy ball planed off into a few soft facets."""
    R = random.Random(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
    planes = []
    for i in range(13):
        n = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(.25, .8))).normalized(); planes.append((n, R.uniform(.74, .92)))
    for v in bm.verts:
        c = v.co.copy()
        for n, d in planes:
            dd = c.dot(n) - d
            if dd > 0: c -= n * dd * .92
        c *= 1 + .05 * noise.noise(c * 2.2 + Vector((seed, 0, 0)))
        v.co = Vector((c.x * r, c.y * r, c.z * (rz or r * .85)))
    o = _finish_rock(bm, at, m); return o

def _finish_rock(bm, at, m):
    me = bpy.data.meshes.new('rock'); bm.to_mesh(me); bm.free(); smooth(me); return link(me, 'rock', at, m)

def rocks(stone='#9a97a0', ore=None, seed=1, moss=None):
    m = mat(stone, 'stone')
    boulder(.36, (-.04, .06, .24), m, seed, .34); boulder(.22, (.29, -.12, .13), m, seed + 1); boulder(.18, (-.32, -.17, .10), m, seed + 2); boulder(.12, (.08, -.30, .07), m, seed + 3)
    if ore:
        o = mat(ore, 'metal'); R = random.Random(seed)
        for x, y, z in [(-.20, -.23, .30), (.06, -.28, .22), (-.02, -.20, .46), (.18, -.12, .40), (-.27, -.10, .42), (.32, -.30, .16), (-.32, -.33, .12)]:
            boulder(R.uniform(.055, .08), (x, y, z), o, R.randint(0, 99))
    if moss:
        leafy((-.12, .02, .52), .12, mat(moss, 'leaf'), 30, .05, seed=1, size=.6)

def rubble(stone='#9a97a0', seed=1, bits=None):
    m = mat(stone, 'stone'); R = random.Random(seed)
    for i, (x, y, r) in enumerate([(-.22, .06, .10), (.04, .1, .13), (.25, -.02, .09), (-.08, -.16, .08), (.16, -.2, .06), (-.3, -.12, .05)]): boulder(r, (x, y, r * .55), m, seed + i)
    if bits:
        for x, y in [(-.1, .0), (.12, -.08), (.28, .1)]: boulder(.04, (x, y, .03), mat(bits, 'crystal', glow=.2), 3)

def prism(h, r, at, m, rot=(0, 0, 0), n=6):
    """One crystal: a six-sided column with a point."""
    bm = bmesh.new(); a = [bm.verts.new((r * .8 * math.cos(i * 2 * math.pi / n), r * .8 * math.sin(i * 2 * math.pi / n), 0)) for i in range(n)]
    b = [bm.verts.new((r * math.cos(i * 2 * math.pi / n), r * math.sin(i * 2 * math.pi / n), h * .68)) for i in range(n)]; t = bm.verts.new((r * .15, 0, h))
    for i in range(n): j = (i + 1) % n; bm.faces.new((a[i], a[j], b[j], b[i])); bm.faces.new((b[i], b[j], t))
    bm.faces.new(a[::-1]); return _finish(bm, 'prism', at, m, rot, None, r * .13, 2, 20)

def crystals(c='#6fd8ff', c2='#2f8fe0', stone='#8f93a6', glow=.25, seed=0, tall=1, n=6):
    m = mat(c, 'crystal', glow=glow, lit=1.4, col2=c2, sss=.3); s = mat(stone, 'stone')
    prism(.92 * tall, .15, (0, .05, 0), m, (4, 3, 10 + seed), n); prism(.66 * tall, .12, (-.2, .02, 0), m, (0, -20, 30), n); prism(.62 * tall, .115, (.21, 0, 0), m, (0, 21, 50), n)
    prism(.42 * tall, .09, (-.06, -.15, 0), m, (20, -8, 15), n); prism(.36 * tall, .08, (.17, -.17, 0), m, (20, 22, 5), n); prism(.3 * tall, .07, (-.3, -.12, 0), m, (12, -32, 0), n)
    for i, (x, y, r) in enumerate([(-.3, .1, .13), (.32, .05, .14), (0, -.27, .1), (-.24, -.24, .08), (.3, -.2, .09), (.05, .2, .14)]): boulder(r, (x, y, r * .4), s, seed + i)

def oil(c='#1c1a26', done=False):
    s = mat('#8d8478', 'stone')
    for i in range(9):
        a = i * .7; r = .34 + .03 * (i % 3); boulder(.09 + .02 * (i % 3), (math.cos(a) * r, math.sin(a) * r * .95, .04), s, i)
    ball(.33, (0, 0, .02), mat('#5d5348' if done else c, 'soil' if done else 'glass'), rz=.05)
    if not done:
        g = mat(c, 'glass')
        for x, y, r in [(-.1, .05, .09), (.12, -.04, .12), (0, -.17, .06), (.02, .17, .05)]: ball(r, (x, y, .05), g, rz=r * .8)

def vent(stone='#b98a4a', gas='#ffe27a', done=False):
    s = mat(stone, 'stone'); lathe([(.42, 0), (.36, .08), (.25, .22), (.19, .34), (.21, .37), (.15, .36), (.12, .2), (0, .16)], m=s)
    for i in range(7): a = i * .9; boulder(.09, (math.cos(a) * .37, math.sin(a) * .37, .04), s, i + 5)
    ball(.14, (0, 0, .24), mat('#6b5a3a' if done else gas, 'clay', glow=0 if done else 1.2, lit=0 if done else 4), rz=.06)
    if not done:
        g = mat(gas, 'crystal', glow=.7, lit=2)
        for x, y, z, r in [(-.08, -.06, .40, .06), (.09, -.02, .46, .045), (0, .05, .55, .035)]: ball(r, (x, y, z), g, sub=3)

def flare(done=False):
    """A plasma flare caught in a floor socket on the Sol station."""
    d = mat('#4c4f5e', 'metal'); lathe([(.36, 0), (.36, .08), (.29, .14), (.22, .14), (.2, .07), (0, .07)], m=d)
    for i in range(6): a = i * math.pi / 3; box(.07, .07, .16, (math.cos(a) * .3, math.sin(a) * .3, 0), mat('#7e8397', 'metal'), rot=(0, 0, math.degrees(a)), r=.015)
    if done: cyl(.19, .03, (0, 0, .07), mat('#6a4030', 'clay', glow=.4), r=.01)
    else:
        for r, z, h, c, g in [(.17, .1, .3, '#ff7a1e', 2.2), (.12, .16, .36, '#ffb02e', 3), (.065, .22, .34, '#fff0b0', 4)]: lathe([(r * .7, z), (r, z + h * .3), (r * .55, z + h * .7), (0, z + h * 1.1)], m=mat(c, 'clay', glow=g, lit=g * 1.4))

def meteor(done=False):
    m = mat('#5b4a72', 'stone')
    if done: return rubble('#5b4a72', 3, '#b48cff')
    lathe([(.52, 0), (.5, .05), (.36, .09), (.28, .03), (0, .01)], m=mat('#8a5c34', 'soil')); boulder(.31, (0, .02, .22), m, 9, .30)
    g = mat('#c79cff', 'crystal', glow=1.1, lit=3)
    for x, y, z, r in [(-.14, -.23, .26, .055), (.10, -.25, .18, .07), (.05, -.16, .42, .05), (-.2, -.08, .4, .04), (.24, -.1, .3, .045)]: ball(r, (x, y, z), g, rz=r * .7)

def exotic(c='#5ff0c8', c2='#1c9f8e', done=False):
    if done: return rubble('#4a4766', 5, c)
    m = mat(c, 'crystal', glow=.6, lit=2.6, col2=c2, sss=.3); s = mat('#4a4766', 'stone')
    for i, (x, y, r) in enumerate([(-.25, .05, .14), (.27, .02, .15), (0, -.24, .11), (-.2, -.2, .09), (.05, .2, .13)]): boulder(r, (x, y, r * .4), s, i + 3)
    # Bubbles of folded space round a floating core
    ball(.17, (0, -.02, .52), m); prism(.42, .1, (-.17, .02, .02), m, (0, -14, 0)); prism(.36, .09, (.18, 0, .02), m, (0, 16, 20)); prism(.26, .07, (.02, -.16, .02), m, (16, 0, 0))
    o = mat('#d8fff4', 'metal', glow=.4, lit=2); 
    bpy.ops.mesh.primitive_torus_add(major_radius=.29, minor_radius=.018, location=(0, -.02, .52), rotation=(1.2, .35, 0)); bpy.context.object.data.materials.append(o); smooth(bpy.context.object.data)
