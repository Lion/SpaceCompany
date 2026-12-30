"""Markers, birds, rockets and the resource icons."""
from kit import *
from kit import _finish
import nature as N
import houses as H

def marker(kind):
    def f():
        c, ink = {'talk': ('#fffaf0', '#4a3a55'), 'new': ('#ffc93a', '#7a4a10'), 'ready': ('#5fce7a', '#ffffff'), 'alert': ('#ff5d5d', '#ffffff')}[kind]; e = empty((0, 0, .35), rot=(45, 0, 0)); m = mat(c, 'paint', glow=.25)
        if kind == 'alert': ball(.24, (0, 0, 0), m, rz=.09, parent=e)
        else: ball(.25, (0, 0, 0), m, ry=.22, rz=.09, parent=e); box(.15, .15, .1, (0, -.17, -.05), m, r=.03, rot=(0, 0, 45), parent=e)
        t = e
        i = mat(ink, 'clay')
        if kind == 'talk': [ball(.036, (x, .0, .09), i, rz=.02, parent=t, sub=3) for x in (-.1, 0, .1)]
        elif kind == 'ready': tube([(-.09, .01, .1), (-.025, -.055, .1), (.1, .08, .1)], .026, i, parent=t)
        else: tube([(0, .12, .1), (0, -.01, .1)], .032, i, parent=t); ball(.034, (0, -.09, .1), i, rz=.022, parent=t, sub=3)
    return f
for n, k in dict(marker='talk', markerQuest='new', markerReady='ready', alert='alert').items(): add(n, 'common', marker(k), shadow=False, glow=False)

def bird():
    w = mat('#fdf8ee', 'clay'); d = mat('#7f8ba6', 'clay'); e = empty((0, 0, .2)); ball(.13, (0, 0, 0), w, ry=.07, rz=.06, parent=e, sub=3); ball(.06, (.13, 0, .03), w, parent=e, sub=3); lathe([(.022, 0), (0, .06)], (.18, 0, .03), mat('#ff9a3d', 'clay'), rot=(0, 95, 0), parent=e); slab([(-.1, -.02), (-.22, -.06), (-.22, .06)], .015, (0, 0, 0), d, rot=(-90, 0, 0), parent=e)
    wi = []
    for s in (-1, 1): p = empty((0, s * .04, .02), e); ball(.075, (0, s * .13, 0), w, ry=.17, rz=.018, parent=p, sub=3); ball(.05, (-.02, s * .27, 0), d, ry=.06, rz=.015, parent=p, sub=3); wi.append((p, s))
    def pose(f):
        a = math.sin(2 * math.pi * f / 6) * .8
        for p, s in wi: p.rotation_euler.x = s * a
    pose(0); return pose
add('bird', 'hartley', bird, frames=6, shadow=False)

def fins(m, n, r, h, w, z, parent=None):
    for i in range(n): a = 360 * i / n + 45; e = empty((0, 0, z), parent, rot=(0, 0, a)); slab([(0, 0), (w, -h * .35), (w, -h * .1), (w * .55, h * .45), (0, h * .8)], .06, (r * .82, 0, 0), m, r=.02, parent=e)
def lander():
    w = mat('#fbf6ea', 'paint'); o = mat('#ff7d4d', 'paint'); t = mat('#3fb8b0', 'paint'); g = mat('#7e879b', 'metal')
    for a in (45, 135, 225, 315): r = math.radians(a); tube([(math.cos(r) * .3, math.sin(r) * .3, .42), (math.cos(r) * .58, math.sin(r) * .58, .08)], .035, g); cyl(.11, .05, (math.cos(r) * .6, math.sin(r) * .6, 0), g, r=.015)
    lathe([(.16, .16), (.24, .1), (.14, .3)], m=mat('#4a4f62', 'metal')); lathe([(.3, .28), (.44, .34), (.47, .55), (.42, .85), (.28, 1.12), (.12, 1.24), (0, 1.27)], m=w); lathe([(.472, .46), (.482, .52), (.474, .6)], m=o); lathe([(.29, 1.105), (.2, 1.2), (.1, 1.26), (0, 1.285)], m=o)
    e = empty((0, -.40, .82), rot=(-14, 0, 0)); bpy.ops.mesh.primitive_torus_add(major_radius=.15, minor_radius=.035, rotation=(math.pi / 2, 0, 0)); r_ = bpy.context.object; smooth(r_.data); r_.data.materials.append(t); r_.parent = e; ball(.145, (0, .02, 0), H._pane('#ffd98a', 7), ry=.05, parent=e)
    tube([(0, 0, 1.26), (0, 0, 1.5)], .014, g); ball(.04, (0, 0, 1.52), mat('#ff5d4d', 'glass', glow=1, lit=14), sub=3); [box(.03, .12, .02, (0, -.62, .06 + i * .1), g, r=.006) for i in range(0)]; point('light', (0, -.6, 0), r=1.8, c='lamp')
add('lander', 'common', lander)
def rocket(flame=False):
    w = mat('#fbf6ea', 'paint'); o = mat('#ff6b4a', 'paint'); t = mat('#3fb8b0', 'paint'); g = mat('#6a7188', 'metal')
    lathe([(.24, .26), (.17, .34), (.2, .42)], m=g); lathe([(.24, .4), (.36, .6), (.42, 1.0), (.41, 1.5), (.33, 2.0), (.0, 2.02)], m=w); lathe([(.335, 1.98), (.25, 2.26), (.12, 2.5), (0, 2.6)], m=o); lathe([(.425, 1.0), (.435, 1.06), (.428, 1.14)], m=t); lathe([(.405, 1.55), (.402, 1.6), (.395, 1.64)], m=t); fins(o, 4, .4, .62, .42, .5)
    e = empty((0, -.40, 1.36)); bpy.ops.mesh.primitive_torus_add(major_radius=.14, minor_radius=.034, rotation=(math.pi / 2, 0, 0)); r_ = bpy.context.object; smooth(r_.data); r_.data.materials.append(t); r_.parent = e; ball(.135, (0, .02, 0), H._pane('#ffd98a', 7), ry=.05, parent=e); ball(.045, (0, 0, 2.62), mat('#ffc93a', 'gold'), sub=3)
add('rocket', 'common', rocket)

# ---- resource icons, seen from a little above, nice and big
def icon(name, fn): add('i_' + name, 'ui', fn, shadow=False, glow=False, ppt=112)
ingot = lambda c, k='metal': (lambda: [box(.62, .3, .2, (x, y, z), mat(c, k), r=.04, taper=.76) for x, y, z in ((-.12, .2, 0), (.14, -.18, 0), (0, .02, .2))])
icon('metal', ingot('#aeb9cc')); icon('gold', ingot('#ffc93a', 'gold')); icon('silver', ingot('#eef3fa')); icon('titanium', ingot('#b18cf0'))
def logs(): 
    for x, z in ((-.2, .17), (.2, .17), (0, .5)): cyl(.19, .7, (x, .35, z), mat('#9a6440', 'wood'), rot=(90, 0, 0), r=.03); cyl(.15, .02, (x, -.345, z), mat('#eebf86', 'wood'), rot=(90, 0, 0), r=.005); cyl(.08, .02, (x, -.36, z), mat('#d29a60', 'wood'), rot=(90, 0, 0), r=.005)
icon('wood', logs)
def gem(c, c2, g=.35):
    def f(): N.prism(.95, .24, (0, .05, 0), mat(c, 'crystal', glow=g, col2=c2), (4, 0, 15)); N.prism(.6, .17, (-.26, -.02, 0), mat(c, 'crystal', glow=g, col2=c2), (6, -20, 10)); N.prism(.55, .16, (.26, -.04, 0), mat(c, 'crystal', glow=g, col2=c2), (6, 22, 30))
    return f
icon('gem', gem('#6fd8ff', '#2f8fe0')); icon('lunarite', gem('#e6eeff', '#8fa4e6', .25)); icon('silicon', gem('#ff8f7a', '#d23f4f')); icon('exotic', gem('#5ff0c8', '#1c9f8e'))
def lumps(c, k='stone', c2=None, seed=4): return lambda: ([N.boulder(r, (x, y, r * .7), mat(c, k), seed + i) for i, (x, y, r) in enumerate(((-.2, .08, .27), (.2, .05, .25), (0, -.18, .2), (.02, .1, .2)))], N.boulder(.24, (.02, .0, .5), mat(c, k), seed + 7), [ball(.05, p, mat(c2, 'crystal', glow=1), sub=3) for p in ((-.12, -.24, .3), (.14, -.2, .42), (.28, -.18, .24))] if c2 else 0)
icon('charcoal', lumps('#4b4656', 'stone', '#ff8a3a')); icon('meteorite', lumps('#6b5490', 'stone', '#c79cff', 9))
def drop_(c, k='glass'): return lambda: (lathe([(0, 0), (.2, .03), (.34, .18), (.36, .36), (.26, .62), (.1, .86), (0, 1.0)], m=mat(c, k)), ball(.07, (-.16, -.27, .45), mat('#ffffff', 'clay', glow=.8), ry=.03, rz=.11, sub=3))
icon('oil', drop_('#3a3548'))
icon('energy', lambda: slab([(.02, 0), (.34, .52), (.1, .52), (.2, 1.0), (-.28, .4), (-.04, .4), (-.1, 0)], .2, m=mat('#ffcf3a', 'paint', glow=.35), r=.05))
def flask(): lathe([(.0, 0), (.33, .02), (.38, .12), (.12, .56), (.11, .78), (.15, .8), (.15, .86), (.09, .86)], m=mat('#cfe9f6', 'glass', alpha=.55)); lathe([(0, .02), (.31, .04), (.34, .13), (.2, .36), (0, .36)], m=mat('#a884ff', 'clay', glow=.5)); [ball(r, (x, -.18, z), mat('#e2d2ff', 'clay', glow=.6), sub=3) for x, z, r in ((-.08, .24, .045), (.08, .16, .035), (.02, .3, .03))]
icon('science', flask)
def can(c, band, cap='#4a4f62'): return lambda: (box(.62, .34, .74, m=mat(c, 'paint'), r=.08), cyl(.09, .12, (.18, 0, .73), mat(cap, 'metal'), r=.02), tube([(-.24, 0, .72), (-.2, 0, .86), (.02, 0, .86), (.05, 0, .74)], .04, mat(c, 'paint')), slab(H.disc_pts(.15, 20), .03, (0, -.18, .36), mat(band, 'paint'), r=.01))
icon('fuel', can('#f0563f', '#ffd34d'))
def tank(c, g=.5): return lambda: (lathe([(0, .02), (.26, .04), (.3, .14), (.3, .66), (.22, .82), (0, .86)], m=mat(c, 'glass', glow=g)), [lathe([(.33, z), (.34, z + .03), (.33, z + .09)], m=mat('#5b6480', 'metal')) for z in (.05, .66)], cyl(.1, .1, (0, 0, .84), mat('#5b6480', 'metal'), r=.02), ball(.05, (-.15, -.27, .45), mat('#ffffff', 'clay', glow=.9), ry=.03, rz=.13, sub=3))
icon('methane', tank('#f2cf4a')); icon('hydrogen', tank('#7fd2ff')); icon('helium', tank('#ff9fe0'))
icon('ice', lambda: ([box(.42, .42, .4, (x, y, z), mat('#bfecff', 'ice'), r=.06, rot=(0, 0, a)) for x, y, z, a in ((-.2, .1, 0, 8), (.22, .02, 0, -14), (0, .04, .38, 22))]))
def orb(c, c2, core): return lambda: (ball(.3, (0, 0, .45), mat(c, 'clay', glow=1.2)), ball(.17, (-.06, -.22, .5), mat(core, 'clay', glow=2), ry=.1, sub=3), [_torus(.42, .035, (0, 0, .45), r, mat(c2, 'paint', glow=.4)) for r in ((1.2, .5, 0), (1.9, -.5, 0))])
def _torus(R, r, at, rot, m): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=at, rotation=rot); o = bpy.context.object; smooth(o.data); o.data.materials.append(m); return o
icon('plasma', orb('#ff8a2e', '#ffd34d', '#fff2b0')); icon('antimatter', orb('#ff5fcf', '#8f6bff', '#ffe0f8'))
