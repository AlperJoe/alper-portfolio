import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import type { FrameId } from "../frameOrder";
import { openingProgress, travelTo } from "../transitions/pages";
import { usePageOnScreen } from "../transitions/usePageOnScreen";
import "./SiteMenu.css";

const menuConfig = {
  /** Each item scrolls to its frame. `phone` items stay on screens narrower than 700px. */
  items: [
    { label: "Education", frame: "education", phone: false },
    { label: "Pedro!", frame: "frame2", phone: false },
    { label: "PressurePlate", frame: "frame3", phone: false },
    { label: "Contact", frame: "frame5", phone: true },
  ] satisfies { label: string; frame: FrameId; phone: boolean }[],
  /** The menu fades in once the Frame 1 opening passes this progress. */
  showAfter: 0.5,
  /**
   * While Frame 1 is at the top of the screen, the portrait sits under the
   * middle of the menu, so the menu opens in two halves around the head.
   * The gap follows the portrait's size: 200px on the 1440×900 stage.
   */
  splitGap: "min(13.9vw, 22.2svh)",
  /** Frame 1 counts as at the top while its bottom edge is lower than this, in pixels. */
  splitUntil: 120,
  /** The two halves: the first `splitAfter` items, then the rest. */
  splitAfter: 2,
  gold: "#EFC785",
  cream: "rgba(242, 238, 230, 0.78)",
};

/** The same uneven gold stroke the site uses under its links, here under the page on screen. */
function Stroke() {
  return (
    <svg className="site-menu-stroke" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        vectorEffect="non-scaling-stroke"
        d="M0.4 5.4 C 14 2.1, 24 6.6, 40 3.5 C 54 1.4, 66 6.5, 82 3.3 C 91 2.1, 96 5.6, 99.6 4.1"
      />
    </svg>
  );
}

type Pages = Partial<Record<FrameId, RefObject<HTMLElement | null>>>;

function MenuItem({ label, page, phone }: { label: string; page: RefObject<HTMLElement | null>; phone: boolean }) {
  const current = usePageOnScreen(page);
  return (
    <li className={phone ? "site-menu-item" : "site-menu-item is-wide"}>
      <button
        type="button"
        className="site-menu-link"
        aria-current={current ? "true" : undefined}
        onClick={() => {
          const node = page.current;
          if (node) travelTo(node.getBoundingClientRect().top + window.scrollY);
        }}
      >
        <span className="site-menu-label">
          {label}
          <Stroke />
        </span>
      </button>
    </li>
  );
}

/**
 * The menu, centered at the top: the page names in the site's italic serif
 * between two thin gold lines, like the line around "Tools programmer"
 * under the name. The page on screen is gold, with the gold stroke under
 * it. On phones only Contact stays, in the top right corner. The menu
 * stays hidden through Frame 1's start state and while an overlay holds
 * the scroll.
 */
export function SiteMenu({ pages, opening }: { pages: Pages; opening: RefObject<HTMLElement | null> }) {
  const [shown, setShown] = useState(false);
  const [split, setSplit] = useState(false);

  useEffect(() => {
    const read = () => {
      const page = opening.current;
      setShown(!page || openingProgress(page) > menuConfig.showAfter);
      setSplit(Boolean(page) && page!.getBoundingClientRect().bottom > menuConfig.splitUntil);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [opening]);

  const items = menuConfig.items.flatMap((item) => {
    const page = pages[item.frame];
    return page ? [<MenuItem key={item.frame} label={item.label} page={page} phone={item.phone} />] : [];
  });

  const style = {
    "--menu-gold": menuConfig.gold,
    "--menu-cream": menuConfig.cream,
    "--menu-split": menuConfig.splitGap,
  } as CSSProperties;

  return (
    <nav
      className={["site-menu", shown ? "is-shown" : "", split ? "is-split" : ""].filter(Boolean).join(" ")}
      aria-label="Pages"
      style={style}
    >
      <span className="site-menu-rule" aria-hidden="true" />
      <ul className="site-menu-list site-menu-first">{items.slice(0, menuConfig.splitAfter)}</ul>
      <span className="site-menu-gap" aria-hidden="true" />
      <ul className="site-menu-list site-menu-second">{items.slice(menuConfig.splitAfter)}</ul>
      <span className="site-menu-rule" aria-hidden="true" />
    </nav>
  );
}
