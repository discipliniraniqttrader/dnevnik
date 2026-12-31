# toilet_mix.py OUT.wav : score + effects (+ voice when it exists) for hr_castle_toilet. The end runs into the start.
import sys; sys.path[:0] = ["/home/user/dnevnik/mythunearthed/remotion/tools", "/home/user/dnevnik/mythunearthed/remotion/tools/invent"]; from mixkit import *; from kitfx import *; from kitfx import _seq
m = Mix("hr_castle_toilet"); S, w = m.S, m.w; D = m.dur; F = 1 / 30
m.score([(0, S(1), "play"), (S(1), S(2) + 7 * F, "low"), (S(2) + 7 * F, S(3), "sad"), (S(3), S(4), "chase"), (S(4), S(5), "sad"), (S(5), S(6), "play"), (S(6), S(7) + 7 * F, "wonder"), (S(7) + 7 * F, S(8), "sad"), (S(8), S(9), "play"), (S(9), S(10), "low"), (S(10), w(10, 3), "low"), (w(10, 3), S(11), "chase"), (S(11), w(12, 4), "epic"), (w(12, 4), S(13), "wonder"), (S(13), w(13, 6), "low"), (w(13, 6), S(14), "off"), (S(14), S(16), "chase"), (S(16), S(17), "epic"), (S(17), D, "low")], [(43, 47, 50), (40, 43, 47), (36, 40, 43), (38, 42, 45)], 120)
def drop(d, a=1500, b=420): x = T(d); return np.sin(2 * np.pi * (a * x + (b - a) * x ** 2 / (2 * d))) * np.sin(np.pi * x / d) ** .5 * .6
def splat(): x = T(.6); return bp(nz(.6), 140, 1500) * np.exp(-x * 9) * 1.6 + goo(.6) * .8 + .8 * np.sin(2 * np.pi * (150 * x - 80 * x ** 2)) * np.exp(-x * 13)
def strain(d): x = T(d); return np.tanh(2 * wail(d, 150, 190, 5)) * np.sin(np.pi * x / d)
def saw(): x = T(.24); return bp(nz(.24), 900, 5200) * (.5 + .5 * np.sin(2 * np.pi * 70 * x)) * np.sin(np.pi * x / .24)
def wind(d): x = T(d); return bp(nz(d), 220, 1400) * (.6 + .4 * np.sin(2 * np.pi * 1.7 * x)) + .5 * wail(d, 320, 620, 1.3)
def crick(d): x = T(d); return np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 34 * x) > .3) * (np.sin(2 * np.pi * 1.6 * x) > .2)
def yelp(a=520, b=880, d=.35): x = T(d); return np.tanh(2 * np.sin(2 * np.pi * (a * x + (b - a) * x ** 2 / (2 * d)))) * np.exp(-x * 7) * .5
h1, h2 = S(2) + 7 * F, S(7) + 7 * F; kn = w(13, 6) - F; pop1 = S(15) + 5 * F; bar = w(16, 3) + F; bk = w(16, 5)
m.hit([(0, strain(.9), .4), (.95, goo(.5), .5), (w(0, 5) - .05, swish(.3, 300, 2600), .4), (w(0, 10), pop(), .5),
  (S(1) - .08, swish(.3, 300, 2800), .45), (w(1, 2), creak(.4, 260, 340), .25), (w(1, 3) + .13, goo(.9), .9), (w(1, 5) - .1, swish(.35, 200, 2600), .5), (w(1, 5), drop(max(.4, h1 - w(1, 5))), .5),
  (S(2) - .05, swish(.2, 300, 3000), .3), (h1 - .03, splat(), 1.3), (h1 + .35, goo(.4), .4), (h1 + .3, yelp(300, 210, .4), .35),
  (S(3) - .08, swish(.3, 200, 2800), .5), (S(3), steps(S(4) - S(3) + .2, 7.2), .95), (S(3), fire(S(5) - S(3)), .1), (S(4) + .15, swish(.3, 900, 200), .4), (w(4, 1), fizz(1.0), .22), (w(4, 1), goo(.8), .3), (w(4, 3), boing(420, 170, .5), .4),
  (S(5) - .08, swish(.3, 200, 2800), .5)] + [(S(5) + .2 + i * .165, knock(150 + 40 * (i % 4)), .6) for i in range(int((w(5, 11) - S(5) - .3) / .165))] + [(S(5) + .3 + i * .33, clank(1.4), .2) for i in range(7)] + [(w(5, 11) - .1, swish(.3, 300, 2800), .4)] + [(w(5, 11) + .02 + i * .168, saw(), .6) for i in range(max(1, int((w(5, 14) - w(5, 11)) / .168)))] + [(w(5, 14) + .03, snap(), .9), (w(5, 14) + .15, drop(.6, 900, 300), .4), (w(5, 14) + .1, bell(79, .6), .3),
  (S(6) - .08, swish(.3, 200, 2600), .4), (w(6, 2), goo(.4), .5), (w(6, 2) + .1, drop(max(.4, h2 - w(6, 2) - .1), 1700, 380), .55), (h2 - .03, splat(), 1.3), (h2 + .35, goo(.4), .4), (h2 + .3, yelp(280, 180, .5), .4),
  (S(8) - .08, swish(.3, 300, 2800), .45)] + [(S(8) + .1 + i * .33, bp(nz(.16), 400, 3200) * np.exp(-T(.16) * 14), .8) for i in range(4)] + [(w(8, 3), rev(.5), .6), (w(8, 4), splash(1.4), .9), (w(8, 4), lp(water(1.6), 1800), .5),
  (S(9) - .08, swish(.3, 300, 2600), .4), (S(9), water(S(10) - S(9)), .18), (w(9, 3) - .02, splash(.4), .5), (w(9, 3) + .08, fizz(.5), .45), (w(9, 3) + .14, yelp(), .5), (S(9) + .5, goo(.5), .3),
  (S(10) - .08, swish(.3, 300, 2600), .4), (w(10, 3) - .1, wind(S(11) - w(10, 3) + .1), .9), (w(10, 3) + .05, yelp(400, 900, .5), .45), (w(10, 3) + .02, pop(), .7),
  (S(11) - .08, swish(.3, 300, 2600), .45)] + [(w(11, 1) + .1 + (w(11, 11) - w(11, 1)) * (i + 1) / 6 - .1, slam() * 1.0, .55 + .07 * i) for i in range(6)] + [(w(11, 11) + .06, splash(1.4), 1.0),
  (S(12) - .05, swish(.25, 300, 2600), .35), (S(12) + .1, bell(76, .8), .3), (w(12, 2), bell(79, .8), .3), (w(12, 4), bell(84, 1.2), .4), (S(12), water(S(13) - S(12)), .12),
  (S(13) - .1, swish(.5, 1800, 200), .4), (S(13), crick(kn - S(13) - .1), .035), (S(13) + .1, steps(w(13, 4) - S(13), 4), .4), (w(13, 4), creak(.4, 120, 90), .3), (kn, np.pad(knock(105), (0, 4000)) + np.pad(knock(105), (0, 4000)) * .6, 1.3), (kn + .3, knock(100), 1.3), (kn + .6, knock(95), 1.4), (kn + .3, yelp(420, 520, .2), .25),
  (S(14) - .06, swish(.6, 1600, 150), .8), (S(14) + .1, roar(1.3), .4)] + [(S(14) + .1 + i * .17, knock(240 + 30 * (i % 3)), .35) for i in range(int((S(15) - S(14)) / .17))] + [(S(14), water(S(15) - S(14)), .15), (pop1 - .25, rev(.25), .7), (pop1 - .02, boom(38, 1.0), 1.0), (pop1, splat(), .9), (pop1 + .02, yelp(500, 1100, .5), .7), (pop1 + .05, snap(), .7),
  (w(15, 3) - .15, swish(.3, 300, 2600), .4), (w(15, 3) - .05, splash(1.0), .7), (w(15, 3), water(S(16) - w(15, 3)), .15), (w(15, 5), crowd(S(16) - w(15, 5)), .4), (w(15, 9), bell(72, 1.2), .3),
  (S(16) - .08, swish(.3, 300, 2600), .4), (bar - .45, drop(.45, 1100, 300), .45), (bar - .02, slam(), 1.2), (bar, iron(1.3), .8)] + [(bk + i * 12.6 * F, clank(.75), .95) for i in range(3)] + [(bk + .05 + i * 12.6 * F, yelp(300, 200, .25), .3) for i in range(3)] + [(S(16), water(S(17) - S(16)), .15),
  (S(17) - .08, swish(.3, 300, 2600), .4), (S(17), water(D - S(17)), .13), (w(17, 1), boing(420, 180, .45), .35), (w(17, 4) - .15, swish(.4, 200, 2400), .5), (w(17, 6), clank(1.4), .4), (w(17, 6) + .2, clank(1.5), .35), (D - 13 * F - .5, strain(.6), .4), (D - 13 * F, goo(.45), 1.0), (D - .12, splat()[:int(.12 * sr)], 1.0)])
m.hush(h1 - .14, h1 - .03, .15); m.hush(h2 - .14, h2 - .03, .15); m.hush(kn - .5, kn, .12)
m.write(sys.argv[1])
