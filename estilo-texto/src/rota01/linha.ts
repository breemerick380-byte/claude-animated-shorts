// Linha do tempo do vídeo Rota 01 (sem React, para o script de sons também usar).
import tempos from "./tempos.json";

export type Palavra = { w: string; n: string; s: number; e: number };
export type Frase = { cena: string; palavras: Palavra[] };

export const FPS = 30;
export const ANTES = 0.12; // texto/visual aparece um pouquinho antes da fala
export const FRASES = tempos.frases as Frase[];
export const DURACAO: number = tempos.duracao;

export const CENAS = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];

export const inicioCena = (c: string) => {
  const f = FRASES.find((x) => x.cena === c)!;
  return c === "c1" ? 0 : f.palavras[0].s - ANTES - 0.1;
};
export const fimCena = (c: string) => {
  const i = CENAS.indexOf(c);
  return i === CENAS.length - 1 ? DURACAO : inicioCena(CENAS[i + 1]);
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

/** Momento em que a palavra é falada dentro da cena (n = ocorrência). */
export const ev = (cena: string, palavra: string, n = 1): number => {
  const alvo = norm(palavra);
  let k = 0;
  for (const f of FRASES) {
    if (f.cena !== cena) continue;
    for (const p of f.palavras) {
      if (p.n.startsWith(alvo) && ++k === n) return p.s - ANTES;
    }
  }
  throw new Error(`palavra não achada: ${cena}/${palavra}`);
};

export type Som = { arq: string; t: number; vol: number; dur?: number };
export const SONS: Som[] = [
  { arq: "impacto.wav", t: 0.05, vol: 0.4 },
  ...CENAS.slice(1).map((c) => ({ arq: "whoosh.wav", t: inicioCena(c) + 0.05, vol: 0.45 })),
  // c1 calendário
  { arq: "tiquetaque.wav", t: 0.3, vol: 0.45, dur: 2.2 },
  { arq: "carimbo.wav", t: ev("c1", "presta"), vol: 0.55 },
  // c2
  { arq: "pop.wav", t: ev("c2", "problema"), vol: 0.5 },
  { arq: "risco.wav", t: ev("c2", "nunca"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c2", "ordem"), vol: 0.55 },
  // c3
  { arq: "plim.wav", t: ev("c3", "ganha"), vol: 0.5 },
  ...["lanche", "aplicativo", "parcela", "outra"].map((w) => ({ arq: "pop.wav", t: ev("c3", w), vol: 0.5 })),
  { arq: "impacto.wav", t: ev("c3", "zerado"), vol: 0.55 },
  // c4
  ...["moradia", "mercado", "luz", "transporte", "parcela", "lazer"].map((w) => ({
    arq: "pop.wav",
    t: ev("c4", w),
    vol: 0.5,
  })),
  // c5
  { arq: "plim.wav", t: ev("c5", "r100") + 0.35, vol: 0.6 },
  { arq: "carimbo.wav", t: ev("c5", "antes"), vol: 0.5 },
  // c6
  { arq: "tiquetaque.wav", t: ev("c6", "ano"), vol: 0.4, dur: 1.6 },
  { arq: "plim.wav", t: ev("c6", "r1200") + 0.1, vol: 0.55 },
  { arq: "risco.wav", t: ev("c6", "quebrou"), vol: 0.45 },
  { arq: "plim.wav", t: ev("c6", "sem"), vol: 0.55 },
  // c7
  { arq: "plim.wav", t: ev("c7", "ordem"), vol: 0.55 },
  // c8
  { arq: "pop.wav", t: ev("c8", "quanto"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c8", "salva"), vol: 0.6 },
];
