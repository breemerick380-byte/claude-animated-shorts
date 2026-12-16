// Rota Próspera 08 — "Desafio das 52 semanas para 2027" (estilo H: desafio/tabela de metas).
// Fundo verde-dinheiro, letras grossas, grade de 52 semanas que vai marcando e contador subindo.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { mola, rampa } from "../rota/minimal";
import { GROSSA, INTER } from "../rota/personagens";
import { DURACAO, FIM_ENCHE, SONS, T } from "./linha";

export { DURACAO, SONS };
const FPS = 30;
const V = {
  fundo1: "#0B3D2C",
  fundo2: "#041F16",
  ouro: "#FFC93C",
  creme: "#FFF6E0",
  verde: "#2ECC71",
  vermelho: "#FF5A5F",
  tinta: "#0A1F17",
};

const MOEDAS = Array.from({ length: 16 }, (_, i) => {
  const r = (k: number) => {
    const x = Math.sin(i * 77.7 + k * 13.1) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * 1080, y: r(2) * 1920, v: 18 + r(3) * 30, tam: 18 + r(4) * 26, f: r(5) * 6 };
});

const Fundo: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${V.fundo1} 0%, ${V.fundo2} 75%)` }}>
    <AbsoluteFill
      style={{
        backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2px)",
        backgroundSize: "54px 54px",
        backgroundPosition: `0 ${(t * 12) % 54}px`,
      }}
    />
    {MOEDAS.map((m, i) => {
      const y = (((m.y - t * m.v) % 2000) + 2000) % 2000 - 40;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: m.x,
            top: y,
            width: m.tam,
            height: m.tam,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 30%, #FFE58A, #C9901A)`,
            opacity: 0.16,
            transform: `scaleX(${Math.abs(Math.cos(t * 1.5 + m.f))})`,
          }}
        />
      );
    })}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>
);

const Marca: React.FC = () => (
  <div style={{ position: "absolute", top: 120, left: 70, display: "flex", alignItems: "center", gap: 14 }}>
    <Img src={staticFile("rota-logo.png")} style={{ width: 54, height: 54, borderRadius: 27 }} />
    <div style={{ fontFamily: GROSSA, fontSize: 24, letterSpacing: 1, color: V.creme, opacity: 0.85 }}>@_ROTAPROSPERA</div>
  </div>
);

/** linha de texto que entra subindo */
const Linha: React.FC<{ t: number; t0: number; y: number; tam: number; cor?: string; fonte?: string; peso?: number; children: React.ReactNode }> = ({
  t,
  t0,
  y,
  tam,
  cor = V.creme,
  fonte = GROSSA,
  peso = 900,
  children,
}) => {
  const a = mola(t, t0, 13, 0.6);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: y,
        textAlign: "center",
        fontFamily: fonte,
        fontWeight: peso,
        fontSize: tam,
        lineHeight: 1.08,
        color: cor,
        opacity: Math.min(1, a * 1.4),
        transform: `translateY(${(1 - a) * 50}px)`,
        textShadow: "0 8px 24px rgba(0,0,0,0.45)",
      }}
    >
      {children}
    </div>
  );
};

const Ouro: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: V.ouro }}>{children}</span>;

const Cena: React.FC<{ t: number; de: number; ate: number; children: React.ReactNode }> = ({ t, de, ate, children }) => {
  if (t < de - 0.05 || t > ate + 0.3) return null;
  const sai = rampa(t, ate - 0.05, ate + 0.25);
  return <AbsoluteFill style={{ opacity: 1 - sai, transform: `scale(${1 + sai * 0.06})` }}>{children}</AbsoluteFill>;
};

// ===== C1: gancho =====
const C1: React.FC<{ t: number }> = ({ t }) => {
  const pisca = t > 0.3 && Math.floor(t * 3) % 2 === 0;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * mola(t, 0.1, 11, 0.6)})` }}>
        <div style={{ width: 360, background: V.creme, borderRadius: 30, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ background: V.vermelho, padding: "20px 0", textAlign: "center", fontFamily: GROSSA, fontSize: 48, color: "#fff" }}>JANEIRO</div>
          <div style={{ padding: "26px 0 10px", textAlign: "center", fontFamily: GROSSA, fontSize: 150, color: V.tinta, lineHeight: 1 }}>01</div>
          <div style={{ paddingBottom: 24, textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 40, color: pisca ? V.vermelho : "#9AA39E" }}>2027</div>
        </div>
      </div>
      <Linha t={t} t0={0.35} y={980} tam={92}>
        JANEIRO TÁ<br /><Ouro>CHEGANDO.</Ouro>
      </Linha>
      <Linha t={t} t0={T.c1b} y={1230} tam={62} fonte={INTER}>
        E você vai começar o ano <span style={{ color: V.vermelho }}>devendo de novo?</span>
      </Linha>
    </>
  );
};

// ===== C2: todo fim de ano é igual =====
const ITENS = [
  ["💸", "O 13º some em uma semana"],
  ["🎄", "O Natal vai todo pro cartão"],
  ["📚", "Janeiro: IPVA, IPTU e material escolar"],
];
const C2: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Linha t={t} t0={T.c2} y={400} tam={80}>
      TODO FIM DE ANO<br />É <Ouro>IGUAL:</Ouro>
    </Linha>
    {ITENS.map(([ic, tx], i) => {
      const t0 = T.itens[i];
      const a = mola(t, t0, 13, 0.6);
      if (a <= 0) return null;
      const risco = rampa(t, t0 + 0.55, t0 + 0.85);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 720 + i * 210,
            height: 170,
            borderRadius: 34,
            background: "rgba(255,246,224,0.08)",
            border: "3px solid rgba(255,246,224,0.18)",
            display: "flex",
            alignItems: "center",
            gap: 30,
            padding: "0 40px",
            boxSizing: "border-box",
            opacity: Math.min(1, a * 1.4),
            transform: `translateX(${(1 - a) * -200}px)`,
          }}
        >
          <div style={{ fontSize: 76 }}>{ic}</div>
          <div style={{ position: "relative", fontFamily: INTER, fontWeight: 800, fontSize: 46, color: V.creme, lineHeight: 1.15 }}>
            {tx}
            <div style={{ position: "absolute", left: -6, top: "50%", height: 8, borderRadius: 4, width: `${risco * 104}%`, background: V.vermelho, transform: "rotate(-2deg)" }} />
          </div>
        </div>
      );
    })}
  </>
);

// ===== C3: título do desafio =====
const C3: React.FC<{ t: number }> = ({ t }) => {
  const a = mola(t, T.titulo, 9, 0.5);
  return (
    <>
      <Linha t={t} t0={T.c3} y={520} tam={72} fonte={INTER}>
        Em 2027, faz <Ouro>diferente.</Ouro>
      </Linha>
      {a > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              transform: `rotate(-4deg) scale(${2.2 - 1.2 * a})`,
              opacity: Math.min(1, a * 1.6),
              background: V.ouro,
              color: V.tinta,
              borderRadius: 36,
              padding: "36px 50px",
              textAlign: "center",
              boxShadow: "0 18px 0 #B8860B, 0 40px 60px rgba(0,0,0,0.5)",
            }}
          >
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 46, letterSpacing: 4 }}>DESAFIO DAS</div>
            <div style={{ fontFamily: GROSSA, fontSize: 150, lineHeight: 1 }}>52</div>
            <div style={{ fontFamily: GROSSA, fontSize: 84, lineHeight: 1 }}>SEMANAS</div>
          </div>
        </div>
      )}
      <Linha t={t} t0={T.titulo + 0.9} y={1330} tam={50} fonte={INTER} cor="rgba(255,246,224,0.85)">
        Começa com <Ouro>R$ 5</Ouro>. Cada semana, R$ 5 a mais.
      </Linha>
    </>
  );
};

// ===== C4: grade das 52 semanas =====
const brl = (n: number) => "R$ " + Math.round(n).toLocaleString("pt-BR");
const C4: React.FC<{ t: number }> = ({ t }) => {
  const feitas = t < T.enche0 ? 0 : Math.min(52, Math.floor((t - T.enche0) / T.passo) + 1);
  const total = (5 * feitas * (feitas + 1)) / 2;
  const fimA = mola(t, T.total, 9, 0.5);
  const COL = 8;
  const W = 108;
  const H = 74;
  const G = 12;
  const largura = COL * W + (COL - 1) * G;
  return (
    <>
      <Linha t={t} t0={T.c4} y={300} tam={50} fonte={INTER}>
        Semana 1: <Ouro>R$ 5</Ouro> · Semana 2: <Ouro>R$ 10</Ouro>
        <br />… Semana 52: <Ouro>R$ 260</Ouro>
      </Linha>
      <div style={{ position: "absolute", left: (1080 - largura) / 2, top: 500, width: largura, height: 7 * H + 6 * G, opacity: rampa(t, T.c4 + 0.3, T.c4 + 0.7) }}>
        {Array.from({ length: 52 }, (_, i) => {
          const on = i < feitas;
          const pop = on ? mola(t, T.enche0 + i * T.passo, 10, 0.4) : 0;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (i % COL) * (W + G),
                top: Math.floor(i / COL) * (H + G),
                width: W,
                height: H,
                borderRadius: 16,
                background: on ? V.ouro : "rgba(255,246,224,0.08)",
                border: on ? "none" : "2px solid rgba(255,246,224,0.2)",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: INTER,
                fontWeight: 900,
                fontSize: 30,
                color: on ? V.tinta : "rgba(255,246,224,0.45)",
                transform: `scale(${on ? 0.8 + 0.2 * pop : 1})`,
              }}
            >
              {on ? `${(i + 1) * 5}` : i + 1}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", opacity: rampa(t, T.enche0 - 0.4, T.enche0) }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 42, color: "rgba(255,246,224,0.8)" }}>{t >= T.total ? "NO FIM DO ANO VOCÊ TEM" : "GUARDADO ATÉ AGORA"}</div>
        <div
          style={{
            fontFamily: GROSSA,
            fontSize: 150,
            color: V.ouro,
            lineHeight: 1.1,
            transform: `scale(${1 + 0.25 * fimA * Math.max(0, 1 - (t - T.total) * 1.5) + (t >= T.total ? 0.08 : 0)})`,
            textShadow: t >= T.total ? `0 0 ${40 * fimA}px rgba(255,201,60,0.7)` : "none",
          }}
        >
          {brl(t >= FIM_ENCHE ? 6890 : total)}
        </div>
      </div>
      {t >= T.pouco && (
        <div
          style={{
            position: "absolute",
            left: 90,
            right: 90,
            top: 1470,
            padding: "26px 30px",
            borderRadius: 30,
            background: V.creme,
            textAlign: "center",
            fontFamily: INTER,
            fontWeight: 800,
            fontSize: 42,
            color: V.tinta,
            lineHeight: 1.2,
            transform: `scale(${0.6 + 0.4 * mola(t, T.pouco, 12, 0.6)})`,
            opacity: Math.min(1, mola(t, T.pouco, 12, 0.6) * 1.5),
          }}
        >
          Ganha pouco? Começa com <b style={{ color: "#C0392B" }}>R$ 2</b>.<br />No fim do ano dá <b style={{ color: "#1E8449" }}>R$ 2.756</b>.
        </div>
      )}
    </>
  );
};

// ===== C5: janeiro de 2028 =====
const C5: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Linha t={t} t0={T.c5} y={560} tam={70} fonte={INTER}>
      Janeiro de 2028:
    </Linha>
    <Linha t={t} t0={T.c5 + 0.4} y={680} tam={88}>
      você começa o ano<br /><Ouro>COM DINHEIRO.</Ouro>
    </Linha>
    <Linha t={t} t0={T.c5b} y={1020} tam={60} fonte={INTER}>
      E seu filho vê que <span style={{ color: V.verde }}>dá pra ser diferente.</span>
    </Linha>
  </>
);

// ===== C6: chamada final =====
const C6: React.FC<{ t: number }> = ({ t }) => {
  const a = mola(t, T.bio, 12, 0.6);
  return (
    <>
      <Linha t={t} t0={T.c6} y={380} tam={72}>
        <Ouro>SALVA</Ouro> ESSE VÍDEO
      </Linha>
      <Linha t={t} t0={T.c6 + 0.3} y={480} tam={50} fonte={INTER}>
        e começa na 1ª semana de janeiro.
      </Linha>
      {a > 0 && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 680, transform: `scale(${0.6 + 0.4 * a})`, opacity: Math.min(1, a * 1.5) }}>
          <div style={{ background: V.ouro, borderRadius: 40, padding: "40px 30px", textAlign: "center", border: `6px solid ${V.tinta}`, boxShadow: `0 14px 0 ${V.tinta}` }}>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 44, color: V.tinta }}>TEM UM</div>
            <div style={{ fontFamily: GROSSA, fontSize: 92, lineHeight: 1, color: V.tinta }}>MATERIAL GRÁTIS</div>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 54, color: V.tinta, marginTop: 10 }}>NO LINK DA BIO</div>
            <div style={{ marginTop: 22, display: "inline-block", background: V.tinta, color: V.ouro, borderRadius: 30, padding: "14px 34px", fontFamily: INTER, fontWeight: 900, fontSize: 44, transform: `scale(${1 + Math.sin((t - T.bio) * 6) * 0.04})` }}>
              Clica lá e pega 👆
            </div>
          </div>
        </div>
      )}
      <Linha t={t} t0={T.manda} y={1200} tam={56} fonte={INTER}>
        Manda pra quem vai fazer<br /><Ouro>o desafio com você.</Ouro>
      </Linha>
    </>
  );
};

export const Rota08b: React.FC<{ preview?: boolean }> = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Fundo t={t} />
      <Cena t={t} de={T.c1} ate={T.c2}><C1 t={t} /></Cena>
      <Cena t={t} de={T.c2} ate={T.c3}><C2 t={t} /></Cena>
      <Cena t={t} de={T.c3} ate={T.c4}><C3 t={t} /></Cena>
      <Cena t={t} de={T.c4} ate={T.c5}><C4 t={t} /></Cena>
      <Cena t={t} de={T.c5} ate={T.c6}><C5 t={t} /></Cena>
      <Cena t={t} de={T.c6} ate={DURACAO + 1}><C6 t={t} /></Cena>
      <Marca />
      <AbsoluteFill style={{ background: "#000", opacity: rampa(t, DURACAO - 0.5, DURACAO) }} />
    </AbsoluteFill>
  );
};
