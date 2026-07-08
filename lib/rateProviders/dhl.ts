import type { RateRow } from "../types";
import { round2 } from "../rates";
import { geocode } from "../data";
import type { RateProvider, RateRequestInput, RateResponse } from "./index";

// DHL Express live rates via the MyDHL API rating endpoint.
// https://developer.dhl.com/api-reference/dhl-express-mydhl-api
// Requires a DHL Express account number plus API key/secret from
// developer.dhl.com. Defaults to the test environment (500 calls/day);
// point DHL_API_BASE at https://express.api.dhl.com/mydhlapi for production.

const API_BASE = process.env.DHL_API_BASE ?? "https://express.api.dhl.com/mydhlapi/test";

const ORIGIN = { countryCode: "IE", postalCode: "D08", cityName: "Dublin" };

// The app geocodes free-text destinations to a known city label; DHL needs
// country + postal code. Postal codes are city-centre representatives —
// fine for quoting, replaced by the real address at booking time.
const CITY_LOOKUP: Record<string, { countryCode: string; postalCode: string; cityName: string }> = {
  Dublin: { countryCode: "IE", postalCode: "D01", cityName: "Dublin" },
  Galway: { countryCode: "IE", postalCode: "H91", cityName: "Galway" },
  Cork: { countryCode: "IE", postalCode: "T12", cityName: "Cork" },
  Limerick: { countryCode: "IE", postalCode: "V94", cityName: "Limerick" },
  Waterford: { countryCode: "IE", postalCode: "X91", cityName: "Waterford" },
  Belfast: { countryCode: "GB", postalCode: "BT1 1AA", cityName: "Belfast" },
  Manchester: { countryCode: "GB", postalCode: "M1 1AE", cityName: "Manchester" },
  London: { countryCode: "GB", postalCode: "EC1A 1BB", cityName: "London" },
  Paris: { countryCode: "FR", postalCode: "75001", cityName: "Paris" },
  Berlin: { countryCode: "DE", postalCode: "10115", cityName: "Berlin" },
  Amsterdam: { countryCode: "NL", postalCode: "1011", cityName: "Amsterdam" },
  Madrid: { countryCode: "ES", postalCode: "28001", cityName: "Madrid" },
  Milan: { countryCode: "IT", postalCode: "20121", cityName: "Milan" },
  "New York": { countryCode: "US", postalCode: "10001", cityName: "New York" },
  Shanghai: { countryCode: "CN", postalCode: "200000", cityName: "Shanghai" },
};

const REGION_FALLBACK: Record<string, string> = {
  ireland: "Dublin",
  uk: "London",
  europe: "Paris",
  us: "New York",
  asia: "Shanghai",
};

const EU = new Set(["IE", "FR", "DE", "NL", "ES", "IT", "PT", "BE", "AT", "PL", "SE", "DK", "FI"]);

const DHL_META = {
  carrier: "DHL",
  brand: "DHL",
  key: "dhl",
  color: "#D40511",
  group: "intl",
  reliability: 99,
  rating: 4.7,
  track: "live",
  insured: true,
} as const;

interface DhlProduct {
  productName?: string;
  totalPrice?: { currencyType?: string; priceCurrency?: string; price?: number }[];
  deliveryCapabilities?: { totalTransitDays?: number; estimatedDeliveryDateAndTime?: string };
}

export function isDhlConfigured(): boolean {
  return Boolean(process.env.DHL_API_KEY && process.env.DHL_API_SECRET && process.env.DHL_ACCOUNT_NUMBER);
}

export const dhlProvider: RateProvider = {
  key: "dhl",
  async getRates(input: RateRequestInput): Promise<RateResponse> {
    const { quote, shipDay, conn, carrierFilter, filterSpeed, sort } = input;
    const geo = geocode(quote.dest);
    const kg = parseFloat(quote.weight) || 0;
    const { length, width, height } = quote;
    const cw = { actual: kg, vol: 0, charge: kg };
    const empty: RateResponse = { rows: [], region: geo.region, destLabel: geo.label, cw, dayStrip: Array(7).fill(null) };

    if (!isDhlConfigured() || kg <= 0) return empty;
    if (conn.dhl === false) return empty;
    if (carrierFilter !== "all" && carrierFilter !== "dhl") return empty;

    const dest = CITY_LOOKUP[geo.label] ?? CITY_LOOKUP[REGION_FALLBACK[geo.region] ?? ""];
    if (!dest) return empty;

    const shipDate = new Date();
    shipDate.setDate(shipDate.getDate() + shipDay);
    const plannedShippingDate = shipDate.toISOString().slice(0, 10);

    const params = new URLSearchParams({
      accountNumber: process.env.DHL_ACCOUNT_NUMBER!,
      originCountryCode: ORIGIN.countryCode,
      originPostalCode: ORIGIN.postalCode,
      originCityName: ORIGIN.cityName,
      destinationCountryCode: dest.countryCode,
      destinationPostalCode: dest.postalCode,
      destinationCityName: dest.cityName,
      weight: String(kg),
      length: length || "10",
      width: width || "10",
      height: height || "10",
      plannedShippingDate,
      isCustomsDeclarable: String(!EU.has(dest.countryCode)),
      unitOfMeasurement: "metric",
      strictValidation: "false",
    });

    const auth = Buffer.from(`${process.env.DHL_API_KEY}:${process.env.DHL_API_SECRET}`).toString("base64");
    const res = await fetch(`${API_BASE}/rates?${params}`, {
      headers: { Authorization: `Basic ${auth}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.warn(`[dhl] rating failed: ${res.status} ${await res.text().then((t) => t.slice(0, 200))}`);
      return empty;
    }
    const data = (await res.json()) as { products?: DhlProduct[] };

    let rows: RateRow[] = (data.products ?? []).flatMap((p) => {
      // BILLC is the billing-currency price (EUR for an IE account).
      const priceEntry = p.totalPrice?.find((t) => t.currencyType === "BILLC") ?? p.totalPrice?.[0];
      const price = priceEntry?.price;
      if (typeof price !== "number" || price <= 0) return [];
      const days = p.deliveryCapabilities?.totalTransitDays ?? 3;
      return [{
        ...DHL_META,
        service: p.productName ?? "Express Worldwide",
        regions: [geo.region],
        base: round2(price),
        perkg: 0,
        days,
        eta: days <= 1 ? "Next day" : `${days}–${days + 1} days`,
        list: round2(price),
        price: round2(price),
        listPrice: round2(price),
      } satisfies RateRow];
    });

    if (filterSpeed === "next") rows = rows.filter((r) => r.days <= 1);
    else if (filterSpeed === "fast") rows = rows.filter((r) => r.days <= 2);
    else if (filterSpeed === "eco") rows = rows.filter((r) => r.days >= 3);

    const score = (r: RateRow) => r.price + r.days * 1.8;
    if (sort === "cheapest") rows.sort((a, b) => a.price - b.price || a.days - b.days);
    else if (sort === "fastest") rows.sort((a, b) => a.days - b.days || a.price - b.price);
    else rows.sort((a, b) => score(a) - score(b));

    return { ...empty, rows };
  },
};
