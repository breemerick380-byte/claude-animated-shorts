import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { DESTAQUE, L, SONS } from "./linha";
import { Boneco, brilho, Card, F, FPS, Fundo, K, Karaoke, Marca, misturaPose, mola, POSES, rampa, Tag } from "../rota/kit";

export { SONS };
const { ev, inicioCena } = L;
export const DURACAO = L.DURACAO;
export const VOZ = "rota/rota03-voz.wav";
export const MUSICA = "rota/musica-tech.wav";

type CP = { t: number };

const CORACAO = "M12 21 C12 21 3 14.5 3 8.5 A4.5 4.5 0 0 1 12 6 A4.5 4.5 0 0 1 21 8.5 C21 14.5 12 21 12 21 Z";

const Coracao: React.FC<{ x: number; y: number; tam: number; op: number; racha?: number; cor?: string }> = ({
  x,
  y,
  tam,
  op,
  racha = 0,
  cor = K.ouro,
}) => (
  <svg
    width={tam}
    height={tam}
    viewBox="0 0 24 24"
    style={{ position: "absolute", left: x - tam / 2, top: y - tam / 2, opacity: op, overflow: "visible", filter: brilho(cor + "99", 16) }}
  >
    <g transform={`translate(${-racha * 1.2} 0) rotate(${-racha * 8} 12 21)`}>
      <path d={CORACAO} fill={cor} style={{ clipPath: "polygon(0 0, 52% 0, 44% 35%, 56% 55%, 46% 75%, 50% 100%, 0 100%)" }} />
    </g>
    <g transform={`translate(${racha * 1.2} 0) rotate(${racha * 8} 12 21)`}>
      <path d={CORACAO} fill={racha > 0.05 ? K.verm : cor} style={{ clipPath: "polygon(52% 0, 100% 0, 100% 100%, 50% 100%, 46% 75%, 56% 55%, 44% 35%)" }} />
    </g>
  </svg>
);

const Balao: React.FC<{ x: number; y: number; k: number; texto: string; lado: number }> = ({ x, y, k, texto, lado }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translateX(-50%) scale(${0.6 + 0.4 * k}) rotate(${lado * 3}deg)`,
      opacity: k,
      background: K.creme,
      color: K.fundo,
      fontFamily: F,
      fontWeight: 900,
      fontSize: 46,
      padding: "16px 30px",
      borderRadius: 30,
      whiteSpace: "nowrap",
      border: `5px solid ${K.verm}`,
    }}
  >
    {texto}
  </div>
);

const C1: React.FC<CP> = ({ t }) => {
  const a = mola(t, 0.05);
  const td = ev("c1", "dinheiro");
  const racha = rampa(t, td, td + 0.4);
  return (
    <>
      <Boneco x={250} y={1450} esc={0.95} pose={misturaPose(POSES.aponta, POSES.triste, racha)} aceso={a} balanco={t * 3} />
      <Boneco x={830} y={1450} esc={0.95} pose={{ ...misturaPose(POSES.normal, POSES.triste, racha), bE: -100 + racha * 106 }} aceso={a} balanco={t * 3 + 1} />
      <Coracao x={540} y={900} tam={300} op={a} racha={racha} />
      <Tag x={540} y={1500} cor={K.verm} op={racha}>
        BRIGA POR DINHEIRO
      </Tag>
    </>
  );
};

const C2: React.FC<CP> = ({ t }) => {
  const a = mola(t, ev("c2", "casal"));
  const tn = ev("c2", "nunca");
  const risco = rampa(t, tn, tn + 0.35);
  const b = mola(t, ev("c2", "combinado"), 10);
  return (
    <>
      <Card x={140} y={720} w={800} op={a} esc={0.9 + 0.1 * a}>
        <div style={{ fontSize: 34, fontWeight: 800, color: "#8fa99b" }}>O PROBLEMA DO CASAL É...</div>
        <div style={{ fontSize: 60, fontWeight: 900, position: "relative", display: "inline-block", whiteSpace: "nowrap" }}>
          FALTA DE DINHEIRO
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
        <div style={{ fontSize: 34, fontWeight: 800, color: K.ouroEsc }}>O PROBLEMA DO CASAL É...</div>
        <div style={{ fontSize: 60, fontWeight: 900, color: K.ouro, whiteSpace: "nowrap" }}>FALTA DE COMBINADO ✓</div>
      </Card>
    </>
  );
};

const C3: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c3");
  const a = mola(t, ini + 0.1);
  const mes = mola(t, ev("c3", "todo"), 11);
  const b1 = mola(t, ev("c3", "quem"), 10);
  const b2 = mola(t, ev("c3", "cade"), 10);
  const b3 = mola(t, ev("c3", "por"), 10);
  const raiva = Math.sin(t * 22) * 4 * b3;
  return (
    <>
      <Tag x={540} y={680} cor={K.verm} op={mes} esc={0.9}>
        DIA 30: A MESMA BRIGA
      </Tag>
      <Boneco x={250 + raiva} y={1480} esc={1} pose={b3 > 0.5 ? POSES.aponta : POSES.normal} aceso={a} balanco={t * 4} />
      <Boneco
        x={830 - raiva}
        y={1480}
        esc={1}
        pose={b2 > 0.5 ? { ...POSES.aponta, bE: -100, bD: -18 } : POSES.normal}
        aceso={a}
        balanco={t * 4 + 1}
      />
      <Tag x={250} y={1500} cor={K.ouro} op={a} esc={0.85}>
        ANA
      </Tag>
      <Tag x={830} y={1500} cor={K.ouro} op={a} esc={0.85}>
        PEDRO
      </Tag>
      <Balao x={330} y={780} k={b1} texto="QUEM GASTOU?" lado={-1} />
      <Balao x={750} y={885} k={b2} texto="CADÊ O DINHEIRO?" lado={1} />
      <Balao x={420} y={990} k={b3} texto="POR QUE COMPROU ISSO?!" lado={-1} />
    </>
  );
};

const COMBINADOS = [
  { w: "1", big: "15 MIN", txt: "por mês só pra falar das contas" },
  { w: "2", big: "R$ 50", txt: "pra cada um gastar sem dar satisfação" },
  { w: "3", big: "1 SONHO", txt: "dos dois, com nome e valor" },
];
const C4: React.FC<CP> = ({ t }) => {
  const a = mola(t, inicioCena("c4") + 0.1);
  return (
    <>
      <Tag x={540} y={660} cor={K.ouroEsc} op={a}>
        3 COMBINADOS DO CASAL
      </Tag>
      {COMBINADOS.map((d, i) => {
        const k = mola(t, ev("c4", d.w), 12);
        return (
          <Card key={i} x={90} y={800 + i * 230} w={900} op={k} esc={0.9 + 0.1 * k} borda={K.ouro}>
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div
                style={{
                  width: 96,
                  height: 96,
                  flexShrink: 0,
                  borderRadius: 48,
                  background: K.ouro,
                  color: K.fundo,
                  fontSize: 60,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {d.w}
              </div>
              <div>
                <div style={{ fontSize: 58, fontWeight: 900, color: K.ouro, lineHeight: 1 }}>{d.big}</div>
                <div style={{ fontSize: 36, fontWeight: 800, marginTop: 6 }}>{d.txt}</div>
              </div>
            </div>
          </Card>
        );
      })}
    </>
  );
};

const Pote: React.FC<{ x: number; nivel: number; cor: string; titulo: string; op: number; brilha: number }> = ({
  x,
  nivel,
  cor,
  titulo,
  op,
  brilha,
}) => (
  <div style={{ position: "absolute", left: x - 170, top: 760, width: 340, opacity: op, fontFamily: F, textAlign: "center" }}>
    <div
      style={{
        height: 440,
        border: `8px solid ${cor}`,
        borderTop: `14px solid ${cor}`,
        borderRadius: "30px 30px 60px 60px",
        position: "relative",
        overflow: "hidden",
        background: K.card,
        boxShadow: `0 0 ${60 * brilha}px ${cor}88`,
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${nivel * 100}%`, background: cor + "bb" }} />
    </div>
    <div style={{ marginTop: 24, fontWeight: 900, fontSize: 40, color: cor, lineHeight: 1.1, whiteSpace: "pre-line" }}>{titulo}</div>
  </div>
);

const C5: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c5");
  const a = mola(t, ini + 0.1);
  const tu = ev("c5", "une");
  const enche = rampa(t, ini + 0.2, tu + 0.4);
  const te = ev("c5", "escondido");
  const esvazia = rampa(t, te - 0.6, te + 0.4);
  const cor = mola(t, tu, 10);
  return (
    <>
      <Pote x={300} nivel={0.15 + 0.7 * enche} cor={K.ouro} titulo={"GUARDADO\nJUNTO"} op={a} brilha={cor} />
      <Pote x={780} nivel={0.6 * (1 - esvazia) + 0.05} cor={K.verm} titulo={"GASTO\nESCONDIDO"} op={a * (1 - 0.4 * esvazia)} brilha={0} />
      <Coracao x={300} y={700} tam={130} op={cor} />
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 920,
          transform: "translateX(-50%)",
          fontFamily: F,
          fontWeight: 900,
          fontSize: 130,
          color: K.ouro,
          opacity: cor,
        }}
      >
        {">"}
      </div>
    </>
  );
};

const C6: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c6");
  const a = mola(t, ini + 0.1);
  const b1 = mola(t, ev("c6", "manda"), 9);
  const b2 = mola(t, ev("c6", "segue"), 9);
  const fim = rampa(t, L.DURACAO - 0.4, L.DURACAO);
  const pulso = 1 + 0.05 * Math.sin(t * 5);
  return (
    <div style={{ opacity: 1 - fim }}>
      <Boneco x={400} y={1480} esc={0.95} pose={{ ...POSES.feliz, bD: -60 }} aceso={a} balanco={t * 3} />
      <Boneco x={680} y={1480} esc={0.95} pose={{ ...POSES.feliz, bE: 60 }} aceso={a} balanco={t * 3 + 0.5} />
      <Coracao x={540} y={1000 - 10 * Math.sin(t * 3)} tam={150 * pulso} op={a} />
      {[
        { k: b1, y: 700, txt: "MANDA PRO SEU AMOR" },
        { k: b2, y: 830, txt: "+ SEGUE A ROTA PRÓSPERA" },
      ].map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 540,
            top: b.y,
            transform: `translateX(-50%) scale(${(0.7 + 0.3 * b.k) * (1 + 0.02 * Math.sin(t * 6 + i))})`,
            opacity: b.k,
            background: i === 0 ? K.ouro : K.card,
            border: `4px solid ${K.ouro}`,
            color: i === 0 ? K.fundo : K.ouro,
            fontFamily: F,
            fontWeight: 900,
            fontSize: 52,
            padding: "20px 44px",
            borderRadius: 60,
            boxShadow: `0 0 40px ${K.ouro}66`,
            whiteSpace: "nowrap",
          }}
        >
          {b.txt}
        </div>
      ))}
      <Tag x={540} y={1500} cor={K.ouroEsc} op={b1} esc={0.85}>
        E MARCA O DIA DA CONVERSA
      </Tag>
    </div>
  );
};

const MAPA: Record<string, React.FC<CP>> = { c1: C1, c2: C2, c3: C3, c4: C4, c5: C5, c6: C6 };

export const Rota03: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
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
