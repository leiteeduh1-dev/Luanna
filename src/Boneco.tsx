import React from "react";

/**
 * Boneco — stick figure cabeçudo.
 *
 * Sistema de coordenadas (viewBox 0 0 400 800):
 *   - pescoço   (200, 330)
 *   - ombros    (200, 380)
 *   - quadril   (200, 560)
 *
 * Cada parte é um <g> separado com pivô na articulação, então basta
 * passar um ângulo (graus) pra girar a parte em volta do ponto certo.
 */

export type BonecoProps = {
  height?: number;
  /** cor do corpo e dos olhos */
  cor?: string;
  /** espessura das linhas do corpo (unidades do viewBox) */
  espessura?: number;
  /** rotação da cabeça (pivô no pescoço) */
  cabeca?: number;
  /** rotação de cada membro (pivô no ombro / quadril) */
  bracoEsquerdo?: number;
  bracoDireito?: number;
  pernaEsquerda?: number;
  pernaDireita?: number;
  /** 0 = olhos abertos, 1 = fechados (piscada) */
  piscar?: number;
  /** deslocamento dos olhos (pra onde ele olha), em unidades do viewBox */
  olharX?: number;
  olharY?: number;
  style?: React.CSSProperties;
};

// Articulações (pivôs)
export const PESCOCO = { x: 200, y: 330 };
export const OMBRO = { x: 200, y: 380 };
export const QUADRIL = { x: 200, y: 560 };

const RAIO_CABECA = 150;
const CENTRO_CABECA = { x: 200, y: PESCOCO.y - RAIO_CABECA + 10 };

export const Boneco: React.FC<BonecoProps> = ({
  height = 800,
  cor = "#000",
  espessura = 10,
  cabeca = 0,
  bracoEsquerdo = 0,
  bracoDireito = 0,
  pernaEsquerda = 0,
  pernaDireita = 0,
  piscar = 0,
  olharX = 0,
  olharY = 0,
  style,
}) => {
  const linha = {
    stroke: cor,
    strokeWidth: espessura,
    strokeLinecap: "round" as const,
    fill: "none",
  };

  return (
    <svg
      viewBox="0 0 400 800"
      height={height}
      width={height / 2}
      style={{ overflow: "visible", ...style }}
    >
      {/* Tronco */}
      <g id="tronco">
        <line x1={PESCOCO.x} y1={PESCOCO.y} x2={QUADRIL.x} y2={QUADRIL.y} {...linha} />
      </g>

      {/* Braço esquerdo (lado esquerdo da tela) */}
      <g id="braco-esquerdo" transform={`rotate(${bracoEsquerdo} ${OMBRO.x} ${OMBRO.y})`}>
        <line x1={OMBRO.x} y1={OMBRO.y} x2={OMBRO.x - 95} y2={OMBRO.y + 150} {...linha} />
      </g>

      {/* Braço direito */}
      <g id="braco-direito" transform={`rotate(${bracoDireito} ${OMBRO.x} ${OMBRO.y})`}>
        <line x1={OMBRO.x} y1={OMBRO.y} x2={OMBRO.x + 95} y2={OMBRO.y + 150} {...linha} />
      </g>

      {/* Perna esquerda */}
      <g id="perna-esquerda" transform={`rotate(${pernaEsquerda} ${QUADRIL.x} ${QUADRIL.y})`}>
        <line x1={QUADRIL.x} y1={QUADRIL.y} x2={QUADRIL.x - 70} y2={QUADRIL.y + 200} {...linha} />
      </g>

      {/* Perna direita */}
      <g id="perna-direita" transform={`rotate(${pernaDireita} ${QUADRIL.x} ${QUADRIL.y})`}>
        <line x1={QUADRIL.x} y1={QUADRIL.y} x2={QUADRIL.x + 70} y2={QUADRIL.y + 200} {...linha} />
      </g>

      {/* Cabeça (por cima do pescoço) */}
      <g id="cabeca" transform={`rotate(${cabeca} ${PESCOCO.x} ${PESCOCO.y})`}>
        <circle
          cx={CENTRO_CABECA.x}
          cy={CENTRO_CABECA.y}
          r={RAIO_CABECA}
          fill="#fff"
          stroke="#000"
          strokeWidth={4}
        />
        <ellipse cx={CENTRO_CABECA.x - 45 + olharX} cy={CENTRO_CABECA.y + 5 + olharY} rx={11} ry={11 * (1 - 0.85 * piscar)} fill={cor} />
        <ellipse cx={CENTRO_CABECA.x + 45 + olharX} cy={CENTRO_CABECA.y + 5 + olharY} rx={11} ry={11 * (1 - 0.85 * piscar)} fill={cor} />
      </g>
    </svg>
  );
};
