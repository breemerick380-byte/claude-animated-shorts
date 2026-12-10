import tempos from "./tempos.json";
import { criarLinha, Frase } from "../rota/tempo";

export const L = criarLinha(tempos as { duracao: number; frases: Frase[] }, ["c1", "c2", "c3", "c4", "c5", "c6"]);
const { ev, inicioCena } = L;

export const DESTAQUE = new Set([
  "brigam", "combinado", "combinados", "ana", "pedro", "briga", "sonho", "junto", "une", "escondido", "amor", "segue",
  "satisfação", "meta",
]);

export const SONS = [
  { arq: "impacto.wav", t: 0.05, vol: 0.4 },
  ...L.CENAS.slice(1).map((c) => ({ arq: "whoosh.wav", t: inicioCena(c) + 0.05, vol: 0.45 })),
  { arq: "risco.wav", t: ev("c1", "dinheiro"), vol: 0.5 },
  { arq: "pop.wav", t: ev("c2", "casal"), vol: 0.5 },
  { arq: "risco.wav", t: ev("c2", "nunca"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c2", "combinado"), vol: 0.55 },
  { arq: "tiquetaque.wav", t: ev("c3", "todo"), vol: 0.4, dur: 1.2 },
  { arq: "pop.wav", t: ev("c3", "quem"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c3", "cade"), vol: 0.55 },
  { arq: "impacto.wav", t: ev("c3", "por"), vol: 0.45 },
  { arq: "pop.wav", t: ev("c4", "1"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c4", "2"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c4", "3"), vol: 0.55 },
  { arq: "plim.wav", t: ev("c5", "une"), vol: 0.55 },
  { arq: "risco.wav", t: ev("c5", "escondido"), vol: 0.4 },
  { arq: "plim.wav", t: ev("c6", "manda"), vol: 0.55 },
  { arq: "plim.wav", t: ev("c6", "segue"), vol: 0.6 },
];
