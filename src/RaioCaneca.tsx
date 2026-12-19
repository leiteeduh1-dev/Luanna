import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Boneco, OMBRO } from "./Boneco";
import { ALTURA_CAIXA, BASE, Caneca, CX, LARGURA_CAIXA, TOPO, FUNDO } from "./Caneca";
import { caminhoRaio } from "./Teste";

/**
 * Continuação da cena Teste (15 s): o Boneco anda pra esquerda, cai uma caneca
 * do céu, ele solta o raio nela, a arte aparece estampada, a caneca gira e ele comemora.
 * Todos os tempos estão em quadros (30 fps); mexa aqui pra sincronizar com áudio.
 */
const T = {
  fimAndar: 36, // anda do centro até a esquerda
  caiCaneca: 42, // caneca começa a cair
  pousoCaneca: 64, // toca o chão
  raio: 120, // QUADRO DO RAIO
  fimImpressao: 142, // arte toda revelada
  inicioGiro: 160,
  fimGiro: 290,
  pulo1: 172,
  pulo2: 204,
  texto: 300,
  aceno: 330,
};

// Medidas (iguais à cena Teste, pra emendar)
const ALTURA_BONECO = 900;
const ESCALA = ALTURA_BONECO / 800;
const LARGURA_BONECO = ALTURA_BONECO / 2;
const PES_NO_SVG = 765 * ESCALA;
const CHAO_Y = 1500;
const COR_FUNDO = "#3a3f4b";
const COR_RAIO = "#ffd400";

const BONECO_X_FINAL = 290;
const CANECA_X = 760;

const SUBIR_MAO = 12;
const DURACAO_RAIO = 14;
const BAIXAR_MAO = 15;
const QUADROS_TREMOR = 7;
const QUADROS_FLASH = 2;

const COMPRIMENTO_BRACO = Math.hypot(95, 150) * ESCALA;
const ANGULO_REPOUSO = (Math.atan2(150, 95) * 180) / Math.PI;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Carrega as fontes de public/fonts antes de renderizar (render igual em qualquer máquina). */
const useFontes = () => {
  const [handle] = useState(() => delayRender("fontes"));
  useEffect(() => {
    const fontes = [
      new FontFace("Lobster Two", `url(${staticFile("fonts/LobsterTwo-BoldItalic.otf")})`, { weight: "700", style: "italic" }),
      new FontFace("Montserrat", `url(${staticFile("fonts/Montserrat-Bold.ttf")})`, { weight: "700" }),
    ];
    Promise.all(fontes.map((f) => f.load()))
      .then((carregadas) => {
        carregadas.forEach((f) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(f));
        continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);
};

/** Estrelinha de 4 pontas */
const Brilho: React.FC<{ x: number; y: number; r: number; cor?: string; opacidade?: number; giro?: number }> = ({
  x,
  y,
  r,
  cor = COR_RAIO,
  opacidade = 1,
  giro = 0,
}) => (
  <path
    d={`M 0 ${-r} Q ${r * 0.18} ${-r * 0.18} ${r} 0 Q ${r * 0.18} ${r * 0.18} 0 ${r} Q ${-r * 0.18} ${r * 0.18} ${-r} 0 Q ${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`}
    transform={`translate(${x} ${y}) rotate(${giro})`}
    fill={cor}
    opacity={opacidade}
  />
);

export const RaioCaneca: React.FC = () => {
  useFontes();
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // ---------- Boneco: anda do centro pra esquerda ----------
  const centroX = interpolate(frame, [0, T.fimAndar], [width / 2, BONECO_X_FINAL], {
    easing: Easing.inOut(Easing.cubic),
    ...clamp,
  });
  const passo = (width / 2 - centroX) / 55;
  const forcaPasso = interpolate(frame, [0, 6, T.fimAndar - 10, T.fimAndar], [0, 1, 1, 0], clamp);
  const balanco = Math.sin(passo) * forcaPasso;
  const quique = Math.abs(Math.sin(passo)) * 12 * forcaPasso;

  // Respiração (continua da cena anterior)
  const resp = Math.sin((frame / (3.5 * fps)) * Math.PI * 2) * 0.5 + 0.5;

  // Susto quando a caneca bate no chão: pulinho e cabeça virando pra ela
  const susto = interpolate(frame, [T.pousoCaneca, T.pousoCaneca + 6, T.pousoCaneca + 14], [0, 1, 0], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const olharCaneca = interpolate(frame, [T.pousoCaneca, T.pousoCaneca + 12], [0, 1], clamp);

  // ---------- Caneca: cai, quica, recebe o raio, gira ----------
  const quedaT = interpolate(frame, [T.caiCaneca, T.pousoCaneca], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const pousoY = CHAO_Y - BASE;
  let canecaY = interpolate(quedaT, [0, 1], [-ALTURA_CAIXA - 200, pousoY]);
  // quique pequeno depois do pouso
  const qp = frame - T.pousoCaneca;
  if (qp > 3 && qp < 17) canecaY -= Math.sin(((qp - 3) / 14) * Math.PI) * 55;
  // amassa no impacto
  const amassa = qp >= 0 && qp < 8 ? Math.sin((qp / 8) * Math.PI) : qp >= 17 && qp < 22 ? Math.sin(((qp - 17) / 5) * Math.PI) * 0.35 : 0;
  const escalaCanecaY = 1 - amassa * 0.14;
  const escalaCanecaX = 1 + amassa * 0.1;
  const tremidaRaio = frame >= T.raio ? Math.sin((frame - T.raio) * 1.3) * 7 * Math.exp(-(frame - T.raio) / 9) : 0;

  // giro da alça: 90° = à direita (mostra o lado do "Fabiano"); dá uma volta completa
  const giro = interpolate(frame, [T.inicioGiro, T.fimGiro], [90, 450], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const impressao = interpolate(frame, [T.raio + 1, T.fimImpressao], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  const canecaEsquerda = CANECA_X - CX;
  // Ponto do impacto na caneca (local e na tela)
  const impactoLocal = { x: CX - 70, y: (TOPO + FUNDO) / 2 + 10 };
  const impactoX = canecaEsquerda + impactoLocal.x;
  const impactoY = canecaY + impactoLocal.y;

  // ---------- Comemoração: dois pulos com os braços pra cima ----------
  const pulo = (inicio: number) => {
    const p = (frame - inicio) / 26;
    return p >= 0 && p <= 1 ? Math.sin(p * Math.PI) : 0;
  };
  const alturaPulo = (pulo(T.pulo1) + pulo(T.pulo2)) * 170;
  const bracosCima = interpolate(frame, [T.pulo1 - 8, T.pulo1, T.pulo2 + 26, T.pulo2 + 36], [0, 1, 1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const agacha = (f: number) => {
    const d = frame - f;
    return (d >= -6 && d < 0 ? Math.sin(((d + 6) / 6) * Math.PI) : 0) + (d >= 26 && d < 32 ? Math.sin(((d - 26) / 6) * Math.PI) : 0);
  };
  const agachado = Math.min(1, agacha(T.pulo1) + agacha(T.pulo2));

  // Aceno no final
  const acenar = interpolate(frame, [T.aceno, T.aceno + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const balancoAceno = Math.sin((frame - T.aceno) / 3.2) * 18 * acenar;

  // Posição do Boneco
  const topoBoneco = CHAO_Y - PES_NO_SVG - quique - alturaPulo - susto * 45 + agachado * 25;
  const esquerdaBoneco = centroX - LARGURA_BONECO / 2;
  const ombroX = esquerdaBoneco + OMBRO.x * ESCALA;
  const ombroY = topoBoneco + OMBRO.y * ESCALA;

  // ---------- Poder: mira na caneca ----------
  const anguloMira = (Math.atan2(impactoY - ombroY, impactoX - ombroX) * 180) / Math.PI;
  const giroLevantado = anguloMira - ANGULO_REPOUSO;
  const fimRaio = T.raio + DURACAO_RAIO;
  const levantar = interpolate(
    frame,
    [T.raio - SUBIR_MAO, T.raio - 2, fimRaio + 4, fimRaio + 4 + BAIXAR_MAO],
    [0, 1, 1, 0],
    { ...clamp, easing: Easing.inOut(Easing.quad) },
  );
  const tranco = frame >= T.raio ? interpolate(frame, [T.raio, T.raio + 6], [1, 0], clamp) : 0;

  const bracoDireito =
    (-balanco * 20 + resp * 3) * (1 - levantar) * (1 - bracosCima) +
    giroLevantado * levantar -
    tranco * 6 +
    -80 * bracosCima;
  // aceno com o braço esquerdo (o direito, levantado, fica atrás da cabeça inclinada)
  const bracoEsquerdo =
    (-balanco * 20 - resp * 3) * (1 - bracosCima) * (1 - acenar) + 95 * bracosCima + (95 + balancoAceno) * acenar;
  const abrePernas = (alturaPulo / 170) * 14;

  const anguloBraco = ((ANGULO_REPOUSO + bracoDireito) * Math.PI) / 180;
  const maoX = ombroX + Math.cos(anguloBraco) * COMPRIMENTO_BRACO;
  const maoY = ombroY + Math.sin(anguloBraco) * COMPRIMENTO_BRACO;

  const raioAtivo = frame >= T.raio && frame < fimRaio;
  const alcance = interpolate(frame, [T.raio, T.raio + 2], [0.35, 1], clamp);
  const opacidadeRaio = interpolate(frame, [fimRaio - 5, fimRaio], [1, 0], clamp);
  const pontaX = maoX + (impactoX - maoX) * alcance;
  const pontaY = maoY + (impactoY - maoY) * alcance;
  const semente = Math.floor(frame / 2);
  const raio = caminhoRaio(maoX, maoY, pontaX, pontaY, semente, 10, 40);
  const galho = caminhoRaio(
    maoX + (pontaX - maoX) * 0.4,
    maoY + (pontaY - maoY) * 0.4,
    maoX + (pontaX - maoX) * 0.7,
    maoY + (pontaY - maoY) * 0.7 - 110,
    semente + 1000,
    5,
    25,
  );
  const brilhoMao = Math.max(
    frame < T.raio ? interpolate(frame, [T.raio - 10, T.raio], [0, 0.7], clamp) : 0,
    raioAtivo ? opacidadeRaio : 0,
  );

  // Tremor e flash
  const qTremor = frame - T.raio;
  const forcaTremor = qTremor >= 0 && qTremor < QUADROS_TREMOR ? 36 * (1 - qTremor / QUADROS_TREMOR) : 0;
  const tremorX = (random(`tx-${frame}`) * 2 - 1) * forcaTremor;
  const tremorY = (random(`ty-${frame}`) * 2 - 1) * forcaTremor;
  const flash = qTremor >= 0 && qTremor < QUADROS_FLASH;

  // Faíscas do impacto
  const qFaisca = frame - T.raio;
  const faiscas =
    qFaisca >= 0 && qFaisca < 34
      ? new Array(14).fill(0).map((_, i) => {
          const ang = random(`fa-${i}`) * Math.PI * 2;
          const vel = 9 + random(`fv-${i}`) * 14;
          const d = vel * qFaisca * (1 - qFaisca / 70);
          return {
            x: impactoX + Math.cos(ang) * d,
            y: impactoY + Math.sin(ang) * d + qFaisca * qFaisca * 0.12,
            r: (14 + random(`fr-${i}`) * 18) * (1 - qFaisca / 34),
            giro: qFaisca * 8,
          };
        })
      : [];

  // Poeira do pouso
  const qPoeira = frame - T.pousoCaneca;
  const poeira =
    qPoeira >= 0 && qPoeira < 24
      ? [-1, 1].flatMap((lado) =>
          [0, 1, 2].map((i) => ({
            x: CANECA_X + lado * (150 + qPoeira * (4 + i * 2.5)),
            y: CHAO_Y - 14 - i * 16 - qPoeira * 0.8,
            r: (16 + i * 7) * interpolate(qPoeira, [0, 6, 24], [0.4, 1, 0.6], clamp),
            o: interpolate(qPoeira, [0, 24], [0.55, 0], clamp),
          })),
        )
      : [];

  // Brilhos em volta da caneca pronta (piscam enquanto gira)
  const brilhosCaneca = frame >= T.fimImpressao
    ? [
        { x: CANECA_X - 230, y: pousoY + 110, f: 0 },
        { x: CANECA_X + 250, y: pousoY + 40, f: 9 },
        { x: CANECA_X + 190, y: pousoY + 400, f: 17 },
        { x: CANECA_X - 200, y: pousoY + 350, f: 25 },
      ].map((b) => {
        const c = ((frame - T.fimImpressao + b.f) % 34) / 34;
        return { ...b, r: Math.sin(c * Math.PI) * 26, giro: c * 90 };
      })
    : [];

  // ---------- Texto final ----------
  const entra = (atraso: number) => spring({ frame: frame - T.texto - atraso, fps, config: { damping: 11, stiffness: 140 } });
  const t1 = entra(0);
  const t2 = entra(7);
  const t3 = entra(22);

  const sombraBoneco = 260 * (1 - (alturaPulo / 170) * 0.35);
  const sombraCaneca = interpolate(quedaT, [0, 1], [0.2, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: COR_FUNDO, overflow: "hidden" }}>
      {/* Luz de fundo que acende quando a caneca fica pronta */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${CANECA_X}px ${pousoY + 250}px, rgba(255,212,0,0.22), rgba(255,212,0,0) 520px)`,
          opacity: impressao,
        }}
      />

      <AbsoluteFill style={{ transform: `translate(${tremorX}px, ${tremorY}px)` }}>
        {/* Chão */}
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
        {/* Sombras */}
        <div
          style={{
            position: "absolute",
            left: centroX - sombraBoneco / 2,
            top: CHAO_Y - 14,
            width: sombraBoneco,
            height: 28,
            borderRadius: "50%",
            backgroundColor: "rgba(0,0,0,0.35)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: CANECA_X - 190 * sombraCaneca,
            top: CHAO_Y - 16,
            width: 380 * sombraCaneca,
            height: 32,
            borderRadius: "50%",
            backgroundColor: `rgba(0,0,0,${0.4 * sombraCaneca})`,
          }}
        />

        {/* Caneca */}
        <div
          style={{
            position: "absolute",
            left: canecaEsquerda,
            top: canecaY,
            width: LARGURA_CAIXA,
            height: ALTURA_CAIXA,
            transformOrigin: `${CX}px ${BASE}px`,
            transform: `rotate(${tremidaRaio}deg) scale(${escalaCanecaX}, ${escalaCanecaY})`,
          }}
        >
          <Caneca giro={giro} impressao={impressao} origemImpressao={impactoLocal} />
        </div>

        {/* Boneco */}
        <div
          style={{
            position: "absolute",
            left: esquerdaBoneco,
            top: topoBoneco,
            transformOrigin: `50% ${PES_NO_SVG}px`,
            transform: `scaleY(${1 + resp * 0.012 - agachado * 0.03})`,
          }}
        >
          <Boneco
            height={ALTURA_BONECO}
            cabeca={-resp * 2 + olharCaneca * 7 + levantar * 3 - susto * 6}
            bracoEsquerdo={bracoEsquerdo}
            bracoDireito={bracoDireito}
            pernaEsquerda={balanco * 16 - abrePernas}
            pernaDireita={balanco * 16 + abrePernas}
          />
        </div>

        {/* Poeira */}
        <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}>
          {poeira.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#8a909c" opacity={p.o} />
          ))}
          {brilhosCaneca.map((b, i) => (
            <Brilho key={i} x={b.x} y={b.y} r={b.r} giro={b.giro} />
          ))}
        </svg>
      </AbsoluteFill>

      {/* Flash */}
      {flash && <AbsoluteFill style={{ backgroundColor: "#fff", opacity: 0.9 }} />}

      {/* Raio, brilho da mão e faíscas por cima do flash */}
      <AbsoluteFill style={{ transform: `translate(${tremorX}px, ${tremorY}px)` }}>
        <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <filter id="brilhoRC" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            <radialGradient id="luzMaoRC">
              <stop offset="0%" stopColor="#fff" stopOpacity={1} />
              <stop offset="35%" stopColor={COR_RAIO} stopOpacity={0.8} />
              <stop offset="100%" stopColor={COR_RAIO} stopOpacity={0} />
            </radialGradient>
          </defs>
          {brilhoMao > 0 && <circle cx={maoX} cy={maoY} r={40 + brilhoMao * 70} fill="url(#luzMaoRC)" opacity={brilhoMao} />}
          {raioAtivo && (
            <g opacity={opacidadeRaio} strokeLinejoin="round" strokeLinecap="round" fill="none">
              <polyline points={raio} stroke={COR_RAIO} strokeWidth={80} opacity={0.75} filter="url(#brilhoRC)" />
              <polyline points={galho} stroke={COR_RAIO} strokeWidth={34} opacity={0.6} filter="url(#brilhoRC)" />
              <polyline points={raio} stroke={COR_RAIO} strokeWidth={24} />
              <polyline points={galho} stroke={COR_RAIO} strokeWidth={11} opacity={alcance} />
              <polyline points={raio} stroke="#fffbe0" strokeWidth={9} />
              {/* clarão no ponto de impacto */}
              <circle cx={pontaX} cy={pontaY} r={70 + random(`imp-${frame}`) * 30} fill="url(#luzMaoRC)" />
            </g>
          )}
          {faiscas.map((f, i) => (
            <Brilho key={i} x={f.x} y={f.y} r={f.r} giro={f.giro} cor={i % 3 === 0 ? "#fff" : COR_RAIO} />
          ))}
        </svg>
      </AbsoluteFill>

      {/* Texto final */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <div
          style={{
            fontFamily: "Lobster Two",
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 150,
            lineHeight: 1,
            color: "#fff",
            transform: `scale(${t1}) rotate(${(1 - t1) * -8}deg)`,
            opacity: Math.min(1, t1 * 2),
            textShadow: "0 8px 0 #1d2027",
          }}
        >
          Sua arte
        </div>
        <div
          style={{
            fontFamily: "Lobster Two",
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 150,
            lineHeight: 1.1,
            color: COR_RAIO,
            transform: `scale(${t2}) rotate(${(1 - t2) * 8}deg)`,
            opacity: Math.min(1, t2 * 2),
            textShadow: "0 8px 0 #1d2027",
          }}
        >
          na caneca!
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: "Montserrat",
            fontWeight: 700,
            fontSize: 40,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#d9dde5",
            opacity: t3,
            transform: `translateY(${(1 - t3) * 30}px)`,
          }}
        >
          Luanna · canecas personalizadas
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
