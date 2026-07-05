export const ease = [0.2, 0.7, 0.2, 1] as const;
export const duration = { view: 0.35, rise: 0.3, toast: 0.3, ring: 0.9 };

export function cubicOut(p: number): number {
  return 1 - Math.pow(1 - p, 3);
}

export const fadeUp = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: duration.view, ease },
};
