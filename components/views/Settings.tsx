"use client";

import { useState } from "react";
import { useKeyos, type PaymentMethod } from "@/lib/store";
import { CARRIER_DEFS, MARKET_DEFS } from "@/lib/data";
import { CarrierLogo } from "../CarrierLogo";
import { Toggle } from "../Toggle";
import { AddPaymentModal } from "../AddPaymentModal";
import { CheckIcon, EmailIcon, PhoneIcon, MapPinIcon, IdCardIcon } from "../icons";

const TABS = [
  { key: "connections", label: "Connections" },
  { key: "preferences", label: "Preferences" },
  { key: "billing", label: "Billing" },
  { key: "account", label: "Account" },
] as const;

export function Settings() {
  const { T, state, setSettingsTab } = useKeyos();
  const tab = state.settingsTab;

  return (
    <div>
      <div style={{ position: "relative", display: "flex", width: 416, maxWidth: "100%", height: 40, background: T.track, borderRadius: 999, padding: 4, marginBottom: 24 }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setSettingsTab(t.key)}
            style={{
              flex: 1,
              border: "none",
              borderRadius: 999,
              background: tab === t.key ? T.card : "transparent",
              color: tab === t.key ? T.text : T.sub,
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
              boxShadow: tab === t.key ? T.shadow : "none",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "connections" && <ConnectionsTab />}
      {tab === "preferences" && <PreferencesTab />}
      {tab === "billing" && <BillingTab />}
      {tab === "account" && <AccountTab />}
    </div>
  );
}

function ConnectionsTab() {
  const { T, state, toggleConn } = useKeyos();
  return (
    <div style={{ maxWidth: 720, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow, overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: `1px solid ${T.cardBd}` }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Carrier accounts</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: T.sub }}>Enable carriers to include in rate comparisons.</p>
        </div>
        {CARRIER_DEFS.map((c) => (
          <div key={c.key} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 24px", borderBottom: `1px solid ${T.cardBd}` }}>
            <CarrierLogo name={c.name} size={36} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500, color: T.text }}>{c.name}</div>
              <div style={{ fontSize: 12, color: T.sub }}>{c.sub}</div>
            </div>
            <Toggle checked={state.conn[c.key] ?? false} onChange={() => toggleConn(c.key)} />
          </div>
        ))}
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow, overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: `1px solid ${T.cardBd}` }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Marketplaces</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: T.sub }}>Sync orders and link payouts for financing.</p>
        </div>
        {MARKET_DEFS.map((c) => (
          <div key={c.key} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 24px", borderBottom: `1px solid ${T.cardBd}` }}>
            <span style={{ width: 36, height: 36, flex: "none", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, color: "#fff", background: c.color }}>{c.name.slice(0, 1)}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500, color: T.text }}>{c.name}</div>
              <div style={{ fontSize: 12, color: T.sub }}>{c.sub}</div>
            </div>
            <Toggle checked={state.conn[c.key] ?? false} onChange={() => toggleConn(c.key)} />
          </div>
        ))}
      </div>
    </div>
  );
}

function SegmentedControl<T extends string>({ options, value, onChange, T: theme }: { options: { key: T; label: string }[]; value: T; onChange: (v: T) => void; T: ReturnType<typeof useKeyos>["T"] }) {
  return (
    <div style={{ display: "flex", background: theme.track, borderRadius: 10, padding: 3 }}>
      {options.map((o) => (
        <button
          key={o.key}
          onClick={() => onChange(o.key)}
          style={{
            height: 28,
            padding: "0 12px",
            border: "none",
            borderRadius: 8,
            background: value === o.key ? theme.card : "transparent",
            color: value === o.key ? theme.text : theme.sub,
            fontWeight: 600,
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function PreferencesTab() {
  const { T, state, setPref } = useKeyos();
  const rows = [
    { key: "sort" as const, label: "Default sort", sub: "How rate results are ordered", options: [{ key: "value", label: "Best value" }, { key: "cheapest", label: "Cheapest" }, { key: "fastest", label: "Fastest" }] },
    { key: "payment" as const, label: "Default payment", sub: "Applied to new shipments", options: [{ key: "now", label: "Pay now" }, { key: "monthend", label: "Month-end" }] },
    { key: "labelSize" as const, label: "Label size", sub: "Printer format", options: [{ key: "a4", label: "A4 sheet" }, { key: "a6", label: "A6 thermal" }, { key: "4x6", label: "4×6" }] },
    { key: "currency" as const, label: "Currency", sub: "Display and billing currency", options: [{ key: "EUR", label: "EUR €" }, { key: "GBP", label: "GBP £" }, { key: "USD", label: "USD $" }] },
  ];
  const toggles = [
    { key: "notifications" as const, name: "Delivery notifications", sub: "Email recipients live tracking updates" },
    { key: "insurance" as const, name: "Auto-insure over €100", sub: "Add cover automatically on higher-value parcels" },
    { key: "weekend" as const, name: "Weekend collection", sub: "Allow Saturday pickups where the carrier offers it" },
    { key: "roundup" as const, name: "Round up for carbon offset", sub: "Round each label to the nearest 10c to fund offsets" },
  ];

  return (
    <div style={{ maxWidth: 720, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow }}>
        <div style={{ padding: "20px 24px 6px" }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Shipping defaults</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: T.sub }}>How new shipments are quoted, paid and printed.</p>
        </div>
        <div style={{ padding: "2px 24px 8px" }}>
          {rows.map((r, i) => (
            <div key={r.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", padding: "16px 0", borderBottom: i < rows.length - 1 ? `1px solid ${T.cardBd}` : "none" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: T.text }}>{r.label}</div>
                <div style={{ fontSize: 12.5, color: T.sub }}>{r.sub}</div>
              </div>
              <SegmentedControl
                options={r.options}
                value={state.prefs[r.key]}
                onChange={(v) => setPref(r.key, v as never)}
                T={T}
              />
            </div>
          ))}
        </div>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow }}>
        <div style={{ padding: "20px 24px 6px" }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Automation &amp; notifications</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: T.sub }}>Hands-off rules applied to every shipment.</p>
        </div>
        <div style={{ padding: "2px 24px 10px" }}>
          {toggles.map((t, i) => (
            <div key={t.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "16px 0", borderBottom: i < toggles.length - 1 ? `1px solid ${T.cardBd}` : "none" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: T.text }}>{t.name}</div>
                <div style={{ fontSize: 12.5, color: T.sub }}>{t.sub}</div>
              </div>
              <Toggle checked={state.prefs[t.key]} onChange={() => setPref(t.key, !state.prefs[t.key])} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: T.sub, padding: "0 6px" }}>
        <CheckIcon size={15} color={T.accent} strokeWidth={2.4} />
        All changes are saved automatically.
      </div>
    </div>
  );
}

function PaymentCardMark({ pm }: { pm: PaymentMethod }) {
  if (pm.kind === "paypal") {
    return (
      <div style={{ width: 52, height: 34, flex: "none", borderRadius: 7, background: "linear-gradient(135deg,#1B3A8A,#2E5CC7)", position: "relative", boxShadow: "0 2px 5px rgba(0,0,0,.14)" }}>
        <div style={{ position: "absolute", bottom: 4, right: 6, color: "#fff", fontSize: 8, fontWeight: 800 }}>PayPal</div>
      </div>
    );
  }
  return (
    <div style={{ width: 52, height: 34, flex: "none", borderRadius: 7, background: "linear-gradient(135deg,#2E312B,#41443C)", position: "relative", boxShadow: "0 2px 5px rgba(0,0,0,.22)", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 8, left: 7, width: 12, height: 9, borderRadius: 2, background: "linear-gradient(135deg,#E7C982,#C79A4A)" }} />
      <div style={{ position: "absolute", bottom: 4, right: 7, color: "#fff", fontSize: 9, fontWeight: 800, fontStyle: "italic" }}>{pm.brand === "Mastercard" ? "MC" : pm.brand === "Card" ? "CARD" : pm.brand.toUpperCase()}</div>
    </div>
  );
}

function BillingTab() {
  const { T, state, setPrimaryPayment, removePaymentMethod } = useKeyos();
  const [addOpen, setAddOpen] = useState(false);
  const methods = state.paymentMethods;
  const used = 740;
  const limit = 2000;
  const available = limit - used;

  return (
    <div style={{ maxWidth: 720, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow, padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Payment method</h3>
          <button
            className="ky-btn"
            onClick={() => setAddOpen(true)}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 32, padding: "0 12px", border: `1px solid ${T.cardBd}`, borderRadius: 999, background: T.card, color: T.text, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
          >
            + Add method
          </button>
        </div>
        {methods.length === 0 && (
          <div style={{ padding: "20px 16px", textAlign: "center", fontSize: 13, color: T.sub, background: T.card2, border: `1px dashed ${T.cardBd}`, borderRadius: 14 }}>
            No payment methods yet. Add a card or PayPal to cover statements.
          </div>
        )}
        {methods.map((pm, i) => (
          <div
            key={pm.id}
            style={{ display: "flex", alignItems: "center", gap: 16, padding: 14, background: pm.primary ? T.card2 : T.card, border: `1px solid ${T.cardBd}`, borderRadius: 14, marginBottom: i < methods.length - 1 ? 10 : 0 }}
          >
            <PaymentCardMark pm={pm} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {pm.kind === "card" ? `${pm.brand} ${pm.detail}` : `${pm.brand} · ${pm.detail}`}
              </div>
              <div style={{ fontSize: 12.5, color: T.sub }}>{pm.sub}</div>
            </div>
            {pm.primary ? (
              <span style={{ height: 24, padding: "0 10px", flex: "none", display: "inline-flex", alignItems: "center", borderRadius: 999, background: T.accentSoft, color: T.accentTx, fontSize: 11.5, fontWeight: 600 }}>Primary</span>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "none" }}>
                <button className="ky-link" onClick={() => setPrimaryPayment(pm.id)} style={{ border: "none", background: "none", color: T.accentTx, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
                  Make primary
                </button>
                <button className="ky-link" onClick={() => removePaymentMethod(pm.id)} aria-label="Remove" style={{ border: "none", background: "none", color: T.faint, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
                  Remove
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {addOpen && <AddPaymentModal onClose={() => setAddOpen(false)} />}
      <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow, padding: 24 }}>
        <h3 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 600, color: T.text }}>Credit terms</h3>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: T.sub }}>Your keyos financing agreement</p>
        <div style={{ background: T.card2, border: `1px solid ${T.cardBd}`, borderRadius: 14, padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-.02em", color: T.text }}>
              €{used.toFixed(2)}
              <span style={{ fontSize: 13, fontWeight: 500, color: T.faint }}> of €{limit.toLocaleString()}</span>
            </div>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: T.accentTx }}>€{available.toLocaleString()} available</span>
          </div>
          <div style={{ height: 8, borderRadius: 999, background: T.track, overflow: "hidden" }}>
            <div style={{ width: `${(used / limit) * 100}%`, height: "100%", background: T.accent, borderRadius: 999 }} />
          </div>
        </div>
        {[
          ["Credit limit", "€2,000.00"],
          ["Settlement cycle", "Monthly · last day"],
          ["Late fee", "1.5% / month"],
          ["Interest if paid on time", "0%", T.accentTx],
        ].map(([k, v, color], i, arr) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: i < arr.length - 1 ? `1px solid ${T.cardBd}` : "none", fontSize: 13 }}>
            <span style={{ color: T.sub }}>{k}</span>
            <b style={{ fontWeight: 600, color: color ?? T.text }}>{v}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function AccountTab() {
  const { T, dark, state, saveAccount } = useKeyos();
  const [draft, setDraft] = useState(state.account);
  const initials = state.account.fullName.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const fields: { key: keyof typeof draft; label: string; span2?: boolean }[] = [
    { key: "fullName", label: "Full name" },
    { key: "email", label: "Email" },
    { key: "business", label: "Business" },
    { key: "role", label: "Role" },
    { key: "eori", label: "EORI / VAT" },
    { key: "phone", label: "Phone" },
    { key: "address", label: "Collection address", span2: true },
  ];

  return (
    <div style={{ maxWidth: 720, display: "flex", flexDirection: "column", gap: 16 }}>
      <div
        style={{
          position: "relative",
          background: dark ? `linear-gradient(135deg, rgba(74,222,128,.14) 0%, ${T.card2} 60%)` : "linear-gradient(135deg,#EAEEDF 0%,#F4F1E7 60%)",
          border: `1px solid ${dark ? T.cardBd : "#E2E4D3"}`,
          borderRadius: 20,
          padding: 24,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", top: -40, right: -30, width: 180, height: 180, borderRadius: "50%", background: dark ? "rgba(74,222,128,.10)" : "rgba(139,158,111,.12)" }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <div style={{ width: 64, height: 64, flex: "none", borderRadius: 20, background: dark ? T.accent : "#8B9E6F", color: dark ? T.inkTx : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 22, boxShadow: "0 6px 16px rgba(116,135,90,.32)" }}>{initials}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.02em", color: dark ? T.text : "#1F221C" }}>{state.account.fullName}</div>
            <div style={{ fontSize: 13.5, color: dark ? T.accentTx : "#5E7048", fontWeight: 600, marginTop: 3 }}>
              {state.account.business} · {state.account.role}
            </div>
          </div>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 12px", borderRadius: 999, background: dark ? T.card : "#fff", border: `1px solid ${dark ? T.cardBd : "#D9E0C9"}`, color: dark ? T.accentTx : "#5E7048", fontSize: 12, fontWeight: 600 }}>
            <CheckIcon size={13} strokeWidth={2.4} />
            Verified seller
          </span>
        </div>
        <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 8, marginTop: 20 }}>
          {[
            { icon: <EmailIcon />, text: state.account.email },
            { icon: <PhoneIcon />, text: state.account.phone },
            { icon: <MapPinIcon />, text: state.account.address },
            { icon: <IdCardIcon />, text: state.account.eori },
          ].map((chip, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 7, height: 30, padding: "0 12px", borderRadius: 999, background: dark ? T.chip : "rgba(255,255,255,.7)", border: `1px solid ${dark ? T.cardBd : "#E2E4D3"}`, fontSize: 12.5, color: dark ? T.text : "#4A4D43", maxWidth: "100%" }}>
              <span style={{ color: dark ? T.accent : "#8B9E6F", display: "flex" }}>{chip.icon}</span>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{chip.text}</span>
            </span>
          ))}
        </div>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 18, boxShadow: T.shadow, padding: 24 }}>
        <div style={{ marginBottom: 18 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: T.text }}>Edit details</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: T.sub }}>Changes update the preview above instantly.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {fields.map((f) => (
            <div key={f.key} style={{ gridColumn: f.span2 ? "1 / 3" : undefined }}>
              <div style={{ fontSize: 12, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.sub, marginBottom: 8 }}>{f.label}</div>
              <input
                className="ky-in"
                value={draft[f.key]}
                onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                style={{ width: "100%", height: 42, padding: "0 14px", border: `1px solid ${T.cardBd}`, borderRadius: 12, background: T.card2, fontSize: 14, color: T.text }}
              />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button className="ky-btn" onClick={() => saveAccount(draft)} style={{ height: 42, padding: "0 22px", border: "none", borderRadius: 999, background: T.btnBg, color: T.btnTx, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
            Save changes
          </button>
          <button className="ky-btn" onClick={() => setDraft(state.account)} style={{ height: 42, padding: "0 22px", border: `1px solid ${T.cardBd}`, borderRadius: 999, background: T.card, color: T.text, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
