# Musiquinha infantil de festa: 120 bpm, C G Am F, baixo saltitante, palmas, chimbal e melodia de "sininho".
import numpy as np, sys, wave
SR=44100; BPM=120; beat=60/BPM; BAR=4*beat
acordes=[[60,64,67],[55,59,62],[57,60,64],[53,57,60]]*4  # C G Am F (16 compassos = 32 s)
DUR=len(acordes)*BAR; N=int(SR*DUR); out=np.zeros(N+SR*2)
def nota(m): return 440*2**((m-69)/12)
def env(n,a=0.005,d=0.25):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def sino(f,dur=0.5,vel=1.0):
    n=int(SR*dur); t=np.arange(n)/SR
    return vel*env(n,0.003,0.18)*(np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*f*3*t)+0.15*np.sin(2*np.pi*f*4.2*t))
def baixo(f,dur=0.24):
    n=int(SR*dur); t=np.arange(n)/SR
    return env(n,0.004,0.12)*np.tanh(2*np.sin(2*np.pi*f*t))
def acorde(ms,dur):
    n=int(SR*dur); t=np.arange(n)/SR
    y=sum(np.sign(np.sin(2*np.pi*nota(m)*t))*0.5+np.sin(2*np.pi*nota(m)*t) for m in ms)
    return env(n,0.004,0.09)*y
rng=np.random.default_rng(3)
def ruido(dur,d):
    n=int(SR*dur); return env(n,0.001,d)*rng.uniform(-1,1,n)
def bumbo():
    n=int(SR*0.3); t=np.arange(n)/SR; f=110*np.exp(-t*18)+45
    return np.exp(-t*9)*np.sin(2*np.pi*np.cumsum(f)/SR)
def pos(t): return int(t*SR)
def add(y,t,v=1.0):
    i=pos(t); out[i:i+len(y)]+=v*y
mel=[[72,76,79,76],[74,71,67,71],[72,76,72,69],[77,76,74,72]]
for b,ac in enumerate(acordes):
    t0=b*BAR
    for k in range(4):
        add(bumbo(),t0+k*beat,0.9)
        add(baixo(nota(ac[0]-24 + (7 if k%2 else 0))),t0+k*beat,0.55)
        add(baixo(nota(ac[0]-12)),t0+k*beat+beat/2,0.35)
        add(acorde(ac,0.18),t0+k*beat+beat/2,0.06)
        if k in (1,3): add(ruido(0.18,0.05),t0+k*beat,0.35)
        for h in range(2): add(ruido(0.05,0.012),t0+k*beat+h*beat/2,0.12)
    if b>=2:
        ms=mel[b%4]
        for k,m in enumerate(ms):
            add(sino(nota(m),0.6,0.32),t0+k*beat)
            if b%2: add(sino(nota(m+12),0.3,0.1),t0+k*beat+beat/2)
out=out[:N]; out=out/np.abs(out).max()*0.8
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print('ok',DUR)
