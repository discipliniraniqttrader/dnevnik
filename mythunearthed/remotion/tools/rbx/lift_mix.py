# lift_mix.py OUT.wav : score + effects + voice for rbx_elevator. The end leads into the start.
import sys; sys.path.insert(0, "/home/user/zenit/remotion/tools"); from mixkit import *
m = Mix("rbx_elevator"); S, w = m.S, m.w; D = m.dur
m.score([(0, w(0, 10), "play"), (w(0, 10), S(1), "off"), (S(1), S(2), "play"), (S(2), S(4), "low"), (S(4), S(5), "play"), (S(5), S(7), "low"), (S(7), S(10), "chase"), (S(10), S(11), "play"), (S(11), S(12), "off"), (S(12), S(14), "low"), (S(14), D, "play")], [(45, 48, 52), (43, 47, 50), (41, 45, 48), (40, 44, 47)], 120)
def ding(): return bell(81, 1.4) + .0 * T(1.4)
def ding2(): a = bell(81, 1.6); b = bell(77, 1.6); o = a.copy(); k = int(.28 * sr); o[k:] += b[:len(b) - k]; return o
def beep(f=980, d=.12): x = T(d); return np.sin(2 * np.pi * f * x) * np.minimum(1, (d - x) / .02) * .5
def buzz(d): x = T(d); return bp(nz(d), 90, 500) * .5 + np.tanh(2 * np.sin(2 * np.pi * 100 * x)) * .25 * (r.random(len(x)) > .02)
def creak(d=.9): x = T(d); return bp(nz(d), 300, 1500) * (1 + np.sin(2 * np.pi * (9 + 8 * x) * x)) * np.sin(np.pi * x / d) + .5 * np.sin(2 * np.pi * (180 * x + 60 * x ** 2)) * np.sin(np.pi * x / d)
def poke(): x = T(.16); return np.sin(2 * np.pi * (520 * x - 900 * x ** 2)) * np.exp(-x * 24)
def glass(): return bell(93, 1.8) * .7 + bell(98, 1.8) * .4
def slide(d=.7): return swish(d, 200, 1800) + .4 * bp(nz(int(d * 100) / 100), 80, 400)[:int(int(d * sr))] * .5
steps = lambda a, n, d=.15, g=.35: [(a + d * i, knock(110 + 25 * (i % 2)), g) for i in range(n)]
m.hit([(0, ding(), .3), (0, boom(44, .8), .4), (w(0, 8), swish(.35, 300, 2600), .4), (w(0, 10) - .1, swish(.3, 200, 3200), .7), (w(0, 10), boom(38, 1.3), .9), (w(0, 12), beep(700), .5), (w(0, 12) + .16, beep(700), .5)] +
  [(t - .06, swish(.16, 500, 4200), .5) for t in (w(1, 0), w(1, 2), w(1, 4), w(1, 5), w(1, 8))] + [(t, pop(), .5) for t in (w(1, 1), w(1, 3), w(1, 4), w(1, 7), w(1, 9))] +
  [(S(2) + .12, buzz(.12), .7), (S(2) + .33, buzz(.1), .6), (w(2, 4) - .1, boom(30, 1.8), 1.1), (w(2, 4) - .1, knock(70), 1.0), (w(2, 4), creak(1.1), .5), (w(2, 7) - .1, swish(.6, 80, 900), .8), (w(2, 8), creak(1.0), .4), (S(3), click(), .8), (w(3, 3), boom(34, 1.6), .9), (w(3, 3) - .4, rev(.4), .4)] +
  [(w(4, 4) - .1, swish(.18, 500, 3500), .4), (w(4, 4) - .16, poke(), .7), (w(4, 4), ding(), .3), (w(4, 10) - .16, poke(), .7), (w(4, 10), ding(), .3), (w(4, 5) - .1, swish(.18, 500, 3500), .4)] +
  [(S(5) + .55 * i, boom(50, .35), .5) for i in range(int((w(6, 2) - S(5)) / .55))] + [(w(6, 2) - .5, rev(.5), .5), (w(6, 2), glass(), .6), (w(6, 2), boom(36, 1.4), .7), (w(6, 5), spark(False), .3), (S(7), ding2(), .5), (w(7, 2) - .1, slide(.8), .8), (w(7, 3), spark(), .35)] +
  steps(S(8), 9) + [(w(8, 4), beep(880), .5), (w(8, 4), boom(48, .6), .5)] + steps(w(8, 5), 9) + [(w(8, 9), beep(780), .5), (w(8, 9), boom(46, .6), .5), (S(9), swish(.3, 300, 2400), .4), (S(9) + .1, creak(.6), .15), (w(9, 8), glass(), .25), (w(9, 11), pop(), .4), (w(9, 16), beep(680), .5), (w(9, 16), boom(44, .7), .5)] + steps(S(10), 6, .25) + [(w(10, 4), beep(420, .3), .6), (w(10, 4), boom(34, 1.6), .9)] +
  [(S(11), slide(.7), .7), (S(11) + .7, knock(80), .8), (S(11) + .75, boom(32, 1.8), .8), (w(12, 3), swish(.35, 200, 1500), .4), (w(12, 9), boom(36, 1.5), 1.0), (w(12, 9), glass(), .35), (S(13) - .3, rev(.35), .5), (S(13), boom(28, 2.2), 1.1), (S(13) + .35, knock(420), .6), (S(13) + .37, glass(), .5), (S(14), ding2(), .5), (S(14), slide(.5), .6)] + steps(S(14) + .15, 10, .13, .25) + [(w(14, 6), beep(700), .5), (D - .6, slide(.5), .5)])
m.hush(S(11) - .1, S(11), .1); m.hush(S(13) - .06, S(13), .1)
m.write(sys.argv[1])
