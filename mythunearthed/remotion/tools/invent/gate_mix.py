# gate_mix.py OUT.wav : score + effects (+ voice when it exists) for hr_castle_gate. The end runs into the start.
import sys; sys.path.insert(0, "/home/user/dnevnik/mythunearthed/remotion/tools"); from mixkit import *
m = Mix("hr_castle_gate"); S, w = m.S, m.w; D = m.dur
m.score([(0, w(1, 8), "chase"), (w(1, 8), S(2), "low"), (S(2), S(4), "chase"), (S(4), w(5, 5), "play"), (w(5, 5), S(6), "low"), (S(6), S(7), "play"), (S(7), S(8), "chase"), (S(8), S(9), "play"), (S(9), S(11), "chase"), (S(11), S(12), "epic"), (S(12), w(13, 5), "play"), (w(13, 5), S(14), "low"), (S(14), S(15), "chase"), (S(15), S(16), "low"), (S(16), S(18), "epic"), (S(18), w(18, 3), "low"), (w(18, 3), D, "chase")], [(45, 48, 52), (41, 45, 48), (43, 47, 50), (40, 43, 47)], 132)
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
F = 1 / 30; cut1 = w(1, 9); slam1 = S(2) + 5 * F - .1; b2 = w(10, 3); b1 = w(10, 7); l1 = w(15, 3); l2 = l1 + 5 * F; up = w(16, 3); boo = w(18, 3)
m.hit([(0, boom(44, .9), .5), (0, steps(w(0, 6)), .55), (.05, roar(1.5), .32), (0, creak(1.7), .4), (w(0, 6) - .1, swish(.35, 200, 2800), .5), (w(0, 6), steps(1.6, 11), .7), (w(0, 6) + .1, roar(1.3), .4), (w(0, 11), creak(.9, 210, 300), .45),
  (S(1) - .1, swish(.35, 200, 2800), .5), (S(1) + .1, ratchet(w(1, 8) - S(1) - .3), .6), (S(1) + .1, creak(1.4, 130, 170), .35), (w(1, 8) - .1, swish(.25, 300, 3000), .4), (cut1 - .28, swish(.3, 400, 5000), .7), (cut1, axe(), 1.0), (cut1 + .1, ratchet(.35, 40), .4),
  (S(2) - .1, swish(.25, 200, 2600), .5), (slam1, slam(), 1.2)] + [(slam1 + (1 + i * 1.7) * F, knock(130 + 25 * (i % 3)), .55) for i in range(6)] + [(slam1 + .1, boing(500, 240, .3), .3),
  (S(3), fire(S(4) - S(3)), .9), (S(3), swish(.8, 80, 1800), .8)] + [(S(4) + i * 6.04 * F, clank(1 + .1 * (i % 3)), .55) for i in range(int((S(5) - S(4)) / (6.04 * F)))] + [(S(4) - .05, swish(.25, 300, 3000), .4),
  (S(5), swish(.25, 300, 3000), .4), (S(5), fire(w(5, 4) - S(5)), .3), (w(5, 4) - .05, fizz(), .5), (w(5, 4) + .2, boing(420, 200, .3), .3), (w(5, 5) - .1, swish(.35, 200, 2400), .5)] + [(w(5, 5) + .1 + i * .35, knock(190 + 40 * (i % 2)), .5) for i in range(int((S(6) - w(5, 5)) / .35))] +
  [(S(6) - .05, swish(.25, 300, 3000), .4), (w(6, 3) - .03, slam(), .8), (w(6, 3) + .05, clank(.8), .7), (w(6, 7) - .1, swish(.25, 300, 3000), .4), (w(6, 8), bow(), .9), (w(6, 8) + .16, knock(240), .5), (w(6, 8) + .3, bow(), .9), (w(6, 8) + .46, knock(260), .5), (w(6, 8) + .3, roar(.7), .25),
  (S(7) - .15, swish(.45, 90, 1600), .9), (w(7, 1) + .03, slam(), 1.3), (w(7, 1) + .05, clank(.7), .9), (w(7, 1) + .2, clank(1.1), .5), (w(7, 1) + .42, clank(.9), .5), (w(7, 1) + .1, roar(1.0), .35),
  (S(8) - .1, swish(.3, 300, 2600), .45), (S(8) + .1, _seq(.9, 6, lambda i: knock(300 + 50 * i)), .4), (w(8, 5) - .25, swish(.3, 200, 3000), .5), (w(8, 5), slam(), .9), (w(8, 9), ratchet(w(8, 11) - w(8, 9)), .6), (w(8, 11) + .15, bell(76, .9), .3),
  (S(9) - .05, swish(.3, 200, 2600), .5), (S(9), steps(b2 - S(9), 12), .8), (S(9), roar(1.4), .45), (b2 - .17 - .25, swish(.3, 400, 5000), .6), (b2 - .17, axe(), .8), (b2, slam(), 1.2)] + [(b2 + (1 + i * 1.4) * F, knock(130 + 25 * (i % 3)), .5) for i in range(7)] + [(b1 - .42, swish(.3, 400, 5000), .6), (b1 - .17, axe(), .8), (b1, slam(), 1.3),
  (S(11), clank(1.2), .5)] + [(S(11) + .2 + .19 * i, clank(1.3 + .1 * (i % 2)), .22) for i in range(6)] + [(w(11, 5) - .1, swish(.3, 300, 2600), .4), (w(11, 6) + .1, goo(.8), .9), (w(11, 6) + .55, goo(.5), .8), (w(11, 8) + .1, roar(.6), .22),
  (S(12) - .05, swish(.3, 300, 2600), .4)] + [(S(12) + .33 * i, knock(110 + 20 * (i % 2)), .3) for i in range(9)] + [(S(12) + .1, creak(1.0, 90, 120), .2), (S(12) + 1.3, creak(1.0, 95, 130), .2), (w(12, 6) - .1, swish(.3, 300, 2600), .35), (S(13), creak(w(13, 4) - S(13), 100, 70), .35), (w(13, 4), boom(60, .5), .4), (w(13, 5) + .1, rustle(.5), .6), (w(13, 5) + .25, pop(), .6), (w(13, 5) + .4, pop(), .5),
  (w(14, 1) - .25, swish(.3, 400, 5000), .6), (w(14, 1) + .03, axe(), 1.0), (w(14, 1) + .2, swish(.3, 200, 3000), .5), (w(14, 1) + .33, axe(), 1.0), (l1 - .2, swish(.25, 200, 2600), .5), (l1, slam(), 1.1), (l1 + .02, rustle(.6), .8), (l2, slam(), 1.0), (l2 + .1, creak(.6, 150, 90), .5),
  (S(16) - .1, rustle(up - S(16)), .5), (up - .45, rev(.4), .7), (up - .05, boom(34, 1.5), 1.0), (up - .1, rustle(.8), 1.0), (up, roar(1.0), .5)] + [(up + .06 * i, clank(2.0 + .15 * i), .2) for i in range(4)] + [(S(17), steps(1.6, 11), .5), (S(17), roar(1.4), .35), (w(17, 3), swish(.7, 200, 2600), .5), (w(17, 5) - .1, swish(.3, 300, 2600), .4), (w(17, 5), crowd(S(18) - w(17, 5)), .5)] + [(w(17, 5) + .23 * i, click(), .4) for i in range(6)] + [(w(17, 9), bell(72, 1.2), .3),
  (S(18), rustle(boo - S(18)), .5), (boo - .03, boom(36, 1.0), 1.0), (boo - .05, rustle(.6), 1.0), (boo, roar(.7), .55), (D - .45, swish(.45, 200, 3600), .8), (D - .3, steps(.3), .4)])
m.hush(slam1 - .12, slam1, .1); m.hush(boo - .12, boo - .03, .1)
m.write(sys.argv[1])
