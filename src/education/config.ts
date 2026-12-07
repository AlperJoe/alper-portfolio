/**
 * Every tunable for the Education frame: the two school cards that used to
 * close Frame 1, now on a page of their own with larger photos.
 */
export const educationConfig = {
  links: {
    buas: "https://www.buas.nl/en",
    bilkent: "https://www.bilkent.edu.tr",
  },
  /** Focus ring used by every keyboard-focusable control. */
  focus: "#F2EEE6",
  /**
   * The 1440×900 stage. `--k` scales every length with the frame, by the
   * tighter of width and height. Narrower than `stackBelow`, the cards sit
   * one under the other and the page grows.
   */
  stage: {
    width: 1440,
    height: 900,
    /** Each card is half the stage. */
    cardWidth: 720,
    /**
     * Each campus photo fills its half from top to bottom. The dark fade
     * runs from `fadeFrom` to `fadeTo` on the 900px stage, under the text,
     * and the photo is at full strength below it.
     */
    fadeFrom: 250,
    fadeTo: 430,
    /**
     * Where each photo is cropped, across. BUas keeps its church on the
     * left, and both keep their tree on the inner edge, so the two trees
     * read as two sides of one tree in the middle.
     */
    buasX: "30%",
    bilkentX: "20%",
    /**
     * How far each photo starts below the top of the frame, in stage
     * pixels. It shows the BUas spire under the text, and it sets the two
     * tree tops at the same height so they meet in the middle.
     */
    shiftBuas: 150,
    shiftBilkent: 100,
    /** Width of each card's text column. Wide enough for each course name and its code on one line. */
    copyWidth: 560,
    /**
     * School marks low in each outer corner, in stage pixels. The BUas mark
     * is a light two-line wordmark and the Bilkent mark a seal with bold
     * type, so the BUas one is set taller to look the same size.
     */
    crestBuas: 88,
    crestBilkent: 70,
    crestBottom: 56,
    /** No text on this frame goes below this size, in pixels. */
    minText: 13,
    stackBelow: 1000,
    /** How far each card slides in from the outside as the page arrives, in pixels. */
    cardSlide: 70,
  },
  research: {
    /** How long the panel takes to grow out and shrink back, in seconds. */
    duration: 0.45,
    /** Brightness of the frame behind the open panel. */
    dim: 0.3,
    blur: 3,
    maxWidth: 900,
    /** Tallest the panel may be, as a fraction of the frame height. */
    maxHeight: 0.88,
    navy: "#1B2030",
    border: "rgba(255, 255, 255, 0.15)",
    radius: 12,
    close: 48,
    /** Scale of the panel when it is still at the button. */
    fromScale: 0.08,
  },
  /**
   * The research panel. Live text, in place of the school work-plan pages.
   * Steps marked `done` show a small Done mark.
   */
  researchPlan: {
    title: "My research plan",
    doneLabel: "Done",
    intro:
      "I want a tool that builds dungeon levels the way a designer asks for them. Before a level reaches the designer, computer players with different play styles, called behavioural agents, play it to check that it works as asked.",
    steps: [
      {
        title: "Connect the level builder to simple controls",
        text: "I start from an existing dungeon generator, LevelScript by Bojan, and learn how it places rooms, enemies, items and the exit. Then I turn settings like the number of enemies and items into controls I can change on screen.",
        result: "Maps built from the settings on screen",
        done: true,
      },
      {
        title: "Turn the maps into a game",
        text: "The generator only draws maps. I add simple turn-based rules for moving, collecting treasure, fighting monsters and reaching the exit, so the computer players have a game to play.",
        result: "Playable dungeon levels",
        done: true,
      },
      {
        title: "Build the first computer player",
        text: "I design one player with a clear style from research, such as a Treasure Collector or a Monster Killer, and give it a way to choose its moves. I test it until it plays in that style.",
        result: "A computer player that plays as intended",
        done: true,
      },
      {
        title: "Pick one goal and how to check it",
        text: "I choose one goal that describes how a level should play. I decide which computer players test it, and which results indicate that the goal has been met, such as how much treasure they collect and whether they reach the exit.",
        result: "Which players test it, and which results count",
        done: true,
      },
      {
        title: "Find a level that meets the goal",
        text: "The chosen players play many generated levels. The tool returns the level whose results meet the goal, and shows whether each player succeeded or failed.",
        result: "A matching level, with each player's result",
      },
      {
        title: "Grow to three goals",
        text: "I add two more goals, each with its own players and checks, and make all three selectable on screen.",
        result: "Pick a goal, and a matching level comes back",
      },
      {
        title: "Let the tool create the players",
        text: "Until this step I build the players by hand. Now the tool creates the right players by itself from the goal the designer picks, and I compare its results with the hand-made ones.",
        result: "Goal in, players created, level out",
      },
    ] as ReadonlyArray<{ title: string; text: string; result: string; done?: boolean }>,
    footer: "Alper Bozkurt, Master Game Technology, Breda University of Applied Sciences",
  },
  /** The small line under each title: when and where each degree is. */
  place: {
    buas: { years: "2026 – now", city: "Breda, Netherlands" },
    bilkent: { years: "2018 – 2025", city: "Ankara, Turkey" },
  },
  buas: {
    title: "Master Game Technology",
    subtitle: "What I am doing",
    /** The research areas, from the CV, in the same layout as the Bilkent courses. */
    areas: ["Game AI", "Procedural generation", "Automated playtesting"],
    invite: "Explore my research",
    /**
     * Small progress mark beside What I am doing, with Explore my research
     * under it, counted from the steps marked done in the research plan.
     * It opens the plan too.
     */
    progressLabel: "Research plan",
    progressText: (done: number, total: number) => `${done} of ${total} steps done`,
    /**
     * First and second supervisor, as a line in the research panel's footer.
     * The line stays hidden until both names are filled in.
     */
    supervisorsLabel: "Supervisors",
    supervisors: ["Rik Leenknegt", "Thomas Buijtenweg"] as string[],
  },
  bilkent: {
    title: "BSc Computer Engineering",
  },
  /** Subtitle under the Bilkent title, and the note its marker opens. */
  bilkentWhy: {
    line: "These courses made me love this work.",
    label: "Read more",
    paragraphs: [
      "What I loved about Algorithms I was figuring out how to adapt an algorithm I already knew. A problem would come with its own constraints, so I had to understand which parts of the original solution I could keep and what I needed to change to make it efficient for this particular case.",
      "In Automata Theory and Formal Languages, I liked being able to design a whole system on paper. I could draw the states a machine could be in, decide what would move it from one state to another, and trace what it would do. That gave me a way to think through how a system should work before getting into the details of writing it.",
      "What drew me to Reinforcement Learning and Dynamic Programming was how much the design of a learning system can shape the behaviour of an agent. I could choose what information the agent had, which actions it could take, and what counted as a reward. The part I found fascinating was seeing what it actually learned to do, then figuring out which of my choices had led to that behaviour.",
    ],
    highlights: ["adapt an algorithm", "design a whole system on paper", "shape the behaviour"],
  },
  courses: [
    {
      code: "EEE 448",
      name: "Reinforcement Learning and Dynamic Programming",
      href: "https://catalog.bilkent.edu.tr/course/c14448.html",
    },
    {
      code: "CS 476",
      name: "Automata Theory and Formal Languages",
      href: "https://www.cs.bilkent.edu.tr/~dibeklioglu/teaching/cs476/",
    },
    {
      code: "CS 473",
      name: "Algorithms I",
      href: "https://www.cs.bilkent.edu.tr/~ugur/teaching/cs473/",
    },
  ],
  assets: {
    buasCampus: `${import.meta.env.BASE_URL}assets/frame1/buas-scene.jpg`,
    buasLogo: `${import.meta.env.BASE_URL}assets/buas-logo.png`,
    bilkentCampus: `${import.meta.env.BASE_URL}assets/frame1/bilkent-scene.jpg`,
    bilkentLogo: `${import.meta.env.BASE_URL}assets/bilkent-logo.png`,
  },
};
