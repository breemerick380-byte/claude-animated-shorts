// Prévia de 10 s do personagem 3D do dono reagindo (estilo verde do desafio).
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
export const DURACAO = 10.5;
const GROSSA = "'Archivo Black', sans-serif";
const INTER = "Inter, sans-serif";
const V = { ouro: "#FFC93C", creme: "#FFF6E0", tinta: "#0A1F17", vermelho: "#FF5A5F" };
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const mola = (t: number, t0: number, d = 12, m = 0.6) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: d, mass: m } }));

const C2 = 3.4;
const C3 = 6.6;

export const SONS = [
  { arq: "whoosh.wav", t: 0.2, vol: 0.4 },
  { arq: "pop.wav", t: 1.2, vol: 0.45 },
  { arq: "whoosh.wav", t: C2, vol: 0.4 },
  { arq: "impacto.wav", t: C2 + 0.2, vol: 0.45 },
  { arq: "pop.wav", t: C2 + 1.0, vol: 0.45 },
  { arq: "whoosh.wav", t: C3, vol: 0.4 },
  { arq: "plim.wav", t: C3 + 0.5, vol: 0.55 },
  { arq: "pop.wav", t: C3 + 1.4, vol: 0.45 },
];

const Linha: React.FC<{ t: number; t0: number; y: number; tam: number; fonte?: string; children: React.ReactNode }> = ({ t, t0, y, tam, fonte = GROSSA, children }) => {
  const a = mola(t, t0, 13, 0.6);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", fontFamily: fonte, fontWeight: 900, fontSize: tam, lineHeight: 1.08, color: V.creme, opacity: Math.min(1, a * 1.4), transform: `translateY(${(1 - a) * 50}px)`, textShadow: "0 8px 24px rgba(0,0,0,0.45)" }}>
      {children}
    </div>
  );
};

const Balao: React.FC<{ t: number; t0: number; x: number; y: number; children: React.ReactNode }> = ({ t, t0, x, y, children }) => {
  const a = mola(t, t0, 9, 0.5);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${a})`, transformOrigin: "80% 100%" }}>
      <div style={{ background: "#fff", color: V.tinta, fontFamily: GROSSA, fontSize: 58, padding: "20px 36px", borderRadius: 40, boxShadow: "0 10px 0 rgba(0,0,0,0.25)", whiteSpace: "nowrap" }}>{children}</div>
      <div style={{ position: "absolute", right: 70, bottom: -28, width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderTop: "34px solid #fff" }} />
    </div>
  );
};

/** rosto do personagem subindo do pé da tela, com pulinho ao trocar de expressão */
const Rosto: React.FC<{ t: number; t0: number; t1: number; arq: string; x: number }> = ({ t, t0, t1, arq, x }) => {
  if (t < t0 - 0.05 || t > t1 + 0.25) return null;
  const a = mola(t, t0, 10, 0.55);
  const sai = interpolate(t, [t1, t1 + 0.25], [0, 1], cl);
  const resp = Math.sin(t * 2.4) * 6;
  return (
    <Img
      src={staticFile(`personagem/${arq}.png`)}
      style={{ position: "absolute", left: x, bottom: -10 - (1 - a) * 700 - sai * 700 + resp, width: 620, transform: `rotate(${(1 - a) * 8 + Math.sin(t * 1.7) * 1.5}deg) scaleY(${1 + (1 - a) * 0.08})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.5))" }}
    />
  );
};

export const PreviaPersonagem: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const total = Math.round(interpolate(t, [C2 + 0.2, C2 + 1.6], [0, 6890], { ...cl, easing: (v) => 1 - Math.pow(1 - v, 3) }));
  const cta = mola(t, C3 + 0.5, 12, 0.6);
  const ap = mola(t, C3, 11, 0.55);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #0B3D2C 0%, #041F16 75%)" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2px)", backgroundSize: "54px 54px", backgroundPosition: `0 ${(t * 12) % 54}px` }} />

      {/* cena 1: preocupado */}
      {t < C2 + 0.3 && (
        <AbsoluteFill style={{ opacity: interpolate(t, [C2 - 0.05, C2 + 0.25], [1, 0], cl) }}>
          <Linha t={t} t0={0.2} y={330} tam={96}>JANEIRO TÁ<br /><span style={{ color: V.ouro }}>CHEGANDO.</span></Linha>
          <Linha t={t} t0={0.9} y={590} tam={58} fonte={INTER}>E você vai começar o ano<br /><span style={{ color: V.vermelho }}>devendo de novo?</span></Linha>
        </AbsoluteFill>
      )}
      <Rosto t={t} t0={0.5} t1={C2} arq="rosto-preocupado" x={230} />
      {t < C2 && <Balao t={t} t0={1.2} x={560} y={1000}>Ih… 😬</Balao>}

      {/* cena 2: surpreso com o total */}
      {t >= C2 - 0.05 && t < C3 + 0.3 && (
        <AbsoluteFill style={{ opacity: interpolate(t, [C3 - 0.05, C3 + 0.25], [1, 0], cl) }}>
          <Linha t={t} t0={C2} y={300} tam={56} fonte={INTER}>Guardando R$ 5 a mais por semana,<br />no fim de 2027 você tem:</Linha>
          <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: GROSSA, fontSize: 170, color: V.ouro, textShadow: `0 0 ${t > C2 + 1.6 ? 40 : 0}px rgba(255,201,60,0.7)`, transform: `scale(${0.6 + 0.4 * mola(t, C2 + 0.1, 10, 0.5)})` }}>
            R$ {total.toLocaleString("pt-BR")}
          </div>
        </AbsoluteFill>
      )}
      <Rosto t={t} t0={C2} t1={C3} arq="rosto-surpreso" x={230} />
      {t >= C2 && t < C3 && <Balao t={t} t0={C2 + 1.0} x={430} y={1000}>TUDO ISSO?! 😱</Balao>}

      {/* cena 3: apontando pro material grátis */}
      {cta > 0 && (
        <div style={{ position: "absolute", left: 30, width: 600, top: 930, transform: `scale(${0.6 + 0.4 * cta})`, opacity: Math.min(1, cta * 1.5) }}>
          <div style={{ background: V.ouro, borderRadius: 40, padding: "36px 24px", textAlign: "center", border: `6px solid ${V.tinta}`, boxShadow: `0 14px 0 ${V.tinta}` }}>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 40, color: V.tinta }}>TEM UM</div>
            <div style={{ fontFamily: GROSSA, fontSize: 76, lineHeight: 1, color: V.tinta }}>MATERIAL<br />GRÁTIS</div>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 44, color: V.tinta, marginTop: 10 }}>NO LINK DA BIO</div>
            <div style={{ marginTop: 18, display: "inline-block", background: V.tinta, color: V.ouro, borderRadius: 30, padding: "12px 28px", fontFamily: INTER, fontWeight: 900, fontSize: 38, transform: `scale(${1 + Math.sin((t - C3) * 6) * 0.04})` }}>Clica lá e pega 👆</div>
          </div>
        </div>
      )}
      {t >= C3 - 0.05 && (
        <Img
          src={staticFile("personagem/apontando.png")}
          style={{ position: "absolute", right: -60 - (1 - ap) * 800, bottom: -20 + Math.sin(t * 2.4) * 6, width: 760, transform: `rotate(${(1 - ap) * -10 + Math.sin(t * 5) * 1.5}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.5))" }}
        />
      )}
      {t >= C3 + 1.4 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 420, textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 72, lineHeight: 1.1, color: V.creme, transform: `scale(${mola(t, C3 + 1.4, 10, 0.5)})`, textShadow: "0 8px 24px rgba(0,0,0,0.45)" }}>
          Salva e começa<br /><span style={{ color: V.ouro }}>em janeiro!</span>
        </div>
      )}

      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [DURACAO - 0.4, DURACAO], [0, 1], cl) }} />
    </AbsoluteFill>
  );
};
