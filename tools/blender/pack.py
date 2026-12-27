#!/usr/bin/env python3
"""
Packs the renders in tools/blender/out into the game's atlas:

    python pack.py              every page
    python pack.py hartley      one page (the others keep what they have)

Writes assets/art/<page>-<n>.webp and assets/art/manifest.js. Each sprite is trimmed to
what you can see. The manifest holds, per sprite: pixels per tile, its frames
[sheet, x, y, w, h, offset x, offset y] (offsets from the sprite's anchor, in its own pixels),
its ground shadow and its night glow (both at half size), and the points it marked.
"""
import json, os, sys, re
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get('SC_OUT', os.path.join(HERE, 'out')); DST = os.path.join(HERE, '..', '..', 'assets', 'art'); MAX = 2048
sys.path.insert(0, HERE)

def trim(im, thr=3):
    a = np.asarray(im)[:, :, 3]; ys = np.where(a.max(1) > thr)[0]; xs = np.where(a.max(0) > thr)[0]
    if not len(ys): return im.crop((0, 0, 1, 1)), 0, 0
    b = (xs[0], ys[0], xs[-1] + 1, ys[-1] + 1); return im.crop(b), int(b[0]), int(b[1])

def clean_shadow(im):
    """The catcher picks up a faint haze to its edges: take that off, soften the rim, cap the darkest part."""
    a = np.asarray(im)[:, :, 3].astype(np.float32) / 255; h, w = a.shape
    base = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])); t = max(.05, base + .035); a = np.clip((a - t) / (1 - t), 0, 1)
    yy, xx = np.mgrid[0:h, 0:w]; e = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)) / 12.0; a = np.minimum(a * 1.15, .62) * np.clip(e, 0, 1)
    o = np.zeros((h, w, 4), np.uint8); o[..., 0] = 26; o[..., 1] = 24; o[..., 2] = 58; o[..., 3] = (a * 255).astype(np.uint8); return Image.fromarray(o)

class Sheet:
    """Shelf packing: tall things first."""
    def __init__(s, w): s.w = w; s.shelves = []; s.h = 0
    def put(s, w, h):
        best = None
        for sh in s.shelves:
            if sh[2] + w <= s.w and h <= sh[1] and (best is None or sh[1] < best[1]): best = sh
        if best is None:
            if s.h + h > MAX: return None
            best = [s.h, h, 0]; s.shelves.append(best); s.h += h
        x = best[2]; best[2] += w; return x, best[0]

def pack(page, names):
    items = []; S = {}
    for n in names:
        j = json.load(open(os.path.join(OUT, n + '.json'))); e = {'k': j['ppt'], 'f': []}; S[n] = e
        if j.get('points'): e['pts'] = [[p['kind'], p['x'], p['y'], p['g'], p.get('r', 0), p.get('c', '')] + ([p.get('big', 0) - p.get('small', 0) * .5] if p['kind'] == 'smoke' else []) for p in j['points']]
        if j.get('tile'): e['tile'] = j['tile']
        seen = {}
        for i, f in enumerate(j['frames']):
            im = Image.open(os.path.join(OUT, f)).convert('RGBA')
            if j.get('tile'): im.putalpha(255); im, ox, oy = im, 0, 0
            else: im, ox, oy = trim(im)
            e['f'].append(None); key = im.tobytes()
            if key in seen: seen[key].append((e['f'], i)); continue
            seen[key] = [(e['f'], i)]; items.append((im, seen[key], ox - j['ax'], oy - j['ay']))
        for k, fn in (('shadow', clean_shadow), ('glow', None)):
            if k in j:
                im = Image.open(os.path.join(OUT, j[k]['file'])).convert('RGBA'); im = fn(im) if fn else im; im, ox, oy = trim(im)
                if im.width < 2: continue
                e[k[0]] = [None]; items.append((im, [(e[k[0]], 0)], round(ox - j[k]['ax'], 1), round(oy - j[k]['ay'], 1)))
    items.sort(key=lambda t: (-t[0].height, -t[0].width)); area = sum((i[0].width + 2) * (i[0].height + 2) for i in items); W = min(MAX, max(max(i[0].width for i in items) + 2, 256 * -(-int((area * 1.12) ** .5) // 256)))
    sheets = []; place = []
    for im, refs, ox, oy in items:
        w, h = im.width + 2, im.height + 2
        for k, sh in enumerate(sheets):
            p = sh.put(w, h)
            if p: break
        else: sheets.append(Sheet(W)); k = len(sheets) - 1; p = sheets[k].put(w, h)
        place.append((k, p)); r = [k, p[0] + 1, p[1] + 1, im.width, im.height, ox, oy]
        for lst, i in refs: lst[i] = r
    files = []
    for k, sh in enumerate(sheets):
        big = Image.new('RGBA', (W, sh.h))
        for (im, _, _, _), (kk, p) in zip(items, place):
            if kk == k: big.paste(im, (p[0] + 1, p[1] + 1))
        fn = f'{page}-{k}.webp'; big.save(os.path.join(DST, fn), 'WEBP', quality=86, alpha_quality=88, method=5); files.append(fn)
    return files, S, sum(W * s.h for s in sheets), W

def main():
    from build import catalogue
    A = catalogue(); pages = {}
    for n, a in A.items():
        if os.path.exists(os.path.join(OUT, n + '.json')): pages.setdefault(a['page'], []).append(n)
        elif not sys.argv[1:] or a['page'] in sys.argv[1:]: print('not rendered yet:', n)
    os.makedirs(DST, exist_ok=True); mf = os.path.join(DST, 'manifest.js'); M = {'pages': {}, 'sprites': {}}
    if os.path.exists(mf): M = json.loads(re.search(r'ART_DATA = (.*);', open(mf).read(), re.S).group(1))
    for p in (sys.argv[1:] or pages):
        for f in M['pages'].get(p, []):
            q = os.path.join(DST, f); os.path.exists(q) and os.remove(q)
        for n in [n for n, s in M['sprites'].items() if s['p'] == p]: del M['sprites'][n]
        files, S, px, W = pack(p, pages[p]); M['pages'][p] = files; M.setdefault('sheetW', {})[p] = [W] * len(files)
        for n, s in S.items(): s['p'] = p; M['sprites'][n] = s
        print(f"{p:10} {len(S):4} sprites  {len(files)} sheets  {sum(os.path.getsize(os.path.join(DST, f)) for f in files) / 1e6:.2f} MB  {px * 4 / 1e6:.0f} MB in memory")
    open(mf, 'w').write('/* Written by tools/blender/pack.py: do not edit. */\nvar ART_DATA = ' + json.dumps(M, separators=(',', ':')) + ';\n')
    print('total', round(sum(os.path.getsize(os.path.join(DST, f)) for f in os.listdir(DST)) / 1e6, 2), 'MB')
if __name__ == '__main__': main()
