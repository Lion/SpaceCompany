"""
kit.py: the toy box. Scene set-up, materials, shapes and the render passes that
every Space Company asset is made with. See README.md for the art rules.

Units are tiles. x is right, y is away from the camera, z is up. The camera is
orthographic and looks down at 45 degrees, which squashes depth by 0.707, so a
ground tile is D (1.414) deep in Blender and comes out square on screen.
An asset's origin is the middle of its bottom row of tiles, on the ground.
"""
import bpy, bmesh, math, random, os, json
from mathutils import Vector, Matrix, Euler, noise

PPT = 96                       # rendered pixels per tile
PITCH = math.radians(45)
D = 1 / math.sin(PITCH)        # depth of one ground tile
SY, SZ = math.sin(PITCH), math.cos(PITCH)
rng = random.Random(1)

# ---------------------------------------------------------------- the list of assets

ASSETS = {}
POINTS = []

def add(name, page, fn, rig='day', **opts):
    """Register an asset: fn builds the model (and may return a pose(frame) function)."""
    ASSETS[name] = dict(name=name, page=page, fn=fn, rig=rig, opts=opts)

def point(kind, at, **k):
    """Mark a spot the game needs to know about: 'smoke' leaves here, 'light' shines from here."""
    POINTS.append(dict(kind=kind, x=round(at[0], 3), y=round(-(at[1] * SY + at[2] * SZ), 3), g=round(-at[1] * SY, 3), **k))

def build(name, out):
    a = ASSETS[name]; o = dict(a['opts'])
    if 'render' in o: return o['render'](out)
    reset(a['rig'], o.pop('samples', 32)); POINTS.clear(); rng.seed(1); pose = a['fn']()
    return bake(out, name, pose=pose if callable(pose) else None, meta=dict(o.pop('meta', {}), points=list(POINTS)), **o)

# ---------------------------------------------------------------- scene

RIGS = {
    # key colour, key strength, sky colour, sky strength, rim colour, rim strength
    'day':     ((1.0, .90, .74), 3.5, (.62, .76, 1.0), .78, (.80, .90, 1.0), 1.1),
    'room':    ((1.0, .88, .72), 2.9, (.78, .80, .96), .90, (.80, .86, 1.0), .7),
    'space':   ((1.0, .96, .92), 3.7, (.56, .64, 1.0), .66, (.70, .84, 1.0), 1.7),
    'red':     ((1.0, .80, .68), 3.5, (.66, .60, 1.0), .80, (.60, .90, 1.0), 1.6),
    'cold':    ((.86, .92, 1.0), 3.0, (.48, .60, 1.0), .86, (.70, .95, 1.0), 1.9),
    'bright':  ((1.0, .95, .84), 3.9, (.76, .84, 1.0), .90, (1.0, .92, .76), 1.7),
    'violet':  ((1.0, .84, .98), 3.3, (.60, .50, 1.0), .82, (.64, .94, 1.0), 2.0),
}

def reset(rig='day', samples=32):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(); LIT.clear()
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .04
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 8
    c.caustics_reflective = c.caustics_refractive = False
    s.render.film_transparent = True
    s.render.use_persistent_data = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('SC_THREADS', '4'))
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'
    s.view_settings.exposure = .08
    key, ks, sky, ss, rim, rs = RIGS[rig]
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes['Background']
    # Cool light from above, a little warm bounce from below
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
    mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; mp.inputs[2].default_value = 1
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs[2], mp.inputs[0]); nt.links.new(mp.outputs[0], ramp.inputs[0])
    ramp.color_ramp.elements[0].color = (.85, .72, .62, 1); ramp.color_ramp.elements[0].position = .35
    ramp.color_ramp.elements[1].color = (*sky, 1); ramp.color_ramp.elements[1].position = .62
    nt.links.new(ramp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = ss
    def sun(name, col, st, ang, frm):
        l = bpy.data.lights.new(name, 'SUN'); l.color = col; l.energy = st; l.angle = math.radians(ang)
        o = bpy.data.objects.new(name, l); s.collection.objects.link(o)
        o.rotation_euler = Vector(frm).to_track_quat('Z', 'Y').to_euler(); return o
    sun('key', key, ks, 28, (-.62, -.52, 1.0))      # from the left, in front, high: short shadows
    sun('rim', rim, rs, 20, (.75, .9, .55))
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; co = bpy.data.objects.new('cam', cam); s.collection.objects.link(co); s.camera = co
    co.rotation_euler = (math.pi / 2 - PITCH, 0, 0)
    cam.clip_start = .1; cam.clip_end = 200
    # The ground: bounces light up at things, and catches their shadow in its own pass
    g = box(60, 60, .02, (0, 0, -.021), flat('#a8a48c'), r=0); g.name = 'GROUND'; g.visible_camera = False
    return s

# ---------------------------------------------------------------- materials

MATS = {}
LIT = {}      # material -> emission strength when it is dark (windows, lamps)

def lin(h):
    if not isinstance(h, str): return tuple(h[:3])
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)

def flat(col):
    k = ('flat', col)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('flat'); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Roughness'].default_value = 1
    MATS[k] = m; return m

# kind: roughness, coat, metallic, mottling, bump strength, bump scale, per-object hue variation, sheen
KINDS = {
    'clay':    (.62, .10, 0, .07, .05, 9, .05, 0),
    'paint':   (.40, .35, 0, .05, .02, 6, .04, 0),
    'plaster': (.85, 0, 0, .09, .16, 14, .02, 0),
    'wood':    (.62, .08, 0, .22, .18, 7, .14, 0),
    'tile':    (.55, .15, 0, .12, .08, 12, .15, 0),
    'stone':   (.82, 0, 0, .20, .30, 7, .14, 0),
    'thatch':  (.90, 0, 0, .28, .45, 22, .20, .2),
    'leaf':    (.62, .05, 0, .12, .05, 6, .26, .25),
    'cloth':   (.90, 0, 0, .07, .12, 40, .03, .5),
    'skin':    (.55, .05, 0, .02, 0, 5, 0, .15),
    'metal':   (.34, .15, .75, .10, .04, 10, .05, 0),
    'gold':    (.26, .2, .9, .05, .02, 10, .03, 0),
    'rust':    (.75, 0, .3, .35, .18, 8, .12, 0),
    'glass':   (.08, .6, 0, .02, 0, 5, 0, 0),
    'ice':     (.18, .5, 0, .10, .10, 4, .08, 0),
    'crystal': (.14, .7, 0, .08, .04, 4, .12, 0),
    'dust':    (.95, 0, 0, .15, .26, 8, .1, 0),
    'soil':    (.95, 0, 0, .28, .5, 10, .1, 0),
}

def mat(col, kind='clay', glow=0, lit=0, alpha=1, col2=None, stripe=None, sss=0):
    """A material: a colour in one of KINDS. glow: always emits. lit: emits only in the dark pass.
    col2: a second colour, mixed in from the bottom up (gradient over the object's height)."""
    k = (col, kind, glow, lit, alpha, col2, stripe, sss)
    if k in MATS: return MATS[k]
    ro, coat, metal, mott, bump, bs, var, sheen = KINDS[kind]
    m = bpy.data.materials.new(kind); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = ro; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .25
    b.inputs['Metallic'].default_value = metal; b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = .5
    if sss or kind in ('skin', 'ice', 'crystal'):
        b.inputs['Subsurface Weight'].default_value = sss or .18; b.inputs['Subsurface Radius'].default_value = (.12, .06, .04) if kind == 'skin' else (.1, .1, .12)
        b.inputs['Subsurface Scale'].default_value = .6
    tc = N.new('ShaderNodeTexCoord'); inf = N.new('ShaderNodeObjectInfo')
    add = N.new('ShaderNodeVectorMath'); add.operation = 'ADD'
    off = N.new('ShaderNodeVectorMath'); off.operation = 'SCALE'; off.inputs[0].default_value = (17, 31, 23)
    L.new(inf.outputs['Random'], off.inputs['Scale']); L.new(tc.outputs['Object'], add.inputs[0]); L.new(off.outputs[0], add.inputs[1])
    vec = add.outputs[0]
    if kind == 'wood':     # grain runs along the object's longest axis (see box)
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, 2.2, 2.2); L.new(vec, mp.inputs[0]); vec = mp.outputs[0]
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = bs * .45; n1.inputs['Detail'].default_value = 3; L.new(vec, n1.inputs[0])
    base = N.new('ShaderNodeRGB'); base.outputs[0].default_value = (*lin(col), 1); colour = base.outputs[0]
    if col2:
        sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sep.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(sep.outputs[2], mx.inputs[0]); mx.inputs[6].default_value = (*lin(col2), 1); L.new(colour, mx.inputs[7]); colour = mx.outputs[2]
    if stripe:             # painted stripes: (colour, per unit, axis 0-2)
        sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
        mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(sep.outputs[stripe[2]], mu.inputs[0]); mu.inputs[1].default_value = stripe[1]
        fr = N.new('ShaderNodeMath'); fr.operation = 'PINGPONG'; L.new(mu.outputs[0], fr.inputs[0]); fr.inputs[1].default_value = 1
        gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; L.new(fr.outputs[0], gt.inputs[0]); gt.inputs[1].default_value = .5
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(gt.outputs[0], mx.inputs[0]); L.new(colour, mx.inputs[6]); mx.inputs[7].default_value = (*lin(stripe[0]), 1); colour = mx.outputs[2]
    hsv = N.new('ShaderNodeHueSaturation')
    mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = 1 - mott; mr.inputs[4].default_value = 1 + mott
    L.new(n1.outputs[0], mr.inputs[0])
    vr = N.new('ShaderNodeMapRange'); vr.inputs[3].default_value = 1 - var; vr.inputs[4].default_value = 1 + var * .6; L.new(inf.outputs['Random'], vr.inputs[0])
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(mr.outputs[0], mul.inputs[0]); L.new(vr.outputs[0], mul.inputs[1])
    # Darker in the creases, so forms read without outlines
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.samples = 3; ao.inputs['Distance'].default_value = .16
    am = N.new('ShaderNodeMapRange'); am.inputs[1].default_value = .15; am.inputs[2].default_value = .8; am.inputs[3].default_value = .60; am.inputs[4].default_value = 1.0; L.new(ao.outputs['AO'], am.inputs[0])
    mul2 = N.new('ShaderNodeMath'); mul2.operation = 'MULTIPLY'; L.new(mul.outputs[0], mul2.inputs[0]); L.new(am.outputs[0], mul2.inputs[1])
    L.new(colour, hsv.inputs['Color']); L.new(mul2.outputs[0], hsv.inputs['Value'])
    if var > .1:           # leaves and tiles drift a little in hue too
        hr = N.new('ShaderNodeMapRange'); hr.inputs[3].default_value = .5 - var * .06; hr.inputs[4].default_value = .5 + var * .06
        fr2 = N.new('ShaderNodeMath'); fr2.operation = 'FRACT'; m7 = N.new('ShaderNodeMath'); m7.operation = 'MULTIPLY'; m7.inputs[1].default_value = 7.3
        L.new(inf.outputs['Random'], m7.inputs[0]); L.new(m7.outputs[0], fr2.inputs[0]); L.new(fr2.outputs[0], hr.inputs[0]); L.new(hr.outputs[0], hsv.inputs['Hue'])
    L.new(hsv.outputs[0], b.inputs['Base Color'])
    if bump:
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = bs; n2.inputs['Detail'].default_value = 4; L.new(vec, n2.inputs[0])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .05; L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if glow or lit:
        L.new(colour, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if lit or glow: LIT[m] = (glow, lit or glow * 1.6)
    MATS[k] = m; return m

# ---------------------------------------------------------------- shapes

def link(me, name, at=(0, 0, 0), m=None, rot=(0, 0, 0), parent=None, scale=(1, 1, 1)):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = at; o.rotation_euler = [math.radians(a) for a in rot]; o.scale = scale
    if m is not None:
        if not me.materials: me.materials.append(m)
        elif me.materials[0] is not m: o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    if parent: o.parent = parent
    return o

def empty(at=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    o = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(o); o.location = at
    o.rotation_euler = [math.radians(a) for a in rot]
    if parent: o.parent = parent
    return o

def smooth(me):
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()

def _finish(bm, name, at, m, rot, parent, r=0, seg=3, limit=30):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); smooth(me)
    o = link(me, name, at, m, rot, parent)
    if r:
        b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(limit); b.harden_normals = True
    return o

def box(w, d, h, at=(0, 0, 0), m=None, r=.05, rot=(0, 0, 0), parent=None, taper=1, seg=3, taperx=None):
    """A rounded box standing on `at`. taper scales the top."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    tx = taper if taperx is None else taperx
    for v in bm.verts:
        top = v.co.z > 0; v.co.x *= w * (tx if top else 1); v.co.y *= d * (taper if top else 1); v.co.z = h if top else 0
    return _finish(bm, 'box', at, m, rot, parent, min(r, w * .49, d * .49, h * .49), seg)

def cyl(r1, h, at=(0, 0, 0), m=None, r2=None, r=.03, rot=(0, 0, 0), parent=None, n=32):
    bm = bmesh.new(); r2 = r1 if r2 is None else r2
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r1, radius2=max(r2, .0001), depth=h)
    for v in bm.verts: v.co.z += h / 2
    return _finish(bm, 'cyl', at, m, rot, parent, min(r, h * .45, r1 * .45), 3, 40 if n > 10 else 25)

def ball(rx, at=(0, 0, 0), m=None, ry=None, rz=None, rot=(0, 0, 0), parent=None, lump=0, freq=2, seed=0, sub=4, cut=None):
    """A ball (or ellipsoid). lump: how much noise pushes the surface about. cut: flatten below this z."""
    ry = rx if ry is None else ry; rz = rx if rz is None else rz
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    for v in bm.verts:
        c = v.co.copy(); k = 1
        if lump: k += lump * noise.noise(c * freq + Vector((seed * 7.1, seed * 3.3, seed)))
        v.co = Vector((c.x * rx * k, c.y * ry * k, c.z * rz * k))
        if cut is not None and v.co.z < cut: v.co.z = cut
    return _finish(bm, 'ball', at, m, rot, parent)

def lathe(prof, at=(0, 0, 0), m=None, n=40, rot=(0, 0, 0), parent=None, sq=1):
    """Spin a profile [(radius, z), ...] round the z axis, smoothed."""
    bm = bmesh.new(); rings = []
    for (rr, z) in prof:
        if rr < 1e-4: rings.append([bm.verts.new((0, 0, z))])
        else: rings.append([bm.verts.new((rr * math.cos(2 * math.pi * i / n), rr * math.sin(2 * math.pi * i / n) * sq, z)) for i in range(n)])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[j], b[i])) if False else bm.faces.new((a[0], b[i], b[j]))
            elif len(b) == 1: bm.faces.new((a[i], a[j], b[0]))
            else: bm.faces.new((a[i], a[j], b[j], b[i]))
    if abs(prof[0][1] - prof[-1][1]) < 1e-6 and prof[0][0] > 1e-4 and prof[-1][0] > 1e-4:      # a flat ring: join it up rather than capping it
        for i in range(n): j = (i + 1) % n; bm.faces.new((rings[-1][i], rings[-1][j], rings[0][j], rings[0][i]))
    else:
        if len(rings[0]) > 1: bm.faces.new(rings[0][::-1])
        if len(rings[-1]) > 1: bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = _finish(bm, 'lathe', at, m, rot, parent, .02, 2, 35)
    return o

def tube(pts, rad, m=None, at=(0, 0, 0), parent=None, rot=(0, 0, 0), taper=None, cyclic=False):
    """A round rod through the points (smoothed)."""
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = rad; cu.bevel_resolution = 4; cu.use_fill_caps = True; cu.resolution_u = 8
    if len(pts) == 2:
        sp = cu.splines.new('POLY'); sp.points.add(1)
        for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = 1 if not taper else (1 if i == 0 else taper)
    else:
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1); sp.use_cyclic_u = cyclic
        for i, p in enumerate(pts):
            b = sp.bezier_points[i]; b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
            if taper: b.radius = 1 + (taper - 1) * i / (len(pts) - 1)
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = [math.radians(a) for a in rot]
    if m: cu.materials.append(m)
    if parent: o.parent = parent
    return o

def slab(pts, t, at=(0, 0, 0), m=None, r=.02, rot=(0, 0, 0), parent=None, seg=2):
    """A flat shape in the x-z plane (points anticlockwise from the front), t thick, front at y = -t/2."""
    bm = bmesh.new(); f = [bm.verts.new((x, -t / 2, z)) for x, z in pts]; b = [bm.verts.new((x, t / 2, z)) for x, z in pts]
    bm.faces.new(f); bm.faces.new(b[::-1]); n = len(pts)
    for i in range(n): bm.faces.new((f[(i + 1) % n], f[i], b[i], b[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finish(bm, 'slab', at, m, rot, parent, min(r, t * .45), seg)

def disc_pts(r, n=28, a0=0, a1=360, rz=None):
    rz = rz or r
    return [(r * math.cos(math.radians(a0 + (a1 - a0) * i / (n if a1 - a0 == 360 else n - 1))), rz * math.sin(math.radians(a0 + (a1 - a0) * i / (n if a1 - a0 == 360 else n - 1)))) for i in range(n)]

def text(s, size, at, m, rot=(90, 0, 0), t=.015, parent=None):
    cu = bpy.data.curves.new('x', 'FONT'); cu.body = s; cu.size = size; cu.extrude = t; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.bevel_depth = .004; cu.offset = size * .02
    o = bpy.data.objects.new('x', cu); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = [math.radians(a) for a in rot]; cu.materials.append(m)
    if parent: o.parent = parent
    return o

def dup(o, at=None, rot=None, scale=None, m=None, parent=None):
    """Another copy sharing the same mesh."""
    c = o.copy(); bpy.context.scene.collection.objects.link(c)
    if at is not None: c.location = at
    if rot is not None: c.rotation_euler = rot
    if scale is not None: c.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    if m is not None: c.material_slots[0].link = 'OBJECT'; c.material_slots[0].material = m
    if parent is not None: c.parent = parent
    return c

# ---------------------------------------------------------------- rendering

def _tree(o): 
    out = [o]
    for c in o.children: out += _tree(c)
    return out

def drop(o):
    for c in _tree(o): bpy.data.objects.remove(c, do_unlink=True)

def _solid():
    return [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE', 'FONT') and o.name != 'GROUND']

def screen_bounds():
    """What the scene covers on screen, in tiles from the origin: x0, y0 (down), x1, y1."""
    dg = bpy.context.evaluated_depsgraph_get(); x0 = y0 = 1e9; x1 = y1 = -1e9
    for o in _solid():
        if o.hide_render: continue
        e = o.evaluated_get(dg)
        try: me = e.to_mesh()
        except RuntimeError: continue
        if not me: continue
        import numpy as np
        n = len(me.vertices)
        if n:
            co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
            M = np.array(e.matrix_world); w = co @ M[:3, :3].T + M[:3, 3]
            sx, sy = w[:, 0], -(w[:, 1] * SY + w[:, 2] * SZ)
            x0 = min(x0, sx.min()); x1 = max(x1, sx.max()); y0 = min(y0, sy.min()); y1 = max(y1, sy.max())
        e.to_mesh_clear()
    return [x0, y0, x1, y1]

def _shoot(path, b, ppt, samples=None):
    s = bpy.context.scene; W = max(2, round((b[2] - b[0]) * ppt)); H = max(2, round((b[3] - b[1]) * ppt))
    s.render.resolution_x = W; s.render.resolution_y = H; s.render.resolution_percentage = 100
    cx, cy = (b[0] + b[0] + W / ppt) / 2, (b[1] + b[1] + H / ppt) / 2
    cam = s.camera; cam.data.ortho_scale = max(W, H) / ppt
    # A point on the view plane whose screen position is (cx, cy), pulled back along the view direction
    cam.location = Vector((cx, -cy * SY, -cy * SZ)) + Vector((0, -math.cos(PITCH), math.sin(PITCH))) * 60
    if samples: old = s.cycles.samples; s.cycles.samples = samples
    s.render.filepath = path; bpy.ops.render.render(write_still=True)
    if samples: s.cycles.samples = old
    return W, H

def bake(out, name, frames=1, pose=None, shadow=True, glow=None, pad=.05, bounds=None, meta=None, ppt=PPT, shadowless_glow=False):
    """
    Render the scene as asset `name`: colour frames, a soft ground shadow, and (when something
    in it lights up) what those lights add in the dark. pose(f) moves things for frame f.
    """
    s = bpy.context.scene; g = bpy.data.objects['GROUND']; fr = range(frames)
    if bounds is None:
        b = [1e9, 1e9, -1e9, -1e9]
        for f in fr:
            if pose: pose(f); bpy.context.view_layer.update()
            c = screen_bounds(); b = [min(b[0], c[0]), min(b[1], c[1]), max(b[2], c[2]), max(b[3], c[3])]
        b = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad]
    else: b = list(bounds)
    q = lambda v, f: f(v * ppt - 1e-6) / ppt
    b = [q(b[0], math.floor), q(b[1], math.floor), q(b[2], math.ceil), q(b[3], math.ceil)]
    info = {'name': name, 'ppt': ppt, 'ax': round(-b[0] * ppt), 'ay': round(-b[1] * ppt), 'frames': [], 'bounds': b}
    for f in fr:
        if pose: pose(f); bpy.context.view_layer.update()
        fn = f'{name}.{f}.png'; info['w'], info['h'] = _shoot(os.path.join(out, fn), b, ppt); info['frames'].append(fn)
    if shadow:
        if pose: pose(0)
        g.visible_camera = True; g.is_shadow_catcher = True
        vis = _solid()
        for o in vis: o.visible_camera = False
        m = .55; sb = [q(b[0] - .25, math.floor), q(b[1] - .15, math.floor), q(b[2] + m, math.ceil), q(max(b[3], 0) + .3, math.ceil)]
        sp = ppt / 2; _shoot(os.path.join(out, name + '.shadow.png'), sb, sp, 20)
        info['shadow'] = {'file': name + '.shadow.png', 'ppt': sp, 'ax': round(-sb[0] * sp), 'ay': round(-sb[1] * sp)}
        for o in vis: o.visible_camera = True
        g.visible_camera = False; g.is_shadow_catcher = False
    lit = [m for m in LIT if m.users]
    if glow is None: glow = bool(lit)
    if glow:
        # The dark pass: every other light off, only windows and lamps shining on the model
        lamps = [o for o in s.objects if o.type == 'LIGHT']
        for o in lamps: o.hide_render = True
        bg = s.world.node_tree.nodes['Background']; old = bg.inputs[1].default_value; bg.inputs[1].default_value = 0
        for m in lit: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = LIT[m][1]
        if pose: pose(0)
        gp = ppt / 2; _shoot(os.path.join(out, name + '.glow.png'), b, gp, 64)
        info['glow'] = {'file': name + '.glow.png', 'ppt': gp, 'ax': info['ax'] * gp / ppt, 'ay': info['ay'] * gp / ppt}
        for m in lit: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = LIT[m][0]
        bg.inputs[1].default_value = old
        for o in lamps: o.hide_render = False
    if meta: info.update(meta)
    json.dump(info, open(os.path.join(out, name + '.json'), 'w'))
    return info
