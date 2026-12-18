import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Boneco } from "./Boneco";

// Medidas da cena
const ALTURA_BONECO = 900; // px na tela
const ESCALA = ALTURA_BONECO / 800; // viewBox do Boneco tem 800 de altura
const LARGURA_BONECO = ALTURA_BONECO / 2;
const PES_NO_SVG = 765 * ESCALA; // ponta dos pés (linha termina em y=760 + metade da espessura)
const CHAO_Y = 1500; // altura do chão na tela

// Tempo
const FIM_ENTRADA = 90; // 3 s andando, depois para

export const Teste: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, fps } = useVideoConfig();

  // --- Entrada: anda da esquerda (fora da tela) até o meio, desacelerando no fim
  const centroX = interpolate(frame, [0, FIM_ENTRADA], [-LARGURA_BONECO, width / 2], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });

  // Passada ligada à distância percorrida (o pé não "patina") e que some ao parar
  const passo = (centroX + LARGURA_BONECO) / 55; // 1 radiano a cada 55 px
  const forcaPasso = interpolate(frame, [FIM_ENTRADA - 25, FIM_ENTRADA], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const balanco = Math.sin(passo) * forcaPasso;
  const quique = Math.abs(Math.cos(passo)) * 12 * forcaPasso; // sobe/desce a cada passo

  // --- Respiração: ciclo de ~3,5 s, só depois de parar (entra suave)
  const presencaResp = interpolate(frame, [FIM_ENTRADA, FIM_ENTRADA + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const resp = (Math.sin(((frame - FIM_ENTRADA) / (3.5 * fps)) * Math.PI * 2) * 0.5 + 0.5) * presencaResp; // 0..1

  return (
    <AbsoluteFill style={{ backgroundColor: "#3a3f4b" }}>
      {/* Chão */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: CHAO_Y,
          bottom: 0,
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
          left: centroX - LARGURA_BONECO / 2,
          top: CHAO_Y - PES_NO_SVG - quique,
          transformOrigin: `50% ${PES_NO_SVG}px`,
          transform: `scaleY(${1 + resp * 0.012})`, // peito enche de leve
        }}
      >
        <Boneco
          height={ALTURA_BONECO}
          cabeca={-resp * 2}
          bracoEsquerdo={balanco * 30 - resp * 3}
          bracoDireito={-balanco * 30 + resp * 3}
          pernaEsquerda={-balanco * 22}
          pernaDireita={balanco * 22}
        />
      </div>
    </AbsoluteFill>
  );
};
