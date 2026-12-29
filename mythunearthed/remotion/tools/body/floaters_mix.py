# floaters_mix.py OUT.wav : score + effects + voice for body_floaters. The end leads into the start.
import sys; sys.path.insert(0, "/home/user/zenit/remotion/tools"); from mixkit import *
m = Mix("body_floaters"); S, w = m.S, m.w; D = m.dur
m.score([(0, S(1), "low"), (S(1), S(3), "chase"), (S(3), S(4), "wonder"), (S(4), S(5), "low"), (S(5), S(6), "chase"), (S(6), w(6, 5), "low"), (w(6, 5), S(8), "play"), (S(8), w(8, 15), "off"), (w(8, 15), S(9), "low"), (S(9), D - 1.1, "play"), (D - 1.1, D, "low")], [(45, 48, 52), (41, 45, 48), (48, 52, 55), (43, 47, 50)], 116)
def pen(d=.45): x = T(d); return bp(nz(d), 1500, 7500) * (1 + .7 * np.sin(2 * np.pi * 17 * x)) * np.sin(np.pi * x / d) ** .5
def boing(a=260, b=620, d=.28): x = T(d); return np.sin(2 * np.pi * (a * x + (b - a) * x ** 2 / (2 * d))) * np.exp(-x * 9) * (1 + .4 * np.sin(2 * np.pi * 22 * x))
def squelch(d=.3): x = T(d); return bp(nz(d), 200, 1600) * np.sin(np.pi * x / d) * (1 + .9 * np.sin(2 * np.pi * 28 * x)) + .6 * np.sin(2 * np.pi * (120 * x + 260 * x ** 2)) * np.exp(-x * 9)
def heart(): x = T(.4); return np.sin(2 * np.pi * 52 * x) * np.exp(-x * 14) + .7 * np.sin(2 * np.pi * 46 * x) * (x > .16) * np.exp(-np.abs(x - .16) * 16)
def zap(): x = T(.16); return bp(nz(.16), 2500, 12000) * np.exp(-x * 30) + .3 * np.sin(2 * np.pi * 2600 * x) * np.exp(-x * 40)
def buzz(d): x = T(d); return bp(nz(d), 250, 1500) * (1 + .8 * np.sin(2 * np.pi * 31 * x)) * (x / d)
m.hit([(0, boom(44, .9), .6), (.02, pop(), .5), (w(0, 3), boing(), .35), (w(0, 5), knock(150), .6), (w(0, 5) + .05, boing(500, 220, .3), .5), (w(0, 5) + .33, boing(240, 520, .25), .3),
  (S(1) - .3, rev(.3), .5), (S(1), swish(.95, 120, 3200), 1.0), (S(1) + .85, boom(34, 1.6), 1.0), (w(1, 4) + .3, squelch(.16), .5)] + [(S(2) + .235 * i, squelch(.13), .4) for i in range(int((w(2, 4) - S(2)) / .235))] + [(w(2, 4) + .4 * i, swish(.22, 500, 3800), .6) for i in range(3)] + [(w(2, 4) + .4 * i + .06, boing(300 + 90 * i, 760 + 90 * i, .22), .4) for i in range(3)] +
  [(S(3) + .1, swish(.4, 200, 2600), .7), (S(3) + .43, squelch(.4), .9), (S(3) + .43, boom(40, 1.0), .6), (w(3, 7), squelch(.3), .5)] + [(w(3, 9) + .32 * i, squelch(.34), .75) for i in range(int((S(4) - w(3, 9)) / .32))] + [(w(3, 15), splash(.7), .4)] +
  [(w(4, 3) + .11 * i, click(), .12 + .02 * i) for i in range(int((w(4, 9) - w(4, 3)) / .11))] + [(w(4, 9) - .5, rev(.6), .5), (w(4, 9) + .2, squelch(.3), .9), (w(4, 9) + .22, boom(38, 1.3), .9), (S(5), swish(.35, 300, 2200), .4), (w(5, 2), knock(140), .5), (w(5, 6), boom(36, 1.6), 1.0), (w(5, 6), swish(.6, 100, 1200), .6), (w(5, 11) - .1, swish(.35, 300, 3200), .5), (w(5, 11) + .1, bell(76, 1.4), .35), (w(5, 13), boom(44, .9), .6),
  (S(6), boom(32, 1.8), .8), (w(6, 3), rev(.8), .5), (w(6, 6) - .05, spark(), .6), (w(6, 6) - .05, bell(79, 1.8), .4), (w(7, 2), bell(84, 1.2), .45), (S(7) + .5, squelch(.14), .35), (w(7, 3), swish(.3, 300, 2000), .4), (w(7, 6), spark(False), .45)] +
  [(S(8), boom(30, 2.0), 1.0), (S(8), buzz(w(8, 13) - S(8)), .5)] + [(S(8) + .52 * i, heart(), .8) for i in range(int((w(8, 15) - S(8)) / .52))] + [(w(8, 9) + .13 * i, zap(), .45) for i in range(5)] + [(w(8, 12), swish(1.0, 40, 420), 1.0), (w(8, 13), boom(28, 1.8), 1.0), (w(8, 15) - .05, click(), .8), (w(8, 15), bell(72, 1.5), .4), (w(8, 18), swish(.5, 300, 2600), .3), (w(8, 20), pop(), .5),
  (S(9), swish(.3, 300, 2000), .4), (w(9, 2), boing(240, 700, .3), .4), (D - 1.5, swish(1.45, 120, 2600), .8), (D - .5, pen(.42), .5)])
m.hush(S(8) - .12, S(8), .1); m.hush(w(8, 15) - .1, w(8, 15) - .04, .1)
m.write(sys.argv[1])
