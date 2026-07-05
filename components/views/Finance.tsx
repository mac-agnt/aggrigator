"use client";

import { useState } from "react";
import { useKeyos } from "@/lib/store";
import {
  STATEMENT_ITEMS,
  PAYOUT_MARKETS,
  PAYOUT_PROCESSORS,
  PAST_STATEMENTS,
  CURRENT_STATEMENT,
  SECURED_ADVANCES,
  PAYOUT_HEALTH,
} from "@/lib/data";
import CreditCard from "@/components/ui/credit-card-1";
import { NumberCount } from "@/components/ui/NumberCount";
import type { ThemeTokens } from "@/lib/theme";

const TABS = [
  { key: "wallet", label: "Wallet & Credit" },
  { key: "statement", label: "Statement" },
  { key: "payout", label: "Payout Link" },
] as const;

export function Finance() {
  const { T, state, setFinanceTab } = useKeyos();
  const tab = state.financeTab;

  return (
    <div>
      <div style={{ position: "relative", display: "flex", width: 400, maxWidth: "100%", height: 40, background: T.track, borderRadius: 999, padding: 4, marginBottom: 24 }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setFinanceTab(t.key)}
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
              transition: "background .2s ease, color .2s ease, box-shadow .2s ease",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "wallet" && <WalletTab />}
      {tab === "statement" && <StatementTab />}
      {tab === "payout" && <PayoutTab />}
    </div>
  );
}

/* ---------- shared bits ---------- */

function SectionCard({
  T,
  children,
  style,
}: {
  T: ThemeTokens;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        background: T.card,
        border: `1px solid ${T.cardBd}`,
        borderRadius: 18,
        padding: 24,
        boxShadow: T.shadow,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function CardLabel({ T, children }: { T: ThemeTokens; children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: T.faint, marginBottom: 14 }}>
      {children}
    </div>
  );
}

type HealthState = "synced" | "error" | "reauth";

function StatusDot({ T, state }: { T: ThemeTokens; state: HealthState }) {
  const map: Record<HealthState, { color: string; label: string }> = {
    synced: { color: T.accentTx, label: "Synced" },
    reauth: { color: T.terra, label: "Needs reauth" },
    error: { color: T.error, label: "Error" },
  };
  const m = map[state];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: m.color }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: m.color, flex: "none" }} />
      {m.label}
    </span>
  );
}

/* ---------- Wallet & Credit ---------- */

function WalletTab() {
  const { T, setFinanceTab, showToast } = useKeyos();
  const used = 740;
  const limit = 2000;
  const available = limit - used;
  const usedPct = (used / limit) * 100;
  const r = 66;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - usedPct / 100);

  const cycleDays = 28; // today (3 Jul) -> due (31 Jul)
  const dueLabel = CURRENT_STATEMENT.dueDate.split(" ").slice(0, 2).join(" ");

  return (
    <div style={{ display: "flex", gap: 16, maxWidth: 900, alignItems: "stretch" }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, minWidth: 0 }}>
      {/* Credit usage + repayment timeline */}
      <SectionCard T={T}>
        <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 600, color: T.text }}>Credit usage</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ position: "relative", width: 152, height: 152, flex: "none" }}>
            <svg width="152" height="152" viewBox="0 0 152 152" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="76" cy="76" r={r} fill="none" stroke={T.track} strokeWidth="10" />
              <circle
                cx="76"
                cy="76"
                r={r}
                fill="none"
                stroke={T.text}
                strokeOpacity={0.82}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: "stroke-dashoffset .9s cubic-bezier(.2,.7,.2,1)" }}
              />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: ".08em", color: T.faint }}>USED</div>
              <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>
                <NumberCount value={used} prefix="€" decimals={0} />
              </div>
              <div style={{ fontSize: 11.5, color: T.sub }}>of €{limit.toLocaleString()}</div>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: T.text, opacity: 0.82 }} />
              <div>
                <div style={{ fontSize: 12, color: T.sub }}>Used</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: T.text }}>€{used.toFixed(2)}</div>
              </div>
            </div>
            <div style={{ height: 1, background: T.divider, margin: "4px 0" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: T.track }} />
              <div>
                <div style={{ fontSize: 12, color: T.sub }}>Available</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: T.text }}>€{available.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Repayment timeline */}
        <div style={{ marginTop: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: T.faint, marginBottom: 10 }}>
            <span>Today</span>
            <span style={{ color: T.terra, fontWeight: 600 }}>Due {dueLabel}</span>
          </div>
          <div style={{ position: "relative", height: 6, background: T.track, borderRadius: 999 }}>
            {SECURED_ADVANCES.map((a) => (
              <div
                key={a.key}
                title={`${a.source} · €${a.amount} · ${a.date}`}
                style={{
                  position: "absolute",
                  top: -3,
                  left: `${Math.min(96, (a.daysOut / cycleDays) * 100)}%`,
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: a.health === "reauth" ? T.terra : T.accentTx,
                  border: `2px solid ${T.card}`,
                }}
              />
            ))}
            <div style={{ position: "absolute", top: -3, right: 0, width: 12, height: 12, borderRadius: "50%", background: T.terra, border: `2px solid ${T.card}` }} />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginTop: 12 }}>
            {SECURED_ADVANCES.map((a) => (
              <span key={a.key} style={{ fontSize: 11.5, color: T.sub, display: "inline-flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: a.health === "reauth" ? T.terra : T.accentTx }} />
                {a.source} €{a.amount} · {a.date}
              </span>
            ))}
          </div>
        </div>
      </SectionCard>

      {/* Headroom */}
      <SectionCard T={T} style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <CardLabel T={T}>Headroom</CardLabel>
        <p style={{ margin: "0 0 16px", fontSize: 20, fontWeight: 600, letterSpacing: "-.01em", color: T.text, lineHeight: 1.35 }}>
          You can ship ~<NumberCount value={available} prefix="€" decimals={0} /> more before settlement.
        </p>
        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, marginBottom: 8 }}>Frees up as payouts land</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {SECURED_ADVANCES.map((a) => (
            <div key={a.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 13 }}>
              <span style={{ color: T.sub }}>
                {a.source} payout · {a.date}
              </span>
              <b style={{ color: T.text, fontWeight: 600 }}>+€{a.amount.toLocaleString()}</b>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>

    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, minWidth: 0 }}>
      {/* Next settlement */}
      <SectionCard T={T}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ fontSize: 13, color: T.sub }}>Next settlement</span>
          <span style={{ height: 24, padding: "0 10px", display: "inline-flex", alignItems: "center", borderRadius: 6, background: T.terraSoft, color: T.terra, fontSize: 12, fontWeight: 600 }}>Due {dueLabel}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", margin: "6px 0", color: T.text }}>
              <NumberCount value={CURRENT_STATEMENT.amountDue} prefix="€" />
            </div>
            <div style={{ fontSize: 13, color: T.sub }}>Settled automatically from Visa •••• 4218.</div>
          </div>
          <CreditCard cardHolder="AOIFE BYRNE" cardNumber="4532 1234 5678 4218" expiryDate="09/28" variant="dark" className="flex-none" />
        </div>
        <button className="ky-btn" onClick={() => setFinanceTab("statement")} style={{ width: "100%", marginTop: 16, height: 40, border: "none", borderRadius: 999, background: T.btnBg, color: T.btnTx, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
          Review statement
        </button>
      </SectionCard>

      {/* This cycle + transparency */}
      <SectionCard T={T} style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <CardLabel T={T}>This cycle</CardLabel>
        {[
          ["Financed shipments", "18"],
          ["Credit limit", `€${limit.toLocaleString()}.00`],
          ["Financing fee", "€0.00", T.accentTx],
          ["Interest this cycle", "€0.00", T.accentTx],
          ["Available now", `€${available.toLocaleString()}.00`],
        ].map(([k, v, color]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", fontSize: 13, borderBottom: `1px solid ${T.divider}` }}>
            <span style={{ color: T.sub }}>{k}</span>
            <b className="ky-tnum" style={{ fontWeight: 600, color: color ?? T.text }}>{v}</b>
          </div>
        ))}

        <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: T.surfaceAlt, border: `1px solid ${T.cardBd}` }}>
          <div style={{ fontSize: 12.5, color: T.text, fontWeight: 600, marginBottom: 4 }}>
            <span style={{ color: T.accentTx }}>0%</span> interest when settled on time.
          </div>
          <div style={{ fontSize: 12, color: T.sub, lineHeight: 1.5 }}>
            After the due date: {CURRENT_STATEMENT.lateFeePct} late fee, with a {CURRENT_STATEMENT.lateGraceDays}-day grace period before it applies.
          </div>
        </div>

        <button
          onClick={() => showToast("Request sent · our credit team will follow up within 2 business days")}
          style={{ marginTop: 14, background: "none", border: "none", padding: 0, color: T.sub, fontSize: 12.5, fontWeight: 600, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}
        >
          Request credit limit increase →
        </button>
      </SectionCard>
    </div>
    </div>
  );
}

/* ---------- Statement ---------- */

function StatementTab() {
  const { T, state, payStatement, showToast } = useKeyos();
  const financedItems = STATEMENT_ITEMS.filter((i) => i.financed);
  const total = CURRENT_STATEMENT.amountDue;
  const [selected, setSelected] = useState<(typeof STATEMENT_ITEMS)[number] | null>(null);
  const [partialOpen, setPartialOpen] = useState(false);
  const [partialAmt, setPartialAmt] = useState("");

  return (
    <div style={{ maxWidth: 820, display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionCard T={T} style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: 24, borderBottom: `1px solid ${T.cardBd}` }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: T.text }}>July statement</h3>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: T.sub }}>1–31 July 2026 · due {CURRENT_STATEMENT.dueDate}</p>
          </div>
          <span
            style={{
              height: 26,
              padding: "0 12px",
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 999,
              background: state.statementPaid ? T.accentSoft : T.terraSoft,
              color: state.statementPaid ? T.accentTx : T.terra,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {state.statementPaid ? "Paid" : `Due ${CURRENT_STATEMENT.dueDate.split(" ").slice(0, 2).join(" ")}`}
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "72px 1fr 110px 96px 96px", gap: 16, padding: "10px 24px", fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, borderBottom: `1px solid ${T.cardBd}` }}>
          <span>Date</span>
          <span>Recipient</span>
          <span>Tracking</span>
          <span>Carrier</span>
          <span style={{ textAlign: "right" }}>Amount</span>
        </div>
        {financedItems.map((i) => (
          <button
            key={i.id}
            onClick={() => setSelected(i)}
            style={{
              display: "grid",
              gridTemplateColumns: "72px 1fr 110px 96px 96px",
              gap: 16,
              alignItems: "center",
              padding: "13px 24px",
              borderBottom: `1px solid ${T.cardBd}`,
              width: "100%",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              textAlign: "left",
              transition: "background .15s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = T.rowHover)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <span style={{ fontSize: 13, color: T.sub }}>{i.date}</span>
            <span style={{ fontSize: 14, fontWeight: 500, color: T.text }}>{i.name}</span>
            <span style={{ fontSize: 12.5, color: T.faint, fontFamily: "monospace" }}>{i.id}</span>
            <span style={{ fontSize: 13, color: T.sub }}>{i.carrier}</span>
            <span className="ky-tnum" style={{ fontSize: 14, fontWeight: 600, textAlign: "right", color: T.text }}>{i.costStr}</span>
          </button>
        ))}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", background: T.card2, flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint }}>Total due</div>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-.02em", marginTop: 2, color: T.text }}>
              <NumberCount value={total} prefix="€" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {!state.statementPaid && (
              <button
                onClick={() => setPartialOpen((v) => !v)}
                style={{ height: 42, padding: "0 18px", border: `1px solid ${T.cardBd}`, borderRadius: 999, background: T.card, color: T.text, fontWeight: 600, fontSize: 14, cursor: "pointer" }}
              >
                Pay partial
              </button>
            )}
            <button
              className="ky-btn"
              disabled={state.statementPaid}
              onClick={payStatement}
              style={{
                height: 42,
                padding: "0 22px",
                border: "none",
                borderRadius: 999,
                background: state.statementPaid ? T.chip : T.btnBg,
                color: state.statementPaid ? T.sub : T.btnTx,
                fontWeight: 600,
                fontSize: 14,
                cursor: state.statementPaid ? "default" : "pointer",
              }}
            >
              {state.statementPaid ? "Settled ✓" : `Pay €${total.toFixed(2)}`}
            </button>
          </div>
        </div>

        {partialOpen && !state.statementPaid && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 24px 20px", background: T.card2 }}>
            <span style={{ fontSize: 13, color: T.sub }}>Amount</span>
            <input
              className="ky-in"
              value={partialAmt}
              onChange={(e) => setPartialAmt(e.target.value)}
              placeholder="0.00"
              style={{ width: 100, height: 34, padding: "0 10px", borderRadius: 8, border: `1px solid ${T.cardBd}`, background: T.card, color: T.text, fontSize: 13 }}
            />
            <button
              onClick={() => {
                const amt = parseFloat(partialAmt);
                if (!amt || amt <= 0) return;
                showToast(`Partial payment of €${amt.toFixed(2)} scheduled`);
                setPartialOpen(false);
                setPartialAmt("");
              }}
              style={{ height: 34, padding: "0 14px", border: "none", borderRadius: 8, background: T.btnBg, color: T.btnTx, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}
            >
              Schedule
            </button>
          </div>
        )}

        {!state.statementPaid && (
          <div style={{ padding: "0 24px 20px", background: T.card2 }}>
            <div style={{ padding: 14, borderRadius: 12, background: T.terraSoft, border: `1px solid ${T.cardBd}`, fontSize: 12.5, color: T.terra, lineHeight: 1.5 }}>
              <b>If this isn&apos;t settled by {CURRENT_STATEMENT.dueDate}:</b> a {CURRENT_STATEMENT.lateGraceDays}-day grace period applies, then a {CURRENT_STATEMENT.lateFeePct} late fee on the outstanding balance. Your credit line may be paused until settled.
            </div>
          </div>
        )}
      </SectionCard>

      {/* Past statements */}
      <SectionCard T={T}>
        <CardLabel T={T}>Past statements</CardLabel>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {PAST_STATEMENTS.map((s) => (
            <div key={s.period} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 0", borderBottom: `1px solid ${T.divider}` }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: T.text }}>{s.period}</div>
                <div style={{ fontSize: 12, color: T.faint }}>Paid {s.paidDate}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span className="ky-tnum" style={{ fontSize: 13.5, fontWeight: 600, color: T.text }}>€{s.amount.toFixed(2)}</span>
                <button
                  onClick={() => showToast(`Downloading ${s.period} statement (PDF)`)}
                  style={{ height: 30, padding: "0 12px", borderRadius: 999, border: `1px solid ${T.cardBd}`, background: "transparent", color: T.sub, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                >
                  PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {selected && <StatementDrawer T={T} item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function StatementDrawer({
  T,
  item,
  onClose,
}: {
  T: ThemeTokens;
  item: (typeof STATEMENT_ITEMS)[number];
  onClose: () => void;
}) {
  const { showToast } = useKeyos();
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", justifyContent: "flex-end" }}>
      <div
        onClick={onClose}
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.5)", animation: "ky-fade .18s ease" }}
      />
      <div
        style={{
          position: "relative",
          width: 380,
          maxWidth: "100%",
          height: "100%",
          background: T.card,
          borderLeft: `1px solid ${T.cardBd}`,
          boxShadow: T.shadow,
          padding: 24,
          overflowY: "auto",
          animation: "ky-slide-in .22s cubic-bezier(.2,.7,.2,1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: T.text }}>Parcel detail</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.sub, fontSize: 18, cursor: "pointer", lineHeight: 1 }}>
            ×
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <span
            style={{
              height: 24,
              padding: "0 10px",
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600,
              background: item.financed ? T.accentSoft : T.chip,
              color: item.financed ? T.accentTx : T.sub,
            }}
          >
            {item.financed ? "Financed" : "Paid directly"}
          </span>
          <span className="ky-tnum" style={{ fontSize: 20, fontWeight: 700, color: T.text }}>{item.costStr}</span>
        </div>

        {[
          ["Recipient", item.name],
          ["Destination", `${item.to} · ${item.eircode}`],
          ["Tracking ID", item.id],
          ["Carrier", `${item.carrier} · ${item.service}`],
          ["Weight", item.weight],
          ["Shipped", item.date],
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${T.divider}`, fontSize: 13 }}>
            <span style={{ color: T.sub }}>{k}</span>
            <span style={{ color: T.text, fontWeight: 500, textAlign: "right" }}>{v}</span>
          </div>
        ))}

        <button
          onClick={() => {
            showToast(`Dispute opened for ${item.id}`);
            onClose();
          }}
          style={{ width: "100%", marginTop: 24, height: 40, borderRadius: 999, border: `1px solid ${T.error}`, background: "transparent", color: T.error, fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}
        >
          Dispute this charge
        </button>
      </div>

      <style jsx>{`
        @keyframes ky-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes ky-slide-in {
          from { transform: translateX(24px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          div { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

/* ---------- Payout Link ---------- */

function PayoutTab() {
  const { T, state, toggleConn } = useKeyos();
  const connectedAdvances = SECURED_ADVANCES;
  const calendar = [...connectedAdvances].sort((a, b) => a.daysOut - b.daysOut);
  const coveredTotal = connectedAdvances.reduce((sum, a) => sum + a.amount, 0);
  const fullyCovered = coveredTotal >= CURRENT_STATEMENT.amountDue;

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 600, letterSpacing: "-.01em", color: T.text }}>Connect your payout source</h3>
        <p style={{ margin: 0, fontSize: 14, color: T.sub, lineHeight: 1.5, maxWidth: 560 }}>
          Link wherever your money lands. We secure advances against your pending payouts, so you can ship now and settle when you get paid.
        </p>
      </div>

      {/* Secured-advance mechanic */}
      <SectionCard T={T} style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <CardLabel T={T}>
            <span style={{ margin: 0 }}>How your balance is secured</span>
          </CardLabel>
          <span
            style={{
              height: 24,
              padding: "0 10px",
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 6,
              background: fullyCovered ? T.accentSoft : T.terraSoft,
              color: fullyCovered ? T.accentTx : T.terra,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {fullyCovered ? "Fully secured" : "Partially secured"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
          <FlowChip T={T} label={`€${CURRENT_STATEMENT.amountDue.toFixed(0)} owed`} tone="neutral" />
          <FlowArrow T={T} />
          <FlowChip T={T} label={`€${connectedAdvances[0].amount.toLocaleString()} ${connectedAdvances[0].source} payout`} tone="accent" />
          <span style={{ fontSize: 12.5, color: T.sub }}>landing {connectedAdvances[0].date}</span>
          <FlowArrow T={T} />
          <FlowChip T={T} label="Auto-settles on arrival" tone="neutral" />
        </div>

        {/* Payout calendar */}
        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, marginBottom: 8 }}>Payout calendar</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {calendar.map((a) => (
            <div key={a.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${T.divider}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 13.5, fontWeight: 500, color: T.text }}>{a.source}</span>
                <StatusDot T={T} state={a.health} />
              </div>
              <span style={{ fontSize: 13, color: T.sub }}>{a.date}</span>
              <span className="ky-tnum" style={{ fontSize: 13.5, fontWeight: 600, color: T.text }}>€{a.amount.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      <Divider label="Marketplaces" T={T} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, marginBottom: 32 }}>
        {PAYOUT_MARKETS.map((m) => (
          <PayoutCard key={m.key} m={m} connected={state.conn[m.key] ?? false} onToggle={() => toggleConn(m.key)} T={T} />
        ))}
      </div>
      <Divider label="Payment processors" T={T} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16 }}>
        {PAYOUT_PROCESSORS.map((m) => (
          <PayoutCard key={m.key} m={m} connected={state.conn[m.key] ?? false} onToggle={() => toggleConn(m.key)} T={T} />
        ))}
      </div>
    </div>
  );
}

function FlowChip({ T, label, tone }: { T: ThemeTokens; label: string; tone: "neutral" | "accent" }) {
  return (
    <span
      style={{
        height: 30,
        padding: "0 12px",
        display: "inline-flex",
        alignItems: "center",
        borderRadius: 999,
        fontSize: 12.5,
        fontWeight: 600,
        background: tone === "accent" ? T.accentSoft : T.chip,
        color: tone === "accent" ? T.accentTx : T.text,
        border: `1px solid ${T.cardBd}`,
      }}
    >
      {label}
    </span>
  );
}

function FlowArrow({ T }: { T: ThemeTokens }) {
  return (
    <svg width="16" height="10" viewBox="0 0 16 10" fill="none" style={{ flex: "none" }}>
      <path d="M0 5h13M9 1l4 4-4 4" stroke={T.faint} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Divider({ label, T }: { label: string; T: ThemeTokens }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
      <span style={{ fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint }}>{label}</span>
      <span style={{ flex: 1, height: 1, background: T.cardBd }} />
    </div>
  );
}

const SIMPLE_ICON_LOGOS = new Set(["stripe", "paypal", "shopify", "square", "venmo", "etsy", "ebay"]);

function WaveMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M20.5 6.5 4 10.5v7l16.5-4Z" fill="#fff" />
    </svg>
  );
}

function MollieMark() {
  return (
    <span style={{ fontFamily: "inherit", fontWeight: 800, fontSize: 9.5, letterSpacing: "-.02em", color: "#fff" }}>mollie</span>
  );
}

function DepopMark() {
  return <span style={{ fontFamily: "inherit", fontWeight: 800, fontSize: 22, color: "#000" }}>d</span>;
}

function AmazonMark() {
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <span style={{ fontFamily: "inherit", fontWeight: 800, fontSize: 18, color: "#fff", lineHeight: 1 }}>a</span>
      <svg width="20" height="8" viewBox="0 0 20 8" fill="none" style={{ marginTop: -1 }}>
        <path d="M2 2c4 3.2 12 3.2 16 0" stroke="#FF9900" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M15.5 1 18 1.3l-1 2.3Z" fill="#FF9900" />
      </svg>
    </div>
  );
}

function PayoutCard({
  m,
  connected,
  onToggle,
  T,
}: {
  m: { key: string; name: string; sub: string; color: string; logo?: string };
  connected: boolean;
  onToggle: () => void;
  T: ThemeTokens;
}) {
  const health = PAYOUT_HEALTH[m.key];
  return (
    <div className="ky-lift" style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 16, padding: 20, boxShadow: T.shadow }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{ width: 40, height: 40, flex: "none", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 17, color: "#fff", background: m.color, overflow: "hidden" }}>
          {m.logo === "wave" ? (
            <WaveMark />
          ) : m.logo === "mollie" ? (
            <MollieMark />
          ) : m.logo === "depop" ? (
            <DepopMark />
          ) : m.logo === "amazon" ? (
            <AmazonMark />
          ) : m.logo && SIMPLE_ICON_LOGOS.has(m.logo) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`https://cdn.simpleicons.org/${m.logo}/white`} alt={m.name} width={20} height={20} />
          ) : (
            m.name.slice(0, 1)
          )}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{m.name}</div>
          <div style={{ fontSize: 12, color: T.sub }}>{m.sub}</div>
        </div>
        {connected && health && <StatusDot T={T} state={health} />}
      </div>
      <button
        className="ky-btn"
        onClick={onToggle}
        style={{
          width: "100%",
          height: 34,
          border: `1px solid ${connected ? "transparent" : T.cardBd}`,
          borderRadius: 999,
          background: connected ? T.accentSoft : T.card2,
          color: connected ? T.accentTx : T.text,
          fontWeight: 600,
          fontSize: 12.5,
          cursor: "pointer",
        }}
      >
        {connected ? "Linked ✓" : "Connect"}
      </button>
    </div>
  );
}
