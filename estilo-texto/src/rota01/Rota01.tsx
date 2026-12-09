import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ANTES, CENAS, DURACAO, ev, fimCena, FPS, FRASES, inicioCena, SONS } from "./linha";

export { DURACAO };
export const VOZ = "rota/rota01-voz.wav";
export const MUSICA = "rota/musica-tech.wav";

// ===== Cores =====
const K = {
  fundo: "#040B07",
  grade: "#1C5A3A",
  ouro: "#E8C46A",
  ouroEsc: "#C99A49",
  creme: "#F4EBD9",
  verde: "#4BE08F",
  verm: "#E0533D",
  card: "#0A1711",
};
const F = "Inter, sans-serif";
const brilho = (c: string, r = 18) => `drop-shadow(0 0 ${r}px ${c})`;

// ===== utilidades de tempo =====
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const mola = (t: number, t0: number, d = 13, m = 0.7) =>
  t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: d, mass: m } });
const rampa = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const reais = (v: number) => "R$ " + Math.round(v).toLocaleString("pt-BR");

// ===== Fundo: grade com perspectiva =====
const Fundo: React.FC<{ t: number }> = ({ t }) => {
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
const DESTAQUE = new Set([
  "ordem", "zerado", "plano", "reserva", "antes", "tudo", "empréstimo", "salva", "sobra", "joão", "importante", "mesmo",
]);
const limpa = (w: string) => w.toLowerCase().replace(/[^a-zà-ú0-9$]/gi, "");
const Karaoke: React.FC<{ t: number }> = ({ t }) => {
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
        const ouro = /\d/.test(p.w) || DESTAQUE.has(limpa(p.w));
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

const Marca: React.FC = () => (
  <div style={{ position: "absolute", top: 130, left: 80, display: "flex", alignItems: "center", gap: 18 }}>
    <Img src={staticFile("rota-logo.png")} style={{ width: 70, height: 70, borderRadius: 35, border: `2px solid ${K.ouroEsc}` }} />
    <div style={{ fontFamily: F, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: K.ouroEsc }}>ROTA PRÓSPERA</div>
  </div>
);

// ===== Bonequinho =====
type Pose = { bE: number; bD: number; cab: number };
const POSES: Record<string, Pose> = {
  normal: { bE: 18, bD: -18, cab: 0 },
  triste: { bE: 6, bD: -6, cab: 18 },
  feliz: { bE: 150, bD: -150, cab: -4 },
  aponta: { bE: 18, bD: -100, cab: 0 },
};
const misturaPose = (a: Pose, b: Pose, k: number): Pose => ({
  bE: a.bE + (b.bE - a.bE) * k,
  bD: a.bD + (b.bD - a.bD) * k,
  cab: a.cab + (b.cab - a.cab) * k,
});
const Boneco: React.FC<{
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
const Card: React.FC<{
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

const Tag: React.FC<{ x: number; y: number; cor: string; op: number; esc?: number; children: React.ReactNode; centro?: boolean }> = ({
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

// ===== Cenas =====
type CP = { t: number };

const C1: React.FC<CP> = ({ t }) => {
  const a = mola(t, 0.1);
  const fimDias = ev("c1", "10") + 0.3;
  const dias = interpolate(t, [0.5, fimDias], [0, 10], cl);
  const saldo = 2000 * (1 - dias / 10);
  const carimbo = mola(t, ev("c1", "presta"), 9);
  return (
    <>
      <Card x={110} y={700} w={860} op={a} esc={0.9 + 0.1 * a} borda={K.ouroEsc}>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 38 }}>
          <span>SALDO</span>
          <span style={{ color: saldo < 1 ? K.verm : K.ouro, fontWeight: 900 }}>{reais(saldo)}</span>
        </div>
        <div style={{ height: 26, background: "#163024", borderRadius: 13, margin: "16px 0 26px", overflow: "hidden" }}>
          <div style={{ width: `${(saldo / 2000) * 100}%`, height: "100%", background: K.ouro }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14 }}>
          {Array.from({ length: 30 }, (_, i) => {
            const usado = i < dias;
            const vazio = i >= 10 && carimbo > 0.1;
            return (
              <div
                key={i}
                style={{
                  height: 92,
                  borderRadius: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                  fontSize: 34,
                  background: usado ? K.ouro : "transparent",
                  color: usado ? K.fundo : vazio ? K.verm : "#5d7a6b",
                  border: `3px solid ${usado ? K.ouro : vazio ? K.verm : "#24463a"}`,
                }}
              >
                {i + 1}
              </div>
            );
          })}
        </div>
      </Card>
      <Tag x={540} y={1430} cor={K.verm} op={Math.min(1, carimbo * 2)} esc={1.6 - 0.6 * carimbo}>
        DIA 10: R$ 0 · FALTAM 20 DIAS
      </Tag>
    </>
  );
};

const C2: React.FC<CP> = ({ t }) => {
  const a = mola(t, ev("c2", "problema"));
  const risco = rampa(t, ev("c2", "nunca"), ev("c2", "nunca") + 0.35);
  const b = mola(t, ev("c2", "ordem"), 10);
  return (
    <>
      <Card x={140} y={720} w={800} op={a} esc={0.9 + 0.1 * a}>
        <div style={{ fontSize: 34, fontWeight: 800, color: "#8fa99b" }}>O PROBLEMA É...</div>
        <div style={{ fontSize: 60, fontWeight: 900, position: "relative", display: "inline-block", whiteSpace: "nowrap" }}>
          QUANTO VOCÊ GANHA
          <div
            style={{
              position: "absolute",
              left: -10,
              top: "52%",
              height: 10,
              width: `${risco * 104}%`,
              background: K.verm,
              borderRadius: 5,
              transform: "rotate(-3deg)",
            }}
          />
        </div>
      </Card>
      <Card x={140} y={1010} w={800} op={b} esc={0.85 + 0.15 * b} borda={K.ouro}>
        <div style={{ fontSize: 34, fontWeight: 800, color: K.ouroEsc }}>O PROBLEMA É...</div>
        <div style={{ fontSize: 60, fontWeight: 900, color: K.ouro, whiteSpace: "nowrap" }}>A ORDEM DO GASTO ✓</div>
      </Card>
    </>
  );
};

const C3: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c3");
  const a = mola(t, ini + 0.1);
  const tg = ev("c3", "ganha");
  const tp = ev("c3", "pagando");
  const tz = ev("c3", "zerado");
  const subir = rampa(t, tg, tg + 0.8);
  const descer = rampa(t, tp, tz);
  const saldo = 2000 * subir * (1 - descer);
  const triste = rampa(t, tz, tz + 0.5);
  const fichas = ["lanche", "aplicativo", "parcela", "outra"].map((w, i) => ({
    t0: ev("c3", w),
    nome: ["LANCHE", "APLICATIVO", "PARCELA", "PARCELA"][i],
  }));
  const vinte = mola(t, ev("c3", "20"), 10);
  return (
    <>
      <Boneco x={290} y={1470} esc={1.05} pose={misturaPose(POSES.normal, POSES.triste, triste)} balanco={t * 3} />
      <Tag x={290} y={930} cor={K.ouro} op={a}>
        JOÃO
      </Tag>
      <Card x={520} y={760} w={480} op={a} borda={saldo < 1 && triste > 0 ? K.verm : K.ouroEsc}>
        <div style={{ fontSize: 34, fontWeight: 800, color: "#8fa99b" }}>SALDO</div>
        <div style={{ fontSize: 76, fontWeight: 900, color: triste > 0.5 ? K.verm : K.ouro }}>{reais(saldo)}</div>
      </Card>
      {fichas.map((f, i) => {
        const k = t - f.t0;
        if (k < 0 || k > 1.6) return null;
        const p = k / 1.6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 600 + (i % 2) * 120,
              top: 980 + p * 260,
              opacity: interpolate(p, [0, 0.1, 0.75, 1], [0, 1, 1, 0]),
              fontFamily: F,
              fontWeight: 900,
              fontSize: 40,
              color: "#fff",
              background: K.verm,
              padding: "10px 22px",
              borderRadius: 40,
              transform: `rotate(${(i % 2 ? 1 : -1) * 6}deg)`,
            }}
          >
            − {f.nome}
          </div>
        );
      })}
      <Tag x={760} y={1320} cor={K.verm} op={Math.min(1, vinte * 2)} esc={1.5 - 0.5 * vinte}>
        +20 DIAS SEM NADA
      </Tag>
    </>
  );
};

const ITENS = [
  { w: "moradia", nome: "Moradia", v: 700 },
  { w: "mercado", nome: "Mercado", v: 500 },
  { w: "luz", nome: "Luz, água, internet", v: 250 },
  { w: "transporte", nome: "Transporte", v: 200 },
  { w: "parcela", nome: "Parcela da dívida", v: 150 },
  { w: "lazer", nome: "Lazer", v: 100 },
];
const C4: React.FC<CP> = ({ t }) => {
  const a = mola(t, ev("c4", "plano") - 0.1);
  let usado = 0;
  const linhas = ITENS.map((it) => {
    const t0 = ev("c4", it.w);
    const k = mola(t, t0, 15, 0.5);
    usado += it.v * rampa(t, t0, t0 + 0.4);
    return { ...it, k };
  });
  const sobra = 2000 - usado;
  return (
    <Card x={90} y={640} w={900} op={a} esc={0.9 + 0.1 * a} borda={K.ouroEsc}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40, fontWeight: 900, marginBottom: 14 }}>
        <span style={{ color: K.ouro }}>PLANO</span>
        <span>R$ 2.000</span>
      </div>
      {linhas.map((l, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 46,
            fontWeight: 800,
            padding: "12px 0",
            borderTop: "2px solid #1f3a2e",
            opacity: l.k,
            transform: `translateX(${(1 - l.k) * -60}px)`,
          }}
        >
          <span>{l.nome}</span>
          <span style={{ color: K.ouro, fontWeight: 900 }}>{reais(l.v)}</span>
        </div>
      ))}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 50,
          fontWeight: 900,
          marginTop: 12,
          paddingTop: 16,
          borderTop: `4px solid ${K.ouroEsc}`,
        }}
      >
        <span style={{ color: "#8fa99b" }}>AINDA SOBRA</span>
        <span style={{ color: K.verde }}>{reais(sobra)}</span>
      </div>
    </Card>
  );
};

const C5: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c5");
  const a = mola(t, ini + 0.1);
  const tc = ev("c5", "r100");
  const queda = rampa(t, tc, tc + 0.45);
  const dentro = t > tc + 0.45;
  const pulo = mola(t, tc + 0.45, 8);
  const tagDia = mola(t, ev("c5", "separados"), 12);
  const tagAntes = mola(t, ev("c5", "antes"), 9);
  return (
    <>
      {/* moeda */}
      {!dentro && t > tc - 0.1 && (
        <div
          style={{
            position: "absolute",
            left: 540 - 70,
            top: 640 + queda * 330,
            width: 140,
            height: 140,
            borderRadius: 70,
            background: K.ouro,
            border: `8px solid ${K.ouroEsc}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: F,
            fontWeight: 900,
            fontSize: 50,
            color: K.fundo,
            filter: brilho(K.ouro + "aa"),
          }}
        >
          100
        </div>
      )}
      {/* cofre */}
      <div
        style={{
          position: "absolute",
          left: 540 - 230,
          top: 960,
          width: 460,
          height: 330,
          borderRadius: 40,
          border: `8px solid ${K.ouro}`,
          background: K.card,
          opacity: a,
          transform: `scale(${(0.85 + 0.15 * a) * (1 + 0.06 * Math.sin(pulo * Math.PI))})`,
          boxShadow: dentro ? `0 0 70px ${K.ouro}77` : "none",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: F,
        }}
      >
        <div style={{ position: "absolute", top: 26, width: 160, height: 16, borderRadius: 8, background: K.ouro }} />
        <div style={{ fontWeight: 800, fontSize: 40, color: "#8fa99b", marginTop: 20 }}>RESERVA</div>
        <div style={{ fontWeight: 900, fontSize: 96, color: dentro ? K.ouro : "#3c5a4c" }}>{dentro ? "R$ 100" : "R$ 0"}</div>
      </div>
      <Tag x={540} y={1340} cor={K.ouroEsc} op={tagDia}>
        NO DIA DO PAGAMENTO
      </Tag>
      <Tag x={540} y={1440} cor={K.ouro} op={Math.min(1, tagAntes * 2)} esc={1.5 - 0.5 * tagAntes}>
        1º: ANTES DE TUDO
      </Tag>
    </>
  );
};

const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
const C6: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c6");
  const a = mola(t, ini + 0.1);
  const ta = ev("c6", "ano");
  const tt = ev("c6", "r1200") + 0.1;
  const meses = interpolate(t, [ta, tt], [0, 12], cl);
  const tg = ev("c6", "geladeira");
  const troca = rampa(t, tg - 0.2, tg + 0.2);
  const quebra = rampa(t, ev("c6", "quebrou"), ev("c6", "quebrou") + 0.25);
  const ok = mola(t, ev("c6", "sem"), 9);
  return (
    <>
      <Card x={110} y={700} w={860} op={a * (1 - troca)} borda={K.ouroEsc}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {MESES.map((m, i) => {
            const cheio = i < meses;
            return (
              <div
                key={m}
                style={{
                  height: 120,
                  borderRadius: 16,
                  border: `3px solid ${cheio ? K.ouro : "#24463a"}`,
                  background: cheio ? K.ouro + "22" : "transparent",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                }}
              >
                <span style={{ fontSize: 28, color: "#8fa99b" }}>{m}</span>
                <span style={{ fontSize: 38, color: cheio ? K.ouro : "#3c5a4c" }}>+100</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 26, fontSize: 56, fontWeight: 900 }}>
          <span>EM 1 ANO</span>
          <span style={{ color: K.ouro }}>{reais(Math.floor(meses) * 100)}</span>
        </div>
      </Card>
      {/* geladeira */}
      <svg
        width={300}
        height={460}
        viewBox="0 0 300 460"
        style={{ position: "absolute", left: 540 - 150, top: 760, opacity: troca, filter: brilho(K.creme + "55", 12) }}
      >
        <rect x={20} y={10} width={260} height={440} rx={28} fill={K.card} stroke={K.creme} strokeWidth={12} />
        <line x1={20} y1={160} x2={280} y2={160} stroke={K.creme} strokeWidth={10} />
        <line x1={240} y1={60} x2={240} y2={120} stroke={K.creme} strokeWidth={12} strokeLinecap="round" />
        <line x1={240} y1={200} x2={240} y2={290} stroke={K.creme} strokeWidth={12} strokeLinecap="round" />
        <polyline
          points="60,200 110,260 80,300 140,360 115,420"
          fill="none"
          stroke={K.verm}
          strokeWidth={10}
          strokeDasharray={400}
          strokeDashoffset={400 * (1 - quebra)}
          strokeLinecap="round"
        />
      </svg>
      <Tag x={540} y={1290} cor={K.ouro} op={Math.min(1, ok * 2)} esc={1.5 - 0.5 * ok}>
        PAGA COM A RESERVA ✓
      </Tag>
    </>
  );
};

const C7: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c7");
  const a = mola(t, ini + 0.1);
  const to = ev("c7", "ordem");
  const feliz = rampa(t, to, to + 0.4);
  const tagD = mola(t, to, 10);
  return (
    <>
      <Tag x={540} y={700} cor={K.ouroEsc} op={a}>
        MESMO SALÁRIO: R$ 2.000
      </Tag>
      <Boneco x={290} y={1330} esc={0.95} pose={POSES.triste} aceso={0.4 + 0.6 * a} balanco={t * 2} />
      <Boneco x={790} y={1330} esc={0.95} pose={misturaPose(POSES.normal, POSES.feliz, feliz)} aceso={a} balanco={t * 3} />
      <Tag x={290} y={1380} cor={K.verm} op={a}>
        SEM PLANO
      </Tag>
      <Tag x={790} y={1380} cor={K.ouro} op={tagD}>
        COM PLANO
      </Tag>
      <div
        style={{
          position: "absolute",
          left: 290 - 160,
          top: 1480,
          width: 320,
          textAlign: "center",
          fontFamily: F,
          fontWeight: 800,
          fontSize: 34,
          color: "#c98f84",
          opacity: a,
        }}
      >
        dia 10: R$ 0
      </div>
      <div
        style={{
          position: "absolute",
          left: 790 - 180,
          top: 1480,
          width: 360,
          textAlign: "center",
          fontFamily: F,
          fontWeight: 800,
          fontSize: 34,
          color: K.ouro,
          opacity: tagD,
        }}
      >
        R$ 100 guardados/mês
      </div>
    </>
  );
};

const C8: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c8");
  const a = mola(t, ini + 0.1);
  const balao = mola(t, ev("c8", "quanto"), 11);
  const ts = ev("c8", "salva");
  const botao = mola(t, ts, 9);
  const cursor = Math.floor(t * 2.5) % 2 === 0;
  const aceno = Math.sin(t * 7) * 25 * rampa(t, ini, ini + 0.3);
  const fim = rampa(t, DURACAO - 0.4, DURACAO);
  return (
    <div style={{ opacity: 1 - fim }}>
      <Boneco x={300} y={1500} esc={1} pose={POSES.aponta} aceno={aceno} aceso={a} balanco={t * 3} />
      <div
        style={{
          position: "absolute",
          left: 470,
          top: 720,
          width: 520,
          background: K.creme,
          color: K.fundo,
          borderRadius: 30,
          padding: "30px 36px",
          fontFamily: F,
          fontWeight: 900,
          fontSize: 54,
          opacity: balao,
          transform: `scale(${0.8 + 0.2 * balao})`,
          transformOrigin: "0% 100%",
        }}
      >
        SOBRA R$ ___{cursor ? "|" : " "}
        <div
          style={{
            position: "absolute",
            left: 40,
            bottom: -34,
            width: 0,
            height: 0,
            borderLeft: "22px solid transparent",
            borderRight: "22px solid transparent",
            borderTop: `36px solid ${K.creme}`,
          }}
        />
        <div style={{ fontSize: 30, fontWeight: 800, color: "#4a5b52", marginTop: 6 }}>escreve nos comentários</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 990,
          transform: `translateX(-50%) scale(${(0.7 + 0.3 * botao) * (1 + 0.03 * Math.sin(t * 6))})`,
          opacity: botao,
          display: "flex",
          alignItems: "center",
          gap: 20,
          background: K.ouro,
          color: K.fundo,
          fontFamily: F,
          fontWeight: 900,
          fontSize: 56,
          padding: "24px 46px",
          borderRadius: 60,
          boxShadow: `0 0 50px ${K.ouro}88`,
          whiteSpace: "nowrap",
        }}
      >
        <svg width={40} height={52} viewBox="0 0 40 52">
          <path d="M4 4 H36 V48 L20 36 L4 48 Z" fill={K.fundo} />
        </svg>
        SALVA ESSE VÍDEO
      </div>
    </div>
  );
};

const MAPA: Record<string, React.FC<CP>> = { c1: C1, c2: C2, c3: C3, c4: C4, c5: C5, c6: C6, c7: C7, c8: C8 };

export const Rota01: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill>
      <Fundo t={t} />
      {CENAS.map((c) => {
        const i0 = inicioCena(c);
        const i1 = fimCena(c);
        if (t < i0 - 0.05 || t > i1 + 0.3) return null;
        const sai = rampa(t, i1 - 0.05, i1 + 0.25);
        const Cmp = MAPA[c];
        return (
          <AbsoluteFill key={c} style={{ opacity: 1 - sai, transform: `translateY(${-sai * 40}px)` }}>
            <Cmp t={t} />
          </AbsoluteFill>
        );
      })}
      <Marca />
      <Karaoke t={t} />
      {preview && (
        <>
          <Audio src={staticFile(MUSICA)} volume={0.25} />
          <Audio src={staticFile(VOZ)} />
          {SONS.map((s, i) => (
            <Sequence key={i} from={Math.max(0, Math.round(s.t * FPS))}>
              <Audio src={staticFile("sfx/" + s.arq)} volume={s.vol} />
            </Sequence>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};
