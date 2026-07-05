"use client";

import { useEffect, useRef, useState } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { loadWorld, fitMercator } from "@/lib/worldAtlas";
import { smoothPath, arcPath, samplePath, transitProgress } from "@/lib/routing";
import { useKeyos } from "@/lib/store";
import { PlaneIcon, ShipModeIcon, VanIcon } from "./icons";
import { STATUS_COLORS, type ShipmentStatus } from "@/lib/theme";

interface Props {
  dlng: number;
  dlat: number;
  dlabel: string;
  transport: "van" | "ship" | "plane";
  carrier: string;
  waypoints?: [number, number][];
  status?: ShipmentStatus;
  /** Real departure date (eg. "20 Jun") + expected transit length, for live position. Omit for an unbooked preview — the marker then just sits at origin. */
  shipDate?: string;
  transitDays?: number;
}

const ORIGIN_LABEL = "Dublin 8";

export function RouteMap({ dlng, dlat, dlabel, transport, carrier, waypoints, status = "booked", shipDate, transitDays }: Props) {
  const { T, dark } = useKeyos();
  const landFill = dark ? "rgba(255,255,255,.10)" : "rgba(31,34,28,.08)";
  const landStroke = dark ? "rgba(255,255,255,.16)" : "rgba(31,34,28,.14)";
  const [countryPaths, setCountryPaths] = useState<string[]>([]);
  const [routeD, setRouteD] = useState<string>("");
  const [oxy, setOxy] = useState<[number, number] | null>(null);
  const [dxy, setDxy] = useState<[number, number] | null>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<SVGGElement>(null);
  const flipRef = useRef<SVGGElement>(null);
  const width = 600;
  const height = 236;

  const pts = waypoints && waypoints.length >= 2 ? waypoints : ([[-6.2603, 53.3498], [dlng, dlat]] as [number, number][]);
  const origin = pts[0];

  useEffect(() => {
    let cancelled = false;
    loadWorld().then((world) => {
      if (cancelled) return;
      const lngs = pts.map((p) => p[0]);
      const lats = pts.map((p) => p[1]);
      const lngPad = Math.max((Math.max(...lngs) - Math.min(...lngs)) * 0.25, 3);
      const latPad = Math.max((Math.max(...lats) - Math.min(...lats)) * 0.25, 3);
      const minLng = Math.min(...lngs) - lngPad;
      const maxLng = Math.max(...lngs) + lngPad;
      const minLat = Math.min(...lats) - latPad;
      const maxLat = Math.max(...lats) + latPad;

      const { scale, centerLng, centerLat } = fitMercator(minLng, maxLng, minLat, maxLat, width, height, 16);
      const projection = geoMercator()
        .center([centerLng, centerLat])
        .translate([width / 2, height / 2])
        .scale(Math.min(scale, 1100));

      const path = geoPath(projection);
      const paths = world.features.map((f) => path(f) || "").filter(Boolean);
      setCountryPaths(paths);

      const projected = pts.map((p) => projection(p) as [number, number]);
      const o = projected[0];
      const d = projected[projected.length - 1];
      setOxy(o);
      setDxy(d);
      setRouteD(transport === "plane" ? arcPath(o, d) : smoothPath(projected));
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dlng, dlat, transport, JSON.stringify(pts)]);

  useEffect(() => {
    if (!routeD || !pathRef.current) return;
    const defaultDays = transport === "ship" ? 20 : transport === "plane" ? 2 : 2;
    const days = transitDays ?? defaultDays;
    function update() {
      if (!pathRef.current || !markerRef.current || !flipRef.current) return;
      const t = shipDate ? transitProgress(shipDate, days) : 0;
      const { x, y, angle, flip } = samplePath(pathRef.current, t);
      // Van is a side-view icon (wheels always down) — it should only ever flip
      // left/right for direction, never tilt with the path's heading like plane/ship do.
      const rotation = transport === "van" ? 0 : angle;
      markerRef.current.setAttribute("transform", `translate(${x},${y}) rotate(${rotation})`);
      flipRef.current.setAttribute("transform", flip ? "scale(-1,1)" : "scale(1,1)");
    }
    update();
    if (!shipDate) return;
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [routeD, shipDate, transitDays, transport]);

  const ModeIcon = transport === "plane" ? PlaneIcon : transport === "ship" ? ShipModeIcon : VanIcon;
  const statusColor = STATUS_COLORS[status].text;

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block", background: T.card2 }}>
      <g fill={landFill} stroke={landStroke} strokeWidth={0.6}>
        {countryPaths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      {routeD && oxy && dxy && (
        <>
          <path
            ref={pathRef}
            d={routeD}
            fill="none"
            stroke={statusColor}
            strokeWidth={2}
            strokeDasharray={transport === "van" ? "0" : "6 5"}
            strokeOpacity={0.75}
            style={{ animation: transport === "van" ? "none" : "kymapDash 20s linear infinite" }}
          />
          <circle cx={oxy[0]} cy={oxy[1]} r={5} fill={T.ink} stroke="#fff" strokeWidth={2} />
          <circle cx={dxy[0]} cy={dxy[1]} r={5} fill={statusColor} stroke="#fff" strokeWidth={2} />
          <g ref={markerRef} style={{ color: statusColor }}>
            <circle r={9} fill={T.card} stroke={statusColor} strokeWidth={2} />
            <g ref={flipRef}>
              <g transform="translate(-6,-6)">
                <ModeIcon size={12} color={statusColor} />
              </g>
            </g>
          </g>
        </>
      )}
      <g transform="translate(14,14)">
        <rect width={92} height={22} rx={11} fill={T.ink} />
        <text x={46} y={15} textAnchor="middle" fontSize={10} fontWeight={600} fill={T.inkTx}>
          {ORIGIN_LABEL}
        </text>
      </g>
      <g transform={`translate(${width - 106},14)`}>
        <rect width={92} height={22} rx={11} fill={statusColor} />
        <text x={46} y={15} textAnchor="middle" fontSize={10} fontWeight={600} fill="#fff">
          {dlabel.length > 12 ? dlabel.slice(0, 11) + "…" : dlabel}
        </text>
      </g>
      <g transform={`translate(14,${height - 26})`} fill={T.sub}>
        <foreignObject width={200} height={20}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: T.sub }}>
            <ModeIcon size={12} color={T.accentTx} />
            {carrier} · {transport === "plane" ? "Air" : transport === "ship" ? "Sea" : "Road"}
          </div>
        </foreignObject>
      </g>
    </svg>
  );
}
