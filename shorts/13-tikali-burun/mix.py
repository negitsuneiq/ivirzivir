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
rng = np.random.default_rng(1313)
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

M = np.zeros((2, U))   # ana müzik (stüdyo odası)
C = np.zeros((2, U))   # burun içi yankılı müzik
F = np.zeros((2, U))   # ses efektleri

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

# ---- ÇALGILAR (dedektif cazı dörtlüsü + nane ışıltısı)
@functools.lru_cache(None)
def kontrbas(m, d=0.45):
    """Yürüyen akustik kontrbas: sıcak ahşap gövde, parmak çekişi, yumuşak sönüm."""
    dur = max(0.32, min(1.2, d + 0.12))
    t = T(dur)
    f0 = hz(m)
    # Parmak çekişinde çok hafif pesleşme oturumu
    f = f0 * (1.0 + 0.008 * np.exp(-t * 38.0))
    ph = TP * np.cumsum(f) / S
    x = (
        1.00 * np.sin(ph) * np.exp(-t * 3.2)
        + 0.58 * np.sin(2 * ph + 0.3) * np.exp(-t * 5.2)
        + 0.24 * np.sin(3 * ph + 0.7) * np.exp(-t * 8.5)
        + 0.09 * np.sin(4 * ph) * np.exp(-t * 13.0)
    )
    # Ahşap tuş/parmak dokunuşu
    parmak = flt(nz(dur), [140, 620], 'band') * np.exp(-t * 75.0) * 0.26
    return (x + parmak) * np.minimum(1.0, t / 0.007) * env(len(t), 0.002, min(0.14, dur * 0.35)) * 0.78

@functools.lru_cache(None)
def vibrafon(m, d=0.6):
    """Kısık caz vibrafonu: keçe tokmak, 5.2 Hz hafif motor titreşimi, kadife üst ton."""
    dur = max(0.45, min(1.8, d + 0.35))
    t = T(dur)
    f = hz(m)
    trem = 1.0 - 0.14 * (0.5 - 0.5 * np.cos(TP * 5.2 * t)) * np.clip(t / 0.18, 0, 1)
    x = (
        1.00 * np.sin(TP * f * t) * np.exp(-t * (2.6 + (m - 60) * 0.03))
        + 0.16 * np.sin(TP * f * 4.0 * t) * np.exp(-t * 14.0) * (f * 4.0 < 4800)
        + 0.08 * np.sin(TP * f * 2.0 * t) * np.exp(-t * 9.0)
    ) * trem
    tokmak = flt(nz(dur), [400, 1600], 'band') * np.exp(-t * 130.0) * 0.18
    return (x + tokmak) * np.minimum(1.0, t / 0.005) * env(len(t), 0.002, min(0.25, dur * 0.4)) * 0.58

@functools.lru_cache(None)
def pizz(m, d=0.35):
    """Sinsi, kısa, ahşap yaylı pizzicato."""
    dur = max(0.28, min(0.7, d + 0.15))
    t = T(dur)
    f = hz(m)
    x = sum(
        (0.85 ** h) / h * np.sin(TP * f * h * t + 0.2 * h) * np.exp(-t * (6.5 + h * 3.8))
        for h in range(1, 8) if f * h < 4200
    )
    cek = flt(nz(dur), [300, 1400], 'band') * np.exp(-t * 120.0) * 0.18
    return (x + cek) * np.minimum(1.0, t / 0.003) * env(len(t), 0.001, 0.10) * 0.65

@functools.lru_cache(None)
def trompet(m, d=0.35):
    """Yumuşak susturuculu (Harmon-mute benzeri) sıcak dedektif cazı üflemelisi."""
    dur = max(0.14, d)
    t = T(dur)
    f0 = hz(m)
    vib = 1.0 + 0.004 * np.sin(TP * 5.4 * t) * np.clip((t - 0.12) / 0.18, 0, 1)
    scoop = 1.0 - 0.018 * np.exp(-t * 32.0)
    ph = TP * np.cumsum(f0 * vib * scoop) / S
    x = sum(
        g * np.sin(h * ph)
        for h, g in ((1, 0.72), (2, 0.58), (3, 0.34), (4, 0.16), (5, 0.06))
        if h * f0 < 3600
    )
    nefes = flt(nz(dur), [700, 2200], 'band') * 0.03
    x = flt(x + nefes, 2900, 'low', 2)
    return x * env(len(t), min(0.025, dur * 0.25), min(0.06, dur * 0.3)) * 0.36

@functools.lru_cache(None)
def piyano(m, d=0.6):
    """Sıcak keçe elektrik piyano / Rhodes akor sesi."""
    dur = max(0.35, min(2.4, d + 0.25))
    t = T(dur)
    f = hz(m)
    x = (
        1.00 * np.sin(TP * f * t) * np.exp(-t * 2.1)
        + 0.28 * np.sin(TP * f * 2.0 * t) * np.exp(-t * 4.8) * (f * 2 < 4000)
        + 0.10 * np.sin(TP * f * 3.0 * t) * np.exp(-t * 9.5) * (f * 3 < 4200)
        + 0.06 * np.sin(TP * f * 7.0 * t) * np.exp(-t * 28.0) * (f * 7 < 4800)
    )
    return x * np.minimum(1.0, t / 0.004) * env(len(t), 0.002, min(0.28, dur * 0.35)) * 0.34

@functools.lru_cache(None)
def nane_can(m, d=0.7):
    """Nane bölümü için ışıltılı, yumuşak celesta/buz çanı (tiz değil, parlak ve yuvarlak)."""
    dur = max(0.5, min(1.5, d + 0.35))
    t = T(dur)
    f = hz(m)
    x = (
        0.95 * np.sin(TP * f * t) * np.exp(-t * 3.4)
        + 0.26 * np.sin(TP * f * 2.0 * t) * np.exp(-t * 6.5) * (f * 2 < 5200)
        + 0.10 * np.sin(TP * f * 3.0 * t) * np.exp(-t * 11.0) * (f * 3 < 5200)
    )
    return x * np.minimum(1.0, t / 0.004) * env(len(t), 0.002, 0.25) * 0.42

# Davul / Fırça trampet / Caz ritmi (tizsiz, yumuşak)
def firca_sur(v=1.0, d=0.22):
    t = T(d)
    e = np.sin(np.pi * np.minimum(1.0, t / d)) ** 1.4
    return flt(nz(d), [1400, 4200], 'band') * e * 0.15 * v

def firca_tap(v=1.0):
    t = T(0.11)
    ton = np.sin(TP * 210 * t) * np.exp(-t * 48.0) * 0.18
    his = flt(nz(0.11), [1200, 3800], 'band') * np.exp(-t * 32.0) * 0.22
    return (ton + his) * np.minimum(1.0, t / 0.003) * v

def yumusak_kick(v=1.0):
    t = T(0.24)
    f = 58.0 + 42.0 * np.exp(-t * 38.0)
    return np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 13.0) * np.minimum(1.0, t / 0.005) * 0.55 * v

def parmak_sik(v=1.0):
    """Havalı nane yürüyüşü için yumuşak parmak şıklatma."""
    t = T(0.08)
    x = (
        np.sin(TP * 680 * t) * np.exp(-t * 75.0) * 0.4
        + np.sin(TP * 1120 * t) * np.exp(-t * 95.0) * 0.25
        + flt(nz(0.08), [1000, 3200], 'band') * np.exp(-t * 110.0) * 0.35
    )
    return x * np.minimum(1.0, t / 0.002) * 0.42 * v

# ---- NOTA VE SWING ÖLÇÜ YARDIMCILARI (~118 BPM swing)
NT = {c: i for c, i in zip('CDEFGAB', (0, 2, 4, 5, 7, 9, 11))}

def nota(s):
    return NT[s[0]] + {'#': 1, 'b': -1}.get(s[1], 0) + 12 * int(s[-1]) + 12

def swing_grid(a, b, bpm=118.0, sw=0.64):
    """a-b arasına ~bpm hızında swing sekizlik ızgarası kurar."""
    n_q = max(1, int(round((b - a) * bpm / 60.0)))
    beat = (b - a) / n_q
    def B(i):
        q = np.floor(i / 2.0)
        r = i / 2.0 - q
        off = r * 2.0 * sw if r < 0.5 else sw + (r - 0.5) * 2.0 * (1.0 - sw)
        return a + beat * (q + off)
    return B, n_q * 2

def cal(bus, f, B, s, g=1.0, p=0.0, kis=0.88, b=0.0):
    for k in s.split():
        if k == '|':
            continue
        n, u = k.split(':')
        u = float(u)
        if n != 'r':
            qs = n.split('+')
            dur = max(0.08, (B(b + u) - B(b)) * kis)
            for j in qs:
                put(bus, f(nota(j), round(dur, 3)), B(b), g / (len(qs) ** 0.6), p)
        b += u

def bas_yuru(bus, B, notalar, g=0.85, p=-0.08):
    """Her dörtlükte bir nota yürüyen kontrbas."""
    for i, nm in enumerate(notalar):
        if nm == 'r':
            continue
        dur = B(i * 2 + 2) - B(i * 2)
        put(bus, kontrbas(nota(nm), round(dur * 0.92, 3)), B(i * 2), g * (1.0 if i % 2 == 0 else 0.90), p)

def firca_caz(bus, B, n_eighths, g=0.55, stil='noir'):
    """Caz fırça trampet + hafif bas davul kalıbı."""
    for i in range(n_eighths):
        m = i % 8
        if stil == 'noir':
            if m in (0, 4):
                put(bus, firca_sur(0.75, 0.24), B(i), g, -0.22)
                if m == 0:
                    put(bus, yumusak_kick(0.55), B(i), g, 0.0)
            elif m in (2, 6):
                put(bus, firca_tap(0.95), B(i), g, -0.18)
            elif m in (3, 7):
                put(bus, firca_sur(0.65, 0.14), B(i), g, -0.25)
        elif stil == 'havali':
            # Ritim öne çıkar: fırça + parmak şıklatma + yürüyen kick
            if m in (0, 4):
                put(bus, yumusak_kick(0.85), B(i), g, 0.0)
                put(bus, firca_sur(0.9, 0.20), B(i), g, -0.2)
            elif m in (2, 6):
                put(bus, firca_tap(1.15), B(i), g, -0.15)
                put(bus, parmak_sik(0.95), B(i), g, 0.25)
            elif m in (3, 7):
                put(bus, firca_sur(0.85, 0.14), B(i), g, -0.25)
        elif stil == 'neseli':
            if m in (0, 4):
                put(bus, yumusak_kick(0.65), B(i), g, 0.0)
                put(bus, firca_sur(0.75, 0.20), B(i), g, -0.2)
            elif m in (2, 6):
                put(bus, firca_tap(0.85), B(i), g, -0.18)
            elif m == 7:
                put(bus, firca_sur(0.7, 0.13), B(i), g, -0.22)
        elif stil == 'sade':
            if m in (0, 4):
                put(bus, firca_sur(0.55, 0.24), B(i), g, -0.22)
            elif m in (2, 6):
                put(bus, firca_tap(0.65), B(i), g, -0.18)

def akor_ser(bus, f, t, notalar, d, g=0.45, p=0.15, yay=0.018):
    for i, nm in enumerate(notalar):
        put(bus, f(nota(nm), round(d, 3)), t + i * yay, g / (len(notalar) ** 0.55), p + (i - 1.5) * 0.08)

# ==============================================================================
# MÜZİK BESTESİ (ev.json zamanlarına bağlı)
# ==============================================================================
e = E

# --- 1) 0 - 7.05: GİZEMLİ GİRİŞ (0-1.78 neşeli, 1.78 zonk kesintisi, sonra sinsi dedektif cazı)
# 0 - 1.78: Neşeli fa majör açılış (kısa, ferah)
B0, n0 = swing_grid(e['kanca'], e['zonk'], 120.0, 0.62)
bas_yuru(M, B0, ['F2', 'A2', 'C3', 'D3'][:n0 // 2], 0.80)
firca_caz(M, B0, n0, 0.50, 'neseli')
cal(M, vibrafon, B0, 'C5:1 A4:1 C5:2 D5:1 C5:1 A4:1', 0.72, 0.18)
akor_ser(M, piyano, B0(0), ['F3', 'A3', 'C4', 'E4'], 0.85, 0.42, -0.2)
akor_ser(M, piyano, B0(4), ['G3', 'B3', 'D4', 'F4'], 0.60, 0.38, -0.2)

# 2.15 - 7.05: Zonk sonrası sinsi re minör dedektif cazı
t_noir0 = e['zonk'] + 0.38
B1, n1 = swing_grid(t_noir0, e['geri'], 118.0, 0.64)
walk1 = ['D2', 'F2', 'G2', 'Ab2', 'A2', 'G2', 'F2', 'E2', 'D2', 'A2']
bas_yuru(M, B1, walk1[:n1 // 2], 0.90)
firca_caz(M, B1, n1, 0.56, 'noir')
# Sinsi küçük minör ezgi (vibrafon + pizzicato + masa lambasında yumuşak trompet)
cal(M, vibrafon, B1, 'r:2 A4:1 Bb4:1 A4:2 Ab4:1 G4:1 | F4:2 E4:1 D4:1 r:2 A4:1 G4:1 | F4:2 D4:2', 0.68, 0.22)
cal(M, pizz, B1, 'D4:1 r:1 F4:1 r:1 Ab4:1 G4:1 r:2 | D4:1 r:1 F4:1 r:1 A4:1 Ab4:1 G4:1 F4:1 | E4:1 r:1 A4:1 r:1', 0.52, -0.28)
cal(M, trompet, B1, 'r:10 A4:1 Bb4:1 A4:2 G4:1 F4:1 | E4:2 D4:2', 0.48, 0.12, 0.82)
# Masa lambası (lamba=5.2) anında sıcak dedektif akoru
akor_ser(M, piyano, e['lamba'], ['D3', 'F3', 'A3', 'B3'], 1.1, 0.48, -0.15)
akor_ser(M, piyano, B1(min(n1 - 2, 16)), ['A2', 'G3', 'Bb3', 'C#4'], 0.85, 0.44, -0.15)

# --- 2) 7.05 - 8.10: GERİ SARMA (müzik kısa geriye savrulan vibrafon/pizz fısıltısına döner)
t_g0, t_g1 = e['geri'], e['tas']
for i, nm in enumerate(['A5', 'G5', 'F5', 'E5', 'D5', 'C5', 'Bb4', 'A4']):
    put(M, vibrafon(nota(nm), 0.22), t_g0 + 0.08 + i * (t_g1 - t_g0 - 0.18) / 8.0, 0.36, 0.35 - 0.09 * i)

# --- 3) 8.10 - 16.45: KOMİK AKSİLİK (118 BPM tökezleyen komik dedektif cazı)
B2, n2 = swing_grid(e['tas'], e['pastil'], 118.0, 0.64)
walk2 = [
    'D2', 'D2', 'F2', 'A2',   # tas (ağır, tıkalı)
    'G2', 'Bb2', 'C3', 'Db3', # telefon (meraklı)
    'D2', 'F2', 'G2', 'Ab2',  # karanfil (sinsi)
    'A2', 'Bb2', 'B2', 'C3',  # alev / uyustu (telaşlı tırmanış)
    'A2',                     # tinmadi (bıkkın)
]
bas_yuru(M, B2, walk2[:n2 // 2], 0.88)
firca_caz(M, B2, n2, 0.54, 'noir')
cal(M, pizz, B2,
    'D4:2 r:2 F4:1 E4:1 D4:2 | G4:1 r:1 Bb4:1 A4:1 G4:2 r:2 | '
    'D4:1 F4:1 Ab4:1 G4:1 F4:2 E4:2 | A4:1 Bb4:1 B4:1 C5:1 Db5:1 C5:1 B4:1 Bb4:1 | A4:2',
    0.58, -0.25)
cal(M, vibrafon, B2,
    'r:4 A4:1 Ab4:1 G4:2 | r:4 D5:1 C5:1 Bb4:2 | '
    'r:2 A4:1 G4:1 F4:1 E4:1 D4:2 | r:2 E5:1 Eb5:1 D5:1 Db5:1 C5:2 | A4:2',
    0.60, 0.25)
# Yandı + uyuştu komik aksilik vurgusu
akor_ser(M, piyano, e['alev'], ['A3', 'C#4', 'Eb4', 'G4'], 0.65, 0.48, 0.1)
# Tınmadı: bıkkın iniş
cal(M, trompet, B2, 'A4:2 Ab4:1 G4:1 F4:2', 0.42, 0.10, 0.85, max(0, n2 - 6))

# --- 4) 16.45 - 21.00: NANE (ışıltılı, majör, havalı açılış; 20.1'de küçük zafer)
B3, n3 = swing_grid(e['pastil'], e['alet'], 118.0, 0.62)
walk3 = ['F2', 'A2', 'C3', 'D3', 'G2', 'B2', 'C3', 'E3', 'F2']
bas_yuru(M, B3, walk3[:n3 // 2], 0.85)
firca_caz(M, B3, n3, 0.56, 'neseli')
# Parlak majör akorlar (Fmaj9 -> G13 -> C13 -> Fmaj9)
akor_ser(M, piyano, e['pastil'], ['F3', 'A3', 'C4', 'E4', 'G4'], 1.8, 0.50, -0.15)
akor_ser(M, piyano, e['serin'], ['G3', 'B3', 'D4', 'F4', 'A4'], 1.5, 0.52, -0.15)
# Nane ışıltılı celesta/çan arpeji + neşeli vibrafon
cal(M, nane_can, B3, 'C5:1 E5:1 G5:1 A5:1 G5:2 E5:2 | D5:1 F5:1 A5:1 C6:1 B5:2 G5:2 | A5:2', 0.55, 0.30)
cal(M, vibrafon, B3, 'A4:2 C5:1 D5:1 E5:2 C5:2 | B4:2 D5:1 E5:1 G5:2 E5:2 | F5:2', 0.66, -0.18)
# 20.10 acildi: KÜÇÜK ZAFER fanfarı (21.0 alet bölümüne taşmadan temizce sönümlenir)
akor_ser(M, piyano, e['acildi'], ['F3', 'A3', 'C4', 'E4', 'G4'], 0.65, 0.56, 0.0, 0.012)
for i, nm in enumerate(['C5', 'F5', 'A5', 'C6']):
    put(M, nane_can(nota(nm), 0.52), e['acildi'] + i * 0.05, 0.52, -0.25 + 0.18 * i)
put(M, trompet(nota('F5'), 0.48), e['acildi'] + 0.04, 0.46, 0.12)

# --- 5) 21.00 - 28.15: YENİDEN GİZEM; 23.45'ten itibaren BURUN İÇİNDE YANKILI
# 21.00 - 23.45: Alet şaşkınlığı (kuru stüdyo dedektif cazı)
B4a, n4a = swing_grid(e['alet'], e['gir'], 118.0, 0.64)
bas_yuru(M, B4a, ['D2', 'F2', 'G2', 'Ab2', 'A2'][:n4a // 2], 0.84)
firca_caz(M, B4a, n4a, 0.46, 'sade')
cal(M, vibrafon, B4a, 'A4:1 r:1 Ab4:1 G4:1 F4:2 E4:2 | D4:2', 0.62, 0.20)
cal(M, pizz, B4a, 'r:2 D4:1 F4:1 r:2 A4:1 G4:1 | F4:2', 0.48, -0.25)

# 23.45 - 28.15: Burnun içi (C tamponu: uzun, sıcak, mağara yankılı!)
B4b, n4b = swing_grid(e['gir'], e['nane'], 116.0, 0.64)
bas_yuru(C, B4b, ['D2', 'r', 'F2', 'Ab2', 'G2', 'r', 'Eb2', 'D2', 'A2'][:n4b // 2], 0.86)
firca_caz(C, B4b, n4b, 0.38, 'sade')
cal(C, vibrafon, B4b, 'D5:2 r:2 Ab4:2 G4:2 | F4:1 r:1 Ab4:1 G4:1 F4:2 E4:2 | D4:2', 0.70, 0.28)
cal(C, pizz, B4b, 'r:1 A4:1 r:2 F4:1 r:1 Ab4:1 r:1 | G4:1 r:1 Eb4:1 r:1 D4:2 r:2 | A3:2', 0.64, -0.30)
# Damar şişmesi anında derin, gizemli akor
akor_ser(C, piyano, e['damar'], ['D3', 'F3', 'Ab3', 'C4'], 1.2, 0.56, 0.0)

# --- 6) 28.15 - 32.45: HAVALI NANE YÜRÜYÜŞÜ (ritim öne çıkar!)
B5, n5 = swing_grid(e['nane'], e['panel'], 118.0, 0.65)
walk5 = ['D2', 'F2', 'G2', 'Ab2', 'A2', 'C3', 'B2', 'G2', 'D2']
bas_yuru(M, B5, walk5[:n5 // 2], 1.12)  # yürüyen bas belirgin ve havalı
firca_caz(M, B5, n5, 0.84, 'havali')     # fırça + parmak şıklatma + yumuşak kick önde
# Havalı Dm9 -> G13 senkoplu caz dokunuşları
for idx, ak in ((0, ['D3', 'F3', 'A3', 'C4', 'E4']), (4, ['G3', 'B3', 'D4', 'F4', 'A4']),
                (8, ['D3', 'F3', 'A3', 'C4', 'E4']), (12, ['G3', 'B3', 'D4', 'F4', 'A4'])):
    if idx < n5:
        akor_ser(M, piyano, B5(idx), ak, 0.52, 0.50, -0.18)
cal(M, vibrafon, B5, 'r:1 A4:1 C5:2 D5:1 C5:1 A4:1 G4:1 | F4:1 G4:1 A4:2 C5:1 A4:1 G4:1 F4:1 | D4:2', 0.68, 0.25)
cal(M, trompet, B5, 'r:2 C5:1 D5:1 E5:2 D5:1 C5:1 | A4:2 r:2 G4:1 A4:1 C5:2', 0.44, -0.15, 0.72)

# --- 7) 32.45 - 36.58: OYUNCU KONTROL ODASI + 35.55'te YAKALANMA VURUŞU
B6, n6 = swing_grid(e['panel'], e['yakala'], 120.0, 0.62)
walk6 = ['G2', 'Bb2', 'C3', 'E3', 'A2', 'C3']
bas_yuru(M, B6, walk6[:n6 // 2], 0.84)
firca_caz(M, B6, n6, 0.52, 'neseli')
cal(M, pizz, B6, 'G4:1 Bb4:1 D5:1 C5:1 Bb4:1 A4:1 G4:1 F4:1 | E4:1 G4:1 Bb4:1 A4:1', 0.64, -0.25)
cal(M, vibrafon, B6, 'r:2 D5:1 E5:1 F5:2 E5:1 D5:1 | C5:2 A4:2', 0.64, 0.25)
akor_ser(M, piyano, e['panel'], ['G3', 'Bb3', 'D4', 'F4'], 1.2, 0.44, 0.15)
akor_ser(M, piyano, e['onay'], ['F3', 'A3', 'C4', 'E4'], 0.85, 0.48, 0.15)

# 35.55 yakala: YAKALANMA VURUŞU (kısa, net, dramatik-komik noir caz akoru!)
put(M, kontrbas(nota('D2'), 0.42), e['yakala'], 1.18, 0.0)
put(M, yumusak_kick(1.05), e['yakala'], 0.92, 0.0)
put(M, firca_tap(1.15), e['yakala'], 0.88, -0.15)
akor_ser(M, piyano, e['yakala'], ['D3', 'F3', 'Ab3', 'C#4'], 0.46, 0.74, 0.0, 0.006)
put(M, trompet(nota('Ab4'), 0.34), e['yakala'] + 0.01, 0.66, 0.18)
put(M, vibrafon(nota('C#5'), 0.44), e['yakala'] + 0.02, 0.58, -0.22)

# --- 8) 36.58 - 43.60: SADE, MERAKLI (62 kişilik deney)
B7, n7 = swing_grid(e['sira'], e['itiraf'], 116.0, 0.63)
walk7 = [
    'D2', 'A2', 'F2', 'A2',   # sira: sade, düzenli
    'G2', 'D3', 'F2', 'C3',   # nane62: hafif parlak merak
    'G2', 'Bb2', 'A2', 'G2',  # olcum62: ironik minör
    'F2', 'E2',
]
bas_yuru(M, B7, walk7[:n7 // 2], 0.78)
firca_caz(M, B7, n7, 0.42, 'sade')
cal(M, pizz, B7,
    'D4:1 r:1 F4:1 r:1 A4:1 r:1 G4:1 F4:1 | G4:1 r:1 Bb4:1 r:1 A4:1 G4:1 F4:1 r:1 | '
    'C5:1 r:1 A4:1 r:1 Bb4:1 A4:1 G4:1 F4:1 | E4:1 r:1 A4:1 r:1',
    0.54, -0.24)
cal(M, vibrafon, B7,
    'r:4 A4:2 F4:2 | r:4 C5:2 A4:2 | r:2 D5:1 C5:1 Bb4:2 A4:2 | G4:2 E4:2',
    0.55, 0.24)
# nane62 anında hafif ışıltılı majör dokunuş
akor_ser(M, piyano, e['nane62'], ['F3', 'A3', 'C4', 'E4'], 1.4, 0.36, 0.15)
# olcum62 anında ironik minör
akor_ser(M, piyano, e['olcum62'], ['D3', 'F3', 'Ab3', 'C4'], 1.3, 0.38, -0.15)

# --- 9) 43.60 - 45.30: İTİRAF + FLAŞ
B8, n8 = swing_grid(e['itiraf'], e['soru'], 118.0, 0.64)
bas_yuru(M, B8, ['D2', 'Ab2', 'G2', 'C2'][:n8 // 2], 0.88)
firca_caz(M, B8, n8, 0.50, 'noir')
akor_ser(M, piyano, e['flas'], ['C3', 'E3', 'Bb3', 'D4'], 0.85, 0.58, 0.0)
cal(M, vibrafon, B8, 'r:2 Ab4:1 G4:1 F4:1 E4:1', 0.62, 0.22)

# --- 10) 45.30 - 50.60: SICAK VE NEŞELİ (izleyiciye soru + kapanış)
B9, n9 = swing_grid(e['soru'], e['gidik'], 118.0, 0.63)
walk9 = ['F2', 'A2', 'D2', 'F#2', 'G2', 'B2', 'C2', 'E2', 'F2', 'A2', 'Bb2']
bas_yuru(M, B9, walk9[:n9 // 2], 0.86)
firca_caz(M, B9, n9, 0.54, 'neseli')
akor_ser(M, piyano, B9(0), ['F3', 'A3', 'C4', 'E4'], 1.5, 0.48, -0.18)
akor_ser(M, piyano, B9(6), ['G3', 'Bb3', 'D4', 'F4'], 1.2, 0.46, -0.18)
akor_ser(M, piyano, B9(10), ['C3', 'E3', 'Bb3', 'D4'], 1.2, 0.46, -0.18)
akor_ser(M, piyano, B9(14), ['F3', 'A3', 'C4', 'D4'], 1.4, 0.48, -0.18)
cal(M, vibrafon, B9,
    'A4:1 C5:1 D5:2 C5:1 A4:1 F4:2 | G4:1 Bb4:1 D5:2 C5:1 Bb4:1 A4:2 | '
    'C5:1 D5:1 F5:2 D5:1 C5:1',
    0.72, 0.20)
cal(M, pizz, B9, 'r:2 C4:1 A4:1 r:2 D4:1 F4:1 | r:2 G4:1 Bb4:1 r:2 C4:1 E4:1 | r:2 F4:1 A4:1', 0.45, -0.25)

# --- 11) 50.60 - 52.16: GIDIKLANMA TIRMANIŞI -> HAPŞIRIK -> ŞAPKA + KOMİK SON NOTA
# 50.60 - 51.02: Hızlı, komik kromatik gıdıklanma tırmanışı
t_gd0, t_gd1 = e['gidik'], e['hapsu'] - 0.04
gidik_notalar = ['C5', 'C#5', 'D5', 'Eb5', 'E5', 'F5', 'F#5', 'G5']
for i, nm in enumerate(gidik_notalar):
    tt_g = t_gd0 + i * (t_gd1 - t_gd0) / len(gidik_notalar)
    put(M, pizz(nota(nm), 0.14), tt_g, 0.65 + 0.05 * i, -0.2 + 0.06 * i)
    put(M, vibrafon(nota(nm), 0.18), tt_g, 0.42 + 0.04 * i, 0.2 - 0.05 * i)

# 51.80 sapka sonrası: MÜZİĞİN KISA KOMİK SON NOTASI (ba-dum! F6 kısa caz noktası)
t_son = e['sapka'] + 0.05
put(M, kontrbas(nota('C2'), 0.12), t_son - 0.08, 0.85, 0.0)
put(M, kontrbas(nota('F2'), 0.22), t_son, 1.05, 0.0)
put(M, pizz(nota('A4'), 0.18), t_son, 0.78, -0.2)
put(M, vibrafon(nota('D5'), 0.22), t_son, 0.68, 0.2)
put(M, firca_tap(0.9), t_son, 0.72, -0.1)


# ==============================================================================
# SES EFEKTLERİ (hepsi yumuşak, tiz/cızırtısız, ev.json adlarına bağlı)
# ==============================================================================
def sfx_zonk():
    """Komik alçak pirinç/trombon benzeri 'zonk' inişi."""
    d = 0.52
    t = T(d)
    f = 155.0 * np.exp(-t * 2.6) + 58.0
    ph = TP * np.cumsum(f) / S
    x = (
        0.90 * np.sin(ph)
        + 0.45 * np.sin(2 * ph) * np.exp(-t * 4.0)
        + 0.22 * np.sin(3 * ph) * np.exp(-t * 7.0)
    )
    x = flt(x, 900, 'low', 2) * np.exp(-t * 4.2)
    return x * np.minimum(1.0, t / 0.008) * env(len(t), 0.002, 0.12)

def sfx_lamba():
    """Masa lambası yumuşak çıt + çok hafif sıcak akım açılışı."""
    d = 0.22
    t = T(d)
    cit = (np.sin(TP * 950 * t) * np.exp(-t * 140) * 0.4 + flt(nz(d), [800, 2600], 'band') * np.exp(-t * 160) * 0.5)
    vin = np.sin(TP * 180 * t) * np.exp(-t * 14.0) * 0.18 * np.clip((t - 0.02) / 0.03, 0, 1)
    return (cit + vin) * np.minimum(1.0, t / 0.002)

def sfx_geri():
    """Yumuşak analog kaset geri sarma: tersine hızlanan sıcak rüzgâr + yumuşak makara tıkırtısı."""
    d = 0.85
    t = T(d)
    u = t / d
    ruz = (
        flt(nz(d), [280, 1100], 'band') * (0.55 + 0.45 * u) * 0.65
        + flt(nz(d), [900, 2200], 'band') * (u ** 1.2) * 0.30
    ) * np.sin(np.pi * u) ** 1.3
    # Yumuşak ters makara tıkları (synth düdük yok)
    tik = np.zeros_like(t)
    q = 0.06
    for i in range(9):
        k = int(q * S)
        if k < len(t) - 64:
            tt = np.arange(min(int(0.05 * S), len(t) - k)) / S
            f0 = 380.0 + 28.0 * i
            tik[k:k + len(tt)] += np.sin(TP * f0 * tt) * np.exp(-tt * 75.0) * 0.22
        q += 0.095 - 0.0055 * i
    return (ruz + tik) * env(len(t), 0.04, 0.12)

def sfx_tik_hafif(f0=780.0):
    """Abone/beğen için çok hafif, yumuşak UI tıkı."""
    d = 0.055
    t = T(d)
    x = np.sin(TP * f0 * (1.0 + 0.15 * np.exp(-t * 90)) * t) * np.exp(-t * 95.0)
    return x * np.minimum(1.0, t / 0.002)

def sfx_koydu():
    """Karanfili dil altına koyma: yumuşak organik 'plop'."""
    d = 0.16
    t = T(d)
    f = 260.0 + 220.0 * np.sin(np.pi * np.minimum(1.0, t / 0.10))
    x = np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 28.0)
    return x * np.minimum(1.0, t / 0.004)

def sfx_alev():
    """Ağızdan çizgi film alevi: sıcak alçak-orta gürültü fışkırması."""
    d = 0.62
    t = T(d)
    u = t / d
    low_w = flt(nz(d), [140, 680], 'band') * np.exp(-t * 4.2) * 0.85
    mid_w = flt(nz(d), [600, 2100], 'band') * np.exp(-t * 6.5) * 0.45
    thump = np.sin(TP * np.cumsum(110.0 * np.exp(-t * 9.0) + 55.0) / S) * np.exp(-t * 10.0) * 0.45
    return (low_w + mid_w + thump) * np.minimum(1.0, t / 0.018) * env(len(t), 0.005, 0.18)

def sfx_uyustu():
    """Dil uyuşması: komik esnek 'boing' yayı."""
    d = 0.65
    t = T(d)
    f = 165.0 * (1.0 + 0.35 * (t / d) + 0.38 * np.exp(-t * 3.5) * np.sin(TP * 9.5 * t))
    ph = TP * np.cumsum(f) / S
    x = (np.sin(ph) + 0.38 * np.sin(2 * ph) + 0.14 * np.sin(3 * ph)) * np.exp(-t * 4.0)
    return flt(x, 2200, 'low', 2) * np.minimum(1.0, t / 0.006) * env(len(t), 0.002, 0.14)

def sfx_yut():
    """Pastil yutma: yumuşak 'glup'."""
    d = 0.18
    t = T(d)
    f = 340.0 - 150.0 * np.sin(np.pi * np.minimum(1.0, t / 0.12)) + 110.0 * (t / d)
    x = np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 22.0)
    return x * np.minimum(1.0, t / 0.006)

def sfx_serin():
    """Serin rüzgâr + buz çınlaması (tizsiz, ferah, konuşmayı bastırmaz)."""
    d = 1.15
    t = T(d)
    u = t / d
    env_w = np.sin(np.pi * (u ** 0.78)) ** 1.5
    ruz = (
        flt(nz(d), [240, 880], 'band') * 0.60
        + flt(nz(d), [850, 2200], 'band') * 0.28
    ) * env_w
    # Yumuşak buz çınlaması (yuvarlak orta-üst tonlar, tiz yok)
    cin = np.zeros_like(t)
    for m_n, dt in ((77, 0.10), (81, 0.22), (84, 0.35), (88, 0.48), (84, 0.64)):
        k = int(dt * S)
        tt = np.arange(len(t) - k) / S
        f = hz(m_n)
        cin[k:] += np.sin(TP * f * tt) * np.exp(-tt * 5.8) * np.minimum(1.0, tt / 0.008) * 0.14
    return (ruz + cin) * env(len(t), 0.04, 0.25)

def sfx_acildi():
    """Açıldı: ferah küçük 'pop' + yaprak hışırtısı."""
    d = 0.35
    t = T(d)
    pop = np.sin(TP * np.cumsum(260.0 + 380.0 * np.exp(-t * 45.0)) / S) * np.exp(-t * 28.0) * 0.65
    yaprak = flt(nz(d), [700, 2600], 'band') * np.exp(-t * 10.0) * 0.32
    return (pop + yaprak) * np.minimum(1.0, t / 0.004)

def sfx_cam_tik():
    """Cama iki yumuşak parmak tıkı."""
    d = 0.34
    t = T(d)
    x = np.zeros_like(t)
    for dt, f0 in ((0.0, 1180.0), (0.17, 1260.0)):
        k = int(dt * S)
        tt = np.arange(len(t) - k) / S
        tok = (
            0.70 * np.sin(TP * f0 * tt) * np.exp(-tt * 55.0)
            + 0.30 * np.sin(TP * f0 * 1.92 * tt) * np.exp(-tt * 95.0)
            + flt(nz(len(tt) / S), [600, 2200], 'band') * np.exp(-tt * 150.0) * 0.22
        )
        x[k:] += tok * np.minimum(1.0, tt / 0.002)
    return x

def sfx_jole():
    """Sevimli yeşil jöle 'blop' sesi."""
    d = 0.30
    t = T(d)
    f = 220.0 + 170.0 * (t / d) + 38.0 * np.sin(TP * 14.0 * t) * np.exp(-t * 6.0)
    x = np.sin(TP * np.cumsum(f) / S) * np.exp(-t * 11.0)
    return x * np.minimum(1.0, t / 0.006) * env(len(t), 0.002, 0.08)

def sfx_damar():
    """Şişen damarlar: yumuşak esnek şişme + derin çift nabız."""
    d = 0.95
    t = T(d)
    u = t / d
    sis = flt(nz(d), [100, 420], 'band') * np.sin(np.pi * u) ** 1.3 * 0.55
    f = 72.0 + 55.0 * (u ** 0.8)
    esnek = np.sin(TP * np.cumsum(f) / S) * np.sin(np.pi * u) ** 1.5 * 0.45
    nab = np.zeros_like(t)
    for dt in (0.18, 0.46):
        k = int(dt * S)
        tt = np.arange(len(t) - k) / S
        nab[k:] += np.sin(TP * 68.0 * tt) * np.exp(-tt * 16.0) * np.minimum(1.0, tt / 0.006) * 0.7
    return (sis + esnek + nab) * env(len(t), 0.03, 0.15)

def sfx_bas_alarm():
    """Düğmeye basma + yumuşak soğuk alarm çanı (asla tiz/sert değil)."""
    d = 0.76
    t = T(d)
    # Tok düğme basışı (t=0)
    dugme = (
        np.sin(TP * np.cumsum(165.0 * np.exp(-t * 40.0) + 75.0) / S) * np.exp(-t * 30.0) * 0.90
        + flt(nz(d), [350, 1500], 'band') * np.exp(-t * 105.0) * 0.42
    )
    # Yumuşak çift çan (t=0.10 ve t=0.33, yuvarlak orta-üst ton)
    can = np.zeros_like(t)
    for dt, f0 in ((0.10, 784.0), (0.33, 659.25)):
        k = int(dt * S)
        tt = np.arange(len(t) - k) / S
        can[k:] += (
            0.75 * np.sin(TP * f0 * tt) * np.exp(-tt * 6.8)
            + 0.20 * np.sin(TP * f0 * 2.0 * tt) * np.exp(-tt * 12.5)
        ) * np.minimum(1.0, tt / 0.005) * 0.52
    return (dugme + can) * env(len(t), 0.002, 0.15)

def sfx_onay():
    """Beynin yeşil onay 'ding' sesi (sıcak, yuvarlak)."""
    d = 0.55
    t = T(d)
    f1, f2 = hz(77), hz(84)  # F5 -> C6
    x = (
        0.75 * np.sin(TP * f1 * t) * np.exp(-t * 6.0)
        + 0.45 * np.sin(TP * f2 * t) * np.exp(-t * 7.5) * np.clip((t - 0.04) / 0.01, 0, 1)
    )
    return x * np.minimum(1.0, t / 0.004) * env(len(t), 0.002, 0.15)

def sfx_yakala():
    """Fener yakalama: yumuşak çıt + kısa odak vuşu."""
    d = 0.28
    t = T(d)
    cit = flt(nz(d), [700, 2400], 'band') * np.exp(-t * 110.0) * 0.45
    vus = flt(nz(d), [220, 1200], 'band') * np.sin(np.pi * np.minimum(1.0, t / 0.22)) ** 1.5 * 0.65
    return (cit + vus) * np.minimum(1.0, t / 0.003)

def sfx_nane62():
    """62 kişinin sol yarısına düşen pastiller: yumuşak minik tıkırtı ve serinlik."""
    d = 0.68
    t = T(d)
    x = np.zeros_like(t)
    for i in range(7):
        dt = i * 0.065
        k = int(dt * S)
        tt = np.arange(len(t) - k) / S
        f0 = hz(74 + (i % 5) * 2)
        x[k:] += np.sin(TP * f0 * tt) * np.exp(-tt * 22.0) * np.minimum(1.0, tt / 0.004) * 0.28
    return x * env(len(t), 0.01, 0.15)

def sfx_olcum62():
    """İki dev ölçerin inip aynı yerde durması: yumuşak mekanik iniş + çift ibre tıkı."""
    d = 0.42
    t = T(d)
    inis = flt(nz(d), [160, 750], 'band') * np.sin(np.pi * np.minimum(1.0, t / 0.25)) ** 1.5 * 0.55
    tok = np.zeros_like(t)
    for dt, f0 in ((0.18, 220.0), (0.24, 195.0)):
        k = int(dt * S)
        tt = np.arange(len(t) - k) / S
        tok[k:] += np.sin(TP * f0 * tt) * np.exp(-tt * 38.0) * 0.55
    return (inis + tok) * np.minimum(1.0, t / 0.004)

def sfx_flas():
    """Sabıka fotoğrafı flaşı: çift mekanik deklanşör çıtı + yumuşak flaş pufu."""
    d = 0.32
    t = T(d)
    cit1 = flt(nz(d), [850, 2900], 'band') * np.exp(-t * 160.0) * 0.72
    k2 = int(0.032 * S)
    cit2 = np.zeros_like(t)
    tt2 = np.arange(len(t) - k2) / S
    cit2[k2:] = flt(nz(len(tt2) / S), [700, 2400], 'band') * np.exp(-tt2 * 150.0) * 0.52
    puf = flt(nz(d), [260, 1500], 'band') * np.exp(-t * 15.0) * 0.45 * np.clip((t - 0.012) / 0.01, 0, 1)
    return (cit1 + cit2 + puf) * np.minimum(1.0, t / 0.002)

def sfx_soru():
    """İzleyiciye eğilme / soru: çok yumuşak ahşap 'pıt' + hafif rüzgâr."""
    d = 0.24
    t = T(d)
    pit = np.sin(TP * np.cumsum(380.0 + 220.0 * (t / d)) / S) * np.exp(-t * 28.0) * 0.45
    vus = flt(nz(d), [250, 1100], 'band') * np.sin(np.pi * t / d) ** 1.6 * 0.45
    return (pit + vus) * np.minimum(1.0, t / 0.004)

def sfx_hapsu():
    """51.05 hapşırık: kısa ön nefes + yumuşak gürültü patlaması + rüzgâr (ses kaydı yok)."""
    d = 0.64
    t = T(d)
    # 0..0.08 sn yumuşak nefes çekişi, 0.08 sn'de (tam e['hapsu']) patlama + rüzgâr
    nefes = flt(nz(d), [450, 1600], 'band') * np.sin(np.pi * np.clip(t / 0.075, 0, 1)) ** 1.6 * (t < 0.075) * 0.35
    tb = np.maximum(0.0, t - 0.08)
    m_b = (t >= 0.08).astype(float)
    pat = (
        flt(nz(d), [230, 1050], 'band') * np.exp(-tb * 7.5) * 0.92
        + flt(nz(d), [850, 2400], 'band') * np.exp(-tb * 11.5) * 0.52
        + np.sin(TP * np.cumsum(140.0 * np.exp(-tb * 14.0) + 62.0) / S) * np.exp(-tb * 16.0) * 0.42
    ) * m_b * np.minimum(1.0, tb / 0.010)
    ruz = flt(nz(d), [280, 1400], 'band') * np.sin(np.pi * np.clip(tb / 0.52, 0, 1)) ** 1.3 * m_b * 0.44
    return (nefes + pat + ruz) * env(len(t), 0.005, 0.16)

def sfx_sapka():
    """51.80 şapkanın kameraya 'pof' diye konması."""
    d = 0.28
    t = T(d)
    pof = (
        np.sin(TP * np.cumsum(125.0 * np.exp(-t * 18.0) + 52.0) / S) * np.exp(-t * 15.0) * 0.85
        + flt(nz(d), [140, 820], 'band') * np.exp(-t * 18.0) * 0.60
    )
    return pof * np.minimum(1.0, t / 0.008) * env(len(t), 0.002, 0.08)

# Efektleri ev.json zamanlarına yerleştir
fx(sfx_zonk(), e['zonk'], -7.5, 0.0)
fx(sfx_lamba(), e['lamba'], -12.5, 0.15)
fx(sfx_geri(), e['geri'], -10.5, -0.15)
fx(sfx_tik_hafif(760.0), e['abone'], -18.0, 0.15)
fx(sfx_tik_hafif(840.0), e['begen'], -18.0, -0.15)
fx(sfx_koydu(), e['koydu'], -12.5, 0.0)
fx(sfx_alev(), e['alev'], -10.0, 0.0)
fx(sfx_uyustu(), e['uyustu'], -10.0, 0.10)
fx(sfx_yut(), e['yut'], -13.0, 0.0)
fx(sfx_serin(), e['serin'], -11.5, 0.0)
fx(sfx_acildi(), e['acildi'], -11.0, 0.0)
fx(sfx_cam_tik(), e['tik1'], -13.0, 0.20)
fx(sfx_jole(), e['jole'] + 0.12, -12.0, -0.15)
fx(sfx_damar(), e['damar'], -11.0, 0.0)
fx(sfx_bas_alarm(), e['bas'], -9.5, 0.15)
fx(sfx_onay(), e['onay'], -11.5, 0.0)
fx(sfx_yakala(), e['yakala'], -9.5, 0.0)
fx(sfx_nane62(), e['nane62'], -12.5, -0.35)
fx(sfx_olcum62(), e['olcum62'], -11.5, 0.0)
fx(sfx_flas(), e['flas'], -9.0, 0.0)
fx(sfx_soru(), e['soru'], -13.5, 0.0)
fx(sfx_hapsu(), e['hapsu'] - 0.08, -6.5, 0.0)
fx(sfx_sapka(), e['sapka'], -7.5, 0.0)


# ==============================================================================
# YANKI, YAN ZİNCİR, DENGE VE -14 LUFS SINIRLAYICI
# ==============================================================================
def ir(d, k, lp, hp=240):
    x = rng.standard_normal((2, int(d * S))) * np.exp(-T(d) * k)
    x = flt(flt(x, lp, 'low', 2), hp, 'high', 2)
    return x / np.sqrt((x ** 2).sum(1, keepdims=True))

def rev(X, h, w, lp=6800):
    Y = np.stack([X[c] + w * fftconvolve(X[c], h[c])[:U] for c in (0, 1)])
    Y = flt(flt(Y, 38, 'high', 2), lp, 'low', 2)
    return Y[:, :N].copy()

M = rev(M, ir(1.2, 4.8, 3800), 0.22, 6800)
C = rev(C, ir(2.1, 2.4, 2400, 180), 0.48, 4200)  # burun içi mağara yankısı
F = rev(F, ir(0.75, 7.5, 3400), 0.10, 6500)

M_all = M + C

# Zonk kesintisi (1.76 - 2.12 arası müzik temizce susar, zonk öne çıkar)
def sustur(B, a, b, fade=0.025):
    i, j = max(0, int(a * S)), min(N, int(b * S))
    k = min(int(fade * S), (j - i) // 2)
    if k > 0 and j > i:
        B[:, i:j] *= np.concatenate([np.linspace(1, 0, k), np.zeros(j - i - 2 * k), np.linspace(0, 1, k)])

sustur(M_all, e['zonk'] - 0.02, e['zonk'] + 0.34, 0.02)
# Hapşırık anında müzik susar, şapka pof + komik son notada geri gelir
sustur(M_all, e['hapsu'] - 0.03, e['sapka'] - 0.06, 0.02)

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
ref = np.percentile(br, 65)

# Bölüm bölüm müzikal denge (ev.json adlarıyla)
OT = [
    (0.0, 0.0),
    (e['zonk'], 0.0),
    (e['suphe'], -1.2),   # fısıltılı "Biri yalan söylüyor" önde kalsın
    (e['dedektif'], 0.5),
    (e['geri'], -1.8),
    (e['tas'], 0.0),
    (e['pastil'], 0.6),
    (e['acildi'], 1.4),
    (e['alet'], -1.0),    # "Peki alet neden tıkalı diyor?" tertemiz duyulsun
    (e['gir'], 0.6),
    (e['nane'], 2.2),     # havalı nane yürüyüşü: ritim öne çıkar
    (e['panel'], 0.3),
    (e['yakala'], 1.8),   # yakalanma vuruşu belirgin
    (e['sira'], -0.8),    # sade, meraklı
    (e['itiraf'], 0.4),
    (e['soru'], 0.8),     # sıcak ve neşeli
    (e['gidik'], 1.6),    # gıdıklanma ve komik son nota
    (D, 1.6),
]
oto = np.interp(X, *zip(*OT))
M_all *= VL / max(ref, 1e-6) * np.clip(ref / np.maximum(br, 1e-6), 0.35, 2.8) ** 0.65
M_all *= 10 ** ((-19.8 * on - 12.2 * (1.0 - on) + oto) / 20.0)

F *= 10 ** (-5.0 * on / 20.0)

# Konuşma sırasında ünsüz bölgesinde (1-4.2 kHz) nazik yer açma
for Q, o in ((M_all, 0.36), (F, 0.30)):
    Q -= flt(Q, [1000, 4200], 'band', 1) * o * on

fon = M_all + F
p = rms(KW(fon.mean(0)), 0.06)
tv_f = VL * 10 ** ((-13.0 * on - 5.5 * (1.0 - on)) / 20.0)
g_f = np.minimum(1.0, tv_f / p) ** 0.85
fon = fon * yum(-maximum_filter1d(-g_f, int(0.03 * S)), 0.04)

# Son 0.12 sn yumuşak bitiş (çıtırtısız kapanış)
f_end = int(0.12 * S)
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
tv_lim = 0.805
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
BL = ['kanca', 'zonk', 'suphe', 'dedektif', 'geri', 'tas', 'karanfil', 'pastil', 'serin', 'acildi', 'alet', 'gir', 'nane', 'panel', 'yakala', 'sira', 'itiraf', 'soru', 'gidik']
print(
    'bölüm fark|fon:',
    ' '.join(
        f"{b}:{np.median(a_ratio[q][m[q]]) if m[q].any() else 99:.0f}|{db(np.sqrt(np.mean(ff[q] ** 2)) / VL):.0f}"
        for b, y in zip(BL, [e[b] for b in BL[1:]] + [D])
        for q in [dil(e[b], y)]
    ),
)
print('işlem süresi', round(time.time() - t0, 1), 'sn')
