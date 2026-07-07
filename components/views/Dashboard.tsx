"use client";

import { useEffect, useRef, useState } from "react";
import { useKeyos } from "@/lib/store";
import { cubicOut } from "@/lib/motion";
import { GlobeViz } from "../GlobeViz";
import { CarrierLogo } from "../CarrierLogo";
import { StatusPill } from "../StatusPill";
import {
  ShipmentsIcon,
  ArrowRightIcon,
  CheckIcon,
  PlusIcon,
  SwapIcon,
  UsersIcon,
  UserPlusIcon,
  SearchIcon,
  DocumentIcon,
  ChevronRightIcon,
} from "../icons";

function useGreeting() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  const h = now.getHours();
  const greeting = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 22 ? "Good evening" : "Good night";
  const dateStr = now.toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return { greeting, dateStr };
}

function useCountUp(durationMs = 750) {
  const [t, setT] = useState(0);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    const start = performance.now();
    function tick(now: number) {
      const p = Math.min(1, (now - start) / durationMs);
      setT(cubicOut(p));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [durationMs]);
  return t;
}

export function Dashboard() {
  const { T, dark, state, setModule } = useKeyos();
  const count = useCountUp();
  const { greeting, dateStr } = useGreeting();
  const firstName = state.account.fullName.trim().split(/\s+/)[0] || "there";

  const st = {
    parcels: Math.round(24 * count),
    spend: Math.round(312 * count),
    saved: Math.round(86 * count),
    active: Math.round(7 * count),
  };

  const recent = state.shipments.slice(0, 5);

  return (
    <div>
      {/* HERO */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          margin: "-32px -28px 12px",
          background: T.heroBg,
          minHeight: 376,
        }}
      >
        <div style={{ position: "absolute", top: -18, right: -130, width: 940, height: 700, zIndex: 0, pointerEvents: "none" }}>
          <GlobeViz theme={dark ? "dark" : "light"} />
        </div>
        <div style={{ position: "absolute", top: 20, right: -30, width: 660, height: 520, zIndex: 0, pointerEvents: "none", background: T.heroGlow }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 118, background: `linear-gradient(to bottom,${T.heroBlend} 0%,transparent 100%)`, zIndex: 1, pointerEvents: "none" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            pointerEvents: "none",
            backdropFilter: "blur(16px) saturate(115%)",
            WebkitBackdropFilter: "blur(16px) saturate(115%)",
            WebkitMaskImage: "linear-gradient(to right,#000 0%,#000 30%,transparent 66%)",
            maskImage: "linear-gradient(to right,#000 0%,#000 30%,transparent 66%)",
          }}
        />
        <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", background: T.heroVeil }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 110, background: `linear-gradient(to top,${T.heroBlend} 0%,transparent 100%)`, zIndex: 1, pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 2, padding: "126px 28px 16px" }}>
          <div style={{ fontSize: 28, lineHeight: 1.12, fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>
            {greeting}, {firstName}
          </div>
          <div style={{ fontSize: 14, color: T.sub, margin: "7px 0 18px" }}>{dateStr}</div>

          <div
            style={{
              maxWidth: 500,
              background: T.glass,
              backdropFilter: "blur(14px) saturate(140%)",
              WebkitBackdropFilter: "blur(14px) saturate(140%)",
              border: `1px solid ${T.glassBd}`,
              borderRadius: 18,
              padding: "15px 20px",
              boxShadow: T.glassShadow,
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: T.faint, marginBottom: 9 }}>
              Total spend this month
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
              <div className="ky-tnum" style={{ fontSize: 33, lineHeight: 1, fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>
                €{st.spend}.00
              </div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  height: 24,
                  padding: "0 10px",
                  borderRadius: 999,
                  background: T.accentSoft,
                  color: T.accentTx,
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                <ArrowRightIcon size={11} strokeWidth={2.6} />
                €{st.saved} saved vs list rates
              </div>
            </div>
            <div style={{ height: 6, borderRadius: 999, background: T.track, overflow: "hidden", marginBottom: 13 }}>
              <div style={{ width: "40%", height: "100%", background: T.accent, borderRadius: 999 }} />
            </div>
            <div style={{ display: "flex", gap: 32 }}>
              <div>
                <div className="ky-tnum" style={{ fontSize: 19, fontWeight: 700, color: T.text, letterSpacing: "-.02em" }}>{st.parcels}</div>
                <div style={{ fontSize: 12, color: T.sub, marginTop: 3 }}>Parcels shipped</div>
              </div>
              <div>
                <div style={{ fontSize: 19, fontWeight: 700, color: T.text, letterSpacing: "-.02em" }}>{st.active}</div>
                <div style={{ fontSize: 12, color: T.sub, marginTop: 3 }}>Active shipments</div>
              </div>
              <div>
                <div style={{ fontSize: 19, fontWeight: 700, color: T.text, letterSpacing: "-.02em" }}>31 Jul</div>
                <div style={{ fontSize: 12, color: T.sub, marginTop: 3 }}>Next settlement</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16, marginBottom: 16 }}>
        <div className="ky-lift" style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: 20, boxShadow: T.shadow, minHeight: 190 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: T.faint }}>Parcels this week</div>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: T.accentSoft, color: T.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ShipmentsIcon />
            </span>
          </div>
          <div className="ky-tnum" style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>{st.parcels}</div>
          <div style={{ fontSize: 12, color: T.accentTx, fontWeight: 600, marginTop: 4 }}>↑ 18% vs last week</div>
          <div style={{ position: "relative", height: 52, marginTop: 6 }}>
            <svg width="100%" height="52" viewBox="0 0 240 52" preserveAspectRatio="none" style={{ display: "block" }}>
              <defs>
                <linearGradient id="kpiPw" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={T.accent} stopOpacity="0.3" />
                  <stop offset="1" stopColor={T.accent} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0,40 L20,36 L40,38 L60,24 L80,30 L100,17 L120,22 L140,11 L160,19 L180,7 L200,13 L220,5 L240,9 L240,52 L0,52 Z" fill="url(#kpiPw)" />
              <polyline points="0,40 20,36 40,38 60,24 80,30 100,17 120,22 140,11 160,19 180,7 200,13 220,5 240,9" fill="none" stroke={T.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <div className="ky-lift" style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: 20, boxShadow: T.shadow, minHeight: 190 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: T.faint }}>Saved vs list rates</div>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(56,189,248,.14)", color: "#38bdf8", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.6 13.4 11 3.8V3H3v8h.8l9.6 9.6a2 2 0 0 0 2.8 0l4.4-4.4a2 2 0 0 0 0-2.8Z" />
                <circle cx="6.5" cy="6.5" r="1.5" />
              </svg>
            </span>
          </div>
          <div className="ky-tnum" style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>€{st.saved}</div>
          <div style={{ fontSize: 12, color: T.sub, marginTop: 4 }}>across 24 parcels</div>
          <div style={{ position: "relative", height: 52, marginTop: 6 }}>
            <svg width="100%" height="52" viewBox="0 0 240 52" preserveAspectRatio="none" style={{ display: "block" }}>
              <defs>
                <linearGradient id="kpiSaved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#0284c7" stopOpacity="0.32" />
                  <stop offset="1" stopColor="#0284c7" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0,34 L20,38 L40,20 L60,26 L80,14 L100,24 L120,10 L140,22 L160,8 L180,18 L200,6 L220,14 L240,5 L240,52 L0,52 Z" fill="url(#kpiSaved)" />
              <polyline points="0,34 20,38 40,20 60,26 80,14 100,24 120,10 140,22 160,8 180,18 200,6 220,14 240,5" fill="none" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <div className="ky-lift" style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: 20, boxShadow: T.shadow, minHeight: 190, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: T.faint }}>Credit available</div>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: T.accentSoft, color: T.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
                <path d="M6 15h4" />
              </svg>
            </span>
          </div>
          <div className="ky-tnum" style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>€1,260</div>
          <div style={{ fontSize: 12.5, color: T.sub, marginTop: 4 }}>of €2,000 limit</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1, marginTop: 10 }}>
            <div style={{ position: "relative", width: 96, height: 96, flex: "none" }}>
              <svg width="96" height="96" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="40" fill="none" stroke={T.track} strokeWidth="9" />
                <circle cx="48" cy="48" r="40" fill="none" stroke={T.accent} strokeWidth="9" strokeLinecap="round" strokeDasharray="158.3 251.3" transform="rotate(-90 48 48)" />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color: T.text }}>63%</div>
            </div>
          </div>
        </div>

        <div className="ky-lift" style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, padding: 20, boxShadow: T.shadow, minHeight: 190 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: T.faint }}>Active shipments</div>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(217,164,65,.16)", color: "#D9A441", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="6" width="14" height="10" rx="1.5" />
                <path d="M15 9h4l3 3v4h-7z" />
                <circle cx="6" cy="18" r="1.9" />
                <circle cx="18" cy="18" r="1.9" />
              </svg>
            </span>
          </div>
          <div className="ky-tnum" style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>{st.active}</div>
          <div style={{ fontSize: 12, color: "#D9A441", fontWeight: 600, margin: "4px 0 12px" }}>2 out for delivery today</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5 }}>
            {[
              { label: "In transit", value: 3, color: "#D9A441" },
              { label: "Out for delivery", value: 2, color: "#D98A3C" },
              { label: "Exception", value: 1, color: "#D9534F" },
              { label: "Delivered", value: 1, color: "#57A05A" },
            ].map((row) => (
              <div key={row.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: T.sub }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: row.color }} />
                  {row.label}
                </span>
                <b style={{ color: T.text }}>{row.value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SPLIT: recent shipments + activity/actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1.7fr 1fr", gap: 16, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* FINANCING BANNER */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, background: T.accentSoft, border: `1px solid ${T.cardBd}`, borderRadius: 16, padding: "14px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: T.sub }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M8 12l2.5 2.5L16 9" />
              </svg>
              <b style={{ fontWeight: 600, color: T.text }}>Financing on.</b> €740 due 31 Jul · settled automatically at month-end, 0% when on time.
            </div>
            <button className="ky-link ky-btn" onClick={() => setModule("finance")} style={{ border: "none", background: "none", color: T.accentTx, fontWeight: 600, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap" }}>
              View wallet →
            </button>
          </div>

        <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, boxShadow: T.shadow, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${T.cardBd}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Recent shipments</h3>
              <span style={{ background: T.accentSoft, color: T.accentTx, fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 999 }}>{state.shipments.length} total</span>
            </div>
            <button className="ky-link ky-btn" onClick={() => setModule("shipments")} style={{ border: "none", background: "none", color: T.accentTx, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              View all →
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1.5fr 1fr 1.2fr 0.9fr", gap: 16, padding: "10px 20px", fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, borderBottom: `1px solid ${T.cardBd}` }}>
            <span>Recipient</span>
            <span>Destination</span>
            <span>Carrier</span>
            <span>Status</span>
            <span style={{ textAlign: "right" }}>Cost</span>
          </div>
          {recent.map((s) => (
            <div
              key={s.id}
              className="ky-row"
              onClick={() => setModule("shipments")}
              style={{ display: "grid", gridTemplateColumns: "1.8fr 1.5fr 1fr 1.2fr 0.9fr", gap: 16, alignItems: "center", padding: "13px 20px", borderBottom: `1px solid ${T.cardBd}`, cursor: "pointer" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <div style={{ width: 34, height: 34, flex: "none", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, color: T.sub, background: T.chip }}>
                  {s.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: T.text }}>{s.name}</div>
                  <div className="ky-tnum" style={{ fontSize: 12, color: T.faint }}>{s.id}</div>
                </div>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.to}</div>
                <div className="ky-tnum" style={{ fontSize: 12, color: T.faint }}>{s.eircode}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
                <CarrierLogo name={s.carrier} />
                <span style={{ fontSize: 13, color: T.text, fontWeight: 500, whiteSpace: "nowrap" }}>{s.carrier}</span>
              </div>
              <div>
                <StatusPill status={s.status} />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
                <span className="ky-tnum" style={{ fontSize: 14, fontWeight: 600, color: T.text }}>€{s.cost.toFixed(2)}</span>
                <ChevronRightIcon color={T.faint} />
              </div>
            </div>
          ))}
        </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, boxShadow: T.shadow, padding: "18px 20px" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: T.text }}>Live activity</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
              {[
                { icon: <CheckIcon size={15} strokeWidth={2.4} />, accent: true, title: "DPD shipment delivered", sub: "KY204755 to Cork City", time: "2m ago" },
                { icon: <PlusIcon size={15} strokeWidth={2.2} />, accent: false, title: "New shipment created", sub: "KY204821 to Belfast", time: "12m ago" },
                { icon: <SwapIcon size={15} />, accent: false, title: "Payment received", sub: "€312.00 from Run Studio", time: "1h ago" },
                { icon: <UsersIcon size={15} />, accent: false, title: "Address book updated", sub: "New contact added", time: "2h ago" },
              ].map((a) => (
                <div key={a.title} style={{ display: "flex", alignItems: "flex-start", gap: 11 }}>
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      flex: "none",
                      borderRadius: 9,
                      background: a.accent ? T.accentSoft : T.chip,
                      color: a.accent ? T.accent : T.sub,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {a.icon}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{a.title}</div>
                    <div style={{ fontSize: 12, color: T.faint }}>{a.sub}</div>
                  </div>
                  <span style={{ fontSize: 11, color: T.faint, whiteSpace: "nowrap" }}>{a.time}</span>
                </div>
              ))}
            </div>
            <button className="ky-link ky-btn" onClick={() => setModule("shipments")} style={{ width: "100%", marginTop: 16, border: "none", background: "none", color: T.accentTx, fontWeight: 600, fontSize: 13, cursor: "pointer", textAlign: "center" }}>
              View all activity →
            </button>
          </div>

          <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, boxShadow: T.shadow, padding: "18px 20px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 600, color: T.text }}>Quick actions</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { label: "New shipment", icon: <PlusIcon size={14} strokeWidth={2.4} />, accent: true, onClick: () => setModule("ship") },
                { label: "Track shipment", icon: <SearchIcon size={14} />, accent: false, onClick: () => setModule("shipments") },
                { label: "Calculate rate", icon: <DocumentIcon />, accent: false, onClick: () => setModule("ship") },
                { label: "Add recipient", icon: <UserPlusIcon />, accent: false, onClick: () => setModule("addressbook") },
              ].map((a) => (
                <button
                  key={a.label}
                  className="ky-btn ky-lift"
                  onClick={a.onClick}
                  style={{ display: "flex", alignItems: "center", gap: 9, height: 46, padding: "0 12px", border: `1px solid ${T.cardBd}`, borderRadius: 12, background: T.card2, color: T.text, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
                >
                  <span style={{ width: 26, height: 26, flex: "none", borderRadius: 8, background: a.accent ? T.accentSoft : T.chip, color: a.accent ? T.accent : T.sub, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {a.icon}
                  </span>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
