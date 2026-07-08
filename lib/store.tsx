"use client";

import { createContext, useCallback, useContext, useMemo, useState, useEffect, useRef } from "react";
import { getTheme, type ThemeTokens } from "./theme";
import { SEED_SHIPMENTS } from "./data";
import * as db from "./db";
import type { Quote, Shipment } from "./types";
import type { SortMode, SpeedFilter } from "./rates";

export type Module =
  | "dashboard"
  | "ship"
  | "shipments"
  | "carriers"
  | "finance"
  | "analytics"
  | "addressbook"
  | "settings";

export type ShipmentsTab = "active" | "delivered" | "tracking";
export type FinanceTab = "wallet" | "statement" | "payout";
export type SettingsTab = "connections" | "preferences" | "billing" | "account";
export type PayMode = "now" | "monthend";

export interface AccountInfo {
  fullName: string;
  email: string;
  business: string;
  role: string;
  eori: string;
  address: string;
  phone: string;
}

export interface PaymentMethod {
  id: string;
  kind: "card" | "paypal";
  brand: string; // "Visa", "Mastercard", "PayPal"
  detail: string; // "•••• 4218" or the PayPal email
  sub: string; // "Expires 09/28 · AIB" or "Connected"
  primary: boolean;
}

interface KeyosState {
  module: Module;
  theme: "dark" | "light";
  shipmentsTab: ShipmentsTab;
  financeTab: FinanceTab;
  settingsTab: SettingsTab;
  quote: Quote;
  sort: SortMode;
  filterSpeed: SpeedFilter;
  carrierFilter: string;
  payMode: PayMode;
  shipDay: number;
  mapOpen: boolean;
  expandedRateKey: string | null;
  booked: boolean;
  lastShipment: (Shipment & { payLabel: string; costStr: string }) | null;
  shipments: Shipment[];
  trackingId: string;
  conn: Record<string, boolean>;
  prefs: {
    sort: SortMode;
    payment: PayMode;
    labelSize: "a4" | "a6" | "4x6";
    currency: "EUR" | "GBP" | "USD";
    notifications: boolean;
    insurance: boolean;
    weekend: boolean;
    roundup: boolean;
  };
  statementPaid: boolean;
  account: AccountInfo;
  paymentMethods: PaymentMethod[];
  toast: string | null;
}

const initialState: KeyosState = {
  module: "dashboard",
  theme: "dark",
  shipmentsTab: "active",
  financeTab: "wallet",
  settingsTab: "connections",
  quote: { length: "", width: "", height: "", weight: "", dest: "", value: "" },
  sort: "value",
  filterSpeed: "any",
  carrierFilter: "all",
  payMode: "monthend",
  shipDay: 0,
  mapOpen: false,
  expandedRateKey: null,
  booked: false,
  lastShipment: null,
  shipments: SEED_SHIPMENTS,
  trackingId: "KY204817",
  conn: {
    anpost: true,
    dpd: true,
    gls: false,
    fastway: true,
    depop: true,
    shopify: false,
    amazon: false,
    etsy: false,
    ebay: false,
    vinted: false,
    stripe: true,
    paypal: false,
    shopifypay: false,
    mollie: false,
    square: false,
  },
  prefs: {
    sort: "value",
    payment: "monthend",
    labelSize: "a6",
    currency: "EUR",
    notifications: true,
    insurance: false,
    weekend: false,
    roundup: true,
  },
  statementPaid: false,
  account: {
    fullName: "John Doe",
    email: "john@runstudio.ie",
    business: "Rún Studio Ltd",
    role: "Owner",
    eori: "IE 3891042 TH",
    address: "14 Portobello Harbour, Dublin 8, D08 XY42",
    phone: "+353 87 555 0142",
  },
  paymentMethods: [
    { id: "pm_visa", kind: "card", brand: "Visa", detail: "•••• 4218", sub: "Expires 09/28 · AIB", primary: true },
    { id: "pm_paypal", kind: "paypal", brand: "PayPal", detail: "john@runstudio.ie", sub: "Connected", primary: false },
  ],
  toast: null,
};

interface KeyosContextValue {
  state: KeyosState;
  T: ThemeTokens;
  dark: boolean;
  setModule: (m: Module) => void;
  setShipmentsTab: (t: ShipmentsTab) => void;
  setTrackingId: (id: string) => void;
  setFinanceTab: (t: FinanceTab) => void;
  setSettingsTab: (t: SettingsTab) => void;
  toggleTheme: () => void;
  setQuoteField: (field: keyof Quote, value: string) => void;
  applyPreset: (l: number, w: number, h: number) => void;
  setSort: (s: SortMode) => void;
  setFilterSpeed: (s: SpeedFilter) => void;
  setCarrierFilter: (c: string) => void;
  setPayMode: (p: PayMode) => void;
  setShipDay: (d: number) => void;
  toggleMap: () => void;
  toggleExpandRate: (key: string) => void;
  bookRate: (carrier: string, service: string, price: number) => void;
  shipAnother: () => void;
  toggleConn: (key: string) => void;
  setPref: <K extends keyof KeyosState["prefs"]>(key: K, value: KeyosState["prefs"][K]) => void;
  payStatement: () => void;
  saveAccount: (patch: Partial<AccountInfo>) => void;
  addPaymentMethod: (pm: Omit<PaymentMethod, "id">) => void;
  setPrimaryPayment: (id: string) => void;
  removePaymentMethod: (id: string) => void;
  showToast: (msg: string) => void;
  viewKey: string;
}

const KeyosContext = createContext<KeyosContextValue | null>(null);

let bookingSeq = 204820;

export function KeyosProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<KeyosState>(initialState);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dark = state.theme === "dark";
  const T = useMemo(() => getTheme(state.theme), [state.theme]);

  // Hydrate from Supabase once on mount; seeds stay in place when it's
  // unconfigured or unreachable. Ref guard keeps StrictMode's double
  // effect run from hydrating (and seeding) twice.
  const hydrated = useRef(false);
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    void db.hydrate(initialState.paymentMethods).then(({ shipments, paymentMethods, profile }) => {
      setState((s) => ({
        ...s,
        shipments: shipments ?? s.shipments,
        paymentMethods: paymentMethods ?? s.paymentMethods,
        account: { ...s.account, ...(profile?.account ?? {}) },
        prefs: { ...s.prefs, ...((profile?.prefs as Partial<KeyosState["prefs"]>) ?? {}) },
        conn: { ...s.conn, ...(profile?.conn ?? {}) },
        statementPaid: profile?.statementPaid ?? s.statementPaid,
      }));
    });
  }, []);

  const setModule = useCallback((m: Module) => setState((s) => ({ ...s, module: m })), []);
  const setShipmentsTab = useCallback((t: ShipmentsTab) => setState((s) => ({ ...s, shipmentsTab: t })), []);
  const setTrackingId = useCallback((id: string) => setState((s) => ({ ...s, trackingId: id })), []);
  const setFinanceTab = useCallback((t: FinanceTab) => setState((s) => ({ ...s, financeTab: t })), []);
  const setSettingsTab = useCallback((t: SettingsTab) => setState((s) => ({ ...s, settingsTab: t })), []);
  const toggleTheme = useCallback(
    () => setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" })),
    []
  );

  const setQuoteField = useCallback(
    (field: keyof Quote, value: string) =>
      setState((s) => ({ ...s, quote: { ...s.quote, [field]: value } })),
    []
  );

  const applyPreset = useCallback(
    (l: number, w: number, h: number) =>
      setState((s) => ({ ...s, quote: { ...s.quote, length: String(l), width: String(w), height: String(h) } })),
    []
  );

  const setSort = useCallback((sort: SortMode) => setState((s) => ({ ...s, sort })), []);
  const setFilterSpeed = useCallback((filterSpeed: SpeedFilter) => setState((s) => ({ ...s, filterSpeed })), []);
  const setCarrierFilter = useCallback((carrierFilter: string) => setState((s) => ({ ...s, carrierFilter })), []);
  const setPayMode = useCallback((payMode: PayMode) => setState((s) => ({ ...s, payMode })), []);
  const setShipDay = useCallback((shipDay: number) => setState((s) => ({ ...s, shipDay })), []);
  const toggleMap = useCallback(() => setState((s) => ({ ...s, mapOpen: !s.mapOpen })), []);
  const toggleExpandRate = useCallback(
    (key: string) => setState((s) => ({ ...s, expandedRateKey: s.expandedRateKey === key ? null : key })),
    []
  );

  const showToast = useCallback((msg: string) => {
    setState((s) => ({ ...s, toast: msg }));
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setState((s) => ({ ...s, toast: null })), 2600);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const bookRate = useCallback(
    (carrier: string, service: string, price: number) => {
      const id = `KY${Math.floor(bookingSeq + Math.random() * 4)}`;
      bookingSeq += 4;
      const payLabel = state.payMode === "now" ? "Paid now" : "Ship now, settle month-end";
      const shipment: Shipment & { payLabel: string; costStr: string } = {
        id,
        name: "New recipient",
        to: state.quote.dest || "Dublin",
        eircode: "",
        carrier,
        service,
        status: "booked" as Shipment["status"],
        cost: price,
        financed: state.payMode === "monthend",
        date: "Today",
        eta: "2–3 days",
        weight: `${state.quote.weight || "1"} kg`,
        payLabel,
        costStr: `€${price.toFixed(2)}`,
      };
      setState((s) => ({
        ...s,
        shipments: [shipment, ...s.shipments],
        lastShipment: shipment,
        booked: true,
      }));
      void db.insertShipment(shipment);
      showToast("Shipment booked · label ready");
    },
    [state.payMode, state.quote, showToast]
  );

  const shipAnother = useCallback(
    () =>
      setState((s) => ({
        ...s,
        booked: false,
        quote: { length: "", width: "", height: "", weight: "", dest: "", value: "" },
      })),
    []
  );

  const toggleConn = useCallback(
    (key: string) => {
      const conn = { ...state.conn, [key]: !state.conn[key] };
      setState((s) => ({ ...s, conn }));
      void db.saveProfile({ conn });
    },
    [state.conn]
  );

  const setPref = useCallback(
    <K extends keyof KeyosState["prefs"]>(key: K, value: KeyosState["prefs"][K]) => {
      const prefs = { ...state.prefs, [key]: value };
      setState((s) => ({ ...s, prefs }));
      void db.saveProfile({ prefs });
    },
    [state.prefs]
  );

  const payStatement = useCallback(() => {
    setState((s) => ({ ...s, statementPaid: true }));
    void db.saveProfile({ statementPaid: true });
    showToast("Statement settled · €740.00");
  }, [showToast]);

  const saveAccount = useCallback(
    (patch: Partial<AccountInfo>) => {
      const account = { ...state.account, ...patch };
      setState((s) => ({ ...s, account }));
      void db.saveProfile({ account });
      showToast("Account details saved");
    },
    [state.account, showToast]
  );

  const addPaymentMethod = useCallback(
    (pm: Omit<PaymentMethod, "id">) => {
      const id = `pm_${Math.random().toString(36).slice(2, 9)}`;
      // First method added is always primary; otherwise honour the incoming flag
      // and demote the others so exactly one primary survives.
      const makePrimary = pm.primary || state.paymentMethods.length === 0;
      const existing = makePrimary ? state.paymentMethods.map((m) => ({ ...m, primary: false })) : state.paymentMethods;
      const next = [...existing, { ...pm, id, primary: makePrimary }];
      setState((s) => ({ ...s, paymentMethods: next }));
      void db.replacePaymentMethods(next);
      showToast(`${pm.brand} ${pm.kind === "card" ? "card" : "account"} added`);
    },
    [state.paymentMethods, showToast]
  );

  const setPrimaryPayment = useCallback(
    (id: string) => {
      const next = state.paymentMethods.map((m) => ({ ...m, primary: m.id === id }));
      setState((s) => ({ ...s, paymentMethods: next }));
      void db.replacePaymentMethods(next);
      showToast("Primary payment method updated");
    },
    [state.paymentMethods, showToast]
  );

  const removePaymentMethod = useCallback(
    (id: string) => {
      const remaining = state.paymentMethods.filter((m) => m.id !== id);
      // If the primary was removed, promote the first remaining method.
      if (remaining.length && !remaining.some((m) => m.primary)) remaining[0] = { ...remaining[0], primary: true };
      setState((s) => ({ ...s, paymentMethods: remaining }));
      void db.replacePaymentMethods(remaining);
      showToast("Payment method removed");
    },
    [state.paymentMethods, showToast]
  );

  const viewKey = `${state.module}-${state.shipmentsTab}-${state.financeTab}-${state.settingsTab}`;

  const value: KeyosContextValue = {
    state,
    T,
    dark,
    setModule,
    setShipmentsTab,
    setTrackingId,
    setFinanceTab,
    setSettingsTab,
    toggleTheme,
    setQuoteField,
    applyPreset,
    setSort,
    setFilterSpeed,
    setCarrierFilter,
    setPayMode,
    setShipDay,
    toggleMap,
    toggleExpandRate,
    bookRate,
    shipAnother,
    toggleConn,
    setPref,
    payStatement,
    saveAccount,
    addPaymentMethod,
    setPrimaryPayment,
    removePaymentMethod,
    showToast,
    viewKey,
  };

  return <KeyosContext.Provider value={value}>{children}</KeyosContext.Provider>;
}

export function useKeyos() {
  const ctx = useContext(KeyosContext);
  if (!ctx) throw new Error("useKeyos must be used within KeyosProvider");
  return ctx;
}
