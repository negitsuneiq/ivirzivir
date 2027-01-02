# python mix.py [ev.json timing.json ses/voice.wav mix.wav] -> 48 kHz stereo mix.wav + mix_fon.wav
# Ses yerine '-' verilirse yalnız fon üretilir. Tüm çalgı, ezgi ve efektler numpy/scipy ile sıfırdan üretilir.
import json, sys, time, functools
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter, resample_poly
from scipy.ndimage import maximum_filter1d
from scipy.io import wavfile

t0 = time.time()
A = sys.argv[1:] + ['ev.json', 'timing.json', 'ses/voice.wav', 'mix.wav'][len(sys.argv) - 1:]
S = 48000
E = json.load(open(A[0]))
TJ = json.load(open(A[1]))
D = TJ['dur']
N = int(round(D * S))
U = N + S * 3
TP = 2 * np.pi
rng = np.random.default_rng(1414)
VL = 0.1

def flt(x, f, k='low', o=2):
    return sosfilt(butter(o, f, k, fs=S, output='sos'), x)

def T(d):
    return np.arange(max(16, int(round(d * S)))) / S

def nz(d):
    return rng.standard_normal(len(T(d)))

def env(n, a, r):
    e = np.ones(n)
    a = min(n, max(1, int(a * S)))
    r = min(n, max(1, int(r * S)))
    e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    e[-r:] *= np.linspace(1, 0, r) ** 1.5
    return e

def KW(x):
    return lfilter(
        [1.53512485958697, -2.69169618940638, 1.19839281085285],
        [1, -1.69065929318241, 0.73248077421585],
        lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x),
    )

def yum(x, w, mod='edge'):
    k = np.hanning(max(3, int(w * S)))
    p = len(k)
    return fftconvolve(np.pad(x, (p, p), mod), k / k.sum(), 'same')[p:-p]

def rms(x, w, mod='constant'):
    return np.sqrt(np.maximum(0, yum(x ** 2, w, mod))) + 1e-6

hz = lambda m: 440.0 * 2 ** ((m - 69) / 12.0)
db = lambda x: 20.0 * np.log10(np.maximum(x, 1e-12))

M = np.zeros((2, U))   # ana müzik
F = np.zeros((2, U))   # ses efektleri
W = np.zeros((2, U))   # çok hafif oda suyu ortamı

def put(B, x, t, g=1.0, p=0.0):
    if t < 0:
        x = x[int(-t * S):]
        t = 0.0
    k = int(t * S)
    if k >= U or len(x) == 0:
        return
    x = x[:U - k]
    B[0, k:k + len(x)] += x * g * np.sqrt(max(0.0, 1.0 - p))
    B[1, k:k + len(x)] += x * g * np.sqrt(max(0.0, 1.0 + p))

def fx(x, t, d, p=0.0):
    y = np.pad(x, (0, 4000))
    pk = rms(KW(y), 0.08).max()
    put(F, x * VL * 10 ** (d / 20.0) / max(pk, 1e-6), t, 1.0, p)


# ==============================================================================
# ÇALGILAR (pizzicato + marimba + tuba + akordeon + denizci çizgi film ritmi)
# ==============================================================================
@functools.lru_cache(None)
def tuba(m, d=0.35):
    """Komik, dolgun, zıplayan tuba bası: sıcak pirinç gövdesi, yumuşak üfleme başlangıcı."""
    dur = max(0.14, min(1.0, d + 0.08))
    t = T(dur)
    f0 = hz(m)
    # Hafif komik üfleme oturumu
    f = f0 * (1.0 - 0.015 * np.exp(-t * 42.0))
    ph = TP * np.cumsum(f) / S
    br = 1.0 - 0.45 * np.exp(-t * 28.0)
    x = (
        1.00 * np.sin(ph)
        + 0.62 * np.sin(2 * ph + 0.2) * br
        + 0.34 * np.sin(3 * ph + 0.5) * br * np.exp(-t * 2.0)
        + 0.16 * np.sin(4 * ph) * br * np.exp(-t * 4.0)
        + 0.07 * np.sin(5 * ph) * br * np.exp(-t * 7.0)
    )
    x = flt(x, min(1600, max(520, f0 * 6.5)), 'low', 2)
    nefes = flt(nz(dur), [120, 480], 'band') * np.exp(-t * 40.0) * 0.12
    return (x + nefes) * env(len(t), min(0.018, dur * 0.18), min(0.09, dur * 0.35)) * 0.72

@functools.lru_cache(None)
def pizz(m, d=0.28):
    """Canlı, kıvrak çizgi film yaylı pizzicato."""
    dur = max(0.20, min(0.65, d + 0.14))
    t = T(dur)
    f = hz(m)
    f_t = f * (1.0 + 0.006 * np.exp(-t * 55.0))
    ph = TP * np.cumsum(f_t) / S
    x = sum(
        (0.80 ** h) / (h ** 0.85) * np.sin(h * ph + 0.25 * h) * np.exp(-t * (6.2 + h * 4.0))
        for h in range(1, 8) if f * h < 4500
    )
    cek = flt(nz(dur), [350, 1800], 'band') * np.exp(-t * 130.0) * 0.16
    return (x + cek) * np.minimum(1.0, t / 0.0025) * env(len(t), 0.001, 0.08) * 0.64

@functools.lru_cache(None)
def marimba(m, d=0.35):
    """Sıcak, yuvarlak ahşap marimba: belirgin temel ton + kısa 4. armonik tokmak tınısı."""
    dur = max(0.24, min(0.85, d + 0.18))
    t = T(dur)
    f = hz(m)
    dec = 5.5 + max(0, (m - 55) * 0.09)
    x = (
        1.00 * np.sin(TP * f * t) * np.exp(-t * dec)
        + 0.28 * np.sin(TP * f * 3.98 * t) * np.exp(-t * (dec * 4.2)) * (f * 4.0 < 5400)
        + 0.08 * np.sin(TP * f * 2.0 * t) * np.exp(-t * (dec * 2.2)) * (f * 2.0 < 4800)
    )
    tok = flt(nz(dur), [450, 1900], 'band') * np.exp(-t * 150.0) * 0.20
    return (x + tok) * np.minimum(1.0, t / 0.0025) * env(len(t), 0.001, min(0.14, dur * 0.35)) * 0.66

@functools.lru_cache(None)
def akordeon(m, d=0.35):
    """Denizci akordeonu (musette): hafif çift kamış detune titreşimi, sıcak körük zarfı."""
    dur = max(0.10, min(1.5, d))
    t = T(dur)
    f0 = hz(m)
    # Hafif musette detune (+5 cent / -4 cent) ve körük nefes titreşimi
    vib = 1.0 + 0.003 * np.sin(TP * 5.8 * t) * np.clip((t - 0.06) / 0.12, 0, 1)
    f1 = f0 * 1.0029 * vib
    f2 = f0 * 0.9974 * vib
    p1 = TP * np.cumsum(f1) / S
    p2 = TP * np.cumsum(f2) / S
    x = np.zeros_like(t)
    for h, g in ((1, 0.76), (2, 0.58), (3, 0.38), (4, 0.22), (5, 0.12), (6, 0.06)):
        if h * f0 < 3800:
            x += g * (np.sin(h * p1) + 0.90 * np.sin(h * p2 + 0.35)) * 0.52
    x = flt(x, 3300, 'low', 2)
    koruk = flt(nz(dur), [500, 1800], 'band') * 0.022
    return (x + koruk) * env(len(t), min(0.020, dur * 0.20), min(0.055, dur * 0.32)) * 0.38

@functools.lru_cache(None)
def fanfar_korno(m, d=0.35):
    """Yedek plan zafer fanfarı için parlak, yumuşak çizgi film kornosu."""
    dur = max(0.12, d)
    t = T(dur)
    f0 = hz(m)
    scoop = 1.0 - 0.012 * np.exp(-t * 45.0)
    ph = TP * np.cumsum(f0 * scoop) / S
    x = sum(
        g * np.sin(h * ph)
        for h, g in ((1, 0.75), (2, 0.62), (3, 0.42), (4, 0.24), (5, 0.12))
        if h * f0 < 3800
    )
    x = flt(x, 3200, 'low', 2)
    return x * env(len(t), min(0.016, dur * 0.2), min(0.06, dur * 0.3)) * 0.40

# Perküsyon (çizgi film deniz macerası)
def tahta_blok(v=1.0, yuksek=True):
    d = 0.085
    t = T(d)
    f0 = 860.0 if yuksek else 640.0
    x = (
        0.78 * np.sin(TP * f0 * t) * np.exp(-t * 52.0)
        + 0.28 * np.sin(TP * f0 * 1.54 * t) * np.exp(-t * 88.0)
        + flt(nz(d), [700, 2400], 'band') * np.exp(-t * 140.0) * 0.18
    )
    return x * np.minimum(1.0, t / 0.0015) * 0.42 * v

def yumusak_kick(v=1.0):
    t = T(0.20)
    f = 62.0 + 48.0 * np.exp(-t * 42.0)
    return np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 15.0) * np.minimum(1.0, t / 0.004) * 0.56 * v

def firca_snare(v=1.0):
    t = T(0.11)
    ton = np.sin(TP * 220.0 * t) * np.exp(-t * 50.0) * 0.20
    his = flt(nz(0.11), [1100, 3600], 'band') * np.exp(-t * 36.0) * 0.26
    return (ton + his) * np.minimum(1.0, t / 0.002) * 0.85 * v

def shaker(v=1.0):
    t = T(0.07)
    e = np.sin(np.pi * np.minimum(1.0, t / 0.07)) ** 1.4
    return flt(nz(0.07), [1800, 4600], 'band') * e * 0.12 * v


# ---- NOTA VE RİTİM YARDIMCILARI
NT = {c: i for c, i in zip('CDEFGAB', (0, 2, 4, 5, 7, 9, 11))}

def nota(s):
    return NT[s[0]] + {'#': 1, 'b': -1}.get(s[1], 0) + 12 * int(s[-1]) + 12

def grid(a, b, bpm=136.0, sw=0.52):
    """a-b arasına ~bpm hızında canlı sekizlik ızgara."""
    n_q = max(1, int(round((b - a) * bpm / 60.0)))
    beat = (b - a) / n_q
    def B(i):
        q = np.floor(i / 2.0)
        r = i / 2.0 - q
        off = r * 2.0 * sw if r < 0.5 else sw + (r - 0.5) * 2.0 * (1.0 - sw)
        return a + beat * (q + off)
    return B, n_q * 2

def cal(bus, f, B, s, g=1.0, p=0.0, kis=0.86, b=0.0):
    for k in s.split():
        if k == '|':
            continue
        n, u = k.split(':')
        u = float(u)
        if n != 'r':
            qs = n.split('+')
            dur = max(0.07, (B(b + u) - B(b)) * kis)
            for j in qs:
                put(bus, f(nota(j), round(dur, 3)), B(b), g / (len(qs) ** 0.6), p)
        b += u

def tuba_oompah(bus, B, notalar, g=0.85, p=-0.06, kis=0.75):
    """Her dörtlükte bir zıplayan tuba bası."""
    for i, nm in enumerate(notalar):
        if nm == 'r':
            continue
        dur = (B(i * 2 + 2) - B(i * 2)) * kis
        put(bus, tuba(nota(nm), round(dur, 3)), B(i * 2), g * (1.0 if i % 2 == 0 else 0.88), p)

def akor_umpa(bus, B, akorlar, g=0.45, p=0.22):
    """Vuruş aralarında (offbeat) kısa akordeon/pizzicato akorları: um-PA um-PA denizci salınımı."""
    for i, ak in enumerate(akorlar):
        if ak is None:
            continue
        t_off = B(i * 2 + 1)
        dur = max(0.09, (B(i * 2 + 2) - t_off) * 0.72)
        for nm in ak:
            put(bus, akordeon(nota(nm), round(dur, 3)), t_off, g / (len(ak) ** 0.58), p)

def ritim(bus, B, n_eighths, g=0.55, stil='macera'):
    for i in range(n_eighths):
        m = i % 4
        if stil == 'macera':
            if m == 0:
                put(bus, yumusak_kick(0.75), B(i), g, 0.0)
            elif m == 1:
                put(bus, shaker(0.65), B(i), g, 0.25)
            elif m == 2:
                put(bus, firca_snare(0.78), B(i), g, -0.18)
                put(bus, tahta_blok(0.55, i % 8 == 2), B(i), g, 0.22)
            elif m == 3:
                put(bus, shaker(0.55), B(i), g, -0.25)
        elif stil == 'denizci':
            # Kaptan Kürdan: enerjik denizci marşı!
            if m == 0:
                put(bus, yumusak_kick(0.95), B(i), g, 0.0)
                put(bus, tahta_blok(0.65, False), B(i), g, -0.20)
            elif m == 1:
                put(bus, shaker(0.75), B(i), g, 0.20)
            elif m == 2:
                put(bus, firca_snare(0.95), B(i), g, -0.15)
                put(bus, tahta_blok(0.75, True), B(i), g, 0.20)
            elif m == 3:
                put(bus, firca_snare(0.45), B(i), g, -0.15)
        elif stil == 'merak':
            if m == 0:
                put(bus, tahta_blok(0.50, False), B(i), g, -0.22)
            elif m == 2:
                put(bus, tahta_blok(0.62, True), B(i), g, 0.22)
        elif stil == 'gergin':
            if m == 0:
                put(bus, yumusak_kick(0.60), B(i), g, 0.0)
            elif m == 2:
                put(bus, tahta_blok(0.58, False), B(i), g, -0.22)
                put(bus, firca_snare(0.55), B(i), g, 0.18)
        elif stil == 'sade':
            if m == 0:
                put(bus, tahta_blok(0.38, False), B(i), g, -0.18)
            elif m == 2:
                put(bus, shaker(0.42), B(i), g, 0.18)


# ==============================================================================
# MÜZİK BESTESİ (ev.json adlarına bağlı, tamamen özgün deniz macerası ezgisi)
# ==============================================================================
e = E

# --- 1) KANCA (0.00 - 1.45): Anında panik + sıçrama enerjisi!
B0, n0 = grid(e['kanca'], e['kacar'], 152.0, 0.50)
tuba_oompah(M, B0, ['C2', 'G2', 'Ab2', 'G2'][:n0 // 2], 0.92)
ritim(M, B0, n0, 0.65, 'macera')
# Hızlı panik yükseliş-düşüş motifi
cal(M, marimba, B0, 'G4:0.5 A4:0.5 B4:0.5 C5:0.5 D5:1 C5:1 | B4:0.5 C5:0.5 D5:0.5 E5:0.5 D5:1 G4:1', 0.78, 0.20)
cal(M, pizz, B0, 'C4:1 G4:1 Ab4:1 G4:1 | F4:1 D4:1 G4:2', 0.66, -0.22)
cal(M, akordeon, B0, 'C4+E4+G4:1 r:1 D4+F4+Ab4:1 r:1 | G4+B4+D5:2 r:2', 0.50, 0.10, 0.65)

# --- 2) KACAR -> DALIS (1.45 - 8.40): Komik, hızlı deniz macerası ana teması (C majör)
B1, n1 = grid(e['kacar'], e['dalis'], 138.0, 0.54)
walk1 = [
    'C2', 'G2', 'A2', 'E2', 'F2', 'C2', 'D2', 'G2',
    'C2', 'G2', 'E2', 'A2', 'F2', 'G2', 'C2', 'G2',
]
tuba_oompah(M, B1, walk1[:n1 // 2], 0.86)
ak1 = [
    ['E3', 'G3', 'C4'], ['F3', 'G3', 'B3'], ['E3', 'A3', 'C4'], ['E3', 'G3', 'B3'],
    ['F3', 'A3', 'C4'], ['E3', 'G3', 'C4'], ['F3', 'A3', 'D4'], ['F3', 'G3', 'B3'],
    ['E3', 'G3', 'C4'], ['F3', 'G3', 'B3'], ['G3', 'B3', 'E4'], ['E3', 'A3', 'C4'],
    ['F3', 'A3', 'C4'], ['F3', 'G3', 'B3'], ['E3', 'G3', 'C4'], ['F3', 'G3', 'B3'],
]
akor_umpa(M, B1, ak1[:n1 // 2], 0.42, 0.24)
ritim(M, B1, n1, 0.55, 'macera')
# Özgün, neşeli, akılda kalıcı deniz macerası ezgisi (marimba + pizzicato atışması)
cal(M, marimba, B1,
    'E5:1 G5:1 A5:1 G5:1 | E5:1 D5:1 C5:2 | D5:1 F5:1 E5:1 C5:1 | D5:1 B4:1 G4:2 | '
    'E5:1 G5:1 C6:1 B5:1 | A5:1 G5:1 E5:2 | F5:1 A5:1 G5:1 D5:1 | E5:2 C5:2',
    0.72, 0.18)
cal(M, pizz, B1,
    'C4:1 r:1 E4:1 r:1 | A4:1 G4:1 E4:2 | F4:1 A4:1 G4:1 E4:1 | D4:1 G4:1 B4:2 | '
    'C5:1 r:1 G4:1 r:1 | A4:1 E4:1 C4:2 | F4:1 D4:1 G4:1 B4:1 | C5:2 r:2',
    0.58, -0.24)

# --- 3) DALIS -> KUREK (8.40 - 14.20): Süngerin içi (meraklı, baloncuklu, hafif yaylanan F->C majör)
B2, n2 = grid(e['dalis'], e['kurek'], 132.0, 0.53)
walk2 = [
    'F2', 'C2', 'D2', 'A2', 'Bb2', 'F2', 'C2', 'G2',
    'F2', 'C2', 'G2', 'D2', 'C2', 'G2',
]
tuba_oompah(M, B2, walk2[:n2 // 2], 0.72, -0.05, 0.68)
ritim(M, B2, n2, 0.44, 'merak')
# Sünger gözenekleri: ışıltılı, zıplayan marimba ve pizzicato
cal(M, marimba, B2,
    'A4:1 C5:1 F5:1 C5:1 | D5:1 A4:1 F4:2 | Bb4:1 D5:1 C5:1 A4:1 | G4:1 B4:1 C5:2 | '
    'A4:1 C5:1 F5:1 G5:1 | A5:1 G5:1 F5:2 | E5:1 D5:1 C5:1 G4:1 | A4:1 B4:1 C5:2',
    0.66, 0.22)
cal(M, pizz, B2,
    'F4:1 r:1 A4:1 r:1 | D4:1 r:1 F4:1 r:1 | Bb4:1 r:1 A4:1 r:1 | G4:1 r:1 E4:1 r:1 | '
    'F4:1 A4:1 C5:1 r:1 | D5:1 C5:1 A4:2 | G4:1 B4:1 D5:1 F5:1 | E5:2 G5:2',
    0.58, -0.24)
# 'tasir' (11.7) sonrası hafif akordeon desteği (yaylanan neşe)
ak2_idx = max(0, int(round((e['tasir'] - e['dalis']) / (e['kurek'] - e['dalis']) * (n2 // 2))))
ak2 = [None] * ak2_idx + [['F3', 'A3', 'C4'], ['E3', 'G3', 'C4'], ['G3', 'B3', 'D4'], ['F3', 'A3', 'C4'], ['E3', 'G3', 'C4'], ['F3', 'G3', 'B3']]
akor_umpa(M, B2, ak2[:n2 // 2], 0.34, 0.18)

# --- 4) KUREK (14.20 - 16.75): KAPTAN KÜREK! (Gururlu, neşeli denizci havası - D majör)
B3, n3 = grid(e['kurek'], e['dolar'], 144.0, 0.56)
walk3 = ['D2', 'A2', 'G2', 'D2', 'E2', 'A2', 'D2']
tuba_oompah(M, B3, walk3[:n3 // 2], 0.98, -0.04, 0.80)
ritim(M, B3, n3, 0.72, 'denizci')
# Akordeon önde, özgün kahraman denizci ezgisi! (çift oktav destekli neşeli shanty)
cal(M, akordeon, B3,
    'D4:1.5 F#4:0.5 A4:1 B4:1 | A4:1 G4:1 F#4:1 D4:1 | E4:1.5 G4:0.5 B4:1 A4:1 | D5:2',
    0.94, 0.10, 0.86)
cal(M, akordeon, B3,
    'D5:1.5 F#5:0.5 A5:1 B5:1 | A5:1 G5:1 F#5:1 D5:1 | E5:1.5 G5:0.5 B5:1 A5:1 | D6:2',
    0.42, -0.14, 0.82)
cal(M, marimba, B3,
    'D5:1 r:0.5 F#5:0.5 A5:1 B5:1 | A5:1 G5:1 F#5:1 D5:1 | E5:1 G5:1 B5:1 A5:1 | D6:2',
    0.66, -0.22)
cal(M, pizz, B3,
    'D4:1 A4:1 G4:1 D4:1 | E4:1 A4:1 D4:2 | G4:1 B4:1 A4:1 E4:1 | F#4:2',
    0.58, 0.25)
# 15.9 'ileri': kahramanca küçük pirinç parlaması
put(M, fanfar_korno(nota('A4'), 0.22), e['ileri'], 0.54, -0.15)
put(M, fanfar_korno(nota('D5'), 0.42), e['ileri'] + 0.14, 0.62, 0.15)

# --- 5) DOLAR (16.75 - 19.10): Sünger su çektikçe ağırlaşıyor (D minöre dönüş, aşağı sarkan ritim)
B4, n4 = grid(e['dolar'], e['batiyor'], 126.0, 0.50)
walk4 = ['D2', 'C2', 'Bb1', 'A1', 'G1', 'A1']
tuba_oompah(M, B4, walk4[:n4 // 2], 0.88, -0.06, 0.85)
ritim(M, B4, n4, 0.42, 'gergin')
cal(M, marimba, B4, 'A4:1 F4:1 D4:1 r:1 | G4:1 E4:1 C#4:1 r:1 | F4:1 D4:1 Bb3:2', 0.68, 0.18)
cal(M, pizz, B4, 'D4:1 r:1 C4:1 r:1 | Bb3:1 r:1 A3:1 r:1 | G3:1 F3:1 E3:2', 0.62, -0.22)
cal(M, akordeon, B4, 'D4+F4+A4:2 r:2 | C#4+E4+A4:2 r:2 | D4+F4+Bb4:2 r:2', 0.36, 0.15, 0.80)

# --- 6) BATIYOR (19.10 - 20.20): BATIŞ! Komik, hızlı inen notalar!
t_b0, t_b1 = e['batiyor'], e['kapiya']
inis_notalar = ['F5', 'E5', 'Eb5', 'D5', 'Db5', 'C5', 'B4', 'Bb4', 'A4', 'Ab4', 'G4', 'F4']
for i, nm in enumerate(inis_notalar):
    tt = t_b0 + i * (t_b1 - t_b0 - 0.08) / len(inis_notalar)
    put(M, marimba(nota(nm), 0.14), tt, 0.72, 0.25 - 0.04 * i)
    put(M, pizz(nota(nm) - 12, 0.14), tt, 0.64, -0.22 + 0.04 * i)
    if i % 2 == 0:
        put(M, akordeon(nota(nm) - 12, 0.15), tt, 0.48, 0.0)
for i, nm in enumerate(['D3', 'C3', 'Bb2', 'A2', 'G2', 'F2']):
    tt = t_b0 + i * (t_b1 - t_b0 - 0.06) / 6.0
    put(M, tuba(nota(nm), 0.18), tt, 0.90, 0.0)

# --- 7) KAPIYA (20.20 - 21.48): Çabuk kapıya! Hızlı telaşlı koşu!
B5, n5 = grid(e['kapiya'], e['sessiz_bas'] - 0.02, 162.0, 0.50)
tuba_oompah(M, B5, ['A1', 'E2', 'A1', 'E2'][:n5 // 2], 0.90)
ritim(M, B5, n5, 0.65, 'macera')
cal(M, pizz, B5, 'A4:0.5 B4:0.5 C5:0.5 D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4:0.5 | A4:0.5 C5:0.5 E5:0.5 G5:0.5', 0.76, -0.20)
cal(M, marimba, B5, 'E5:0.5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 B4:0.5 C5:0.5 E5:0.5', 0.70, 0.20)

# --- 8) KAPI SESSİZLİĞİ (ev.sessiz_bas 21.50 - ev.sessiz_son 22.40):
# MÜZİK TAMAMEN KESİLİR! (Aşağıda sustur() ile yankı dahil sıfırlanır)

# --- 9) GERGİN-KOMİK DÖNÜŞ (ev.sessiz_son 22.40 - ev.oklar 28.40): A minör sinsi-gergin-komik
B6, n6 = grid(e['sessiz_son'] + 0.02, e['oklar'], 132.0, 0.53)
walk6 = [
    'A1', 'E2', 'F2', 'E2', 'D2', 'E2', 'A1', 'E2',
    'A1', 'G2', 'F2', 'E2', 'D2', 'F2', 'E2',
]
tuba_oompah(M, B6, walk6[:n6 // 2], 0.84, -0.06, 0.76)
ak6 = [
    ['A3', 'C4', 'E4'], ['G#3', 'B3', 'E4'], ['A3', 'C4', 'F4'], ['G#3', 'B3', 'E4'],
    ['A3', 'D4', 'F4'], ['G#3', 'B3', 'E4'], ['A3', 'C4', 'E4'], ['G#3', 'B3', 'E4'],
    ['A3', 'C4', 'E4'], ['G3', 'B3', 'D4'], ['A3', 'C4', 'F4'], ['G#3', 'B3', 'E4'],
    ['A3', 'D4', 'F4'], ['A3', 'C4', 'F4'], ['G#3', 'B3', 'E4'],
]
akor_umpa(M, B6, ak6[:n6 // 2], 0.38, 0.22)
ritim(M, B6, n6, 0.50, 'gergin')
cal(M, pizz, B6,
    'E4:1 F4:1 E4:1 C4:1 | B3:1 E4:1 A4:2 | D4:1 F4:1 E4:1 B3:1 | C4:1 A3:1 E4:2 | '
    'A4:1 G4:1 F4:1 E4:1 | D4:1 C4:1 B3:2 | D4:1 F4:1 E4:1 G#4:1 | A4:2',
    0.66, -0.24)
cal(M, marimba, B6,
    'r:2 E5:1 F5:1 | E5:1 D5:1 C5:2 | r:2 B4:1 D5:1 | C5:1 B4:1 A4:2 | '
    'r:2 C5:1 B4:1 | A4:1 G#4:1 E4:2 | r:2 B4:1 D5:1 | E5:2',
    0.60, 0.22)

# --- 10) OKLAR (28.40 - 31.45): OKLAR BÜYÜRKEN YÜKSELEN NOTA DİZİSİ!
# 28.40 -> 30.90 (titre) arası 10 basamaklı büyüyen yükseliş, 30.90'da zirve gerilim akoru!
t_ok0, t_ok1 = e['oklar'], e['titre']
ok_notalar = ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'B4', 'C5']
for i, nm in enumerate(ok_notalar):
    tt = t_ok0 + i * (t_ok1 - t_ok0) / len(ok_notalar)
    prog = i / max(1, len(ok_notalar) - 1)
    g_step = 0.48 + 0.46 * prog
    put(M, marimba(nota(nm) + 12, 0.22), tt, g_step * 0.85, -0.25 + 0.50 * prog)
    put(M, pizz(nota(nm), 0.22), tt, g_step * 0.78, 0.25 - 0.50 * prog)
    put(M, akordeon(nota(nm), 0.24), tt, g_step * 0.55, 0.0)
    if i % 2 == 0:
        put(M, tuba(nota(nm) - 12, 0.28), tt, 0.65 + 0.35 * prog, -0.05)
        put(M, tahta_blok(0.5 + 0.4 * prog, i > 5), tt, 0.6, 0.15)
# 30.90 titre anında gergin zirve akoru
for nm in ['E4', 'G#4', 'B4', 'D5']:
    put(M, akordeon(nota(nm), 0.42), e['titre'], 0.46, 0.0)
put(M, tuba(nota('E2'), 0.45), e['titre'], 1.0, 0.0)

# --- 11) ADAM (31.45 - 34.20): İri yarı komik "su adam" — ağır tuba yürüyüşü!
B7, n7 = grid(e['adam'], e['uyari'], 116.0, 0.52)
walk7 = ['A1', 'r', 'E2', 'F2', 'E2', 'C2', 'B1', 'E2']
tuba_oompah(M, B7, walk7[:n7 // 2], 1.12, 0.0, 0.88)  # ağır, iri tuba önde!
ritim(M, B7, n7, 0.48, 'gergin')
cal(M, pizz, B7, 'r:2 E4:1 F4:1 | E4:1 r:1 A4:1 G4:1 | F4:1 E4:1 D4:2', 0.56, -0.25)
cal(M, marimba, B7, 'r:4 C5:1 B4:1 | A4:2 r:2', 0.52, 0.24)
# 32.90 yasla: ağır akor dokunuşu
for nm in ['A2', 'E3', 'A3']:
    put(M, tuba(nota(nm), 0.38), e['yasla'], 0.65, 0.0)

# --- 12) UYARI (34.20 - 37.40): SADE! Konuşma tertemiz önde, yumuşak düzenli nabız
B8, n8 = grid(e['uyari'], e['cikar'], 120.0, 0.50)
tuba_oompah(M, B8, ['C2', 'G2', 'A1', 'E2', 'F2', 'G2', 'C2'][:n8 // 2], 0.60, -0.05, 0.72)
ritim(M, B8, n8, 0.32, 'sade')
cal(M, pizz, B8, 'E4:1 r:1 G4:1 r:1 | E4:1 r:1 C4:1 r:1 | F4:1 r:1 D4:1 r:1 | E4:2', 0.48, -0.20)
cal(M, marimba, B8, 'r:2 C5:2 | r:2 A4:2 | r:2 B4:2 | C5:2', 0.44, 0.20)

# --- 13) YEDEK PLAN (37.40 - 39.60): ZAFER FANFARI! (F majör -> C majör)
# 37.40 cikar: parlak, kahraman-komik zafer fanfarı (38.4 ufle'de üfleme sesine yer bırakır)
fanfar_t = e['cikar']
for dt, nm, dr, g in (
    (0.00, 'C4', 0.13, 0.86),
    (0.13, 'F4', 0.13, 0.92),
    (0.26, 'A4', 0.13, 0.98),
    (0.39, 'C5', 0.42, 1.06),
):
    put(M, fanfar_korno(nota(nm), dr), fanfar_t + dt, g * 0.78, 0.12)
    put(M, akordeon(nota(nm), dr), fanfar_t + dt, g * 0.58, -0.15)
    put(M, marimba(nota(nm) + 12, dr), fanfar_t + dt, g * 0.52, 0.25)
put(M, tuba(nota('F2'), 0.40), fanfar_t, 0.98, 0.0)
put(M, tuba(nota('C2'), 0.42), fanfar_t + 0.39, 0.98, 0.0)
put(M, yumusak_kick(0.92), fanfar_t, 0.78, 0.0)
put(M, firca_snare(0.95), fanfar_t + 0.39, 0.78, -0.1)

# 39.00 sisti: gururlu zafer akoru (üflemeden hemen sonra!)
for nm in ['F4', 'A4', 'C5', 'F5']:
    put(M, fanfar_korno(nota(nm), 0.48), e['sisti'], 0.48, 0.0)
    put(M, akordeon(nota(nm), 0.48), e['sisti'], 0.42, 0.15)
put(M, tuba(nota('F2'), 0.48), e['sisti'], 0.96, 0.0)

# --- 14) ZIPLAMA & GERİLME (39.60 - 40.96): Hafif beklenti pizzicato -> PAT'ta ANİDEN SUSAR!
# Zıplama ıslığına yer bırakarak hafif tırmanan pizzicato
for i, nm in enumerate(['C5', 'D5', 'E5', 'F5']):
    put(M, pizz(nota(nm), 0.16), e['zipla2'] + i * 0.18, 0.42, -0.2 + 0.14 * i)
# geril (40.50 - 40.96): çok hafif gergin titreme (lastik gıcırtısını kapatmaz)
put(M, tuba(nota('G2'), 0.42), e['geril'], 0.45, 0.0)

# --- 15) PAT (40.98) -> DURGUN (41.60) -> BAKIS (42.60) -> SORU (44.70):
# 40.98 - 42.60 arası MÜZİK TAMAMEN SUSAR! (durgun-bakis arası sessizlik, yalnız hafif su damlası)
# 42.60 - 44.70 (bakis: "Dikenlerimi unutmuşum..."): çok sade, utangaç 3-4 pizzicato dokunuşu
put(M, pizz(nota('G4'), 0.22), e['bakis'] + 0.15, 0.45, -0.15)
put(M, pizz(nota('E4'), 0.22), e['bakis'] + 0.55, 0.42, 0.15)
put(M, tuba(nota('C2'), 0.28), e['sok'] + 0.05, 0.55, 0.0)
put(M, marimba(nota('D4'), 0.24), e['sok'] + 0.35, 0.44, 0.18)
put(M, marimba(nota('C4'), 0.28), e['sok'] + 0.65, 0.42, -0.18)

# --- 16) SORU (44.70 - 47.81): MÜZİK NEŞEYLE DÖNER VE TEMİZ BİTER! (C majör final)
t_bit = D - 0.55
B9, n9 = grid(e['soru'], t_bit, 142.0, 0.55)
walk9 = ['C2', 'G2', 'F2', 'G2', 'A2', 'G2', 'C2']
tuba_oompah(M, B9, walk9[:n9 // 2], 0.90)
ak9 = [['E3', 'G3', 'C4'], ['F3', 'G3', 'B3'], ['F3', 'A3', 'C4'], ['F3', 'G3', 'B3'], ['E3', 'A3', 'C4'], ['F3', 'G3', 'B3']]
akor_umpa(M, B9, ak9[:n9 // 2], 0.46, 0.22)
ritim(M, B9, n9, 0.62, 'macera')
cal(M, marimba, B9, 'E5:1 G5:1 A5:1 G5:1 | F5:1 A5:1 G5:1 D5:1 | E5:1 G5:1 B5:1 D6:1', 0.78, 0.20)
cal(M, akordeon, B9, 'C4:1 E4:1 G4:1 E4:1 | F4:1 A4:1 G4:2 | A4:1 G4:1 F4:1 D4:1', 0.54, -0.18, 0.85)
cal(M, pizz, B9, 'C4:1 G4:1 E4:1 C4:1 | F4:1 C5:1 G4:2 | A4:1 E4:1 G4:1 B4:1', 0.56, -0.24)

# Temiz, canlı çizgi film kapanış noktası (ba-DUM! ~47.15 - 47.45, son 0.35 sn temiz sönüm)
t_fin = D - 0.62
put(M, tuba(nota('G2'), 0.14), t_fin - 0.14, 0.82, 0.0)
put(M, marimba(nota('B5'), 0.12), t_fin - 0.14, 0.68, -0.18)
put(M, tuba(nota('C2'), 0.38), t_fin, 1.02, 0.0)
for nm in ['E4', 'G4', 'C5']:
    put(M, akordeon(nota(nm), 0.34), t_fin, 0.48, 0.10)
put(M, marimba(nota('C6'), 0.40), t_fin, 0.80, 0.18)
put(M, pizz(nota('C5'), 0.28), t_fin, 0.74, -0.20)
put(M, firca_snare(0.85), t_fin, 0.72, -0.10)
put(M, tahta_blok(0.75, True), t_fin, 0.65, 0.20)


# ==============================================================================
# SES EFEKTLERİ (hepsi yumuşak, gerçekçi, tiz/cızırtısız, ev.json adlarına bağlı)
# ==============================================================================

# --- Oda suyu ortamı: oda sahnelerinde boyunca ÇOK HAFİF su şırıltısı/çalkantısı
def yap_oda_suyu():
    """Sıcak, yumuşak, tizsiz stereo oda suyu çalkantısı."""
    t = T(D + 0.5)
    n = len(t)
    # Yavaş dalga zarfı (iki kanal hafif faz farklı)
    modL = 0.65 + 0.35 * np.sin(TP * 0.42 * t + 0.3) * np.sin(TP * 0.17 * t + 1.1)
    modR = 0.65 + 0.35 * np.sin(TP * 0.39 * t + 1.7) * np.sin(TP * 0.19 * t + 0.4)
    suL = (
        flt(nz(D + 0.5), [180, 780], 'band') * 0.72
        + flt(nz(D + 0.5), [750, 1950], 'band') * 0.28
    ) * modL
    suR = (
        flt(nz(D + 0.5), [180, 780], 'band') * 0.72
        + flt(nz(D + 0.5), [750, 1950], 'band') * 0.28
    ) * modR
    # Arada çok hafif minik şıpırtı kıpırtıları
    for i in range(int(D * 2.5)):
        tt = rng.uniform(0.1, D - 0.5)
        k = int(tt * S)
        dd = rng.uniform(0.05, 0.11)
        tt_a = T(dd)
        m_len = min(len(tt_a), n - k)
        if m_len > 16:
            f0 = rng.uniform(320, 720)
            blip = np.sin(TP * np.cumsum(f0 * (1.0 + 0.45 * tt_a[:m_len] / dd)) / S) * np.exp(-tt_a[:m_len] * 35.0) * 0.045
            if i % 2 == 0:
                suL[k:k + m_len] += blip
            else:
                suR[k:k + m_len] += blip
    # Bölüm bazlı zarf: sünger içi (dalis-tasir) daha kısık, durgun-bakis çok hafif, sessiz_bas-sessiz_son hafif duyulur
    zarf = np.ones(n)
    t_ax = np.arange(n) / S
    # Sünger içi biraz kısık
    in_sponge = np.clip((t_ax - e['dalis']) / 0.25, 0, 1) * np.clip((e['tasir'] - t_ax) / 0.25, 0, 1)
    zarf *= (1.0 - 0.65 * in_sponge)
    # durgun - bakis arası çok çok hafif (damla öne çıksın)
    in_durgun = np.clip((t_ax - e['durgun']) / 0.15, 0, 1) * np.clip((e['bakis'] - t_ax) / 0.15, 0, 1)
    zarf *= (1.0 - 0.55 * in_durgun)
    # Son 0.8 sn yumuşak sönüm
    zarf *= np.clip((D - t_ax) / 0.8, 0, 1)
    # Başlangıçta 0. saniyede hemen duyulsun (5ms açılış)
    zarf *= np.clip(t_ax / 0.005, 0, 1)
    B = np.stack([suL * zarf, suR * zarf])
    # Seviyeyi VL referansına göre çok hafif ayarla (-26 dB civarı)
    pk = rms(KW(B.mean(0)), 0.4).mean()
    B *= VL * 10 ** (-26.5 / 20.0) / max(pk, 1e-6)
    W[:, :min(U, n)] += B[:, :min(U, n)]

yap_oda_suyu()

def sfx_sicrama(guc=1.0, dur=0.52):
    """Gerçekçi, dolgun çizgi film su sıçraması."""
    t = T(dur)
    # Başlangıç tok su darbesi
    plop = np.sin(TP * np.cumsum(140.0 + 180.0 * np.exp(-t * 26.0)) / S) * np.exp(-t * 18.0) * 0.65
    # Köpüklü sıçrama gövdesi (alçak-orta + orta su spreyi, tiz cızırtı yok)
    govde = (
        flt(nz(dur), [220, 950], 'band') * np.exp(-t * 5.8) * 0.90
        + flt(nz(dur), [850, 2600], 'band') * np.exp(-t * 8.2) * 0.55
    ) * np.minimum(1.0, t / 0.012)
    # Saçılan damlacıklar
    damla = np.zeros_like(t)
    for i in range(6):
        dt = 0.04 + i * (dur * 0.11)
        k = int(dt * S)
        if k < len(t) - 64:
            tt = np.arange(min(int(0.08 * S), len(t) - k)) / S
            f0 = 380.0 + 110.0 * (i % 4)
            damla[k:k + len(tt)] += np.sin(TP * np.cumsum(f0 * (1.0 + 0.7 * tt / 0.08)) / S) * np.exp(-tt * 42.0) * 0.22
    return (plop + govde + damla) * env(len(t), 0.004, min(0.16, dur * 0.35)) * guc

def sfx_su_sirilti_giris():
    """0. saniyede hemen duyulan canlı su şırıltısı + çalkantı."""
    dur = 1.15
    t = T(dur)
    u = t / dur
    x = (
        flt(nz(dur), [260, 1100], 'band') * 0.75
        + flt(nz(dur), [950, 2400], 'band') * 0.38
    ) * (0.65 + 0.35 * np.sin(TP * 3.8 * t)) * np.exp(-t * 1.4)
    return x * env(len(t), 0.008, 0.25)

def sfx_boru():
    """Patlak duvar borusundan fışkıran su (basınçlı akış + sıçrama damlaları)."""
    dur = 1.45
    t = T(dur)
    u = t / dur
    # Başta basınçlı fışkırma patlaması, sonra sabit yay çizerek akan su
    fisk = (
        flt(nz(dur), [300, 1400], 'band') * (0.55 + 0.45 * np.exp(-t * 4.5)) * 0.85
        + flt(nz(dur), [1200, 2900], 'band') * (0.40 + 0.35 * np.exp(-t * 6.0)) * 0.42
    ) * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.55
    # Su jetinin yere/kafaya çarpma şıpırtıları
    dam = np.zeros_like(t)
    for i in range(9):
        dt = 0.08 + i * 0.13
        k = int(dt * S)
        if k < len(t) - 64:
            tt = np.arange(min(int(0.07 * S), len(t) - k)) / S
            f0 = 420.0 + 85.0 * (i % 5)
            dam[k:k + len(tt)] += np.sin(TP * np.cumsum(f0 + 450.0 * tt) / S) * np.exp(-tt * 38.0) * 0.18
    return (fisk + dam) * env(len(t), 0.02, 0.24)

def sfx_ordek(ton=1.0):
    """Oyuncak sarı ördek viyaklaması ('vık!' — burunsu, sevimli, lastik kamış sıkma sesi)."""
    dur = 0.21
    t = T(dur)
    u = t / dur
    # Klasik oyuncak ördek: hızlı burunsu yukarı kavis + hafif aşağı kapanış ('vı-ık!')
    f0 = (500.0 + 360.0 * np.sin(np.pi * (u ** 0.65)) - 90.0 * (u ** 1.6)) * ton
    ph = TP * np.cumsum(f0) / S
    # Zengin kamış (saw-benzeri) armonikleri + 1.4 kHz ve 2.3 kHz burunsu oyuncak formantları
    reed = (
        0.50 * np.sin(ph)
        + 0.95 * np.sin(2 * ph + 0.2)
        + 0.78 * np.sin(3 * ph + 0.5)
        + 0.48 * np.sin(4 * ph + 0.8)
        + 0.24 * np.sin(5 * ph)
    )
    f1 = flt(reed, [950, 1750], 'band', 2) * 1.15
    f2 = flt(reed, [1850, 2900], 'band', 2) * 0.65
    hava = flt(nz(dur), [1100, 2800], 'band') * np.sin(np.pi * u) ** 1.4 * 0.14
    zarf = np.sin(np.pi * np.clip(u, 0, 1)) ** 0.72 * np.exp(-t * 3.8)
    return (f1 + f2 + hava) * zarf * env(len(t), 0.006, 0.035)

def sfx_baloncuk(adet=7, dur=1.2, f_alt=320.0, f_ust=760.0):
    """Sünger ve batış için su altı/yüzey baloncukları ('blup-blup-blup')."""
    t = T(dur)
    x = np.zeros_like(t)
    for i in range(adet):
        dt = (i + 0.15 * rng.random()) * (dur - 0.12) / max(1, adet)
        k = int(dt * S)
        dd = rng.uniform(0.055, 0.095)
        tt = T(dd)
        m_len = min(len(tt), len(t) - k)
        if m_len > 16:
            f0 = rng.uniform(f_alt, f_ust)
            # Baloncuk karakteristiği: hızlı yukarı doğru perde kayması
            f = f0 * (1.0 + 0.95 * (tt[:m_len] / dd) ** 1.3)
            b = np.sin(TP * np.cumsum(f) / S) * np.sin(np.pi * tt[:m_len] / dd) ** 1.2 * np.exp(-tt[:m_len] * 22.0)
            x[k:k + m_len] += b * rng.uniform(0.65, 1.0)
    return flt(x, 2800, 'low', 2)

def sfx_kurek():
    """Yastıkla kürek çekme şıpırtısı: suya dalış + suyu itme + damla."""
    dur = 0.44
    t = T(dur)
    u = t / dur
    dalis = np.sin(TP * np.cumsum(180.0 + 140.0 * np.exp(-t * 28.0)) / S) * np.exp(-t * 22.0) * 0.45
    itme = (
        flt(nz(dur), [200, 880], 'band') * 0.85
        + flt(nz(dur), [850, 2200], 'band') * 0.42
    ) * np.sin(np.pi * (u ** 0.75)) ** 1.4
    return (dalis + itme) * env(len(t), 0.012, 0.12)

def sfx_suda_yuru(dur=1.05):
    """Belinde suyla kapıya doğru hızlı yürüme şıpırtıları."""
    t = T(dur)
    x = np.zeros_like(t)
    for i in range(4):
        dt = i * 0.24
        k = int(dt * S)
        sp = sfx_sicrama(0.75, 0.24)
        m_len = min(len(sp), len(t) - k)
        x[k:k + m_len] += sp[:m_len]
    return x

def sfx_kapi_ana():
    """ev.gicirti (21.5-22.4): temiz ve komik kapı sesi:
    önce kol 'klik-tak', sonra iki kısa yükselen ahşap stick-slip gıcırtısı (400-1200 Hz),
    sonda kapının çıtaya 'tok' diye vurması. Alçak uğultu yok, 2.5 kHz üstü kısık."""
    dur = 0.86
    n = int(round(dur * S))
    x = np.zeros(n)

    def ekle(sig, t0):
        k = int(round(t0 * S))
        m = min(len(sig), n - k)
        if k >= 0 and m > 0:
            x[k:k + m] += sig[:m]

    # 1) Kol 'klik-tak' (0.015 sn ve 0.085 sn)
    t1 = T(0.035)
    klik = (
        0.55 * np.sin(TP * 1420.0 * t1) * np.exp(-t1 * 150.0)
        + 0.35 * np.sin(TP * 960.0 * t1) * np.exp(-t1 * 120.0)
        + flt(nz(0.035), [850, 2100], 'band', 2) * np.exp(-t1 * 180.0) * 0.55
    ) * np.minimum(1.0, t1 / 0.0012)
    ekle(klik * 0.78, 0.015)

    t2 = T(0.048)
    tak = (
        0.65 * np.sin(TP * 740.0 * t2) * np.exp(-t2 * 95.0)
        + 0.40 * np.sin(TP * 1120.0 * t2) * np.exp(-t2 * 130.0)
        + flt(nz(0.048), [550, 1750], 'band', 2) * np.exp(-t2 * 140.0) * 0.50
    ) * np.minimum(1.0, t2 / 0.0012)
    ekle(tak * 0.92, 0.085)

    # 2) İki kısa, yükselen perdeli, tane tane ahşap stick-slip gıcırtısı (400-1200 Hz)
    def ahsap_gicirti(cdur, f_bas, f_son, aralik_bas, aralik_son, guc=1.0):
        cn = int(round(cdur * S))
        y = np.zeros(cn)
        q = 0.0
        idx = 0
        while q < cdur - 0.016:
            u = q / max(cdur, 1e-6)
            f0 = f_bas + (f_son - f_bas) * (u ** 1.15)
            # Her stick-slip tanesi: keskin mikro-ahşap tıkı + kısa ahşap rezonans vuruşu
            gdur = 0.020
            gt = T(gdur)
            f_g = f0 * (1.0 + 0.025 * (gt / gdur))
            ph = TP * np.cumsum(f_g) / S
            wood_click = flt(nz(gdur), [max(380, f0 * 0.75), min(2100, f0 * 2.1)], 'band', 2) * np.exp(-gt * 280.0) * 0.65
            grain = (
                0.88 * np.sin(ph) * np.exp(-gt * 145.0)
                + 0.34 * np.sin(1.48 * ph + 0.4) * np.exp(-gt * 195.0) * (1.48 * f0 < 2050)
                + 0.20 * np.sin(2.02 * ph + 0.8) * np.exp(-gt * 230.0) * (2.02 * f0 < 2150)
                + wood_click
            )
            grain *= np.minimum(1.0, gt / 0.0009)
            # Tane tane belirginlik için zarf ve doğal mikro-değişim
            amp = (0.58 + 0.42 * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.55) * (0.78 + 0.36 * ((idx * 37) % 11) / 10.0)
            k = int(round(q * S))
            m = min(len(grain), cn - k)
            if m > 0:
                y[k:k + m] += grain[:m] * amp
            # Stick-slip aralığı: belirgin tane tane duyulsun (yaklaşık 28 ms -> 17 ms)
            step = aralik_bas + (aralik_son - aralik_bas) * u
            jitter = 1.0 + 0.14 * np.sin(idx * 2.7)
            q += step * jitter
            idx += 1
        y = flt(flt(y, 380, 'high', 3), 2200, 'low', 3)
        return y * env(cn, 0.006, 0.022) * guc

    ekle(ahsap_gicirti(0.20, 420.0, 800.0, 0.028, 0.018, 0.96), 0.175)
    ekle(ahsap_gicirti(0.24, 520.0, 1140.0, 0.026, 0.016, 1.06), 0.435)

    # 3) Sonda kapının çıtaya 'tok' diye vurması (0.725 sn)
    t3 = T(0.11)
    f_tok = 265.0 + 95.0 * np.exp(-t3 * 58.0)
    tok = (
        1.15 * np.sin(TP * np.cumsum(f_tok) / S) * np.exp(-t3 * 34.0)
        + 0.58 * np.sin(TP * 535.0 * t3) * np.exp(-t3 * 48.0)
        + 0.28 * np.sin(TP * 880.0 * t3) * np.exp(-t3 * 82.0)
        + flt(nz(0.11), [420, 1800], 'band', 2) * np.exp(-t3 * 120.0) * 0.62
    ) * np.minimum(1.0, t3 / 0.0010)
    tok = flt(tok, 190, 'high', 2)
    ekle(tok * 1.45, 0.725)

    # Alçak uğultu olmasın, 2.5 kHz üstü kısık
    x = flt(flt(x, 190, 'high', 3), 2250, 'low', 4)
    return x * env(n, 0.004, 0.030)

def sfx_kapi_gicirti(dur=0.82, agir=True):
    """Net, gerçekçi tahta/menteşe gıcırdaması (düşük vızıltı yok, ahşap/menteşe stick-slip)."""
    t = T(dur)
    n = len(t)
    # İki evreli gergin kapı gıcırtısı: önce kısa bir çekiş, sonra uzayan gergin menteşe gıcırdaması
    imp = np.zeros(n)
    q = 0.03
    while q < dur - 0.05:
        u = q / dur
        # Gerçekçi ahşap-menteşe stick-slip hızı (18..42 Hz arası, tonal vızıltıya düşmeden tek tek tık-gıcırtı!)
        if agir:
            rate = 20.0 + 24.0 * np.sin(np.pi * (u ** 0.85)) + 6.0 * np.sin(TP * 3.1 * u)
        else:
            rate = 26.0 + 22.0 * np.sin(np.pi * u)
        k = int(q * S)
        if 0 <= k < n:
            amp = (0.35 + 0.65 * np.sin(np.pi * u) ** 0.65) * rng.uniform(0.7, 1.25)
            # Kısa ahşap mikro-darbe (2ms)
            m_len = min(int(0.003 * S), n - k)
            imp[k:k + m_len] += amp * np.hanning(m_len)
        q += 1.0 / max(14.0, rate)
    # Ahşap kasa + metal menteşe formantları (alt vızıltı 300 Hz altından temizlenir!)
    tahta = flt(imp, [380, 740], 'band', 2) * 1.15
    mentese1 = flt(imp, [920, 1520], 'band', 2) * 1.35
    mentese2 = flt(imp, [1750, 2650], 'band', 2) * 0.72
    # İnce metal menteşe ötüşü (gıcırtı sırasında hafif yükselen-inen rezonans)
    u_t = t / dur
    f_hin = 1180.0 + 320.0 * np.sin(np.pi * u_t) - 160.0 * u_t
    ph_h = TP * np.cumsum(f_hin) / S
    # Stick-slip zarfı ile modüle edilmiş menteşe ötüşü
    hin_env = yum(np.abs(imp), 0.014)
    hin_env /= max(hin_env.max(), 1e-6)
    otus = (0.65 * np.sin(ph_h) + 0.35 * np.sin(1.52 * ph_h)) * hin_env * 0.22
    # Başta belirgin kapı kolu metal-ahşap tıkı
    kol = np.zeros(n)
    tk = T(0.055)
    kol[:len(tk)] = (
        np.sin(TP * 620.0 * tk) * np.exp(-tk * 95.0) * 0.32
        + flt(nz(0.055), [700, 2200], 'band') * np.exp(-tk * 130.0) * 0.38
    )
    x = (tahta + mentese1 + mentese2) * 2.2 + otus + kol * (0.55 if agir else 0.20)
    return flt(flt(x, 300, 'high', 2), 3200, 'low', 2) * env(n, 0.012, 0.10)

def sfx_suya_carp():
    """Hayalet kapının suya çarpıp geri kapanması: tok ahşap + su şaplağı."""
    dur = 0.36
    t = T(dur)
    tok = np.sin(TP * np.cumsum(135.0 * np.exp(-t * 24.0) + 65.0) / S) * np.exp(-t * 16.0) * 0.85
    su = sfx_sicrama(0.65, dur)
    return (tok + su * 0.75) * env(len(t), 0.004, 0.10)

def sfx_tik_hafif(f0=780.0):
    """Abone/beğen ve simgeler için çok hafif, yumuşak tık."""
    dur = 0.055
    t = T(dur)
    x = np.sin(TP * f0 * (1.0 + 0.12 * np.exp(-t * 95)) * t) * np.exp(-t * 92.0)
    return x * np.minimum(1.0, t / 0.002)

def sfx_yasla():
    """Su adamın kapıya yaslanması: ağır, komik sulu 'gum-plop'."""
    dur = 0.42
    t = T(dur)
    gum = np.sin(TP * np.cumsum(98.0 * np.exp(-t * 18.0) + 46.0) / S) * np.exp(-t * 11.0) * 0.90
    su = flt(nz(dur), [180, 820], 'band') * np.exp(-t * 8.0) * 0.55
    return (gum + su) * env(len(t), 0.006, 0.10)

def sfx_ufle():
    """Şişme yatağı tek nefeste şişirme: belirgin üfleme nefesi + büyüyen lastik şişme sesi."""
    dur = 0.62
    t = T(dur)
    u = t / dur
    # Belirgin, yumuşak üfleme nefesi (ağızdan valfe hava akışı)
    nefes = (
        flt(nz(dur), [340, 1400], 'band') * 0.88
        + flt(nz(dur), [1300, 3100], 'band') * 0.62 * (0.45 + 0.55 * u)
    ) * np.sin(np.pi * (u ** 0.66)) ** 1.05
    # Şişerken yükselen içi boş lastik rezonansı
    f_sis = 190.0 + 290.0 * (u ** 1.35)
    sisme = np.sin(TP * np.cumsum(f_sis) / S) * np.sin(np.pi * u) ** 1.3 * 0.34
    return (nefes + sisme) * env(len(t), 0.016, 0.07)

def sfx_sisti_pop():
    """Şişme yatağın dolgunlaşıp hazır olma 'pof-pop' sesi."""
    dur = 0.18
    t = T(dur)
    f = 210.0 + 290.0 * np.exp(-t * 36.0)
    x = np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 24.0) * 0.80
    hava = flt(nz(dur), [400, 1600], 'band') * np.exp(-t * 35.0) * 0.28
    return (x + hava) * np.minimum(1.0, t / 0.004)

def sfx_zipla_islik():
    """Kürdan'ın şişme yatağa zıplaması: klasik çizgi film slayt ıslığı (konuşma bitimine nazik başlar)."""
    dur = 0.76
    t = T(dur)
    u = t / dur
    # Yukarı kavisli süzülme, sonda inişe geçiş
    f = 420.0 + 840.0 * np.sin(np.pi * (u ** 0.82)) - 120.0 * (u ** 2)
    ph = TP * np.cumsum(f) / S
    islik = 0.88 * np.sin(ph) + 0.14 * np.sin(2 * ph)
    nefes = flt(nz(dur), [600, 2200], 'band') * 0.06
    # İlk 0.30 sn (yatak! sözü bitene dek) daha nazik, sonra tam öne çıkar
    z = (0.45 + 0.55 * np.clip(t / 0.34, 0, 1)) * np.sin(np.pi * u) ** 0.55
    return (islik + nefes) * z * env(len(t), 0.025, 0.07)

def sfx_kon_esne():
    """Şişme yatağa konma: esnek lastik 'boing-puf'."""
    dur = 0.20
    t = T(dur)
    f = 135.0 + 75.0 * np.exp(-t * 14.0) * np.sin(TP * 18.0 * t)
    x = np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 14.0) * 0.85
    puf = flt(nz(dur), [180, 780], 'band') * np.exp(-t * 22.0) * 0.40
    return (x + puf) * np.minimum(1.0, t / 0.005)

def sfx_lastik_gicirti():
    """geril (40.50 - 40.96): Dikenler şişme yatağı gererken iki hamleli gergin lastik/balon gıcırtısı!"""
    dur = 0.46
    t = T(dur)
    u = t / dur
    # İki gerilme hamlesi ('gııyk-gıııyk!') -> PAT'a doğru tırmanır
    hamle = (
        0.75 * np.sin(np.pi * np.clip(u / 0.46, 0, 1)) ** 0.8 * (u < 0.46)
        + 1.00 * np.sin(np.pi * np.clip((u - 0.44) / 0.56, 0, 1)) ** 0.7 * (u >= 0.44)
    )
    f_base = 520.0 + 820.0 * (u ** 1.25) + 45.0 * np.sin(TP * 18.0 * t)
    ph = TP * np.cumsum(f_base) / S
    tirtik = 0.52 + 0.48 * np.sin(TP * (32.0 + 42.0 * u) * t)
    x = (
        0.65 * np.sin(ph)
        + 0.52 * np.sin(2 * ph + 0.35)
        + 0.25 * np.sin(3 * ph)
    ) * tirtik * hamle
    x = flt(x, [420, 2900], 'band', 2)
    return x * env(len(t), 0.015, 0.015)

def sfx_pat():
    """PAT! (40.98): Keskin, dolu, kuru BALON PATLAMASI:
    1-2 ms'de başlayan geniş bant çıtlama, 150-250 Hz gövde, 0.15 sn'de sönen kuyruk,
    ardından 0.3 sn lastik çırpınması."""
    dur = 0.48
    t = T(dur)
    n = len(t)

    # 1) 1-2 ms'de başlayan keskin geniş bant çıtlama (şok önü + kuru balon şaklaması)
    att = np.minimum(1.0, t / 0.0013)
    # Kısa basınç şoku (keskin ilk darbe, ~3 ms)
    sok = np.sin(TP * 250.0 * t) * np.exp(-t * 240.0) * 1.45
    # Geniş bant çıtlama (300 Hz - 9.5 kHz, ilk 20 ms'de dolu ve çok keskin)
    cit_hizli = flt(nz(dur), [350, 9500], 'band', 2) * np.exp(-t * 72.0) * 2.45
    cit_orta = flt(nz(dur), [240, 5200], 'band', 2) * np.exp(-t * 30.0) * 1.65

    # 2) 150-250 Hz dolu, kuru balon gövdesi (alçak uğultu yok, güçlü ve tok gövde)
    f_gov = 160.0 + 88.0 * np.exp(-t * 42.0)
    ph_gov = TP * np.cumsum(f_gov) / S
    govde = (
        1.75 * np.sin(ph_gov) * np.exp(-t * 23.0)
        + 0.52 * np.sin(2.0 * ph_gov + 0.3) * np.exp(-t * 42.0)
    )
    govde = flt(govde, [135, 520], 'band', 2) * 1.45

    # 3) 0.15 sn'de sönen kuru patlama kuyruğu
    kuyruk_zarf = np.exp(-t * 21.0) * np.clip((0.155 - t) / 0.035, 0.0, 1.0)
    kuyruk = (
        flt(nz(dur), [180, 1750], 'band', 2) * 0.78
        + flt(nz(dur), [1500, 4400], 'band', 2) * 0.34
    ) * kuyruk_zarf

    pat_ana = (sok + cit_hizli + cit_orta + govde + kuyruk) * att
    pat_ana = flt(pat_ana, 100, 'high', 2)
    # Dolgunluk için yumuşak doygunluk (sınırlayıcıya ezdirmeden dolu gövde)
    pat_ana = np.tanh(pat_ana * 1.15) / 1.15

    # 4) Ardından 0.3 sn lastik çırpınması (0.13 - 0.43 sn: sönen balon lastiği pırpır/şaklamaları)
    cirp = np.zeros(n)
    q = 0.130
    idx = 0
    while q < 0.430:
        u = (q - 0.130) / 0.30
        fdur = 0.017
        ft = T(fdur)
        f_rub = 330.0 + 185.0 * (1.0 - 0.45 * u) + 55.0 * np.sin(idx * 1.9)
        flap = (
            flt(nz(fdur), [480, 3400], 'band', 2) * np.exp(-ft * 205.0) * 0.95
            + np.sin(TP * np.cumsum(f_rub * (1.0 - 0.28 * ft / fdur)) / S) * np.exp(-ft * 155.0) * 0.52
        ) * np.minimum(1.0, ft / 0.0010)
        amp = np.sin(np.pi * np.clip(u ** 0.68, 0.0, 1.0)) * (1.0 - 0.32 * u) * (0.72 + 0.38 * ((idx * 29) % 10) / 9.0)
        k = int(round(q * S))
        m = min(len(flap), n - k)
        if m > 0:
            cirp[k:k + m] += flap[:m] * amp
        # Başta hızlı çırpınma (~19 ms), sonda yavaşlayarak sönme (~36 ms)
        q += (0.019 + 0.017 * u) * (0.86 + 0.28 * ((idx * 17) % 7) / 6.0)
        idx += 1
    cirp = flt(flt(cirp, 240, 'high', 2), 4600, 'low', 2)

    # Lastik çırpınması patlamanın ardından net duyulsun ama patlamayı gölgelemesin
    cirp *= 0.28 * (np.abs(pat_ana).max() / max(np.abs(cirp).max(), 1e-6))
    x = (pat_ana + cirp) * env(n, 0.0005, 0.035)
    return x / max(np.abs(x).max(), 1e-6)

def sfx_su_damlasi(f0=780.0):
    """durgun - bakis sessizliğinde tek, berrak, hafif su damlası ('plip!')."""
    dur = 0.12
    t = T(dur)
    f = f0 * (1.0 + 1.15 * (t / dur) ** 1.1)
    x = np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 38.0) * np.minimum(1.0, t / 0.002)
    return x

def sfx_lastik_sok():
    """Dikenden lastik parçasını çekip çıkarma: küçük esnek 'pıt'."""
    dur = 0.11
    t = T(dur)
    f = 320.0 + 260.0 * (t / dur)
    x = np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 38.0) * 0.75
    return x * np.minimum(1.0, t / 0.003)

# ---- EFEKTLERİ ev.json ZAMANLARINA YERLEŞTİR ----
# 0. saniyede hemen su şırıltısı ve sıçrama!
fx(sfx_su_sirilti_giris(), e['kanca'], -11.5, 0.0)
fx(sfx_sicrama(1.0, 0.56), e['sicra'], -8.5, 0.0)
fx(sfx_sicrama(0.85, 0.44), e['dusus'], -10.0, -0.10)

# Fışkıran boru, ördek, pati, zıpla
fx(sfx_boru(), e['boru'], -11.0, 0.18)
fx(sfx_ordek(1.00), e['ordek'], -9.5, -0.20)
fx(sfx_sicrama(0.55, 0.28), e['pati'], -13.0, 0.15)
fx(sfx_sicrama(0.68, 0.34), e['zipla'], -11.5, -0.12)

# Sünger içi baloncuklar + çok hafif abone/beğen tıkları
fx(sfx_baloncuk(5, 1.1, 360, 740), e['dalis'] + 0.15, -14.5, -0.15)
fx(sfx_tik_hafif(760.0), e['abone'], -18.5, 0.15)
fx(sfx_baloncuk(6, 1.2, 420, 820), e['hava'] + 0.10, -14.0, 0.15)
fx(sfx_tik_hafif(840.0), e['begen'], -18.5, -0.15)

# Kaptan kürek şıpırtıları
fx(sfx_kurek(), e['kulac1'], -10.5, -0.22)
fx(sfx_kurek(), e['kulac2'], -10.5, 0.22)

# Sünger doluyor: baloncuklar + batış sıçrama/baloncuk + kapıya suda yürüme
fx(sfx_baloncuk(9, 1.9, 280, 680), e['dolar'] + 0.10, -12.0, 0.0)
fx(sfx_baloncuk(5, 0.75, 240, 560), e['batiyor'] + 0.05, -11.0, -0.10)
fx(sfx_sicrama(0.75, 0.40), e['batiyor'] + 0.30, -11.0, 0.10)
fx(sfx_suda_yuru(1.05), e['kapiya'], -11.5, 0.0)

# KAPI: sessiz_bas - sessiz_son arasında temiz ve komik kapı sesi!
fx(sfx_kapi_ana(), e['gicirti'] + 0.02, -6.0, 0.10)
fx(sfx_kapi_gicirti(0.42, agir=False), e['asil2'], -12.0, 0.15)
fx(sfx_suya_carp(), e['carp'], -10.5, -0.10)
fx(sfx_tik_hafif(680.0), e['olcu'], -16.5, 0.0)
fx(sfx_kapi_gicirti(0.36, agir=True), e['titre'], -10.5, 0.15)
fx(sfx_yasla(), e['yasla'], -10.0, 0.0)

# Uyarı simgeleri (çok hafif, konuşmayı hiç bozmaz)
fx(sfx_tik_hafif(720.0), e['simge1'], -17.5, -0.15)
fx(sfx_tik_hafif(640.0), e['simge2'], -17.5, 0.15)

# Yedek plan: üfleme, şişti, zıplama ıslığı, konma, lastik gıcırtısı, PAT!
fx(sfx_ufle(), e['ufle'], -7.5, 0.0)
fx(sfx_sisti_pop(), e['sisti'], -10.0, 0.0)
fx(sfx_zipla_islik(), e['zipla2'], -10.5, 0.0)
fx(sfx_kon_esne(), e['kon'], -10.0, 0.0)
fx(sfx_lastik_gicirti(), e['geril'], -9.0, 0.0)
# PAT (40.98) kuru ve ezilmeden videonun en yüksek anı olsun diye aşağıda P_dry olarak eklenir.
# PAT sonrası Kürdan suya oturur (kısa sıçrama)
fx(sfx_sicrama(0.70, 0.34), e['pat'] + 0.24, -11.5, 0.0)

# durgun - bakis sessizliğinde hafif su damlası!
fx(sfx_su_damlasi(780.0), e['durgun'] + 0.24, -14.5, 0.18)
fx(sfx_su_damlasi(910.0), e['durgun'] + 0.68, -15.5, -0.15)

# bakis: dikenden lastik sökme + soru: oyuncak ördek viyaklaması (vık!)
fx(sfx_lastik_sok(), e['sok'], -13.0, 0.0)
fx(sfx_ordek(1.06), e['ordek2'], -9.0, 0.20)


# ==============================================================================
# YANKI, KESİNTİLER, YAN ZİNCİR, DENGE VE -14 LUFS SINIRLAYICI
# ==============================================================================
def ir(d, k, lp, hp=220):
    x = rng.standard_normal((2, int(d * S))) * np.exp(-T(d) * k)
    x = flt(flt(x, lp, 'low', 2), hp, 'high', 2)
    return x / np.sqrt((x ** 2).sum(1, keepdims=True))

def rev(X, h, w, lp=6800):
    Y = np.stack([X[c] + w * fftconvolve(X[c], h[c])[:U] for c in (0, 1)])
    Y = flt(flt(Y, 38, 'high', 2), lp, 'low', 2)
    return Y[:, :N].copy()

M_all = rev(M, ir(1.0, 5.5, 3600), 0.18, 6800)
F = rev(F, ir(0.65, 8.0, 3200), 0.09, 6400)
W = W[:, :N].copy()

# Kesin sessizlik bölgeleri (yankı sonrası temizce sıfırlanır!):
def sustur(B, a, b, fade_in=0.015, fade_out=0.020):
    i, j = max(0, int(a * S)), min(N, int(b * S))
    k1 = min(int(fade_in * S), (j - i) // 3)
    k2 = min(int(fade_out * S), (j - i) // 3)
    if j > i:
        env_m = np.zeros(j - i)
        if k1 > 0:
            env_m[:k1] = np.linspace(1.0, 0.0, k1)
        if k2 > 0:
            env_m[-k2:] = np.linspace(0.0, 1.0, k2)
        B[:, i:j] *= env_m

# 1) KAPI: ev.sessiz_bas - ev.sessiz_son arasında MÜZİK TAMAMEN KESİLİR
sustur(M_all, e['sessiz_bas'] - 0.015, e['sessiz_son'] + 0.015, 0.015, 0.025)
# 2) PAT anında müzik aniden susar, durgun-bakis arası tamamen sessiz kalır!
sustur(M_all, e['pat'] - 0.01, e['bakis'] + 0.05, 0.008, 0.030)

SES = A[2] != '-'
if SES:
    fs, v = wavfile.read(A[2])
    v = v.astype(float) / (32768.0 if v.dtype == np.int16 else 2 ** 31 if v.dtype == np.int32 else 1.0)
    v = v.mean(1) if v.ndim > 1 else v
    if fs != S:
        v = resample_poly(v, S // np.gcd(S, fs), fs // np.gcd(S, fs))
    v = np.pad(v, (0, max(0, N - len(v))))[:N]
    v = flt(v, 75, 'high', 2)
    v += 0.10 * flt(v, 3200, 'high', 2)
    r = rms(v, 0.06)
    kon = maximum_filter1d((r > r.max() * 0.07).astype(float), int(0.12 * S))
    on = yum(maximum_filter1d(kon, int(0.10 * S)), 0.28)
    m = kon > 0.5
    v *= VL / np.sqrt(np.mean(KW(v)[m] ** 2))
    c = rms(v, 0.25)
    v *= np.minimum(1.0, np.percentile(c, 85) / c) ** 0.38
else:
    v = np.zeros(N)
    on = np.zeros(N)
    m = on > 0.5

X = np.arange(N) / S

def duz(B, w):
    return np.sqrt((rms(KW(B[0]), w, 'edge') ** 2 + rms(KW(B[1]), w, 'edge') ** 2) / 2.0)

br = duz(M_all, 1.0)
# Sessiz olmayan bölgelerden referans al
aktif = br > np.percentile(br, 25) * 0.5
ref = np.percentile(br[aktif], 65) if aktif.any() else np.percentile(br, 65)

# Bölüm bölüm müzikal denge (ev.json adlarıyla)
OT = [
    (0.0, 0.8),
    (e['kacar'], 0.2),
    (e['boru'], -0.4),
    (e['yuzuyor'], 0.0),
    (e['dalis'], -0.6),
    (e['tasir'], 0.2),
    (e['kurek'], 1.2),     # Kaptan Kürdan denizci havası canlı
    (e['dolar'], -0.4),
    (e['batiyor'], 0.8),   # Batış inen notalar belirgin
    (e['kapiya'], 0.6),
    (e['sessiz_son'], 0.0),
    (e['kesit'], -0.5),
    (e['oklar'], 0.6),     # Oklar büyürken yükselen dizi belirgin
    (e['adam'], 0.4),
    (e['uyari'], -1.8),    # Uyarıda sade ve geri planda
    (e['cikar'], 1.4),     # Yedek plan zafer fanfarı öne çıkar
    (e['zipla2'], -0.6),
    (e['bakis'], -1.2),
    (e['soru'], 1.2),      # Son soruda müzik neşeyle döner
    (D, 1.0),
]
oto = np.interp(X, *zip(*OT))
M_all *= VL / max(ref, 1e-6) * np.clip(ref / np.maximum(br, 1e-6), 0.40, 2.2) ** 0.58
M_all *= 10 ** ((-19.6 * on - 12.2 * (1.0 - on) + oto) / 20.0)

F *= 10 ** (-5.0 * on / 20.0)
W *= 10 ** (-3.5 * on / 20.0)

# Konuşma sırasında ünsüz bölgesinde (1-4.2 kHz) nazik yer açma
for Q, o in ((M_all, 0.36), (F, 0.28), (W, 0.25)):
    Q -= flt(Q, [1000, 4200], 'band', 1) * o * on

fon = M_all + F + W
p = rms(KW(fon.mean(0)), 0.06)
tv_f = VL * 10 ** ((-13.0 * on - 4.5 * (1.0 - on)) / 20.0)
g_f = np.minimum(1.0, tv_f / p) ** 0.85
fon = fon * yum(-maximum_filter1d(-g_f, int(0.03 * S)), 0.04)

# Kuru, dolu ve ezilmemiş BALON PATLAMASI (ev.pat): konuşma yok, videonun EN yüksek anı
P_dry = np.zeros((2, U))
put(P_dry, sfx_pat(), e['pat'], 0.425, 0.0)
fon = fon + P_dry[:, :N]

# Son 0.30 sn yumuşak bitiş (çıtırtısız kapanış)
f_end = int(0.30 * S)
fon[:, -f_end:] *= np.linspace(1.0, 0.0, f_end) ** 1.6

Y0 = fon + v

def lufs(B):
    y = KW(B)
    w = int(0.4 * S)
    c = np.cumsum(np.pad((y ** 2).sum(0), (1, 0)))
    k = np.arange(0, B.shape[1] - w, int(0.1 * S))
    pw = (c[k + w] - c[k]) / w
    q = pw[pw > 10 ** ((-70 + 0.691) / 10)]
    q = q[q > q.mean() * 0.1]
    return -0.691 + 10 * np.log10(q.mean())

def tepe(B):
    return db(max(np.abs(resample_poly(x, 4, 1)).max() for x in B))

def sinir(B, c_lim):
    a_m = maximum_filter1d(np.abs(B).max(0), int(0.006 * S))
    g = np.minimum(1.0, c_lim / np.maximum(a_m, 1e-9))
    h = np.hanning(int(0.005 * S))
    return B * np.minimum(1.0, fftconvolve(g, h / h.sum(), 'same'))

gn = 10 ** ((-14.0 - lufs(Y0)) / 20.0)
tv_lim = 0.835
for _ in range(5):
    Y = sinir(Y0 * gn, tv_lim)
    gn *= 10 ** ((-14.0 - lufs(Y)) / 20.0)
Y = sinir(Y0 * gn, tv_lim)

def yaz(path, x):
    wavfile.write(path, S, np.round(np.clip(x.T, -1.0, 1.0) * 32767).astype(np.int16))

yaz(A[3], Y)
yaz(A[3].removesuffix('.wav') + '_fon.wav', sinir(fon * gn, tv_lim))

# ---- ÖLÇÜM
if not SES:
    print(f'yalnız fon | süre {N / S:.2f} sn | LUFS {lufs(Y):.2f} | tepe {tepe(Y):.2f} dB')
    sys.exit()

ff = rms(KW(fon.mean(0)), 0.4)
a_ratio = db(rms(KW(v), 0.4) / ff)
print(
    f'süre {N / S:.3f} sn | LUFS {lufs(Y):.2f} | gerçek tepe {tepe(Y):.2f} dB | '
    f'ses-fon farkı medyan {np.median(a_ratio[m]):.1f} p5 {np.percentile(a_ratio[m], 5):.1f} dB'
)
def dil(x, y):
    return slice(int(x * S), int(y * S))
print('satır satır fark:', ' '.join(f"{np.median(a_ratio[q][m[q]]):.1f}" for l in TJ['L'] for q in [dil(l['s'], l['e'])]))
BL = ['kanca', 'kacar', 'boru', 'havuz', 'yuzuyor', 'dalis', 'hava', 'tasir', 'kurek', 'dolar', 'batiyor', 'kapiya', 'sessiz_bas', 'sessiz_son', 'iceri', 'kesit', 'oklar', 'adam', 'uyari', 'cikar', 'zipla2', 'pat', 'durgun', 'bakis', 'soru']
print(
    'bölüm fark|fon:',
    ' '.join(
        f"{b}:{np.median(a_ratio[q][m[q]]) if m[q].any() else 99:.0f}|{db(np.sqrt(np.mean(ff[q] ** 2)) / VL):.0f}"
        for b, y in zip(BL, [e[b] for b in BL[1:]] + [D])
        for q in [dil(e[b], y)]
    ),
)
print('işlem süresi', round(time.time() - t0, 1), 'sn')
