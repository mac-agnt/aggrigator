"use client";

import Link from "next/link";
import { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { ArrowRightIcon, CheckIcon, ShipmentsIcon, SwapIcon } from "@/components/icons";
import { getTheme } from "@/lib/theme";

type AuthMode = "login" | "register";

const T = getTheme("dark");

const authCopy = {
  login: {
    eyebrow: "Welcome back",
    title: "Sign in to your shipping workspace",
    subtitle: "Manage carrier rates, financed shipments, and settlement activity from one calm dashboard.",
    button: "Sign in",
    switchText: "New to aggrigator?",
    switchCta: "Create an account",
    switchHref: "/register",
  },
  register: {
    eyebrow: "Start shipping",
    title: "Create your aggrigator account",
    subtitle: "Set up a workspace for your store, compare carriers, and keep every parcel moving.",
    button: "Create account",
    switchText: "Already have an account?",
    switchCta: "Sign in",
    switchHref: "/login",
  },
} satisfies Record<AuthMode, Record<string, string>>;

function Field({
  label,
  type = "text",
  name,
  placeholder,
  autoComplete,
}: {
  label: string;
  type?: string;
  name: string;
  placeholder: string;
  autoComplete: string;
}) {
  return (
    <label style={{ display: "grid", gap: 8 }}>
      <span style={{ color: T.sub, fontSize: 13, fontWeight: 600 }}>{label}</span>
      <input
        className="ky-in"
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        style={{
          height: 48,
          width: "100%",
          borderRadius: 14,
          border: `1px solid ${T.cardBd}`,
          background: T.search,
          color: T.text,
          padding: "0 14px",
          fontSize: 14,
        }}
      />
    </label>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="ky-tnum" style={{ color: T.text, fontSize: 22, fontWeight: 700, letterSpacing: "-.02em" }}>
        {value}
      </div>
      <div style={{ color: T.sub, fontSize: 12, marginTop: 4 }}>{label}</div>
    </div>
  );
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const copy = authCopy[mode];
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        business: form.get("business"),
        email: form.get("email"),
        password: form.get("password"),
      }),
    });

    const payload = await response.json().catch(() => ({}));
    setSubmitting(false);

    if (!response.ok) {
      setError(payload.error || "Something went wrong. Please try again.");
      return;
    }

    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(next && next.startsWith("/") ? next : "/dashboard");
    router.refresh();
  }

  return (
    <div
      className="ky-dark ky-auth-shell"
      style={{
        minHeight: "100vh",
        background: T.appBg,
        color: T.text,
        display: "grid",
      }}
    >
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          minHeight: "100vh",
          background: T.heroBg,
          padding: "40px clamp(24px, 6vw, 72px)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
        className="max-[899px]:hidden"
      >
        <div style={{ position: "absolute", inset: 0, background: T.heroVeil }} />
        <div style={{ position: "absolute", top: -180, right: -180, width: 620, height: 620, background: T.heroGlow }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <Logo dark height={34} />
        </div>

        <div style={{ position: "relative", zIndex: 1, maxWidth: 610, display: "grid", gap: 28 }}>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div style={{ color: T.accentTx, fontSize: 12, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 16 }}>
              Carrier finance dashboard
            </div>
            <h1 style={{ margin: 0, color: T.text, fontSize: 54, lineHeight: 1, letterSpacing: "-.03em", fontWeight: 700 }}>
              Ship faster with rates, credit, and tracking in one place.
            </h1>
          </motion.div>

          <div
            style={{
              maxWidth: 520,
              background: T.glass,
              backdropFilter: "blur(16px) saturate(140%)",
              WebkitBackdropFilter: "blur(16px) saturate(140%)",
              border: `1px solid ${T.glassBd}`,
              borderRadius: 20,
              padding: 20,
              boxShadow: T.glassShadow,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
              <div>
                <div style={{ color: T.faint, fontSize: 11, fontWeight: 700, letterSpacing: ".09em", textTransform: "uppercase" }}>
                  This month
                </div>
                <div className="ky-tnum" style={{ color: T.text, fontSize: 34, fontWeight: 700, letterSpacing: "-.02em", marginTop: 8 }}>
                  EUR 312.00
                </div>
              </div>
              <span style={{ width: 42, height: 42, borderRadius: 14, background: T.accentSoft, color: T.accent, display: "grid", placeItems: "center" }}>
                <ShipmentsIcon size={20} />
              </span>
            </div>
            <div style={{ height: 7, borderRadius: 999, background: T.track, overflow: "hidden", margin: "18px 0 20px" }}>
              <div style={{ width: "64%", height: "100%", borderRadius: 999, background: T.btnBg }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
              <Metric label="Parcels" value="24" />
              <Metric label="Saved" value="EUR 86" />
              <Metric label="Active" value="7" />
            </div>
          </div>

          <div style={{ display: "grid", gap: 12, maxWidth: 470 }}>
            {["Live carrier comparison", "Month-end settlement options", "Tracking and delivery status"].map((item) => (
              <div key={item} style={{ display: "flex", alignItems: "center", gap: 10, color: T.sub, fontSize: 14 }}>
                <span style={{ width: 24, height: 24, borderRadius: 8, background: T.accentSoft, color: T.accent, display: "grid", placeItems: "center", flex: "0 0 auto" }}>
                  <CheckIcon size={13} strokeWidth={3} />
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 1, color: T.faint, fontSize: 13 }}>Built for Irish e-commerce sellers</div>
      </section>

      <main
        style={{
          minHeight: "100vh",
          background: T.main,
          borderLeft: `1px solid ${T.mainBd}`,
          display: "grid",
          placeItems: "center",
          padding: "28px clamp(18px, 5vw, 56px)",
        }}
        className="max-[899px]:border-l-0"
      >
        <div style={{ width: "100%", maxWidth: 440 }}>
          <div className="ky-auth-mobile-logo">
            <Logo dark height={32} />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div style={{ marginBottom: 28 }}>
                <div style={{ color: T.accentTx, fontSize: 12, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 12 }}>
                  {copy.eyebrow}
                </div>
                <h2 style={{ margin: 0, color: T.text, fontSize: 34, lineHeight: 1.08, letterSpacing: "-.025em", fontWeight: 700 }}>
                  {copy.title}
                </h2>
                <p style={{ margin: "12px 0 0", color: T.sub, fontSize: 15, lineHeight: 1.6 }}>{copy.subtitle}</p>
              </div>

              <form onSubmit={onSubmit} style={{ display: "grid", gap: 16 }}>
                {mode === "register" && (
                  <>
                    <Field label="Full name" name="name" placeholder="John Doe" autoComplete="name" />
                    <Field label="Business name" name="business" placeholder="Run Studio Ltd" autoComplete="organization" />
                  </>
                )}
                <Field label="Email" type="email" name="email" placeholder="john@runstudio.ie" autoComplete="email" />
                <Field label="Password" type="password" name="password" placeholder="Enter your password" autoComplete={mode === "login" ? "current-password" : "new-password"} />

                {error && (
                  <div
                    role="alert"
                    aria-live="polite"
                    style={{
                      border: `1px solid ${T.error}`,
                      borderRadius: 14,
                      background: T.errorSoft,
                      color: T.errorTx,
                      padding: "12px 14px",
                      fontSize: 13,
                      lineHeight: 1.45,
                    }}
                  >
                    {error}
                  </div>
                )}

                {mode === "login" && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, color: T.sub, fontSize: 13 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="checkbox" style={{ accentColor: T.accent }} />
                      Remember me
                    </label>
                    <Link href="/register" className="ky-link" style={{ color: T.accentTx, fontWeight: 600, textDecoration: "none" }}>
                      Reset password
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  className="ky-btn"
                  disabled={submitting}
                  style={{
                    height: 50,
                    border: 0,
                    borderRadius: 14,
                    background: T.btnBg,
                    color: T.btnTx,
                    fontSize: 14,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 9,
                    cursor: submitting ? "not-allowed" : "pointer",
                    opacity: submitting ? 0.72 : 1,
                    marginTop: 4,
                  }}
                >
                  {submitting ? "Please wait..." : copy.button}
                  <ArrowRightIcon size={16} strokeWidth={2.6} />
                </button>
              </form>

              <div
                style={{
                  marginTop: 20,
                  padding: 16,
                  borderRadius: 18,
                  border: `1px solid ${T.cardBd}`,
                  background: T.card,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <span style={{ width: 34, height: 34, borderRadius: 12, background: T.accentSoft, color: T.accent, display: "grid", placeItems: "center", flex: "0 0 auto" }}>
                    <SwapIcon size={16} />
                  </span>
                  <span style={{ color: T.sub, fontSize: 13 }}>{copy.switchText}</span>
                </div>
                <Link href={copy.switchHref} className="ky-link" style={{ color: T.accentTx, fontWeight: 700, fontSize: 13, textDecoration: "none", whiteSpace: "nowrap" }}>
                  {copy.switchCta}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
