import tempos from "./tempos.json";
import { criarLinha, Frase } from "../rota/tempo";

export const L = criarLinha(tempos as { duracao: number; frases: Frase[] }, ["c1", "c2", "c3", "c4", "c5", "c6"]);
const { ev, inicioCena } = L;

export const DESTAQUE = new Set([
  "aliviar", "lucas", "alívio", "fatura", "culpa", "remédio", "fica", "regra", "horas", "espera", "passa", "sozinha",
  "guardados", "salva", "comprar",
]);

export const SONS = [
  { arq: "impacto.wav", t: 0.05, vol: 0.4 },
  ...L.CENAS.slice(1).map((c) => ({ arq: "whoosh.wav", t: inicioCena(c) + 0.05, vol: 0.45 })),
  { arq: "pop.wav", t: ev("c1", "aliviar"), vol: 0.5 },
  { arq: "pop.wav", t: ev("c2", "celular"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c2", "comprar"), vol: 0.55 },
  { arq: "tiquetaque.wav", t: ev("c2", "tres"), vol: 0.4, dur: 1.0 },
  { arq: "impacto.wav", t: ev("c2", "fatura"), vol: 0.5 },
  { arq: "pop.wav", t: ev("c3", "compra"), vol: 0.5 },
  { arq: "pop.wav", t: ev("c3", "remedio"), vol: 0.5 },
  { arq: "carimbo.wav", t: ev("c3", "conta"), vol: 0.5 },
  { arq: "pop.wav", t: ev("c4", "carrinho"), vol: 0.5 },
  { arq: "tiquetaque.wav", t: ev("c4", "espera"), vol: 0.45, dur: 1.6 },
  { arq: "pop.wav", t: ev("c4", "sentido"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c4", "vontade"), vol: 0.55 },
  { arq: "risco.wav", t: ev("c5", "tenis"), vol: 0.4 },
  { arq: "plim.wav", t: ev("c5", "virou"), vol: 0.6 },
  { arq: "pop.wav", t: ev("c6", "comenta"), vol: 0.5 },
  { arq: "plim.wav", t: ev("c6", "salva"), vol: 0.6 },
];
