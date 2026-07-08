import type { Quote, RateRow } from "../types";
import { round2 } from "../rates";
import type { RateProvider, RateRequestInput, RateResponse } from "./index";
import { geocode } from "../data";

// An Post published list rates, transcribed from the official
// "Guide to Postal Rates" effective 3rd February 2026:
// https://www.anpost.com/getmedia/dd03f3ab-3027-442a-900a-86cd2f802612/10010982-Guide-Postal-Rates-A4-Feb-2026-P-CVE-02.pdf
//
// These are counter prices, not negotiated business rates — the UI labels
// them as list-rate estimates. Zones: z1 Ireland+NI, z2 UK/FR/DE,
// z3 rest of Europe, z4 USA/Canada, z5 rest of world. The app's coarse
// regions map uk→z2 and europe→z3, which slightly overquotes France and
// Germany (they are z2).

type Zone = "z1" | "z2" | "z3" | "z4" | "z5";

const REGION_ZONE: Record<string, Zone> = { ireland: "z1", uk: "z2", europe: "z3", us: "z4" };

// [maxKg, price] — first band whose maxKg >= weight wins.
type Band = [number, number];

interface ZoneRate {
  packet?: Band[]; // packets price on actual weight, max 2kg + size limits
  parcel?: Band[]; // parcels price on An Post chargeable weight (dims/6000)
  extraPerKg?: number; // beyond the last parcel band, up to maxKg
  maxKg: number;
  eta: string;
  days: number;
}

interface ServiceTariff {
  service: string;
  group: RateRow["group"];
  track: RateRow["track"];
  insured: boolean;
  zones: Partial<Record<Zone, ZoneRate>>;
}

const SERVICES: ServiceTariff[] = [
  {
    service: "Standard Post",
    group: "domestic",
    track: "good",
    insured: false,
    zones: {
      z1: {
        packet: [[0.1, 4.4], [0.25, 5.5], [0.5, 7], [2, 9]],
        parcel: [[2, 9], [5, 11], [15, 13], [20, 16]],
        maxKg: 20, eta: "1–2 days", days: 2,
      },
      z2: {
        packet: [[0.1, 8], [0.25, 9], [0.5, 10], [1, 13], [2, 16]],
        parcel: [[2, 21], [5, 23], [10, 25], [15, 27], [20, 30]],
        maxKg: 20, eta: "3–5 days", days: 4,
      },
      z3: {
        packet: [[0.1, 9], [0.25, 10], [0.5, 12], [1, 15], [2, 19]],
        parcel: [[2, 30], [5, 45], [10, 60]],
        extraPerKg: 3, maxKg: 20, eta: "4–7 days", days: 5,
      },
      z4: {
        packet: [[0.1, 13], [0.25, 14], [0.5, 17], [1, 24], [1.5, 29], [2, 34]],
        parcel: [[0.5, 36], [1, 40], [1.5, 44], [2, 48], [2.5, 52], [3, 56], [3.5, 60], [4, 64], [4.5, 68], [5, 72]],
        extraPerKg: 10, maxKg: 20, eta: "7–12 days", days: 9,
      },
      z5: {
        packet: [[0.1, 14], [0.25, 18.5], [0.5, 23.5], [1, 28], [1.5, 37], [2, 46]],
        parcel: [[0.5, 36], [1, 41], [1.5, 49], [2, 57], [2.5, 65], [3, 73], [3.5, 81], [4, 89], [4.5, 97], [5, 105]],
        extraPerKg: 15, maxKg: 20, eta: "10–14 days", days: 12,
      },
    },
  },
  {
    service: "Express Post",
    group: "express",
    track: "live",
    insured: false,
    zones: {
      z1: {
        packet: [[0.5, 10], [2, 12]],
        parcel: [[2, 12], [5, 14], [15, 16], [20, 19]],
        maxKg: 20, eta: "Next day", days: 1,
      },
      z2: { packet: [[0.1, 13], [0.25, 14], [0.5, 15], [1, 18], [2, 21]], maxKg: 2, eta: "2–4 days", days: 3 },
      z3: { packet: [[0.1, 14], [0.25, 15], [0.5, 17], [1, 20], [2, 24]], maxKg: 2, eta: "3–5 days", days: 4 },
      z4: { packet: [[0.5, 20], [1, 25], [1.5, 30], [2, 35]], maxKg: 2, eta: "4–7 days", days: 5 },
      z5: { packet: [[0.1, 21], [0.25, 24], [0.5, 28], [1, 33], [1.5, 42], [2, 50]], maxKg: 2, eta: "5–10 days", days: 7 },
    },
  },
  {
    service: "Registered Post",
    group: "domestic",
    track: "live",
    insured: true,
    zones: {
      // International registered is documents-only since Feb 2026, so goods
      // quoting only makes sense domestically.
      z1: {
        packet: [[0.5, 10], [2, 13]],
        parcel: [[2, 13], [5, 15], [15, 17], [20, 20]],
        maxKg: 20, eta: "1–2 days", days: 2,
      },
    },
  },
  {
    service: "International Courier · DHL",
    group: "intl",
    track: "live",
    insured: true,
    zones: {
      z2: {
        parcel: [[0.5, 48], [1, 66], [1.5, 70], [2, 74], [2.5, 78], [3, 82], [3.5, 87], [4, 91], [4.5, 95], [5, 99]],
        extraPerKg: 7, maxKg: 20, eta: "1–2 days", days: 2,
      },
      z3: {
        parcel: [[0.5, 54], [1, 69], [1.5, 74], [2, 79], [2.5, 83], [3, 88], [3.5, 93], [4, 98], [4.5, 102], [5, 107]],
        extraPerKg: 10, maxKg: 20, eta: "2–3 days", days: 2,
      },
      z4: {
        parcel: [[0.5, 55], [1, 70], [1.5, 75], [2, 80], [2.5, 85], [3, 89], [3.5, 94], [4, 99], [4.5, 103], [5, 108]],
        extraPerKg: 13, maxKg: 20, eta: "2–3 days", days: 2,
      },
      z5: {
        parcel: [[0.5, 55], [1, 70], [1.5, 75], [2, 80], [2.5, 86], [3, 95], [3.5, 103], [4, 111], [4.5, 120], [5, 128]],
        extraPerKg: 17, maxKg: 20, eta: "3–5 days", days: 4,
      },
    },
  },
];

function dims(quote: Quote) {
  return {
    l: parseFloat(quote.length) || 0,
    w: parseFloat(quote.width) || 0,
    h: parseFloat(quote.height) || 0,
    kg: parseFloat(quote.weight) || 0,
  };
}

// Packets price on actual weight but must fit: L+W+D ≤ 90cm, no side > 60cm.
function packetEligible(quote: Quote): boolean {
  const { l, w, h, kg } = dims(quote);
  if (kg <= 0 || kg > 2) return false;
  if (l + w + h > 90) return false;
  return Math.max(l, w, h) <= 60;
}

// An Post dimensional weight uses a 6,000 divisor (couriers typically 5,000).
function anpostChargeable(quote: Quote): number {
  const { l, w, h, kg } = dims(quote);
  const vol = l > 0 && w > 0 && h > 0 ? (l * w * h) / 6000 : 0;
  return round2(Math.max(kg, vol));
}

function bandPrice(bands: Band[], kg: number, extraPerKg?: number, maxKg?: number): number | null {
  for (const [max, price] of bands) if (kg <= max) return price;
  if (extraPerKg !== undefined && maxKg !== undefined && kg <= maxKg) {
    const lastBand = bands[bands.length - 1];
    return round2(lastBand[1] + Math.ceil(kg - lastBand[0]) * extraPerKg);
  }
  return null;
}

const AN_POST_META = {
  carrier: "An Post",
  brand: "An Post",
  key: "anpost",
  color: "#00843D",
  reliability: 96,
  rating: 4.4,
} as const;

export const anpostRateCardProvider: RateProvider = {
  key: "ratecard",
  async getRates(input: RateRequestInput): Promise<RateResponse> {
    const { quote, conn, carrierFilter, filterSpeed, sort } = input;
    const actualKg = parseFloat(quote.weight) || 0;
    const chargeKg = anpostChargeable(quote);
    const geo = geocode(quote.dest);
    const zone = REGION_ZONE[geo.region];
    const cw = { actual: actualKg, vol: round2(chargeKg - actualKg > 0 ? chargeKg : 0), charge: chargeKg };
    const empty: RateResponse = { rows: [], region: geo.region, destLabel: geo.label, cw, dayStrip: Array(7).fill(null) };

    if (chargeKg <= 0 || !zone) return empty;
    if (conn.anpost === false) return { ...empty, note: "An Post is disconnected — reconnect it in Carriers." };
    if (carrierFilter !== "all" && carrierFilter !== "an post") return empty;

    let rows: RateRow[] = [];
    for (const svc of SERVICES) {
      const zr = svc.zones[zone];
      if (!zr) continue;
      const candidates: number[] = [];
      if (zr.packet && packetEligible(quote)) {
        const p = bandPrice(zr.packet, actualKg);
        if (p !== null) candidates.push(p);
      }
      if (zr.parcel) {
        const p = bandPrice(zr.parcel, chargeKg, zr.extraPerKg, zr.maxKg);
        if (p !== null) candidates.push(p);
      }
      if (!candidates.length) continue;
      const price = Math.min(...candidates);
      rows.push({
        ...AN_POST_META,
        service: svc.service,
        group: svc.group,
        regions: [geo.region],
        base: price,
        perkg: 0,
        days: zr.days,
        eta: zr.eta,
        list: price,
        track: svc.track,
        insured: svc.insured,
        price,
        listPrice: price, // these ARE the list prices — no fabricated "savings"
      });
    }

    if (filterSpeed === "next") rows = rows.filter((r) => r.days <= 1);
    else if (filterSpeed === "fast") rows = rows.filter((r) => r.days <= 2);
    else if (filterSpeed === "eco") rows = rows.filter((r) => r.days >= 3);

    const score = (r: RateRow) => r.price + r.days * 1.8;
    if (sort === "cheapest") rows.sort((a, b) => a.price - b.price || a.days - b.days);
    else if (sort === "fastest") rows.sort((a, b) => a.days - b.days || a.price - b.price);
    else rows.sort((a, b) => score(a) - score(b));

    // Counter prices don't vary by collection day.
    const cheapest = rows.length ? Math.min(...rows.map((r) => r.price)) : null;
    return {
      rows,
      region: geo.region,
      destLabel: geo.label,
      cw,
      dayStrip: Array(7).fill(cheapest),
      note: "An Post published rates (Feb 2026 tariff) · account discounts appear when carriers are connected",
    };
  },
};
