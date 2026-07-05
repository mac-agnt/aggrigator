"use client";

import { useKeyos } from "@/lib/store";
import { geocode } from "@/lib/data";
import { RouteMap } from "./RouteMap";
import { StatusPill } from "./StatusPill";
import { DocumentIcon } from "./icons";
import type { Shipment } from "@/lib/types";

export function ParcelDrawer({ item, onClose }: { item: Shipment; onClose: () => void }) {
  const { T } = useKeyos();
  const geo = geocode(item.to);

  const rows: [string, string][] = [
    ["Recipient", item.name],
    ["Destination", `${item.to} · ${item.eircode}`],
    ["Carrier", `${item.carrier} · ${item.service}`],
    ["Weight", item.weight],
    ["Shipped", item.date],
    ["Last scan", item.lastScan ?? "—"],
    item.status === "delivered" ? ["Delivered", item.deliveredDate ?? "—"] : ["ETA", item.eta],
  ];

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.5)", animation: "ky-fade .18s ease" }} />
      <div
        style={{
          position: "relative",
          width: 420,
          maxWidth: "100%",
          height: "100%",
          background: T.card,
          borderLeft: `1px solid ${T.cardBd}`,
          boxShadow: T.shadow,
          overflowY: "auto",
          animation: "ky-slide-in .22s cubic-bezier(.2,.7,.2,1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: `1px solid ${T.cardBd}` }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint }}>Tracking number</div>
            <div className="ky-tnum" style={{ fontSize: 18, fontWeight: 600, letterSpacing: ".02em", marginTop: 3, color: T.text }}>{item.id}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.sub, fontSize: 20, cursor: "pointer", lineHeight: 1 }}>
            ×
          </button>
        </div>

        <div style={{ borderBottom: `1px solid ${T.cardBd}` }}>
          <RouteMap
            dlng={geo.lng}
            dlat={geo.lat}
            dlabel={geo.label}
            transport={geo.transport}
            carrier={item.carrier}
            waypoints={geo.waypoints}
            status={item.status}
            shipDate={item.date}
            transitDays={item.transitDays}
          />
        </div>

        <div style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <StatusPill status={item.status} />
            {item.financed && (
              <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: ".05em", color: T.sub, background: T.chip, borderRadius: 5, padding: "3px 8px" }}>FINANCED</span>
            )}
            <span className="ky-tnum" style={{ marginLeft: "auto", fontSize: 19, fontWeight: 700, color: T.text }}>€{item.cost.toFixed(2)}</span>
          </div>

          {rows.map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "10px 0", borderBottom: `1px solid ${T.divider}`, fontSize: 13 }}>
              <span style={{ color: T.sub, flex: "none" }}>{k}</span>
              <span style={{ color: T.text, fontWeight: 500, textAlign: "right" }}>{v}</span>
            </div>
          ))}

          {item.status === "delivered" && item.pod && (
            <a
              href={item.pod}
              onClick={(e) => e.preventDefault()}
              style={{
                marginTop: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                width: "100%",
                height: 42,
                borderRadius: 999,
                border: `1px solid ${T.cardBd}`,
                background: T.card2,
                color: T.text,
                fontWeight: 600,
                fontSize: 13.5,
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              <DocumentIcon size={14} />
              View proof of delivery
            </a>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes ky-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes ky-slide-in {
          from { transform: translateX(24px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          div { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
