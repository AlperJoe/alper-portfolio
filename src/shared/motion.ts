import { useEffect, useState } from "react";

/** True while the visitor asks for reduced motion. Follows changes to the setting. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

/** easeInOutCubic, the easing on every scroll-driven segment. */
export function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Eased progress of `p` through the span from `start` to `end`. */
export function seg(p: number, start: number, end: number) {
  return ease(clamp01((p - start) / (end - start)));
}

export function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

/** Sets `inert` on every match, writing only when the value changes. */
export function setInert(root: HTMLElement, selector: string, inert: boolean) {
  root.querySelectorAll<HTMLElement>(selector).forEach((node) => {
    if (node.inert !== inert) node.inert = inert;
  });
}
