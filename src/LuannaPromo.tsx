import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";

// LUANNA — canecas personalizadas. Promo vertical 9:16 (37 s), oferta "2 canecas por R$ 59,90".
// Identidade: preto, vermelho e branco, Arimo itálico caixa-alta, palavra-chave numa tarja branca
// inclinada, faixas diagonais vermelhas. Sem arquivos externos: logo, canecas e telas desenhados em SVG.

// fontes locais (public/fonts), baixadas do Google Fonts: o render não depende de internet
const FI = "Arimo";
const FS = "Dancing Script";
loadFont({ family: FI, url: staticFile("fonts/arimo-bold-italic.woff2"), weight: "700", style: "italic" });
loadFont({ family: FS, url: staticFile("fonts/dancing-script-bold.woff2"), weight: "700" });

export const LP_FPS = 30;
const FPS = LP_FPS;
const END = 36.6;
export const LP_FRAMES = Math.round(END * FPS);
const RED = "#D4000F";
const DARK_RED = "#5C0009";
const WHITE = "#FFFFFF";
const INK = "#0B0B0B";
const GREEN = "#25D366";
const COL = 840; // coluna de texto (margem de 120 em 1080)

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const BACK = Easing.out(Easing.back(1.5));
const k = (t: number, a: number, d = 0.45) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: OUT });
const pop = (t: number, a: number, d = 0.45) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: BACK });
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);
const it = (size: number, color = WHITE): React.CSSProperties => ({ fontFamily: FI, fontStyle: "italic", fontWeight: 700, fontSize: size, lineHeight: 1, color, textTransform: "uppercase", whiteSpace: "nowrap", letterSpacing: "-0.01em" });
const svgIt = { fontFamily: FI, fontStyle: "italic", fontWeight: 700 } as const;

// ───────── coração e caneca (vetor) ─────────
const HP = "M12 21C5 16 1 12 1 7.5 1 4.4 3.4 2 6.5 2c2.2 0 4 1.2 5.5 3 1.5-1.8 3.3-3 5.5-3C20.6 2 23 4.4 23 7.5 23 12 19 16 12 21z";
const HeartP: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = RED }) => <path d={HP} transform={`translate(${x} ${y}) scale(${s})`} fill={c} />;

type Box = { x: number; y: number; w: number; h: number };
type Print = (b: Box) => React.ReactNode;

const pHeart = (label: string, col = RED): Print => (b) => {
  const s = (b.h * 0.56) / 19;
  return (
    <>
      <HeartP x={b.x + b.w / 2 - 12 * s} y={b.y - 2 * s + b.h * 0.04} s={s} c={col} />
      <text x={b.x + b.w / 2} y={b.y + b.h * 0.92} textAnchor="middle" fontSize={b.h * 0.18} fill={INK} style={svgIt}>{label}</text>
    </>
  );
};
const pName = (name: string): Print => (b) => {
  const s = (b.h * 0.14) / 19;
  return (
    <>
      <text x={b.x + b.w / 2} y={b.y + b.h * 0.66} textAnchor="middle" fontSize={b.h * 0.5} fill={RED} style={{ fontFamily: FS, fontWeight: 700 }}>{name}</text>
      <HeartP x={b.x + b.w * 0.16} y={b.y + b.h * 0.12} s={s} />
      <HeartP x={b.x + b.w * 0.74} y={b.y + b.h * 0.72} s={s * 0.8} c={INK} />
      <rect x={b.x + b.w * 0.25} y={b.y + b.h * 0.8} width={b.w * 0.5} height={b.h * 0.035} fill={INK} />
    </>
  );
};
const pBand = (word: string, bg = RED, fg = WHITE): Print => (b) => (
  <>
    <rect x={b.x - 40} y={b.y + b.h * 0.28} width={b.w + 80} height={b.h * 0.44} fill={bg} />
    <text x={b.x + b.w / 2} y={b.y + b.h * 0.62} textAnchor="middle" fontSize={b.h * 0.26} fill={fg} style={svgIt}>{word}</text>
  </>
);
const pDots: Print = (b) => (
  <>
    {Array.from({ length: 20 }, (_, i) => (
      <circle key={i} cx={b.x + ((i % 5) + 0.5 + (Math.floor(i / 5) % 2) * 0.5) * (b.w / 5)} cy={b.y + (Math.floor(i / 5) + 0.5) * (b.h / 4)} r={b.w * 0.045} fill={i % 3 ? RED : INK} />
    ))}
  </>
);

const Mug: React.FC<{ id: string; cx: number; y: number; w: number; h: number; print?: Print; coffee?: boolean; shadow?: boolean }> = ({ id, cx, y, w, h, print, coffee, shadow = true }) => {
  const x0 = cx - w / 2, x1 = cx + w / 2, y1 = y + h, r = w * 0.12, ry = w * 0.11;
  const body = `M ${x0} ${y} L ${x0} ${y1 - r} Q ${x0} ${y1} ${x0 + r} ${y1} L ${x1 - r} ${y1} Q ${x1} ${y1} ${x1} ${y1 - r} L ${x1} ${y} Z`;
  const box: Box = { x: x0 + w * 0.1, y: y + h * 0.17, w: w * 0.8, h: h * 0.68 };
  const hd = `M ${x1 - 6} ${y + h * 0.2} C ${x1 + w * 0.4} ${y + h * 0.16}, ${x1 + w * 0.4} ${y + h * 0.8}, ${x1 - 6} ${y + h * 0.74}`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#CFCFCF" /><stop offset="0.32" stopColor="#FFFFFF" /><stop offset="0.62" stopColor="#F6F6F6" /><stop offset="1" stopColor="#B5B5B5" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" /><stop offset="0.25" stopColor="#000" stopOpacity="0" /><stop offset="0.3" stopColor="#FFF" stopOpacity="0.35" /><stop offset="0.36" stopColor="#FFF" stopOpacity="0" /><stop offset="0.7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        <radialGradient id={`${id}sh`}><stop offset="0" stopColor="#000" stopOpacity="0.45" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <clipPath id={`${id}c`}><path d={body} /></clipPath>
      </defs>
      {shadow ? <ellipse cx={cx + w * 0.08} cy={y1 + 4} rx={w * 0.78} ry={w * 0.09} fill={`url(#${id}sh)`} /> : null}
      <path d={hd} fill="none" stroke="#B9B9B9" strokeWidth={w * 0.12} strokeLinecap="round" />
      <path d={hd} fill="none" stroke="#F4F4F4" strokeWidth={w * 0.065} strokeLinecap="round" />
      <path d={body} fill={`url(#${id}b)`} />
      {print ? <g clipPath={`url(#${id}c)`}>{print(box)}</g> : null}
      <path d={body} fill={`url(#${id}s)`} />
      <ellipse cx={cx} cy={y} rx={w / 2} ry={ry} fill="#F7F7F7" stroke="#D0D0D0" strokeWidth={3} />
      <ellipse cx={cx} cy={y + 2} rx={w / 2 - w * 0.05} ry={ry * 0.78} fill={coffee ? "#4A2A1A" : "#D9D9D9"} />
      {coffee ? <ellipse cx={cx - w * 0.1} cy={y} rx={w * 0.14} ry={ry * 0.18} fill="#7A4A30" /> : null}
    </g>
  );
};

const Steam: React.FC<{ cx: number; y: number; p: number; s?: number }> = ({ cx, y, p, s = 1 }) => (
  <g>
    {[-1, 0, 1].map((i) => {
      const ph = (p * 0.7 + (i + 1) * 0.33) % 1;
      return (
        <path key={i} d={`M ${cx + i * 60 * s} ${y} c ${-30 * s} ${-50 * s}, ${30 * s} ${-90 * s}, 0 ${-150 * s} s ${-30 * s} ${-100 * s}, 0 ${-150 * s}`} fill="none" stroke="#FFFFFF" strokeWidth={14 * s} strokeLinecap="round" opacity={0.55 * Math.sin(ph * Math.PI)} transform={`translate(0 ${(-ph * 80 * s).toFixed(1)})`} />
      );
    })}
  </g>
);

// fundo "foto": parede + mesa de madeira + luz desfocada
const Room: React.FC<{ id: string; wall: [string, string]; table?: [string, string]; ty?: number; bokeh?: string }> = ({ id, wall, table = ["#9A6A45", "#5E3B22"], ty = 1080, bokeh = "#FFFFFF" }) => (
  <>
    <defs>
      <linearGradient id={`${id}w`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={wall[0]} /><stop offset="1" stopColor={wall[1]} /></linearGradient>
      <linearGradient id={`${id}t`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={table[0]} /><stop offset="1" stopColor={table[1]} /></linearGradient>
      <radialGradient id={`${id}v`} cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill={`url(#${id}w)`} />
    {[[180, 420, 120], [880, 300, 90], [760, 640, 60], [120, 820, 70], [960, 900, 110]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={bokeh} opacity={0.12 + (i % 2) * 0.06} />
    ))}
    <rect y={ty} width={1080} height={1920 - ty} fill={`url(#${id}t)`} />
    {Array.from({ length: 7 }, (_, i) => (
      <path key={i} d={`M 0 ${ty + 60 + i * 120} C 300 ${ty + 40 + i * 120}, 700 ${ty + 90 + i * 120}, 1080 ${ty + 50 + i * 120}`} stroke="#000" strokeOpacity={0.08} strokeWidth={4} fill="none" />
    ))}
    <rect y={ty} width={1080} height={6} fill="#FFF" opacity={0.25} />
    <rect width={1080} height={1920} fill={`url(#${id}v)`} />
  </>
);

// ───────── cenas "foto" (substituem os vídeos) ─────────
type ShotKind = "mesa" | "nome" | "arte" | "prensa" | "lava" | "duas" | "pilha" | "celular" | "presente";

const Shot: React.FC<{ kind: ShotKind; p: number }> = ({ kind, p }) => {
  if (kind === "celular") return <Phone p={p} />;
  const sway = Math.sin(p * 1.6) * 1.2;
  let inner: React.ReactNode = null;
  if (kind === "mesa") {
    inner = (
      <>
        <Room id="m" wall={["#E9DCCB", "#C9B49A"]} />
        <g transform={`rotate(${sway.toFixed(2)} 540 1100)`}>
          <Mug id="m1" cx={510} y={620} w={440} h={480} print={pHeart("Luanna")} coffee />
          <Steam cx={510} y={560} p={p} />
        </g>
      </>
    );
  } else if (kind === "nome") {
    inner = (
      <>
        <Room id="n" wall={["#F3D9DC", "#D9A7AE"]} table={["#F4F1EC", "#D8D2C8"]} />
        <g transform={`rotate(${(-3 + sway).toFixed(2)} 540 1100)`}>
          <Mug id="n1" cx={510} y={600} w={460} h={500} print={pName("Ana")} />
        </g>
      </>
    );
  } else if (kind === "arte") {
    const draw = lin(p, 0.1, 1.3);
    const fill = lin(p, 1.2, 1.5);
    const name = "Ana".slice(0, Math.floor(lin(p, 1.5, 2.1) * 3 + 0.001));
    const hs = 13;
    const curX = 420 + Math.sin(draw * Math.PI * 2) * 110;
    const curY = 640 + Math.cos(draw * Math.PI * 2) * 90;
    inner = (
      <>
        <Room id="a" wall={["#1C1C1E", "#0E0E10"]} table={["#2B2B2E", "#151517"]} ty={1150} bokeh={RED} />
        <rect x={470} y={1030} width={140} height={110} fill="#2A2A2A" />
        <rect x={380} y={1130} width={320} height={26} rx={10} fill="#333" />
        <rect x={70} y={380} width={940} height={660} rx={28} fill="#111" stroke="#333" strokeWidth={4} />
        <rect x={96} y={406} width={888} height={608} rx={10} fill="#ECECEC" />
        <rect x={96} y={406} width={888} height={56} rx={10} fill="#262626" />
        {[0, 1, 2].map((i) => <circle key={i} cx={130 + i * 34} cy={434} r={10} fill={[RED, "#888", "#888"][i]} />)}
        <text x={540} y={445} textAnchor="middle" fontSize={26} fill="#BBB" style={svgIt}>ARTE_CANECA.SVG</text>
        <rect x={160} y={520} width={760} height={344} fill={WHITE} stroke="#CCC" strokeWidth={2} />
        <rect x={180} y={540} width={720} height={304} fill="none" stroke={RED} strokeWidth={2} strokeDasharray="10 8" />
        <path d={HP} transform={`translate(${330 - 12 * hs} ${560}) scale(${hs})`} fill={RED} fillOpacity={fill} stroke={RED} strokeWidth={0.35} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <text x={690} y={740} textAnchor="middle" fontSize={150} fill={INK} style={{ fontFamily: FS, fontWeight: 700 }}>{name}</text>
        {[RED, INK, "#F3B5BC", "#FFF"].map((c, i) => <circle key={i} cx={420 + i * 80} cy={940} r={26} fill={c} stroke="#999" strokeWidth={2} />)}
        <path d={`M ${curX} ${curY} l 0 54 l 14 -14 l 12 26 l 10 -5 l -12 -25 l 20 0 Z`} fill={INK} stroke={WHITE} strokeWidth={3} opacity={p < 1.5 ? 1 : 0} />
      </>
    );
  } else if (kind === "prensa") {
    const deg = Math.round(interpolate(p, [0, 0.7], [40, 180], cl));
    const lift = k(p, 0.7, 0.4) * 330;
    const glow = 0.5 + 0.5 * Math.sin(p * 12);
    inner = (
      <>
        <Room id="p" wall={["#1A1414", "#0C0A0A"]} table={["#2A2222", "#141010"]} ty={1150} bokeh={RED} />
        <ellipse cx={540} cy={820} rx={420} ry={380} fill={RED} opacity={0.18 + 0.1 * glow} />
        <Mug id="p1" cx={500} y={660} w={380} h={420} print={pHeart("Luanna")} />
        <rect x={180} y={1100} width={720} height={60} rx={12} fill="#3A3A3A" />
        <rect x={790} y={360} width={90} height={760} rx={14} fill="#2E2E2E" />
        <rect x={804} y={560} width={62} height={130} rx={8} fill="#000" />
        <text x={835} y={640} textAnchor="middle" fontSize={34} fill={RED} style={svgIt}>{deg}°</text>
        <g transform={`translate(0 ${(-lift).toFixed(1)})`}>
          <rect x={260} y={360} width={620} height={70} rx={14} fill="#3A3A3A" />
          <rect x={270} y={680} width={460} height={380} rx={40} fill="#262626" stroke={RED} strokeOpacity={0.5 + 0.5 * glow} strokeWidth={10} />
          {[0, 1, 2].map((i) => <rect key={i} x={300} y={730 + i * 110} width={400} height={14} rx={7} fill={RED} opacity={0.35 + 0.4 * glow} />)}
        </g>
        {lift > 200
          ? [[300, 640], [720, 700], [640, 560], [330, 900]].map(([x, y], i) => {
              const s = pop(p, 1.0 + i * 0.05, 0.3) * 26;
              return <path key={i} d={`M ${x} ${y - s} L ${x + s * 0.3} ${y - s * 0.3} L ${x + s} ${y} L ${x + s * 0.3} ${y + s * 0.3} L ${x} ${y + s} L ${x - s * 0.3} ${y + s * 0.3} L ${x - s} ${y} L ${x - s * 0.3} ${y - s * 0.3} Z`} fill={WHITE} />;
            })
          : null}
      </>
    );
  } else if (kind === "lava") {
    inner = (
      <>
        <Room id="l" wall={["#DDE6EA", "#AFC0C8"]} table={["#F2F4F5", "#C9D1D5"]} ty={1100} />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={0} y={i * 110} width={1080} height={3} fill="#FFF" opacity={0.6} />)}
        <g transform={`rotate(${sway.toFixed(2)} 540 1100)`}>
          <Mug id="l1" cx={510} y={620} w={440} h={480} print={pBand("Amor")} />
        </g>
        {Array.from({ length: 16 }, (_, i) => {
          const x = 200 + ((i * 263) % 680);
          const y = 300 + (((p * 900 + i * 157) % 900));
          return <path key={i} d={`M ${x} ${y} q 20 36 0 48 q -20 -12 0 -48 Z`} fill="#FFFFFF" fillOpacity={0.85} stroke="#7FA6B8" strokeWidth={2} />;
        })}
        {[[300, 700], [760, 820], [700, 560]].map(([x, y], i) => {
          const s = 20 + 14 * Math.max(0, Math.sin(p * 6 + i * 2));
          return <path key={i} d={`M ${x} ${y - s} L ${x + s * 0.3} ${y - s * 0.3} L ${x + s} ${y} L ${x + s * 0.3} ${y + s * 0.3} L ${x} ${y + s} L ${x - s * 0.3} ${y + s * 0.3} L ${x - s} ${y} L ${x - s * 0.3} ${y - s * 0.3} Z`} fill={WHITE} />;
        })}
      </>
    );
  } else if (kind === "duas") {
    inner = (
      <>
        <Room id="d" wall={["#C4000E", "#6E0008"]} table={["#F4F1EC", "#CFC8BD"]} ty={1000} bokeh="#FFB3B8" />
        <g transform={`rotate(${(-2 + sway).toFixed(2)} 320 980)`}>
          <Mug id="d1" cx={300} y={560} w={340} h={400} print={pName("Ana")} />
        </g>
        <g transform={`rotate(${(2 - sway).toFixed(2)} 760 980)`}>
          <Mug id="d2" cx={740} y={560} w={340} h={400} print={pName("Léo")} />
        </g>
      </>
    );
  } else if (kind === "pilha") {
    const prints: (Print | undefined)[] = [pHeart("Mãe"), pBand("Pai", INK), pName("Bia"), pDots, pBand("Vovó"), pHeart("Amor", INK), pName("Lu"), pBand("Time", INK), pHeart("Você")];
    const gone = [4, 0, 8, 2, 6];
    inner = (
      <>
        <Room id="s" wall={["#2A2626", "#141212"]} table={["#2A2626", "#141212"]} ty={1920} bokeh={RED} />
        {[0, 1, 2].map((row) => (
          <g key={row}>
            {[0, 1, 2].map((c) => {
              const i = row * 3 + c;
              const gi = gone.indexOf(i);
              const out = gi < 0 ? 0 : k(p, 0.4 + gi * 0.3, 0.3);
              const cx = 230 + c * 300;
              const base = 600 + row * 280;
              return (
                <g key={c} opacity={1 - out} transform={`translate(${(out * 60).toFixed(1)} ${(-out * 40).toFixed(1)})`}>
                  <Mug id={`s${i}`} cx={cx} y={base - 220} w={190} h={210} print={prints[i]} shadow={false} />
                </g>
              );
            })}
            <rect x={60} y={600 + row * 280} width={960} height={30} rx={6} fill="#8A5A38" />
            <rect x={60} y={630 + row * 280} width={960} height={10} fill="#000" opacity={0.4} />
          </g>
        ))}
        <g transform={`translate(540 760) rotate(-6) scale(${(pop(p, 0.75, 0.4) * (1 + 0.05 * Math.sin(p * 8))).toFixed(3)})`}>
          <rect x={-150} y={-62} width={300} height={124} rx={12} fill={RED} stroke={WHITE} strokeWidth={6} />
          <text x={0} y={-10} textAnchor="middle" fontSize={44} fill={WHITE} style={svgIt}>ÚLTIMAS</text>
          <text x={0} y={40} textAnchor="middle" fontSize={44} fill={WHITE} style={svgIt}>UNIDADES</text>
        </g>
      </>
    );
  } else if (kind === "presente") {
    const rise = k(p, 0.15, 0.7);
    inner = (
      <>
        <Room id="g" wall={["#E3101F", "#7A0008"]} table={["#2A1A1A", "#120A0A"]} ty={1180} bokeh="#FFC2C6" />
        <rect x={250} y={860} width={580} height={70} rx={10} fill="#5A0008" />
        <g transform={`translate(0 ${((1 - rise) * 260).toFixed(1)})`}>
          <Mug id="g1" cx={520} y={540} w={360} h={400} print={pHeart("Para você")} shadow={false} />
        </g>
        <rect x={270} y={880} width={540} height={320} rx={14} fill={WHITE} />
        <rect x={505} y={880} width={70} height={320} fill={INK} />
        <rect x={270} y={880} width={540} height={30} fill="#000" opacity={0.12} />
        {Array.from({ length: 28 }, (_, i) => {
          const x = (i * 137) % 1080;
          const y = ((p * 420 + i * 97) % 1300) + 120;
          return <rect key={i} x={x} y={y} width={18} height={34} rx={4} fill={[WHITE, INK, "#FFD6DA"][i % 3]} transform={`rotate(${(p * 200 + i * 40) % 360} ${x + 9} ${y + 17})`} />;
        })}
      </>
    );
  }
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {inner}
    </svg>
  );
};

// tela de conversa no WhatsApp com a Luanna (sem número)
const Phone: React.FC<{ p: number }> = ({ p }) => {
  const msgs: { me: boolean; txt: string; at: number }[] = [
    { me: true, txt: "Oi! Quero 2 canecas com foto", at: 0.15 },
    { me: false, txt: "Oi! Manda a foto e o nome que a gente cria a arte pra você", at: 0.75 },
    { me: true, txt: "Amei!! Vou mandar agora", at: 1.5 },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #5A3A2A 0%, #2A1A12 60%, #100A08 100%)" }}>
      {[[160, 380, 200], [900, 260, 140], [880, 1000, 180]].map(([x, y, r], i) => (
        <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "rgba(255,200,150,0.12)" }} />
      ))}
      <div style={{ position: "absolute", left: 230, top: 300, width: 620, height: 1180, borderRadius: 72, background: "#111", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", transform: `rotate(${(-3 + Math.sin(p * 1.5)).toFixed(2)}deg)`, padding: 20, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 54, overflow: "hidden", background: "#ECE5DD", position: "relative" }}>
          <div style={{ height: 150, background: "#1F6E5E", display: "flex", alignItems: "center", gap: 20, padding: "40px 28px 0", boxSizing: "border-box" }}>
            <div style={{ width: 78, height: 78, borderRadius: "50%", background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <MugIcon s={50} />
            </div>
            <div>
              <div style={{ ...it(34), textTransform: "none", fontStyle: "normal" }}>Luanna Canecas</div>
              <div style={{ fontFamily: FI, fontSize: 24, color: "#CDE8E2", marginTop: 6 }}>online</div>
            </div>
          </div>
          <div style={{ padding: "36px 26px", display: "flex", flexDirection: "column", gap: 24 }}>
            {msgs.map((m, i) => {
              const e = pop(p, m.at, 0.35);
              return (
                <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: 440, background: m.me ? "#DCF8C6" : WHITE, borderRadius: 22, padding: "20px 24px", fontFamily: FI, fontStyle: "normal", fontSize: 34, lineHeight: 1.25, color: "#1A1A1A", boxShadow: "0 3px 6px rgba(0,0,0,0.12)", opacity: p >= m.at ? 1 : 0, transform: `scale(${e.toFixed(3)})`, transformOrigin: m.me ? "100% 100%" : "0% 100%" }}>
                  {m.txt}
                  {i === 2 ? <svg width={34} height={34} viewBox="0 0 24 24" style={{ verticalAlign: "-6px", marginLeft: 8 }}><path d={HP} fill={RED} /></svg> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MugIcon: React.FC<{ s: number; c?: string; heart?: string }> = ({ s, c = WHITE, heart = RED }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M70 34 C92 34 92 72 70 72" fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" />
    <path d="M18 26 H74 V78 Q74 90 62 90 H30 Q18 90 18 78 Z" fill={c} />
    <path d={HP} transform="translate(30 42) scale(1.35)" fill={heart} />
  </svg>
);

// logo: selo vermelho com caneca + LUANNA + tarja "canecas personalizadas"
const Logo: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={(w * 300) / 900} viewBox="0 0 900 300" style={{ display: "block", overflow: "visible" }}>
    <circle cx={140} cy={150} r={124} fill={RED} stroke={WHITE} strokeWidth={10} />
    <g transform="translate(55 60) scale(1.7)">
      <path d="M70 34 C92 34 92 72 70 72" fill="none" stroke={WHITE} strokeWidth={10} strokeLinecap="round" />
      <path d="M18 26 H74 V78 Q74 90 62 90 H30 Q18 90 18 78 Z" fill={WHITE} />
      <path d={HP} transform="translate(30 42) scale(1.35)" fill={RED} />
    </g>
    <text x={300} y={180} fontSize={140} fill={WHITE} textLength={560} lengthAdjust="spacingAndGlyphs" style={svgIt}>LUANNA</text>
    <g transform="skewX(-10)">
      <rect x={340} y={208} width={560} height={64} fill={WHITE} />
    </g>
    <text x={312} y={255} fontSize={38} fill={RED} textLength={510} lengthAdjust="spacingAndGlyphs" style={svgIt}>CANECAS PERSONALIZADAS</text>
  </svg>
);

// ───────── cenas "foto" em tela cheia ─────────
type In = "flash" | "stripe" | "punch" | "slideL" | "slideR" | "cut";
type Seg = { a: number; b: number; kind: ShotKind; zin?: boolean; enter: In };
const SEGS: Seg[] = [
  { a: 1.4, b: 3.05, kind: "mesa", enter: "cut" },
  { a: 4.42, b: 6.05, kind: "nome", enter: "punch", zin: true },
  { a: 9.75, b: 12.24, kind: "arte", enter: "cut", zin: true },
  { a: 14.05, b: 15.28, kind: "prensa", enter: "punch" },
  { a: 15.28, b: 16.8, kind: "lava", enter: "slideR", zin: true },
  { a: 16.8, b: 18.22, kind: "duas", enter: "flash" },
  { a: 22.62, b: 24.9, kind: "pilha", enter: "cut", zin: true },
  { a: 26.68, b: 29.55, kind: "celular", enter: "cut" },
  { a: 29.55, b: 32.24, kind: "presente", enter: "slideL", zin: true },
];
// cenas desenhadas (as cenas "foto" aparecem fora delas)
const MS = { hook: [0, 1.4], gift: [3.05, 4.42], bem: [6.05, 9.75], ano: [12.24, 14.05], price: [18.22, 22.62], timer: [24.9, 26.68] } as const;
const PRICE = { a: MS.price[0], b: MS.price[1] };
const inM = (t: number) => Object.values(MS).some(([a, b]) => t >= a && t < b);
const FIM = 32.24;

const Clip: React.FC<{ t: number; s: Seg }> = ({ t, s }) => {
  const tail = 0.3; // a cena anterior continua por baixo enquanto a próxima entra
  if (t < s.a - 0.01 || t > s.b + tail) return null;
  const u = lin(t, s.a, s.b + tail);
  const z = s.zin ? 1.04 + 0.1 * u : 1.15 - 0.09 * u;
  let tx = 0;
  let extra = 1;
  if (s.enter === "slideL" || s.enter === "slideR") tx = (1 - k(t, s.a, 0.32)) * 1080 * (s.enter === "slideL" ? 1 : -1);
  if (s.enter === "punch") extra = 1 + 0.28 * (1 - k(t, s.a, 0.3));
  return (
    <AbsoluteFill style={{ transform: `translateX(${tx.toFixed(1)}px)`, overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${(z * extra).toFixed(4)})` }}>
        <Shot kind={s.kind} p={Math.max(0, t - s.a)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Flash: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at || t > at + 0.25) return null;
  return <AbsoluteFill style={{ background: WHITE, opacity: 0.85 * (1 - lin(t, at, at + 0.25)) }} />;
};
const Stripe: React.FC<{ t: number; at: number; i: number }> = ({ t, at, i }) => {
  const d = 0.2;
  if (t < at - d || t > at + d) return null;
  const dir = i % 2 ? -1 : 1;
  const x = (lin(t, at - d, at + d) * 2 - 1) * 2100 * dir;
  return (
    <div style={{ position: "absolute", left: 540 - 800, top: -300, width: 1600, height: 2520, transform: `translateX(${x.toFixed(0)}px) skewX(${-16 * dir}deg)`, background: RED, boxShadow: `${110 * dir}px 0 0 ${WHITE}, ${-110 * dir}px 0 0 ${DARK_RED}` }} />
  );
};

// ───────── lettering: cada frase no mesmo lugar; a anterior some inteira antes de a próxima entrar ─────────
type Ln = { w: string; at: number; tag?: boolean; size?: number };
type Phrase = { lines: Ln[]; out: number; heart?: number; badge?: number };
const PH: Phrase[] = [
  { lines: [{ w: "A Luanna", at: 1.4 }, { w: "Resolve", at: 2.55, tag: true }], out: 2.85 },
  { lines: [{ w: "Feito para", at: 4.45 }, { w: "Quem você ama", at: 5.13, tag: true }], out: 5.85, heart: 5.13 },
  { lines: [{ w: "Arte criada", at: 9.78 }, { w: "Por designer", at: 10.62, tag: true }], out: 12.04 },
  { lines: [{ w: "Impressão em", at: 14.1 }, { w: "Sublimação", at: 14.66, tag: true }], out: 15.1 },
  { lines: [{ w: "Cores que", at: 15.3 }, { w: "Não desbotam", at: 15.42, tag: true }], out: 16.3 },
  { lines: [{ w: "Leve duas", at: 16.48 }, { w: "Canecas", at: 17.16, tag: true, size: 120 }], out: 18.02, badge: 16.48 },
  { lines: [{ w: "Mas", at: 22.66 }, { w: "Corra!", at: 22.98, tag: true, size: 130 }], out: 24.7 },
  { lines: [{ w: "Garanta já sua", at: 29.58 }, { w: "Condição especial", at: 30.43, tag: true }], out: 32.04 },
];
const fit = (l: Ln) => l.size ?? Math.min(l.tag ? 112 : 70, Math.floor((COL - (l.tag ? 80 : 0)) / (l.w.length * (l.tag ? 0.6 : 0.56))));

const Heart: React.FC<{ s: number; c?: string }> = ({ s, c = RED }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d={HP} fill={c} /></svg>
);

const Lettering: React.FC<{ t: number }> = ({ t }) => (
  <>
    {PH.map((p, i) => {
      const first = p.lines[0].at;
      const out = p.out;
      if (t < first - 0.02 || t > out + 0.18) return null;
      const o = lin(t, out, out + 0.16);
      return (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 1300, height: 330, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, opacity: 1 - o }}>
          {p.badge !== undefined ? (
            <div style={{ position: "absolute", top: -250, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${pop(t, p.badge, 0.5).toFixed(3)}) rotate(${(-8 + 8 * k(t, p.badge, 0.6)).toFixed(1)}deg)` }}>
              <div style={{ width: 210, height: 210, borderRadius: "50%", background: RED, border: `8px solid ${WHITE}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
                <div style={{ ...it(110), marginLeft: -8 }}>2X</div>
              </div>
            </div>
          ) : null}
          {p.heart !== undefined ? (
            <div style={{ position: "absolute", top: -96, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${pop(t, p.heart, 0.5).toFixed(3)})` }}>
              <Heart s={96} />
            </div>
          ) : null}
          {p.lines.map((l, j) => {
            const s = fit(l);
            if (!l.tag) {
              const e = k(t, l.at, 0.4);
              return <div key={j} style={{ ...it(s), textShadow: "0 4px 18px rgba(0,0,0,0.7)", opacity: Math.min(1, e * 2), transform: `translateX(${((1 - e) * -120).toFixed(1)}px)` }}>{l.w}</div>;
            }
            const e = k(t, l.at, 0.42);
            const tx = interpolate(t, [l.at + 0.08, l.at + 0.36], [0, 1], { ...cl, easing: OUT });
            return (
              <div key={j} style={{ background: WHITE, padding: `${s * 0.12}px ${s * 0.36}px ${s * 0.18}px`, transform: `skewX(-10deg) scaleX(${e.toFixed(3)})`, boxShadow: `0 16px 40px rgba(0,0,0,0.45), 12px 12px 0 ${RED}` }}>
                <div style={{ ...it(s, RED), transform: "skewX(10deg)", opacity: tx }}>{l.w}</div>
              </div>
            );
          })}
        </div>
      );
    })}
  </>
);

// ───────── WhatsApp (26.71–29.4) ─────────
const WaIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 32 32"><path fill={WHITE} d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.2c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4.1 1.3 1.3-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.3 9.8 10.1 5.1 16 5.1s10.7 4.7 10.7 10.6S21.9 26.2 16 26.2zm5.9-7.9c-.3-.2-1.9-1-2.2-1.1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8 0 1.6 1.2 3.2 1.4 3.4.2.2 2.3 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" /></svg>
);
const Whats: React.FC<{ t: number }> = ({ t }) => {
  const a = 26.71, b = 29.4;
  if (t < a - 0.02 || t > b + 0.2) return null;
  const o = lin(t, b, b + 0.16);
  const press = 1 - 0.08 * Math.max(0, 1 - Math.abs(t - 27.45) / 0.12);
  const ring = lin(t, 27.45, 28.1);
  const sub = k(t, 28.18, 0.4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1290, height: 360, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, opacity: 1 - o }}>
      <div style={{ position: "relative", transform: `scale(${(pop(t, a, 0.5) * press).toFixed(3)})` }}>
        {t > 27.45 ? <div style={{ position: "absolute", inset: 0, borderRadius: 999, border: `6px solid ${GREEN}`, opacity: 1 - ring, transform: `scale(${(1 + ring * 0.35).toFixed(3)})` }} /> : null}
        <div style={{ display: "flex", alignItems: "center", gap: 22, background: GREEN, borderRadius: 999, padding: "24px 46px 26px 34px", boxShadow: "0 18px 44px rgba(0,0,0,0.5)" }}>
          <WaIcon s={70} />
          <div style={it(56)}>Clique no WhatsApp</div>
        </div>
      </div>
      <div style={{ ...it(62), textShadow: "0 4px 18px rgba(0,0,0,0.7)", opacity: Math.min(1, sub * 2), transform: `translateY(${((1 - sub) * 40).toFixed(1)}px)` }}>Fale com a Luanna</div>
    </div>
  );
};

// ───────── fundo das cenas de motion: preto com faixas diagonais vermelhas ─────────
const Stripes: React.FC<{ t: number }> = ({ t }) => {
  const d = Math.sin(t * 0.6) * 50;
  const bars: [number, number, string, number][] = [
    [760, 260, RED, 1],
    [520, 120, DARK_RED, 0.9],
    [1040, 300, "#8E000C", 0.55],
    [-120, 180, DARK_RED, 0.6],
  ];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(170deg, #0A0A0A 0%, #12060A 55%, #2A0006 100%)", overflow: "hidden" }}>
      {bars.map(([x, w, col, op], i) => (
        <div key={i} style={{ position: "absolute", left: x + d * (i % 2 ? 1 : -1), top: -300, width: w, height: 2600, background: col, opacity: op, transform: "skewX(-24deg)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, height: 700, top: -700 + ((t * (0.3 + i * 0.06) + i * 0.31) % 1) * 3300, background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0) 100%)" }} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ───────── preço (18.22–22.62) ─────────
const Price: React.FC<{ t: number }> = ({ t }) => {
  const { a, b } = PRICE;
  if (t < a || t >= b + 0.01) return null;
  const cam = 1 + 0.05 * lin(t, a, b);
  const big = k(t, 19.78, 0.32);
  const top: [string, number][] = [["2 canecas", a + 0.1], ["Personalizadas", a + 0.3]];
  const bottom: [string, number][] = [["Com sua foto", 20.6], ["Nome e frase", 20.85]];
  return (
    <AbsoluteFill>
      <Stripes t={t} />
      <AbsoluteFill style={{ transform: `scale(${cam.toFixed(4)}) translateY(${(Math.sin(t * 1.4) * 8).toFixed(1)}px)`, transformOrigin: "50% 45%" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", gap: 24 }}>
          {top.map(([w, at]) => (
            <div key={w} style={{ ...it(40, WHITE), border: `4px solid ${WHITE}`, borderRadius: 14, padding: "12px 24px 14px", opacity: k(t, at, 0.3), transform: `translateY(${((1 - k(t, at, 0.35)) * -40).toFixed(1)}px)` }}>{w}</div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: k(t, 18.22, 0.3), transform: `translateX(${((1 - k(t, 18.22, 0.4)) * -140).toFixed(1)}px)` }}>
          <div style={it(92)}>Por apenas</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 14, opacity: t >= 19.78 ? Math.min(1, big * 3) : 0, transform: `scale(${(1.6 - 0.6 * big).toFixed(3)})` }}>
          <div style={{ ...it(96), marginTop: 40, textShadow: `5px 5px 0 ${INK}` }}>R$</div>
          <div style={{ ...it(280), letterSpacing: "-0.04em", textShadow: `8px 8px 0 ${INK}, 0 0 50px rgba(0,0,0,0.55)` }}>59,90</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center" }}>
          <div style={{ background: WHITE, padding: "14px 46px 20px", transform: `skewX(-10deg) scaleX(${k(t, 21.42, 0.4).toFixed(3)})`, boxShadow: `12px 12px 0 ${RED}` }}>
            <div style={{ ...it(96, RED), transform: "skewX(10deg)", opacity: lin(t, 21.5, 21.75) }}>as duas</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1340, display: "flex", justifyContent: "center", gap: 26 }}>
          {bottom.map(([w, at]) => (
            <div key={w} style={{ ...it(38, INK), background: WHITE, borderRadius: 999, padding: "14px 28px 16px", transform: `scale(${pop(t, at, 0.4).toFixed(3)})` }}>{w}</div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────── encerramento (32.24–fim) ─────────
const Fim: React.FC<{ t: number }> = ({ t }) => {
  if (t < FIM) return null;
  const e = pop(t, FIM + 0.05, 0.6);
  return (
    <AbsoluteFill>
      <Stripes t={t} />
      <AbsoluteFill style={{ transform: `scale(${(1 + 0.04 * lin(t, FIM, END)).toFixed(4)})` }}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 480, height: 640, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.75) 45%, rgba(0,0,0,0) 72%)", opacity: Math.min(1, e * 2) }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 660, display: "flex", justifyContent: "center", opacity: Math.min(1, e * 2), transform: `scale(${e.toFixed(3)})` }}>
          <div style={{ filter: "drop-shadow(0 18px 40px rgba(0,0,0,0.6))", marginLeft: -30 }}><Logo w={840} /></div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center" }}>
          <div style={{ background: WHITE, padding: "16px 48px 22px", transform: `skewX(-10deg) scaleX(${k(t, 33.48, 0.45).toFixed(3)})`, boxShadow: `12px 12px 0 ${RED}` }}>
            <div style={{ ...it(68, RED), transform: "skewX(10deg)", opacity: lin(t, 33.56, 33.85) }}>Arte que emociona!</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1290, display: "flex", justifyContent: "center", transform: `scale(${pop(t, 34.6, 0.45).toFixed(3)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, background: GREEN, borderRadius: 999, padding: "16px 40px 18px 28px" }}>
            <WaIcon s={58} />
            <div style={it(48)}>Chame no WhatsApp</div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────── cenas desenhadas ─────────
type Cam = "in" | "out" | "left" | "right" | "tilt";
const RedBg: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: `linear-gradient(165deg, #F01020 0%, ${RED} 45%, #7A0008 100%)`, overflow: "hidden" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: -400 + i * 520 + ((t * 60) % 520), top: -300, width: 90 - i * 22, height: 2600, background: "rgba(255,255,255,0.10)", transform: "skewX(-24deg)" }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 700, background: "linear-gradient(180deg, rgba(60,0,4,0) 0%, rgba(60,0,4,0.55) 100%)" }} />
  </AbsoluteFill>
);
const MScene: React.FC<{ t: number; a: number; b: number; bg: "dark" | "red"; cam: Cam; children: React.ReactNode }> = ({ t, a, b, bg, cam, children }) => {
  if (t < a || t >= b) return null;
  const u = lin(t, a, b);
  const e = interpolate(u, [0, 1], [0, 1], { easing: Easing.inOut(Easing.sin) });
  const sway = Math.sin((t - a) * 2.2);
  const tr =
    cam === "in" ? `scale(${(1 + 0.14 * e).toFixed(4)}) translateY(${(sway * 10).toFixed(1)}px)`
    : cam === "out" ? `scale(${(1.16 - 0.14 * e).toFixed(4)}) rotate(${(sway * 0.8).toFixed(2)}deg)`
    : cam === "left" ? `translateX(${(70 - 140 * e).toFixed(1)}px) scale(1.08)`
    : cam === "right" ? `translateX(${(-25 + 50 * e).toFixed(1)}px) scale(${(1.0 + 0.08 * e).toFixed(4)}) translateY(${(sway * 8).toFixed(1)}px)`
    : `rotate(${(-2.5 + 5 * e).toFixed(2)}deg) scale(${(1.06 + 0.06 * e).toFixed(4)})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {bg === "dark" ? <Stripes t={t} /> : <RedBg t={t} />}
      <AbsoluteFill style={{ transform: tr, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
const Row: React.FC<{ top: number; children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ top, children, gap = 0, style }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", alignItems: "center", gap, ...style }}>{children}</div>
);
const Tag: React.FC<{ t: number; at: number; w: string; size: number; shadow?: string }> = ({ t, at, w, size, shadow = RED }) => (
  <div style={{ background: WHITE, padding: `${size * 0.12}px ${size * 0.36}px ${size * 0.18}px`, transform: `skewX(-10deg) scaleX(${k(t, at, 0.42).toFixed(3)})`, boxShadow: `0 16px 40px rgba(0,0,0,0.35), 12px 12px 0 ${shadow}` }}>
    <div style={{ ...it(size, RED), transform: "skewX(10deg)", opacity: interpolate(t, [at + 0.08, at + 0.36], [0, 1], { ...cl, easing: OUT }) }}>{w}</div>
  </div>
);
const Line: React.FC<{ t: number; at: number; w: string; size: number }> = ({ t, at, w, size }) => {
  const e = k(t, at, 0.4);
  return <div style={{ ...it(size), textShadow: "0 4px 18px rgba(0,0,0,0.45)", opacity: Math.min(1, e * 2), transform: `translateX(${((1 - e) * -120).toFixed(1)}px)` }}>{w}</div>;
};

// 0–1.4: SEM IDEIA DE / PRESENTE?
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = MS.hook;
  const at = 0.79;
  const e = k(t, at, 0.28);
  const shake = t > at && t < at + 0.25 ? Math.sin(t * 90) * 10 * (1 - lin(t, at, at + 0.25)) : 0;
  const ring = lin(t, at, at + 0.5);
  return (
    <MScene t={t} a={a} b={b} bg="dark" cam="in">
      <AbsoluteFill style={{ transform: `translate(${shake.toFixed(1)}px, ${(-shake * 0.6).toFixed(1)}px)` }}>
        {t > at ? <div style={{ position: "absolute", left: 540 - 420, top: 1000 - 420, width: 840, height: 840, borderRadius: "50%", border: `${(24 * (1 - ring)).toFixed(1)}px solid ${WHITE}`, opacity: 0.8 * (1 - ring), transform: `scale(${(0.3 + 1.1 * ring).toFixed(3)})` }} /> : null}
        <Row top={760}><Line t={t} at={0.15} w="Sem ideia de" size={84} /></Row>
        <Row top={900} style={{ opacity: t >= at ? Math.min(1, e * 3) : 0, transform: `scale(${(1.8 - 0.8 * e).toFixed(3)})` }}>
          <div style={{ background: WHITE, padding: "20px 52px 28px", transform: "skewX(-10deg)", boxShadow: `14px 14px 0 ${RED}, 0 24px 60px rgba(0,0,0,0.5)` }}>
            <div style={{ ...it(120, RED), transform: "skewX(10deg)" }}>Presente?</div>
          </div>
        </Row>
      </AbsoluteFill>
    </MScene>
  );
};

// 3.05–4.42: UM PRESENTE ESPECIAL (caixa abrindo)
const Gift: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = MS.gift;
  const open = k(t, 3.62, 0.4);
  const inn = pop(t, 3.1, 0.5);
  const HEARTS = [[-190, -330, 70, 0], [150, -400, 90, 0.06], [-40, -480, 110, 0.12], [230, -250, 60, 0.18], [-260, -180, 56, 0.24]];
  return (
    <MScene t={t} a={a} b={b} bg="red" cam="tilt">
      <Row top={380}><Line t={t} at={3.07} w="Um presente" size={88} /></Row>
      <Row top={510}><Tag t={t} at={3.59} w="Especial" size={120} shadow={INK} /></Row>
      <div style={{ position: "absolute", left: 540 - 230, top: 930, width: 460, height: 520, transform: `scale(${(1.15 * inn).toFixed(3)})`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "absolute", left: 30, top: 220, width: 400, height: 300, background: WHITE, borderRadius: 14, boxShadow: "0 24px 50px rgba(60,0,0,0.45)" }}>
          <div style={{ position: "absolute", left: 165, top: 0, width: 70, height: 300, background: INK }} />
        </div>
        <div style={{ position: "absolute", left: 10, top: 130, width: 440, height: 100, transform: `translate(${(-20 * open).toFixed(1)}px, ${(-55 * open).toFixed(1)}px) rotate(${(-14 * open).toFixed(1)}deg)`, transformOrigin: "0% 100%" }}>
          <div style={{ position: "absolute", inset: 0, background: WHITE, borderRadius: 14, boxShadow: "0 14px 30px rgba(60,0,0,0.35)" }} />
          <div style={{ position: "absolute", left: 185, top: 0, width: 70, height: 100, background: INK }} />
          <div style={{ position: "absolute", left: 120, top: -70, width: 100, height: 80, border: `22px solid ${INK}`, borderRadius: "50% 50% 10% 50%", transform: "rotate(-20deg)", boxSizing: "border-box" }} />
          <div style={{ position: "absolute", left: 220, top: -70, width: 100, height: 80, border: `22px solid ${INK}`, borderRadius: "50% 50% 50% 10%", transform: "rotate(20deg)", boxSizing: "border-box" }} />
        </div>
        {/* sai uma caneca da caixa, com corações em volta */}
        {t > 3.66 ? (
          <div style={{ position: "absolute", left: 230 - 95, top: 150 - 300 * k(t, 3.66, 0.5), opacity: Math.min(1, k(t, 3.66, 0.5) * 2), transform: `rotate(${(-10 + 10 * k(t, 3.66, 0.6)).toFixed(1)}deg)`, filter: "drop-shadow(0 14px 24px rgba(60,0,0,0.5))" }}>
            <MugIcon s={190} c={WHITE} />
          </div>
        ) : null}
        {HEARTS.map(([x, y, sz, d], i) => {
          const h = k(t, 3.66 + d, 0.6);
          return t > 3.66 + d ? (
            <div key={i} style={{ position: "absolute", left: 230 - sz / 2 + x * h, top: 200 + y * 0.55 * h, opacity: Math.min(1, h * 2), transform: `scale(${(0.3 + 0.7 * h).toFixed(3)}) rotate(${(x / 20).toFixed(0)}deg)` }}><Heart s={sz} c={i % 2 ? WHITE : "#FFD6DA"} /></div>
          ) : null;
        })}
      </div>
    </MScene>
  );
};

// 6.05–9.75: PERSONALIZE COM / SUA FOTO / SEU NOME
const CameraIcon: React.FC<{ s: number; t: number }> = ({ s, t }) => {
  const flash = Math.max(0, 1 - Math.abs(((t * 1.3) % 1) - 0.5) * 8);
  return (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <path d="M34 24 L40 14 H60 L66 24 Z" fill={WHITE} />
      <rect x={10} y={24} width={80} height={60} rx={10} fill={WHITE} />
      <circle cx={50} cy={54} r={20} fill={RED} />
      <circle cx={50} cy={54} r={11} fill={WHITE} />
      <circle cx={76} cy={34} r={5} fill={RED} opacity={0.4 + 0.6 * flash} />
    </svg>
  );
};
const PenIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <g transform="rotate(45 50 50)">
      <rect x={40} y={8} width={20} height={64} rx={3} fill={WHITE} />
      <rect x={40} y={20} width={20} height={6} fill={RED} />
      <polygon points="40,72 60,72 50,92" fill={WHITE} />
      <polygon points="46,84 54,84 50,92" fill={RED} />
    </g>
  </svg>
);
const IconCircle: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => (
  <div style={{ width: 230, height: 230, flexShrink: 0, borderRadius: "50%", background: RED, border: `8px solid ${WHITE}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px rgba(0,0,0,0.5)", transform: `scale(${pop(t, at, 0.5).toFixed(3)}) rotate(${(-25 + 25 * k(t, at, 0.6)).toFixed(1)}deg)` }}>{children}</div>
);
const Bem: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = MS.bem;
  return (
    <MScene t={t} a={a} b={b} bg="dark" cam="right">
      <Row top={540}><Line t={t} at={6.09} w="Personalize com" size={74} /></Row>
      <div style={{ position: "absolute", left: 0, right: 0, top: 730, display: "flex", flexDirection: "column", alignItems: "center", gap: 110 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 32, width: 780 }}>
          <IconCircle t={t} at={6.55}><CameraIcon s={150} t={t} /></IconCircle>
          <Tag t={t} at={7.03} w="Sua foto" size={86} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 32, width: 780, opacity: t >= 7.95 ? 1 : 0 }}>
          <IconCircle t={t} at={7.99}><div style={{ transform: `rotate(${(Math.sin(t * 20) * 4 * (1 - lin(t, 8.0, 8.8))).toFixed(1)}deg)` }}><PenIcon s={150} /></div></IconCircle>
          <Tag t={t} at={8.53} w="Seu nome" size={86} />
        </div>
      </div>
    </MScene>
  );
};

// 12.24–14.05: PRESENTE PARA O ANO TODO (calendário marcando os 12 meses)
const Ano: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = MS.ano;
  const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  const inn = pop(t, 12.3, 0.5);
  return (
    <MScene t={t} a={a} b={b} bg="red" cam="out">
      <Row top={360}><Line t={t} at={12.26} w="Presente para" size={88} /></Row>
      <div style={{ position: "absolute", left: 540 - 330, top: 510, width: 660, height: 640, background: WHITE, borderRadius: 30, overflow: "hidden", boxShadow: `0 30px 60px rgba(60,0,0,0.45), 14px 14px 0 ${INK}`, transform: `scale(${inn.toFixed(3)}) rotate(${(-6 + 6 * k(t, 12.3, 0.6)).toFixed(1)}deg)` }}>
        <div style={{ height: 130, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={it(70)}>Toda data</div></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, padding: 26 }}>
          {MONTHS.map((m, i) => {
            const at = 12.62 + i * 0.085;
            const on = pop(t, at, 0.3);
            return (
              <div key={m} style={{ height: 140, borderRadius: 16, background: t >= at ? RED : "#F1E3E4", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${(t >= at ? 0.85 + 0.15 * on : 1).toFixed(3)})` }}>
                <div style={{ ...it(46, t >= at ? WHITE : "#B9A3A5") }}>{m}</div>
              </div>
            );
          })}
        </div>
      </div>
      <Row top={1250}><Tag t={t} at={12.63} w="O ano todo" size={112} shadow={INK} /></Row>
    </MScene>
  );
};

// 24.9–26.68: TEMPO LIMITADO (cronômetro)
const Timer: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = MS.timer;
  const u = lin(t, a, b + 0.3);
  const inn = pop(t, a + 0.02, 0.45);
  const R0 = 220, C = 2 * Math.PI * R0;
  const tick = Math.floor((t - a) * 6);
  return (
    <MScene t={t} a={a} b={b} bg="dark" cam="in">
      <div style={{ position: "absolute", left: 540 - 280, top: 480, width: 560, height: 620, transform: `scale(${inn.toFixed(3)}) rotate(${(Math.sin(t * 40) * 2 * (1 - lin(t, a, a + 0.6))).toFixed(1)}deg)` }}>
        <div style={{ position: "absolute", left: 240, top: 0, width: 80, height: 50, background: WHITE, borderRadius: 10 }} />
        <div style={{ position: "absolute", left: 265, top: 40, width: 30, height: 40, background: WHITE }} />
        <svg width={560} height={560} viewBox="0 0 560 560" style={{ position: "absolute", left: 0, top: 60 }}>
          <circle cx={280} cy={280} r={262} fill={WHITE} />
          <circle cx={280} cy={280} r={R0} fill="none" stroke="#F1E3E4" strokeWidth={34} />
          <circle cx={280} cy={280} r={R0} fill="none" stroke={RED} strokeWidth={34} strokeDasharray={C} strokeDashoffset={C * u} transform="rotate(-90 280 280)" strokeLinecap="round" />
          <line x1={280} y1={280} x2={280} y2={110} stroke={INK} strokeWidth={16} strokeLinecap="round" transform={`rotate(${tick * 30} 280 280)`} />
          <circle cx={280} cy={280} r={22} fill={RED} />
        </svg>
      </div>
      <Row top={1200}><Tag t={t} at={24.96} w="Tempo limitado" size={84} /></Row>
    </MScene>
  );
};

// brilho extra do preço: anel e raios quando o 59,90 bate
const PriceBurst: React.FC<{ t: number }> = ({ t }) => {
  const at = 19.78;
  if (t < at || t > at + 0.9) return null;
  const u = lin(t, at, at + 0.7);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 450, top: 850 - 450, width: 900, height: 900, borderRadius: "50%", border: `${(20 * (1 - u)).toFixed(1)}px solid ${WHITE}`, opacity: 0.85 * (1 - u), transform: `scale(${(0.35 + 0.9 * u).toFixed(3)})` }} />
      {Array.from({ length: 10 }, (_, i) => {
        const ang = (i / 10) * 360;
        return <div key={i} style={{ position: "absolute", left: 540 - 6, top: 850 - 60, width: 12, height: 120, borderRadius: 6, background: i % 2 ? WHITE : RED, opacity: 1 - u, transform: `rotate(${ang}deg) translateY(${(-260 - 260 * u).toFixed(0)}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

// trocas: faixa ao entrar numa cena desenhada, clarão (branco ou vermelho) ao voltar para as cenas "foto"
const TR: [number, "stripe" | "flash" | "redflash"][] = [
  [1.4, "flash"], [3.05, "stripe"], [4.42, "redflash"], [6.05, "stripe"], [9.75, "flash"], [12.24, "stripe"], [14.05, "redflash"],
  [18.22, "stripe"], [22.62, "flash"], [24.9, "stripe"], [26.68, "redflash"], [32.24, "stripe"],
];
const RedFlash: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at || t > at + 0.3) return null;
  return <AbsoluteFill style={{ background: RED, opacity: 0.9 * (1 - lin(t, at, at + 0.3)) }} />;
};

export const LuannaPromo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const inVideo = !inM(t) && t < FIM;
  const logoIn = k(t, 1.43, 0.5);
  let sn = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SEGS.map((s, i) => <Clip key={i} t={t} s={s} />)}
      {inVideo ? <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0) 420px, rgba(0,0,0,0) 1000px, rgba(0,0,0,0.5) 1260px, rgba(0,0,0,0.82) 1920px)" }} /> : null}
      {inVideo ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", justifyContent: "center", opacity: logoIn, transform: `translateY(${((1 - logoIn) * -30).toFixed(1)}px)` }}>
          <div style={{ filter: "drop-shadow(0 6px 16px rgba(0,0,0,0.5))" }}><Logo w={440} /></div>
        </div>
      ) : null}
      {inVideo ? <Lettering t={t} /> : null}
      {inVideo ? <Whats t={t} /> : null}
      <Hook t={t} />
      <Gift t={t} />
      <Bem t={t} />
      <Ano t={t} />
      <Price t={t} />
      {t >= PRICE.a && t < PRICE.b ? <PriceBurst t={t} /> : null}
      <Timer t={t} />
      <Fim t={t} />
      {SEGS.map((s, i) => (s.enter === "flash" ? <Flash key={`f${i}`} t={t} at={s.a} /> : null))}
      {TR.map(([at, kind], i) => (kind === "stripe" ? <Stripe key={i} t={t} at={at} i={sn++} /> : kind === "flash" ? <Flash key={i} t={t} at={at} /> : <RedFlash key={i} t={t} at={at} />))}
    </AbsoluteFill>
  );
};
