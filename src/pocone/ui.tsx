import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Montserrat embutida no projeto (public/fonts, licença OFL) — funciona offline
export const FONTE = "Montserrat";
for (const peso of ["600", "800", "900"]) {
  loadFont({ family: FONTE, url: staticFile(`fonts/montserrat-latin-${peso}-normal.woff2`), weight: peso });
}

export const FPS = 30;
/** segundos → quadro */
export const q = (s: number) => Math.round(s * FPS);

export const COR = {
  amarelo: "#ffd400",
  vermelho: "#ff3b3b",
  verde: "#2ecc71",
  laranja: "#ff8a1f",
  branco: "#ffffff",
  escuro: "#1b1e25",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Anim = "pop" | "esq" | "dir" | "cima" | "baixo" | "carimbo" | "fade";

/**
 * Mostra o conteúdo entre `de` e `ate` (segundos) com animação de entrada e saída.
 * x/y são a posição na tela; com `centro` o x é o centro do elemento.
 */
export const Surge: React.FC<{
  de: number;
  ate: number;
  x?: number;
  y: number;
  w?: number;
  centro?: boolean;
  anim?: Anim;
  rot?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ de, ate, x = 540, y, w, centro = true, anim = "pop", rot = 0, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = q(de);
  const f1 = q(ate);
  if (frame < f0 || frame >= f1) return null;

  const ent = spring({ frame: frame - f0, fps, config: anim === "carimbo" ? { damping: 12, stiffness: 260 } : { damping: 14, stiffness: 180 } });
  const sai = interpolate(frame, [f1 - 7, f1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });

  let tx = 0, ty = 0, sc = 1, op = 1, r = rot;
  switch (anim) {
    case "pop": sc = interpolate(ent, [0, 1], [0.3, 1]); op = Math.min(1, ent * 3); break;
    case "esq": tx = interpolate(ent, [0, 1], [-900, 0]); break;
    case "dir": tx = interpolate(ent, [0, 1], [900, 0]); break;
    case "cima": ty = interpolate(ent, [0, 1], [-500, 0]); break;
    case "baixo": ty = interpolate(ent, [0, 1], [300, 0]); op = Math.min(1, ent * 2); break;
    case "carimbo": sc = interpolate(ent, [0, 1], [2.6, 1]); op = Math.min(1, ent * 4); r = rot + interpolate(ent, [0, 1], [-10, 0]); break;
    case "fade": op = ent; break;
  }
  // saída: encolhe e some
  sc *= 1 - sai * 0.25;
  op *= 1 - sai;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        transform: `translate(${centro ? "-50%" : "0"}, 0) translate(${tx}px, ${ty}px) scale(${sc}) rotate(${r}deg)`,
        transformOrigin: centro ? "50% 50%" : "0% 50%",
        opacity: op,
        fontFamily: FONTE,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Texto grande com contorno escuro (legível sobre qualquer fundo) */
export const Titulo: React.FC<{ tam?: number; cor?: string; children: React.ReactNode; peso?: number; style?: React.CSSProperties }> = ({
  tam = 90,
  cor = COR.branco,
  peso = 900,
  children,
  style,
}) => (
  <div
    style={{
      fontSize: tam,
      fontWeight: peso,
      color: cor,
      lineHeight: 1.05,
      textAlign: "center",
      textTransform: "uppercase",
      letterSpacing: -1,
      WebkitTextStroke: `${Math.max(6, tam / 9)}px ${COR.escuro}`,
      paintOrder: "stroke fill",
      textShadow: "0 8px 0 rgba(0,0,0,0.35)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Chip: React.FC<{ fundo?: string; cor?: string; tam?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  fundo = COR.amarelo,
  cor = COR.escuro,
  tam = 54,
  children,
  style,
}) => (
  <div
    style={{
      background: fundo,
      color: cor,
      fontSize: tam,
      fontWeight: 900,
      padding: `${tam * 0.3}px ${tam * 0.6}px`,
      borderRadius: tam * 0.45,
      border: `6px solid ${COR.escuro}`,
      boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
      textTransform: "uppercase",
      textAlign: "center",
      lineHeight: 1.1,
      whiteSpace: "nowrap",
      display: "inline-flex",
      alignItems: "center",
      gap: tam * 0.35,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Carimbo: React.FC<{ cor?: string; tam?: number; children: React.ReactNode }> = ({ cor = COR.vermelho, tam = 130, children }) => (
  <div
    style={{
      color: cor,
      fontSize: tam,
      fontWeight: 900,
      border: `${tam * 0.09}px solid ${cor}`,
      borderRadius: tam * 0.18,
      padding: `${tam * 0.05}px ${tam * 0.25}px`,
      textTransform: "uppercase",
      letterSpacing: 2,
      background: "rgba(20,22,28,0.55)",
      boxShadow: `0 0 40px ${cor}66`,
      whiteSpace: "nowrap",
      lineHeight: 1.1,
    }}
  >
    {children}
  </div>
);

/** Número que conta de `de` até `para` entre os segundos `ini` e `fim` */
export const Contador: React.FC<{ ini: number; fim: number; de?: number; para: number; prefixo?: string; sufixo?: string }> = ({
  ini,
  fim,
  de = 0,
  para,
  prefixo = "",
  sufixo = "",
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [q(ini), q(fim)], [de, para], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      {prefixo}
      {Math.round(v).toLocaleString("pt-BR")}
      {sufixo}
    </>
  );
};

/* ------------------------------ Ícones (SVG) ------------------------------ */
const T = { stroke: COR.escuro, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const IconeMartelo: React.FC<{ tam?: number; giro?: number }> = ({ tam = 200, giro = 0 }) => (
  <svg width={tam} height={tam} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
    <rect x={20} y={168} width={120} height={20} rx={6} fill="#8b5a2b" {...T} />
    <g transform={`rotate(${giro} 150 150)`}>
      <rect x={70} y={70} width={110} height={18} rx={8} fill="#a0692f" {...T} transform="rotate(-40 125 79)" />
      <rect x={20} y={30} width={90} height={50} rx={10} fill="#c98a45" {...T} transform="rotate(-40 65 55)" />
    </g>
  </svg>
);

export const IconeUrna: React.FC<{ tam?: number }> = ({ tam = 200 }) => (
  <svg width={tam} height={tam} viewBox="0 0 200 200">
    <path d="M30 80 L170 80 L160 190 L40 190 Z" fill="#e9eef5" {...T} />
    <rect x={20} y={60} width={160} height={28} rx={6} fill="#cfd8e3" {...T} />
    <rect x={70} y={68} width={60} height={10} rx={4} fill={COR.escuro} />
    <path d="M75 130 l18 18 l35 -38" fill="none" stroke={COR.verde} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconeNota: React.FC<{ tam?: number }> = ({ tam = 160 }) => (
  <svg width={tam} height={tam * 0.5} viewBox="0 0 200 100">
    <rect x={4} y={4} width={192} height={92} rx={10} fill="#3ccf7a" {...T} strokeWidth={6} />
    <circle cx={100} cy={50} r={26} fill="#2aa45f" stroke={COR.escuro} strokeWidth={5} />
    <text x={100} y={62} textAnchor="middle" fontSize={34} fontWeight={900} fontFamily={FONTE} fill={COR.escuro}>
      $
    </text>
  </svg>
);

export const IconePredio: React.FC<{ tam?: number; cor?: string }> = ({ tam = 200, cor = "#e9eef5" }) => (
  <svg width={tam} height={tam} viewBox="0 0 200 200">
    <path d="M100 15 L185 60 L15 60 Z" fill={cor} {...T} />
    {[40, 80, 120, 160].map((x) => (
      <rect key={x} x={x - 10} y={70} width={20} height={90} fill={cor} {...T} strokeWidth={6} />
    ))}
    <rect x={10} y={160} width={180} height={26} rx={4} fill={cor} {...T} />
  </svg>
);

export const IconePausa: React.FC<{ tam?: number }> = ({ tam = 150 }) => (
  <svg width={tam} height={tam} viewBox="0 0 200 200">
    <circle cx={100} cy={100} r={90} fill={COR.amarelo} {...T} />
    <rect x={62} y={55} width={26} height={90} rx={6} fill={COR.escuro} />
    <rect x={112} y={55} width={26} height={90} rx={6} fill={COR.escuro} />
  </svg>
);

export const IconeCalendario: React.FC<{ tam?: number }> = ({ tam = 150 }) => (
  <svg width={tam} height={tam} viewBox="0 0 200 200">
    <rect x={20} y={35} width={160} height={150} rx={16} fill="#fff" {...T} />
    <rect x={20} y={35} width={160} height={45} rx={16} fill={COR.vermelho} {...T} />
    <line x1={60} y1={20} x2={60} y2={50} {...T} strokeWidth={12} />
    <line x1={140} y1={20} x2={140} y2={50} {...T} strokeWidth={12} />
    <path d="M60 115 l80 50 M140 115 l-80 50" stroke={COR.vermelho} strokeWidth={14} strokeLinecap="round" />
  </svg>
);

export const IconeDiploma: React.FC<{ tam?: number; rasgado?: number }> = ({ tam = 220, rasgado = 0 }) => (
  <svg width={tam} height={tam * 1.2} viewBox="0 0 200 240" style={{ overflow: "visible" }}>
    <rect x={20} y={10} width={160} height={210} rx={10} fill="#fff8e6" {...T} />
    {[50, 75, 100, 125].map((y) => (
      <line key={y} x1={45} y1={y} x2={155} y2={y} stroke="#b9ad8f" strokeWidth={7} strokeLinecap="round" />
    ))}
    <circle cx={140} cy={180} r={22} fill={COR.amarelo} {...T} strokeWidth={6} />
    {rasgado > 0 && (
      <g opacity={rasgado} transform={`scale(${1 + (1 - rasgado) * 1.5})`} style={{ transformOrigin: "100px 120px" }}>
        <path d="M30 30 L170 210 M170 30 L30 210" stroke={COR.vermelho} strokeWidth={22} strokeLinecap="round" />
      </g>
    )}
  </svg>
);

export const IconeCheck: React.FC<{ tam?: number }> = ({ tam = 70 }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={44} fill={COR.verde} {...T} strokeWidth={6} />
    <path d="M28 52 l15 15 l30 -32" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconePin: React.FC<{ tam?: number }> = ({ tam = 110 }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100">
    <path d="M50 95 C50 95 15 58 15 38 A35 35 0 0 1 85 38 C85 58 50 95 50 95 Z" fill={COR.vermelho} {...T} strokeWidth={6} />
    <circle cx={50} cy={38} r={13} fill="#fff" stroke={COR.escuro} strokeWidth={5} />
  </svg>
);

export const IconeSino: React.FC<{ tam?: number; giro?: number }> = ({ tam = 80, giro = 0 }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
    <g transform={`rotate(${giro} 50 10)`}>
      <path d="M50 12 C28 12 24 35 24 52 L16 72 L84 72 L76 52 C76 35 72 12 50 12 Z" fill={COR.amarelo} {...T} strokeWidth={6} />
      <circle cx={50} cy={80} r={9} fill={COR.amarelo} stroke={COR.escuro} strokeWidth={5} />
    </g>
  </svg>
);
