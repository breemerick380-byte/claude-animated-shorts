# Música leve tipo violão dedilhado, 12 s, 80 bpm, emenda em loop.
import numpy as np, sys
import wave
SR=44100; DUR=12.0; BPM=80; beat=60/BPM
N=int(SR*DUR); out=np.zeros(N+SR*3)
rng=np.random.default_rng(7)
def pluck(freq, dur=2.5, brilho=0.996):
    n=int(SR*dur); p=int(SR/freq)
    buf=rng.uniform(-1,1,p); y=np.zeros(n)
    for i in range(n):
        y[i]=buf[i%p]
        buf[i%p]=brilho*0.5*(buf[i%p]+buf[(i+1)%p])
    return y
def nota(m): return 440*2**((m-69)/12)
acordes=[[48,55,60,64,67],[45,52,57,60,64],[41,48,53,57,60],[43,50,55,59,62]]  # C Am F G
padrao=[0,2,3,4,3,2,1,2]
cache={}
for b,ac in enumerate(acordes):
    for k,idx in enumerate(padrao):
        t=b*4*beat+k*beat/2
        m=ac[idx]
        if m not in cache: cache[m]=pluck(nota(m))
        y=cache[m]*(0.9 if k==0 else 0.55)
        i=int(t*SR); out[i:i+len(y)]+=y
    # baixo suave
    tb=b*4*beat; f=nota(ac[0]-12); n=int(4*beat*SR)
    tt=np.arange(n)/SR; env=np.minimum(1,tt/0.05)*np.exp(-tt*0.8)
    out[int(tb*SR):int(tb*SR)+n]+=0.35*np.sin(2*np.pi*f*tt)*env
# emenda: o que passou do fim volta pro começo
cauda=out[N:].copy(); out=out[:N]; out[:len(cauda)]+=cauda
out=out/np.abs(out).max()*0.7
st=np.stack([out,out],1)
w=wave.open(sys.argv[1],"wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype("<i2").tobytes()); w.close()
