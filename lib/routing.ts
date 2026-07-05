export type LngLat = [number, number];

/**
 * Smooth a polyline of waypoints into a single SVG path using a uniform
 * Catmull-Rom -> cubic-bezier conversion. Used to render road/sea routes
 * that bend through real hub coordinates instead of a straight line.
 */
export function smoothPath(points: LngLat[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0][0]},${points[0][1]}`;
  if (points.length === 2) {
    return `M${points[0][0]},${points[0][1]} L${points[1][0]},${points[1][1]}`;
  }
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1: LngLat = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const cp2: LngLat = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${cp1[0]},${cp1[1]} ${cp2[0]},${cp2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/** Tall single-arc path for flight legs (great-circle-ish bow), independent of road waypoints. */
export function arcPath(o: LngLat, d: LngLat, bowFactor = 0.32, maxBow = 90): string {
  const mx = (o[0] + d[0]) / 2;
  const my = (o[1] + d[1]) / 2;
  const dx = d[0] - o[0];
  const dy = d[1] - o[1];
  const len = Math.hypot(dx, dy) || 1;
  const bow = Math.min(len * bowFactor, maxBow);
  const ctrl: LngLat = [mx - (dy / len) * bow, my + (dx / len) * bow];
  return `M${o[0]},${o[1]} Q${ctrl[0]},${ctrl[1]} ${d[0]},${d[1]}`;
}

/**
 * Sample a point + tangent angle (deg) at fraction t along an already-rendered SVG path element.
 * `angle` is clamped to [-90, 90] and `flip` tells the caller to mirror the icon horizontally
 * instead of rotating past vertical, so direction markers never render upside down.
 */
export function samplePath(el: SVGPathElement, t: number): { x: number; y: number; angle: number; flip: boolean } {
  const len = el.getTotalLength();
  const clamped = Math.max(0, Math.min(1, t));
  const p = el.getPointAtLength(clamped * len);
  const ahead = el.getPointAtLength(Math.min(len, clamped * len + 1));
  let angle = (Math.atan2(ahead.y - p.y, ahead.x - p.x) * 180) / Math.PI;
  let flip = false;
  if (angle > 90) {
    angle -= 180;
    flip = true;
  } else if (angle < -90) {
    angle += 180;
    flip = true;
  }
  return { x: p.x, y: p.y, angle, flip };
}

const MONTHS: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

/** Parse a "D Mon" demo date string (eg. "20 Jun") against a fixed year. */
function parseShipDate(dateStr: string, year = 2026): Date {
  const [day, mon] = dateStr.split(" ");
  return new Date(year, MONTHS[mon] ?? 0, parseInt(day, 10) || 1);
}

/**
 * Real-clock transit progress: how far along its route a shipment actually is right now,
 * based on when it shipped and how long its journey takes. A 30-day sea freight route
 * barely creeps in a browsing session; a 1-day van hop finishes fast — both track reality
 * instead of an arbitrary decorative loop.
 */
export function transitProgress(shipDate: string, transitDays = 2, now: Date = new Date()): number {
  const start = parseShipDate(shipDate).getTime();
  const totalMs = Math.max(transitDays, 0.1) * 86400000;
  const elapsed = now.getTime() - start;
  return Math.max(0, Math.min(1, elapsed / totalMs));
}
