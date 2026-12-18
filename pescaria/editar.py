# Edita o vídeo de pescaria: corta pausas, legenda palavra por palavra, 1080x1920.
import json, subprocess, sys
ENT = "brutos/pescaria-IMG_7129.mp4"
TRAB = "pescaria/trab"; subprocess.run(["mkdir","-p",TRAB])
PAL = json.load(open(sys.argv[1]))
SEG = [(0.5,4.15),(5.55,7.6),(8.45,9.5),(10.4,11.85),(13.3,20.15)]
# correções de texto (o que o Whisper ouviu errado)
CORR = {"pescareira":"pescaria", "para":"pra", "Barrella.":"Barrela.", "Barrella":"Barrela", "Menor":"Menor,"}
GRUPOS = [2,2,2,3,3,3,2,3,3,2,2,3,4,3,4]  # palavras por legenda
def novo(t):
    acc=0
    for a,b in SEG:
        if a<=t<=b: return acc+(t-a)
        acc+=b-a
    return None
pal=[]
for x in PAL:
    s=novo(x["s"]); e=novo(x["e"])
    if s is None: continue
    p=x["p"].strip(); p=CORR.get(p,p)
    pal.append([p.upper(),s,e])
def ts(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"
ass=["[Script Info]","ScriptType: v4.00+","PlayResX: 1080","PlayResY: 1920","",
"[V4+ Styles]","Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: L,Inter Display Black,96,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1",
"Style: T,Inter Display Black,80,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,3,0,0,8,60,60,190,1",
"","[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
i=0
for g in GRUPOS:
    grp=pal[i:i+g]; i+=g
    if not grp: break
    fim_grp = pal[i][1] if i<len(pal) else grp[-1][2]+0.6
    for k,(p,s,e) in enumerate(grp):
        fim = grp[k+1][1] if k+1<len(grp) else fim_grp
        txt=" ".join(("{\\c&H00D7FF&}"+q+"{\\c&HFFFFFF&}") if j==k else q for j,(q,_,_) in enumerate(grp))
        ass.append(f"Dialogue: 0,{ts(s)},{ts(fim)},L,,0,0,0,,{{\\pos(540,1380)}}{txt}")
# título de abertura (gancho)
ass.append("Dialogue: 1,0:00:00.00,0:00:03.60,T,,0,0,0,,{\\3c&H000000&\\1c&H000000&}{\\bord22\\3c&H00D7FF&\\1c&H000000&}PESCARIA DE HOJE")
open(f"{TRAB}/legenda.ass","w").write("\n".join(ass))
filt=[]; cat=""
for n,(a,b) in enumerate(SEG):
    filt.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30[v{n}];"
                f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={b-a-0.03}:d=0.03[a{n}];")
    cat+=f"[v{n}][a{n}]"
fc="".join(filt)+f"{cat}concat=n={len(SEG)}:v=1:a=1[vc][ac];[vc]ass={TRAB}/legenda.ass[vo];[ac]loudnorm=I=-14:TP=-1.5:LRA=11[ao]"
out=sys.argv[2]
subprocess.run(["ffmpeg","-v","error","-y","-i",ENT,"-filter_complex",fc,"-map","[vo]","-map","[ao]",
  "-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",out],check=True)
print("ok", out)
