import { getStatusColors, type ShipmentStatus } from "@/lib/theme";
import { useKeyos } from "@/lib/store";

export function StatusPill({ status }: { status: ShipmentStatus }) {
  const { dark } = useKeyos();
  const s = getStatusColors(dark)[status];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        height: 26,
        padding: "0 11px",
        borderRadius: 999,
        background: s.bg,
        color: s.text,
        fontSize: 12.5,
        fontWeight: 500,
        whiteSpace: "nowrap",
        boxShadow: s.glow,
        transition: "background .3s ease, color .3s ease, box-shadow .3s ease",
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.text, boxShadow: dark ? s.glow : "none" }} />
      {s.label}
    </span>
  );
}
