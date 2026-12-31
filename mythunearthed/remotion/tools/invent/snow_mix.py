# snow_mix.py OUT.wav : score + effects (+ voice when it exists) for hr_snowman. The end runs into the start.
import sys; sys.path[:0] = ["/home/user/dnevnik/mythunearthed/remotion/tools", "/home/user/dnevnik/mythunearthed/remotion/tools/invent"]; from mixkit import *; from kitfx import *; from kitfx import _seq
m = Mix("hr_snowman"); S, w = m.S, m.w; D = m.dur; F = 1 / 30
eat = w(1, 4); own = w(2, 2); hat = w(5, 3) - F; sc = w(5, 5) - F; sp = w(5, 8) - F; soup = w(7, 3) - 2 * F; med = w(8, 2); lit = w(9, 6) - 2 * F; near = w(9, 7) - 2 * F; sn = w(11, 3); push = w(12, 5) - F; hl = w(13, 3); ev = w(15, 5) - 3 * F; lp0 = w(19, 5) - 2 * F
m.score([(0, w(0, 6), "chase"), (w(0, 6), S(1), "low"), (S(1), eat - .1, "low"), (eat - .1, S(2), "off"), (S(2), S(4), "play"), (S(4), S(5), "sad"), (S(5), S(6), "epic"), (S(6), S(7), "play"), (S(7), soup, "low"), (soup, S(8), "play"), (S(8), S(9), "epic"), (S(9), near, "low"), (near, S(11), "sad"), (S(11), sn + .5, "off"), (sn + .5, push, "sad"), (push, S(13), "play"), (S(13), S(14), "low"), (S(14), S(15), "chase"), (S(15), ev, "off"), (ev, S(16), "chase"), (S(16), S(18), "wonder"), (S(18), S(19), "epic"), (S(19), lp0, "sad"), (lp0, D, "chase")], [(43, 47, 50), (48, 52, 55), (45, 48, 52), (50, 54, 57)], 126)
def crunch(): x = T(.16); return bp(nz(.16), 500, 6500) * (np.exp(-x * 38) + .8 * np.exp(-np.abs(x - .06) * 110))
def snow(d): return bp(nz(d), 900, 7000) * np.sin(np.pi * T(d) / d) ** 1.2 * .8
def tread(d, r=3.2):
    o = np.zeros(int(d * sr)); n = int(d * r)
    for i in range(n): a = int(i / r * sr); q = bp(nz(.13), 700, 4200) * np.exp(-T(.13) * 26); q = q[:len(o) - a]; o[a:a + len(q)] += q * (.8 + .2 * (i % 2))
    return o
def sneeze(): x = T(.75); i = bp(nz(.75), 600, 3500) * (x < .0); h = bp(nz(.75), 900, 9000) * np.exp(-x * 9) * 1.4; v = np.tanh(2 * np.sin(2 * np.pi * (330 * x - 130 * x ** 2))) * np.exp(-x * 11) * .7; return h + v + i
def gasp(d=.55): x = T(d); return bp(nz(d), 700, 3000) * (x / d) ** 1.6 * np.minimum(1, (d - x) * 40)
def snore(d=1.0): x = T(d); return (bp(nz(d), 90, 700) * (.5 + .5 * np.sin(2 * np.pi * 27 * x)) * 1.6 + .3 * np.sin(2 * np.pi * 92 * x)) * np.sin(np.pi * x / d) ** 1.4
def plip(): x = T(.11); return np.sin(2 * np.pi * (900 * x + 3600 * x ** 2)) * np.exp(-x * 34)
def slurp(): x = T(.35); return bp(nz(.35), 900, 3800) * (.5 + .5 * np.sin(2 * np.pi * 31 * x)) * np.sin(np.pi * x / .35)
def wind(d): return bp(nz(d), 200, 900) * (.6 + .4 * np.sin(2 * np.pi * .7 * T(d)))
def aww(): x = T(.9); f = 250 - 70 * x / .9; ph = 2 * np.pi * np.cumsum(f) / sr; return bp(np.tanh(2 * (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph))), 200, 2200) * np.sin(np.pi * x / .9) ** .7
def bump(): return lp(boom(60, .4), 900)
H = [(0, snow(.65), 1.0), (0, swish(.6, 150, 2400), .7), (0, roar(1.4), .3), (0, steps(1.4, 11), .4), (.55, bump(), .8), (.63, pop(), .8), (w(0, 6) - .13, swish(.3, 300, 2600), .4), (w(0, 6), tread(S(1) - w(0, 6)), .5),
  (S(1) - .06, swish(.3, 300, 2600), .4), (S(1), tread(.6), .6), (w(1, 3) + .05, pop(), .7), (w(1, 3) + .1, boing(320, 480, .25), .3)] + [(eat + i * .28, crunch(), 1.1) for i in range(int((S(2) - eat) / .28))] + [
  (S(2) - .06, swish(.3, 300, 2600), .4), (S(2) + .1, wind(own - S(2)), .3), (own, pop(), 1.0), (own + .02, boing(260, 540, .4), .45), (own + .05, snow(.3), .5), (S(3) - .06, swish(.3, 300, 2600), .35), (S(3), wind(S(4) - S(3)), .3), (w(3, 6), bell(81, .9), .5),
  (S(4) - .06, swish(.3, 300, 2600), .4), (S(4) + .2, aww(), .35)] + [(w(4, 4) - .2 + i * .23, bell(76 + 3 * i, .6), .35) for i in range(3)] + [(w(4, 4) - .2 + i * .23, pop(), .3) for i in range(3)] + [
  (S(5) - .06, swish(.3, 300, 2600), .35), (hat, clank(1.4), .7), (hat, bump(), .6), (sc, rustle(.3), .8), (sc, pop(), .6), (sp - .1, swish(.25, 300, 2600), .4), (sp + .12, bump(), 1.0), (sp + .12, slam(), .35), (hat + .1, crowd(S(6) - hat - .1), .25),
  (S(6) - .06, swish(.3, 300, 2600), .4), (S(6), tread(S(7) - S(6), 4.2), .8), (S(7) - .05, swish(.4, 1500, 200), .4), (S(7) + .1, snore(.8), .7), (soup - .1, swish(.3, 300, 2600), .4), (soup + .2, slurp(), .7), (soup + .75, slurp(), .7), (soup + 1.2, slurp(), .5),
  (S(8) - .06, swish(.3, 300, 2600), .35), (med - .02, bell(84, 1.2), .6), (med, clank(1.8), .3), (med + .03, crowd(S(9) - med), .55), (S(9) - .08, swish(.45, 1500, 200), .5), (S(9), wind(lit - S(9)), .3), (lit, fire(S(13) - lit), .75), (lit, swish(.5, 120, 1800), .9), (near - .05, swish(.3, 300, 2600), .35), (near, boing(300, 200, .3), .25), (S(10) - .06, swish(.3, 300, 2600), .35)] + [(S(10) + .05 + i * .17, plip(), .35 + .15 * (i % 3)) for i in range(int((sn - S(10) - .3) / .17))] + [
  (S(11) + .05, gasp(sn - S(11) - .1), .8), (sn, sneeze(), 1.5), (sn, boom(55, .6), .8), (sn + .05, clank(1.2), .4), (sn + .1, snow(.5), .7), (S(12) - .06, swish(.3, 300, 2600), .35), (S(12) + .1, aww(), .3), (push - .1, swish(.3, 300, 2600), .4), (push + .05, snow(S(13) - push - .1), .8), (push + .05, creak(.8, 110, 90), .3)] + [(push + .1 + i * .2, plip(), .4) for i in range(int((S(13) - push) / .2))] + [
  (S(13) - .08, bump(), .6), (S(13) - .08, snow(.4), .9), (hl, bell(72, .7), .4), (w(13, 5), pop(), .7), (w(13, 5) + .15, pop(), .5), (S(14) - .05, swish(.35, 200, 2600), .6), (S(14), tread(S(15) - S(14), 7), 1.0), (S(15) - .04, swish(.25, 300, 2600), .3), (w(15, 3), clank(1.6), .25), (ev - .05, swish(.35, 200, 2600), .6), (ev, roar(S(16) - ev), .7), (ev, steps(S(16) - ev, 12), .8),
  (S(16) - .1, swish(.5, 1500, 200), .5), (S(16), wind(S(18) - S(16)), .4), (w(16, 6), pop(), .5), (w(16, 6) + .12, pop(), .5), (S(17) - .06, swish(.3, 300, 2600), .35), (S(17), tread(S(18) - S(17), 3.4), .8), (S(17) + .1, creak(.6, 130, 90), .4), (S(17), fire(S(18) - S(17)), .35),
  (S(18) - .06, swish(.3, 300, 2600), .4), (S(18), roar(1.0), .25), (w(18, 6), bell(84, 1.0), .4), (S(19) - .06, swish(.3, 300, 2600), .4), (w(19, 1), rustle(.4), .7), (w(19, 1) + .1, pop(), .4), (S(19) + .5, aww(), .22), (lp0 - .05, swish(.3, 300, 2600), .45), (lp0 + .1, steps(D - lp0 - .1, 9), .3), (D - .35, snow(.35), .6)]
m.hit(H); m.hush(sn - .06, sn - .01, .25); m.hush(S(15) + .02, S(15) + .5, .6)
m.write(sys.argv[1])
