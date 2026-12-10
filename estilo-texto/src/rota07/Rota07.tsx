import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ANTES, FPS, Palavra } from "../rota/tempo";
import { Fala, mola, rampa, Surge, trecho } from "../rota/minimal";
import { Adesivo, Balao, CHAO, Familia, FundoQuente, GROSSA, INTER, kf, MarcaQuente, P } from "../rota/personagens";
import { L, MOEDA0, MOEDA_PASSO, N_MOEDAS, SONS } from "./linha";

export { SONS };
const { ev, inicioCena } = L;
export const DURACAO = L.DURACAO;
export const VOZ = "rota/rota07-voz.wav";
export const MUSICA = "rota/musica-leve.wav";

type CP = { t: number };
const tinta = { cor: P.tinta, corDestaque: P.laranja, brilho: false };

/** palavras dentro de um balão: acendem com a voz */
const Acende: React.FC<{ t: number; ps: Palavra[]; destaque?: string[] }> = ({ t, ps, destaque = [] }) => (
  <span>
    {ps.map((p, i) => {
      const on = t >= p.s - ANTES;
      const d = destaque.includes(p.n);
      return (
        <span key={i} style={{ opacity: on ? 1 : 0.18, color: d && on ? P.laranja : P.tinta }}>
          {p.w.replace(/:$/, "")}{" "}
        </span>
      );
    })}
  </span>
);

// ===== C1 =====
const C1: React.FC<CP> = ({ t }) => {
  const tb = ev("c1", "boleto");
  const b = mola(t, tb, 10, 0.5);
  return (
    <>
      <Balao t={t} t0={0.05} x={470} y={630} w={560} ponta={[750, 960]}>
        <Acende t={t} ps={trecho(L, "c1", "pai", "pode")} />
      </Balao>
      <Fala t={t} ps={trecho(L, "c1", "essa", "boleto")} y={300} tam={64} fonte={GROSSA} peso={400} destaque={["doi", "boleto"]} largura={960} {...tinta} />
      {b > 0 && (
        <div style={{ position: "absolute", left: 90, top: 470, width: 250, height: 120, background: P.branco, border: `5px solid ${P.tinta}`, borderRadius: 12, transform: `rotate(-8deg) scale(${b})`, padding: 14, boxSizing: "border-box" }}>
          <div style={{ fontFamily: GROSSA, fontSize: 24, color: P.laranja }}>BOLETO</div>
          <div style={{ display: "flex", gap: 4, marginTop: 10, height: 40 }}>
            {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1].map((w, i) => (
              <div key={i} style={{ width: w * 2.5, background: P.tinta }} />
            ))}
          </div>
        </div>
      )}
    </>
  );
};

// ===== C2 =====
const C2: React.FC<CP> = ({ t }) => {
  const t0 = ev("c2", "trabalha");
  const t1 = ev("c2", "inteiro") + 0.4;
  const n = Math.floor(rampa(t, t0, t1) * 30);
  const tcu = ev("c2", "culpa");
  const nu = mola(t, tcu, 12);
  return (
    <>
      <Adesivo t={t} t0={inicioCena("c2") + 0.05} x={70} y={290} tam={36}>
        30 DIAS DE TRABALHO
      </Adesivo>
      <div style={{ position: "absolute", left: 90, top: 390, width: 900, display: "flex", flexWrap: "wrap", gap: 8 }}>
        {Array.from({ length: 30 }, (_, i) => (
          <div key={i} style={{ width: 52, height: 52, borderRadius: 10, border: `4px solid ${P.tinta}`, boxSizing: "border-box", background: i < n ? P.verde : "transparent" }} />
        ))}
      </div>
      <Balao t={t} t0={ev("c2", "nao")} x={490} y={650} w={220} ponta={[420, 800]}>
        Não.
      </Balao>
      {nu > 0 && (
        <div style={{ position: "absolute", left: 180, top: 560, width: 300, height: 150, opacity: Math.min(1, nu * 1.4), transform: `scale(${nu})` }}>
          <svg width={300} height={260} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <path d="M60 120 a50 50 0 0 1 20 -80 a60 60 0 0 1 110 -10 a50 50 0 0 1 70 60 a35 35 0 0 1 -10 60 H70 a35 35 0 0 1 -10 -30 Z" fill="#8D99AE" stroke={P.tinta} strokeWidth={6} />
            {[80, 130, 180, 230].map((x, i) => {
              const y = 160 + (((t - tcu) * 260 + i * 37) % 90);
              return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 22} stroke="#5C7AEA" strokeWidth={7} strokeLinecap="round" />;
            })}
          </svg>
          <div style={{ position: "absolute", left: 0, top: 58, width: 300, textAlign: "center", fontFamily: GROSSA, fontSize: 40, color: P.branco }}>CULPA</div>
        </div>
      )}
      <Fala t={t} ps={trecho(L, "c2", "mesmo", "filho")} y={1460} tam={46} fonte={INTER} peso={900} destaque={["nao"]} largura={940} cor={P.tinta} corDestaque={P.creme} brilho={false} />
    </>
  );
};

// ===== C3: monstro =====
const Monstro: React.FC<{ t: number }> = ({ t }) => {
  const mord = Math.abs(Math.sin(t * 7)) * 18;
  return (
    <svg width={300} height={220} viewBox="0 0 300 220">
      <path d="M40 200 C 10 120 40 30 150 30 C 260 30 290 120 260 200 Z" fill={P.monstro} stroke={P.tinta} strokeWidth={6} />
      <circle cx={110} cy={90} r={22} fill={P.branco} stroke={P.tinta} strokeWidth={5} />
      <circle cx={190} cy={90} r={22} fill={P.branco} stroke={P.tinta} strokeWidth={5} />
      <circle cx={114} cy={95} r={9} fill={P.tinta} />
      <circle cx={186} cy={95} r={9} fill={P.tinta} />
      <line x1={82} y1={58} x2={130} y2={72} stroke={P.tinta} strokeWidth={7} strokeLinecap="round" />
      <line x1={218} y1={58} x2={170} y2={72} stroke={P.tinta} strokeWidth={7} strokeLinecap="round" />
      <path d={`M90 140 Q150 ${150 + mord} 210 140 Q150 ${190 + mord} 90 140 Z`} fill={P.tinta} />
      {[105, 130, 155, 180].map((x, i) => (
        <path key={i} d={`M${x} 142 l10 16 l10 -16 Z`} fill={P.branco} />
      ))}
      <circle cx={262} cy={150 + Math.sin(t * 5) * 6} r={20} fill={P.amarelo} stroke={P.tinta} strokeWidth={5} />
      <text x={262} y={158 + Math.sin(t * 5) * 6} textAnchor="middle" fontFamily={GROSSA} fontSize={22} fill={P.tinta}>
        $
      </text>
    </svg>
  );
};
const C3: React.FC<CP> = ({ t }) => (
  <>
    <Adesivo t={t} t0={ev("c3", "aprende")} x={70} y={290} fundo={P.laranja} tam={40}>
      O QUE ELE APRENDE:
    </Adesivo>
    <Adesivo t={t} t0={ev("c3", "monstro")} x={70} y={390} rot={-2} tam={32}>
      DINHEIRO = MONSTRO
    </Adesivo>
    <Adesivo t={t} t0={ev("c3", "falta")} x={70} y={460} rot={2} tam={32}>
      SEMPRE FALTA
    </Adesivo>
    <Adesivo t={t} t0={ev("c3", "saida")} x={70} y={530} rot={-1} tam={32}>
      NÃO TEM SAÍDA
    </Adesivo>
    <Balao t={t} t0={ev("c3", "nao")} x={60} y={600} w={480} ponta={[330, 790]}>
      <Acende t={t} ps={trecho(L, "c3", "nao", "dinheiro")} />
    </Balao>
    <Balao t={t} t0={ev("c3", "dinheiro", 2) - 0.2} x={590} y={400} w={430} h={300} ponta={[770, 990]} pensamento>
      <Monstro t={t} />
    </Balao>
  </>
);

// ===== C4: troca a frase =====
const C4: React.FC<CP> = ({ t }) => {
  const td = ev("c4", "diz");
  const risco = rampa(t, td, td + 0.3);
  return (
    <>
      <Adesivo t={t} t0={ev("c4", "troca")} x={70} y={300} fundo={P.laranja} tam={50}>
        TROCA A FRASE
      </Adesivo>
      <Balao t={t} t0={ev("c4", "nao")} t1={ev("c4", "bora")} x={600} y={280} w={400} ponta={[800, 420]}>
        <span style={{ position: "relative", color: risco > 0 ? "#9A8F86" : P.tinta }}>
          “Não tenho.”
          <span style={{ position: "absolute", left: -10, top: "52%", height: 10, width: `${risco * 110}%`, background: P.laranja, borderRadius: 5, transform: "rotate(-4deg)" }} />
        </span>
      </Balao>
      <Balao t={t} t0={ev("c4", "isso")} x={50} y={460} w={980} h={290} ponta={[340, 790]}>
        <div style={{ fontSize: 50 }}>
          <Acende t={t} ps={trecho(L, "c4", "isso", "mes")} destaque={["plano"]} />
          <br />
          <Acende t={t} ps={trecho(L, "c4", "bora", "conseguir")} destaque={["plano"]} />
        </div>
      </Balao>
    </>
  );
};

// ===== C5: pote + geladeira =====
const C5: React.FC<CP> = ({ t }) => {
  const ts = ev("c5", "sonho");
  const escreve = rampa(t, ts, ts + 0.6);
  const moedas = Array.from({ length: N_MOEDAS }, (_, i) => MOEDA0 + i * MOEDA_PASSO).filter((m) => t >= m);
  const pintados = moedas.filter((m) => t >= m + 0.3).length;
  const pote = mola(t, inicioCena("c5") + 0.1, 12);
  const gel = mola(t, inicioCena("c5") + 0.35, 12);
  return (
    <>
      <Adesivo t={t} t0={inicioCena("c5") + 0.05} x={70} y={300} fundo={P.verde} tam={46}>
        O POTE DO SONHO
      </Adesivo>
      {/* geladeira */}
      <div style={{ position: "absolute", left: 600, top: 520, width: 410, height: 880, borderRadius: 34, background: "#E9EEF2", border: `8px solid ${P.tinta}`, boxSizing: "border-box", transform: `translateY(${(1 - gel) * 300}px)`, opacity: gel }}>
        <div style={{ position: "absolute", left: 0, top: 270, width: "100%", height: 8, background: P.tinta }} />
        <div style={{ position: "absolute", left: 30, top: 120, width: 14, height: 110, borderRadius: 7, background: P.tinta }} />
        <div style={{ position: "absolute", left: 30, top: 320, width: 14, height: 150, borderRadius: 7, background: P.tinta }} />
        <div style={{ position: "absolute", left: 60, top: 330, width: 300, height: 420, background: P.branco, border: `5px solid ${P.tinta}`, transform: "rotate(2deg)", boxSizing: "border-box", padding: "40px 22px 0" }}>
          <div style={{ position: "absolute", left: 128, top: -18, width: 34, height: 34, borderRadius: 17, background: P.laranja, border: `4px solid ${P.tinta}` }} />
          <div style={{ fontFamily: GROSSA, fontSize: 26, color: P.tinta, textAlign: "center", marginBottom: 14 }}>MEU SONHO</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
            {Array.from({ length: 20 }, (_, i) => (
              <div key={i} style={{ width: 50, height: 50, borderRadius: 8, border: `4px solid ${P.tinta}`, boxSizing: "border-box", background: i < pintados ? P.laranja : "transparent", transform: i === pintados - 1 ? `scale(${1 + 0.2 * (1 - rampa(t, moedas[i] + 0.3, moedas[i] + 0.6))})` : undefined }} />
            ))}
          </div>
        </div>
      </div>
      {/* pote */}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - pote) * 300}px)`, opacity: pote }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {moedas.map((m, i) => {
            const y = interpolate(t, [m, m + 0.3], [520, 1335 - i * 24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const x = 310 + ((i * 53) % 90) - 45;
            return <ellipse key={i} cx={x} cy={y} rx={56} ry={18} fill={P.amarelo} stroke={P.tinta} strokeWidth={5} />;
          })}
          <rect x={110} y={690} width={400} height={690} rx={60} fill="rgba(255,255,255,0.35)" stroke={P.tinta} strokeWidth={9} />
          <rect x={140} y={630} width={340} height={70} rx={16} fill={P.chaoEsc} stroke={P.tinta} strokeWidth={8} />
          <rect x={150} y={760} width={70} height={240} rx={30} fill="rgba(255,255,255,0.55)" />
        </svg>
        <div style={{ position: "absolute", left: 160, top: 850, width: 300, height: 150, background: P.branco, border: `5px solid ${P.tinta}`, borderRadius: 14, transform: "rotate(-3deg)", textAlign: "center", boxSizing: "border-box", paddingTop: 16 }}>
          <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 26, color: "#8A7F76", letterSpacing: 3 }}>SONHO:</div>
          <div style={{ fontFamily: GROSSA, fontSize: 46, color: P.laranja, clipPath: `inset(0 ${(1 - escreve) * 100}% 0 0)` }}>BICICLETA</div>
        </div>
      </div>
    </>
  );
};

// ===== C6: conseguiu! =====
const CONFETE = Array.from({ length: 46 }, (_, i) => {
  const r = (k: number) => {
    const x = Math.sin(i * 91.3 + k * 47.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * 1080, v: 300 + r(2) * 300, atraso: r(3) * 1.2, cor: [P.laranja, P.verde, P.amarelo, P.azul][i % 4], rot: r(4) * 360, w: 14 + r(5) * 12 };
});
const C6: React.FC<CP> = ({ t }) => {
  const i0 = inicioCena("c6");
  const bike = mola(t, i0 + 0.05, 13);
  const bx = (1 - bike) * 500;
  const giro = (t - i0) * 120;
  return (
    <>
      {CONFETE.map((c, i) => {
        const tt = t - i0 - c.atraso;
        if (tt < 0) return null;
        const y = -40 + tt * c.v;
        if (y > CHAO) return null;
        return <div key={i} style={{ position: "absolute", left: c.x + Math.sin(tt * 3 + i) * 30, top: y, width: c.w, height: c.w * 0.5, background: c.cor, transform: `rotate(${c.rot + tt * 300}deg)` }} />;
      })}
      <svg width={1080} height={1920} style={{ position: "absolute", left: bx, top: 0 }}>
        {[760, 960].map((x) => (
          <g key={x} transform={`rotate(${giro} ${x} ${CHAO - 62})`}>
            <circle cx={x} cy={CHAO - 62} r={60} fill="none" stroke={P.tinta} strokeWidth={11} />
            <line x1={x - 58} y1={CHAO - 62} x2={x + 58} y2={CHAO - 62} stroke={P.tinta} strokeWidth={4} />
            <line x1={x} y1={CHAO - 120} x2={x} y2={CHAO - 4} stroke={P.tinta} strokeWidth={4} />
          </g>
        ))}
        <path d={`M760 ${CHAO - 62} L850 ${CHAO - 62} L815 ${CHAO - 170} Z M850 ${CHAO - 62} L935 ${CHAO - 175} L960 ${CHAO - 62} M815 ${CHAO - 170} L935 ${CHAO - 175}`} fill="none" stroke={P.laranja} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={815} y1={CHAO - 170} x2={805} y2={CHAO - 200} stroke={P.tinta} strokeWidth={10} strokeLinecap="round" />
        <ellipse cx={800} cy={CHAO - 205} rx={34} ry={12} fill={P.tinta} />
        <path d={`M935 ${CHAO - 175} L925 ${CHAO - 225} L965 ${CHAO - 232}`} fill="none" stroke={P.tinta} strokeWidth={10} strokeLinecap="round" />
        <circle cx={850} cy={CHAO - 62} r={14} fill={P.tinta} />
      </svg>
      <Adesivo t={t} t0={i0 + 0.15} x={700} y={1140} rot={6} fundo={P.verde} tam={44}>
        CONSEGUIU!
      </Adesivo>
      <Fala t={t} ps={trecho(L, "c6", "o", "plano")} y={300} tam={68} fonte={GROSSA} peso={400} destaque={["plano"]} largura={960} {...tinta} />
      <Fala t={t} ps={trecho(L, "c6", "e", "ensinou")} y={480} tam={58} fonte={INTER} peso={900} destaque={["voce"]} largura={960} {...tinta} />
    </>
  );
};

// ===== C7: material grátis =====
const C7: React.FC<CP> = ({ t }) => {
  const tl = ev("c7", "link");
  const tc = ev("c7", "clica");
  const pulso = t > tc ? 1 + 0.05 * Math.sin((t - tc) * 9) : 1;
  const seta = t > tl ? Math.sin((t - tl) * 6) * 12 : 0;
  const toque = rampa(t, tc, tc + 0.6);
  return (
    <>
      <Surge t={t} t0={ev("c7", "material")} y={290} tam={92} fonte={GROSSA} peso={400} cor={P.tinta}>
        MATERIAL <span style={{ color: P.laranja }}>GRÁTIS</span>
      </Surge>
      <Surge t={t} t0={tl} y={410} tam={60} fonte={INTER} peso={900} cor={P.laranja}>
        no link da bio
      </Surge>
      {t > tl && (
        <svg width={80} height={120} style={{ position: "absolute", left: 850, top: 380 + seta }}>
          <path d="M40 110 V14 M10 44 L40 12 L70 44" stroke={P.laranja} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <div
        style={{
          position: "absolute",
          left: 220,
          top: 520,
          width: 640,
          height: 110,
          borderRadius: 55,
          background: P.tinta,
          border: `6px solid ${P.tinta}`,
          boxShadow: `0 10px 0 ${P.laranja}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: GROSSA,
          fontSize: 46,
          color: P.creme,
          opacity: mola(t, tc - 0.2, 14),
          transform: `scale(${mola(t, tc - 0.2, 12) * pulso})`,
        }}
      >
        CLICA E PEGA
      </div>
      {toque > 0 && toque < 1 && (
        <div style={{ position: "absolute", left: 700 - 60 * toque, top: 575 - 60 * toque, width: 120 * toque, height: 120 * toque, borderRadius: "50%", border: `5px solid ${P.laranja}`, opacity: 1 - toque }} />
      )}
      <Fala t={t} ps={trecho(L, "c7", "manda")} y={1450} tam={46} fonte={INTER} peso={900} destaque={["pai", "mae"]} largura={940} cor={P.tinta} corDestaque={P.creme} brilho={false} />
    </>
  );
};

const MAPA: Record<string, React.FC<CP>> = { c1: C1, c2: C2, c3: C3, c4: C4, c5: C5, c6: C6, c7: C7 };

export const Rota07: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
  const t = useCurrentFrame() / FPS;
  const fim = rampa(t, L.DURACAO - 0.5, L.DURACAO);
  const [t2, t3, t5, t6, t7] = ["c2", "c3", "c5", "c6", "c7"].map(inicioCena);
  const tIsso = ev("c4", "isso");
  const tBora = ev("c4", "bora");
  const tMon = ev("c3", "monstro");
  const aceno = Math.sin(t * 9) * 25;
  const pai = {
    cx: 330,
    humor: kf(t, [[0, 0], [ev("c1", "doi"), -0.4], [t2 + 0.4, -0.85], [t3, -0.6], [tIsso, -0.5], [tIsso + 0.4, 0.7], [t6, 1]]),
    bE: t >= t7 + 0.4 ? 140 + aceno : kf(t, [[0, 12], [t6, 12], [t6 + 0.3, 150], [t7 + 0.1, 150], [t7 + 0.4, 140]]),
    bD: kf(t, [[0, 35], [t2, 35], [t2 + 0.3, 8], [tIsso, 8], [tIsso + 0.3, 100], [t5, 100], [t6, 30], [t6 + 0.3, 150], [t7 + 0.1, 150], [t7 + 0.4, 20]]),
    olhar: kf(t, [[0, 0.6], [t2, 0.6], [t2 + 0.3, 0], [t3, 0.6]]),
  };
  const filho = {
    cx: kf(t, [[t6 - 0.1, 760], [t6 + 0.4, 610]]),
    humor: kf(t, [[0, -0.3], [t2 + 0.3, -0.9], [t3, -0.7], [tMon, -1], [tBora, -0.6], [tBora + 0.3, 1]]),
    bE: kf(t, [[0, 10], [0.4, 70], [t2, 70], [t2 + 0.3, 10], [tBora, 10], [tBora + 0.3, 160], [t7 + 0.1, 160], [t7 + 0.4, 15]]),
    bD: t >= t7 + 0.4 ? 150 - aceno : kf(t, [[0, 10], [tBora, 10], [tBora + 0.3, 160], [t7 + 0.1, 160], [t7 + 0.4, 150]]),
    olhar: kf(t, [[0, -0.6], [t2, -0.6], [t2 + 0.3, 0], [t3, -0.4]]),
    pulo:
      t > tBora && t < tBora + 1.3
        ? Math.abs(Math.sin((t - tBora) * 7)) * 40
        : t > t6 && t < t7
          ? Math.abs(Math.sin((t - t6) * 7)) * 36
          : 0,
  };
  const opFam = 1 - rampa(t, t5 - 0.1, t5 + 0.25) + rampa(t, t6 - 0.15, t6 + 0.2);
  return (
    <AbsoluteFill>
      <FundoQuente t={t} />
      <Familia t={t} pai={pai} filho={filho} op={Math.min(1, opFam)} />
      {L.CENAS.map((c) => {
        const i0 = inicioCena(c);
        const i1 = L.fimCena(c);
        if (t < i0 - 0.05 || t > i1 + 0.3) return null;
        const sai = rampa(t, i1 - 0.05, i1 + 0.25);
        const Cmp = MAPA[c];
        return (
          <AbsoluteFill key={c} style={{ opacity: 1 - sai, transform: `translateY(${-sai * 50}px)` }}>
            <Cmp t={t} />
          </AbsoluteFill>
        );
      })}
      <MarcaQuente rotulo="FAMÍLIA · 07" />
      <AbsoluteFill style={{ background: P.creme, opacity: fim }} />
      {preview && (
        <>
          <Audio src={staticFile(MUSICA)} volume={0.22} loop />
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
