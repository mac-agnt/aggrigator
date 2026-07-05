import type { FeatureCollection, Geometry } from "geojson";

function mercatorY(latDeg: number): number {
  const lat = (latDeg * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + lat / 2));
}

/**
 * d3-geo's fitExtent produces wrong center/scale for polygons not near lng=0
 * (verified against a bare d3-geo import, not a bug in this app's usage of it).
 * This computes scale/center analytically instead, sized to CONTAIN the given
 * lng/lat box within pxW x pxH (minus padding on each side).
 */
export function fitMercator(
  minLng: number,
  maxLng: number,
  minLat: number,
  maxLat: number,
  pxW: number,
  pxH: number,
  padding = 20
) {
  const availW = Math.max(pxW - padding * 2, 1);
  const availH = Math.max(pxH - padding * 2, 1);
  const lngSpanRad = ((maxLng - minLng) * Math.PI) / 180;
  const latSpanUnits = mercatorY(maxLat) - mercatorY(minLat);
  const scaleFromLng = availW / Math.max(lngSpanRad, 0.0001);
  const scaleFromLat = availH / Math.max(latSpanUnits, 0.0001);
  const scale = Math.min(scaleFromLng, scaleFromLat);
  return {
    scale,
    centerLng: (minLng + maxLng) / 2,
    centerLat: (minLat + maxLat) / 2,
  };
}

let worldPromise: Promise<FeatureCollection<Geometry>> | null = null;

export function loadWorld(): Promise<FeatureCollection<Geometry>> {
  if (!worldPromise) {
    worldPromise = Promise.all([
      import("topojson-client"),
      fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json").then((r) => r.json()),
    ]).then(([topojson, world]) => {
      const topo = world as Parameters<typeof topojson.feature>[0];
      const obj = (topo as { objects: Record<string, unknown> }).objects.countries as Parameters<
        typeof topojson.feature
      >[1];
      return topojson.feature(topo, obj) as unknown as FeatureCollection<Geometry>;
    });
  }
  return worldPromise;
}
