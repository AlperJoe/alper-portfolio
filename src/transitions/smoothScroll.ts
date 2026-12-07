import Lenis from "lenis";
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
 * The wheel does not stop at the top of each page on Windows. Holding it
 * there felt like the page caught, unlike the light pause on a Mac.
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

function begin() {
  const root = document.documentElement;
  root.classList.add(SMOOTH_CLASS);
  if (!lenis) {
    lenis = new Lenis({ autoRaf: true, lerp: settings.lerp, allowNestedScroll: true });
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
