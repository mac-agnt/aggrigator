"use client";

import { useEffect, useMemo, useState } from "react";
import { useKeyos } from "@/lib/store";
import { PRESETS, DAY_META, geocode } from "@/lib/data";
import { chargeable, computeRates, groupRates, bestTags, routeShippedFor, dayStripPrices, round2 } from "@/lib/rates";
import type { SortMode, SpeedFilter } from "@/lib/rates";
import { CarrierLogo } from "../CarrierLogo";
import { CountUp } from "../CountUp";
import { RouteMap } from "../RouteMap";
import {
  MapPinIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  CalendarIcon,
  StarIcon,
  ShieldIcon,
  AlertCircleIcon,
  UsersIcon,
  PrinterIcon,
  ClockIcon,
  PlaneIcon,
  ShipModeIcon,
  VanIcon,
  ShipmentsIcon,
} from "../icons";

const SORT_OPTIONS: { key: SortMode; label: string }[] = [
  { key: "value", label: "Best value" },
  { key: "cheapest", label: "Cheapest" },
  { key: "fastest", label: "Fastest" },
];

const SPEED_OPTIONS: { key: SpeedFilter; label: string }[] = [
  { key: "any", label: "Any transit" },
  { key: "next", label: "Next day" },
  { key: "fast", label: "Express ≤2d" },
  { key: "eco", label: "Economy 3d+" },
];

function pillButton(active: boolean, T: ReturnType<typeof useKeyos>["T"]) {
  return {
    height: 28,
    padding: "0 12px",
    border: "none",
    borderRadius: 8,
    background: active ? T.card : "transparent",
    color: active ? T.text : T.sub,
    fontWeight: 600,
    fontSize: 12,
    cursor: "pointer",
    boxShadow: active ? "0 1px 2px rgba(0,0,0,.06)" : "none",
  };
}

const WIZARD_STEPS = [
  { key: "dest", title: "Where's it going?", subtitle: "Pick a recent lane or enter a delivery depot." },
  { key: "size", title: "What are you moving?", subtitle: "Pick a load type or enter pallet dimensions." },
  { key: "dims", title: "Dimensions & weight", subtitle: "Used to calculate chargeable weight." },
] as const;

function LegIcon({ mode }: { mode: "van" | "ship" | "plane" }) {
  if (mode === "plane") return <PlaneIcon size={13} />;
  if (mode === "ship") return <ShipModeIcon size={13} />;
  return <VanIcon size={13} />;
}

export function Ship() {
  const { T, state, setQuoteField, applyPreset, setSort, setFilterSpeed, setCarrierFilter, setPayMode, setShipDay, toggleExpandRate, bookRate, shipAnother } = useKeyos();
  const { quote, sort, filterSpeed, carrierFilter, payMode, shipDay, expandedRateKey, booked, lastShipment } = state;

  const [computing, setComputing] = useState(false);
  const [justResolved, setJustResolved] = useState(false);
  const [step, setStep] = useState(0);
  const [maxStepReached, setMaxStepReached] = useState(0);

  const goToStep = (i: number) => {
    setStep(i);
    setMaxStepReached((m) => Math.max(m, i));
  };

  useEffect(() => {
    setComputing(true);
    setJustResolved(false);
    const t1 = setTimeout(() => {
      setComputing(false);
      setJustResolved(true);
    }, 420);
    const t2 = setTimeout(() => setJustResolved(false), 1120);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [quote.length, quote.width, quote.height, quote.weight, quote.dest, sort, filterSpeed, carrierFilter, shipDay]);

  const cw = useMemo(() => chargeable(quote), [quote]);
  const quoteValid = cw.charge > 0;
  const geo = useMemo(() => geocode(quote.dest), [quote.dest]);
  const destMissing = !quote.dest.trim();

  const { rows } = useMemo(
    () => computeRates({ quote, shipDay, conn: state.conn, carrierFilter, filterSpeed, sort }),
    [quote, shipDay, state.conn, carrierFilter, filterSpeed, sort]
  );
  const groups = useMemo(() => groupRates(rows), [rows]);
  const tags = useMemo(() => bestTags(rows), [rows]);
  const routeShipped = routeShippedFor(geo.region);
  const dayPrices = useMemo(
    () => dayStripPrices(quote, state.conn, carrierFilter, filterSpeed),
    [quote, state.conn, carrierFilter, filterSpeed]
  );
  const cheapestDay = dayPrices.reduce<number>(
    (best: number, p, i) => (p !== null && (best === -1 || p < (dayPrices[best] ?? Infinity)) ? i : best),
    -1
  );

  const recentChips = state.shipments.slice(0, 4);
  const carrierFilterOptions = [
    { v: "all", label: "All hauliers" },
    ...Array.from(new Set(rows.map((r) => r.brand))).map((b) => ({ v: b.toLowerCase(), label: b })),
  ];

  if (booked && lastShipment) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 344px", gap: 24, maxWidth: 960, alignItems: "start" }}>
        <div style={{ background: "#FFFFFF", border: "1px solid #E7E3D6", borderRadius: 18, boxShadow: "0 1px 2px rgba(31,34,28,.05)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "20px 24px", borderBottom: "1px solid #EFEBDF" }}>
            <div style={{ width: 36, height: 36, flex: "none", borderRadius: 8, background: "#E6EFDF", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4B7B45" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Shipment booked</h3>
              <div style={{ fontSize: 12, color: "#83867A", marginTop: 2 }}>Tracking {lastShipment.id}</div>
            </div>
          </div>
          <div style={{ padding: "8px 24px" }}>
            {[
              ["Carrier", `${lastShipment.carrier} · ${lastShipment.service}`],
              ["Deliver to", lastShipment.to],
              ["Estimated delivery", lastShipment.eta],
              ["Weight", lastShipment.weight],
              [`Cost · ${lastShipment.payLabel}`, lastShipment.costStr],
            ].map(([label, value], i, arr) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: i < arr.length - 1 ? "1px solid #F2EFE6" : "none" }}>
                <span style={{ fontSize: 13, color: "#83867A" }}>{label}</span>
                <span style={{ fontSize: i === arr.length - 1 ? 15 : 13, fontWeight: 600 }}>{value}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, padding: "16px 24px", borderTop: "1px solid #EFEBDF", background: "#FBF9F2" }}>
            <button className="ky-btn" style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 40, padding: "0 16px", border: "none", borderRadius: 999, background: "#8B9E6F", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
              <PrinterIcon size={16} />
              Print consignment note
            </button>
            <button className="ky-btn" style={{ height: 40, padding: "0 16px", border: "1px solid #DAD5C6", borderRadius: 999, background: "#fff", color: "#33362E", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
              Track freight
            </button>
            <button className="ky-btn" onClick={shipAnother} style={{ height: 40, padding: "0 16px", border: "1px solid #DAD5C6", borderRadius: 999, background: "#fff", color: "#33362E", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
              Book another load
            </button>
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #DAD5C6", borderRadius: 18, padding: 20, boxShadow: "0 6px 20px rgba(31,34,28,.08)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "2px solid #1F221C", paddingBottom: 10, marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 15, color: "#111" }}>{lastShipment.carrier}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#111" }}>{lastShipment.service}</span>
          </div>
          <div style={{ fontSize: 10, letterSpacing: ".06em", color: "#666", marginBottom: 4 }}>FROM</div>
          <div style={{ fontSize: 12, color: "#111", fontWeight: 500, marginBottom: 12 }}>Keyos Freight, Terminal 4, Dublin Port, Dublin 1, D01 F5P2</div>
          <div style={{ fontSize: 10, letterSpacing: ".06em", color: "#666", marginBottom: 4 }}>TO</div>
          <div style={{ fontSize: 15, color: "#111", fontWeight: 700, marginBottom: 14 }}>
            {lastShipment.name}
            <br />
            <span style={{ fontWeight: 500, fontSize: 12.5 }}>{lastShipment.to}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#111", fontWeight: 600, padding: "8px 0", borderTop: "1px dashed #bbb", borderBottom: "1px dashed #bbb", marginBottom: 14 }}>
            <span>WT {lastShipment.weight}</span>
            <span>{lastShipment.eta}</span>
          </div>
          <Barcode />
          <div style={{ textAlign: "center", fontSize: 14, fontWeight: 700, letterSpacing: ".16em", color: "#111" }}>{lastShipment.id}</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
        {/* LEFT: wizard */}
        <div style={{ flex: "0 0 380px", maxWidth: "100%", position: "sticky", top: 0, alignSelf: "flex-start", background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${T.cardBd}` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Freight details</h3>
              <span className="ky-tnum" style={{ fontSize: 11, fontWeight: 600, color: T.faint }}>
                {step + 1} / {WIZARD_STEPS.length}
              </span>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {WIZARD_STEPS.map((s, i) => (
                <button
                  key={s.key}
                  onClick={() => i <= maxStepReached && goToStep(i)}
                  aria-label={`Go to step ${i + 1}`}
                  style={{
                    flex: 1,
                    height: 4,
                    border: "none",
                    padding: 0,
                    borderRadius: 999,
                    background: i <= step ? T.accent : T.track,
                    cursor: i <= maxStepReached ? "pointer" : "default",
                    transition: "background .2s ease",
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ padding: "18px 20px" }}>
            <h4 style={{ margin: "0 0 3px", fontSize: 16, fontWeight: 700, color: T.text, letterSpacing: "-.01em" }}>{WIZARD_STEPS[step].title}</h4>
            <p style={{ margin: "0 0 16px", fontSize: 12.5, color: T.sub }}>{WIZARD_STEPS[step].subtitle}</p>

            {/* Step 2: size */}
            {step === 1 && (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8, marginBottom: 14 }}>
                  {PRESETS.map((p) => {
                    const active = String(p.length) === quote.length && String(p.width) === quote.width && String(p.height) === quote.height;
                    return (
                      <button
                        key={p.label}
                        className="ky-btn"
                        onClick={() => {
                          applyPreset(p.length, p.width, p.height);
                          goToStep(2);
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "10px 12px",
                          borderRadius: 12,
                          border: `1px solid ${active ? T.accent : T.cardBd}`,
                          background: active ? T.accentSoft : T.card2,
                          cursor: "pointer",
                          minWidth: 0,
                        }}
                      >
                        <span
                          style={{
                            flex: "none",
                            width: 14 + PRESETS.indexOf(p) * 4,
                            height: 12 + PRESETS.indexOf(p) * 3,
                            borderRadius: 3,
                            border: `1.6px solid ${active ? T.accentTx : T.faint}`,
                          }}
                        />
                        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1, minWidth: 0 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: active ? T.accentTx : T.text }}>{p.label}</span>
                          <span style={{ fontSize: 10, color: T.faint }}>{p.note}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => goToStep(2)}
                  style={{ background: "none", border: "none", padding: 0, color: T.sub, fontSize: 12.5, fontWeight: 600, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}
                >
                  None of these — enter load dimensions manually →
                </button>
              </>
            )}

            {/* Step 3: dimensions & weight */}
            {step === 2 && (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 12 }}>
                  {(["length", "width", "height"] as const).map((f, i) => (
                    <div key={f} style={{ position: "relative" }}>
                      <span
                        style={{
                          position: "absolute",
                          left: 10,
                          top: 6,
                          fontSize: 9.5,
                          fontWeight: 700,
                          letterSpacing: ".04em",
                          color: T.faint,
                          pointerEvents: "none",
                        }}
                      >
                        {["L", "W", "H"][i]}
                      </span>
                      <input
                        className="ky-in ky-tnum"
                        value={quote[f]}
                        onChange={(e) => setQuoteField(f, e.target.value)}
                        placeholder="0"
                        style={{ width: "100%", height: 42, padding: "16px 10px 0", border: `1px solid ${T.cardBd}`, borderRadius: 12, background: T.card2, fontSize: 14, color: T.text, textAlign: "center" }}
                      />
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, marginBottom: 8 }}>Weight (kg)</div>
                    <input className="ky-in ky-tnum" value={quote.weight} onChange={(e) => setQuoteField("weight", e.target.value)} placeholder="1.4" style={{ width: "100%", height: 42, padding: "0 12px", border: `1px solid ${T.cardBd}`, borderRadius: 12, background: T.card2, fontSize: 14, color: T.text }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, marginBottom: 8 }}>Value (€)</div>
                    <input className="ky-in ky-tnum" value={quote.value} onChange={(e) => setQuoteField("value", e.target.value)} placeholder="60" style={{ width: "100%", height: 42, padding: "0 12px", border: `1px solid ${T.cardBd}`, borderRadius: 12, background: T.card2, fontSize: 14, color: T.text }} />
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "13px 16px", background: T.accentSoft, border: `1px solid ${T.cardBd}`, borderRadius: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: T.accentTx }}>Chargeable weight</span>
                    <span title="Greater of actual weight and volumetric weight (L×W×H / 5000)" style={{ width: 16, height: 16, flex: "none", borderRadius: "50%", background: T.accent, color: "#fff", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", cursor: "help" }}>
                      ?
                    </span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: T.text }}>
                      <CountUp value={cw.charge} decimals={1} suffix=" kg" />
                    </div>
                    <div className="ky-tnum" style={{ fontSize: 10.5, color: T.faint }}>
                      actual {cw.actual.toFixed(1)}kg · vol {cw.vol.toFixed(1)}kg
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Step 1: destination */}
            {step === 0 && (
              <>
                {recentChips.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, marginBottom: 9 }}>Recent addresses</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {recentChips.map((h) => (
                        <button
                          key={h.id}
                          className="ky-btn ky-lift"
                          onClick={() => setQuoteField("dest", h.to)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "8px 10px",
                            border: `1px solid ${quote.dest === h.to ? T.accent : T.cardBd}`,
                            borderRadius: 12,
                            background: quote.dest === h.to ? T.accentSoft : T.card2,
                            cursor: "pointer",
                            textAlign: "left",
                          }}
                        >
                          <CarrierLogo name={h.carrier} size={26} />
                          <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.25, minWidth: 0 }}>
                            <span style={{ fontSize: 12.5, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{h.to}</span>
                            <span className="ky-tnum" style={{ fontSize: 10.5, color: T.faint }}>
                              {h.weight} · {h.carrier}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, marginBottom: 8 }}>Delivery depot</div>
                <input
                  className="ky-in"
                  value={quote.dest}
                  onChange={(e) => setQuoteField("dest", e.target.value)}
                  placeholder="Depot, city or Eircode"
                  list="ky-dests"
                  style={{ width: "100%", height: 42, padding: "0 14px", border: `1px solid ${T.cardBd}`, borderRadius: 12, background: T.card2, fontSize: 14, color: T.text }}
                />
                <datalist id="ky-dests">
                  {["Rathmines, Dublin 6", "Douglas, Cork", "Salthill, Galway", "Belfast", "London", "Manchester", "Paris", "Amsterdam", "Berlin", "New York"].map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
                <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${T.cardBd}`, display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 26, height: 26, flex: "none", borderRadius: "50%", background: T.chip, color: T.sub, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <MapPinIcon size={13} />
                  </span>
                  <div>
                    <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint }}>From</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: T.text }}>Keyos Freight · Dublin Port</div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div style={{ display: "flex", gap: 10, padding: "14px 20px", borderTop: `1px solid ${T.cardBd}`, background: T.card2 }}>
            {step > 0 && (
              <button
                onClick={() => goToStep(step - 1)}
                style={{ height: 40, padding: "0 18px", border: `1px solid ${T.cardBd}`, borderRadius: 999, background: T.card, color: T.text, fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}
              >
                Back
              </button>
            )}
            {step < WIZARD_STEPS.length - 1 ? (
              <button
                onClick={() => goToStep(step + 1)}
                className="ky-btn"
                style={{ flex: 1, height: 40, border: "none", borderRadius: 999, background: T.btnBg, color: T.btnTx, fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}
              >
                Continue
              </button>
            ) : (
              <span style={{ flex: 1, display: "flex", alignItems: "center", fontSize: 12.5, color: T.sub }}>Rates update live on the right.</span>
            )}
          </div>
        </div>

        {/* RIGHT: rates */}
        <div style={{ flex: "1 1 560px", minWidth: 340, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 14, boxShadow: T.shadow, overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "100%", padding: "10px 14px" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <span style={{ width: 30, height: 30, flex: "none", borderRadius: 9, background: T.accentSoft, color: T.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <MapPinIcon size={16} />
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7, minWidth: 0, fontSize: 13, color: T.text }}>
                  <b style={{ fontWeight: 600 }}>Dublin 8</b>
                  <ArrowRightIcon size={13} color={T.faint} strokeWidth={2.2} />
                  <b style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{destMissing ? "Anywhere" : geo.label}</b>
                </span>
              </span>
            </div>
            <div style={{ borderTop: `1px solid ${T.cardBd}` }}>
              <RouteMap dlng={geo.lng} dlat={geo.lat} dlabel={geo.label} transport={geo.transport} carrier={rows[0]?.carrier ?? "Carrier"} waypoints={geo.waypoints} status="booked" />
            </div>
          </div>

          {quoteValid && (
            <>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                  <CalendarIcon color={T.faint} />
                  <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint }}>Collection day</span>
                  <span style={{ fontSize: 11, color: T.faint }}>— cheapest starred</span>
                </div>
                <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 12, overflow: "hidden", boxShadow: T.shadow }}>
                  <div className="ky-scroll" style={{ display: "flex", overflowX: "auto" }}>
                    {DAY_META.map((d, i) => {
                      const active = shipDay === i;
                      const price = dayPrices[i];
                      const isCheapest = i === cheapestDay && !active;
                      return (
                        <div
                          key={d.label}
                          className="ky-btn"
                          onClick={() => setShipDay(i)}
                          style={{
                            flex: "1 0 84px",
                            padding: "12px 8px",
                            textAlign: "center",
                            cursor: "pointer",
                            background: active ? T.accentSoft : "transparent",
                            borderRight: i < DAY_META.length - 1 ? `1px solid ${T.cardBd}` : "none",
                          }}
                        >
                          <div style={{ fontSize: 11, fontWeight: 600, color: active ? T.accentTx : T.text }}>{d.label}</div>
                          <div style={{ fontSize: 10, color: T.faint, marginTop: 1 }}>{d.date}</div>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, marginTop: 5 }}>
                            {isCheapest && <StarIcon size={10} color={T.accentTx} />}
                            <span className="ky-tnum" style={{ fontSize: 12, fontWeight: 600, color: active ? T.accentTx : T.sub }}>
                              {price !== null ? `€${price.toFixed(2)}` : "—"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", minWidth: 0 }}>
                  <span style={{ fontSize: 16, fontWeight: 700, color: T.text }}>{rows.length} rates</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: T.sub }}>
                    <UsersIcon size={13} />
                    {routeShipped} loads moved on this lane this week
                  </span>
                </div>
                <div style={{ display: "flex", background: T.track, borderRadius: 10, padding: 3, flex: "none" }}>
                  {(["monthend", "now"] as const).map((m) => (
                    <button key={m} className="ky-btn" onClick={() => setPayMode(m)} style={pillButton(payMode === m, T)}>
                      {m === "monthend" ? "Month-end" : "Pay now"}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <div style={{ display: "flex", background: T.track, borderRadius: 10, padding: 3, flex: "none" }}>
                  {SORT_OPTIONS.map((o) => (
                    <button key={o.key} className="ky-btn" onClick={() => setSort(o.key)} style={pillButton(sort === o.key, T)}>
                      {o.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", flex: 1, minWidth: 0 }}>
                  {SPEED_OPTIONS.map((o) => (
                    <button
                      key={o.key}
                      className="ky-btn"
                      onClick={() => setFilterSpeed(o.key)}
                      style={{ height: 28, padding: "0 12px", borderRadius: 999, border: `1px solid ${filterSpeed === o.key ? T.accent : T.cardBd}`, background: filterSpeed === o.key ? T.accentSoft : "transparent", color: filterSpeed === o.key ? T.accentTx : T.sub, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                <select value={carrierFilter} onChange={(e) => setCarrierFilter(e.target.value)} style={{ height: 32, padding: "0 10px", border: `1px solid ${T.cardBd}`, borderRadius: 8, background: T.card, color: T.text, fontSize: 12, fontWeight: 600, cursor: "pointer", flex: "none" }}>
                  {carrierFilterOptions.map((cf) => (
                    <option key={cf.v} value={cf.v}>
                      {cf.label}
                    </option>
                  ))}
                </select>
              </div>

              {destMissing && (
                <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 14px", background: T.terraSoft, border: `1px solid ${T.cardBd}`, borderRadius: 10, fontSize: 12.5, color: T.terra, fontWeight: 600 }}>
                  <AlertCircleIcon />
                  Add a destination to book — showing indicative Ireland rates.
                </div>
              )}

              {computing ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {Array.from({ length: 4 }).map((_, k) => (
                    <div key={k} style={{ display: "flex", alignItems: "center", gap: 16, padding: "13px 16px", border: `1px solid ${T.cardBd}`, borderRadius: 14, background: T.card }}>
                      <div className="ky-shim" style={{ width: 40, height: 40, borderRadius: 11, flex: "none" }} />
                      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                        <div className="ky-shim" style={{ width: "38%", height: 12, borderRadius: 6 }} />
                        <div className="ky-shim" style={{ width: "58%", height: 10, borderRadius: 6 }} />
                      </div>
                      <div className="ky-shim" style={{ width: 64, height: 16, borderRadius: 6 }} />
                      <div className="ky-shim" style={{ width: 84, height: 38, borderRadius: 999 }} />
                    </div>
                  ))}
                </div>
              ) : rows.length === 0 ? (
                <div style={{ padding: 20, textAlign: "center", background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 14, fontSize: 13, color: T.sub }}>
                  No hauliers match these filters — reset to <b style={{ color: T.text }}>All hauliers · Any transit</b>.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  {groups.map((g) => (
                    <div key={g.key}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint }}>{g.label}</span>
                        <span style={{ minWidth: 18, height: 18, padding: "0 6px", display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: 999, background: T.chip, color: T.sub, fontSize: 10.5, fontWeight: 700 }}>{g.rows.length}</span>
                        <span style={{ flex: 1, height: 1, background: T.cardBd }} />
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {g.rows.map((r) => {
                          const rowKey = r.carrier + r.service;
                          const expanded = expandedRateKey === rowKey;
                          const tag = tags.bestKey === rowKey ? "Best value" : tags.cheapestKey === rowKey ? "Cheapest" : tags.fastestKey === rowKey ? "Fastest" : null;
                          const legs = [
                            { label: "Collected", place: "Keyos Freight, Dublin Port", sub: "Today", mode: "van" as const },
                            { label: "In transit", place: geo.label, sub: `${r.days} day${r.days > 1 ? "s" : ""}`, mode: geo.transport },
                            { label: "Delivered", place: geo.label, sub: r.eta, mode: geo.transport },
                          ];
                          const savings = round2(r.listPrice - r.price);
                          return (
                            <div key={rowKey}>
                              <div
                                className="ky-lift"
                                onClick={() => toggleExpandRate(rowKey)}
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1.8fr 1fr 0.9fr 0.9fr auto",
                                  gap: 14,
                                  alignItems: "center",
                                  padding: "13px 16px",
                                  border: `1px solid ${expanded ? T.accent : T.cardBd}`,
                                  borderRadius: expanded ? "14px 14px 0 0" : 14,
                                  background: T.card,
                                  cursor: "pointer",
                                  animation: `kyRise .3s ease-out both`,
                                }}
                              >
                                <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
                                  <CarrierLogo name={r.carrier} size={40} />
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                      <span style={{ fontSize: 14, fontWeight: 600, color: T.text, whiteSpace: "nowrap" }}>{r.carrier}</span>
                                      {tag && (
                                        <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 7px", borderRadius: 999, background: T.accentSoft, color: T.accentTx }}>{tag}</span>
                                      )}
                                    </div>
                                    <div style={{ fontSize: 12, color: T.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.service}</div>
                                  </div>
                                </div>
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontSize: 13, fontWeight: 600, color: T.text, whiteSpace: "nowrap" }}>{r.eta}</div>
                                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}>
                                    <span style={{ width: 6, height: 6, flex: "none", borderRadius: "50%", background: r.track === "live" ? T.accent : r.track === "good" ? "#38bdf8" : T.faint }} />
                                    <span style={{ fontSize: 11, color: T.faint, whiteSpace: "nowrap" }}>{r.track === "live" ? "Live tracking" : r.track === "good" ? "Full tracking" : "Basic tracking"}</span>
                                  </div>
                                </div>
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                    <StarIcon size={13} color={T.star} />
                                    <span className="ky-tnum" style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{r.rating.toFixed(1)}</span>
                                  </div>
                                  <div style={{ fontSize: 11, color: T.faint, whiteSpace: "nowrap", marginTop: 3 }}>{r.reliability}% on-time</div>
                                </div>
                                <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                                  <div style={{ fontSize: 18, fontWeight: 700, color: T.text, letterSpacing: "-.01em" }}>
                                    <CountUp value={r.price} prefix="€" decimals={2} />
                                  </div>
                                  <div style={{ fontSize: 11, fontWeight: 600, color: T.accentTx }}>{savings > 0 ? `−€${savings.toFixed(2)}` : ""}</div>
                                  {r.insured && (
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 3, marginTop: 2 }}>
                                      <ShieldIcon size={11} color={T.accentTx} />
                                      <span style={{ fontSize: 10, color: T.faint }}>Insured</span>
                                    </div>
                                  )}
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "none" }}>
                                  <button
                                    className="ky-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      bookRate(r.carrier, r.service, r.price);
                                    }}
                                    style={{ display: "flex", alignItems: "center", gap: 6, height: 36, padding: "0 16px", border: "none", borderRadius: 999, background: T.btnBg, color: T.btnTx, fontWeight: 600, fontSize: 13, cursor: "pointer" }}
                                  >
                                    Book
                                    <ArrowRightIcon size={14} strokeWidth={2.4} />
                                  </button>
                                  <span style={{ display: "flex", transform: expanded ? "rotate(180deg)" : "none", transition: "transform .15s ease" }}>
                                    <ChevronDownIcon color={T.faint} />
                                  </span>
                                </div>
                              </div>
                              {expanded && (
                                <div style={{ marginTop: -3, padding: "16px 18px 18px", background: T.card2, border: `1px solid ${T.accent}`, borderTop: "none", borderRadius: "0 0 14px 14px", animation: "kyRise .2s ease-out both" }}>
                                  <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                                    {legs.map((lg) => (
                                      <div key={lg.label} style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
                                          <span style={{ width: 26, height: 26, flex: "none", borderRadius: "50%", background: T.accentSoft, color: T.accentTx, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                            <LegIcon mode={lg.mode} />
                                          </span>
                                          <span style={{ flex: 1, height: 2, borderRadius: 2, background: T.cardBd }} />
                                        </div>
                                        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: T.faint }}>{lg.label}</div>
                                        <div style={{ fontSize: 12.5, fontWeight: 600, color: T.text, marginTop: 2 }}>{lg.place}</div>
                                        <div style={{ fontSize: 11.5, color: T.sub, marginTop: 1 }}>{lg.sub}</div>
                                      </div>
                                    ))}
                                  </div>
                                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: T.terraSoft, borderRadius: 10 }}>
                                      <ClockIcon color={T.terra} />
                                      <span style={{ fontSize: 12, fontWeight: 600, color: T.terra }}>Collect by 15:30 today</span>
                                    </div>
                                    <div>
                                      {[
                                        ["Line-haul rate", r.price * 0.86],
                                        ["Fuel surcharge", r.price * 0.1],
                                        ["Handling & documentation", r.price * 0.04],
                                      ].map(([k, v]) => (
                                        <div key={k as string} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, padding: "3px 0" }}>
                                          <span style={{ color: T.sub }}>{k}</span>
                                          <span className="ky-tnum" style={{ color: T.text, fontWeight: 600 }}>€{(v as number).toFixed(2)}</span>
                                        </div>
                                      ))}
                                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 13, padding: "7px 0 0", marginTop: 4, borderTop: `1px solid ${T.cardBd}` }}>
                                        <span style={{ color: T.text, fontWeight: 700 }}>Total</span>
                                        <span className="ky-tnum" style={{ color: T.text, fontWeight: 700 }}>€{r.price.toFixed(2)}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ marginTop: 2, fontSize: 12, color: T.faint, textAlign: "center" }}>
                {payMode === "monthend" ? "Financed · settled automatically at month-end, 0% when on time." : "Charged to your default payment method now."}
              </div>
            </>
          )}

          {!quoteValid && (
            <div style={{ background: T.card, border: `1px dashed ${T.cardBd}`, borderRadius: 16, padding: "22px 24px", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 48, height: 48, flex: "none", borderRadius: 14, background: T.accentSoft, color: T.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ShipmentsIcon size={22} strokeWidth={1.8} />
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Live freight rates appear here</h3>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: T.sub, lineHeight: 1.5 }}>
                  Pick a <b style={{ color: T.text }}>load type</b> or type a <b style={{ color: T.text }}>weight</b> — we&apos;ll compare hauliers instantly and map the lane.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Barcode() {
  let seed = 7;
  const bars = Array.from({ length: 46 }, () => {
    seed = (seed * 9301 + 49297) % 233280;
    const r = seed / 233280;
    const width = 1 + r * 3.4;
    const on = r > 0.35;
    return { width, on };
  });
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 1, height: 60, marginBottom: 10 }}>
      {bars.map((b, i) => (
        <div key={i} style={{ width: b.width, height: "100%", background: b.on ? "#111" : "transparent" }} />
      ))}
    </div>
  );
}
