export type WorkVariant = "window" | "background";

export const frame1Config = {
  colors: {
    buasTone: "#ED7624",
    bilkentTone: "#001489",
    middleTone: "#F2EEE6",
  },
  links: {
    github: "https://github.com/AlperJoe",
    linkedin: "https://www.linkedin.com/in/alperbozkurt/",
  },
  /** The photo's own contrast, with a little more saturation. */
  portraitGrade: "saturate(1.08)",
  /** Focus ring used by every keyboard-focusable control. */
  focus: "#F2EEE6",
  /**
   * The 1440×900 stage. `--k` scales every length with the frame, by the
   * tighter of width and height, so a short desktop keeps this arrangement.
   * Phones use the one-column layout below `stackBelow`.
   */
  stage: {
    width: 1440,
    height: 900,
    /** No text on this frame goes below this size, in pixels. */
    minText: 13,
    /** One column when the frame is narrower than this. */
    stackBelow: 1000,
    /** Portrait width on the cover, and once it has moved up for the Current Work stop. */
    portraitFrom: 520,
    portraitTo: 250,
    portraitTopFrom: 0,
    portraitTopTo: -24,
    /** Phones keep Now Building under the opening, so the portrait shrinks less there. */
    stackPortraitRatio: 0.82,
    /** On phones, the gap kept between the quote and Now Building once the opening is done, in pixels. */
    stackGap: 44,
    /** Top of the name, role and quote at the Current Work stop. */
    identityTop: 236,
    /** Top of the Now Building block, under the quote. */
    workTop: 466,
  },
  portraitLayout: {
    naturalWidth: 1254,
    naturalHeight: 1254,
    /**
     * Top of the hair, as a fraction of the photo height.
     * The portrait is anchored on this line.
     */
    hairTopY: 0.2,
    /**
     * Soft oval. The face, hair and shoulders stay solid.
     * The black photo background falls away before the straight edges,
     * so no square edge or black box sits on the panels.
     */
    mask: {
      cx: 0.5,
      cy: 0.55,
      rx: 0.46,
      ry: 0.48,
      /** Opaque through this share of the oval. The rest fades to clear. */
      solid: 0.78,
    },
  },
  icons: {
    size: 36,
    /** Lift on hover and keyboard focus, in pixels. */
    lift: 2,
    /** Space between each mark and the name, in pixels. */
    nameGap: 14,
    linkedin: "#0A66C2",
    radius: 8,
  },
  /** Cover, then the settled center column. */
  cover: {
    hi: "Hi, I am",
    name: "Alper",
    line1: "I think work matters most when it serves a",
    vision: "vision",
    line2: "I want to build one, or join one.",
    scroll: "Scroll to explore",
  },
  center: {
    surname: "Bozkurt",
    role: "Tools programmer",
    quoteBefore: "Building tools that give designers",
    quoteEm: "more control",
    quoteAfter: "over what they make.",
  },
  /**
   * The Current Work stop: what I am building now, under the name.
   * `variant` picks one of two looks. Both share the same copy.
   *   "window"     the tool in a framed window beside the copy (default)
   *   "background" the tool fills the frame behind the name, dimmed
   * For a quick look at the other one, add ?work=background or
   * ?work=window to the address. Nothing on the page offers the switch.
   */
  currentWork: {
    variant: "window" as WorkVariant,
    status: "Now building",
    /** The name in Vanguard's stencil. The second part is set in Vanguard red. */
    titleA: "VAN",
    titleB: "GUARD",
    kicker: "A Unity tool for dungeon levels",
    lead: "Designers set goals for a level, and the tool keeps generating levels until one meets them.",
    castLine:
      "Before any player sees a level, a scout and three behavioural agents play it and report how it went.",
    cast: [
      { id: "scout", name: "Albert", role: "Scout", file: "scout.webp" },
      { id: "runner", name: "Rosa", role: "Runner", file: "agent-runner.webp" },
      { id: "killer", name: "Bruno", role: "Killer", file: "agent-killer.webp" },
      { id: "hunter", name: "Greta", role: "Hunter", file: "agent-hunter.webp" },
    ],
    nextLabel: "Next",
    next: "The agents' results will decide which level the tool returns.",
    linkLabel: "Explore the project",
    href: "https://github.com/AlperJoe/Automated-Playtesting-for-Dungeon-Level-Generator",
    /** Screenshot of Vanguard's level page with the VANGUARD tab open (level 233, from the repo's docs/screenshots). Without the file, the window shows a plain stand-in. */
    shot: "level-vanguard.webp",
    shotAlt: "Vanguard in the Unity editor: a generated dungeon level with the scout's and the agents' reports",
    standIn: "Screenshot: the level page with the VANGUARD tab",
    /** Vanguard's own colors, from its Theme.cs. */
    colors: {
      ink: "#121016",
      bone: "#EDE3CF",
      blood: "#C8352B",
      brass: "#D9A441",
    },
    /**
     * Layout at the 1440×900 stage, in pixels. The copy and the window span
     * the full 1296px under the quote, 72px from each side.
     */
    copyWidth: 510,
    windowWidth: 650,
    gap: 136,
    /** The background look: the column under the name is this wide. */
    centerWidth: 640,
    /** How bright the tool stays behind the name in the background look. */
    backgroundOpacity: 0.42,
  },
  assets: {
    portrait: `${import.meta.env.BASE_URL}assets/frame1/portrait-nocrown.jpg`,
    vanguard: `${import.meta.env.BASE_URL}assets/frame1/vanguard/`,
  },
  /**
   * Opening driven by the scroll. Progress is 0 at the cover and 1 at the full
   * frame. Each segment eases with easeInOutCubic.
   */
  scrollOpening: {
    /** Scroll distance from the cover to the full frame, in screen heights. */
    distance: 1,
  },
};
