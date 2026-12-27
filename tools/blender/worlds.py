"""Every place beyond Earth: its ground, rocks and sky, what you dig up there, its camp or its city."""
from kit import *
from kit import _finish
import nature as N, houses as H
from ground import patch, pebbly, setts, flags, cliff_piece, lip, steps, planks, _disc, tnoise
from icons import _torus
from machines import P, M, G, CR, OR, TE, DK, GR, YE, light
from hartley import barrel, crate_, chest, bench, dish_, fountain, stall, tray, lamp as lamp_post
TAU = 2 * math.pi
S = lambda c: mat(c, 'stone')
C = lambda c: mat(c, 'cloth')

# ---------------------------------------------------------------- ground, rock and sky
def ground_kit(w, rig, base, pebs, rock, pave=None, pavef=None, n=70, big=3, relief=.05, kind='dust', stonek='stone', glowgem=None, extra=None):
    """What a world is made of: g_<w> underfoot, pv_<w> paving, rk_<w>0-2 rock for its edges, dc_<w>0-2 things lying about, cr_<w> a crater."""
    def under(put):
        pebbly(pebs, n, (.015, .05), big)(put)
        if extra: extra(put)
    patch('g_' + w, w, under, rig=rig, base=base, bk=kind, relief=relief)
    if pave: patch('pv_' + w, w, pavef(pave) if pavef else flags(pave, cell=3, gap=.03), rig=rig, base=rock[0])
    for i in range(3): add(f'rk_{w}{i}', w, cliff_piece(rock, i + 21, 2 + i % 2, stonek, glowgem if i == 1 else None), rig=rig, shadow=False, glow=bool(glowgem) and i == 1)
    def rocks_(i): return lambda: [N.boulder(r, (x, y, r * .5), mat(pebs[(k + i) % len(pebs)], stonek), k + i * 5) for k, (x, y, r) in enumerate([[(-.12, 0, .17), (.14, -.08, .10), (.05, .14, .07)], [(0, 0, .11), (.2, .05, .06), (-.18, -.05, .05)], [(-.1, .02, .22), (.2, -.02, .15), (.02, -.18, .08), (-.32, -.06, .07)]][i])]
    for i in range(3): add(f'dc_{w}{i}', w, rocks_(i), rig=rig)
    def crater():
        R_ = 1.0; m = mat(base, kind); o = lathe([(1.25, 0), (1.12, .05), (1.0, .13), (.9, .10), (.72, -.10), (.4, -.22), (0, -.25)], m=m, n=60)
        for v in o.data.vertices: a = math.atan2(v.co.y, v.co.x); k = 1 + .05 * math.sin(a * 3 + 1) + .03 * math.sin(a * 7); v.co.x *= k; v.co.y *= k * 1.0
        [N.boulder(.05 + .04 * (i % 3), (math.cos(a) * 1.02, math.sin(a) * 1.02, .08), mat(pebs[i % len(pebs)], stonek), i) for i, a in enumerate([k * .7 + .2 for k in range(9)])]; bpy.data.objects['GROUND'].location.z = -.6
    add('cr_' + w, w, crater, rig=rig, shadow=False)

ground_kit('moon', 'space', '#b9bdca', ['#c9cdd8', '#a6abba', '#d8dbe4'], ['#a2a7b6', '#b4b9c7', '#8f94a4', '#5a5f72'], ['#c3c8d4', '#b7bcc9', '#ced2dc'], n=110)
ground_kit('venus', 'day', '#efc86e', ['#f8dc94', '#dcae54', '#fff0bc'], ['#d49a4a', '#e2ac5c', '#c0863c', '#7d5228'], ['#f6dfa6', '#efd496', '#fbe8b8'], relief=.08)
ground_kit('mars', 'day', '#d0704a', ['#e08a60', '#b75a38', '#eaa27a'], ['#b4583a', '#c66a48', '#9c4a30', '#5f2c22'], ['#e29a72', '#d68c64', '#ecab86'], relief=.06)
ground_kit('belt', 'space', '#8b8074', ['#a3978a', '#74695e', '#b6aa9c'], ['#7a6f64', '#8d8175', '#685e55', '#3f3834'], relief=.09, n=140, big=6)
ground_kit('europa', 'cold', '#d8eefa', ['#ffffff', '#bfe0f4', '#e8f6ff'], ['#a4d0ec', '#bfe2f6', '#8fc0e2', '#5b8fbc'], ['#c4e2f2', '#b6d8ec', '#d4ecf8'], n=60, relief=.04, kind='ice', stonek='ice')
ground_kit('titan', 'day', '#a08a52', ['#b8a268', '#7f6c3e', '#cdb982'], ['#7d6a44', '#8f7b50', '#6a5838', '#3a2f20'], ['#c4b07c', '#b8a470', '#d0be8c'], relief=.09)
def glowmoss(cols, n): 
    def f(put): me = _disc(.05, .035); [put.one(me, mat(c, 'leaf', glow=.15), x, y, .015, (0, 0, 0), put.R.uniform(.5, 1.6)) for c in cols for x, y in put.spots(n)]
    return f
ground_kit('ooli', 'red', '#d3a09a', ['#e6bcae', '#ba8684', '#f2d0bc'], ['#b98aa6', '#c89ab4', '#a87a98', '#6a4468'], relief=.05, extra=glowmoss(['#7fc8b4', '#e0a0b8', '#9fd8c4'], 70), kind='clay')
ground_kit('barnard', 'cold', '#d3dcf0', ['#eef4ff', '#aab8dc', '#ffffff'], ['#7f8cb8', '#909dc8', '#707da8', '#3a4470'], ['#a7b0cc', '#9aa4c2', '#b4bdd6'], pavef=lambda c: setts(c, rows=2, line_w=.035, wmin=.9, wmax=1.1, r=.04, moss='#ffffff'), kind='ice', stonek='stone', glowgem='#9fe8ff')
ground_kit('sirius', 'bright', '#a9bce8', ['#d8e2ff', '#8fa4d8', '#c2d0f8'], ['#b0badf', '#c6cff0', '#9ca7d2', '#6d78aa'], ['#ecd3a0', '#e3c78f', '#f3deb2'], pavef=lambda c: flags(c, cell=3, r=.05, gap=.03), glowgem='#ffd97a')
ground_kit('core', 'violet', '#8a7ba6', ['#a899c4', '#6b5c88', '#c0b2dc'], ['#6c5c8c', '#7d6ca0', '#5a4b78', '#2a2040'], relief=.09, glowgem='#ff8fe0', extra=glowmoss(['#c86bff', '#ff8fe0'], 12))
def deckplates(cols, line):
    def f(put):
        n = put.n
        for j in range(n // 2):
            for i in range(n // 2): x, y = -n / 2 + i * 2 + 1, -n / 2 + j * 2 + 1; box(1.95, 1.95 * D, .1, (x, y * D, -.04), mat(cols[(i + j * 2) % len(cols)], 'metal'), r=.05); [cyl(.045, .02, (x + sx * .82, (y + sy * .82) * D, .06), M(GR), r=.006, n=14) for sx in (-1, 1) for sy in (-1, 1)]; (i + j) % 3 == 0 and [box(1.1, .07, .012, (x, (y + dy) * D, .06), P(line), r=.004) for dy in (-.12, .0, .12)]
    return f
patch('g_sol', 'sol', deckplates(['#c8a98a', '#bd9d80', '#d3b594'], '#ff9a3c'), rig='space', base='#4a342c')
patch('g_hub', 'hub', deckplates(['#8d86b8', '#827bae', '#9891c2'], '#7df4ff'), rig='violet', base='#2a2450')
for w, r, cols in (('sol', 'space', ['#8a6a58', '#9a7864', '#7a5c4c', '#3c2a26']), ('hub', 'violet', ['#5f588e', '#6c649c', '#524b80', '#272148'])):
    def hull(cols=cols, w=w): return lambda: [box(.98, .3, .42, (0, .2, z), M(cols[k % 3]), r=.05) for k, z in enumerate((.02, .47, .92))] + [box(.5, .05, .08, (0, .04, .62), mat('#ffb04a' if w == 'sol' else '#7df4ff', 'paint', glow=1.2, lit=4), r=.02)]
    add('rk_' + w + '0', w, hull(), rig=r, shadow=False, glow=True)
# Ool-Kanar's streets and terraces
patch('pv_ooli', 'ooli', setts(['#f3d2b4', '#eac4a6', '#f9dfc4', '#dfb698'], rows=2, r=.1, wmin=.75, wmax=1.3, moss='#7fc8b4'), rig='red', base='#b98a86')
patch('sq_ooli', 'ooli', flags(['#ffeeda', '#f8e2ce', '#fff5e6', '#f0d6c4'], cell=4, r=.12), rig='red', base='#c79a94')
patch('bd_ooli', 'ooli', planks(['#8f7ad0', '#806bc2', '#9f8adc', '#735fb4'], 4, .03, .03, .08, 'paint', 6), rig='red', base='#3a2a5a')
patch('fd_ooli', 'ooli', lambda put: [put.one(_disc(.06, .05), mat(c, 'leaf', glow=.1), x, y, .02, (0, 0, 0), put.R.uniform(.8, 1.8)) for c in ('#5fc8a8', '#4ab498', '#7fdcb8') for x, y in put.spots(420)], rig='red', base='#3f9a88')
for i in range(3): add(f'lipO{i}', 'ooli', lip('#6fc8b0', '#d880b0', i + 1), rig='red', shadow=False)
from ground import bank_piece
for i in range(4): add(f'bankO{i}', 'ooli', bank_piece(['#b98aa6', '#c89ab4', '#a87a98', '#6a4468'], '#d868a8', '#4fc0a0', i), rig='red')
add('stepO', 'ooli', steps(('#ffeeda', '#f8e2ce', '#fff5e6'), '#b07a80'), rig='red', shadow=False, bounds=(-.5, -.5, .5, .5), pad=0)

def ramp_mat(stops, wob=.12, glow=0, sc=1.6, stretch=5):
    m = bpy.data.materials.new('pl'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links; A = nt.nodes.new
    tc = A('ShaderNodeTexCoord'); mp = A('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, stretch); L.new(tc.outputs['Object'], mp.inputs[0]); n = A('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 5; n.inputs['Distortion'].default_value = .8; L.new(mp.outputs[0], n.inputs[0])
    sp = A('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0]); a = A('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; L.new(n.outputs[0], a.inputs[0]); a.inputs[1].default_value = wob * 2; L.new(sp.outputs[2], a.inputs[2]); s = A('ShaderNodeMath'); s.operation = 'SUBTRACT'; L.new(a.outputs[0], s.inputs[0]); s.inputs[1].default_value = wob
    r = A('ShaderNodeValToRGB'); L.new(s.outputs[0], r.inputs[0]); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for q, (p, c) in zip(e, stops): q.position = p; q.color = (*lin(c), 1)
    L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .8
    if glow: L.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow
    return m
def sphere(stops, r=2.2, **k): return lambda: ball(r, (0, 0, 0), ramp_mat(stops, **k), sub=6)
def sky(n, page, fn):
    def f(): bpy.data.objects['GROUND'].hide_render = True; fn()
    add(n, page, f, rig='space', shadow=False, glow=False, ppt=64, pad=.3)
sky('sky_earth', 'moon', sphere([(0, '#e8f6ff'), (.2, '#3f8fd8'), (.42, '#3f8fd8'), (.5, '#6fbf5a'), (.58, '#e8d8a0'), (.64, '#3f9ae0'), (.8, '#5fb8e8'), (.95, '#ffffff')], wob=.45, sc=.75, stretch=1.3))
def jup(): ball(3.0, (0, 0, 0), ramp_mat([(0, '#a8694a'), (.18, '#e8b98a'), (.3, '#c07a50'), (.42, '#ffe6c0'), (.52, '#d08a5a'), (.62, '#fff0d8'), (.74, '#b86f4a'), (.9, '#e0b088')], wob=.05, sc=1.2, stretch=7), sub=6); ball(.42, (.9, -2.55, .5), mat('#c8503a', 'clay'), ry=.3, rz=.2)
sky('sky_jupiter', 'europa', jup)
def saturn(): ball(2.0, (0, 0, 0), ramp_mat([(0, '#c89858'), (.3, '#ffe0a0'), (.5, '#e8b870'), (.7, '#ffecc0'), (1, '#d0a060')], wob=.04, stretch=7), sub=6); [lathe([(a, 0), (b, 0), (b, .02), (a, .02)], m=mat(c, 'clay', alpha=.85), n=96, rot=(18, 14, 0)) for a, b, c in ((2.5, 3.0, '#f0c88a'), (3.08, 3.6, '#d8a868'), (3.66, 3.85, '#b88850'))]
sky('sky_saturn', 'titan', saturn)
def star(stops, r, halo): 
    def f(): ball(r, (0, 0, 0), ramp_mat(stops, wob=.35, glow=.75, sc=1.4, stretch=1.2), sub=6); 
    return f
sky('sky_sun', 'sol', star([(0, '#ff6a1e'), (.4, '#ff9a2e'), (.6, '#ffc94a'), (1, '#fff0a8')], 3.4, 0)); sky('sky_redsun', 'ooli', star([(0, '#d8303a'), (.5, '#ff6a4a'), (1, '#ffb08a')], 2.6, 0)); sky('sky_barnard', 'barnard', star([(0, '#8a2a3a'), (.5, '#d8584a'), (1, '#ff9a78')], 1.2, 0))
sky('sky_sirius', 'sirius', lambda: (ball(2.4, (0, 0, 0), ramp_mat([(0, '#a8d0ff'), (.5, '#e0f0ff'), (1, '#ffffff')], wob=.3, glow=.7, sc=1.2, stretch=1.2), sub=6), ball(.6, (3.1, 0, 1.6), ramp_mat([(0, '#ffe0a0'), (1, '#fff8e0')], glow=1.6), sub=5)))
def galaxy():
    R = random.Random(5); ball(.55, (0, 0, 0), mat('#fff2d0', 'clay', glow=2.4), rz=.35)
    for i in range(1500): t = R.random() ** .7; a = t * 7.5 + (i % 2) * math.pi + R.gauss(0, .24); r = .4 + 3.6 * t; q = R.uniform(.02, .075) * (1.6 - t * .6); ball(q, (r * math.cos(a), r * math.sin(a), R.gauss(0, .06)), mat(R.choice(['#ffd8f0', '#a8c8ff', '#ffffff', '#c89cff', '#7fe0ff']), 'clay', glow=2.2), sub=1)
sky('sky_galaxy', 'hub', galaxy)
def hole(): ball(1.5, (0, 0, 0), mat('#05020c', 'clay'), sub=5); [lathe([(a, 0), (b, 0), (b, .05), (a, .05)], m=mat(c, 'clay', glow=g), n=96, rot=(14, 10, 0)) for a, b, c, g in ((1.8, 2.05, '#fff2d0', 3), (2.05, 2.5, '#ffb04a', 2.4), (2.5, 3.0, '#ff5fa8', 1.9), (3.0, 3.6, '#8f4aff', 1.4))]; _torus(1.62, .05, (0, 0, 0), (math.pi / 2 - math.pi / 4 + .0, 0, 0), mat('#ffe2b0', 'clay', glow=3))
sky('sky_blackhole', 'core', hole)

# ---------------------------------------------------------------- things to dig up
def ores(n, page, rig, on, done): add(n, page, on, rig=rig); add(n + 'Done', page, done, rig=rig)
ores('lunarite', 'moon', 'space', lambda: N.crystals('#eef2ff', '#8fa4f0', '#a2a7b6', .35), lambda: N.rubble('#a2a7b6', 4, '#c8d4ff'))
add('vent', 'venus', N.vent, rig='day'); add('ventDone', 'venus', lambda: N.vent(done=True), rig='day')
ores('tiore', 'mars', 'day', lambda: N.rocks('#8a5a86', '#d2b0ff', 6), lambda: N.rubble('#8a5a86', 2, '#d2b0ff')); ores('silica', 'mars', 'day', lambda: N.crystals('#ff9a86', '#d23f5a', '#a8563a', .3, 5, .9), lambda: N.rubble('#a8563a', 6, '#ff9a86'))
ores('goldrock', 'belt', 'space', lambda: N.rocks('#7d7266', '#ffc93a', 2), lambda: N.rubble('#7d7266', 3, '#ffc93a')); ores('silverrock', 'belt', 'space', lambda: N.rocks('#6d6a78', '#f2f6ff', 8), lambda: N.rubble('#6d6a78', 5, '#f2f6ff'))
ores('icecrystal', 'europa', 'cold', lambda: N.crystals('#d8f6ff', '#5fb4ee', '#bfe0f4', .3, 9, 1.05), lambda: N.rubble('#cfe8f8', 7, '#8fd8ff')); add('flare', 'sol', N.flare, rig='space'); add('flareDone', 'sol', lambda: N.flare(True), rig='space')
add('meteor', 'titan', N.meteor, rig='day'); add('meteorDone', 'titan', lambda: N.meteor(True), rig='day'); add('exoticnode', 'stars', N.exotic, rig='violet'); add('exoticnodeDone', 'stars', lambda: N.exotic(done=True), rig='violet')

# ---------------------------------------------------------------- camps
def dome(shellc=CR, trim=OR, glass='#a8e4f4', inside=None):
    def f():
        y = .12; cyl(.92, .14, (0, y, 0), M(GR), r=.04); ball(.86, (0, y, .12), mat(glass, 'glass', alpha=.42) if inside else P(shellc), rz=.82, cut=0); [tube([(.87 * math.cos(a) * math.cos(t), y + .87 * math.sin(a) * math.cos(t), .12 + .83 * math.sin(t)) for t in (0, .4, .8, 1.2, 1.57)], .03, P(trim if inside else '#dfe5ee')) for a in [k * TAU / 8 + .2 for k in range(8)]]; _torus(.87, .05, (0, y, .16), (0, 0, 0), P(trim)); box(.52, .34, .62, (-.12, y - .82, .02), P(shellc), r=.12); H.door(-.12, y - 1.0, .02, .36, .5, trim, '#ffffff', lamp=False, step=False)
        if inside: inside(y)
        else: [H.window(sx * .52 - .02 * 0, y - .72, .32, .24, .24, arch=False, rot=sx * 34, sill=False) for sx in (1,)]; light(.0, y, 1.0, '#ff6b5a', .05)
        point('light', (0, -.9, 0), r=1.9, c='win')
    return f
def potatoes(y): [N.leafy((x, y + dy, .3), .15, mat('#6fc052', 'leaf', glow=.05), 26, .14, seed=i, size=.6) for i, (x, dy) in enumerate(((-.45, .1), (0, .25), (.45, .1), (-.25, -.25), (.25, -.25), (.0, 0)))]; ball(.08, (0, y, .74), mat('#fff2c0', 'clay', glow=2.2, lit=9)); point('light', (0, y - .6, 0), r=1.8, c='190,255,170')
def tent(c, c2, torn=False):
    def f():
        y = .55; m, m2 = C(c), C(c2); w, d, h = 1.25, 1.0, 1.35
        for k in range(6):
            y0 = y - d + k * 2 * d / 6 + d / 6; q = m if k % 2 == 0 else m2
            for sx in (-1, 1): L = math.hypot(w, h); box(L, 2 * d / 6 + .01, .05, (sx * w / 2, y0, h / 2), q, r=.018, rot=(0, sx * math.degrees(math.atan2(h, w)), 0))
        slab([(-w * .93, 0), (w * .93, 0), (0, h * .95)], .05, (0, y - d + .06, 0), C('#5a4a46' if torn else '#4a4256'), r=.01); [slab([(sx * .12, h * .86), (sx * w * .95, 0), (sx * .42, 0)][::-sx], .05, (0, y - d + .0, 0), m, r=.015) for sx in (-1, 1)]; [tube([(0, y + s * d, h - .03), (0, y + s * (d + .05), h + .2)], .03, mat('#8a5a3c', 'wood')) for s in (-1, 1)]; [tube([(sx * w * .8, y - d + .1, .3), (sx * w * 1.18, y - d - .1, 0)], .012, C('#fff2dc')) for sx in (-1, 1)]; cyl(.05, .13, (.0, y - d - .02, .55), mat('#ffe2a0', 'glass', glow=.6, lit=16)); point('light', (0, y - d - .5, 0), r=2, c='lamp')
        if torn: [box(.3, .3, .02, (x, yy, z), C(cc), r=.01, rot=(0, math.copysign(47, x), 12)) for x, yy, z in ((-.5, y - .4, .86), (.62, y - .1, .74), (-.85, y + .3, .5), (.35, y - .6, 1.0)) for cc in ['#7fa8c8' if x < 0 else '#e2a04e']]
    return f
def mast(): cyl(.2, .08, m=M(DK), r=.02); tube([(0, 0, .05), (0, 0, 1.75)], .035, P(CR)); [tube([(-.2, 0, z), (.2, 0, z)], .018, M(GR)) for z in (.9, 1.2)]; e = empty((0, 0, 1.78)); [(tube([(0, 0, 0), (.24 * math.cos(a), .24 * math.sin(a), 0)], .014, M(GR), parent=e), ball(.065, (.26 * math.cos(a), .26 * math.sin(a), 0), P(OR), parent=e, sub=3)) for a in (0, 2.09, 4.19)]; light(0, 0, 1.92, '#ff6b5a', .045); box(.24, .18, .3, (0, -.04, .3), P(TE), r=.04); slab([(0, 0), (.36, .06), (.36, .16), (0, .22)], .03, (.03, 0, 1.38), C(OR), r=.008); pose = lambda f: setattr(e.rotation_euler, 'z', TAU / 3 * f / 6); pose(0); return pose
def lpad(): lathe([(1.38, 0), (1.38, .035), (1.3, .06), (0, .06)], m=S('#aab2c2'), n=56); lathe([(1.12, .06), (1.12, .07), (.98, .07), (.98, .06)], m=P(OR), n=56); [box(.3, .1, .012, (.72 * math.cos(a), .72 * math.sin(a), .06), P('#ffffff'), r=.004, rot=(0, 0, math.degrees(a))) for a in [k * TAU / 6 for k in range(6)]]; [light(1.22 * math.cos(a), 1.22 * math.sin(a), .07, YE, .04) for a in [k * TAU / 8 + .39 for k in range(8)]]
def flag(): N.boulder(.14, (0, 0, .05), S('#a6abba'), 2); tube([(0, 0, 0), (0, 0, 1.35)], .022, M('#dfe5ee')); box(.62, .025, .4, (.33, 0, .92), C('#ffffff'), r=.01); ball(.1, (.33, -.015, 1.12), C('#ff7d4d'), ry=.012); f = lambda x, y, a: ball(.05, (x, y, .005), S('#8f94a4'), ry=.085, rz=.012, rot=(0, 0, a), sub=2); f(-.3, -.3, 8); f(-.16, -.42, -4)
def rover(): [cyl(.17, .12, (x, sy * .33 + .06, .17), mat('#3a3f50', 'clay'), rot=(90, 0, 0), r=.04) for x in (-.5, 0, .5) for sy in (-1, 1)]; [cyl(.08, .13, (x, sy * .33 + .065, .17), P(OR), rot=(90, 0, 0), r=.02) for x in (-.5, 0, .5) for sy in (-1, 1)]; box(1.1, .5, .2, (0, 0, .26), P(CR), r=.06); e = empty((.12, 0, .5), rot=(6, 0, 0)); box(.86, .62, .045, m=mat('#2f62c4', 'glass'), r=.015, parent=e); [box(.012, .62, .05, (x, 0, 0), M(GR), parent=e, r=.003) for x in (-.21, 0, .21)]; tube([(-.45, 0, .45), (-.47, 0, .85)], .03, M(GR)); box(.28, .16, .15, (-.47, -.02, .82), P(CR), r=.05); [ball(.045, (-.47 + sx * .065, -.11, .9), mat('#1f2a44', 'glass'), sub=3) for sx in (-1, 1)]; ball(.3, (.6, -.2, .02), mat('#c9a08a', 'soil'), ry=.2, rz=.05)
def probe(): N.boulder(.3, (-.5, .1, .05), S('#c07f38'), 3); e = empty((0, 0, .18), rot=(14, 28, 0)); ball(.36, (0, 0, .06), P('#d8d2c4'), rz=.26, parent=e, lump=.22); _torus(.38, .05, (0, 0, .02), (0, 0, .2), M('#c8703f')).parent = e; [tube([(.2 * math.cos(a), .2 * math.sin(a), .2), (.42 * math.cos(a), .42 * math.sin(a), .5)], .02, M(GR), parent=e) for a in (.4, 2.4, 4.2)]; box(.5, .3, .03, (.62, -.12, .06), mat('#2f4a7a', 'glass'), r=.01, rot=(4, -12, 20)); lathe([(.2, 0), (.19, .05), (0, .06)], (-.45, -.3, .02), M('#c8703f'))
def satellite(): box(.52, .44, .4, (0, 0, .08), M('#e0c27a'), r=.06, rot=(10, 18, 8)); [(box(.62, .42, .035, (sx * .62, .02, .22 - sx * .12), mat('#2f62c4', 'glass'), r=.012, rot=(12, 18 + sx * 6, 0)),) for sx in (-1, 1)]; lathe([(0, 0), (.16, .04), (.26, .14), (.23, .14), (0, .03)], (.12, -.1, .5), P('#ffffff'), rot=(35, 20, 0)); [N.boulder(.1, (x, y, .03), mat('#a5764c', 'soil'), i) for i, (x, y) in enumerate(((-.5, -.34), (.1, -.4), (.55, -.32), (-.15, .35)))]; N.tuft('#7cc452', 6, .18, 3)
def icehole(): ball(.86, (0, 0, -.02), mat('#eefaff', 'ice'), ry=.62, rz=.10, lump=.1); w = ball(.62, (0, -.02, .065), mat('#1f7fd0', 'glass', glow=.35, lit=1.6), ry=.4, rz=.03); fs = empty((0, 0, 0)); ball(.17, (0, 0, .09), mat('#9ff4ff', 'clay', glow=1.4, lit=5), ry=.07, rz=.02, parent=fs, sub=3); slab([(.12, 0), (.26, -.07), (.26, .07)], .015, (0, 0, .09), mat('#9ff4ff', 'clay', glow=1.4, lit=5), rot=(-90, 0, 0), parent=fs, r=.003); [N.boulder(.09, (x, y, .05), mat('#d8f2ff', 'ice'), i) for i, (x, y) in enumerate(((-.7, -.28), (.72, .1), (.4, -.45)))]; tube([(-.62, .2, .1), (-.66, .18, .9)], .03, mat('#8a5a3c', 'wood')); point('light', (0, -.2, 0), r=1.6, c='120,220,255'); 
def monolith(): box(.62, .2, 1.65, m=mat('#1a1826', 'glass'), r=.02); [box(.05, .02, .16, (0, -.105, z), mat('#b48cff', 'clay', glow=1.6, lit=7), r=.008) for z in (.6, .85, 1.1)]; [N.boulder(.09, (x, -.12, .04), S('#6a5a78'), i) for i, x in enumerate((-.36, .38))]; point('light', (0, -.3, 0), r=1.4, c='190,140,255')
def terminal(c=CR, s='#7dffb0'): 
    def f(): box(.62, .5, .72, m=P(c), r=.08); box(.7, .42, .1, (0, -.08, .7), P(DK), r=.03, rot=(20, 0, 0)); box(.66, .1, .52, (0, .12, .82), P(c), r=.06); sc = box(.54, .03, .38, (0, .06, .88), mat('#0f2a2a', 'glass', glow=.1), r=.02); ls = [box(.4 - .07 * i, .012, .035, (-.03 * i, .04, 1.18 - i * .08), mat(s, 'clay', glow=1.7, lit=6), r=.003) for i in range(4)]; [ball(.028, (-.2 + i * .1, -.16, .8), P([OR, YE, TE, CR, OR][i]), sub=2) for i in range(5)]; point('light', (0, -.4, 0), r=1.5, c='130,255,190'); pose = lambda f_: [setattr(o.scale, 'x', .5 + .5 * abs(math.sin(f_ * 1.05 + i * 1.3))) for i, o in enumerate(ls)] and None; pose(0); return pose
    return f
def igloo(brick='#e6f5ff', trim='#a4d4ee', r=1.05, big=1, doorc='#5fa8dc', stripe=None):
    def f():
        y = .30 + .2 * big; m = mat(brick, 'ice' if brick == '#e6f5ff' else 'plaster'); R = random.Random(1); ball(r * .96, (0, y, 0), mat(trim, 'clay'), rz=r * .86, cut=0); rows = 5
        for j in range(rows):
            t = (j + .5) / rows * 1.32; q = r * math.cos(t); n = max(4, round(TAU * q / .42))
            for i in range(n): a = TAU * (i + .5 * (j % 2)) / n; e = empty((q * math.cos(a), y + q * math.sin(a), r * .9 * math.sin(t))); e.rotation_euler = (0, 0, a + math.pi / 2); box(TAU * q / n - .035, .16, r * .9 * 1.32 / rows - .03, (0, 0, -r * .11), mat(stripe, 'paint') if stripe and j == 1 else m, r=.05, rot=(math.degrees(t) * .9, 0, 0), parent=e)
        ball(r * .3, (0, y, r * .84), m, rz=.06); yy = y - r - .06; cyl(.42, .5, (0, yy + .42, 0), m, rot=(0, 0, 0)) if False else ball(.46, (0, yy + .3, 0), m, ry=.52, rz=.62, cut=0); slab([(-.26, 0), (.26, 0), (.26, .26), (.16, .42), (0, .48), (-.16, .42), (-.26, .26)], .1, (0, yy - .2, 0), mat('#2c3a5c', 'clay'), r=.01); slab([(-.32, .0), (-.26, 0), (-.26, .26), (-.16, .42), (0, .48), (.16, .42), (.26, .26), (.26, 0), (.32, 0), (.32, .28), (.2, .5), (0, .57), (-.2, .5), (-.32, .28)][::-1], .14, (0, yy - .2, 0), P(doorc), r=.02); ball(.05, (.42, yy - .12, .5), mat('#ffe2a0', 'glass', glow=.6, lit=16), sub=3); point('light', (0, yy - .5, 0), r=1.8, c='win')
    return f
for n, f, pg, rg, fr in [('dome', dome(), 'camps', 'space', 1), ('greenhouse', dome(CR, TE, inside=potatoes), 'mars', 'day', 1), ('tent', tent('#f0a04a', '#fff2dc'), 'camps', 'day', 1), ('tent2', tent('#3fb8b0', '#fff2dc'), 'camps', 'day', 1), ('tentTorn', tent('#c8853f', '#b8763a', True), 'belt', 'space', 1), ('mast', mast, 'camps', 'space', 6), ('landingPad', lpad, 'common', 'day', 1), ('flag', flag, 'camps', 'space', 1), ('rover', rover, 'camps', 'space', 1), ('probe', probe, 'venus', 'day', 1), ('satellite', satellite, 'hartley', 'day', 1),
                      ('icehole', icehole, 'europa', 'cold', 1), ('monolith', monolith, 'common', 'violet', 1), ('terminal', terminal(), 'common', 'space', 6), ('bIgloo', igloo(), 'europa', 'cold', 1), ('bIglooSmall', igloo(r=.78, big=0, doorc=OR), 'europa', 'cold', 1), ('crateOpen', lambda: (box(.5, .5, .4, m=mat('#8a5a34', 'wood'), r=.02), [box(.56, .56, .11, (0, 0, i * .14), mat('#d09a5a', 'wood'), r=.018) for i in range(3)], box(.44, .44, .02, (0, 0, .41), mat('#5a3a24', 'wood'), r=.003), box(.52, .52, .05, (.36, -.12, .02), mat('#c08a4a', 'wood'), r=.015, rot=(0, -58, 10))), 'common', 'day', 1)]: add(n, pg, f, rig=rg, frames=fr)

# ---------------------------------------------------------------- Ool-Kanar: coral, shells and soft round things
CO, PK, MG, AQ, LV, SN = '#ff8f7a', '#ffb3a8', '#d0588f', '#5fd8c0', '#a98cf0', '#ffe2cc'
Gw = lambda c, g=.5, l=3: mat(c, 'crystal', glow=g, lit=l)
def eye_window(x, y, z, r=.17, rot=0, parent=None, iris=AQ): e = empty((x, y, z), parent, rot=(0, 0, rot)); _torus(r * 1.12, r * .24, (0, 0, 0), (math.pi / 2, 0, 0), mat(SN, 'plaster')).parent = e; ball(r, (0, .02, 0), H._pane('#ffd98a', 2.6), ry=.05, parent=e); ball(r * .42, (0, -.03, 0), Gw(iris, .3, 2), ry=.03, parent=e, sub=3)
def odoor(x, y, w=.46, h=.74, c=MG, z=0): 
    pts = lambda k: [(w / 2 * k * math.cos(a), h / 2 + h / 2 * k * math.sin(a)) for a in [TAU * i / 28 for i in range(28)]]; slab([(px, max(0, pz)) for px, pz in pts(1.28)], .12, (x, y, z), mat(SN, 'plaster'), r=.03); slab([(px, max(.02, pz)) for px, pz in pts(1)], .1, (x, y - .05, z), P(c), r=.03); ball(.07, (x, y - .11, z + h * .62), Gw('#ffd98a', .6, 4), ry=.02, sub=3); box(w * 1.7, .3, .06, (x, y - .2, 0), S('#e8a592'), r=.03); ball(.055, (x + w * .85, y - .1, z + h * .78), mat('#8ff4d8', 'glass', glow=.9, lit=14), sub=3)
def cap(r, h, z, y, c, spots=SN, n=9, seed=0, x=0, lipc=None):
    """A mushroom-like roof with a rolled edge and pale spots."""
    m = mat(c, 'clay', sss=.12); lathe([(r * .82, z - .05), (r * 1.0, z - .02), (r * 1.04, z + h * .10), (r * .94, z + h * .38), (r * .66, z + h * .74), (r * .3, z + h * .95), (0, z + h)], (x, y, 0), m, n=56); _torus(r * 1.0, .05, (x, y, z + .02), (0, 0, 0), mat(lipc or c, 'clay')); R = random.Random(seed)
    for i in range(n): a = -math.pi * (i + .5) / n + R.uniform(-.1, .1); t = R.uniform(.15, .75); q = r * (1.0 - .55 * t ** 1.6); zz = z + h * (.12 + .75 * t); ball(R.uniform(.07, .13), (x + q * .97 * math.cos(a), y + q * .97 * math.sin(a), zz), mat(spots, 'clay'), rz=.05, ry=.09, rot=(-35, 0, math.degrees(a) + 90), sub=3)
def ohouse(body=SN, roofc=CO, r=1.05, h=.95, rh=1.0, doorx=-.32, twin=None, seed=0, sign_=None, awn=None, tall=0, iris=AQ, dc=MG):
    def f():
        y = -.5 * D + .5 + r; m = mat(body, 'plaster'); lathe([(r * .92, 0), (r * 1.0, .12), (r * .98, h * .5), (r * .86, h), (0, h)], (0, y, 0), m, n=56); cap(r * 1.18, rh, h - .06, y, roofc, seed=seed); yf = lambda x: y - math.sqrt(max(.01, r * r - x * x)); odoor(doorx, yf(doorx) + .06, c=dc); eye_window(.44, yf(.44) + .02, .56, .19, 25, iris=iris)
        if twin: x2, r2, h2, rh2, c2 = twin; y2 = y - .25; lathe([(r2 * .95, 0), (r2, .1), (r2 * .86, h2), (0, h2)], (x2, y2, 0), m, n=40); cap(r2 * 1.22, rh2, h2 - .05, y2, c2, seed=seed + 3, x=x2, n=6); eye_window(x2, y2 - r2 + .02, h2 * .6, .12, iris=iris)
        if awn: H.awning(1.25, yf(.45) - .06, .98, awn, SN, .4, .42)
        if sign_: ball(.27, (doorx, yf(doorx) - .62, 1.12), P('#5a3a7a'), ry=.05, rz=.22); H.emblem(sign_, (doorx, yf(doorx) - .68, 1.12), .14, '#ffe2a0')
        [N.leafy((x, yf(x) - .06, .1), .13, mat(c, 'leaf', glow=.06), 26, .12, seed=i, size=.6) for i, (x, c) in enumerate(((-.86, '#4fc0a0'), (.86, '#d868a8')))]; ball(.055, (.3, y, h + rh + .02), Gw(AQ, .8, 6), sub=3); point('light', (0, yf(0) - .5, 0), r=2.1, c='win')
    return f
def otower(body=SN, roofc=LV, h=2.0, r=.8, seed=0, eye=False, iris=CO, dome_=False):
    def f():
        y = -.5 * D + .55 + r; m = mat(body, 'plaster'); lathe([(r * 1.05, 0), (r * 1.08, .12), (r * .9, h * .5), (r * .98, h), (0, h)], (0, y, 0), m, n=56); [lathe([(r * k + .015, z), (r * k + .03, z + .06), (r * k + .015, z + .12)], (0, y, 0), mat(roofc, 'clay')) for z, k in ((h * .34, .945), (h * .7, .93))]; odoor(0, y - r + .02, c=TE if roofc != AQ else MG); [eye_window(x, y - r * .86, h * z, .14, rot, iris=iris) for x, z, rot in ((-.34, .58, -22), (.36, .82, 24))]
        if dome_: ball(r * 1.08, (0, y, h), mat(roofc, 'clay', sss=.1), rz=r * .95, cut=0); _torus(r * 1.08, .06, (0, y, h + .02), (0, 0, 0), mat(SN, 'plaster')); e = empty((.16, y - .45, h + .55), rot=(52, 0, 18)); cyl(.16, .6, m=P('#5a3a7a'), parent=e); cyl(.2, .08, (0, 0, .56), mat(YE, 'gold'), parent=e); cyl(.14, .02, (0, 0, .64), mat('#2d3a5c', 'glass', lit=3), parent=e, r=.004)
        else: cap(r * 1.35, .95, h - .05, y, roofc, seed=seed); lathe([(.09, 0), (.05, .2), (0, .45)], (0, y, h + .86), mat(SN, 'plaster')); ball(.08, (0, y, h + 1.32), Gw(AQ, 1, 8), sub=3)
        point('light', (0, y - r - .4, 0), r=2, c='win')
    return f
def odome(c=PK, c2=MG, r=.86, ribsn=7, iris=AQ):
    def f(): y = -.5 * D + .42 + r; ball(r, (0, y, 0), mat(c, 'clay', sss=.12), rz=r * .95, cut=0); [tube([(r * 1.0 * math.cos(a) * math.cos(t), y + r * math.sin(a) * math.cos(t), r * .96 * math.sin(t)) for t in (0, .4, .8, 1.2, 1.55)], .04, mat(c2, 'clay')) for a in [math.pi + math.pi * k / ribsn for k in range(ribsn + 1)]]; ball(.12, (0, y, r * .97), mat(SN, 'plaster')); odoor(0, y - r + .04, .4, .6, c=c2); eye_window(.5 * r / .86, y - r * .74, r * .55, .12, 34, iris=iris); eye_window(-.5 * r / .86, y - r * .74, r * .55, .12, -34, iris=iris); point('light', (0, y - r - .3, 0), r=1.7, c='win')
    return f
def great_eye():
    y = 1.45; [lathe([(r, z), (r + .02, z + .08), (r - .03, z + .16), (0, z + .16)], (0, y, 0), S('#ffd9c4'), n=64) for r, z in ((1.95, 0), (1.78, .16))]; m = mat(SN, 'plaster'); lathe([(1.45, .3), (1.5, .5), (1.32, 1.5), (0, 1.5)], (0, y, 0), m, n=64)
    for i in (0, 1, 2, 3, 5, 6, 7, 8): a = math.pi + math.pi * i / 8; tube([(1.62 * math.cos(a), y + 1.62 * math.sin(a), .3), (1.68 * math.cos(a), y + 1.68 * math.sin(a), .95), (1.45 * math.cos(a), y + 1.45 * math.sin(a), 1.56)], .10, mat(CO, 'clay'), taper=.8)
    _torus(1.5, .11, (0, y, 1.56), (0, 0, 0), mat(MG, 'clay')); b = ball(1.36, (0, y, 1.6), mat('#fffdf4', 'clay'), rz=1.25, cut=0); n = Vector((0, -.80, .60)); o = Vector((0, y, 1.6)); q = lambda k: o + Vector((0, n.y * 1.36 * k, n.z * 1.25 * k)); rt_ = (53 - 90 + 90, 0, 0); 
    for r, c, k, g in ((.74, MG, .87, 0), (.62, AQ, .92, .6), (.34, '#2b1a3a', .99, 0)): ball(r, q(k), mat(c, 'glass', glow=g, lit=g * 5), rz=.16, rot=(53, 0, 0))
    ball(.13, q(1.10) + Vector((-.22, 0, .14)), mat('#ffffff', 'clay', glow=1.4), rz=.05, rot=(53, 0, 0)); [tube([(sx * .5, y, 2.72), (sx * .85, y - .05, 3.25), (sx * 1.3, y - .1, 3.45)], .07, mat(SN, 'plaster')) for sx in (-1, 1)]; [ball(.15, (sx * 1.33, y - .1, 3.47), Gw('#ffd34d', 1.2, 8)) for sx in (-1, 1)]; odoor(0, y - 1.52, .72, .98, MG, .3); [box(1.5 - i * .2, .24, .1, (0, y - 2.0 + i * .13, i * .1), S('#ffe4d2'), r=.03) for i in range(3)]; [eye_window(sx * .85, y - 1.2, .95, .17, sx * 34, iris=CO) for sx in (-1, 1)]; point('light', (0, -.6, 0), r=3.4, c='255,190,170')
def hangar(): y = .55; [slab([(1.18 * math.cos(a), 1.12 * math.sin(a)) for a in [math.pi * k / 20 for k in range(21)]], .3, (0, y - .75 + i * .3, 0), mat([LV, '#9478e0'][i % 2], 'clay'), r=.05) for i in range(6)]; slab([(.95 * math.cos(a), .9 * math.sin(a)) for a in [math.pi * k / 20 for k in range(21)]], .06, (0, y - .92, 0), mat('#3a2a5a', 'clay'), r=.01); [lathe([(.10, .1), (.2, .3), (.17, .7), (0, .95)], (x, y - 1.0, 0), P(c)) for x, c in ((-.4, CO), (.35, AQ))]; crate_(.75, y - 1.12, .26); barrel(-.82, y - 1.1, .34, .14, MG); [ball(.06, (1.04 * math.cos(a), y - .95, 1.0 * math.sin(a)), mat('#8ff4d8', 'glass', glow=.9, lit=12), sub=3) for a in (.5, 1.1, 2.04, 2.64)]; point('light', (0, -.6, 0), r=2, c='win')
def ruins(): 
    m = mat('#c98f9a', 'stone'); R = random.Random(6)
    for x, y, h in ((-2.3, .3, 1.3), (-1.5, .9, 1.7), (-.6, .4, .8), (.5, .9, 1.9), (1.4, .3, 1.1), (2.3, .8, 1.5)): lathe([(.3, 0), (.32, .08), (.24, .14), (.21, h), (.0, h - .08)], (x, y, 0), m); [lathe([(.235, z), (.255, z + .03), (.235, z + .06)], (x, y, 0), mat('#b57886', 'stone')) for z in (.4, .8) if z < h - .1]
    box(1.35, .36, .26, (-1.95, .6, 1.42), m, r=.05, rot=(0, -16, 38)); box(1.3, .4, .28, (.1, -.35, 0), m, r=.06, rot=(0, 0, 10)); ball(.6, (1.2, .1, 0), mat(SN, 'plaster'), rz=.5, cut=0, lump=.25); eye_window(1.15, -.46, .26, .13); [N.leafy((x, y, .08), .2, mat(c, 'leaf', glow=.06), 40, .12, seed=i, size=.7) for i, (x, y, c) in enumerate(((-2.0, -.1, '#4fc0a0'), (-.9, .1, '#d868a8'), (.6, .2, '#4fc0a0'), (2.0, .0, '#d868a8'), (-.1, .9, '#4fc0a0')))]; [N.boulder(.12, (R.uniform(-2.6, 2.6), R.uniform(-.5, .2), .04), m, i) for i in range(7)]
def coral_tree(c='#e8609a', c2='#ffb0c8', wish=False, stem='#a84a80'):
    def f():
        m = mat(c, 'clay', sss=.15); st = mat(stem, 'clay'); R = random.Random(3); tube([(0, 0, 0), (.03, 0, .4), (0, 0, .7)], .11, st, taper=.8)
        for a, r, h in ((-2.6, .42, 1.15), (-1.9, .30, 1.4), (-.9, .36, 1.3), (-.3, .46, 1.1), (.8, .36, 1.35), (2.2, .4, 1.3), (1.5, .1, 1.62)):
            x, y = r * math.cos(a), r * math.sin(a) * .8; tube([(0, 0, .55), (x * .7, y * .7, h * .74), (x, y, h)], .07, st, taper=.8); ball(.24, (x, y, h + .06), m, rz=.2, lump=.12, seed=int(h * 10)); [ball(.055, (x + .2 * math.cos(b), y + .18 * math.sin(b), h + .12 + .06 * math.sin(b * 3)), mat(c2, 'clay', glow=.3, lit=1.6), sub=2) for b in [k * TAU / 6 for k in range(6)]]
        if wish: [(tube([(x, y, z), (x, y, z - .22)], .006, C('#ffffff')), box(.09, .012, .14, (x, y, z - .36), C(cc), r=.008)) for x, y, z, cc in ((-.42, -.3, 1.05, '#ffffff'), (-.18, -.42, 1.2, '#ffd34d'), (.1, -.44, 1.15, '#8ff0d8'), (.36, -.32, 1.02, '#ffffff'), (.5, -.1, 1.1, '#ffd34d'))]; [ball(.05, (sx, -.3, .5), Gw('#ffd34d', 1.4, 7), sub=2) for sx in (-.3, .3)]; point('light', (0, -.2, 0), r=1.8, c='lamp')
    return f
def orb(): m = mat('#7a5ac8', 'paint'); lathe([(.14, 0), (.12, .07), (.05, .14), (.035, .9), (.07, 1.05), (.12, 1.1)], m=m, n=24); [tube([(.1 * math.cos(a), .1 * math.sin(a), 1.08), (.19 * math.cos(a), .19 * math.sin(a), 1.25), (.10 * math.cos(a), .10 * math.sin(a), 1.44)], .018, m) for a in (0, 2.09, 4.19)]; ball(.145, (0, 0, 1.26), mat('#8ff4d8', 'glass', glow=1.0, lit=12)); point('light', (0, -.1, 0), r=2.7, c='130,245,215')
def pods(): R = random.Random(2); st = mat('#3fa88f', 'leaf'); [(tube([(x, y, 0), (x * 1.1, y, h * .6), (x * 1.2, y - .02, h)], .022, st), ball(.12, (x * 1.2, y - .02, h + .06), mat(c, 'clay', glow=.25, lit=1.8, sss=.2), rz=.14, sub=3), ball(.035, (x * 1.2, y - .06, h + .19), mat('#fff2b0', 'clay', glow=1, lit=4), sub=2)) for x, y, h, c in ((-.26, .08, .42, '#ff8f7a'), (.02, .14, .58, '#ffb04a'), (.27, .02, .4, '#ff6f9c'), (-.06, -.16, .3, '#ffb04a'), (.16, -.2, .24, '#ff8f7a'))]
def fern(c='#3fb89c', c2='#6fdcb8'): [tube([(0, 0, 0), (.12 * math.cos(a), .12 * math.sin(a), .26), (.32 * math.cos(a), .3 * math.sin(a), .26), (.36 * math.cos(a), .34 * math.sin(a), .14)], .04, mat(c if i % 2 else c2, 'leaf', sss=.15), taper=.5) for i, a in enumerate([k * TAU / 9 for k in range(9)])]; [ball(.045, (.05 * math.cos(a), .05 * math.sin(a), .32), mat('#ffb0c8', 'clay', glow=.4, lit=2), sub=2) for a in (0, 2, 4)]
def mossball(): [ball(r, (x, y, r * .7), mat(c, 'leaf', glow=.05), lump=.12, rz=r * .85, seed=i) for i, (x, y, r, c) in enumerate(((-.12, .04, .24, '#4fc0a0'), (.2, -.04, .17, '#6fdcb8'), (.02, -.2, .11, '#d868a8')))]; [ball(.03, (x, y, z), mat('#fff2b0', 'clay', glow=.8, lit=3), sub=2) for x, y, z in ((-.2, -.16, .28), (.0, -.12, .36), (.22, -.18, .22))]
def zship(): [tube([(sx * .3, -.05, .3), (sx * .52, -.12, 0)], .045, M(GR)) for sx in (-1, 1)]; tube([(0, .3, .3), (0, .5, 0)], .045, M(GR)); ball(.78, (0, .05, .5), mat(AQ, 'paint'), ry=.62, rz=.24); _torus(.7, .07, (0, .05, .5), (0, 0, 0), mat(YE, 'gold')).scale = (1.05, .84, 1); ball(.4, (0, 0, .62), mat('#bff4ff', 'glass', alpha=.55), rz=.38, cut=0); ball(.13, (0, 0, .72), mat('#e88fc0', 'skin')); [ball(.055, (.62 * math.cos(a), .05 + .5 * math.sin(a), .42), Gw('#ffd34d', 1.2, 7), sub=2) for a in [math.pi + k * math.pi / 6 for k in range(7)]]; ball(.12, (.46, -.42, .52), mat('#3f9a90', 'clay'), ry=.05); point('light', (0, -.4, 0), r=1.8, c='130,245,215')
def ofount(): 
    st, W_ = '#ffd9c4', '#6ff0dc'; s = mat(st, 'stone'); w = mat(W_, 'glass', glow=.35, lit=1.6); lathe([(.98, 0), (1.0, .1), (.94, .2), (1.0, .36), (.95, .4), (.84, .38), (.82, .2), (0, .2)], m=s, n=48); ball(.83, (0, 0, .3), w, rz=.02, sub=4); m = mat('#fff2e4', 'stone'); lathe([(.24, .2), (.2, .3), (.17, .7), (.1, .84), (0, .85)], m=m); ball(.22, (0, 0, 1.0), m); ball(.12, (0, -.17, 1.0), Gw(CO, .8, 4), ry=.06); [tube([(sx * .1, 0, .72), (sx * .34, -.08, .92), (sx * .46, -.08, 1.2)], .055, m) for sx in (-1, 1)]; dr = [(ball(.034, (0, 0, 0), w, sub=2), sx, k / 6) for sx in (-1, 1) for k in range(6)]; rp = [cyl(.12, .012, (0, 0, .315), mat('#eafffa', 'glass'), r=.003, n=24) for _ in range(4)]; point('light', (0, -.6, 0), r=2.2, c='130,245,215')
    def pose(f):
        for o, sx, p in dr: t = (p + f / 36) % 1; o.location = (sx * (.46 + .22 * t), -.08 - .08 * t, 1.24 + .25 * t - 1.18 * t * t)
        for i, o in enumerate(rp): t = (f / 6 + i / 4) % 1; a = i * 1.6; o.location = (.6 * math.cos(a), .58 * math.sin(a), .316); q = .3 + t; o.scale = (q, q, 1 if t < .8 else .1)
    pose(0); return pose
def g_moss(): tray(-1.32, '#6fdcb8', .09, shape=.7, kind='leaf'); tray(-.66, '#4fc0a0', .1, shape=.8, kind='leaf'); [box(.26, .16, .12, (.0 + i * .3, -.16, .58), mat('#7fd0a0', 'thatch'), r=.05) for i in range(4)]; tray(1.36, '#a8f0d0', .08, shape=.7, w=.5, kind='leaf')
def g_glow():
    for x, c in ((-1.32, '#ffe27a'), (-.66, '#8ff0ff'), (0, '#ff9ae0'), (.66, '#b0ff9a'), (1.32, '#ffc07a')): box(.6, .5, .07, (x, -.14, .56), mat('#7a5ac8', 'paint'), r=.02); [ball(.09, (x + dx, -.14 + dy, .7), mat(c, 'crystal', glow=.9, lit=3.5), sub=3) for dx, dy in ((-.17, -.1), (.17, -.1), (0, .05), (0, -.18))]
def g_coral():
    for x, c in ((-1.2, '#ff7d6b'), (-.4, '#ffb04a'), (.4, '#ff6f9c'), (1.2, '#ff7d6b')): [ball(.085, (x + (i - (2 - j) / 2) * .17, -.16, .62 + j * .14), mat(c, 'clay', sss=.1), sub=3) for j in range(3) for i in range(3 - j)]
    ball(.05, (.4, -.24, .92), mat('#ffffff', 'clay'), sub=3); ball(.025, (.4, -.285, .92), mat('#2b2233', 'clay'), sub=2)
def edgesign(): box(.09, .09, .7, m=mat('#7a5ac8', 'paint')); box(.74, .06, .42, (0, -.06, .42), mat(SN, 'plaster'), r=.05); tube([(-.2, -.1, .72), (-.05, -.1, .56), (.0, -.1, .64)], .02, P(MG)); ball(.04, (.12, -.1, .54), P(MG), ry=.02, sub=2); [box(.3, .015, .03, (.1, -.095, z), P('#7a5ac8'), r=.004) for z in (.74, .67)]
def oldstone(): N.boulder(.42, (0, .04, .3), mat('#c98f9a', 'stone'), 14, .5); ball(.12, (-.12, -.33, .42), Gw('#ff6a4a', .7, 3), ry=.04, sub=3); ball(.06, (.16, -.33, .36), Gw('#ffd34d', .9, 3), ry=.03, sub=3); tube([(-.0, -.36, .40), (.09, -.36, .37)], .012, mat('#5a2a4a', 'clay')); N.leafy((-.32, -.18, .06), .12, mat('#4fc0a0', 'leaf'), 26, .08, seed=2, size=.6)
def statue(): m = mat('#f0c8b8', 'stone'); box(.7, .6, .26, m=m, r=.05); box(.56, .48, .1, (0, 0, .26), m, r=.03); lathe([(.24, .36), (.2, .5), (.17, .84), (0, .98)], m=m); ball(.24, (0, 0, 1.14), m); ball(.13, (0, -.18, 1.16), mat('#8ff4d8', 'crystal', glow=.7, lit=5), ry=.06); [tube([(sx * .12, 0, .84), (sx * .32, -.05, 1.1), (sx * .36, -.05, 1.44)], .055, m) for sx in (-1, 1)]
OH = dict(o_eye=great_eye, o_archive=otower(SN, '#ffb04a', 1.9, .95, 1), o_startower=otower('#f6d8f0', '#7a6ae0', 1.75, .95, 2, dome_=True), o_bakery=ohouse(SN, '#5fc8a8', sign_='bread', awn='#4fc0a0', doorx=-.42, seed=1), o_tea=ohouse('#ffe8d8', '#ff9ab8', sign_='cup', awn='#ff8fb0', doorx=-.42, seed=2, iris=CO), o_emporium=ohouse('#f4e0ff', LV, 1.12, 1.05, .9, -.42, sign_='star', awn=YE, seed=3, iris=CO), o_inn=ohouse(SN, CO, 1.0, 1.15, .95, -.3, (.86, .5, 1.5, .6, '#ffb04a'), seed=4),
          o_customs=ohouse('#e4f6f0', '#3fb8b0', 1.08, 1.0, .75, -.3, seed=5, iris=CO), o_hangar=hangar, o_houseA=ohouse(SN, '#ff9a6a', seed=6), o_houseB=ohouse('#ffe4e8', AQ, .98, .9, .9, .0 - .28, seed=7, iris=CO), o_houseC=ohouse(SN, MG, .92, .85, 1.0, -.3, (.84, .46, .8, .6, CO), seed=8), o_houseA2=ohouse('#f8e4ff', '#b888f0', seed=9, dc=TE), o_houseB2=ohouse(SN, '#ffc05a', 1.0, .9, .85, seed=10), o_houseC2=ohouse('#e4f6f0', '#ff8fb0', .92, .85, .95, -.3, (.84, .46, 1.1, .6, LV), seed=11, dc=TE), o_houseA3=ohouse(SN, '#5fc8d8', seed=12, iris=CO),
          o_towerA=otower(SN, CO, 1.6, .82, 13, iris=AQ), o_towerB=otower('#f4e0ff', AQ, 1.7, .82, 14), o_towerA2=otower(SN, '#ffc05a', 1.5, .84, 15, iris=AQ), o_towerB2=otower('#ffe4e8', LV, 1.65, .8, 16), o_domeA=odome(), o_domeB=odome('#8fe0d0', '#3f9a94', .95, iris=CO), o_domeA2=odome('#c8b0f8', '#7a5ac8'), o_domeC=odome('#ffd09a', '#e8854a', 1.0), o_domeA3=odome('#ff9ab8', '#c0488a'), o_ruins=ruins, tree_ooli=coral_tree(), wishTree=coral_tree('#b888f0', '#ffe27a', True, '#6a4aa8'), orb=orb, pods=pods, fernO=fern, mossTuft=lambda: fern('#d868a8', '#f29ac8'), mossBall=mossball, zorlShip=zship, stall_moss=lambda: stall('#4fc0a0', g_moss, SN, '#8f7ad0'), stall_glow=lambda: stall('#8f6bf0', g_glow, SN, '#8f7ad0'), stall_coral=lambda: stall(CO, g_coral, SN, '#8f7ad0'), edgeSign=edgesign, oldStone=oldstone, statue=statue)
for n, f in OH.items(): add(n, 'ooli', f, rig='red')
add('fountain_ooli', 'ooli', ofount, rig='red', frames=6)

# ---------------------------------------------------------------- The Silent City: frost, tall arches and a very faint light
BL, BD, FR = '#7f90cc', '#5868a8', '#eaf6ff'
def snow(x, y, z, rx, ry, h=.09):
    """A small drift: a few soft lumps run together."""
    R = random.Random(int(x * 90 + z * 50 + 7)); m = mat(FR, 'clay', sss=.2); [ball(rx * q, (x + dx * rx, y + dy * ry, z), m, ry=ry * q, rz=h * (1.5 * q + .3), lump=.18, seed=i + int(x * 7), sub=3) for i, (dx, dy, q) in enumerate(((0, 0, .72), (-.5, .1, .5), (.48, -.05, .54), (.15, -.3, .42), (-.22, .25, .5)))]
def snow_roof(w, d, h, rise, y, seed=0, over=.14, cover=.5):
    """Snow lying on the top of a gabled roof, melting to a wavy edge."""
    m = mat(FR, 'clay', sss=.2); run = d / 2 + over * D * .7
    for side in (-1, 1):
        bm = bmesh.new(); nx, ns = 48, 12; g = []
        for i in range(nx + 1):
            x = -(w / 2 + over) + (w + 2 * over) * i / nx; edge = cover + .10 * math.sin(x * 4.3 + seed) + .07 * math.sin(x * 9.1 + seed * 2); g.append([])
            for j in range(ns + 1): t = edge * j / ns; ex = 1 - (abs(i / nx * 2 - 1)) ** 14; puff = .11 * (1 - (j / ns) ** 5) * (.35 + .65 * ex) + .045; g[-1].append(bm.verts.new((x, y + side * run * t, h + (rise + .08) * (1 - t) + puff - (.10 if j == ns else 0))))
        for i in range(nx):
            for j in range(ns): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); _finish(bm, 'sn', (0, 0, 0), m, (0, 0, 0), None)
def snow_top(w, d, x, y, z, r=.09): box(w, d, .13, (x, y, z - .03), mat(FR, 'clay', sss=.2), r=r, seg=5)
def pane(x, y, z, w=.2, h=.5, c='#9fe8ff', g=.5): slab([(-w / 2, 0), (w / 2, 0), (w / 2, h * .62), (0, h), (-w / 2, h * .62)], .05, (x, y, z), mat(c, 'clay', glow=g, lit=3), r=.012); slab([(-w * .72, -.05), (w * .72, -.05), (w * .72, h * .62), (0, h * 1.14), (-w * .72, h * .62)], .04, (x, y + .02, z), S(BD), r=.015)
def icicles(x0, x1, y, z, n=9, seed=0): R = random.Random(seed); [lathe([(0, -R.uniform(.12, .3)), (.028, -.04), (.036, 0)], (x0 + (x1 - x0) * (i + .5) / n, y, z), mat('#d8f4ff', 'ice', glow=.1), n=10) for i in range(n)]
def frost_house(w=2.5, d=1.6, h=1.25, tower=None, broken=False, seed=0, rise=.85):
    def f():
        y0 = -.5 * D + .45; y = y0 + d / 2; m = S(BL); box(w, d, h, (0, y, 0), m, r=.05); R = random.Random(seed); [box(R.uniform(.2, .34), .06, .13, (R.uniform(-w / 2 + .2, w / 2 - .2), y0 - .01, R.uniform(.1, h - .2)), S(['#8a9ad6', '#7282c0'][i % 2]), r=.03) for i in range(14)]; [box(.2, .24, h + .1, (sx * w / 2, y0 + .05, 0), S(BD), r=.04) for sx in (-1, 1)]
        if broken: [box(w / 6 - .02, .3, R.uniform(.15, .5), (-w / 2 + (i + .5) * w / 6, y0 + .15, h - .02), m, r=.05) for i in range(6)]; ball(w * .4, (.1, y + .2, h - .1), mat('#9fe8ff', 'crystal', glow=.25, lit=1.6), rz=.2, ry=d * .4); snow_top(w * .97, d * .8, 0, y + .18, h, .1)
        else: gab = [(-w / 2, h), (w / 2, h), (0, h + rise)]; H.roof(w, d, h, rise, mat('#4f5fa0', 'tile'), at=(0, y), seed=seed, tw=.26, step=.24); snow_roof(w, d, h, rise, y, seed); icicles(-w / 2, w / 2, y0 - .16, h - .06, 12, seed)
        slab([(-.27, 0), (.27, 0), (.27, .52), (0, .86), (-.27, .52)], .1, (-w * .22, y0 - .0, 0), S(BD), r=.03); slab([(-.19, 0), (.19, 0), (.19, .48), (0, .72), (-.19, .48)], .06, (-w * .22, y0 - .05, 0), mat('#2a3466', 'clay', lit=.6), r=.01); pane(w * .18, y0 - .03, .42, .24, .56); pane(w * .36, y0 - .03, .42, .18, .46)
        if tower: x, r, th = tower; lathe([(r * 1.1, 0), (r, .15), (r * .92, th), (0, th)], (x, y, 0), m, n=36); lathe([(r * 1.12, th), (r * .5, th + .55), (0, th + 1.15)], (x, y, 0), mat('#4f5fa0', 'tile'), n=36); lathe([(r * .66, th + .4), (r * .36, th + .72), (0, th + 1.18)], (x, y, 0), mat(FR, 'clay'), n=36); pane(x, y - r + .02, th * .55, .2, .5); icicles(x - r, x + r, y - r * .8, th + .03, 6, 4)
        snow(-w * .48, y0 - .1, .02, .34, .2); snow(w * .42, y0 - .12, .02, .4, .2); point('light', (0, y0 - .4, 0), r=1.9, c='150,225,255')
    return f
def frost_wide(): 
    f = frost_house(5.2, 1.6, 1.2, None, True, 7); f(); y0 = -.5 * D + .45; [lathe([(.17, 0), (.18, .06), (.12, .1), (.11, 1.3), (.17, 1.36), (.17, 1.42)], (x, y0 - .22, 0), S('#a8b6e4')) for x in (-2.2, -1.1, 1.1, 2.2)]; box(1.5, .3, .16, (-1.65, y0 - .22, 1.42), S('#a8b6e4'), r=.04); snow_top(1.46, .34, -1.65, y0 - .22, 1.58, .06); box(1.2, .3, .18, (1.4, y0 - .5, .0), S('#a8b6e4'), r=.04, rot=(0, 0, 14)); [N.prism(h, .1, (x, y0 - .3, 0), mat('#9fe8ff', 'crystal', glow=.5, lit=2), (0, a, 0)) for x, h, a in ((.15, .7, 0), (-.08, .45, -16), (.36, .5, 18))]
def echoes():
    y = 1.1; m = S(BL); [box(3.7 - i * .3, 2.6 - i * .3, .14, (0, y, i * .14), S('#a8b6e4'), r=.04) for i in range(2)]; [lathe([(.16, .28), (.17, .34), (.11, .4), (.1, 1.6), (.17, 1.7), (.17, 1.76)], (x, y - 1.05, 0), S('#b8c6f0')) for x in (-1.3, -.65, .65, 1.3)]; box(3.0, 1.7, 1.75, (0, y + .25, .28), m, r=.05); H.roof(3.1, 1.9, 2.0, 1.0, mat('#4f5fa0', 'tile'), at=(0, y + .1), axis='y', seed=3, tw=.28, step=.26); H.gable(3.0, 2.02, 1.0, y - .72, m); pane(0, y - .8, 1.95, .5, .82, '#c8f4ff', .8); slab([(-.42, 0), (.42, 0), (.42, .8), (0, 1.3), (-.42, .8)], .1, (0, y - .62, .28), S(BD), r=.03); slab([(-.32, 0), (.32, 0), (.32, .76), (0, 1.12), (-.32, .76)], .06, (0, y - .68, .28), mat('#9fe8ff', 'clay', glow=.55, lit=3.4), r=.01); [pane(sx * .95, y - .62, .6, .28, .8) for sx in (-1, 1)]
    for sx in (-1, 1): lathe([(.3, 0), (.27, 2.4), (.34, 2.46), (0, 3.4)], (sx * 1.62, y - .1, 0), S('#8a9ad6'), n=28); pane(sx * 1.62, y - .38, 1.6, .16, .5); ball(.06, (sx * 1.62, y - .1, 3.42), mat('#c8f4ff', 'clay', glow=1.4, lit=8), sub=3)
    snow(0, y - 1.4, .02, 1.7, .24); snow_top(.95, .36, -.98, y - 1.05, 1.76, .06); snow_top(.95, .36, .98, y - 1.05, 1.76, .06); point('light', (0, -.6, 0), r=3.2, c='150,225,255')
def ftree(): b = S('#8a9ad6'); m = mat('#cfeeff', 'ice', glow=.12, lit=.8); tube([(0, 0, 0), (-.03, 0, .5), (.02, 0, 1.0)], .09, b, taper=.6); [(tube([(0, 0, z), (x * .6, y * .6, z + h * .5), (x, y, z + h)], .045, b, taper=.5), [N.prism(.2 + .06 * (k % 3), .045, (x + .1 * math.cos(k * 1.3), y + .1 * math.sin(k * 1.3), z + h - .08 + .05 * (k % 3)), m, (30 * math.sin(k * 1.3), 30 * math.cos(k * 1.3), 0)) for k in range(6)]) for x, y, z, h in ((-.45, -.05, .5, .55), (.45, .0, .55, .6), (-.18, -.2, .75, .7), (.2, -.15, .8, .68), (0, .2, .8, .8), (.02, -.05, .95, .75))]; snow(0, 0, .02, .32, .22, .07)
def ffount(): s = S('#a8b6e4'); lathe([(.98, 0), (1.0, .1), (.92, .18), (1.0, .38), (.94, .42), (.84, .4), (.82, .24), (0, .24)], m=s, n=48); ic = mat('#bfeaff', 'ice', glow=.15, lit=1.2); ball(.83, (0, 0, .32), ic, rz=.03); lathe([(.14, .24), (.09, .7), (.34, .84), (.36, .9), (0, .88)], m=s); [tube([(.3 * math.cos(a), .3 * math.sin(a), .92), (.5 * math.cos(a), .5 * math.sin(a), 1.12), (.66 * math.cos(a), .66 * math.sin(a), .84), (.7 * math.cos(a), .7 * math.sin(a), .34)], .055, ic, taper=.6) for a in [k * TAU / 9 for k in range(9)]]; [N.prism(h, .1, (x, y, .88), ic, (a, b_, 0)) for x, y, h, a, b_ in ((0, 0, .8, 0, 0), (-.12, -.04, .5, 6, -20), (.12, -.05, .55, 6, 20))]; snow(-.7, -.6, .4, .3, .16); snow(.75, -.4, .4, .28, .16); point('light', (0, -.6, 0), r=2, c='150,225,255')
def fstall(): w = S(BD); [box(.1, .1, 1.35 - .2 * (sx > 0), (sx * 1.6, y, 0), w, r=.02) for sx in (-1, 1) for y in (-.35, .35)]; box(3.4, .6, .5, (0, -.05, 0), S(BL), r=.05); [box(.45, .95, .05, (-1.45 + i * .48, -.02, 1.36 - i * .02), C(['#6a7ac0', '#a8b6e4'][i % 2]), r=.015, rot=(14, 3, 0)) for i in range(7)]; [ball(.1, (-1.2 + i * .5, -.15, .6), mat('#9fe8ff', 'crystal', glow=.4, lit=2), rz=.12, sub=3) for i in range(6)]; snow(1.3, -.3, .52, .3, .16, .05); [box(.44, .46, .07, (-1.45 + i * .48, .16, 1.42 - i * .02), mat(FR, 'clay', sss=.2), r=.035, rot=(14, 3, 0)) for i in range(7) if i != 4]; icicles(-1.6, 1.5, -.5, 1.24, 12, 5); point('light', (0, -.6, 0), r=1.9, c='150,225,255')
def wreck(): e = empty((0, .1, .24), rot=(8, 24, -8)); ball(.85, (0, 0, 0), M('#6a6f94'), ry=.36, rz=.32, parent=e, lump=.12); _torus(.3, .05, (-.55, 0, 0), (0, math.pi / 2, 0), M('#8f7ad0')).parent = e; slab([(0, 0), (.6, -.1), (.35, .6)], .06, (.2, .1, .15), M('#565b80'), r=.02, parent=e); box(.5, .3, .03, (.75, -.3, .04), M('#565b80'), r=.01, rot=(5, -10, 24)); ball(.12, (-.5, -.33, .4), mat('#ff9ae0', 'glass', glow=.6, lit=5), sub=3); snow(.1, .1, .56, .5, .24, .09); snow(-.8, -.3, .02, .35, .16); [N.prism(.4, .07, (x, -.25, 0), mat('#9fe8ff', 'crystal', glow=.4, lit=2), (0, a, 0)) for x, a in ((.35, -10), (.5, 14))]
def flamp(c='#9fe8ff', post=BD): m = S(post); lathe([(.15, 0), (.12, .08), (.05, .16), (.045, 1.1), (.1, 1.2)], m=m, n=20); N.prism(.42, .1, (0, 0, 1.2), mat(c, 'crystal', glow=.8, lit=9), (0, 0, 0)); [tube([(.1 * math.cos(a), .1 * math.sin(a), 1.18), (.15 * math.cos(a), .15 * math.sin(a), 1.36)], .018, m) for a in (0, 2.09, 4.19)]; point('light', (0, -.1, 0), r=2.6, c='150,225,255')
for n, f in dict(barnard_rHouse=frost_house(3.0, 1.9, 1.35, (1.15, .5, 1.9), seed=2), barnard_rSmall=frost_house(2.4, 1.5, 1.15, seed=5), barnard_rTower=frost_house(1.9, 1.4, 1.0, (.35, .72, 2.3), True, 9), barnard_rWide=frost_wide, barnard_bTemple=echoes, tree_barnard=ftree, fountain_barnard=ffount, barnard_bAwning=fstall, barnard_bBarrels=lambda: ([barrel(x, 0, .5, .22, '#7282c0') for x in (-.75, -.15, .5)], [snow(x, 0, .5, .2, .2, .06) for x in (-.75, -.15, .5)]), lamp_barnard=flamp, wreck=wreck).items(): add(n, 'barnard', f, rig='cold')

# ---------------------------------------------------------------- Brightspire: white, gold and firelight
WH, GO, SK = '#fffaf0', '#ffc94a', '#a8d4ff'
gold = lambda: mat('#ffc23a', 'gold')
fire = lambda c='#ffb02e', g=1.6, l=6: mat(c, 'clay', glow=g, lit=l)
def flamelet(x, y, z, s=1, c='#ff9a2e'): lathe([(.05 * s, 0), (.1 * s, .09 * s), (.05 * s, .22 * s), (0, .36 * s)], (x, y, z), fire(c), n=18); lathe([(.03 * s, .02), (.055 * s, .09 * s), (0, .2 * s)], (x, y - .05 * s, z), fire('#fff2b0', 2.4, 8), n=14)
def sdoor(x, y, w=.44, h=.72): H.door(x, y, 0, w, h, '#ff9a3c', '#ffe2a0', True, lamp=False); [flamelet(x + sx * (w * .5 + .22), y - .12, h * .72, .7) for sx in (-1, 1)]
def sdome(r=1.05, body=WH, topc=GO, spire=.5, wins=2, ring_=True, brick=False):
    def f():
        y = -.5 * D + .48 + r; m = mat(body, 'plaster'); lathe([(r * 1.02, 0), (r * 1.04, .1), (r, .16), (r, .55), (0, .55)], (0, y, 0), m, n=56); ball(r, (0, y, .5), m, rz=r * .86, cut=0)
        if ring_: _torus(r * 1.01, .055, (0, y, .54), (0, 0, 0), gold())
        if brick: [_torus(r * math.cos(t) * 1.005, .028, (0, y, .5 + r * .86 * math.sin(t)), (0, 0, 0), mat('#f2dca8', 'plaster')) for t in (.3, .6, .9, 1.2)]
        else: [tube([(r * math.cos(a) * math.cos(t), y + r * math.sin(a) * math.cos(t), .5 + r * .87 * math.sin(t)) for t in (0, .4, .8, 1.2, 1.5)], .028, gold()) for a in [math.pi + math.pi * k / 6 for k in range(7)]]
        lathe([(.16, 0), (.12, .08), (.1, .12), (.14, .16)], (0, y, .48 + r * .86), gold()); flamelet(0, y, .62 + r * .86, 1 + spire); sdoor(0, y - r + .02); [H.window(sx * r * .62, y - r * .74, .3, .24, .34, frame='#ffe2a0', arch=True, rot=sx * 38, sill=False, glass='#fff0b0') for sx in (-1, 1)]; point('light', (0, y - r - .4, 0), r=2, c='win')
    return f
def stower():
    y = .45; m = mat(WH, 'plaster'); lathe([(.86, 0), (.88, .1), (.72, .3), (.6, 1.5), (.72, 1.62), (.72, 1.7), (.56, 1.72), (.46, 2.6), (0, 2.6)], (0, y, 0), m, n=48); [lathe([(r, z), (r + .02, z + .04), (r, z + .08)], (0, y, 0), gold()) for r, z in ((.735, 1.62), (.70, .34), (.49, 2.52))]; lathe([(.62, 2.58), (.4, 2.95), (.12, 3.4), (0, 3.6)], (0, y, 0), mat('#7fb8f0', 'tile'), n=48); flamelet(0, y, 3.52, 1.3); sdoor(0, y - .84); [H.window(x, y - .62 + dz, z, .2, .34, frame='#ffe2a0', arch=True, sill=False, glass='#fff0b0') for x, z, dz in ((0, 1.0, 0), (0, 1.95, .1))]; point('light', (0, y - 1.2, 0), r=2, c='win')
def shall(): 
    y0 = -.5 * D + .5; y = y0 + .8; m = mat(WH, 'plaster'); box(2.5, 1.6, 1.15, (0, y, 0), m, r=.1); H.roof(2.5, 1.6, 1.15, .75, mat('#ffb84a', 'tile'), at=(0, y), hip=.5, seed=4); box(2.56, 1.66, .1, (0, y, 1.06), gold(), r=.03); sdoor(-.5, y0 - .0); H.window(.55, y0 - .01, .36, .8, .46, frame='#ffe2a0', glass='#fff0b0', sill=False); H.awning(1.2, y0 - .03, 1.02, '#7fb8f0', WH, .36, .55); H.sign(-.5, y0 - .12, 1.12, .5, .32, '#4a7fc0', kind='cup'); flamelet(0, y, 1.92, 1.2); point('light', (0, y0 - .4, 0), r=2, c='win')
def dawn():
    y = 1.25; m = mat(WH, 'plaster'); [lathe([(r, z), (r + .02, z + .07), (r - .03, z + .14), (0, z + .14)], (0, y, 0), mat('#fff0cc', 'stone'), n=64) for r, z in ((1.9, 0), (1.68, .14))]; lathe([(1.2, .28), (1.25, .4), (1.02, 1.2), (1.1, 1.3), (1.1, 1.4), (.8, 1.42), (.62, 2.7), (.72, 2.8), (.72, 2.9), (.46, 2.92), (.3, 4.0), (0, 4.0)], (0, y, 0), m, n=60); [lathe([(r, z), (r + .025, z + .05), (r, z + .1)], (0, y, 0), gold()) for r, z in ((1.11, 1.3), (.73, 2.8), (1.2, .4))]
    for k in range(6): a = TAU * k / 6 + .52; X, Y = 1.32 * math.cos(a), y + 1.32 * math.sin(a); lathe([(.24, .28), (.2, 1.6), (.26, 1.66), (0, 2.3)], (X, Y, 0), m, n=28); lathe([(.265, 1.66), (.12, 2.02), (0, 2.36)], (X, Y, 0), mat('#7fb8f0', 'tile'), n=28); flamelet(X, Y, 2.3, .8)
    lathe([(.42, 3.95), (.2, 4.3), (0, 4.9)], (0, y, 0), gold(), n=40); ball(.27, (0, y, 5.0), fire('#ffd34d', 2, 9)); [slab([(-.05, .3), (.05, .3), (0, .62)], .03, (0, y, 5.0), gold(), rot=(0, a, 0), r=.008) for a in range(0, 360, 45)]; sdoor(0, y - 1.24, .62, .94); [H.window(x, yy, z, .22, .5, frame='#ffe2a0', arch=True, sill=False, glass='#fff0b0') for x, yy, z in ((0, y - .78, 1.75), (-.6, y - .92, .7), (.6, y - .92, .7), (0, y - .46, 3.2))]; point('light', (0, -.6, 0), r=3.6, c='lamp')
def stree(): b = mat('#c8a05a', 'wood'); N.trunk(.55, .09, b, 0, 1); m = mat('#ffd34d', 'leaf', glow=.12, lit=.8); m2 = mat('#ff9a4a', 'leaf', glow=.12, lit=.8); [N.leafy(c, r, q, n, r * .95, seed=i) for i, (c, r, q, n) in enumerate((((0, 0, 1.0), .46, m, 150), ((-.3, -.1, .84), .28, m2, 70), ((.3, -.08, .88), .28, m2, 70), ((.02, 0, 1.38), .26, m2, 60)))]; [ball(.045, (x, y, z), fire('#fff2b0', 2, 7), sub=2) for x, y, z in ((-.2, -.42, 1.0), (.18, -.42, 1.15), (0, -.32, 1.45), (.4, -.26, .85))]
def sstall(): stall('#ffb02e', lambda: ([flamelet(-1.35 + i * .45, -.14, .57, .9, c) for i, c in enumerate(['#ff8a2e', '#4fb0ff', '#ff6fa8', '#ff8a2e', '#7fd84a', '#ffb02e', '#4fb0ff'])], [cyl(.1, .05, (-1.35 + i * .45, -.14, .55), gold(), r=.015) for i in range(7)]), WH, '#e8c88a')
def slamp(): g = gold(); lathe([(.15, 0), (.12, .07), (.045, .14), (.04, 1.15), (.12, 1.24), (.17, 1.32), (.14, 1.32), (0, 1.26)], m=g, n=24); flamelet(0, 0, 1.28, 1.25); point('light', (0, -.1, 0), r=2.8, c='lamp')
def spire(): m = mat('#e8f2ff', 'crystal', glow=.4, lit=2.4, col2='#8fb8ff', sss=.3); N.prism(1.9, .2, (0, .04, 0), m, (0, 0, 10)); [N.prism(h, .12, (x, y, 0), m, (0, a, 20)) for x, y, h, a in ((-.22, 0, 1.0, -10), (.22, -.02, 1.15, 10), (.05, -.2, .6, 4))]; [N.boulder(.12, (x, y, .05), S('#b0badf'), i) for i, (x, y) in enumerate(((-.36, -.1), (.36, -.12), (0, -.3)))]; point('light', (0, -.2, 0), r=2, c='190,215,255')
for n, f in dict(sirius_bIgloo=sdome(), sirius_bIglooSmall=sdome(.78, spire=.2), sirius_bIglooBrick=sdome(1.02, '#fff2d8', brick=True, ring_=True), sirius_bTower=stower, sirius_bTeahouse=shall, sirius_bHut=sdome(.98, '#eaf2ff', spire=.4), sirius_bTemple=dawn, tree_sirius=stree, sirius_bAwning=sstall, sirius_bBarrels=lambda: [barrel(x, 0, .5, .22, '#ffd98a') for x in (-.75, -.15, .5)], lamp_sirius=slamp, spire=spire).items(): add(n, 'sirius', f, rig='bright')
add('fountain_sirius', 'sirius', lambda: fountain('#fff6e0', '#ffc23a', GO, .9), rig='bright', frames=6)

# ---------------------------------------------------------------- the Hub's embassies: a carpet and a pair of standards each
FAC = dict(carnelian=('#d8483e', '#ffb04a'), prasnian=('#3f9a58', '#ffc93a'), hyacinite=('#5f7ff0', '#dfe8ff'), kitrinos=('#f0b82e', '#3a3f5a'), moviton=('#5a4a7a', '#ff7d6b'), nyx=('#8f6bff', '#7df4ff'))
def carpet(a, b): return lambda: (cyl(1.72, .02, (0, 0, 0), C(b), r=.006, n=64), cyl(1.6, .024, (0, 0, 0), C(a), r=.006, n=64), _torus(1.25, .035, (0, 0, .02), (0, 0, 0), C(b)), [ball(.16, (1.25 * math.cos(t), 1.25 * math.sin(t), .02), C(b), rz=.012, sub=3) for t in [k * TAU / 8 for k in range(8)]], slab([((.62 if i % 2 == 0 else .3) * math.cos(i * TAU / 16), (.62 if i % 2 == 0 else .3) * math.sin(i * TAU / 16)) for i in range(16)], .02, (0, 0, .02), C(b), rot=(-90, 0, 0), r=.004))
def standard(a, b): return lambda: (cyl(.17, .07, m=gold(), r=.02), tube([(0, 0, 0), (0, 0, 1.9)], .03, gold()), tube([(-.32, -.02, 1.78), (.32, -.02, 1.78)], .025, gold()), slab([(-.28, 1.78), (-.28, .8), (0, .62), (.28, .8), (.28, 1.78)], .035, (0, -.05, 0), C(a), r=.01), slab([(-.2, 1.72), (-.2, .88), (0, .75), (.2, .88), (.2, 1.72)], .02, (0, -.075, 0), C(b), r=.006), slab([(-.16, 1.68), (-.16, .92), (0, .81), (.16, .92), (.16, 1.68)], .02, (0, -.09, 0), C(a), r=.006), ball(.1, (0, -.1, 1.32), mat(b, 'paint', glow=.6, lit=4), ry=.02), ball(.06, (0, 0, 1.94), mat(b, 'crystal', glow=1, lit=6), sub=3), point('light', (0, -.3, 0), r=1.8, c=','.join(str(int(b[i:i + 2], 16)) for i in (1, 3, 5))))
for n, (a, b) in FAC.items(): add('rug_' + n, 'hub', carpet(a, b), rig='violet', shadow=False); add('std_' + n, 'hub', standard(a, b), rig='violet')

# ---------------------------------------------------------------- lost things (side quests)
def cat(): m = C('#ff9a4a'); m2 = C('#fff2dc'); ball(.24, (.05, 0, .18), m, ry=.17, rz=.18); ball(.16, (-.2, -.03, .36), m); [lathe([(.06, 0), (0, .11)], (-.2 + sx * .09, -.02, .47), m, n=12) for sx in (-1, 1)]; [ball(.022, (-.2 + sx * .06, -.18, .38), mat('#2b2233', 'clay'), sub=2) for sx in (-1, 1)]; ball(.05, (-.2, -.16, .32), m2, ry=.03, sub=3); ball(.018, (-.2, -.2, .335), mat('#ff8fa0', 'clay'), sub=2); [box(.03, .2, .02, (x, 0, .345), C('#e2702a'), r=.008) for x in (.02, .1, .18)]; tail = tube([(.26, .02, .16), (.42, .04, .24), (.4, .06, .46)], .045, m); [ball(.055, (x, -.1, .04), m2, sub=2) for x in (-.1, .16)]
def mbox(): box(.52, .4, .26, m=mat('#a07fe0', 'paint'), r=.04); box(.56, .44, .05, (0, 0, .24), gold(), r=.015); e = empty((0, .2, .28), rot=(-62, 0, 0)); box(.52, .06, .4, (0, 0, 0), mat('#a07fe0', 'paint'), r=.03, parent=e) if False else box(.52, .05, .36, (0, .16, .28), mat('#b898f0', 'paint'), r=.02, rot=(-12, 0, 0)); lathe([(.09, 0), (.03, .14), (.0, .16)], (0, -.02, .29), C('#ffffff')); ball(.045, (0, -.02, .49), mat('#f3c09a', 'skin'), sub=3); ball(.12, (.3, 0, .16), gold(), ry=.03, rz=.03, sub=2); snow(-.22, -.16, .02, .16, .1, .05)
def eflicker(): flamelet(0, 0, .1, 1.5); [ball(.02, (sx * .045, -.13, .26), mat('#5a2438', 'clay'), sub=2) for sx in (-1, 1)]; point('light', (0, -.1, 0), r=1.6, c='fire')
def bread(): ball(.3, (0, 0, .15), mat('#7fd0a0', 'thatch'), ry=.17, rz=.16); [box(.04, .22, .03, (x, 0, .29), mat('#d8f8e0', 'clay'), r=.01, rot=(0, 0, 25)) for x in (-.12, 0, .12)]; box(.8, .5, .03, m=C('#ffd9c4'), r=.01)
from machines import gear
add('questCat', 'hartley', cat); add('questGear', 'mars', lambda: gear(.3, .1, 10, mat('#c8d2de', 'metal'), at=(0, 0, .3)) and None); add('questBread', 'ooli', bread, rig='red'); add('questMusicBox', 'barnard', mbox, rig='cold'); add('questEmber', 'sirius', eflicker, rig='bright')
