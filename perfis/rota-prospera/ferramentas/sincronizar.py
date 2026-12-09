"""Gera tempos.json (tempo de cada palavra da tela) a partir do roteiro.json.
Uso: python3 -I sincronizar.py roteiro.json saida.json [palavras_whisper.json]
Sem o arquivo do Whisper, usa tempos de teste (ritmo médio de narração)."""
import json, sys, re, unicodedata, difflib

rot, saida = sys.argv[1], sys.argv[2]
wh = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else None
frases = json.load(open(rot))["frases"]

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)

# lista de tokens: (frase, idx_tela, texto_tela, palavras_faladas)
toks = []
for fi, f in enumerate(frases):
    for ti, tok in enumerate(f["t"].split(" ")):
        tela, _, fala = tok.partition("|")
        fala = (fala or tela).replace("_", " ")
        toks.append((fi, ti, tela.replace("_", " "), [w for w in fala.split() if norm(w)]))
falado = [(k, norm(w)) for k, t in enumerate(toks) for w in t[3]]

if wh is None:  # tempos de teste
    t = 0.4; tempos = []
    for k, w in falado:
        dur = 0.13 + 0.045 * len(w)
        tempos.append((t, t + dur)); t += dur + 0.04
        tela = toks[k][2]
        if tela[-1:] in ".?!…:" and w == norm(toks[k][3][-1]):
            t += 0.45 if tela[-1] != ":" else 0.2
    fim = t + 1.5
else:
    wnorm = [norm(w["w"]) for w in wh["palavras"]]
    sm = difflib.SequenceMatcher(None, [w for _, w in falado], wnorm, autojunk=False)
    mapa = {}
    for a, b, n in sm.get_matching_blocks():
        for i in range(n): mapa[a + i] = b + i
    tempos = [None] * len(falado)
    for i, j in mapa.items():
        tempos[i] = (wh["palavras"][j]["s"], wh["palavras"][j]["e"])
    # preenche os que o Whisper ouviu diferente, entre vizinhos conhecidos
    i = 0
    while i < len(tempos):
        if tempos[i] is None:
            j = i
            while j < len(tempos) and tempos[j] is None: j += 1
            a = tempos[i - 1][1] if i > 0 else 0.0
            b = tempos[j][0] if j < len(tempos) else a + 0.4 * (j - i)
            passo = (b - a) / (j - i)
            for k in range(i, j): tempos[k] = (a + passo * (k - i), a + passo * (k - i + 1))
            i = j
        else: i += 1
    print("palavras casadas:", len(mapa), "de", len(falado))
    fim = wh["duracao"] + 0.8

saida_frases = [{"cena": f["cena"], "palavras": []} for f in frases]
for k, t in enumerate(toks):
    idx = [i for i, (kk, _) in enumerate(falado) if kk == k]
    s = tempos[idx[0]][0] if idx else None
    e = tempos[idx[-1]][1] if idx else None
    saida_frases[t[0]]["palavras"].append({"w": t[2], "n": norm(t[2]), "s": s, "e": e})
for f in saida_frases:  # tokens sem fala (pontuação solta) herdam o vizinho
    for i, p in enumerate(f["palavras"]):
        if p["s"] is None:
            q = f["palavras"][i - 1] if i else f["palavras"][i + 1]
            p["s"], p["e"] = q["e"], q["e"]
json.dump({"duracao": round(fim, 2), "frases": saida_frases}, open(saida, "w"), ensure_ascii=False, indent=0)
print("duração", round(fim, 2))
