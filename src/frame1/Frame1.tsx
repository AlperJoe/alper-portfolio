import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { frame1Config, type WorkVariant } from "./config";
import { openingProgress } from "../transitions/pages";
import { clamp01, lerp, seg, setInert, usePrefersReducedMotion } from "../shared/motion";
import "./Frame1.css";

const WORK = frame1Config.currentWork;

/** The look of the Current Work stop: the config, unless the address asks for the other one. */
function readVariant(): WorkVariant {
  const asked = new URLSearchParams(window.location.search).get("work");
  return asked === "window" || asked === "background" ? asked : WORK.variant;
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 .5C5.73.5.5 5.73.5 12.02c0 5.1 3.29 9.43 7.86 10.96.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.64 1.59.24 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.5h4V24h-4V8.5zM8.5 8.5h3.84v2.11h.05c.53-1.01 1.84-2.08 3.79-2.08 4.05 0 4.8 2.67 4.8 6.14V24h-4v-7.71c0-1.84-.03-4.2-2.56-4.2-2.56 0-2.95 2-2.95 4.06V24h-4V8.5z"
      />
    </svg>
  );
}

function placeIcons(frame: HTMLElement, scale: number) {
  const hero = frame.querySelector<HTMLElement>(".hero");
  const alper = frame.querySelector<HTMLElement>(".name-alper");
  const surname = frame.querySelector<HTMLElement>(".name-sur");
  const github = frame.querySelector<HTMLElement>(".icon-github");
  const linkedin = frame.querySelector<HTMLElement>(".icon-linkedin");
  if (!hero || !alper || !surname || !github || !linkedin) return;
  const shift = surname.style.transform;
  surname.style.transform = "none";
  const origin = hero.getBoundingClientRect();
  const first = alper.getBoundingClientRect();
  const last = surname.getBoundingClientRect();
  surname.style.transform = shift;
  const icon = Math.max(26, Math.round(frame1Config.icons.size * scale));
  const gap = Math.max(8, Math.round(frame1Config.icons.nameGap * scale));
  const top = last.top - origin.top + (last.height - icon) / 2;
  frame.style.setProperty("--icon-size", `${icon}px`);
  github.style.top = `${top}px`;
  linkedin.style.top = `${top}px`;
  github.style.left = `${first.left - origin.left - gap - icon}px`;
  linkedin.style.left = `${last.right - origin.left + gap}px`;
}

/** Moves the visible "Alper" from the cover onto the settled name. */
function placeAlper(frame: HTMLElement, p: number) {
  const hero = frame.querySelector<HTMLElement>(".hero");
  const float = frame.querySelector<HTMLElement>(".alper-float");
  const inner = frame.querySelector<HTMLElement>(".alper-float-in");
  const from = frame.querySelector<HTMLElement>(".hi-alper");
  const to = frame.querySelector<HTMLElement>(".name-alper");
  if (!hero || !float || !inner || !from || !to) return;
  const previous = float.style.transform;
  float.style.transform = "none";
  const origin = hero.getBoundingClientRect();
  const host = float.getBoundingClientRect();
  const word = inner.getBoundingClientRect();
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const dx = word.left - host.left;
  const dy = word.top - host.top;
  const coverSize = Number.parseFloat(getComputedStyle(from).fontSize) || 72;
  const nameSize = Number.parseFloat(getComputedStyle(to).fontSize) || 66;
  const m = seg(p, 0.1, 0.52);
  const sc = lerp(1, nameSize / coverSize, m);
  const x = lerp(start.left, end.left, m) - origin.left - dx * sc;
  const y = lerp(start.top, end.top, m) - origin.top - dy * sc;
  float.style.transform = previous;
  float.style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
}

/**
 * Writes one frame of the opening. p = 0 is the cover and p = 1 is the
 * Current Work stop: the portrait has moved up, the name, role and quote
 * are in place, and Vanguard sits under them.
 */
function paint(frame: HTMLElement, p: number, scale: number, stack: boolean, reduced: boolean) {
  const stage = frame1Config.stage;
  const progress = reduced ? (p >= 0.5 ? 1 : 0) : clamp01(p);
  const portraitT = seg(progress, 0, 0.6);
  const portraitFrom = stack ? Math.min(300, frame.clientWidth * 0.72) : stage.portraitFrom * scale;
  const portraitTo = stack ? portraitFrom * stage.stackPortraitRatio : stage.portraitTo * scale;
  const topFrom = stack ? 0 : stage.portraitTopFrom * scale;
  const topTo = stack ? 0 : stage.portraitTopTo * scale;
  frame.style.setProperty("--portrait-size", `${lerp(portraitFrom, portraitTo, portraitT).toFixed(2)}px`);
  frame.style.setProperty("--portrait-top", `${lerp(topFrom, topTo, portraitT).toFixed(2)}px`);

  const cover = seg(progress, 0, 0.22);
  const hi = seg(progress, 0.02, 0.24);
  frame.style.setProperty("--cover-o", (1 - cover).toFixed(4));
  frame.style.setProperty("--hi-o", (1 - hi).toFixed(4));
  frame.style.setProperty("--think-y", (-12 * (stack ? 1 : scale) * cover).toFixed(2));

  const surname = seg(progress, 0.44, 0.6);
  frame.style.setProperty("--sur-o", surname.toFixed(4));
  frame.style.setProperty("--sur-x", (-16 * (1 - surname)).toFixed(2));

  const role = seg(progress, 0.54, 0.7);
  frame.style.setProperty("--role-o", role.toFixed(4));
  frame.style.setProperty("--role-scale", lerp(1.5, 1, role).toFixed(4));
  frame.style.setProperty("--role-track", lerp(0.7, 0.26, role).toFixed(4));
  frame.style.setProperty("--role-line", `${(stack ? 28 : 36 * scale) * role}px`);

  const quote = seg(progress, 0.62, 0.8);
  frame.style.setProperty("--vision-o", quote.toFixed(4));
  frame.style.setProperty("--vision-y", (16 * (1 - quote)).toFixed(2));

  // The background look: the tool comes up behind the name once the name is in place.
  const back = stack ? 0 : seg(progress, 0.46, 0.88);
  frame.style.setProperty("--back-o", back.toFixed(4));

  // Now Building: the copy rises a little, then the window opens from its top edge.
  const work = stack ? 1 : seg(progress, 0.6, 0.86);
  frame.style.setProperty("--work-o", work.toFixed(4));
  frame.style.setProperty("--work-y", (14 * (1 - work)).toFixed(2));
  const shot = stack ? 1 : seg(progress, 0.62, 0.94);
  // The red light behind Vanguard comes up with the window.
  const glow = stack ? 1 : seg(progress, 0.56, 0.96);
  frame.style.setProperty("--glow-o", glow.toFixed(4));
  frame.style.setProperty("--shot-o", shot.toFixed(4));
  frame.style.setProperty("--shot-y", (26 * scale * (1 - shot)).toFixed(2));
  frame.style.setProperty("--shot-clip", `${((1 - shot) * 100).toFixed(2)}%`);
  WORK.cast.forEach((_, index) => {
    const face = stack ? 1 : seg(progress, 0.68 + index * 0.04, 0.84 + index * 0.03);
    frame.style.setProperty(`--face-${index}`, face.toFixed(4));
  });

  placeAlper(frame, progress);
  placeIcons(frame, stack ? Math.min(1, frame.clientWidth / 390) : scale);
  setInert(frame, ".icon-link", surname < 0.45);
  setInert(frame, ".work", work < 0.45);
}

function contentOverflow(frame: HTMLElement) {
  const top = frame.getBoundingClientRect().top;
  let bottom = 0;
  frame.querySelectorAll<HTMLElement>(".identity, .work, .cover").forEach((node) => {
    const box = node.getBoundingClientRect();
    if (box.height > 1) bottom = Math.max(bottom, box.bottom - top);
  });
  return bottom - frame.clientHeight;
}

/**
 * On phones the opening plays in a sticky screen with the name centered in
 * it. Now Building follows in the flow. This pulls it up into the empty
 * space under the quote, so no blank screen sits between them.
 */
function stackPull(frame: HTMLElement) {
  const hero = frame.querySelector<HTMLElement>(".hero");
  const stackBox = frame.querySelector<HTMLElement>(".copy-stack");
  if (!hero || !stackBox) return 0;
  const stage = frame1Config.stage;
  const portrait = Math.min(300, frame.clientWidth * 0.72) * stage.stackPortraitRatio;
  const style = getComputedStyle(hero);
  const padTop = Number.parseFloat(style.paddingTop) || 0;
  const padBottom = Number.parseFloat(style.paddingBottom) || 0;
  const content = portrait + 12 + stackBox.offsetHeight;
  const below = (hero.clientHeight - padTop - padBottom - content) / 2 + padBottom;
  return Math.max(0, Math.round(below - stage.stackGap));
}

function syncStackPage(frame: HTMLElement, stack: boolean) {
  const page = frame.closest<HTMLElement>(".page-opening");
  const stick = frame.closest<HTMLElement>(".page-stick");
  const fade = frame.parentElement;
  if (!page || !stick || !fade) return;
  if (!stack) {
    frame.style.removeProperty("--stack-pull");
    if (page.dataset.stackGrow === "1") {
      page.style.height = "";
      stick.style.position = "";
      stick.style.height = "";
      stick.style.overflow = "";
      fade.style.height = "";
      delete page.dataset.stackGrow;
    }
    return;
  }
  frame.style.setProperty("--stack-pull", `${stackPull(frame)}px`);
  stick.style.position = "relative";
  stick.style.height = "auto";
  stick.style.overflow = "visible";
  fade.style.height = "auto";
  // A quote zone after this page starts one screen early, so the page keeps that screen free for it.
  const zoneNext = page.nextElementSibling?.classList.contains("page-zone") ?? false;
  const next = `${Math.ceil(frame.offsetHeight + (zoneNext ? window.innerHeight : 0))}px`;
  if (page.style.height !== next) page.style.height = next;
  page.dataset.stackGrow = "1";
}

/**
 * Vanguard's screenshot. Until the file exists, a plain stand-in in
 * Vanguard's ink and dots says what will go there, so nothing pretends
 * to be the tool.
 */
function WorkShot({ className }: { className: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) {
    return (
      <div className={`${className} work-stand-in`} role="img" aria-label={WORK.standIn}>
        <span className="work-stand-in-mark" aria-hidden="true">
          {WORK.titleA}
          {WORK.titleB}
        </span>
        <span className="work-stand-in-text">{WORK.standIn}</span>
      </div>
    );
  }
  return (
    <img
      className={className}
      src={`${frame1Config.assets.vanguard}${WORK.shot}`}
      alt={WORK.shotAlt}
      draggable={false}
      onError={() => setMissing(true)}
    />
  );
}

function CurrentWork() {
  return (
    <section className="work" aria-labelledby="work-title">
      <div className="work-copy">
        <p className="work-status">
          <span className="live" aria-hidden="true" />
          {WORK.status}
          <span className="live" aria-hidden="true" />
        </p>
        <h2 className="work-title" id="work-title">
          {WORK.titleA}
          <span className="work-title-b">{WORK.titleB}</span>
        </h2>
        <p className="work-kicker">{WORK.kicker}</p>
        <p className="work-lead">{WORK.lead}</p>
        <div className="work-cast">
          <ul className="work-faces">
            {WORK.cast.map((member, index) => (
              <li
                key={member.id}
                className="work-face"
                style={{ "--face-o": `var(--face-${index})` } as CSSProperties}
              >
                <img
                  src={`${frame1Config.assets.vanguard}${member.file}`}
                  alt={`${member.name}, the ${member.role.toLowerCase()}`}
                  draggable={false}
                />
                <span aria-hidden="true">{member.role}</span>
              </li>
            ))}
          </ul>
          <p className="work-cast-line">{WORK.castLine}</p>
        </div>
        <p className="work-next">
          <span className="work-next-tag">{WORK.nextLabel}</span>
          {WORK.next}
        </p>
        <a className="work-link" href={WORK.href} target="_blank" rel="noreferrer noopener">
          {WORK.linkLabel} <span aria-hidden="true">↗</span>
        </a>
      </div>
      <figure className="work-window">
        <WorkShot className="work-shot" />
      </figure>
    </section>
  );
}

export function Frame1() {
  const reduced = usePrefersReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const progressRef = useRef(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const [variant] = useState(readVariant);
  const [stacked, setStacked] = useState(() => window.innerWidth < frame1Config.stage.stackBelow);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const layout = () => {
      const width = frame.clientWidth;
      const height = frame.clientHeight;
      if (width < 2 || height < 2) return;
      const stack = width < frame1Config.stage.stackBelow;
      frame.dataset.stack = stack ? "1" : "0";
      setStacked((current) => (current === stack ? current : stack));
      const stage = frame1Config.stage;
      let scale = stack
        ? Math.min(1, Math.max(0.78, (width - 36) / 440))
        : Math.min(width / stage.width, height / stage.height);
      const apply = (value: number) => {
        frame.style.setProperty("--k", value.toFixed(4));
        paint(frame, progressRef.current, value, stack, reducedRef.current);
      };
      apply(scale);
      if (!stack) {
        for (let pass = 0; pass < 4; pass += 1) {
          const extra = contentOverflow(frame);
          if (extra <= 6) break;
          const next = Math.max(0.72, scale * ((height - 8) / (height + extra)));
          if (next >= scale - 0.008) break;
          scale = next;
          apply(scale);
        }
        const extra = contentOverflow(frame);
        if (extra > 8) {
          frame.style.overflowY = "auto";
          frame.dataset.grow = "1";
        } else if (frame.dataset.grow === "1") {
          frame.style.overflowY = "";
          delete frame.dataset.grow;
        }
      } else if (frame.dataset.grow === "1") {
        frame.style.overflowY = "";
        delete frame.dataset.grow;
      }
      syncStackPage(frame, stack);
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(frame);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) layout();
    });
    const page = frame.closest<HTMLElement>("[data-page]");
    const onScroll = () => {
      const value = page ? openingProgress(page) : 0;
      if (value === progressRef.current) return;
      progressRef.current = value;
      const stack = frame.dataset.stack === "1";
      const scale = Number.parseFloat(getComputedStyle(frame).getPropertyValue("--k")) || 1;
      paint(frame, value, scale, stack, reducedRef.current);
    };
    progressRef.current = page ? openingProgress(page) : 0;
    paint(
      frame,
      progressRef.current,
      Number.parseFloat(frame.style.getPropertyValue("--k")) || 1,
      frame.dataset.stack === "1",
      reducedRef.current,
    );
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      alive = false;
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const stack = frame.dataset.stack === "1";
    const scale = Number.parseFloat(getComputedStyle(frame).getPropertyValue("--k")) || 1;
    paint(frame, progressRef.current, scale, stack, reduced);
  }, [reduced]);

  const mask = frame1Config.portraitLayout.mask;
  const stage = frame1Config.stage;
  const cover = frame1Config.cover;
  const center = frame1Config.center;
  const style = {
    "--portrait-grade": frame1Config.portraitGrade,
    "--focus": frame1Config.focus,
    "--min-text": `${stage.minText}px`,
    "--mask-cx": `${mask.cx * 100}%`,
    "--mask-cy": `${mask.cy * 100}%`,
    "--mask-rx": `${mask.rx * 100}%`,
    "--mask-ry": `${mask.ry * 100}%`,
    "--mask-solid": `${mask.solid * 100}%`,
    "--icon-lift": `${frame1Config.icons.lift}px`,
    "--icon-linkedin": frame1Config.icons.linkedin,
    "--icon-radius": `${frame1Config.icons.radius}px`,
    "--identity-top": String(stage.identityTop),
    "--work-top": String(stage.workTop),
    "--work-copy-w": String(WORK.copyWidth),
    "--work-win-w": String(WORK.windowWidth),
    "--work-gap": String(WORK.gap),
    "--work-center-w": String(WORK.centerWidth),
    "--work-back": String(WORK.backgroundOpacity),
    "--vg-ink": WORK.colors.ink,
    "--vg-bone": WORK.colors.bone,
    "--vg-blood": WORK.colors.blood,
    "--vg-brass": WORK.colors.brass,
  } as CSSProperties;

  return (
    <main
      ref={frameRef}
      className={["frame", "is-scroll-opening", reduced ? "is-reduced" : ""].filter(Boolean).join(" ")}
      style={style}
      data-stack={stacked ? "1" : "0"}
      data-work={variant}
    >
      <div className="frame-world">
        {variant === "background" ? (
          <div className="work-back" aria-hidden="true">
            <WorkShot className="work-back-shot" />
          </div>
        ) : null}
        <div className="hero-wrap">
          <div className="hero">
            <img
              id="frame1-main-image"
              className="portrait-sharp"
              src={frame1Config.assets.portrait}
              alt="Portrait of Alper Bozkurt"
              draggable={false}
            />
            <div className="copy-stack">
              <div className="cover">
                <p className="hi">
                  <span className="sr-only">
                    {cover.hi} {cover.name}.
                  </span>
                  <span aria-hidden="true">
                    <span className="hi-pre">{cover.hi} </span>
                    <span className="hi-alper">{cover.name}</span>
                    <span className="hi-dot">.</span>
                  </span>
                </p>
                <p className="think">
                  {cover.line1} <em>{cover.vision}</em>.<br />
                  {cover.line2}
                </p>
                <p className="scroll-hint">{cover.scroll}</p>
              </div>
              <div className="identity">
                <p className="middle-name">
                  <span className="sr-only">
                    {cover.name} {center.surname}
                  </span>
                  <span aria-hidden="true">
                    <span className="name-alper">{cover.name}</span>
                    <span className="name-sur">{center.surname}</span>
                  </span>
                </p>
                <p className="role">
                  <i className="role-line" />
                  <span className="role-text">{center.role}</span>
                  <i className="role-line" />
                </p>
                <p className="vision">
                  <span className="q">“</span>
                  {center.quoteBefore} <em>{center.quoteEm}</em> {center.quoteAfter}
                  <span className="q">”</span>
                </p>
              </div>
            </div>
            <p className="alper-float" aria-hidden="true">
              <span className="alper-float-in">{cover.name}</span>
            </p>
            <a
              className="icon-link icon-github"
              href={frame1Config.links.github}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub"
            >
              <GitHubIcon />
            </a>
            <a
              className="icon-link icon-linkedin"
              href={frame1Config.links.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="LinkedIn"
            >
              <LinkedInIcon />
            </a>
          </div>
        </div>
        <CurrentWork />
      </div>
    </main>
  );
}
