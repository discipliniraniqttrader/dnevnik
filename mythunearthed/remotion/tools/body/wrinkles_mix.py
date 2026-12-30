# wrinkles_mix.py OUT.wav : score + effects + voice for body_wrinkles. The end leads into the start.
import sys; sys.path.insert(0, "/home/user/zenit/remotion/tools"); from mixkit import *
m = Mix("body_wrinkles"); S, w = m.S, m.w; D = m.dur
m.score([(0, S(1), "low"), (S(1), S(2), "wonder"), (S(2), S(3), "play"), (S(3), w(3, 11), "wonder"), (w(3, 11), S(5), "chase"), (S(5), S(6), "low"), (S(6), S(8), "play"), (S(8), w(9, 12), "wonder"), (w(9, 12), S(10), "epic"), (S(10), D - 1.1, "play"), (D - 1.1, D, "low")], [(45, 48, 52), (41, 45, 48), (48, 52, 55), (43, 47, 50)], 118)
def pen(d=.45): x = T(d); return bp(nz(d), 1500, 7500) * (1 + .7 * np.sin(2 * np.pi * 17 * x)) * np.sin(np.pi * x / d) ** .5
def boing(a=260, b=620, d=.28): x = T(d); return np.sin(2 * np.pi * (a * x + (b - a) * x ** 2 / (2 * d))) * np.exp(-x * 9) * (1 + .4 * np.sin(2 * np.pi * 22 * x))
def squelch(d=.3): x = T(d); return bp(nz(d), 200, 1600) * np.sin(np.pi * x / d) * (1 + .9 * np.sin(2 * np.pi * 28 * x)) + .6 * np.sin(2 * np.pi * (120 * x + 260 * x ** 2)) * np.exp(-x * 9)
def heart(): x = T(.4); return np.sin(2 * np.pi * 52 * x) * np.exp(-x * 14) + .7 * np.sin(2 * np.pi * 46 * x) * (x > .16) * np.exp(-np.abs(x - .16) * 16)
def zap(): x = T(.16); return bp(nz(.16), 2500, 12000) * np.exp(-x * 30) + .3 * np.sin(2 * np.pi * 2600 * x) * np.exp(-x * 40)
def buzz(d): x = T(d); return bp(nz(d), 250, 1500) * (1 + .8 * np.sin(2 * np.pi * 31 * x)) * (x / d)
def drip(f=900): x = T(.14); return np.sin(2 * np.pi * (f * x + 2600 * x ** 2)) * np.exp(-x * 30)
def crinkle(d=.5): x = T(d); return bp(nz(d), 900, 5200) * (r.random(int(d * sr)) > .985) * 5 * np.exp(-x * 2) + squelch(d) * .35
def shutter(): x = T(.22); return bp(nz(.22), 1500, 9000) * (np.exp(-x * 90) + np.exp(-np.abs(x - .09) * 120) * .8)
def alarm(): x = T(.2); return np.tanh(3 * np.sin(2 * np.pi * np.where(x < .1, 880, 660) * x)) * np.sin(np.pi * x / .2) ** .5 * .5
def tick(): return knock(900) * .5
m.hit([(0, boom(44, .9), .6), (0, splash(.8), .5), (.3, drip(), .3), (.62, drip(1100), .25), (w(0, 2) - .05, crinkle(.3), .5), (w(0, 5) - .1, swish(.35, 200, 3200), .7), (w(0, 5), boom(38, 1.3), 1.0), (w(0, 5) + .02, crinkle(.5), .9),
  (S(1) - .1, swish(.3, 300, 2600), .5)] + [(S(1) + .45 * i, spark(True, .3), .16) for i in range(int((w(1, 8) - S(1)) / .45))] + [(w(1, 8) + .16, zap(), .9), (w(1, 8) + .16, boom(34, 1.4), .9), (w(1, 8) + .5, buzz(.5), .3),
  (S(2) - .05, splash(.9), .9), (S(2), boom(48, .8), .5)] + [(S(2) + .4 + .11 * i, tick(), .4) for i in range(int((w(2, 9) - S(2) - .4) / .11))] + [(w(2, 4) - .05, swish(.3, 300, 2600), .5), (w(2, 9), bell(84, 1.0), .35),
  (S(3), swish(.3, 300, 2600), .4)] + [(S(3) + .1 * i, drip(700 + 90 * (i * 5 % 7)), .22) for i in range(10)] + [(w(3, 6), water(1.4), .5), (w(3, 9), swish(.7, 120, 3200), .9), (w(3, 11) - .05, boom(38, 1.2), .9), (w(3, 11), squelch(.7), .8)] + [(w(3, 13) + .22 * i, alarm(), .3) for i in range(int((S(4) - w(3, 13)) / .22))] +
  [(S(4) - .05, swish(.3, 300, 2600), .5), (w(4, 1), squelch(.5), 1.0), (w(4, 1) + .05, boom(36, 1.3), .9)] + [(S(4) + .5 * i, heart(), .7) for i in range(int((S(5) - S(4)) / .5))] + [(w(4, 5), swish(.8, 120, 1600), .8),
  (S(5), swish(.3, 300, 2600), .5), (S(5) + .05, pop(), .5), (w(5, 6) - .1, boing(520, 200, .4), .6), (w(5, 6), squelch(.4), .7), (w(5, 8), knock(150), .5), (w(5, 13), crinkle(.6), 1.0), (w(5, 13) + .33, boom(40, 1.1), .9), (w(5, 13) + .33, swish(.3, 300, 3000), .5),
  (S(6), pop(), .5), (w(6, 2), boing(300, 700, .25), .35), (w(6, 6) - .1, swish(.4, 100, 2400), .9), (w(6, 6), boom(36, 1.3), .8), (w(6, 6), water(w(7, 9) - w(6, 6), 250, 5200), .55), (w(7, 1), splash(.8), .7), (w(7, 9), swish(.3, 300, 3000), .5), (w(7, 9) + .35, squelch(.35), .9), (w(7, 11), bell(79, 1.2), .3),
  (S(8) - .3, rev(.35), .5), (S(8), boom(30, 1.8), 1.0), (S(9), swish(.3, 300, 2600), .4), (S(9) + .05, pop(), .5), (S(9) + .5, swish(.35, 300, 3200), .5), (S(9) + .75, pop(), .5), (w(9, 2), crinkle(.5), .6), (w(9, 7), crinkle(.5), .6), (w(9, 12) - .6, rev(.6), .5), (w(9, 13), swish(.35, 200, 3000), .7), (w(9, 14) + .13, boom(40, 1.4), 1.0), (w(9, 14) + .13, spark(), .5),
  (S(10), splash(.5), .4), (w(10, 3) + .07, shutter(), 1.0), (w(10, 7), swish(.5, 200, 2200), .5), (w(10, 9) + .07, shutter(), 1.0), (D - .9, swish(.85, 120, 2600), .5), (D - .4, drip(), .3)])
m.hush(S(8) - .1, S(8), .1)
m.write(sys.argv[1])