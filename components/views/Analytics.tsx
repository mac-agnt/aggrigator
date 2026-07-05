"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useKeyos } from "@/lib/store";
import { ANALYTICS_TILES, geocode, carrierColorByName } from "@/lib/data";
import { getStatusColors, type ShipmentStatus } from "@/lib/theme";
import { CarrierLogo } from "../CarrierLogo";
import { ShipmentsIcon, FinanceIcon, ClockIcon } from "../icons";
import { ease, duration } from "@/lib/motion";

const REGION_META: Record<string, { label: string; color: string }> = {
  ireland: { label: "Ireland", color: "#8B9E6F" },
  uk: { label: "UK", color: "#38bdf8" },
  europe: { label: "Europe", color: "#D9A441" },
  us: { label: "US", color: "#C084FC" },
};

const STATUS_ORDER: ShipmentStatus[] = ["delivered", "in_transit", "out_for_delivery", "booked", "exception"];

const SPARKS = {
  spend: "M0,40 L20,36 L40,38 L60,24 L80,30 L100,17 L120,22 L140,11 L160,19 L180,7 L200,13 L220,5 L240,9",
  saved: "M0,34 L20,38 L40,20 L60,26 L80,14 L100,24 L120,10 L140,22 L160,8 L180,18 L200,6 L220,14 L240,5",
  parcels: "M0,32 L20,30 L40,33 L60,22 L80,26 L100,16 L120,20 L140,10 L160,18 L180,6 L200,14 L220,4 L240,10",
  avgcost: "M0,10 L20,14 L40,12 L60,20 L80,17 L100,26 L120,22 L140,30 L160,26 L180,34 L200,30 L220,36 L240,32",
};

// Real weekly spend history behind the chart, oldest to newest — 26 weeks so the "YTD" view has full range.
const WEEK_SPEND_26 = [
  22, 28, 24, 32, 29, 36, 33, 40, 37, 44, 41, 48, 45, 42,
  38, 50, 46, 70, 62, 90, 80, 110, 100, 132, 124, 150,
];

const PERIODS = [
  { key: "4w", label: "This month", weeks: 4 },
  { key: "12w", label: "Last 12 weeks", weeks: 12 },
  { key: "26w", label: "YTD", weeks: 26 },
] as const;

type PeriodKey = (typeof PERIODS)[number]["key"];

function sum(arr: number[]) {
  return arr.reduce((a, b) => a + b, 0);
}

function fadeIn(i: number) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: duration.rise, ease, delay: i * 0.05 },
  };
}

export function Analytics() {
  const { T, dark, state } = useKeyos();
  const statusColors = getStatusColors(dark);
  const shipments = state.shipments;

  const [period, setPeriod] = useState<PeriodKey>("12w");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [activeStatus, setActiveStatus] = useState<ShipmentStatus | null>(null);
  const [hoverCarrier, setHoverCarrier] = useState<string | null>(null);
  const [hoverRegion, setHoverRegion] = useState<string | null>(null);

  const { byCarrier, byStatus, byRegion, financed, notFinanced, onTimeRate, topDestinations } = useMemo(() => {
    const byCarrier = new Map<string, { cost: number; count: number }>();
    const byStatus = new Map<ShipmentStatus, number>();
    const byRegion = new Map<string, number>();
    let financed = 0;
    let notFinanced = 0;

    for (const s of shipments) {
      const c = byCarrier.get(s.carrier) ?? { cost: 0, count: 0 };
      c.cost += s.cost;
      c.count += 1;
      byCarrier.set(s.carrier, c);

      byStatus.set(s.status, (byStatus.get(s.status) ?? 0) + 1);

      const region = geocode(s.to).region;
      byRegion.set(region, (byRegion.get(region) ?? 0) + s.cost);

      if (s.financed) financed += s.cost;
      else notFinanced += s.cost;
    }

    const delivered = byStatus.get("delivered") ?? 0;
    const exception = byStatus.get("exception") ?? 0;
    const onTimeRate = delivered + exception > 0 ? Math.round((delivered / (delivered + exception)) * 100) : 100;

    const topDestinations = [...shipments].sort((a, b) => b.cost - a.cost).slice(0, 5);

    return { byCarrier, byStatus, byRegion, financed, notFinanced, onTimeRate, topDestinations };
  }, [shipments]);

  const carrierRows = [...byCarrier.entries()].sort((a, b) => b[1].cost - a[1].cost);
  const maxCarrierCost = Math.max(...carrierRows.map(([, v]) => v.cost), 1);
  const totalCarrierCost = sum(carrierRows.map(([, v]) => v.cost)) || 1;

  const regionRows = [...byRegion.entries()].sort((a, b) => b[1] - a[1]);
  const maxRegionCost = Math.max(...regionRows.map(([, v]) => v), 1);
  const totalRegionCost = sum(regionRows.map(([, v]) => v)) || 1;

  const totalShipments = shipments.length || 1;
  const r = 40;
  const C = 2 * Math.PI * r;
  let cum = 0;
  const donutSegments = STATUS_ORDER.map((status) => {
    const count = byStatus.get(status) ?? 0;
    const frac = count / totalShipments;
    const dash = frac * C;
    const seg = { status, count, dash, offset: -cum };
    cum += dash;
    return seg;
  }).filter((s) => s.count > 0);

  const totalFinanceable = financed + notFinanced || 1;
  const financedPct = Math.round((financed / totalFinanceable) * 100);

  // Chart series for the selected period, plus a same-length prior window for a real delta.
  const activePeriod = PERIODS.find((p) => p.key === period)!;
  const n = activePeriod.weeks;
  const series = WEEK_SPEND_26.slice(-n);
  const priorAvailable = WEEK_SPEND_26.length - 2 * n >= 0;
  const priorSeries = priorAvailable ? WEEK_SPEND_26.slice(WEEK_SPEND_26.length - 2 * n, WEEK_SPEND_26.length - n) : null;
  const periodTotal = sum(series);
  const priorTotal = priorSeries ? sum(priorSeries) : null;
  const periodDeltaPct = priorTotal && priorTotal > 0 ? Math.round(((periodTotal - priorTotal) / priorTotal) * 100) : null;

  const minV = Math.min(...series);
  const maxV = Math.max(...series);
  const range = maxV - minV || 1;
  const points = series.map((v, i) => ({
    x: n > 1 ? (i / (n - 1)) * 800 : 400,
    y: 150 - ((v - minV) / range) * 120,
    v,
  }));
  const linePts = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPts = `0,${points[0].y} ${linePts} 800,${points[points.length - 1].y} 800,190 0,190`;
  const labelIdxs = Array.from({ length: Math.min(6, n) }, (_, k) => Math.round((k * (n - 1)) / (Math.min(6, n) - 1 || 1)));

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: "32px", fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>Analytics</h1>
        <p style={{ margin: "8px 0 0", fontSize: 14, color: T.sub }}>Spend, savings and volume across your account</p>
      </div>

      {/* KPI GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16, marginBottom: 16 }}>
        {[
          { t: ANALYTICS_TILES[0], icon: <FinanceIcon size={16} />, chip: T.accentSoft, chipTx: T.accent, stroke: T.accent, spark: SPARKS.spend },
          {
            t: ANALYTICS_TILES[1],
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.6 13.4 11 3.8V3H3v8h.8l9.6 9.6a2 2 0 0 0 2.8 0l4.4-4.4a2 2 0 0 0 0-2.8Z" />
                <circle cx="6.5" cy="6.5" r="1.5" />
              </svg>
            ),
            chip: "rgba(56,189,248,.14)",
            chipTx: "#38bdf8",
            stroke: "#38bdf8",
            spark: SPARKS.saved,
          },
          { t: ANALYTICS_TILES[2], icon: <ShipmentsIcon size={16} />, chip: T.accentSoft, chipTx: T.accent, stroke: T.accent, spark: SPARKS.parcels },
          { t: ANALYTICS_TILES[3], icon: <ClockIcon size={16} />, chip: "rgba(217,164,65,.16)", chipTx: "#D9A441", stroke: "#D9A441", spark: SPARKS.avgcost },
        ].map((k, i) => (
          <motion.div {...fadeIn(i)} key={k.t.label} className="ky-lift" style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, padding: 20, boxShadow: T.shadow }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: T.faint }}>{k.t.label}</div>
              <span style={{ width: 30, height: 30, flex: "none", borderRadius: 9, background: k.chip, color: k.chipTx, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {k.icon}
              </span>
            </div>
            <div className="ky-tnum" style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>{k.t.value}</div>
            <div style={{ fontSize: 12, color: T.sub, marginTop: 4, marginBottom: 4 }}>{k.t.delta}</div>
            <div style={{ height: 44, marginTop: 4 }}>
              <svg width="100%" height="44" viewBox="0 0 240 44" preserveAspectRatio="none" style={{ display: "block" }}>
                <polyline points={k.spark.replace(/[ML]/g, "").trim()} fill="none" stroke={k.stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </motion.div>
        ))}
      </div>

      {/* SPEND OVER TIME */}
      <motion.div {...fadeIn(4)} style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: "22px 24px", boxShadow: T.shadow, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Spend over time</h3>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
              <span className="ky-tnum" style={{ fontSize: 22, fontWeight: 700, color: T.text }}>€{periodTotal.toFixed(0)}</span>
              {periodDeltaPct !== null && (
                <span style={{ fontSize: 12, fontWeight: 600, color: periodDeltaPct >= 0 ? T.accentTx : T.errorTx }}>
                  {periodDeltaPct >= 0 ? "↑" : "↓"} {Math.abs(periodDeltaPct)}% vs prior period
                </span>
              )}
            </div>
          </div>
          <div style={{ position: "relative", display: "flex", background: T.track, borderRadius: 999, padding: 3, flex: "none" }}>
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => {
                  setPeriod(p.key);
                  setHoverIdx(null);
                }}
                style={{
                  position: "relative",
                  border: "none",
                  background: "transparent",
                  padding: "7px 13px",
                  borderRadius: 999,
                  color: period === p.key ? T.text : T.sub,
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {period === p.key && (
                  <motion.span
                    layoutId="ky-analytics-period"
                    transition={{ duration: 0.28, ease }}
                    style={{ position: "absolute", inset: 0, borderRadius: 999, background: T.card, boxShadow: T.shadow, zIndex: -1 }}
                  />
                )}
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div
          style={{ position: "relative", marginTop: 12 }}
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const frac = (e.clientX - rect.left) / rect.width;
            const idx = Math.max(0, Math.min(n - 1, Math.round(frac * (n - 1))));
            setHoverIdx(idx);
          }}
        >
          <svg width="100%" height="200" viewBox="0 0 800 200" preserveAspectRatio="none" style={{ display: "block", cursor: "crosshair" }}>
            <defs>
              <linearGradient id="anSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={T.accent} stopOpacity="0.28" />
                <stop offset="1" stopColor={T.accent} stopOpacity="0" />
              </linearGradient>
            </defs>
            {[38, 76, 114, 152].map((y) => (
              <line key={y} x1="0" y1={y} x2="800" y2={y} stroke={T.cardBd} strokeWidth="1" />
            ))}
            <path d={`M${areaPts.split(" ").join(" L")} Z`} fill="url(#anSpend)" />
            <polyline points={linePts} fill="none" stroke={T.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r="5" fill={T.accent} stroke={T.card} strokeWidth="2" />
            {hoverIdx !== null && (
              <>
                <line x1={points[hoverIdx].x} y1="10" x2={points[hoverIdx].x} y2="190" stroke={T.faint} strokeWidth="1" strokeDasharray="3 3" />
                <circle cx={points[hoverIdx].x} cy={points[hoverIdx].y} r="5.5" fill={T.card} stroke={T.accent} strokeWidth="2.5" />
              </>
            )}
          </svg>
          {hoverIdx !== null && (
            <div
              style={{
                position: "absolute",
                left: `${(points[hoverIdx].x / 800) * 100}%`,
                top: `${(points[hoverIdx].y / 200) * 100}%`,
                transform: `translate(-50%, calc(-100% - 12px))`,
                background: T.card,
                border: `1px solid ${T.cardBd}`,
                borderRadius: 10,
                padding: "7px 11px",
                boxShadow: T.shadow,
                pointerEvents: "none",
                whiteSpace: "nowrap",
              }}
            >
              <div style={{ fontSize: 10.5, color: T.faint, fontWeight: 600, letterSpacing: ".04em", textTransform: "uppercase" }}>
                Week {hoverIdx + 1}
              </div>
              <div className="ky-tnum" style={{ fontSize: 14, fontWeight: 700, color: T.text }}>€{points[hoverIdx].v.toFixed(0)}</div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: T.faint }}>
          {labelIdxs.map((idx) => (
            <span key={idx}>W{idx + 1}</span>
          ))}
        </div>
      </motion.div>

      {/* CARRIER BREAKDOWN + DELIVERY STATUS */}
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16, marginBottom: 16, alignItems: "stretch" }}>
        <motion.div {...fadeIn(5)} style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: "20px 22px", boxShadow: T.shadow }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: T.text }}>Spend by carrier</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {carrierRows.map(([carrier, v]) => {
              const pct = Math.round((v.cost / totalCarrierCost) * 100);
              const hovered = hoverCarrier === carrier;
              return (
                <div
                  key={carrier}
                  onMouseEnter={() => setHoverCarrier(carrier)}
                  onMouseLeave={() => setHoverCarrier(null)}
                  style={{ borderRadius: 10, padding: "6px 8px", margin: "-6px -8px", background: hovered ? T.rowHover : "transparent", transition: "background .15s ease" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <CarrierLogo name={carrier} size={22} />
                    <span style={{ fontSize: 13.5, fontWeight: 500, color: T.text, flex: 1 }}>{carrier}</span>
                    <span style={{ fontSize: 12, color: T.faint }}>{v.count} parcel{v.count === 1 ? "" : "s"}</span>
                    <span style={{ fontSize: 12, color: T.faint, minWidth: 32, textAlign: "right" }}>{pct}%</span>
                    <span className="ky-tnum" style={{ fontSize: 13.5, fontWeight: 600, color: T.text, minWidth: 56, textAlign: "right" }}>€{v.cost.toFixed(2)}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, background: T.track, overflow: "hidden" }}>
                    <div style={{ width: `${(v.cost / maxCarrierCost) * 100}%`, height: "100%", borderRadius: 999, background: carrierColorByName(carrier), opacity: hovered ? 1 : 0.85, transition: "opacity .15s ease" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div {...fadeIn(6)} style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: "20px 22px", boxShadow: T.shadow, display: "flex", flexDirection: "column" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: T.text }}>Delivery status</h3>
          <div style={{ display: "flex", alignItems: "center", gap: 20, flex: 1 }}>
            <div style={{ position: "relative", width: 100, height: 100, flex: "none" }}>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={r} fill="none" stroke={T.track} strokeWidth="11" />
                {donutSegments.map((s) => (
                  <circle
                    key={s.status}
                    cx="50"
                    cy="50"
                    r={r}
                    fill="none"
                    stroke={statusColors[s.status].text}
                    strokeWidth={activeStatus === s.status ? "13" : "11"}
                    strokeDasharray={`${s.dash} ${C - s.dash}`}
                    strokeDashoffset={s.offset}
                    strokeLinecap="butt"
                    opacity={activeStatus === null || activeStatus === s.status ? 1 : 0.25}
                    transform="rotate(-90 50 50)"
                    style={{ transition: "opacity .15s ease, stroke-width .15s ease" }}
                  />
                ))}
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: T.text, lineHeight: 1 }}>
                  {activeStatus ? byStatus.get(activeStatus) : shipments.length}
                </div>
                <div style={{ fontSize: 10, color: T.faint }}>{activeStatus ? statusColors[activeStatus].label : "parcels"}</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 0 }}>
              {STATUS_ORDER.filter((s) => (byStatus.get(s) ?? 0) > 0).map((s) => (
                <div
                  key={s}
                  onMouseEnter={() => setActiveStatus(s)}
                  onMouseLeave={() => setActiveStatus(null)}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5, cursor: "default", opacity: activeStatus === null || activeStatus === s ? 1 : 0.45, transition: "opacity .15s ease" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: T.sub, minWidth: 0 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", flex: "none", background: statusColors[s].text }} />
                    <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{statusColors[s].label}</span>
                  </span>
                  <b style={{ color: T.text }}>{byStatus.get(s)}</b>
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.cardBd}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12.5, color: T.sub }}>On-time rate</span>
            <b style={{ fontSize: 14, color: T.text }}>{onTimeRate}%</b>
          </div>
        </motion.div>
      </div>

      {/* REGION SPEND + PAYMENT SPLIT */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16, alignItems: "stretch" }}>
        <motion.div {...fadeIn(7)} style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: "20px 22px", boxShadow: T.shadow }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: T.text }}>Spend by region</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {regionRows.map(([region, cost]) => {
              const meta = REGION_META[region] ?? { label: region, color: T.accent };
              const pct = Math.round((cost / totalRegionCost) * 100);
              const hovered = hoverRegion === region;
              return (
                <div
                  key={region}
                  onMouseEnter={() => setHoverRegion(region)}
                  onMouseLeave={() => setHoverRegion(null)}
                  style={{ borderRadius: 10, padding: "6px 8px", margin: "-6px -8px", background: hovered ? T.rowHover : "transparent", transition: "background .15s ease" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: meta.color, flex: "none" }} />
                    <span style={{ fontSize: 13.5, fontWeight: 500, color: T.text, flex: 1 }}>{meta.label}</span>
                    <span style={{ fontSize: 12, color: T.faint }}>{pct}%</span>
                    <span className="ky-tnum" style={{ fontSize: 13.5, fontWeight: 600, color: T.text }}>€{cost.toFixed(2)}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, background: T.track, overflow: "hidden" }}>
                    <div style={{ width: `${(cost / maxRegionCost) * 100}%`, height: "100%", borderRadius: 999, background: meta.color, opacity: hovered ? 1 : 0.85, transition: "opacity .15s ease" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div {...fadeIn(8)} style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: "20px 22px", boxShadow: T.shadow, display: "flex", flexDirection: "column" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: T.text }}>Financed vs paid now</h3>
          <div style={{ height: 14, borderRadius: 999, background: T.track, overflow: "hidden", display: "flex", marginBottom: 14 }}>
            <div style={{ width: `${financedPct}%`, height: "100%", background: T.accent }} />
            <div style={{ width: `${100 - financedPct}%`, height: "100%", background: T.faint, opacity: 0.5 }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: T.sub }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: T.accent }} />
                Financed, settled month-end
              </span>
              <b className="ky-tnum" style={{ fontSize: 14, color: T.text }}>€{financed.toFixed(2)}</b>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: T.sub }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: T.faint, opacity: 0.5 }} />
                Paid at checkout
              </span>
              <b className="ky-tnum" style={{ fontSize: 14, color: T.text }}>€{notFinanced.toFixed(2)}</b>
            </div>
          </div>
          <div style={{ marginTop: "auto", paddingTop: 14, fontSize: 12, color: T.faint }}>
            {financedPct}% of spend is financed to month-end settlement.
          </div>
        </motion.div>
      </div>

      {/* TOP DESTINATIONS */}
      <motion.div {...fadeIn(9)} style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, boxShadow: T.shadow, overflow: "hidden" }}>
        <div style={{ padding: "16px 22px", borderBottom: `1px solid ${T.cardBd}` }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Highest-value shipments</h3>
        </div>
        {topDestinations.map((s) => (
          <div
            key={s.id}
            className="ky-row"
            style={{ display: "grid", gridTemplateColumns: "1.6fr 1.6fr 1fr 0.9fr", gap: 16, alignItems: "center", padding: "13px 22px", borderBottom: `1px solid ${T.cardBd}` }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <div style={{ width: 32, height: 32, flex: "none", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, color: T.sub, background: T.chip }}>
                {s.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
              </div>
              <span style={{ fontSize: 13.5, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
            </div>
            <div style={{ fontSize: 13, color: T.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.to}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CarrierLogo name={s.carrier} size={20} />
              <span style={{ fontSize: 12.5, color: T.text }}>{s.carrier}</span>
            </div>
            <span className="ky-tnum" style={{ fontSize: 14, fontWeight: 600, color: T.text, textAlign: "right" }}>€{s.cost.toFixed(2)}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
