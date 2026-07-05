export function Logo({ dark, height = 32 }: { dark: boolean; height?: number }) {
  const src = dark ? "/logo/aggrigator-dark.png" : "/logo/aggrigator-light.png";
  const aspect = dark ? 1912 / 364 : 1949 / 397;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="aggrigator" style={{ height, width: height * aspect, display: "block" }} />
  );
}
