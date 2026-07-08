import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getRateProvider, type RateRequestInput } from "@/lib/rateProviders";
import type { SortMode, SpeedFilter } from "@/lib/rates";

const SORTS: SortMode[] = ["value", "cheapest", "fastest"];
const SPEEDS: SpeedFilter[] = ["any", "next", "fast", "eco"];

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    return NextResponse.json({ error: "Supabase is not configured on the server" }, { status: 503 });
  }

  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Missing bearer token" }, { status: 401 });
  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return NextResponse.json({ error: "Invalid session" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const q = (body.quote ?? {}) as Record<string, unknown>;
  const input: RateRequestInput = {
    quote: {
      length: str(q.length),
      width: str(q.width),
      height: str(q.height),
      weight: str(q.weight),
      dest: str(q.dest),
      value: str(q.value),
    },
    shipDay: Math.min(6, Math.max(0, Math.trunc(Number(body.shipDay) || 0))),
    conn: typeof body.conn === "object" && body.conn !== null ? (body.conn as Record<string, boolean>) : {},
    carrierFilter: str(body.carrierFilter) || "all",
    filterSpeed: SPEEDS.includes(body.filterSpeed as SpeedFilter) ? (body.filterSpeed as SpeedFilter) : "any",
    sort: SORTS.includes(body.sort as SortMode) ? (body.sort as SortMode) : "value",
  };

  try {
    const result = await getRateProvider().getRates(input);
    return NextResponse.json(result);
  } catch (e) {
    console.error("[api/rates]", e);
    return NextResponse.json({ error: "Rate provider failed" }, { status: 502 });
  }
}
