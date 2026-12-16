// Rota Próspera 08 — "O cartão não passou" (estilo M: historinha desenhada com volume, mercado à noite).
// Sem narração: falas em balões, música e efeitos. Final com chamada pro material grátis da bio.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { mola, rampa } from "../rota/minimal";
import { Adesivo, Balao, GROSSA, INTER } from "../rota/personagens";
import { ALICE, BIA, CAIXA, DefsVolume, FREGUES1, FREGUES2, JOAO, Pessoa, RICARDO, suave } from "../rota/boneco3d";

const FPS = 30;
export const T = {
  gancho: [0.2, 2.6],
  bip1: 1.5,
  erro1: 2.2,
  falaCaixa1: [2.5, 5.0],
  c2: 5.2,
  recusado1: [5.3, 6.9],
  falaRic: [7.1, 10.3],
  c3: 10.5,
  cofre: 11.0,
  falaAlice: [11.7, 14.8],
  c4: 15.0,
  c5: 18.6,
  bip2: 19.5,
  recusado2: [19.9, 21.5],
  falaCaixa2: [21.5, 23.5],
  c6: 23.6,
  falaBia: [23.9, 27.0],
  kkk: 26.9,
  c7: 28.6,
  frase1: 29.0,
  frase2: 31.0,
  moeda: 29.6,
  cta: 33.2,
  compartilha: 35.6,
};
export const DURACAO = 39;

export const SONS = [
  { arq: "whoosh.wav", t: 0.0, vol: 0.35 },
  { arq: "bip.wav", t: T.bip1, vol: 0.5 },
  { arq: "erro.wav", t: T.erro1, vol: 0.55 },
  { arq: "pop.wav", t: T.falaCaixa1[0], vol: 0.4 },
  { arq: "whoosh.wav", t: T.c2, vol: 0.35 },
  { arq: "erro.wav", t: T.recusado1[0] + 0.1, vol: 0.5 },
  { arq: "impacto.wav", t: T.falaRic[0], vol: 0.45 },
  { arq: "whoosh.wav", t: T.c3 - 0.05, vol: 0.3 },
  { arq: "pop.wav", t: T.cofre, vol: 0.45 },
  { arq: "plim.wav", t: T.falaAlice[0], vol: 0.45 },
  { arq: "whoosh.wav", t: T.c4, vol: 0.25 },
  { arq: "whoosh.wav", t: T.c5, vol: 0.35 },
  { arq: "bip.wav", t: T.bip2, vol: 0.5 },
  { arq: "erro.wav", t: T.recusado2[0] + 0.1, vol: 0.55 },
  { arq: "carimbo.wav", t: T.recusado2[0] + 0.35, vol: 0.45 },
  { arq: "pop.wav", t: T.falaCaixa2[0], vol: 0.4 },
  { arq: "whoosh.wav", t: T.c6, vol: 0.35 },
  { arq: "impacto.wav", t: T.falaBia[0], vol: 0.4 },
  ...[0, 0.3, 0.6, 0.9].map((d) => ({ arq: "pop.wav", t: T.kkk + d, vol: 0.4 })),
  { arq: "whoosh.wav", t: T.c7, vol: 0.4 },
  { arq: "plim.wav", t: T.moeda + 0.45, vol: 0.5 },
  { arq: "pop.wav", t: T.frase1, vol: 0.35 },
  { arq: "impacto.wav", t: T.frase2, vol: 0.4 },
  { arq: "plim.wav", t: T.cta, vol: 0.55 },
  { arq: "pop.wav", t: T.cta + 0.6, vol: 0.4 },
  { arq: "whoosh.wav", t: T.compartilha, vol: 0.4 },
];

const entre = (t: number, [a, b]: number[]) => t >= a && t < b;
const CHAO = 1500;

// ===== câmera (centro x, centro y, zoom) =====
const camera = (t: number) => {
  const { c2, c3, c4, c5, c6 } = T;
  const cx = suave(t, [[0, 540], [c2 - 0.01, 580], [c2 + 1.8, 600], [c2 + 2.6, 1020], [c3 - 0.01, 1020], [c3, 830], [c4, 830], [c4 + 1, 800], [c5 - 0.01, 800], [c5, 820], [c6 - 0.01, 820], [c6, 760]]);
  const cy = suave(t, [[0, 1000], [c2 - 0.01, 1025], [c2, 1025], [c2 + 2.6, 940], [c3 - 0.01, 950], [c3, 1069], [c4, 1082], [c4 + 1, 1127], [c5 - 0.01, 1130], [c5, 967], [c6 - 0.01, 981], [c6, 1033]]);
  const s = suave(t, [[0, 1.12], [c2 - 0.01, 1.18], [c2, 1.18], [c2 + 2.6, 1.0], [c3 - 0.01, 1.02], [c3, 1.3], [c4, 1.34], [c4 + 1, 1.5], [c5 - 0.01, 1.52], [c5, 1.05], [c6 - 0.01, 1.08], [c6, 1.2], [T.c7, 1.25]]);
  return { cx, cy, s };
};

// ===== cenário do mercado (coordenadas do "mundo", 2000 de largura) =====
const PRODUTOS = Array.from({ length: 4 * 22 }, (_, i) => {
  const r = (k: number) => {
    const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453;
    return x - Math.floor(x);
  };
  const cores = ["#E85D4A", "#F2B134", "#4FB06D", "#3D8BD9", "#F7F2E8", "#C653A6", "#FF8C42"];
  return { fila: Math.floor(i / 22), col: i % 22, h: 70 + r(1) * 60, w: 60 + r(2) * 26, cor: cores[Math.floor(r(3) * cores.length)] };
});

const Mercado: React.FC<{ t: number }> = ({ t }) => (
  <>
    <defs>
      <linearGradient id="parede" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0F2230" />
        <stop offset="0.7" stopColor="#1F4552" />
        <stop offset="1" stopColor="#2A5560" />
      </linearGradient>
      <radialGradient id="lampada" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE7B0" stopOpacity="0.55" />
        <stop offset="1" stopColor="#FFE7B0" stopOpacity="0" />
      </radialGradient>
      <filter id="desfoque">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <linearGradient id="balcao" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3E4A5C" />
        <stop offset="1" stopColor="#252D3A" />
      </linearGradient>
    </defs>
    <rect x={-600} y={-200} width={3200} height={CHAO + 200} fill="url(#parede)" />
    {/* prateleiras desfocadas (fundo) */}
    <g filter="url(#desfoque)" opacity={0.75}>
      {[0, 1, 2, 3].map((f) => (
        <rect key={f} x={-600} y={560 + f * 190 + 120} width={3200} height={18} fill="#0B1820" />
      ))}
      {PRODUTOS.map((p, i) => (
        <rect key={i} x={-560 + p.col * 140} y={560 + p.fila * 190 + 120 - p.h} width={p.w} height={p.h} rx={8} fill={p.cor} opacity={0.75} />
      ))}
    </g>
    {/* luzes do teto */}
    {[-300, 300, 900, 1500, 2100].map((x, i) => (
      <g key={i}>
        <ellipse cx={x} cy={170} rx={420} ry={260} fill="url(#lampada)" opacity={0.75 + Math.sin(t * 2 + i) * 0.05} />
        <rect x={x - 130} y={90} width={260} height={18} rx={9} fill="#FFF4D6" />
      </g>
    ))}
    {/* placa do caixa */}
    <g>
      <rect x={140} y={330} width={300} height={120} rx={22} fill="#D2353A" />
      <rect x={140} y={330} width={300} height={120} rx={22} fill="url(#luz)" />
      <text x={290} y={410} textAnchor="middle" fontFamily={GROSSA} fontSize={58} fill="#fff">CAIXA 3</text>
      <line x1={190} y1={330} x2={190} y2={250} stroke="#888" strokeWidth={6} />
      <line x1={390} y1={330} x2={390} y2={250} stroke="#888" strokeWidth={6} />
    </g>
    {/* chão */}
    <rect x={-600} y={CHAO} width={3200} height={700} fill="#C9C2B4" />
    {Array.from({ length: 30 }, (_, i) => (
      <line key={i} x1={-600 + i * 120} y1={CHAO} x2={-900 + i * 140} y2={CHAO + 500} stroke="#B3AB9C" strokeWidth={4} />
    ))}
    <line x1={-600} y1={CHAO + 120} x2={2600} y2={CHAO + 120} stroke="#B3AB9C" strokeWidth={4} />
    <rect x={-600} y={CHAO} width={3200} height={24} fill="#000" opacity={0.15} />
  </>
);

const Balcao: React.FC = () => (
  <g>
    <rect x={-400} y={1150} width={1000} height={360} rx={20} fill="url(#balcao)" />
    <rect x={-400} y={1130} width={1010} height={46} rx={14} fill="#55627A" />
    <rect x={-400} y={1118} width={860} height={22} rx={10} fill="#15181F" />
    <rect x={-400} y={1230} width={1000} height={14} fill="#D2353A" opacity={0.85} />
    {/* compras: arroz, leite, bolinho */}
    <rect x={20} y={1000} width={110} height={120} rx={16} fill="#F7F2E8" />
    <rect x={20} y={1040} width={110} height={40} fill="#E85D4A" />
    <text x={75} y={1069} textAnchor="middle" fontFamily={GROSSA} fontSize={24} fill="#fff">ARROZ</text>
    <path d="M150 1120 L150 1010 L180 985 L210 1010 L210 1120 Z" fill="#fff" />
    <rect x={150} y={1045} width={60} height={30} fill="#3D8BD9" />
    <rect x={235} y={1065} width={120} height={55} rx={12} fill="#F6C8D7" />
    <rect x={235} y={1060} width={120} height={16} rx={8} fill="#fff" />
    <rect x={291} y={1028} width={8} height={34} fill="#FFD54A" />
    <ellipse cx={295} cy={1022} rx={7} ry={11} fill="#FF9A3C" />
    {/* maquininha */}
    <g transform="translate(470 1035) rotate(-8)">
      <rect x={-48} y={-10} width={96} height={100} rx={16} fill="#2A2F3A" />
      <rect x={-36} y={2} width={72} height={40} rx={6} fill="#9BE7C4" />
      {[0, 1, 2].map((i) => [0, 1, 2].map((j) => <rect key={`${i}${j}`} x={-32 + i * 24} y={50 + j * 12} width={16} height={8} rx={3} fill="#5A6070" />))}
    </g>
  </g>
);

// ===== close na maquininha (por cima da tela) =====
const Maquininha: React.FC<{ t: number; t0: number; t1: number; dourado?: boolean }> = ({ t, t0, t1, dourado }) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const a = mola(t, t0, 13, 0.6);
  const sai = rampa(t, t1, t1 + 0.3);
  const erro = t > t0 + 0.45;
  const treme = erro && t < t0 + 0.9 ? Math.sin(t * 70) * 12 : 0;
  const cartao = mola(t, t0 + 0.05, 14, 0.5);
  return (
    <AbsoluteFill style={{ opacity: 1 - sai }}>
      <AbsoluteFill style={{ background: "rgba(5,10,18,0.72)" }} />
      <div style={{ position: "absolute", left: 540 - 270 + treme, top: 520, width: 540, height: 860, transform: `scale(${0.7 + 0.3 * a})`, borderRadius: 60, background: "linear-gradient(160deg,#3A4050,#1C2029)", boxShadow: "0 40px 80px rgba(0,0,0,0.6), inset 0 4px 0 rgba(255,255,255,0.12)" }}>
        <div style={{ position: "absolute", left: 50, top: 60, width: 440, height: 340, borderRadius: 26, background: erro ? "#2A0E12" : "#0E2A20", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          {erro ? (
            <>
              <div style={{ width: 120, height: 120, borderRadius: 60, background: "#FF3B4E", color: "#fff", fontFamily: GROSSA, fontSize: 80, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 50px #FF3B4E" }}>✕</div>
              <div style={{ marginTop: 26, fontFamily: GROSSA, fontSize: 70, color: "#FF5566", letterSpacing: 2, textShadow: "0 0 30px #FF3B4E" }}>RECUSADO</div>
            </>
          ) : (
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 46, color: "#9BE7C4" }}>APROXIME O CARTÃO</div>
          )}
        </div>
        <div style={{ position: "absolute", left: 70, top: 450, display: "grid", gridTemplateColumns: "repeat(3, 110px)", gap: 24 }}>
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} style={{ height: 70, borderRadius: 18, background: "#4A5163", boxShadow: "inset 0 -5px 0 rgba(0,0,0,0.3)" }} />
          ))}
        </div>
      </div>
      {/* cartão chegando */}
      <div
        style={{
          position: "absolute",
          left: 600 + (1 - cartao) * 500,
          top: 330 + (1 - cartao) * -200,
          width: 380,
          height: 240,
          borderRadius: 26,
          transform: "rotate(-14deg)",
          background: dourado ? "linear-gradient(135deg,#F9E08B,#C9962E 55%,#F5D67A)" : "linear-gradient(135deg,#4C6FFF,#2B3FB8)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
          opacity: Math.min(1, cartao * 2),
        }}
      >
        <div style={{ position: "absolute", left: 34, top: 80, width: 64, height: 48, borderRadius: 10, background: "#E8D08A" }} />
        <div style={{ position: "absolute", left: 34, bottom: 30, fontFamily: INTER, fontWeight: 800, fontSize: 28, color: dourado ? "#5A3E00" : "#fff", letterSpacing: 4 }}>•••• 4821</div>
        {dourado && <div style={{ position: "absolute", right: 30, top: 26, fontFamily: GROSSA, fontSize: 30, color: "#5A3E00" }}>GOLD</div>}
      </div>
    </AbsoluteFill>
  );
};

// ===== texto de impacto =====
const Frase: React.FC<{ t: number; t0: number; t1?: number; y: number; tam: number; children: React.ReactNode }> = ({ t, t0, t1, y, tam, children }) => {
  const a = mola(t, t0, 13, 0.6);
  const sai = t1 ? rampa(t, t1, t1 + 0.3) : 0;
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: y,
        textAlign: "center",
        fontFamily: GROSSA,
        fontSize: tam,
        lineHeight: 1.1,
        color: "#fff",
        textShadow: "0 6px 0 #1E1A24, 0 0 30px rgba(0,0,0,0.6)",
        WebkitTextStroke: "3px #1E1A24",
        opacity: Math.min(1, a * 1.4) * (1 - sai),
        transform: `translateY(${(1 - a) * 40}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Marca: React.FC = () => (
  <div style={{ position: "absolute", top: 120, left: 70, display: "flex", alignItems: "center", gap: 14, opacity: 0.9 }}>
    <Img src={staticFile("rota-logo.png")} style={{ width: 52, height: 52, borderRadius: 26 }} />
    <div style={{ fontFamily: GROSSA, fontSize: 24, letterSpacing: 1, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>@_ROTAPROSPERA</div>
  </div>
);

// ===== cozinha (final) =====
const Cozinha: React.FC<{ t: number }> = ({ t }) => {
  const { c7, moeda, frase1, frase2, cta, compartilha } = T;
  const tt = t - c7;
  const zoom = 1.06 - Math.min(1, tt / 9) * 0.06;
  const queda = rampa(t, moeda, moeda + 0.45);
  const pai = { x: 380, humor: 0.85, bE: 25, bD: -28, olhar: 0.5, cabeca: 4 };
  const alice = { x: 690, humor: 1, bE: t < moeda + 0.4 ? 40 : -20, bD: 18, olhar: -0.3, pulo: t > moeda + 0.5 && t < moeda + 1.3 ? Math.abs(Math.sin((t - moeda) * 8)) * 22 : 0 };
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#2B1D18 0%,#5A3A2A 70%,#6E4A34 100%)" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {/* janela com lua */}
        <div style={{ position: "absolute", left: 640, top: 260, width: 330, height: 400, borderRadius: 20, background: "linear-gradient(180deg,#0E1B3A,#25407A)", border: "18px solid #8A5A3C" }}>
          <div style={{ position: "absolute", left: 180, top: 60, width: 80, height: 80, borderRadius: 40, background: "#FFF3C4", boxShadow: "0 0 40px #FFF3C4" }} />
          <div style={{ position: "absolute", left: 0, top: 182, width: "100%", height: 18, background: "#8A5A3C" }} />
          <div style={{ position: "absolute", left: 147, top: 0, width: 18, height: "100%", background: "#8A5A3C" }} />
        </div>
        {/* luz da lâmpada */}
        <div style={{ position: "absolute", left: 540 - 2, top: 0, width: 4, height: 330, background: "#222" }} />
        <div style={{ position: "absolute", left: 540 - 90, top: 320, width: 180, height: 80, borderRadius: "90px 90px 20px 20px", background: "#E8B04A" }} />
        <div style={{ position: "absolute", left: 540 - 520, top: 300, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,140,0.38), rgba(255,214,140,0) 65%)" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <DefsVolume />
          <Pessoa t={t} tipo={JOAO} pose={pai} chao={1690} semente={0.4} />
          <Pessoa t={t} tipo={ALICE} pose={alice} chao={1590} semente={2.1} />
        </svg>
        {/* mesa */}
        <div style={{ position: "absolute", left: -40, top: 1330, width: 1160, height: 700, background: "linear-gradient(180deg,#A86B3F,#7A4A2A)", borderTop: "14px solid #C4854F" }} />
        {/* caderno PLANO */}
        <div style={{ position: "absolute", left: 150, top: 1370, width: 380, height: 250, background: "#FDFBF4", borderRadius: 12, transform: "rotate(-6deg)", boxShadow: "0 14px 20px rgba(0,0,0,0.35)", borderLeft: "26px solid #3D5A80" }}>
          <div style={{ position: "absolute", left: 40, top: 24, fontFamily: GROSSA, fontSize: 58, color: "#3D5A80" }}>PLANO</div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 40, top: 112 + i * 40, width: 260 - i * 40, height: 8, borderRadius: 4, background: "#C9D3E3" }} />
          ))}
        </div>
        {/* envelopes */}
        {["MERCADO", "CONTAS", "RESERVA"].map((n, i) => (
          <div key={n} style={{ position: "absolute", left: 560 + i * 30, top: 1430 + i * 50, width: 260, height: 150, background: ["#F5E6C8", "#EBD8B2", "#F8EDD6"][i], borderRadius: 10, transform: `rotate(${6 - i * 5}deg)`, boxShadow: "0 8px 14px rgba(0,0,0,0.3)", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 18, boxSizing: "border-box", fontFamily: GROSSA, fontSize: 32, color: "#6B4A2A" }}>
            {n}
          </div>
        ))}
        {/* cofrinho */}
        <div style={{ position: "absolute", left: 760, top: 1240, width: 200, height: 140, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFC2DA, #F07AA8)" }}>
          <div style={{ position: "absolute", left: 80, top: 8, width: 44, height: 10, borderRadius: 5, background: "#8A2E55" }} />
          <div style={{ position: "absolute", left: 150, top: 50, width: 14, height: 14, borderRadius: 7, background: "#3A1A28" }} />
        </div>
        {t < moeda + 0.5 && (
          <div style={{ position: "absolute", left: 845, top: 1120 + queda * 140, width: 44, height: 44, borderRadius: 22, background: "radial-gradient(circle at 35% 30%, #FFE58A, #E0A21E)", border: "4px solid #B07D12", opacity: t > moeda - 0.3 ? 1 : 0 }} />
        )}
      </AbsoluteFill>
      {/* textos */}
      <AbsoluteFill style={{ background: `rgba(10,6,4,${0.35 * rampa(t, cta - 0.3, cta + 0.2)})` }} />
      <Frase t={t} t0={frase1} t1={cta - 0.3} y={330} tam={78}>
        Vergonha no caixa<br />não é falta de caráter.
      </Frase>
      <Frase t={t} t0={frase2} t1={cta - 0.3} y={560} tam={96}>
        É falta de <span style={{ color: "#FFD54A" }}>PLANO.</span>
      </Frase>
      {t >= cta && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 330, transform: `scale(${0.6 + 0.4 * mola(t, cta, 12, 0.6)})`, opacity: Math.min(1, mola(t, cta, 12, 0.6) * 1.5) }}>
          <div style={{ background: "#FFD54A", borderRadius: 40, padding: "40px 30px", textAlign: "center", border: "6px solid #1E1A24", boxShadow: "0 14px 0 #1E1A24" }}>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 44, color: "#1E1A24" }}>TEM UM</div>
            <div style={{ fontFamily: GROSSA, fontSize: 92, lineHeight: 1, color: "#1E1A24" }}>MATERIAL GRÁTIS</div>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 54, color: "#1E1A24", marginTop: 10 }}>NO LINK DA BIO</div>
            <div style={{ marginTop: 22, display: "inline-block", background: "#1E1A24", color: "#FFD54A", borderRadius: 30, padding: "14px 34px", fontFamily: INTER, fontWeight: 900, fontSize: 44, transform: `scale(${1 + Math.sin((t - cta) * 6) * 0.04})` }}>
              Clica lá e pega 👆
            </div>
          </div>
        </div>
      )}
      <Frase t={t} t0={compartilha} y={860} tam={64}>
        E manda pra alguém<br />que já passou por isso.
      </Frase>
    </AbsoluteFill>
  );
};

export const Rota08: React.FC<{ preview?: boolean }> = () => {
  const t = useCurrentFrame() / FPS;
  const { c4, c5, c6, c7 } = T;
  const cam = camera(t);
  const tela = (wx: number, wy: number): [number, number] => [540 + (wx - cam.cx) * cam.s, 960 + (wy - cam.cy) * cam.s];

  // --- posições e poses ---
  const andaRic = suave(t, [[c5, 700], [c5 + 0.7, 640]]);
  const ricX = t < c5 ? 1350 : andaRic;
  const biaX = t < c5 ? 1570 : 880;
  const paiX = t < c5 ? 700 : 1190;
  const aliceX = t < c5 ? 900 : 1340;
  const abraco = rampa(t, c4 + 0.1, c4 + 0.9);
  const caixa = {
    x: 230,
    humor: t < T.erro1 ? 0.6 : t < c5 ? -0.3 : t < T.recusado2[0] + 0.5 ? 0.3 : 0.5,
    bE: 20,
    bD: 15,
    olhar: t < c5 ? 0.7 : 0.6,
    fala: entre(t, T.falaCaixa1) || entre(t, T.falaCaixa2),
    cabeca: t > T.falaCaixa2[0] ? 6 : 0,
  };
  const pai =
    t < c5
      ? {
          x: paiX - abraco * 40,
          humor: suave(t, [[0, 0.6], [T.erro1, 0.6], [T.erro1 + 0.4, -0.5], [T.falaRic[0] + 0.3, -0.9], [T.cofre + 0.6, -0.8], [c4, -0.4], [c4 + 1.2, 0.3]]),
          bE: suave(t, [[0, 55], [T.erro1 + 0.6, 55], [T.erro1 + 1.1, 8], [c4, 8], [c4 + 0.6, -34]]),
          bD: suave(t, [[0, 10], [c4, 10], [c4 + 0.6, 28]]),
          olhar: t < T.falaRic[0] ? -0.6 : t < T.cofre ? 0.8 : 0.5,
          cabeca: t > T.falaRic[0] + 0.5 && t < T.cofre ? -10 : 0,
          cartao: t < T.erro1 + 0.9 ? "#3E5BE0" : undefined,
          agacha: abraco,
          lagrima: t > T.falaAlice[0] + 1 ? rampa(t, T.falaAlice[0] + 1, c4 + 2.5) : 0,
        }
      : {
          x: paiX,
          humor: t < T.recusado2[0] + 0.6 ? 0.1 : 0.6,
          bE: 10,
          bD: 28,
          olhar: -0.8,
          susto: t > T.recusado2[0] + 0.5 && t < T.falaCaixa2[0] ? 0.6 : 0,
        };
  const alice =
    t < c5
      ? {
          x: aliceX - abraco * 110,
          humor: suave(t, [[0, 0.8], [T.erro1 + 0.3, 0.8], [T.erro1 + 0.8, -0.4], [T.falaRic[0] + 0.4, -0.8], [T.cofre, -0.3], [T.falaAlice[0], 0.4], [c4 + 0.5, 0.9]]),
          bE: t >= T.cofre && t < c4 ? suave(t, [[T.cofre, 0], [T.cofre + 0.5, -160]]) : t >= c4 ? suave(t, [[c4, -160], [c4 + 0.5, -18]]) : 12,
          bD: t >= T.cofre && t < c4 ? suave(t, [[T.cofre, 0], [T.cofre + 0.5, -160]]) : t >= c4 ? suave(t, [[c4, -160], [c4 + 0.5, -18]]) : 12,
          olhar: t < T.falaRic[0] ? -0.7 : t < T.cofre ? 0.8 : -0.5,
          fala: entre(t, T.falaAlice),
          pulo: 0,
        }
      : {
          x: aliceX,
          humor: t < T.recusado2[0] + 0.6 ? 0.2 : 0.9,
          bE: 12,
          bD: 12,
          olhar: -0.8,
          susto: t > T.recusado2[0] + 0.5 && t < T.falaCaixa2[0] ? 0.7 : 0,
        };
  const susto2 = t > T.recusado2[0] + 0.5;
  const ric = {
    x: ricX,
    humor: t < c5 ? (t > T.falaRic[0] ? 0.45 : 0.2) : susto2 ? -0.6 : 0.6,
    bE: t < c5 ? suave(t, [[0, -15], [T.falaRic[0], -15], [T.falaRic[0] + 0.4, 95], [T.falaRic[1], 95], [T.falaRic[1] + 0.4, -15]]) : susto2 ? suave(t, [[T.recusado2[0] + 0.4, 70], [T.recusado2[0] + 0.9, 140]]) : suave(t, [[c5, 20], [c5 + 0.7, 70]]),
    bD: t < c5 ? -15 : susto2 ? suave(t, [[T.recusado2[0] + 0.4, 15], [T.recusado2[0] + 0.9, 140]]) : 15,
    olhar: t < c5 ? -0.8 : susto2 && t > c6 ? 0.8 : -0.7,
    fala: entre(t, T.falaRic),
    cartao: t >= c5 && t < T.recusado2[0] + 0.4 ? "#D9AE45" : undefined,
    suor: t > c6 + 0.4 ? 1 : 0,
    susto: susto2 ? (t > c6 + 0.3 ? 0.5 : 1) : 0,
    cabeca: t > c6 ? 8 : t < c5 && t > T.falaRic[0] ? -6 : 0,
  };
  const bia = {
    x: biaX,
    humor: t < c5 ? 0.4 : t < c6 ? (susto2 ? -0.3 : 0.5) : -0.5,
    bravo: t > c6 ? 1 : 0,
    bE: t > c6 ? suave(t, [[c6, 15], [c6 + 0.4, -40]]) : 15,
    bD: t > c6 ? suave(t, [[c6, 20], [c6 + 0.4, -40]]) : 20,
    olhar: -0.8,
    fala: entre(t, T.falaBia),
    susto: susto2 && t < c6 ? 0.8 : 0,
  };
  const riso = t > T.kkk ? Math.abs(Math.sin((t - T.kkk) * 9)) * 14 : 0;
  const f1 = { x: 1040, humor: t > T.kkk ? 1 : 0.1, bE: 10, bD: 10, olhar: -0.8, pulo: riso, escala: 0.9 };
  const f2 = { x: 1470, humor: t > T.kkk ? 1 : 0.1, bE: 10, bD: 10, olhar: -0.8, pulo: riso * 0.8, escala: 0.9 };

  // fim do vídeo: escurece no último meio segundo
  const fimOp = rampa(t, DURACAO - 0.5, DURACAO);

  if (t >= c7) {
    const entra = rampa(t, c7, c7 + 0.35);
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <AbsoluteFill style={{ opacity: entra }}>
          <Cozinha t={t} />
        </AbsoluteFill>
        <Marca />
        <AbsoluteFill style={{ background: "#000", opacity: fimOp }} />
      </AbsoluteFill>
    );
  }

  const cabecaDe = (x: number, alturaCabeca: number): [number, number] => tela(x, CHAO - alturaCabeca);
  const [rx, ry] = cabecaDe(ricX, 880);
  const [cxx, cxy] = cabecaDe(230, 840);
  const [ax, ay] = cabecaDe(t < c5 ? aliceX - abraco * 110 : aliceX, 560);
  const [bx, by] = cabecaDe(biaX, 840);

  const saidaC6 = rampa(t, c7 - 0.3, c7);
  return (
    <AbsoluteFill style={{ background: "#0F2230", opacity: 1 - saidaC6 * 0.4 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <DefsVolume />
        <g transform={`translate(${540 - cam.cx * cam.s} ${960 - cam.cy * cam.s}) scale(${cam.s})`}>
          <Mercado t={t} />
          {t >= c5 && (
            <>
              <Pessoa t={t} tipo={FREGUES1} pose={f1} chao={CHAO - 40} semente={3.3} />
              <Pessoa t={t} tipo={FREGUES2} pose={f2} chao={CHAO - 40} semente={4.1} />
            </>
          )}
          <Pessoa t={t} tipo={CAIXA} pose={caixa} chao={CHAO - 60} semente={1.2} />
          <Balcao />
          <Pessoa t={t} tipo={BIA} pose={bia} chao={CHAO} semente={2.7} />
          <Pessoa t={t} tipo={RICARDO} pose={ric} chao={CHAO} semente={0.9} />
          <Pessoa t={t} tipo={JOAO} pose={pai} chao={CHAO} semente={0.3} parte={t >= c4 && t < c5 ? "corpo" : "tudo"} />
          <Pessoa t={t} tipo={ALICE} pose={alice} chao={CHAO} semente={1.9} />
          {t >= c4 && t < c5 && <Pessoa t={t} tipo={JOAO} pose={pai} chao={CHAO} semente={0.3} parte="bracos" />}
          {/* cofrinho na mão da Alice */}
          {t >= T.cofre && t < c4 + 0.3 && (
            <g transform={`translate(${aliceX - abraco * 110} ${CHAO - 600 + (1 - mola(t, T.cofre, 12, 0.6)) * 260})`} opacity={1 - rampa(t, c4, c4 + 0.3)}>
              <ellipse cx={0} cy={0} rx={95} ry={68} fill="#F07AA8" />
              <ellipse cx={-25} cy={-22} rx={45} ry={25} fill="#fff" opacity={0.3} />
              <rect x={-22} y={-66} width={44} height={10} rx={5} fill="#8A2E55" />
              <circle cx={60} cy={-10} r={8} fill="#3A1A28" />
              <ellipse cx={92} cy={6} rx={18} ry={14} fill="#F59BBE" />
              {[-50, 40].map((x) => <rect key={x} x={x} y={52} width={22} height={28} rx={8} fill="#E06A98" />)}
            </g>
          )}
          {/* corações no abraço */}
          {t >= c4 + 0.6 && t < c5 &&
            [0, 1, 2, 3].map((i) => {
              const f = ((t - c4 - 0.6) * 0.5 + i * 0.25) % 1;
              return (
                <text key={i} x={640 + Math.sin(i * 2.1) * 120} y={CHAO - 700 - f * 380} fontSize={70} textAnchor="middle" opacity={Math.sin(f * Math.PI)} fill="#FF6F91">
                  ♥
                </text>
              );
            })}
        </g>
      </svg>

      {/* gancho */}
      {t < T.gancho[1] + 0.3 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 430, textAlign: "center", opacity: Math.min(1, mola(t, T.gancho[0], 12, 0.6) * 1.4) * (1 - rampa(t, T.gancho[1], T.gancho[1] + 0.3)) }}>
          <span style={{ background: "#FFD54A", padding: "12px 26px", borderRadius: 18, fontFamily: GROSSA, fontSize: 60, color: "#1E1A24", lineHeight: 1.5, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
            ISSO JÁ ACONTECEU<br />COM VOCÊ?
          </span>
        </div>
      )}

      {/* balões de fala */}
      <Balao t={t} t0={T.falaCaixa1[0]} t1={T.falaCaixa1[1]} x={200} y={360} w={640} ponta={[cxx + 60, cxy]}>
        <span>Senhor… o cartão <span style={{ color: "#D2353A" }}>não passou.</span></span>
      </Balao>
      <Balao t={t} t0={T.falaRic[0]} t1={T.falaRic[1]} x={280} y={300} w={700} h={200} ponta={[rx - 40, ry - 10]}>
        <span>Se não tem dinheiro, nem vem pro mercado, né?</span>
      </Balao>
      <Balao t={t} t0={T.falaAlice[0]} t1={T.falaAlice[1]} x={150} y={330} w={620} ponta={[ax, ay - 90]}>
        <span>Pai, usa o meu <span style={{ color: "#E0569A" }}>cofrinho.</span></span>
      </Balao>
      <Balao t={t} t0={T.falaCaixa2[0]} t1={T.falaCaixa2[1] + 0.05} x={120} y={330} w={700} h={200} ponta={[cxx + 60, cxy]}>
        <span>O seu <span style={{ color: "#D2353A" }}>também</span> não passou, senhor.</span>
      </Balao>
      <Balao t={t} t0={T.falaBia[0]} t1={T.falaBia[1]} x={210} y={300} w={760} h={200} fundo="#FFE3E6" ponta={[bx - 10, by - 20]}>
        <span>Você disse que tava tudo pago, Ricardo!</span>
      </Balao>
      {/* risada da fila */}
      {t >= T.kkk && t < c7 && (
        <>
          <Adesivo t={t} t0={T.kkk} x={90} y={1640} rot={-8} fundo="#FFD54A" cor="#1E1A24" tam={64}>KKKKKK</Adesivo>
          <Adesivo t={t} t0={T.kkk + 0.3} x={650} y={1560} rot={7} fundo="#fff" cor="#1E1A24" tam={56}>KKKK</Adesivo>
          <Adesivo t={t} t0={T.kkk + 0.6} x={440} y={1740} rot={-3} fundo="#FF6F91" cor="#fff" tam={50}>QUE VERGONHA</Adesivo>
        </>
      )}

      <Maquininha t={t} t0={T.recusado1[0]} t1={T.recusado1[1]} />
      <Maquininha t={t} t0={T.recusado2[0]} t1={T.recusado2[1]} dourado />
      <Marca />
      <AbsoluteFill style={{ background: "#000", opacity: Math.min(1, saidaC6) }} />
    </AbsoluteFill>
  );
};
