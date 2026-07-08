import { supabase } from "./supabase";
import { SEED_SHIPMENTS, CONTACTS } from "./data";
import type { Contact, Shipment } from "./types";
import type { AccountInfo, PaymentMethod } from "./store";

// Data-access layer between the client store and Supabase. Every loader
// returns null when Supabase is unconfigured or errors, so callers can
// fall back to the local seed data; writers are fire-and-forget no-ops.

type ShipmentRow = {
  id: string;
  name: string;
  to_addr: string;
  eircode: string;
  carrier: string;
  service: string;
  status: string;
  cost: number;
  financed: boolean;
  date: string;
  eta: string;
  weight: string;
  transit_days: number | null;
  last_scan: string | null;
  delivered_date: string | null;
  pod: string | null;
};

function shipmentFromRow(r: ShipmentRow): Shipment {
  return {
    id: r.id,
    name: r.name,
    to: r.to_addr,
    eircode: r.eircode,
    carrier: r.carrier,
    service: r.service,
    status: r.status as Shipment["status"],
    cost: Number(r.cost),
    financed: r.financed,
    date: r.date,
    eta: r.eta,
    weight: r.weight,
    transitDays: r.transit_days ?? undefined,
    lastScan: r.last_scan ?? undefined,
    deliveredDate: r.delivered_date ?? undefined,
    pod: r.pod ?? undefined,
  };
}

function shipmentToRow(s: Shipment): ShipmentRow {
  return {
    id: s.id,
    name: s.name,
    to_addr: s.to,
    eircode: s.eircode,
    carrier: s.carrier,
    service: s.service,
    status: s.status,
    cost: s.cost,
    financed: s.financed,
    date: s.date,
    eta: s.eta,
    weight: s.weight,
    transit_days: s.transitDays ?? null,
    last_scan: s.lastScan ?? null,
    delivered_date: s.deliveredDate ?? null,
    pod: s.pod ?? null,
  };
}

type ContactRow = {
  id: string;
  name: string;
  to_addr: string;
  eircode: string;
  carrier: string;
  mono: string;
  email: string;
  phone: string;
  tag: string;
  shipments: number;
  total_spent: number;
  last_shipped: string;
  favorite: boolean;
  notes: string | null;
};

function contactFromRow(r: ContactRow): Contact {
  return {
    id: r.id,
    name: r.name,
    to: r.to_addr,
    eircode: r.eircode,
    carrier: r.carrier,
    mono: r.mono,
    email: r.email,
    phone: r.phone,
    tag: r.tag as Contact["tag"],
    shipments: r.shipments,
    totalSpent: Number(r.total_spent),
    lastShipped: r.last_shipped,
    favorite: r.favorite,
    notes: r.notes ?? undefined,
  };
}

function contactToRow(c: Contact): ContactRow {
  return {
    id: c.id,
    name: c.name,
    to_addr: c.to,
    eircode: c.eircode,
    carrier: c.carrier,
    mono: c.mono,
    email: c.email,
    phone: c.phone,
    tag: c.tag,
    shipments: c.shipments,
    total_spent: c.totalSpent,
    last_shipped: c.lastShipped,
    favorite: c.favorite,
    notes: c.notes ?? null,
  };
}

type PaymentMethodRow = {
  id: string;
  kind: string;
  brand: string;
  detail: string;
  sub: string;
  is_primary: boolean;
};

function paymentMethodFromRow(r: PaymentMethodRow): PaymentMethod {
  return {
    id: r.id,
    kind: r.kind as PaymentMethod["kind"],
    brand: r.brand,
    detail: r.detail,
    sub: r.sub,
    primary: r.is_primary,
  };
}

function paymentMethodToRow(m: PaymentMethod): PaymentMethodRow {
  return { id: m.id, kind: m.kind, brand: m.brand, detail: m.detail, sub: m.sub, is_primary: m.primary };
}

export interface ProfileData {
  account?: AccountInfo;
  prefs?: Record<string, unknown>;
  conn?: Record<string, boolean>;
  statementPaid?: boolean;
}

export interface HydratedState {
  shipments: Shipment[] | null;
  paymentMethods: PaymentMethod[] | null;
  profile: ProfileData | null;
}

function warn(op: string, error: unknown) {
  console.warn(`[db] ${op} failed:`, error);
}

// RLS already scopes every query to the signed-in user; the explicit
// user_id on writes exists because the composite (user_id, id) primary
// key needs it present in upsert payloads for conflict resolution.
async function currentUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

// ---- shipments ----

export async function loadShipments(): Promise<Shipment[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("shipments")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return warn("loadShipments", error), null;
  return (data as ShipmentRow[]).map(shipmentFromRow);
}

export async function insertShipment(s: Shipment): Promise<void> {
  const user = await currentUser();
  if (!supabase || !user) return;
  const { error } = await supabase.from("shipments").upsert({ ...shipmentToRow(s), user_id: user.id });
  if (error) warn("insertShipment", error);
}

// ---- contacts ----

export async function loadContacts(): Promise<Contact[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return warn("loadContacts", error), null;
  return (data as ContactRow[]).map(contactFromRow);
}

export async function upsertContact(c: Contact): Promise<void> {
  const user = await currentUser();
  if (!supabase || !user) return;
  const { error } = await supabase.from("contacts").upsert({ ...contactToRow(c), user_id: user.id });
  if (error) warn("upsertContact", error);
}

export async function deleteContact(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) warn("deleteContact", error);
}

// ---- payment methods ----

export async function loadPaymentMethods(): Promise<PaymentMethod[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("payment_methods")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) return warn("loadPaymentMethods", error), null;
  return (data as PaymentMethodRow[]).map(paymentMethodFromRow);
}

// The primary flag lives on every row, so flips touch several rows at once —
// simplest to sync the whole (tiny) list.
export async function replacePaymentMethods(methods: PaymentMethod[]): Promise<void> {
  const user = await currentUser();
  if (!supabase || !user) return;
  const { error: delError } = await supabase
    .from("payment_methods")
    .delete()
    .not("id", "in", `(${methods.map((m) => `"${m.id}"`).join(",") || '""'})`);
  if (delError) warn("replacePaymentMethods:delete", delError);
  if (methods.length) {
    const { error } = await supabase
      .from("payment_methods")
      .upsert(methods.map((m) => ({ ...paymentMethodToRow(m), user_id: user.id })));
    if (error) warn("replacePaymentMethods:upsert", error);
  }
}

// ---- profile (singleton row) ----

export async function loadProfile(): Promise<ProfileData | null> {
  if (!supabase) return null;
  // RLS restricts the table to the signed-in user's single row.
  const { data, error } = await supabase.from("profiles").select("*").maybeSingle();
  if (error) return warn("loadProfile", error), null;
  if (!data) return null;
  return {
    account: data.account as AccountInfo,
    prefs: data.prefs as Record<string, unknown>,
    conn: data.conn as Record<string, boolean>,
    statementPaid: data.statement_paid as boolean,
  };
}

export async function saveProfile(patch: ProfileData): Promise<void> {
  const user = await currentUser();
  if (!supabase || !user) return;
  const row: Record<string, unknown> = { user_id: user.id, updated_at: new Date().toISOString() };
  if (patch.account !== undefined) row.account = patch.account;
  if (patch.prefs !== undefined) row.prefs = patch.prefs;
  if (patch.conn !== undefined) row.conn = patch.conn;
  if (patch.statementPaid !== undefined) row.statement_paid = patch.statementPaid;
  const { error } = await supabase.from("profiles").upsert(row);
  if (error) warn("saveProfile", error);
}

// ---- hydration & seeding ----

// First login for a user: push the demo seed data into their rows so the
// UI has content to show, then every later load comes from the DB.
// The user's profile row doubles as the "already seeded" marker.
export async function seedIfFirstRun(seedPaymentMethods: PaymentMethod[]): Promise<void> {
  const user = await currentUser();
  if (!supabase || !user) return;
  const { data, error: profError } = await supabase.from("profiles").select("user_id").maybeSingle();
  if (profError) return warn("seed:checkProfile", profError);
  if (data) return; // already seeded
  // Prefill the account card from the auth identity (Google supplies
  // full_name/name in user_metadata; email/password just the email).
  const meta = (user.user_metadata ?? {}) as Record<string, string>;
  const account = {
    fullName: meta.full_name || meta.name || user.email?.split("@")[0] || "New user",
    email: user.email ?? "",
  };
  const [ships, conts, pms, prof] = await Promise.all([
    supabase.from("shipments").upsert(SEED_SHIPMENTS.map((s) => ({ ...shipmentToRow(s), user_id: user.id }))),
    supabase.from("contacts").upsert(CONTACTS.map((c) => ({ ...contactToRow(c), user_id: user.id }))),
    supabase.from("payment_methods").upsert(seedPaymentMethods.map((m) => ({ ...paymentMethodToRow(m), user_id: user.id }))),
    supabase.from("profiles").upsert({ user_id: user.id, account }),
  ]);
  if (ships.error) warn("seed:shipments", ships.error);
  if (conts.error) warn("seed:contacts", conts.error);
  if (pms.error) warn("seed:paymentMethods", pms.error);
  if (prof.error) warn("seed:profile", prof.error);
}

export async function hydrate(seedPaymentMethods: PaymentMethod[]): Promise<HydratedState> {
  if (!supabase) return { shipments: null, paymentMethods: null, profile: null };
  await seedIfFirstRun(seedPaymentMethods);
  const [shipments, paymentMethods, profile] = await Promise.all([
    loadShipments(),
    loadPaymentMethods(),
    loadProfile(),
  ]);
  return { shipments, paymentMethods, profile };
}
