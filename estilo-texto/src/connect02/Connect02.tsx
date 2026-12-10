// Criativo Connect 02: animação rodando num monitor, num quarto escuro com luz vermelha (estilo do Reel de referência 3).
import "@fontsource/archivo-black/400.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/700.css";
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { CENAS, DURACAO, SONS, tp } from "./tempo";

export { DURACAO, SONS };
const FPS = 30;
const VOZ = "connect02-voz.wav";
const MUSICA = "rota/musica-tech.wav";
const C = { verm: "#E10600", neon: "#FF2A1F", preto: "#0B0B0D", branco: "#F5F5F5", cinza: "#1A1A1E", verde: "#19C37D", texto2: "#A9A9B2" };
const GROSSA = "'Archivo Black', sans-serif";
const INTER = "Inter, sans-serif";
const MONO = "'JetBrains Mono', monospace";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rampa = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const mola = (t: number, t0: number, d = 12, m = 0.55) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: d, mass: m } }));

// Tela interna do monitor: 900 x 1600
const TW = 900;
const TH = 1600;

/** Texto que "bate" na tela (entra grande e assenta). */
const Bate: React.FC<{ t: number; t0: number; y: number; tam: number; cor?: string; fonte?: string; brilho?: boolean; children: React.ReactNode; esp?: number }> = ({
  t,
  t0,
  y,
  tam,
  cor = C.branco,
  fonte = GROSSA,
  brilho,
  children,
  esp,
}) => {
  const a = mola(t, t0, 11, 0.5);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 0,
        width: TW,
        textAlign: "center",
        fontFamily: fonte,
        fontWeight: 900,
        fontSize: tam,
        lineHeight: 1,
        letterSpacing: esp ?? -tam * 0.02,
        color: cor,
        whiteSpace: "nowrap",
        opacity: Math.min(1, a * 1.5),
        transform: `scale(${1.5 - 0.5 * a})`,
        filter: a < 0.97 ? `blur(${(1 - a) * 14}px)` : undefined,
        textShadow: brilho ? `0 0 ${tam * 0.25}px ${cor}, 0 0 ${tam * 0.6}px ${cor}88` : "0 6px 24px rgba(0,0,0,0.6)",
      }}
    >
      {children}
    </div>
  );
};

/** Carimbo inclinado. */
const Carimbo: React.FC<{ t: number; t0: number; x: number; y: number; w: number; cor: string; tam: number; rot?: number; children: React.ReactNode; fundo?: string }> = ({
  t,
  t0,
  x,
  y,
  w,
  cor,
  tam,
  rot = -8,
  children,
  fundo = "rgba(11,11,13,0.88)",
}) => {
  const a = mola(t, t0, 9, 0.5);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        padding: "18px 0",
        textAlign: "center",
        border: `9px solid ${cor}`,
        borderRadius: 22,
        background: fundo,
        color: cor,
        fontFamily: GROSSA,
        fontSize: tam,
        lineHeight: 1.05,
        transform: `rotate(${rot}deg) scale(${2.4 - 1.4 * a})`,
        opacity: Math.min(1, a * 1.6),
        boxShadow: `0 0 50px ${cor}66`,
        textShadow: `0 0 20px ${cor}88`,
      }}
    >
      {children}
    </div>
  );
};

/** Celular desenhado: novo (tela colorida) ou velho (trincado, piscando). */
const Celular: React.FC<{ t: number; x: number; y: number; w: number; novo?: boolean; rotY?: number; op?: number; cor?: string }> = ({ t, x, y, w, novo, rotY = 0, op = 1, cor }) => {
  const h = w * 2.05;
  const pisca = !novo && Math.sin(t * 23) > 0.6 ? 0.45 : 1;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: h, perspective: 1400, opacity: op }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: w * 0.16,
          background: novo ? (cor ?? "#16161A") : "#2B2B30",
          border: `${w * 0.025}px solid ${novo ? "#C9CCD3" : "#55555C"}`,
          boxSizing: "border-box",
          padding: w * 0.035,
          transform: `rotateY(${rotY}deg)`,
          boxShadow: novo ? `0 30px 80px rgba(0,0,0,0.6), 0 0 90px ${C.neon}55` : "0 20px 50px rgba(0,0,0,0.6)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: w * 0.12,
            overflow: "hidden",
            background: novo ? "linear-gradient(160deg, #FF3B2F 0%, #B0127A 45%, #3A0CA3 75%, #0B0B0D 100%)" : "#3A3F47",
            opacity: pisca,
          }}
        >
          <div style={{ position: "absolute", left: "50%", top: w * 0.04, width: w * 0.3, height: w * 0.08, marginLeft: -w * 0.15, borderRadius: w * 0.05, background: "#000" }} />
          {novo ? (
            <>
              <div style={{ position: "absolute", top: w * 0.22, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: w * 0.22, color: "#fff" }}>12:00</div>
              <div style={{ position: "absolute", left: "10%", right: "10%", bottom: w * 0.3, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: w * 0.05 }}>
                {["#25D366", "#FF9F0A", "#0A84FF", "#FF375F", "#FFD60A", "#30D158", "#BF5AF2", "#64D2FF"].map((c, i) => (
                  <div key={i} style={{ aspectRatio: "1", borderRadius: w * 0.05, background: c }} />
                ))}
              </div>
            </>
          ) : (
            <svg viewBox="0 0 100 200" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} preserveAspectRatio="none">
              <path d="M62 70 L40 95 L52 110 L20 150 M40 95 L10 88 M52 110 L85 135 L95 160 M62 70 L80 40 L92 30 M62 70 L55 30" stroke="#fff" strokeOpacity={0.7} strokeWidth={0.9} fill="none" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

/** Pílula de destaque. */
const Pilula: React.FC<{ t: number; t0: number; x: number; y: number; w: number; h: number; fundo: string; cor: string; tam: number; children: React.ReactNode; rot?: number }> = ({
  t,
  t0,
  x,
  y,
  w,
  h,
  fundo,
  cor,
  tam,
  children,
  rot = 0,
}) => {
  const a = mola(t, t0, 11, 0.5);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 28,
        background: fundo,
        color: cor,
        fontFamily: GROSSA,
        fontSize: tam,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        whiteSpace: "nowrap",
        transform: `translateX(${(1 - a) * -260}px) rotate(${rot}deg) scale(${0.8 + 0.2 * a})`,
        opacity: Math.min(1, a * 1.5),
        boxShadow: `0 16px 40px rgba(0,0,0,0.5)`,
      }}
    >
      {children}
    </div>
  );
};

const Logo: React.FC<{ t: number; t0: number; y: number; w: number }> = ({ t, t0, y, w }) => {
  const a = mola(t, t0, 12, 0.5);
  if (a <= 0) return null;
  return <Img src={staticFile("connect-logo.png")} style={{ position: "absolute", left: (TW - w) / 2, top: y, width: w, opacity: Math.min(1, a * 1.4), transform: `scale(${0.6 + 0.4 * a})` }} />;
};

// ===== Cenas da tela =====
const S1: React.FC<{ t: number }> = ({ t }) => {
  const tn = tp("negativado");
  const treme = t > tn ? 0 : Math.sin(t * 40) * 3;
  return (
    <>
      <Bate t={t} t0={0} y={170} tam={58} fonte={INTER} cor={C.texto2}>
        VOCÊ É DE
      </Bate>
      <Bate t={t} t0={tp("maraba")} y={250} tam={150} brilho cor={C.branco}>
        MARABÁ?
      </Bate>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${treme}px)`, opacity: rampa(t, tp("quer"), tp("quer") + 0.2) * (1 - 0.45 * rampa(t, tn, tn + 0.3)) }}>
        <Celular t={t} x={450} y={520} w={300} />
      </div>
      <Bate t={t} t0={tp("quer")} y={1180} tam={64} fonte={INTER}>
        QUER TROCAR DE CELULAR?
      </Bate>
      <Carimbo t={t} t0={tn} x={70} y={760} w={760} cor={C.neon} tam={88}>
        NEGATIVADO?
      </Carimbo>
    </>
  );
};

const S2: React.FC<{ t: number }> = ({ t }) => {
  const t100 = tp("r");
  const pulso = t > tp("r", 2) ? 1 + 0.08 * Math.max(0, 1 - (t - tp("r", 2)) * 2.5) : 1;
  const tl = tp("leva");
  const cel = mola(t, tl, 12, 0.6);
  return (
    <>
      <Logo t={t} t0={tp("konekt") - 0.15} y={110} w={560} />
      <Bate t={t} t0={tp("so")} y={450} tam={64} fonte={INTER} cor={C.texto2}>
        É SÓ
      </Bate>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${pulso})`, transformOrigin: "450px 640px" }}>
        <Bate t={t} t0={t100} y={540} tam={205} brilho cor={C.neon}>
          R$ 100
        </Bate>
      </div>
      <Bate t={t} t0={tp("entrada")} y={785} tam={92}>
        DE ENTRADA
      </Bate>
      <Pilula t={t} t0={tp("isso")} x={560} y={430} w={290} h={84} fundo={C.branco} cor={C.preto} tam={34} rot={6}>
        ISSO MESMO!
      </Pilula>
      {cel > 0 && (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - cel) * 700}px)` }}>
          <Celular t={t} x={450} y={930} w={230} novo rotY={Math.sin(t * 1.6) * 14} />
        </div>
      )}
      <Bate t={t} t0={tp("celular", 2)} y={1430} tam={50} fonte={INTER}>
        E JÁ LEVA SEU <span style={{ color: C.neon }}>CELULAR NOVO</span>
      </Bate>
    </>
  );
};

const S3: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bate t={t} t0={tp("resto")} y={170} tam={56} fonte={INTER} cor={C.texto2}>
      O RESTO PARCELADO
    </Bate>
    <Bate t={t} t0={tp("boleto")} y={250} tam={120} cor={C.neon} brilho>
      NO BOLETO
    </Bate>
    <Bate t={t} t0={tp("ate")} y={420} tam={60} fonte={INTER}>
      EM ATÉ
    </Bate>
    <Bate t={t} t0={tp("18")} y={480} tam={340} cor={C.branco}>
      18X
    </Bate>
    {/* boleto desenhado */}
    {t > tp("boleto") && (
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 870,
          width: 420,
          height: 150,
          background: C.branco,
          borderRadius: 12,
          padding: 18,
          boxSizing: "border-box",
          transform: `rotate(-4deg) scale(${mola(t, tp("boleto"), 12)})`,
        }}
      >
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.preto }}>BOLETO · PARCELA 1/18</div>
        <div style={{ display: "flex", gap: 4, marginTop: 14, height: 60 }}>
          {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 3].map((w, i) => (
            <div key={i} style={{ width: w * 3, background: C.preto }} />
          ))}
        </div>
      </div>
    )}
    <Carimbo t={t} t0={tp("ate", 2)} x={110} y={1110} w={680} cor={C.verde} tam={86} rot={-5}>
      ATÉ PRA
      <br />
      NEGATIVADO ✓
    </Carimbo>
  </>
);

const S4: React.FC<{ t: number }> = ({ t }) => {
  const tc = tp("cpf");
  const txt = "SEU CPF NÃO PASSOU ✕";
  const n = Math.floor(rampa(t, tc, tp("passou") + 0.25) * txt.length);
  const tk = tp("konekt", 2);
  const risco = rampa(t, tk, tk + 0.3);
  const card = mola(t, CENAS[3], 13);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 170,
          width: 780,
          height: 520,
          borderRadius: 26,
          background: C.cinza,
          border: `3px solid #33333A`,
          overflow: "hidden",
          opacity: card * (1 - 0.55 * risco),
          transform: `scale(${0.9 + 0.1 * card})`,
          filter: risco > 0 ? `grayscale(${risco})` : undefined,
        }}
      >
        <div style={{ height: 70, background: "#26262C", display: "flex", alignItems: "center", gap: 12, paddingLeft: 26 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
          ))}
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: C.texto2, marginLeft: 20 }}>OUTRA LOJA · CREDIÁRIO</div>
        </div>
        <div style={{ padding: "40px 44px", fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.texto2, lineHeight: 1.7 }}>
          <div>CLIENTE: ********</div>
          <div>CPF: ***.***.***-**</div>
          <div>CONSULTANDO{".".repeat(1 + (Math.floor(t * 4) % 3))}</div>
          <div style={{ color: C.neon, fontSize: 44, marginTop: 20, opacity: t > tp("passou") && Math.floor(t * 5) % 2 ? 0.55 : 1 }}>{txt.slice(0, n)}</div>
        </div>
      </div>
      {risco > 0 && <div style={{ position: "absolute", left: 40, top: 420, width: 820 * risco, height: 16, background: C.neon, borderRadius: 8, transform: "rotate(-9deg)", boxShadow: `0 0 30px ${C.neon}` }} />}
      <Bate t={t} t0={tp("outra")} y={740} tam={52} fonte={INTER} cor={C.texto2}>
        …que você ouviu em outra loja?
      </Bate>
      <Logo t={t} t0={tk - 0.1} y={880} w={600} />
      <Bate t={t} t0={tp("nao", 2)} y={1250} tam={104} brilho>
        AQUI NÃO
      </Bate>
      <Bate t={t} t0={tp("assim")} y={1370} tam={104} brilho cor={C.neon}>
        É ASSIM.
      </Bate>
    </>
  );
};

const Icone: React.FC<{ tipo: "camera" | "bateria" | "zap" }> = ({ tipo }) => (
  <svg width={46} height={46} viewBox="0 0 46 46">
    {tipo === "camera" && (
      <>
        <rect x={4} y={12} width={38} height={26} rx={6} fill="none" stroke={C.preto} strokeWidth={4} />
        <circle cx={23} cy={25} r={7} fill="none" stroke={C.preto} strokeWidth={4} />
        <rect x={15} y={7} width={14} height={6} rx={2} fill={C.preto} />
      </>
    )}
    {tipo === "bateria" && (
      <>
        <rect x={4} y={13} width={34} height={20} rx={4} fill="none" stroke={C.preto} strokeWidth={4} />
        <rect x={39} y={19} width={4} height={8} rx={1} fill={C.preto} />
        <rect x={9} y={18} width={24} height={10} rx={2} fill={C.verde} />
      </>
    )}
    {tipo === "zap" && (
      <>
        <path d="M23 6 a17 17 0 1 1 -9 31 l-8 3 l3 -8 a17 17 0 0 1 14 -26 Z" fill="none" stroke={C.preto} strokeWidth={4} strokeLinejoin="round" />
        <path d="M16 18 q2 8 12 12" stroke={C.verde} strokeWidth={5} fill="none" strokeLinecap="round" />
      </>
    )}
  </svg>
);

const S5: React.FC<{ t: number }> = ({ t }) => {
  const te = tp("escolhe");
  const tdt = tp("da");
  const some = rampa(t, tdt - 0.2, tdt + 0.1);
  const sel = Math.min(2, Math.floor(rampa(t, te, tp("modelo") + 0.4) * 3));
  const cores = ["#16161A", "#1D4ED8", "#E8D5C4"];
  const chips: { w: string; txt: string; ic: "camera" | "bateria" | "zap"; x: number; y: number }[] = [
    { w: "camera", txt: "CÂMERA BOA", ic: "camera", x: 40, y: 230 },
    { w: "bateria", txt: "BATERIA O DIA TODO", ic: "bateria", x: 330, y: 420 },
    { w: "whatsapp", txt: "WHATSAPP SEM TRAVAR", ic: "zap", x: 40, y: 610 },
  ];
  return (
    <>
      <Celular t={t} x={450} y={170} w={330} novo rotY={Math.sin(t * 1.4) * 18} op={1 - 0.5 * rampa(t, te, te + 0.3)} />
      {chips.map((c) => {
        const a = mola(t, tp(c.w), 11, 0.5);
        if (a <= 0) return null;
        return (
          <div
            key={c.w}
            style={{
              position: "absolute",
              left: c.x,
              top: c.y,
              padding: "14px 26px 14px 16px",
              borderRadius: 50,
              background: C.branco,
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontFamily: GROSSA,
              fontSize: 34,
              color: C.preto,
              whiteSpace: "nowrap",
              opacity: Math.min(1, a * 1.5) * (1 - 0.6 * rampa(t, te, te + 0.3)),
              transform: `scale(${0.6 + 0.4 * a})`,
              boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 30px ${C.neon}55`,
            }}
          >
            <Icone tipo={c.ic} />
            {c.txt}
          </div>
        );
      })}
      <div style={{ opacity: 1 - some }}>
        <Bate t={t} t0={te} y={900} tam={66} fonte={INTER}>
          ESCOLHE O <span style={{ color: C.neon }}>MODELO</span>
        </Bate>
        {cores.map((c, i) => {
          const a = mola(t, te + i * 0.12, 12);
          if (a <= 0) return null;
          const on = i === sel;
          return (
            <div key={i} style={{ position: "absolute", left: 150 + i * 220 - 75, top: 1010, width: 150, height: 300, transform: `translateY(${(1 - a) * 300}px) scale(${on ? 1.08 : 0.92})` }}>
              <Celular t={t} x={75} y={0} w={140} novo cor={c} />
              {on && <div style={{ position: "absolute", left: -12, top: -12, width: 174, height: 312, borderRadius: 30, border: `6px solid ${C.neon}`, boxShadow: `0 0 30px ${C.neon}` }} />}
            </div>
          );
        })}
      </div>
      <Pilula t={t} t0={tdt} x={90} y={1000} w={720} h={140} fundo={C.verm} cor={C.branco} tam={58}>
        R$ 100 DE ENTRADA
      </Pilula>
      <Bate t={t} t0={tp("sai")} y={1190} tam={96} cor={C.verde} brilho>
        E SAI USANDO ✓
      </Bate>
    </>
  );
};

const S6: React.FC<{ t: number }> = ({ t }) => {
  const tc = tp("clique");
  const pulso = t > tc ? 1 + 0.05 * Math.sin((t - tc) * 9) : 1;
  const seta = Math.sin(t * 7) * 14;
  const toque = rampa(t, tc + 0.3, tc + 0.9);
  return (
    <>
      <Pilula t={t} t0={tp("r", 4)} x={50} y={170} w={800} h={170} fundo={C.verm} cor={C.branco} tam={64}>
        R$ 100 DE ENTRADA
      </Pilula>
      <Pilula t={t} t0={tp("18", 2)} x={50} y={370} w={800} h={170} fundo={C.branco} cor={C.preto} tam={64}>
        18X NO BOLETO
      </Pilula>
      <Pilula t={t} t0={tp("ate", 3)} x={50} y={570} w={800} h={170} fundo={C.verde} cor={C.preto} tam={52}>
        ATÉ PRA NEGATIVADO ✓
      </Pilula>
      {t > tc - 0.15 && (
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 820,
            width: 780,
            height: 150,
            borderRadius: 75,
            background: C.branco,
            color: C.preto,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: GROSSA,
            fontSize: 42,
            whiteSpace: "nowrap",
            transform: `scale(${mola(t, tc - 0.15, 10) * pulso})`,
            boxShadow: `0 0 60px ${C.neon}, 0 0 0 8px ${C.verm}`,
          }}
        >
          CLIQUE NO LINK E SAIBA MAIS
        </div>
      )}
      {toque > 0 && toque < 1 && (
        <div style={{ position: "absolute", left: 640 - 80 * toque, top: 895 - 80 * toque, width: 160 * toque, height: 160 * toque, borderRadius: "50%", border: `6px solid ${C.neon}`, opacity: 1 - toque }} />
      )}
      {t > tc && (
        <svg width={120} height={140} style={{ position: "absolute", left: 390, top: 1000 + seta }}>
          <path d="M60 10 V110 M20 72 L60 115 L100 72" stroke={C.neon} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Logo t={t} t0={tc + 0.2} y={1160} w={640} />
    </>
  );
};

const TELAS = [S1, S2, S3, S4, S5, S6];

/** Conteúdo do monitor. */
const Tela: React.FC<{ t: number }> = ({ t }) => {
  let i = 0;
  for (let k = 0; k < CENAS.length; k++) if (t >= CENAS[k]) i = k;
  const Cmp = TELAS[i];
  const dt = t - CENAS[i];
  const flash = i > 0 ? Math.max(0, 1 - dt / 0.18) : 0;
  const glitch = i > 0 && dt < 0.12 ? Math.sin(t * 300) * 14 : 0;
  const cantoOn = t >= CENAS[2] && t < CENAS[5];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: TW, height: TH, overflow: "hidden", background: `radial-gradient(ellipse 90% 60% at 50% 40%, #2A0503 0%, ${C.preto} 70%)` }}>
      {/* grade sutil */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${glitch}px) scale(${1 + flash * 0.06})` }}>
        <Cmp t={t} />
      </div>
      {cantoOn && (
        <div style={{ position: "absolute", right: 28, top: 30, padding: "10px 20px", borderRadius: 20, background: C.verm, color: C.branco, fontFamily: GROSSA, fontSize: 26, boxShadow: `0 0 24px ${C.neon}` }}>
          R$ 100 DE ENTRADA
        </div>
      )}
      <Img src={staticFile("connect-logo.png")} style={{ position: "absolute", left: 24, bottom: 20, width: 170, opacity: 0.85 }} />
      <div style={{ position: "absolute", inset: 0, background: C.branco, opacity: flash * 0.5 }} />
      {/* linhas de varredura da tela */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0px, rgba(0,0,0,0.12) 2px, transparent 2px, transparent 5px)" }} />
    </div>
  );
};

// ===== Quarto escuro: monitor, teclado, mouse =====
const TECLAS = Array.from({ length: 5 }, (_, r) => Array.from({ length: 15 - (r === 4 ? 6 : 0) }, (_, c) => ({ r, c })));

const Quarto: React.FC<{ t: number }> = ({ t }) => {
  const esc = 0.8; // tela 900x1600 -> 720x1280
  const mx = Math.sin(t * 0.45) * 10 + Math.sin(t * 1.3) * 3;
  const my = Math.cos(t * 0.38) * 8 + Math.sin(t * 1.1) * 2;
  const zoom = 1 + t * 0.0025;
  return (
    <AbsoluteFill style={{ background: "#050101", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${mx}px, ${my}px) scale(${zoom}) rotate(${Math.sin(t * 0.3) * 0.5}deg)` }}>
        {/* luz vermelha da parede */}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 55% 42%, rgba(225,6,0,0.55) 0%, rgba(120,0,0,0.25) 45%, transparent 75%)" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 30% at 12% 20%, rgba(225,6,0,0.35) 0%, transparent 70%)" }} />
        {/* mesa */}
        <div style={{ position: "absolute", left: -100, top: 1460, width: 1280, height: 600, background: "linear-gradient(180deg, #120202 0%, #050101 100%)" }} />
        {/* monitor */}
        <div style={{ position: "absolute", left: 540 - 380, top: 250, width: 760, height: 1336, perspective: 2200 }}>
          <div
            style={{
              width: "100%",
              height: "100%",
              transform: "rotateY(-13deg) rotateX(3deg) rotateZ(-1.5deg)",
              transformOrigin: "50% 50%",
              background: "#0A0A0C",
              borderRadius: 22,
              padding: 20,
              boxSizing: "border-box",
              boxShadow: "0 0 160px rgba(225,6,0,0.55), 0 0 40px rgba(255,42,31,0.35), 0 40px 120px rgba(0,0,0,0.9)",
              border: "2px solid #222",
            }}
          >
            <div style={{ position: "relative", width: TW * esc, height: TH * esc, overflow: "hidden", borderRadius: 6 }}>
              <div style={{ transform: `scale(${esc})`, transformOrigin: "0 0", width: TW, height: TH }}>
                <Tela t={t} />
              </div>
              {/* reflexo no vidro */}
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 30%, transparent 45%)" }} />
            </div>
          </div>
        </div>
        {/* teclado (desfocado, na frente) */}
        <div style={{ position: "absolute", left: 60, top: 1560, width: 820, height: 330, filter: "blur(7px)", transform: "perspective(900px) rotateX(48deg) rotateZ(-6deg)", transformOrigin: "50% 0%" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "#0D0D10", boxShadow: "0 0 60px rgba(225,6,0,0.35)" }} />
          {TECLAS.map((linha, r) =>
            linha.map(({ c }) => (
              <div
                key={`${r}-${c}`}
                style={{
                  position: "absolute",
                  left: 22 + c * 52 + (r === 4 ? 150 : 0),
                  top: 20 + r * 60,
                  width: r === 4 && c === 4 ? 260 : 44,
                  height: 50,
                  borderRadius: 8,
                  background: "#1A0A0A",
                  boxShadow: `0 0 ${10 + 6 * Math.sin(t * 2 + c * 0.6 + r)}px rgba(255,30,20,0.75)`,
                }}
              />
            )),
          )}
        </div>
        {/* mouse */}
        <div style={{ position: "absolute", left: 900, top: 1640, width: 140, height: 200, borderRadius: "70px 70px 60px 60px", background: "#0E0E11", filter: "blur(6px)", transform: "rotate(-12deg)", boxShadow: "0 0 40px rgba(225,6,0,0.4)" }}>
          <div style={{ position: "absolute", left: 60, top: 40, width: 20, height: 40, borderRadius: 10, background: C.neon, boxShadow: `0 0 30px ${C.neon}` }} />
        </div>
      </AbsoluteFill>
      {/* vinheta + grão */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, transparent 50%, rgba(0,0,0,0.8) 100%)" }} />
    </AbsoluteFill>
  );
};

export const Connect02: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
  const t = useCurrentFrame() / FPS;
  const fim = rampa(t, DURACAO - 0.4, DURACAO);
  return (
    <AbsoluteFill>
      <Quarto t={t} />
      {/* frase fixa em cima */}
      <div style={{ position: "absolute", top: 95, left: 0, width: 1080, textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 54, lineHeight: 1.12, color: C.branco, textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>
        NEGATIVADO? CELULAR COM
        <br />
        <span style={{ color: C.neon, textShadow: `0 0 24px ${C.neon}88, 0 4px 18px rgba(0,0,0,0.9)` }}>R$ 100 DE ENTRADA</span> EM MARABÁ
      </div>
      <div style={{ position: "absolute", bottom: 300, left: 0, width: 1080, textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 22, color: "rgba(255,255,255,0.55)" }}>
        Sujeito a análise.
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: fim }} />
      {preview && (
        <>
          <Audio src={staticFile(MUSICA)} volume={0.18} loop />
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
