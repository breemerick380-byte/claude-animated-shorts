import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { DESTAQUE, L, SONS } from "./linha";
import { Boneco, brilho, Card, F, FPS, Fundo, K, Karaoke, Marca, misturaPose, mola, POSES, rampa, Tag } from "../rota/kit";

export { SONS };
const { ev, inicioCena } = L;
export const DURACAO = L.DURACAO;
export const VOZ = "rota/rota04-voz.wav";
export const MUSICA = "rota/musica-tech.wav";

type CP = { t: number };

const Bateria: React.FC<{ x: number; y: number; nivel: number; op: number }> = ({ x, y, nivel, op }) => {
  const cor = nivel < 0.3 ? K.verm : nivel < 0.6 ? K.ouro : K.verde;
  return (
    <div style={{ position: "absolute", left: x - 90, top: y, width: 180, height: 84, opacity: op, display: "flex", alignItems: "center" }}>
      <div style={{ width: 166, height: 84, border: `7px solid ${K.creme}`, borderRadius: 16, padding: 7, boxSizing: "border-box" }}>
        <div style={{ width: `${Math.max(0.04, nivel) * 100}%`, height: "100%", background: cor, borderRadius: 6, boxShadow: `0 0 20px ${cor}` }} />
      </div>
      <div style={{ width: 14, height: 34, background: K.creme, borderRadius: "0 6px 6px 0" }} />
    </div>
  );
};

const C1: React.FC<CP> = ({ t }) => {
  const a = mola(t, 0.05);
  const nivel = 1 - rampa(t, 0.2, ev("c1", "falta") + 0.4) * 0.88;
  const al = mola(t, ev("c1", "aliviar"), 10);
  return (
    <>
      <Boneco x={540} y={1460} esc={1.05} pose={misturaPose(POSES.normal, POSES.triste, 1 - nivel)} aceso={a} balanco={t * 2} />
      <Bateria x={540} y={900} nivel={nivel} op={a} />
      <Tag x={540} y={720} cor={K.ouro} op={Math.min(1, al * 2)} esc={1.5 - 0.5 * al}>
        COMPRAR PRA ALIVIAR?
      </Tag>
    </>
  );
};

const Loja: React.FC<{ op: number; clique: number; comprado: boolean }> = ({ op, clique, comprado }) => (
  <Card x={520} y={700} w={480} op={op} borda={K.creme}>
    <div style={{ fontSize: 30, fontWeight: 800, color: "#8fa99b" }}>LOJA ONLINE</div>
    <div style={{ height: 180, margin: "16px 0", borderRadius: 18, background: "#16302a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={220} height={110} viewBox="0 0 220 110">
        <path d="M10 80 L10 50 Q60 46 90 20 L120 20 Q130 50 170 60 Q210 66 210 86 L210 96 L10 96 Z" fill={K.creme} />
        <rect x={10} y={88} width={200} height={12} rx={6} fill={K.ouro} />
      </svg>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <span style={{ fontSize: 34, fontWeight: 900, color: K.verm }}>-40%</span>
      <span style={{ fontSize: 60, fontWeight: 900, color: K.ouro }}>R$ 199</span>
    </div>
    <div
      style={{
        marginTop: 16,
        textAlign: "center",
        background: comprado ? K.verde : K.ouro,
        color: K.fundo,
        fontSize: 40,
        fontWeight: 900,
        padding: "14px 0",
        borderRadius: 40,
        transform: `scale(${1 - 0.1 * Math.sin(clique * Math.PI)})`,
      }}
    >
      {comprado ? "COMPRADO ✓" : "COMPRAR"}
    </div>
  </Card>
);

const C2: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c2");
  const a = mola(t, ini + 0.1);
  const tp = ev("c2", "pesado");
  const cel = mola(t, ev("c2", "celular"), 12);
  const tc = ev("c2", "comprar");
  const clique = rampa(t, tc, tc + 0.3);
  const ta = ev("c2", "alivio");
  const alivio = rampa(t, ta, ta + 0.3);
  const tt = ev("c2", "tres");
  const depois = rampa(t, tt, tt + 0.3);
  const fat = mola(t, ev("c2", "fatura"), 10);
  const tcu = ev("c2", "culpa");
  const culpa = mola(t, tcu, 9);
  const nivel = t < ta ? 0.12 : t < tt ? 0.12 + 0.88 * alivio : 1 - 0.9 * rampa(t, tt, ev("c2", "fatura") + 0.3);
  const pose =
    t < ta ? POSES.triste : t < tt ? misturaPose(POSES.triste, POSES.feliz, alivio) : misturaPose(POSES.feliz, POSES.triste, depois);
  return (
    <>
      <Boneco x={250} y={1480} esc={1} pose={pose} aceso={a} balanco={t * 3} />
      <Tag x={250} y={1500} cor={K.ouro} op={a} esc={0.85}>
        LUCAS
      </Tag>
      <Bateria x={250} y={960} nivel={nivel} op={mola(t, tp, 12)} />
      <Tag x={250} y={850} cor={K.verm} op={mola(t, tp, 12) * (1 - depois) * (1 - alivio)} esc={0.8}>
        DIA PESADO
      </Tag>
      <Tag x={250} y={850} cor={K.verde} op={alivio * (1 - depois)} esc={0.8}>
        ALÍVIO!
      </Tag>
      <Loja op={cel * (1 - depois)} clique={clique} comprado={t > tc + 0.3} />
      <Tag x={760} y={680} cor={K.verm} op={depois} esc={0.85}>
        3 DIAS DEPOIS...
      </Tag>
      <Card x={540} y={800} w={440} op={fat} esc={0.85 + 0.15 * fat} borda={K.verm}>
        <div style={{ fontSize: 32, fontWeight: 800, color: "#8fa99b" }}>FATURA DO CARTÃO</div>
        <div style={{ fontSize: 76, fontWeight: 900, color: K.verm }}>R$ 199</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#c98f84" }}>+ as outras compras do mês</div>
      </Card>
      <Tag x={760} y={1120} cor={K.verm} op={Math.min(1, culpa * 2)} esc={1.5 - 0.5 * culpa}>
        CULPA
      </Tag>
    </>
  );
};

const C3: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c3");
  const passos = [
    { t0: ini + 0.1, txt: "DIA RUIM", cor: K.creme },
    { t0: ev("c3", "compra"), txt: "COMPRA", cor: K.ouro },
    { t0: ev("c3", "remedio"), txt: "ALÍVIO DE 5 MINUTOS", cor: K.verde },
    { t0: ev("c3", "conta"), txt: "A CONTA FICA", cor: K.verm },
  ];
  return (
    <>
      {passos.map((p, i) => {
        const k = mola(t, p.t0, 12);
        return (
          <React.Fragment key={i}>
            {i > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: 540 - 20,
                  top: 760 + i * 185 - 62,
                  fontFamily: F,
                  fontWeight: 900,
                  fontSize: 50,
                  color: K.ouroEsc,
                  opacity: k,
                }}
              >
                ↓
              </div>
            )}
            <div
              style={{
                position: "absolute",
                left: 540,
                top: 680 + i * 185,
                transform: `translateX(-50%) scale(${(0.8 + 0.2 * k) * (i === 3 ? 1.08 : 1)})`,
                opacity: k,
                border: `5px solid ${p.cor}`,
                color: p.cor,
                background: K.card,
                fontFamily: F,
                fontWeight: 900,
                fontSize: 58,
                padding: "16px 50px",
                borderRadius: 22,
                whiteSpace: "nowrap",
                boxShadow: `0 0 30px ${p.cor}44`,
              }}
            >
              {p.txt}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

const C4: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c4");
  const a = mola(t, ini + 0.1);
  const car = mola(t, ev("c4", "carrinho"), 11);
  const te = ev("c4", "espera");
  const prog = rampa(t, te, te + 1.8);
  const o1 = mola(t, ev("c4", "sentido"), 11);
  const o2 = mola(t, ev("c4", "vontade"), 10);
  const R = 170;
  const C = 2 * Math.PI * R;
  const op1 = Math.max(o1, 0);
  return (
    <>
      <div style={{ position: "absolute", left: 540 - 210, top: 640, width: 420, height: 420, opacity: a * (1 - op1 * 0.75), transform: `scale(${1 - op1 * 0.35})`, transformOrigin: "50% 0%" }}>
        <svg width={420} height={420} viewBox="-210 -210 420 420">
          <circle r={R} fill={K.card} stroke="#24463a" strokeWidth={26} />
          <circle
            r={R}
            fill="none"
            stroke={K.ouro}
            strokeWidth={26}
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - prog)}
            transform="rotate(-90)"
            style={{ filter: brilho(K.ouro + "aa", 12) }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F }}>
          <div style={{ fontSize: 120, fontWeight: 900, color: K.ouro, lineHeight: 1 }}>{Math.round(24 - 24 * prog)}H</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#8fa99b" }}>{prog < 1 ? "ESPERANDO..." : "PRONTO"}</div>
        </div>
      </div>
      <Tag x={540} y={1090} cor={K.ouroEsc} op={car * (1 - op1)}>
        NO CARRINHO, SEM COMPRAR
      </Tag>
      <Card x={90} y={1000} w={900} op={o1} esc={0.9 + 0.1 * o1} borda={K.creme}>
        <div style={{ fontSize: 40, fontWeight: 900, whiteSpace: "nowrap" }}>
          AINDA FAZ SENTIDO? <span style={{ color: K.creme }}>→ COMPRA</span>
        </div>
      </Card>
      <Card x={90} y={1170} w={900} op={o2} esc={0.9 + 0.1 * o2} borda={K.ouro}>
        <div style={{ fontSize: 40, fontWeight: 900, color: K.ouro, whiteSpace: "nowrap" }}>A VONTADE PASSOU? → ECONOMIZOU ✓</div>
      </Card>
    </>
  );
};

const C5: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c5");
  const a = mola(t, ini + 0.1);
  const tt = ev("c5", "tenis");
  const risco = rampa(t, tt + 0.5, tt + 0.9);
  const tv = ev("c5", "virou");
  const v = mola(t, tv, 9);
  return (
    <>
      <Card x={140} y={700} w={800} op={a} borda={K.creme}>
        <div style={{ fontSize: 36, fontWeight: 800, color: "#8fa99b" }}>NO CARRINHO</div>
        <div style={{ fontSize: 70, fontWeight: 900, position: "relative", display: "inline-block" }}>
          TÊNIS R$ 199
          <div style={{ position: "absolute", left: -10, top: "52%", height: 10, width: `${risco * 104}%`, background: K.verm, borderRadius: 5, transform: "rotate(-3deg)" }} />
        </div>
      </Card>
      <div style={{ position: "absolute", left: 540 - 25, top: 950, fontFamily: F, fontWeight: 900, fontSize: 80, color: K.ouro, opacity: v }}>↓</div>
      <div
        style={{
          position: "absolute",
          left: 540 - 250,
          top: 1070,
          width: 500,
          height: 300,
          borderRadius: 40,
          border: `8px solid ${K.ouro}`,
          background: K.card,
          opacity: v,
          transform: `scale(${0.8 + 0.2 * v})`,
          boxShadow: `0 0 70px ${K.ouro}66`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: F,
        }}
      >
        <div style={{ position: "absolute", top: 24, width: 160, height: 16, borderRadius: 8, background: K.ouro }} />
        <div style={{ fontWeight: 800, fontSize: 40, color: "#8fa99b", marginTop: 20 }}>RESERVA</div>
        <div style={{ fontWeight: 900, fontSize: 96, color: K.ouro }}>+R$ 199</div>
      </div>
    </>
  );
};

const C6: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c6");
  const a = mola(t, ini + 0.1);
  const bal = mola(t, ev("c6", "comenta"), 11);
  const bot = mola(t, ev("c6", "salva"), 9);
  const cursor = Math.floor(t * 2.5) % 2 === 0;
  const aceno = Math.sin(t * 7) * 25;
  const fim = rampa(t, L.DURACAO - 0.4, L.DURACAO);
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
          padding: "26px 36px",
          fontFamily: F,
          fontWeight: 900,
          fontSize: 90,
          opacity: bal,
          transform: `scale(${0.8 + 0.2 * bal})`,
          transformOrigin: "0% 100%",
        }}
      >
        24{cursor ? "|" : " "}
        <div style={{ fontSize: 30, fontWeight: 800, color: "#4a5b52" }}>vou testar essa semana</div>
        <div
          style={{
            position: "absolute",
            left: 40,
            bottom: -34,
            borderLeft: "22px solid transparent",
            borderRight: "22px solid transparent",
            borderTop: `36px solid ${K.creme}`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 1010,
          transform: `translateX(-50%) scale(${(0.7 + 0.3 * bot) * (1 + 0.03 * Math.sin(t * 6))})`,
          opacity: bot,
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

const MAPA: Record<string, React.FC<CP>> = { c1: C1, c2: C2, c3: C3, c4: C4, c5: C5, c6: C6 };

export const Rota04: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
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
