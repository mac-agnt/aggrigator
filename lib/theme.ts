export interface ThemeTokens {
  appBg: string;
  side: string;
  sideBd: string;
  main: string;
  mainBd: string;
  text: string;
  sub: string;
  faint: string;
  card: string;
  card2: string;
  cardBd: string;
  accent: string;
  accentSoft: string;
  accentTx: string;
  shadow: string;
  rowHover: string;
  chip: string;
  search: string;
  track: string;
  heroBg: string;
  heroBlend: string;
  glass: string;
  glassBd: string;
  glassShadow: string;
  btnBg: string;
  btnTx: string;
  logoBg: string;
  logoTx: string;
  badge: string;
  bell: string;
  heroGlow: string;
  heroVeil: string;
  terra: string;
  terraSoft: string;
  ink: string;
  inkTx: string;
  star: string;
  error: string;
  errorSoft: string;
  errorTx: string;
  divider: string;
  surfaceAlt: string;
  artPanel: string;
}

const light: ThemeTokens = {
  appBg: "#FBF9F2",
  side: "#FBF9F2",
  sideBd: "transparent",
  main: "#FBF9F2",
  mainBd: "#E7E3D6",
  text: "#1F221C",
  sub: "#83867A",
  faint: "#A9AC9F",
  card: "#FFFFFF",
  card2: "#FBF9F2",
  cardBd: "#E7E3D6",
  accent: "#8B9E6F",
  accentSoft: "#E6EFDF",
  accentTx: "#4B7B45",
  shadow: "0 1px 2px rgba(31,34,28,.05)",
  rowHover: "#FAF8F2",
  chip: "#EDF0E6",
  search: "#FFFFFF",
  track: "#ECEAE0",
  heroBg: "#E7EEF4",
  heroBlend: "#FBF9F2",
  glass: "rgba(255,255,255,.52)",
  glassBd: "rgba(255,255,255,.75)",
  glassShadow: "0 14px 44px rgba(31,41,55,.15)",
  btnBg: "#8B9E6F",
  btnTx: "#ffffff",
  logoBg: "#8B9E6F",
  logoTx: "#ffffff",
  badge: "#BF6A43",
  bell: "#55584E",
  heroGlow: "radial-gradient(circle at 62% 40%,rgba(120,170,255,.18),transparent 60%)",
  heroVeil:
    "linear-gradient(to right, rgba(231,238,244,.9) 0%, rgba(231,238,244,.55) 34%, rgba(231,238,244,0) 64%)",
  terra: "#BF6A43",
  terraSoft: "#F6E3D8",
  ink: "#1F221C",
  inkTx: "#ffffff",
  star: "#E0A83E",
  error: "#C0483B",
  errorSoft: "#F6E0DC",
  errorTx: "#A5372C",
  divider: "#ECEAE0",
  surfaceAlt: "#F2EFE5",
  artPanel: "linear-gradient(155deg,#EAF1E1 0%,#E7EEF4 100%)",
};

const dark: ThemeTokens = {
  appBg: "#0d1113",
  side: "#0d1113",
  sideBd: "transparent",
  main: "#0d1113",
  mainBd: "rgba(255,255,255,.07)",
  text: "#EAF0EA",
  sub: "#8A968C",
  faint: "#5F6B62",
  card: "#12171A",
  card2: "#0E1416",
  cardBd: "rgba(255,255,255,.08)",
  accent: "#4ade80",
  accentSoft: "rgba(74,222,128,.13)",
  accentTx: "#7BE3A3",
  shadow: "0 10px 34px rgba(0,0,0,.4)",
  rowHover: "rgba(255,255,255,.035)",
  chip: "rgba(255,255,255,.06)",
  search: "rgba(255,255,255,.05)",
  track: "rgba(255,255,255,.10)",
  heroBg: "#090c10",
  heroBlend: "#0d1113",
  glass: "rgba(16,21,24,.5)",
  glassBd: "rgba(255,255,255,.12)",
  glassShadow: "0 14px 44px rgba(0,0,0,.5)",
  btnBg: "linear-gradient(135deg,#57ec8b 0%,#8bf2ae 100%)",
  btnTx: "#06210f",
  logoBg: "linear-gradient(140deg,#4ade80,#7ef2a6)",
  logoTx: "#06210f",
  badge: "#f0a13c",
  bell: "#9aa79c",
  heroGlow: "radial-gradient(circle at 62% 40%,rgba(74,222,128,.13),transparent 60%)",
  heroVeil:
    "linear-gradient(to right, rgba(9,12,16,.82) 0%, rgba(9,12,16,.5) 34%, rgba(9,12,16,0) 64%)",
  terra: "#e0895c",
  terraSoft: "rgba(224,137,92,.16)",
  ink: "#EAF0EA",
  inkTx: "#0d1113",
  star: "#e6b450",
  error: "#f1665a",
  errorSoft: "rgba(241,102,90,.13)",
  errorTx: "#ff8c81",
  divider: "rgba(255,255,255,.07)",
  surfaceAlt: "#0a0d0f",
  artPanel: "linear-gradient(155deg,rgba(74,222,128,.12) 0%,rgba(56,189,248,.08) 100%)",
};

export function getTheme(mode: "light" | "dark"): ThemeTokens {
  return mode === "dark" ? dark : light;
}

// Status colors — unified single palette for the rebuild (source had 4 conflicting sets).
// Light mode stays flat pastel. Dark mode gets a luminous glow (tinted bg + bright text + soft shadow).
export const STATUS_COLORS_LIGHT = {
  booked: { text: "#6E7266", bg: "#ECEAE0", label: "Booked", glow: "none" },
  in_transit: { text: "#A9762A", bg: "#F5EAD3", label: "In transit", glow: "none" },
  out_for_delivery: { text: "#A9762A", bg: "#F5EAD3", label: "Out for delivery", glow: "none" },
  delivered: { text: "#4B7B45", bg: "#E6EFDF", label: "Delivered", glow: "none" },
  exception: { text: "#C0483B", bg: "#F6E0DC", label: "Exception", glow: "none" },
} as const;

export const STATUS_COLORS_DARK = {
  booked: { text: "#B7BDB2", bg: "rgba(183,189,178,.14)", label: "Booked", glow: "none" },
  in_transit: { text: "#F5B94D", bg: "rgba(245,185,77,.14)", label: "In transit", glow: "0 0 5px rgba(245,185,77,.12)" },
  out_for_delivery: { text: "#F5B94D", bg: "rgba(245,185,77,.14)", label: "Out for delivery", glow: "0 0 5px rgba(245,185,77,.12)" },
  delivered: { text: "#4ade80", bg: "rgba(74,222,128,.14)", label: "Delivered", glow: "0 0 5px rgba(74,222,128,.12)" },
  exception: { text: "#f1665a", bg: "rgba(241,102,90,.14)", label: "Exception", glow: "0 0 5px rgba(241,102,90,.12)" },
} as const;

export const STATUS_COLORS = STATUS_COLORS_LIGHT;

export function getStatusColors(dark: boolean) {
  return dark ? STATUS_COLORS_DARK : STATUS_COLORS_LIGHT;
}

export type ShipmentStatus = keyof typeof STATUS_COLORS_LIGHT;
