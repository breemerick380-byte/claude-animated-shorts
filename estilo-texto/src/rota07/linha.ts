import tempos from "./tempos.json";
import { criarLinha, Frase } from "../rota/tempo";

export const L = criarLinha(tempos as { duracao: number; frases: Frase[] }, ["c1", "c2", "c3", "c4", "c5", "c6", "c7"]);
const { ev, inicioCena } = L;

/** moedas caindo no pote (cena 5) */
export const MOEDA0 = ev("c5", "moeda");
export const MOEDA_PASSO = 0.3;
export const N_MOEDAS = 12;

export const SONS = [
  { arq: "whoosh.wav", t: 0.0, vol: 0.4 },
  ...L.CENAS.slice(1).map((c) => ({ arq: "whoosh.wav", t: inicioCena(c) + 0.05, vol: 0.4 })),
  { arq: "pop.wav", t: 0.05, vol: 0.45 },
  { arq: "carimbo.wav", t: ev("c1", "boleto"), vol: 0.5 },
  { arq: "tiquetaque.wav", t: ev("c2", "trabalha"), vol: 0.3, dur: 1.2 },
  { arq: "pop.wav", t: ev("c2", "nao"), vol: 0.5 },
  { arq: "impacto.wav", t: ev("c2", "culpa"), vol: 0.45 },
  { arq: "pop.wav", t: ev("c3", "nao"), vol: 0.5 },
  ...["monstro", "falta", "saida"].map((w) => ({ arq: "carimbo.wav", t: ev("c3", w), vol: 0.45 })),
  { arq: "pop.wav", t: ev("c4", "troca"), vol: 0.45 },
  { arq: "risco.wav", t: ev("c4", "diz"), vol: 0.5 },
  { arq: "pop.wav", t: ev("c4", "isso"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c4", "bora"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c5", "sonho"), vol: 0.45 },
  ...Array.from({ length: N_MOEDAS }, (_, i) => ({ arq: "plim.wav", t: MOEDA0 + i * MOEDA_PASSO + 0.28, vol: 0.18 })),
  { arq: "impacto.wav", t: inicioCena("c6") + 0.1, vol: 0.4 },
  { arq: "plim.wav", t: ev("c6", "plano"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c7", "gratis"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c7", "clica"), vol: 0.5 },
  { arq: "whoosh.wav", t: ev("c7", "manda"), vol: 0.4 },
];
