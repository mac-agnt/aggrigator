"use client";

import { useMemo, useState } from "react";
import { useKeyos } from "@/lib/store";
import { geocode, STEP_DEFS } from "@/lib/data";
import { ShipMap } from "../ShipMap";
import { RouteMap } from "../RouteMap";
import { StatusPill } from "../StatusPill";
import { ParcelDrawer } from "../ParcelDrawer";
import { ChevronRightIcon, DocumentIcon } from "../icons";
import type { Shipment } from "@/lib/types";

const TRACK_PROG: Record<string, number> = { booked: 6, in_transit: 42, out_for_delivery: 76, delivered: 100, exception: 42 };

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export function Shipments() {
  const { T, state, setShipmentsTab, setTrackingId } = useKeyos();
  const tab = state.shipmentsTab;
  const [selected, setSelected] = useState<Shipment | null>(null);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);

  const activeRows = useMemo(() => state.shipments.filter((s) => s.status !== "delivered"), [state.shipments]);
  const deliveredRows = useMemo(() => state.shipments.filter((s) => s.status === "delivered"), [state.shipments]);

  const trackShipment = state.shipments.find((s) => s.id === state.trackingId) ?? state.shipments[0];
  const geo = trackShipment ? geocode(trackShipment.to) : null;
  const activeStep = trackShipment
    ? trackShipment.status === "delivered" || trackShipment.status === "exception"
      ? 5
      : trackShipment.status === "out_for_delivery"
      ? 3
      : trackShipment.status === "in_transit"
      ? 2
      : 1
    : 1;
  const progressPct = trackShipment ? TRACK_PROG[trackShipment.status] ?? 6 : 6;

  return (
    <div>
      {tab !== "tracking" && (
        <div style={{ marginBottom: 16 }}>
          <ShipMap height={300} />
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>Your parcels</div>
        <div style={{ position: "relative", display: "flex", width: 336, maxWidth: "100%", height: 40, background: T.track, borderRadius: 999, padding: 4 }}>
          {(["active", "delivered", "tracking"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setShipmentsTab(t)}
              onMouseEnter={() => setHoveredTab(t)}
              onMouseLeave={() => setHoveredTab(null)}
              style={{
                position: "relative",
                flex: 1,
                border: "none",
                borderRadius: 999,
                background: tab === t ? T.card : hoveredTab === t ? T.chip : "transparent",
                color: tab === t ? T.text : T.sub,
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
                textTransform: "capitalize",
                boxShadow: tab === t ? T.shadow : "none",
                filter: tab === t && hoveredTab === t ? "brightness(1.12)" : "none",
                transition: "color .2s ease, background .15s ease, filter .15s ease",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        {tab === "active" && <ActiveTable rows={activeRows} onOpen={setSelected} />}
        {tab === "delivered" && <DeliveredTable rows={deliveredRows} onOpen={setSelected} />}
        {tab === "tracking" && trackShipment && geo && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 16, alignItems: "start" }}>
              <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow, overflow: "hidden" }}>
                <div style={{ padding: "16px 16px 12px", fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint }}>
                  All parcels
                </div>
                <div className="ky-scroll" style={{ maxHeight: 520, overflowY: "auto" }}>
                  {state.shipments.map((s) => {
                    const isSel = s.id === trackShipment.id;
                    return (
                      <button
                        key={s.id}
                        className="ky-row"
                        onClick={() => setTrackingId(s.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          width: "100%",
                          padding: "10px 16px",
                          border: "none",
                          borderLeft: `3px solid ${isSel ? T.accent : "transparent"}`,
                          background: isSel ? T.rowHover : "transparent",
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        <div style={{ width: 30, height: 30, flex: "none", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 10.5, color: T.sub, background: T.chip }}>
                          {initials(s.name)}
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
                          <div className="ky-tnum" style={{ fontSize: 11, color: T.faint }}>{s.id}</div>
                        </div>
                        <span style={{ width: 7, height: 7, borderRadius: "50%", background: statusDot(s.status), flex: "none" }} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow, overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: `1px solid ${T.cardBd}` }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint }}>Tracking number</div>
                      <div className="ky-tnum" style={{ fontSize: 19, fontWeight: 600, letterSpacing: ".02em", marginTop: 3, color: T.text }}>{trackShipment.id}</div>
                    </div>
                    <StatusPill status={trackShipment.status} />
                  </div>
                  <div style={{ padding: "24px 24px 8px" }}>
                    <div style={{ fontSize: 13, color: T.sub, marginBottom: 20 }}>
                      <b style={{ color: T.text, fontWeight: 600 }}>{trackShipment.carrier}</b> · {trackShipment.service} · to {trackShipment.name}
                    </div>
                    {STEP_DEFS.map((step, i) => {
                      const stepNum = i + 1;
                      const done = stepNum < activeStep;
                      const current = stepNum === activeStep;
                      return (
                        <div key={step.label} style={{ display: "flex", gap: 16 }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <div
                              style={{
                                width: 24,
                                height: 24,
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: done || current ? T.accent : T.track,
                                animation: current ? "kyPulse 2s infinite" : "none",
                              }}
                            >
                              {done && (
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M20 6 9 17l-5-5" />
                                </svg>
                              )}
                            </div>
                            {i < STEP_DEFS.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 28, background: done ? T.accent : T.cardBd }} />}
                          </div>
                          <div style={{ paddingBottom: 20 }}>
                            <div style={{ fontSize: 13.5, fontWeight: done || current ? 600 : 500, color: done || current ? T.text : T.faint }}>{step.label}</div>
                            <div style={{ fontSize: 12.5, color: T.sub, marginTop: 2 }}>{step.place.replace("{carrier}", trackShipment.carrier).replace("{destination}", trackShipment.to)}</div>
                            <div style={{ fontSize: 12, color: T.faint, marginTop: 1 }}>{trackShipment.date}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, alignItems: "start" }}>
                  <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, overflow: "hidden", boxShadow: T.shadow }}>
                    <div style={{ padding: "16px 20px 0", fontSize: 12, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.sub }}>Route</div>
                    <RouteMap dlng={geo.lng} dlat={geo.lat} dlabel={geo.label} transport={geo.transport} carrier={trackShipment.carrier} waypoints={geo.waypoints} status={trackShipment.status} />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: T.sub, padding: "0 20px 16px" }}>
                      <div style={{ position: "relative", flex: 1, marginRight: 12 }}>
                        <div style={{ position: "absolute", top: -14, left: 0, right: 0, height: 3, borderRadius: 2, background: T.track }} />
                        <div style={{ position: "absolute", top: -14, left: 0, width: `${progressPct}%`, height: 3, borderRadius: 2, background: T.accent, transition: "width .6s ease" }} />
                      </div>
                    </div>
                  </div>
                  <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, padding: 20, boxShadow: T.shadow }}>
                    <div style={{ fontSize: 12, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.sub, marginBottom: 14 }}>Parcel</div>
                    {[
                      ["Recipient", trackShipment.name],
                      ["Destination", trackShipment.to],
                      ["Weight", trackShipment.weight],
                      ["Estimated", trackShipment.eta],
                      ["Cost", `€${trackShipment.cost.toFixed(2)}`],
                      ["Payment", trackShipment.financed ? "Month-end" : "Paid now"],
                    ].map(([k, v]) => (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 13, borderBottom: `1px solid ${T.divider}` }}>
                        <span style={{ color: T.sub }}>{k}</span>
                        <span style={{ fontWeight: 600, color: T.text }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {selected && <ParcelDrawer item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function statusDot(status: Shipment["status"]) {
  switch (status) {
    case "delivered":
      return "#4ade80";
    case "exception":
      return "#f1665a";
    case "in_transit":
    case "out_for_delivery":
      return "#f5b94d";
    default:
      return "#8A968C";
  }
}

function TableShell({ children, empty, minWidth }: { children: React.ReactNode; empty: boolean; minWidth: number }) {
  const { T } = useKeyos();
  return (
    <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow }}>
      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth }}>{children}</div>
      </div>
      {empty && <div style={{ padding: 48, textAlign: "center", color: T.faint, fontSize: 13.5 }}>Nothing here yet.</div>}
    </div>
  );
}

function RecipientCell({ s }: { s: Shipment }) {
  const { T } = useKeyos();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
      <div style={{ width: 34, height: 34, flex: "none", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, color: T.sub, background: T.chip }}>
        {initials(s.name)}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: T.text }}>{s.name}</div>
        <div className="ky-tnum" style={{ fontSize: 12, color: T.faint }}>{s.id}</div>
      </div>
    </div>
  );
}

const ACTIVE_COLS = "190px 130px 120px 140px 60px 60px 140px 70px 90px 20px";
const ACTIVE_MIN_WIDTH = 1212;

function ActiveTable({ rows, onOpen }: { rows: Shipment[]; onOpen: (s: Shipment) => void }) {
  const { T } = useKeyos();
  return (
    <TableShell empty={rows.length === 0} minWidth={ACTIVE_MIN_WIDTH}>
      <div style={{ display: "grid", gridTemplateColumns: ACTIVE_COLS, gap: 16, padding: "12px 24px", fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, borderBottom: `1px solid ${T.cardBd}` }}>
        <span>Recipient</span>
        <span>Destination</span>
        <span>Carrier</span>
        <span>Status</span>
        <span style={{ textAlign: "right" }}>Weight</span>
        <span style={{ textAlign: "right" }}>Transit</span>
        <span>Last scan</span>
        <span style={{ textAlign: "right" }}>Cost</span>
        <span>ETA</span>
        <span />
      </div>
      {rows.map((s) => (
        <div
          key={s.id}
          className="ky-row"
          onClick={() => onOpen(s)}
          style={{ display: "grid", gridTemplateColumns: ACTIVE_COLS, gap: 16, alignItems: "center", padding: "14px 24px", borderBottom: `1px solid ${T.cardBd}`, cursor: "pointer" }}
        >
          <RecipientCell s={s} />
          <div style={{ fontSize: 13, color: T.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.to}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, color: T.text, fontWeight: 500 }}>{s.carrier}</div>
            <div style={{ fontSize: 12, color: T.faint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.service}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 5 }}>
            <StatusPill status={s.status} />
            {s.financed && <span style={{ fontSize: 10, fontWeight: 500, letterSpacing: ".04em", color: T.sub, background: T.chip, borderRadius: 4, padding: "2px 6px" }}>FINANCED</span>}
          </div>
          <div className="ky-tnum" style={{ fontSize: 13, textAlign: "right", color: T.sub }}>{s.weight}</div>
          <div className="ky-tnum" style={{ fontSize: 13, textAlign: "right", color: T.sub }}>{s.transitDays ? `${s.transitDays}d` : "—"}</div>
          <div style={{ fontSize: 12.5, color: T.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.lastScan ?? "—"}</div>
          <div className="ky-tnum" style={{ fontSize: 14, fontWeight: 600, textAlign: "right", color: T.text }}>€{s.cost.toFixed(2)}</div>
          <div style={{ fontSize: 12.5, color: T.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.eta}</div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <ChevronRightIcon color={T.faint} />
          </div>
        </div>
      ))}
    </TableShell>
  );
}

const DELIVERED_COLS = "200px 150px 130px 140px 104px 88px 100px 90px 20px";
const DELIVERED_MIN_WIDTH = 1202;

function DeliveredTable({ rows, onOpen }: { rows: Shipment[]; onOpen: (s: Shipment) => void }) {
  const { T } = useKeyos();
  return (
    <TableShell empty={rows.length === 0} minWidth={DELIVERED_MIN_WIDTH}>
      <div style={{ display: "grid", gridTemplateColumns: DELIVERED_COLS, gap: 16, padding: "12px 24px", fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, borderBottom: `1px solid ${T.cardBd}` }}>
        <span>Recipient</span>
        <span>Destination</span>
        <span>Carrier</span>
        <span>Delivered</span>
        <span style={{ textAlign: "right" }}>Transit time</span>
        <span style={{ textAlign: "right" }}>Cost</span>
        <span>Financed</span>
        <span>Proof</span>
        <span />
      </div>
      {rows.map((s) => (
        <div
          key={s.id}
          className="ky-row"
          onClick={() => onOpen(s)}
          style={{ display: "grid", gridTemplateColumns: DELIVERED_COLS, gap: 16, alignItems: "center", padding: "14px 24px", borderBottom: `1px solid ${T.cardBd}`, cursor: "pointer" }}
        >
          <RecipientCell s={s} />
          <div style={{ fontSize: 13, color: T.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.to}</div>
          <div style={{ fontSize: 13, color: T.text, fontWeight: 500 }}>{s.carrier}</div>
          <div style={{ fontSize: 12.5, color: T.sub }}>{s.deliveredDate ?? "—"}</div>
          <div className="ky-tnum" style={{ fontSize: 13, textAlign: "right", color: T.sub }}>{s.transitDays ? `${s.transitDays}d` : "—"}</div>
          <div className="ky-tnum" style={{ fontSize: 14, fontWeight: 600, textAlign: "right", color: T.text }}>€{s.cost.toFixed(2)}</div>
          <div>
            {s.financed ? (
              <span style={{ fontSize: 10, fontWeight: 500, letterSpacing: ".04em", color: T.sub, background: T.chip, borderRadius: 4, padding: "3px 7px" }}>FINANCED</span>
            ) : (
              <span style={{ fontSize: 12, color: T.faint }}>—</span>
            )}
          </div>
          <div>
            {s.pod ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                }}
                style={{ display: "inline-flex", alignItems: "center", gap: 5, border: "none", background: "none", color: T.accentTx, fontSize: 12, fontWeight: 600, cursor: "pointer", padding: 0 }}
              >
                <DocumentIcon size={12} /> PDF
              </button>
            ) : (
              <span style={{ fontSize: 12, color: T.faint }}>—</span>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <ChevronRightIcon color={T.faint} />
          </div>
        </div>
      ))}
    </TableShell>
  );
}
