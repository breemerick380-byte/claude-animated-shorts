# Piano suave e emocional + tapete grave, 70 bpm, 4 acordes (Am F C G) x2, emenda em loop.
import numpy as np, sys, wave
SR=44100; BPM=70; beat=60/BPM; BAR=4*beat
acordes=[[57,60,64],[53,57,60],[48,55,60],[55,59,62]]*2  # Am F C G
DUR=len(acordes)*BAR; N=int(SR*DUR); out=np.zeros(N+SR*6)
def nota(m): return 440*2**((m-69)/12)
def piano(f,dur=4.0,vel=1.0):
    n=int(SR*dur); t=np.arange(n)/SR
    y=sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(1.1+k*0.9)) for k,a in [(1,1),(2,0.45),(3,0.18),(4,0.08)])
    return vel*y*np.minimum(1,t/0.006)
def pad(f,dur):
    n=int(SR*dur); t=np.arange(n)/SR
    env=np.minimum(1,t/1.2)*np.minimum(1,(dur-t)/1.2)
    return env*(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*f*2.003*t))
padrao=[0,1,2,1, 2,1,0,1]
for b,ac in enumerate(acordes):
    t0=b*BAR
    i=int(t0*SR); y=pad(nota(ac[0]-12),BAR+0.8)*0.22; out[i:i+len(y)]+=y
    y=piano(nota(ac[0]-12),5,0.5); out[i:i+len(y)]+=y
    for k,idx in enumerate(padrao):
        m=ac[idx]+12
        y=piano(nota(m),3.5,0.38 if k else 0.5)
        j=int((t0+k*beat/2)*SR); out[j:j+len(y)]+=y
    if b%2==1:  # notinha de melodia
        y=piano(nota(ac[2]+24),4,0.22); j=int((t0+2*beat)*SR); out[j:j+len(y)]+=y
# eco simples
d=int(0.32*SR); 
for _ in range(3): out[d:]+=0.25*out[:-d]
cauda=out[N:].copy(); out=out[:N]; out[:len(cauda)]+=cauda
out=out/np.abs(out).max()*0.7
st=np.stack([out,out],1)
w=wave.open(sys.argv[1],"wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype("<i2").tobytes()); w.close()
print(DUR)
