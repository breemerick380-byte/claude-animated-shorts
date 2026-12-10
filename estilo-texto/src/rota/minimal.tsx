// Kit "minimalista preto" (estilo C): fundo escuro, traços brancos que se desenham, cartões e texto que aparece com a voz.
import "@fontsource/inter/500.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";
import { ANTES, FPS, Linha, norm, Palavra } from "./tempo";

export const M = {
  fundo: "#0B0B0D",
  branco: "#F5F3EE",
  cinza: "#8A8A90",
  escuro: "#1C1C21",
  linha: "#34343B",
  ouro: "#E8B65A",
  verm: "#E5484D",
};
export const INTER = "Inter, sans-serif";
export const MONO = "'JetBrains Mono', monospace";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const rampa = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
export const mola = (t: number, t0: number, d = 14, m = 0.6) =>
  t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: d, mass: m } });

// ===== Fundo: escuro, brilho suave colorido, poeirinha subindo, vinheta =====
const POEIRA = Array.from({ length: 34 }, (_, i) => {
  const r = (k: number) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * 1080, y: r(2) * 1920, v: 12 + r(3) * 26, tam: 2 + r(4) * 3.5, op: 0.15 + r(5) * 0.35 };
});

export const FundoMin: React.FC<{ t: number; brilho: string; forca?: number }> = ({ t, brilho, forca = 1 }) => (
  <AbsoluteFill style={{ background: M.fundo }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 75% 45% at 50% ${44 + Math.sin(t * 0.4) * 3}%, ${brilho} 0%, transparent 70%)`,
        opacity: 0.32 * forca,
      }}
    />
    {POEIRA.map((p, i) => {
      const y = (((p.y - t * p.v) % 1920) + 1920) % 1920;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: p.x + Math.sin(t * 0.7 + i) * 14,
            top: y,
            width: p.tam,
            height: p.tam,
            borderRadius: p.tam,
            background: M.branco,
            opacity: p.op,
          }}
        />
      );
    })}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 50%, transparent 55%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

// ===== Marca =====
export const MarcaMin: React.FC<{ rotulo?: string }> = ({ rotulo }) => (
  <>
    <div style={{ position: "absolute", top: 120, left: 70, display: "flex", alignItems: "center", gap: 16 }}>
      <Img src={staticFile("rota-logo.png")} style={{ width: 56, height: 56, borderRadius: 28 }} />
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 23, letterSpacing: 2, color: M.branco }}>@_ROTAPROSPERA</div>
    </div>
    {rotulo && (
      <div style={{ position: "absolute", top: 137, right: 70, fontFamily: MONO, fontWeight: 500, fontSize: 19, color: M.cinza, letterSpacing: 2 }}>
        {rotulo}
      </div>
    )}
  </>
);

// ===== Traço que se desenha (SVG em coordenadas da tela) =====
export const Traco: React.FC<{
  d: string;
  t: number;
  t0: number;
  dur?: number;
  cor?: string;
  larg?: number;
  preencher?: string;
}> = ({ d, t, t0, dur = 0.7, cor = M.branco, larg = 6, preencher }) => {
  const p = interpolate(t, [t0, t0 + dur], [0, 1], { ...cl, easing: (x) => 1 - Math.pow(1 - x, 3) });
  if (p <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {preencher && <path d={d} fill={preencher} opacity={rampa(t, t0 + dur * 0.6, t0 + dur + 0.2)} />}
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={cor}
        strokeWidth={larg}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    </svg>
  );
};

// ===== Pegar um trecho de palavras de uma cena =====
export const trecho = (L: Linha, cena: string, de: string, ate?: string, n = 1): Palavra[] => {
  const ps = L.FRASES.filter((f) => f.cena === cena).flatMap((f) => f.palavras);
  let k = 0;
  const i0 = ps.findIndex((p) => p.n === norm(de) && ++k === n);
  if (i0 < 0) throw new Error(`trecho: ${cena}/${de}`);
  let i1 = ps.length - 1;
  if (ate) {
    const j = ps.slice(i0).findIndex((p) => p.n === norm(ate));
    if (j < 0) throw new Error(`trecho até: ${cena}/${ate}`);
    i1 = i0 + j;
  }
  return ps.slice(i0, i1 + 1);
};

// ===== Texto que aparece palavra por palavra com a voz =====
export const Fala: React.FC<{
  t: number;
  ps: Palavra[];
  y: number;
  tam?: number;
  cor?: string;
  peso?: number;
  destaque?: string[];
  corDestaque?: string;
  largura?: number;
  alinhar?: "center" | "left";
  x?: number;
  entrelinha?: number;
  caixa?: boolean;
  fonte?: string;
  brilho?: boolean;
}> = ({ t, ps, y, tam = 64, cor = M.branco, peso = 800, destaque = [], corDestaque = M.ouro, largura = 920, alinhar = "center", x, entrelinha = 1.15, caixa, fonte = INTER, brilho = true }) => {
  const dest = destaque.map(norm);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: x ?? (1080 - largura) / 2,
        width: largura,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: alinhar === "center" ? "center" : "flex-start",
        columnGap: tam * 0.26,
        rowGap: tam * (entrelinha - 1),
        fontFamily: fonte,
        fontWeight: peso,
        fontSize: tam,
        lineHeight: entrelinha,
        letterSpacing: -tam * 0.02,
        textTransform: caixa ? "uppercase" : undefined,
      }}
    >
      {ps.map((p, i) => {
        const t0 = p.s - ANTES;
        const a = mola(t, t0, 16, 0.5);
        const ehDest = dest.some((d) => p.n.startsWith(d));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: ehDest ? corDestaque : cor,
              opacity: Math.min(1, a * 1.4),
              transform: `translateY(${(1 - a) * 24}px)`,
              filter: a < 0.98 ? `blur(${(1 - a) * 8}px)` : undefined,
              textShadow: ehDest && brilho ? `0 0 ${tam * 0.5}px ${corDestaque}55` : undefined,
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};

// ===== Texto fixo que entra com mola =====
export const Surge: React.FC<{
  t: number;
  t0: number;
  y: number;
  tam?: number;
  cor?: string;
  peso?: number;
  fonte?: string;
  esp?: number;
  children: React.ReactNode;
  brilho?: boolean;
}> = ({ t, t0, y, tam = 60, cor = M.branco, peso = 900, fonte = INTER, esp, children, brilho }) => {
  const a = mola(t, t0, 13, 0.6);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 0,
        width: 1080,
        textAlign: "center",
        fontFamily: fonte,
        fontWeight: peso,
        fontSize: tam,
        lineHeight: 1.05,
        letterSpacing: esp ?? -tam * 0.025,
        color: cor,
        opacity: Math.min(1, a * 1.3),
        transform: `translateY(${(1 - a) * 40}px) scale(${0.9 + 0.1 * a})`,
        filter: a < 0.98 ? `blur(${(1 - a) * 12}px)` : undefined,
        textShadow: brilho ? `0 0 ${tam * 0.45}px ${cor}66` : undefined,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};

// ===== Cartão com borda fina =====
export const Cartao: React.FC<{
  t: number;
  t0: number;
  x: number;
  y: number;
  w: number;
  h: number;
  cor?: string;
  fundo?: string;
  children?: React.ReactNode;
  raio?: number;
}> = ({ t, t0, x, y, w, h, cor = M.linha, fundo = M.escuro, children, raio = 22 }) => {
  const a = mola(t, t0, 13, 0.55);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: raio,
        border: `3px solid ${cor}`,
        background: fundo,
        opacity: Math.min(1, a * 1.3),
        transform: `translateY(${(1 - a) * 50}px) scale(${0.85 + 0.15 * a})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};

/** Rótulo pequeno em letra de máquina. */
export const Etiqueta: React.FC<{ t: number; t0: number; y: number; texto: string; cor?: string }> = ({ t, t0, y, texto, cor = M.cinza }) => {
  const n = Math.floor(rampa(t, t0, t0 + texto.length * 0.03) * texto.length);
  if (t < t0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, width: 1080, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: 24, letterSpacing: 4, color: cor }}>
      {texto.slice(0, n)}
    </div>
  );
};
