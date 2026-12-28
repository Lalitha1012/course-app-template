/**
 * COURSE SETTINGS: change this file first.
 * Everything that names the course, its colors, its levels and its phases lives here.
 */
export const course = {
  /** Short code shown in the header, e.g. "JAVA 101", "NET 110", "SEC 201" */
  code: "SAMPLE 101",
  /** Full course name */
  title: "Sample Course",
  /** Home page headline: plain text, highlighted word, ending */
  headline: ["Learn by ", "playing", "."] as [string, string, string],
  /** One line for search engines and link previews */
  description: "Interactive, game-based lessons with a cheat sheet for every unit.",
  /** Emoji used as the logo and browser tab icon */
  logo: "🎓",
  /** Language the site is written in (HTML lang code): "en", "es", "fr", "hi", "ar" ... */
  lang: "en",
  /** "rtl" for Arabic, Hebrew, Urdu ... */
  dir: "ltr" as "ltr" | "rtl",
  /** Voice used by read-aloud and voice commands: "en-US", "es-MX", "fr-FR", "hi-IN" ... */
  voice: "en-US",
  /** Label on code boxes: "JAVA", "PYTHON", "YAML", "TERMINAL" ... Any box can override it. */
  codeLabel: "CODE",
  /** Unique per course, letters and dashes only. Progress is saved in the browser under this name. */
  storageKey: "sample-101",
};

/** Brand colors. Keep brand and navy dark enough for white text on top. */
export const theme = {
  brand: "#1f5fbf",
  brandLight: "#3b82d6",
  brandSoft: "#e8f1fb",
  header: "#0b2f63",
  headerHover: "#123f80",
};

/** Sections of the course map, in order. tone: pink | blue | teal | violet | orange | green */
export const PHASES = [
  { name: "Data Structures", tone: "violet", desc: "Sample unit: stacks" },
  { name: "Java", tone: "orange", desc: "Sample unit: for loops" },
  { name: "JavaScript", tone: "blue", desc: "Sample unit: click events" },
  { name: "Data Analysis", tone: "green", desc: "Sample unit: averages and outliers" },
  { name: "Networking", tone: "teal", desc: "Sample unit: IP addresses and subnets" },
  { name: "Kubernetes", tone: "pink", desc: "Sample unit: pods and Deployments" },
  { name: "Cybersecurity", tone: "orange", desc: "Sample unit: password guessing" },
] as const;

/** Player levels. Rename them to fit the subject; keep the first at 0 XP. */
export const LEVELS = [
  { xp: 0, name: "Rookie" },
  { xp: 100, name: "Explorer" },
  { xp: 250, name: "Builder" },
  { xp: 500, name: "Fixer" },
  { xp: 900, name: "Problem Solver" },
  { xp: 1400, name: "Wizard" },
  { xp: 2000, name: "Legend" },
];
