import React from "react";
import { Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco, OMBRO } from "../Boneco";
import { q } from "./ui";

/**
 * Pose do Boneco em termos "humanos":
 *  - x: centro do boneco na tela (px)      - pulo: altura do pulo (px)
 *  - bd/be: abertura do braço direito/esquerdo em graus (0 = caído, 90 = na horizontal, 180 = pra cima)
 *  - pd/pe: abertura das pernas (graus)    - cabeca: inclinação da cabeça (graus)
 *  - aceno/acenoE: amplitude de balanço do braço direito/esquerdo (graus)
 *  - nega: amplitude de "balançar a cabeça"  - olharX/olharY: pra onde os olhos olham
 */
export type Pose = {
  x: number; pulo: number;
  bd: number; be: number; pd: number; pe: number;
  cabeca: number; aceno: number; acenoE: number; nega: number;
  olharX: number; olharY: number;
};

/** Mudança de pose: começa em `t` (segundos) e leva `dur` segundos. */
export type Chave = { t: number; dur?: number; pose: Partial<Pose> };

export const POSE_BASE: Pose = {
  x: 540, pulo: 0, bd: 32, be: 32, pd: 19, pe: 19, cabeca: 0, aceno: 0, acenoE: 0, nega: 0, olharX: 0, olharY: 0,
};

const REPOUSO_BRACO = (Math.atan2(95, 150) * 180) / Math.PI; // ≈ 32,3°
const REPOUSO_PERNA = (Math.atan2(70, 200) * 180) / Math.PI; // ≈ 19,3°
const CAMPOS = Object.keys(POSE_BASE) as (keyof Pose)[];

const lerpPose = (a: Pose, b: Pose, k: number): Pose => {
  const r = { ...a };
  for (const c of CAMPOS) r[c] = a[c] + (b[c] - a[c]) * k;
  return r;
};

export const poseNo = (frame: number, inicial: Pose, chaves: Chave[]): Pose => {
  let atual = inicial;
  for (const ch of chaves) {
    const f0 = q(ch.t);
    if (frame < f0) break;
    const dur = Math.max(1, q(ch.dur ?? 0.25));
    const k = interpolate(frame, [f0, f0 + dur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    atual = lerpPose(atual, { ...atual, ...ch.pose }, k);
  }
  return atual;
};

type Props = {
  chaves: Chave[];
  inicial?: Partial<Pose>;
  altura?: number;
  chaoY?: number;
  /** segundos em que ele solta um raio pela mão direita */
  raios?: number[];
  /** "corpo" desenha o boneco; "raio" desenha só o raio (pra ficar por cima do flash) */
  camada?: "corpo" | "raio";
};

const caminhoRaio = (x1: number, y1: number, x2: number, y2: number, semente: number, segmentos = 14, amplitude = 50) => {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const amp = Math.min(amplitude, len * 0.06);
  const segs = Math.max(3, Math.min(segmentos, Math.round(len / 45)));
  const pts = [`${x1},${y1}`];
  for (let i = 1; i < segs; i++) {
    const t = i / segs, d = (random(`r-${semente}-${i}`) * 2 - 1) * amp;
    pts.push(`${x1 + dx * t + nx * d},${y1 + dy * t + ny * d}`);
  }
  pts.push(`${x2},${y2}`);
  return pts.join(" ");
};

export const Ator: React.FC<Props> = ({ chaves, inicial = {}, altura = 580, chaoY = 1400, raios = [], camada = "corpo" }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const ini = { ...POSE_BASE, ...inicial };
  const p = poseNo(frame, ini, chaves);
  const pAnt = poseNo(frame - 1, ini, chaves);

  const esc = altura / 800;
  const larg = altura / 2;
  const pesNoSvg = 765 * esc;

  // Caminhada automática quando o x muda
  const vx = p.x - pAnt.x;
  const forca = Math.min(1, Math.abs(vx) / 5);
  const fase = p.x / 38;
  const passo = Math.sin(fase) * forca;
  const quique = Math.abs(Math.cos(fase)) * 10 * forca;

  // Vida: respiração e piscadas
  const resp = Math.sin((frame / (3.2 * fps)) * Math.PI * 2) * 0.5 + 0.5;
  const ciclo = frame % 101;
  const piscar = ciclo < 4 ? [0.6, 1, 1, 0.5][ciclo] : 0;

  const t = frame / fps;
  const aceno = Math.sin(t * Math.PI * 2 * 2.2) * p.aceno;
  const acenoE = Math.sin(t * Math.PI * 2 * 2.2 + Math.PI) * p.acenoE;
  const nega = Math.sin(t * Math.PI * 2 * 2.5) * p.nega;

  const aberturaD = p.bd + aceno;
  const aberturaE = p.be + acenoE;

  const rotBD = -(aberturaD - REPOUSO_BRACO) - passo * 18;
  const rotBE = aberturaE - REPOUSO_BRACO - passo * 18;
  const rotPD = -(p.pd - REPOUSO_PERNA) + passo * 16;
  const rotPE = p.pe - REPOUSO_PERNA + passo * 16;

  const esquerda = p.x - larg / 2;
  const topo = chaoY - pesNoSvg - quique - p.pulo;

  if (camada === "raio") {
    const ativo = raios.find((s) => frame >= q(s) && frame < q(s) + 14);
    if (ativo === undefined) return null;
    const f0 = q(ativo);
    const ang = ((180 - aberturaD) * Math.PI) / 180; // 0 = pra baixo; mede a partir da vertical
    const ombroX = esquerda + OMBRO.x * esc;
    const ombroY = topo + OMBRO.y * esc;
    const compr = Math.hypot(95, 150) * esc;
    const dirX = Math.sin((aberturaD * Math.PI) / 180);
    const dirY = -Math.cos(ang);
    const maoX = ombroX + dirX * compr;
    const maoY = ombroY + dirY * compr;
    const alcance = interpolate(frame, [f0, f0 + 2], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const op = interpolate(frame, [f0 + 9, f0 + 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const dist = (width + 150 - maoX) / Math.max(0.2, dirX);
    const px = maoX + dirX * dist * alcance;
    const py = maoY + dirY * dist * alcance;
    const sem = Math.floor(frame / 2);
    const corpo = caminhoRaio(maoX, maoY, px, py, sem);
    const galho = caminhoRaio(maoX + (px - maoX) * 0.45, maoY + (py - maoY) * 0.45, maoX + (px - maoX) * 0.75, maoY + (py - maoY) * 0.75 + 120, sem + 99, 6, 28);
    return (
      <svg width={width} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <filter id="brilhoRaio" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <radialGradient id="luzMaoRaio">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="35%" stopColor="#ffd400" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#ffd400" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={maoX} cy={maoY} r={90} fill="url(#luzMaoRaio)" opacity={op} />
        <g opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={corpo} stroke="#ffd400" strokeWidth={80} opacity={0.7} filter="url(#brilhoRaio)" />
          <polyline points={galho} stroke="#ffd400" strokeWidth={34} opacity={0.6} filter="url(#brilhoRaio)" />
          <polyline points={corpo} stroke="#ffd400" strokeWidth={24} />
          <polyline points={galho} stroke="#ffd400" strokeWidth={12} />
          <polyline points={corpo} stroke="#fffbe0" strokeWidth={9} />
        </g>
      </svg>
    );
  }

  // brilho na mão carregando antes do raio
  const carga = raios.reduce((m, s) => Math.max(m, interpolate(frame, [q(s) - 10, q(s)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (frame < q(s) ? 1 : 0)), 0);

  return (
    <>
      {/* sombra (encolhe quando pula) */}
      <div
        style={{
          position: "absolute",
          left: p.x - 100,
          top: chaoY - 12,
          width: 200,
          height: 24,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.35)",
          transform: `scale(${1 - Math.min(0.5, (p.pulo + quique) / 200)})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: esquerda,
          top: topo,
          transformOrigin: `50% ${pesNoSvg}px`,
          transform: `scaleY(${1 + resp * 0.012})`,
        }}
      >
        <Boneco
          height={altura}
          cabeca={p.cabeca + nega}
          bracoDireito={rotBD}
          bracoEsquerdo={rotBE}
          pernaDireita={rotPD}
          pernaEsquerda={rotPE}
          piscar={piscar}
          olharX={p.olharX}
          olharY={p.olharY}
        />
      </div>
      {carga > 0 && (() => {
        const ombroX = esquerda + OMBRO.x * esc;
        const ombroY = topo + OMBRO.y * esc;
        const compr = Math.hypot(95, 150) * esc;
        const a = (aberturaD * Math.PI) / 180;
        const mx = ombroX + Math.sin(a) * compr;
        const my = ombroY + Math.cos(a) * compr;
        return (
          <div
            style={{
              position: "absolute",
              left: mx - 60,
              top: my - 60,
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: "radial-gradient(circle, #fff 0%, #ffd400cc 30%, #ffd40000 70%)",
              opacity: carga,
              transform: `scale(${0.4 + carga * 0.8})`,
            }}
          />
        );
      })()}
    </>
  );
};
