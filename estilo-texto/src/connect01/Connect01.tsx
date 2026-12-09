import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/inter/900-italic.css";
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
import TEMPOS from "./tempos.json";

// ================= MARCA =================
const C = {
  vermelho: "#E10600",
  preto: "#0B0B0D",
  branco: "#F5F5F5",
  cinza: "#1A1A1E",
  cinzaClaro: "#DADADA",
};
const FONTE = "Inter, sans-serif";
const RODAPE = "História ilustrativa · connectcursos.com.br";
export const AUDIO = "connect01-voz-real.wav";

// ================= ROTEIRO NA TELA =================
// h: título ("*palavra*" = destaque, "/" = quebra de linha, "=" = mantém o anterior)
// v: desenho da parte de baixo ("=" = mantém o anterior)
type Visual =
  | { tipo: "carimbo"; texto: string }
  | { tipo: "celular"; coracao?: boolean }
  | { tipo: "balao"; texto: string; lado: "esq" | "dir" }
  | { tipo: "preco"; valor: string }
  | { tipo: "relogio" }
  | { tipo: "lista"; itens: { id: string; titulo: string; sub: string }[] }
  | { tipo: "conversa"; msgs: { id: string; texto: string; lado: "esq" | "dir" }[] }
  | { tipo: "comenta" };

type Frase = { id: string; h?: string; v?: Visual | "=" };

const FRASES: Frase[] = [
  { id: "g1", h: "QUANTAS VENDAS/VOCÊ *PERDEU*/ESSA SEMANA?" },
  { id: "g2", h: "POR CAUSA DE/*UMA FRASE*" },
  { id: "g3", h: "", v: { tipo: "carimbo", texto: "TÔ/NEGATIVADO" } },
  { id: "d1", h: "IMAGINA O *CARLOS*", v: { tipo: "celular" } },
  { id: "d2", h: "ESCOLHE O APARELHO/E SE *APAIXONA*", v: { tipo: "celular", coracao: true } },
  { id: "d3", h: "NA HORA/DE *PAGAR*...", v: { tipo: "balao", texto: "tô com o nome sujo...", lado: "esq" } },
  { id: "d4", h: "VENDA *PERDIDA*", v: { tipo: "preco", valor: "R$ 1.799" } },
  { id: "p1", h: "NO WHATSAPP,/*PIOR AINDA*" },
  { id: "p2", h: "O CLIENTE/PERGUNTA...", v: { tipo: "balao", texto: "quanto custa?", lado: "esq" } },
  { id: "p3", h: "VOCÊ DEMORA/PRA *RESPONDER*", v: { tipo: "relogio" } },
  { id: "p4", h: "E ELE COMPRA NO/*CONCORRENTE*", v: { tipo: "balao", texto: "deixa, já comprei em outro lugar", lado: "esq" } },
  { id: "v1", h: "ATÉ QUE ELE/*ENTENDEU*" },
  { id: "v2", h: "O PROBLEMA/NUNCA FOI/O *PRODUTO*" },
  { id: "v3", h: "FOI A FORMA DE/*MOSTRAR*/E *RESPONDER*" },
  {
    id: "s1",
    h: "ELE MUDOU/*3 COISAS*",
    v: {
      tipo: "lista",
      itens: [
        { id: "s1", titulo: "BOLETO PARA NEGATIVADO", sub: "sem assumir o risco" },
        { id: "s2", titulo: "FORNECEDOR NO ATACADO", sub: "verificados, preço de atacado" },
        { id: "s3", titulo: "IA NO WHATSAPP 24H", sub: "responde o cliente na hora" },
      ],
    },
  },
  { id: "s2", h: "=", v: "=" },
  { id: "s3", h: "=", v: "=" },
  {
    id: "r1",
    h: "*AGORA*...",
    v: {
      tipo: "conversa",
      msgs: [
        { id: "r1", texto: "tô negativado...", lado: "esq" },
        { id: "r2", texto: "sem problema, dá pra parcelar ✓", lado: "dir" },
      ],
    },
  },
  { id: "r2", h: "=", v: "=" },
  { id: "c1", h: "QUER ISSO NA/SUA *LOJA*?", v: { tipo: "comenta" } },
  { id: "c2", h: "=", v: "=" },
];

// Cada parte do vídeo: fundo e etapa da barra 1-5
const SECOES: Record<string, { fundo: "preto" | "branco" | "vermelho"; etapa: number }> = {
  g: { fundo: "preto", etapa: 0 },
  d: { fundo: "branco", etapa: 1 },
  p: { fundo: "preto", etapa: 2 },
  v: { fundo: "vermelho", etapa: 3 },
  s: { fundo: "preto", etapa: 4 },
  r: { fundo: "branco", etapa: 5 },
  c: { fundo: "vermelho", etapa: 5 },
};

// ================= LINHA DO TEMPO =================
const T: Record<string, { inicio: number; fim: number }> = Object.fromEntries(
  TEMPOS.frases.map((f) => [f.id, { inicio: f.inicio, fim: f.fim }]),
);
export const DURACAO = TEMPOS.duracao;

type Bloco<X> = { valor: X; inicio: number; fim: number; vozFim: number };
function montar<X>(pegar: (f: Frase) => X | "=" | undefined): Bloco<X>[] {
  const out: Bloco<X>[] = [];
  FRASES.forEach((f, i) => {
    const ini = i === 0 ? 0 : T[f.id].inicio - 0.12;
    const fim = i + 1 < FRASES.length ? T[FRASES[i + 1].id].inicio - 0.12 : DURACAO;
    const v = pegar(f);
    if (v === "=" && out.length) {
      out[out.length - 1].fim = fim;
      out[out.length - 1].vozFim = T[f.id].fim;
    } else if (v !== undefined && v !== "=") {
      out.push({ valor: v, inicio: ini, fim, vozFim: T[f.id].fim });
    }
  });
  return out;
}
const TITULOS = montar((f) => f.h);
const VISUAIS = montar((f) => f.v);
const SECOES_T = (() => {
  const out: { s: string; inicio: number; fim: number }[] = [];
  FRASES.forEach((f, i) => {
    const s = f.id[0];
    const ini = i === 0 ? 0 : T[f.id].inicio - 0.12;
    if (!out.length || out[out.length - 1].s !== s) {
      if (out.length) out[out.length - 1].fim = ini;
      out.push({ s, inicio: ini, fim: DURACAO });
    }
  });
  return out;
})();

// ================= CORES POR FUNDO =================
function tema(fundo: "preto" | "branco" | "vermelho") {
  if (fundo === "branco") return { bg: C.branco, txt: C.preto, dest: C.vermelho, caixa: C.vermelho };
  if (fundo === "vermelho")
    return {
      bg: `radial-gradient(circle at 50% 35%, #FF2A1A 0%, ${C.vermelho} 45%, #7A0300 100%)`,
      txt: C.branco,
      dest: C.preto,
      caixa: C.branco,
    };
  return {
    bg: `radial-gradient(circle at 50% 30%, #2A0A0A 0%, ${C.preto} 60%)`,
    txt: C.branco,
    dest: C.vermelho,
    caixa: C.vermelho,
  };
}

const useMola = (atraso = 0, config = { damping: 14, stiffness: 200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso, fps, config });
};

// ================= PEÇAS =================
const Fundo: React.FC<{ fundo: "preto" | "branco" | "vermelho"; etapa: number }> = ({ fundo, etapa }) => {
  const t = tema(fundo);
  const entra = useMola(0, { damping: 20, stiffness: 160 });
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      <AbsoluteFill style={{ transform: `scale(${1.04 - entra * 0.04})` }}>
        {/* Logo */}
        <div
          style={{
            position: "absolute",
            top: 60,
            left: "50%",
            transform: "translateX(-50%)",
            background: C.preto,
            borderRadius: 26,
            padding: "10px 34px",
            boxShadow: fundo === "preto" ? `0 0 40px ${C.vermelho}55` : "0 10px 30px #0005",
          }}
        >
          <Img src={staticFile("connect-logo.png")} style={{ height: 150, display: "block" }} />
        </div>
        {/* Barra 1-5 */}
        <div style={{ position: "absolute", top: 290, left: 70, right: 70, display: "flex", gap: 16 }}>
          {[1, 2, 3, 4, 5].map((n) => {
            const ativo = n <= etapa;
            return (
              <div
                key={n}
                style={{
                  flex: 1,
                  height: 46,
                  borderRadius: 8,
                  border: `4px solid ${t.txt}`,
                  background: ativo ? t.caixa : "transparent",
                  color: ativo ? (t.caixa === C.branco ? C.vermelho : C.branco) : t.txt,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  fontWeight: 800,
                  fontFamily: "monospace",
                }}
              >
                {n}
              </div>
            );
          })}
        </div>
        {/* Rodapé */}
        <div
          style={{
            position: "absolute",
            bottom: 80,
            width: "100%",
            textAlign: "center",
            fontFamily: "monospace",
            fontSize: 24,
            color: t.txt,
            opacity: 0.65,
          }}
        >
          {RODAPE}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{ texto: string; fundo: "preto" | "branco" | "vermelho"; duracaoVoz: number }> = ({
  texto,
  fundo,
  duracaoVoz,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = tema(fundo);
  const linhas = texto.split("/").map((l) => l.split(" ").filter(Boolean));
  const total = linhas.flat().length;
  const passo = Math.max(2, Math.min(7, (duracaoVoz * fps * 0.55) / Math.max(1, total)));
  let k = 0;
  return (
    <div
      style={{
        position: "absolute",
        top: 400,
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily: FONTE,
        fontWeight: 900,
        fontSize: 104,
        lineHeight: 1.08,
        letterSpacing: -3,
        color: t.txt,
      }}
    >
      {linhas.map((linha, li) => (
        <div key={li}>
          {linha.map((pal, pi) => {
            const dest = pal.startsWith("*") || pal.endsWith("*") || pal.endsWith("*?") || pal.endsWith("*...");
            const limpo = pal.replace(/\*/g, "");
            const atraso = Math.round(k++ * passo);
            const m = spring({ frame: frame - atraso, fps, config: { damping: 13, stiffness: 230 } });
            const op = interpolate(frame - atraso, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span
                key={pi}
                style={{
                  display: "inline-block",
                  margin: "0 14px",
                  opacity: op,
                  transform: `translateY(${(1 - m) * 46}px) scale(${0.82 + m * 0.18})`,
                  fontStyle: dest ? "italic" : "normal",
                  color: dest ? t.dest : undefined,
                  textShadow: dest && fundo === "preto" ? `0 0 30px ${C.vermelho}AA` : undefined,
                  textDecoration: dest && fundo !== "preto" ? "underline" : "none",
                  textDecorationThickness: 9,
                  textUnderlineOffset: 14,
                }}
              >
                {limpo}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ---------- Desenhos ----------
const Carimbo: React.FC<{ texto: string }> = ({ texto }) => {
  const frame = useCurrentFrame();
  const m = useMola(0, { damping: 9, stiffness: 180 });
  const tremor = frame < 14 ? Math.sin(frame * 2.3) * (14 - frame) * 0.9 : 0;
  const x = useMola(16, { damping: 10, stiffness: 200 });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "absolute",
          fontSize: 520,
          fontWeight: 900,
          fontFamily: FONTE,
          color: C.branco,
          opacity: x * 0.35,
          transform: `scale(${1.6 - x * 0.6})`,
          textShadow: "0 0 30px #000",
        }}
      >
        ×
      </div>
      <div
        style={{
          transform: `translate(${tremor}px, 40px) scale(${1.8 - m * 0.8}) rotate(-6deg)`,
          opacity: Math.min(1, m * 2),
          border: `14px solid ${C.vermelho}`,
          borderRadius: 30,
          padding: "30px 50px",
          boxShadow: `0 0 60px ${C.vermelho}, inset 0 0 40px ${C.vermelho}88`,
          textAlign: "center",
          fontFamily: FONTE,
          fontWeight: 900,
          fontSize: 120,
          lineHeight: 1,
          letterSpacing: -4,
          color: C.vermelho,
          textShadow: `0 0 40px ${C.vermelho}`,
        }}
      >
        {texto.split("/").map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Celular: React.FC<{ coracao?: boolean }> = ({ coracao }) => {
  const m = useMola(0);
  const c = useMola(8, { damping: 8, stiffness: 180 });
  const frame = useCurrentFrame();
  const pulso = coracao ? 1 + Math.sin(frame / 4) * 0.06 : 1;
  return (
    <div
      style={{
        position: "absolute",
        top: 900,
        left: "50%",
        width: 340,
        height: 640,
        marginLeft: -170,
        transform: `translateY(${(1 - m) * 300}px) rotate(${(1 - m) * 12 - 4}deg)`,
        borderRadius: 60,
        background: C.preto,
        padding: 18,
        boxShadow: "0 30px 60px #0006",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 44,
          background: `linear-gradient(160deg, #FF3B2F, ${C.vermelho} 50%, #5A0200)`,
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", top: 18, left: "50%", width: 110, height: 30, marginLeft: -55, borderRadius: 20, background: C.preto }} />
      </div>
      {coracao ? (
        <svg
          viewBox="0 0 24 24"
          width={260}
          style={{ position: "absolute", top: 180, left: 40, transform: `scale(${c * pulso})` }}
        >
          <path
            d="M12 21s-7.5-4.6-10-9.2C.4 8.6 2.3 4.5 6.3 4.5c2.3 0 3.7 1.4 4.7 2.9 1-1.5 2.4-2.9 4.7-2.9 4 0 5.9 4.1 4.3 7.3C19.5 16.4 12 21 12 21z"
            fill={C.branco}
          />
        </svg>
      ) : null}
    </div>
  );
};

const Balao: React.FC<{ texto: string; lado: "esq" | "dir"; fundo: string; top?: number; atraso?: number }> = ({
  texto,
  lado,
  fundo,
  top = 1050,
  atraso = 0,
}) => {
  const frame = useCurrentFrame();
  const m = useMola(atraso);
  const digitando = frame - atraso < 14;
  const meu = lado === "dir";
  const cor = meu ? C.vermelho : fundo === "branco" ? "#E4E4E4" : "#2A2A30";
  const txt = meu ? C.branco : fundo === "branco" ? C.preto : C.branco;
  if (frame < atraso) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        [meu ? "right" : "left"]: 80,
        maxWidth: 820,
        background: cor,
        color: txt,
        borderRadius: 46,
        [meu ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 8,
        padding: "34px 48px",
        fontFamily: FONTE,
        fontWeight: 800,
        fontSize: 64,
        lineHeight: 1.15,
        transform: `scale(${m})`,
        transformOrigin: meu ? "bottom right" : "bottom left",
        boxShadow: "0 16px 40px #0004",
      }}
    >
      {digitando ? (
        <span style={{ letterSpacing: 10 }}>{".".repeat(1 + (Math.floor((frame - atraso) / 4) % 3))}</span>
      ) : (
        texto
      )}
    </div>
  );
};

const Preco: React.FC<{ valor: string }> = ({ valor }) => {
  const frame = useCurrentFrame();
  const m = useMola(0);
  const risco = interpolate(frame, [10, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 1050,
        width: "100%",
        textAlign: "center",
        transform: `scale(${m}) rotate(-6deg)`,
      }}
    >
      <div style={{ position: "relative", display: "inline-block", fontFamily: FONTE, fontWeight: 900, fontSize: 165, color: C.preto, letterSpacing: -5 }}>
        {valor}
        <div
          style={{
            position: "absolute",
            top: "52%",
            left: -20,
            height: 26,
            width: `calc(${risco * 100}% + 40px)`,
            background: C.vermelho,
            borderRadius: 13,
            boxShadow: `0 0 20px ${C.vermelho}`,
          }}
        />
      </div>
    </div>
  );
};

const Relogio: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMola(0);
  const giro = frame * 14;
  return (
    <div
      style={{
        position: "absolute",
        top: 1000,
        left: "50%",
        width: 440,
        height: 440,
        marginLeft: -220,
        borderRadius: "50%",
        border: `22px solid ${C.vermelho}`,
        boxShadow: `0 0 50px ${C.vermelho}88`,
        transform: `scale(${m})`,
      }}
    >
      {[0, 90, 180, 270].map((a) => (
        <div key={a} style={{ position: "absolute", left: "50%", top: "50%", width: 10, height: 34, marginLeft: -5, background: C.branco, transform: `rotate(${a}deg) translateY(-170px)` }} />
      ))}
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 16, height: 150, marginLeft: -8, marginTop: -150, background: C.branco, borderRadius: 8, transformOrigin: "50% 100%", transform: `rotate(${giro}deg)` }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 16, height: 100, marginLeft: -8, marginTop: -100, background: C.branco, borderRadius: 8, transformOrigin: "50% 100%", transform: `rotate(${giro / 12}deg)` }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 40, height: 40, margin: -20, borderRadius: "50%", background: C.vermelho }} />
    </div>
  );
};

const Lista: React.FC<{ itens: { id: string; titulo: string; sub: string }[]; inicioBloco: number }> = ({ itens, inicioBloco }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 760, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 34 }}>
      {itens.map((it) => {
        const atraso = Math.round((T[it.id].inicio - inicioBloco) * fps);
        const m = spring({ frame: frame - atraso, fps, config: { damping: 14, stiffness: 190 } });
        const check = spring({ frame: frame - atraso - 8, fps, config: { damping: 9, stiffness: 220 } });
        return (
          <div
            key={it.id}
            style={{
              opacity: Math.min(1, m * 1.5),
              transform: `translateX(${(1 - m) * 500}px)`,
              display: "flex",
              alignItems: "center",
              gap: 34,
              background: C.cinza,
              border: `3px solid ${C.vermelho}66`,
              borderRadius: 30,
              padding: "36px 40px",
            }}
          >
            <div
              style={{
                flex: "0 0 auto",
                width: 110,
                height: 110,
                borderRadius: "50%",
                background: C.vermelho,
                boxShadow: `0 0 30px ${C.vermelho}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: C.branco,
                fontSize: 70,
                fontWeight: 900,
                fontFamily: FONTE,
                transform: `scale(${check})`,
              }}
            >
              ✓
            </div>
            <div style={{ fontFamily: FONTE }}>
              <div style={{ color: C.branco, fontWeight: 900, fontSize: 54, lineHeight: 1.05, letterSpacing: -1 }}>{it.titulo}</div>
              <div style={{ color: "#B5B5B5", fontWeight: 800, fontSize: 36, marginTop: 8 }}>{it.sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Conversa: React.FC<{ msgs: { id: string; texto: string; lado: "esq" | "dir" }[]; inicioBloco: number }> = ({ msgs, inicioBloco }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {msgs.map((m, i) => (
        <Balao
          key={m.id}
          texto={m.texto}
          lado={m.lado}
          fundo="branco"
          top={850 + i * 330}
          atraso={Math.max(0, Math.round((T[m.id].inicio - inicioBloco) * fps))}
        />
      ))}
    </>
  );
};

const Comenta: React.FC<{ inicioBloco: number }> = ({ inicioBloco }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atraso = Math.round((T["c2"].inicio - inicioBloco) * fps);
  const m = spring({ frame: frame - atraso, fps, config: { damping: 9, stiffness: 170 } });
  const pulso = frame > atraso + 15 ? 1 + Math.sin((frame - atraso) / 5) * 0.04 : 1;
  const balanco = Math.sin(frame / 6) * 10;
  if (frame < atraso) return null;
  return (
    <div style={{ position: "absolute", top: 860, width: "100%", textAlign: "center" }}>
      <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 90, color: C.branco, opacity: Math.min(1, m * 2), letterSpacing: -2 }}>
        COMENTA
      </div>
      <div
        style={{
          display: "inline-block",
          marginTop: 20,
          background: C.branco,
          color: C.vermelho,
          borderRadius: 30,
          padding: "26px 60px",
          fontFamily: FONTE,
          fontWeight: 900,
          fontSize: 150,
          letterSpacing: -4,
          transform: `scale(${m * pulso})`,
          boxShadow: `0 20px 60px #0007, 0 0 0 10px ${C.preto}`,
        }}
      >
        CONNECT
      </div>
      <div style={{ fontFamily: FONTE, fontWeight: 900, fontSize: 64, color: C.branco, marginTop: 40, opacity: Math.min(1, m * 2) }}>
        PRA SABER COMO ↓
      </div>
      <svg viewBox="0 0 24 24" width={170} style={{ marginTop: 40, transform: `translateY(${balanco}px) scale(${m})` }}>
        <path
          d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
          fill={C.preto}
          stroke={C.branco}
          strokeWidth={1.4}
        />
        <circle cx="8" cy="11" r="1.3" fill={C.branco} />
        <circle cx="12" cy="11" r="1.3" fill={C.branco} />
        <circle cx="16" cy="11" r="1.3" fill={C.branco} />
      </svg>
    </div>
  );
};

const VisualView: React.FC<{ v: Visual; fundo: string; inicioBloco: number }> = ({ v, fundo, inicioBloco }) => {
  switch (v.tipo) {
    case "carimbo":
      return <Carimbo texto={v.texto} />;
    case "celular":
      return <Celular coracao={v.coracao} />;
    case "balao":
      return <Balao texto={v.texto} lado={v.lado} fundo={fundo} />;
    case "preco":
      return <Preco valor={v.valor} />;
    case "relogio":
      return <Relogio />;
    case "lista":
      return <Lista itens={v.itens} inicioBloco={inicioBloco} />;
    case "conversa":
      return <Conversa msgs={v.msgs} inicioBloco={inicioBloco} />;
    case "comenta":
      return <Comenta inicioBloco={inicioBloco} />;
  }
};

const secaoEm = (t: number) => SECOES_T.find((s) => t >= s.inicio && t < s.fim) ?? SECOES_T[SECOES_T.length - 1];

// ================= VÍDEO =================
export const Connect01: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{ background: C.preto }}>
      <Audio src={staticFile(AUDIO)} />
      {SECOES_T.map((s, i) => (
        <Sequence key={"s" + i} from={f(s.inicio)} durationInFrames={Math.max(1, f(s.fim) - f(s.inicio))}>
          <Fundo fundo={SECOES[s.s].fundo} etapa={SECOES[s.s].etapa} />
        </Sequence>
      ))}
      {VISUAIS.map((b, i) => {
        const fundo = SECOES[secaoEm(b.inicio + 0.2).s].fundo;
        return (
          <Sequence key={"v" + i} from={f(b.inicio)} durationInFrames={Math.max(1, f(b.fim) - f(b.inicio))}>
            <VisualView v={b.valor} fundo={fundo} inicioBloco={b.inicio} />
          </Sequence>
        );
      })}
      {TITULOS.map((b, i) => {
        if (!b.valor) return null;
        const fundo = SECOES[secaoEm(b.inicio + 0.2).s].fundo;
        return (
          <Sequence key={"t" + i} from={f(b.inicio)} durationInFrames={Math.max(1, f(b.fim) - f(b.inicio))}>
            <Titulo texto={b.valor} fundo={fundo} duracaoVoz={b.vozFim - b.inicio} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
