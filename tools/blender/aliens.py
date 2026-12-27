"""Heads, bodies and clothes for everyone who isn't from Hartley."""
from kit import *
from kit import _finish
from people import *
from people import look
import nature as N
from icons import _torus
P = lambda c, g=0, l=0: mat(c, 'paint', glow=g, lit=l)

def headkind(f): setattr(Doll, 'head_' + f.__name__, f); return f

@headkind
def ooli(s, skin):
    """The Ooli: one big friendly eye, two feelers, a wide soft head."""
    g = s.k.get; ball(HEAD * 1.08, (0, 0, -.02), skin, rz=HEAD * .92, parent=s.head, sub=4, lump=.03)
    e = empty(on_head(0, 4, k=.92), s.head); ball(.152, (0, 0, 0), mat('#fffdf4', 'clay'), ry=.07, parent=e, sub=4); ir = empty((0, -.06, 0), e); ball(.088, (0, 0, 0), mat(g('iris', '#ff7a4a'), 'glass'), ry=.022, parent=ir, sub=3); ball(.052, (0, -.016, 0), mat('#2b2233', 'glass'), ry=.014, parent=ir, sub=3); ball(.022, (-.03, -.03, .035), mat('#ffffff', 'clay', glow=.7), ry=.008, parent=ir, sub=2); s.eyes = [e]
    s.smile(el=-32, w=13); f = g('feel', '#ffd34d')
    for sx in (-1, 1): tube([(sx * .12, 0, .24), (sx * .17, .01, .38), (sx * .25, -.03, .46)], .02, skin, parent=s.head); ball(.055, (sx * .26, -.03, .47), mat(f, 'clay', glow=.5, lit=3), parent=s.head, sub=3)
    [ball(.03, on_head(sx * a, el, k=1.02), mat(g('spots', '#ffffff'), 'clay'), ry=.012, parent=s.head, sub=2) for sx in (-1, 1) for a, el in ((52, 20), (66, 4), (58, -14))]
    ch = mat(g('blush', '#ff8f8f'), 'skin'); [ball(.04, on_head(sx * 40, -22, k=1.0), ch, ry=.012, rz=.026, rot=(0, 0, sx * 40), parent=s.head, sub=3) for sx in (-1, 1)]
@headkind
def robot(s, skin):
    g = s.k.get; box(.58, .5, .44, (0, 0, -.22), skin, r=.13, parent=s.head); box(.46, .05, .29, (0, -.245, -.14), mat('#1f2a44', 'glass'), r=.09, parent=s.head); c = g('eyecol', '#7df4ff'); m = mat(c, 'clay', glow=2, lit=7)
    for sx in (-1, 1): e = empty((sx * .11, -.275, .02), s.head); s.eyes.append(e); ball(.045, (0, 0, 0), m, ry=.012, rz=.055, parent=e, sub=3); cyl(.075, .07, (sx * .285, 0, .0), P(g('trim2', '#ff7d4d')), rot=(0, sx * 90, 0), r=.02, parent=s.head)
    tube([(-.05, -.275, -.075), (0, -.277, -.095), (.05, -.275, -.075)], .009, m, parent=s.head); tube([(0, 0, .2), (0, 0, .34)], .015, mat('#7e879b', 'metal'), parent=s.head); ball(.045, (0, 0, .36), mat(g('bulb', '#ff6b5a'), 'glass', glow=1.6, lit=9), parent=s.head, sub=3)
@headkind
def ghost(s, skin):
    """Barnard's people: a hood with a soft light inside."""
    g = s.k.get; h = mat(g('hood', '#7f92d8'), 'cloth', glow=.12, lit=.5); shell(HEAD, lambda c: math.hypot(c.x / .66, (c.z + .08) / .60) - 1 if c.y < 0 else 1, h, s.head, out=1.2, inn=.72, sz=1.02); ball(HEAD * .86, (0, .02, -.01), mat('#26305e', 'clay'), parent=s.head, sub=4); m = mat(g('eyecol', '#c8f4ff'), 'clay', glow=2.6, lit=8)
    for sx in (-1, 1): e = empty(on_head(sx * 20, -5, k=.93), s.head); s.eyes.append(e); ball(.043, (0, -.01, 0), m, ry=.014, rz=.058, parent=e, sub=3)
    lathe([(.14, .22), (.09, .36), (.03, .47), (0, .5)], m=h, rot=(-24, 0, 0), parent=s.head)
    if g('crown'): [N.prism(.2 + .07 * (i % 2 == 0), .04, (.28 * math.sin(a), -.28 * math.cos(a), .16), mat('#c8f4ff', 'crystal', glow=.8, lit=3), (0, 0, 0)).__setattr__('parent', s.head) for i, a in enumerate([(k - 2) * .5 for k in range(5)])]
@headkind
def flame(s, skin):
    """Sirius's people: warm little fires, with hair that never holds still."""
    g = s.k.get; ball(HEAD, (0, 0, 0), skin, rz=HEAD * .95, parent=s.head, sub=4); s.eyeset(col='#5a2438', glow=0); s.smile(); a, b = g('f1', '#ff8a2e'), g('f2', '#ffd34d'); s.fl = []
    for x, y, z, r, h, c in [(0, .05, .16, .22, .50, a), (-.17, .04, .10, .15, .34, a), (.17, .04, .10, .15, .36, a), (0, -.09, .19, .13, .32, b), (-.1, .14, .1, .16, .36, a), (.11, .15, .1, .15, .32, a), (-.08, -.03, .22, .09, .3, b)]: e = empty((x, y, z), s.head); lathe([(r * .7, -.04), (r, h * .22), (r * .62, h * .6), (0, h)], m=mat(c, 'clay', glow=1.0, lit=4), parent=e, n=20); s.fl.append(e)
    ch = mat(g('blush', '#ff7a4a'), 'skin'); [ball(.044, on_head(sx * 37, -20, k=.985), ch, ry=.01, rz=.03, rot=(0, 0, sx * 37), parent=s.head, sub=3) for sx in (-1, 1)]
@headkind
def cat(s, skin):
    """Nyx, who keeps the gates."""
    ball(HEAD, (0, 0, 0), skin, rz=HEAD * .92, parent=s.head, sub=4); [lathe([(.11, 0), (.075, .12), (0, .25)], (sx * .2, .02, .2), skin, rot=(0, sx * 20, 0), parent=s.head, n=20) for sx in (-1, 1)]; [lathe([(.06, 0), (.04, .08), (0, .17)], (sx * .195, -.05, .215), mat('#ff9fc4', 'clay'), rot=(6, sx * 20, 0), parent=s.head, n=16) for sx in (-1, 1)]; s.eyeset(24, -4, .042, .062, '#ffe27a', 1.2, False); [ball(.014, (0, -.018, 0), mat('#2b2233', 'clay'), ry=.006, rz=.05, parent=e, sub=2) for e in s.eyes]; ball(.022, on_head(0, -17, k=1.0), mat('#ff9fc4', 'clay'), parent=s.head, sub=2); s.smile(-28, 9, '#e8d8ff'); [ball(.022, on_head(a, 34, k=1.0), mat('#fff2b0', 'clay', glow=1.2, lit=5), ry=.01, parent=s.head, sub=2) for a in (-16, 0, 16)]
@headkind
def horned(s, skin):
    g = s.k.get; ball(HEAD * 1.02, (0, 0, 0), skin, rz=HEAD * .94, parent=s.head, sub=4); hc = mat(g('horn', '#fff2dc'), 'clay'); [tube([(sx * .2, 0, .18), (sx * .34, -.02, .30), (sx * .33, -.06, .46)], .055, hc, parent=s.head, taper=.25) for sx in (-1, 1)]; s.eyeset(21, -5, .04, .05, g('eyecol', '#ffe27a'), .8); [tube([on_head(sx * 9, 7, k=1.02), on_head(sx * 32, 16, k=1.02)], .016, mat(g('horn', '#fff2dc'), 'clay'), parent=s.head) for sx in (-1, 1)]; s.smile(-26, 10); [lathe([(.016, 0), (0, .05)], on_head(sx * 9, -23, k=1.0), mat('#ffffff', 'clay'), parent=s.head, n=10) for sx in (-1, 1)]
@headkind
def gem(s, skin):
    """The Hyacinites: faceted heads that glow with thought."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=HEAD * 1.06); o = _finish(bm, 'g', (0, 0, 0), skin, (0, 0, 20), s.head, .02, 2, 5); s.eyeset(20, -6, .036, .055); s.smile(); [N.prism(h, .055, (x, .04, .24), skin, (0, a, 0)).__setattr__('parent', s.head) for x, h, a in ((0, .3, 0), (-.12, .2, -18), (.12, .2, 18))]
@headkind
def fish(s, skin):
    """The Movitons: big ears, bigger eyes."""
    ball(HEAD, (0, 0, 0), skin, rz=HEAD * .88, parent=s.head, sub=4); [ball(.2, (sx * .38, .05, .08), skin, ry=.05, rz=.13, rot=(0, -sx * 28, sx * 20), parent=s.head, sub=3) for sx in (-1, 1)]; [ball(.13, (sx * .39, .0, .08), mat('#ffb0c8', 'clay'), ry=.03, rz=.08, rot=(0, -sx * 28, sx * 20), parent=s.head, sub=3) for sx in (-1, 1)]; s.eyeset(24, -2, .062, .075, '#1f2a3a'); s.smile(-30, 9)
@headkind
def overlord(s, skin):
    ball(HEAD, (0, 0, 0), mat('#1a1030', 'clay'), parent=s.head, sub=4); shell(HEAD, lambda c: math.hypot(c.x / .72, (c.z + .02) / .52) - 1 if c.y < 0 else 1, mat('#4a2a7a', 'cloth'), s.head, out=1.18, inn=.8); s.eyeset(21, -3, .05, .036, '#ff6bd6', 3.2, False); gd = mat('#ffc93a', 'gold'); _torus(.33, .035, (0, .02, .17), (0, 0, 0), gd).parent = s.head
    for i in range(7): a = (i - 3) * .52; lathe([(.045, 0), (.03, .12), (0, .22 + .12 * (3 - abs(i - 3)) / 3)], (.33 * math.sin(a), .02 - .33 * math.cos(a), .18), gd, parent=s.head, n=16)
    ball(.055, (0, -.34, .24), mat('#ff6bd6', 'crystal', glow=2, lit=8), parent=s.head, sub=3); [ball(.05, (x, .1, z), mat('#c86bff', 'crystal', glow=2, lit=7), parent=s.head, sub=3) for x, z in ((-.5, .3), (.5, .34))]

def cape(col, lining=None):
    def f(s): shell(.27, lambda c: c.y - .05, mat(col, 'cloth'), s.body, (0, .02, .02), out=1.12, inn=.6, sz=1.25)
    return f
def pads(col):
    def f(s): [ball(.095, (sx * .19, 0, .27), mat(col, 'paint'), rz=.06, parent=s.body, sub=3) for sx in (-1, 1)]
    return f
def medal(col):
    def f(s): ball(.05, (0, -.2, .17), mat(col, 'gold'), ry=.02, parent=s.body, sub=3)
    return f
def visor(col, glow=.4):
    def f(s): shell(HEAD, lambda c: min(-c.y - .35, .30 - abs(c.z + .06)), mat(col, 'glass', glow=glow), s.head, out=1.1, inn=.85, sz=.95)
    return f
def goggles(up=True):
    def f(s):
        for sx in (-1, 1): p = on_head(sx * 20, 34 if up else -5, k=1.12); cyl(.08, .05, p, mat('#ffc93a', 'gold'), rot=(62 if up else 95, 0, sx * 18), r=.012, parent=s.head); q = on_head(sx * 20, 34 if up else -5, k=1.24); ball(.066, q, mat('#8fd8ff', 'glass'), ry=.03, rz=.05, parent=s.head, sub=3)
    return f
def sword(s): pass

# The crews of the solar system
look('robot', kind='robot', skin='#dfe5ee', skinkind='paint', top='#dfe5ee', topkind='paint', legs='#7e879b', shoes='#454b60', gloves='#ff7d4d', extras=[chest('#3f8fd8')])
look('scientist', skin='#c98d65', hair=('buns', '#2f2430'), top='#ffd34d', legs='#5a6078', shoes='#454b60', gloves='#3fb8b0', extras=[coat('#fdfaf2'), goggles()])
look('commander', skin='#8d5a3f', hair=('short', '#2c1f26'), top='#d2503a', legs='#3a4058', shoes='#2c3044', gloves='#fbf4e6', topkind='paint', extras=[pads('#ffc93a'), medal('#ffc93a'), ring_collar('#fbf4e6'), pack('#a83a2c')])
look('prospector', skin='#eab08a', hair=('bald', '#d8d2c8'), browcol='#d8d2c8', top='#c8873f', legs='#5f6f94', shoes='#6a4634', wide=1.12, extras=[beard('#e6e0d6', 1.4), brim('#a5673c', '#ffc93a', .42, .22), goggles()])
look('diver', skin='#f0b890', hair=('pony', '#3f8fd8'), tie='#ffffff', top='#2f6fb8', topkind='paint', legs='#2f6fb8', shoes='#ffc93a', gloves='#ffc93a', extras=[goggles(), ring_collar('#ffc93a'), pack('#ffc93a')])
look('professor', skin='#f2c4a0', hair=('curly', '#f4f0ea'), browcol='#e6e0d6', top='#8a5a78', legs='#6d5a4a', shoes='#4a3428', extras=[glasses(), tie('#ffc93a'), satchel('#7a4a2f')])
look('keeper', skin='#e8a878', hair=('bald', '#e8d8b0'), browcol='#fff2dc', robe=True, top='#f0a23a', trim='#fff2b0', shoes='#8a4a2a', extras=[beard('#fff2dc', 1.5), medal('#ffd34d'), cape('#c8503a')])
# Ool-Kanar
OO = dict(kind='ooli', topkind='cloth')
look('envoy', skin='#6fc99a', top='#8a4a9a', robe=True, trim='#ffd34d', feel='#ffd34d', extras=[medal('#ffd34d'), cape('#c8506a')], **OO)
for i, (sk, tp, tr, fe, ir) in enumerate([('#6fc99a', '#ff9a6a', '#fff2dc', '#ff8fb0', '#e0506a'), ('#ff9a8a', '#3f9a94', '#ffd34d', '#8ff0d8', '#3f7ad8'), ('#b79cf0', '#ffd06a', '#ffffff', '#ff9a6a', '#58a53a'), ('#8fd8d0', '#d0608a', '#fff2dc', '#ffd34d', '#a0508a'), ('#f0c06a', '#7a5ac8', '#8ff0d8', '#ff7d6b', '#2f8f8a'), ('#e88fc0', '#3f6fa8', '#ffd34d', '#8ff0d8', '#ff7a4a')]):
    look(f'ooliCitizen{i}', skin=sk, top=tp, trim=tr, feel=fe, iris=ir, legs=tp, shoes=tr, robe=i % 2 == 0, size=[.95, 1, .88, 1, 1.05, 1][i], extras=[[scarf(tr)], [apron(tr, fe)], [], [scarf('#fff2dc')], [satchel('#7a4a2f')], [pads('#ffd34d'), medal('#ffd34d')]][i], **OO)
# The Silent City
look('watcher', kind='ghost', skin='#7f92d8', hood='#5a6fd0', robe='floor', floaty=True, top='#5a6fd0', trim='#c8f4ff', crown=True, size=1.12, extras=[medal('#c8f4ff'), cape('#38468f')])
for i, (h, e) in enumerate([('#8fa4e6', '#c8f4ff'), ('#a8b8e0', '#ffe9c8'), ('#c0a8e8', '#ffd0f0'), ('#7fb8d8', '#d8fff4'), ('#96a0c8', '#c8f4ff'), ('#b0c8e8', '#e8d8ff')]): look(f'barnardCitizen{i}', kind='ghost', skin=h, skinkind='cloth', hood=h, eyecol=e, robe='floor', floaty=True, top=h, trim='#e8f4ff', size=[1, .92, 1, 1.04, .86, 1][i], extras=[[], [], [scarf('#ffd0f0')], [satchel('#5a6fa0')], [], [scarf('#c8f4ff')]][i])
# Brightspire
look('ember', kind='flame', skin='#ffd9a0', skinglow=.12, skinlit=.6, top='#ffffff', trim='#ffc93a', robe=True, size=1.05, extras=[medal('#ffc93a'), cape('#ff8a4a')])
for i, (sk, a, b, tp) in enumerate([('#ffe0b0', '#ff8a2e', '#ffd34d', '#ffffff'), ('#ffd0a8', '#ff5f4a', '#ffb02e', '#ffe9b8'), ('#fff0c8', '#ffb02e', '#fff2a0', '#f0e2ff'), ('#dff4ff', '#4fb0ff', '#d8f8ff', '#ffffff'), ('#ffe0d8', '#ff6fa8', '#ffc8e0', '#fff2dc'), ('#f0ffd8', '#7fd84a', '#f0ff9a', '#ffffff')]): look(f'siriusCitizen{i}', kind='flame', skin=sk, skinglow=.1, skinlit=.5, f1=a, f2=b, blush=a, top=tp, legs='#e8d8b0', shoes='#ffc93a', trim='#ffc93a', robe=i % 2 == 0, size=[1, .8, 1, 1.04, .94, 1][i], extras=[[scarf(a)], [], [medal('#ffc93a')], [apron('#ffd34d', a)], [scarf(b)], []][i])
# The galaxy
look('nyx', kind='cat', skin='#6a5ab8', skinkind='clay', top='#2f2a5a', trim='#ffd34d', robe=True, extras=[cape('#8f6bff'), medal('#ffd34d')])
look('carnelian', kind='horned', skin='#e8604a', skinkind='clay', top='#5a3038', legs='#3a2a34', shoes='#2a2028', gloves='#ffb04a', wide=1.12, extras=[pads('#ffb04a'), scarf('#ffd34d')])
look('prasnian', kind='horned', skin='#58a868', skinkind='clay', horn='#ffc93a', eyecol='#ff9a4a', top='#f4efe2', trim='#ffc93a', robe=True, size=1.1, extras=[pads('#ffc93a'), cape('#2f7a4a'), medal('#ffc93a')])
look('hyacinite', kind='gem', skin='#7f9cff', skinkind='crystal', skinglow=.35, skinlit=2, top='#f0ecff', trim='#7f9cff', robe=True, extras=[medal('#7f9cff')])
look('kitrinos', kind='fish', skin='#ffd34d', skinkind='clay', top='#3a3f5a', legs='#2c3044', shoes='#1f2234', wide=1.2, extras=[tie('#ffc93a'), pads('#3a3f5a')])
look('moviton', kind='fish', skin='#8fa0b8', skinkind='clay', top='#5a4a7a', legs='#3a3452', shoes='#2a2440', gloves='#ff7d6b', size=.92, extras=[scarf('#ff7d6b'), satchel('#7a4a2f')])
look('overlord', kind='overlord', skin='#1a1030', robe='floor', floaty=True, top='#3a1f66', trim='#ffc93a', size=1.6, extras=[pads('#ffc93a'), cape('#8f2f7a'), medal('#ff6bd6')])
_pose = Doll.pose
def pose(s, *a, **k):
    _pose(s, *a, **k)
    if hasattr(s, 'fl'):
        s.t = getattr(s, 't', 0) + 1
        for i, e in enumerate(s.fl): q = s.t * .8 + i * 1.7; e.scale = (1, 1, 1 + .16 * math.sin(q)); e.rotation_euler = (.10 * math.sin(q + 1), .12 * math.cos(q), 0)
Doll.pose = pose
