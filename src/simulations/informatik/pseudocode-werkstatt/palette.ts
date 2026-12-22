/**
 * Blöcke der Palette (Block-Ansicht desselben Programms), ihre Farben und
 * Vorschläge für Felder. Jeder Block ist ein Stück Lehrsprache; eigene
 * Funktionen erscheinen nach dem Festlegen als weitere Blöcke.
 */
import { printExpr, txt, walkStmts, type FieldOption, type PaletteCategory, type PaletteItem, type SlotRole, type Stmt, type Txt } from '../../../sim-core/info';

export const CATEGORIES: PaletteCategory[] = [
  { id: 'data', label: txt('Variablen', 'Variables'), series: 2 },
  { id: 'control', label: txt('Steuerung', 'Control'), series: 3 },
  { id: 'list', label: txt('Listen, Texte', 'Lists, texts'), series: 0 },
  { id: 'func', label: txt('Funktionen', 'Functions'), series: 4 },
];

export const PALETTE: PaletteItem[] = [
  { id: 'var', code: 'x = 0', category: 'data', hint: txt('Variable anlegen', 'create a variable') },
  { id: 'inc', code: 'x = x + 1', category: 'data', hint: txt('rechts zuerst', 'right side first') },
  { id: 'print', code: 'print(x)', category: 'data', hint: txt('Wert ausgeben', 'output a value') },
  { id: 'if', code: 'if x > 0:\n    pass', category: 'control', hint: txt('einmal prüfen', 'check once') },
  { id: 'ifelse', code: 'if x > 0:\n    pass\nelse:\n    pass', category: 'control', hint: txt('sonst der zweite Teil', 'otherwise the second part') },
  { id: 'while', code: 'while x < 10:\n    pass', category: 'control', hint: txt('solange wahr', 'while true') },
  { id: 'for', code: 'for i in range(1, 6):\n    pass', category: 'control', hint: txt('i = 1 … 5', 'i = 1 … 5') },
  { id: 'list', code: 'numbers = [4, 9, 2]', category: 'list', hint: txt('Liste anlegen', 'create a list') },
  { id: 'append', code: 'numbers.append(x)', category: 'list', hint: txt('hinten anhängen', 'append at the end') },
  { id: 'each', code: 'for x in numbers:\n    pass', category: 'list', hint: txt('jedes Element', 'every element') },
  { id: 'text', code: 'word = "Informatik"', category: 'list', hint: txt('Zeichenkette', 'string') },
  { id: 'def', code: 'def f(n):\n    return n', category: 'func', hint: txt('festlegen, nicht ausführen', 'define, not run') },
];

/** Palette plus Aufrufe der eigenen Funktionen im Programm. */
export function paletteFor(body: readonly Stmt[]): PaletteItem[] {
  const items = [...PALETTE];
  for (const d of userDefs(body)) {
    const args = d.params.map(() => '1').join(', ');
    items.push({ id: `call-${d.name}`, code: `print(${d.name}(${args}))`, category: 'func', hint: txt('eigene Funktion aufrufen', 'call own function') });
  }
  return items;
}

export function userDefs(body: readonly Stmt[]): { name: string; params: string[] }[] {
  const out: { name: string; params: string[] }[] = [];
  for (const s of body) if (s.k === 'def' && !out.some((d) => d.name === s.name)) out.push({ name: s.name, params: s.params });
  return out;
}

const LIST_METHODS = new Set(['append', 'pop', 'insert']);

/** Kategorie (Farbe) eines Blocks im Programm. */
export function categoryOf(s: Stmt): string {
  switch (s.k) {
    case 'expr':
      if (s.e.k === 'call' && s.e.fn.k === 'attr' && LIST_METHODS.has(s.e.fn.name)) return 'list';
      if (s.e.k === 'call' && s.e.fn.k === 'name' && s.e.fn.id !== 'print') return 'func';
      return 'data';
    case 'for':
      return s.iter.k === 'name' ? 'list' : 'control';
    case 'while':
    case 'if':
    case 'break':
    case 'continue':
    case 'pass':
      return 'control';
    case 'def':
    case 'return':
      return 'func';
    case 'assign': {
      const v = s.values[0];
      return v && (v.k === 'list' || v.k === 'str') ? 'list' : 'data';
    }
    default:
      return 'data';
  }
}

/** Namen von Variablen (Zuweisungen, Schleifenvariablen, Parameter). */
export function variableNames(body: readonly Stmt[]): string[] {
  const names = new Set<string>();
  for (const s of walkStmts(body)) {
    if (s.k === 'assign') for (const t of s.targets) if (t.k === 'name') names.add(t.id);
    if (s.k === 'aug' && s.target.k === 'name') names.add(s.target.id);
    if (s.k === 'for') names.add(s.var);
    if (s.k === 'def') for (const p of s.params) names.add(p);
  }
  return [...names];
}

const opt = (code: string): FieldOption => ({ code });

/** Vorschläge für ein Feld: Variablen, kleine Rechnungen, Vergleiche. */
export function fieldOptions(body: readonly Stmt[], role: SlotRole): FieldOption[] {
  const vars = variableNames(body).slice(0, 6);
  switch (role) {
    case 'count':
      return [...['3', '4', '5', '10'].map(opt), ...vars.map(opt)];
    case 'cond': {
      const out: FieldOption[] = [];
      for (const n of vars.slice(0, 3)) out.push(opt(`${n} > 0`), opt(`${n} < 10`), opt(`${n} == 0`), opt(`${n} % 2 == 0`));
      return out.length ? out : ['x > 0', 'x < 10', 'x == 0'].map(opt);
    }
    case 'value': {
      const out = ['0', '1', '""', '[]'].map(opt);
      for (const n of vars) out.push(opt(n), opt(`${n} + 1`), opt(`${n} * 2`));
      return out;
    }
    case 'target': {
      const out = vars.length ? [...vars] : [];
      for (const extra of ['x', 's', 'count', 'result']) if (!out.includes(extra)) out.push(extra);
      return out.map(opt);
    }
    case 'arg':
      return [...['1', '2', '3', '10'].map(opt), ...vars.map(opt)];
    case 'iter': {
      const lists = vars.filter((n) => /s$/.test(n));
      return [...['range(5)', 'range(1, 6)', 'range(len(numbers))'].map(opt), ...lists.map(opt)];
    }
    default:
      return [];
  }
}

/** Kurzer Hinweis neben einem Block im Programm. */
export function hintOf(s: Stmt): Txt | null {
  if (s.k === 'while') return txt('prüft vor jedem Durchlauf', 'checks before every pass');
  if (s.k === 'if') return txt('prüft genau einmal', 'checks exactly once');
  if (s.k === 'def') return txt('legt fest, führt nicht aus', 'defines, does not run');
  if (s.k === 'return') return txt('beendet die Funktion', 'ends the function');
  if (s.k === 'for' && s.iter.k === 'call' && s.iter.fn.k === 'name' && s.iter.fn.id === 'range') return txt('obere Grenze nicht dabei', 'upper limit excluded');
  if (s.k === 'assign' && s.values[0]) {
    const v = printExpr(s.values[0]);
    const t = s.targets[0];
    if (t?.k === 'name' && v.startsWith(`${t.id} `)) return txt('Zuweisung: rechts zuerst', 'assignment: right side first');
  }
  return null;
}
