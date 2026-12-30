#!/usr/bin/env python3
"""
Packs the game's sprites (assets/pixel). Each one is drawn by hand, in code: the kit and
the house rules are in px.py, the drawings in art/.

    pip install numpy pillow
    python3 tools/pixel/build.py                     draw and pack everything
    python3 tools/pixel/build.py title               only the title screen, which has a manifest of its own (OWN)
    python3 tools/pixel/build.py --show out.png bench tree0 ...     look at a few, four times the size

Ground isn't made here: js/art/ground.js draws it.
"""
import glob, importlib, json, os, re, sys, traceback
from multiprocessing import Pool
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); OUT = os.path.join(ROOT, 'assets/pixel')
sys.path[:0] = [HERE, os.path.join(HERE, 'art')]
import px
OWN = {'title': 'TITLE_DATA'}       # pages kept out of the big manifest, so they can be shown before it has loaded
for f in sorted(glob.glob(os.path.join(HERE, 'art/*.py'))):
    try: importlib.import_module(os.path.basename(f)[:-3])
    except Exception:
        if '--show' not in sys.argv: raise
        print('skipped', os.path.basename(f)); traceback.print_exc(limit=-1)

def trim(a):
    ys, xs = np.nonzero(a[..., 3])
    if not len(ys): return a[:1, :1].copy(), 0, 0
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), int(xs.min()) - px.OX, int(ys.min()) - px.OY

def draw(name):
    """All of a sprite's frames, its shadow, its night glow and its marked points."""
    A = px.ART[name]; out = {'f': []}; pts = []
    for f in range(A['frames']):
        c = px.C(); A['fn'](c, f) if A['frames'] > 1 else A['fn'](c)
        if f == 0:
            pts = c.pts
            if c.g[..., 3].any(): out['g'] = [trim(c.g)]
        if A['outline']: px.edge(c)
        if f == 0:
            s = px.cast(c, A['shadow'], A['depth'])
            if s is not None: out['s'] = [trim(s)]
        out['f'].append(trim(c.a))
    return name, out, A['pts'] if A['pts'] is not None else pts
def safe(name):
    try: return draw(name)
    except Exception: return name, None, traceback.format_exc()

def pack(items, width=1024, high=2048):
    """Shelves, tallest first. The same picture is only stored once."""
    sheets, place, seen = [], {}, {}; x = y = shelf = 0; cur = None
    for key, a in sorted(items, key=lambda it: (-it[1].shape[0], -it[1].shape[1])):
        h, w = a.shape[:2]; sig = (h, w, a.tobytes())
        if sig in seen: place[key] = seen[sig]; continue
        if cur is None or x + w + 1 > width: x = 0; y += shelf; shelf = h + 1
        if cur is None or y + h + 1 > high: cur = np.zeros((high, width, 4), 'uint8'); sheets.append([cur, 0]); x = y = 0; shelf = h + 1
        cur[y:y + h, x:x + w] = a; place[key] = seen[sig] = [len(sheets) - 1, x, y, w, h]; sheets[-1][1] = max(sheets[-1][1], y + h); x += w + 1
    return [s[0][:s[1]] for s in sheets], place

def show(path, names, z=4, wide=1500, night=False):
    sh = Image.new('RGB', (wide, 4000), (116, 185, 79)); x = y = h = 0
    for n in names:
        _, r, p = safe(n)
        if r is None: print(n, p); continue
        fr = r['f'] if len(r['f']) < 25 else [r['f'][i] for i in (8, 1, 3, 20, 13, 32, 25, 44, 37)]
        for i, (a, ox, oy) in enumerate(fr):
            im = Image.fromarray(a).resize((a.shape[1] * z, a.shape[0] * z), 0)
            if x + im.width + 16 * z > wide: x = 0; y += h + 10; h = 0
            if 's' in r and i == 0: s, sx, sy = r['s'][0]; s = Image.fromarray(s).resize((s.shape[1] * z, s.shape[0] * z), 0); sh.paste(s, (x + (sx - ox) * z, y + (sy - oy) * z), s)
            sh.paste(im, (x, y), im); x += im.width + (14 * z if 's' in r and i == 0 else 10); h = max(h, im.height)
    sh.crop((0, 0, wide, y + h + 8)).save(path)

def save(job): Image.fromarray(job[0]).save(job[1], lossless=True, quality=100, method=6)
def main():
    if sys.argv[1:2] == ['--show']: return show(sys.argv[2], [n for q in sys.argv[3:] for n in (px.ART if q == 'all' else [q] if q in px.ART else [m for m in px.ART if px.ART[m]['page'] == q])])
    path = os.path.join(OUT, 'manifest.js'); old = json.loads(re.search(r'\{.*\}', open(path, encoding='utf8').read(), re.S).group(0)); done, bad = {}, []
    only = [p for p in sys.argv[1:] if p in OWN]; names = [n for n in px.ART if not only or px.ART[n]['page'] in only]
    with Pool(os.cpu_count() or 2) as pool:
        for n, res, pts in pool.imap_unordered(safe, names, 4):
            if res is None: bad.append(n); print('FAILED', n, pts)
            else: done[n] = (res, pts, px.ART[n]['page'])
    sheets = {}
    def cut(pg, f): 
        k = old['pages'][pg][f[0]]; sheets.setdefault(k, np.array(Image.open(os.path.join(OUT, k)).convert('RGBA'))); return sheets[k][f[2]:f[2] + f[4], f[1]:f[1] + f[3]].copy(), f[5], f[6]
    kept = [n for n in old['sprites'] if n not in done and not only]
    for n in kept: s = old['sprites'][n]; done[n] = ({k: [cut(s['p'], f) for f in s[k]] for k in ('f', 's', 'g') if k in s}, s.get('pts') or [], s['p'])
    out = {'pages': {}, 'sprites': {}, 'sheetW': {}}; files_all, saves = set(), []
    for page in dict.fromkeys(p for _, _, p in done.values()):
        mine = sorted(n for n in done if done[n][2] == page); sh, place = pack([((n, k, i), f[0]) for n in mine for k, fr in done[n][0].items() for i, f in enumerate(fr)]); files = []
        for i, a in enumerate(sh): f = '%s-%d.webp' % (page, i); saves.append((a, os.path.join(OUT, f))); files.append(f)
        files_all |= set(files); out['pages'][page] = files; out['sheetW'][page] = [a.shape[1] for a in sh]
        for n in mine:
            res, pts, _ = done[n]; s = {'k': 24, 'p': page}
            for k, fr in res.items(): s[k] = [place[(n, k, i)] + [x, y] for i, (a, x, y) in enumerate(fr)]
            was = (old['sprites'].get(n) or {}).get('pts') or []; kinds = {p[0] for p in pts}
            pts = [[round(v, 3) if isinstance(v, float) else v for v in p] for p in pts] + ([p for p in was if p[0] not in kinds] if n not in kept else [])      # anything the drawing doesn't mark stays where it was
            if pts: s['pts'] = pts
            out['sprites'][n] = s
    with Pool(os.cpu_count() or 2) as pool: pool.map(save, sorted(saves, key=lambda j: -j[0].size), 1)
    for page in [p for p in OWN if p in out['pages']]:
        mine = {'pages': {page: out['pages'].pop(page)}, 'sheetW': {page: out['sheetW'].pop(page)}, 'sprites': {n: out['sprites'].pop(n) for n in sorted(n for n in out['sprites'] if out['sprites'][n]['p'] == page)}}
        with open(os.path.join(OUT, page + '.js'), 'w', encoding='utf8') as fh: fh.write('// Made by tools/pixel/build.py: where each sprite is\nvar ' + OWN[page] + ' = ' + json.dumps(mine, separators=(',', ':')) + ';\n')
    if only: print(len(done), 'drawn'); sys.exit('failed: ' + ' '.join(bad) if bad else 0)
    for f in glob.glob(os.path.join(OUT, '*.webp')):
        if os.path.basename(f) not in files_all: os.remove(f)
    with open(path, 'w', encoding='utf8') as fh: fh.write('// Made by tools/pixel/build.py: where each sprite is\nvar PIXEL_DATA = ' + json.dumps(out, separators=(',', ':')) + ';\n')
    print(len(done) - len(kept), 'drawn,', len(kept), 'kept,', sum(os.path.getsize(os.path.join(OUT, f)) for f in files_all) // 1024, 'KB')
    if bad: sys.exit('failed: ' + ' '.join(bad))

if __name__ == '__main__': main()
