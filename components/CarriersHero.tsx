import { useKeyos } from "@/lib/store";
import { CARRIER_DEFS } from "@/lib/data";

const DOT_GRID = "repeating-radial-gradient(circle, currentColor 0 1px, transparent 1px 14px)";

// Convergence node (viewBox 1400 x 300) — the bright bloom the ribbon pinches toward.
const NODE_X = 1288;
const NODE_Y = 96;
const RIBBON_COUNT = 44;

// A silk-ribbon line: glides from a vertically-spread left edge to the node,
// undulating with a sine wave whose amplitude pinches to zero at the node.
function ribbonPath(i: number) {
  const u = i / (RIBBON_COUNT - 1); // 0..1
  const spread = (u - 0.5) * 2; // -1..1
  const startX = 90;
  const startY = 150 + spread * 250; // full-height spread on the left
  const amp = 30 * (1 - Math.abs(spread) * 0.35);
  const freq = 2.6 + Math.abs(spread) * 0.9;
  const phase = i * 0.42;
  const steps = 64;
  let d = "";
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const x = startX + (NODE_X - startX) * t;
    const env = Math.pow(1 - t, 1.5); // pinch toward the node
    const glideY = startY + (NODE_Y - startY) * (t * t * (3 - 2 * t)); // smoothstep glide
    const wave = Math.sin(t * Math.PI * freq + phase) * amp * env;
    const y = glideY + wave;
    d += `${s === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return d;
}

const PARTICLES = [
  { x: 470, y: 205, r: 2.2, o: 0.9 },
  { x: 720, y: 140, r: 1.6, o: 0.7 },
  { x: 940, y: 176, r: 2.6, o: 1 },
  { x: 1120, y: 118, r: 1.8, o: 0.8 },
  { x: 640, y: 232, r: 1.4, o: 0.6 },
];

// Twinkling stars scattered across the art field (kept right of the text column).
const STARS = [
  { x: 560, y: 60, r: 1.3, dur: 3.2, delay: 0 },
  { x: 680, y: 210, r: 1, dur: 4.1, delay: 0.6 },
  { x: 800, y: 90, r: 1.6, dur: 2.8, delay: 1.2 },
  { x: 900, y: 250, r: 1.1, dur: 3.9, delay: 0.3 },
  { x: 1000, y: 50, r: 1.4, dur: 3.4, delay: 1.8 },
  { x: 1080, y: 200, r: 1, dur: 4.4, delay: 0.9 },
  { x: 1180, y: 150, r: 1.5, dur: 3, delay: 2.1 },
  { x: 1230, y: 240, r: 1.2, dur: 3.7, delay: 1.5 },
  { x: 620, y: 130, r: 0.9, dur: 4.2, delay: 2.4 },
  { x: 740, y: 40, r: 1.2, dur: 3.3, delay: 0.4 },
  { x: 860, y: 175, r: 1, dur: 4, delay: 1.1 },
  { x: 1140, y: 70, r: 1.3, dur: 2.9, delay: 1.7 },
  { x: 520, y: 175, r: 1, dur: 3.6, delay: 2.7 },
  { x: 970, y: 115, r: 0.9, dur: 4.3, delay: 0.2 },
];

export function CarriersHero() {
  const { T, dark, state } = useKeyos();
  const total = CARRIER_DEFS.length;
  const connected = CARRIER_DEFS.filter((c) => state.conn[c.key]).length;
  const bannerBg = dark ? "#060a08" : T.card2;

  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 20,
        marginBottom: 22,
        minHeight: 208,
        background: bannerBg,
        border: `1px solid ${T.cardBd}`,
        boxShadow: T.shadow,
        transition: "background .25s ease",
      }}
    >
      {/* radial vignette pulling depth toward the node */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(120% 140% at 92% 20%, ${dark ? "rgba(74,222,128,.10)" : "rgba(139,158,111,.12)"} 0%, transparent 55%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {/* concentric rings behind the bloom */}
        <div style={{ position: "absolute", right: -80, top: -100, width: 260, height: 260, borderRadius: "50%", border: `1px solid ${T.accent}`, opacity: dark ? 0.14 : 0.18 }} />
        <div style={{ position: "absolute", right: -130, top: -150, width: 360, height: 360, borderRadius: "50%", border: `1px solid ${T.accent}`, opacity: dark ? 0.08 : 0.1 }} />
        <div style={{ position: "absolute", top: 24, left: 26, width: 74, height: 46, color: T.faint, opacity: dark ? 0.2 : 0.32, backgroundImage: DOT_GRID }} />

        <svg viewBox="0 0 1400 300" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <defs>
            <radialGradient id="ch-star" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="55%" stopColor={T.accent} stopOpacity="0.9" />
              <stop offset="100%" stopColor={T.accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ch-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={T.accent} stopOpacity="0" />
              <stop offset="30%" stopColor={T.accent} stopOpacity={dark ? 0.5 : 0.32} />
              <stop offset="100%" stopColor={T.accent} stopOpacity={dark ? 0.95 : 0.6} />
            </linearGradient>
            <radialGradient id="ch-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={dark ? 0.95 : 0.7} />
              <stop offset="22%" stopColor={T.accent} stopOpacity={dark ? 0.9 : 0.55} />
              <stop offset="55%" stopColor={T.accent} stopOpacity={dark ? 0.35 : 0.22} />
              <stop offset="100%" stopColor={T.accent} stopOpacity="0" />
            </radialGradient>
            <filter id="ch-blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          </defs>

          {/* twinkling stars */}
          <g>
            {STARS.map((s, i) => (
              <circle
                key={i}
                className="ky-hero-star"
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="url(#ch-star)"
                style={{
                  // @ts-expect-error CSS custom props
                  "--ky-star-dur": `${s.dur}s`,
                  "--ky-star-min": dark ? 0.12 : 0.08,
                  "--ky-star-max": dark ? 0.95 : 0.6,
                  animationDelay: `${s.delay}s`,
                }}
              />
            ))}
          </g>

          <g className="ky-hero-ribbon">
            {Array.from({ length: RIBBON_COUNT }).map((_, i) => {
              const u = i / (RIBBON_COUNT - 1);
              const edge = Math.abs(u - 0.5) * 2; // 0 center .. 1 edge
              const op = (dark ? 0.6 : 0.4) * (1 - edge * 0.72);
              return (
                <path
                  key={i}
                  d={ribbonPath(i)}
                  fill="none"
                  stroke="url(#ch-line)"
                  strokeWidth={i % 7 === 0 ? 1.5 : 0.8}
                  strokeOpacity={op}
                  strokeLinecap="round"
                />
              );
            })}
            {PARTICLES.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={T.accent} opacity={(dark ? 0.9 : 0.55) * p.o} />
            ))}
          </g>

          {/* bloom node */}
          <g className="ky-hero-bloom">
            <circle cx={NODE_X} cy={NODE_Y} r={95} fill="url(#ch-glow)" filter="url(#ch-blur)" />
            <circle cx={NODE_X} cy={NODE_Y} r={58} fill="url(#ch-glow)" />
            <circle cx={NODE_X} cy={NODE_Y} r={6} fill="#ffffff" opacity={dark ? 0.95 : 0.85} />
          </g>
        </svg>

        {/* fade the art out before it reaches the text column */}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to right, ${bannerBg} 0%, ${bannerBg} 32%, transparent 60%)` }} />
      </div>

      {/* content */}
      <div style={{ position: "relative", zIndex: 2, padding: "34px 32px 30px", maxWidth: 460 }}>
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: "32px", fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>Carriers</h1>
        <p style={{ margin: "8px 0 24px", fontSize: 14, color: T.sub, lineHeight: 1.5 }}>
          One connection, every haulier. Compare live freight rates and lane coverage across {total} hauliers and forwarders.
        </p>
        <div style={{ display: "flex", gap: 26, flexWrap: "wrap" }}>
          {[
            ["Connected", connected],
            ["Hauliers", total],
            ["Lanes", "IE · UK · EU"],
          ].map(([label, value]) => (
            <div key={label as string}>
              <div className="ky-tnum" style={{ fontSize: 22, fontWeight: 700, color: T.text, letterSpacing: "-.01em" }}>{value}</div>
              <div style={{ fontSize: 11.5, color: T.faint, marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
