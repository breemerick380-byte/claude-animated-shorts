import tempos from "./tempos.json";
import { criarLinha, Frase } from "../rota/tempo";

export const L = criarLinha(tempos as { duracao: number; frases: Frase[] }, ["c1", "c2", "c3", "c4", "c5", "c6"]);
const { ev, inicioCena } = L;

export const DESTAQUE = new Set([
  "pix", "golpe", "golpistas", "maria", "negativada", "existe", "some", "oficial", "gov.br", "paga", "salvar",
  "segue", "taxa", "senha", "tudo", "sujo",
]);

export const SONS = [
  { arq: "impacto.wav", t: 0.05, vol: 0.4 },
  ...L.CENAS.slice(1).map((c) => ({ arq: "whoosh.wav", t: inicioCena(c) + 0.05, vol: 0.45 })),
  { arq: "pop.wav", t: 0.35, vol: 0.5 },
  { arq: "carimbo.wav", t: ev("c1", "para"), vol: 0.6 },
  { arq: "tiquetaque.wav", t: ev("c2", "84"), vol: 0.4, dur: 1.4 },
  { arq: "impacto.wav", t: ev("c2", "golpistas"), vol: 0.45 },
  { arq: "pop.wav", t: ev("c3", "mensagem"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c3", "vaga"), vol: 0.45 },
  { arq: "risco.wav", t: ev("c3", "existe"), vol: 0.5 },
  { arq: "impacto.wav", t: ev("c3", "some"), vol: 0.45 },
  { arq: "pop.wav", t: ev("c4", "1"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c4", "2"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c4", "3"), vol: 0.55 },
  { arq: "pop.wav", t: ev("c5", "pix"), vol: 0.5 },
  { arq: "pop.wav", t: ev("c5", "taxa"), vol: 0.5 },
  { arq: "pop.wav", t: ev("c5", "senha"), vol: 0.5 },
  { arq: "carimbo.wav", t: ev("c5", "golpe"), vol: 0.6 },
  { arq: "whoosh.wav", t: ev("c6", "manda"), vol: 0.4 },
  { arq: "plim.wav", t: ev("c6", "salvar"), vol: 0.55 },
  { arq: "plim.wav", t: ev("c6", "segue"), vol: 0.6 },
];

