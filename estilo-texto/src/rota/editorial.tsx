// Kit "editorial": papel branco com grade, tipografia cinética preta/vermelha, fichas técnicas.
import "@fontsource/archivo-black/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/inter/800.css";
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";
import { FPS } from "./tempo";

export const E = {
  papel: "#F2F0EB",
  grade: "#E3DFD7",
  grade2: "#D6D0C4",
  tinta: "#141414",
  verm: "#E1262D",
  verde: "#0F6B43",
  cinza: "#8C877E",
  ouro: "#C99A49",
};
export const GROSSA = "'Archivo Black', sans-serif";
export const MONO = "'JetBrains Mono', monospace";
export const INTER = "Inter, sans-serif";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const rampa = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
export const mola = (t: number, t0: number, d = 14, m = 0.6) =>
  t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: d, mass: m } });
/** suaviza 0..1 */
export const suave = (x: number) => x * x * (3 - 2 * x);

// ===== Papel com grade + formas de arame =====
const projeta = (p: number[], ang: number, ang2: number, esc: number): [number, number] => {
  let [x, y, z] = p;
  const c = Math.cos(ang), s = Math.sin(ang);
  [x, z] = [x * c - z * s, x * s + z * c];
  const c2 = Math.cos(ang2), s2 = Math.sin(ang2);
  [y, z] = [y * c2 - z * s2, y * s2 + z * c2];
  const f = 4 / (4 + z);
  return [x * esc * f, y * esc * f];
};
const CUBO = {
  v: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z]))),
  a: [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]],
};
const PIRAMIDE = {
  v: [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [0, -1.2, 0]],
  a: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]],
};
export const Arame: React.FC<{ x: number; y: number; t: number; tipo?: "cubo" | "piramide"; esc?: number; op?: number; cor?: string }> = ({
  x,
  y,
  t,
  tipo = "cubo",
  esc = 60,
  op = 0.5,
  cor = E.verm,
}) => {
  const g = tipo === "cubo" ? CUBO : PIRAMIDE;
  const pts = g.v.map((p) => projeta(p, t * 0.6, 0.5 + Math.sin(t * 0.4) * 0.3, esc));
  return (
    <svg width={esc * 4} height={esc * 4} viewBox={`${-esc * 2} ${-esc * 2} ${esc * 4} ${esc * 4}`} style={{ position: "absolute", left: x - esc * 2, top: y - esc * 2, opacity: op }}>
      {g.a.map(([i, j], k) => (
        <line key={k} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} stroke={cor} strokeWidth={2.5} />
      ))}
    </svg>
  );
};

export const Papel: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: E.papel }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {Array.from({ length: 28 }, (_, i) => (
        <line key={"v" + i} x1={i * 40} y1={0} x2={i * 40} y2={1920} stroke={i % 5 === 0 ? E.grade2 : E.grade} strokeWidth={i % 5 === 0 ? 1.6 : 1} />
      ))}
      {Array.from({ length: 49 }, (_, i) => (
        <line key={"h" + i} x1={0} y1={i * 40} x2={1080} y2={i * 40} stroke={i % 5 === 0 ? E.grade2 : E.grade} strokeWidth={i % 5 === 0 ? 1.6 : 1} />
      ))}
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 55%, rgba(120,110,95,0.18) 100%)" }} />
    <Arame x={150} y={1620} t={t} tipo="cubo" esc={55} op={0.35} />
    <Arame x={940} y={1540} t={t + 3} tipo="piramide" esc={50} op={0.35} />
  </AbsoluteFill>
);

/** Marca d'água no estilo da referência: logo + @ em letra de máquina. */
export const MarcaEd: React.FC<{ ficha?: string }> = ({ ficha }) => (
  <>
    <div style={{ position: "absolute", top: 120, left: 70, display: "flex", alignItems: "center", gap: 16 }}>
      <Img src={staticFile("rota-logo.png")} style={{ width: 58, height: 58, borderRadius: 29 }} />
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 2, color: E.tinta }}>@_ROTAPROSPERA</div>
    </div>
    {ficha && (
      <div style={{ position: "absolute", top: 136, right: 70, fontFamily: MONO, fontWeight: 500, fontSize: 20, color: E.cinza, letterSpacing: 2 }}>
        {ficha}
      </div>
    )}
  </>
);

// ===== Tipografia cinética =====
/** Palavra que entra com borrão de movimento. */
export const Bater: React.FC<{
  t: number;
  t0: number;
  children: React.ReactNode;
  x?: number;
  y: number;
  tam?: number;
  cor?: string;
  brilho?: boolean;
  de?: number; // direção da entrada (1 direita, -1 esquerda)
  alinhar?: "center" | "left";
  fonte?: string;
  sai?: number; // momento de sair (opcional)
  largura?: number;
}> = ({ t, t0, children, x = 540, y, tam = 120, cor = E.tinta, brilho = false, de = 1, alinhar = "center", fonte = GROSSA, sai, largura = 960 }) => {
  if (t < t0) return null;
  const k = suave(rampa(t, t0, t0 + 0.32));
  const s = sai !== undefined ? suave(rampa(t, sai, sai + 0.25)) : 0;
  const blur = (1 - k) * 26 + s * 20;
  return (
    <div
      style={{
        position: "absolute",
        left: alinhar === "center" ? x - largura / 2 : x,
        top: y,
        width: largura,
        textAlign: alinhar,
        fontFamily: fonte,
        fontSize: tam,
        lineHeight: 1.02,
        color: cor,
        letterSpacing: fonte === GROSSA ? -1 : 0,
        opacity: k * (1 - s),
        transform: `translateX(${(1 - k) * 160 * de - s * 120 * de}px) scaleX(${1 + (1 - k) * 0.25})`,
        filter: `blur(${blur}px)`,
        textShadow: brilho ? `0 0 ${tam * 0.25}px ${cor}66` : "none",
      }}
    >
      {children}
    </div>
  );
};

/** Etiqueta pequena em letra de máquina, digitada. */
export const Rotulo: React.FC<{ t: number; t0: number; x: number; y: number; texto: string; cor?: string; tam?: number }> = ({
  t,
  t0,
  x,
  y,
  texto,
  cor = E.cinza,
  tam = 22,
}) => {
  if (t < t0) return null;
  const n = Math.floor(rampa(t, t0, t0 + Math.min(0.8, texto.length * 0.03)) * texto.length);
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontWeight: 500, fontSize: tam, letterSpacing: 2, color: cor, whiteSpace: "nowrap" }}>
      {texto.slice(0, n)}
    </div>
  );
};

/** Cantoneiras de enquadramento. */
export const Cantos: React.FC<{ x: number; y: number; w: number; h: number; op: number; cor?: string }> = ({ x, y, w, h, op, cor = E.tinta }) => {
  const L = 46;
  const st = { position: "absolute" as const, width: L, height: L, borderColor: cor, borderStyle: "solid", opacity: op };
  return (
    <>
      <div style={{ ...st, left: x, top: y, borderWidth: "4px 0 0 4px" }} />
      <div style={{ ...st, left: x + w - L, top: y, borderWidth: "4px 4px 0 0" }} />
      <div style={{ ...st, left: x, top: y + h - L, borderWidth: "0 0 4px 4px" }} />
      <div style={{ ...st, left: x + w - L, top: y + h - L, borderWidth: "0 4px 4px 0" }} />
    </>
  );
};

/** Caixa de fluxograma. */
export const Caixa: React.FC<{
  t: number;
  t0: number;
  x: number;
  y: number;
  w: number;
  h?: number;
  texto: string;
  cheia?: string; // cor de fundo (caixa preenchida)
  cor?: string;
  tam?: number;
  tracejada?: boolean;
  num?: string;
}> = ({ t, t0, x, y, w, h = 96, texto, cheia, cor = E.tinta, tam = 30, tracejada, num }) => {
  const k = mola(t, t0, 13);
  if (t < t0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
      {num && <div style={{ position: "absolute", top: -30, left: 0, fontFamily: MONO, fontSize: 18, color: E.cinza }}>{num}</div>}
      <div
        style={{
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          border: `4px ${tracejada ? "dashed" : "solid"} ${cheia ?? cor}`,
          background: cheia ?? "rgba(255,255,255,0.7)",
          color: cheia ? "#fff" : cor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: GROSSA,
          fontSize: tam,
          lineHeight: 1.05,
          borderRadius: 6,
          boxShadow: cheia ? `0 0 26px ${cheia}55` : "4px 4px 0 rgba(0,0,0,0.08)",
          padding: "0 8px",
        }}
      >
        {texto}
      </div>
    </div>
  );
};

/** Seta reta (desenhada). */
export const Seta: React.FC<{ t: number; t0: number; x1: number; y1: number; x2: number; y2: number; cor?: string }> = ({ t, t0, x1, y1, x2, y2, cor = E.cinza }) => {
  const k = rampa(t, t0, t0 + 0.25);
  if (k <= 0) return null;
  const xe = x1 + (x2 - x1) * k, ye = y1 + (y2 - y1) * k;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const a = 14;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={cor} strokeWidth={4} />
      {k > 0.95 && (
        <polygon
          points={`${x2},${y2} ${x2 - a * Math.cos(ang - 0.45)},${y2 - a * Math.sin(ang - 0.45)} ${x2 - a * Math.cos(ang + 0.45)},${y2 - a * Math.sin(ang + 0.45)}`}
          fill={cor}
        />
      )}
    </svg>
  );
};

/** Risco ondulado de caneta vermelha que corta uma linha. */
export const RiscoOnda: React.FC<{ t: number; t0: number; x: number; y: number; w: number; cor?: string; dur?: number }> = ({
  t,
  t0,
  x,
  y,
  w,
  cor = E.verm,
  dur = 0.6,
}) => {
  const k = rampa(t, t0, t0 + dur);
  if (k <= 0) return null;
  let d = `M ${x} ${y}`;
  for (let i = 1; i <= 40; i++) {
    const xx = x + (w * i) / 40;
    d += ` L ${xx} ${y + Math.sin(i * 1.3) * 9 + Math.sin(i * 0.37) * 6}`;
  }
  const L = w * 1.15;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={d} fill="none" stroke={cor} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} style={{ filter: `drop-shadow(0 0 6px ${cor}88)` }} />
    </svg>
  );
};

/** Carimbo inclinado. */
export const CarimboEd: React.FC<{ t: number; t0: number; x: number; y: number; texto: string; cor?: string; tam?: number; ang?: number }> = ({
  t,
  t0,
  x,
  y,
  texto,
  cor = E.verm,
  tam = 54,
  ang = -8,
}) => {
  if (t < t0) return null;
  const k = mola(t, t0, 9);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${ang}deg) scale(${2 - k})`,
        opacity: Math.min(1, k * 2),
        border: `6px solid ${cor}`,
        color: cor,
        fontFamily: GROSSA,
        fontSize: tam,
        padding: "4px 26px",
        borderRadius: 10,
        background: "rgba(242,240,235,0.85)",
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );
};

/** Seta em arco desenhada à mão, com bolinha no começo. */
export const ArcoMao: React.FC<{ t: number; t0: number; x1: number; y1: number; x2: number; y2: number; alt: number; cor?: string; dur?: number }> = ({
  t,
  t0,
  x1,
  y1,
  x2,
  y2,
  alt,
  cor = E.verm,
  dur = 0.8,
}) => {
  const k = suave(rampa(t, t0, t0 + dur));
  if (t < t0) return null;
  const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - alt;
  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  const L = Math.hypot(x2 - x1, y2 - y1) + alt * 1.6;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <circle cx={x1} cy={y1} r={16} fill="none" stroke={cor} strokeWidth={4} />
      <circle cx={x1} cy={y1} r={6} fill={cor} />
      <path d={d} fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} />
      {k > 0.97 && <circle cx={x2} cy={y2} r={9} fill={cor} />}
    </svg>
  );
};

/** Caixa de digitação com cursor (estilo prompt). */
export const Digitando: React.FC<{ t: number; t0: number; x: number; y: number; w: number; texto: string; dur?: number; tam?: number }> = ({
  t,
  t0,
  x,
  y,
  w,
  texto,
  dur = 1,
  tam = 40,
}) => {
  if (t < t0) return null;
  const k = mola(t, t0, 14);
  const n = Math.floor(rampa(t, t0 + 0.1, t0 + 0.1 + dur) * texto.length);
  const cursor = Math.floor(t * 3) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        boxSizing: "border-box",
        border: `3px solid ${E.tinta}`,
        background: "#fff",
        padding: "22px 26px",
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: tam,
        color: E.tinta,
        opacity: k,
        transform: `scale(${0.95 + 0.05 * k})`,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.1)",
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ color: E.verm }}>›</span> {texto.slice(0, n)}
      <span style={{ opacity: cursor ? 1 : 0 }}>|</span>
    </div>
  );
};
