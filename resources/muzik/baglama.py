# Lale Kahvesi - bağlamalı Ankara havası (orijinal beste, Hüseyni, 9/8)
# Bağlama Karplus-Strong ile sentezlenir; kayıt veya mevcut beste kullanılmaz.
import numpy as np, wave
from scipy.signal import butter, lfilter, fftconvolve, resample_poly
SR = 88200                     # yüksek örnekleme: tel perdeleri daha doğru
OUT = 44100
E = 0.132                      # bir sekizlik
BAR = 9 * E
rng = np.random.default_rng(6)

NAMES = {'C':0,'D':2,'E':4,'F':5,'F#':6,'G':7,'A':9,'B':11,'Bk':10.7}   # Bk: koma bemollü si (segâh)
def hz(n):
    nm, o = n[:-1], int(n[-1]); return 440 * 2 ** ((NAMES[nm] + 12*(o+1) - 69) / 12)

def bpf(x, lo, hi, o=2, sr=SR):
    b, a = butter(o, [lo/(sr/2), hi/(sr/2)], 'band'); return lfilter(b, a, x)
def lpf(x, f, o=2, sr=SR):
    b, a = butter(o, f/(sr/2)); return lfilter(b, a, x)
def hpf(x, f, o=2, sr=SR):
    b, a = butter(o, f/(sr/2), 'high'); return lfilter(b, a, x)

def tel(f, dur, v=1., bright=1.):
    """tek tel: Karplus-Strong (lfilter ile)"""
    n = int(dur*SR); N = max(2, int(round(SR/f)))
    exc = np.zeros(n); burst = rng.uniform(-1, 1, N)
    if bright < 1: burst = lpf(burst, 2000 + 6000*bright)
    exc[:N] = burst
    a = .996
    den = np.zeros(N+2); den[0] = 1; den[N] = -a*.5; den[N+1] = -a*.5
    y = lfilter([1], den, exc)
    t = np.arange(n)/SR; y *= np.exp(-t*1.6)
    k = min(n, int(.01*SR)); y[-k:] *= np.linspace(1, 0, k)
    return y * v

def baglama(f, dur, v=1., up=False):
    """çift tel + oktav: bağlamanın metalik, parlak sesi"""
    x = tel(f, dur, 1, .9 if not up else .7) + .7*tel(f*1.002, dur, 1, .8) + .35*tel(f*2, dur, 1, .6)
    x = x + .25*bpf(x, 2200, 4200) + .15*bpf(x, 220, 320)     # gövde rezonansı
    return x * v * (.8 if up else 1)

def dum(v=1):
    n = int(.3*SR); t = np.arange(n)/SR
    fr = 58 + 38*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(fr)/SR) * np.exp(-t*10) * v
def tek(v=1):
    n = int(.08*SR); t = np.arange(n)/SR
    return (bpf(rng.standard_normal(n), 2600, 7000) * np.exp(-t*75) + .35*np.sin(2*np.pi*560*t)*np.exp(-t*90)) * v
def zil(v=1):
    n = int(.15*SR); t = np.arange(n)/SR; return hpf(rng.standard_normal(n), 7500) * np.exp(-t*30) * v * .45
def kasik(v=1):
    """tahta kaşık: kısa, kuru tık"""
    n = int(.045*SR); t = np.arange(n)/SR
    x = bpf(rng.standard_normal(n), 1800, 4500) * np.exp(-t*160) + .5*np.sin(2*np.pi*1900*t)*np.exp(-t*200)
    return x * v

# ---------- beste ----------
A = [[('E5',2),('D5',1),('E5',1),('F#5',2),('E5',1),('D5',1),('C5',1)],
     [('Bk4',1),('C5',1),('D5',2),('C5',1),('Bk4',1),('A4',3)],
     [('A4',2),('Bk4',1),('C5',1),('D5',2),('C5',1),('Bk4',1),('A4',1)],
     [('G4',1),('A4',1),('Bk4',1),('G4',1),('A4',5)]]
B = [[('A5',2),('G5',1),('F#5',1),('E5',2),('F#5',1),('G5',2)],
     [('F#5',1),('E5',1),('D5',2),('E5',1),('D5',1),('C5',3)],
     [('D5',1),('E5',1),('D5',1),('C5',1),('Bk4',2),('C5',1),('Bk4',2)],
     [('A4',2),('Bk4',1),('G4',1),('A4',5)]]
C = [[('E4',1),('F#4',1),('G4',2),('A4',1),('Bk4',1),('C5',3)],
     [('Bk4',1),('A4',1),('G4',2),('A4',1),('Bk4',1),('A4',3)],
     [('C5',2),('Bk4',1),('A4',1),('G4',2),('F#4',1),('G4',2)],
     [('A4',2),('G4',1),('F#4',1),('E4',1),('A4',4)]]
FORM = [A, A, B, B, C, C, A, B]

bars = sum(len(s) for s in FORM)
N = int((bars*BAR + 2)*SR)
mel, drone, drm = np.zeros(N), np.zeros(N), np.zeros(N)
def put(buf, x, t, g=1.):
    i = int(t*SR); j = min(N, i+len(x)); buf[i:j] += x[:j-i]*g

DRUM = {0:('d',1),2:('t',.7),4:('d',.8),6:('t',.7),7:('k',.4),8:('t',.65)}
b = 0
for sec in FORM:
    for bar in sec:
        t0 = b*BAR
        for p,(k,v) in DRUM.items(): put(drm, dum(v) if k=='d' else tek(v), t0+p*E)
        for p in (2,6,8): put(drm, zil(.55), t0+p*E)
        for p in range(9):                      # kaşık: her sekizlik, vurgulu
            put(drm, kasik(1. if p in (0,2,4,6) else .55), t0+p*E)
            if p in (6,7): put(drm, kasik(.4), t0+(p+.5)*E)
        if b % 8 == 7:                          # dolgu
            for i in range(6): put(drm, tek(.55), t0+(6+i/2)*E)
        # açık teller (dem): her vuruşta
        for p,g in ((0,.55),(4,.4),(6,.4)):
            put(drone, baglama(hz('A3'), 3*E, g), t0+p*E)
            put(drone, baglama(hz('E4'), 3*E, g*.6, True), t0+p*E+.012)
        # melodi: tezene (uzun notalarda aşağı-yukarı tremolo)
        tt = t0
        for n,d in bar:
            f = hz(n)
            if d == 1:
                put(mel, baglama(f, 1.6*E, 1.), tt)
            else:
                hits = int(d*2)
                for h in range(hits):
                    put(mel, baglama(f, (d*E - h*E/2) + .25, 1. if h == 0 else (.55 if h % 2 else .7), up=bool(h % 2)), tt + h*E/2)
            tt += d*E
        b += 1

mix = .6*mel + .28*drone + .55*drm
ir = rng.standard_normal(int(.8*SR)) * np.exp(-np.arange(int(.8*SR))/SR*7)
ir = lpf(ir, 5000); ir /= np.abs(ir).sum()**.5 * 7
out = mix + .3*fftconvolve(mix, ir)[:N]
L = int(bars*BAR*SR); tail = out[L:]; out = out[:L].copy(); out[:len(tail)] += tail   # kesintisiz döngü
out = resample_poly(out, 1, 2)
out = hpf(out, 40, sr=OUT); out = out/np.max(np.abs(out))*.9
st = np.stack([out, np.roll(out, 180)*.95], 1)
w = wave.open('/home/claude/muzik/baglama.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(OUT)
w.writeframes((st*32767).astype('<i2').tobytes()); w.close()
print('bars', bars, 'sec', round(bars*BAR, 1))
