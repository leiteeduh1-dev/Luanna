import React from "react";
import { AbsoluteFill, Audio, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ator, Chave } from "./Ator";
import { Cenas } from "./Cenas";
import { GRUPOS } from "./legendas";
import { COR, FONTE, q } from "./ui";

/** Duração da narração (s) + respiro no final */
export const DURACAO_SEGUNDOS = 105.25 + 0.75;

/** Quadro do raio: no "cassou" (4,2 s). Mude aqui se trocar a narração. */
export const QUADRO_DO_RAIO = q(4.2);

const CHAO_Y = 1400;

/* ------------------------- Roteiro do Boneco ------------------------- */
const CHAVES: Chave[] = [
  { t: 0.0, dur: 1.3, pose: { x: 540 } },
  { t: 1.4, dur: 0.2, pose: { bd: 150, be: 150, pulo: 30 } }, // "notícia forte"
  { t: 1.75, dur: 0.25, pose: { pulo: 0 } },
  { t: 2.4, dur: 0.3, pose: { bd: 32, be: 32 } },
  { t: 3.0, dur: 0.6, pose: { x: 260, olharX: 12 } }, // vai pra esquerda pra cruzar a tela com o raio
  { t: 3.62, dur: 0.45, pose: { bd: 100 } }, // levanta a mão
  { t: 5.2, dur: 0.4, pose: { bd: 32, olharX: 0 } },
  { t: 7.1, dur: 0.6, pose: { x: 540 } }, // "mas calma"
  { t: 7.3, dur: 0.25, pose: { bd: 70, be: 70, aceno: 10, acenoE: 10 } },
  { t: 8.6, dur: 0.3, pose: { bd: 32, be: 32, aceno: 0, acenoE: 0, nega: 8 } }, // "ainda não saíram"
  { t: 9.9, dur: 0.3, pose: { nega: 0 } },
  { t: 10.44, dur: 0.25, pose: { bd: 150, olharY: -8 } }, // "eu te explico" (aponta pra cima)
  { t: 11.5, dur: 0.3, pose: { bd: 32 } },
  { t: 15.24, dur: 0.25, pose: { be: 140 } }, // aponta pro diploma
  { t: 16.7, dur: 0.3, pose: { be: 32 } },
  { t: 17.0, dur: 0.3, pose: { bd: 130, olharX: 8 } }, // aponta pros nomes
  { t: 19.6, dur: 0.3, pose: { bd: 32, olharX: 0 } },
  { t: 20.12, dur: 0.25, pose: { bd: 120, be: 120 } }, // "o motivo"
  { t: 21.4, dur: 0.3, pose: { bd: 32, be: 32 } },
  { t: 22.32, dur: 0.2, pose: { bd: 140 } },
  { t: 24.6, dur: 0.3, pose: { bd: 32 } },
  { t: 27.5, dur: 0.3, pose: { olharX: -10, olharY: 0 } }, // investigação (desconfiado)
  { t: 28.9, dur: 0.3, pose: { olharX: 10 } },
  { t: 30.3, dur: 0.15, pose: { pulo: 60, bd: 165, be: 165, olharX: 0, olharY: -6 } }, // R$ 50!
  { t: 30.6, dur: 0.25, pose: { pulo: 0 } },
  { t: 31.4, dur: 0.35, pose: { bd: 32, be: 32 } },
  { t: 35.6, dur: 0.4, pose: { cabeca: 12, bd: 12, be: 12, olharY: 10 } }, // inelegíveis (triste)
  { t: 37.9, dur: 0.4, pose: { cabeca: 0, bd: 32, be: 32, olharY: -6 } },
  { t: 40.2, dur: 0.25, pose: { bd: 145 } },
  { t: 41.9, dur: 0.3, pose: { bd: 32 } },
  { t: 44.6, dur: 0.3, pose: { bd: 75, be: 75 } }, // "cada um ainda tem que pagar"
  { t: 46.0, dur: 0.3, pose: { bd: 32, be: 32 } },
  { t: 48.6, dur: 0.15, pose: { pulo: 50, bd: 160, be: 160 } }, // "reais!"
  { t: 48.9, dur: 0.25, pose: { pulo: 0 } },
  { t: 49.64, dur: 0.3, pose: { bd: 105, be: 105, cabeca: -10, olharY: 0 } }, // "por que?" (dá de ombros)
  { t: 52.3, dur: 0.3, pose: { bd: 32, be: 32, cabeca: 0 } },
  { t: 53.24, dur: 0.2, pose: { bd: 150 } },
  { t: 55.0, dur: 0.3, pose: { bd: 32 } },
  { t: 58.0, dur: 0.2, pose: { bd: 170 } }, // "suspende" (mão de pare)
  { t: 59.8, dur: 0.3, pose: { bd: 32 } },
  { t: 61.6, dur: 0.3, pose: { bd: 95, olharX: 10 } }, // aponta pro TRE
  { t: 65.6, dur: 0.3, pose: { bd: 32, olharX: 0 } },
  { t: 68.6, dur: 0.4, pose: { cabeca: 10, bd: 14, be: 14, olharY: 9 } }, // tristeza
  { t: 71.4, dur: 0.4, pose: { cabeca: 0, bd: 32, be: 32, olharY: 0 } },
  { t: 72.6, dur: 0.2, pose: { bd: 155, be: 155, pulo: 25 } }, // "tudo depende do TRE"
  { t: 72.9, dur: 0.2, pose: { pulo: 0 } },
  { t: 73.8, dur: 0.3, pose: { bd: 32, be: 32 } },
  { t: 74.6, dur: 0.3, pose: { be: 120, olharX: -12 } }, // card verde (esquerda)
  { t: 78.6, dur: 0.3, pose: { be: 32 } },
  { t: 79.3, dur: 0.3, pose: { bd: 120, olharX: 12 } }, // card vermelho (direita)
  { t: 84.6, dur: 0.3, pose: { bd: 32, olharX: 0 } },
  { t: 85.6, dur: 0.7, pose: { x: 360 } }, // abre espaço pra urna
  { t: 88.74, dur: 0.3, pose: { bd: 95, olharX: 12 } }, // aponta pra urna
  { t: 91.6, dur: 0.3, pose: { bd: 32 } },
  { t: 94.16, dur: 0.6, pose: { x: 540, olharX: 0 } },
  { t: 96.6, dur: 0.2, pose: { nega: 0 } },
  { t: 100.0, dur: 0.3, pose: { bd: 110, be: 110 } }, // "sigo acompanhando"
  { t: 101.6, dur: 0.3, pose: { bd: 32, be: 32 } },
  { t: 103.66, dur: 0.2, pose: { bd: 150, aceno: 22, pulo: 20 } }, // "segue!" (acena)
  { t: 103.9, dur: 0.2, pose: { pulo: 0 } },
];

/* ------------------------- Efeitos sonoros (s, arquivo, volume) ------------------------- */
const SONS: [number, string, number][] = [
  [0.0, "alerta", 0.45], [0.1, "whoosh", 0.35], [1.16, "pop", 0.35], [2.32, "pop", 0.4],
  [3.0, "whoosh_curto", 0.3], [3.35, "riser", 0.45], [4.2, "raio", 0.75], [4.2, "boom", 0.55], [4.28, "carimbo", 0.5], [5.0, "pop", 0.35],
  [7.1, "whoosh", 0.35], [8.6, "pop", 0.35], [10.44, "whoosh_curto", 0.3],
  [11.3, "whoosh", 0.3], [11.64, "martelo", 0.7], [12.84, "pop", 0.3], [15.24, "whoosh_curto", 0.3], [15.6, "carimbo", 0.55], [16.84, "pop", 0.35], [18.86, "pop", 0.35],
  [20.12, "whoosh", 0.35], [22.32, "pop", 0.4], [23.62, "pop", 0.4], [25.2, "pop", 0.35],
  [27.6, "whoosh_curto", 0.3], [29.95, "tick", 0.3], [30.1, "tick", 0.3], [30.25, "tick", 0.3], [30.38, "kaching", 0.6], [31.34, "pop", 0.25],
  [33.46, "whoosh", 0.3], [35.74, "carimbo", 0.55], [35.74, "boom", 0.3],
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => [36.6 + i * 0.1, "tick", 0.3] as [number, string, number]),
  [38.16, "whoosh_curto", 0.3], [40.24, "pop", 0.4], [41.94, "pop", 0.3],
  [44.68, "whoosh", 0.3], [46.26, "carimbo", 0.5],
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [47.3 + i * 0.14, "tick", 0.25] as [number, string, number]),
  [48.68, "kaching", 0.6],
  [49.64, "erro", 0.35], [50.22, "pop", 0.3], [53.24, "carimbo", 0.5],
  [55.4, "whoosh", 0.3], [56.66, "pop", 0.35], [58.06, "pop", 0.4],
  [60.16, "whoosh", 0.3], [61.74, "whoosh", 0.4], [62.36, "ding", 0.35],
  [66.12, "whoosh_curto", 0.3], [68.26, "pop", 0.3], [70.04, "pop", 0.3],
  [72.62, "boom", 0.35], [72.62, "whoosh", 0.3], [74.58, "whoosh_curto", 0.3], [77.04, "ding", 0.3], [79.28, "whoosh_curto", 0.3], [81.76, "carimbo", 0.4],
  [85.56, "whoosh", 0.3], [86.7, "pop", 0.4], [88.74, "pop", 0.4], [90.74, "whoosh_curto", 0.3], [92.24, "ding", 0.4],
  [94.96, "whoosh", 0.35], [96.6, "ding", 0.3], [98.74, "ding", 0.3],
  [100.08, "whoosh", 0.3], [103.66, "alerta", 0.45], [104.1, "ding", 0.4],
];

/* ------------------------- Câmera: zoom de impacto e tremor ------------------------- */
const IMPACTOS: [number, number][] = [
  // [segundo, força]
  [4.2, 1], [11.64, 0.5], [15.6, 0.4], [22.32, 0.35], [30.38, 0.5], [35.74, 0.5], [48.68, 0.45], [53.24, 0.4], [72.62, 0.5], [88.74, 0.35], [103.66, 0.4],
];
const TREMORES: [number, number, number][] = [
  // [segundo, quadros, intensidade px]
  [4.2, 6, 40], [11.64, 5, 12], [15.6, 4, 10], [35.74, 4, 12], [53.24, 4, 10], [72.62, 4, 10],
];

const useCamera = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let zoom = 1;
  for (const [s, f] of IMPACTOS) {
    const d = frame - q(s);
    if (d >= 0 && d < 30) zoom += 0.07 * f * (1 - spring({ frame: d, fps, config: { damping: 14 } }));
  }
  // leve respiração da câmera pra não ficar parado
  zoom += Math.sin(frame / 90) * 0.006;
  let tx = 0, ty = 0;
  for (const [s, n, i] of TREMORES) {
    const d = frame - q(s);
    if (d >= 0 && d < n) {
      const k = i * (1 - d / n);
      tx += (random(`tx${frame}`) * 2 - 1) * k;
      ty += (random(`ty${frame}`) * 2 - 1) * k;
    }
  }
  return { zoom, tx, ty };
};

/* ------------------------- Fundo ------------------------- */
const CORES_FUNDO: [number, string][] = [
  [0, "#ff3b3b"], [3, "#ffd400"], [7, "#2ecc71"], [11.3, "#4aa3ff"], [20, "#ff3b3b"], [27.5, "#2ecc71"], [33.4, "#ff3b3b"],
  [38, "#4aa3ff"], [44.5, "#ff8a1f"], [49.6, "#ffd400"], [55.3, "#4aa3ff"], [60, "#ffd400"], [66, "#8e7dff"], [71.8, "#ffd400"],
  [85.5, "#2ecc71"], [94.1, "#4aa3ff"], [100, "#ff3b3b"],
];

const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let cor = CORES_FUNDO[0][1];
  for (const [s, c] of CORES_FUNDO) if (t >= s) cor = c;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2a2e38 0%, #3a3f4b 70%)" }}>
      {/* brilho colorido da cena */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 32%, ${cor}40 0%, ${cor}00 55%)` }} />
      {/* listras diagonais em movimento */}
      <div
        style={{
          position: "absolute",
          inset: -200,
          backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.035) 0 40px, rgba(255,255,255,0) 40px 80px)",
          backgroundPosition: `${frame * 1.5}px 0`,
        }}
      />
      {/* chão */}
      <div style={{ position: "absolute", left: -200, right: -200, top: CHAO_Y, bottom: -200, background: "#262a33", borderTop: "6px solid #1a1d24" }} />
    </AbsoluteFill>
  );
};

/* ------------------------- Topo fixo ------------------------- */
const Topo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, height: 12, width: `${(frame / durationInFrames) * 100}%`, background: COR.amarelo }} />
      <div style={{ position: "absolute", left: 60, top: 120, display: "flex", alignItems: "center", gap: 18, fontFamily: FONTE }}>
        <div style={{ fontWeight: 900, fontSize: 34, color: COR.escuro, background: COR.amarelo, padding: "8px 22px", borderRadius: 14, letterSpacing: 1 }}>
          POCONÉ • MT
        </div>
        <div style={{ fontWeight: 800, fontSize: 32, color: "#fff", opacity: 0.85 }}>ENTENDA O CASO</div>
      </div>
    </>
  );
};

/* ------------------------- Legendas (palavra atual em destaque) ------------------------- */
const Legendas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const idx = GRUPOS.findIndex((g, i) => {
    const ini = g[0].s;
    const prox = GRUPOS[i + 1];
    const fim = prox ? Math.min(prox[0].s, g[g.length - 1].e + 0.6) : g[g.length - 1].e + 0.8;
    return t >= ini && t < fim;
  });
  if (idx < 0) return null;
  const g = GRUPOS[idx];
  const ent = spring({ frame: frame - q(g[0].s), fps, config: { damping: 13, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1470,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "4px 30px",
        fontFamily: FONTE,
        fontWeight: 900,
        fontSize: 72,
        textTransform: "uppercase",
        lineHeight: 1.15,
        transform: `scale(${interpolate(ent, [0, 1], [0.75, 1])})`,
        opacity: Math.min(1, ent * 2),
      }}
    >
      {g.map((p, i) => {
        const falando = t >= p.s && t < (g[i + 1]?.s ?? p.e + 0.3);
        const ja = t >= p.s;
        return (
          <span
            key={i}
            style={{
              color: falando ? COR.amarelo : "#fff",
              opacity: ja ? 1 : 0.55,
              WebkitTextStroke: `12px ${COR.escuro}`,
              paintOrder: "stroke fill",
              transform: `scale(${falando ? 1.1 : 1})`,
              display: "inline-block",
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------- Composição ------------------------- */
export const PoconeVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { zoom, tx, ty } = useCamera();
  const flash = frame >= QUADRO_DO_RAIO && frame < QUADRO_DO_RAIO + 2;
  const camera: React.CSSProperties = { transform: `translate(${tx}px, ${ty}px) scale(${zoom})`, transformOrigin: "50% 45%" };
  const raios = [QUADRO_DO_RAIO / 30];

  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2e38" }}>
      <AbsoluteFill style={camera}>
        <Fundo />
        <Cenas />
        <Ator chaves={CHAVES} inicial={{ x: -220 }} chaoY={CHAO_Y} raios={raios} />
      </AbsoluteFill>

      {flash && <AbsoluteFill style={{ backgroundColor: "#fff", opacity: 0.9 }} />}

      <AbsoluteFill style={camera}>
        <Ator chaves={CHAVES} inicial={{ x: -220 }} chaoY={CHAO_Y} raios={raios} camada="raio" />
      </AbsoluteFill>

      <Topo />
      <Legendas />

      {/* Áudio */}
      <Audio src={staticFile("audio/narracao.mp3")} />
      <Audio src={staticFile("sfx/trilha.wav")} volume={0.09} />
      {SONS.map(([s, nome, vol], i) => (
        <Sequence key={i} from={q(s)} layout="none">
          <Audio src={staticFile(`sfx/${nome}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
