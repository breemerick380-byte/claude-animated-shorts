import tempos from "./tempos.json";
import { criarLinha, Frase } from "../rota/tempo";

export const L = criarLinha(tempos as { duracao: number; frases: Frase[] }, ["c1", "c2", "c3", "c4", "c5", "c6", "c7"]);
const { ev, inicioCena } = L;

export const SONS = [
  { arq: "whoosh.wav", t: 0.0, vol: 0.5 },
  ...L.CENAS.slice(1).map((c) => ({ arq: "whoosh.wav", t: inicioCena(c) + 0.05, vol: 0.5 })),
  { arq: "pop.wav", t: ev("c1", "quanto"), vol: 0.45 },
  { arq: "impacto.wav", t: ev("c2", "zero"), vol: 0.6 },
  { arq: "risco.wav", t: ev("c2", "pouco"), vol: 0.5 },
  { arq: "whoosh.wav", t: ev("c3", "primeiro"), vol: 0.35 },
  ...["aluguel", "cartao", "mercado", "delivery"].map((w) => ({ arq: "pop.wav", t: ev("c3", w), vol: 0.5 })),
  { arq: "carimbo.wav", t: ev("c3", "nunca"), vol: 0.6 },
  ...["salario", "contas", "gastos", "guarda"].map((w) => ({ arq: "pop.wav", t: ev("c4", w), vol: 0.45 })),
  { arq: "risco.wav", t: ev("c4", "agora") - 0.1, vol: 0.55 },
  { arq: "pop.wav", t: ev("c4", "salario", 2), vol: 0.45 },
  { arq: "plim.wav", t: ev("c4", "guarda", 2), vol: 0.55 },
  { arq: "pop.wav", t: ev("c4", "vive"), vol: 0.45 },
  { arq: "impacto.wav", t: ev("c5", "10"), vol: 0.5 },
  { arq: "tiquetaque.wav", t: ev("c5", "ganha"), vol: 0.35, dur: 1.2 },
  { arq: "pop.wav", t: ev("c5", "conta"), vol: 0.45 },
  { arq: "plim.wav", t: ev("c5", "r2400"), vol: 0.6 },
  { arq: "whoosh.wav", t: ev("c6", "depois"), vol: 0.35 },
  { arq: "plim.wav", t: ev("c6", "lembra"), vol: 0.5 },
  { arq: "impacto.wav", t: ev("c7", "guardei"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c7", "salva"), vol: 0.5 },
];
