# giant_mix.py OUT.wav : score + effects + voice for rbx_last_line
import sys; sys.path.insert(0, "/home/user/zenit/remotion/tools"); from mixkit import *
m = Mix("rbx_last_line"); S, w = m.S, m.w; D = m.dur
m.score([(0, S(5), "play"), (S(5), S(8), "low"), (S(8), S(9), "wonder"), (S(9), S(13), "low"), (S(13), S(15), "sad"), (S(15), S(19), "play"), (S(19), S(21), "sad"), (S(21), S(25), "chase"), (S(25), S(29), "wonder"), (S(29), S(31), "chase"), (S(31), S(34), "sad"), (S(34), S(36), "wonder"), (S(36), D, "wonder")], [(48, 52, 55), (45, 48, 52), (41, 45, 48), (43, 47, 50)], 104)
def tune(ms, g=.32):   # the lullaby, hummed: six notes; the last line adds the note that was always missing
    o = np.zeros(int((len(ms) * g + 1.2) * sr))
    for i, k in enumerate(ms): x = T(g + .7); a = int(i * g * sr); o[a:a + len(x)] += (np.sin(2 * np.pi * hz(k) * x) + .35 * np.sin(4 * np.pi * hz(k) * x)) * np.minimum(1, x / .04) * np.exp(-x * 2.6)
    return o
A = [72, 76, 79, 77, 76, 74]; low = lambda d=2.0, f=58: (lambda x: lp(np.tanh(1.6 * np.sin(2 * np.pi * f * x + 2 * np.sin(2 * np.pi * 5 * x))) + .4 * nz(d), 260) * np.sin(np.pi * x / d))(T(d))
moo = lambda: wail(.6, 170, 130, 2.2)
m.hit([(0, low(1.8, 50), 1.0), (0, boom(36, 1.6), .9), (.2, fall(1.1), .5), (S(1), swish(1.0, 80, 700), .7), (w(2, 2), boom(40, 1.6), 1.0), (S(3), rev(1.1), .6), (S(4), swish(1.3, 90, 900), .8), (w(4, 6), splash(.7), .6),
  (S(5) + .1, click(), .5), (S(6) + .2, bp(nz(.3), 100, 500) * np.exp(-T(.3) * 14), .8), (S(7) + .3, wail(.35, 620, 760, .8), .15), (S(8) + .2, bell(60, 1.6), .5), (w(8, 14), tune(A), .5), (w(9, 3), rev(.4), .5), (S(10), knock(110), .7),
  (S(12), boom(38, 1.6), .9), (S(12) + .2, splash(1.4), .7), (w(13, 6), low(1.4, 46), .8), (S(14), knock(90), .5), (S(15) + .1, tune(A[:4], .22), .5), (w(16, 1), low(.9, 52), .6), (S(17) + .1, tune(A[:4], .18), .5), (w(18, 1), low(1.0, 58), .8), (S(19), swish(1.4, 90, 700), .5), (w(20, 4), wail(.3, 420, 210, .8), .25),
  (S(21), bell(60, 1.4), .6), (w(21, 5), boom(34, 2.0), 1.2), (w(21, 5), low(2.0, 44), 1.0), (S(22), fall(1.5), .9), (S(22) + .3, swish(1.2, 200, 1800), .7)] + [(S(23) + .2 * i, moo(), .22) for i in range(5)] + [(S(23) + .16 * i, knock(130 + 20 * (i % 3)), .4) for i in range(9)] +
  [(S(24) + .24 * i, knock(200 + 25 * (i % 2)), .35) for i in range(9)] + [(w(25, 4), spark(), .5), (S(26) + .2, tune(A), .45), (S(28), spark(), .35), (S(29), swish(1.6, 60, 600), 1.0), (S(29), boom(36, 1.8), .9), (S(30), rev(1.2), .6),
  (S(32), tune([76, 79, 84, 83, 79, 76, 72], .36), .75), (S(33), boom(40, 1.4), .6), (w(34, 2), splash(1.6), 1.0), (S(35), swish(2.0, 60, 500), .5), (w(35, 9), click(), .3), (S(36) + .1, tune(A + [72], .28), .5), (S(37) + .5, low(2.2, 65), .6), (w(37, 5), tune([k - 24 for k in A] + [48], .3), .8)])
m.hush(S(31) - .12, S(31) + .05, .1); m.hush(S(33) + .1, S(34) - .1, .25)
m.write(sys.argv[1])
