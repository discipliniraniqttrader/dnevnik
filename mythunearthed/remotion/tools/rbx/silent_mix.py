# silent_mix.py OUT.wav : score + effects + voice for rbx_silent_bell
import sys; sys.path.insert(0, "/home/user/zenit/remotion/tools"); from mixkit import *
m = Mix("rbx_silent_bell"); S, w = m.S, m.w; D = m.dur
m.score([(0, w(0, 7), "low"), (w(0, 7), S(1), "chase"), (S(1), S(3), "play"), (S(3), S(5), "chase"), (S(5), S(6), "wonder"), (S(6), S(7), "low"), (S(7), S(8), "play"), (S(8), S(11), "low"), (S(11), S(12), "sad"), (S(12), S(13), "play"), (S(13), S(14), "low"), (S(14), S(17), "chase"), (S(17), S(18), "off"), (S(18), S(19), "low"), (S(19), S(20), "wonder"), (S(20), D, "play")], [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)], 112)
def tick(f=1900): x = T(.05); return np.sin(2 * np.pi * f * x) * np.exp(-x * 120) + .6 * click()
def cricket(): x = T(.5); return np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 26 * x) > 0) * np.exp(-((x - .2) / .12) ** 2)
def creak(d=.7): x = T(d); return np.sin(2 * np.pi * (170 * x + 26 * x ** 2) + 5 * np.sin(2 * np.pi * 21 * x)) * np.sin(np.pi * x / d) * .5
def sniff(): x = T(.2); return bp(nz(.2), 1800, 6000) * np.sin(np.pi * x / .2)
def drip(): x = T(.12); return np.sin(2 * np.pi * (500 * x + 3200 * x ** 2)) * np.exp(-x * 26)
steps = lambda a, n, g=.3, d=.14: [(a + d * i, knock(110 + 25 * (i % 3)), g) for i in range(n)]
no = lambda k, i: [(w(k, i) - .02, boom(58, .5), .45), (w(k, i) + .12, cricket(), .3)]
# the pointer jumps from one suspect to the next, then slams down on the kid
c0 = w(0, 7)
m.hit([(0, boom(40, 1.0), .7), (0, swish(.25, 400, 2600), .5)] + [(.2 + .3 * i, tick(1500 + 160 * (i % 4)), .5) for i in range(int((c0 - .3) / .3))] + [(.2 + .3 * i, swish(.12, 500, 2600), .25) for i in range(int((c0 - .3) / .3))] + [(c0 - .03, boom(34, 1.5), 1.0), (c0, knock(130), .6), (c0 + .3, swish(.25, 300, 2200), .5), (w(0, 9), crowd(.9), .4),
  (S(1), boom(42, 1.3), .7), (S(1) + .13, creak(.5), .5), (S(1) + .3, pop(), .4)] + [(S(1) + .35 + .22 * i, bell(86, .5), .22 * .85 ** i) for i in range(6)] + [(S(2), swish(.5, 200, 1400), .5), (S(2) + .3, crowd(1.2), .4), (w(2, 2), boom(40, 1.3), .6)] + [(S(2) + .1 * i, tick(900), .08) for i in range(16)] +
  [(w(3, 5), crowd(S(4) - w(3, 5)), .75)] + [(w(3, 5) + .06 * i, swish(.16, 500, 3000), .45) for i in range(8)] + [(w(3, 7) - .06, boom(38, 1.5), .9), (w(3, 3), pop(), .5), (S(4) + .07, creak(.6), .55), (S(4) + .5, bell(43, .8), .5), (w(4, 6), knock(320), .6), (S(5), swish(.4, 200, 1500), .4), (w(5, 4), swish(.9, 300, 3400), .9), (w(5, 4) + .1, spark(), .6), (w(5, 4) + .1, bell(72, 1.6), .5)] +
  [(w(5, 6) + .22 * i, sniff(), .55) for i in range(int((S(6) - w(5, 6)) / .22))] + [(S(6), boom(34, 1.4), .7)] + steps(S(6), 4, .3, .2) + [(w(6, 5) - .03 + .21 * i, bell(76 - (i % 2) * 5, 1.4), 1.0) for i in range(max(2, int((S(7) - w(6, 5)) / .21)))] + [(w(6, 5), crowd(1.0), .5),
  (S(7), creak(1.0), .5), (S(7) + 1.1, creak(.8), .45)] + steps(w(7, 7), int((S(8) - w(7, 7)) / .125), .4, .125) + [(w(7, 7) + .25 * i, pop(), .2) for i in range(6)] + [(S(8), creak(.6), .4)] + no(8, 4) + [(S(9), creak(.5), .3)] + no(9, 4) + [(S(10), swish(.3, 200, 1200), .3)] + no(10, 3) +
  steps(S(11), 6, .45, .19) + [(w(11, 5) - .25, creak(.4), .4)] + no(11, 5) + [(w(11, 5) + .4, cricket(), .3), (S(12) - .1, crowd(S(13) - S(12)), 1.0)] + [(S(12) + .17 * i, wail(.1, 700 + 60 * (i % 4), 520, .9), .12) for i in range(int((S(13) - S(12)) / .17))] + [(S(13), boom(46, .8), .5), (S(13) + .5, cricket(), .25),
  (w(14, 2) - .6, rev(.6), .6), (w(14, 2), boom(34, 1.8), 1.1), (w(14, 2), spark(), .5)] + [(w(14, 2) + .3 + .23 * i, drip(), .4) for i in range(4)] + [(S(15), swish(.3, 200, 1800), .5), (w(15, 4), boom(44, 1.1), .7)] + [(S(16) + .06 * i, swish(.18, 400, 2600), .45) for i in range(10)] + [(S(16) + .3, crowd(1.3), .7), (w(16, 5), boom(38, 1.5), .9),
  (S(17), swish(1.1, 100, 900), .7), (w(17, 2), boom(30, 2.0), 1.2), (w(17, 2) + .1, bell(84, 1.6), .5), (w(17, 2) + .1, spark(), .5)] + [(S(18) + .24 * i, boom(52, .3), .5) for i in range(int((w(18, 7) - S(18)) / .24))] + steps(w(18, 7) + .1, 7, .35, .13) + [(S(19), bell(52, 2.6), .7), (S(19), swish(.8, 200, 2000), .5), (w(19, 7) - .1, swish(.4, 300, 2600), .5), (w(19, 7), pop(), .4),
  (S(20) + .33, bell(40, 1.0), .7), (S(20) + .33, boom(38, 1.3), .9)] + [(S(20) + .5 + .09 * i, bell(88 + i % 6, .4), .12) for i in range(14)] + [(w(20, 7), crowd(D - w(20, 7)), .7), (w(20, 7), spark(), .4), (w(20, 10), boom(44, .8), .9), (w(20, 10), pop(), .6)])
m.hush(w(14, 2) - .1, w(14, 2) - .01, .1); m.hush(S(17) - .1, S(17), .1)
m.write(sys.argv[1])
