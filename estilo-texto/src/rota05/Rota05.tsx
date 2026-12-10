import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FPS } from "../rota/tempo";
import {
  ArcoMao,
  Bater,
  Caixa,
  Cantos,
  CarimboEd,
  Digitando,
  E,
  GROSSA,
  INTER,
  MarcaEd,
  mola,
  MONO,
  Papel,
  rampa,
  RiscoOnda,
  Rotulo,
  Seta,
} from "../rota/editorial";
import { L, SONS } from "./linha";

export { SONS };
const { ev, inicioCena } = L;
export const DURACAO = L.DURACAO;
export const VOZ = "rota/rota05-voz.wav";
export const MUSICA = "rota/musica-tech.wav";

type CP = { t: number };

const C1: React.FC<CP> = ({ t }) => {
  const tq = ev("c1", "quanto");
  return (
    <>
      <Rotulo t={t} t0={0.05} x={90} y={470} texto="PERGUNTA 01 · SEM MENTIR" />
      <Bater t={t} t0={0} y={520} tam={110}>
        FALA A
      </Bater>
      <Bater t={t} t0={ev("c1", "verdade")} y={640} tam={170} cor={E.verm} brilho de={-1}>
        VERDADE,
      </Bater>
      <Cantos x={70} y={880} w={940} h={260} op={mola(t, tq, 14)} />
      <Bater t={t} t0={tq} y={930} tam={66} fonte={INTER} largura={860}>
        quanto <span style={{ color: E.verm }}>sobrou</span> do seu último salário?
      </Bater>
    </>
  );
};

const C2: React.FC<CP> = ({ t }) => {
  const tz = ev("c2", "zero");
  const tremor = t > tz && t < tz + 0.35 ? Math.sin(t * 90) * 10 * (1 - (t - tz) / 0.35) : 0;
  return (
    <>
      <Rotulo t={t} t0={tz} x={90} y={560} texto="SALDO · DIA 30" />
      <div style={{ transform: `translateX(${tremor}px)` }}>
        <Bater t={t} t0={tz} y={600} tam={300} cor={E.verm} brilho>
          ZERO.
        </Bater>
      </div>
      <Bater t={t} t0={ev("c2", "ne")} y={930} tam={80} de={-1}>
        né?
      </Bater>
      <Bater t={t} t0={ev("c2", "nao")} y={1110} tam={56} fonte={INTER}>
        e não é porque você ganha
      </Bater>
      <Bater t={t} t0={ev("c2", "pouco")} y={1190} tam={130}>
        POUCO
      </Bater>
      <RiscoOnda t={t} t0={ev("c2", "pouco") + 0.08} x={290} y={1262} w={500} dur={0.3} />
    </>
  );
};

const C3: React.FC<CP> = ({ t }) => {
  const tp = ev("c3", "paga");
  const contas = [
    { w: "aluguel", nome: "ALUGUEL" },
    { w: "cartao", nome: "CARTÃO" },
    { w: "mercado", nome: "MERCADO" },
    { w: "delivery", nome: "DELIVERY" },
  ];
  const tv = ev("c3", "voce", 2);
  return (
    <>
      <Bater t={t} t0={tp} y={420} tam={60} largura={1040}>
        VOCÊ PAGA TODO MUNDO
      </Bater>
      <Bater t={t} t0={ev("c3", "primeiro")} y={510} tam={124} cor={E.verm} brilho de={-1}>
        PRIMEIRO.
      </Bater>
      <Caixa t={t} t0={tp + 0.2} x={390} y={720} w={300} texto="SALÁRIO" cheia={E.tinta} tam={40} num="00 · ENTRADA" />
      {contas.map((c, i) => {
        const t0 = ev("c3", c.w);
        const x = 40 + i * 260;
        return (
          <React.Fragment key={c.w}>
            <Seta t={t} t0={t0 - 0.1} x1={540} y1={816} x2={x + 110} y2={936} />
            <Caixa t={t} t0={t0} x={x} y={940} w={220} texto={c.nome} tam={30} num={`0${i + 1}`} />
            <Rotulo t={t} t0={t0 + 0.15} x={x + 70} y={1046} texto="− R$" cor={E.verm} tam={24} />
          </React.Fragment>
        );
      })}
      <Seta t={t} t0={tv - 0.1} x1={540} y1={1090} x2={540} y2={1186} />
      <Caixa t={t} t0={tv} x={430} y={1190} w={220} h={84} texto="VOCÊ" tam={30} tracejada />
      <Rotulo t={t} t0={tv + 0.2} x={670} y={1220} texto="← O RESTO" cor={E.cinza} />
      <CarimboEd t={t} t0={ev("c3", "nunca")} x={540} y={1380} texto="NUNCA SOBRA · R$ 0" tam={58} />
    </>
  );
};

const C4: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c4");
  const k = mola(t, ini + 0.05, 16);
  const ta = ev("c4", "agora");
  const antes = [
    { w: "salario", n: 1, nome: "SALÁRIO" },
    { w: "contas", n: 1, nome: "CONTAS" },
    { w: "gastos", n: 1, nome: "GASTOS" },
    { w: "guarda", n: 1, nome: "SE SOBRAR, GUARDA", tracejada: true },
  ];
  const depois = [
    { w: "salario", n: 2, nome: "SALÁRIO", cheia: E.tinta },
    { w: "guarda", n: 2, nome: "GUARDA PRIMEIRO", cheia: E.verde },
    { w: "vive", n: 1, nome: "VIVE COM O RESTO" },
  ];
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 380, opacity: k, display: "flex", alignItems: "flex-end", gap: 22 }}>
        <div style={{ width: 10, height: 74, background: E.verm }} />
        <div style={{ fontFamily: GROSSA, fontSize: 70, color: E.tinta, lineHeight: 1 }}>FICHA 05</div>
        <div style={{ fontFamily: MONO, fontSize: 18, color: E.cinza, lineHeight: 1.4, paddingBottom: 6 }}>
          PIPELINE DO SALÁRIO · DINHEIRO
          <br />
          REVISÃO 01 · SIGA AS SETAS
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 476, width: 960 * k, height: 3, background: E.tinta }} />
      <Rotulo t={t} t0={ini + 0.2} x={60} y={540} texto="1. PROCESSO ATUAL" />
      <Bater t={t} t0={ev("c4", "jeito")} x={60} y={575} tam={54} fonte={INTER} alinhar="left">
        Seu jeito, antes:
      </Bater>
      {antes.map((b, i) => {
        const t0 = ev("c4", b.w, b.n);
        const x = 40 + i * 255;
        return (
          <React.Fragment key={i}>
            {i > 0 && <Seta t={t} t0={t0 - 0.1} x1={x - 33} y1={748} x2={x - 4} y2={748} />}
            <Caixa t={t} t0={t0} x={x} y={700} w={225} texto={b.nome} tam={b.tracejada ? 24 : 30} tracejada={b.tracejada} num={`0${i + 1}`} />
          </React.Fragment>
        );
      })}
      <RiscoOnda t={t} t0={ta - 0.15} x={30} y={750} w={1010} dur={0.5} />
      <Rotulo t={t} t0={ta} x={60} y={900} texto="2. PROCESSO PROPOSTO" />
      <Bater t={t} t0={ta} x={60} y={935} tam={64} fonte={INTER} alinhar="left" cor={E.verm}>
        agora:
      </Bater>
      {depois.map((b, i) => {
        const t0 = ev("c4", b.w, b.n);
        const x = 40 + i * 340;
        return (
          <React.Fragment key={i}>
            {i > 0 && <Seta t={t} t0={t0 - 0.1} x1={x - 36} y1={1078} x2={x - 4} y2={1078} />}
            <Caixa t={t} t0={t0} x={x} y={1020} w={300} h={116} texto={b.nome} cheia={b.cheia} tam={32} />
          </React.Fragment>
        );
      })}
      <CarimboEd t={t} t0={ev("c4", "vive") + 0.5} x={540} y={1290} texto="VOCÊ PRIMEIRO" cor={E.verde} tam={64} ang={-6} />
    </>
  );
};

const C5: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c5");
  const tano = ev("c5", "ano");
  const meses = Math.floor(rampa(t, tano, tano + 0.6) * 12);
  return (
    <>
      <Rotulo t={t} t0={ini + 0.1} x={90} y={430} texto="TAXA SUGERIDA · COMEÇO" />
      <Bater t={t} t0={ev("c5", "10")} y={450} tam={320} cor={E.verm} brilho>
        10%
      </Bater>
      <Digitando t={t} t0={ev("c5", "ganha")} x={90} y={860} w={900} texto="R$ 2.000 × 10% = R$ 200" dur={0.9} tam={46} />
      <Caixa t={t} t0={ev("c5", "dia")} x={90} y={1040} w={400} h={100} texto="DIA DO PAGAMENTO" tam={30} />
      <Seta t={t} t0={ev("c5", "conta") - 0.1} x1={500} y1={1090} x2={576} y2={1090} />
      <Caixa t={t} t0={ev("c5", "conta")} x={590} y={1040} w={400} h={100} texto="CONTA SEPARADA" cheia={E.verde} tam={30} />
      {t > tano &&
        Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 90 + i * 76,
              top: 1200,
              width: 62,
              height: 62,
              border: `3px solid ${i < meses ? E.verde : E.grade2}`,
              background: i < meses ? E.verde : "transparent",
              color: "#fff",
              fontFamily: MONO,
              fontSize: 18,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {i < meses ? "200" : ""}
          </div>
        ))}
      <Bater t={t} t0={ev("c5", "r2400")} y={1300} tam={112} cor={E.verde} brilho>
        R$ 2.400 / ANO
      </Bater>
    </>
  );
};

const C6: React.FC<CP> = ({ t }) => {
  const tp = ev("c6", "primeira");
  const k = rampa(t, tp, tp + 2.0);
  const N = 60;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    return [140 + u * 800, 820 + (1 - Math.exp(-u * 4)) * 380];
  });
  const vis = pts.slice(0, Math.max(2, Math.round(k * N) + 1));
  return (
    <>
      <Bater t={t} t0={inicioCena("c6") + 0.1} y={400} tam={110}>
        VAI SENTIR
      </Bater>
      <Bater t={t} t0={ev("c6", "falta")} y={510} tam={150} cor={E.verm} brilho de={-1}>
        FALTA?
      </Bater>
      <Rotulo t={t} t0={ev("c6", "falta")} x={120} y={740} texto="VONTADE DE MEXER NO GUARDADO" />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={120} y1={790} x2={120} y2={1230} stroke={E.tinta} strokeWidth={3} opacity={mola(t, ev("c6", "falta"))} />
        <line x1={120} y1={1230} x2={960} y2={1230} stroke={E.tinta} strokeWidth={3} opacity={mola(t, ev("c6", "falta"))} />
        {t > tp && <polyline points={vis.map((p) => p.join(",")).join(" ")} fill="none" stroke={E.verm} strokeWidth={7} strokeLinecap="round" />}
      </svg>
      <Rotulo t={t} t0={tp} x={170} y={790} texto="● SEMANA 1" cor={E.verm} tam={26} />
      <ArcoMao t={t} t0={ev("c6", "depois")} x1={260} y1={880} x2={860} y2={1180} alt={140} cor={E.verde} />
      <Bater t={t} t0={ev("c6", "lembra")} y={1290} tam={74} cor={E.verde}>
        DEPOIS: NEM LEMBRA.
      </Bater>
    </>
  );
};

const C7: React.FC<CP> = ({ t }) => {
  const ini = inicioCena("c7");
  const tg = ev("c7", "guardei");
  const ts = ev("c7", "salva");
  const pill = mola(t, ts, 11);
  const fundo = rampa(t, ini, ini + 0.6);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: -200 + (t - ini) * 40,
          top: 820,
          fontFamily: GROSSA,
          fontSize: 420,
          color: E.verm,
          opacity: 0.07 * fundo,
          whiteSpace: "nowrap",
          filter: "blur(3px)",
        }}
      >
        GUARDEI
      </div>
      <Bater t={t} t0={ev("c7", "comenta")} y={480} tam={110}>
        Comenta
      </Bater>
      <Bater t={t} t0={tg} y={610} tam={165} cor={E.verm} brilho de={-1}>
        “GUARDEI”
      </Bater>
      <Bater t={t} t0={ev("c7", "se")} y={840} tam={52} fonte={INTER}>
        se você começa nesse salário.
      </Bater>
      <Bater t={t} t0={ts} y={960} tam={96}>
        e salva.
      </Bater>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 1150,
          transform: `translateX(-50%) scale(${0.8 + 0.2 * pill})`,
          opacity: pill,
          display: "flex",
          alignItems: "center",
          gap: 24,
          border: `4px solid ${E.tinta}`,
          borderRadius: 60,
          padding: "18px 40px",
          background: "#fff",
          fontFamily: GROSSA,
          fontSize: 44,
          color: E.tinta,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ width: 30, height: 30, borderRadius: 15, background: E.verm, boxShadow: `0 0 14px ${E.verm}` }} />
        GUARDEI
        <svg width={44} height={40} viewBox="0 0 24 22" style={{ marginLeft: 30 }}>
          <path d="M12 21 C12 21 2 14.5 2 8 A5 5 0 0 1 12 5.5 A5 5 0 0 1 22 8 C22 14.5 12 21 12 21 Z" fill={E.verm} />
        </svg>
      </div>
    </>
  );
};

const MAPA: Record<string, React.FC<CP>> = { c1: C1, c2: C2, c3: C3, c4: C4, c5: C5, c6: C6, c7: C7 };

export const Rota05: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
  const t = useCurrentFrame() / FPS;
  const fim = rampa(t, L.DURACAO - 0.5, L.DURACAO);
  return (
    <AbsoluteFill>
      <Papel t={t} />
      {L.CENAS.map((c) => {
        const i0 = inicioCena(c);
        const i1 = L.fimCena(c);
        if (t < i0 - 0.05 || t > i1 + 0.3) return null;
        const p = rampa(t, i0, i1);
        const sai = rampa(t, i1 - 0.05, i1 + 0.25);
        const Cmp = MAPA[c];
        // câmera: aproxima devagar e desliza; na troca, borra e sobe
        const esc = 1 + 0.045 * p + sai * 0.08;
        const dx = interpolate(p, [0, 1], [10, -10]);
        return (
          <AbsoluteFill
            key={c}
            style={{
              opacity: 1 - sai,
              transform: `translate(${dx}px, ${-sai * 60}px) scale(${esc})`,
              filter: sai > 0 ? `blur(${sai * 18}px)` : undefined,
            }}
          >
            <Cmp t={t} />
          </AbsoluteFill>
        );
      })}
      <MarcaEd ficha="FICHA 05 · DINHEIRO" />
      <AbsoluteFill style={{ background: E.papel, opacity: fim }} />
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
