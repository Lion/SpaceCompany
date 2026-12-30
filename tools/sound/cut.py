#!/usr/bin/env python3
"""
Cuts the game's recordings from the originals: python3 tools/sound/cut.py <folder of originals>

The originals are field recordings from Radio Aporee (radio.aporee.org), given to the public domain by the
people who made them, and kept at https://archive.org/details/aporee_<id>. They're too big to keep here.
Each line below: name, recording, start and end in seconds, and what to take out (hp: rumble, lp: hiss and words).

loops go on and on: js/sound.js plays two at once, out of step, so you never hear the join.
shots happen now and then: several of each, one after another in one file, a little silence between.
"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'assets', 'sound')
LOOPS = [
    ('sea', '37577_43022', 104, 140, dict(hp=40)), ('shore', '35567_40838', 75, 111, dict(hp=60)), ('harbour', '14730_17182', 132, 166, dict(hp=120)),
    ('rigging', '19895_23154', 122, 156, dict(hp=300)), ('stream', '16521_19143', 37, 71, dict(hp=80)), ('lake', '30901_35532', 122, 156, dict(hp=200)),
    ('dawn', '53172_60759', 36, 74, dict(hp=500)), ('birds', '45368_51521', 102, 138, dict(hp=800)), ('crickets', '51783_62256', 16, 48, dict(hp=1200)),
    ('trees', '21474_24981', 32, 66, dict(hp=120)), ('gusts', '21474_24981', 118, 156, dict(hp=90)), ('gale', '30717_35328', 42, 82, dict(hp=50)),
    ('leaves', '58350_66941', 62, 96, dict(hp=300)), ('downpour', '52865_60398', 102, 136, dict(hp=80)), ('fire', '27776_32009', 12, 46, dict(hp=60)),
    ('crowd', '16461_19081', 62, 94, dict(hp=150, lp=2600)), ('pub', '39464_45112', 22, 58, dict(hp=120, lp=2200)),
]
SHOTS = [
    ('gulls', [('12919_15140', 200, 204), ('12919_15140', 204, 208), ('16461_19081', 150, 156), ('16461_19081', 163, 167), ('16431_19043', 70, 74), ('16431_19043', 197, 202)], dict(hp=600)),
    ('owl', [('43984_50047', 9, 17), ('43984_50047', 38.5, 46), ('43984_50047', 74.5, 82)], dict(hp=250, lp=1800)),
    ('thunder', [('19025_22067', 8, 22), ('19025_22067', 60, 74), ('19025_22067', 118, 132), ('19025_22067', 193, 207)], dict(lp=3000)),
    ('hammer', [('33686_38756', 20, 26), ('33686_38756', 39, 43), ('33686_38756', 71, 77)], dict(hp=200)),
    ('purr', [('16612_19301', 42, 50)], dict(hp=30, lp=2500)), ('meow', [('25263_29299', 0, 19)], dict(hp=250)),
]
def flt(o, fade, n):
    return ','.join([k + 'pass=f=%d' % o[k[0] + 'p'] for k in ('high', 'low') if k[0] + 'p' in o] + ['afade=t=in:d=%g' % fade, 'afade=t=out:st=%g:d=%g' % (n - fade, fade)])
def level(path):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return tuple(float(re.search(k + r'_volume: (-?[\d.]+)', e).group(1)) for k in ('mean', 'max'))
def run(*a): subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *a], check=True)
def main(src):
    find = lambda i: os.path.join(src, next(f for f in os.listdir(src) if i in f)); os.makedirs(OUT, exist_ok=True); tmp = os.path.join(src, '_cut'); os.makedirs(tmp, exist_ok=True); out = {}
    for name, i, a, b, o in LOOPS:
        w = os.path.join(tmp, name + '.wav'); run('-ss', str(a), '-t', str(b - a), '-i', find(i), '-ac', '1', '-ar', '32000', '-af', flt(o, .01, b - a), w); mean, top = level(w)
        # as loud as each other, with the odd peak held down
        run('-i', w, '-af', 'volume=%.1fdB,alimiter=limit=0.8:level=0' % (-24 - mean), '-b:a', '56k', os.path.join(OUT, name + '.mp3')); out[name] = dict(loop=1)
    for name, cuts, o in SHOTS:
        at, parts, marks = 0, [], []
        for k, (i, a, b) in enumerate(cuts):
            w = os.path.join(tmp, '%s%d.wav' % (name, k)); run('-ss', str(a), '-t', str(b - a), '-i', find(i), '-ac', '1', '-ar', '32000', '-af', flt(o, .12, b - a), w); mean, top = level(w)
            v = os.path.join(tmp, '%s%d_.wav' % (name, k)); run('-i', w, '-af', 'volume=%.1fdB,apad=pad_dur=0.3' % (-4 - top), v); parts.append(v); marks.append([round(at + .02, 2), b - a]); at += b - a + .3
        l = os.path.join(tmp, name + '.txt'); open(l, 'w').write(''.join("file '%s'\n" % p for p in parts)); run('-f', 'concat', '-safe', '0', '-i', l, '-b:a', '64k', os.path.join(OUT, name + '.mp3')); out[name] = dict(shots=marks)
    print(json.dumps(out))
if __name__ == '__main__': main(sys.argv[1])
