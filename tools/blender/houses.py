"""Hartley's houses, shops and landmarks: chunky, rounded, a bit wonky, each its own."""
from kit import *
from kit import _finish
from nature import leafy, flower, boulder, bush, _leaf

LIT_WIN = '#ffc56a'

def _tile(w, l, t, r=.02):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co.x *= w; v.co.y *= l; v.co.z *= t
    me = bpy.data.meshes.new('tile'); bm.to_mesh(me); bm.free(); smooth(me)
    o = link(me, 'tile'); b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = 3; b.harden_normals = True
    dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); drop(o); return m2

def profile(run, rise, kick=.12, n=24):
    """The line of a roof from eave to ridge: steep up top, flicking out at the eave."""
    return [(run * (1 - i / n), rise * ((i / n) - kick * math.sin(math.pi * min(1, (i / n) * 1.15)))) for i in range(n + 1)]

def _walk(pr, step):
    d = [0]
    for a, b in zip(pr, pr[1:]): d.append(d[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    rows = max(2, round(d[-1] / step)); out = []
    for k in range(rows):
        s = d[-1] * (k + .5) / rows; i = max(j for j in range(len(d)) if d[j] <= s); i = min(i, len(pr) - 2); t = (s - d[i]) / max(1e-6, d[i + 1] - d[i])
        p = (pr[i][0] + (pr[i + 1][0] - pr[i][0]) * t, pr[i][1] + (pr[i + 1][1] - pr[i][1]) * t); out.append((p, math.atan2(pr[i + 1][1] - pr[i][1], pr[i][0] - pr[i + 1][0])))
    return out, d[-1] / rows

def roof(w, d, z, rise, m, at=(0, 0), axis='x', over=.14, kick=.10, tw=.21, ridge=None, hip=0, back=True, wall=None, step=.2, thick=.05, wob=.02, seed=0):
    """
    A pitched roof of overlapping tiles, w wide and d deep, on walls whose top is at z.
    axis 'x': ridge runs left to right. 'y': the gable end faces you. hip: how far the ends slope in.
    """
    R = random.Random(seed + 5); X, Y = at
    if axis == 'x': L, run = w / 2 + over, d / 2 + over * D * .7
    else: L, run = d / 2 + over * D * .7, w / 2 + over
    drop_ = over * rise / run; pr = [(u, zz + z - drop_) for u, zz in profile(run, rise + drop_, kick)]
    rows, sp = _walk(pr, step); tl = _tile(tw * .97, sp * 1.45, thick, .022)
    def put(l, u, zz, ang, side, s):
        # side: +1 the slope facing +, -1 facing -
        if axis == 'x': o = link(tl, 'tile', (X + l, Y + side * u, zz), m); o.rotation_euler = Euler((-side * ang if side > 0 else ang, 0, 0)); 
        else: o = link(tl, 'tile', (X + side * u, Y + l, zz), m); o.rotation_euler = Euler((ang if side > 0 else ang, 0, math.radians(90 if side > 0 else -90)))
        o.rotation_euler.y += R.uniform(-wob, wob); o.scale.x = s; o.location.z += R.uniform(-.004, .008); return o
    for side in ((-1, 1) if back or axis == 'y' else (-1,)):
        for k, ((u, zz), ang) in enumerate(rows):
            t = k / max(1, len(rows) - 1); LL = L - hip * t; n = max(1, round(2 * LL / tw)); tt = 2 * LL / n; off = .5 if k % 2 else 0
            for i in range(n + (1 if off else 0)):
                x = -LL + (i + .5 - off) * tt; s = tt / tw
                if off and i in (0, n): x = -LL + tt * .25 if i == 0 else LL - tt * .25; s *= .5
                put(x, u, zz + .035 - k * .000, ang + .07, side, s)
    # What the tiles sit on
    und = [(-u, zz) for u, zz in pr] + [(u, zz) for u, zz in pr[::-1][1:]] + [(run, z - drop_ - .06), (-run, z - drop_ - .06)]
    und = und[::-1]; body = wall or m
    if axis == 'x': o = slab(und, 2 * L - .04, (X, Y, 0), m, r=.01, rot=(0, 0, 90))
    else: o = slab(und, d - .06, (X, Y, 0), m, r=.01)
    if hip:
        for v in o.data.vertices:
            zt = (v.co.z - (z - drop_)) / (rise + drop_); v.co.y *= 1 - max(0, zt) * hip / L
        hr = max(2, len(rows)); th = _tile(tw, sp * 1.5, thick, .022)
        for sx in (-1, 1):
            for k, ((u, zz), ang) in enumerate(rows):
                t = k / max(1, len(rows) - 1); hw = u; n = max(1, round(2 * hw / tw)); 
                for i in range(n):
                    yy = -hw + (i + .5) * 2 * hw / n; xx = sx * (L - hip * t); a2 = math.atan2(rise + drop_, hip)
                    if axis == 'x': q = link(th, 'tile', (X + xx, Y + yy, zz + .03), m); q.rotation_euler = Euler((a2, 0, math.radians(90 * sx)))
                    else: q = link(th, 'tile', (X + yy, Y + xx, zz + .03), m); q.rotation_euler = Euler((a2, 0, math.radians(180 if sx > 0 else 0)))
                    q.scale.x = 2 * hw / n / tw
    # Ridge tiles
    if ridge is not False:
        rm = ridge or m; RL = L - hip; n = max(1, round(2 * RL / .26)); top = pr[-1][1]
        for i in range(n):
            l = -RL + (i + .5) * 2 * RL / n
            c = cyl(.085, 2 * RL / n + .03, (0, 0, 0), rm, r=.02, n=20)
            if axis == 'x': c.location = (X + l - RL / n - .015, Y, top + .015); c.rotation_euler = (0, math.pi / 2, 0)
            else: c.location = (X, Y + l + RL / n + .015, top + .015); c.rotation_euler = (math.pi / 2, 0, 0)
    return pr[-1][1]

def gable(w, z, rise, y, m, t=.08, over=0):
    """The triangle of wall under a front-facing gable."""
    slab([(-w / 2, z - .02), (w / 2, z - .02), (0, z + rise * .98)], t, (0, y, 0), m, r=.01)

def thatch(w, d, z, rise, m, at=(0, 0), over=.16, seed=0):
    """A deep, soft thatched roof."""
    R = random.Random(seed); X, Y = at; hw, hd = w / 2 + over, d / 2 + over * D
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
    for v in bm.verts:
        c = v.co; k = max(abs(c.x) ** 3.2 + abs(c.y) ** 3.2, 1e-5) ** (1 / 3.2); q = math.hypot(c.x, c.y); s = (q / k) if k > 1e-3 else 1
        v.co = Vector((c.x * s * hw, c.y * s * hd, (max(c.z, 0) ** .9) * rise * (1 - .10 * (abs(c.x) ** 2)) - (.13 if c.z <= 0 else .13 * (1 - c.z) ** 3)))
    me = bpy.data.meshes.new('th'); bm.to_mesh(me); bm.free(); smooth(me); link(me, 'th', (X, Y, z), m)
    def surf(a, t):
        ca, sa = math.cos(a), math.sin(a); q = (abs(ca) ** 3.2 + abs(sa) ** 3.2) ** (-1 / 3.2); r_ = math.cos(t)
        return Vector((X + ca * q * hw * r_, Y + sa * q * hd * r_, z + math.sin(t) ** .9 * rise * (1 - .1 * (ca * q * r_) ** 2) - (.13 * (1 - math.sin(t)) ** 3)))
    bl = _tile(.07, .36, .035, .016)
    for ring in range(8):                      # combed straw, laid in overlapping courses
        t = .02 + 1.42 * ring / 8; n = int(92 * math.cos(t) + 8)
        for i in range(n):
            a = 2 * math.pi * (i + R.random() * .5) / n; p = surf(a, t); up = (surf(a, t + .05) - p).normalized(); si = (surf(a + .02, t) - p).normalized(); nr = si.cross(up).normalized()
            up = (up + si * R.uniform(-.10, .10)).normalized(); si = up.cross(nr).normalized()
            o = link(bl, 'straw', p + up * .1 + nr * R.uniform(.0, .02), m); o.rotation_euler = Matrix((si, up, nr)).transposed().to_euler(); o.scale = (R.uniform(.8, 1.2), R.uniform(.85, 1.15), 1)
    tube([(X - hw * .5, Y, z + rise - .0), (X, Y, z + rise + .06), (X + hw * .5, Y, z + rise - .0)], .06, mat('#b98a3e', 'thatch'))

# ---------------------------------------------------------------- the bits houses have

def window(x, y, z, w=.34, h=.38, frame='#fff6e4', shutters=None, box_=None, arch=False, glass=LIT_WIN, rot=0, sill=True, parent=None, lit=2.6):
    f = mat(frame, 'paint'); e = empty((x, y, z), parent, rot=(0, 0, rot))
    g = mat('#7fb4d8', 'glass', lit=0); lm = mat('#8cc0de', 'glass', lit=lit) if False else _pane(glass, lit)
    if arch:
        pts = [(-w / 2, 0), (w / 2, 0), (w / 2, h * .55)] + [(w / 2 * math.cos(a), h * .55 + w / 2 * math.sin(a)) for a in [math.pi * i / 12 for i in range(1, 12)]] + [(-w / 2, h * .55)]
        big = [(px * 1.28, pz * 1.16 - .035) for px, pz in pts]
        slab(big, .08, (0, .0, 0), f, r=.02, parent=e); slab(pts, .03, (0, -.036, 0), lm, r=.005, parent=e)
    else:
        box(w + .11, .08, h + .11, (0, 0, -.055), f, r=.03, parent=e); box(w, .03, h, (0, -.036, 0), lm, r=.015, parent=e)
    box(.028, .035, h * (1.05 if arch else 1), (0, -.045, 0), f, r=.008, parent=e); box(w, .035, .028, (0, -.045, h * .5), f, r=.008, parent=e)
    if sill and not box_: box(w + .18, .13, .05, (0, -.05, -.09), f, r=.018, parent=e)
    if shutters:
        s = mat(shutters, 'paint')
        for sx in (-1, 1):
            box(w * .44, .05, h + .06, (sx * (w * .5 + w * .28 + .03), -.02, -.03), s, r=.02, parent=e)
            for k in range(3): box(w * .30, .02, .03, (sx * (w * .5 + w * .28 + .03), -.05, h * (.18 + .3 * k)), s, r=.006, parent=e)
    if box_:
        box(w + .16, .15, .11, (0, -.09, -.15), mat('#a5673c', 'wood'), r=.025, parent=e); R = random.Random(int(x * 100) + 3); g2 = mat('#5fa844', 'leaf')
        for i in range(9): ball(.055, (-w / 2 + (w) * i / 8, -.1 + R.uniform(-.03, .02), -.03 + R.uniform(-.01, .02)), g2, parent=e, sub=2, lump=.3)
        for i in range(6): ball(.042, (-w / 2 + w * (i + .5) / 6, -.14, .01 + .03 * (i % 2)), mat(box_[i % len(box_)], 'clay', sss=.1), parent=e, sub=2)
    return e

def _pane(col, lit):
    """Glass: a cool reflection by day, warm light after dark."""
    k = ('pane', col, lit)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('pane'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(sp.outputs[0], ad.inputs[0]); L.new(sp.outputs[2], ad.inputs[1])
    rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.interpolation = 'EASE'; mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .5; L.new(ad.outputs[0], mu.inputs[0]); L.new(mu.outputs[0], rp.inputs[0])
    rp.color_ramp.elements[0].color = (*lin('#3f7fa8'), 1); rp.color_ramp.elements[1].color = (*lin('#b9e4f2'), 1); rp.color_ramp.elements[0].position = .3; rp.color_ramp.elements[1].position = .72
    L.new(rp.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .15; b.inputs['Emission Color'].default_value = (*lin(col), 1); b.inputs['Emission Strength'].default_value = 0
    LIT[m] = (0, lit); MATS[k] = m; return m

def door(x, y, z=0, w=.42, h=.72, col='#c8553d', frame='#fff6e4', arch=True, lamp=True, step=True, rot=0, window_=True, parent=None):
    e = empty((x, y, z), parent, rot=(0, 0, rot)); f = mat(frame, 'paint'); c = mat(col, 'paint')
    def shape(k, top): 
        a = w / 2 * k; hh = h - w / 2 if arch else h
        return [(-a, 0), (a, 0), (a, hh)] + ([(a * math.cos(t), hh + a * math.sin(t)) for t in [math.pi * i / 14 for i in range(1, 14)]] if arch else [(a, hh + top)]) + [(-a, hh + (0 if arch else top))]
    slab(shape(1.34, .06), .1, (0, 0, 0), f, r=.025, parent=e); slab(shape(1, 0), .06, (0, -.05, 0), c, r=.02, parent=e)
    for k in (-1, 0, 1): box(.012, .012, h * .7, (k * w * .25, -.082, .03), mat('#3a2a26', 'wood'), r=.003, parent=e)
    ball(.032, (w * .33, -.10, h * .45), mat('#ffd061', 'gold'), parent=e, sub=3)
    if window_: 
        cy = ball(.075, (0, -.08, h * .74), _pane(LIT_WIN, 3), ry=.02, parent=e, sub=3)
    if step: box(w * 1.7, .3, .07, (0, -.17, 0), mat('#b9ad9c', 'stone'), r=.03, parent=e)
    if lamp:
        lx = w * .67 + .09; tube([(lx, 0, h * .98), (lx, -.1, h * 1.03), (lx, -.13, h * .96)], .014, mat('#3d3a45', 'metal'), parent=e)
        ball(.055, (lx, -.13, h * .87), mat('#ffe2a0', 'glass', glow=.5, lit=14), rz=.07, parent=e, sub=3); cyl(.05, .035, (lx, -.13, h * .92), mat('#3d3a45', 'metal'), r2=.015, r=.005, parent=e, n=16)
    return e

def chimney(x, y, z, h=.45, m=None, w=.2, pots=1):
    b = m or mat('#b9674a', 'stone'); box(w, w * 1.1, h, (x, y, z), b, r=.03); box(w * 1.3, w * 1.4, .07, (x, y, z + h - .02), b, r=.025)
    for i in range(pots): cyl(.05, .11, (x + (i - (pots - 1) / 2) * .11, y, z + h + .04), mat('#d98c5f', 'clay'), r2=.042, r=.012, n=16)
    return (x, y, z + h + .15)

def bricks(x, y, z, m, n=3, seed=0):
    """A few bricks showing through the plaster."""
    R = random.Random(seed)
    for i in range(n): box(.13, .03, .055, (x + (i % 2) * .15 - .07 + (i // 2) * .07, y, z + (i // 2) * .075), m, r=.012)

def awning(w, y, z, c1, c2='#fff6e4', depth=.42, x=0, n=None, dropz=.17):
    """A striped shop awning with a scalloped edge."""
    n = n or max(4, round(w / .17)); s = w / n; a = math.atan2(dropz, depth); L = math.hypot(depth, dropz)
    for i in range(n):
        m = mat(c1 if i % 2 == 0 else c2, 'cloth'); xx = x - w / 2 + (i + .5) * s
        box(s * 1.0, L, .035, (xx, y - depth / 2, z - dropz / 2), m, r=.012, rot=(math.degrees(a), 0, 0))
        slab(disc_pts(s * .5, 14, 180, 360, .09) , .03, (xx, y - depth + .005, z - dropz + .015), m, r=.008)

def stone_base(w, d, y, h=.14, col='#a79f94', seed=0, x=0):
    m = mat(col, 'stone'); R = random.Random(seed); box(w + .04, d + .04, h * .8, (x, y, 0), m, r=.03); xx = x - w / 2; front = y - d / 2
    while xx < x + w / 2 - .02:
        ww = min(R.uniform(.16, .28), x + w / 2 - xx); box(ww - .015, .1, h * R.uniform(.85, 1.05), (xx + ww / 2, front - .02, 0), m, r=.03); xx += ww
    for sx in (-1, 1):
        yy = y - d / 2
        while yy < y + d / 2 - .02: ww = min(R.uniform(.2, .3), y + d / 2 - yy); box(.1, ww - .015, h * R.uniform(.85, 1.05), (x + sx * (w / 2 + .02), yy + ww / 2, 0), m, r=.03); yy += ww

def timber(pts, m, r=.045, y=0, t=.05):
    for (x0, z0), (x1, z1) in pts:
        L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(z1 - z0, x1 - x0)); box(L, t, r * 2, ((x0 + x1) / 2 + math.sin(math.radians(a)) * r, y, (z0 + z1) / 2 - math.cos(math.radians(a)) * r), m, r=.015, rot=(0, -a, 0))

def ivy(pts, col='#4f9a45', fl=None, seed=0, n=None, spread=.12, y=-.03):
    """Climbing leaves along a path of (x, y, z) on a wall, with a few flowers."""
    R = random.Random(seed); me = _leaf(.05, .065, .014); m = mat(col, 'leaf', sss=.1)
    for a, b in zip(pts, pts[1:]):
        L = (Vector(b) - Vector(a)).length
        for i in range(int(L * 95)):
            t = R.random(); p = Vector(a).lerp(Vector(b), t) + Vector((R.gauss(0, spread), R.uniform(-.05, 0) + y, R.gauss(0, spread * .8)))
            o = link(me, 'leaf', p, m); o.rotation_euler = Euler((R.uniform(1.0, 1.9), R.uniform(-.5, .5), R.uniform(-.7, .7) + math.pi)); s = R.uniform(.8, 1.4); o.scale = (s, s, s)
            if fl and R.random() < .13: ball(.036, p + Vector((0, -.04, 0)), mat(fl, 'clay', sss=.15), sub=2, lump=.2)

def sign(x, y, z, w, h, col, ink='#fff6e4', kind=None, label=None, rot=0, size=None):
    e = empty((x, y, z), rot=(0, 0, rot)); box(w, .06, h, (0, 0, 0), mat(col, 'paint'), r=.035, parent=e); box(w - .06, .02, h - .06, (0, -.03, .03), mat(col, 'paint', col2=None), r=.02, parent=e)
    if label: text(label, size or h * .62, (0, -.05, h * .5), mat(ink, 'paint'), parent=e)
    if kind: emblem(kind, (0, -.055, h * .5), h * .36, ink, e)
    return e

def emblem(kind, at, r, ink, parent=None):
    """Big simple shop symbols you can read at a glance."""
    e = empty(at, parent); m = mat(ink, 'paint')
    if kind == 'bread':
        b = mat('#e8a24e', 'clay'); ball(r * 1.25, (0, 0, 0), b, ry=.05, rz=r * .72, parent=e)
        for i in (-1, 0, 1): box(.035, .02, r * .7, (i * r * .55, -.05, -r * .3), mat('#fbe0ae', 'clay'), r=.008, rot=(0, 25, 0), parent=e)
    elif kind == 'cup':
        cyl(r * .62, r * .95, (0, 0, -r * .5), m, r2=r * .8, r=.02, parent=e); bpy.ops.mesh.primitive_torus_add(major_radius=r * .38, minor_radius=r * .11, location=(r * .85, 0, 0), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.data.materials.append(m); o.parent = e; smooth(o.data)
        for i in (-1, 1): tube([(i * r * .25, 0, r * .7), (i * r * .25 + .03, 0, r * .95), (i * r * .25, 0, r * 1.25)], .014, m, parent=e)
    elif kind == 'letter':
        box(r * 2.1, .03, r * 1.4, (0, 0, -r * .7), m, r=.02, parent=e); k = mat('#c8553d', 'paint'); tube([(-r * .95, -.025, r * .55), (0, -.03, -r * .1), (r * .95, -.025, r * .55)], .016, k, parent=e)
    elif kind == 'hammer':
        box(r * .3, .05, r * 1.7, (0, 0, -r), mat('#a5673c', 'wood'), r=.02, parent=e, rot=(0, 25, 0)); box(r * 1.3, .08, r * .55, (r * .32, 0, r * .45), mat('#aab2c2', 'metal'), r=.03, parent=e, rot=(0, 25, 0))
    elif kind == 'rocket': rocketlet(e, r)
    elif kind == 'star': slab([((r if i % 2 == 0 else r * .45) * math.cos(math.pi / 2 + i * math.pi / 5), (r if i % 2 == 0 else r * .45) * math.sin(math.pi / 2 + i * math.pi / 5)) for i in range(10)], .05, m=m, r=.015, parent=e)
    elif kind == 'anchor':
        tube([(0, 0, r * .8), (0, 0, -r * .85)], r * .13, m, parent=e); tube([(-r * .75, 0, -r * .2), (-r * .5, 0, -r * .75), (0, 0, -r * .95), (r * .5, 0, -r * .75), (r * .75, 0, -r * .2)], r * .13, m, parent=e); tube([(-r * .45, 0, r * .45), (r * .45, 0, r * .45)], r * .11, m, parent=e)
        bpy.ops.mesh.primitive_torus_add(major_radius=r * .2, minor_radius=r * .08, location=(0, 0, r * 1.0), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.data.materials.append(m); o.parent = e; smooth(o.data)
    elif kind == 'basket':
        cyl(r * .6, r * .8, (0, 0, -r * .7), mat('#c98b4a', 'thatch'), r2=r * .85, r=.02, parent=e)
        for i, c in enumerate(['#e2543f', '#f5b83d', '#7cc25a']): ball(r * .36, ((i - 1) * r * .5, -.02, r * .25), mat(c, 'clay'), parent=e, sub=3)
    elif kind == 'fish':
        f = mat(ink, 'paint'); ball(r, (-r * .15, 0, 0), f, ry=.04, rz=r * .5, parent=e); slab([(r * .6, 0), (r * 1.25, -r * .5), (r * 1.05, 0), (r * 1.25, r * .5)], .05, m=f, parent=e); ball(r * .1, (-r * .7, -.04, r * .1), mat('#2c2a38', 'clay'), parent=e, sub=2)
    return e

def rocketlet(parent, r):
    w = mat('#fff6e4', 'paint'); red = mat('#e2543f', 'paint')
    lathe([(r * .28, -r * .8), (r * .42, -r * .2), (r * .38, r * .4), (0, r * 1.2)], m=w, n=20, parent=parent); ball(r * .17, (0, -r * .38, r * .12), mat('#5aa9d6', 'glass'), parent=parent, sub=2)
    for s in (-1, 1): slab([(0, -r * .2), (s * r * .5, -r * .95), (0, -r * .7)][::s], .04, (s * r * .3, 0, 0), red, parent=parent)
