# burn_mix.py OUT.wav : score + effects + voice for rbx_burned_food
import sys; sys.path.insert(0, "/home/user/zenit/remotion/tools"); from mixkit import *
m = Mix("rbx_burned_food"); S, w = m.S, m.w; D = m.dur
m.score([(0, S(1), "chase"), (S(1), S(2), "wonder"), (S(2), S(4), "play"), (S(4), S(6), "low"), (S(6), S(8), "sad"), (S(8), S(10), "low"), (S(10), S(12), "chase"), (S(12), S(14), "low"), (S(14), S(16), "chase"), (S(16), S(18), "sad"), (S(18), S(19), "chase"), (S(19), S(20), "wonder"), (S(20), S(22), "sad"), (S(22), S(23), "wonder"), (S(23), D, "wonder")], [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)], 108)
def fire(d): x = T(d); c = np.zeros(len(x)); r = np.random.default_rng(4); [c.__setitem__(slice(i, i + 220), c[i:i + 220] + r.uniform(.2, 1) * bp(nz(.05), 1200, 8000)[:len(c[i:i + 220])] * np.exp(-np.arange(len(c[i:i + 220])) / 40)) for i in r.integers(0, max(1, len(x) - 230), int(d * 26))]; return (lp(nz(d), 300) * 1.2 + 1.6 * c) * np.minimum(1, x / .15) * np.minimum(1, (d - x) / .25).clip(0)
def rumble(d, f=48): x = T(d); return (lp(nz(d), 190) * 1.6 + .5 * np.sin(2 * np.pi * f * x + 2 * np.sin(2 * np.pi * 4 * x))) * (x / d) ** 1.4 * np.minimum(1, (d - x) / .12).clip(0)
def tick(f=1900): x = T(.05); return np.sin(2 * np.pi * f * x) * np.exp(-x * 120) + .6 * click()
def gull(): return wail(.28, 1250, 880, .5)
def steps(a, n, g=.3, d=.14): return [(a + d * i, knock(110 + 25 * (i % 3)), g) for i in range(n)]
d15 = S(16) - w(15, 4)
m.hit([(0, fire(w(0, 7)), .6), (0, boom(40, 1.4), .9), (.05, crowd(1.9), .5), (w(0, 7) - .1, bell(72, 1.8), .55), (w(0, 7), crowd(1.8), .6), (w(0, 11), spark(), .4),
  (S(1) + .1, swish(2.3, 200, 3200), .9), (S(1) + .3, gull(), .1), (S(1) + 1.6, pop(), .4), (S(2), crowd(1.6), .6), (w(2, 2), spark(), .5), (w(2, 7), spark(), .5), (w(3, 3) - .1, bell(79, 1.2), .5), (w(3, 6), swish(.4, 200, 2000), .4), (w(3, 9), splash(.8), .7), (w(3, 10), pop(), .5)] + steps(S(2), 9, .25) +
  [(S(4) + .5 * i, tick(), .3) for i in range(6)] + [(w(4, 11), boom(44, 1.2), .6)] + [(w(5, 2) + .17 * i, tick(1500 + 40 * i), .35) for i in range(int((w(5, 10) - w(5, 2)) / .17))] + [(S(6), boom(34, 1.8), 1.2), (S(6), bell(48, 1.6), .6)] +
  [(S(7) + .2 + .24 * i, gull(), .13) for i in range(7)] + [(S(7) + .2, swish(1.9, 400, 2600), .5), (S(8), rumble(S(9) - S(8)), .8), (w(8, 9), boom(36, 1.4), .8), (S(9), rumble(S(10) - S(9), 42), 1.1), (w(9, 8), boom(32, 1.8), 1.1),
  (S(10), wail(.5, 480, 620, 1.6), .22), (w(10, 4), bell(84, .9), .3), (S(11), crowd(2.2), .35), (w(11, 9), pop(), .4), (S(12), rumble(S(13) - S(12), 44), .7)] + steps(S(12), 7, .3) + [(w(13, 5), bell(60, 1.6), .5), (w(13, 9), spark(), .35),
  (S(14) - .7, rev(.7), .6), (w(14, 2) + .3, splash(.5), .5), (w(14, 2) + .3, boom(38, 1.8), 1.2), (w(14, 2) + .34, fire(S(15) - w(14, 2) + .1), .9)] + [(S(15) + .25 + .05 * i, bell(90 + i % 5, .5), .09) for i in range(16)] + [(w(15, 4), crowd(d15), .9), (w(15, 4), rumble(d15), .5)] + steps(w(15, 4), int(d15 / .13), .35, .13) +
  [(S(16), fire(S(17) - S(16)), .4), (S(16), boom(42, 1.4), .6), (w(17, 2), rev(.6), .5), (S(18), boom(30, 2.2), 1.3), (S(18), swish(2.2, 60, 900), 1.1), (w(18, 5), thunder(1.0), .7), (w(18, 6), splash(1.2), .9), (w(18, 8), thunder(1.0), .7), (w(18, 9), splash(1.2), .9), (w(18, 10), swish(1.8, 80, 1400), .9), (w(18, 13), swish(1.6, 300, 2600), .6),
  (S(19) + .2, tick(), .3), (S(19) + .5, tick(), .3), (w(19, 3), bell(67, 1.4), .5), (w(19, 5), bell(79, 1.6), .5), (w(19, 5), crowd(1.3), .55)] + [(S(20) + .55 * i, tick(1700), .32) for i in range(6)] + [(w(20, 7), boom(40, 1.5), .7), (S(21), boom(34, 2.0), .8), (S(21), bell(48, 2.2), .5),
  (S(22), swish(.6, 200, 1800), .5), (w(22, 4), fire(S(23) - w(22, 4)), .6), (w(22, 7), bell(60, 1.6), .5), (w(22, 11), boom(44, 1.2), .6), (w(22, 15), crowd(1.6), .4), (w(22, 20), rumble(S(23) - w(22, 20)), .6), (S(23), swish(1.6, 200, 3000), .7), (w(23, 9), bell(72, 2.0), .5), (w(23, 9), spark(), .4)])
m.hush(w(14, 2) + .05, w(14, 2) + .28, .15); m.hush(S(18) - .14, S(18), .1); m.hush(S(21) - .12, S(21), .1)
m.write(sys.argv[1])
