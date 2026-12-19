import React from "react";
import { Img, staticFile } from "remotion";

/**
 * Caneca 3D (cilindro) com a arte 21 × 9,5 cm enrolada em volta.
 *
 * A arte é fatiada em tiras verticais; cada tira mostra o pedaço da arte que cai
 * naquele ângulo do cilindro (comprimido nas bordas), então girar a caneca é só
 * mudar `giro`. A alça fica na emenda da arte e gira junto.
 *
 * Coordenadas locais da caixa (LARGURA_CAIXA × ALTURA_CAIXA):
 *   centro do corpo em x = CX; boca em y = TOPO; fundo em y = FUNDO (+ curva da elipse).
 */

export const LARGURA = 320; // diâmetro do corpo na tela
export const ALTURA_CORPO = 400;
const R = LARGURA / 2;
const ELIPSE = 24; // achatamento da boca/fundo (perspectiva vista de cima)
export const LARGURA_CAIXA = 640;
export const CX = LARGURA_CAIXA / 2;
export const TOPO = 60;
export const FUNDO = TOPO + ALTURA_CORPO;
export const ALTURA_CAIXA = FUNDO + ELIPSE + 10;
/** ponto mais baixo da caneca (apoia no chão) */
export const BASE = FUNDO + ELIPSE;

// Arte: 21 cm de largura numa caneca de 8,2 cm de diâmetro → cobre ~81% da volta.
const FRACAO_ARTE = 21 / (Math.PI * 8.2);
const PROPORCAO_ARTE = 2480 / 1122;
const ALTURA_ARTE = (FRACAO_ARTE * Math.PI * LARGURA) / PROPORCAO_ARTE;
const TOPO_ARTE = TOPO + (ALTURA_CORPO - ALTURA_ARTE) / 2;

const TIRAS = 120;
const CONTORNO = "#1d2027";

export type CanecaProps = {
  /** ângulo da alça em graus: 90 = alça à direita, 0 = alça de frente, 180 = atrás */
  giro: number;
  /** imagem da arte (pasta public/) */
  arte?: string;
  /** 0 = caneca branca, 1 = arte toda impressa */
  impressao?: number;
  /** de onde a impressão se espalha (coordenadas locais da caixa) */
  origemImpressao?: { x: number; y: number };
};

const corpoPath = `M ${CX - R} ${TOPO} L ${CX - R} ${FUNDO} A ${R} ${ELIPSE} 0 0 0 ${CX + R} ${FUNDO} L ${CX + R} ${TOPO} A ${R} ${ELIPSE} 0 0 0 ${CX - R} ${TOPO} Z`;

/** Alça de perfil (apontando pra direita a partir de x = 0) */
const alcaPath = `M 0 ${TOPO + 75} C 120 ${TOPO + 45}, 150 ${TOPO + 300}, 0 ${TOPO + 315}`;

const Alca: React.FC<{ anguloRad: number }> = ({ anguloRad }) => {
  const x = CX + R * Math.sin(anguloRad);
  const escala = Math.sin(anguloRad);
  return (
    <svg width={LARGURA_CAIXA} height={ALTURA_CAIXA} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${x} 0) scale(${escala === 0 ? 0.001 : escala} 1)`}>
        <path d={alcaPath} stroke={CONTORNO} strokeWidth={46} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={alcaPath} stroke="#fff" strokeWidth={34} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={alcaPath} stroke="#c9ced8" strokeWidth={10} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.6} transform="translate(6 4)" />
      </g>
    </svg>
  );
};

export const Caneca: React.FC<CanecaProps> = ({
  giro,
  arte = "caneca_irmao.png",
  impressao = 1,
  origemImpressao = { x: CX, y: (TOPO + FUNDO) / 2 },
}) => {
  const alca = (giro * Math.PI) / 180;
  const alcaNaFrente = Math.cos(alca) > 0;
  const lacuna = 1 - FRACAO_ARTE;
  const src = staticFile(arte);

  const tiras: React.ReactNode[] = [];
  if (impressao > 0) {
    for (let i = 0; i < TIRAS; i++) {
      const s0 = -1 + (2 * i) / TIRAS;
      const s1 = -1 + (2 * (i + 1)) / TIRAS;
      const v0 = Math.asin(s0);
      const v1 = Math.asin(s1);
      const vm = (v0 + v1) / 2;
      // posição na volta da caneca, a partir da alça (0..1)
      let t0 = (v0 - alca) / (2 * Math.PI);
      t0 -= Math.floor(t0);
      const dt = (v1 - v0) / (2 * Math.PI);
      // posição na arte (0..1): a arte começa depois de meia lacuna
      const u0 = (t0 - lacuna / 2) / FRACAO_ARTE;
      const du = dt / FRACAO_ARTE;
      if (u0 > 1 || u0 + du < 0) continue; // tira toda na lacuna da alça
      const larguraTira = (s1 - s0) * R;
      const larguraArteTela = larguraTira / du;
      tiras.push(
        <div
          key={i}
          style={{
            position: "absolute",
            left: CX + s0 * R,
            top: TOPO_ARTE + ELIPSE * Math.cos(vm),
            width: larguraTira + 0.6, // sobreposição mínima, sem fresta entre tiras
            height: ALTURA_ARTE,
            overflow: "hidden",
          }}
        >
          <Img
            src={src}
            style={{ position: "absolute", left: -u0 * larguraArteTela, top: 0, width: larguraArteTela, height: ALTURA_ARTE, maxWidth: "none" }}
          />
        </div>,
      );
    }
  }

  const raioRevelacao = impressao * 520;

  return (
    <div style={{ position: "relative", width: LARGURA_CAIXA, height: ALTURA_CAIXA }}>
      {!alcaNaFrente && <Alca anguloRad={alca} />}

      {/* Corpo branco */}
      <svg width={LARGURA_CAIXA} height={ALTURA_CAIXA} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={corpoPath} fill="#fff" />
      </svg>

      {/* Arte enrolada, recortada no corpo e revelada em círculo a partir do impacto */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `path('${corpoPath}')`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `circle(${raioRevelacao}px at ${origemImpressao.x}px ${origemImpressao.y}px)`,
          }}
        >
          {tiras}
        </div>
      </div>

      {/* Sombreado cilíndrico + contorno + boca */}
      <svg width={LARGURA_CAIXA} height={ALTURA_CAIXA} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="volume" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#0b1020" stopOpacity={0.45} />
            <stop offset="14%" stopColor="#0b1020" stopOpacity={0.1} />
            <stop offset="30%" stopColor="#fff" stopOpacity={0.45} />
            <stop offset="40%" stopColor="#fff" stopOpacity={0} />
            <stop offset="75%" stopColor="#0b1020" stopOpacity={0.08} />
            <stop offset="100%" stopColor="#0b1020" stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id="dentro" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#9aa1ad" />
            <stop offset="100%" stopColor="#e8ebf0" />
          </linearGradient>
        </defs>
        <path d={corpoPath} fill="url(#volume)" />
        <path d={corpoPath} fill="none" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
        {/* boca */}
        <ellipse cx={CX} cy={TOPO} rx={R} ry={ELIPSE} fill="url(#dentro)" stroke={CONTORNO} strokeWidth={6} />
        <ellipse cx={CX} cy={TOPO + 3} rx={R - 14} ry={ELIPSE - 7} fill="none" stroke="#fff" strokeWidth={3} opacity={0.7} />
      </svg>

      {alcaNaFrente && <Alca anguloRad={alca} />}
    </div>
  );
};
