"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "./Modal";
import { useKeyos, type Module } from "@/lib/store";
import {
  AnalyticsIcon,
  ArrowRightIcon,
  CheckIcon,
  DashboardIcon,
  FinanceIcon,
  SettingsIcon,
  ShipIcon,
  ShipmentsIcon,
} from "./icons";

const DEMO_EVENT = "aggrigator:start-demo";

const steps: {
  module: Module;
  eyebrow: string;
  title: string;
  body: string;
  Icon: typeof DashboardIcon;
}[] = [
  {
    module: "dashboard",
    eyebrow: "Overview",
    title: "Start with the live dashboard",
    body: "Track spend, parcels, savings, active shipments, and recent delivery movement from one screen.",
    Icon: DashboardIcon,
  },
  {
    module: "ship",
    eyebrow: "Create",
    title: "Book a shipment",
    body: "Enter parcel details, compare carrier rates, choose payment timing, and generate a label.",
    Icon: ShipIcon,
  },
  {
    module: "shipments",
    eyebrow: "Operate",
    title: "Follow every parcel",
    body: "Review active shipments, delivery status, tracking scans, exceptions, and carrier service details.",
    Icon: ShipmentsIcon,
  },
  {
    module: "finance",
    eyebrow: "Settle",
    title: "Manage wallet and statements",
    body: "See credit usage, settle statements, schedule payments, and review finance activity.",
    Icon: FinanceIcon,
  },
  {
    module: "analytics",
    eyebrow: "Improve",
    title: "Read performance trends",
    body: "Compare volume, savings, delivery speed, and carrier performance across your shipping workflow.",
    Icon: AnalyticsIcon,
  },
  {
    module: "settings",
    eyebrow: "Configure",
    title: "Connect the workspace",
    body: "Manage carrier connections, preferences, billing details, and account information.",
    Icon: SettingsIcon,
  },
];

export function startDemoTour() {
  window.dispatchEvent(new Event(DEMO_EVENT));
}

export function DemoTour() {
  const { T, state, setModule, showToast } = useKeyos();
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);

  const storageKey = useMemo(
    () => `aggrigator-demo:${state.account.email || "anonymous"}`,
    [state.account.email]
  );

  useEffect(() => {
    const seen = window.localStorage.getItem(storageKey);
    if (!seen) setOpen(true);
  }, [storageKey]);

  useEffect(() => {
    const onStart = () => {
      setIndex(0);
      setStarted(true);
      setOpen(true);
      setModule(steps[0].module);
    };
    window.addEventListener(DEMO_EVENT, onStart);
    return () => window.removeEventListener(DEMO_EVENT, onStart);
  }, [setModule]);

  function close(markSeen = true) {
    if (markSeen) window.localStorage.setItem(storageKey, "done");
    setOpen(false);
    setStarted(false);
    setIndex(0);
  }

  function begin() {
    setIndex(0);
    setStarted(true);
    setModule(steps[0].module);
  }

  function go(nextIndex: number) {
    setIndex(nextIndex);
    setModule(steps[nextIndex].module);
  }

  function finish() {
    window.localStorage.setItem(storageKey, "done");
    setOpen(false);
    setStarted(false);
    setIndex(0);
    showToast("Demo complete");
  }

  if (!open) return null;

  const step = steps[index];
  const Icon = step.Icon;
  const progress = `${index + 1} / ${steps.length}`;

  if (!started) {
    return (
      <Modal onClose={() => close(false)} width={540}>
        <div style={{ padding: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <span
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                background: T.accentSoft,
                color: T.accent,
                display: "grid",
                placeItems: "center",
                flex: "0 0 auto",
              }}
            >
              <DashboardIcon size={20} />
            </span>
            <div>
              <div style={{ color: T.faint, fontSize: 11, fontWeight: 700, letterSpacing: ".09em", textTransform: "uppercase" }}>
                Quick demo
              </div>
              <h2 style={{ margin: "4px 0 0", color: T.text, fontSize: 22, lineHeight: 1.15, fontWeight: 700, letterSpacing: "-.02em" }}>
                Want a guided lap around Aggrigator?
              </h2>
            </div>
          </div>

          <p style={{ margin: "0 0 20px", color: T.sub, fontSize: 14.5, lineHeight: 1.6 }}>
            Take a short walkthrough of shipping, tracking, finance, analytics, and settings. You can skip it now and start it later from the sidebar.
          </p>

          <div style={{ display: "grid", gap: 10, marginBottom: 22 }}>
            {steps.slice(0, 4).map(({ title, Icon: RowIcon }) => (
              <div key={title} style={{ display: "flex", alignItems: "center", gap: 10, color: T.sub, fontSize: 13.5 }}>
                <span style={{ width: 26, height: 26, borderRadius: 9, background: T.chip, color: T.accent, display: "grid", placeItems: "center" }}>
                  <RowIcon size={14} />
                </span>
                {title}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button
              className="ky-btn"
              onClick={() => close(true)}
              style={{
                height: 42,
                padding: "0 18px",
                borderRadius: 999,
                border: `1px solid ${T.cardBd}`,
                background: T.card,
                color: T.text,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Skip
            </button>
            <button
              className="ky-btn"
              onClick={begin}
              style={{
                height: 42,
                padding: "0 18px",
                borderRadius: 999,
                border: 0,
                background: T.btnBg,
                color: T.btnTx,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                cursor: "pointer",
              }}
            >
              Start demo
              <ArrowRightIcon size={15} strokeWidth={2.6} />
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        right: 28,
        bottom: 28,
        width: 430,
        maxWidth: "calc(100vw - 32px)",
        zIndex: 78,
        background: T.card,
        border: `1px solid ${T.cardBd}`,
        borderRadius: 18,
        boxShadow: "0 22px 70px rgba(0,0,0,.34)",
        overflow: "hidden",
        animation: "kyPop .22s cubic-bezier(.2,.8,.2,1)",
      }}
    >
      <div
        style={{
          height: 4,
          background: T.track,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${((index + 1) / steps.length) * 100}%`,
            background: T.accent,
            borderRadius: 999,
          }}
        />
      </div>

      <div style={{ padding: 22 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <span
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                background: T.accentSoft,
                color: T.accent,
                display: "grid",
                placeItems: "center",
                flex: "0 0 auto",
              }}
            >
              <Icon size={20} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ color: T.faint, fontSize: 11, fontWeight: 700, letterSpacing: ".09em", textTransform: "uppercase" }}>
                {step.eyebrow} · {progress}
              </div>
              <h2 style={{ margin: "4px 0 0", color: T.text, fontSize: 20, lineHeight: 1.15, fontWeight: 700, letterSpacing: "-.02em" }}>
                {step.title}
              </h2>
            </div>
          </div>
          <button
            className="ky-btn"
            onClick={() => close(true)}
            aria-label="Close demo"
            style={{
              width: 30,
              height: 30,
              flex: "0 0 auto",
              border: `1px solid ${T.cardBd}`,
              borderRadius: 9,
              background: T.chip,
              color: T.sub,
              cursor: "pointer",
              fontSize: 18,
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <p style={{ margin: "0 0 18px", color: T.sub, fontSize: 14, lineHeight: 1.6 }}>{step.body}</p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
            gap: 7,
            marginBottom: 20,
          }}
        >
          {steps.map((item, i) => {
            const StepIcon = item.Icon;
            const active = i === index;
            return (
              <button
                key={item.module}
                aria-label={`Go to ${item.title}`}
                onClick={() => go(i)}
                title={item.title}
                style={{
                  height: 34,
                  border: `1px solid ${active ? T.accent : T.cardBd}`,
                  borderRadius: 10,
                  background: active ? T.accentSoft : T.chip,
                  color: active ? T.accent : T.faint,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <StepIcon size={15} />
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
          <button
            className="ky-btn"
            onClick={() => close(true)}
            style={{
              height: 40,
              padding: "0 16px",
              borderRadius: 999,
              border: `1px solid ${T.cardBd}`,
              background: T.card,
              color: T.text,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Skip
          </button>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="ky-btn"
              disabled={index === 0}
              onClick={() => go(index - 1)}
              style={{
                height: 40,
                padding: "0 16px",
                borderRadius: 999,
                border: `1px solid ${T.cardBd}`,
                background: T.card,
                color: T.text,
                fontWeight: 700,
                opacity: index === 0 ? 0.45 : 1,
                cursor: index === 0 ? "not-allowed" : "pointer",
              }}
            >
              Back
            </button>
            {index === steps.length - 1 ? (
              <button
                className="ky-btn"
                onClick={finish}
                style={{
                  height: 40,
                  padding: "0 16px",
                  borderRadius: 999,
                  border: 0,
                  background: T.btnBg,
                  color: T.btnTx,
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                }}
              >
                Finish
                <CheckIcon size={15} strokeWidth={2.8} />
              </button>
            ) : (
              <button
                className="ky-btn"
                onClick={() => go(index + 1)}
                style={{
                  height: 40,
                  padding: "0 16px",
                  borderRadius: 999,
                  border: 0,
                  background: T.btnBg,
                  color: T.btnTx,
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                }}
              >
                Next
                <ArrowRightIcon size={15} strokeWidth={2.6} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
