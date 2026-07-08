import { computeRates, dayStripPrices, type SortMode, type SpeedFilter } from "../rates";
import type { Quote, RateRow, Region } from "../types";
import { anpostRateCardProvider } from "./anpost";
import { dhlProvider, isDhlConfigured } from "./dhl";

// Rate providers answer "what does it cost to ship this parcel?".
// The mock provider prices from the hard-coded tariff table in lib/data.ts;
// a real integration (Shippo, Shiptheory, direct carrier APIs) implements
// the same interface and is selected with the RATE_PROVIDER env var.

export interface RateRequestInput {
  quote: Quote;
  shipDay: number;
  conn: Record<string, boolean>;
  carrierFilter: string;
  filterSpeed: SpeedFilter;
  sort: SortMode;
}

export interface RateResponse {
  rows: RateRow[];
  region: Region;
  destLabel: string;
  cw: { actual: number; vol: number; charge: number };
  // Cheapest price for each of the next 7 collection days.
  dayStrip: (number | null)[];
  // Provenance shown in the UI, e.g. "published list rates".
  note?: string;
}

export interface RateProvider {
  key: string;
  getRates(input: RateRequestInput): Promise<RateResponse>;
}

const mockProvider: RateProvider = {
  key: "mock",
  async getRates(input) {
    const { cw, rows, region, destLabel } = computeRates(input);
    const dayStrip = dayStripPrices(input.quote, input.conn, input.carrierFilter, input.filterSpeed);
    return { rows, region, destLabel, cw, dayStrip };
  },
};

// The aggregator: fan out to every real rate source and merge the answers.
// A source that errors or isn't configured contributes nothing rather than
// breaking the quote.
const combinedProvider: RateProvider = {
  key: "combined",
  async getRates(input) {
    const [cards, dhl] = await Promise.all([
      anpostRateCardProvider.getRates(input),
      dhlProvider.getRates(input).catch((e) => (console.warn("[combined] dhl failed:", e), null)),
    ]);
    const rows = [...cards.rows, ...(dhl?.rows ?? [])];

    const score = (r: RateRow) => r.price + r.days * 1.8;
    if (input.sort === "cheapest") rows.sort((a, b) => a.price - b.price || a.days - b.days);
    else if (input.sort === "fastest") rows.sort((a, b) => a.days - b.days || a.price - b.price);
    else rows.sort((a, b) => score(a) - score(b));

    const note = dhl?.rows.length
      ? `${cards.note ?? ""} · DHL Express live quotes${API_IS_TEST ? " (test)" : ""}`.replace(/^ · /, "")
      : cards.note;

    return { ...cards, rows, note };
  },
};

const API_IS_TEST = (process.env.DHL_API_BASE ?? "test").includes("test");

const PROVIDERS: Record<string, RateProvider> = {
  mock: mockProvider,
  ratecard: anpostRateCardProvider,
  dhl: dhlProvider,
  combined: combinedProvider,
};

export { isDhlConfigured };

export function getRateProvider(): RateProvider {
  const key = process.env.RATE_PROVIDER ?? "mock";
  const provider = PROVIDERS[key];
  if (!provider) throw new Error(`Unknown RATE_PROVIDER "${key}" — available: ${Object.keys(PROVIDERS).join(", ")}`);
  return provider;
}
