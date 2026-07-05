"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useKeyos } from "@/lib/store";
import { CarrierLogo } from "./CarrierLogo";
import { StatusPill } from "./StatusPill";
import { SearchIcon } from "./icons";

/** Command-palette search over shipments — opens from the header bar or ⌘K. */
export function SearchModal({ onClose }: { onClose: () => void }) {
  const { T, state, setModule, setShipmentsTab, setTrackingId } = useKeyos();
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    const base = state.shipments;
    const list = query
      ? base.filter(
          (s) =>
            s.id.toLowerCase().includes(query) ||
            s.name.toLowerCase().includes(query) ||
            s.to.toLowerCase().includes(query) ||
            s.carrier.toLowerCase().includes(query)
        )
      : base;
    return list.slice(0, 7);
  }, [q, state.shipments]);

  const open = (id: string) => {
    setTrackingId(id);
    setShipmentsTab("tracking");
    setModule("shipments");
    onClose();
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "flex", justifyContent: "center", alignItems: "flex-start", padding: "12vh 20px 20px" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(12,14,10,.52)", backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)", animation: "kyFadeIn .16s ease" }} />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: "relative",
          width: 560,
          maxWidth: "100%",
          maxHeight: "70vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: T.card,
          border: `1px solid ${T.cardBd}`,
          borderRadius: 18,
          boxShadow: "0 28px 80px rgba(0,0,0,.4)",
          animation: "kyPop .2s cubic-bezier(.2,.8,.2,1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", borderBottom: `1px solid ${T.cardBd}` }}>
          <span style={{ color: T.faint, display: "flex" }}>
            <SearchIcon size={18} />
          </span>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) open(results[0].id);
            }}
            placeholder="Search shipments, recipients, tracking numbers..."
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 15, color: T.text }}
          />
          <span style={{ flex: "none", fontSize: 11, color: T.faint, border: `1px solid ${T.cardBd}`, borderRadius: 5, padding: "2px 7px" }}>Esc</span>
        </div>

        <div className="ky-scroll" style={{ overflowY: "auto", padding: 8 }}>
          {results.length === 0 ? (
            <div style={{ padding: "28px 16px", textAlign: "center", fontSize: 13.5, color: T.sub }}>
              No shipments match &ldquo;{q}&rdquo;.
            </div>
          ) : (
            results.map((s) => (
              <button
                key={s.id}
                className="ky-row"
                onClick={() => open(s.id)}
                style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "11px 12px", border: "none", borderRadius: 12, background: "transparent", cursor: "pointer", textAlign: "left" }}
              >
                <CarrierLogo name={s.carrier} size={34} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
                  <div className="ky-tnum" style={{ fontSize: 12, color: T.faint }}>
                    {s.id} · {s.to}
                  </div>
                </div>
                <StatusPill status={s.status} />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
