import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco, OMBRO } from "./Boneco";

/** Quadro em que o raio sai da mão (30 fps → 120 = 4 s). Mude aqui pra sincronizar com a narração. */
export const QUADRO_DO_RAIO = 120;

// Medidas da cena
const ALTURA_BONECO = 900; // px na tela
const ESCALA = ALTURA_BONECO / 800; // viewBox do Boneco tem 800 de altura
const LARGURA_BONECO = ALTURA_BONECO / 2;
const PES_NO_SVG = 765 * ESCALA; // ponta dos pés (linha termina em y=760 + metade da espessura)
const CHAO_Y = 1500; // altura do chão na tela
const COR_FUNDO = "#3a3f4b";

// Tempo
const FIM_ENTRADA = 90; // 3 s andando, depois para

// Poder
const SUBIR_MAO = 12; // quadros pra levantar a mão antes do raio
const DURACAO_RAIO = 14; // quadros com o raio na tela
const BAIXAR_MAO = 15; // quadros pra baixar a mão depois do raio
const QUADROS_TREMOR = 6;
const QUADROS_FLASH = 2;
const COR_RAIO = "#ffd400";

// Braço direito em repouso aponta para (95, 150) a partir do ombro
const COMPRIMENTO_BRACO = Math.hypot(95, 150) * ESCALA;
const ANGULO_REPOUSO = (Math.atan2(150, 95) * 180) / Math.PI; // ≈ 57,7° abaixo da horizontal
const ANGULO_MIRA = -12; // mão apontando um pouco acima da horizontal
const GIRO_LEVANTADO = ANGULO_MIRA - ANGULO_REPOUSO;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Caminho em zigue-zague de (x1,y1) até (x2,y2); muda de forma a cada `semente`. */
export const caminhoRaio = (x1: number, y1: number, x2: number, y2: number, semente: number, segmentos = 14, amplitude = 55) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len; // normal
  const ny = dx / len;
  const amp = Math.min(amplitude, len * 0.06); // zigue-zague proporcional ao tamanho (raio curto não embola)
  const segs = Math.max(3, Math.min(segmentos, Math.round(len / 45)));
  const pts: string[] = [`${x1},${y1}`];
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const desvio = (random(`raio-${semente}-${i}`) * 2 - 1) * amp;
    pts.push(`${x1 + dx * t + nx * desvio},${y1 + dy * t + ny * desvio}`);
  }
  pts.push(`${x2},${y2}`);
  return pts.join(" ");
};

export const Teste: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, fps } = useVideoConfig();

  // --- Entrada: anda da esquerda (fora da tela) até o meio, desacelerando no fim
  const centroX = interpolate(frame, [0, FIM_ENTRADA], [-LARGURA_BONECO, width / 2], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });

  // Passada ligada à distância percorrida (o pé não "patina") e que some ao parar
  const passo = (centroX + LARGURA_BONECO) / 55;
  const forcaPasso = interpolate(frame, [FIM_ENTRADA - 25, FIM_ENTRADA], [1, 0], clamp);
  // Braços e pernas giram no MESMO sentido (passada, não polichinelo); braços opostos às pernas.
  // Amplitudes limitadas pra braço não encostar no tronco (repouso a 32°) nem perna cruzar (repouso a 19°).
  const balanco = Math.sin(passo) * forcaPasso;
  const quique = Math.abs(Math.cos(passo)) * 12 * forcaPasso;

  // --- Respiração: ciclo de ~3,5 s, só depois de parar
  const presencaResp = interpolate(frame, [FIM_ENTRADA, FIM_ENTRADA + 20], [0, 1], clamp);
  const resp = (Math.sin(((frame - FIM_ENTRADA) / (3.5 * fps)) * Math.PI * 2) * 0.5 + 0.5) * presencaResp;

  // --- Poder: levanta a mão, solta o raio, baixa a mão
  const fimRaio = QUADRO_DO_RAIO + DURACAO_RAIO;
  const levantar = interpolate(
    frame,
    [QUADRO_DO_RAIO - SUBIR_MAO, QUADRO_DO_RAIO - 2, fimRaio + 4, fimRaio + 4 + BAIXAR_MAO],
    [0, 1, 1, 0],
    { ...clamp, easing: Easing.inOut(Easing.quad) },
  );
  const tranco = interpolate(frame, [QUADRO_DO_RAIO, QUADRO_DO_RAIO + 6], [1, 0], clamp) * (frame >= QUADRO_DO_RAIO ? 1 : 0);
  const giroBracoDireito = -balanco * 20 * (1 - levantar) + resp * 3 * (1 - levantar) + GIRO_LEVANTADO * levantar + tranco * 6;

  // Posição do Boneco na tela
  const topoBoneco = CHAO_Y - PES_NO_SVG - quique;
  const esquerdaBoneco = centroX - LARGURA_BONECO / 2;

  // Mão em coordenadas da tela (pivô no ombro)
  const anguloBraco = ((ANGULO_REPOUSO + giroBracoDireito) * Math.PI) / 180;
  const ombroX = esquerdaBoneco + OMBRO.x * ESCALA;
  const ombroY = topoBoneco + OMBRO.y * ESCALA;
  const maoX = ombroX + Math.cos(anguloBraco) * COMPRIMENTO_BRACO;
  const maoY = ombroY + Math.sin(anguloBraco) * COMPRIMENTO_BRACO;

  // Raio: estica da mão até além da borda direita em 3 quadros, treme, e some
  const raioAtivo = frame >= QUADRO_DO_RAIO && frame < fimRaio;
  const alcance = interpolate(frame, [QUADRO_DO_RAIO, QUADRO_DO_RAIO + 2], [0.4, 1], clamp);
  const opacidadeRaio = interpolate(frame, [fimRaio - 5, fimRaio], [1, 0], clamp);
  const mira = (ANGULO_MIRA * Math.PI) / 180;
  const distFinal = (width + 150 - maoX) / Math.cos(mira);
  const pontaX = maoX + Math.cos(mira) * distFinal * alcance;
  const pontaY = maoY + Math.sin(mira) * distFinal * alcance;
  const semente = Math.floor(frame / 2); // forma nova a cada 2 quadros
  const raio = caminhoRaio(maoX, maoY, pontaX, pontaY, semente);
  const galho = caminhoRaio(
    maoX + (pontaX - maoX) * 0.45,
    maoY + (pontaY - maoY) * 0.45,
    maoX + (pontaX - maoX) * 0.75,
    maoY + (pontaY - maoY) * 0.75 + 140,
    semente + 1000,
    6,
    30,
  );

  // Brilho na mão: acumula antes do disparo e explode no disparo
  const brilhoMao = Math.max(
    interpolate(frame, [QUADRO_DO_RAIO - 8, QUADRO_DO_RAIO], [0, 0.6], clamp) * (frame < QUADRO_DO_RAIO ? 1 : 0),
    raioAtivo ? opacidadeRaio : 0,
  );

  // Tremor da tela (6 quadros, decaindo) e flash branco (2 quadros)
  const qTremor = frame - QUADRO_DO_RAIO;
  const tremendo = qTremor >= 0 && qTremor < QUADROS_TREMOR;
  const forcaTremor = tremendo ? 40 * (1 - qTremor / QUADROS_TREMOR) : 0;
  const tremorX = (random(`tx-${frame}`) * 2 - 1) * forcaTremor;
  const tremorY = (random(`ty-${frame}`) * 2 - 1) * forcaTremor;
  const flash = qTremor >= 0 && qTremor < QUADROS_FLASH;

  return (
    <AbsoluteFill style={{ backgroundColor: COR_FUNDO }}>
      <AbsoluteFill style={{ transform: `translate(${tremorX}px, ${tremorY}px)` }}>
        {/* Chão (passa das bordas pra não aparecer buraco no tremor) */}
        <div
          style={{
            position: "absolute",
            left: -100,
            right: -100,
            top: CHAO_Y,
            bottom: -100,
            backgroundColor: "#2c3039",
            borderTop: "6px solid #1d2027",
          }}
        />
        {/* Sombra */}
        <div
          style={{
            position: "absolute",
            left: centroX - 130,
            top: CHAO_Y - 14,
            width: 260,
            height: 28,
            borderRadius: "50%",
            backgroundColor: "rgba(0,0,0,0.35)",
          }}
        />
        {/* Boneco */}
        <div
          style={{
            position: "absolute",
            left: esquerdaBoneco,
            top: topoBoneco,
            transformOrigin: `50% ${PES_NO_SVG}px`,
            transform: `scaleY(${1 + resp * 0.012})`,
          }}
        >
          <Boneco
            height={ALTURA_BONECO}
            cabeca={-resp * 2 + levantar * 4}
            bracoEsquerdo={-balanco * 20 - resp * 3}
            bracoDireito={giroBracoDireito}
            pernaEsquerda={balanco * 16}
            pernaDireita={balanco * 16}
          />
        </div>

      </AbsoluteFill>

      {/* Flash branco */}
      {flash && <AbsoluteFill style={{ backgroundColor: "#fff", opacity: 0.92 }} />}

      {/* Raio por cima do flash (senão o flash esconde o disparo), tremendo junto com a cena */}
      <AbsoluteFill style={{ transform: `translate(${tremorX}px, ${tremorY}px)` }}>
        {/* Raio + brilho da mão */}
        <svg width={width} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <filter id="brilho" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            <radialGradient id="luzMao">
              <stop offset="0%" stopColor="#fff" stopOpacity={1} />
              <stop offset="35%" stopColor={COR_RAIO} stopOpacity={0.8} />
              <stop offset="100%" stopColor={COR_RAIO} stopOpacity={0} />
            </radialGradient>
          </defs>
          {brilhoMao > 0 && <circle cx={maoX} cy={maoY} r={40 + brilhoMao * 70} fill="url(#luzMao)" opacity={brilhoMao} />}
          {raioAtivo && (
            <g opacity={opacidadeRaio} strokeLinejoin="round" strokeLinecap="round" fill="none">
              {/* halo */}
              <polyline points={raio} stroke={COR_RAIO} strokeWidth={80} opacity={0.75} filter="url(#brilho)" />
              <polyline points={galho} stroke={COR_RAIO} strokeWidth={36} opacity={0.6} filter="url(#brilho)" />
              {/* corpo */}
              <polyline points={raio} stroke={COR_RAIO} strokeWidth={24} />
              <polyline points={galho} stroke={COR_RAIO} strokeWidth={12} opacity={alcance} />
              {/* núcleo */}
              <polyline points={raio} stroke="#fffbe0" strokeWidth={9} />
            </g>
          )}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
