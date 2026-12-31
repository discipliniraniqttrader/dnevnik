# kitfx.py: effects shared by the "How You Invented" clips
from mixkit import *
from mixkit import np, sr, r
def iron(d=1.1, k=1.0): x = T(d); return sum(np.sin(2 * np.pi * f * k * x + p) * np.exp(-x * q) for f, p, q in ((183, 0, 5), (311, 1, 6), (467, 2, 8), (742, 3, 10), (1130, 1, 14), (1870, 2, 20))) + bp(nz(d), 800, 7000) * np.exp(-x * 30) * 3
def slam(): return np.concatenate([boom(40, 1.4), np.zeros(int(.2 * sr))]) * 1.0 + np.pad(iron(1.2) * .35, (0, int(1.6 * sr) - int(1.2 * sr)))
def creak(d, f0=190, f1=260): x = T(d); f = f0 + (f1 - f0) * x / d + 26 * np.sin(2 * np.pi * 2.3 * x); ph = 2 * np.pi * np.cumsum(f) / sr; return np.tanh(3 * np.sin(ph)) * (.5 + .5 * np.sin(2 * np.pi * 21 * x)) * np.sin(np.pi * x / d) ** .5 * .5 + bp(nz(d), 500, 2400) * .4 * np.sin(np.pi * x / d)
def ratchet(d, r=13): return _seq(d, r, lambda i: knock(520 + 60 * (i % 3)))
def _seq(d, r, fn):
    o = np.zeros(int(d * sr))
    for i in range(int(d * r)): a = int(i / r * sr); q = fn(i)[:len(o) - a]; o[a:a + len(q)] += q
    return o
def steps(d, r=9): return _seq(d, r, lambda i: lp(nz(.09), 420 + 140 * (i % 3)) * np.exp(-T(.09) * 42) + .15 * bp(nz(.09), 1500, 6000) * np.exp(-T(.09) * 60))
def roar(d): x = T(d); return sum(wail(d, a, b, 2.4) * g for a, b, g in ((170, 230, 1), (210, 260, .8), (140, 200, .9))) * np.sin(np.pi * x / d) ** .5
def snap(): x = T(.3); return bp(nz(.3), 1500, 9000) * np.exp(-x * 60) + np.sin(2 * np.pi * (300 * x + 900 * x ** 2)) * np.exp(-x * 14) * .8
def axe(): return np.pad(knock(170), (0, int(.18 * sr))) + snap()
def fire(d): x = T(d); return bp(nz(d), 120, 900) * .7 + bp(nz(d), 1500, 8000) * (r.random(int(d * sr)) > .996) * 14 + bp(nz(d), 700, 3000) * .15
def clank(k=1.0): return iron(.35, 1.9 * k)
def fizz(d=.6): x = T(d); return bp(nz(d), 2500, 11000) * np.exp(-x * 5)
def bow(): x = T(.35); return np.sin(2 * np.pi * (210 * x - 160 * x ** 2)) * np.exp(-x * 16) * (1 + .5 * np.sin(2 * np.pi * 60 * x)) + bp(nz(.35), 1200, 6000) * np.exp(-x * 24) * .5
def goo(d=.6): x = T(d); return bp(nz(d), 150, 1300) * np.sin(np.pi * x / d) * (1 + .9 * np.sin(2 * np.pi * 11 * x)) + .7 * np.sin(2 * np.pi * (110 * x + 90 * x ** 2)) * np.exp(-x * 5)
def rustle(d): x = T(d); return bp(nz(d), 1800, 9000) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 5.3 * x))) * np.sin(np.pi * x / d) ** .5
def boing(a=260, b=620, d=.28): x = T(d); return np.sin(2 * np.pi * (a * x + (b - a) * x ** 2 / (2 * d))) * np.exp(-x * 9)
