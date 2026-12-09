import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/cinzel/800.css";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ===== Marca Rota Próspera =====
export const R = {
  verde: "#0B2A1C",
  verdeEsc: "#06221A",
  ouro: "#C99A49",
  ouroClaro: "#E8C46A",
  creme: "#F4EBD9",
  alerta: "#C8412E",
};
const INTER = "Inter, sans-serif";
const CINZEL = "Cinzel, serif";

export type Item = { nome: string; valor: number; destaque?: boolean };

export type SalarioProps = {
  salario: number;
  itens: Item[];
  rodape: string;
};

export const SALARIO_2000: SalarioProps = {
  salario: 2000,
  itens: [
    { nome: "Moradia", valor: 700 },
    { nome: "Mercado", valor: 500 },
    { nome: "Luz, água e internet", valor: 250 },
    { nome: "Transporte", valor: 200 },
    { nome: "Parcela de dívida", valor: 150 },
    { nome: "Reserva (primeiro!)", valor: 100, destaque: true },
    { nome: "Lazer", valor: 100 },
  ],
  rodape: "Será que dá? Comenta aí",
};

// ===== Tempos (segundos) =====
const T_TITULO = 0;
const T_ITEM0 = 1.0;
const PASSO = 0.6;
export const DURACAO_SALARIO = 12;
const tItem = (i: number) => T_ITEM0 + i * PASSO;
const tTotal = (n: number) => tItem(n) + 0.3;
const tRodape = (n: number) => tTotal(n) + 0.8;

// Sons (para o mix no FFmpeg e para o preview no Studio)
export const sonsSalario = (n: number) => [
  { arquivo: "whoosh.wav", t: T_TITULO, vol: 0.4 },
  ...Array.from({ length: n }, (_, i) => ({ arquivo: "pop.wav", t: tItem(i), vol: 0.5 })),
  { arquivo: "plim.wav", t: tTotal(n), vol: 0.7 },
  { arquivo: "whoosh.wav", t: tRodape(n), vol: 0.3 },
];

const reais = (v: number) => "R$ " + v.toLocaleString("pt-BR");

const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  const y = 30 + Math.sin(f / 60) * 4;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% ${y}%, #14402B 0%, ${R.verde} 45%, ${R.verdeEsc} 100%)`,
      }}
    >
      {/* moldura fina dourada */}
      <div
        style={{
          position: "absolute",
          inset: 36,
          border: `2px solid ${R.ouro}55`,
          borderRadius: 28,
        }}
      />
    </AbsoluteFill>
  );
};

const Linha: React.FC<{ item: Item; inicio: number; y: number }> = ({ item, inicio, y }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - inicio * fps, fps, config: { damping: 15, mass: 0.6 } });
  const cor = item.destaque ? R.ouroClaro : R.creme;
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        right: 110,
        top: y,
        height: 96,
        display: "flex",
        alignItems: "center",
        opacity: s,
        transform: `translateX(${(1 - s) * -80}px)`,
        background: item.destaque ? `${R.ouro}26` : "transparent",
        borderRadius: 18,
        padding: "0 26px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          background: R.ouro,
          marginRight: 26,
          flexShrink: 0,
        }}
      />
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 48, color: cor, whiteSpace: "nowrap" }}>
        {item.nome}
      </div>
      <div
        style={{
          flex: 1,
          borderBottom: `4px dotted ${R.ouro}66`,
          margin: "0 22px",
          transform: "translateY(14px)",
        }}
      />
      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 54, color: R.ouroClaro, whiteSpace: "nowrap" }}>
        {reais(item.valor)}
      </div>
    </div>
  );
};

export const RotaSalario: React.FC<SalarioProps & { preview?: boolean }> = ({
  salario,
  itens,
  rodape,
  preview = true,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = itens.length;
  const total = itens.reduce((a, b) => a + b.valor, 0);

  const sTit = spring({ frame: f - T_TITULO * fps, fps, config: { damping: 13 } });
  const sValor = spring({ frame: f - (T_TITULO + 0.25) * fps, fps, config: { damping: 9, mass: 0.8 } });
  const sTotal = spring({ frame: f - tTotal(n) * fps, fps, config: { damping: 10 } });
  const sRod = spring({ frame: f - tRodape(n) * fps, fps, config: { damping: 14 } });
  const pulso = 1 + Math.max(0, Math.sin((f - tRodape(n) * fps) / 9)) * 0.03 * (f > tRodape(n) * fps ? 1 : 0);
  // fim suave pro loop
  const fade = interpolate(f, [(DURACAO_SALARIO - 0.35) * fps, DURACAO_SALARIO * fps], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const topoLista = 600;
  const alt = 104;
  const yTotal = topoLista + n * alt + 20;

  return (
    <AbsoluteFill>
      <Fundo />
      <AbsoluteFill style={{ opacity: fade }}>
        {/* logo */}
        <Img
          src={staticFile("rota-logo.png")}
          style={{
            position: "absolute",
            top: 90,
            left: 540 - 70,
            width: 140,
            height: 140,
            borderRadius: 70,
            border: `3px solid ${R.ouro}`,
            opacity: sTit,
          }}
        />
        {/* título */}
        <div
          style={{
            position: "absolute",
            top: 255,
            width: "100%",
            textAlign: "center",
            fontFamily: CINZEL,
            fontWeight: 800,
            fontSize: 56,
            letterSpacing: 2,
            color: R.creme,
            opacity: sTit,
            transform: `translateY(${(1 - sTit) * 30}px)`,
          }}
        >
          ORGANIZANDO UM
          <br />
          SALÁRIO DE
        </div>
        <div
          style={{
            position: "absolute",
            top: 385,
            width: "100%",
            textAlign: "center",
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 140,
            color: R.ouroClaro,
            textShadow: `0 6px 30px ${R.ouro}66`,
            transform: `scale(${0.6 + 0.4 * sValor})`,
            opacity: Math.min(1, sValor * 2),
          }}
        >
          {reais(salario)}
        </div>

        {itens.map((it, i) => (
          <Linha key={i} item={it} inicio={tItem(i)} y={topoLista + i * alt} />
        ))}

        {/* total */}
        <div
          style={{
            position: "absolute",
            left: 110,
            right: 110,
            top: yTotal,
            borderTop: `4px solid ${R.ouro}`,
            paddingTop: 22,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 64,
            color: R.ouroClaro,
            opacity: sTotal,
            transform: `scale(${0.85 + 0.15 * sTotal})`,
            padding: "22px 26px 0",
          }}
        >
          <span style={{ color: R.creme }}>TOTAL</span>
          <span>
            {reais(total)} <span style={{ color: "#6FD39A" }}>✓</span>
          </span>
        </div>

        {/* rodapé */}
        <div
          style={{
            position: "absolute",
            top: yTotal + 150,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            opacity: sRod,
            transform: `translateY(${(1 - sRod) * 60}px) scale(${pulso})`,
          }}
        >
          <div
            style={{
              background: R.ouro,
              color: R.verdeEsc,
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 58,
              padding: "22px 46px",
              borderRadius: 60,
            }}
          >
            {rodape} ↓
          </div>
        </div>
      </AbsoluteFill>

      {preview && (
        <>
          <Audio src={staticFile("rota/musica-leve.wav")} volume={0.5} />
          {sonsSalario(n).map((s, i) => (
            <Sequence key={i} from={Math.round(s.t * fps)}>
              <Audio src={staticFile("sfx/" + s.arquivo)} volume={s.vol} />
            </Sequence>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};
