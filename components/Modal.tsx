"use client";

import { useEffect } from "react";
import { useKeyos } from "@/lib/store";

/**
 * Centered overlay dialog. Optional `art` renders a tinted illustration panel on the
 * left (image-reference style), with the main content on the right; on narrow screens
 * the art panel drops away and content stacks full-width.
 */
export function Modal({
  onClose,
  children,
  art,
  width = 560,
}: {
  onClose: () => void;
  children: React.ReactNode;
  art?: React.ReactNode;
  width?: number;
}) {
  const { T } = useKeyos();

  useEffect(() => {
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

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div
        onClick={onClose}
        style={{ position: "absolute", inset: 0, background: "rgba(12,14,10,.52)", backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)", animation: "kyFadeIn .16s ease" }}
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: "relative",
          width,
          maxWidth: "100%",
          maxHeight: "90vh",
          display: "flex",
          overflow: "hidden",
          background: T.card,
          border: `1px solid ${T.cardBd}`,
          borderRadius: 24,
          boxShadow: "0 28px 80px rgba(0,0,0,.4)",
          animation: "kyPop .22s cubic-bezier(.2,.8,.2,1)",
        }}
      >
        {art && (
          <div
            className="ky-modal-art"
            style={{
              flex: "0 0 200px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              background: T.artPanel,
              borderRight: `1px solid ${T.cardBd}`,
            }}
          >
            {art}
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0, overflowY: "auto" }}>{children}</div>
      </div>
    </div>
  );
}
