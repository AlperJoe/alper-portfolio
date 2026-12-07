import Lenis, { type VirtualScrollData } from "lenis";
import "lenis/dist/lenis.css";

/**
 * Snapping between pages suits trackpads and touch screens on a Mac, which
 * scroll in one long movement. On Windows a mouse wheel scrolls in steps of
 * about 100px, and after each small scroll the browser pulls the page back
 * to the page it has just left. On the first page this means the opening
 * does not start until the visitor scrolls hard.
 *
 * So on Windows, from the first moment, snapping is off and each turn of
 * the wheel becomes one smooth movement (Lenis). On other systems the same
 * happens the first time a visitor turns a mouse wheel with steps; trackpads
 * and touch keep the browser's own scrolling and the snapping.
 *
 * The wheel still stops at the top of each page, like the snapping on a
 * Mac: a turn that would carry past the top of a page eases to a stop
 * there, and the next turn after a short pause goes on.
 */

const SMOOTH_CLASS = "wheel-scroll";
const settings = {
  /** Share of the remaining distance covered each frame. Lower is smoother and slower. */
  lerp: 0.1,
  /** After this many trackpad events the page stops listening and keeps snapping on. */
  trackpadEvents: 12,
  /** Pixels for one line, when the browser reports the wheel in lines. */
  line: 33,
  /** Time to travel to a page from the menu, in seconds. */
  travel: 1.1,
  /**
   * Wheel turns closer together than this, in milliseconds, count as one
   * movement. A movement that reaches the top of a page stops there.
   */
  pause: 240,
  /** Pages stop the wheel only on screens at least this wide, as the snapping does. */
  stopsFrom: 700,
};

let lenis: Lenis | null = null;

/** The smooth scroller, once it runs. Overlays stop it and menu links travel with it. */
export function smoothScroller() {
  return lenis;
}

type LegacyWheelEvent = WheelEvent & { wheelDeltaY?: number };
type UaNavigator = Navigator & { userAgentData?: { platform?: string } };

function onWindows() {
  const nav = navigator as UaNavigator;
  return /win/i.test(nav.userAgentData?.platform ?? "") || /^win/i.test(nav.platform ?? "") || /Windows/.test(nav.userAgent);
}

/** True for a mouse wheel with steps, false for a trackpad. */
function fromStepWheel(event: LegacyWheelEvent) {
  if (event.deltaY === 0) return false;
  // Firefox reports a mouse wheel in lines or pages.
  if (event.deltaMode !== 0) return true;
  const legacy = event.wheelDeltaY;
  if (typeof legacy === "number" && legacy !== 0) {
    // Trackpads on a Mac, in Chrome and Safari.
    if (legacy === -3 * event.deltaY) return false;
    // One step of a wheel is 120 in this older value.
    return Math.abs(legacy) % 120 === 0;
  }
  return Math.abs(event.deltaY) >= 50 && Number.isInteger(event.deltaY);
}

function pixels(event: WheelEvent) {
  if (event.deltaMode === 1) return event.deltaY * settings.line;
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
  return event.deltaY;
}

/** True when the wheel is over a panel that scrolls on its own, such as the film notes. */
function overInnerScroller(target: EventTarget | null) {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight) return true;
    node = node.parentElement;
  }
  return false;
}

/** The top of each page and the two stops of the Frame 1 opening, in document pixels. */
function pageStops() {
  const nodes = document.querySelectorAll<HTMLElement>(".opening-stop, .page-frame");
  return [...nodes].map((node) => Math.round(node.getBoundingClientRect().top + window.scrollY));
}

let lastTurn = 0;
let holding = false;

/** Stops one wheel movement at the next page top it would pass. */
function stopAtPages(data: VirtualScrollData) {
  const scroller = lenis;
  if (!scroller || !data.event.type.includes("wheel") || data.deltaY === 0) return true;
  if (window.innerWidth < settings.stopsFrom) return true;
  const now = performance.now();
  if (now - lastTurn > settings.pause) holding = false;
  lastTurn = now;
  // A tiny step keeps the event with Lenis, so the browser does not scroll it either.
  const still = Math.sign(data.deltaY) * 0.001;
  if (holding) {
    data.deltaY = still;
    return true;
  }
  const from = scroller.targetScroll;
  const to = from + data.deltaY;
  const stops = pageStops();
  const passed =
    data.deltaY > 0
      ? stops.filter((stop) => stop > from + 1 && stop <= to).sort((a, b) => a - b)[0]
      : stops.filter((stop) => stop < from - 1 && stop >= to).sort((a, b) => b - a)[0];
  if (passed === undefined) return true;
  data.deltaY = passed - from || still;
  holding = true;
  return true;
}

function begin() {
  const root = document.documentElement;
  root.classList.add(SMOOTH_CLASS);
  if (!lenis) {
    lenis = new Lenis({ autoRaf: true, lerp: settings.lerp, allowNestedScroll: true, virtualScroll: stopAtPages });
    if (root.hasAttribute("data-scroll-locked")) lenis.stop();
  }
  return lenis;
}

/** Scrolls to `top` with the smooth scroller. Returns false when it does not run. */
export function smoothTravel(top: number, immediate: boolean) {
  if (!lenis) return false;
  lenis.scrollTo(top, { duration: settings.travel, immediate, force: true });
  return true;
}

export function watchWheelScroll() {
  if (onWindows()) {
    begin();
    return;
  }
  const root = document.documentElement;
  let trackpad = 0;
  const stop = () => window.removeEventListener("wheel", onWheel);
  function onWheel(event: WheelEvent) {
    if (event.ctrlKey) return;
    if (!fromStepWheel(event)) {
      trackpad += 1;
      if (trackpad >= settings.trackpadEvents) stop();
      return;
    }
    stop();
    const scroller = begin();
    // The scroller starts after this step, so it takes this first step itself.
    if (root.hasAttribute("data-scroll-locked") || overInnerScroller(event.target)) return;
    event.preventDefault();
    scroller.scrollTo(window.scrollY + pixels(event));
  }
  window.addEventListener("wheel", onWheel, { passive: false });
}
