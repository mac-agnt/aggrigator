import { FREIGHT_CARRIERS, DAY_FACTORS, ROUTE_SHIPPED, geocode } from "./data";
import type { Quote, RateRow, CarrierDef } from "./types";

export type SortMode = "value" | "cheapest" | "fastest";
export type SpeedFilter = "any" | "next" | "fast" | "eco";

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function chargeable(q: Quote) {
  const l = parseFloat(q.length) || 0;
  const w = parseFloat(q.width) || 0;
  const h = parseFloat(q.height) || 0;
  const actual = parseFloat(q.weight) || 0;
  const vol = l > 0 && w > 0 && h > 0 ? round2((l * w * h) / 5000) : 0;
  const charge = round2(Math.max(actual, vol));
  return { actual, vol, charge };
}

// Freight forwarders are not "connect your courier account" style — all show by default.
const CONNECTABLE_BRANDS: Record<string, string> = {};

export function enabledCarriers(all: CarrierDef[], conn: Record<string, boolean>): CarrierDef[] {
  return all.filter((c) => {
    const connKey = CONNECTABLE_BRANDS[c.key];
    if (!connKey) return true;
    return conn[connKey] !== false;
  });
}

export function regionCarriers(all: CarrierDef[], region: string): CarrierDef[] {
  return all.filter((c) => c.regions.includes(region as CarrierDef["regions"][number]));
}

export interface ComputeRatesArgs {
  quote: Quote;
  shipDay: number;
  conn: Record<string, boolean>;
  carrierFilter: string;
  filterSpeed: SpeedFilter;
  sort: SortMode;
}

export function computeRates({ quote, shipDay, conn, carrierFilter, filterSpeed, sort }: ComputeRatesArgs) {
  const cw = chargeable(quote);
  if (cw.charge <= 0) return { cw, rows: [] as RateRow[], region: "ireland" as const, destLabel: "" };

  const geo = geocode(quote.dest);
  const f = DAY_FACTORS[shipDay] ?? 1;

  let pool = regionCarriers(enabledCarriers(FREIGHT_CARRIERS, conn), geo.region);
  if (carrierFilter !== "all") pool = pool.filter((c) => c.brand.toLowerCase() === carrierFilter);
  if (filterSpeed === "next") pool = pool.filter((c) => c.days <= 1);
  else if (filterSpeed === "fast") pool = pool.filter((c) => c.days <= 2);
  else if (filterSpeed === "eco") pool = pool.filter((c) => c.days >= 3);

  const rows: RateRow[] = pool.map((c) => ({
    ...c,
    price: round2((c.base + c.perkg * cw.charge) * f),
    listPrice: round2(c.list + c.perkg * cw.charge * 0.4),
  }));

  const score = (r: RateRow) => r.price + r.days * 1.8;
  if (sort === "cheapest") rows.sort((a, b) => a.price - b.price || a.days - b.days);
  else if (sort === "fastest") rows.sort((a, b) => a.days - b.days || a.price - b.price);
  else rows.sort((a, b) => score(a) - score(b));

  return { cw, rows, region: geo.region, destLabel: geo.label, geo };
}

export function bestTags(rows: RateRow[]) {
  if (!rows.length) return { bestKey: "", cheapestKey: "", fastestKey: "" };
  const keyOf = (r: RateRow) => r.carrier + r.service;
  let best = rows[0],
    cheapest = rows[0],
    fastest = rows[0];
  for (const r of rows) {
    if (r.price + r.days * 1.8 < best.price + best.days * 1.8) best = r;
    if (r.price < cheapest.price) cheapest = r;
    if (r.days < fastest.days || (r.days === fastest.days && r.price < fastest.price)) fastest = r;
  }
  return { bestKey: keyOf(best), cheapestKey: keyOf(cheapest), fastestKey: keyOf(fastest) };
}

export function groupRates(rows: RateRow[]) {
  const groups: { key: string; label: string; rows: RateRow[] }[] = [
    { key: "domestic", label: "Domestic haulage", rows: [] },
    { key: "express", label: "European road freight", rows: [] },
    { key: "intl", label: "Sea & air freight", rows: [] },
  ];
  for (const r of rows) {
    const g = groups.find((g) => g.key === r.group);
    if (g) g.rows.push(r);
  }
  return groups.filter((g) => g.rows.length > 0);
}

export function routeShippedFor(region: string): number {
  return ROUTE_SHIPPED[region] ?? 18;
}

export function dayStripPrices(quote: Quote, conn: Record<string, boolean>, carrierFilter: string, filterSpeed: SpeedFilter) {
  return DAY_FACTORS.map((_f, i) => {
    const { rows } = computeRates({ quote, shipDay: i, conn, carrierFilter, filterSpeed, sort: "cheapest" });
    const cheapest = rows.length ? Math.min(...rows.map((r) => r.price)) : null;
    return cheapest;
  });
}
