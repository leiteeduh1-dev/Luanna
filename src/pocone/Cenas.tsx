import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import {
  Carimbo, Chip, COR, Contador, FONTE, IconeCalendario, IconeCheck, IconeDiploma, IconeMartelo, IconeNota, IconePausa,
  IconePin, IconePredio, IconeSino, IconeUrna, q, Surge, Titulo,
} from "./ui";

/* Área dos gráficos: y ≈ 230–830 (acima do Boneco). Tempos em segundos, tirados da narração. */

const Texto: React.FC<{ tam?: number; cor?: string; children: React.ReactNode; peso?: number }> = ({ tam = 52, cor = COR.branco, peso = 800, children }) => (
  <div
    style={{
      fontSize: tam,
      fontWeight: peso,
      color: cor,
      textAlign: "center",
      lineHeight: 1.15,
      WebkitTextStroke: `${Math.max(5, tam / 9)}px ${COR.escuro}`,
      paintOrder: "stroke fill",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

/** Mantém o espaço no layout e só faz o texto aparecer no tempo certo */
const Aparece: React.FC<{ de: number; children: React.ReactNode }> = ({ de, children }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [q(de), q(de) + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ opacity: k, transform: `translateY(${(1 - k) * 20}px)`, minHeight: 82 }}>{children}</div>;
};

/** Notas de dinheiro caindo */
const ChuvaDeNotas: React.FC<{ de: number; ate: number; n?: number }> = ({ de, ate, n = 16 }) => {
  const frame = useCurrentFrame();
  if (frame < q(de) || frame > q(ate)) return null;
  const t = frame - q(de);
  const op = interpolate(frame, [q(ate) - 8, q(ate)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const x = random(`nx${de}${i}`) * 1080 - 80;
        const atraso = random(`nd${de}${i}`) * 18;
        const vel = 22 + random(`nv${de}${i}`) * 16;
        const y = -150 + (t - atraso) * vel;
        const rot = (t - atraso) * (random(`nr${de}${i}`) * 8 - 4) + random(`nr0${de}${i}`) * 90;
        const balanco = Math.sin((t - atraso) / 6 + i) * 40;
        if (t < atraso) return null;
        return (
          <div key={i} style={{ position: "absolute", left: x + balanco, top: y, transform: `rotate(${rot}deg)`, opacity: op }}>
            <IconeNota tam={140} />
          </div>
        );
      })}
    </>
  );
};

const MarteloBatendo: React.FC<{ em: number }> = ({ em }) => {
  const frame = useCurrentFrame();
  const f = frame - q(em);
  // levanta antes e bate no tempo exato (duas batidas)
  const giro = f < 0 ? interpolate(f, [-8, 0], [0, -35], { extrapolateLeft: "clamp" }) : f < 4 ? interpolate(f, [0, 2, 4], [-35, 8, -20]) : interpolate(f, [4, 7, 9, 14], [-20, 6, 0, 0], { extrapolateRight: "clamp" });
  return <IconeMartelo tam={210} giro={giro} />;
};

const DiplomaCassado: React.FC<{ em: number }> = ({ em }) => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [q(em), q(em) + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <IconeDiploma tam={230} rasgado={r} />;
};

const SetaAnimada: React.FC<{ ini: number; fim: number }> = ({ ini, fim }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [q(ini), q(fim)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const L = 330;
  return (
    <svg width={L + 40} height={120} viewBox={`0 0 ${L + 40} 120`}>
      <line x1={10} y1={60} x2={10 + (L - 30) * k} y2={60} stroke={COR.amarelo} strokeWidth={22} strokeLinecap="round" strokeDasharray="1 40" />
      <line x1={10} y1={60} x2={10 + (L - 30) * k} y2={60} stroke={COR.amarelo} strokeWidth={16} strokeLinecap="round" />
      {k > 0.05 && <path d={`M${L - 40 + 30 * k} 25 L${L + 20 * k} 60 L${L - 40 + 30 * k} 95`} fill="none" stroke={COR.amarelo} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const SinoBalancando: React.FC = () => {
  const frame = useCurrentFrame();
  return <IconeSino tam={78} giro={Math.sin(frame / 2.2) * 18 * Math.max(0, Math.sin(frame / 25))} />;
};

const PontoPiscando: React.FC = () => {
  const frame = useCurrentFrame();
  return <span style={{ display: "inline-block", width: 30, height: 30, borderRadius: 15, background: "#fff", opacity: frame % 20 < 12 ? 1 : 0.2 }} />;
};

const VotoCaindo: React.FC<{ em: number }> = ({ em }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [q(em) - 12, q(em)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < q(em) - 12 || frame > q(em) + 2) return null;
  return (
    <div style={{ position: "absolute", left: 790, top: 960 + k * 160, width: 70, height: 90, background: "#fff", border: `5px solid ${COR.escuro}`, borderRadius: 6, transform: `rotate(${(1 - k) * 20}deg)` }} />
  );
};

export const Cenas: React.FC = () => {
  return (
    <>
      {/* chuvas de dinheiro (atrás dos textos) */}
      <ChuvaDeNotas de={30.38} ate={33.3} />
      <ChuvaDeNotas de={48.68} ate={49.6} n={12} />

      {/* A — Abertura */}
      <Surge de={0.05} ate={2.95} y={250} anim="cima">
        <Chip fundo={COR.vermelho} cor="#fff" tam={62}>
          <PontoPiscando /> URGENTE
        </Chip>
      </Surge>
      <Surge de={1.16} ate={2.95} y={410}>
        <Titulo tam={104}>Notícia forte</Titulo>
      </Surge>
      <Surge de={2.32} ate={2.95} y={560}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <IconePin tam={120} />
          <Titulo tam={120} cor={COR.amarelo}>Poconé</Titulo>
        </div>
      </Surge>

      {/* B — Cassação (raio) */}
      <Surge de={3.06} ate={6.95} y={270} anim="cima">
        <Titulo tam={78}>Justiça Eleitoral</Titulo>
      </Surge>
      <Surge de={4.24} ate={6.95} y={445} anim="carimbo" rot={-6}>
        <Carimbo tam={140}>Cassados</Carimbo>
      </Surge>
      <Surge de={5.0} ate={6.95} y={660}>
        <Chip>Prefeito e vice</Chip>
      </Surge>

      {/* C — Mas calma */}
      <Surge de={7.14} ate={11.4} y={270}>
        <Titulo tam={130} cor={COR.amarelo}>Mas calma...</Titulo>
      </Surge>
      <Surge de={8.6} ate={11.4} y={450} anim="baixo">
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <IconePredio tam={190} />
          <Chip fundo={COR.verde} cor="#fff">Ainda no cargo</Chip>
        </div>
      </Surge>
      <Surge de={10.44} ate={11.4} y={700}>
        <Texto tam={58} cor={COR.amarelo}>EU TE EXPLICO ↓</Texto>
      </Surge>

      {/* D — A decisão */}
      <Surge de={11.3} ate={19.95} x={90} y={215} centro={false} anim="esq">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <MarteloBatendo em={11.64} />
          <Titulo tam={110}>Decisão</Titulo>
        </div>
      </Surge>
      <Surge de={12.84} ate={19.95} y={440} anim="baixo">
        <Texto tam={50}>Juiz da 4ª Zona Eleitoral de Poconé</Texto>
      </Surge>
      <Surge de={15.24} ate={19.95} x={90} y={525} centro={false} anim="esq">
        <DiplomaCassado em={15.6} />
      </Surge>
      <Surge de={15.6} ate={19.95} x={210} y={570} anim="carimbo" rot={-12}>
        <Carimbo tam={50}>Cassado</Carimbo>
      </Surge>
      <Surge de={16.84} ate={19.95} x={380} y={560} centro={false} anim="dir">
        <Chip fundo="#fff" tam={42} style={{ flexDirection: "column", gap: 0, alignItems: "flex-start" }}>
          <span>Dr. Jonas</span>
          <span style={{ fontSize: 30, fontWeight: 600, textTransform: "none" }}>Prefeito</span>
        </Chip>
      </Surge>
      <Surge de={18.86} ate={19.95} x={380} y={700} centro={false} anim="dir">
        <Chip fundo="#fff" tam={42} style={{ flexDirection: "column", gap: 0, alignItems: "flex-start" }}>
          <span>Camila Silva</span>
          <span style={{ fontSize: 30, fontWeight: 600, textTransform: "none" }}>Vice-prefeita</span>
        </Chip>
      </Surge>

      {/* E — O motivo */}
      <Surge de={20.12} ate={27.3} y={240}>
        <Titulo tam={120} cor={COR.amarelo}>O motivo</Titulo>
      </Surge>
      <Surge de={20.88} ate={27.3} y={385} anim="fade">
        <Texto tam={44} peso={600}>segundo a sentença</Texto>
      </Surge>
      <Surge de={22.32} ate={27.3} y={470} anim="esq">
        <Chip fundo={COR.vermelho} cor="#fff" tam={58}>Compra de votos</Chip>
      </Surge>
      <Surge de={23.62} ate={27.3} y={590} anim="dir">
        <Chip fundo={COR.laranja} cor={COR.escuro} tam={44}>Abuso de poder econômico</Chip>
      </Surge>
      <Surge de={25.2} ate={27.3} y={700} anim="baixo">
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <IconeUrna tam={120} />
          <Texto tam={60}>Eleição 2024</Texto>
        </div>
      </Surge>

      {/* F — R$ 50 por voto */}
      <Surge de={27.6} ate={33.3} y={250} anim="cima">
        <Texto tam={54}>A INVESTIGAÇÃO APONTA</Texto>
      </Surge>
      <Surge de={29.9} ate={33.3} y={330}>
        <Titulo tam={210} cor={COR.amarelo}>
          <Contador ini={29.9} fim={30.38} para={50} prefixo="R$ " />
        </Titulo>
      </Surge>
      <Surge de={30.6} ate={33.3} y={580} anim="baixo">
        <Titulo tam={90}>por voto</Titulo>
      </Surge>
      <Surge de={31.34} ate={33.3} y={720} anim="fade">
        <Texto tam={46} peso={600}>com ajuda de intermediárias</Texto>
      </Surge>

      {/* G — Inelegíveis */}
      <Surge de={33.46} ate={37.95} y={250} anim="cima">
        <Texto tam={56}>ALÉM DA CASSAÇÃO</Texto>
      </Surge>
      <Surge de={35.74} ate={37.95} y={360} anim="carimbo" rot={-5}>
        <Carimbo tam={118}>Inelegíveis</Carimbo>
      </Surge>
      <Surge de={36.6} ate={37.95} y={560}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <IconeCalendario tam={170} />
          <Titulo tam={150} cor={COR.amarelo}>
            <Contador ini={36.6} fim={37.3} de={1} para={8} sufixo=" anos" />
          </Titulo>
        </div>
      </Surge>

      {/* H — Ex-prefeito */}
      <Surge de={38.16} ate={44.3} y={250} anim="cima">
        <Texto tam={60}>MESMA PUNIÇÃO PARA:</Texto>
      </Surge>
      <Surge de={40.24} ate={44.3} y={380}>
        <Chip fundo="#fff" tam={64} style={{ flexDirection: "column", gap: 4 }}>
          <span>Clóvis Damião Martins</span>
          <span style={{ fontSize: 42, fontWeight: 600, textTransform: "none" }}>ex-prefeito</span>
        </Chip>
      </Surge>
      <Surge de={41.94} ate={44.3} y={640} anim="baixo">
        <Chip tam={44} style={{ whiteSpace: "normal", width: 760 }}>Apontado como articulador do esquema</Chip>
      </Surge>

      {/* I — Multa */}
      <Surge de={44.68} ate={49.5} y={250} anim="cima">
        <Texto tam={60}>CADA UM AINDA PAGA</Texto>
      </Surge>
      <Surge de={46.26} ate={49.5} y={360} anim="carimbo" rot={4}>
        <Carimbo tam={120} cor={COR.laranja}>Multa</Carimbo>
      </Surge>
      <Surge de={47.26} ate={49.5} y={560}>
        <Titulo tam={150} cor={COR.amarelo}>
          <Contador ini={47.26} fim={48.6} para={53205} prefixo="R$ " />
        </Titulo>
      </Surge>

      {/* J — Por que continuam? */}
      <Surge de={49.64} ate={53.1} y={190}>
        <Titulo tam={330} cor={COR.amarelo}>?</Titulo>
      </Surge>
      <Surge de={53.24} ate={55.2} y={330} anim="carimbo" rot={-5}>
        <Carimbo tam={104} cor={COR.amarelo}>1ª instância</Carimbo>
      </Surge>
      <Surge de={50.22} ate={55.2} y={575} anim="baixo">
        <Texto tam={62}>
          POR QUE AINDA
          <br />
          ESTÃO NO CARGO?
        </Texto>
      </Surge>

      {/* K — Recurso suspende */}
      <Surge de={55.4} ate={59.95} y={250} anim="cima">
        <Texto tam={58}>NA JUSTIÇA ELEITORAL</Texto>
      </Surge>
      <Surge de={56.66} ate={59.95} y={360}>
        <Chip tam={70}>O recurso</Chip>
      </Surge>
      <Surge de={58.06} ate={59.95} y={510}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <IconePausa tam={150} />
          <Texto tam={56}>
            SUSPENDE A<br />SAÍDA DO CARGO
          </Texto>
        </div>
      </Surge>

      {/* L — Recorrer ao TRE */}
      <Surge de={60.16} ate={65.9} y={250} anim="cima">
        <Titulo tam={74}>A defesa vai recorrer</Titulo>
      </Surge>
      <Surge de={61.2} ate={65.9} x={90} y={420} centro={false} anim="esq">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <IconePredio tam={190} />
          <Texto tam={42}>POCONÉ</Texto>
        </div>
      </Surge>
      <Surge de={61.74} ate={65.9} x={330} y={480} centro={false} anim="fade">
        <SetaAnimada ini={61.74} fim={62.36} />
      </Surge>
      <Surge de={62.36} ate={65.9} x={700} y={400} centro={false}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <IconePredio tam={210} cor={COR.amarelo} />
          <Texto tam={52} cor={COR.amarelo}>TRE-MT</Texto>
        </div>
      </Surge>
      <Surge de={62.78} ate={65.9} y={730} anim="fade">
        <Texto tam={36} peso={600}>Tribunal Regional Eleitoral de Mato Grosso</Texto>
      </Surge>

      {/* M — O que o prefeito disse */}
      <Surge de={66.12} ate={71.8} y={250} anim="cima">
        <Texto tam={52}>EM VÍDEO, O PREFEITO DISSE QUE:</Texto>
      </Surge>
      <Surge de={68.26} ate={71.8} y={380} anim="esq">
        <Chip fundo="#fff" tam={52}>recebeu com tristeza</Chip>
      </Surge>
      <Surge de={70.04} ate={71.8} y={530} anim="dir">
        <Chip fundo="#fff" tam={52}>discorda dos fundamentos</Chip>
      </Surge>

      {/* N — Tudo depende do TRE */}
      <Surge de={72.62} ate={85.3} y={235}>
        <Titulo tam={84} cor={COR.amarelo}>
          Tudo depende
          <br />
          do TRE
        </Titulo>
      </Surge>
      <Surge de={74.58} ate={85.3} x={60} y={470} centro={false} anim="esq">
        <div style={{ width: 455, background: COR.verde, border: `6px solid ${COR.escuro}`, borderRadius: 28, padding: "22px 18px", boxShadow: "0 10px 0 rgba(0,0,0,.35)", textAlign: "center", fontFamily: FONTE }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: "#fff" }}>SE DERRUBAR</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: COR.escuro, marginTop: 10, opacity: 1 }}>
            <Aparece de={77.04}>Os dois seguem no mandato</Aparece>
          </div>
        </div>
      </Surge>
      <Surge de={79.28} ate={85.3} x={565} y={470} centro={false} anim="dir">
        <div style={{ width: 455, background: COR.vermelho, border: `6px solid ${COR.escuro}`, borderRadius: 28, padding: "22px 18px", boxShadow: "0 10px 0 rgba(0,0,0,.35)", textAlign: "center", fontFamily: FONTE }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: "#fff" }}>SE CONFIRMAR</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#fff", marginTop: 10 }}>
            <Aparece de={81.76}>Presidente da Câmara assume (provisório)</Aparece>
          </div>
        </div>
      </Surge>

      {/* O — Nova eleição */}
      <Surge de={85.56} ate={93.95} y={240} anim="cima">
        <Texto tam={60}>MANDATO VAI ATÉ</Texto>
      </Surge>
      <Surge de={86.7} ate={93.95} y={320}>
        <Titulo tam={170} cor={COR.amarelo}>2028</Titulo>
      </Surge>
      <Surge de={88.74} ate={93.95} y={545}>
        <Chip fundo={COR.verde} cor="#fff" tam={60}>Nova eleição</Chip>
      </Surge>
      <Surge de={90.74} ate={93.95} y={680} anim="baixo">
        <Titulo tam={72}>Eleição suplementar</Titulo>
      </Surge>
      <Surge de={88.74} ate={93.95} x={820} y={1180} anim="baixo">
        <IconeUrna tam={230} />
      </Surge>
      <VotoCaindo em={92.24} />

      {/* P — O caso não acabou */}
      <Surge de={94.96} ate={99.9} y={240}>
        <Titulo tam={96}>
          O caso
          <br />
          <span style={{ color: COR.amarelo }}>não acabou</span>
        </Titulo>
      </Surge>
      <Surge de={96.6} ate={99.9} x={170} y={530} centro={false} anim="esq">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <IconeCheck tam={84} />
          <Texto tam={58}>Ainda cabe recurso</Texto>
        </div>
      </Surge>
      <Surge de={98.74} ate={99.9} x={170} y={650} centro={false} anim="esq">
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <IconeCheck tam={84} />
          <Texto tam={58}>Direito à defesa</Texto>
        </div>
      </Surge>

      {/* Q — Encerramento */}
      <Surge de={100.08} ate={106} y={250} anim="cima">
        <Titulo tam={76}>Sigo acompanhando</Titulo>
      </Surge>
      <Surge de={101.7} ate={106} y={370} anim="fade">
        <Texto tam={48} peso={600}>a decisão do TRE vem aqui</Texto>
      </Surge>
      <Surge de={103.66} ate={106} y={520}>
        <Chip fundo={COR.vermelho} cor="#fff" tam={50}>
          <SinoBalancando /> Segue pra não perder!
        </Chip>
      </Surge>

    </>
  );
};
