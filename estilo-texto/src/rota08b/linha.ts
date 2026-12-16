// Tempos e efeitos do vídeo Rota 08 (Desafio das 52 semanas, estilo H). Sem narração: só texto e música.
export const T = {
  c1: 0, // gancho
  c1b: 1.6,
  c2: 4.4, // todo fim de ano é igual
  itens: [5.3, 6.4, 7.5],
  c3: 10.2, // esse ano faz diferente
  titulo: 11.3,
  c4: 14.0, // grade enchendo
  enche0: 15.2,
  passo: 0.1,
  total: 21.0,
  pouco: 22.6,
  c5: 26.0, // janeiro de 2028
  c5b: 27.6,
  c6: 30.6, // chamada final
  bio: 31.8,
  manda: 34.0,
};
export const DURACAO = 37.5;
export const FIM_ENCHE = T.enche0 + 51 * T.passo;

export const SONS = [
  { arq: "whoosh.wav", t: 0.0, vol: 0.4 },
  { arq: "impacto.wav", t: 0.15, vol: 0.45 },
  { arq: "pop.wav", t: T.c1b, vol: 0.45 },
  { arq: "whoosh.wav", t: T.c2, vol: 0.4 },
  ...T.itens.map((t) => ({ arq: "risco.wav", t: t + 0.55, vol: 0.45 })),
  ...T.itens.map((t) => ({ arq: "pop.wav", t, vol: 0.4 })),
  { arq: "whoosh.wav", t: T.c3, vol: 0.4 },
  { arq: "carimbo.wav", t: T.titulo, vol: 0.55 },
  { arq: "whoosh.wav", t: T.c4, vol: 0.4 },
  { arq: "tiquetaque.wav", t: T.enche0, vol: 0.3, dur: FIM_ENCHE - T.enche0 },
  ...[0, 12, 25, 38, 51].map((i) => ({ arq: "plim.wav", t: T.enche0 + i * T.passo, vol: 0.25 })),
  { arq: "impacto.wav", t: T.total, vol: 0.5 },
  { arq: "plim.wav", t: T.total + 0.05, vol: 0.55 },
  { arq: "pop.wav", t: T.pouco, vol: 0.45 },
  { arq: "whoosh.wav", t: T.c5, vol: 0.4 },
  { arq: "plim.wav", t: T.c5b, vol: 0.45 },
  { arq: "whoosh.wav", t: T.c6, vol: 0.4 },
  { arq: "plim.wav", t: T.bio, vol: 0.55 },
  { arq: "pop.wav", t: T.manda, vol: 0.45 },
];
