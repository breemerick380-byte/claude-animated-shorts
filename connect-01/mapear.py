import json, sys, unicodedata, re, subprocess
ws = json.load(open(sys.argv[1])); audio = sys.argv[2]
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii","ignore").decode())
W = [norm(w["w"]) for w in ws]
ancoras = [("g1","quantas"),("g2","por causa"),("g3","to negativado|estou negativado"),("d1","imagina|imagine"),
 ("d2","o cliente entra"),("d3","e na hora"),("d4","pronto|entao venda"),("p1","no whatsapp"),("p2","o cliente pergunta"),
 ("p3","o carlos"),("p4","e o cliente compra"),("v1","ate que"),("v2","o problema"),("v3","foi a forma"),
 ("s1","ele comecou"),("s2","passou"),("s3","e colocou"),("r1","agora"),("r2","o carlos responde"),("c1","quer fazer"),("c2","comenta")]
pos = 0; ini = []
for fid, alts in ancoras:
    achou = None
    for alt in alts.split("|"):
        toks = alt.split()
        for i in range(pos, len(W) - len(toks) + 1):
            if W[i:i+len(toks)] == toks: achou = i; break
        if achou is not None: break
    assert achou is not None, fid
    ini.append((fid, achou)); pos = achou + 1
dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",audio]))
fr = []
for k, (fid, i) in enumerate(ini):
    j = ini[k+1][1] - 1 if k + 1 < len(ini) else len(ws) - 1
    fr.append({"id": fid, "inicio": ws[i]["s"], "fim": ws[j]["e"]})
    print(fid, ws[i]["s"], ws[j]["e"], " ".join(w["w"] for w in ws[i:j+1]))
json.dump({"duracao": round(dur + 0.8, 2), "frases": fr}, open(sys.argv[3], "w"), indent=1)
