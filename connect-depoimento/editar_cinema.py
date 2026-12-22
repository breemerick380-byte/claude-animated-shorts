"""Depoimento Anderson, versão "cinema" (estilo da referência 6, em tela cheia).
uso: python3 connect-depoimento/editar_cinema.py palavras.json saida.mp4"""
import json, subprocess, sys, os
ENT = "brutos/IMG_3438.mov"; TRAB = "connect-depoimento/trab-cinema"; os.makedirs(TRAB, exist_ok=True)
PAL = json.load(open(sys.argv[1])); SAIDA = sys.argv[2]
# pedaços (início, fim, zoom inicial, tranco)
SEG = [(0.00,3.35,1.00,0),(3.35,8.05,1.16,1),(8.05,10.38,1.00,0),(10.38,15.10,1.18,1),
       (15.34,18.80,1.06,0),(20.55,24.90,1.20,1),(24.90,28.95,1.05,0)]
FINAL = 2.4
CORR = {"Conect":"Connect"}
def novo(t):
    acc = 0
    for a,b,*_ in SEG:
        if a <= t <= b+0.02: return acc + min(t,b) - a
        acc += b - a
    return None
CORTES = []; acc = 0
for a,b,*_ in SEG: CORTES.append(acc); acc += b-a
DUR_VID = acc; DUR = DUR_VID + FINAL; f0 = DUR_VID
# palavras de impacto: (início original, fim original, texto) — escondem a legenda normal nesse trecho
IMPACTO = [(20.55,21.55,"100%\\NONLINE"),(26.16,28.05,"Nº 1\\NEM VENDAS")]
def escondida(t_orig): return any(a <= t_orig <= b for a,b,_ in IMPACTO)
pal = []
for x in PAL:
    if escondida(x["s"]): continue
    s, e = novo(x["s"]), novo(x["e"])
    if s is None or e is None: continue   # palavra cortada no meio fica de fora
    p = x["p"].strip(); base = p.strip(",.!?"); p = CORR.get(base, base)
    pal.append([p.upper(), s, e if e is not None else s+0.2])
def ts(t): t = max(0,t); return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
AMAR = "&H00D4FF&"; VERM = "&H0006E1&"
ass = ["[Script Info]","ScriptType: v4.00+","PlayResX: 1080","PlayResY: 1920","WrapStyle: 2","",
"[V4+ Styles]","Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: L,Inter Display ExtraBold,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,3,5,5,50,50,0,1",
"Style: Imp,Inter Display Black,190,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,1,0,0,100,100,-2,0,1,0,0,5,30,30,0,1",
"Style: Seta,Inter Display Black,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,3,4,5,0,0,0,1",
"Style: Fim,Inter Display Black,80,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,1,0,1,0,0,5,40,40,0,1",
"","[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
# legenda: 1 a 2 palavras, entrando com leve subida
blocos = []; cur = []
for w in pal:
    if cur and (len(cur) == 2 or len(" ".join(q for q,_,_ in cur+[w])) > 13 or w[1]-cur[-1][2] > 0.35): blocos.append(cur); cur = []
    cur.append(w)
if cur: blocos.append(cur)
for n,grp in enumerate(blocos):
    prox = blocos[n+1][0][1] if n+1 < len(blocos) else grp[-1][2]+0.4
    fim_grp = min(prox, grp[-1][2]+0.45)
    for k,(p,s,e) in enumerate(grp):
        fim = grp[k+1][1] if k+1 < len(grp) else fim_grp
        fim = min(fim, e+0.6)
        for ia,_,_ in IMPACTO:
            ini = novo(ia)
            if s < ini < fim: fim = ini
        txt = " ".join((f"{{\\c{AMAR}}}"+q+"{\\c&HFFFFFF&}") if j==k else q for j,(q,_,_) in enumerate(grp))
        anim = "{\\fad(60,0)\\move(540,1625,540,1600,0,120)}" if k == 0 else "{\\pos(540,1600)}"
        ass.append(f"Dialogue: 0,{ts(s)},{ts(fim)},L,,0,0,0,,{anim}{txt}")
# gancho (estilo cinema: texto solto com sombra, sem caixa)
ass.append("Dialogue: 2,0:00:00.00,0:00:03.30,Seta,,0,0,0,,{\\pos(540,300)\\fad(0,250)\\fscx80\\fscy80\\t(0,150,\\fscx100\\fscy100)\\shad6}COMPROU {\\c"+AMAR+"}ONLINE")
ass.append("Dialogue: 2,0:00:00.35,0:00:03.30,Seta,,0,0,0,,{\\pos(540,385)\\fad(0,250)\\fscx80\\fscy80\\t(0,150,\\fscx100\\fscy100)\\shad6}SÓ VEIO ASSINAR")
# palavras de impacto gigantes, com tremidinha
for a,b,t in IMPACTO:
    s, e = novo(a), novo(b)
    ass.append(f"Dialogue: 3,{ts(s)},{ts(e)},Imp,,0,0,0,,{{\\pos(540,1180)\\fscx130\\fscy130\\t(0,110,\\fscx100\\fscy100)\\blur1\\3c{VERM}\\bord0\\shad0\\4c&H000000&\\fad(0,120)}}{t}")
    ass.append(f"Dialogue: 2,{ts(s)},{ts(e)},Imp,,0,0,0,,{{\\pos(552,1192)\\fscx130\\fscy130\\t(0,110,\\fscx100\\fscy100)\\1c{VERM}\\alpha&H30&\\blur6\\fad(0,120)}}{t}")
# seta curva apontando o celular
a, b = novo(9.25), novo(10.40)
ass.append(f"Dialogue: 2,{ts(a)},{ts(b)},Seta,,0,0,0,,{{\\pos(400,1360)\\fad(80,100)}}O NOVO {{\\c{AMAR}}}MOTO G06")
ass.append(f"Dialogue: 2,{ts(a+0.08)},{ts(b)},Seta,,0,0,0,,{{\\an7\\pos(0,0)\\bord0\\shad0\\1c&HFFFFFF&\\fad(80,100)\\clip(0,0,0,1920)\\t(0,250,\\clip(0,0,1080,1920))\\p1}}m 600 1318 b 660 1230 720 1200 790 1188 l 791 1198 b 724 1210 666 1240 610 1324 l 600 1318 m 790 1188 l 760 1168 l 766 1160 l 806 1192 l 770 1222 l 764 1214 l 790 1188{{\\p0}}")
# nome do cliente (discreto, estilo cinema)
a, b = novo(15.36), novo(18.75)
ass.append(f"Dialogue: 2,{ts(a)},{ts(b)},Seta,,0,0,0,,{{\\an4\\pos(70,1420)\\fad(200,200)\\fs44}}ANDERSON {{\\c{AMAR}}}• CLIENTE")
# cartão final
ass.append(f"Dialogue: 3,{ts(f0+0.15)},{ts(DUR)},Fim,,0,0,0,,{{\\pos(540,1290)\\fad(250,0)\\blur0.5}}A Nº 1 EM VENDAS {{\\c{AMAR}}}ONLINE")
ass.append(f"Dialogue: 3,{ts(f0+0.5)},{ts(DUR)},Fim,,0,0,0,,{{\\pos(540,1420)\\fad(250,0)\\fs62\\c&HB4B4B4&}}VENHA PRA CÁ")
open(f"{TRAB}/legenda.ass","w").write("\n".join(ass))

# ---- vídeo: cor de cinema + zoom que vai entrando + tranco nos cortes
cor = ("eq=contrast=1.16:saturation=0.92:gamma=0.93:brightness=-0.035,"
       "colorbalance=rs=-0.05:gs=0.01:bs=0.07:rh=0.06:gh=0.02:bh=-0.05,"
       "curves=all='0/0.03 0.25/0.2 0.75/0.8 1/0.96',vignette=PI/4.2,unsharp=5:5:0.45")
fc = []; cat = ""
for n,(a,b,z,tranco) in enumerate(SEG):
    sh = "+if(lt(on,7),18*sin(on*2.6)*(1-on/7),0)" if tranco else ""
    fc.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,hflip,scale=1080:1920,fps=30,"
              f"zoompan=z='{z}+0.0011*on':x='iw/2-iw/zoom/2{sh}':y='(ih-ih/zoom)*0.28':d=1:s=1080x1920:fps=30,setsar=1,{cor}[v{n}]")
    cat += f"[v{n}]"
fc.append(f"{cat}concat=n={len(SEG)}:v=1:a=0[vc]")
fc.append(f"[vc]tpad=stop_mode=clone:stop_duration={FINAL}[vp]")
# flashes de luz quente nos cortes 1, 3 e 5 + escurecido no final
flash_ts = [CORTES[1], CORTES[3], CORTES[5]]
fc.append(f"color=c=0xFF8A2A:s=1080x1920:d={DUR}:r=30,format=rgba[cf]")
al = "+".join(f"if(between(T,{t-0.06:.2f},{t+0.22:.2f}),0.85*(1-abs(T-{t+0.02:.2f})/0.22),0)" for t in flash_ts)
fc.append(f"[cf]geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*max(0,min(1,{al}))'[fl]")
fc.append("[vp][fl]overlay=0:0:format=auto[vf]")
fc.append(f"[vf]drawbox=x=0:y=0:w=iw:h=ih:color=0x050506@0.86:t=fill:enable='gte(t,{f0})'[vd]")
fc.append(f"[1:v]scale=760:-1,format=rgba,fade=in:st=0:d=0.4:alpha=1,setpts=PTS+{f0}/TB[logo]")
fc.append(f"[vd][logo]overlay=(W-w)/2:640:enable='gte(t,{f0})'[vl]")
fc.append(f"[vl]ass={TRAB}/legenda.ass,fade=in:st=0:d=0.2,fade=out:st={DUR-0.3}:d=0.3[vo]")
subprocess.run(["ffmpeg","-v","error","-y","-i",ENT,"-loop","1","-t",str(FINAL+0.1),"-i","marca/connect-logo.png",
  "-filter_complex",";".join(fc),"-map","[vo]","-t",str(DUR),"-c:v","libx264","-crf","18","-preset","medium",
  "-pix_fmt","yuv420p",f"{TRAB}/mudo.mp4"],check=True)

# ---- voz
fa = []; cat = ""
for n,(a,b,*_) in enumerate(SEG):
    fa.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.02}:d=0.02[a{n}]")
    cat += f"[a{n}]"
fa.append(f"{cat}concat=n={len(SEG)}:v=0:a=1,highpass=f=80,afftdn=nf=-25,acompressor=threshold=0.1:ratio=3:attack=10:release=150,apad=whole_dur={DUR}[ao]")
subprocess.run(["ffmpeg","-v","error","-y","-i",ENT,"-filter_complex",";".join(fa),"-map","[ao]","-ar","48000","-ac","1",f"{TRAB}/voz.wav"],check=True)
sons = [{"arq":"whoosh.wav","t":0.0,"vol":0.25}]
sons += [{"arq":"whoosh.wav","t":max(0,c-0.15),"vol":0.3} for c in flash_ts]
sons += [{"arq":"impacto.wav","t":novo(a),"vol":0.6} for a,_,_ in IMPACTO]
sons += [{"arq":"pop.wav","t":novo(9.25),"vol":0.3},{"arq":"impacto.wav","t":f0,"vol":0.7}]
json.dump({"duracao":round(DUR,2),"sons":sons},open(f"{TRAB}/sons.json","w"),indent=1)
subprocess.run(["python3","connect-01/mixar_audio.py",f"{TRAB}/voz.wav",f"{TRAB}/sons.json","estilo-texto/public/sfx",f"{TRAB}/audio.wav"],check=True)
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{TRAB}/mudo.mp4","-i",f"{TRAB}/audio.wav","-map","0:v","-map","1:a",
  "-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest",SAIDA],check=True)
print("ok", SAIDA, round(DUR,2))
