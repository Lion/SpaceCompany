#!/usr/bin/env python3
"""
The pixel style's lettering: capitals seven pixels tall, strokes one pixel wide. Drawn here,
saved as assets/fonts/valley.woff2. An em is eight pixels, so it is only sharp when the
font-size is a multiple of 8: css/styles/pixel.css uses 16px (two screen pixels to one of these).

    pip install fonttools brotli
    python3 tools/pixel/font.py
"""
import os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

U = 128; EM = 8                                             # units in a pixel, pixels in an em
# Rows run from the top of the capitals down; the 8th and 9th rows hang below the line.
ART = r"""
A .###. #...# #...# ##### #...# #...# #...#
B ####. #...# #...# ####. #...# #...# ####.
C .###. #...# #.... #.... #.... #...# .###.
D ####. #...# #...# #...# #...# #...# ####.
E ##### #.... #.... ####. #.... #.... #####
F ##### #.... #.... ####. #.... #.... #....
G .###. #...# #.... #.### #...# #...# .###.
H #...# #...# #...# ##### #...# #...# #...#
I ### .#. .#. .#. .#. .#. ###
J ..### ...#. ...#. ...#. ...#. #..#. .##..
K #...# #..#. #.#.. ##... #.#.. #..#. #...#
L #... #... #... #... #... #... ####
M #...# ##.## #.#.# #.#.# #...# #...# #...#
N #...# ##..# ##..# #.#.# #..## #..## #...#
O .###. #...# #...# #...# #...# #...# .###.
P ####. #...# #...# ####. #.... #.... #....
Q .###. #...# #...# #...# #.#.# #..#. .##.#
R ####. #...# #...# ####. #.#.. #..#. #...#
S .###. #...# #.... .###. ....# #...# .###.
T ##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..
U #...# #...# #...# #...# #...# #...# .###.
V #...# #...# #...# #...# #...# .#.#. ..#..
W #...# #...# #...# #.#.# #.#.# ##.## #...#
X #...# #...# .#.#. ..#.. .#.#. #...# #...#
Y #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..
Z ##### ....# ...#. ..#.. .#... #.... #####
a .... .... .##. ...# .### #..# .###
b #... #... ###. #..# #..# #..# ###.
c .... .... .##. #..# #... #..# .##.
d ...# ...# .### #..# #..# #..# .###
e .... .... .##. #..# #### #... .###
f .## #.. ### #.. #.. #.. #..
g .... .... .### #..# #..# #..# .### ...# .##.
h #... #... ###. #..# #..# #..# #..#
i # . # # # # #
j ..# ... ..# ..# ..# ..# ..# #.# .#.
k #... #... #..# #.#. ##.. #.#. #..#
l #. #. #. #. #. #. .#
m ..... ..... ####. #.#.# #.#.# #.#.# #.#.#
n .... .... ###. #..# #..# #..# #..#
o .... .... .##. #..# #..# #..# .##.
p .... .... ###. #..# #..# #..# ###. #... #...
q .... .... .### #..# #..# #..# .### ...# ...#
r ... ... #.# ##. #.. #.. #..
s .... .... .### #... .##. ...# ###.
t .#. .#. ### .#. .#. .#. .##
u .... .... #..# #..# #..# #..# .###
v ..... ..... #...# #...# #...# .#.#. ..#..
w ..... ..... #...# #.#.# #.#.# #.#.# .#.#.
x .... .... #..# #..# .##. #..# #..#
y .... .... #..# #..# #..# #..# .### ...# .##.
z .... .... #### ...# .##. #... ####
0 .###. #...# #...# #...# #...# #...# .###.
1 ..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.
2 .###. #...# ....# ..##. .#... #.... #####
3 .###. #...# ....# ..##. ....# #...# .###.
4 ...#. ..##. .#.#. #..#. ##### ...#. ...#.
5 ##### #.... ####. ....# ....# #...# .###.
6 .###. #.... #.... ####. #...# #...# .###.
7 ##### ....# ....# ...#. ..#.. ..#.. ..#..
8 .###. #...# #...# .###. #...# #...# .###.
9 .###. #...# #...# .#### ....# ....# .###.
. . . . . . . #
, .. .. .. .. .. .# .# #.
: . . # . . # .
; .. .. .# .. .. .# .# #.
! # # # # # . #
? .###. #...# ....# ..##. ..#.. ..... ..#..
' # # . . . . .
" #.# #.# ... ... ... ... ...
` #. .# .. .. .. .. ..
( .# #. #. #. #. #. .#
) #. .# .# .# .# .# #.
[ ## #. #. #. #. #. ##
] ## .# .# .# .# .# ##
{ ..# .#. .#. #.. .#. .#. ..#
} #.. .#. .#. ..# .#. .#. #..
/ ...# ...# ..#. ..#. .#.. .#.. #...
\ #... #... .#.. .#.. ..#. ..#. ...#
| # # # # # # # # #
- ... ... ... ### ... ... ...
_ .... .... .... .... .... .... ####
+ ..... ..#.. ..#.. ##### ..#.. ..#.. .....
= .... .... #### .... #### .... ....
* ... #.# .#. #.# ... ... ...
< ...# ..#. .#.. #... .#.. ..#. ...#
> #... .#.. ..#. ...# ..#. .#.. #...
# .#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.
$ ..#.. .#### #.#.. .###. ..#.# ####. ..#..
% ##..# ##..# ...#. ..#.. .#... #..## #..##
& .##.. #..#. #.#.. .#... #.#.# #..#. .##.#
@ .###. #...# #.### #.#.# #.### #.... .###.
^ .#. #.# ... ... ... ... ...
~ ..... ..... .#..# #.#.# #..#. ..... .....
""".strip('\n').split('\n')
MORE = {'·': '. . . # . . .', '•': '.. .. ## ## ## .. ..', '−': '..... ..... ..... ##### ..... ..... .....', '–': '.... .... .... #### .... .... ....', '—': '...... ...... ...... ###### ...... ...... ......',
        '×': '..... ..... #...# .#.#. ..#.. .#.#. #...#', '✓': '...... .....# ....#. #..#.. .##... ..#... ......', '▸': '... #.. ##. ### ##. #.. ...', '▾': '..... ..... ##### .###. ..#.. ..... .....',
        '‘': '.# #. #. .. .. .. ..', '’': '.# .# #. .. .. .. ..', '“': '.#.# #.#. #.#. .... .... .... ....', '”': '.#.# .#.# #.#. .... .... .... ....', '…': '..... ..... ..... ..... ..... ..... #.#.#',
        'é': '..#. .#.. .##. #..# #### #... .###', '°': '.#. #.# .#. ... ... ... ...', '£': '..##. .#..# .#... ####. .#... .#... #####', '→': '..... ..#.. ...#. ##### ...#. ..#.. .....', '←': '..... ..#.. .#... ##### .#... ..#.. .....'}
glyphs = {l[0]: l[2:].split() for l in ART}; glyphs.update({k: v.split() for k, v in MORE.items()})

def outline(rows):
    """Trace round the pixels, so there are no seams between them."""
    on = {(x, 6 - j) for j, r in enumerate(rows) for x, c in enumerate(r) if c == '#'}; edges = {}
    for x, y in on:
        for a, b, n in (((x, y), (x, y + 1), (x - 1, y)), ((x, y + 1), (x + 1, y + 1), (x, y + 1)), ((x + 1, y + 1), (x + 1, y), (x + 1, y)), ((x + 1, y), (x, y), (x, y - 1))):
            if n not in on: edges.setdefault(a, []).append(b)
    pen = TTGlyphPen(None)
    while edges:
        a = min(edges); path = [a]; d = None
        while True:
            opts = edges[path[-1]]; q = path[-1]
            b = next((o for o in opts if d and (o[0] - q[0], o[1] - q[1]) == (d[1], -d[0])), opts[0]); opts.remove(b)      # at a corner two pixels share, keep to this one
            if not opts: del edges[q]
            d = (b[0] - q[0], b[1] - q[1])
            if b == a: break
            path.append(b)
        n = len(path); path = [p for i, p in enumerate(path) if (path[i - 1][0] - p[0]) * (path[(i + 1) % n][1] - p[1]) != (path[i - 1][1] - p[1]) * (path[(i + 1) % n][0] - p[0])]
        pen.moveTo(tuple(v * U for v in path[0])); [pen.lineTo(tuple(v * U for v in p)) for p in path[1:]]; pen.closePath()
    return pen.glyph()

def main():
    order = ['.notdef', 'space'] + ['u%04X' % ord(c) for c in glyphs]; box = ['####', '#..#', '#..#', '#..#', '#..#', '#..#', '####']
    G = {'.notdef': outline(box), 'space': TTGlyphPen(None).glyph()}; W = {'.notdef': (5 * U, 0), 'space': (3 * U, 0)}
    for c, rows in glyphs.items():
        assert len({len(r) for r in rows}) == 1, c
        n = 'u%04X' % ord(c); G[n] = outline(rows); W[n] = ((len(rows[0]) + 1) * U, min(r.index('#') for r in rows if '#' in r) * U)
    fb = FontBuilder(EM * U, isTTF=True); fb.setupGlyphOrder(order); cm = {ord(c): 'u%04X' % ord(c) for c in glyphs}; cm[32] = cm[0xA0] = 'space'; fb.setupCharacterMap(cm); fb.setupGlyf(G); fb.setupHorizontalMetrics(W)
    fb.setupHorizontalHeader(ascent=9 * U, descent=-2 * U); fb.setupNameTable({'familyName': 'Valley', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=9 * U, sTypoDescender=-2 * U, sTypoLineGap=0, usWinAscent=9 * U, usWinDescent=2 * U, sxHeight=5 * U, sCapHeight=7 * U); fb.setupPost(underlinePosition=-2 * U, underlineThickness=U)
    fb.font.flavor = 'woff2'; fb.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/fonts/valley.woff2')); print(len(glyphs), 'letters')
if __name__ == '__main__': main()
