import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Asset, PlainLogo } from "../shared/media";
import { clamp01, seg, setInert, usePrefersReducedMotion } from "../shared/motion";
import { useScrollLock } from "../transitions/scrollLock";
import { attachWhyNote } from "../whyNote/whyNote";
import { educationConfig } from "./config";
import "./Education.css";

type ResearchPose = "from" | "open" | "back";

/** Dashed return from "play the level" to "builds a level", measured from the two lines. */
function drawLoop(frame: HTMLElement, scale: number) {
  const flow = frame.querySelector<HTMLElement>(".flow");
  const svg = flow?.querySelector("svg");
  const play = frame.querySelector<HTMLElement>('[data-anchor="play"]');
  const build = frame.querySelector<HTMLElement>('[data-anchor="build"]');
  if (!flow || !svg || !play || !build) return;
  const base = flow.getBoundingClientRect();
  const played = play.getBoundingClientRect();
  const built = build.getBoundingClientRect();
  svg.replaceChildren();
  if (base.width < 2 || played.width < 2 || built.width < 2) return;
  const gy = built.top - base.top + built.height / 2;
  const cy = played.top - base.top + played.height / 2;
  const reach = 52 * scale;
  const gap = 12 * scale;
  const xr = Math.max(played.right, built.right) - base.left + reach;
  const x0 = played.right - base.left + gap;
  const x1 = built.right - base.left + gap;
  const curve = document.createElementNS("http://www.w3.org/2000/svg", "path");
  curve.setAttribute("d", `M${x0} ${cy} C ${xr} ${cy}, ${xr} ${gy}, ${x1} ${gy}`);
  curve.setAttribute("fill", "none");
  curve.setAttribute("stroke", "#f4a38a");
  curve.setAttribute("stroke-width", "2");
  curve.setAttribute("stroke-dasharray", "5 5");
  const head = document.createElementNS("http://www.w3.org/2000/svg", "path");
  head.setAttribute("d", `M${x1 + 9} ${gy - 6} L ${x1} ${gy} L ${x1 + 9} ${gy + 6}`);
  head.setAttribute("fill", "none");
  head.setAttribute("stroke", "#f4a38a");
  head.setAttribute("stroke-width", "2");
  head.setAttribute("stroke-linecap", "round");
  head.setAttribute("stroke-linejoin", "round");
  const width = Math.max(base.width, xr + 16);
  svg.setAttribute("viewBox", `0 0 ${width} ${Math.max(1, base.height)}`);
  svg.style.width = `${width}px`;
  svg.append(curve, head);
}

/**
 * Cards slide in from the outside while the page comes up from below, and
 * slide back out when the visitor scrolls back up. Phones and reduced
 * motion show them in place.
 */
function paintEntrance(frame: HTMLElement, scale: number, stack: boolean, reduced: boolean) {
  const top = frame.getBoundingClientRect().top;
  const arrived = clamp01(1 - top / Math.max(1, window.innerHeight));
  const cards = stack || reduced ? 1 : seg(arrived, 0.2, 0.92);
  frame.style.setProperty("--card-o", cards.toFixed(4));
  frame.style.setProperty(
    "--card-x",
    stack || reduced ? "0" : ((1 - cards) * educationConfig.stage.cardSlide * scale).toFixed(2),
  );
  setInert(frame, ".card", cards < 0.45);
}

function Flow() {
  const { rows, result } = educationConfig.buas;
  const items: ReactNode[] = [];
  rows.forEach((row, index) => {
    if (index > 0) {
      items.push(<div className="flow-arrow" key={`arrow-${row.tag}`} />);
      items.push(<div className="flow-arrow-span" key={`span-${row.tag}`} />);
    }
    const anchor = "anchor" in row ? row.anchor : undefined;
    items.push(
      <div className="node" key={row.tag}>
        <span className={`tag tag-${row.tone}`}>{row.tag}</span>
        <span className="act" data-anchor={anchor}>
          {"mark" in row ? (
            <>
              {row.text} <u>{row.mark}</u>
            </>
          ) : (
            row.text
          )}
        </span>
      </div>,
    );
  });
  items.push(<div className="flow-arrow" key="arrow-result" />);
  items.push(<div className="flow-arrow-span" key="span-result" />);
  items.push(
    <div className="node" key="result">
      <span className="tick" aria-hidden="true">
        ✓
      </span>
      <span className="act">
        <strong>{result}</strong>
      </span>
    </div>,
  );
  return (
    <div className="flow">
      {items}
      <svg className="loop" aria-hidden="true" />
    </div>
  );
}

function ResearchPlan() {
  const plan = educationConfig.researchPlan;
  return (
    <article className="research-plan">
      <h2 id="research-plan-title">{plan.title}</h2>
      <p className="research-intro">{plan.intro}</p>
      <ol className="research-steps">
        {plan.steps.map((step) => (
          <li key={step.title} className={step.done ? "research-step is-done" : "research-step"}>
            <h3>
              {step.title}
              {step.done ? <span className="research-done">{plan.doneLabel}</span> : null}
            </h3>
            <p>{step.text}</p>
            <p className="research-result">{step.result}</p>
          </li>
        ))}
      </ol>
      <p className="research-footer">{plan.footer}</p>
    </article>
  );
}

function Courses() {
  return (
    <ul className="courses">
      {educationConfig.courses.map((course) => (
        <li key={course.href}>
          <a className="course" href={course.href} target="_blank" rel="noreferrer noopener">
            <span className="course-code">{course.code}</span>
            <span className="course-name">{course.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The Education frame: the Master on the left in BUas orange, the Bachelor on the right in Bilkent blue. */
export function Education() {
  const reduced = usePrefersReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const frameRef = useRef<HTMLElement>(null);
  const researchButtonRef = useRef<HTMLButtonElement>(null);
  const researchCloseRef = useRef<HTMLButtonElement>(null);
  const whyRef = useRef<HTMLButtonElement>(null);
  const researchWasOpen = useRef(false);
  const [stacked, setStacked] = useState(() => window.innerWidth < educationConfig.stage.stackBelow);
  const [research, setResearch] = useState<ResearchPose | null>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const stage = educationConfig.stage;

    const readScale = () => Number.parseFloat(frame.style.getPropertyValue("--k")) || 1;

    const layout = () => {
      const width = frame.clientWidth;
      const height = window.innerHeight;
      if (width < 2 || height < 2) return;
      const stack = width < stage.stackBelow;
      frame.dataset.stack = stack ? "1" : "0";
      setStacked((current) => (current === stack ? current : stack));
      const scale = stack
        ? Math.min(1, Math.max(0.78, (width - 36) / 440))
        : Math.min(width / stage.width, height / stage.height);
      frame.style.setProperty("--k", scale.toFixed(4));
      paintEntrance(frame, scale, stack, reducedRef.current);
      drawLoop(frame, scale);
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(frame);
    window.addEventListener("resize", layout);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) layout();
    });
    const onScroll = () => paintEntrance(frame, readScale(), frame.dataset.stack === "1", reducedRef.current);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      alive = false;
      observer.disconnect();
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const scale = Number.parseFloat(frame.style.getPropertyValue("--k")) || 1;
    paintEntrance(frame, scale, frame.dataset.stack === "1", reduced);
  }, [reduced]);

  useEffect(() => {
    const button = whyRef.current;
    const frame = frameRef.current;
    if (!button || !frame) return;
    const why = educationConfig.bilkentWhy;
    const note = attachWhyNote(button, frame, {
      paragraphs: why.paragraphs,
      highlights: why.highlights,
      label: why.label,
    });
    return () => note.destroy();
  }, []);

  useScrollLock(Boolean(research));

  useEffect(() => {
    if (!research) {
      if (researchWasOpen.current) researchButtonRef.current?.focus();
      return;
    }
    researchWasOpen.current = true;
    if (research === "from") {
      const id = window.requestAnimationFrame(() => {
        setResearch((current) => (current === "from" ? "open" : current));
      });
      return () => window.cancelAnimationFrame(id);
    }
    if (research === "open") researchCloseRef.current?.focus();
    if (research !== "back") return;
    const timer = window.setTimeout(
      () => setResearch(null),
      (reduced ? 0.32 : educationConfig.research.duration + 0.08) * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [research, reduced]);

  useEffect(() => {
    if (!research) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || research === "back") return;
      event.preventDefault();
      setResearch("back");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [research]);

  const openResearch = (button: HTMLButtonElement) => {
    researchButtonRef.current = button;
    setResearch("from");
  };

  const researchShift = (() => {
    const button = researchButtonRef.current?.getBoundingClientRect();
    const frame = frameRef.current?.getBoundingClientRect();
    if (!button || !frame || button.width < 1) return { x: 0, y: 0 };
    return {
      x: button.left + button.width / 2 - (frame.left + frame.width / 2),
      y: button.top + button.height / 2 - (frame.top + frame.height / 2),
    };
  })();

  const stage = educationConfig.stage;
  const panel = educationConfig.research;
  const buas = educationConfig.buas;
  const style = {
    "--focus": educationConfig.focus,
    "--min-text": `${stage.minText}px`,
    "--card-w": String(stage.cardWidth),
    "--scene-h": String(stage.sceneHeight),
    "--copy-w": String(stage.copyWidth),
    "--research-time": `${panel.duration}s`,
    "--research-dim": String(panel.dim),
    "--research-blur": `${panel.blur}px`,
    "--research-max": `${panel.maxWidth}px`,
    "--research-height": `${panel.maxHeight * 100}%`,
    "--research-navy": panel.navy,
    "--research-border": panel.border,
    "--research-radius": `${panel.radius}px`,
    "--research-close": `${panel.close}px`,
  } as CSSProperties;

  const sheetMotion = () => {
    if (reduced) return undefined;
    return {
      transform:
        research === "open"
          ? "translate(-50%, -50%)"
          : `translate(-50%, -50%) translate(${researchShift.x}px, ${researchShift.y}px) scale(${panel.fromScale})`,
    };
  };

  return (
    <section
      ref={frameRef}
      className={["edu", reduced ? "is-reduced" : "", research ? "is-research" : ""].filter(Boolean).join(" ")}
      style={style}
      data-stack={stacked ? "1" : "0"}
      aria-label="Education"
    >
      <div className="edu-world">
        <section className="card card-left" aria-label="Breda University of Applied Sciences">
          <Asset src={educationConfig.assets.buasCampus} alt="Breda University campus" className="scene" />
          <div className="card-copy">
            <p className="title">{buas.title}</p>
            <div className="rule" />
            <p className="subtitle">{buas.subtitle}</p>
            <Flow />
            <button type="button" className="research-open" onClick={(event) => openResearch(event.currentTarget)}>
              {buas.invite} <span aria-hidden="true">→</span>
            </button>
          </div>
          <a
            className="mark mark-buas"
            href={educationConfig.links.buas}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Breda University of Applied Sciences website"
          >
            <PlainLogo src={educationConfig.assets.buasLogo} />
          </a>
        </section>

        <section className="card card-right" aria-label="Bilkent University">
          <Asset src={educationConfig.assets.bilkentCampus} alt="Bilkent University campus" className="scene" />
          <div className="card-copy">
            <p className="title">{educationConfig.bilkent.title}</p>
            <div className="rule" />
            <p className="subtitle">{educationConfig.bilkentWhy.line}</p>
            <Courses />
            <div className="why-slot">
              <button ref={whyRef} type="button" className="why-button">
                {educationConfig.bilkentWhy.label}
              </button>
            </div>
          </div>
          <a
            className="mark mark-bilkent"
            href={educationConfig.links.bilkent}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Bilkent University website"
          >
            <PlainLogo src={educationConfig.assets.bilkentLogo} />
          </a>
        </section>
      </div>

      {research ? (
        <div
          className="research-layer"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setResearch((current) => (current && current !== "back" ? "back" : current));
            }
          }}
        >
          <div
            className={reduced ? (research === "open" ? "research-panel is-shown" : "research-panel") : "research-panel"}
            role="dialog"
            aria-modal="true"
            aria-labelledby="research-plan-title"
            style={sheetMotion()}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              ref={researchCloseRef}
              type="button"
              className="research-close"
              aria-label="Close"
              onClick={() => setResearch("back")}
            >
              ×
            </button>
            <div className="research-scroll" tabIndex={0}>
              <ResearchPlan />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
