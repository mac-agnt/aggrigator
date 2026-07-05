"use client";

import { useEffect, useState } from "react";
import { useKeyos } from "@/lib/store";
import { SearchIcon, PlusIcon, BellIcon, MenuIcon } from "./icons";
import { SearchModal } from "./SearchModal";
import { NotificationsPanel } from "./NotificationsPanel";

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const { T, setModule } = useKeyos();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(3);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      style={{
        height: 64,
        flex: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        borderBottom: `1px solid ${T.mainBd}`,
        background: T.main,
        transition: "background .35s ease",
        gap: 12,
      }}
    >
      <button
        onClick={onMenuClick}
        className="hidden max-[899px]:flex"
        style={{
          flex: "none",
          width: 36,
          height: 36,
          alignItems: "center",
          justifyContent: "center",
          border: `1px solid ${T.cardBd}`,
          borderRadius: 8,
          background: T.card,
          color: T.text,
          cursor: "pointer",
        }}
      >
        <MenuIcon size={18} />
      </button>
      <button
        className="ky-btn"
        onClick={() => setSearchOpen(true)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          width: 460,
          maxWidth: "46%",
          height: 40,
          padding: "0 14px",
          background: T.search,
          border: `1px solid ${T.cardBd}`,
          borderRadius: 999,
          color: "#8A8F84",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <SearchIcon />
        <span style={{ fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          Search shipments or tracking number...
        </span>
        <span
          style={{
            marginLeft: "auto",
            flex: "none",
            fontSize: 11,
            color: T.faint,
            border: `1px solid ${T.cardBd}`,
            borderRadius: 5,
            padding: "1px 6px",
          }}
        >
          ⌘K
        </span>
      </button>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button
          className="ky-btn"
          onClick={() => setModule("ship")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            height: 42,
            padding: "0 20px",
            border: "none",
            borderRadius: 999,
            background: T.btnBg,
            color: T.btnTx,
            fontWeight: 600,
            fontSize: 14,
            cursor: "pointer",
            boxShadow: "0 4px 16px rgba(74,222,128,.28)",
          }}
        >
          <PlusIcon strokeWidth={2.6} />
          New Shipment
        </button>
        <div style={{ position: "relative" }}>
          <button
            className="ky-btn"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            style={{
              position: "relative",
              width: 42,
              height: 42,
              border: `1px solid ${notifOpen ? T.accent : T.cardBd}`,
              borderRadius: 999,
              background: T.card,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <BellIcon color={T.bell} />
            {unread > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  minWidth: 17,
                  height: 17,
                  padding: "0 4px",
                  borderRadius: 999,
                  background: T.badge,
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: `2px solid ${T.main}`,
                }}
              >
                {unread}
              </span>
            )}
          </button>
          {notifOpen && <NotificationsPanel onClose={() => setNotifOpen(false)} onSeen={() => setUnread(0)} />}
        </div>
      </div>

      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </header>
  );
}
