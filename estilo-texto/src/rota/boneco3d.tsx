// Kit "historinha desenhada com volume" (estilo M): bonecos com sombra e brilho (cara de 3D),
// olhos grandes, boca que mexe quando fala. Desenhados em SVG, com o pé no chão em (x, chao).
import React from "react";
import { Easing, interpolate } from "remotion";

export const C = {
  tinta: "#1E1A24",
  peleMorena: "#B87A52",
  peleClara: "#E9B994",
  peleMedia: "#CF9668",
  branco: "#FFFFFF",
};

export const suave = (t: number, pts: [number, number][]) => {
  if (pts.length === 1) return pts[0][1];
  return interpolate(
    t,
    pts.map((p) => p[0]),
    pts.map((p) => p[1]),
    { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
};

export type Tipo = {
  pernaH: number;
  troncoH: number;
  troncoW: number;
  cabR: number;
  braco: number;
  bracoW: number;
  pele: string;
  camisa: string;
  calca: string;
  vestido?: string;
  saiaH?: number;
  cabelo: "curto" | "lambido" | "chiquinhas" | "rabo" | "longo";
  corCabelo: string;
  crianca?: boolean;
  oculos?: boolean;
  relogio?: boolean;
  colete?: string;
  mochila?: string;
  bolsa?: string;
  barba?: boolean;
  gola?: string;
};

export type Pose = {
  x: number;
  humor: number; // -1 triste … 1 feliz
  bE: number; // ângulo do braço do lado esquerdo da tela (0 = pra baixo, 90 = aberto, negativo cruza o corpo)
  bD: number;
  olhar?: number; // -1 … 1
  cabeca?: number;
  fala?: boolean;
  pulo?: number;
  agacha?: number; // 0 … 1
  suor?: number; // 0 … 1
  lagrima?: number; // 0 … 1
  susto?: number; // 0 … 1
  bravo?: number; // 0 … 1
  cartao?: string; // cor do cartão na mão esquerda
  escala?: number;
  op?: number;
};

/** Sombras e brilhos usados por todos os bonecos (colocar uma vez dentro do <svg>). */
export const DefsVolume: React.FC = () => (
  <defs>
    <linearGradient id="somb" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#000" stopOpacity="0" />
      <stop offset="0.55" stopColor="#000" stopOpacity="0.04" />
      <stop offset="1" stopColor="#000" stopOpacity="0.34" />
    </linearGradient>
    <radialGradient id="luz" cx="0.32" cy="0.25" r="0.6">
      <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="baixo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.28" />
    </linearGradient>
  </defs>
);

/** Desenha a forma, depois sombra do lado direito e brilho do lado esquerdo (dá volume). */
const Volume: React.FC<{ children: (fill: string) => React.ReactNode; cor: string; baixo?: boolean }> = ({ children, cor, baixo }) => (
  <>
    {children(cor)}
    {children("url(#somb)")}
    {baixo && children("url(#baixo)")}
    {children("url(#luz)")}
  </>
);

export const Pessoa: React.FC<{
  t: number;
  tipo: Tipo;
  pose: Pose;
  chao: number;
  parte?: "tudo" | "corpo" | "bracos";
  semente?: number;
}> = ({ t, tipo: m, pose, chao, parte = "tudo", semente = 0 }) => {
  const k = pose.escala ?? 1;
  const ag = pose.agacha ?? 0;
  const humor = pose.humor;
  const susto = pose.susto ?? 0;
  const bravo = pose.bravo ?? 0;
  const respira = Math.sin(t * 2.2 + semente) * 3;
  const pernaH = m.pernaH * (1 - 0.55 * ag);
  const quadril = -pernaH;
  const caido = humor < 0 ? -humor * 10 : 0;
  const tTopo = quadril - m.troncoH + respira + caido;
  const ombroY = tTopo + m.bracoW * 0.9;
  const ombroX = m.troncoW / 2 - m.bracoW * 0.45;
  const r = m.cabR;
  const hx = 0;
  const hy = tTopo - r * 0.78;
  const corpo = parte !== "bracos";
  const bracos = parte !== "corpo";

  const braco = (lado: -1 | 1, ang: number) => {
    const a = (ang * Math.PI) / 180;
    const x0 = lado * ombroX;
    const x1 = x0 + lado * Math.sin(a) * m.braco;
    const y1 = ombroY + Math.cos(a) * m.braco;
    const xm = x0 + (x1 - x0) * 0.42;
    const ym = ombroY + (y1 - ombroY) * 0.42;
    const xr = x0 + (x1 - x0) * 0.82;
    const yr = ombroY + (y1 - ombroY) * 0.82;
    return (
      <g key={lado}>
        <line x1={x0} y1={ombroY} x2={x1} y2={y1} stroke={m.pele} strokeWidth={m.bracoW * 0.78} strokeLinecap="round" />
        <line x1={x0} y1={ombroY} x2={xm} y2={ym} stroke={m.vestido ?? m.camisa} strokeWidth={m.bracoW} strokeLinecap="round" />
        <line x1={x0 + 4} y1={ombroY + 4} x2={xm + 4} y2={ym + 4} stroke="#000" strokeOpacity={0.12} strokeWidth={m.bracoW * 0.4} strokeLinecap="round" />
        {m.relogio && lado === -1 && <circle cx={xr} cy={yr} r={m.bracoW * 0.42} fill="#F2C14E" stroke="#B8862A" strokeWidth={4} />}
        <circle cx={x1} cy={y1} r={m.bracoW * 0.5} fill={m.pele} />
        <circle cx={x1 - 4} cy={y1 - 4} r={m.bracoW * 0.25} fill="#fff" opacity={0.18} />
        {pose.cartao && lado === -1 && (
          <g transform={`translate(${x1} ${y1}) rotate(${-20 + lado * 10})`}>
            <rect x={-34} y={-58} width={68} height={46} rx={7} fill={pose.cartao} stroke="#0003" strokeWidth={3} />
            <rect x={-26} y={-48} width={16} height={12} rx={2} fill="#E8D08A" />
          </g>
        )}
        {m.bolsa && lado === 1 && (
          <g>
            <path d={`M${x1 - 26} ${y1} Q ${x1} ${y1 - 50} ${x1 + 26} ${y1}`} stroke={C.tinta} strokeWidth={5} fill="none" />
            <rect x={x1 - 38} y={y1} width={76} height={58} rx={14} fill={m.bolsa} />
          </g>
        )}
      </g>
    );
  };

  // olhos
  const pisca = (((t + semente * 1.7) % 3.6) + 3.6) % 3.6 < 0.12 ? 0.12 : 1;
  const ox = (pose.olhar ?? 0) * r * 0.08;
  const sclX = r * (m.crianca ? 0.24 : 0.2) * (1 + susto * 0.15);
  const sclY = r * (m.crianca ? 0.29 : 0.24) * (1 + susto * 0.2) * pisca;
  const pupR = r * (m.crianca ? 0.13 : 0.11) * (1 - susto * 0.3);
  const ey = hy - r * 0.02;
  const bocaY = hy + r * 0.5;
  const abre = pose.fala ? 0.25 + Math.abs(Math.sin(t * 15 + semente)) * 0.75 : 0;
  const lagr = pose.lagrima ?? 0;
  const suor = pose.suor ?? 0;

  const cabeloFrente = () => {
    const c = m.corCabelo;
    if (m.cabelo === "curto")
      return (
        <path
          d={`M${hx - r * 1.03} ${hy - r * 0.05} C ${hx - r * 1.08} ${hy - r * 1.25}, ${hx + r * 1.08} ${hy - r * 1.25}, ${hx + r * 1.03} ${hy - r * 0.05}
              C ${hx + r * 0.9} ${hy - r * 0.5}, ${hx + r * 0.3} ${hy - r * 0.62}, ${hx - r * 0.1} ${hy - r * 0.5}
              C ${hx - r * 0.5} ${hy - r * 0.62}, ${hx - r * 0.92} ${hy - r * 0.45}, ${hx - r * 1.03} ${hy - r * 0.05} Z`}
          fill={c}
        />
      );
    if (m.cabelo === "lambido")
      return (
        <>
          <path
            d={`M${hx - r * 1.03} ${hy - r * 0.1} C ${hx - r * 1.05} ${hy - r * 1.3}, ${hx + r * 1.05} ${hy - r * 1.3}, ${hx + r * 1.03} ${hy - r * 0.1}
                C ${hx + r * 0.85} ${hy - r * 0.6}, ${hx - r * 0.85} ${hy - r * 0.6}, ${hx - r * 1.03} ${hy - r * 0.1} Z`}
            fill={c}
          />
          <path d={`M${hx - r * 0.6} ${hy - r * 0.85} Q ${hx} ${hy - r * 1.05} ${hx + r * 0.6} ${hy - r * 0.85}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={8} fill="none" strokeLinecap="round" />
          {m.oculos && (
            <g>
              <ellipse cx={hx - r * 0.36} cy={hy - r * 0.78} rx={r * 0.3} ry={r * 0.17} fill="#111" />
              <ellipse cx={hx + r * 0.36} cy={hy - r * 0.78} rx={r * 0.3} ry={r * 0.17} fill="#111" />
              <line x1={hx - r * 0.08} y1={hy - r * 0.8} x2={hx + r * 0.08} y2={hy - r * 0.8} stroke="#111" strokeWidth={6} />
              <ellipse cx={hx - r * 0.44} cy={hy - r * 0.83} rx={r * 0.1} ry={r * 0.05} fill="#fff" opacity={0.5} />
            </g>
          )}
        </>
      );
    if (m.cabelo === "chiquinhas")
      return (
        <>
          <path
            d={`M${hx - r * 1.02} ${hy - r * 0.05} C ${hx - r * 1.05} ${hy - r * 1.25}, ${hx + r * 1.05} ${hy - r * 1.25}, ${hx + r * 1.02} ${hy - r * 0.05}
                C ${hx + r * 0.7} ${hy - r * 0.62}, ${hx - r * 0.7} ${hy - r * 0.62}, ${hx - r * 1.02} ${hy - r * 0.05} Z`}
            fill={c}
          />
          {[-1, 1].map((l) => (
            <circle key={l} cx={hx + l * r * 0.72} cy={hy - r * 0.78} r={r * 0.13} fill="#FF6FA8" />
          ))}
        </>
      );
    if (m.cabelo === "rabo")
      return (
        <path
          d={`M${hx - r * 1.03} ${hy - r * 0.05} C ${hx - r * 1.05} ${hy - r * 1.28}, ${hx + r * 1.05} ${hy - r * 1.28}, ${hx + r * 1.03} ${hy - r * 0.05}
              C ${hx + r * 0.8} ${hy - r * 0.55}, ${hx - r * 0.8} ${hy - r * 0.55}, ${hx - r * 1.03} ${hy - r * 0.05} Z`}
          fill={c}
        />
      );
    // longo (franja de lado)
    return (
      <path
        d={`M${hx - r * 1.06} ${hy + r * 0.2} C ${hx - r * 1.12} ${hy - r * 1.3}, ${hx + r * 1.12} ${hy - r * 1.3}, ${hx + r * 1.06} ${hy + r * 0.2}
            C ${hx + r * 0.95} ${hy - r * 0.4}, ${hx + r * 0.2} ${hy - r * 0.75}, ${hx - r * 0.35} ${hy - r * 0.45}
            C ${hx - r * 0.7} ${hy - r * 0.2}, ${hx - r * 0.95} ${hy - r * 0.1}, ${hx - r * 1.06} ${hy + r * 0.2} Z`}
        fill={c}
      />
    );
  };

  const cabeloAtras = () => {
    const c = m.corCabelo;
    if (m.cabelo === "chiquinhas")
      return [-1, 1].map((l) => (
        <g key={l}>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={hx + l * (r * 1.12 + Math.cos(i * 1.3) * r * 0.22)} cy={hy - r * 0.6 + Math.sin(i * 1.3) * r * 0.22} r={r * 0.32} fill={c} />
          ))}
          <circle cx={hx + l * r * 1.12} cy={hy - r * 0.6} r={r * 0.36} fill={c} />
        </g>
      ));
    if (m.cabelo === "rabo")
      return <ellipse cx={hx + r * 1.05} cy={hy + r * 0.05} rx={r * 0.32} ry={r * 0.75} fill={c} transform={`rotate(-18 ${hx + r * 1.05} ${hy + r * 0.05})`} />;
    if (m.cabelo === "longo")
      return <rect x={hx - r * 1.12} y={hy - r * 0.6} width={r * 2.24} height={r * 2.05} rx={r * 0.7} fill={c} />;
    return null;
  };

  const saiaTopo = quadril - m.troncoH * 0.3 + respira + caido;

  return (
    <g transform={`translate(${pose.x} ${chao - (pose.pulo ?? 0)}) scale(${k})`} opacity={pose.op ?? 1}>
      {corpo && (
        <>
          {/* sombra no chão */}
          <ellipse cx={0} cy={4} rx={m.troncoW * 0.75} ry={m.troncoW * 0.12} fill="#000" opacity={0.25} />
          {/* pernas */}
          {[-1, 1].map((l) => (
            <g key={l}>
              <rect
                x={l * m.troncoW * 0.2 - m.bracoW * 0.6}
                y={-pernaH - 6}
                width={m.bracoW * 1.2}
                height={pernaH}
                rx={m.bracoW * 0.5}
                fill={m.vestido ? m.pele : m.calca}
              />
              <ellipse cx={l * m.troncoW * 0.24} cy={-8} rx={m.bracoW * 0.95} ry={m.bracoW * 0.42} fill={C.tinta} />
            </g>
          ))}
          {m.mochila && <rect x={-m.troncoW * 0.62} y={tTopo + 20} width={m.troncoW * 1.24} height={m.troncoH * 0.75} rx={30} fill={m.mochila} />}
          {cabeloAtras()}
          {/* tronco */}
          <Volume cor={m.vestido ?? m.camisa} baixo>
            {(f) => <rect x={-m.troncoW / 2} y={tTopo} width={m.troncoW} height={quadril - tTopo + 12} rx={m.troncoW * 0.32} fill={f} />}
          </Volume>
          {m.vestido && (
            <Volume cor={m.vestido}>
              {(f) => (
                <path
                  d={`M${-m.troncoW * 0.48} ${saiaTopo} L${m.troncoW * 0.48} ${saiaTopo} L${m.troncoW * 0.78} ${quadril + (m.saiaH ?? 60)} Q 0 ${quadril + (m.saiaH ?? 60) + 18} ${-m.troncoW * 0.78} ${quadril + (m.saiaH ?? 60)} Z`}
                  fill={f}
                />
              )}
            </Volume>
          )}
          {m.colete && (
            <>
              <rect x={-m.troncoW / 2} y={tTopo + 10} width={m.troncoW * 0.3} height={quadril - tTopo} rx={20} fill={m.colete} />
              <rect x={m.troncoW * 0.2} y={tTopo + 10} width={m.troncoW * 0.3} height={quadril - tTopo} rx={20} fill={m.colete} />
              <rect x={-m.troncoW * 0.42} y={tTopo + m.troncoH * 0.32} width={m.troncoW * 0.18} height={m.troncoH * 0.1} rx={4} fill="#fff" opacity={0.85} />
            </>
          )}
          {m.mochila && [-1, 1].map((l) => <rect key={l} x={l * m.troncoW * 0.3 - 9} y={tTopo + 4} width={18} height={m.troncoH * 0.6} rx={9} fill={m.mochila} />)}
          {m.gola && (
            <path d={`M${-r * 0.42} ${tTopo + 4} L0 ${tTopo + r * 0.42} L${r * 0.42} ${tTopo + 4} Z`} fill={m.gola} />
          )}
          {/* pescoço */}
          <rect x={-r * 0.22} y={hy + r * 0.7} width={r * 0.44} height={tTopo - hy - r * 0.62} fill={m.pele} />
          {/* cabeça */}
          <g transform={`rotate(${(pose.cabeca ?? 0) + (humor < -0.3 ? -humor * 5 : 0)} ${hx} ${hy + r})`}>
            {[-1, 1].map((l) => (
              <ellipse key={l} cx={hx + l * r * 0.98} cy={hy + r * 0.08} rx={r * 0.16} ry={r * 0.22} fill={m.pele} />
            ))}
            <Volume cor={m.pele}>{(f) => <ellipse cx={hx} cy={hy} rx={r} ry={r * 1.04} fill={f} />}</Volume>
            {m.barba && <path d={`M${hx - r * 0.9} ${hy + r * 0.2} Q ${hx} ${hy + r * 1.5} ${hx + r * 0.9} ${hy + r * 0.2} Q ${hx} ${hy + r * 0.75} ${hx - r * 0.9} ${hy + r * 0.2} Z`} fill="#2a1a12" opacity={0.22} />}
            {/* bochechas */}
            {[-1, 1].map((l) => (
              <ellipse key={l} cx={hx + l * r * 0.55} cy={hy + r * 0.3} rx={r * 0.17} ry={r * 0.1} fill="#FF7A7A" opacity={m.crianca ? 0.4 : 0.22} />
            ))}
            {/* olhos */}
            {[-1, 1].map((l) => (
              <g key={l}>
                <ellipse cx={hx + l * r * 0.36} cy={ey} rx={sclX} ry={sclY} fill="#fff" />
                {pisca > 0.5 && (
                  <>
                    <circle cx={hx + l * r * 0.36 + ox} cy={ey + r * 0.03} r={pupR} fill="#3A2418" />
                    <circle cx={hx + l * r * 0.36 + ox} cy={ey + r * 0.03} r={pupR * 0.55} fill="#120A06" />
                    <circle cx={hx + l * r * 0.36 + ox - pupR * 0.35} cy={ey - pupR * 0.3} r={pupR * 0.3} fill="#fff" />
                  </>
                )}
                {/* sobrancelha: triste sobe no meio, brava desce no meio */}
                <line
                  x1={hx + l * r * 0.16}
                  y1={ey - sclY - r * 0.1 - (humor < 0 ? -humor * r * 0.12 : 0) + bravo * r * 0.12 - susto * r * 0.12}
                  x2={hx + l * r * 0.56}
                  y2={ey - sclY - r * 0.1 + (humor < 0 ? -humor * r * 0.04 : -humor * r * 0.03) - bravo * r * 0.06 - susto * r * 0.12}
                  stroke={m.corCabelo === "#F3D27A" ? "#B98A3A" : C.tinta}
                  strokeWidth={r * 0.08}
                  strokeLinecap="round"
                />
              </g>
            ))}
            {/* lágrima */}
            {lagr > 0 && (
              <ellipse cx={hx - r * 0.42} cy={ey + sclY + r * 0.05 + lagr * r * 0.4} rx={r * 0.07} ry={r * 0.1} fill="#7FD3FF" opacity={Math.min(1, lagr * 3)} />
            )}
            {/* suor */}
            {suor > 0 &&
              [0, 1].map((i) => {
                const f = ((t * 0.9 + i * 0.5) % 1) * suor;
                return <path key={i} d={`M${hx + r * (0.62 + i * 0.25)} ${hy - r * 0.55 + f * r * 0.7} q ${r * 0.07} ${r * 0.14} 0 ${r * 0.2} q ${-r * 0.07} ${-r * 0.06} 0 ${-r * 0.2} Z`} fill="#8AD8FF" opacity={0.9} />;
              })}
            {/* nariz */}
            <ellipse cx={hx} cy={hy + r * 0.22} rx={r * 0.1} ry={r * 0.08} fill="#000" opacity={0.13} />
            {/* boca */}
            {abre > 0 ? (
              <ellipse cx={hx} cy={bocaY} rx={r * 0.2} ry={r * 0.04 + abre * r * 0.13} fill="#5A1E1E" />
            ) : susto > 0.4 ? (
              <ellipse cx={hx} cy={bocaY + r * 0.02} rx={r * 0.12} ry={r * 0.15} fill="#5A1E1E" />
            ) : humor > 0.75 ? (
              <path d={`M${hx - r * 0.3} ${bocaY - r * 0.05} Q ${hx} ${bocaY + r * 0.32} ${hx + r * 0.3} ${bocaY - r * 0.05} Z`} fill="#5A1E1E" />
            ) : (
              <path
                d={`M${hx - r * 0.24} ${bocaY} Q ${hx} ${bocaY + humor * r * 0.26} ${hx + r * 0.24} ${bocaY}`}
                stroke="#5A1E1E"
                strokeWidth={r * 0.07}
                strokeLinecap="round"
                fill="none"
              />
            )}
            {cabeloFrente()}
          </g>
        </>
      )}
      {bracos && (
        <>
          {braco(-1, pose.bE)}
          {braco(1, pose.bD)}
        </>
      )}
    </g>
  );
};

// ===== Elenco do vídeo 08 =====
export const JOAO: Tipo = {
  pernaH: 300, troncoH: 330, troncoW: 230, cabR: 108, braco: 270, bracoW: 54,
  pele: C.peleMorena, camisa: "#2F7D5B", calca: "#2E3A55", cabelo: "curto", corCabelo: "#1E1410", barba: true, gola: "#256548",
};
export const ALICE: Tipo = {
  pernaH: 150, troncoH: 185, troncoW: 150, cabR: 94, braco: 165, bracoW: 38,
  pele: C.peleMorena, camisa: "#B79CF0", calca: "#2E3A55", vestido: "#B79CF0", saiaH: 55, cabelo: "chiquinhas", corCabelo: "#1E1410",
  crianca: true, mochila: "#FF8DB8",
};
export const RICARDO: Tipo = {
  pernaH: 310, troncoH: 330, troncoW: 240, cabR: 104, braco: 275, bracoW: 56,
  pele: C.peleMedia, camisa: "#F4F4F6", calca: "#5A5F6E", cabelo: "lambido", corCabelo: "#3A2A1E", oculos: true, relogio: true, gola: "#DADBE2",
};
export const BIA: Tipo = {
  pernaH: 300, troncoH: 300, troncoW: 200, cabR: 100, braco: 250, bracoW: 46,
  pele: C.peleClara, camisa: "#D7263D", calca: "#D7263D", vestido: "#D7263D", saiaH: 110, cabelo: "longo", corCabelo: "#F3D27A", bolsa: "#1E1A24",
};
export const CAIXA: Tipo = {
  pernaH: 290, troncoH: 310, troncoW: 210, cabR: 100, braco: 250, bracoW: 48,
  pele: C.peleMedia, camisa: "#F7F3EC", calca: "#2E3A55", cabelo: "rabo", corCabelo: "#2A1A12", colete: "#D2353A",
};
export const FREGUES1: Tipo = { ...JOAO, camisa: "#6C7A96", calca: "#3B4256", cabelo: "curto", corCabelo: "#4A3A30", barba: false, gola: "#5D6A84", pele: C.peleMedia };
export const FREGUES2: Tipo = { ...BIA, vestido: "#E0A23B", camisa: "#E0A23B", corCabelo: "#2A1A12", pele: C.peleMorena, bolsa: undefined };
