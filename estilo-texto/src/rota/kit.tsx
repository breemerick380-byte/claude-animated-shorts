// Kit visual Rota Próspera (estilo grade + bonequinho + karaokê). Usado pelos vídeos 02 em diante.
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";

import { ANTES, FPS, Frase } from "./tempo";
export * from "./tempo";


// ===== Cores =====
export const K = {
  fundo: "#040B07",
  grade: "#1C5A3A",
  ouro: "#E8C46A",
  ouroEsc: "#C99A49",
  creme: "#F4EBD9",
  verde: "#4BE08F",
  verm: "#E0533D",
  card: "#0A1711",
};
export const F = "Inter, sans-serif";
export const brilho = (c: string, r = 18) => `drop-shadow(0 0 ${r}px ${c})`;

// ===== utilidades de tempo =====
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const mola = (t: number, t0: number, d = 13, m = 0.7) =>
  t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: d, mass: m } });
export const rampa = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
export const reais = (v: number) => "R$ " + Math.round(v).toLocaleString("pt-BR");

// ===== Fundo: grade com perspectiva =====
export const Fundo: React.FC<{ t: number }> = ({ t }) => {
  const H = 1180; // horizonte
  const desl = (t * 0.35) % 1;
  const linhasH = Array.from({ length: 14 }, (_, i) => {
    const z = (i + desl) / 14;
    return H + Math.pow(z, 2.2) * (1920 - H);
  });
  const vx = 540;
  return (
    <AbsoluteFill style={{ background: K.fundo }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="chao" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={K.grade} stopOpacity="0" />
            <stop offset="1" stopColor={K.grade} stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="luz" cx="50%" cy="45%" r="60%">
            <stop offset="0" stopColor="#0F3A26" stopOpacity="0.8" />
            <stop offset="1" stopColor={K.fundo} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#luz)" />
        {/* grade de parede */}
        {Array.from({ length: 13 }, (_, i) => (
          <line key={"v" + i} x1={i * 90} y1={0} x2={i * 90} y2={H} stroke={K.grade} strokeOpacity={0.18} strokeWidth={2} />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <line key={"h" + i} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke={K.grade} strokeOpacity={0.18} strokeWidth={2} />
        ))}
        {/* chão */}
        <g stroke="url(#chao)" strokeWidth={3}>
          {Array.from({ length: 21 }, (_, i) => {
            const xb = -900 + i * 144;
            return <line key={"p" + i} x1={vx + (xb - vx) * 0.04} y1={H} x2={xb} y2={1920} />;
          })}
          {linhasH.map((y, i) => (
            <line key={"c" + i} x1={0} y1={y} x2={1080} y2={y} />
          ))}
        </g>
        <line x1={0} y1={H} x2={1080} y2={H} stroke={K.verde} strokeOpacity={0.35} strokeWidth={2} />
      </svg>
    </AbsoluteFill>
  );
};

// ===== Texto karaokê no topo =====
export const limpa = (w: string) => w.toLowerCase().replace(/[^a-zà-ú0-9$]/gi, "");
export const Karaoke: React.FC<{ t: number; FRASES: Frase[]; DURACAO: number; destaque: Set<string> }> = ({ t, FRASES, DURACAO, destaque }) => {
  let fi = 0;
  FRASES.forEach((f, i) => {
    if (f.palavras[0].s - ANTES - 0.05 <= t) fi = i;
  });
  const f = FRASES[fi];
  const ini = f.palavras[0].s - ANTES - 0.05;
  const ent = mola(t, ini, 16, 0.5);
  const fimTudo = t > DURACAO - 0.4 ? rampa(t, DURACAO - 0.4, DURACAO) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 230,
        fontFamily: F,
        fontWeight: 900,
        fontSize: 64,
        lineHeight: 1.18,
        color: K.creme,
        opacity: ent * (1 - fimTudo),
        transform: `translateY(${(1 - ent) * 24}px)`,
      }}
    >
      {f.palavras.map((p, i) => {
        const dito = t >= p.s - ANTES;
        const agora = dito && t < p.e + 0.05;
        const ouro = /\d/.test(p.w) || destaque.has(limpa(p.w));
        const cor = dito ? (ouro ? K.ouro : K.creme) : K.creme;
        return (
          <span
            key={fi + "-" + i}
            style={{
              display: "inline-block",
              marginRight: 18,
              color: cor,
              opacity: dito ? 1 : 0.28,
              transform: `scale(${agora ? 1.06 : 1})`,
              textShadow: dito && ouro ? `0 0 22px ${K.ouroEsc}99` : "none",
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};

export const Marca: React.FC = () => (
  <div style={{ position: "absolute", top: 130, left: 80, display: "flex", alignItems: "center", gap: 18 }}>
    <Img src={staticFile("rota-logo.png")} style={{ width: 70, height: 70, borderRadius: 35, border: `2px solid ${K.ouroEsc}` }} />
    <div style={{ fontFamily: F, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: K.ouroEsc }}>ROTA PRÓSPERA</div>
  </div>
);

// ===== Bonequinho =====
type Pose = { bE: number; bD: number; cab: number };
export const POSES: Record<string, Pose> = {
  normal: { bE: 18, bD: -18, cab: 0 },
  triste: { bE: 6, bD: -6, cab: 18 },
  feliz: { bE: 150, bD: -150, cab: -4 },
  aponta: { bE: 18, bD: -100, cab: 0 },
};
export const misturaPose = (a: Pose, b: Pose, k: number): Pose => ({
  bE: a.bE + (b.bE - a.bE) * k,
  bD: a.bD + (b.bD - a.bD) * k,
  cab: a.cab + (b.cab - a.cab) * k,
});
export const Boneco: React.FC<{
  x: number;
  y: number;
  esc?: number;
  pose: Pose;
  cor?: string;
  aceso?: number;
  balanco?: number;
  aceno?: number;
}> = ({ x, y, esc = 1, pose, cor = K.creme, aceso = 1, balanco = 0, aceno = 0 }) => {
  const braco = (ang: number, lado: number) => {
    const r = ((ang + 0) * Math.PI) / 180;
    const L = 110;
    return { x2: lado * 0 + Math.sin(r) * L, y2: -235 + Math.cos(r) * L };
  };
  const bD = { ...pose, bD: pose.bD + aceno };
  const e = braco(pose.bE, -1);
  const d = braco(bD.bD, 1);
  return (
    <svg
      width={400}
      height={460}
      viewBox="-200 -400 400 460"
      style={{
        position: "absolute",
        left: x - 200 * esc,
        top: y - 400 * esc,
        width: 400 * esc,
        height: 460 * esc,
        overflow: "visible",
        filter: aceso > 0.5 ? brilho(K.ouroEsc + "aa", 16) : "none",
        opacity: 0.35 + 0.65 * aceso,
      }}
    >
      <g
        stroke={cor}
        strokeWidth={15}
        strokeLinecap="round"
        fill="none"
        transform={`translate(0 ${Math.sin(balanco) * 4})`}
      >
        <circle cx={0} cy={-300 + pose.cab * 0.6} r={36} transform={`rotate(${pose.cab * 0.6} 0 -262)`} fill={K.fundo} />
        <line x1={0} y1={-262} x2={0} y2={-130} />
        <line x1={0} y1={-130} x2={-42} y2={0} />
        <line x1={0} y1={-130} x2={42} y2={0} />
        <line x1={0} y1={-235} x2={e.x2} y2={e.y2} />
        <line x1={0} y1={-235} x2={d.x2} y2={d.y2} />
      </g>
    </svg>
  );
};

// ===== Peças =====
export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  borda?: string;
  children: React.ReactNode;
  op?: number;
  esc?: number;
  style?: React.CSSProperties;
}> = ({ x, y, w, h, borda = K.grade, children, op = 1, esc = 1, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: K.card + "ee",
      border: `3px solid ${borda}`,
      borderRadius: 26,
      boxSizing: "border-box",
      padding: "26px 34px",
      opacity: op,
      transform: `scale(${esc})`,
      fontFamily: F,
      color: K.creme,
      boxShadow: `0 0 40px ${borda}44`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Tag: React.FC<{ x: number; y: number; cor: string; op: number; esc?: number; children: React.ReactNode; centro?: boolean }> = ({
  x,
  y,
  cor,
  op,
  esc = 1,
  children,
  centro = true,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(${centro ? "-50%" : "0"}, 0) scale(${esc}) rotate(-2deg)`,
      opacity: op,
      background: cor,
      color: cor === K.ouro ? K.fundo : "#fff",
      fontFamily: F,
      fontWeight: 900,
      fontSize: 44,
      padding: "12px 28px",
      borderRadius: 14,
      whiteSpace: "nowrap",
      boxShadow: `0 0 30px ${cor}88`,
    }}
  >
    {children}
  </div>
);

