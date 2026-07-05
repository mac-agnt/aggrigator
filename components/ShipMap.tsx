"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { geoMercator, geoPath, type GeoProjection } from "d3-geo";
import { loadWorld, fitMercator } from "@/lib/worldAtlas";
import { useKeyos } from "@/lib/store";
import { geocode, REGION_BBOX } from "@/lib/data";
import { smoothPath, arcPath, samplePath, transitProgress } from "@/lib/routing";
import { STATUS_COLORS, type ShipmentStatus } from "@/lib/theme";
import { PlaneIcon, ShipModeIcon, VanIcon } from "./icons";
import type { Shipment } from "@/lib/types";

const ORIGIN: [number, number] = [-6.2603, 53.3498];
const REGIONS = Object.keys(REGION_BBOX) as (keyof typeof REGION_BBOX)[];
const ACTIVE_STATUSES: ShipmentStatus[] = ["in_transit", "out_for_delivery"];

interface Pin {
  shipment: Shipment;
  lng: number;
  lat: number;
  transport: "van" | "ship" | "plane";
  waypoints: [number, number][];
}

function ModeIconFor(t: "van" | "ship" | "plane") {
  return t === "plane" ? PlaneIcon : t === "ship" ? ShipModeIcon : VanIcon;
}

export function ShipMap({ height = 300 }: { height?: number }) {
  const { T, dark, state } = useKeyos();
  const landFill = dark ? "rgba(255,255,255,.10)" : "rgba(31,34,28,.08)";
  const landStroke = dark ? "rgba(255,255,255,.16)" : "rgba(31,34,28,.14)";
  const [world, setWorld] = useState<{ features: unknown[] } | null>(null);
  const [focus, setFocus] = useState<keyof typeof REGION_BBOX>("World");
  const [zoomMult, setZoomMult] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<Pin | null>(null);
  const [size, setSize] = useState({ w: 960, h: height });
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  useEffect(() => {
    loadWorld().then((w) => setWorld(w as unknown as { features: unknown[] }));
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pins: Pin[] = useMemo(
    () =>
      state.shipments.slice(0, 13).map((s) => {
        const geo = geocode(s.to);
        return { shipment: s, lng: geo.lng, lat: geo.lat, transport: geo.transport, waypoints: geo.waypoints };
      }),
    [state.shipments]
  );

  const projection: GeoProjection | null = useMemo(() => {
    if (!size.w || !size.h) return null;
    const { minLng, maxLng, minLat, maxLat } = REGION_BBOX[focus];
    const { scale, centerLng, centerLat } = fitMercator(minLng, maxLng, minLat, maxLat, size.w, size.h, 24);
    const proj = geoMercator()
      .center([centerLng, centerLat])
      .translate([size.w / 2 + pan.x, size.h / 2 + pan.y])
      .scale(scale * zoomMult);
    return proj;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, zoomMult, size, pan.x, pan.y]);

  const path = projection ? geoPath(projection as never) : null;
  const activeCount = state.shipments.filter((s) => ACTIVE_STATUSES.includes(s.status)).length;

  const scaleBar = useMemo(() => {
    if (!projection) return null;
    const { minLng, maxLng, minLat, maxLat } = REGION_BBOX[focus];
    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const p1 = projection([centerLng, centerLat]) as [number, number] | null;
    const p2 = projection([centerLng + 1, centerLat]) as [number, number] | null;
    if (!p1 || !p2) return null;
    const pxPerDeg = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const kmPerDeg = 111.32 * Math.cos((centerLat * Math.PI) / 180);
    const pxPerKm = pxPerDeg / kmPerDeg;
    const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
    let km = steps[0];
    for (const s of steps) {
      if (s * pxPerKm <= 140) km = s;
    }
    return { km, px: km * pxPerKm };
  }, [projection, focus]);

  function resetView(next?: keyof typeof REGION_BBOX) {
    if (next) setFocus(next);
    setZoomMult(1);
    setPan({ x: 0, y: 0 });
  }

  function onWheel(e: React.WheelEvent) {
    e.preventDefault();
    setZoomMult((z) => Math.min(Math.max(z * (e.deltaY < 0 ? 1.12 : 0.89), 0.5), 8));
  }

  function onPointerDown(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragRef.current) return;
    setPan({ x: dragRef.current.panX + (e.clientX - dragRef.current.x), y: dragRef.current.panY + (e.clientY - dragRef.current.y) });
  }
  function onPointerUp() {
    dragRef.current = null;
  }

  return (
    <div
      ref={wrapRef}
      style={{ position: "relative", width: "100%", height, borderRadius: 20, overflow: "hidden", background: T.heroBg, cursor: dragRef.current ? "grabbing" : "grab" }}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <svg width="100%" height="100%" viewBox={`0 0 ${size.w} ${size.h}`} style={{ display: "block" }}>
        <rect width={size.w} height={size.h} fill={T.heroBg} />
        {world && path && (
          <g fill={landFill} stroke={landStroke} strokeWidth={0.6}>
            {(world.features as never[]).map((f, i) => (
              <path key={i} d={path(f) || ""} />
            ))}
          </g>
        )}
        {projection &&
          pins.map((p) => {
            const projected = p.waypoints.map((pt) => projection(pt) as [number, number]);
            const o = projected[0];
            const d = projected[projected.length - 1];
            const s = STATUS_COLORS[p.shipment.status as ShipmentStatus];
            const active = ACTIVE_STATUSES.includes(p.shipment.status);
            const routeD = p.transport === "plane" ? arcPath(o, d, 0.24, 60) : smoothPath(projected);
            return (
              <RouteLeg
                key={p.shipment.id}
                d={routeD}
                dashed={p.transport !== "van"}
                color={s.text}
                active={active}
                transport={p.transport}
                dest={d}
                shipDate={p.shipment.date}
                transitDays={p.shipment.transitDays}
                onHover={() => setHovered(p)}
                onLeave={() => setHovered(null)}
              />
            );
          })}
        {projection && (
          <circle cx={(projection(ORIGIN) as [number, number])[0]} cy={(projection(ORIGIN) as [number, number])[1]} r={7} fill={T.accent} stroke="#fff" strokeWidth={2} />
        )}
      </svg>

      {hovered && (
        <div
          style={{
            position: "absolute",
            left: 16,
            top: 16,
            background: T.ink,
            color: T.inkTx,
            borderRadius: 12,
            padding: "10px 14px",
            fontSize: 12,
            maxWidth: 220,
            pointerEvents: "none",
            boxShadow: "0 8px 24px rgba(0,0,0,.3)",
            zIndex: 2,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 2 }}>{hovered.shipment.name}</div>
          <div style={{ opacity: 0.75 }}>{hovered.shipment.to}</div>
          <div style={{ opacity: 0.75, marginTop: 4 }}>
            {hovered.shipment.carrier} · {hovered.shipment.id}
          </div>
          <div style={{ opacity: 0.75, marginTop: 2, display: "flex", alignItems: "center", gap: 5 }}>
            {STATUS_COLORS[hovered.shipment.status as ShipmentStatus].label}
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          maxWidth: "calc(100% - 24px)",
          width: "fit-content",
          fontSize: 11,
          color: T.sub,
          background: T.glass,
          backdropFilter: "blur(8px)",
          padding: "6px 12px",
          borderRadius: 999,
          display: "flex",
          gap: 14,
          alignItems: "center",
          overflowX: "auto",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ flex: "none", fontWeight: 600, color: T.text }}>{activeCount} in transit</span>
        <span style={{ width: 1, height: 12, background: T.cardBd, flex: "none" }} />
        {(Object.keys(STATUS_COLORS) as ShipmentStatus[]).map((k) => (
          <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 4, flex: "none" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_COLORS[k].text }} />
            {STATUS_COLORS[k].label}
          </span>
        ))}
      </div>

      <div style={{ position: "absolute", bottom: 12, left: 12, right: 12, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", gap: 6, flex: "none" }}>
          {REGIONS.map((k) => (
            <button
              key={k}
              className="ky-btn"
              onClick={() => resetView(k)}
              style={{
                height: 28,
                padding: "0 12px",
                borderRadius: 999,
                border: `1px solid ${T.cardBd}`,
                background: focus === k ? T.accent : T.card,
                color: focus === k ? T.btnTx : T.text,
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer",
                flex: "none",
              }}
            >
              {k}
            </button>
          ))}
        </div>
        <span
          style={{
            fontSize: 10.5,
            color: T.faint,
            background: T.glass,
            backdropFilter: "blur(8px)",
            padding: "4px 10px",
            borderRadius: 999,
            pointerEvents: "none",
            flex: "none",
            whiteSpace: "nowrap",
          }}
        >
          scroll to zoom · drag to pan
        </span>
      </div>

      <div style={{ position: "absolute", bottom: 12, right: 12, display: "flex", flexDirection: "column", gap: 6 }}>
        <button className="ky-btn" onClick={() => setZoomMult((z) => Math.min(z * 1.4, 8))} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${T.cardBd}`, background: T.card, color: T.text, cursor: "pointer" }}>
          +
        </button>
        <button className="ky-btn" onClick={() => setZoomMult((z) => Math.max(z / 1.4, 0.5))} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${T.cardBd}`, background: T.card, color: T.text, cursor: "pointer" }}>
          −
        </button>
        <button className="ky-btn" onClick={() => resetView()} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${T.cardBd}`, background: T.card, color: T.text, cursor: "pointer" }}>
          ⟳
        </button>
      </div>

      {scaleBar && (
        <div style={{ position: "absolute", bottom: 12, right: 52, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3, pointerEvents: "none" }}>
          <span style={{ fontSize: 10.5, color: T.faint, background: T.glass, backdropFilter: "blur(8px)", padding: "2px 7px", borderRadius: 999 }}>
            {scaleBar.km.toLocaleString()} km
          </span>
          <div style={{ position: "relative", width: scaleBar.px, height: 6 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 2, height: 2, background: T.faint }} />
            <div style={{ position: "absolute", left: 0, top: 0, width: 1.5, height: 6, background: T.faint }} />
            <div style={{ position: "absolute", right: 0, top: 0, width: 1.5, height: 6, background: T.faint }} />
          </div>
        </div>
      )}
    </div>
  );
}

function RouteLeg({
  d,
  dashed,
  color,
  active,
  transport,
  dest,
  shipDate,
  transitDays,
  onHover,
  onLeave,
}: {
  d: string;
  dashed: boolean;
  color: string;
  active: boolean;
  transport: "van" | "ship" | "plane";
  dest: [number, number];
  shipDate: string;
  transitDays?: number;
  onHover: () => void;
  onLeave: () => void;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<SVGGElement>(null);
  const flipRef = useRef<SVGGElement>(null);
  const Icon = ModeIconFor(transport);
  const defaultDays = transport === "ship" ? 20 : transport === "plane" ? 2 : 2;
  const days = transitDays ?? defaultDays;

  // Marker sits at its real transit progress (elapsed time / total transit time), not a
  // looping decorative animation — a 30-day sea route barely creeps; a same-day van hop
  // moves fast, because that's how long each one actually takes.
  useEffect(() => {
    if (!active) return;
    function update() {
      if (!pathRef.current || !markerRef.current || !flipRef.current) return;
      const t = transitProgress(shipDate, days);
      const { x, y, angle, flip } = samplePath(pathRef.current, t);
      markerRef.current.setAttribute("transform", `translate(${x},${y}) rotate(${angle})`);
      flipRef.current.setAttribute("transform", flip ? "scale(-1,1)" : "scale(1,1)");
    }
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [active, d, shipDate, days]);

  return (
    <g>
      <path
        ref={pathRef}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeOpacity={0.55}
        strokeDasharray={dashed ? "5 4" : "0"}
        style={{ animation: dashed ? "kymapDash 20s linear infinite" : "none" }}
      />
      {active && (
        <g ref={markerRef} style={{ pointerEvents: "none" }}>
          <circle r={8} fill="#fff" stroke={color} strokeWidth={2} />
          <g ref={flipRef}>
            <g transform="translate(-5.5,-5.5)">
              <Icon size={11} color={color} />
            </g>
          </g>
        </g>
      )}
      <circle
        cx={dest[0]}
        cy={dest[1]}
        r={active ? 6 : 5}
        fill={color}
        stroke="#fff"
        strokeWidth={1.5}
        style={{ cursor: "pointer", animation: active ? "kyPulse 2s infinite" : "none" }}
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
      />
    </g>
  );
}
