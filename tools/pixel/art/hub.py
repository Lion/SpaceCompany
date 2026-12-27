"""The Mercantile Hub: a rug and a standard for each of the five powers and the Nyx."""
from px import *

BONEH = ramp('4a4258', '7a7288', 'a8a2b0', 'd4d0d4', 'f0eee8', 'ffffff')
DUSK  = ramp('14162a', '23273f', '3a3f5a', '555c7c', '7e86a6', 'b4bad0')
CYAN  = ramp('0c3a5a', '12688a', '1fa6c0', '4fdcee', 'a4f6ff', 'f0ffff')
VIOL  = ramp('261554', '40268a', '6240c0', '8a66ee', 'b498ff', 'e4d8ff')
PLUM  = ramp('22183c', '382a5a', '54427c', '7460a0', '9c8ac4', 'd0c4ea')
CORL  = ramp('6a1c2c', 'a83844', 'e05c54', 'ff806c', 'ffac94', 'ffe0d0')

# An emblem is a picture nine wide for the standard; the rug wears the same one, twice as large. 'a' is the emblem, 'b' its light, 'c' the cloth showing through
FAC = dict(
    carnelian=(RED, GOLD, (255, 176, 74), ['b       b', 'ab     ba', 'aa     aa', ' aabbbaa ', '  abbba  ', '  acbca  ', '  aaaaa  ', '   aca   ', '    a    ']),     # a horned head: the rebels
    prasnian=(GREEN, GOLD, (255, 201, 58), ['    b    ', ' b  a  b ', ' a bab a ', ' ababaca ', ' aaaaaaa ', ' acabaca ', ' aaaaaaa ', '         ', ' bbbbbbb ']),      # a crown over its realm
    hyacinite=(BLUE, BONEH, (223, 232, 255), ['    b    ', '   bba   ', '   bba   ', 'b bbbaa a', ' bbbbaaa ', 'b bbbaa a', '   bba   ', '   bba   ', '    a    ']),     # a crystal, shining
    kitrinos=(GOLD, DUSK, (58, 63, 90), ['  bbbbb  ', ' baaaaaa ', 'baacccaaa', 'baccaccaa', 'baccaaaaa', 'baccaccaa', 'baacccaaa', ' aaaaaaa ', '  aaaaa  ']),       # a coin with the company's C
    moviton=(PLUM, CORL, (255, 125, 107), ['b        ', 'abb      ', 'aaabb    ', ' aaaabb  ', '  aaaaabb', ' aaaabb  ', 'aaabb    ', 'abb      ', 'b        ']),     # a fast ship, heading out
    nyx=(VIOL, CYAN, (125, 244, 255), ['b       b', 'ab     ba', 'aabbbbbaa', 'aaaaaaaaa', 'acbaaacba', 'accaaacca', ' aaacaaa ', '  aaaaa  ', '   aaa   ']))      # a cat that sees in the dark

def rug(A, B, pic):
    def f(c):
        cx, cy = 0, 0; E = lambda k, d=0: oval(cx, cy + d, 40 * k + .2, 27.5 * k + .2)
        c.fill(E(1, 1.4), B[1]); c.fill(E(1), B[3]); c.fill(E(1) & ~E(1, 1.2) & (YY < 0), B[4]); c.fill(E(.94), A[1]); c.fill(E(.92), A[3])
        ang = np.arctan2((YY + .5 - cy) / 27.5, (XX - cx) / 40.); wave = np.mod(ang * 24 / (2 * np.pi), 1)
        ring = E(.88) & ~E(.70); c.fill(ring, A[2]); d = np.hypot((XX - cx) / 40., (YY + .5 - cy) / 27.5); tri = ring & (np.abs(wave - .5) * .24 < (d - .72)) & (d < .86); c.fill(tri, B[3]); c.fill(tri & (d > .82), B[4])
        for k in (.89, .69): c.fill(E(k) & ~E(k - .025), B[4 if k > .8 else 3])
        c.fill(E(.66), A[3]); c.fill(E(.66) & ((XX + YY) % 8 == 0) & ((XX - YY) % 8 == 0), A[4]); c.fill(E(.54) , A[1]); c.fill(E(.52), A[2])
        for j, row in enumerate(pic):
            for i, ch in enumerate(row):
                if ch != ' ': c.r(i * 2 - 8, j * 2 - 9, 2, 2, {'a': B[3], 'b': B[4], 'c': A[0] if A is not GOLD else A[4]}[ch])
    return f
def standard(A, B, lit, pic):
    def f(c):
        G = GOLD; c.r(-4, 0, 9, 3, G[2]); c.r(-4, 0, 9, 1, G[4]); c.r(-2, -2, 5, 2, G[3]); c.r(-2, -2, 5, 1, G[5]); c.r(0, -34, 2, 33, G[3]); c.r(0, -34, 1, 33, G[5]); c.r(-9, -32, 19, 2, G[3]); c.r(-9, -32, 19, 1, G[5]); [c.r(x, -33, 2, 4, G[4]) for x in (-9, 8)]; c.m(-1, -37, [' ab ', 'abbc', 'bbcc', ' cc '], {'a': G[5], 'b': G[4], 'c': G[2]})
        m = polygon([(-7, -30), (8, -30), (8, -10), (.5, -5), (-7, -10)]); i_ = polygon([(-5, -30), (6, -30), (6, -11), (.5, -7), (-5, -11)]); c.fill(m, B[3]); c.fill(m & (XX < -6), B[4]); c.fill(m & (XX > 6), B[2]); c.fill(i_, A[3]); c.fill(i_ & (XX > 2), A[2]); c.dim(rect(-7, -30, 16, 1), .75); c.fill(i_ & (XX == -5), A[4])
        c.m(-4, -26, pic, {'a': B[3], 'b': B[4], 'c': A[0] if A is not GOLD else A[4]}); c.r(-3, -14, 7, 1, B[3]); c.r(0, -12, 1, 2, B[4]); c.glow(rect(-4, -26, 9, 9) & (c.a[..., 0] == B[4][0]) & (c.a[..., 1] == B[4][1]), lit)
    return f
for n, (A, B, lit, pic) in FAC.items(): art('rug_' + n, 'hub', shadow=None)(rug(A, B, pic)); art('std_' + n, 'hub', depth=5)(standard(A, B, lit, pic))
