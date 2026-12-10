// Kit "personagens 2D" (estilo E): fundo quente, pai e filho desenhados, balões de fala, adesivos.
import "@fontsource/archivo-black/400.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { mola } from "./minimal";

export const P = {
  creme: "#FFF3E2",
  pessego: "#FFD7A8",
  chao: "#F4A261",
  chaoEsc: "#E07A3F",
  tinta: "#2B2118",
  laranja: "#E76F51",
  verde: "#2A9D8F",
  amarelo: "#F4C542",
  azul: "#3D5A80",
  pele: "#C68A5E",
  peleF: "#D9A273",
  cabelo: "#2D1E16",
  branco: "#FFFFFF",
  monstro: "#5BA84C",
};
export const GROSSA = "'Archivo Black', sans-serif";
export const INTER = "Inter, sans-serif";
export const CHAO = 1400;

/** Interpola por pontos-chave [[tempo, valor], ...] com suavização. */
export const kf = (t: number, pts: [number, number][]) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t1, v1] = pts[i];
    const [t0, v0] = pts[i - 1];
    if (t <= t1) {
      const x = (t - t0) / Math.max(0.0001, t1 - t0);
      const s = x * x * (3 - 2 * x);
      return v0 + (v1 - v0) * s;
    }
  }
  return pts[pts.length - 1][1];
};

// ===== Fundo: parede quente, bolas suaves, chão com tapete =====
export const FundoQuente: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.creme} 0%, ${P.pessego} 100%)` }}>
    {[
      { x: -120, y: 180, r: 380, c: "#FFE6C7" },
      { x: 760, y: 980, r: 300, c: "#FFE0BA" },
      { x: 820, y: 120, r: 160, c: "#FFE9CF" },
    ].map((b, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: b.x + Math.sin(t * 0.3 + i) * 20,
          top: b.y + Math.cos(t * 0.25 + i) * 16,
          width: b.r * 2,
          height: b.r * 2,
          borderRadius: "50%",
          background: b.c,
        }}
      />
    ))}
    <div style={{ position: "absolute", left: 0, top: CHAO, width: 1080, height: 1920 - CHAO, background: P.chao }} />
    <div style={{ position: "absolute", left: 0, top: CHAO, width: 1080, height: 10, background: P.chaoEsc }} />
    <div style={{ position: "absolute", left: 140, top: CHAO + 30, width: 800, height: 70, borderRadius: "50%", background: P.chaoEsc, opacity: 0.45 }} />
  </AbsoluteFill>
);

export const MarcaQuente: React.FC<{ rotulo?: string }> = ({ rotulo }) => (
  <>
    <div style={{ position: "absolute", top: 120, left: 70, display: "flex", alignItems: "center", gap: 16 }}>
      <Img src={staticFile("rota-logo.png")} style={{ width: 56, height: 56, borderRadius: 28 }} />
      <div style={{ fontFamily: GROSSA, fontSize: 24, letterSpacing: 1, color: P.tinta }}>@_ROTAPROSPERA</div>
    </div>
    {rotulo && (
      <div style={{ position: "absolute", top: 128, right: 70, padding: "8px 18px", borderRadius: 30, background: P.tinta, color: P.creme, fontFamily: INTER, fontWeight: 800, fontSize: 20, letterSpacing: 2 }}>
        {rotulo}
      </div>
    )}
  </>
);

// ===== Personagem =====
export type Pose = {
  cx: number;
  humor: number; // -1 triste … 1 feliz
  bE: number; // braço esquerdo (graus a partir de "pra baixo", abrindo pra fora)
  bD: number; // braço direito
  olhar?: number; // -1 … 1 (olho pra esquerda/direita)
  pulo?: number; // px pra cima
  cabeca?: number; // inclinação da cabeça em graus
};

type Medidas = {
  cabR: number;
  cabY: number;
  troncoW: number;
  troncoH: number;
  troncoY: number;
  pernaH: number;
  bracoL: number;
  camisa: string;
  calca: string;
  pele: string;
  crianca: boolean;
};
const PAI: Medidas = { cabR: 82, cabY: 540, troncoW: 200, troncoH: 270, troncoY: 445, pernaH: 190, bracoL: 210, camisa: P.verde, calca: P.azul, pele: P.pele, crianca: false };
const FILHO: Medidas = { cabR: 68, cabY: 345, troncoW: 140, troncoH: 160, troncoY: 265, pernaH: 110, bracoL: 130, camisa: P.amarelo, calca: P.azul, pele: P.peleF, crianca: true };

const Corpo: React.FC<{ t: number; pose: Pose; m: Medidas; semente: number }> = ({ t, pose, m, semente }) => {
  const { cx, humor, bE, bD, olhar = 0, pulo = 0, cabeca = 0 } = pose;
  const G = CHAO - pulo;
  const resp = Math.sin(t * 2.2 + semente) * 3;
  const caido = humor < 0 ? -humor * 14 : 0; // ombros caem quando triste
  const ombroY = G - m.troncoY + 30 + caido + resp;
  const braco = (lado: -1 | 1, ang: number) => {
    const a = (ang * Math.PI) / 180;
    const x0 = cx + lado * (m.troncoW / 2 - 14);
    const x1 = x0 + lado * Math.sin(a) * m.bracoL;
    const y1 = ombroY - Math.cos(a) * m.bracoL * -1;
    return (
      <g>
        <line x1={x0} y1={ombroY} x2={x1} y2={y1} stroke={m.camisa} strokeWidth={m.crianca ? 34 : 44} strokeLinecap="round" />
        <circle cx={x1} cy={y1} r={m.crianca ? 19 : 24} fill={m.pele} />
      </g>
    );
  };
  const hy = G - m.cabY + caido * 1.2 + resp;
  const r = m.cabR;
  // piscar
  const ciclo = (t + semente * 1.7) % 3.4;
  const pisca = ciclo < 0.12 ? 0.15 : 1;
  const ox = olhar * r * 0.12;
  const oy = humor < -0.3 ? r * 0.1 : 0;
  const boca = humor; // -1..1
  return (
    <g>
      {/* pernas */}
      {[-1, 1].map((l) => (
        <g key={l}>
          <rect x={cx + l * (m.crianca ? 26 : 38) - (m.crianca ? 20 : 26)} y={G - m.pernaH - 10} width={m.crianca ? 40 : 52} height={m.pernaH} rx={18} fill={m.crianca ? m.pele : m.calca} />
          <ellipse cx={cx + l * (m.crianca ? 30 : 44)} cy={G - 6} rx={m.crianca ? 34 : 44} ry={m.crianca ? 16 : 20} fill={P.tinta} />
        </g>
      ))}
      {m.crianca && <rect x={cx - m.troncoW / 2 + 6} y={G - m.pernaH - 30} width={m.troncoW - 12} height={60} rx={14} fill={m.calca} />}
      {/* tronco */}
      <rect x={cx - m.troncoW / 2} y={G - m.troncoY + caido + resp} width={m.troncoW} height={m.troncoH - caido} rx={m.troncoW * 0.32} fill={m.camisa} />
      {braco(-1, bE)}
      {braco(1, bD)}
      {/* cabeça */}
      <g transform={`rotate(${cabeca + (humor < -0.3 ? -humor * 6 : 0)} ${cx} ${hy + r})`}>
        <rect x={cx - r * 0.28} y={hy + r * 0.6} width={r * 0.56} height={r * 0.6} fill={m.pele} />
        <circle cx={cx} cy={hy} r={r} fill={m.pele} />
        {/* cabelo */}
        {m.crianca ? (
          <path d={`M${cx - r} ${hy - 4} C ${cx - r} ${hy - r * 1.35}, ${cx + r} ${hy - r * 1.35}, ${cx + r} ${hy - 4} C ${cx + r * 0.6} ${hy - r * 0.55}, ${cx - r * 0.2} ${hy - r * 0.75}, ${cx - r} ${hy - 4} Z M${cx + 6} ${hy - r * 1.02} q 20 -40 44 -16`} fill={P.cabelo} stroke={P.cabelo} strokeWidth={8} />
        ) : (
          <path d={`M${cx - r * 1.02} ${hy - 6} C ${cx - r * 1.05} ${hy - r * 1.3}, ${cx + r * 1.05} ${hy - r * 1.3}, ${cx + r * 1.02} ${hy - 6} L ${cx + r * 0.85} ${hy - r * 0.42} C ${cx + r * 0.3} ${hy - r * 0.62}, ${cx - r * 0.3} ${hy - r * 0.62}, ${cx - r * 0.85} ${hy - r * 0.42} Z`} fill={P.cabelo} />
        )}
        {/* olhos */}
        {[-1, 1].map((l) => (
          <ellipse key={l} cx={cx + l * r * 0.34 + ox} cy={hy + r * 0.05 + oy} rx={r * (m.crianca ? 0.12 : 0.1)} ry={r * (m.crianca ? 0.16 : 0.13) * pisca} fill={P.tinta} />
        ))}
        {/* sobrancelhas: tristes sobem no meio */}
        {[-1, 1].map((l) => (
          <line
            key={l}
            x1={cx + l * r * 0.2}
            y1={hy - r * 0.22 - (humor < 0 ? -humor * r * 0.14 : 0)}
            x2={cx + l * r * 0.5}
            y2={hy - r * 0.22 + (humor < 0 ? -humor * r * 0.06 : -humor * r * 0.04)}
            stroke={P.cabelo}
            strokeWidth={m.crianca ? 6 : 8}
            strokeLinecap="round"
          />
        ))}
        {/* boca */}
        <path
          d={`M${cx - r * 0.28} ${hy + r * 0.45 - boca * r * 0.04} Q ${cx} ${hy + r * 0.45 + boca * r * 0.32} ${cx + r * 0.28} ${hy + r * 0.45 - boca * r * 0.04}`}
          stroke={P.tinta}
          strokeWidth={m.crianca ? 7 : 8}
          fill={boca > 0.5 ? P.tinta : "none"}
          strokeLinecap="round"
        />
        {/* bochechas */}
        {humor > 0.3 &&
          [-1, 1].map((l) => <circle key={l} cx={cx + l * r * 0.58} cy={hy + r * 0.32} r={r * 0.13} fill={P.laranja} opacity={0.35 * humor} />)}
      </g>
    </g>
  );
};

export const Familia: React.FC<{ t: number; pai?: Pose; filho?: Pose; op?: number }> = ({ t, pai, filho, op = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: op }}>
    {pai && <Corpo t={t} pose={pai} m={PAI} semente={0.3} />}
    {filho && <Corpo t={t} pose={filho} m={FILHO} semente={1.9} />}
  </svg>
);

// ===== Balão de fala =====
export const Balao: React.FC<{
  t: number;
  t0: number;
  t1?: number;
  x: number;
  y: number;
  w: number;
  ponta: [number, number]; // pra onde a pontinha aponta
  children: React.ReactNode;
  pensamento?: boolean;
  fundo?: string;
  h?: number;
}> = ({ t, t0, t1, x, y, w, ponta, children, pensamento, fundo = P.branco, h }) => {
  const a = mola(t, t0, 12, 0.55);
  const s = t1 !== undefined ? 1 - interpolate(t, [t1, t1 + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (a <= 0 || s <= 0) return null;
  const bx = x + w / 2;
  const by = y + (h ?? 120);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, a * 1.3) * s, transform: `scale(${0.6 + 0.4 * a})`, transformOrigin: `${ponta[0]}px ${ponta[1]}px` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {pensamento ? (
          [0.25, 0.5, 0.72].map((k, i) => (
            <circle key={i} cx={bx + (ponta[0] - bx) * k} cy={by + (ponta[1] - by) * k} r={20 - i * 5} fill={fundo} stroke={P.tinta} strokeWidth={5} />
          ))
        ) : (
          <path d={`M${bx - 30} ${by - 10} L${ponta[0]} ${ponta[1]} L${bx + 30} ${by - 10} Z`} fill={fundo} stroke={P.tinta} strokeWidth={6} strokeLinejoin="round" />
        )}
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          minHeight: h,
          boxSizing: "border-box",
          padding: "26px 34px",
          background: fundo,
          border: `6px solid ${P.tinta}`,
          borderRadius: pensamento ? 90 : 44,
          boxShadow: `0 10px 0 ${P.tinta}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 48,
          lineHeight: 1.12,
          color: P.tinta,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ===== Adesivo (faixa inclinada) =====
export const Adesivo: React.FC<{
  t: number;
  t0: number;
  x: number;
  y: number;
  rot?: number;
  fundo?: string;
  cor?: string;
  tam?: number;
  children: React.ReactNode;
}> = ({ t, t0, x, y, rot = -3, fundo = P.tinta, cor = P.creme, tam = 40, children }) => {
  const a = mola(t, t0, 10, 0.5);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        padding: "12px 26px",
        background: fundo,
        color: cor,
        fontFamily: GROSSA,
        fontSize: tam,
        borderRadius: 14,
        whiteSpace: "nowrap",
        transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * a})`,
        opacity: Math.min(1, a * 1.5),
        boxShadow: `0 8px 0 rgba(0,0,0,0.18)`,
      }}
    >
      {children}
    </div>
  );
};
