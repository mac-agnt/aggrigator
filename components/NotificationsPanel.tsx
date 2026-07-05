"use client";

import { useEffect, useRef } from "react";
import { useKeyos, type Module } from "@/lib/store";
import { CheckIcon, FinanceIcon, ShipmentsIcon } from "./icons";

interface Notice {
  id: string;
  icon: React.ReactNode;
  accent: boolean;
  title: string;
  sub: string;
  time: string;
  go: Module;
}

const NOTICES: Notice[] = [
  { id: "n1", icon: <CheckIcon size={15} strokeWidth={2.4} />, accent: true, title: "DPD shipment delivered", sub: "KY204755 to Cork City", time: "2m ago", go: "shipments" },
  { id: "n2", icon: <FinanceIcon size={15} />, accent: false, title: "Statement due 31 Jul", sub: "€740.00 settles automatically", time: "1h ago", go: "finance" },
  { id: "n3", icon: <ShipmentsIcon size={15} />, accent: false, title: "New shipment booked", sub: "KY204821 to Belfast", time: "3h ago", go: "shipments" },
];

export function NotificationsPanel({ onClose, onSeen }: { onClose: () => void; onSeen: () => void }) {
  const { T, setModule } = useKeyos();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    // Defer so the opening click doesn't immediately close it.
    const t = setTimeout(() => document.addEventListener("mousedown", onDown), 0);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const go = (m: Module) => {
    setModule(m);
    onSeen();
    onClose();
  };

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        top: 52,
        right: 0,
        width: 340,
        maxWidth: "90vw",
        zIndex: 70,
        background: T.card,
        border: `1px solid ${T.cardBd}`,
        borderRadius: 16,
        boxShadow: "0 20px 60px rgba(0,0,0,.28)",
        overflow: "hidden",
        animation: "kyPop .18s cubic-bezier(.2,.8,.2,1)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: `1px solid ${T.cardBd}` }}>
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: T.text }}>Notifications</h3>
        <button className="ky-link" onClick={onSeen} style={{ border: "none", background: "none", color: T.accentTx, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
          Mark all read
        </button>
      </div>
      <div>
        {NOTICES.map((n, i) => (
          <button
            key={n.id}
            className="ky-row"
            onClick={() => go(n.go)}
            style={{ display: "flex", alignItems: "flex-start", gap: 11, width: "100%", padding: "13px 16px", border: "none", borderBottom: i < NOTICES.length - 1 ? `1px solid ${T.divider}` : "none", background: "transparent", cursor: "pointer", textAlign: "left" }}
          >
            <span style={{ width: 30, height: 30, flex: "none", borderRadius: 9, background: n.accent ? T.accentSoft : T.chip, color: n.accent ? T.accent : T.sub, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {n.icon}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{n.title}</div>
              <div style={{ fontSize: 12, color: T.faint }}>{n.sub}</div>
            </div>
            <span style={{ fontSize: 11, color: T.faint, whiteSpace: "nowrap", flex: "none" }}>{n.time}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
