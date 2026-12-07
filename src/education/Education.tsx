import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Asset, PlainLogo } from "../shared/media";
import { clamp01, seg, setInert, usePrefersReducedMotion } from "../shared/motion";
import { useScrollLock } from "../transitions/scrollLock";
import { attachWhyNote } from "../whyNote/whyNote";
import { educationConfig } from "./config";
import "./Education.css";

type ResearchPose = "from" | "open" | "back";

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

function Areas() {
  return (
    <ul className="areas">
      {educationConfig.buas.areas.map((area) => (
        <li key={area} className="area">
          {area}
        </li>
      ))}
    </ul>
  );
}

/**
 * How far the research plan is, beside What I am doing, with Explore my
 * research right under it: one short bar per step, the done ones in BUas
 * orange. It opens the plan as well.
 */
function Progress({ onOpen }: { onOpen: (button: HTMLButtonElement) => void }) {
  const steps = educationConfig.researchPlan.steps;
  const done = steps.filter((step) => step.done).length;
  const buas = educationConfig.buas;
  const text = buas.progressText(done, steps.length);
  return (
    <button
      type="button"
      className="progress"
      aria-label={`${buas.progressLabel}: ${text}. ${buas.invite}`}
      onClick={(event) => onOpen(event.currentTarget)}
    >
      <span className="progress-bar" aria-hidden="true">
        {steps.map((step) => (
          <span key={step.title} className={step.done ? "progress-step is-done" : "progress-step"} />
        ))}
      </span>
      <span className="progress-text" aria-hidden="true">
        {text}
      </span>
    </button>
  );
}

/** Small line under a title: when and where. */
function Place({ which }: { which: "buas" | "bilkent" }) {
  const place = educationConfig.place[which];
  return (
    <p className="place">
      {place.years} · {place.city}
    </p>
  );
}

function ResearchPlan() {
  const plan = educationConfig.researchPlan;
  const supervisors = educationConfig.buas.supervisors;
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
      <p className="research-footer">
        {plan.footer}
        {supervisors.length >= 2 ? (
          <>
            <br />
            {educationConfig.buas.supervisorsLabel}: {supervisors.join(", ")}
          </>
        ) : null}
      </p>
    </article>
  );
}

/** One line per course: the name, then its code at the outer edge, like the dashes on the BUas side. */
function Courses() {
  return (
    <ul className="courses">
      {educationConfig.courses.map((course) => (
        <li key={course.href}>
          <a className="course" href={course.href} target="_blank" rel="noreferrer noopener">
            <span className="course-name">{course.name}</span>
            <span className="course-code">{course.code}</span>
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
    "--fade-from": String(stage.fadeFrom),
    "--fade-to": String(stage.fadeTo),
    "--buas-x": stage.buasX,
    "--bilkent-x": stage.bilkentX,
    "--shift-buas": String(stage.shiftBuas),
    "--shift-bilkent": String(stage.shiftBilkent),
    "--copy-w": String(stage.copyWidth),
    "--crest-buas": String(stage.crestBuas),
    "--crest-bilkent": String(stage.crestBilkent),
    "--crest-bottom": String(stage.crestBottom),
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
            <Place which="buas" />
            <div className="rule" />
            <div className="lead">
              <p className="subtitle">{buas.subtitle}</p>
              <Progress onOpen={openResearch} />
            </div>
            <div className="body-row">
              <Areas />
              <button type="button" className="research-open" onClick={(event) => openResearch(event.currentTarget)}>
                {buas.invite} <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
          <a
            className="crest"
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
            <Place which="bilkent" />
            <div className="rule" />
            <div className="lead">
              <p className="subtitle">{educationConfig.bilkentWhy.line}</p>
              <span className="why-slot">
                <button ref={whyRef} type="button" className="why-button">
                  {educationConfig.bilkentWhy.label}
                </button>
              </span>
            </div>
            <Courses />
          </div>
          <a
            className="crest"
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
