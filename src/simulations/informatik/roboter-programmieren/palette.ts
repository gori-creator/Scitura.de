/**
 * Blöcke der Palette, ihre Farben und die Vorschläge für Felder.
 *
 * Jeder Block ist ein Stück Lehrsprache (Python-nahe Teilmenge); der
 * Block-Editor des Kerns zeigt den Baum als Blöcke. Eigene Befehle (`def`)
 * erscheinen nach dem Festlegen als weitere Blöcke in der Gruppe „Eigene“.
 */
import {
  printExpr,
  txt,
  walkStmts,
  type FieldOption,
  type PaletteCategory,
  type PaletteItem,
  type SlotRole,
  type Stmt,
  type Txt,
} from "../../../sim-core/info";
import { ROBOT_COMMANDS, SENSORS } from "./model";

export const CATEGORIES: PaletteCategory[] = [
  { id: "robot", label: txt("Roboter", "Robot"), series: 0 },
  { id: "control", label: txt("Steuerung", "Control"), series: 3 },
  { id: "data", label: txt("Variablen", "Variables"), series: 2 },
  { id: "func", label: txt("Eigene", "Own"), series: 4 },
];

/** Alle Blöcke, die ein Level erlauben kann (IDs in `levels.ts`). */
export const PALETTE: Record<string, PaletteItem> = {
  move: {
    id: "move",
    code: "move()",
    category: "robot",
    hint: txt("1 Feld vor", "1 square ahead"),
  },
  left: {
    id: "left",
    code: "turn_left()",
    category: "robot",
    hint: txt("Vierteldrehung links", "quarter turn left"),
  },
  right: {
    id: "right",
    code: "turn_right()",
    category: "robot",
    hint: txt("Vierteldrehung rechts", "quarter turn right"),
  },
  pick: {
    id: "pick",
    code: "pick()",
    category: "robot",
    hint: txt("Münze aufheben", "pick up a coin"),
  },
  put: {
    id: "put",
    code: "put()",
    category: "robot",
    hint: txt("Münze ablegen", "put down a coin"),
  },
  paint: {
    id: "paint",
    code: "paint()",
    category: "robot",
    hint: txt("Feld färben", "paint the square"),
  },
  repeat: {
    id: "repeat",
    code: "for i in range(4):\n    pass",
    category: "control",
    hint: txt("genau n-mal", "exactly n times"),
  },
  while: {
    id: "while",
    code: "while front_is_clear():\n    pass",
    category: "control",
    hint: txt("solange die Bedingung gilt", "as long as the condition holds"),
  },
  if: {
    id: "if",
    code: "if on_coin():\n    pass",
    category: "control",
    hint: txt("einmal prüfen", "check once"),
  },
  ifelse: {
    id: "ifelse",
    code: "if front_is_clear():\n    pass\nelse:\n    pass",
    category: "control",
    hint: txt("sonst der zweite Teil", "otherwise the second part"),
  },
  var: {
    id: "var",
    code: "count = 0",
    category: "data",
    hint: txt("Variable anlegen", "create a variable"),
  },
  inc: {
    id: "inc",
    code: "count = count + 1",
    category: "data",
    hint: txt("um 1 erhöhen", "increase by 1"),
  },
  print: {
    id: "print",
    code: "print(count)",
    category: "data",
    hint: txt("Wert ausgeben", "output a value"),
  },
  def: {
    id: "def",
    code: "def turn_around():\n    pass",
    category: "func",
    hint: txt("eigenen Befehl festlegen", "define an own command"),
  },
  defp: {
    id: "defp",
    code: "def step(h):\n    pass",
    category: "func",
    hint: txt("mit Angabe (Parameter)", "with a parameter"),
  },
};

/** Palette eines Levels plus Aufrufe der eigenen Befehle im Programm. */
export function paletteFor(
  ids: readonly string[],
  body: readonly Stmt[],
): PaletteItem[] {
  const items = ids
    .map((id) => PALETTE[id])
    .filter((p): p is PaletteItem => !!p);
  for (const d of userDefs(body)) {
    const args = d.params.map(() => "1").join(", ");
    items.push({
      id: `call-${d.name}`,
      code: `${d.name}(${args})`,
      category: "func",
      hint: txt("eigener Befehl", "own command"),
    });
  }
  return items;
}

export function userDefs(
  body: readonly Stmt[],
): { name: string; params: string[] }[] {
  const out: { name: string; params: string[] }[] = [];
  for (const s of body)
    if (s.k === "def" && !out.some((d) => d.name === s.name))
      out.push({ name: s.name, params: s.params });
  return out;
}

const COMMAND_SET = new Set<string>(ROBOT_COMMANDS);

/** Kategorie (Farbe) eines Blocks im Programm. */
export function categoryOf(s: Stmt): string {
  switch (s.k) {
    case "expr":
      if (s.e.k === "call" && s.e.fn.k === "name") {
        const n = s.e.fn.id;
        if (COMMAND_SET.has(n)) return "robot";
        if (n === "print") return "data";
        return "func";
      }
      return "data";
    case "for":
    case "while":
    case "if":
    case "break":
    case "continue":
    case "pass":
      return "control";
    case "def":
    case "return":
      return "func";
    default:
      return "data";
  }
}

/** Namen von Variablen (Zuweisungen, Schleifenvariablen, Parameter) im Programm. */
export function variableNames(body: readonly Stmt[]): string[] {
  const names = new Set<string>();
  for (const s of walkStmts(body)) {
    if (s.k === "assign")
      for (const t of s.targets) if (t.k === "name") names.add(t.id);
    if (s.k === "aug" && s.target.k === "name") names.add(s.target.id);
    if (s.k === "def") for (const p of s.params) names.add(p);
  }
  return [...names];
}

/** Parameter des eigenen Befehls, in dem `stmt` steht (für Vorschläge im Körper). */
function paramsAround(body: readonly Stmt[], stmt: Stmt): string[] {
  for (const s of body) {
    if (s.k !== "def") continue;
    for (const inner of walkStmts(s.body)) if (inner === stmt) return s.params;
  }
  return [];
}

const opt = (code: string): FieldOption => ({ code });

/**
 * Vorschläge für ein Feld. Zahlen bei Wiederholungen, Sensoren (auch mit
 * `not`) bei Bedingungen, Variablen und kleine Rechnungen bei Werten.
 */
export function fieldOptions(
  body: readonly Stmt[],
  role: SlotRole,
  stmt: Stmt,
): FieldOption[] {
  const vars = variableNames(body);
  const params = paramsAround(body, stmt);
  switch (role) {
    case "count": {
      const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => opt(String(n)));
      return [
        ...nums,
        ...params.map(opt),
        ...vars.filter((n) => !params.includes(n)).map(opt),
      ];
    }
    case "cond": {
      const sensors = SENSORS.map((s) => opt(`${s}()`));
      const negated = SENSORS.map((s) => opt(`not ${s}()`));
      const compare = vars
        .slice(0, 2)
        .flatMap((n) => [opt(`${n} < 3`), opt(`${n} == 0`)]);
      return [...sensors, ...negated, ...compare];
    }
    case "value": {
      const base = ["0", "1"];
      const out = [...base.map(opt)];
      for (const n of vars) out.push(opt(n), opt(`${n} + 1`), opt(`${n} - 1`));
      return out;
    }
    case "target": {
      const out = vars.length ? vars : ["count"];
      for (const extra of ["count", "steps", "n"])
        if (!out.includes(extra)) out.push(extra);
      return out.map(opt);
    }
    case "arg":
      return [...["1", "2", "3", "4", "5"].map(opt), ...vars.map(opt)];
    case "iter":
      return ["range(4)", "range(1, 4)", "range(3)"].map(opt);
    default:
      return [];
  }
}

/** Kurzer Hinweis neben einem Block im Programm. */
export function hintOf(s: Stmt): Txt | null {
  if (s.k === "expr" && s.e.k === "call" && s.e.fn.k === "name") {
    const n = s.e.fn.id;
    const item = Object.values(PALETTE).find((p) => p.code === `${n}()`);
    if (item?.hint) return item.hint;
    if (n === "print") return txt("Ausgabe", "output");
    return null;
  }
  if (s.k === "while")
    return txt("prüft vor jedem Durchlauf", "checks before every pass");
  if (s.k === "if") return txt("prüft genau einmal", "checks exactly once");
  if (s.k === "def")
    return txt("legt fest, führt nicht aus", "defines, does not run");
  if (s.k === "assign" && s.values[0]) {
    const v = printExpr(s.values[0]);
    const t = s.targets[0];
    if (t?.k === "name" && v.startsWith(`${t.id} `))
      return txt("Zuweisung: rechts zuerst", "assignment: right side first");
  }
  return null;
}
