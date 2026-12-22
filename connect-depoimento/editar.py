"""Depoimento Anderson (Connect Marabá): edição profissional 1080x1920.
uso: python3 connect-depoimento/editar.py palavras.json saida.mp4 [--quadros]"""
import json, subprocess, sys, os
ENT = "brutos/IMG_3438.mov"; TRAB = "connect-depoimento/trab"; os.makedirs(TRAB, exist_ok=True)
PAL = json.load(open(sys.argv[1])); SAIDA = sys.argv[2]
# pedaços (início, fim, zoom) — tira as pausas e o "e é isso"
SEG = [(0.00,3.35,1.00),(3.35,8.05,1.13),(8.05,10.38,1.00),(10.38,15.10,1.13),
       (15.34,18.80,1.00),(20.55,24.90,1.13),(24.90,28.95,1.00)]
FINAL = 2.4   # segundos do cartão final com o logo
CORR = {"Conect":"Connect"}
GRUPOS = [3,4,3,3,3,4,3,2,3,4,3,3,3,4,2,3,3,4,3,2,3,3,3,2]
def novo(t):
    acc = 0
    for a,b,_ in SEG:
        if a <= t <= b+0.02: return acc + min(t,b) - a
        acc += b - a
    return None
DUR_VID = sum(b-a for a,b,_ in SEG); DUR = DUR_VID + FINAL
pal = []
for x in PAL:
    s, e = novo(x["s"]), novo(x["e"])
    if s is None: continue
    p = x["p"].strip(); p = CORR.get(p.strip(",.!?"), p.strip(",.!?")) + p[len(p.rstrip(",.!?")):]
    pal.append([p.upper(), s, e if e is not None else s+0.2])
def ts(t):
    t = max(0,t); return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
VERM = "&H0006E1&"   # vermelho Connect #E10600
ass = ["[Script Info]","ScriptType: v4.00+","PlayResX: 1080","PlayResY: 1920","WrapStyle: 2","",
"[V4+ Styles]","Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: L,Inter Display Black,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,0,0,1,8,4,5,50,50,0,1",
"Style: Caixa,Inter Display Black,74,&H00FFFFFF,&H00FFFFFF,&H0006E1&,&H00000000,0,0,0,0,100,100,0,0,3,18,0,5,40,40,0,1",
"Style: Nome,Inter Display Black,50,&H00FFFFFF,&H00FFFFFF,&H000B0B0D,&H00000000,0,0,0,0,100,100,1,0,3,14,0,4,0,0,0,1",
"Style: Fim,Inter Display Black,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,6,0,5,40,40,0,1",
"","[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
POP = "{\\fscx70\\fscy70\\t(0,90,\\fscx108\\fscy108)\\t(90,160,\\fscx100\\fscy100)}"
# grupos automáticos: até 3 palavras e 17 letras, quebrando na pontuação
blocos = []; cur = []
for w in pal:
    if cur and (len(cur) == 3 or len(" ".join(q for q,_,_ in cur+[w])) > 17): blocos.append(cur); cur = []
    cur.append(w)
    if w[0][-1] in ",.!?": blocos.append(cur); cur = []
if cur: blocos.append(cur)
i = 0
for grp in blocos:
    i += len(grp)
    fim_grp = min(pal[i][1], grp[-1][2]+0.5) if i < len(pal) else grp[-1][2]+0.4
    for k,(p,s,e) in enumerate(grp):
        fim = grp[k+1][1] if k+1 < len(grp) else fim_grp
        txt = " ".join((f"{{\\c{VERM}}}"+q+"{\\c&HFFFFFF&}") if j==k else q for j,(q,_,_) in enumerate(grp))
        anim = POP if k == 0 else ""
        ass.append(f"Dialogue: 0,{ts(s)},{ts(fim)},L,,0,0,0,,{{\\pos(540,1520)}}{anim}{txt}")
# gancho de abertura
ass.append("Dialogue: 2,0:00:00.00,0:00:03.30,Caixa,,0,0,0,,{\\pos(540,330)\\fad(0,200)}"+POP+"COMPROU ONLINE")
ass.append("Dialogue: 2,0:00:00.25,0:00:03.30,Caixa,,0,0,0,,{\\pos(540,440)\\fad(0,200)\\3c&H0B0B0D&}"+POP+"SÓ VEIO ASSINAR!")
# nome do cliente quando ele fala
a, b = novo(15.36), novo(18.75)
ass.append(f"Dialogue: 2,{ts(a)},{ts(b)},Nome,,0,0,0,,{{\\pos(70,1250)\\fad(150,150)\\move(-400,1250,70,1250,0,220)}}ANDERSON  {{\\3c{VERM}}} CLIENTE ")
# cartão final
f0 = DUR_VID
ass.append(f"Dialogue: 3,{ts(f0+0.15)},{ts(DUR)},Fim,,0,0,0,,{{\\pos(540,1290)\\fad(200,0)}}{POP}A Nº 1 EM VENDAS{{\\c{VERM}}} ONLINE")
ass.append(f"Dialogue: 3,{ts(f0+0.45)},{ts(DUR)},Caixa,,0,0,0,,{{\\pos(540,1480)\\fad(200,0)}}{POP}VENHA PRA CÁ!")
open(f"{TRAB}/legenda.ass","w").write("\n".join(ass))

# ---- vídeo
cor = "hflip,eq=contrast=1.06:saturation=1.12:brightness=0.01,unsharp=5:5:0.5"
fc = []; cat = ""
for n,(a,b,z) in enumerate(SEG):
    W, H = int(1080*z)//2*2, int(1920*z)//2*2
    fc.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,scale={W}:{H},crop=1080:1920:({W}-1080)/2:({H}-1920)*0.25,setsar=1,fps=30,{cor}[v{n}]")
    cat += f"[v{n}]"
fc.append(f"{cat}concat=n={len(SEG)}:v=1:a=0[vc]")
fc.append(f"[vc]tpad=stop_mode=clone:stop_duration={FINAL}[vp]")
fc.append(f"[vp]drawbox=x=0:y=0:w=iw:h=ih:color=0x0B0B0D@0.78:t=fill:enable='gte(t,{f0})'[vd]")
fc.append(f"[1:v]scale=760:-1,format=rgba,fade=in:st=0:d=0.35:alpha=1,setpts=PTS+{f0}/TB[logo]")
fc.append(f"[vd][logo]overlay=(W-w)/2:640:enable='gte(t,{f0})'[vl]")
fc.append(f"[vl]ass={TRAB}/legenda.ass,fade=out:st={DUR-0.25}:d=0.25[vo]")
subprocess.run(["ffmpeg","-v","error","-y","-i",ENT,"-loop","1","-t",str(FINAL+0.1),"-i","marca/connect-logo.png",
  "-filter_complex",";".join(fc),"-map","[vo]","-t",str(DUR),"-c:v","libx264","-crf","18","-preset","medium",
  "-pix_fmt","yuv420p",f"{TRAB}/mudo.mp4"],check=True)

# ---- voz: junta os pedaços, limpa e iguala
fa = []; cat = ""
for n,(a,b,_) in enumerate(SEG):
    fa.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.02}:d=0.02[a{n}]")
    cat += f"[a{n}]"
fa.append(f"{cat}concat=n={len(SEG)}:v=0:a=1,highpass=f=80,afftdn=nf=-25,acompressor=threshold=0.1:ratio=3:attack=10:release=150,apad=whole_dur={DUR}[ao]")
subprocess.run(["ffmpeg","-v","error","-y","-i",ENT,"-filter_complex",";".join(fa),"-map","[ao]","-ar","48000","-ac","1",f"{TRAB}/voz.wav"],check=True)
# efeitos sonoros
cortes = []; acc = 0
for a,b,_ in SEG: cortes.append(acc); acc += b-a
sons = [{"arq":"pop.wav","t":0.0,"vol":0.35},{"arq":"pop.wav","t":0.25,"vol":0.3}]
sons += [{"arq":"whoosh.wav","t":max(0,c-0.12),"vol":0.18} for c in cortes[1:]]
sons += [{"arq":"plim.wav","t":novo(26.45),"vol":0.35},{"arq":"impacto.wav","t":f0,"vol":0.55},{"arq":"pop.wav","t":f0+0.45,"vol":0.35}]
json.dump({"duracao":round(DUR,2),"sons":sons},open(f"{TRAB}/sons.json","w"),indent=1)
subprocess.run(["python3","connect-01/mixar_audio.py",f"{TRAB}/voz.wav",f"{TRAB}/sons.json","estilo-texto/public/sfx",f"{TRAB}/audio.wav"],check=True)
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{TRAB}/mudo.mp4","-i",f"{TRAB}/audio.wav","-map","0:v","-map","1:a",
  "-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest",SAIDA],check=True)
print("ok", SAIDA, round(DUR,2))
