"use client";

import { useEffect, useRef, useState } from "react";
import { cubicOut } from "@/lib/motion";

export function NumberCount({
  value,
  prefix = "",
  decimals = 2,
  duration = 700,
}: {
  value: number;
  prefix?: string;
  decimals?: number;
  duration?: number;
}) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  const reduceMotion = useRef(
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const from = prev.current;
    const to = value;
    prev.current = value;
    if (reduceMotion.current || from === to) {
      setDisplay(to);
      return;
    }
    let raf: number;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setDisplay(from + (to - from) * cubicOut(p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className="ky-tnum">
      {prefix}
      {display.toLocaleString("en-IE", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
}
