"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const HUBS = [
  { name: "Dublin", lat: 53.3498, lng: -6.2603 },
  { name: "London", lat: 51.5074, lng: -0.1278 },
  { name: "Paris", lat: 48.8566, lng: 2.3522 },
  { name: "Amsterdam", lat: 52.3676, lng: 4.9041 },
  { name: "Frankfurt", lat: 50.1109, lng: 8.6821 },
  { name: "New York", lat: 40.7128, lng: -74.006 },
  { name: "Chicago", lat: 41.8781, lng: -87.6298 },
  { name: "Los Angeles", lat: 34.0522, lng: -118.2437 },
  { name: "Singapore", lat: 1.3521, lng: 103.8198 },
  { name: "Hong Kong", lat: 22.3193, lng: 114.1694 },
  { name: "Tokyo", lat: 35.6762, lng: 139.6503 },
  { name: "Sydney", lat: -33.8688, lng: 151.2093 },
];

// Dark globe (deep navy/black): pastel/neon reads fine.
const ARC_COLORS_DARK = ["#4ade80", "#fbbf24", "#38bdf8", "#f87171", "#a78bfa", "#f472b6"];
// Light globe (pale blue-marble + white page): darker, more saturated hues so each
// arc stays distinct and legible instead of washing out against the bright background.
const ARC_COLORS_LIGHT = ["#16a34a", "#d97706", "#2563eb", "#dc2626", "#7c3aed", "#db2777"];

interface Arc {
  id: number;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  colorIdx: number;
  dashAnimateTime: number;
}

// globe.gl's accessor typings expect (t: number) => string for scalar props, which fights
// the per-object (d: Arc) => string form arcColor actually accepts at runtime; cast at the boundary.
function arcColorAccessor(theme: "dark" | "light") {
  const palette = theme === "dark" ? ARC_COLORS_DARK : ARC_COLORS_LIGHT;
  return ((d: Arc) => palette[d.colorIdx]) as unknown as (t: number) => string;
}

let arcSeq = 0;
function makeArc(): Arc {
  const a = HUBS[Math.floor(Math.random() * HUBS.length)];
  let b = HUBS[Math.floor(Math.random() * HUBS.length)];
  while (b === a) b = HUBS[Math.floor(Math.random() * HUBS.length)];
  return {
    id: arcSeq++,
    startLat: a.lat,
    startLng: a.lng,
    endLat: b.lat,
    endLng: b.lng,
    colorIdx: Math.floor(Math.random() * ARC_COLORS_DARK.length),
    dashAnimateTime: 2600 + Math.random() * 2600,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GlobeInstance = any;

export function GlobeViz({ theme }: { theme: "dark" | "light" }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeInstance>(null);
  const arcsRef = useRef<Arc[]>(Array.from({ length: 9 }, makeArc));
  const [mounted, setMounted] = useState(false);

  const pointsData = useMemo(
    () => HUBS.map((h) => ({ ...h, size: 0.5, color: theme === "dark" ? "#4ade80" : "#3b82f6" })),
    [theme]
  );

  useEffect(() => {
    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;

    import("globe.gl").then(({ default: Globe }) => {
      if (disposed || !mountRef.current) return;
      const el = mountRef.current;
      const rect = el.getBoundingClientRect();

      const instance = new Globe(el)
        .width(rect.width || 940)
        .height(rect.height || 700)
        .backgroundColor("rgba(0,0,0,0)")
        .showAtmosphere(true)
        .pointsData(pointsData)
        .pointLat("lat")
        .pointLng("lng")
        .pointColor("color")
        .pointAltitude(0.006)
        .pointRadius("size")
        .ringsData(pointsData)
        .ringLat("lat")
        .ringLng("lng")
        .ringMaxRadius(4)
        .ringPropagationSpeed(2)
        .ringRepeatPeriod(2400)
        .arcsData(arcsRef.current)
        .arcStartLat("startLat")
        .arcStartLng("startLng")
        .arcEndLat("endLat")
        .arcEndLng("endLng")
        .arcColor(arcColorAccessor(theme))
        .arcDashLength(0.4)
        .arcDashGap(0.2)
        .arcDashAnimateTime("dashAnimateTime")
        .arcStroke(0.4)
        .arcAltitudeAutoScale(0.3)
        .enablePointerInteraction(false);

      const controls = instance.controls();
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.autoRotate = false;
      instance.pointOfView({ lat: 20, lng: 10, altitude: 2.1 }, 0);

      globeRef.current = instance;
      setMounted(true);

      resizeObserver = new ResizeObserver(() => {
        const r = el.getBoundingClientRect();
        instance.width(r.width).height(r.height);
      });
      resizeObserver.observe(el);
    });

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      const g = globeRef.current;
      if (g?._destructor) g._destructor();
      globeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme-dependent texture/atmosphere swap.
  useEffect(() => {
    const g = globeRef.current;
    if (!g) return;
    const globeImageUrl =
      theme === "dark"
        ? "https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-night.jpg"
        : "https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg";
    g.globeImageUrl(globeImageUrl)
      .bumpImageUrl("https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-topology.png")
      .backgroundImageUrl(theme === "dark" ? "https://cdn.jsdelivr.net/npm/three-globe/example/img/night-sky.png" : null)
      .atmosphereColor(theme === "dark" ? "#2fe08f" : "#7fb2ff")
      .pointsData(pointsData)
      .ringsData(pointsData)
      .ringColor(() => (theme === "dark" ? "#4ade80" : "#3b82f6"))
      .arcColor(arcColorAccessor(theme));
  }, [theme, mounted, pointsData]);

  // Rotate the ambient arc pool.
  useEffect(() => {
    const id = setInterval(() => {
      const next = [...arcsRef.current];
      const swapCount = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < swapCount; i++) {
        next[Math.floor(Math.random() * next.length)] = makeArc();
      }
      arcsRef.current = next;
      globeRef.current?.arcsData(next);
    }, 2400);
    return () => clearInterval(id);
  }, []);

  // Subtle mouse-parallax camera drift.
  useEffect(() => {
    const wrap = mountRef.current;
    if (!wrap) return;
    let targetX = 0;
    let currentX = 0;
    let raf = 0;

    function onMove(e: PointerEvent) {
      const rect = wrap!.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      targetX = nx * 40;
    }

    function tick() {
      currentX += (targetX - currentX) * 0.04;
      const g = globeRef.current;
      if (g) {
        const cam = g.camera();
        cam.position.x = currentX;
      }
      raf = requestAnimationFrame(tick);
    }

    wrap.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(tick);
    return () => {
      wrap.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
