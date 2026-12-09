// Funções de tempo (sem React) para os vídeos Rota Próspera.
export const FPS = 30;
export const ANTES = 0.12;
export type Palavra = { w: string; n: string; s: number; e: number };
export type Frase = { cena: string; palavras: Palavra[] };

export const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

/** Cria as funções de tempo a partir do tempos.json de um vídeo. */
export const criarLinha = (tempos: { duracao: number; frases: Frase[] }, cenas: string[]) => {
  const FRASES = tempos.frases;
  const DURACAO = tempos.duracao;
  const inicioCena = (c: string) => {
    const f = FRASES.find((x) => x.cena === c)!;
    return c === cenas[0] ? 0 : f.palavras[0].s - ANTES - 0.1;
  };
  const fimCena = (c: string) => {
    const i = cenas.indexOf(c);
    return i === cenas.length - 1 ? DURACAO : inicioCena(cenas[i + 1]);
  };
  const ev = (cena: string, palavra: string, n = 1): number => {
    const alvo = norm(palavra);
    let k = 0;
    for (const f of FRASES) {
      if (f.cena !== cena) continue;
      for (const p of f.palavras) if (p.n.startsWith(alvo) && ++k === n) return p.s - ANTES;
    }
    throw new Error(`palavra não achada: ${cena}/${palavra}`);
  };
  return { FRASES, DURACAO, CENAS: cenas, inicioCena, fimCena, ev };
};
export type Linha = ReturnType<typeof criarLinha>;
