"""Gera música de fundo e efeitos sonoros simples (sintetizados, sem direitos autorais)."""
import numpy as np, wave, sys, os
SR = 44100
out = sys.argv[1]
rng = np.random.default_rng(7)

def salvar(nome, x):
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(out, nome), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.2):
    e = np.ones(n); ia = max(1, int(a * SR)); e[:ia] = np.linspace(0, 1, ia)
    return e * np.exp(-np.arange(n) / (r * SR))
def lowpass(x, alpha):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += alpha * (v - acc); y[i] = acc
    return y

# --- efeitos ---
d = 0.45; n = int(SR * d); ruido = rng.standard_normal(n)
corte = np.linspace(0.02, 0.35, n) ** 1.5
whoosh = np.zeros(n); acc = 0.0
for i in range(n): acc += corte[i] * (ruido[i] - acc); whoosh[i] = acc
whoosh *= np.sin(np.linspace(0, np.pi, n)) ** 2
salvar("whoosh.wav", whoosh / np.abs(whoosh).max() * 0.6)

tt = t(0.5); f = 120 * np.exp(-tt * 9) + 45
kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.001, 0.18)
clap = lowpass(rng.standard_normal(len(tt)), 0.5) * env(len(tt), 0.001, 0.05)
salvar("carimbo.wav", (kick * 0.9 + clap * 0.5) / 1.2)
salvar("impacto.wav", (kick + lowpass(rng.standard_normal(len(tt)), 0.15) * env(len(tt), 0.001, 0.25) * 0.6) / 1.3)

tt = t(0.6)
plim = (np.sin(2*np.pi*1568*tt) + 0.5*np.sin(2*np.pi*2349*tt) + 0.25*np.sin(2*np.pi*3136*tt)) * env(len(tt), 0.002, 0.15)
salvar("plim.wav", plim / np.abs(plim).max() * 0.55)

tt = t(0.12); fp = 300 + 900 * (1 - np.exp(-tt * 40))
pop = np.sin(2*np.pi*np.cumsum(fp)/SR) * env(len(tt), 0.001, 0.03)
salvar("pop.wav", pop * 0.6)

tt = t(0.35); risco = lowpass(rng.standard_normal(len(tt)), 0.6) * np.sin(np.linspace(0, np.pi, len(tt)))
risco *= (0.6 + 0.4 * np.sin(2*np.pi*35*tt))
salvar("risco.wav", risco / np.abs(risco).max() * 0.45)

tt = t(0.05); tick = lowpass(rng.standard_normal(len(tt)), 0.9) * env(len(tt), 0.0005, 0.008)
seq = np.zeros(int(SR * 4))
for k in range(8):
    i = int(k * 0.5 * SR); seg = tick * (1.0 if k % 2 == 0 else 0.6)
    seq[i:i+len(seg)] += seg
salvar("tiquetaque.wav", seq / np.abs(seq).max() * 0.5)

# --- música (120 bpm, lá menor: Am F C G) ---
bpm = 120; beat = 60 / bpm; total = 72.0
N = int(SR * total); mus = np.zeros(N)
def add(sig, at):
    i = int(at * SR); j = min(N, i + len(sig))
    if i < N: mus[i:j] += sig[: j - i]
tk = t(0.35); fk = 110 * np.exp(-tk * 14) + 42
k_ = np.sin(2*np.pi*np.cumsum(fk)/SR) * env(len(tk), 0.001, 0.12)
th = t(0.08); h_ = lowpass(rng.standard_normal(len(th)), 0.95) * env(len(th), 0.0005, 0.015)
h_ = h_ - lowpass(h_, 0.3)
acordes = [(220.0, [220.0, 261.63, 329.63]), (174.61, [174.61, 220.0, 261.63]),
           (130.81, [261.63, 329.63, 392.0]), (196.0, [196.0, 246.94, 293.66])]
nb = int(total / beat)
for b in range(nb):
    at = b * beat
    add(k_ * 0.9, at)
    add(h_ * 0.35, at + beat / 2)
    raiz, notas = acordes[(b // 4) % 4]
    tb = t(beat * 0.9)
    baixo = np.sign(np.sin(2*np.pi*(raiz/2)*tb)) * env(len(tb), 0.005, 0.18)
    add(lowpass(baixo, 0.08) * 0.5, at + (beat / 2 if b % 2 else 0))
    if b % 2 == 0:
        ts = t(0.25)
        stab = sum(np.sin(2*np.pi*f*ts) + 0.3*np.sin(4*np.pi*f*ts) for f in notas) * env(len(ts), 0.003, 0.07)
        add(stab * 0.12, at + beat / 2)
mus[-int(SR*2):] *= np.linspace(1, 0, int(SR*2))
salvar("musica.wav", mus / np.abs(mus).max() * 0.8)
print("ok")
