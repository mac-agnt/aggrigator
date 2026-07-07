"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useKeyos } from "@/lib/store";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Toast } from "./Toast";
import { DemoTour } from "./DemoTour";
import { Dashboard } from "./views/Dashboard";
import { Ship } from "./views/Ship";
import { Shipments } from "./views/Shipments";
import { Carriers } from "./views/Carriers";
import { Finance } from "./views/Finance";
import { Analytics } from "./views/Analytics";
import { AddressBook } from "./views/AddressBook";
import { Settings } from "./views/Settings";

export function AppShell() {
  const { T, dark, state } = useKeyos();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div
      className={dark ? "ky-dark" : "ky-light"}
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        background: T.appBg,
      }}
    >
      <div style={{ display: "flex", height: "100%", width: "100%", overflow: "hidden", background: T.appBg }}>
        <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", padding: "16px 16px 16px 0" }} className="max-[899px]:p-3">
          <main
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              background: T.main,
              border: `1px solid ${T.mainBd}`,
              borderRadius: 24,
              boxShadow: T.shadow,
              minWidth: 0,
            }}
          >
            <Header onMenuClick={() => setMobileNavOpen(true)} />
            <div className="ky-scroll" style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: 32 }}>
              {/* Key on module only: the new view mounts immediately (no wait-for-exit),
                  and sub-tab switches within a page no longer remount the whole view. */}
              <motion.div
                key={state.module}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {state.module === "dashboard" && <Dashboard />}
                {state.module === "ship" && <Ship />}
                {state.module === "shipments" && <Shipments />}
                {state.module === "carriers" && <Carriers />}
                {state.module === "finance" && <Finance />}
                {state.module === "analytics" && <Analytics />}
                {state.module === "addressbook" && <AddressBook />}
                {state.module === "settings" && <Settings />}
              </motion.div>
            </div>
          </main>
        </div>
      </div>
      <DemoTour />
      <Toast />
    </div>
  );
}
