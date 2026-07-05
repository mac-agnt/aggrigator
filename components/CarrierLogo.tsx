import { LOGO_IMG, carrierKeyByName, carrierColorByName, SIMPLE_ICON_CARRIER_LOGOS } from "@/lib/data";

export function CarrierLogo({
  name,
  size = 26,
  carrierKey,
  color: colorOverride,
}: {
  name: string;
  size?: number;
  carrierKey?: string;
  color?: string;
}) {
  const key = carrierKey ?? carrierKeyByName(name);
  const img = LOGO_IMG[key];
  const simpleIconSlug = SIMPLE_ICON_CARRIER_LOGOS[key];
  const color = colorOverride ?? carrierColorByName(name);

  return (
    <span
      style={{
        width: size,
        height: size,
        flex: "none",
        borderRadius: size > 32 ? 12 : 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: img || simpleIconSlug ? "#fff" : color,
      }}
    >
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img.url} alt={name} style={{ width: "100%", height: "100%", objectFit: img.fit }} />
      ) : simpleIconSlug ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`https://cdn.simpleicons.org/${simpleIconSlug}/${color.replace("#", "")}`}
          alt={name}
          style={{ width: "62%", height: "62%", objectFit: "contain" }}
        />
      ) : (
        <span style={{ color: "#fff", fontWeight: 700, fontSize: size * 0.34 }}>
          {name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  );
}
