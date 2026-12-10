import tempos from "./tempos.json";
import { criarLinha, Frase } from "../rota/tempo";

export const L = criarLinha(tempos as { duracao: number; frases: Frase[] }, ["c1", "c2", "c3", "c4", "c5", "c6", "c7"]);
const { ev, inicioCena } = L;

export const SONS = [
  { arq: "whoosh.wav", t: 0.0, vol: 0.4 },
  ...L.CENAS.slice(1).map((c) => ({ arq: "whoosh.wav", t: inicioCena(c) + 0.05, vol: 0.4 })),
  { arq: "pop.wav", t: ev("c1", "brinquedo"), vol: 0.4 },
  { arq: "plim.wav", t: ev("c1", "vamos"), vol: 0.35 },
  { arq: "tiquetaque.wav", t: ev("c2", "conta"), vol: 0.3, dur: 1.2 },
  { arq: "impacto.wav", t: ev("c2", "13"), vol: 0.55 },
  { arq: "carimbo.wav", t: ev("c2", "dono"), vol: 0.6 },
  ...["presente", "ceia", "fatura", "material", "uniforme", "contas"].map((w) => ({ arq: "pop.wav", t: ev("c3", w), vol: 0.45 })),
  ...[0, 1, 2, 3].map((k) => ({ arq: "impacto.wav", t: ev("c4", "carrega") + k * 0.33 + 0.25, vol: 0.28 })),
  { arq: "plim.wav", t: ev("c5", "plano"), vol: 0.5 },
  ...["um", "dois", "tres"].map((w) => ({ arq: "pop.wav", t: ev("c6", w), vol: 0.5 })),
  { arq: "plim.wav", t: ev("c6", "paz"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c7", "gratis"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c7", "clica"), vol: 0.5 },
  { arq: "whoosh.wav", t: ev("c7", "manda"), vol: 0.4 },
];
