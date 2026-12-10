import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FPS } from "../rota/tempo";
import { Cartao, Etiqueta, Fala, FundoMin, INTER, M, MarcaMin, MONO, mola, rampa, Surge, Traco, trecho } from "../rota/minimal";
import { L, SONS } from "./linha";

export { SONS };
const { ev, inicioCena } = L;
export const DURACAO = L.DURACAO;
export const VOZ = "rota/rota06-voz.wav";
export const MUSICA = "rota/musica-piano.wav";

type CP = { t: number };

// ===== C1: dezembro, o brinquedo, "vamos ver" =====
const C1: React.FC<CP> = ({ t }) => {
  const a = mola(t, 0.35, 14);
  return (
    <>
      <Traco t={t} t0={0} dur={0.8} d="M410 360 h260 a20 20 0 0 1 20 20 v210 a20 20 0 0 1 -20 20 h-260 a20 20 0 0 1 -20 -20 v-210 a20 20 0 0 1 20 -20 Z" />
      <Traco t={t} t0={0.3} dur={0.4} d="M390 432 h300" />
      <Traco t={t} t0={0.2} dur={0.3} d="M465 328 v40 M615 328 v40" larg={8} />
      <div style={{ position: "absolute", top: 388, left: 0, width: 1080, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: M.branco, opacity: a }}>
        DEZEMBRO
      </div>
      <div style={{ position: "absolute", top: 448, left: 0, width: 1080, textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 140, color: M.ouro, opacity: a, transform: `scale(${0.7 + 0.3 * a})`, textShadow: `0 0 60px ${M.ouro}66` }}>
        24
      </div>
      <Fala t={t} ps={trecho(L, "c1", "seu", "quer")} y={700} tam={68} destaque={["brinquedo"]} />
      <Fala t={t} ps={trecho(L, "c1", "e", "responde")} y={900} tam={52} peso={500} cor={M.cinza} />
      <Fala t={t} ps={trecho(L, "c1", "vamos", "ver")} y={990} tam={150} peso={900} cor={M.ouro} largura={1040} />
    </>
  );
};

// ===== C2: fazendo conta, 13º já tem dono =====
const CONTAS = [
  { x: 90, y: 600, txt: "+ R$ 89,90" },
  { x: 700, y: 640, txt: "− R$ 350" },
  { x: 110, y: 1420, txt: "− R$ 120" },
  { x: 820, y: 1400, txt: "= ?" },
  { x: 620, y: 1510, txt: "− R$ 49" },
  { x: 260, y: 1530, txt: "+ R$ 75" },
];
const C2: React.FC<CP> = ({ t }) => {
  const tc = ev("c2", "conta");
  const t13 = ev("c2", "13");
  const td = ev("c2", "dono");
  const s = mola(t, td, 9, 0.5);
  return (
    <>
      <Fala t={t} ps={trecho(L, "c2", "mas", "conta")} y={340} tam={64} destaque={["fazendo", "conta"]} />
      {CONTAS.map((c, i) => {
        const a = rampa(t, tc + i * 0.12, tc + i * 0.12 + 0.4);
        return (
          <div key={i} style={{ position: "absolute", left: c.x, top: c.y - (t - tc) * 14, fontFamily: MONO, fontWeight: 500, fontSize: 38, color: M.cinza, opacity: a * 0.55 }}>
            {c.txt}
          </div>
        );
      })}
      <Etiqueta t={t} t0={t13 - 0.15} y={700} texto="DÉCIMO TERCEIRO" />
      <Surge t={t} t0={t13} y={740} tam={300} brilho>
        13º
      </Surge>
      <Fala t={t} ps={trecho(L, "c2", "ainda", "caiu")} y={1070} tam={54} peso={500} cor={M.cinza} />
      {s > 0 && (
        <div
          style={{
            position: "absolute",
            top: 1170,
            left: 240,
            width: 600,
            textAlign: "center",
            border: `6px solid ${M.verm}`,
            borderRadius: 16,
            padding: "14px 0",
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 76,
            color: M.verm,
            transform: `rotate(-6deg) scale(${2.2 - 1.2 * s})`,
            opacity: Math.min(1, s * 1.5),
            letterSpacing: 2,
          }}
        >
          JÁ TEM DONO
        </div>
      )}
    </>
  );
};

// ===== C3: tudo chegando junto =====
const Item: React.FC<{ t: number; t0: number; x: number; y: number; txt: string }> = ({ t, t0, x, y, txt }) => (
  <Cartao t={t} t0={t0} x={x} y={y} w={440} h={130}>
    <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 38, color: M.branco, textAlign: "center", letterSpacing: -0.5 }}>{txt}</div>
  </Cartao>
);
const C3: React.FC<CP> = ({ t }) => {
  const tp = ev("c3", "presente");
  const tj = ev("c3", "janeiro");
  const marcos = ["presente", "ceia", "fatura", "material", "uniforme", "contas"].map((w) => ev("c3", w));
  const nivel = marcos.reduce((acc, m) => acc + mola(t, m, 16), 0) / 6;
  const corBarra = nivel < 0.5 ? M.ouro : M.verm;
  const cab = (t0: number, x: number, txt: string, cor: string) => (
    <div style={{ position: "absolute", left: x, top: 510, width: 440, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: cor, opacity: rampa(t, t0, t0 + 0.3) }}>
      {txt}
    </div>
  );
  return (
    <>
      <Surge t={t} t0={inicioCena("c3") + 0.1} y={390} tam={60}>
        TUDO CHEGANDO <span style={{ color: M.verm }}>JUNTO</span>
      </Surge>
      {cab(tp - 0.3, 80, "DEZEMBRO", M.ouro)}
      {cab(tj, 560, "JANEIRO", M.verm)}
      <Item t={t} t0={marcos[0]} x={80} y={580} txt="PRESENTE" />
      <Item t={t} t0={marcos[1]} x={80} y={740} txt="CEIA" />
      <Item t={t} t0={marcos[2]} x={80} y={900} txt="FATURA DO CARTÃO" />
      <Item t={t} t0={marcos[3]} x={560} y={580} txt="MATERIAL ESCOLAR" />
      <Item t={t} t0={marcos[4]} x={560} y={740} txt="UNIFORME" />
      <Item t={t} t0={marcos[5]} x={560} y={900} txt="CONTAS DE SEMPRE" />
      <div style={{ position: "absolute", left: 80, top: 1140, width: 920, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: M.cinza, opacity: rampa(t, tp, tp + 0.3) }}>
        <span>PESO NAS COSTAS</span>
        <span style={{ color: corBarra }}>{Math.round(nivel * 100)}%</span>
      </div>
      <div style={{ position: "absolute", left: 80, top: 1190, width: 920, height: 34, borderRadius: 17, background: M.escuro, border: `2px solid ${M.linha}`, overflow: "hidden", opacity: rampa(t, tp, tp + 0.3) }}>
        <div style={{ width: `${nivel * 100}%`, height: "100%", background: corBarra, boxShadow: `0 0 30px ${corBarra}` }} />
      </div>
    </>
  );
};

// ===== C4: carrega calado =====
const CAIXAS = [
  { w: 300, txt: "PRESENTE" },
  { w: 260, txt: "CEIA" },
  { w: 320, txt: "FATURA" },
  { w: 250, txt: "JANEIRO" },
];
const C4: React.FC<CP> = ({ t }) => {
  const i0 = inicioCena("c4");
  const tc = ev("c4", "carrega");
  const quedas = CAIXAS.map((_, k) => tc + k * 0.33);
  const peso = quedas.reduce((acc, q) => acc + mola(t, q + 0.25, 10), 0);
  const afunda = peso * 9;
  return (
    <>
      <Fala t={t} ps={trecho(L, "c4", "e", "calado")} y={320} tam={68} destaque={["calado"]} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${afunda}px)` }}>
        <Traco t={t} t0={i0 + 0.05} dur={0.6} d="M465 1040 a75 75 0 1 0 150 0 a75 75 0 1 0 -150 0" />
        <Traco t={t} t0={i0 + 0.2} dur={0.8} d="M320 1420 C320 1250 400 1165 540 1165 C680 1165 760 1250 760 1420" />
        {CAIXAS.map((c, k) => {
          const q = mola(t, quedas[k], 12, 0.7);
          if (q <= 0) return null;
          const yAlvo = 880 - k * 82;
          const y = interpolate(q, [0, 1], [yAlvo - 700, yAlvo]);
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: 540 - c.w / 2 + (k % 2 ? 14 : -10),
                top: y,
                width: c.w,
                height: 76,
                border: `4px solid ${k === 3 ? M.verm : M.branco}`,
                borderRadius: 10,
                background: M.fundo,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 24,
                letterSpacing: 4,
                color: k === 3 ? M.verm : M.branco,
                transform: `rotate(${(k % 2 ? 2 : -2) * q}deg)`,
              }}
            >
              {c.txt}
            </div>
          );
        })}
      </div>
      <Fala t={t} ps={trecho(L, "c4", "ninguem", "segurando")} y={1460} tam={52} peso={800} destaque={["peso"]} largura={880} />
    </>
  );
};

// ===== C5: não é falta de amor, é falta de plano =====
const C5: React.FC<CP> = ({ t }) => {
  const i0 = inicioCena("c5");
  const tt = ev("c5", "tres");
  return (
    <>
      <Traco
        t={t}
        t0={i0 + 0.05}
        dur={0.9}
        cor={M.ouro}
        larg={7}
        preencher={`${M.ouro}22`}
        d="M540 640 C 420 560 380 470 430 420 C 475 375 525 395 540 440 C 555 395 605 375 650 420 C 700 470 660 560 540 640 Z"
      />
      <Fala t={t} ps={trecho(L, "c5", "nao", "amor")} y={720} tam={72} />
      <Fala t={t} ps={trecho(L, "c5", "e", "plano", 2)} y={840} tam={116} peso={900} destaque={["plano"]} largura={1040} />
      <Fala t={t} ps={trecho(L, "c5", "da", "passos")} y={1090} tam={50} peso={500} cor={M.cinza} destaque={["tres", "passos"]} largura={760} />
      {[0, 1, 2].map((k) => {
        const a = mola(t, tt + k * 0.12, 12);
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 540 - 50 + (k - 1) * 150,
              top: 1260,
              width: 100,
              height: 100,
              borderRadius: 50,
              border: `4px solid ${M.ouro}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 50,
              color: M.ouro,
              opacity: Math.min(1, a * 1.3),
              transform: `scale(${a})`,
            }}
          >
            {k + 1}
          </div>
        );
      })}
    </>
  );
};

// ===== C6: os 3 passos + "você em paz" =====
const PASSOS = [
  { w: "um", fim: "janeiro", tit: "SEPARA JANEIRO", sub: "antes de gastar qualquer coisa" },
  { w: "dois", fim: "respeita", tit: "TETO PRO NATAL", sub: "um valor máximo, e respeita" },
  { w: "tres", fim: "dele", tit: "A VERDADE", sub: "do tamanho do seu filho" },
];
const C6: React.FC<CP> = ({ t }) => {
  const te = ev("c6", "ele");
  const sai = rampa(t, te - 0.3, te + 0.1);
  return (
    <>
      <div style={{ opacity: 1 - sai, transform: `scale(${1 - sai * 0.06})`, position: "absolute", inset: 0 }}>
        <Etiqueta t={t} t0={inicioCena("c6") + 0.1} y={300} texto="3 PASSOS · DÁ PRA FAZER HOJE" cor={M.ouro} />
        {PASSOS.map((p, k) => {
          const t0 = ev("c6", p.w);
          const tf = ev("c6", p.fim);
          const ativo = t >= t0 && (k === 2 || t < ev("c6", PASSOS[k + 1].w));
          return (
            <React.Fragment key={k}>
              <Cartao t={t} t0={t0} x={80} y={380 + k * 270} w={920} h={230} cor={ativo ? M.ouro : M.linha}>
                <div style={{ display: "flex", alignItems: "center", width: "100%", padding: "0 50px", gap: 44 }}>
                  <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 130, color: M.ouro, width: 90, textAlign: "center" }}>{k + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 58, color: M.branco, letterSpacing: -1 }}>{p.tit}</div>
                    <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 34, color: M.cinza, marginTop: 6 }}>{p.sub}</div>
                  </div>
                </div>
              </Cartao>
              <Traco t={t} t0={tf} dur={0.35} cor={M.ouro} larg={9} d={`M900 ${495 + k * 270 - 10} l22 24 l42 -50`} />
            </React.Fragment>
          );
        })}
      </div>
      <Fala t={t} ps={trecho(L, "c6", "ele", "caro")} y={720} tam={60} peso={500} cor={M.cinza} largura={820} />
      <Fala t={t} ps={trecho(L, "c6", "ele", "paz", 2)} y={900} tam={124} peso={900} destaque={["paz"]} largura={980} entrelinha={1.05} />
    </>
  );
};

// ===== C7: material grátis no link da bio + manda pra um pai =====
const C7: React.FC<CP> = ({ t }) => {
  const i0 = inicioCena("c7");
  const tl = ev("c7", "link");
  const tc = ev("c7", "clica");
  const pulso = t > tc ? 1 + 0.05 * Math.sin((t - tc) * 9) : 1;
  const toque = rampa(t, tc, tc + 0.6);
  const seta = t > tl ? Math.sin((t - tl) * 6) * 12 : 0;
  return (
    <>
      <Traco t={t} t0={i0 + 0.05} dur={0.6} cor={M.ouro} larg={7} d="M420 470 h240 v170 h-240 Z" />
      <Traco t={t} t0={i0 + 0.2} dur={0.5} cor={M.ouro} larg={7} d="M395 420 h290 v50 h-290 Z" />
      <Traco t={t} t0={i0 + 0.4} dur={0.4} cor={M.ouro} larg={7} d="M540 420 v220" />
      <Traco t={t} t0={i0 + 0.5} dur={0.5} cor={M.ouro} larg={7} d="M540 420 C 500 350 440 370 478 418 M540 420 C 580 350 640 370 602 418" />
      <Surge t={t} t0={ev("c7", "material")} y={700} tam={104}>
        MATERIAL <span style={{ color: M.ouro }}>GRÁTIS</span>
      </Surge>
      <Surge t={t} t0={tl} y={830} tam={66} cor={M.ouro} peso={800}>
        no link da bio
      </Surge>
      {t > tl && (
        <svg width={80} height={120} style={{ position: "absolute", left: 870, top: 800 + seta }}>
          <path d="M40 110 V14 M10 44 L40 12 L70 44" stroke={M.ouro} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Fala t={t} ps={trecho(L, "c7", "pra", "plano")} y={940} tam={44} peso={500} cor={M.cinza} largura={800} />
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 1070,
          width: 700,
          height: 120,
          borderRadius: 60,
          background: M.ouro,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 50,
          color: M.fundo,
          opacity: mola(t, tc - 0.2, 14),
          transform: `scale(${mola(t, tc - 0.2, 12) * pulso})`,
          boxShadow: `0 0 60px ${M.ouro}66`,
        }}
      >
        CLICA E PEGA O SEU
      </div>
      {toque > 0 && toque < 1 && (
        <div style={{ position: "absolute", left: 700 - 60 * toque, top: 1130 - 60 * toque, width: 120 * toque, height: 120 * toque, borderRadius: "50%", border: `4px solid ${M.branco}`, opacity: 1 - toque }} />
      )}
      <Fala t={t} ps={trecho(L, "c7", "manda")} y={1270} tam={52} destaque={["pai", "sozinho"]} largura={880} />
    </>
  );
};

const MAPA: Record<string, React.FC<CP>> = { c1: C1, c2: C2, c3: C3, c4: C4, c5: C5, c6: C6, c7: C7 };
const BRILHO: Record<string, [string, number]> = {
  c1: [M.ouro, 1],
  c2: ["#6A6A80", 0.8],
  c3: [M.verm, 0.8],
  c4: [M.verm, 0.55],
  c5: [M.ouro, 1],
  c6: [M.ouro, 0.9],
  c7: [M.ouro, 1.1],
};

export const Rota06: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
  const t = useCurrentFrame() / FPS;
  const fim = rampa(t, L.DURACAO - 0.5, L.DURACAO);
  const atual = L.CENAS.find((c) => t < L.fimCena(c)) ?? "c7";
  return (
    <AbsoluteFill>
      <FundoMin t={t} brilho={BRILHO[atual][0]} forca={BRILHO[atual][1]} />
      {L.CENAS.map((c) => {
        const i0 = inicioCena(c);
        const i1 = L.fimCena(c);
        if (t < i0 - 0.05 || t > i1 + 0.3) return null;
        const p = rampa(t, i0, i1);
        const sai = rampa(t, i1 - 0.05, i1 + 0.25);
        const Cmp = MAPA[c];
        const esc = 1 + 0.035 * p;
        return (
          <AbsoluteFill
            key={c}
            style={{
              opacity: 1 - sai,
              transform: `translateY(${-sai * 40}px) scale(${esc - sai * 0.04})`,
              filter: sai > 0 ? `blur(${sai * 16}px)` : undefined,
            }}
          >
            <Cmp t={t} />
          </AbsoluteFill>
        );
      })}
      <MarcaMin rotulo="HISTÓRIA 06 · FAMÍLIA" />
      <AbsoluteFill style={{ background: "#000", opacity: fim }} />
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
