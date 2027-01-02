"""Pista original sintetizada (96 BPM: cada escena de 5 s dura 8 pulsos, los cortes caen a tiempo)."""
import sys, wave
import numpy as np
SR, TOTAL, B = 44100, 52.0, 60 / 96
rs = np.random.default_rng(4); n = int(SR * TOTAL); seco = np.zeros(n); bajo = np.zeros(n); mel = np.zeros(n)
def pon(pista, t, s, g=1.0):
    i = int(t * SR)
    if 0 <= i < n: s = s[: n - i]; pista[i:i + len(s)] += s * g
def eje(d): return np.arange(int(SR * d)) / SR
def pasa(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / np.sqrt(1 + (f / hi) ** 6) * (f > lo), len(x))
t = eje(.35); bombo = np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 32)))) * np.exp(-t * 9)
t = eje(.2); caja = pasa(rs.normal(size=len(t)), 900, 7500) * np.exp(-t * 24) * .7 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 32) * .6
t = eje(.05); hat = pasa(rs.normal(size=len(t)), 7000, 15000) * np.exp(-t * 85)
t = eje(.3); palma = pasa(rs.normal(size=len(t)), 900, 4500) * sum(np.exp(-np.maximum(t - d, 0) * 55) * (t >= d) for d in (0, .012, .026)) * .5
def nota(f, d, br):
    t = eje(d); s = sum(np.sin(2 * np.pi * f * k * t * (1 + dt)) / k for k in range(1, 9) for dt in (-.0025, .0025)); return pasa(s, 60, br) * np.minimum(t * 120, 1) * np.exp(-t * 4.5)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
ACORDES = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
riff = [0, 2, 1, 2, 0, 1, 2, 1]; comp = 4 * B; golpes = []
for c in range(int(TOTAL / comp)):
    t0 = c * comp; r, ac = ACORDES[c % 4]; intro = c < 1; fin = t0 >= 50
    if fin:
        pon(seco, t0, bombo); [pon(mel, t0, nota(hz(m), 1.9, 2500), .16) for m in ac]; pon(bajo, t0, nota(hz(r - 12), 1.8, 400), .5); golpes.append(t0); break
    for b in range(4): pon(seco, t0 + b * B, bombo, .95); golpes.append(t0 + b * B)
    if not intro:
        for p in (.75, 1.5, 2.75, 3.5): pon(seco, t0 + p * B, caja, .5)   # patrón dembow
        for p in (1, 3): pon(seco, t0 + p * B, palma, .5)
    for h in range(16): pon(seco, t0 + h * B / 4, hat, .2 if h % 4 == 2 else .09)
    for p, d in ((0, .7), (.75, .5), (1.5, .6), (2.5, .4), (2.75, .5), (3.5, .4)): pon(bajo, t0 + p * B, nota(hz(r - 12), d, 420), .42)
    for k, j in enumerate(riff): pon(mel, t0 + k * B / 2 + B / 4, nota(hz(ac[j] + (12 if c % 8 > 3 else 0)), .5, 1400 + 250 * (c % 8)), .12)
    for m in ac: pon(mel, t0 + .5 * B, nota(hz(m), .9, 1600), .07)
e = int(.75 * B * SR); hum = mel.copy()
for k in (1, 2, 3): hum[e * k:] += mel[:-e * k] * .36 ** k
duck = np.ones(n)
for g in golpes:
    i = int(g * SR); x = eje(.3)[: n - i]; duck[i:i + len(x)] *= 1 - .6 * np.exp(-x * 11)
for s in range(1, 10):   # brochazo en cada corte
    d = .9; x = eje(d); env = np.exp(-((x - .42) / .15) ** 2); pon(seco, s * 5 - .47, pasa(rs.normal(size=len(x)), 500, 5200) * env, .34)
L = seco + (bajo + hum) * duck; R = seco + (bajo + np.roll(hum, int(.011 * SR))) * duck; x = np.stack([L, R], 1); x = np.tanh(x / np.percentile(abs(x), 99.7) * 1.05) * .88
x[-int(.7 * SR):] *= np.linspace(1, 0, int(.7 * SR))[:, None]
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
