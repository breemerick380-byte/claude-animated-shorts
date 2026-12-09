# Trilha eletrônica suave (pad + batida leve), estilo "reflexivo", em loop. Uso: python3 gerar_musica_tech.py saida.wav [segundos]
import numpy as np, sys, wave
SR=44100; DUR=float(sys.argv[2]) if len(sys.argv)>2 else 32.0
BPM=90; beat=60/BPM; bar=4*beat
N=int(SR*DUR); out=np.zeros(N)
rng=np.random.default_rng(3)
def nota(m): return 440*2**((m-69)/12)
def lp(x,a):
    y=np.empty_like(x); s=0.0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
acordes=[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,66]]  # Am7 Fmaj7 Cmaj7 G
# pad: 2 compassos por acorde, gerado 1 vez por acorde e repetido
seg=int(2*bar*SR); tt=np.arange(seg)/SR
pads=[]
for ac in acordes:
    x=np.zeros(seg)
    for m in ac:
        for det in (-0.08,0.08):
            f=nota(m)*2**(det/12); x+=2*((tt*f)%1)-1
    env=np.minimum(1,tt/0.6)*np.minimum(1,(seg/SR-tt)/0.6)
    pads.append(lp(x,0.035)*env/len(ac))
ciclo=np.concatenate(pads)
reps=int(np.ceil(N/len(ciclo)))
out+=np.tile(ciclo,reps)[:N]*0.5
# baixo
for k in range(int(DUR/bar)+1):
    ac=acordes[(k//2)%4]; f=nota(ac[0]-24); n=int(bar*SR); t=np.arange(n)/SR
    y=np.sin(2*np.pi*f*t)*np.exp(-t*1.2)*0.5; i=int(k*bar*SR)
    out[i:i+n]+=y[:max(0,min(n,N-i))]
# batida leve
kick_t=np.arange(int(0.25*SR))/SR
kick=np.sin(2*np.pi*(50+80*np.exp(-kick_t*30))*kick_t)*np.exp(-kick_t*14)
hat=lp(rng.uniform(-1,1,int(0.05*SR)),0.9); hat=(rng.uniform(-1,1,int(0.05*SR))-hat)*np.exp(-np.arange(int(0.05*SR))/SR*90)
for b in range(int(DUR/beat)+1):
    i=int(b*beat*SR)
    if b%2==0 and i<N: out[i:i+len(kick)]+=kick[:N-i]*0.55
    j=int((b+0.5)*beat*SR)
    if j<N: out[j:j+len(hat)]+=hat[:N-j]*0.12
out=out/np.abs(out).max()*0.7
st=np.stack([out,out],1)
w=wave.open(sys.argv[1],"wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st*32767).astype("<i2").tobytes()); w.close()
