// Tempos da voz do criativo Connect 02 (tirados do Whisper).
import dados from "./palavras.json";
import { norm } from "../rota/tempo";

const PS = (dados as { duracao: number; palavras: { w: string; s: number; e: number }[] }).palavras.map((p) => ({ ...p, n: norm(p.w) }));
export const DURACAO = (dados as { duracao: number }).duracao + 0.8;
/** momento (s) da n-ésima palavra igual a `w` */
export const tp = (w: string, n = 1) => {
  const a = norm(w);
  let k = 0;
  for (const p of PS) if (p.n === a && ++k === n) return p.s - 0.08;
  throw new Error("palavra não achada: " + w + " " + n);
};

export const CENAS = [0, tp("aqui"), tp("o", 2), tp("sabe"), tp("camera"), tp("r", 4) - 0.1];

export const SONS = [
  { arq: "whoosh.wav", t: 0, vol: 0.5 },
  ...CENAS.slice(1).map((t) => ({ arq: "whoosh.wav", t: t + 0.02, vol: 0.5 })),
  { arq: "impacto.wav", t: tp("maraba"), vol: 0.6 },
  { arq: "carimbo.wav", t: tp("negativado"), vol: 0.7 },
  { arq: "pop.wav", t: tp("konekt"), vol: 0.5 },
  { arq: "impacto.wav", t: tp("r") , vol: 0.7 },
  { arq: "pop.wav", t: tp("100", 2), vol: 0.5 },
  { arq: "whoosh.wav", t: tp("leva"), vol: 0.45 },
  { arq: "pop.wav", t: tp("boleto"), vol: 0.5 },
  { arq: "impacto.wav", t: tp("18"), vol: 0.65 },
  { arq: "carimbo.wav", t: tp("ate", 2), vol: 0.65 },
  { arq: "tiquetaque.wav", t: tp("cpf") - 0.3, vol: 0.3, dur: 0.8 },
  { arq: "risco.wav", t: tp("passou"), vol: 0.6 },
  { arq: "risco.wav", t: tp("konekt", 2), vol: 0.5 },
  { arq: "impacto.wav", t: tp("assim"), vol: 0.5 },
  ...["camera", "bateria", "whatsapp"].map((w) => ({ arq: "pop.wav", t: tp(w), vol: 0.5 })),
  { arq: "pop.wav", t: tp("modelo"), vol: 0.45 },
  { arq: "plim.wav", t: tp("sai"), vol: 0.55 },
  { arq: "impacto.wav", t: tp("r", 4), vol: 0.6 },
  { arq: "impacto.wav", t: tp("18", 2), vol: 0.6 },
  { arq: "carimbo.wav", t: tp("ate", 3), vol: 0.65 },
  { arq: "plim.wav", t: tp("clique"), vol: 0.6 },
];
