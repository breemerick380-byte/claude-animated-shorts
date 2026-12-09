import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { DESTAQUE, L, SONS } from "./linha";
export { SONS };
import {
  Boneco,
  brilho,
  Card,
  cl,
  F,
  FPS,
  Fundo,
  K,
  Karaoke,
  Marca,
  misturaPose,
  mola,
  POSES,
  rampa,
  Tag,
} from "../rota/kit";

const { ev, inicioCena } = L;
export const DURACAO = L.DURACAO;
export const VOZ = "rota/rota02-voz.wav";
export const MUSICA = "rota/musica-tech.wav";

type CP = { t: number };

// ===== Celular com mensagem =====
const Celular: React.FC<{ x: number; y: number; esc: number; op: number; msg: number }> = ({ x, y, esc, op, msg }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 460,
      height: 640,
      transform: `scale(${esc})`,
      transformOrigin: "50% 0%",
      opacity: op,
      borderRadius: 50,
      border: `10px solid ${K.creme}`,
      background: "#0d1a14",
      boxSizing: "border-box",
      overflow: "hidden",
      fontFamily: F,
      filter: brilho(K.creme + "33", 14),
    }}
  >
    <div style={{ background: "#16302a", padding: "26px 24px", display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 54, height: 54, borderRadius: 27, background: "#3d6b5a" }} />
      <div>
        <div style={{ color: K.creme, fontWeight: 800, fontSize: 28 }}>Central Limpa Nome</div>
        <div style={{ color: "#8fa99b", fontWeight: 700, fontSize: 20 }}>número desconhecido</div>
      </div>
    </div>
    <div
      style={{
        margin: 22,
        background: "#1f3d33",
        color: K.creme,
        borderRadius: "8px 26px 26px 26px",
        padding: "20px 22px",
        fontSize: 29,
        fontWeight: 700,
        lineHeight: 1.3,
        opacity: msg,
        transform: `translateY(${(1 - msg) * 20}px)`,
      }}
    >
      Seu nome pode ser limpo pelo <b style={{ color: K.ouro }}>Desenrola 3.0</b>! Garanta sua vaga hoje: taxa de{" "}
      <b style={{ color: K.ouro }}>R$ 49,90 via Pix</b>.
    </div>
  </div>
);

const Carimbo: React.FC<{ x: number; y: number; k: number; texto: string; tam?: number }> = ({ x, y, k, texto, tam = 120 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(-12deg) scale(${2.2 - 1.2 * k})`,
      opacity: Math.min(1, k * 2),
      border: `12px solid ${K.verm}`,
      color: K.verm,
      fontFamily: F,
      fontWeight: 900,
      fontSize: tam,
      padding: "6px 40px",
      borderRadius: 24,
      background: K.fundo + "cc",
      letterSpacing: 6,
      whiteSpace: "nowrap",
      boxShadow: `0 0 50px ${K.verm}66`,
    }}
  >
    {texto}
  </div>
);

const C1: React.FC<CP> = ({ t }) => {
  const a = mola(t, 0.05);
  const msg = mola(t, 0.35, 14);
  const k = mola(t, ev("c1", "para"), 9);
  return (
    <>
      <Celular x={540 - 230} y={640} esc={0.9 + 0.1 * a} op={a} msg={msg} />
      <Tag x={540} y={1310} cor={K.ouroEsc} op={msg} esc={0.8}>
        MENSAGEM FALSA
      </Tag>
      <Carimbo x={540} y={1000} k={k} texto="GOLPE" />
    </>
  );
};

const C2: React.FC<CP> = ({ t }) => {
  const t0 = ev("c2", "84");
  const n = interpolate(t, [t0, t0 + 1.2], [0, 84], cl);
  const a = mola(t, t0 - 0.1);
  const tg = ev("c2", "golpistas");
  const alvo = mola(t, tg, 10);
  const pessoas = Array.from({ length: 40 }, (_, i) => i);
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 640,
          width: "100%",
          textAlign: "center",
          fontFamily: F,
          fontWeight: 900,
          fontSize: 150,
          color: K.ouro,
          opacity: a,
          textShadow: `0 0 40px ${K.ouroEsc}88`,
        }}
      >
        {Math.round(n)} MI
      </div>
      <div style={{ position: "absolute", top: 820, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 40, color: K.creme, opacity: a }}>
        DE BRASILEIROS COM NOME SUJO
      </div>
      <div style={{ position: "absolute", left: 140, top: 920, width: 800, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 10 }}>
        {pessoas.map((i) => {
          const on = i / 40 < n / 84;
          const cor = alvo > 0.3 ? K.verm : on ? K.creme : "#2a4a3c";
          return (
            <svg key={i} viewBox="-20 -50 40 60" style={{ width: 90, height: 100 }}>
              <circle cx={0} cy={-38} r={9} fill="none" stroke={cor} strokeWidth={5} />
              <path d="M0 -29 V -8 M0 -8 L-9 8 M0 -8 L9 8 M-11 -22 L11 -22" stroke={cor} strokeWidth={5} strokeLinecap="round" fill="none" />
            </svg>
          );
        })}
      </div>
      <Tag x={540} y={1460} cor={K.verm} op={Math.min(1, alvo * 2)} esc={1.5 - 0.5 * alvo}>
        ALVO DOS GOLPISTAS
      </Tag>
    </>
  );
};

const C3: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c3");
  const a = mola(t, ini + 0.1);
  const neg = mola(t, ev("c3", "negativada"), 11);
  const msg = mola(t, ev("c3", "mensagem"), 14);
  const tp = ev("c3", "paga");
  const tv = ev("c3", "vaga");
  const vaga = mola(t, tv, 10);
  const te = ev("c3", "existe");
  const risco = rampa(t, te, te + 0.35);
  const ts = ev("c3", "some");
  const triste = rampa(t, ts, ts + 0.5);
  const pix = t - tp;
  return (
    <>
      <Boneco x={250} y={1480} esc={1} pose={misturaPose(POSES.normal, POSES.triste, triste)} balanco={t * 3} />
      <Tag x={250} y={960} cor={K.ouro} op={a}>
        MARIA
      </Tag>
      <Tag x={250} y={1500} cor={K.verm} op={neg} esc={0.8}>
        NEGATIVADA
      </Tag>
      <Celular x={560} y={640} esc={0.85} op={a * (1 - vaga * 0.6)} msg={msg} />
      {pix > 0 && pix < 1.5 && (
        <div
          style={{
            position: "absolute",
            left: 600,
            top: 1060 + (pix / 1.5) * 220,
            opacity: interpolate(pix, [0, 0.15, 1.1, 1.5], [0, 1, 1, 0]),
            background: K.verm,
            color: "#fff",
            fontFamily: F,
            fontWeight: 900,
            fontSize: 42,
            padding: "10px 24px",
            borderRadius: 40,
          }}
        >
          PIX −R$ 49,90
        </div>
      )}
      <Card x={520} y={1180} w={470} op={vaga} esc={0.85 + 0.15 * vaga} borda={risco > 0.5 ? K.verm : K.ouro}>
        <div style={{ fontSize: 40, fontWeight: 900, color: risco > 0.5 ? K.verm : K.ouro, position: "relative", whiteSpace: "nowrap" }}>
          {risco > 0.5 ? "VAGA NÃO EXISTE" : "VAGA GARANTIDA ✓"}
          <div
            style={{
              position: "absolute",
              left: -8,
              top: "50%",
              height: 8,
              width: `${risco * 104}%`,
              background: K.verm,
              transform: "rotate(-3deg)",
              opacity: risco < 1 ? 1 : 0,
            }}
          />
        </div>
      </Card>
      <Tag x={755} y={1360} cor={K.verm} op={Math.min(1, mola(t, ts, 9) * 2)}>
        −R$ 49,90 PERDIDOS
      </Tag>
    </>
  );
};

const DICAS = [
  { w: "1", txt: "O programa ainda NÃO ABRIU pra negociar" },
  { w: "2", txt: "NÃO EXISTE inscrição paga" },
  { w: "3", txt: "Só o site OFICIAL: gov.br" },
];
const C4: React.FC<CP> = ({ t }) => {
  const a = mola(t, inicioCena("c4") + 0.1);
  return (
    <>
      <Tag x={540} y={660} cor={K.ouroEsc} op={a}>
        3 COISAS PRA SABER
      </Tag>
      {DICAS.map((d, i) => {
        const k = mola(t, ev("c4", d.w), 12);
        return (
          <Card key={i} x={90} y={800 + i * 220} w={900} op={k} esc={0.9 + 0.1 * k} borda={K.ouro}>
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              <div
                style={{
                  width: 100,
                  height: 100,
                  flexShrink: 0,
                  borderRadius: 50,
                  background: K.ouro,
                  color: K.fundo,
                  fontSize: 64,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {d.w}
              </div>
              <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.15 }}>{d.txt}</div>
            </div>
          </Card>
        );
      })}
    </>
  );
};

const C5: React.FC<CP> = ({ t }) => {
  const chips = ["pix", "taxa", "senha"].map((w, i) => ({ k: mola(t, ev("c5", w), 10), nome: w.toUpperCase(), i }));
  const g = mola(t, ev("c5", "golpe"), 9);
  return (
    <>
      {chips.map((c) => (
        <div
          key={c.i}
          style={{
            position: "absolute",
            left: 540,
            top: 700 + c.i * 170,
            transform: `translateX(-50%) scale(${0.6 + 0.4 * c.k}) rotate(${(c.i - 1) * 3}deg)`,
            opacity: c.k,
            background: K.card,
            border: `5px solid ${K.verm}`,
            color: K.creme,
            fontFamily: F,
            fontWeight: 900,
            fontSize: 76,
            padding: "14px 60px",
            borderRadius: 24,
            whiteSpace: "nowrap",
          }}
        >
          PEDIU {c.nome}?
        </div>
      ))}
      <Carimbo x={540} y={1330} k={g} texto="= GOLPE" tam={110} />
    </>
  );
};

const Aviao: React.FC<{ x: number; y: number; ang: number; op: number }> = ({ x, y, ang, op }) => (
  <svg
    width={120}
    height={120}
    viewBox="0 0 24 24"
    style={{ position: "absolute", left: x - 60, top: y - 60, transform: `rotate(${ang}deg)`, opacity: op, filter: brilho(K.ouro + "aa", 12) }}
  >
    <path d="M2 21 L23 12 L2 3 L2 10 L17 12 L2 14 Z" fill={K.ouro} />
  </svg>
);

const C6: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c6");
  const a = mola(t, ini + 0.1);
  const tm = ev("c6", "manda");
  const voo = rampa(t, tm, tm + 1.1);
  const ts = ev("c6", "salvar");
  const feliz = rampa(t, ts, ts + 0.4);
  const tg = ev("c6", "segue");
  const botao = mola(t, tg, 9);
  const fim = rampa(t, L.DURACAO - 0.4, L.DURACAO);
  const px = 300 + voo * 480;
  const py = 1060 - Math.sin(voo * Math.PI) * 220;
  return (
    <div style={{ opacity: 1 - fim }}>
      <Boneco x={260} y={1480} esc={0.95} pose={POSES.aponta} aceso={a} balanco={t * 3} />
      <Boneco x={820} y={1480} esc={0.95} pose={misturaPose(POSES.triste, POSES.feliz, feliz)} aceso={0.4 + 0.6 * Math.max(voo, 0)} balanco={t * 3} />
      <Tag x={260} y={1500} cor={K.ouroEsc} op={a} esc={0.8}>
        VOCÊ
      </Tag>
      <Tag x={820} y={1500} cor={feliz > 0.5 ? K.ouro : K.verm} op={a} esc={0.8}>
        {feliz > 0.5 ? "ESCAPOU DO GOLPE" : "NEGATIVADO"}
      </Tag>
      {voo > 0 && voo < 1 && <Aviao x={px} y={py} ang={-20 + voo * 40} op={1} />}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 700,
          transform: `translateX(-50%) scale(${(0.7 + 0.3 * botao) * (1 + 0.03 * Math.sin(t * 6))})`,
          opacity: botao,
          background: K.ouro,
          color: K.fundo,
          fontFamily: F,
          fontWeight: 900,
          fontSize: 54,
          padding: "24px 46px",
          borderRadius: 60,
          boxShadow: `0 0 50px ${K.ouro}88`,
          whiteSpace: "nowrap",
        }}
      >
        + SEGUE A ROTA PRÓSPERA
      </div>
    </div>
  );
};

const MAPA: Record<string, React.FC<CP>> = { c1: C1, c2: C2, c3: C3, c4: C4, c5: C5, c6: C6 };

export const Rota02: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Fundo t={t} />
      {L.CENAS.map((c) => {
        const i0 = inicioCena(c);
        const i1 = L.fimCena(c);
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
      <Karaoke t={t} FRASES={L.FRASES} DURACAO={L.DURACAO} destaque={DESTAQUE} />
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
