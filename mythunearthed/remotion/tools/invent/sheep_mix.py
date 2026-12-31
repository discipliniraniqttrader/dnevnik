# sheep_mix.py OUT.wav : score + effects (+ voice when it exists) for hr_fake_sheep. The end runs into the start.
import sys; sys.path[:0] = ["/home/user/dnevnik/mythunearthed/remotion/tools", "/home/user/dnevnik/mythunearthed/remotion/tools/invent"]; from mixkit import *; from kitfx import *; from kitfx import _seq
m = Mix("hr_fake_sheep"); S, w = m.S, m.w; D = m.dur; F = 1 / 30
m.score([(0, w(0, 6), "chase"), (w(0, 6), S(1), "low"), (S(1), S(2), "sad"), (S(2), S(3), "play"), (S(3), w(4, 6), "play"), (w(4, 6), S(5), "off"), (S(5), S(7), "play"), (S(7), w(7, 6), "low"), (w(7, 6), S(8), "epic"), (S(8), S(9), "play"), (S(9), S(10), "sad"), (S(10), w(11, 3), "low"), (w(11, 3), S(13), "off"), (S(13), w(14, 6), "epic"), (w(14, 6), S(15), "low"), (S(15), S(17), "wonder"), (S(17), S(18), "play"), (S(18), D, "chase")], [(43, 47, 50), (48, 52, 55), (45, 48, 52), (50, 54, 57)], 126)
def baa(d=.7, a=330): x = T(d); f = a * (1 - .12 * x / d) * (1 + .05 * np.sin(2 * np.pi * 8.5 * x)); ph = 2 * np.pi * np.cumsum(f) / sr; return np.tanh(2.2 * (np.sin(ph) + .5 * np.sin(2 * ph) + .4 * np.sin(3 * ph))) * (.6 + .4 * np.sin(2 * np.pi * 8.5 * x)) * np.minimum(1, x * 25) * np.minimum(1, (d - x) * 9) * .5
def snore(d=1.1): x = T(d); return (bp(nz(d), 90, 700) * (.5 + .5 * np.sin(2 * np.pi * 27 * x)) * 1.6 + .3 * np.sin(2 * np.pi * 92 * x)) * np.sin(np.pi * x / d) ** 1.4
def snip(): return np.pad(clank(1.8) * .6, (0, 0))[:int(.16 * sr)] + bp(nz(.16), 3000, 11000)[:int(.16 * sr)] * np.exp(-T(.16) * 26)
def horn(d, a=196): x = T(d); f = a * (1 + .5 * (x > d * .3)); ph = 2 * np.pi * np.cumsum(f) / sr; return np.tanh(1.6 * (np.sin(ph) + .6 * np.sin(2 * ph) + .4 * np.sin(3 * ph) + .2 * np.sin(5 * ph))) * np.minimum(1, x * 14) * np.minimum(1, (d - x) * 10) * .5
def crack(): x = T(.2); return bp(nz(.2), 900, 9000) * (np.exp(-x * 60) + .6 * np.exp(-np.abs(x - .05) * 130))
def tweet(): x = T(.22); return np.sin(2 * np.pi * (2600 * x + 5200 * x ** 2)) * np.sin(np.pi * x / .22)
def shiver(d): x = T(d); return bp(nz(d), 1500, 5000) * (np.sin(2 * np.pi * 13 * x) > .4) * .7
def wind(d): return bp(nz(d), 200, 900) * (.6 + .4 * np.sin(2 * np.pi * .7 * T(d)))
def fanfare():
    o = np.zeros(int(1.6 * sr))
    for i, (t, n) in enumerate([(0, 67), (.14, 67), (.28, 67), (.42, 72), (.75, 76), (1.0, 79)]): q = horn(.3 if i < 5 else .55, 440 * 2 ** ((n - 81) / 12)); q = q[:]; a = int(t * sr); q = q[:len(o) - a]; o[a:a + len(q)] += q
    return o
j = 20 * F; cut = w(0, 6) - 2 * F; c0 = w(3, 6) - 4 * F; wd = w(4, 6); bu = w(5, 5); call = w(7, 6) - 2 * F; go = w(10, 2); land = w(10, 4); cr = w(11, 3) + F; cro = w(13, 3); guard = w(14, 6) - 2 * F; end = w(18, 5) - 2 * F
m.hit([(0, swish(.5, 200, 2600), .7), (0, roar(1.4), .35), (0, steps(1.8, 11), .55), (j * .75, knock(120), .9), (j * .8, creak(.4, 150, 110), .4), (j, boing(300, 520, .25), .35), (.95, baa(), .35), (cut - .1, swish(.3, 300, 2600), .4), (cut + .15, steps(.5, 5), .5)] + [(cut + .53 + .25 * i, pop(), .3) for i in range(4)] + [(cut + .7, baa(.6, 300), .55),
  (S(1) - .1, swish(.4, 1500, 200), .4), (S(1), wind(S(3) - S(1)), .3), (S(1) + .1, shiver(w(1, 5) - S(1) - .1), .5), (w(1, 5), rustle(.3), .4), (w(1, 7), bell(79, .7), .3),
  (S(2) - .05, swish(.3, 200, 2600), .5)] + [(S(2) + (2 + i * 3) * F, lp(boom(60, .4), 900) + 0, .7) for i in range(3)] + [(S(2) + .25, creak(.8, 120, 80), .5), (S(2) + .5, snore(), .8), (S(2) + 1.15, snore(.8), .7), (S(2) + 1.0, boing(200, 150, .3), .2),
  (S(3) - .08, swish(.3, 300, 2600), .4), (S(3) + .1, baa(.45, 420), .2)] + [(S(3) + .1 + .209 * i, snip(), .6) for i in range(int((w(4, 4) - S(3)) / .209))] + [(c0, rustle(w(4, 4) - c0), .55), (wd - .1, swish(.25, 300, 2600), .4)] + [(wd + .03 + i * .28, knock(210), 1.1) for i in range(2)] +
  [(S(5) - .06, swish(.3, 300, 2600), .4), (S(5) + .1, creak(.3, 220, 300), .4), (w(5, 2), rustle(bu - w(5, 2)), .6), (w(5, 2), creak(.4, 90, 70), .3), (bu - .03, boom(52, .8), .9), (bu - .03, pop(), .9), (bu, rustle(1.1), .8), (bu + .15, bell(84, .9), .25),
  (S(6) - .06, swish(.3, 300, 2600), .4), (w(6, 6), crowd(.8), .3), (w(6, 6), baa(.7, 360), .5), (S(7) - .06, swish(.3, 300, 2600), .35), (w(7, 3), boing(300, 420, .3), .25), (call - .08, swish(.25, 300, 2600), .4), (call + .05, horn(S(8) - call - .1), .75),
  (S(8) - .06, swish(.3, 300, 2600), .4), (S(8), steps(.7, 5), .4), (w(8, 8) - .05, pop(), .7), (w(8, 8) + .05, bell(81, .9), .4), (w(8, 10), tweet(), .12),
  (S(9) - .06, swish(.3, 300, 2600), .4), (w(9, 2) - .05, bell(76, .8), .35), (w(9, 6), boing(380, 180, .45), .35), (S(10) - .06, swish(.3, 300, 2600), .35), (S(10) + .05, creak(.25, 220, 300), .4)] + [(go - .15 + i * .07, knock(330 + 20 * i), .35) for i in range(4)] + [(go, swish(.4, 900, 300), .3), (land, pop(), .8), (land + .02, lp(boom(70, .3), 700), .5), (land + .05, fanfare()[:int(.9 * sr)], .22),
  (S(11) - .06, swish(.3, 300, 2600), .35), (cr - .4, click(), .4), (cr - .2, click(), .6), (cr - .03, crack(), 1.3), (cr + .1, pop(), .5), (cr + .5, knock(420), .25), (S(12) - .05, swish(.25, 300, 2600), .3), (w(12, 2), boing(420, 160, .5), .45),
  (S(13) - .06, swish(.3, 300, 2600), .4), (cro, bell(84, 1.2), .6), (cro - .02, boom(48, .6), .6), (cro + .03, fanfare(), .45), (cro, crowd(S(14) - cro), .55), (cro + .4, baa(.6, 380), .5),
  (S(14) - .06, swish(.3, 300, 2600), .35), (w(14, 3), bell(79, .7), .3), (w(14, 5), rustle(.3), .3), (guard - .1, swish(.5, 1500, 200), .5)] + [(guard + .1 + i * .3, slam() * .5 + 0, .55) for i in range(4)] +
  [(S(15) - .08, swish(.4, 300, 2600), .4)] + [(S(15) + .3 + .55 * i, tweet(), .16) for i in range(6)] + [(w(15, 3), click(), .7), (w(15, 7), click(), .6), (S(16) - .05, swish(.25, 300, 2600), .3), (w(16, 3) + .1, boing(260, 200, .3), .3), (w(16, 5), tweet(), .35), (w(16, 5) + .15, tweet(), .35),
  (S(17) - .06, swish(.3, 300, 2600), .4), (w(17, 4) + .05, pop(), .6), (w(17, 5), bell(76, .6), .4), (w(17, 5) + .15, bell(81, .8), .4), (S(18) - .1, swish(.4, 200, 2600), .5), (S(18), roar(1.6), .5), (S(18), steps(D - S(18), 11), .8), (end - .08, swish(.3, 300, 2600), .45), (end + .1, roar(D - end - .1), .3)])
m.hush(wd - .02, wd + .02, .5); m.hush(cr - .05, cr - .03, .3)
m.write(sys.argv[1])
