/**
 * Ausführung eines Programms in der Miniwelt (rein, testbar).
 *
 * Das Programm läuft einmal vollständig mit dem Interpreter der Lehrsprache
 * (Kern `sim-core/info`); jeder Schritt wird mit Welt, Variablen,
 * Aufrufstapel und einem Satz aufgezeichnet. Die Anzeige liest nur diese
 * Schritte (docs/agenten/QUALITAET-INFORMATIK.md 2.1).
 */
import {
  customError,
  errorMessage,
  Interpreter,
  LangError,
  parseProgram,
  printExpr,
  repr,
  StepRecorder,
  txt,
  UserFunc,
  walkStmts,
  type Builtin,
  type Program,
  type Step,
  type Stmt,
  type TraceEvent,
  type Txt,
  type Value,
} from "../../../sim-core/info";
import type { Goal } from "./levels";
import {
  cellIndex,
  cloneWorld,
  coinsLeft,
  DIR_NAME,
  DX,
  DY,
  isClear,
  paintMatches,
  turnLeft,
  turnRight,
  type Dir,
  type World,
} from "./world";

/** Schrittgrenze des Interpreters in dieser Simulation (Steckbrief). */
export const MAX_STEPS = 2000;

export interface VarRow {
  name: string;
  value: string;
  /** Vorheriger Wert, wenn sich der Wert in diesem Schritt geändert hat. */
  old: string | null;
  /** Gerade neu angelegt oder geändert. */
  changed: boolean;
  /** `null` = Hauptprogramm, sonst Name des eigenen Befehls. */
  scope: string | null;
}

export type StepKind =
  | "start"
  | "cmd"
  | "cond"
  | "for"
  | "assign"
  | "def"
  | "call"
  | "return"
  | "else"
  | "print"
  | "error"
  | "end"
  | "other";

export interface RState {
  world: World;
  vars: VarRow[];
  /** Aufrufstapel von außen nach innen, z. B. ['Hauptprogramm', 'step(2)']. */
  stack: { de: string; en: string }[];
  output: string[];
  kind: StepKind;
  /** Roboter ist gegen eine Wand gestoßen. */
  bump: boolean;
}

export const ROBOT_COMMANDS = [
  "move",
  "turn_left",
  "turn_right",
  "pick",
  "put",
  "paint",
] as const;
export const SENSORS = [
  "front_is_clear",
  "left_is_clear",
  "right_is_clear",
  "on_coin",
  "on_goal",
  "is_painted",
] as const;

export interface RunOutcome {
  steps: Step<RState>[];
  error: LangError | null;
  output: string[];
  /** Welt am Ende. */
  world: World;
  /** Ziele des Levels erfüllt (und kein Fehler). */
  success: boolean;
  /** Satz zum Ergebnis. */
  verdict: Txt;
  commands: number;
  conditions: number;
  /** Schritte des Interpreters (Anweisungen, Bedingungen, Durchläufe). */
  interpSteps: number;
}

/** Zahl der Blöcke im Programm (Anweisungen ohne das Füllwort `pass`). */
export function blockCount(program: Program | null): number {
  if (!program) return 0;
  let n = 0;
  for (const s of walkStmts(program.body)) if (s.k !== "pass") n++;
  return n;
}

/** Programmtext lesen; Schreibfehler als `error`. */
export function readProgram(source: string): {
  program: Program | null;
  error: LangError | null;
} {
  try {
    return { program: parseProgram(source), error: null };
  } catch (e) {
    if (e instanceof LangError) return { program: null, error: e };
    throw e;
  }
}

/** Bedingungen und Schleifen je Zeile (für die Sätze der Schritte). */
function headerTexts(program: Program): Map<number, string> {
  const map = new Map<number, string>();
  for (const s of walkStmts(program.body)) {
    if (s.k === "if")
      s.branches.forEach((b) => map.set(b.line, printExpr(b.cond)));
    if (s.k === "while") map.set(s.line, printExpr(s.cond));
    if (s.k === "for") map.set(s.line, printExpr(s.iter));
  }
  return map;
}

function stmtAt(program: Program, line: number): Stmt | undefined {
  for (const s of walkStmts(program.body))
    if (s.line === line && s.k !== "if") return s;
  return undefined;
}

const MAIN = txt("Hauptprogramm", "main program");

/**
 * Programm in einer Welt ausführen und alle Schritte aufzeichnen.
 * `expectPrint`: erwartete letzte Ausgabe für das Ziel `print`.
 */
export function runOnWorld(
  program: Program,
  start: World,
  goals: readonly Goal[],
  expectPrint?: string,
): RunOutcome {
  const world = cloneWorld(start);
  const rec = new StepRecorder<RState>(
    ["commands", "conditions", "steps"],
    6000,
  );
  const heads = headerTexts(program);
  let lastAssign: {
    name: string;
    scope: string | null;
    old: string | null;
  } | null = null;
  let bump = false;
  let it: Interpreter;

  const varRows = (): VarRow[] => {
    const rows: VarRow[] = [];
    const add = (vars: Map<string, Value>, scope: string | null) => {
      for (const [name, v] of vars) {
        if (v instanceof UserFunc) continue;
        const changed =
          !!lastAssign &&
          lastAssign.name === name &&
          lastAssign.scope === scope;
        rows.push({
          name,
          value: repr(v),
          old: changed ? lastAssign!.old : null,
          changed,
          scope,
        });
      }
    };
    add(it.globals, null);
    const f = it.frame;
    if (f.name !== null) add(f.vars, f.name);
    return rows;
  };
  const stack = (): { de: string; en: string }[] => [
    MAIN,
    ...it.frames
      .slice(1)
      .map((f) => ({
        de: `${f.name} (aufgerufen in Zeile ${f.callLine})`,
        en: `${f.name} (called in line ${f.callLine})`,
      })),
  ];
  const emit = (kind: StepKind, line: number, text: Txt) => {
    rec.count("steps");
    rec.emit(
      {
        world: cloneWorld(world),
        vars: varRows(),
        stack: stack(),
        output: [...it.output],
        kind,
        bump,
      },
      line,
      text,
    );
    bump = false;
    lastAssign = null;
  };

  const here = () => cellIndex(world, world.x, world.y);
  const cmd = (name: string, fn: () => void): Builtin => ({
    kind: "builtin",
    name,
    min: 0,
    max: 0,
    fn: () => {
      fn();
      return null;
    },
  });
  const sensor = (name: string, fn: () => boolean): Builtin => ({
    kind: "builtin",
    name,
    min: 0,
    max: 0,
    fn: () => fn(),
  });
  const builtins: Builtin[] = [
    cmd("move", () => {
      if (!isClear(world, world.dir)) {
        bump = true;
        throw customError(
          `Vor dem Roboter ist eine Wand (Blick nach ${DIR_NAME.de[world.dir]}). Er bleibt stehen.`,
          `There is a wall in front of the robot (facing ${DIR_NAME.en[world.dir]}). It stops.`,
        );
      }
      world.x += DX[world.dir];
      world.y += DY[world.dir];
    }),
    cmd("turn_left", () => {
      world.dir = turnLeft(world.dir);
    }),
    cmd("turn_right", () => {
      world.dir = turnRight(world.dir);
    }),
    cmd("pick", () => {
      const i = here();
      if (world.coins[i]! <= 0)
        throw customError(
          "Auf diesem Feld liegt keine Münze.",
          "There is no coin on this square.",
        );
      world.coins[i]!--;
      world.bag++;
    }),
    cmd("put", () => {
      if (world.bag <= 0)
        throw customError(
          "Der Roboter hat keine Münze im Beutel.",
          "The robot has no coin in its bag.",
        );
      world.bag--;
      world.coins[here()]!++;
    }),
    cmd("paint", () => {
      world.painted[here()] = true;
    }),
    sensor("front_is_clear", () => isClear(world, world.dir)),
    sensor("left_is_clear", () => isClear(world, turnLeft(world.dir))),
    sensor("right_is_clear", () => isClear(world, turnRight(world.dir))),
    sensor("on_coin", () => world.coins[here()]! > 0),
    sensor("on_goal", () => world.goal === here()),
    sensor("is_painted", () => world.painted[here()]!),
  ];

  const onEvent = (e: TraceEvent) => {
    switch (e.k) {
      case "builtin": {
        if (!(ROBOT_COMMANDS as readonly string[]).includes(e.name)) return;
        rec.count("commands");
        emit("cmd", e.line, commandText(e.name, world));
        return;
      }
      case "stmt": {
        const s = e.stmt;
        if (s.k === "expr" && s.e.k === "call" && s.e.fn.k === "name") {
          const n = s.e.fn.id;
          if (
            (ROBOT_COMMANDS as readonly string[]).includes(n) ||
            n === "print" ||
            it.globals.get(n) instanceof UserFunc
          )
            return;
        }
        if (s.k === "assign" || s.k === "aug") {
          // Satz aus dem letzten Zuweisungsereignis
          return;
        }
        if (s.k === "pass") return;
        emit(
          "other",
          e.line,
          txt(`Zeile ${e.line} ausgeführt.`, `Line ${e.line} executed.`),
        );
        return;
      }
      case "assign": {
        const scope = it.frame.name;
        const isParam = scope !== null && stmtAt(program, e.line)?.k === "def";
        const forVar = stmtAt(program, e.line)?.k === "for";
        if (forVar) return; // steht im Satz des Durchlaufs
        lastAssign = {
          name: e.name,
          scope,
          old: e.old === undefined ? null : repr(e.old),
        };
        const v = repr(e.value);
        if (isParam) {
          emit(
            "assign",
            e.line,
            txt(
              `Angabe ${e.name} = ${v} (Wert aus dem Aufruf).`,
              `Parameter ${e.name} = ${v} (value from the call).`,
            ),
          );
        } else if (e.old === undefined) {
          emit(
            "assign",
            e.line,
            txt(
              `Neue Variable ${e.name} bekommt den Wert ${v}.`,
              `New variable ${e.name} gets the value ${v}.`,
            ),
          );
        } else {
          const o = repr(e.old);
          emit(
            "assign",
            e.line,
            txt(
              `${e.name} war ${o}, bekommt jetzt den Wert ${v}. (Zuweisung, keine Gleichung)`,
              `${e.name} was ${o}, now gets the value ${v}. (assignment, not an equation)`,
            ),
          );
        }
        return;
      }
      case "cond": {
        rec.count("conditions");
        const c = heads.get(e.line) ?? "";
        const val = e.value ? "True" : "False";
        let de: string;
        let en: string;
        if (e.kw === "while") {
          de = e.value
            ? `while ${c}: ${val} → der eingerückte Teil läuft (noch einmal).`
            : `while ${c}: ${val} → die Schleife endet.`;
          en = e.value
            ? `while ${c}: ${val} → the indented part runs (again).`
            : `while ${c}: ${val} → the loop ends.`;
        } else {
          de = e.value
            ? `${e.kw} ${c}: ${val} → der eingerückte Teil läuft einmal.`
            : `${e.kw} ${c}: ${val} → wird übersprungen.`;
          en = e.value
            ? `${e.kw} ${c}: ${val} → the indented part runs once.`
            : `${e.kw} ${c}: ${val} → skipped.`;
        }
        emit("cond", e.line, txt(de, en));
        return;
      }
      case "else":
        emit(
          "else",
          e.line,
          txt(
            "Keine Bedingung trifft zu → else-Teil.",
            "No condition is true → else part.",
          ),
        );
        return;
      case "for": {
        const head = heads.get(e.line) ?? "";
        const simple = /^range\([^,]+\)$/.test(head);
        emit(
          "for",
          e.line,
          simple
            ? txt(
                `repeat: Durchlauf ${e.iteration} von ${e.total} (${e.var} = ${repr(e.value)}).`,
                `repeat: pass ${e.iteration} of ${e.total} (${e.var} = ${repr(e.value)}).`,
              )
            : txt(
                `for: Durchlauf ${e.iteration} von ${e.total}, ${e.var} = ${repr(e.value)}.`,
                `for: pass ${e.iteration} of ${e.total}, ${e.var} = ${repr(e.value)}.`,
              ),
        );
        return;
      }
      case "def":
        emit(
          "def",
          e.line,
          txt(
            `Befehl ${e.name} ist jetzt festgelegt – noch nicht ausgeführt. Der Roboter bewegt sich nicht.`,
            `Command ${e.name} is now defined – not run yet. The robot does not move.`,
          ),
        );
        return;
      case "call": {
        const args = e.args.map(repr).join(", ");
        emit(
          "call",
          e.line,
          txt(
            `Aufruf ${e.name}(${args}): Sprung in den eigenen Befehl.`,
            `Call ${e.name}(${args}): jump into the own command.`,
          ),
        );
        return;
      }
      case "return":
        emit(
          "return",
          e.line,
          txt(
            `${e.name} ist fertig: zurück zu Zeile ${e.callLine}.`,
            `${e.name} is finished: back to line ${e.callLine}.`,
          ),
        );
        return;
      case "print":
        emit(
          "print",
          e.line,
          txt(`print gibt ${e.text} aus.`, `print outputs ${e.text}.`),
        );
        return;
      default:
        return;
    }
  };

  it = new Interpreter(program, { builtins, maxSteps: MAX_STEPS, onEvent });
  rec.emit(
    {
      world: cloneWorld(world),
      vars: [],
      stack: [MAIN],
      output: [],
      kind: "start",
      bump: false,
    },
    0,
    startText(world),
  );
  const result = it.run();
  let success = false;
  let verdict: Txt;
  if (result.error) {
    const msg = {
      de: errorMessage(result.error, "de"),
      en: errorMessage(result.error, "en"),
    };
    emitFinal("error", result.error.line, msg);
    verdict = msg;
  } else {
    const check = checkGoals(start, world, goals, result.output, expectPrint);
    success = check.ok;
    verdict = check.text;
    emitFinal("end", 0, check.text);
  }
  function emitFinal(kind: StepKind, line: number, text: Txt) {
    rec.emit(
      {
        world: cloneWorld(world),
        vars: varRows(),
        stack: stack(),
        output: [...it.output],
        kind,
        bump,
      },
      line,
      text,
    );
  }
  return {
    steps: rec.steps,
    error: result.error,
    output: result.output,
    world,
    success,
    verdict,
    commands: rec.get("commands"),
    conditions: rec.get("conditions"),
    interpSteps: result.steps,
  };
}

function startText(w: World): Txt {
  return txt(
    `Start: Der Roboter schaut nach ${DIR_NAME.de[w.dir]}.`,
    `Start: the robot faces ${DIR_NAME.en[w.dir]}.`,
  );
}

function commandText(name: string, w: World): Txt {
  switch (name) {
    case "move":
      return txt(
        `move(): ein Feld nach ${DIR_NAME.de[w.dir]}.`,
        `move(): one square ${DIR_NAME.en[w.dir]}.`,
      );
    case "turn_left":
      return txt(
        `turn_left(): Vierteldrehung nach links, Blick jetzt nach ${DIR_NAME.de[w.dir]}.`,
        `turn_left(): quarter turn left, now facing ${DIR_NAME.en[w.dir]}.`,
      );
    case "turn_right":
      return txt(
        `turn_right(): Vierteldrehung nach rechts, Blick jetzt nach ${DIR_NAME.de[w.dir]}.`,
        `turn_right(): quarter turn right, now facing ${DIR_NAME.en[w.dir]}.`,
      );
    case "pick":
      return txt(
        `pick(): Münze aufgehoben (im Beutel: ${w.bag}).`,
        `pick(): coin picked up (in the bag: ${w.bag}).`,
      );
    case "put":
      return txt(
        `put(): Münze abgelegt (im Beutel: ${w.bag}).`,
        `put(): coin put down (in the bag: ${w.bag}).`,
      );
    default:
      return txt("paint(): Feld gefärbt.", "paint(): square painted.");
  }
}

/** Sind die Ziele erfüllt? Satz nennt, was fehlt. */
export function checkGoals(
  start: World,
  end: World,
  goals: readonly Goal[],
  output: readonly string[],
  expectPrint?: string,
): { ok: boolean; text: Txt } {
  const missing: Txt[] = [];
  for (const g of goals) {
    if (g === "reach" && end.goal !== cellIndex(end, end.x, end.y))
      missing.push(
        txt(
          "Der Roboter steht nicht auf dem Ziel.",
          "The robot is not on the goal.",
        ),
      );
    if (g === "coins") {
      const left = coinsLeft(end);
      if (left > 0)
        missing.push(
          txt(
            `Es liegen noch ${left} Münze${left === 1 ? "" : "n"} in der Welt.`,
            `${left} coin${left === 1 ? "" : "s"} still lie${left === 1 ? "s" : ""} in the world.`,
          ),
        );
    }
    if (g === "paint" && !paintMatches(end)) {
      const wrong = end.painted.filter((p, i) => p && !end.target[i]).length;
      const todo = end.target.filter((t, i) => t && !end.painted[i]).length;
      missing.push(
        txt(
          `Noch ${todo} Feld${todo === 1 ? "" : "er"} zu färben, ${wrong} falsch gefärbt.`,
          `${todo} square${todo === 1 ? "" : "s"} still to paint, ${wrong} painted wrongly.`,
        ),
      );
    }
    if (g === "print") {
      const want = expectPrint ?? String(coinsLeft(start));
      const got = output[output.length - 1];
      if (got !== want)
        missing.push(
          got === undefined
            ? txt(
                `Es wurde nichts ausgegeben (erwartet: ${want}).`,
                `Nothing was output (expected: ${want}).`,
              )
            : txt(
                `Ausgabe ${got}, erwartet ${want}.`,
                `Output ${got}, expected ${want}.`,
              ),
        );
    }
  }
  if (goals.includes("free"))
    return { ok: true, text: txt("Programm fertig.", "Program finished.") };
  if (missing.length === 0)
    return {
      ok: true,
      text: txt("Geschafft: Ziel erreicht.", "Done: goal reached."),
    };
  return {
    ok: false,
    text: {
      de: `Programm fertig, aber noch nicht gelöst: ${missing.map((m) => m.de).join(" ")}`,
      en: `Program finished but not solved yet: ${missing.map((m) => m.en).join(" ")}`,
    },
  };
}

/** Programm in allen Testwelten eines Levels ausführen. */
export function runAll(
  source: string,
  worlds: readonly World[],
  goals: readonly Goal[],
): { syntax: LangError | null; runs: RunOutcome[]; program: Program | null } {
  const { program, error } = readProgram(source);
  if (!program) return { syntax: error, runs: [], program: null };
  return {
    syntax: null,
    runs: worlds.map((w) => runOnWorld(program, w, goals)),
    program,
  };
}

/** Richtung nach einer Folge von Drehungen (für Aufgaben). */
export function dirAfter(dir: Dir, turns: readonly ("L" | "R")[]): Dir {
  return turns.reduce<Dir>(
    (d, t) => (t === "L" ? turnLeft(d) : turnRight(d)),
    dir,
  );
}
