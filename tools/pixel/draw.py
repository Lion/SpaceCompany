"""
draw.py: turns a Blender model into pixel art, without rendering a picture of it first.

The model's triangles are drawn straight onto the pixel grid. Every pixel belongs to exactly
one part of the model and takes one tone from that part's colour, so nothing is ever blended:
  - each colour has a short ramp (deep, shade, base, light, shine), shifted towards violet in
    the dark and yellow in the light;
  - the tone comes from which way the surface faces the sun, and whether something is in the way;
  - where one part stands in front of another, the one behind gets a darker edge;
  - details too small to be a pixel are left out, and thin ones that matter are kept whole;
  - anything standing up gets a dark outline.
It takes the place of kit.bake, so the model scripts in tools/blender are used as they are.
"""
import math, re, zlib
import numpy as np
import bpy
from numba import njit
import kit

TILE, N = 24, 4                      # pixels per tile, and samples across a pixel
SY, SZ = kit.SY, kit.SZ
SUN = np.array([-.62, -.62, 1.0]); SUN /= np.linalg.norm(SUN)
HALF = SUN + np.array([0, -SZ, SY]); HALF /= np.linalg.norm(HALF)
FLAT = re.compile(r'^(flowers|tuft|rug|doormat|sky_|mossTuft|window|nPicture|poster|calendar|rocketPoster|timetable|clock|stones|wheat|i_|dc_|cr_)')
BARE = re.compile(r'^(lip|cliff|rk_|bank|step)')      # pieces that join up: edges, but no outline
LOOK = {}                            # material -> how it's painted (see mat below)

# ---------------------------------------------------------------- colour

def lab(c):
    c = np.asarray(c, float); c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    l, m, s = (np.cbrt(c @ np.array(v)) for v in ([.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]))
    return np.stack([.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s], -1)

def rgb(L):
    l, m, s = ((L @ np.array(v)) ** 3 for v in ([1, .3963377774, .2158037573], [1, -.1055613458, -.0638541728], [1, -.0894841775, -1.291485548]))
    c = np.stack([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s], -1)
    c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)

def hexrgb(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])

#        deep  shade  base  light  shine
STEP = ((-.200, -.036, .012), (-.095, -.018, .007), (0, 0, 0), (.055, .012, -.004), (.13, .02, -.004))       # lightness, towards yellow, towards red
def ramp(col, vary=0):
    L = lab(col); L = np.array([L[0] + vary, L[1], L[2]]); out = []
    for dl, dy, dr in STEP:
        k = .55 + .45 * L[0]; c = 1 if dl >= 0 else 1 + dl * .8; q = np.array([min(.995, max(.12, L[0] + dl * k)), L[1] * c + (-dr if dl > 0 else dr), L[2] * c + dy]); out.append(rgb(q))
    return np.array(out)

# ---------------------------------------------------------------- what each material is

_mat, _flat = kit.mat, kit.flat
def mat(col, kind='clay', glow=0, lit=0, alpha=1, col2=None, stripe=None, sss=0):
    m = _mat(col, kind, glow, lit, alpha, col2, stripe, sss); LOOK[m.as_pointer()] = dict(col=col, kind=kind, glow=glow, lit=lit, alpha=alpha, col2=col2, stripe=stripe); return m
def flat(col):
    m = _flat(col); LOOK[m.as_pointer()] = dict(col=col if isinstance(col, str) else '#888888', kind='clay', glow=0, lit=0, alpha=1); return m
def pane(col, lit): m = _mat('#7fbad6', 'glass', 0, lit); LOOK[m.as_pointer()] = dict(col='#6fb0d0', kind='glass', glow=0, lit=lit, alpha=1, pane=col); return m
def ramp_mat(stops, wob=.12, glow=0, sc=1.6, stretch=5):
    m = bpy.data.materials.new('pl'); LOOK[m.as_pointer()] = dict(col=stops[0][1], kind='clay', glow=glow, lit=0, alpha=1, stops=stops, wob=wob, sc=sc, stretch=stretch); return m

def install():
    """Swap kit's materials and its renderer for these. Call before the model scripts are imported."""
    kit.mat, kit.flat, kit.bake = mat, flat, bake
def after():
    import houses, worlds, hartley
    houses._pane = pane; worlds.ramp_mat = ramp_mat; hartley.net_drape = net; worlds.lathe = rings

_lathe = kit.lathe
def rings(prof, *a, **k):
    """Planets' rings: open in the middle, so they don't lie on top of each other."""
    o = _lathe(prof, *a, **k)
    if prof[0][0] > 1.7:
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES_ONLY'); bm.to_mesh(o.data); bm.free()
    return o

def net(x, y, z, w=.5, h=.55, n=5):
    """A net with holes you can see at this size."""
    m = mat('#efe2b8', 'cloth'); n = max(2, round(w * TILE / 5)); k = max(2, round(h * kit.SZ * TILE / 4))
    for i in range(n + 1): u = x - w / 2 + round(w * i / n * TILE) / TILE; kit.tube([(u, y, z), (u, y, z - h)], .021, m)
    for j in range(k + 1): v = z - round(h * j / k * kit.SZ * TILE) / TILE / kit.SZ; kit.tube([(x - w / 2, y, v), (x + w / 2, y, v)], .029, m)

# ---------------------------------------------------------------- triangles to samples

@njit(cache=True)
def raster(P, W, H, zb, ids, bx, by, skip):
    """P: triangles, 3 corners of (x, y, nearness) in samples."""
    for t in range(P.shape[0]):
        if skip[t]: continue
        x0, y0, z0 = P[t, 0]; x1, y1, z1 = P[t, 1]; x2, y2, z2 = P[t, 2]
        d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        a = max(0, int(np.ceil(min(x0, x1, x2) - .5))); b = min(W - 1, int(np.floor(max(x0, x1, x2) - .5)))
        c = max(0, int(np.ceil(min(y0, y1, y2) - .5))); e = min(H - 1, int(np.floor(max(y0, y1, y2) - .5)))
        for j in range(c, e + 1):
            for i in range(a, b + 1):
                px, py = i + .5, j + .5
                u = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / d; v = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / d
                if u < -1e-9 or v < -1e-9 or u + v > 1 + 1e-9: continue
                z = z0 + u * (z1 - z0) + v * (z2 - z0)
                if z > zb[j, i]: zb[j, i] = z; ids[j, i] = t; bx[j, i] = u; by[j, i] = v

def layer(P, W, H, skip):
    z = np.full((H, W), -1e9); i = np.full((H, W), -1, np.int64); u = np.zeros((H, W)); v = np.zeros((H, W)); raster(P, W, H, z, i, u, v, skip); return z, i, u, v

_cache = {}
def gather():
    """Every visible object: local corners, normals, colour coordinates and which material each triangle has."""
    dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in kit._solid():
        if o.hide_render: continue
        M = np.array(o.evaluated_get(dg).matrix_world); key = o.as_pointer()
        if key not in _cache:
            e = o.evaluated_get(dg)
            try: me = e.to_mesh()
            except RuntimeError: me = None
            if not me or not len(me.polygons): _cache[key] = None
            else:
                me.calc_loop_triangles(); n = len(me.loop_triangles); vi = np.empty(n * 3, np.int32); li = np.empty(n * 3, np.int32); mi = np.empty(n, np.int32)
                me.loop_triangles.foreach_get('vertices', vi); me.loop_triangles.foreach_get('loops', li); me.loop_triangles.foreach_get('material_index', mi)
                co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
                nn = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', nn); nn = nn.reshape(-1, 3)
                src = np.array([c[:] for c in o.bound_box]) if o.type == 'MESH' else co; lo, hi = src.min(0), src.max(0)
                looks = [LOOK.get(s.material.as_pointer()) if s.material else None for s in o.material_slots] or [None]
                h = zlib.crc32(f'{len(_cache)}'.encode()) / 2 ** 32
                _cache[key] = dict(v=co[vi].reshape(-1, 3, 3).astype(float), n=nn[li].reshape(-1, 3, 3).astype(float), g=((co[vi] - lo) / np.maximum(hi - lo, 1e-6)).reshape(-1, 3, 3), m=np.minimum(mi, len(looks) - 1), looks=looks, r=h, font=o.type == 'FONT', leaf=o.name.startswith(('leaf', 'straw')), name=o.name)
            if me: e.to_mesh_clear()
        q = _cache[key]
        if q: out.append((q, M, o))
    return out

# ---------------------------------------------------------------- tones

PAIR = {}
def tone(look, l, spec, g, loc):
    """Which tone (0-4), and which colour of the material (0, 1, 2), at each sample."""
    k = look['kind']; lev = np.where(l > .93, 3, np.where(l > .60, 2, np.where(l > .22, 1, 0)))
    if k in ('metal', 'gold', 'glass', 'ice', 'crystal'): lev = np.where(spec > .965, 4, np.where(l > .84, 3, lev))
    elif k == 'paint': lev = np.where(spec > .988, 4, lev)
    if look['glow'] >= .5: lev = np.maximum(lev, 2)
    return lev

def colours(look, g, loc):
    """The material's own colour at each sample, as an index into its list of colours."""
    n = len(g)
    if look.get('stops'):
        st = look['stops']; s = look['sc'] * 1.1; q = loc * np.array([1, 1, look['stretch']]) * s; w = np.zeros(n)
        for a, (fx, fy, fz) in enumerate(((1.0, 1.3, .9), (2.1, 1.7, 2.3), (3.9, 4.3, 3.7))): w += np.sin(q[:, 0] * fx * 2 + a * 1.7 + np.sin(q[:, 2] * fz + a) * 1.3) * np.cos(q[:, 1] * fy * 2 - a + np.sin(q[:, 0] * fx) * 1.1) / (a + 1.6)
        t = g[:, 2] + w * look['wob'] * .9; return np.clip(np.searchsorted([(a[0] + b[0]) / 2 for a, b in zip(st, st[1:])], t), 0, len(st) - 1)
    if look.get('pane'): d = g[:, 0] + g[:, 2]; return np.where((d > .95) & (d < 1.25), 1, np.where(d < .55, 2, 0))
    if look.get('stripe'): c, f, ax = look['stripe']; t = np.abs(((loc[:, ax] * f) % 2 + 2) % 2 - 0); t = np.where(t > 1, 2 - t, t); return (t > .5).astype(int)
    if look.get('col2'): return np.where(g[:, 2] > .62, 0, np.where(g[:, 2] > .3, 2, 1))
    return np.zeros(n, int)

def swatches(look):
    if look.get('stops'): return [hexrgb(c) for _, c in look['stops']]
    if look.get('pane'): return [hexrgb('#6fb4d4'), hexrgb('#b9e4f2'), hexrgb('#4a8db4')]
    a = hexrgb(look['col'])
    if look.get('stripe'): return [a, hexrgb(look['stripe'][0])]
    if look.get('col2'): b = hexrgb(look['col2']); return [a, b, rgb((lab(a) + lab(b)) / 2)]
    return [a]

VARIED = ('tile', 'stone', 'wood')

def paint(objs, ppt, box, outline=True, eyes=None):
    """One frame. box: x0, y0, x1, y1 in whole pixels from the origin. Returns the picture and its glow."""
    x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0; k = ppt * N; W, H = w * N, h * N
    P, NR, G, LO, OB, MA, Q = [], [], [], [], [], [], []; mats, index = [], {}; meta = []
    for q, M, o in objs:
        v = q['v'] @ M[:3, :3].T + M[:3, 3]; sx = v[..., 0] * k - x0 * N; sy = -(v[..., 1] * SY + v[..., 2] * SZ) * k - y0 * N; dz = -v[..., 1] * SZ + v[..., 2] * SY
        bw, bh = (sx.max() - sx.min()) / N, (sy.max() - sy.min()) / N; lo, hi = min(bw, bh), max(bw, bh)
        if q['font'] and bh < 6: continue                                        # writing nobody could read
        if (hi < 1.25 or lo < .62 and hi < 4) and not q['leaf']: continue        # smaller than a pixel
        I = np.linalg.inv(M[:3, :3]); n = q['n'] @ I; n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
        oid = len(meta); meta.append(dict(thin=lo < 1.5 and hi >= 4, area=bw * bh, r=q['r'], leaf=q['leaf']))
        ids = []
        for lk in q['looks']:
            if lk and lk.get('pane') and bw * bh < 26: lk = dict(lk, pane=None, shine=lk['pane'])          # too small a window for a reflection
            lk = lk or dict(col='#b0b0b0', kind='clay', glow=0, lit=0, alpha=1); vary = 0
            if lk['kind'] in VARIED and bw * bh > 5: vary = (-.045, 0, 0, .035)[int(q['r'] * 4)]
            key = (repr(sorted((a, str(b)) for a, b in lk.items())), vary)
            if key not in index: index[key] = len(mats); mats.append((lk, vary))
            ids.append(index[key])
        P.append(np.stack([sx, sy, dz], -1)); NR.append(n); G.append(q['g']); LO.append(q['v']); Q.append(v); OB.append(np.full(len(sx), oid)); MA.append(np.array(ids)[q['m']])
    blank = np.zeros((h, w, 4), np.uint8)
    if not P: return blank, None
    P, NR, G, LO, Q, OB, MA = (np.concatenate(a) for a in (P, NR, G, LO, Q, OB, MA))
    alpha = np.array([m[0]['alpha'] for m in mats])[MA]
    # The sun's own view, for what is in whose shade
    u = np.cross(SUN, [0, 0, 1.0]); u /= np.linalg.norm(u); vv = np.cross(SUN, u); sk = 40 * max(1, ppt / TILE)
    sp = np.stack([Q @ u * sk, Q @ vv * sk, Q @ SUN], -1); s0 = sp[..., :2].reshape(-1, 2).min(0) - 2; sp[..., :2] -= s0; sw, sh = (sp[..., :2].reshape(-1, 2).max(0) + 3).astype(int)
    if sw * sh < 4e7 and not sky[0]: sm = layer(sp, sw, sh, alpha < 1)[0]
    else: sm = None
    def resolve(skip):
        z, t, a, b = layer(P, W, H, skip); on = t >= 0
        if not on.any(): return None
        T = t[on]; A, B = a[on][:, None], b[on][:, None]; mixv = lambda X: X[T, 0] * (1 - A - B) + X[T, 1] * A + X[T, 2] * B
        n = mixv(NR); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); view = np.array([0, -SZ, SY]); n *= np.where(n @ view < 0, -1, 1)[:, None]
        l = n @ SUN; g, loc, pos = mixv(G), mixv(LO), mixv(Q); ma = MA[T]; ob = OB[T]; lev = np.zeros(len(T), int); col = np.zeros(len(T), int)
        for i in np.unique(ma):
            s = ma == i; lk = mats[i][0]; lev[s] = tone(lk, l[s], n[s] @ HALF, g[s], loc[s]); col[s] = colours(lk, g[s], loc[s])
        if sm is not None:
            q = pos + n * .035; c = np.stack([q @ u * sk - s0[0], q @ vv * sk - s0[1]], 1).astype(int); d = q @ SUN; c = np.clip(c, 0, [sw - 1, sh - 1]); shade = (sm[c[:, 1], c[:, 0]] > d + .05) & (l > .05)
            dull = np.array([m[0]['glow'] < .5 for m in mats])[ma]; lev = np.where(shade & dull, np.minimum(np.maximum(lev - 1, 0), 1), lev)
        full = lambda x, fill: (lambda r: (r.__setitem__(on, x), r)[1])(np.full((H, W) + np.shape(x)[1:], fill, dtype=np.asarray(x).dtype))
        return on, z, full(ob, -1), full(ma * 16 + col, -1), full(lev, 0), full(l, 0.)
    def cells(x): return x.reshape(h, N, w, N).transpose(0, 2, 1, 3).reshape(h, w, N * N)
    def settle(R, need):
        on, z, ob, mc, lev, l = (cells(x) for x in R); thin = np.array([m['thin'] for m in meta] + [False]); wt = on * np.where(thin[ob], 1.9, 1.0)
        solid = wt.sum(-1) >= need * N * N
        same = (mc[..., None] == mc[..., None, :]); score = (same * wt[..., None, :]).sum(-1) * on; best = score.argmax(-1); mcp = np.take_along_axis(mc, best[..., None], -1)[..., 0]
        mine = (mc == mcp[..., None]) & on; cnt = np.maximum(mine.sum(-1), 1)
        # The middle tone of the samples that won
        srt = np.sort(np.where(mine, lev, 9), -1); lv = np.take_along_axis(srt, (cnt // 2)[..., None], -1)[..., 0]
        zz = np.where(mine, z, 0).sum(-1) / cnt; o = np.take_along_axis(ob, best[..., None], -1)[..., 0]; ll = np.where(mine, l, 0).sum(-1) / cnt
        return solid, np.where(solid, mcp, -1), np.where(solid, lv, 0), np.where(solid, zz, -1e9), np.where(solid, o, -1), ll
    R = resolve(alpha < 1); see = resolve(alpha >= 1) if (alpha < 1).any() else None
    if R is None: R, see = see, None
    solid, mc, lv, z, ob, l = settle(R, .5)
    ramps = {}
    def shades(c):
        if c not in ramps: lk, vary = mats[c // 16]; ramps[c] = ramp(swatches(lk)[c % 16], vary)
        return ramps[c]
    kinds = [m[0]['kind'] for m in mats]; bright = np.array([m[0]['glow'] >= .5 or m[0]['lit'] > 0 for m in mats] + [False])
    leaf = np.array([k in ('leaf', 'thatch') for k in kinds] + [False]); isleaf = leaf[np.where(mc >= 0, mc // 16, -1)] & np.array([m['leaf'] for m in meta] + [False])[ob]
    if isleaf.sum() > 60:                                                        # foliage and thatch: big soft masses with clumps of leaves
        lv = np.where(isleaf, foliage(l, isleaf, x0, y0), lv)
    lv = steady(mc * 0 + np.where(solid, ob * 0 + mc, -1), lv, solid)
    mc = lone(mc, lv, solid, bright, shades)
    # An edge where something stands in front
    if not name_flat[0]:
        far = np.zeros((h, w), bool)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = roll(z, dy, dx, -1e9); no = roll(ob, dy, dx, -1); far |= (n > z + .17 * TILE / ppt * (ppt / TILE)) & (no != ob) & (no >= 0) & solid
        dull = ~bright[np.where(mc >= 0, mc // 16, -1)]
        lv = np.where(far & dull & ~isleaf, np.maximum(lv - 1, 0), lv)
    row = np.array([k == 'tile' for k in kinds] + [False])[np.where(mc >= 0, mc // 16, -1)]
    if row.sum() > 40:                                                           # roofs: a line under each row of tiles
        below = roll(ob, -1, 0, -1); br = roll(row.astype(int), -1, 0, 0) > 0; edge = row & br & (below != ob); lv = np.where(edge, np.maximum(lv - 1, 0), lv)
    out = np.zeros((h, w, 4)); glow = np.zeros((h, w, 4)); lit = np.array([m[0]['lit'] for m in mats] + [0.])
    for c in np.unique(mc[solid]): s = mc == c; out[s, :3] = shades(c)[lv[s]]; out[s, 3] = 1
    L = lit[np.where(mc >= 0, mc // 16, -1)] > 0
    for c in np.unique(mc[L]): s = (mc == c) & L; lk = mats[c // 16][0]; glow[s, :3] = hexrgb(lk.get('shine') or lk.get('pane') or lk['col']); glow[s, 3] = 1
    if see is not None:                                                          # glass and steam: what's behind, tinted
        so, mc2, lv2, z2, ob2, _ = settle(see, .5); s = so & (z2 > z)
        for c in np.unique(mc2[s]):
            q = s & (mc2 == c); a = mats[c // 16][0]['alpha']; a = .45 + a * .4 if a > .5 else .4; col = shades(c)[lv2[q]]
            out[q, :3] = np.where(out[q, 3:] > 0, rgb(lab(col) * a + lab(out[q, :3]) * (1 - a)), col); out[q, 3] = 1; glow[q, 3] = 0
    if eyes: stamp(out, eyes, ppt, x0, y0)
    return finish(out, outline), ((glow * 255).round().astype(np.uint8) if glow[..., 3].any() else None)

name_flat, sky = [False], [False]
def roll(a, dy, dx, fill):
    r = np.full_like(a, fill); h, w = a.shape
    r[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = a[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]; return r

def foliage(l, on, x0, y0):
    f = np.where(on, l, 0.); c = on.astype(float)
    def blur(a, r):
        for ax in (0, 1): a = sum(np.roll(a, i, ax) for i in range(-r, r + 1)) / (2 * r + 1)
        return a
    s = blur(f, 2) / np.maximum(blur(c, 2), 1e-6); s = (s - s[on].mean()) / max(s[on].std(), .05)
    H, W = l.shape; y, x = np.mgrid[0:H, 0:W]; X, Y = x + x0, y + y0
    # Little scallops, like overlapping leaves
    row = Y // 3; q = (X + (row % 2) * 3) % 6; e = Y % 3; scal = np.where((e == 2) & (q > 0) & (q < 5) & (q != 2) & (q != 3), -.55, np.where((e == 0) & ((q == 2) | (q == 3)), .5, 0))
    seed = ((X + (row % 2) * 3) // 6 * 73856093 ^ row * 19349663) % 97 / 97; s = s + np.where(seed > .45, scal, 0)
    return np.where(s > .95, 3, np.where(s > -.35, 2, np.where(s > -1.35, 1, 0)))

def neighbours(a, fill): return np.stack([roll(a, dy, dx, fill) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1))], -1)
def steady(mc, lv, solid):
    """A tone that only one pixel has takes its neighbours' tone (twice over, which also straightens edges)."""
    for _ in range(2):
        key = np.where(solid, mc * 8 + lv, -9); n = neighbours(key, -9); same = (n[..., :4] == key[..., None]).sum(-1); kin = (n // 8 == mc[..., None]) & (n >= 0)
        for y, x in zip(*np.nonzero(solid & (same == 0) & (lv < 4))):
            v = n[y, x][kin[y, x]] % 8
            if len(v) >= 2: lv[y, x] = np.bincount(v).argmax()
    return lv
def lone(mc, lv, solid, bright, shades):
    """A single pixel of some other part goes, unless it shines."""
    n = neighbours(mc, -1); alone = solid & ~(n == mc[..., None]).any(-1)
    for y, x in zip(*np.nonzero(alone)):
        if bright[mc[y, x] // 16]: continue
        v = n[y, x]; v = v[v >= 0]
        if len(v) >= 3: mc[y, x] = np.bincount(v).argmax()
    return mc

def stamp(out, eyes, ppt, x0, y0):
    for x, y, shut, col, size in eyes:
        i, j = int(math.floor(x)) - x0, int(round(y)) - y0
        if size:                                                                 # portraits: with a shine, and a softer lower edge
            if lab(out[j + 1, i - 2, :3])[0] < .3: j -= 2                             # clear of a dark beard
            r = 2 if size > 4.6 else 1; out[j - 2:j + 3, i - r:i + r + 1, :3] = hexrgb(col); out[j - 1:j + 2, i - r, :3] = hexrgb(col)
            if r == 2:
                for a in (-2, 2): out[j + a, i - 2:i + 3:4, :3] = out[j - 3, i, :3]
            out[j - 2 + (r == 2), i - 1, :3] = (1, 1, 1); out[j + 2, i, :3] = hexrgb('#5a3a5e')
        elif 0 <= i < out.shape[1] - 1 and 1 <= j < out.shape[0] and out[j, i, 3]:
            out[j, i, :3] = hexrgb(col)
            if not shut: out[j - 1, i, :3] = hexrgb(col)

def finish(out, outline):
    h, w = out.shape[:2]; a = np.zeros((h + 2, w + 2, 4)); a[1:-1, 1:-1] = out
    if outline:
        on = a[..., 3] > 0; done = on.copy()
        for dy, dx in ((-1, 0), (0, 1), (0, -1), (1, 0)):
            n = np.roll(np.roll(on, dy, 0), dx, 1) & ~done; src = np.roll(np.roll(a, dy, 0), dx, 1); a[n, :3] = src[n, :3] * .28 + np.array([34, 18, 48]) / 255 * .66; a[n, 3] = 1; done |= n
    return (np.clip(a, 0, 1) * 255).round().astype(np.uint8)

def cast(objs, ppt):
    """The one shadow: the model pressed flat on the ground, a short way from the sun."""
    T = []
    for q, M, o in objs:
        v = q['v'] @ M[:3, :3].T + M[:3, 3]; z = np.maximum(v[..., 2], 0); z = np.minimum(z, .5) + np.maximum(z - .5, 0) * .35
        T.append(np.stack([v[..., 0] + z * .55, -(v[..., 1] + z * .30) * SY, z * 0], -1))
    if not T: return None
    P = np.concatenate(T) * [ppt * 2, ppt * 2, 1]; lo = np.floor(P.reshape(-1, 3).min(0)[:2] / 2).astype(int) - 1; hi = np.ceil(P.reshape(-1, 3).max(0)[:2] / 2).astype(int) + 1
    P[..., :2] -= lo * 2; W, H = (hi - lo) * 2; on = layer(P, W, H, np.zeros(len(P), bool))[1] >= 0
    c = on.reshape(H // 2, 2, W // 2, 2).sum((1, 3)) >= 2
    for _ in range(2):                                                           # fill pinholes, trim whiskers
        n = sum(roll(c.astype(int), dy, dx, 0) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))); c = np.where(n >= 3, True, np.where(n <= 1, False, c))
    a = np.zeros(c.shape + (4,), np.uint8); a[c] = (30, 22, 66, 88); return a, int(lo[0]), int(lo[1])

# ---------------------------------------------------------------- a few things finished by hand

INK, GOLD = (43, 24, 56, 255), (255, 207, 90, 255)
def clock(a, f):
    """Hands: too thin to come out of the model."""
    ys, xs = np.nonzero(a[..., 3]); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); y, x = (y0 + y1) // 2, (x0 + x1) // 2
    a[y0 + 2:y1 - 1, x0 + 4:x1 - 3] = a[y0 + 2, x]; a[y - 2:y + 1, x] = INK; a[y, x:x + 3] = INK
def ringing(a, f):
    """The alarm's noise: little marks either side of the bells."""
    ys, xs = np.nonzero(a[..., 3]); y0 = ys.min(); top = xs[ys < y0 + 5]; l, r = top.min(), top.max()
    for i in range(2 + f % 2): a[max(0, y0 + 1 - i), max(0, l - 3 - i)] = a[max(0, y0 + 1 - i), min(a.shape[1] - 1, r + 3 + i)] = GOLD
    a[y0 + 4, max(0, l - 5):max(0, l - 3)] = a[y0 + 4, r + 4:r + 6] = GOLD
TOUCH = dict(clock=clock, alarm=ringing)

DONE = {}
def bake(out, name, frames=1, pose=None, shadow=True, glow=None, pad=.05, bounds=None, meta=None, ppt=None, **_):
    _cache.clear(); fr = range(frames); name_flat[0] = bool(FLAT.match(name)); sky[0] = name.startswith('sky_'); person = name.startswith('c_')
    def put(f):
        if pose: pose(f)
        bpy.context.view_layer.update(); return gather()
    b = [1e9, 1e9, -1e9, -1e9]; keep = {}
    for f in fr:
        objs = put(f)
        for q, M, o in objs: v = q['v'] @ M[:3, :3].T + M[:3, 3]; sx, sy = v[..., 0], -(v[..., 1] * SY + v[..., 2] * SZ); b = [min(b[0], sx.min()), min(b[1], sy.min()), max(b[2], sx.max()), max(b[3], sy.max())]
    if name.startswith('p_'): b = list(bounds)
    size = max(b[2] - b[0], b[3] - b[1]); d = 52 / size if name.startswith('p_') else 20 / size if name.startswith('i_') else TILE
    box = [math.floor(b[0] * d) - 1, math.floor(b[1] * d) - 1, math.ceil(b[2] * d) + 1, math.ceil(b[3] * d) + 1]
    if bounds is not None and not person and not name.startswith('p_'): box = [round(v * d) for v in bounds]
    if name.startswith('p_'): box = [math.floor(b[0] * d), math.floor(b[1] * d), math.floor(b[0] * d) + 52, math.floor(b[1] * d) + 52]
    res = {'f': []}; g = None
    for f in fr:
        objs = put(f); eyes = None
        if person or name.startswith('p_') or name == 'bedAsleep': objs, eyes = faces(objs, d, name.startswith('p_'))
        if name == 'alarm': objs = [t for t in objs if (t[0]['looks'][0] or {}).get('col') != '#ffcf5a']
        a, gl = paint(objs, d, box, not name_flat[0] and not BARE.match(name), eyes); TOUCH.get(name, lambda a, f: None)(a, f); res['f'].append((a, box[0] - 1, box[1] - 1))
        if f == 0: g = gl
    if g is not None and glow is not False: res['g'] = [(g, box[0], box[1])]
    if shadow:
        s = cast(put(0), d)
        if s: res['s'] = [s]
    DONE[name] = (res, list(kit.POINTS), meta or {})

def faces(objs, d, big=False):
    """People's eyes are placed by hand, so they're always a clean matching pair. On small figures mouths and brows are left out."""
    eyes, keep = [], []; iseye = lambda q, lk: np.ptp(q['v'].reshape(-1, 3), 0).max() < .2 and lk.get('kind') == 'glass' and not lk['glow'] and lab(hexrgb(lk['col']))[0] < .45
    mine = {o.parent for q, M, o in objs if iseye(q, q['looks'][0] or {})}
    for q, M, o in objs:
        lk = q['looks'][0] or {}
        if iseye(q, lk):
            c = M[:3, 3]; f = -M[:3, 1]; f = f / np.linalg.norm(f); v = q['v'] @ M[:3, :3].T
            if f @ np.array([0, -SZ, SY]) > .18: eyes.append([c[0] * d, -(c[1] * SY + c[2] * SZ) * d, np.linalg.norm(M[:3, 2]) < .5 * np.linalg.norm(M[:3, 0]), lk['col'], np.ptp(v[..., 0]) * d if big else 0])
            continue
        if big and lk.get('col') == '#ffffff' and lk.get('glow') == .6 and o.parent in mine: continue      # the shine: stamped with the eye
        if lk.get('col') == '#8a3f38' and not big: continue
        keep.append((q, M, o))
    if len(eyes) == 2 and abs(eyes[0][1] - eyes[1][1]) < (3 if big else 1.5): y, w = max(e[1] for e in eyes), max(e[4] for e in eyes); eyes = [(e[0], y, e[2], e[3], w) for e in eyes]
    return keep, eyes
