"use client";

import { useKeyos } from "@/lib/store";
import { CARRIER_DEFS } from "@/lib/data";
import { CarrierLogo } from "../CarrierLogo";
import { Toggle } from "../Toggle";

export function Carriers() {
  const { T, state, toggleConn } = useKeyos();

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: "32px", fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>Carriers</h1>
        <p style={{ margin: "8px 0 0", fontSize: 14, color: T.sub }}>Connected couriers and live service coverage</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
        {CARRIER_DEFS.map((c) => (
          <div key={c.key} className="ky-lift" style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, padding: "18px 20px", boxShadow: T.shadow }}>
            <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
              <CarrierLogo name={c.name} carrierKey={c.key} color={c.color} size={46} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{c.name}</div>
                <div style={{ fontSize: 12.5, color: T.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.sub}</div>
              </div>
              <Toggle checked={state.conn[c.key] ?? false} onChange={() => toggleConn(c.key)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
