"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useKeyos, type Module } from "@/lib/store";
import { Logo } from "./Logo";
import { startDemoTour } from "./DemoTour";
import {
  DashboardIcon,
  ShipIcon,
  ShipmentsIcon,
  CarriersIcon,
  FinanceIcon,
  AnalyticsIcon,
  AddressBookIcon,
  SettingsIcon,
  MoonIcon,
  ChevronUpDownIcon,
  ArrowRightIcon,
} from "./icons";

const NAV_ITEMS: { key: Module; label: string; Icon: typeof DashboardIcon }[] = [
  { key: "dashboard", label: "Dashboard", Icon: DashboardIcon },
  { key: "ship", label: "Ship", Icon: ShipIcon },
  { key: "shipments", label: "Shipments", Icon: ShipmentsIcon },
  { key: "carriers", label: "Carriers", Icon: CarriersIcon },
  { key: "finance", label: "Finance", Icon: FinanceIcon },
  { key: "analytics", label: "Analytics", Icon: AnalyticsIcon },
  { key: "addressbook", label: "Address Book", Icon: AddressBookIcon },
  { key: "settings", label: "Settings", Icon: SettingsIcon },
];

const BTN_H = 40;
const GAP = 8;

export function Sidebar({ mobileOpen = false, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const { T, dark, state, setModule, toggleTheme } = useKeyos();
  const router = useRouter();
  const activeIndex = NAV_ITEMS.findIndex((n) => n.key === state.module);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onClose}
          className="max-[899px]:block hidden"
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 39 }}
        />
      )}
      <aside
        className={
          "relative max-[899px]:fixed max-[899px]:inset-y-0 max-[899px]:left-0 max-[899px]:overflow-y-auto " +
          (mobileOpen ? "max-[899px]:translate-x-0" : "max-[899px]:-translate-x-full")
        }
        style={{
          width: 248,
          flex: "none",
          display: "flex",
          flexDirection: "column",
          padding: "24px 16px 16px",
          background: T.side,
          borderRight: `1px solid ${T.sideBd}`,
          transition: "background .35s ease, transform .25s ease",
          zIndex: 40,
        }}
      >
      <div style={{ display: "flex", alignItems: "center", padding: "0 8px 28px" }}>
        <Logo dark={dark} height={30} />
      </div>

      <nav style={{ position: "relative", display: "flex", flexDirection: "column", gap: GAP }}>
        <motion.div
          animate={{ y: activeIndex * (BTN_H + GAP) }}
          transition={{ type: "spring", stiffness: 420, damping: 38 }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: BTN_H,
            borderRadius: 10,
            background: T.chip,
            zIndex: 0,
          }}
        />
        {NAV_ITEMS.map(({ key, label, Icon }) => {
          const active = key === state.module;
          return (
            <button
              key={key}
              className="ky-nav"
              onClick={() => {
                setModule(key);
                onClose?.();
              }}
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                alignItems: "center",
                gap: 10,
                height: BTN_H,
                padding: "0 12px",
                border: "none",
                borderRadius: 10,
                background: "transparent",
                color: active ? T.text : T.sub,
                fontWeight: active ? 600 : 500,
                fontSize: 13.5,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "flex", color: active ? T.accent : T.faint }}>
                <Icon />
              </span>
              {label}
            </button>
          );
        })}
      </nav>

      <div style={{ flex: 1 }} />

      <button
        className="ky-btn"
        onClick={() => {
          startDemoTour();
          onClose?.();
        }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 9,
          width: "100%",
          height: 38,
          marginBottom: 12,
          padding: "0 12px",
          border: `1px solid ${T.cardBd}`,
          borderRadius: 10,
          background: T.card,
          color: T.sub,
          fontWeight: 600,
          fontSize: 13,
          cursor: "pointer",
        }}
      >
        <DashboardIcon size={15} />
        Demo
      </button>

      <div
        className="ky-lift"
        style={{
          background: T.card,
          border: `1px solid ${T.cardBd}`,
          borderRadius: 18,
          padding: "16px 16px 15px",
          marginBottom: 14,
          boxShadow: T.shadow,
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".07em", color: T.faint, marginBottom: 9 }}>
          WALLET BALANCE
        </div>
        <div className="ky-tnum" style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-.02em", color: T.text, lineHeight: 1 }}>
          €1,260.00
        </div>
        <div style={{ fontSize: 12, color: T.faint, marginTop: 5 }}>of €2,000 limit</div>
        <div style={{ height: 6, borderRadius: 999, background: T.track, marginTop: 12, overflow: "hidden" }}>
          <div style={{ width: "37%", height: "100%", background: T.accent, borderRadius: 999 }} />
        </div>
        <div style={{ fontSize: 11.5, color: T.sub, marginTop: 9 }}>37% of credit limit used</div>
        <button
          className="ky-btn"
          onClick={() => setModule("finance")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            width: "100%",
            height: 38,
            marginTop: 13,
            border: `1px solid ${T.cardBd}`,
            borderRadius: 10,
            background: T.accentSoft,
            color: T.accentTx,
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          View wallet <ArrowRightIcon size={14} />
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 6px" }}>
        <div
          style={{
            width: 32,
            height: 32,
            flex: "none",
            borderRadius: 8,
            background: T.chip,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 600,
            fontSize: 12,
            color: T.sub,
          }}
        >
          {state.account.fullName.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: T.text }}>
            {state.account.fullName}
          </div>
          <div style={{ fontSize: 11, color: "#83867A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {state.account.business || state.account.email}
          </div>
        </div>
        <button
          className="ky-btn"
          title="Toggle appearance"
          onClick={toggleTheme}
          style={{
            width: 30,
            height: 30,
            flex: "none",
            border: `1px solid ${T.cardBd}`,
            borderRadius: 8,
            background: T.chip,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: T.sub,
          }}
        >
          <MoonIcon />
        </button>
        <button
          className="ky-btn"
          onClick={signOut}
          title="Sign out"
          style={{
            width: 30,
            height: 30,
            flex: "none",
            border: `1px solid ${T.cardBd}`,
            borderRadius: 8,
            background: T.chip,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: T.sub,
          }}
        >
          <ChevronUpDownIcon />
        </button>
      </div>
    </aside>
    </>
  );
}
