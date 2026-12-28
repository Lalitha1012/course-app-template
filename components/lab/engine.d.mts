export type LabLang = "java" | "javascript" | "python" | "yaml" | "text";
export type LabTest = {
  /** Statements to run first, e.g. "Stack s = new Stack(); s.push(4);" */
  setup?: string;
  /** Expression whose value is checked, e.g. "sum(3)". Leave it out to check what the program prints.
   *  For yaml and text it is JavaScript about the file, e.g. get("spec.replicas"). See public/labs/config.js. */
  call?: string;
  /** What the program can read from the keyboard */
  input?: string;
  /** The right value, written the way the language prints it, or the right output */
  expect: string;
  /** Short plain-words name, e.g. "an empty list" */
  name?: string;
  /** Hidden tests show only pass or fail, so nobody can code to the answer */
  hidden?: boolean;
};
export type LabResult = {
  pass: boolean; got?: string; printed: string; error?: string; line?: number;
  timeout?: boolean; flood?: boolean; broken?: string; stopped?: boolean;
};
export type LabProblem = { line?: number; message: string };
export type LabRun = {
  results: LabResult[]; stopped: boolean;
  /** compiler messages */ compile?: LabProblem[];
  /** the code compiles, but a test can't call it */ signature?: boolean;
  /** nothing to run */ noMain?: boolean;
  /** the runner itself failed to load */ broken?: string;
};
export type LabJob = { lang: LabLang; code: string; tests: LabTest[]; files?: Record<string, string>; helpers?: string; echo?: boolean };
export function createEngine(spawn: (name: string) => Worker): {
  run(job: LabJob, on?: { status?: (s: "loading" | "compiling" | "running") => void; test?: (i: number, r: LabResult) => void }): Promise<LabRun>;
  stop(): void;
};
export function sameValue(got: string, want: string, lang: LabLang): boolean;
export function sameOutput(got: string, want: string): boolean;
