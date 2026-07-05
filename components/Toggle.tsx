"use client";

import { useKeyos } from "@/lib/store";

export function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  const { T } = useKeyos();
  return (
    <div
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      style={{
        width: 40,
        height: 22,
        flex: "none",
        borderRadius: 999,
        background: checked ? T.accent : T.track,
        position: "relative",
        cursor: "pointer",
        transition: "background .18s ease",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 3,
          left: checked ? 21 : 3,
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 1px 3px rgba(0,0,0,.25)",
          transition: "left .18s ease",
        }}
      />
    </div>
  );
}
