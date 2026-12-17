// "The Dancing Fruit City": os 6 quadros da prancha do dono viram um Short.
// Cada quadro balança no ritmo (120 bpm), câmera passeando, nomes, notinhas e confete.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const BEAT = 0.5;
const CENA = 4;
export const DURACAO = 6 * CENA + 2;
const GROSSA = "'Archivo Black', sans-serif";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const mola = (t: number, t0: number, d = 12, m = 0.6) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: d, mass: m } }));

const NOMES: (string[] | null)[] = [null, ["🍌 BENNY"], ["🍓 LILI"], ["🍏 TITO", "🍉 MEL"], null, null];
const CORES = ["#FF4F8B", "#FFB800", "#2EC4B6", "#7B61FF", "#FF7A00", "#4CD964"];

export const SONS = [
  ...Array.from({ length: 6 }, (_, i) => ({ arq: "whoosh.wav", t: Math.max(0, i * CENA - 0.05), vol: 0.35 })),
  { arq: "plim.wav", t: 0.6, vol: 0.4 },
  { arq: "pop.wav", t: 1 * CENA + 0.5, vol: 0.45 },
  { arq: "pop.wav", t: 2 * CENA + 0.5, vol: 0.45 },
  { arq: "pop.wav", t: 3 * CENA + 0.5, vol: 0.45 },
  { arq: "pop.wav", t: 3 * CENA + 0.8, vol: 0.45 },
  { arq: "impacto.wav", t: 4 * CENA, vol: 0.35 },
  ...[0, 0.25, 0.5].map((d) => ({ arq: "plim.wav", t: 4 * CENA + 0.2 + d, vol: 0.3 })),
  { arq: "plim.wav", t: 5 * CENA + 0.3, vol: 0.45 },
];

// movimento de câmera de cada cena: [zoom inicial, zoom final, x inicial, x final, y inicial, y final] (em %)
const CAM: number[][] = [
  [1.0, 1.16, 0, 0, 3, -3],
  [1.18, 1.05, 4, -2, -4, 0],
  [1.05, 1.18, -3, 3, 0, 0],
  [1.2, 1.04, 0, 0, 0, 2],
  [1.04, 1.2, 0, 0, 4, -2],
  [1.2, 1.02, 0, 0, -2, 0],
];

const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const NOTAS = Array.from({ length: 18 }, (_, i) => ({ x: rand(i, 1) * 1000 + 40, v: 70 + rand(i, 2) * 90, f: rand(i, 3) * 30, s: ["♪", "♫", "✦", "♬", "✨"][i % 5], c: CORES[i % 6], tam: 40 + rand(i, 4) * 40 }));
const CONFETE = Array.from({ length: 90 }, (_, i) => ({ x: rand(i, 5) * 1080, vy: 380 + rand(i, 6) * 520, vx: (rand(i, 7) - 0.5) * 300, r: rand(i, 8) * 720, c: CORES[i % 6], w: 14 + rand(i, 9) * 14 }));

const Quadro: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const t0 = i * CENA;
  const lt = t - t0;
  const p = Math.min(1, lt / CENA);
  const [z0, z1, x0, x1, y0, y1] = CAM[i];
  const ease = (v: number) => v * v * (3 - 2 * v);
  const z = z0 + (z1 - z0) * ease(p);
  const x = x0 + (x1 - x0) * ease(p);
  const y = y0 + (y1 - y0) * ease(p);
  const entra = i === 0 ? mola(t, 0, 11, 0.6) : mola(t, t0, 11, 0.55);
  // "dança": pulinho em cada batida e balanço de um lado pro outro
  const fase = (t % BEAT) / BEAT;
  const pulo = Math.exp(-fase * 7);
  const balanca = Math.sin((t / (2 * BEAT)) * Math.PI * 2) * 1.4;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 430,
        width: 1000,
        height: 983,
        borderRadius: 48,
        overflow: "hidden",
        border: `10px solid ${CORES[i]}`,
        boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
        transform: `scale(${(0.55 + 0.45 * entra) * (1 + pulo * 0.018)}) rotate(${(1 - entra) * -10 + balanca}deg) translateY(${-pulo * 10}px)`,
        opacity: Math.min(1, entra * 1.5),
      }}
    >
      <Img
        src={staticFile(`frutas/p${i + 1}.jpg`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z}) translate(${x}%, ${y}%)` }}
      />
    </div>
  );
};

export const FrutasShort: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = Math.min(5, Math.floor(t / CENA));
  const lt = t - i * CENA;
  const flash = interpolate(lt, [0, 0.18], [0.6, 0], cl) * (i > 0 ? 1 : 0);
  const pulo = Math.exp(-((t % BEAT) / BEAT) * 7);
  const nomes = NOMES[i];
  return (
    <AbsoluteFill style={{ background: "#FFF3E0", overflow: "hidden" }}>
      {/* fundo: o próprio quadro, desfocado */}
      <Img src={staticFile(`frutas/p${i + 1}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(34px) saturate(1.3) brightness(0.85)", transform: "scale(1.25)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.15), rgba(0,0,0,0.35))" }} />

      {/* notinhas e brilhos subindo */}
      {NOTAS.map((n, k) => {
        const yy = 1950 - (((t + n.f) * n.v) % 2100);
        return (
          <div key={k} style={{ position: "absolute", left: n.x + Math.sin(t * 2 + k) * 30, top: yy, fontSize: n.tam, color: n.c, textShadow: "0 0 12px #fff, 0 4px 8px rgba(0,0,0,0.3)", fontWeight: 900, transform: `scale(${1 + pulo * 0.2})` }}>
            {n.s}
          </div>
        );
      })}

      {/* quadro atual (o anterior some por baixo) */}
      {i > 0 && lt < 0.35 && <Quadro i={i - 1} t={t} />}
      <Quadro i={i} t={t} />

      {/* título no topo */}
      <div style={{ position: "absolute", left: 50, top: 190, width: 980, transform: `scale(${(0.6 + 0.4 * mola(t, 0.1, 10, 0.6)) * (1 + pulo * 0.025)}) rotate(${Math.sin(t * Math.PI) * 1.2}deg)` }}>
        <Img src={staticFile("frutas/titulo.jpg")} style={{ width: "100%", borderRadius: 34, border: "6px solid #fff", boxShadow: "0 14px 30px rgba(0,0,0,0.35)" }} />
      </div>

      {/* nomes das frutinhas */}
      {nomes && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1470, display: "flex", justifyContent: "center", gap: 30 }}>
          {nomes.map((n, k) => {
            const a = mola(t, i * CENA + 0.5 + k * 0.3, 9, 0.5);
            return (
              <div
                key={n}
                style={{
                  background: "#fff",
                  color: CORES[(i + k) % 6],
                  fontFamily: GROSSA,
                  fontSize: 66,
                  padding: "14px 40px",
                  borderRadius: 60,
                  border: `6px solid ${CORES[(i + k) % 6]}`,
                  boxShadow: "0 10px 0 rgba(0,0,0,0.2)",
                  transform: `scale(${a * (1 + pulo * 0.05)}) rotate(${(k ? 4 : -4) + Math.sin(t * 6) * 2}deg)`,
                }}
              >
                {n}
              </div>
            );
          })}
        </div>
      )}

      {/* confete nas cenas 5 e 6 */}
      {t >= 4 * CENA &&
        CONFETE.map((c, k) => {
          const tt = t - 4 * CENA - (k % 30) * 0.05;
          if (tt < 0) return null;
          const yy = -40 + ((tt * c.vy) % 2000);
          return (
            <div key={k} style={{ position: "absolute", left: c.x + Math.sin(tt * 3 + k) * 40 + c.vx * Math.min(tt, 1) * 0.3, top: yy, width: c.w, height: c.w * 0.5, background: c.c, borderRadius: 3, transform: `rotate(${c.r + tt * 400}deg)` }} />
          );
        })}

      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [DURACAO - 0.4, DURACAO], [0, 1], cl) }} />
    </AbsoluteFill>
  );
};
