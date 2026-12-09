# Lale Kahvesi - Ankara pavyonu için orijinal 9/8 oyun havası (Hicaz, Re)
# Tüm sesler burada sentezlenir; hiçbir kayıt ya da mevcut beste kullanılmaz.
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve
SR = 44100
E = 0.142                      # bir sekizlik (saniye)
BAR = 9 * E
rng = np.random.default_rng(61)

def hz(n):
    names = {'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'F#':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
    nm, o = n[:-1], int(n[-1])
    return 440 * 2 ** ((names[nm] + 12 * (o + 1) - 69) / 12)

def env(n, a=.01, r=.08):
    e = np.ones(n); ai = max(1, int(a*SR)); ri = max(1, min(n, int(r*SR)))
    e[:ai] = np.linspace(0, 1, ai); e[-ri:] *= np.linspace(1, 0, ri); return e

def bp(x, lo, hi, o=2):
    b, a = butter(o, [lo/(SR/2), hi/(SR/2)], 'band'); return lfilter(b, a, x)
def lp(x, f, o=2):
    b, a = butter(o, f/(SR/2)); return lfilter(b, a, x)
def hp(x, f, o=2):
    b, a = butter(o, f/(SR/2), 'high'); return lfilter(b, a, x)

# ---------- enstrümanlar ----------
def klarnet(f, dur, prev=None, grace=None):
    n = int(dur*SR); t = np.arange(n)/SR
    fr = np.full(n, f)
    if prev:                                   # kısa portamento
        k = min(n, int(.035*SR)); fr[:k] = np.linspace(prev, f, k)
    if grace:                                  # süsleme notası
        k = min(n//3, int(.045*SR)); fr[:k] = grace
    vib = 1 + .006*np.sin(2*np.pi*5.6*t) * np.clip((t-.12)/.15, 0, 1)
    ph = 2*np.pi*np.cumsum(fr*vib)/SR
    x = sum(a*np.sin(h*ph) for h, a in [(1,1),(2,.08),(3,.55),(4,.05),(5,.32),(7,.16),(9,.08)])
    x += .02*bp(rng.standard_normal(n), 1500, 5000)
    return x * env(n, .02, min(.06, dur*.3))

def org(freqs, dur):
    n = int(dur*SR); t = np.arange(n)/SR; x = np.zeros(n)
    for f in freqs:
        for d in (-.004, .004):
            x += np.sign(np.sin(2*np.pi*f*(1+d)*t)) * .5
    return lp(x, 2600) * env(n, .005, .05) / len(freqs)

def bas(f, dur):
    n = int(dur*SR); t = np.arange(n)/SR
    x = 2*((f*t) % 1) - 1
    return lp(x, 500) * env(n, .005, .06) * np.exp(-t*2.5)

def dum(v=1):
    n = int(.32*SR); t = np.arange(n)/SR
    fr = 55 + 40*np.exp(-t*30); x = np.sin(2*np.pi*np.cumsum(fr)/SR) * np.exp(-t*9)
    x += .25*lp(rng.standard_normal(n), 300) * np.exp(-t*40)
    return x * v
def tek(v=1):
    n = int(.09*SR); t = np.arange(n)/SR
    x = bp(rng.standard_normal(n), 2500, 7000) * np.exp(-t*70) + .4*np.sin(2*np.pi*520*t)*np.exp(-t*90)
    return x * v
def zil(v=1):
    n = int(.16*SR); t = np.arange(n)/SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t*28) * v * .5
def el(v=1):
    n = int(.12*SR); t = np.arange(n)/SR
    return bp(rng.standard_normal(n), 900, 2600) * np.exp(-t*35) * v

# ---------- beste (orijinal) ----------
# her ölçü 9 sekizlik: (nota, süre)
A = [[('A4',2),('Bb4',1),('A4',1),('G4',2),('F#4',1),('G4',1),('A4',1)],
     [('Bb4',1),('C5',1),('D5',2),('C5',1),('Bb4',1),('A4',3)],
     [('G4',2),('A4',1),('G4',1),('F#4',2),('Eb4',1),('F#4',1),('G4',1)],
     [('F#4',1),('Eb4',1),('D4',4),('F#4',1),('G4',1),('A4',1)]]
B = [[('D5',2),('D5',1),('C5',1),('Bb4',2),('C5',1),('D5',2)],
     [('Eb5',1),('D5',1),('C5',1),('Bb4',1),('A4',2),('Bb4',1),('A4',2)],
     [('G4',1),('A4',1),('Bb4',2),('A4',1),('G4',1),('F#4',3)],
     [('G4',2),('F#4',1),('Eb4',1),('D4',5)]]
C = [[('D5',1),('Eb5',1),('F#5',2),('Eb5',1),('D5',1),('C5',1),('D5',2)],
     [('C5',1),('Bb4',1),('C5',2),('Bb4',1),('A4',1),('G4',3)],
     [('A4',1),('Bb4',1),('C5',1),('Bb4',1),('A4',2),('G4',1),('F#4',2)],
     [('G4',1),('A4',1),('F#4',1),('Eb4',1),('D4',5)]]
CH = {'D':['D4','F#4','A4'],'Gm':['G3','Bb3','D4'],'Cm':['C4','Eb4','G4'],'Eb':['Eb4','G4','Bb4']}
chA, chB, chC = ['D','Gm','Cm','D'], ['Gm','Cm','Gm','D'], ['D','Cm','Gm','D']
# bölümler: (melodi, akorlar, solo enstrüman)
FORM = [(A,chA,'k'),(A,chA,'k'),(B,chB,'k'),(B,chB,'k'),(C,chC,'o'),(C,chC,'o'),(A,chA,'k'),(B,chB,'k')]

bars = sum(len(m) for m,_,_ in FORM)
N = int((bars*BAR + 1.5)*SR)
mel, acc, drm, bass = (np.zeros(N) for _ in range(4))

def put(buf, x, t, g=1.):
    i = int(t*SR); j = min(N, i+len(x)); buf[i:j] += x[:j-i]*g

DRUM = {0:('d',1),2:('t',.8),4:('d',.85),6:('t',.8),7:('k',.45),8:('t',.75)}
b = 0; prev = None
for sec, chords, solo in FORM:
    for bi, bar in enumerate(sec):
        t0 = b*BAR
        # darbuka + def
        for p,(k,v) in DRUM.items():
            put(drm, dum(v) if k=='d' else tek(v), t0+p*E)
        for p in (2,6,8): put(drm, zil(.6), t0+p*E)
        if b % 8 == 7: [put(drm, tek(.6), t0+(6+i/2)*E) for i in range(6)]   # dolgu
        if b % 8 == 7: put(drm, el(1.2), t0+8*E); put(drm, el(1.0), t0+8.5*E)  # alkış
        # bas ve org vuruşları
        ch = CH[chords[bi]]
        root = hz(ch[0][:-1]+'2')
        for p,d in ((0,2),(4,2),(6,3)): put(bass, bas(root*(1.5 if p==4 else 1), d*E*.9), t0+p*E)
        for p in (1,3,5,7): put(acc, org([hz(n) for n in ch], E*.75), t0+p*E)
        # melodi
        tt = t0
        for n,d in bar:
            f = hz(n); g = None
            if d >= 2 and rng.random() < .45: g = f*2**(1/12) if rng.random()<.5 else f*2**(2/12)
            if solo == 'k':
                put(mel, klarnet(f, d*E*.98, prev, g), tt, .55)
            else:
                put(acc, org([f, f*2], d*E*.95), tt, 1.1)
                if d >= 2: put(mel, klarnet(f*2**(-12/12), d*E*.9, None, None), tt, .18)
            prev = f; tt += d*E
        b += 1

mix = .55*mel + .32*acc + .62*drm + .45*bass
# küçük salon yankısı
ir = rng.standard_normal(int(.9*SR)) * np.exp(-np.arange(int(.9*SR))/SR*6)
ir = lp(ir, 4000); ir /= np.abs(ir).sum()**.5 * 6
wet = fftconvolve(mix, ir)[:N]
out = mix + .35*wet
L = bars*BAR                                     # döngü: kuyruğu başa ekle
li = int(L*SR); tail = out[li:]; out = out[:li].copy(); out[:len(tail)] += tail
out = out / np.max(np.abs(out)) * .89
st = np.stack([out, np.roll(out, 220)*.96], 1)  # hafif stereo
import wave
w = wave.open('/home/claude/muzik/pavyon.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st*32767).astype('<i2').tobytes()); w.close()
print('bars', bars, 'sec', round(L,2))
