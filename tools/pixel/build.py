#!/usr/bin/env python3
"""
Draws the pixel style's sprite sheets (assets/pixel) from the models in tools/blender.

    ~/bpy-venv/bin/python tools/pixel/build.py              everything (a couple of minutes on 4 cores)
    ~/bpy-venv/bin/python tools/pixel/build.py hartley      just these pages (the manifest keeps the rest)

Needs the same Python as tools/blender (see its README), plus numba: pip install numba
How a model becomes pixels is in draw.py. Ground isn't made here: js/styles/pixel/ground.js draws it.
"""
import json, os, re, sys, zlib
from multiprocessing import get_context
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); OUT = os.path.join(ROOT, 'assets/pixel')
SKIP = re.compile(r'^(g_|pv_|sq_|bd_|fd_)')       # ground


def models():
    sys.path[:0] = [os.path.join(ROOT, 'tools/blender'), HERE]
    import importlib.util, kit, draw
    draw.install()
    spec = importlib.util.spec_from_file_location('models', os.path.join(ROOT, 'tools/blender/build.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    A = m.catalogue(); draw.after(); return kit, draw, A


_ready = []
def one(name):
    if not _ready: _ready.append(models())
    kit, draw, A = _ready[0]
    try: kit.build(name, HERE)
    except Exception:
        import traceback; return name, None, traceback.format_exc()
    res, pts, meta = draw.DONE.pop(name)
    pts = [[p['kind'], p['x'], p['y'], p['g'], p.get('r', 0), p.get('c', '')] + ([p.get('big', 0) - p.get('small', 0) * .5] if p['kind'] == 'smoke' else []) for p in pts]
    return name, {k: [trim(*f) for f in v] for k, v in res.items()}, pts


def trim(a, x, y):
    ys, xs = np.nonzero(a[..., 3])
    if not len(ys): return a[:1, :1], x, y
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], x + int(xs.min()), y + int(ys.min())


def pack(items, width=1024, high=2048):
    """Shelves, tallest first. The same picture is only stored once."""
    order = sorted(items, key=lambda it: (-it[1].shape[0], -it[1].shape[1])); sheets, place, seen = [], {}, {}
    x = y = shelf = 0; cur = None
    for key, a in order:
        h, w = a.shape[:2]; sig = (h, w, a.tobytes())
        if sig in seen: place[key] = seen[sig]; continue
        if cur is None or x + w + 1 > width: x = 0; y += shelf; shelf = h + 1
        if cur is None or y + h + 1 > high: cur = np.zeros((high, width, 4), 'uint8'); sheets.append([cur, 0]); x = y = 0; shelf = h + 1
        cur[y:y + h, x:x + w] = a; place[key] = seen[sig] = [len(sheets) - 1, x, y, w, h]; sheets[-1][1] = max(sheets[-1][1], y + h); x += w + 1
    return [s[0][:s[1]] for s in sheets], place


def main():
    pool = get_context('spawn').Pool(os.cpu_count() or 2)      # before Blender loads: it changes where Python looks for modules
    os.makedirs(OUT, exist_ok=True); only = sys.argv[1:]; path = os.path.join(OUT, 'manifest.js'); _, _, A = models()
    out = json.loads(re.search(r'\{.*\}', open(path, encoding='utf8').read(), re.S).group(0)) if only else {'pages': {}, 'sprites': {}, 'sheetW': {}}
    names = [n for n in A if not SKIP.match(n) and (not only or A[n]['page'] in only)]
    names.sort(key=lambda n: -A[n]['opts'].get('cost', A[n]['opts'].get('frames', 1))); done, bad = {}, []
    with pool:
        for i, (n, res, pts) in enumerate(pool.imap_unordered(one, names)):
            if res is None: bad.append(n); print('FAILED', n, pts)
            else: done[n] = (res, pts)
            if i % 100 == 99: print(i + 1, 'of', len(names), flush=True)
    for page in dict.fromkeys(A[n]['page'] for n in names):
        items, mine = [], [n for n in done if A[n]['page'] == page]
        for n in sorted(mine):
            for key, fr in done[n][0].items():
                for i, (a, x, y) in enumerate(fr): items.append(((n, key, i), a))
        sheets, place = pack(items); files = []
        for i, a in enumerate(sheets):
            f = '%s-%d.webp' % (page, i); Image.fromarray(a).save(os.path.join(OUT, f), lossless=True, quality=100, method=6); files.append(f)
        for f in out['pages'].get(page, []):
            if f not in files: os.remove(os.path.join(OUT, f))
        out['pages'][page] = files; out['sheetW'][page] = [a.shape[1] for a in sheets]
        for n in sorted(mine):
            res, pts = done[n]; s = {'k': 24, 'p': page}
            for key, fr in res.items(): s[key] = [place[(n, key, i)] + [x, y] for i, (a, x, y) in enumerate(fr)]
            if pts: s['pts'] = pts
            out['sprites'][n] = s
    with open(path, 'w', encoding='utf8') as fh:
        fh.write('// Made by tools/pixel/build.py: where each sprite is\nvar PIXEL_DATA = ' + json.dumps(out, separators=(',', ':')) + ';\n')
    print(len(done), 'sprites,', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB')
    if bad: sys.exit('failed: ' + ' '.join(bad))


if __name__ == '__main__':
    main()
