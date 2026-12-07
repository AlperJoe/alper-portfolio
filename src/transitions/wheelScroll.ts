/**
 * Snapping between pages suits trackpads and touch screens, which scroll in
 * one long movement. A mouse wheel scrolls in steps of about 100px. After
 * each step the browser pulls the page back to the page it has just left,
 * so one turn of the wheel at a time never gets anywhere. This is common on
 * Windows. The first time a visitor turns a mouse wheel, snapping turns off
 * for the rest of the visit, and the wheel scrolls freely.
 */

const WHEEL_CLASS = "wheel-scroll";
/** After this many trackpad events the page stops listening and keeps snapping on. */
const TRACKPAD_EVENTS = 12;
/** Pixels for one line, when the browser reports the wheel in lines. */
const LINE = 33;

type LegacyWheelEvent = WheelEvent & { wheelDeltaY?: number };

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
  if (event.deltaMode === 1) return event.deltaY * LINE;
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

export function watchWheelScroll() {
  const root = document.documentElement;
  let trackpad = 0;
  const stop = () => window.removeEventListener("wheel", onWheel);
  function onWheel(event: WheelEvent) {
    if (event.ctrlKey) return;
    if (!fromStepWheel(event)) {
      trackpad += 1;
      if (trackpad >= TRACKPAD_EVENTS) stop();
      return;
    }
    stop();
    root.classList.add(WHEEL_CLASS);
    // Snapping was still on for this first step, so the page takes the step itself.
    if (root.hasAttribute("data-scroll-locked") || overInnerScroller(event.target)) return;
    event.preventDefault();
    window.scrollBy({ top: pixels(event), behavior: "smooth" });
  }
  window.addEventListener("wheel", onWheel, { passive: false });
}
