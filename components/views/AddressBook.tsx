"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useKeyos } from "@/lib/store";
import { CONTACTS, CARRIER_DEFS } from "@/lib/data";
import { loadContacts, upsertContact, deleteContact } from "@/lib/db";
import type { Contact, ContactTag } from "@/lib/types";
import type { ThemeTokens } from "@/lib/theme";
import { PlusIcon } from "../icons";

const TAG_FILTERS: { key: "all" | ContactTag; label: string }[] = [
  { key: "all", label: "All" },
  { key: "Customer", label: "Customers" },
  { key: "Supplier", label: "Suppliers" },
  { key: "Returns", label: "Returns" },
  { key: "Marketplace", label: "Marketplace" },
];

const TAG_COLOR: Record<ContactTag, string> = {
  Customer: "#4ade80",
  Supplier: "#38bdf8",
  Returns: "#f0a13c",
  Marketplace: "#a78bfa",
};

export function AddressBook() {
  const { T, showToast } = useKeyos();
  const [contacts, setContacts] = useState<Contact[]>(CONTACTS);

  useEffect(() => {
    void loadContacts().then((cs) => {
      if (cs) setContacts(cs);
    });
  }, []);
  const [query, setQuery] = useState("");
  const [tagFilter, setTagFilter] = useState<"all" | ContactTag>("all");
  const [favOnly, setFavOnly] = useState(false);
  const [selected, setSelected] = useState<Contact | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts.filter((c) => {
      if (favOnly && !c.favorite) return false;
      if (tagFilter !== "all" && c.tag !== tagFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.to.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.eircode.toLowerCase().includes(q)
      );
    });
  }, [contacts, query, tagFilter, favOnly]);

  const toggleFavorite = (id: string) => {
    const current = contacts.find((c) => c.id === id);
    if (current) void upsertContact({ ...current, favorite: !current.favorite });
    setContacts((cs) => cs.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c)));
    setSelected((s) => (s && s.id === id ? { ...s, favorite: !s.favorite } : s));
  };

  const removeContact = (id: string) => {
    void deleteContact(id);
    setContacts((cs) => cs.filter((c) => c.id !== id));
    setSelected(null);
    showToast("Contact removed");
  };

  const updateContact = (c: Contact) => {
    void upsertContact(c);
    setContacts((cs) => cs.map((x) => (x.id === c.id ? c : x)));
    setSelected((s) => (s && s.id === c.id ? c : s));
    setEditing(null);
    showToast(`${c.name} updated`);
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 22, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, lineHeight: "32px", fontWeight: 700, letterSpacing: "-.02em", color: T.text }}>Address book</h1>
          <p style={{ margin: "8px 0 0", fontSize: 14, color: T.sub }}>{contacts.length} saved recipients, suppliers, and collection points</p>
        </div>
        <button
          className="ky-btn"
          onClick={() => setAddOpen(true)}
          style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 42, padding: "0 18px", border: "none", borderRadius: 999, background: T.btnBg, color: T.btnTx, fontWeight: 600, fontSize: 13.5, cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 4px 16px rgba(74,222,128,.24)" }}
        >
          <PlusIcon size={15} strokeWidth={2.4} />
          New contact
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          className="ky-in"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, address, email..."
          style={{ flex: "1 1 240px", height: 40, padding: "0 14px", borderRadius: 10, border: `1px solid ${T.cardBd}`, background: T.card, color: T.text, fontSize: 13.5 }}
        />
        {TAG_FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setTagFilter(f.key)}
            style={{
              height: 40,
              padding: "0 14px",
              borderRadius: 999,
              border: `1px solid ${tagFilter === f.key ? "transparent" : T.cardBd}`,
              background: tagFilter === f.key ? T.text : "transparent",
              color: tagFilter === f.key ? T.card : T.sub,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "background .15s ease, color .15s ease, border-color .15s ease",
            }}
          >
            {f.label}
          </button>
        ))}
        <button
          onClick={() => setFavOnly((v) => !v)}
          style={{
            height: 40,
            padding: "0 14px",
            borderRadius: 999,
            border: `1px solid ${favOnly ? "transparent" : T.cardBd}`,
            background: favOnly ? T.terraSoft : "transparent",
            color: favOnly ? T.terra : T.sub,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            whiteSpace: "nowrap",
            transition: "background .15s ease, color .15s ease, border-color .15s ease",
          }}
        >
          ★ Favorites
        </button>
      </div>

      <div style={{ background: T.card, border: `1px solid ${T.cardBd}`, borderRadius: 20, boxShadow: T.shadow, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1.5fr 0.9fr 0.8fr", gap: 16, padding: "12px 20px", fontSize: 11, fontWeight: 500, letterSpacing: ".06em", textTransform: "uppercase", color: T.faint, borderBottom: `1px solid ${T.cardBd}` }}>
          <span>Contact</span>
          <span>Destination</span>
          <span>Carrier</span>
          <span style={{ textAlign: "right" }}>Shipments</span>
        </div>
        {filtered.length === 0 && (
          <div style={{ padding: "40px 20px", textAlign: "center", color: T.sub, fontSize: 13.5 }}>No contacts match that search.</div>
        )}
        <AnimatePresence initial={false}>
          {filtered.map((c) => (
            <motion.div
              key={c.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
              style={{ overflow: "hidden" }}
            >
              <button
                onClick={() => setSelected(c)}
                className="ky-row"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.6fr 1.5fr 0.9fr 0.8fr",
                  gap: 16,
                  alignItems: "center",
                  padding: "14px 20px",
                  borderBottom: `1px solid ${T.cardBd}`,
                  cursor: "pointer",
                  width: "100%",
                  border: "none",
                  background: "transparent",
                  textAlign: "left",
                  font: "inherit",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                  <div style={{ position: "relative", width: 36, height: 36, flex: "none" }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 12, color: T.sub, background: T.chip }}>{c.mono}</div>
                    {c.favorite && (
                      <span style={{ position: "absolute", bottom: -2, right: -2, fontSize: 11, color: T.terra }}>★</span>
                    )}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 500, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</span>
                      <span style={{ fontSize: 10.5, fontWeight: 600, padding: "2px 7px", borderRadius: 999, background: `${TAG_COLOR[c.tag]}22`, color: TAG_COLOR[c.tag], flex: "none" }}>{c.tag}</span>
                    </div>
                    <div className="ky-tnum" style={{ fontSize: 12, color: T.faint }}>{c.id}</div>
                  </div>
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.to}</div>
                  <div className="ky-tnum" style={{ fontSize: 12, color: T.faint }}>{c.eircode}</div>
                </div>
                <div style={{ fontSize: 13, color: T.sub, fontWeight: 500 }}>{c.carrier}</div>
                <div style={{ textAlign: "right" }}>
                  <div className="ky-tnum" style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{c.shipments}</div>
                  <div style={{ fontSize: 11.5, color: T.faint }}>{c.lastShipped}</div>
                </div>
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {selected && !editing && (
        <ContactDrawer
          T={T}
          contact={selected}
          onClose={() => setSelected(null)}
          onToggleFavorite={() => toggleFavorite(selected.id)}
          onRemove={() => removeContact(selected.id)}
          onEdit={() => setEditing(selected)}
          onShip={() => {
            showToast(`Starting new shipment to ${selected.name}`);
            setSelected(null);
          }}
        />
      )}

      {addOpen && (
        <ContactFormDrawer
          T={T}
          onClose={() => setAddOpen(false)}
          onSubmit={(c) => {
            void upsertContact(c);
            setContacts((cs) => [c, ...cs]);
            setAddOpen(false);
            showToast(`${c.name} added to address book`);
          }}
        />
      )}

      {editing && (
        <ContactFormDrawer
          T={T}
          initial={editing}
          onClose={() => setEditing(null)}
          onSubmit={updateContact}
        />
      )}
    </div>
  );
}

function DrawerShell({ T, title, onClose, children }: { T: ThemeTokens; title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.5)", animation: "ky-fade .18s ease" }} />
      <div
        style={{
          position: "relative",
          width: 400,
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
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: T.text }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.sub, fontSize: 18, cursor: "pointer", lineHeight: 1 }}>
            ×
          </button>
        </div>
        {children}
      </div>
      <style jsx>{`
        @keyframes ky-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ky-slide-in { from { transform: translateX(24px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { div { animation: none !important; } }
      `}</style>
    </div>
  );
}

function ContactDrawer({
  T,
  contact,
  onClose,
  onToggleFavorite,
  onRemove,
  onEdit,
  onShip,
}: {
  T: ThemeTokens;
  contact: Contact;
  onClose: () => void;
  onToggleFavorite: () => void;
  onRemove: () => void;
  onEdit: () => void;
  onShip: () => void;
}) {
  return (
    <DrawerShell T={T} title="Contact detail" onClose={onClose}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 16, color: T.sub, background: T.chip, flex: "none" }}>{contact.mono}</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 600, color: T.text }}>{contact.name}</div>
          <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999, background: `${TAG_COLOR[contact.tag]}22`, color: TAG_COLOR[contact.tag] }}>{contact.tag}</span>
        </div>
        <button
          onClick={onToggleFavorite}
          style={{ marginLeft: "auto", background: "none", border: "none", fontSize: 22, color: contact.favorite ? T.terra : T.faint, cursor: "pointer" }}
          aria-label="Toggle favorite"
        >
          ★
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
        {[
          ["Shipments", contact.shipments],
          ["Total spent", `€${contact.totalSpent.toFixed(2)}`],
          ["Last shipped", contact.lastShipped],
        ].map(([k, v]) => (
          <div key={k as string} style={{ background: T.surfaceAlt, border: `1px solid ${T.cardBd}`, borderRadius: 12, padding: "10px 12px" }}>
            <div style={{ fontSize: 10.5, color: T.faint, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 4 }}>{k}</div>
            <div className="ky-tnum" style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{v}</div>
          </div>
        ))}
      </div>

      {[
        ["Email", contact.email],
        ["Phone", contact.phone],
        ["Address", `${contact.to} · ${contact.eircode}`],
        ["Tracking ID", contact.id],
        ["Preferred carrier", contact.carrier],
      ].map(([k, v]) => (
        <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: `1px solid ${T.divider}`, fontSize: 13 }}>
          <span style={{ color: T.sub, flex: "none" }}>{k}</span>
          <span style={{ color: T.text, fontWeight: 500, textAlign: "right" }}>{v}</span>
        </div>
      ))}

      {contact.notes && (
        <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: T.surfaceAlt, border: `1px solid ${T.cardBd}`, fontSize: 12.5, color: T.sub, lineHeight: 1.5 }}>
          {contact.notes}
        </div>
      )}

      <button
        className="ky-btn"
        onClick={onShip}
        style={{ width: "100%", marginTop: 20, height: 42, border: "none", borderRadius: 999, background: T.btnBg, color: T.btnTx, fontWeight: 600, fontSize: 14, cursor: "pointer" }}
      >
        New shipment to {contact.name.split(" ")[0]}
      </button>
      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <button
          onClick={onEdit}
          style={{ flex: 1, height: 38, borderRadius: 999, border: `1px solid ${T.cardBd}`, background: "transparent", color: T.text, fontWeight: 600, fontSize: 13, cursor: "pointer" }}
        >
          Edit
        </button>
        <button
          onClick={onRemove}
          style={{ flex: 1, height: 38, borderRadius: 999, border: `1px solid ${T.error}`, background: "transparent", color: T.error, fontWeight: 600, fontSize: 13, cursor: "pointer" }}
        >
          Remove
        </button>
      </div>
    </DrawerShell>
  );
}

function ContactFormDrawer({
  T,
  onClose,
  onSubmit,
  initial,
}: {
  T: ThemeTokens;
  onClose: () => void;
  onSubmit: (c: Contact) => void;
  initial?: Contact;
}) {
  const editing = !!initial;
  const clean = (v: string | undefined) => (v && v !== "—" ? v : "");
  const [name, setName] = useState(initial?.name ?? "");
  const [to, setTo] = useState(initial?.to ?? "");
  const [eircode, setEircode] = useState(clean(initial?.eircode));
  const [email, setEmail] = useState(clean(initial?.email));
  const [phone, setPhone] = useState(clean(initial?.phone));
  const [carrier, setCarrier] = useState(initial?.carrier ?? CARRIER_DEFS[0]?.name ?? "An Post");
  const [tag, setTag] = useState<ContactTag>(initial?.tag ?? "Customer");

  const fieldStyle: React.CSSProperties = { width: "100%", height: 40, padding: "0 12px", borderRadius: 10, border: `1px solid ${T.cardBd}`, background: T.surfaceAlt, color: T.text, fontSize: 13.5, marginTop: 6 };
  const labelStyle: React.CSSProperties = { fontSize: 12, color: T.sub, fontWeight: 600 };

  const canSubmit = name.trim() && to.trim();

  return (
    <DrawerShell T={T} title={editing ? "Edit contact" : "New contact"} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <label style={labelStyle}>
          Name
          <input className="ky-in" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name or business" style={fieldStyle} />
        </label>
        <label style={labelStyle}>
          Address
          <input className="ky-in" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Town, county" style={fieldStyle} />
        </label>
        <label style={labelStyle}>
          Eircode
          <input className="ky-in" value={eircode} onChange={(e) => setEircode(e.target.value.toUpperCase())} placeholder="D06 K2H1" style={fieldStyle} />
        </label>
        <label style={labelStyle}>
          Email
          <input className="ky-in" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" style={fieldStyle} />
        </label>
        <label style={labelStyle}>
          Phone
          <input className="ky-in" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+353 87 000 0000" style={fieldStyle} />
        </label>
        <label style={labelStyle}>
          Preferred carrier
          <select className="ky-in" value={carrier} onChange={(e) => setCarrier(e.target.value)} style={fieldStyle}>
            {CARRIER_DEFS.map((c) => (
              <option key={c.key} value={c.name}>{c.name}</option>
            ))}
          </select>
        </label>
        <label style={labelStyle}>
          Type
          <select className="ky-in" value={tag} onChange={(e) => setTag(e.target.value as ContactTag)} style={fieldStyle}>
            {(["Customer", "Supplier", "Returns", "Marketplace"] as ContactTag[]).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      <button
        className="ky-btn"
        disabled={!canSubmit}
        onClick={() => {
          if (!canSubmit) return;
          onSubmit({
            id: initial?.id ?? `NEW-${Math.floor(1000 + Math.random() * 9000)}`,
            name: name.trim(),
            to: to.trim(),
            eircode: eircode.trim() || "—",
            carrier,
            mono: name.trim().split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "?",
            email: email.trim() || "—",
            phone: phone.trim() || "—",
            tag,
            shipments: initial?.shipments ?? 0,
            totalSpent: initial?.totalSpent ?? 0,
            lastShipped: initial?.lastShipped ?? "—",
            favorite: initial?.favorite ?? false,
            notes: initial?.notes,
          });
        }}
        style={{
          width: "100%",
          marginTop: 20,
          height: 42,
          border: "none",
          borderRadius: 999,
          background: canSubmit ? T.btnBg : T.chip,
          color: canSubmit ? T.btnTx : T.sub,
          fontWeight: 600,
          fontSize: 14,
          cursor: canSubmit ? "pointer" : "default",
        }}
      >
        {editing ? "Save changes" : "Save contact"}
      </button>
    </DrawerShell>
  );
}
