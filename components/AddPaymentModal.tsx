"use client";

import { useMemo, useState } from "react";
import { useKeyos } from "@/lib/store";
import { Modal } from "./Modal";

type Kind = "card" | "paypal";

function detectBrand(number: string): string {
  const n = number.replace(/\s/g, "");
  if (/^4/.test(n)) return "Visa";
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "Amex";
  return "Card";
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/** Small angled credit-card illustration for the modal's art panel — mirrors the billing card mock. */
function CardArt({ brand }: { brand: string }) {
  return (
    <div
      style={{
        width: 150,
        height: 94,
        borderRadius: 14,
        background: "linear-gradient(135deg,#2E312B,#454940)",
        boxShadow: "0 12px 30px rgba(0,0,0,.28)",
        transform: "rotate(-6deg)",
        position: "relative",
        overflow: "hidden",
        color: "#fff",
      }}
    >
      <div style={{ position: "absolute", top: 16, left: 16, width: 26, height: 19, borderRadius: 4, background: "linear-gradient(135deg,#E7C982,#C79A4A)" }} />
      <div style={{ position: "absolute", top: 16, right: 14, fontSize: 11, fontWeight: 800, fontStyle: "italic", letterSpacing: ".02em" }}>{brand === "Card" ? "" : brand.toUpperCase()}</div>
      <div style={{ position: "absolute", bottom: 26, left: 16, right: 16, fontSize: 12, letterSpacing: ".14em", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>••••&nbsp;••••</div>
      <div style={{ position: "absolute", bottom: 9, left: 16, fontSize: 8.5, letterSpacing: ".08em", opacity: 0.7 }}>CARDHOLDER</div>
    </div>
  );
}

export function AddPaymentModal({ onClose }: { onClose: () => void }) {
  const { T, addPaymentMethod } = useKeyos();
  const [kind, setKind] = useState<Kind>("card");

  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [bank, setBank] = useState("");
  const [email, setEmail] = useState("");
  const [makePrimary, setMakePrimary] = useState(true);

  const brand = useMemo(() => detectBrand(number), [number]);
  const digits = number.replace(/\s/g, "");

  const cardValid = digits.length >= 15 && /^\d{2}\/\d{2}$/.test(expiry) && cvc.length >= 3 && name.trim().length > 1;
  const paypalValid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const valid = kind === "card" ? cardValid : paypalValid;

  const submit = () => {
    if (!valid) return;
    if (kind === "card") {
      addPaymentMethod({
        kind: "card",
        brand,
        detail: `•••• ${digits.slice(-4)}`,
        sub: `Expires ${expiry}${bank.trim() ? ` · ${bank.trim()}` : ""}`,
        primary: makePrimary,
      });
    } else {
      addPaymentMethod({
        kind: "paypal",
        brand: "PayPal",
        detail: email.trim(),
        sub: "Connected",
        primary: makePrimary,
      });
    }
    onClose();
  };

  const label: React.CSSProperties = { fontSize: 11, fontWeight: 600, letterSpacing: ".05em", textTransform: "uppercase", color: T.faint, marginBottom: 7, display: "block" };
  const field: React.CSSProperties = { width: "100%", height: 42, padding: "0 13px", border: `1px solid ${T.cardBd}`, borderRadius: 12, background: T.card2, fontSize: 14, color: T.text };

  return (
    <Modal onClose={onClose} art={<CardArt brand={brand} />} width={580}>
      <div style={{ padding: "24px 26px 26px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".09em", textTransform: "uppercase", color: T.accentTx, marginBottom: 6 }}>Billing</div>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: "-.01em", color: T.text }}>Add a payment method</h3>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: T.sub, lineHeight: 1.5 }}>Used for statements and any balance not covered by financing. Stored securely, never charged without your say-so.</p>
          </div>
          <button onClick={onClose} aria-label="Close" style={{ flex: "none", background: "none", border: "none", color: T.sub, fontSize: 22, cursor: "pointer", lineHeight: 1, marginTop: -4 }}>
            ×
          </button>
        </div>

        <div style={{ display: "flex", background: T.track, borderRadius: 12, padding: 4, margin: "18px 0 18px" }}>
          {(["card", "paypal"] as Kind[]).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              style={{
                flex: 1,
                height: 34,
                border: "none",
                borderRadius: 9,
                background: kind === k ? T.card : "transparent",
                color: kind === k ? T.text : T.sub,
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
                boxShadow: kind === k ? T.shadow : "none",
              }}
            >
              {k === "card" ? "Card" : "PayPal"}
            </button>
          ))}
        </div>

        {kind === "card" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={label}>Card number</label>
              <input className="ky-in ky-tnum" value={number} onChange={(e) => setNumber(formatCardNumber(e.target.value))} placeholder="4218 0000 0000 0000" inputMode="numeric" style={field} />
            </div>
            <div>
              <label style={label}>Name on card</label>
              <input className="ky-in" value={name} onChange={(e) => setName(e.target.value)} placeholder="Aoife Byrne" style={field} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.2fr", gap: 12 }}>
              <div>
                <label style={label}>Expiry</label>
                <input className="ky-in ky-tnum" value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))} placeholder="09/28" inputMode="numeric" style={field} />
              </div>
              <div>
                <label style={label}>CVC</label>
                <input className="ky-in ky-tnum" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="123" inputMode="numeric" style={field} />
              </div>
              <div>
                <label style={label}>Bank</label>
                <input className="ky-in" value={bank} onChange={(e) => setBank(e.target.value)} placeholder="AIB" style={field} />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <label style={label}>PayPal email</label>
            <input className="ky-in" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" inputMode="email" style={field} />
            <p style={{ margin: "10px 0 0", fontSize: 12, color: T.faint, lineHeight: 1.5 }}>We&apos;ll send a one-off confirmation to link the account. No charge is made now.</p>
          </div>
        )}

        <label style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 18, cursor: "pointer", userSelect: "none" }}>
          <button
            type="button"
            role="checkbox"
            aria-checked={makePrimary}
            onClick={() => setMakePrimary((v) => !v)}
            style={{
              width: 20,
              height: 20,
              flex: "none",
              borderRadius: 6,
              border: `1.5px solid ${makePrimary ? T.accent : T.cardBd}`,
              background: makePrimary ? T.accent : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {makePrimary && (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            )}
          </button>
          <span style={{ fontSize: 13, color: T.text }}>Set as primary payment method</span>
        </label>

        <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
          <button
            className="ky-btn"
            onClick={submit}
            disabled={!valid}
            style={{
              flex: 1,
              height: 44,
              border: "none",
              borderRadius: 999,
              background: valid ? T.btnBg : T.chip,
              color: valid ? T.btnTx : T.sub,
              fontWeight: 600,
              fontSize: 14,
              cursor: valid ? "pointer" : "default",
            }}
          >
            {kind === "card" ? "Add card" : "Connect PayPal"}
          </button>
          <button
            className="ky-btn"
            onClick={onClose}
            style={{ height: 44, padding: "0 20px", border: `1px solid ${T.cardBd}`, borderRadius: 999, background: T.card, color: T.text, fontWeight: 600, fontSize: 14, cursor: "pointer" }}
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}
