"""
Ground: seamless patches (g_*), and the pieces cliffs and steps are put together from.
A patch is modelled as real little blades, pebbles and flagstones on a torus: anything
near an edge is repeated on the other side, so the picture tiles.
"""
from kit import *
import nature as N
from kit import _finish
from nature import _leaf
from houses import _tile

def patch(name, page, fn, size=6, rig='day', base='#7fc04f', bk='soil', ppt=PPT, relief=0, samples=24):
    def r(out):
        reset(rig, samples); g = bpy.data.objects['GROUND']; g.hide_render = True
        n = size * 14 if relief else 1; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=n * 3 if relief else 1, y_segments=n * 3 if relief else 1, size=.5)
        for v in bm.verts:
            v.co.x *= size * 3; v.co.y *= size * D * 3
            if relief: v.co.z = relief * tnoise(v.co.x, v.co.y / D, size, 3, 1)
        _finish(bm, 'base', (0, 0, 0), mat(base, bk), (0, 0, 0), None)
        put = Torus(size); fn(put)
        return bake(out, name, shadow=False, glow=False, bounds=(-size / 2, -size / 2, size / 2, size / 2), ppt=ppt, pad=0, meta={'tile': size})
    add(name, page, None, rig, render=r, cost=6)

def tnoise(x, y, size, f, seed):
    """Noise that repeats every `size` tiles."""
    a, b = 2 * math.pi * x / size, 2 * math.pi * y / size; k = f * .32
    return noise.noise(Vector((math.cos(a) * k + seed * 9, math.sin(a) * k, math.cos(b) * k))) + noise.noise(Vector((math.sin(b) * k + seed * 5, math.cos(a + b) * k, math.sin(a) * k)))

class Torus:
    def __init__(s, size): s.n = size; s.R = random.Random(size * 7)
    def spots(s, n): return [(s.R.uniform(-s.n / 2, s.n / 2), s.R.uniform(-s.n / 2, s.n / 2)) for _ in range(n)]
    def wrap(s, objs, x, y, m=.7):
        h = s.n / 2
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                if (ox or oy) and abs(x + ox * s.n) < h + m and abs(y + oy * s.n) < h + m:
                    for o in objs: c = dup(o); c.location = Vector(o.location) + Vector((ox * s.n, oy * s.n * D, 0))
    def one(s, me, m, x, y, z=0, rot=(0, 0, 0), sc=1):
        o = link(me, 'i', (x, y * D, z), m); o.rotation_euler = rot; o.scale = (sc,) * 3 if isinstance(sc, (int, float)) else sc; s.wrap([o], x, y); return o

def _blade(w=.03, h=.13):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in ((-w / 2, 0, 0), (w / 2, 0, 0), (-w * .42, .02, h * .55), (w * .42, .02, h * .55), (0, .07, h))]; bm.faces.new((vs[0], vs[1], vs[3], vs[2])); bm.faces.new((vs[2], vs[3], vs[4]))
    me = bpy.data.meshes.new('blade'); bm.to_mesh(me); bm.free(); smooth(me); return me

def grass(put, c=('#92c163', '#8aba5b', '#9cca6c', '#80b054'), n=5200, flowers=True):
    ms = [mat(x, 'leaf') for x in c]; b = _blade(.05, .12)
    for x, y in put.spots(n):
        k = tnoise(x, y, put.n, 3, 2); put.one(b, ms[min(3, max(0, int((k + .5) * 4)))], x, y, 0, (put.R.uniform(-.7, -.2), put.R.uniform(-.4, .4), put.R.uniform(-.9, .9)), put.R.uniform(.6, 1.05))
    if flowers:            # clover and daisies, sparingly
        cl = _disc(.045); d = mat('#6fb347', 'leaf'); w = mat('#fbf7ee', 'clay'); yl = mat('#ffd34d', 'clay')
        for x, y in put.spots(16): [put.one(cl, d, x + .05 * math.cos(a), y + .04 * math.sin(a), .11, (0, 0, 0)) for a in (0, 2.1, 4.2)]
        for x, y in put.spots(9): [put.one(cl, w, x + .04 * math.cos(a), y + .028 * math.sin(a), .12, (0, 0, 0), .62) for a in [k * 1.257 for k in range(5)]]; put.one(cl, yl, x, y, .135, (0, 0, 0), .5)

def _disc(r, h=.02, n=14):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    for v in bm.verts: v.co = Vector((v.co.x * r, v.co.y * r, v.co.z * h))
    me = bpy.data.meshes.new('d'); bm.to_mesh(me); bm.free(); smooth(me); return me

def _stone_mesh(seed, r=1.0, flat_=.5):
    o = N.boulder(r, (0, 0, 0), None, seed, r * flat_); me = o.data; bpy.data.objects.remove(o); return me

def pebbly(cols, n=90, r=(.02, .055), big=0, seed=3):
    def f(put):
        ms = [_stone_mesh(i, 1, .7) for i in range(5)]
        for i, (x, y) in enumerate(put.spots(n + big)):
            q = put.R.uniform(*r) * (2.6 if i < big else 1); put.one(ms[i % 5], mat(cols[i % len(cols)], 'stone'), x, y, q * .15, (0, 0, put.R.uniform(0, 6)), q)
    return f

def sand(put): 
    pebbly(['#e8d2a4', '#d9bd88', '#f6e8c8'], 60)(put); sh = _disc(.05, .02); [put.one(sh, mat(c, 'clay'), x, y, .015, (0, 0, 0), put.R.uniform(.5, .9)) for c in ('#ffd9cf', '#fff6ea') for x, y in put.spots(5)]

def setts(cols, line_w=.05, rows=4, h=.09, stagger=True, r=.05, kind='stone', wmin=.8, wmax=1.25, moss=None):
    """Courses of rounded paving stones, a whole number to the patch."""
    def f(put):
        n = put.n; R = put.R; k = n * rows
        for j in range(k):
            y = -n / 2 + (j + .5) / rows; m = round(n * rows / 1.45); ws = [R.uniform(wmin, wmax) for _ in range(m)]; t = sum(ws); x = -n / 2 + (R.uniform(0, .3) if stagger else 0)
            for w in ws:
                w = w * n / t; cx = x + w / 2; o = box(w - line_w, D / rows - line_w * 1.2, h * R.uniform(.9, 1.12), (cx, y * D, -.03), mat(R.choice(cols), kind), r=r, rot=(R.uniform(-1.2, 1.2), R.uniform(-1.2, 1.2), 0)); put.wrap([o], cx, y, w); x += w
        if moss:
            me = _disc(.04, .03); [put.one(me, mat(moss, 'leaf'), x, y, .015, (0, 0, 0), R.uniform(.5, 1)) for x, y in put.spots(260)]
    return f

def flags(cols, r=.06, gap=.035, h=.09, kind='stone', cell=2):
    """Big square flagstones in a mixed bond of large, wide and small slabs."""
    def f(put):
        n = put.n * cell // 2; R = put.R; g = [[None] * (n) for _ in range(n)]; s = put.n / n
        for j in range(n):
            for i in range(n):
                if g[j][i]: continue
                for w, d in R.sample([(2, 2), (2, 1), (1, 2), (2, 2)], 4) + [(1, 1)]:
                    if i + w <= n and j + d <= n and all(not g[j + b][i + a] for a in range(w) for b in range(d)): break
                for a in range(w):
                    for b in range(d): g[j + b][i + a] = 1
                x = -put.n / 2 + (i + w / 2) * s; y = -put.n / 2 + (j + d / 2) * s
                box(w * s - gap, (d * s - gap) * D, h * R.uniform(.92, 1.1), (x, y * D, -.03), mat(R.choice(cols), kind), r=r, rot=(R.uniform(-.5, .5), R.uniform(-.5, .5), 0))
    return f

def furrows(cols=('#8a5a38', '#7c4f30', '#96643f')):
    def f(put):
        for j in range(put.n * 2):
            y = -put.n / 2 + (j + .5) / 2; bm = bmesh.new(); nx = put.n * 22; ny = 12; vs = []
            for a in range(ny + 1):
                for b in range(nx + 1):
                    x = -put.n / 2 + put.n * b / nx; t = a / ny; h = math.sin(math.pi * t) * .13 + .035 * tnoise(x * 1.0, y + t * .5, put.n, 22, 4) * math.sin(math.pi * t); vs.append(bm.verts.new((x, (y - .24 + .48 * t) * D, max(0, h))))
            for a in range(ny):
                for b in range(nx): i = a * (nx + 1) + b; bm.faces.new((vs[i], vs[i + 1], vs[i + nx + 2], vs[i + nx + 1]))
            _finish(bm, 'fur', (0, 0, 0), mat(cols[j % 3], 'soil'), (0, 0, 0), None)
        pebbly(cols, 160, (.02, .045))(put)
    return f

def planks(cols, per=4, gap=.022, r=.022, h=.06, kind='wood', long_=2.0):
    """Boards running left to right."""
    def f(put):
        R = put.R
        for j in range(put.n * per):
            y = -put.n / 2 + (j + .5) / per; k = max(1, round(put.n / long_)); L = put.n / k; off = R.uniform(0, L)
            for i in range(k): x = -put.n / 2 + off + (i + .5) * L; x = (x + put.n / 2) % put.n - put.n / 2; o = box(L - gap, D / per - gap * D, h, (x, y * D, -.03), mat(R.choice(cols), kind), r=r); put.wrap([o], x, y, L)
    return f

patch('g_grass', 'hartley', grass, base='#86b857')
patch('g_sand', 'hartley', sand, base='#f1dcae', bk='soil', relief=.03)
patch('g_dirt', 'hartley', pebbly(['#c79a68', '#b58353', '#dcb384'], 150, (.02, .05), 8), base='#cf9f69', relief=.025)
patch('g_setts', 'hartley', setts(['#cdbb9d', '#c2ae8f', '#d8c8ac', '#bba684'], rows=3, moss='#8fbf5a'), base='#9a8262')
patch('g_flags', 'hartley', flags(['#dcc8a2', '#d3bd95', '#e2d1ae', '#cbb48c'], cell=4), base='#a38a64')
patch('g_furrow', 'hartley', furrows(), base='#6f4629')

# ---- cliffs: faces are built up from these, overlapped along the bank
def cliff_piece(cols, seed, n=2, kind='stone', gem=None):
    """One tile of rock face, one tile tall: two or three big smooth blocks, wide enough to overlap their neighbours."""
    def f():
        R = random.Random(seed); box(1.1, .3, 1.3, (0, .30, 0), mat(cols[-1], kind), r=.1); x = -.56
        ws = [R.uniform(.8, 1.2) for _ in range(n)]; t = sum(ws)
        for i, w in enumerate(ws):
            w = w * 1.12 / t; o = _block(w * 1.08, .5, 1.36 * R.uniform(.95, 1.04), seed * 7 + i); link(o, 'blk', (x + w / 2, R.uniform(-.03, .03), .0), mat(cols[(i + seed) % (len(cols) - 1)], kind)); x += w
        if gem: N.prism(.3, .07, (R.uniform(-.3, .3), -.2, .5), mat(gem, 'crystal', glow=.6, lit=2), (60, R.uniform(-30, 30), 0))
    return f
def _block(w, d, h, seed):
    """A tall stone, worn round."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
    for v in bm.verts:
        c = v.co; q = max(abs(c.x) ** 4 + abs(c.y) ** 4 + abs(c.z) ** 4, 1e-6) ** .25; c = c / q; k = 1 + .10 * noise.noise(c * 1.3 + Vector((seed * 3.7, 0, 0))); v.co = Vector((c.x * w / 2 * k, c.y * d / 2 * k, (c.z * .5 + .5) * h))
    me = bpy.data.meshes.new('blk'); bm.to_mesh(me); bm.free(); smooth(me); return me
HC = ['#c4ad8d', '#b79f80', '#cfba9b', '#7d6854']
for i in range(4): add(f'cliff{i}', 'hartley', cliff_piece(HC, i + 1, 2 + i % 2), shadow=False)
def bank_piece(cols, leaf, leaf2, seed):
    """One tile of a bank seen from the side: rocks of all sizes tumbled together, with plants growing between."""
    def f():
        R = random.Random(seed * 13); spots = [[(-.16, .30, .34), (.24, -.05, .28), (-.26, -.42, .24), (.12, -.60, .18)], [(.12, .22, .38), (-.28, -.12, .24), (.22, -.46, .27), (-.12, -.62, .16)], [(-.05, .40, .26), (-.20, -.10, .37), (.28, .08, .20), (.20, -.50, .25)], [(.24, .40, .24), (-.22, .20, .28), (.10, -.24, .36), (-.30, -.55, .18)]][seed % 4]
        for i, (x, y, r) in enumerate(spots): N.boulder(r, (x, y, r * .55), mat(cols[(i + seed) % (len(cols) - 1)], 'stone'), seed * 9 + i, r * .8)
        for x, y, r in ((R.uniform(-.4, -.1), R.uniform(-.1, .5), .15), (R.uniform(.1, .42), R.uniform(-.5, .3), .17), (R.uniform(-.4, .4), -.5, .12)): N.leafy((x, y, r * .8), r, mat(R.choice((leaf, leaf2)), 'leaf', sss=.1), 42, r * .8, seed=seed + int(x * 9), size=.65)
    return f
for i in range(4): add(f'bank{i}', 'hartley', bank_piece(HC, '#8fc25e', '#78ad4c', i))
def lip(c, c2, seed):
    """The turf that hangs over the edge of a bank."""
    def f():
        R = random.Random(seed); m = mat(c, 'leaf', sss=.1); m2 = mat(c2, 'leaf', sss=.1); me = N._leaf(.07, .13, .02) if hasattr(N, '_leaf') else None
        for i in range(64):
            x = R.uniform(-.6, .6); t = R.random(); o = link(me, 'l', (x, -.02 - .10 * t, .04 - .20 * t), R.choice((m, m2))); o.rotation_euler = (-.5 - t * 1.0 + R.uniform(-.2, .2), 0, math.pi + R.uniform(-.5, .5)); s = R.uniform(.8, 1.3); o.scale = (s, s, s)
    return f
for i in range(3): add(f'lip{i}', 'hartley', lip('#8fc25e', '#78ad4c', i + 1), shadow=False)
def steps(cols=('#d9c6a0', '#cdb993', '#e2d1ae'), riser='#8d775b', kind='stone'):
    """One tile of stairs, climbing away from you: light treads, shaded risers. Stacks up and sideways."""
    def f():
        for k in range(3): y = -.5 * D + (k + .5) * D / 3; box(1.02, D / 3 + .01, .03, (0, y, 0), mat(riser, kind), r=0); box(1.02, D / 3 * .70, .12, (0, y + D / 3 * .12, .0), mat(cols[k % 3], kind), r=.035)
    return f
add('step', 'hartley', steps(), shadow=False, bounds=(-.5, -.5, .5, .5), pad=0)
def boards_tile(cols=('#c08a54', '#b27c48', '#cd9a63')):
    def f():
        for k in range(4): box(.985, D / 4 - .04, .09, (0, -.5 * D + (k + .5) * D / 4, -.05), mat(cols[k % 3], 'wood'), r=.025)
    return f
patch('g_boards', 'hartley', planks(['#c08a54', '#b27c48', '#cd9a63', '#a87342'], 4, .03, .02, .08, 'wood', 6), base='#4a3226')
