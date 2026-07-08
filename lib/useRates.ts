"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";
import { computeRates, dayStripPrices } from "./rates";
import type { RateRequestInput, RateResponse } from "./rateProviders";

// Rates for the Ship view. Signed in, they come from POST /api/rates (the
// pluggable rate provider); the local formulas are the fallback while a
// request is in flight, on error, and in unconfigured demo mode. Today the
// server runs the same mock formulas, so the handover is seamless.
export function useRates(input: RateRequestInput): RateResponse & { loading: boolean } {
  const { quote, shipDay, conn, carrierFilter, filterSpeed, sort } = input;

  const local = useMemo<RateResponse>(() => {
    const { cw, rows, region, destLabel } = computeRates({ quote, shipDay, conn, carrierFilter, filterSpeed, sort });
    return { rows, region, destLabel, cw, dayStrip: dayStripPrices(quote, conn, carrierFilter, filterSpeed) };
  }, [quote, shipDay, conn, carrierFilter, filterSpeed, sort]);

  const [server, setServer] = useState<RateResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    setServer(null); // inputs changed — the previous response no longer applies
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { data } = await supabase!.auth.getSession();
        const token = data.session?.access_token;
        if (!token) return;
        setLoading(true);
        const res = await fetch("/api/rates", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ quote, shipDay, conn, carrierFilter, filterSpeed, sort }),
          signal: ctrl.signal,
        });
        if (res.ok) setServer((await res.json()) as RateResponse);
      } catch {
        // aborted or network error — local rates keep the UI working
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [quote, shipDay, conn, carrierFilter, filterSpeed, sort]);

  return { ...(server ?? local), loading };
}
