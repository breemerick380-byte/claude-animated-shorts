// Linha do tempo do vídeo Connect 01: roteiro na tela, sincronia com a fala e efeitos sonoros.
// (Sem React aqui, para poder ser lido também pelo script que monta o áudio.)
import TEMPOS from "./tempos.json";
import PALAVRAS from "./palavras.json";

export const FPS = 30;

// ================= SINCRONIA COM A FALA =================
// Cada palavra da tela aparece quando a mesma palavra é falada.
export type Pal = { w: string; s: number; e: number };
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
export function temposDasPalavras(tokens: string[], ini: number, fim: number): number[] {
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
export function quandoFala(trecho: string, ini: number, fim: number): number {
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
export type Visual =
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
  { id: "d4", h: "PRONTO. VENDA/*PERDIDA*", v: { tipo: "preco", valor: "R$ 1.799", riscoQuando: "perdida" } },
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

export const SECOES: Record<string, { fundo: Fundo; etapa: number }> = {
  g: { fundo: "preto", etapa: 0 },
  d: { fundo: "branco", etapa: 1 },
  p: { fundo: "preto", etapa: 2 },
  v: { fundo: "vermelho", etapa: 3 },
  s: { fundo: "preto", etapa: 4 },
  r: { fundo: "branco", etapa: 5 },
  c: { fundo: "vermelho", etapa: 5 },
};
export type Fundo = "preto" | "branco" | "vermelho";

// ================= LINHA DO TEMPO =================
export const T: Record<string, { inicio: number; fim: number }> = Object.fromEntries(
  TEMPOS.frases.map((f) => [f.id, { inicio: f.inicio, fim: f.fim }]),
);
export const DURACAO = TEMPOS.duracao;
export const ANTES = 0.12; // a cena troca um pouquinho antes da fala

export type Bloco<X> = { valor: X; inicio: number; fim: number };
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
export const TITULOS = montar((f) => f.h);
export const VISUAIS = montar((f) => f.v);
export const SECOES_T = (() => {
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
export const secaoEm = (t: number) => SECOES_T.find((s) => t >= s.inicio && t < s.fim) ?? SECOES_T[SECOES_T.length - 1];

// ================= EFEITOS SONOROS =================
export type Som = { arq: string; t: number; vol: number; dur?: number };
export const SONS: Som[] = (() => {
  const s: Som[] = [{ arq: "impacto.wav", t: 0, vol: 0.6 }];
  SECOES_T.slice(1).forEach((sec) => s.push({ arq: "whoosh.wav", t: sec.inicio - 0.2, vol: 0.55 }));
  // whoosh mais leve em cada troca de frase dentro da mesma cena
  const inicios = new Set(SECOES_T.map((x) => x.inicio));
  TITULOS.slice(1).forEach((b) => {
    if (b.valor && !inicios.has(b.inicio)) s.push({ arq: "whoosh.wav", t: b.inicio - 0.15, vol: 0.3 });
  });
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

