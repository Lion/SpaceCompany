"""Hartley: the houses, shops, landmarks and street furniture of the village on Earth."""
from kit import *
from houses import *
from nature import *
import nature as N
from kit import _finish
from nature import _leaf

CREAM, WHITE = '#fbe9cb', '#fdf6ea'

def F(d=0): return -.5 * D + .42 + d      # where a building's front wall stands

def house(w=2.5, d=1.7, h=1.25, wall=CREAM, rf='#e0603f', rise=.8, axis='x', base='#a79f94', dr=None, wins=(), chim=None, hip=0, wk='plaster', planks=False, frame='#fff6e4',
          beams=None, seed=0, smoke=True, over=.14, rk='tile', attic=None, brick=True, dx=0):
    """A house: base, walls, roof, door, windows, chimney. Returns the y of its front wall."""
    y0 = F(); y = y0 + d / 2; m = mat(wall, wk); stone_base(w, d, y, col=base, seed=seed); 
    if planks:
        n = round(h / .15); [box(w + .02 * (i % 1), d, h / n + .012, (0, y, .1 + i * h / n), m, r=.018) for i in range(n)]
        for sx in (-1, 1): box(.1, .1, h, (sx * w / 2, y0, .1), mat(frame, 'paint'), r=.02)
    else:
        box(w, d, h, (0, y, .1), m, r=.07)
        if brick: b = mat('#d08a5e', 'stone'); bricks(-w * .36, y0 - .008, .28, b, 3, seed); bricks(w * .39, y0 - .008, h * .74, b, 2, seed + 1)
    if axis == 'y': gable(w, h + .08, rise, y0 + .04, m)
    roof(w, d, h + .1, rise, mat(rf, rk), at=(0, y), axis=axis, hip=hip, over=over, seed=seed)
    if axis == 'y':         # barge boards along the gable
        L = math.hypot(w / 2 + over, rise + over * rise / (w / 2)); a = math.degrees(math.atan2(rise, w / 2)); yy = y0 - over * D * .7 - .01
        for sx in (-1, 1): box(L, .06, .11, (sx * (w / 4 + over / 2), yy, h + .1 + rise / 2 - over * rise / w - .09), mat(frame, 'paint'), r=.02, rot=(0, sx * a, 0))
    if beams:
        t = mat(beams, 'wood'); hw = w / 2 - .02
        timber([((-hw, .12), (-hw, h + .08)), ((hw, .12), (hw, h + .08)), ((-hw, h * .55), (hw, h * .55)), ((-hw, h + .06), (hw, h + .06))], t, y=y0 - .015)
    if dr: k = dict(dr); x = k.pop('x', 0); door(x, y0 - .012, .06, **k)
    for wi in wins: k = dict(wi); window(k.pop('x'), y0 - .012, k.pop('z', .52), **k)
    if attic: k = dict(attic); window(k.pop('x', 0), y0 - .012, h + k.pop('z', .18), **k)
    if chim: 
        cx, cy, ch = chim; zz = h + .1 + rise * (1 - abs(cy) / (d / 2)) if axis == 'x' else h + .1 + rise * (1 - abs(cx) / (w / 2)); p = chimney(cx, y + cy, zz - .15, ch)
        if smoke: point('smoke', p)
    point('light', (0, y0 - .5, 0), r=2.0, c='win')
    return y0

def rose(x, y0, h=1.1, c='#ff7f9e', seed=1, arch=0):
    if arch: ivy([(x - .34, y0, .1), (x - .36, y0, .7), (x - .18, y0, .98), (x + .18, y0, .98), (x + .36, y0, .7), (x + .34, y0, .1)], fl=c, seed=seed, spread=.05)
    else: ivy([(x, y0, .12), (x + .04, y0, h)], fl=c, seed=seed)

def pot(x, y, c='#d9784f', fl='#ff7d9c', s=1):
    lathe([(.09 * s, 0), (.13 * s, .16 * s), (.145 * s, .17 * s), (.145 * s, .2 * s), (.11 * s, .2 * s), (.1 * s, .15 * s)], (x, y, 0), mat(c, 'clay')); leafy((x, y, .27 * s), .13 * s, mat('#5fa844', 'leaf'), 34, .11 * s, seed=int(x * 9), size=.55 * s)
    if fl: [ball(.036 * s, (x + dx * s, y - .1 * s, .27 * s + dz * s), mat(fl, 'clay', sss=.1), sub=2) for dx, dz in ((-.08, .02), (.06, .05), (0, -.03), (-.02, .1), (.1, -.04))]

# ---- homes
def rose_cottage(): y = house(2.55, 1.7, 1.2, '#fff0d6', '#e8694a', .82, dr=dict(x=-.55, col='#3f8f8a'), wins=[dict(x=.55, w=.5, shutters='#3f8f8a', box_=['#ff7d9c', '#fff0c9', '#ffb23e'])], chim=(.72, -.28, .55)); rose(-.55, y, seed=3, arch=1)
def seaview(): y = house(2.5, 1.6, 1.25, '#dff0f6', '#5fa6cf', .82, 'y', dr=dict(x=-.5, col='#f6c64a'), wins=[dict(x=.48, w=.46, shutters='#4a86b8')], attic=dict(w=.3, h=.3, arch=True, sill=False), seed=2, brick=False); emblem('fish', (.0, y - .02, 1.62) if False else (-.5, y - .05, 1.2), .13, '#4a86b8'); pot(1.02, y - .22, fl='#ffffff')
def number4(): y = house(2.55, 1.7, 1.2, '#ffe3b8', '#4fa88f', .85, hip=.42, dr=dict(x=.52, col='#c8553d'), wins=[dict(x=-.45, w=.52, shutters='#c8553d', box_=['#ffd34d', '#ff8fb0'])], chim=(-.6, -.25, .55), seed=4); pot(1.12, y - .2); pot(.02, y - .24, '#5f9ec4', '#ffd34d', .9)
def number6(): 
    y = house(2.5, 1.7, 1.2, '#f7dfe4', '#7a82d6', .85, 'y', dr=dict(x=.0, col='#6a5fc0'), wins=[dict(x=-.8, w=.32, h=.4), dict(x=.8, w=.32, h=.4)], attic=dict(w=.34, h=.3, sill=False, arch=True), seed=6, brick=False)
    for i, c in enumerate(['#ffd34d', '#c3ccdb', '#ff8a6a', '#c3ccdb']): tube([(1.0 + i * .06, y - .3, 1.22), (1.0 + i * .06, y - .3, .98 - .05 * (i % 2))], .013, mat(c, 'metal'))
def number8(): y = house(2.55, 1.7, 1.3, '#fff3da', '#f0913f', .8, beams='#8a5a3c', dr=dict(x=-.62, col='#5f9a4c', arch=False), wins=[dict(x=.5, w=.56, h=.36, z=.72)], chim=(.75, -.3, .5), seed=8, brick=False); pot(1.05, y - .2, '#5fa6cf', '#ffd34d'); bush_row(.5, y - .16, 3)
def number7(): y = house(2.5, 1.7, 1.25, '#fbe6d0', '#d8483e', .85, dr=dict(x=.55, col='#345f8a'), wins=[dict(x=-.45, w=.5, shutters='#345f8a', box_=['#ffffff', '#ff7d6b'])], chim=(-.7, -.26, .55), seed=7); box(.36, .5, .3, (-.98, y - .28, 0), mat('#c98b4a', 'wood'), r=.03); slab([(-.26, 0), (.26, 0), (0, .24)], .56, (-.98, y - .28, .29), mat('#d8483e', 'tile'), r=.03); cyl(.1, .02, (-.98, y - .54, .13), mat('#3a2a2a', 'clay'), rot=(90, 0, 0), r=.004)
def number9(): y = house(2.5, 1.7, 1.25, '#e6efd2', '#4c93b8', .85, hip=.45, dr=dict(x=-.55, col='#f08a4a'), wins=[dict(x=.5, w=.54, h=.44, shutters='#f08a4a')], chim=(.6, -.25, .52), seed=9); rose(1.12, y, 1.15, '#ffffff', 9)
def bush_row(x, y, n): [N.leafy((x + (i - (n - 1) / 2) * .26, y, .13), .16, mat('#5fae48', 'leaf'), 36, .14, seed=i, size=.6) for i in range(n)]

def ned():
    y0 = F(); y = y0 + .85; stone_base(2.5, 1.7, y, h=.18); box(2.5, 1.7, 1.05, (0, y, .1), mat('#fff2d8', 'plaster'), r=.12); thatch(2.5, 1.7, 1.12, 1.0, mat('#d9a94e', 'thatch'), at=(0, y))
    door(0, y0 - .01, .06, col='#a5433a', w=.44); [window(x, y0 - .01, .46, .36, .36) for x in (-.82, .82)]; rose(0, y0, seed=5, arch=1, c='#ff5f7a'); rose(-1.2, y0, .9, '#ff5f7a', 6); point('smoke', chimney(.8, y - .2, 1.6, .55)); point('light', (0, y0 - .5, 0), r=2, c='win')
def keeper(): y = house(2.45, 1.6, 1.15, WHITE, '#3f78b0', .8, dr=dict(x=-.5, col='#d8483e'), wins=[dict(x=.52, w=.46, shutters='#3f78b0')], chim=(.7, -.25, .5), seed=11, brick=False); ring_buoy(.02, y - .06, .85); [ball(.07, (1.0 + dx, y - .3, .07), mat('#3a3440', 'clay'), ry=.12, sub=3) for dx in (0, .17)]
def ring_buoy(x, y, z, r=.13):
    for k in range(8): a = k * math.pi / 4; tube([(x + r * math.cos(a + t), y, z + r * math.sin(a + t)) for t in (0, .26, .52, .785)], .042, mat('#ff5d4d' if k % 2 else '#fdf6ea', 'paint'))
def harbourmaster(): y = house(2.5, 1.7, 1.25, '#6fb1cf', '#3c5f8f', .9, 'y', planks=True, dr=dict(x=-.45, col='#fdf6ea', frame='#fdf6ea'), wins=[dict(x=.55, w=.5, h=.42)], attic=dict(w=.36, h=.32, arch=True, sill=False), seed=12); ring_buoy(-1.0, y - .06, .8); emblem('anchor', (.08, y - .05, 1.24), .13, '#fdf6ea')
def netloft():
    y0 = F(); y = y0 + .85; stone_base(2.3, 1.6, y, h=.2, col='#b3a58c'); box(2.3, 1.6, .95, (0, y, .1), mat('#e8d3a4', 'plaster'), r=.2); thatch(2.35, 1.6, 1.0, 1.15, mat('#cf9f4a', 'thatch'), at=(0, y), seed=4)
    slab([(-.42, 0), (.42, 0), (.42, .5), (.3, .78), (0, .88), (-.3, .78), (-.42, .5)], .1, (0, y0, .05), mat('#8a5a3c', 'wood')); slab([(-.33, 0), (.33, 0), (.33, .47), (.22, .7), (0, .78), (-.22, .7), (-.33, .47)], .05, (0, y0 - .045, .05), mat('#3b2a2a', 'clay'))
    net_drape(-.85, y0 - .06, .85); [ball(.085, (x, y0 - .12, z), mat(c, 'paint'), sub=3) for x, z, c in [(.72, .75, '#ff7a3d'), (.9, .62, '#ffd34d'), (.78, .5, '#ff7a3d'), (.95, .78, '#4fa8d0')]]; point('light', (0, y0 - .5, 0), r=1.6, c='win')
def net_drape(x, y, z, w=.5, h=.55, n=5):
    m = mat('#d8cfae', 'cloth')
    for i in range(n + 1): u = -w / 2 + w * i / n; tube([(x + u, y, z), (x + u + .03, y - .03, z - h * .5), (x + u * .8, y, z - h * (.8 + .2 * math.cos(u * 6)))], .010, m)
    for j in range(n): v = z - h * j / n; tube([(x - w / 2, y, v), (x, y - .035, v - .07), (x + w / 2, y, v)], .010, m)

# ---- shops
def shopfront(y0, x, w, z=.34, h=.5, frame='#8a5a3c', goods=None):
    window(x, y0 - .012, z, w, h, frame=frame, sill=False); box(w + .2, .2, .07, (x, y0 - .09, z - .12), mat(frame, 'wood'), r=.02)
    for i, (c, s) in enumerate(goods or []): ball(.062, (x - w / 2 + (i + .5) * w / len(goods), y0 - .12, z - .02), mat(c, 'clay'), rz=.062 * s, sub=3)
def tearoom():
    y = house(2.55, 1.75, 1.45, '#fbd9d3', '#5cae95', .75, 'y', dr=dict(x=-.68, col='#5cae95', arch=False), wins=[], attic=dict(w=.38, h=.32, z=.12, arch=True, sill=False), seed=21, brick=False); shopfront(y, .38, .95, .38, .44, '#fdf6ea', [('#ffffff', .8), ('#ff9ab0', 1), ('#ffe0a0', .9)]); awning(1.35, y - .02, 1.14, '#ef7f8e', x=.38); sign(-.0, y - .1, 1.32, .52, .36, '#4a8f7c', kind='cup')
    for x in (-.02,): pass
    cyl(.17, .03, (.85, y - .46, .3), mat('#fdf6ea', 'paint')); cyl(.02, .3, (.85, y - .46, 0), mat('#8a5a3c', 'wood')); cyl(.055, .07, (.85, y - .46, .33), mat('#ef7f8e', 'paint'), r2=.06)
def bakery():
    y = house(2.55, 1.75, 1.35, '#ffe9c4', '#d9853b', .85, dr=dict(x=.68, col='#a5673c', arch=False), wins=[], chim=(-.7, -.25, .62), seed=22); shopfront(y, -.36, 1.0, .38, .42, '#a5673c', [('#e8a24e', .7), ('#c98343', .8), ('#f3c06a', .7), ('#e8a24e', .8)]); awning(1.45, y - .02, 1.08, '#f0a23a', x=-.36); sign(-.36, y - .12, 1.16, .74, .38, '#8a4f33', kind='bread')
def post():
    y = house(2.5, 1.7, 1.3, '#fff1da', '#cf3f45', .85, hip=.4, dr=dict(x=-.5, col='#cf3f45'), wins=[dict(x=.5, w=.52, h=.42, frame='#fdf6ea', shutters='#cf3f45')], seed=23); sign(.5, y - .06, 1.13, .5, .3, '#3c5f8f', kind='letter')
    cyl(.14, .5, (1.12, y - .3, 0), mat('#d8323a', 'paint'), r=.04); ball(.15, (1.12, y - .3, .5), mat('#d8323a', 'paint'), rz=.08); box(.15, .03, .03, (1.12, y - .44, .4), mat('#2c2230', 'clay'), r=.006)
def store():
    y = house(2.6, 1.75, 1.45, '#e8f0dc', '#3f7fae', .7, 'y', beams=None, dr=dict(x=0, col='#c8553d', arch=False, w=.5), wins=[], attic=None, seed=24, brick=False); shopfront(y, -.82, .56, .4, .42, '#fdf6ea', [('#e2543f', 1), ('#ffd34d', 1)]); shopfront(y, .82, .56, .4, .42, '#fdf6ea', [('#7cc25a', 1), ('#5fa6cf', 1)]); awning(2.5, y - .02, 1.16, '#4fa35f', n=14); sign(0, y - .1, 1.34, 1.2, .38, '#c8553d', label="MO'S", size=.32)
    crate_(-1.1, y - .34, .24, '#ff7a3d'); crate_(1.1, y - .34, .24, '#7cc25a')
def crate_(x, y, s, fr=None, z=0):
    w = mat('#d09a5a', 'wood'); k = mat('#a5703c', 'wood')
    box(s * 1.05, s * 1.05, s * .85, (x, y, z), mat('#8a5a34', 'wood'), r=.02)
    for i in range(3): box(s * 1.12, s * 1.12, s * .22, (x, y, z + s * .31 * i), w, r=.018)
    for sx in (-1, 1): box(s * .16, s * 1.18, s * .92, (x + sx * s * .5, y, z), k, r=.018)
    if fr: 
        for i in range(9): ball(s * .2, (x + (i % 3 - 1) * s * .3, y + (i // 3 - 1) * s * .3, z + s * .95), mat(fr, 'clay'), sub=3)
def forge():
    y0 = F(); w, d, h = 2.6, 1.75, 1.35; y = y0 + d / 2; st = mat('#8f8a92', 'stone'); box(w, d, h, (0, y, 0), st, r=.08); R = random.Random(3)
    for i in range(34): bx, bz = R.uniform(-1.2, 1.2), R.uniform(.05, 1.25); box(R.uniform(.18, .3), .06, R.uniform(.11, .17), (bx, y0 - .005, bz), st, r=.03)
    roof(w, d, h, .85, mat('#5a5f78', 'tile'), at=(0, y), seed=3)
    slab([(-.5, 0), (.5, 0), (.5, .55), (.32, .84), (0, .95), (-.32, .84), (-.5, .55)], .14, (-.42, y0 - .02, 0), mat('#6d4a3a', 'wood')); slab([(-.4, 0), (.4, 0), (.4, .5), (.26, .75), (0, .84), (-.26, .75), (-.4, .5)], .06, (-.42, y0 - .08, 0), mat('#ff7a2a', 'clay', glow=1.3, lit=7, col2='#ffd060'))
    window(.72, y0 - .02, .5, .42, .38, frame='#6d4a3a'); sign(.72, y0 - .1, 1.0, .5, .34, '#3a3e50', kind='hammer'); anvil(.35, y0 - .36); p = chimney(.75, y - .3, 1.55, .75, mat('#8f8a92', 'stone'), .3); point('smoke', p, big=1); point('light', (-.42, y0 - .5, 0), r=2.6, c='fire')
def anvil(x, y): 
    m = mat('#4a4f62', 'metal'); cyl(.12, .18, (x, y, 0), mat('#8a5a3c', 'wood')); box(.13, .12, .08, (x, y, .18), m, r=.02); box(.36, .15, .08, (x, y, .25), m, r=.03)
def workshop():
    y0 = F(); w, d, h = 2.5, 1.7, 1.2; y = y0 + d / 2; R = random.Random(5); cs = ['#a98360', '#96704f', '#b8926c', '#8a6a52']; box(w - .1, d, h, (0, y, 0), mat('#5a4436', 'wood'), r=.03)
    for i in range(13): x = -w / 2 + (i + .5) * w / 13; box(w / 13 - .015, d + .06, h - R.uniform(0, .05), (x, y, 0), mat(cs[i % 4], 'wood'), r=.02, rot=(0, R.uniform(-1.2, 1.2), 0))
    roof(w, d, h, .72, mat('#6f8f8a', 'rust'), at=(0, y), tw=.42, step=.34, thick=.03, wob=.03, seed=5, back=False); box(.62, .4, .04, (-.4, y0 + .2, 1.52), mat('#c8703f', 'rust'), r=.01, rot=(42, 0, 8))
    door(.5, y0 - .04, 0, .62, .82, '#4f7f9a', '#6d4a3a', arch=False, window_=False, lamp=False); window(-.55, y0 - .05, .45, .46, .4, frame='#6d4a3a'); e = sign(.5, y0 - .1, 1.0, .5, .3, '#e8dcc0', kind='rocket'); ivy([(-1.2, y0, .1), (-1.15, y0, 1.1), (-.6, y0 - .1, 1.45), (-.1, y0 - .05, 1.6)], seed=4, spread=.16); ivy([(1.2, y0, .1), (1.2, y0, 1.0)], seed=8); point('light', (0, y0 - .5, 0), r=1.4, c='win')
def pub():
    y = house(2.6, 1.75, 1.55, '#fff0d2', '#7b4a86', .85, beams='#6d4433', dr=dict(x=-.35, col='#2f6f73', w=.5, frame='#6d4433'), wins=[dict(x=.68, w=.52, h=.36, z=.36, frame='#6d4433'), dict(x=.68, w=.44, h=.34, z=1.04, frame='#6d4433'), dict(x=-.35, w=.44, h=.34, z=1.04, frame='#6d4433')], chim=(.8, -.25, .55), seed=25, brick=False)
    tube([(-1.22, y, 1.36), (-1.22, y - .42, 1.4)], .025, mat('#3d3a45', 'metal')); e = empty((-1.12, y - .36, .83)); box(.5, .06, .5, (0, 0, 0), mat('#2f5f8a', 'paint'), r=.05, parent=e); emblem('anchor', (-.09, -.045, .23), .15, '#ffe2a0', e); emblem('rocket', (.12, -.05, .25), .14, '#ffffff', e); barrel(1.12, y - .32); point('light', (-1.1, y - .5, 0), r=1.6, c='win')
def barrel(x, y, h=.42, r=.17, c='#b9783f', z=0, rot=(0, 0, 0)):
    e = empty((x, y, z), rot=rot); lathe([(r * .8, 0), (r * .95, h * .25), (r, h * .5), (r * .95, h * .75), (r * .8, h), (r * .72, h), (r * .7, h - .03), (0, h - .03)], m=mat(c, 'wood'), parent=e, n=24)
    for t in (.17, .5, .83): cyl(r * (1.01 if t == .5 else .93), .035, (0, 0, h * t - .017), mat('#5a5f70', 'metal'), parent=e, r=.008)
    return e
def school():
    y = house(2.7, 1.75, 1.35, '#ffe2b0', '#4a7fb5', .85, dr=dict(x=0, col='#e2543f', w=.56, h=.78), wins=[dict(x=-.88, w=.46, h=.5, z=.42), dict(x=.88, w=.46, h=.5, z=.42)], seed=26, brick=False); yy = y + .5
    box(.52, .5, .62, (0, yy, 1.75), mat(WHITE, 'paint'), r=.04); slab(disc_pts(.13, 20), .04, (0, yy - .26, 2.12), mat('#4a3a35', 'clay'), r=.005); lathe([(.09, -.08), (.075, 0), (.04, .07), (0, .09)], (0, yy - .3, 2.1), mat('#ffc93a', 'gold')); roof(.52, .5, 2.36, .42, mat('#4a7fb5', 'tile'), at=(0, yy), hip=.22, over=.07, tw=.13, step=.13, thick=.035); ball(.04, (0, yy, 2.86), mat('#ffc93a', 'gold'))
    for x, c in ((-.98, '#e2543f'), (-.78, '#ffd34d'), (.8, '#5fa6cf'), (1.0, '#e2543f')): slab([(-.05, 0), (.05, 0), (.045, .12), (0, .2), (-.045, .12)], .01, (x, y - .07, .5), mat(c, 'paint'), r=.003)
    bush_row(-.9, y - .16, 3); bush_row(.9, y - .16, 3)
def spaceclub():
    y0 = F(); y = y0 + 1.05; m = mat('#f3ead8', 'plaster'); cyl(1.12, .16, (0, y, 0), mat('#a79f94', 'stone')); lathe([(1.08, .1), (1.04, 1.3), (1.1, 1.34), (1.1, 1.42), (1.0, 1.44), (0, 1.44)], (0, y, 0), m)
    cyl(1.14, .1, (0, y, 1.34), mat('#3f8f8a', 'paint')); dm = mat('#4fa9a4', 'paint', col2='#3a8683'); ball(1.0, (0, y, 1.42), dm, rz=.92)
    for k in range(9): a = math.pi * k / 8 + math.pi; tube([(1.01 * math.cos(a) * math.cos(t), y + 1.01 * math.sin(a) * math.cos(t), 1.42 + .93 * math.sin(t)) for t in (0, .4, .8, 1.2, 1.5)], .018, mat('#7fd0c8', 'paint'))
    e = empty((.28, y - .5, 1.95), rot=(48, 0, 22)); cyl(.17, .55, (0, 0, .0), mat('#fdf6ea', 'paint'), parent=e); cyl(.2, .1, (0, 0, .5), mat('#ff7d4d', 'paint'), parent=e); cyl(.15, .02, (0, 0, .6), mat('#2d3a5c', 'glass', lit=3), parent=e, r=.004)
    door(-.05, y0 + .02, .05, .48, .76, '#ff7d4d'); [window(sx * .62, y0 + .2, .52, .34, .34, arch=True, rot=sx * 34) for sx in (-1, 1)]; sign(-.05, y0 - .12, 1.02, .8, .3, '#2d3a5c', label='CLUB', size=.24); emblem('star', (-.95, y0 + .30, 1.2), .15, '#ffd34d')
    dish_(1.18, y0 + .1, .62); point('light', (0, y0 - .4, 0), r=2, c='win')
def dish_(x, y, s=1, z=0):
    g = mat('#e8edf4', 'paint'); st = mat('#7c859a', 'metal'); cyl(.05 * s, .75 * s, (x, y, z), st, r=.01); cyl(.16 * s, .06 * s, (x, y, z), st, r=.015); e = empty((x, y, z + .82 * s), rot=(52, 0, -28)); lathe([(0, 0), (.2 * s, .03 * s), (.36 * s, .12 * s), (.44 * s, .22 * s), (.41 * s, .22 * s), (.33 * s, .135 * s), (.18 * s, .05 * s), (0, .025 * s)], m=g, parent=e)
    for k in range(3): a = k * 2.094; tube([(.33 * s * math.cos(a), .33 * s * math.sin(a), .13 * s), (0, 0, .42 * s)], .012 * s, st, parent=e)
    ball(.055 * s, (0, 0, .42 * s), mat('#ff5d4d', 'glass', glow=.5, lit=8), parent=e, sub=3)
def barn():
    y0 = F(); w, d, h = 2.7, 1.8, 1.15; y = y0 + d / 2; red = mat('#cc4a3c', 'wood'); wh = mat(WHITE, 'paint'); stone_base(w, d, y)
    for i in range(14): box(w / 14 - .01, d, h, (-w / 2 + (i + .5) * w / 14, y, .08), red, r=.015)
    gp = [(-w / 2, h), (w / 2, h), (w / 2 * .72, h + .62), (0, h + 1.0), (-w / 2 * .72, h + .62)]; slab(gp, .1, (0, y0 + .05, 0), red, r=.01); rm = mat('#6b6f86', 'tile'); tl = None
    for sx in (-1, 1):
        for (x0, z0), (x1, z1) in (((w / 2 + .16, h - .08), (w / 2 * .72, h + .62)), ((w / 2 * .72 + .03, h + .62), (0, h + 1.03))):
            L = math.hypot(x1 - x0, z1 - z0); a = math.degrees(math.atan2(z1 - z0, x0 - x1)); n = 9
            for i in range(n): yy = y0 - .2 + (i + .5) * (d + .35) / n; [box(L / 2 + .05, (d + .35) / n - .012, .05, (sx * (x0 + (x1 - x0) * t), yy, z0 + (z1 - z0) * t), rm, r=.018, rot=(0, sx * a, 0)) for t in (.27, .75)]
            box(L + .06, .08, .1, (sx * (x0 + x1) / 2, y0 - .22, (z0 + z1) / 2 - .05), wh, r=.02, rot=(0, sx * a, 0))
    box(1.24, .08, .98, (0, y0 - .03, .04), wh, r=.02); [box(.54, .06, .86, (sx * .29, y0 - .075, .06), mat('#b83e34', 'wood'), r=.015) for sx in (-1, 1)]
    for sx in (-1, 1): [box(1.0, .03, .07, (sx * .29, y0 - .115, .48), wh, r=.01, rot=(0, r_, 0)) if False else box(.95, .03, .07, (sx * .29, y0 - .115, .46), wh, r=.01, rot=(0, r_, 0)) for r_ in (57, -57)]
    window(0, y0 - .02, h + .3, .44, .36, frame=WHITE, sill=False, glass='#ffcf80'); [ball(.12, (dx, y0 - .06, h + .32), mat('#e8bf52', 'thatch'), rz=.07, sub=3, lump=.2) for dx in (-.12, .1)]; point('light', (0, y0 - .5, 0), r=1.8, c='win')
def hall():
    y0 = F(.1); w, d, h = 3.6, 2.4, 1.75; y = y0 + .55 + d / 2; m = mat('#f6ead0', 'stone'); st = mat('#d9cdb4', 'stone'); y1 = y0 + .55; bl = mat('#3f6fa5', 'tile')
    for i in range(3): box(w * (.74 - i * .05), .9 - i * .16, .09, (0, y0 + .38 + i * .06, i * .09), st, r=.025)
    stone_base(w, d, y, h=.24, col='#b9ad9c'); box(w, d, h, (0, y, .1), m, r=.05); roof(w, d, h + .1, .85, bl, at=(0, y), hip=.5, seed=4, over=.16)
    for x in (-1.42, 1.42): window(x, y1 - .012, .55, .42, .62, arch=True); 
    # The portico
    for x in (-.98, -.36, .36, .98): lathe([(.13, 0), (.13, .05), (.095, .08), (.085, .7), (.08, 1.18), (.13, 1.25), (.13, 1.3)], (x, y0 + .14, .27), mat('#fffaf0', 'stone'), n=24)
    box(2.4, .62, .16, (0, y0 + .32, 1.57), mat('#fffaf0', 'stone'), r=.03); gable(2.4, 1.73, .56, y0 + .06, mat('#fffaf0', 'stone'), .1); roof(2.4, .75, 1.73, .56, bl, at=(0, y0 + .42), axis='y', over=.1, kick=.02, seed=3); emblem('star', (0, y0 - .0, 1.93), .15, '#ffc93a')
    door(0, y1 - .02, .24, .62, .95, '#8a4a35', '#fffaf0', lamp=False, step=False); [ball(.06, (sx * .62, y0 + .0, 1.42), mat('#ffe2a0', 'glass', glow=.5, lit=15), sub=3) for sx in (-1, 1)]
    # The clock tower
    ty = y + .1; box(.86, .86, 1.1, (0, ty, 2.35), m, r=.05); box(.98, .98, .1, (0, ty, 3.4), st, r=.03); slab(disc_pts(.29, 32), .06, (0, ty - .45, 2.98), mat('#fffaf0', 'paint', lit=2.5), r=.02); 
    bpy.ops.mesh.primitive_torus_add(major_radius=.3, minor_radius=.035, location=(0, ty - .46, 2.98), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; smooth(o.data); o.data.materials.append(mat('#ffc93a', 'gold'))
    tube([(0, ty - .5, 2.98), (0, ty - .5, 3.17)], .018, mat('#3a3440', 'clay')); tube([(0, ty - .5, 2.98), (.12, ty - .5, 2.92)], .018, mat('#3a3440', 'clay')); roof(.86, .86, 3.48, .8, bl, at=(0, ty), hip=.40, over=.1, tw=.17, step=.16, thick=.04); tube([(0, ty, 4.2), (0, ty, 4.62)], .018, mat('#ffc93a', 'gold')); slab([(0, 0), (.34, -.09), (0, -.19)][::-1], .02, (.01, ty, 4.6), mat('#e2543f', 'cloth'), r=.004)
    for sx in (-1, 1): slab([(-.13, 0), (0, .1), (.13, 0), (.13, .75), (-.13, .75)], .025, (sx * 1.42 + sx * .33 * 0, y1 - .1, 1.22) if False else (sx * .84 * 0 + sx * 1.0, y1 - .03, .72), mat('#d8483e' if sx < 0 else '#3f6fa5', 'cloth'), r=.006)
    point('light', (0, y0 - .4, 0), r=3, c='win')
def lighthouse():
    y = F() + .8; n = 10; R0, R1 = .62, .40; H_ = 3.6
    cyl(.84, .24, (0, y, 0), mat('#a79f94', 'stone'), r2=.76, r=.05)
    for i in range(n): z0, z1 = .2 + H_ * i / n, .2 + H_ * (i + 1) / n; f = lambda z: R0 + (R1 - R0) * (z - .2) / H_; lathe([(0, z0), (f(z0), z0), (f(z1), z1), (0, z1)], (0, y, 0), mat('#e0483e' if (i // 2) % 2 == 0 else '#fffaf0', 'paint'))
    zt = .2 + H_; cyl(.56, .09, (0, y, zt), mat('#3a4258', 'paint')); cyl(.28, .5, (0, y, zt + .08), mat('#fff1b8', 'glass', glow=1.1, lit=16), r=.02)
    for k in range(8): a = k * math.pi / 4; tube([(.3 * math.cos(a), y + .3 * math.sin(a), zt + .08), (.3 * math.cos(a), y + .3 * math.sin(a), zt + .6)], .018, mat('#3a4258', 'metal')); tube([(.52 * math.cos(a), y + .52 * math.sin(a), zt + .08), (.52 * math.cos(a), y + .52 * math.sin(a), zt + .28)], .016, mat('#fffaf0', 'paint'))
    tube([(.52 * math.cos(a), y + .52 * math.sin(a), zt + .28) for a in [k * math.pi / 8 for k in range(16)]], .018, mat('#fffaf0', 'paint'), cyclic=True); lathe([(.4, 0), (.38, .06), (.2, .26), (.06, .36), (0, .38)], (0, y, zt + .56), mat('#e0483e', 'paint')); ball(.06, (0, y, zt + .97), mat('#ffc93a', 'gold'))
    door(0, y - .66, .12, .38, .62, '#3f78b0', lamp=False); window(.05, y - .52, 1.5, .2, .26, arch=True, sill=False); window(-.05, y - .47, 2.6, .18, .24, arch=True, sill=False); N.boulder(.24, (.8, y - .62, .1), mat('#a79f94', 'stone'), 3); N.boulder(.17, (-.82, y - .55, .07), mat('#a79f94', 'stone'), 4); point('beam', (0, y, zt + .33)); point('light', (0, y - 1, 0), r=2, c='win')
def arch():
    y = 0; st = mat('#c9bda8', 'stone'); R = random.Random(2)
    for sx in (-1, 1):
        x = sx * 2.02; box(.72, .62, 1.72, (x, y, 0), mat('#a99e8c', 'stone'), r=.05)
        for j in range(8): o = .5 * (j % 2); [box(.35, .68, .195, (x + sx * 0 + (k - .5) * .36, y, .02 + j * .215), st, r=.035, rot=(0, 0, R.uniform(-1.5, 1.5))) for k in (0, 1)] if j % 2 else box(.76, .68, .195, (x, y, .02 + j * .215), st, r=.035)
        lathe([(.12, 0), (.1, .05), (.16, .16), (.13, .27), (0, .33)], (x, y, 1.96), st); box(.86, .78, .1, (x, y, 1.74), st, r=.03); box(.6, .6, .12, (x, y, 1.84), st, r=.03)
        ball(.07, (sx * 1.52, y - .36, 1.3), mat('#ffe2a0', 'glass', glow=.5, lit=18), rz=.09, sub=3); cyl(.07, .04, (sx * 1.52, y - .36, 1.38), mat('#3d3a45', 'metal'), r2=.02, r=.005); tube([(sx * 1.66, y - .3, 1.5), (sx * 1.52, y - .36, 1.52), (sx * 1.52, y - .36, 1.42)], .015, mat('#3d3a45', 'metal')); point('light', (sx * 1.52, y - .4, 0), r=1.7, c='lamp')
    # The curve itself: two smooth rings of stone, with a keystone
    def ring(ro, ri, ho, hi, t, m_, yy=0): k = [math.pi * q / 40 for q in range(41)]; slab([(ro * math.cos(a), 1.46 + ho * math.sin(a)) for a in k] + [(ri * math.cos(a), 1.46 + hi * math.sin(a)) for a in k[::-1]], t, (0, yy, 0), m_, r=.035)
    ring(2.02, 1.62, .98, .56, .56, st); ring(2.10, 1.98, 1.08, .94, .66, mat('#ddd2be', 'stone'))
    for q in range(1, 14):                     # fine joints, all pointing to the middle
        a = math.pi * q / 14; tube([(1.66 * math.cos(a), y - .285, 1.46 + .60 * math.sin(a)), (1.97 * math.cos(a), y - .285, 1.46 + .93 * math.sin(a))], .010, mat('#8d8170', 'stone'))
    slab([(-.17, 1.98), (.17, 1.98), (.25, 2.68), (-.25, 2.68)], .74, (0, 0, 0), mat('#ddd2be', 'stone'), r=.04)
    box(1.9, .1, .42, (0, y - .36, 1.62), mat('#3f6fa5', 'paint'), r=.06); box(1.98, .06, .5, (0, y - .33, 1.58), mat('#ffc93a', 'gold'), r=.07); text('MARKET', .32, (0, y - .43, 1.83), mat('#fffaf0', 'paint')); rose_top()
def rose_top(): ivy([(-2.3, -.32, .1), (-2.25, -.32, 1.2), (-1.9, -.35, 1.85)], fl='#ffffff', seed=31, spread=.1); ivy([(2.3, -.32, .3), (2.2, -.32, 1.5)], fl='#ff8fb0', seed=33, spread=.1)

for n, f in dict(h_rose=rose_cottage, h_seaview=seaview, h_no4=number4, h_no6=number6, h_no8=number8, h_no7=number7, h_no9=number9, h_ned=ned, h_keeper=keeper, h_harbour=harbourmaster, h_netloft=netloft,
                 h_tearoom=tearoom, h_bakery=bakery, h_post=post, h_store=store, h_forge=forge, h_workshop=workshop, h_pub=pub, h_school=school, h_club=spaceclub, h_barn=barn, h_hall=hall, h_lighthouse=lighthouse, h_arch=arch).items(): add(n, 'hartley', f)

# ---------------------------------------------------------------- street furniture
def lamp():
    i = mat('#3b4258', 'metal'); lathe([(.13, 0), (.12, .06), (.07, .1), (.05, .2), (.032, .3), (.03, 1.25), (.045, 1.28), (.03, 1.31)], m=i, n=20); lathe([(.05, 1.3), (.1, 1.36), (.135, 1.6), (.12, 1.61)], m=mat('#ffe6ad', 'glass', glow=.55, lit=20), n=20)
    [tube([(.105 * math.cos(a), .105 * math.sin(a), 1.35), (.137 * math.cos(a), .137 * math.sin(a), 1.62)], .012, i) for a in [k * math.pi / 3 for k in range(6)]]; lathe([(.18, 1.6), (.17, 1.63), (.08, 1.72), (.03, 1.78), (0, 1.8)], m=i, n=20); ball(.03, (0, 0, 1.81), mat('#ffc93a', 'gold'), sub=3); tube([(-.14, 0, 1.18), (.14, 0, 1.18)], .015, i); point('light', (0, -.1, 0), r=2.7, c='lamp')
def bench(c='#c98b4a', leg='#3b4258'):
    w = mat(c, 'wood'); l = mat(leg, 'metal')
    for k in range(3): box(1.6, .13, .05, (0, -.16 + k * .15, .33), w, r=.02)
    for k in range(2): box(1.6, .05, .13, (0, .24 + k * .02, .48 + k * .16), w, r=.02, rot=(-8, 0, 0))
    for sx in (-1, 1): tube([(sx * .66, -.2, 0), (sx * .66, -.17, .33)], .032, l); tube([(sx * .66, .22, 0), (sx * .66, .2, .35), (sx * .66, .28, .78)], .032, l); tube([(sx * .74, .24, .52), (sx * .74, .0, .54), (sx * .74, -.18, .5), (sx * .74, -.18, .34)], .024, l)
def crate(): e = crate_(-.02, .02, .5); box(.5, .5, .04, (-.02, .02, .43), mat('#d09a5a', 'wood'), r=.015); 
def crates_open(): crate_(0, 0, .5, '#ff8a4a')
def barrels(): barrel(-.95, .05, .55, .24); barrel(-.2, -.08, .52, .23, '#a5673c'); barrel(.95, 0, .24 * 2.2, .24); b = barrel(.42, .1, .5, .22, '#c98b4a'); [ball(.07, (.95 + dx, dy, .55), mat('#e2543f', 'clay'), sub=3) for dx, dy in ((-.08, -.06), (.07, -.05), (0, .08), (0, -.1))]
def well(roofc='#e0603f'):
    st = mat('#b3a99a', 'stone'); R = random.Random(1)
    for j in range(3):
        for i in range(14): a = 2 * math.pi * (i + .5 * (j % 2)) / 14; box(.25, .15, .155, (.55 * math.cos(a), .55 * math.sin(a), j * .155), st, r=.04, rot=(0, 0, math.degrees(a) + 90))
    cyl(.47, .05, (0, 0, .2), mat('#3f9fc4', 'glass'), r=.01); w = mat('#8a5a3c', 'wood'); [box(.09, .09, 1.22, (sx * .56, 0, 0), w, r=.02) for sx in (-1, 1)]; roof(1.3, .62, 1.18, .42, mat(roofc, 'tile'), over=.12, tw=.18, step=.16, seed=2); tube([(-.56, 0, .92), (.56, 0, .92)], .035, w); tube([(.05, 0, .9), (.05, -.02, .62)], .012, mat('#e8d9b0', 'cloth')); cyl(.09, .15, (.05, -.02, .48), mat('#c98b4a', 'wood'), r2=.11, r=.012)
def fountain(st='#d8cfc0', water='#6fd3ea', tip='#ffc93a', glow=0):
    s = mat(st, 'stone'); W = mat(water, 'glass', glow=glow, lit=glow * 2); lathe([(.98, 0), (1.0, .1), (.93, .16), (.95, .3), (1.0, .36), (.96, .4), (.84, .4), (.82, .2), (0, .2)], m=s, n=48); 
    lathe([(.16, .2), (.1, .3), (.09, .62), (.2, .7), (.4, .78), (.42, .84), (.36, .84), (.2, .76), (0, .76)], m=s); lathe([(.07, .76), (.06, 1.0), (.14, 1.06), (.16, 1.1), (0, 1.1)], m=s); ball(.075, (0, 0, 1.17), mat(tip, 'gold'), sub=3)
    pool = ball(.83, (0, 0, .30), W, rz=.02, sub=4); cyl(.36, .02, (0, 0, .80), W, r=.005); drops = []
    for i in range(10): 
        a = 2 * math.pi * i / 10
        for k in range(5): drops.append((ball(.034, (0, 0, 0), W, sub=2), a, k / 5, 0))
    for i in range(6):
        a = 2 * math.pi * i / 6 + .3
        for k in range(3): drops.append((ball(.026, (0, 0, 0), W, sub=2), a, k / 3, 1))
    rip = [cyl(.12, .012, (0, 0, .315), mat('#e8fbff', 'glass'), r=.003, n=24) for _ in range(5)]
    def pose(f):
        for o, a, k, up in drops:
            t = (k + f / 6 / (5 if not up else 3) * 1.0) % 1.0
            if up: r = .02 + .3 * t; z = 1.12 + .34 * t - .62 * t * t
            else: r = .42 + .24 * t; z = .84 + .05 * t - .56 * t * t
            o.location = (r * math.cos(a), r * math.sin(a), z)
        for i, o in enumerate(rip): t = (f / 6 + i / 5) % 1; a = i * 1.26; o.location = (.62 * math.cos(a), .62 * math.sin(a), .316); s = .3 + t * 1.1; o.scale = (s, s, 1 if t < .8 else .1)
    pose(0); return pose
def signpost(c='#d9a15c'):
    w = mat('#8a5a3c', 'wood'); box(.1, .1, .95, m=w, r=.025); e = empty((.02, -.07, .52), rot=(0, -3, 0)); slab([(-.42, 0), (.36, 0), (.48, .17), (.36, .34), (-.42, .34)], .07, m=mat(c, 'wood'), r=.03, parent=e)
    for i, l in enumerate((.5, .6, .36)): box(l, .02, .035, (-.06 - (.6 - l) / 2, -.045, .245 - i * .085), mat('#7a4a2f', 'wood'), r=.008, parent=e)
    leafy((-.1, -.1, .05), .1, mat('#69b448', 'leaf'), 22, .07, seed=2, size=.6)
def telescope():
    w = mat('#8a5a3c', 'wood'); [tube([(0, 0, .72), (.26 * math.cos(a), .26 * math.sin(a), 0)], .028, w) for a in (-2.4, -.7, 1.57)]; e = empty((0, 0, .78), rot=(-38, 0, 35)); [cyl(r, h, (0, 0, z), mat(c, k), parent=e, r=.012) for r, h, z, c, k in ((.06, .3, -.3, '#ffc93a', 'gold'), (.08, .3, -.05, '#3f78b0', 'paint'), (.1, .3, .22, '#3f78b0', 'paint'), (.12, .07, .48, '#ffc93a', 'gold'))]; cyl(.09, .01, (0, 0, .55), mat('#8fd0f0', 'glass'), parent=e, r=.002)
def scarecrow():
    w = mat('#8a5a3c', 'wood'); box(.07, .07, 1.2, m=w, r=.015); tube([(-.46, 0, .74), (.46, 0, .76)], .032, w); bl = mat('#4f7fc0', 'cloth'); lathe([(.2, .38), (.22, .45), (.18, .72), (.11, .84), (0, .85)], m=bl, sq=.75); [tube([(sx * .12, 0, .76), (sx * .4, 0, .75)], .075, bl, taper=1.1) for sx in (-1, 1)]; st = mat('#e8bf52', 'thatch'); R = random.Random(3)
    for sx in (-1, 1): [blade((sx * .43, R.uniform(-.05, .05), .75 + R.uniform(-.04, .04)), R.uniform(-.1, .06), sx * R.uniform(.08, .18), st, .012) for _ in range(9)]
    [blade((R.uniform(-.15, .15), -.05, .42), -.18, R.uniform(-.06, .06), st, .014) for _ in range(9)]; box(.1, .02, .1, (-.05, -.18, .5), mat('#ffd34d', 'cloth'), r=.01, rot=(0, 8, 0)); ball(.21, (0, 0, 1.03), mat('#f0dcb0', 'cloth'), rz=.2)
    [ball(.028, (sx * .075, -.19, 1.03), mat('#2c2230', 'clay'), sub=2) for sx in (-1, 1)]; tube([(-.08, -.19, .95), (0, -.205, .925), (.08, -.19, .95)], .01, mat('#8a3f38', 'clay')); h = mat('#8a5a3c', 'clay'); ball(.225, (0, .02, 1.08), h, rz=.2, cut=.02); [cyl(.075, .05, (sx * .085, -.19, 1.13), mat('#ffc93a', 'gold'), rot=(80, 0, 0), r=.01) for sx in (-1, 1)]; [cyl(.058, .06, (sx * .085, -.2, 1.13), mat('#8fd0f0', 'glass'), rot=(80, 0, 0), r=.01) for sx in (-1, 1)]
def chest(open_=False, c='#b9703f', band='#ffc93a'):
    w = mat(c, 'wood'); g = mat(band, 'gold'); box(.66, .46, .3, m=w, r=.04); [box(.08, .49, .31, (sx * .24, 0, 0), g, r=.015) for sx in (-1, 1)]
    e = empty((0, .22, .3), rot=(-78 if open_ else 0, 0, 0))
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=.235, radius2=.235, depth=.66)
    for v in bm.verts:
        if v.co.x < 0: v.co.x = 0
    o = _finish(bm, 'lid', (0, -.22, 0), w, (0, -90, 0), e, .03); [cyl(.245, .08, (sx * .24 - .04, -.22, -.0), g, rot=(0, 90, 0), parent=e, r=.012) for sx in (-1, 1)] if not open_ else None
    if not open_: box(.13, .05, .14, (0, -.245, .22), g, r=.02); ball(.022, (0, -.275, .28), mat('#3a2a2a', 'clay'), sub=2)
    else: box(.56, .36, .02, (0, 0, .29), mat('#4a2f22', 'clay'), r=.005); [ball(.045, (x, y, .32), mat(cc, 'crystal', glow=.3), sub=2) for x, y, cc in ((-.15, -.05, '#6fd8ff'), (.08, .02, '#ffd34d'), (.2, -.08, '#ff8fb0'))]
def nets():
    w = mat('#8a5a3c', 'wood'); [box(.1, .1, 1.15, (sx * .86, 0, 0), w, r=.025) for sx in (-1, 1)]; tube([(-.95, 0, 1.05), (.95, 0, 1.05)], .045, w); net_drape(0, -.05, 1.03, 1.6, .8, 9); [ball(.07, (x, -.1, z), mat(c, 'paint'), sub=3) for x, z, c in ((-.55, .42, '#ff7a3d'), (-.1, .3, '#ffd34d'), (.4, .4, '#ff7a3d'), (.68, .62, '#4fa8d0'))]
def moor(): w = mat('#8a5a3c', 'wood'); cyl(.13, .62, m=w, r=.03); cyl(.135, .06, (0, 0, .58), mat('#fdf6ea', 'paint'), r=.02); [cyl(.15, .045, (0, 0, .26 + i * .05), mat('#e8d9b0', 'cloth'), r=.02) for i in range(3)]
def boat(hull='#3f86c4', trim='#fdf6ea', cabin='#fff3da'):
    n = 26; prof = [(0, .02), (.14, .0), (.25, .1), (.33, .28), (.36, .42)]; bm = bmesh.new(); rings = []
    for i in range(n + 1):
        t = i / n; x = -1.35 + 2.7 * t; w = math.sin(math.pi * min(1, .12 + t * .88 if t < .5 else 1.0 - .0)) if t < .5 else max(.02, (1 - ((t - .5) / .5) ** 2.6)); w = max(.55, min(1, .55 + t * 1.2)) if t < .5 else w; lift = .22 * max(0, (t - .55) / .45) ** 2 + .05 * (1 - t) ** 3
        rings.append([bm.verts.new((x, sy * py * w * 1.25, pz + lift)) for sy, (py, pz) in [(-1, p) for p in prof[::-1]] + [(1, p) for p in prof[1:]]])
    for a, b in zip(rings, rings[1:]):
        for j in range(len(a) - 1): bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bm.faces.new(rings[0]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('hull'); bm.to_mesh(me); bm.free(); smooth(me); o = link(me, 'hull', (0, 0, .02), mat(hull, 'paint')); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05
    for sy in (-1, 1): tube([(-1.35, sy * .25, .50), (-.8, sy * .37, .47), (0, sy * .45, .45), (.7, sy * .37, .5), (1.15, sy * .19, .6), (1.36, 0, .69)], .04, mat(trim, 'paint'))
    box(2.0, .62, .04, (-.2, 0, .27), mat('#c98b4a', 'wood'), r=.01); box(.72, .5, .46, (.05, 0, .3), mat(cabin, 'paint'), r=.06); box(.86, .62, .07, (.05, 0, .74), mat('#e2543f', 'paint'), r=.03); [cyl(.09, .03, (x, -.25, .55), mat(trim, 'paint'), rot=(90, 0, 0), r=.01) for x in (-.14, .2)]; [cyl(.065, .04, (x, -.255, .55), mat('#7fc4e4', 'glass', lit=5), rot=(90, 0, 0), r=.01) for x in (-.14, .2)]
    tube([(-.5, 0, .3), (-.5, 0, 1.4)], .03, mat('#8a5a3c', 'wood')); slab([(0, 0), (.42, .1), (0, .26)][::1], .02, (-.48, 0, 1.12), mat('#ffd34d', 'cloth'), r=.004); ring_buoy(.72, -.40, .42, .09); barrel(-.95, .02, .26, .12, z=.3)
def shack():
    y0 = -.35; w = mat('#c09468', 'wood'); [box(.19, .8, .95, (-.78 + i * .195, .05, 0), w, r=.015, rot=(0, (i % 3 - 1) * .8, 0)) for i in range(9)]; roof(1.7, .85, .92, .42, mat('#5f8fae', 'tile'), at=(0, .05), over=.12, tw=.2, step=.18, seed=8); door(-.3, y0 - .01, 0, .42, .66, '#7a4a2f', '#8a5a3c', arch=False, lamp=False, step=False, window_=False); window(.42, y0 - .01, .4, .3, .28, frame='#8a5a3c'); cyl(.05, .5, (.95, -.3, 0), mat('#a5673c', 'wood')); [box(.2, .04, .15, (.95 + sx * .0, -.36, .42), mat('#8f97a8', 'metal'), r=.02) for sx in (0,)]
def fence(v=False, top=.98):
    w = mat('#fbf3e4', 'paint'); 
    if not v:
        for z in (.2, .42): box(1.04, .05, .085, (0, .0, z), w, r=.018)
        for x in (-.375, -.125, .125, .375): slab([(-.055, 0), (.055, 0), (.055, .55), (0, .64), (-.055, .55)], .05, (x, -.045, 0), w, r=.016)
    else:
        # Seen end on, a picket fence is only posts: a solid lower board and close pickets make it read as one line.
        # It runs on up to the fence along the next row, so corners meet
        a, b = -.5 * D, top * D; n = 7 if top > .5 else 3; box(.05, b - a, .36, (0, (a + b) / 2, .06), w, r=.015); box(.11, b - a, .07, (0, (a + b) / 2, .40), w, r=.02)
        for k in range(n): box(.13, .10, .52 + .08 * (k % 3 == 0), (0, a + .1 + k * (b - a - .2) / (n - 1), 0), w, r=.03)
def hedge(): 
    m = mat('#4f9a45', 'leaf', sss=.08); box(1.0, .55, .5, (0, 0, 0), m, r=.12); me = _leaf(.075, .11, .02); R = random.Random(2)
    for i in range(190):
        f = R.random(); x = R.uniform(-.5, .5)
        if f < .5: p = (x, -.28, R.uniform(.04, .5)); r_ = (1.9 + R.uniform(-.3, .3), R.uniform(-.5, .5), math.pi + R.uniform(-.5, .5)); 
        else: p = (x, R.uniform(-.28, .28), .52); r_ = (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 6.3))
        o = link(me, 'leaf', p, m); o.rotation_euler = r_
def campfire(f=0):
    st = mat('#9a939c', 'stone'); [N.boulder(.13, (.42 * math.cos(a), .42 * math.sin(a), .06), st, i) for i, a in enumerate([k * math.pi / 4.5 for k in range(9)])]; w = mat('#7a4a2f', 'wood'); [tube([(.26 * math.cos(a), .26 * math.sin(a), .04), (-.1 * math.cos(a), -.1 * math.sin(a), .24)], .055, w) for a in (.4, 1.7, 2.9, 4.2, 5.4)]
    cyl(.24, .04, (0, 0, .02), mat('#ff6a2a', 'clay', glow=2, lit=6), r=.01); fl = [(lathe([(r * .55, 0), (r, h * .28), (r * .62, h * .62), (0, h)], (x, y, .1), mat(c, 'clay', glow=g, lit=g * 1.6), n=20), i) for i, (x, y, r, h, c, g) in enumerate([(0, 0, .17, .62, '#ff7a1e', 1.6), (-.1, -.04, .11, .42, '#ff9a2e', 1.8), (.1, -.05, .11, .46, '#ff9a2e', 1.8), (0, -.09, .085, .36, '#ffd860', 2.6)])]
    point('light', (0, -.1, 0), r=3.2, c='fire')
    def pose(f):
        for o, i in fl: t = 2 * math.pi * f / 6 + i * 1.7; o.scale = (1 + .1 * math.sin(t * 1), 1 + .1 * math.sin(t), 1 + .22 * math.sin(t + 1)); o.rotation_euler = (.06 * math.sin(t), .13 * math.cos(t), 0)
    pose(0); return pose
def potplant(): lathe([(.15, 0), (.21, .26), (.235, .27), (.235, .33), (.18, .33), (.17, .27)], m=mat('#d9784f', 'clay')); m = mat('#56a545', 'leaf', sss=.1); [ball(.2, (math.cos(a) * .14, math.sin(a) * .14, .48 + .1 * (i % 3)), m, ry=.085, rz=.025, rot=(0, -48 + 12 * (i % 3), math.degrees(a)), sub=3) for i, a in enumerate([k * .9 for k in range(9)])]; [ball(.2, (math.cos(a) * .05, math.sin(a) * .05, .66), m, ry=.08, rz=.025, rot=(0, -72, math.degrees(a)), sub=3) for a in (0, 2.1, 4.2)]
def bottle(): tuft('#8ab84f', 5, .18, 4); e = empty((0, -.05, .09), rot=(0, 72, 25)); lathe([(.09, -.2), (.1, -.1), (.09, .08), (.04, .16), (.04, .26), (.05, .28)], m=mat('#7fd6b8', 'glass', alpha=.8), parent=e); cyl(.035, .07, (0, 0, .25), mat('#c98b4a', 'wood'), parent=e, r=.01); cyl(.045, .2, (0, 0, -.12), mat('#fff2cc', 'cloth'), parent=e, r=.01)
def logbook(): box(.44, .34, .09, (0, 0, 0), mat('#8f3f3a', 'cloth'), r=.02, rot=(0, 0, 14)); box(.40, .30, .06, (0, -.012, .018), mat('#fff6e0', 'cloth'), r=.008, rot=(0, 0, 14)); box(.45, .35, .025, (0, 0, .085), mat('#a54a42', 'cloth'), r=.012, rot=(0, 0, 14)); box(.17, .03, .01, (.0, -.02, .11), mat('#ffc93a', 'gold'), r=.003, rot=(0, 0, 14)); lamp_small(.32, .1)
def lamp_small(x, y): cyl(.08, .04, (x, y, 0), mat('#3b4258', 'metal')); cyl(.06, .16, (x, y, .04), mat('#ffe2a0', 'glass', glow=.6, lit=18)); cyl(.08, .05, (x, y, .2), mat('#3b4258', 'metal'), r2=.03); point('light', (x, y, 0), r=1.2, c='lamp')
def gmstone(): N.boulder(.34, (0, .02, .22), mat('#a7a2a0', 'stone'), 12, .34); text('G+M', .17, (0, -.315, .28), mat('#5f5a5e', 'clay'), rot=(72, 0, 0), t=.01); [flower((x, -.3, 0), c, h=.17, r=.055) for x, c in ((-.26, '#ff8fb0'), (.28, '#ffffff'), (.18, '#b79cff'))]

def stall(c, goods, c2='#fff6e4', frame='#a5673c'):
    """A market stall, four tiles wide: striped awning on posts over a counter heaped with goods."""
    w = mat(frame, 'wood'); W = 3.5; [box(.09, .09, 1.42 if y < 0 else 1.62, (sx * W / 2, y, 0), w, r=.02) for sx in (-1, 1) for y in (-.42, .42)]; box(W, .58, .5, (0, -.1, 0), w, r=.03); [box(.32, .03, .42, (-W / 2 + .2 + i * .345, -.40, .03), mat('#c98b4a', 'wood'), r=.012) for i in range(10)]; box(W + .1, .72, .06, (0, -.12, .5), mat('#d9a86a', 'wood'), r=.02)
    n = 14; s = (W + .3) / n
    for i in range(n):
        m = mat(c if i % 2 == 0 else c2, 'cloth'); x = -(W + .3) / 2 + (i + .5) * s; box(s, .74, .04, (x, -.17, 1.46), m, r=.012, rot=(22, 0, 0)); box(s, .5, .04, (x, .36, 1.52), m, r=.012, rot=(-26, 0, 0)); slab(disc_pts(s * .5, 14, 180, 360, .11), .03, (x, -.52, 1.33), m, r=.008)
    goods(); [ball(.055, (sx * 1.62, -.5, 1.05), mat('#ffe2a0', 'glass', glow=.5, lit=15), rz=.075, sub=3) for sx in (-1, 1)]; [tube([(sx * 1.62, -.5, 1.12), (sx * 1.62, -.48, 1.32)], .008, mat('#3d3a45', 'metal')) for sx in (-1, 1)]; point('light', (0, -.7, 0), r=2.6, c='lamp')
def tray(x, col, r=.075, n=11, w=.6, shape=1, kind='clay', z=.56, sq=1):
    box(w, .52, .07, (x, -.14, z), mat('#b9783f', 'wood'), r=.02, rot=(10, 0, 0)); R = random.Random(int(x * 10) + 7)
    for row in range(3):
        for i in range(max(2, round((w - .08) / (r * 2.05)))): k = max(2, round((w - .08) / (r * 2.05))); ball(r, (x - (w - .08) / 2 + (i + .5) * (w - .08) / k + R.uniform(-.01, .01), -.32 + row * .16, z + .09 + row * .03 + r * .3), mat(col, kind), rz=r * shape, ry=r * sq, rot=(0, 0, R.uniform(-25, 25)), sub=3)
def g_veg(): tray(-1.32, '#e8432f', .075); tray(-.66, '#8fce62', .1, shape=.85, kind='leaf'); tray(0, '#ff8a34', .07, shape=.8); tray(.66, '#7a4aa0', .08, shape=.8); tray(1.32, '#ffd34d', .075)
def g_fish():
    box(3.3, .5, .1, (0, -.14, .56), mat('#dff3fa', 'ice'), r=.03, rot=(8, 0, 0)); R = random.Random(3)
    for i in range(7): x = -1.4 + i * .47; e = empty((x, -.18, .72), rot=(8, 0, 62)); m = mat(['#8fb4cc', '#f2997a', '#9ec4d6'][i % 3], 'metal' if i % 3 != 1 else 'clay'); ball(.19, (0, 0, 0), m, ry=.085, rz=.06, parent=e, sub=3); slab([(.15, 0), (.29, -.09), (.29, .09)], .025, (0, 0, 0), m, rot=(-90, 0, 0), parent=e, r=.006); ball(.018, (-.12, -.03, .045), mat('#20202c', 'glass'), parent=e, sub=2)
    [ball(.03, (R.uniform(-1.6, 1.6), R.uniform(-.36, .06), .7), mat('#f4fcff', 'ice'), sub=1) for _ in range(30)]
def g_bread():
    for x in (-1.35, -.85): [ball(.1, (x + dx, -.2 + dy, .66 + dy * .2), mat('#d98f45', 'clay'), rz=.075, sub=3) for dx, dy in ((-.1, 0), (.1, 0), (0, .17), (0, -.12))]
    for i in range(5): tube([(-.45 + i * .11, -.38, .66), (-.45 + i * .11, .1, .74)], .05, mat('#e2a04e', 'clay'))
    cyl(.28, .2, (.62, -.14, .57), mat('#ffc94a', 'clay'), r=.04); slab([(0, 0), (.3, 0), (.3, .2), (0, .2)], .06, (.62, -.4, .58), mat('#ffe08a', 'clay'), r=.01); [rk(1.15 + dx, -.2 + dy) for dx, dy in ((-.1, 0), (.14, .02), (.36, 0), (.02, .17), (.26, .17))]
def rk(x, y): lathe([(.055, 0), (.075, .08), (.06, .2), (0, .3)], (x, y, .58), mat('#e8a850', 'clay'), n=16)
def g_flowers():
    cs = ['#ff7d9c', '#ffd34d', '#ffffff', '#b79cff', '#ff8a4a']
    for i in range(6): x = -1.42 + i * .57; cyl(.13, .22, (x, -.14, .56), mat(['#8fb4cc', '#d9784f'][i % 2], 'metal' if i % 2 == 0 else 'clay'), r2=.16, r=.015); leafy((x, -.14, .84), .15, mat('#5fa844', 'leaf'), 24, .1, seed=i, size=.6); [ball(.062, (x + .12 * math.cos(k * 1.05 + i), -.2 + .1 * math.sin(k * 1.05 + i), .93 + .02 * (k % 3)), mat(cs[i % 5], 'clay', sss=.1), sub=2, lump=.2) for k in range(7)]
def g_chips():
    for i in range(6):
        x = -1.35 + i * .33; lathe([(.03, 0), (.12, .2), (.11, .2)], (x, -.18, .57), mat('#fdf6ea', 'cloth'), n=16); [box(.028, .028, .14, (x + dx, -.18 + dy, .72), mat('#ffc94a', 'clay'), r=.006, rot=(dy * 200, dx * 200, 0)) for dx, dy in ((-.05, 0), (.05, 0), (0, .05), (0, -.05), (.02, .02))]
    box(.8, .46, .3, (1.1, -.12, .55), mat('#aab4c6', 'metal'), r=.04); [ball(.12, (.95 + i * .3, -.14, .87), mat('#e2a04e', 'clay'), ry=.08, rz=.05, sub=3) for i in range(2)]; point('smoke', (1.1, -.1, .9), small=1)

for n, f in dict(lampPost=lamp, bench=bench, crate=crate, barrels=barrels, well=well, signpost=signpost, telescope=telescope, scarecrow=scarecrow, chest=chest, chestOpen=lambda: chest(True), nets=nets, moorPost=moor, boatGus=boat, boatMabel=lambda: boat('#d8553f', '#fff6e4', '#e6f0f4'),
                 shack=shack, fence=fence, fenceV=lambda: fence(True), fenceVs=lambda: fence(True, .05), hedge=hedge, potPlant=potplant, bottle=bottle, logbook=logbook, gmStone=gmstone, dish=lambda: dish_(0, 0),
                 stall_veg=lambda: stall('#58ad5a', g_veg), stall_fish=lambda: stall('#4a90cf', g_fish), stall_bread=lambda: stall('#f0953a', g_bread), stall_flowers=lambda: stall('#e8709c', g_flowers), stall_chips=lambda: stall('#e8c23a', g_chips)).items():
    add(n, 'common' if n in ('lampPost', 'bench', 'crate', 'barrels', 'signpost', 'chest', 'chestOpen', 'dish') else 'hartley', f)
add('fountain_hartley', 'hartley', fountain, frames=6)
add('campfire', 'common', campfire, frames=6)

# ---------------------------------------------------------------- countryside
for i in range(3): add(f'tree{i}', 'hartley', [lambda: tree_round(seed=1, big=1.36), lambda: tree_round('#88c84a', '#8a5a3c', 5, '#ef4b3a', 1.3), lambda: tree_pine(seed=2)][i])
add('tree3', 'hartley', lambda: tree_round('#5fb35a', '#9a6a48', 9, None, 1.45)); add('tree4', 'hartley', lambda: tree_round('#f6a6bd', '#7a4e44', 12, None, 1.28))
add('stump', 'hartley', stump); add('bush', 'hartley', lambda: bush(seed=3)); add('bushBerry', 'hartley', lambda: bush('#4fa24e', 6, '#ff6f8a'))
add('tuft', 'hartley', lambda: tuft(seed=2)); add('tuft2', 'hartley', lambda: tuft('#7cc452', 17, .24, 5, .3)); add('sunflowers', 'hartley', sunflowers)
add('flowersA', 'hartley', lambda: flowers(['#ff8fb0', '#ffffff', '#ff8fb0'], 1)); add('flowersB', 'hartley', lambda: flowers(['#8f9cff', '#ffffff', '#c39cff'], 4)); add('flowersC', 'hartley', lambda: flowers(['#ffd34d', '#ff9a4a', '#fff3c0'], 7))
add('cabbage', 'hartley', cabbage); add('carrots', 'hartley', carrots); add('wheat', 'hartley', wheat); add('hay', 'hartley', hay)
add('rock', 'hartley', lambda: rocks(ore='#ff9a5a')); add('rockDone', 'common', rubble); add('stones', 'hartley', lambda: rocks('#a9a4a2', None, 5, '#6fbf4a')); add('crystal', 'hartley', crystals); add('crystalDone', 'hartley', lambda: rubble('#8f93a6', 4, '#6fd8ff')); add('oil', 'hartley', oil); add('oilDone', 'hartley', lambda: oil(done=True))
