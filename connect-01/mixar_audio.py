"""Mistura final do áudio: voz limpa na frente, música que abaixa quando há voz, efeitos altos."""
import json, subprocess, sys
voz, sons_json, sfx_dir, saida = sys.argv[1:5]
d = json.load(open(sons_json)); dur = d["duracao"]
# quanto cada efeito é aumentado (além do volume da lista)
REFORCO = {"whoosh.wav": 4.2, "pop.wav": 2.8, "plim.wav": 2.8, "carimbo.wav": 2.4,
           "impacto.wav": 2.2, "risco.wav": 4.0, "tiquetaque.wav": 2.4}
musica = sys.argv[5] if len(sys.argv) > 5 else f"{sfx_dir}/musica.wav"
ent = ["-i", voz, "-stream_loop", "-1", "-i", musica]
fc = [f"[0:a]aresample=48000,aformat=channel_layouts=mono,apad=whole_dur={dur}[voz]",
      "[voz]asplit=2[vozmix][vozchave]",
      f"[1:a]aresample=48000,aformat=channel_layouts=mono,atrim=0:{dur},volume=0.42,"
      f"afade=t=out:st={dur-1.2}:d=1.2[mus0]",
      "[mus0][vozchave]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350:makeup=1[mus]"]
rotulos = ["[vozmix]", "[mus]"]
for i, s in enumerate(d["sons"]):
    ent += ["-i", f"{sfx_dir}/{s['arq']}"]
    k = i + 2; ms = int(max(0, s["t"]) * 1000)
    vol = s["vol"] * REFORCO.get(s["arq"], 2.0)
    corte = f"atrim=0:{s['dur']}," if s.get("dur") else ""
    fc.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=mono,{corte}volume={vol:.2f},adelay={ms}[e{i}]")
    rotulos.append(f"[e{i}]")
fc.append("".join(rotulos) + f"amix=inputs={len(rotulos)}:normalize=0:duration=first,"
          "alimiter=limit=0.89:attack=3:release=60,loudnorm=I=-14:TP=-1.2:LRA=11,"
          "aformat=channel_layouts=stereo[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *ent, "-filter_complex", ";".join(fc),
                "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", "-t", str(dur), saida], check=True)
print("ok", saida)
