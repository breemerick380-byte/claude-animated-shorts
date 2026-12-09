import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/inter/900-italic.css";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ---------- Cores e marca (trocar pelos arquivos de marca/ depois) ----------
export const COR = {
  limao: "#C8FF3D",
  escuro: "#16171B",
  branco: "#F2F2F0",
  texto: "#111111",
};
const MARCA_ESQ = "SEU DINHEIRO";
const MARCA_DIR = "@suamarca";
const RODAPE = "Exemplo ilustrativo · conteúdo educativo, não é recomendação";

// ---------- Roteiro: palavra + segundo em que aparece ----------
type Palavra = { t: string; s: number; destaque?: boolean; quebra?: boolean };
type Cena = {
  inicio: number;
  fim: number;
  fundo: "escuro" | "limao";
  etapa: number;
  palavras: Palavra[];
  numero?: { de: number; ate: number; s: number; sufixo: string; prefixo?: string };
  moedas?: number;
};

export const CENAS: Cena[] = [
  {
    inicio: 0,
    fim: 2.2,
    fundo: "escuro",
    etapa: 1,
    palavras: [
      { t: "QUER", s: 0.0 },
      { t: "ORGANIZAR", s: 0.26 },
      { t: "O", s: 1.08, quebra: true },
      { t: "SEU", s: 1.22 },
      { t: "DINHEIRO?", s: 1.32, destaque: true },
    ],
  },
  {
    inicio: 2.2,
    fim: 4.3,
    fundo: "limao",
    etapa: 1,
    palavras: [
      { t: "COMEÇA", s: 2.3 },
      { t: "COM", s: 2.84 },
      { t: "UM", s: 3.06, quebra: true },
      { t: "NÚMERO", s: 3.3 },
      { t: "SÓ", s: 3.56, destaque: true },
    ],
    numero: { de: 1, ate: 1, s: 3.3, sufixo: "" },
  },
  {
    inicio: 4.3,
    fim: 7.4,
    fundo: "escuro",
    etapa: 2,
    palavras: [
      { t: "SEPARA", s: 4.38 },
      { t: "DE", s: 5.5, quebra: true },
      { t: "TUDO", s: 5.94 },
      { t: "QUE", s: 6.16 },
      { t: "VOCÊ", s: 6.4, quebra: true },
      { t: "GANHA", s: 6.68, destaque: true },
    ],
    numero: { de: 0, ate: 10, s: 4.88, sufixo: "%" },
  },
  {
    inicio: 7.4,
    fim: 10.3,
    fundo: "limao",
    etapa: 3,
    palavras: [
      { t: "ESSE", s: 7.56 },
      { t: "É", s: 7.8 },
      { t: "O", s: 7.98 },
      { t: "DINHEIRO", s: 8.06, quebra: true },
      { t: "DO", s: 8.36 },
      { t: "SEU", s: 8.68 },
      { t: "FUTURO", s: 8.92, destaque: true },
    ],
    moedas: 7,
  },
];
export const DURACAO_SEG = 10.3;

const FONTE = "Inter, sans-serif";

// ---------- Peças ----------
const Cabecalho: React.FC<{ etapa: number; corTexto: string; corAtivo: string }> = ({
  etapa,
  corTexto,
  corAtivo,
}) => (
  <div style={{ position: "absolute", top: 90, left: 70, right: 70, fontFamily: FONTE }}>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        fontSize: 26,
        fontWeight: 800,
        letterSpacing: 2,
        color: corTexto,
        fontFamily: "monospace",
      }}
    >
      <span>{MARCA_ESQ}</span>
      <span>{MARCA_DIR}</span>
    </div>
    <div style={{ display: "flex", gap: 16, marginTop: 22 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const ativo = n <= etapa;
        return (
          <div
            key={n}
            style={{
              flex: 1,
              height: 52,
              borderRadius: 8,
              border: `4px solid ${corTexto}`,
              background: ativo ? corAtivo : "transparent",
              color: ativo ? (corAtivo === COR.texto ? COR.limao : COR.texto) : corTexto,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 800,
              fontFamily: "monospace",
            }}
          >
            {n}
          </div>
        );
      })}
    </div>
  </div>
);

const PalavraAnimada: React.FC<{ p: Palavra; inicioCena: number; claro: boolean }> = ({
  p,
  inicioCena,
  claro,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = Math.round((p.s - inicioCena) * fps);
  const mola = spring({ frame: frame - entrada, fps, config: { damping: 14, stiffness: 220 } });
  const opacidade = interpolate(frame - entrada, [0, 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const corDestaque = claro ? COR.texto : COR.limao;
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: 22,
        opacity: opacidade,
        transform: `translateY(${(1 - mola) * 40}px) scale(${0.85 + mola * 0.15})`,
        fontStyle: p.destaque ? "italic" : "normal",
        color: p.destaque ? corDestaque : undefined,
        textDecoration: p.destaque && claro ? "underline" : "none",
        textDecorationThickness: 8,
        textUnderlineOffset: 12,
      }}
    >
      {p.t}
    </span>
  );
};

const NumeroGrande: React.FC<{ n: NonNullable<Cena["numero"]>; inicioCena: number; claro: boolean }> = ({
  n,
  inicioCena,
  claro,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = Math.round((n.s - inicioCena) * fps);
  const mola = spring({ frame: frame - entrada, fps, config: { damping: 12, stiffness: 160 } });
  const valor = Math.round(
    interpolate(frame - entrada, [0, 18], [n.de, n.ate], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  if (frame < entrada) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 1050,
        width: "100%",
        textAlign: "center",
        fontFamily: FONTE,
        fontWeight: 900,
        fontStyle: "italic",
        fontSize: 360,
        letterSpacing: -12,
        color: claro ? COR.texto : COR.limao,
        transform: `scale(${0.5 + mola * 0.5})`,
        opacity: Math.min(1, mola * 2),
      }}
    >
      {n.prefixo ?? ""}
      {valor}
      {n.sufixo}
    </div>
  );
};

const Moedas: React.FC<{ qtd: number; inicio: number }> = ({ qtd, inicio }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {Array.from({ length: qtd }).map((_, i) => {
        const entrada = Math.round((inicio + i * 0.12) * fps);
        const mola = spring({ frame: frame - entrada, fps, config: { damping: 10 } });
        const tam = 70 + i * 12;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 110 + i * 130,
              top: 1500 - i * 70,
              width: tam,
              height: tam,
              borderRadius: "50%",
              background: COR.escuro,
              border: `6px solid ${COR.texto}`,
              color: COR.limao,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTE,
              fontWeight: 900,
              fontSize: tam * 0.32,
              transform: `scale(${mola})`,
            }}
          >
            R$
          </div>
        );
      })}
    </>
  );
};

const CenaView: React.FC<{ c: Cena }> = ({ c }) => {
  const claro = c.fundo === "limao";
  const corTexto = claro ? COR.texto : COR.branco;
  return (
    <AbsoluteFill style={{ background: claro ? COR.limao : COR.escuro }}>
      <Cabecalho etapa={c.etapa} corTexto={corTexto} corAtivo={claro ? COR.texto : COR.branco} />
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 70,
          right: 70,
          textAlign: "center",
          fontFamily: FONTE,
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1.15,
          letterSpacing: -2,
          color: corTexto,
        }}
      >
        {c.palavras.map((p, i) => (
          <React.Fragment key={i}>
            {p.quebra ? <br /> : null}
            <PalavraAnimada p={p} inicioCena={c.inicio} claro={claro} />
          </React.Fragment>
        ))}
      </div>
      {c.numero ? <NumeroGrande n={c.numero} inicioCena={c.inicio} claro={claro} /> : null}
      {c.moedas ? <Moedas qtd={c.moedas} inicio={c.palavras[c.palavras.length - 1].s - c.inicio} /> : null}
      <div
        style={{
          position: "absolute",
          bottom: 90,
          left: 70,
          right: 70,
          fontFamily: "monospace",
          fontSize: 22,
          color: corTexto,
          opacity: 0.7,
        }}
      >
        {RODAPE}
      </div>
    </AbsoluteFill>
  );
};

export const EstiloTexto: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: COR.escuro }}>
      <Audio src={staticFile("voz.wav")} />
      {CENAS.map((c, i) => (
        <Sequence
          key={i}
          from={Math.round(c.inicio * fps)}
          durationInFrames={Math.round((c.fim - c.inicio) * fps)}
        >
          <CenaView c={c} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
