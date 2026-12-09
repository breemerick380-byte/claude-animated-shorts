import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/inter/900-italic.css";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import TEMPOS from "./tempos.json";
import PALAVRAS from "./palavras.json";

// ================= MARCA =================
const C = {
  vermelho: "#E10600",
  preto: "#0B0B0D",
  branco: "#F5F5F5",
  cinza: "#1A1A1E",
};
const FONTE = "Inter, sans-serif";
const RODAPE = "História ilustrativa · connectcursos.com.br";
export const AUDIO = "connect01-voz-real.wav";
const FPS = 30;

// ================= SINCRONIA COM A FALA =================
// Cada palavra da tela aparece quando a mesma palavra é falada.
type Pal = { w: string; s: number; e: number };
const FALA = PALAVRAS as Pal[];
const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
// Palavras da tela que o reconhecimento de voz escreve diferente
const SINONIMOS: Record<string, string[]> = {
  pra: ["para"],
  to: ["estou"],
  celular: ["selar"],
  demora: ["tem", "mole", "mora", "moda"],
  "24h": ["24"],
  ia: ["inteligencia"],
};
function distancia(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function parecido(tela: string, falada: string) {
  if (!tela || !falada) return false;
  if (tela === falada) return true;
  if (SINONIMOS[tela]?.includes(falada)) return true;
  if (tela.length >= 4 && falada.length >= 4) return 1 - distancia(tela, falada) / Math.max(tela.length, falada.length) >= 0.7;
  return false;
}
/** Segundo (absoluto) em que cada palavra da tela é falada, dentro de [ini, fim). */
function temposDasPalavras(tokens: string[], ini: number, fim: number): number[] {
  const cand = FALA.filter((p) => p.s >= ini - 0.15 && p.s < fim);
  let j = 0;
  const brutos = tokens.map((tok) => {
    const n = norm(tok);
    for (let k = j; k < Math.min(cand.length, j + 6); k++) {
      if (parecido(n, norm(cand[k].w))) {
        j = k + 1;
        return cand[k].s;
      }
    }
    return null;
  });
  let ultimo = ini;
  return brutos.map((t) => {
    const v = t ?? ultimo + 0.12;
    ultimo = v;
    return v;
  });
}
/** Segundo em que um trecho começa a ser falado (primeira palavra encontrada). */
function quandoFala(trecho: string, ini: number, fim: number): number {
  const toks = trecho.split(" ").filter(Boolean);
  const cand = FALA.filter((p) => p.s >= ini - 0.15 && p.s < fim);
  for (let k = 0; k < cand.length; k++) {
    if (toks.every((t, i) => cand[k + i] && parecido(norm(t), norm(cand[k + i].w)))) return cand[k].s;
  }
  for (const p of cand) if (parecido(norm(toks[0]), norm(p.w))) return p.s;
  return ini;
}

// ================= ROTEIRO NA TELA =================
// h: título ("*palavra*" = destaque, "/" = quebra de linha, "=" = mantém o anterior)
// v: desenho da parte de baixo ("=" = mantém o anterior). "quando" = palavra falada que dispara a animação.
type Visual =
  | { tipo: "carimbo"; texto: string }
  | { tipo: "celular"; coracaoQuando?: string }
  | { tipo: "balao"; texto: string; lado: "esq" | "dir"; quando: string }
  | { tipo: "preco"; valor: string; riscoQuando: string }
  | { tipo: "relogio" }
  | { tipo: "lista"; itens: { quando: string; titulo: string; sub: string }[] }
  | { tipo: "conversa"; msgs: { quando: string; texto: string; lado: "esq" | "dir" }[] }
  | { tipo: "comenta" };

type Frase = { id: string; h?: string; v?: Visual | "=" };

const FRASES: Frase[] = [
  { id: "g1", h: "QUANTAS VENDAS/VOCÊ *PERDEU*/ESSA SEMANA" },
  { id: "g2", h: "POR CAUSA DE/*UMA FRASE*" },
  { id: "g3", h: "", v: { tipo: "carimbo", texto: "TÔ/NEGATIVADO" } },
  { id: "d1", h: "IMAGINA O *CARLOS*/ELE TEM UMA/LOJA DE *CELULAR*", v: { tipo: "celular" } },
  { id: "d2", h: "O CLIENTE ENTRA,/ESCOLHE O APARELHO/E SE *APAIXONA*", v: { tipo: "celular", coracaoQuando: "apaixona" } },
  { id: "d3", h: "E NA HORA/DE *PAGAR*...", v: { tipo: "balao", texto: "tô com o nome sujo...", lado: "esq", quando: "estou com o nome" } },
  { id: "d4", h: "ENTÃO, VENDA/*PERDIDA*", v: { tipo: "preco", valor: "R$ 1.799", riscoQuando: "perdida" } },
  { id: "p1", h: "NO WHATSAPP,/*PIOR AINDA*" },
  { id: "p2", h: "O CLIENTE/PERGUNTA...", v: { tipo: "balao", texto: "quanto custa?", lado: "esq", quando: "quanto custa" } },
  { id: "p3", h: "O CARLOS *DEMORA*/PRA RESPONDER", v: { tipo: "relogio" } },
  { id: "p4", h: "E O CLIENTE COMPRA/NO *CONCORRENTE*", v: { tipo: "balao", texto: "deixa, já comprei em outro lugar", lado: "esq", quando: "compra" } },
  { id: "v1", h: "ATÉ QUE ELE/*ENTENDEU*" },
  { id: "v2", h: "O PROBLEMA/NUNCA FOI/O *PRODUTO*" },
  { id: "v3", h: "FOI A FORMA DE/*MOSTRAR*/E *RESPONDER*" },
  {
    id: "s1",
    h: "ELE MUDOU/*3 COISAS*",
    v: {
      tipo: "lista",
      itens: [
        { quando: "boleto", titulo: "VENDA NO BOLETO", sub: "financeiras que aprovam negativado" },
        { quando: "fornecedores", titulo: "FORNECEDOR VERIFICADO", sub: "com preço de atacado" },
        { quando: "inteligencia artificial", titulo: "IA NO WHATSAPP 24H", sub: "responde o cliente na hora" },
      ],
    },
  },
  { id: "s2", h: "=", v: "=" },
  { id: "s3", h: "=", v: "=" },
  {
    id: "r1",
    h: "AGORA, QUANDO/O CLIENTE *FALA*...",
    v: {
      tipo: "conversa",
      msgs: [
        { quando: "negativado", texto: "tô negativado...", lado: "esq" },
        { quando: "sem problema", texto: "sem problema, dá pra parcelar ✓", lado: "dir" },
      ],
    },
  },
  { id: "r2", h: "O CARLOS/*RESPONDE*", v: "=" },
  { id: "c1", h: "QUER FAZER ISSO/NA SUA *LOJA*?", v: { tipo: "comenta" } },
  { id: "c2", h: "=", v: "=" },
];

const SECOES: Record<string, { fundo: Fundo; etapa: number }> = {
  g: { fundo: "preto", etapa: 0 },
  d: { fundo: "branco", etapa: 1 },
  p: { fundo: "preto", etapa: 2 },
  v: { fundo: "vermelho", etapa: 3 },
  s: { fundo: "preto", etapa: 4 },
  r: { fundo: "branco", etapa: 5 },
  c: { fundo: "vermelho", etapa: 5 },
};
type Fundo = "preto" | "branco" | "vermelho";

// ================= LINHA DO TEMPO =================
const T: Record<string, { inicio: number; fim: number }> = Object.fromEntries(
  TEMPOS.frases.map((f) => [f.id, { inicio: f.inicio, fim: f.fim }]),
);
export const DURACAO = TEMPOS.duracao;
const ANTES = 0.12; // a cena troca um pouquinho antes da fala

type Bloco<X> = { valor: X; inicio: number; fim: number };
function montar<X>(pegar: (f: Frase) => X | "=" | undefined): Bloco<X>[] {
  const out: Bloco<X>[] = [];
  FRASES.forEach((f, i) => {
    const ini = i === 0 ? 0 : T[f.id].inicio - ANTES;
    const fim = i + 1 < FRASES.length ? T[FRASES[i + 1].id].inicio - ANTES : DURACAO;
    const v = pegar(f);
    if (v === "=" && out.length) out[out.length - 1].fim = fim;
    else if (v !== undefined && v !== "=") out.push({ valor: v, inicio: ini, fim });
  });
  return out;
}
const TITULOS = montar((f) => f.h);
const VISUAIS = montar((f) => f.v);
const SECOES_T = (() => {
  const out: { s: string; inicio: number; fim: number }[] = [];
  FRASES.forEach((f, i) => {
    const ini = i === 0 ? 0 : T[f.id].inicio - ANTES;
    if (!out.length || out[out.length - 1].s !== f.id[0]) {
      if (out.length) out[out.length - 1].fim = ini;
      out.push({ s: f.id[0], inicio: ini, fim: DURACAO });
    }
  });
  return out;
})();
const secaoEm = (t: number) => SECOES_T.find((s) => t >= s.inicio && t < s.fim) ?? SECOES_T[SECOES_T.length - 1];

// ================= EFEITOS SONOROS =================
type Som = { arq: string; t: number; vol: number; dur?: number };
const SONS: Som[] = (() => {
  const s: Som[] = [{ arq: "impacto.wav", t: 0, vol: 0.6 }];
  SECOES_T.slice(1).forEach((sec) => s.push({ arq: "whoosh.wav", t: sec.inicio - 0.2, vol: 0.55 }));
  VISUAIS.forEach((b) => {
    const v = b.valor;
    if (v.tipo === "carimbo") s.push({ arq: "carimbo.wav", t: b.inicio + 0.1, vol: 0.65 });
    if (v.tipo === "balao") s.push({ arq: "pop.wav", t: quandoFala(v.quando, b.inicio, b.fim) - 0.35, vol: 0.7 });
    if (v.tipo === "preco") s.push({ arq: "risco.wav", t: quandoFala(v.riscoQuando, b.inicio, b.fim), vol: 0.8 });
    if (v.tipo === "celular" && v.coracaoQuando) s.push({ arq: "pop.wav", t: quandoFala(v.coracaoQuando, b.inicio, b.fim), vol: 0.7 });
    if (v.tipo === "relogio") s.push({ arq: "tiquetaque.wav", t: b.inicio, vol: 0.6, dur: b.fim - b.inicio });
    if (v.tipo === "lista") v.itens.forEach((it) => s.push({ arq: "plim.wav", t: quandoFala(it.quando, b.inicio, b.fim) + 0.25, vol: 0.6 }));
    if (v.tipo === "conversa")
      v.msgs.forEach((m) => s.push({ arq: m.lado === "dir" ? "plim.wav" : "pop.wav", t: quandoFala(m.quando, b.inicio, b.fim), vol: 0.7 }));
    if (v.tipo === "comenta") s.push({ arq: "impacto.wav", t: quandoFala("connect", b.inicio, b.fim), vol: 0.6 });
  });
  return s.map((x) => ({ ...x, t: Math.max(0, x.t) }));
})();

// ================= CORES POR FUNDO =================
function tema(fundo: Fundo) {
  if (fundo === "branco") return { bg: C.branco, txt: C.preto, dest: C.vermelho, caixa: C.vermelho };
  if (fundo === "vermelho")
    return {
      bg: `radial-gradient(circle at 50% 35%, #FF2A1A 0%, ${C.vermelho} 45%, #7A0300 100%)`,
      txt: C.branco,
      dest: C.preto,
      caixa: C.branco,
    };
  return { bg: `radial-gradient(circle at 50% 30%, #2A0A0A 0%, ${C.preto} 60%)`, txt: C.branco, dest: C.vermelho, caixa: C.vermelho };
}

const useMola = (atraso = 0, config = { damping: 14, stiffness: 200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso, fps, config });
};
const quadro = (seg: number) => Math.round(seg * FPS);

// ================= PEÇAS =================
const FundoView: React.FC<{ fundo: Fundo; etapa: number }> = ({ fundo, etapa }) => {
  const t = tema(fundo);
  const entra = useMola(0, { damping: 20, stiffness: 160 });
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      <AbsoluteFill style={{ transform: `scale(${1.04 - entra * 0.04})` }}>
        <div
          style={{
            position: "absolute",
            top: 60,
            left: "50%",
            transform: "translateX(-50%)",
            background: C.preto,
            borderRadius: 26,
            padding: "10px 34px",
            boxShadow: fundo === "preto" ? `0 0 40px ${C.vermelho}55` : "0 10px 30px #0005",
          }}
        >
          <Img src={staticFile("connect-logo.png")} style={{ height: 150, display: "block" }} />
        </div>
        <div style={{ position: "absolute", top: 290, left: 70, right: 70, display: "flex", gap: 16 }}>
          {[1, 2, 3, 4, 5].map((n) => {
            const ativo = n <= etapa;
            return (
              <div
                key={n}
                style={{
                  flex: 1,
                  height: 46,
                  borderRadius: 8,
                  border: `4px solid ${t.txt}`,
                  background: ativo ? t.caixa : "transparent",
                  color: ativo ? (t.caixa === C.branco ? C.vermelho : C.branco) : t.txt,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  fontWeight: 800,
                  fontFamily: "monospace",
                }}
              >
                {n}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", bottom: 70, width: "100%", textAlign: "center", fontFamily: "monospace", fontSize: 24, color: t.txt, opacity: 0.65 }}>
          {RODAPE}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{ texto: string; fundo: Fundo; ini: number; fim: number }> = ({ texto, fundo, ini, fim }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = tema(fundo);
  const linhas = texto.split("/").map((l) => l.split(" ").filter(Boolean));
  const tokens = linhas.flat().map((p) => p.replace(/\*/g, ""));
  const tempos = temposDasPalavras(tokens, ini + ANTES, fim);
  let k = 0;
  return (
    <div
      style={{
        position: "absolute",
        top: 390,
        left: 50,
        right: 50,
        textAlign: "center",
        fontFamily: FONTE,
        fontWeight: 900,
        fontSize: 100,
        lineHeight: 1.08,
        letterSpacing: -3,
        color: t.txt,
      }}
    >
      {linhas.map((linha, li) => (
        <div key={li}>
          {linha.map((pal, pi) => {
            const dest = pal.includes("*");
            const atraso = Math.max(0, Math.round((tempos[k++] - ini) * fps) - 2);
            const m = spring({ frame: frame - atraso, fps, config: { damping: 13, stiffness: 240 } });
            const op = interpolate(frame - atraso, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span
                key={pi}
                style={{
                  display: "inline-block",
                  margin: "0 13px",
                  opacity: op,
                  transform: `translateY(${(1 - m) * 46}px) scale(${0.8 + m * 0.2})`,
                  fontStyle: dest ? "italic" : "normal",
                  color: dest ? t.dest : undefined,
                  textShadow: dest && fundo === "preto" ? `0 0 30px ${C.vermelho}AA` : undefined,
                  textDecoration: dest && fundo !== "preto" ? "underline" : "none",
                  textDecorationThickness: 9,
                  textUnderlineOffset: 14,
                }}
              >
                {pal.replace(/\*/g, "")}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ---------- Desenhos ----------
const Carimbo: React.FC<{ texto: string }> = ({ texto }) => {
  const frame = useCurrentFrame();
  const m = useMola(2, { damping: 9, stiffness: 200 });
  const tremor = frame < 16 ? Math.sin(frame * 2.3) * (16 - frame) * 1.1 : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          transform: `translate(${tremor}px, 40px) scale(${1.9 - m * 0.8}) rotate(-6deg)`,
          opacity: Math.min(1, m * 2),
          border: `16px solid ${C.vermelho}`,
          borderRadius: 34,
          padding: "36px 56px",
          boxShadow: `0 0 70px ${C.vermelho}, inset 0 0 40px ${C.vermelho}88`,
          textAlign: "center",
          fontFamily: FONTE,
          fontWeight: 900,
          fontSize: 132,
          lineHeight: 1,
          letterSpacing: -4,
          color: C.vermelho,
          textShadow: `0 0 40px ${C.vermelho}`,
        }}
      >
        {texto.split("/").map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Celular: React.FC<{ coracao: number | null }> = ({ coracao }) => {
  const frame = useCurrentFrame();
  const m = useMola(0);
  const c = useMola(coracao ?? 99999, { damping: 8, stiffness: 180 });
  const pulso = coracao !== null && frame > coracao ? 1 + Math.sin((frame - coracao) / 4) * 0.06 : 1;
  return (
    <div
      style={{
        position: "absolute",
        top: 930,
        left: "50%",
        width: 400,
        height: 760,
        marginLeft: -200,
        transform: `translateY(${(1 - m) * 300}px) rotate(${(1 - m) * 12 - 4}deg)`,
        borderRadius: 70,
        background: C.preto,
        padding: 20,
        boxShadow: "0 30px 60px #0006",
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: 52, background: `linear-gradient(160deg, #FF3B2F, ${C.vermelho} 50%, #5A0200)`, position: "relative" }}>
        <div style={{ position: "absolute", top: 20, left: "50%", width: 130, height: 34, marginLeft: -65, borderRadius: 20, background: C.preto }} />
      </div>
      {coracao !== null ? (
        <svg viewBox="0 0 24 24" width={300} style={{ position: "absolute", top: 220, left: 50, transform: `scale(${c * pulso})` }}>
          <path d="M12 21s-7.5-4.6-10-9.2C.4 8.6 2.3 4.5 6.3 4.5c2.3 0 3.7 1.4 4.7 2.9 1-1.5 2.4-2.9 4.7-2.9 4 0 5.9 4.1 4.3 7.3C19.5 16.4 12 21 12 21z" fill={C.branco} />
        </svg>
      ) : null}
    </div>
  );
};

/** Balão de conversa: mostra "digitando" e o texto aparece no quadro `fala`. */
const Balao: React.FC<{ texto: string; lado: "esq" | "dir"; fundo: Fundo; fala: number; top?: number }> = ({ texto, lado, fundo, fala, top = 1080 }) => {
  const frame = useCurrentFrame();
  const aparece = Math.max(0, fala - 10);
  const m = useMola(aparece);
  const meu = lado === "dir";
  const cor = meu ? C.vermelho : fundo === "branco" ? "#E4E4E4" : "#2A2A30";
  const txt = meu ? C.branco : fundo === "branco" ? C.preto : C.branco;
  if (frame < aparece) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        [meu ? "right" : "left"]: 70,
        maxWidth: 880,
        background: cor,
        color: txt,
        borderRadius: 52,
        [meu ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 10,
        padding: "40px 56px",
        fontFamily: FONTE,
        fontWeight: 800,
        fontSize: 78,
        lineHeight: 1.12,
        transform: `scale(${m})`,
        transformOrigin: meu ? "bottom right" : "bottom left",
        boxShadow: "0 16px 40px #0004",
      }}
    >
      {frame < fala ? <span style={{ letterSpacing: 12 }}>{".".repeat(1 + (Math.floor((frame - aparece) / 4) % 3))}</span> : texto}
    </div>
  );
};

const Preco: React.FC<{ valor: string; risco: number }> = ({ valor, risco }) => {
  const frame = useCurrentFrame();
  const m = useMola(0);
  const r = interpolate(frame, [risco, risco + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tremor = frame > risco && frame < risco + 12 ? Math.sin(frame * 3) * 6 : 0;
  return (
    <div style={{ position: "absolute", top: 1080, width: "100%", textAlign: "center", transform: `translateX(${tremor}px) scale(${m}) rotate(-6deg)` }}>
      <div style={{ position: "relative", display: "inline-block", fontFamily: FONTE, fontWeight: 900, fontSize: 185, color: C.preto, letterSpacing: -6 }}>
        {valor}
        <div style={{ position: "absolute", top: "52%", left: -24, height: 30, width: `calc(${r * 100}% + 48px)`, background: C.vermelho, borderRadius: 15, boxShadow: `0 0 20px ${C.vermelho}` }} />
      </div>
    </div>
  );
};

const Relogio: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMola(0);
  const giro = frame * 14;
  const R = 300;
  return (
    <div
      style={{
        position: "absolute",
        top: 960,
        left: "50%",
        width: R * 2,
        height: R * 2,
        marginLeft: -R,
        borderRadius: "50%",
        border: `26px solid ${C.vermelho}`,
        boxShadow: `0 0 60px ${C.vermelho}88`,
        transform: `scale(${m})`,
      }}
    >
      {[0, 90, 180, 270].map((a) => (
        <div key={a} style={{ position: "absolute", left: "50%", top: "50%", width: 12, height: 44, marginLeft: -6, background: C.branco, transform: `rotate(${a}deg) translateY(-${R - 70}px)` }} />
      ))}
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 18, height: 200, marginLeft: -9, marginTop: -200, background: C.branco, borderRadius: 9, transformOrigin: "50% 100%", transform: `rotate(${giro}deg)` }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 18, height: 135, marginLeft: -9, marginTop: -135, background: C.branco, borderRadius: 9, transformOrigin: "50% 100%", transform: `rotate(${giro / 12}deg)` }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 48, height: 48, margin: -24, borderRadius: "50%", background: C.vermelho }} />
    </div>
  );
};

const Lista: React.FC<{ itens: { titulo: string; sub: string; fala: number }[] }> = ({ itens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 760, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 40 }}>
      {itens.map((it, i) => {
        const m = spring({ frame: frame - it.fala, fps, config: { damping: 14, stiffness: 190 } });
        const check = spring({ frame: frame - it.fala - 8, fps, config: { damping: 9, stiffness: 220 } });
        return (
          <div
            key={i}
            style={{
              opacity: Math.min(1, m * 1.5),
              transform: `translateX(${(1 - m) * 500}px)`,
              display: "flex",
              alignItems: "center",
              gap: 36,
              background: C.cinza,
              border: `3px solid ${C.vermelho}77`,
              borderRadius: 34,
              padding: "44px 44px",
            }}
          >
            <div
              style={{
                flex: "0 0 auto",
                width: 130,
                height: 130,
                borderRadius: "50%",
                background: C.vermelho,
                boxShadow: `0 0 30px ${C.vermelho}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: C.branco,
                fontSize: 80,
                fontWeight: 900,
                fontFamily: FONTE,
                transform: `scale(${check})`,
              }}
            >
              ✓
            </div>
            <div style={{ fontFamily: FONTE }}>
              <div style={{ color: C.branco, fontWeight: 900, fontSize: 60, lineHeight: 1.05, letterSpacing: -1 }}>{it.titulo}</div>
              <div style={{ color: "#B5B5B5", fontWeight: 800, fontSize: 40, marginTop: 10 }}>{it.sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Comenta: React.FC<{ fComenta: number; fConnect: number; fSaber: number }> = ({ fComenta, fConnect, fSaber }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - fComenta, fps, config: { damping: 12, stiffness: 220 } });
  const m = spring({ frame: frame - fConnect, fps, config: { damping: 14, stiffness: 190 } });
  const s = spring({ frame: frame - fSaber, fps, config: { damping: 12, stiffness: 220 } });
  const pulso = frame > fConnect + 15 ? 1 + Math.sin((frame - fConnect) / 5) * 0.04 : 1;
  const balanco = Math.sin(frame / 6) * 12;
  return (
    <div style={{ position: "absolute", top: 820, width: "100%", textAlign: "center" }}>
      <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 104, color: C.branco, opacity: Math.min(1, a * 2), transform: `translateY(${(1 - a) * 40}px)`, letterSpacing: -2 }}>
        COMENTA
      </div>
      <div
        style={{
          display: "inline-block",
          marginTop: 24,
          background: C.branco,
          color: C.vermelho,
          borderRadius: 34,
          padding: "30px 64px",
          fontFamily: FONTE,
          fontWeight: 900,
          fontSize: 140,
          letterSpacing: -4,
          opacity: frame >= fConnect ? 1 : 0,
          transform: `scale(${m * pulso})`,
          boxShadow: `0 20px 60px #0007, 0 0 0 12px ${C.preto}`,
        }}
      >
        CONNECT
      </div>
      <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 72, color: C.branco, marginTop: 44, opacity: Math.min(1, s * 2) }}>PRA SABER COMO ↓</div>
      <svg viewBox="0 0 24 24" width={200} style={{ marginTop: 40, transform: `translateY(${balanco}px) scale(${s})` }}>
        <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill={C.preto} stroke={C.branco} strokeWidth={1.4} />
        <circle cx="8" cy="11" r="1.3" fill={C.branco} />
        <circle cx="12" cy="11" r="1.3" fill={C.branco} />
        <circle cx="16" cy="11" r="1.3" fill={C.branco} />
      </svg>
    </div>
  );
};

const VisualView: React.FC<{ b: Bloco<Visual>; fundo: Fundo }> = ({ b, fundo }) => {
  const v = b.valor;
  const rel = (trecho: string) => quadro(quandoFala(trecho, b.inicio + ANTES, b.fim) - b.inicio);
  switch (v.tipo) {
    case "carimbo":
      return <Carimbo texto={v.texto} />;
    case "celular":
      return <Celular coracao={v.coracaoQuando ? rel(v.coracaoQuando) : null} />;
    case "balao":
      return <Balao texto={v.texto} lado={v.lado} fundo={fundo} fala={rel(v.quando)} />;
    case "preco":
      return <Preco valor={v.valor} risco={rel(v.riscoQuando)} />;
    case "relogio":
      return <Relogio />;
    case "lista":
      return <Lista itens={v.itens.map((it) => ({ ...it, fala: rel(it.quando) }))} />;
    case "conversa":
      return (
        <>
          {v.msgs.map((m, i) => (
            <Balao key={i} texto={m.texto} lado={m.lado} fundo="branco" fala={rel(m.quando)} top={900 + i * 400} />
          ))}
        </>
      );
    case "comenta":
      return <Comenta fComenta={rel("comenta")} fConnect={rel("connect")} fSaber={rel("saber")} />;
  }
};

const FlashInicial: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 8], [0.85, 0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: C.vermelho, opacity: op, mixBlendMode: "screen" }} />;
};

// ================= VÍDEO =================
export const Connect01: React.FC = () => {
  const f = quadro;
  const total = f(DURACAO);
  return (
    <AbsoluteFill style={{ background: C.preto }}>
      <Audio src={staticFile(AUDIO)} volume={0.9} />
      <Audio
        src={staticFile("sfx/musica.wav")}
        volume={(fr) => interpolate(fr, [0, 6, total - 30, total], [0.25, 0.13, 0.13, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      {SONS.map((s, i) => (
        <Sequence key={"som" + i} from={f(s.t)} durationInFrames={s.dur ? Math.max(1, f(s.dur)) : undefined}>
          <Audio src={staticFile("sfx/" + s.arq)} volume={s.vol} loop={!!s.dur} />
        </Sequence>
      ))}
      {SECOES_T.map((s, i) => (
        <Sequence key={"s" + i} from={f(s.inicio)} durationInFrames={Math.max(1, f(s.fim) - f(s.inicio))}>
          <FundoView fundo={SECOES[s.s].fundo} etapa={SECOES[s.s].etapa} />
        </Sequence>
      ))}
      {VISUAIS.map((b, i) => (
        <Sequence key={"v" + i} from={f(b.inicio)} durationInFrames={Math.max(1, f(b.fim) - f(b.inicio))}>
          <VisualView b={b} fundo={SECOES[secaoEm(b.inicio + 0.2).s].fundo} />
        </Sequence>
      ))}
      {TITULOS.map((b, i) =>
        b.valor ? (
          <Sequence key={"t" + i} from={f(b.inicio)} durationInFrames={Math.max(1, f(b.fim) - f(b.inicio))}>
            <Titulo texto={b.valor} fundo={SECOES[secaoEm(b.inicio + 0.2).s].fundo} ini={b.inicio} fim={b.fim} />
          </Sequence>
        ) : null,
      )}
      <Sequence from={0} durationInFrames={10}>
        <FlashInicial />
      </Sequence>
    </AbsoluteFill>
  );
};
