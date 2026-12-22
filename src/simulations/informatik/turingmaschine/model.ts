/**
 * Deterministische Einband-Turingmaschine: reine Rechenlogik ohne Zeichnen.
 *
 * Konvention (auch im Lernmaterial): Das Band ist nach beiden Seiten
 * unbegrenzt. Gibt es zu Zustand und gelesenem Zeichen keine Regel, hält die
 * Maschine; sie akzeptiert, wenn der Zustand dann ein Endzustand ist. Gezählt
 * wird jede angewandte Regel.
 *
 * `simulate` ist die einzige Stelle, an der gerechnet wird. `runMachine` macht
 * daraus die Schritte für die Anzeige (`Step<Config>`).
 */
import { StepRecorder, txt, type Step, type Txt } from '../../../sim-core/info';

export { txt };
export type { Txt };

/** Leerzeichen auf dem Band (Speicherzeichen) und seine Anzeige. */
export const BLANK = '_';
export const BLANK_MARK = '□';

export const show = (symbol: string): string => (symbol === BLANK ? BLANK_MARK : symbol);
/** Band als Text mit sichtbaren Leerzeichen; leeres Band als ein Leerzeichen. */
export const showTape = (tape: string): string => (tape ? [...tape].map(show).join('') : BLANK_MARK);

export type Move = 'L' | 'N' | 'R';
export const MOVES: readonly Move[] = ['L', 'N', 'R'];
export const OFFSET: Record<Move, number> = { L: -1, N: 0, R: 1 };

export interface Rule {
  write: string;
  move: Move;
  next: number;
}

export interface Machine {
  /** Zeichen außer dem Leerzeichen, in der Reihenfolge der Tabellenspalten. */
  symbols: readonly string[];
  /** `rules[Zustand][Spalte]`; Spalte 0 ist das Leerzeichen. Zustand 0 ist der Start. */
  rules: readonly (readonly (Rule | null)[])[];
  /** Endzustände. */
  ends: readonly number[];
  /** Namen der Zustände; Standard q0, q1, … */
  names?: readonly string[];
}

export const stateCount = (m: Machine): number => m.rules.length;
export const stateName = (m: Pick<Machine, 'names'>, q: number): string => m.names?.[q] ?? `q${q}`;
/** Spalten der Tabelle: Leerzeichen und die übrigen Zeichen. */
export const columns = (m: Pick<Machine, 'symbols'>): string[] => [BLANK, ...m.symbols];

export function ruleFor(m: Machine, q: number, symbol: string): Rule | null {
  const col = symbol === BLANK ? 0 : m.symbols.indexOf(symbol) + 1;
  if (col === 0 && symbol !== BLANK) return null;
  return m.rules[q]?.[col] ?? null;
}

/**
 * Maschine aus Kurzschreibweise: je Regel „Zustand gelesen geschrieben Richtung
 * Folgezustand“, durch „;“ getrennt, z. B. `0 1 _ R 1`.
 */
export function buildMachine(states: number, symbols: string, ends: readonly number[], rules: string, names?: readonly string[]): Machine {
  const syms = [...symbols];
  const table: (Rule | null)[][] = Array.from({ length: states }, () => Array<Rule | null>(syms.length + 1).fill(null));
  for (const part of rules.split(';')) {
    const [q, read, write, move, next] = part.trim().split(/\s+/);
    if (q === undefined || q === '') continue;
    const col = read === BLANK ? 0 : syms.indexOf(read!) + 1;
    const state = Number(q);
    const to = Number(next);
    if ((col === 0 && read !== BLANK) || !(state < states) || !(to < states) || !MOVES.includes(move as Move) || (write !== BLANK && !syms.includes(write!))) throw new Error(`Ungültige Regel: ${part}`);
    if (table[state]![col]) throw new Error(`Zwei Regeln für ${part}`);
    table[state]![col] = { write: write!, move: move as Move, next: to };
  }
  return { symbols: syms, rules: table, ends, names };
}

/* ------------------------------------------------------------------ */
/* Ausführen                                                           */
/* ------------------------------------------------------------------ */

export interface Config {
  /** Zustand. */
  q: number;
  /** Kopfposition; das Eingabewort beginnt bei 0. */
  head: number;
  /** Position des ersten Zeichens in `tape`. */
  left: number;
  /** Band ohne Leerzeichen an den Rändern. */
  tape: string;
  /** Zuletzt angewandte Regel (Zustand und gelesenes Zeichen vorher). */
  used: { q: number; read: string; head: number } | null;
  /** Kleinste und größte bisher besuchte Position. */
  min: number;
  max: number;
}

export function readAt(c: Pick<Config, 'left' | 'tape'>, pos: number): string {
  return c.tape[pos - c.left] ?? BLANK;
}

/** Schreibt ein Zeichen und hält das Band an den Rändern ohne Leerzeichen. */
export function writeAt(c: { left: number; tape: string }, pos: number, symbol: string): { left: number; tape: string } {
  let { left, tape } = c;
  if (!tape) return symbol === BLANK ? { left: 0, tape: '' } : { left: pos, tape: symbol };
  const i = pos - left;
  if (i < 0) {
    if (symbol === BLANK) return c;
    tape = symbol + BLANK.repeat(-i - 1) + tape;
    left = pos;
  } else if (i >= tape.length) {
    if (symbol === BLANK) return c;
    tape = tape + BLANK.repeat(i - tape.length) + symbol;
  } else tape = tape.slice(0, i) + symbol + tape.slice(i + 1);
  let a = 0;
  let b = tape.length;
  while (a < b && tape[a] === BLANK) a++;
  while (b > a && tape[b - 1] === BLANK) b--;
  return a >= b ? { left: 0, tape: '' } : { left: left + a, tape: tape.slice(a, b) };
}

export function startConfig(word: string): Config {
  return { q: 0, head: 0, left: 0, tape: word, used: null, min: 0, max: Math.max(0, word.length - 1) };
}

/** Größte erlaubte Schrittgrenze. */
export const MAX_LIMIT = 5000;

export function clampLimit(limit: number): number {
  return Number.isFinite(limit) ? Math.max(1, Math.min(MAX_LIMIT, Math.round(limit))) : MAX_LIMIT;
}

export interface Result {
  /** Zahl der angewandten Regeln. */
  count: number;
  /** Hat die Maschine gehalten? Sonst wurde an der Schrittgrenze angehalten. */
  halted: boolean;
  /** Gehalten in einem Endzustand. */
  accepted: boolean;
  last: Config;
  /** Erste genaue Wiederholung einer Lage: Schritt `at` gleicht Schritt `of`. */
  repeat: { at: number; of: number } | null;
}

/** Lässt die Maschine laufen; `observe` sieht jede Lage, auch die erste. */
export function simulate(m: Machine, word: string, limit: number, observe?: (c: Config, step: number) => void): Result {
  const max = clampLimit(limit);
  let c = startConfig(word);
  const seen = new Map<string, number>();
  let repeat: Result['repeat'] = null;
  let count = 0;
  const visit = () => {
    observe?.(c, count);
    if (repeat) return;
    const key = `${c.q}|${c.head}|${c.left}|${c.tape}`;
    const before = seen.get(key);
    if (before === undefined) seen.set(key, count);
    else repeat = { at: count, of: before };
  };
  visit();
  for (;;) {
    const read = readAt(c, c.head);
    const rule = ruleFor(m, c.q, read);
    if (!rule) return { count, halted: true, accepted: m.ends.includes(c.q), last: c, repeat };
    if (count >= max) return { count, halted: false, accepted: false, last: c, repeat };
    const head = c.head + OFFSET[rule.move];
    const t = writeAt(c, c.head, rule.write);
    c = { q: rule.next, head, left: t.left, tape: t.tape, used: { q: c.q, read, head: c.head }, min: Math.min(c.min, head), max: Math.max(c.max, head) };
    count++;
    visit();
  }
}

export const DIRECTION: Record<Move, Txt> = {
  L: txt('Kopf nach links', 'head moves left'),
  N: txt('Kopf bleibt', 'head stays'),
  R: txt('Kopf nach rechts', 'head moves right'),
};

/** Kurzschreibweise einer Regel in der Tabelle: „1 R q2“. */
export function ruleText(m: Machine, r: Rule): string {
  return `${show(r.write)} ${r.move} ${stateName(m, r.next)}`;
}

function appliedText(m: Machine, from: Config, rule: Rule, read: string): Txt {
  const a = stateName(m, from.q);
  const b = stateName(m, rule.next);
  const d = DIRECTION[rule.move];
  const same = rule.write === read;
  return txt(
    `In ${a} gelesen: ${show(read)}. ${same ? 'Zeichen bleibt' : `Schreibe ${show(rule.write)}`}, ${d.de}, weiter in ${b}.`,
    `In ${a} reading ${show(read)}: ${same ? 'keep the symbol' : `write ${show(rule.write)}`}, ${d.en}, continue in ${b}.`,
  );
}

/** Warum es nicht weitergeht (Halt oder Schrittgrenze). */
export function endText(m: Machine, r: Result): Txt {
  if (!r.halted) return txt(`angehalten nach ${r.count} Schritten`, `stopped after ${r.count} steps`);
  const q = stateName(m, r.last.q);
  const s = show(readAt(r.last, r.last.head));
  return r.accepted
    ? txt(`Keine Regel für ${q} und ${s}: Die Maschine hält im Endzustand und akzeptiert.`, `No rule for ${q} and ${s}: the machine halts in a final state and accepts.`)
    : txt(`Keine Regel für ${q} und ${s}: Die Maschine hält. ${q} ist kein Endzustand: nicht akzeptiert.`, `No rule for ${q} and ${s}: the machine halts. ${q} is not a final state: not accepted.`);
}

export interface Run {
  steps: Step<Config>[];
  result: Result;
}

/** Alle Lagen eines Laufs mit je einem Satz. */
export function runMachine(m: Machine, word: string, limit: number): Run {
  const max = clampLimit(limit);
  const rec = new StepRecorder<Config>(['steps'], max + 1);
  const list: Config[] = [];
  const result = simulate(m, word, max, (c) => list.push(c));
  list.forEach((c, k) => {
    let text: Txt;
    if (k === 0)
      text = txt(`Start in ${stateName(m, 0)}, der Kopf steht auf dem ersten Feld der Eingabe.`, `Start in ${stateName(m, 0)}; the head is on the first cell of the input.`);
    else {
      const from = list[k - 1]!;
      const read = c.used!.read;
      text = appliedText(m, from, ruleFor(m, from.q, read)!, read);
      rec.count('steps');
    }
    if (k === list.length - 1) {
      const e = endText(m, result);
      text = txt(`${text.de} ${e.de}`, `${text.en} ${e.en}`);
    }
    rec.emit(c, 0, text);
  });
  return { steps: rec.steps, result };
}

/* ------------------------------------------------------------------ */
/* Eingaben prüfen, kompakte Schreibweise für Links                    */
/* ------------------------------------------------------------------ */

export const MAX_WORD = 10;

/** Nur erlaubte Zeichen, höchstens `max`. */
export function cleanWord(value: string, alphabet: readonly string[], max = MAX_WORD): string {
  return [...String(value)].filter((c) => alphabet.includes(c)).slice(0, max).join('');
}

/** Alle Wörter über `alphabet` bis zur Länge `maxLen`, kurze zuerst. */
export function allWords(alphabet: readonly string[], maxLen: number): string[] {
  const out = [''];
  let level = [''];
  for (let n = 1; n <= maxLen; n++) {
    level = level.flatMap((w) => alphabet.map((c) => w + c));
    out.push(...level);
  }
  return out;
}

export const MAX_STATES = 8;
/** Zeichen, die eine eigene Maschine verwenden darf. */
export const OWN_SYMBOLS = '01abcXYZAB+#';
export const MAX_SYMBOLS = 6;
export const CODE_LENGTH = 200;

/**
 * „Zustände.Zeichen.Endzustände.Regeln“, je Tabellenfeld „-“ oder drei Zeichen
 * (Nummer des geschriebenen Zeichens, Richtung, Folgezustand).
 */
export function encodeMachine(m: Machine): string {
  const cols = columns(m);
  const rules = m.rules.map((row) => cols.map((_, i) => (row[i] ? `${cols.indexOf(row[i]!.write)}${row[i]!.move}${row[i]!.next}` : '-')).join('')).join('');
  return `${stateCount(m)}.${m.symbols.join('')}.${[...m.ends].sort((a, b) => a - b).join('')}.${rules}`;
}

/** Streng geprüftes Gegenstück; `null` bei allem, was nicht genau passt. */
export function decodeMachine(code: string): Machine | null {
  if (typeof code !== 'string' || code.length === 0 || code.length > CODE_LENGTH) return null;
  const parts = code.split('.');
  if (parts.length !== 4) return null;
  const [n, symbols, ends, rules] = parts as [string, string, string, string];
  if (!/^[1-8]$/.test(n)) return null;
  const states = Number(n);
  const syms = [...symbols];
  if (syms.length < 1 || syms.length > MAX_SYMBOLS || new Set(syms).size !== syms.length || syms.some((s) => !OWN_SYMBOLS.includes(s))) return null;
  const endList = [...ends].map(Number);
  if (!/^[0-7]*$/.test(ends) || new Set(endList).size !== endList.length || endList.some((q) => q >= states)) return null;
  const cols = syms.length + 1;
  const table: (Rule | null)[][] = [];
  let at = 0;
  for (let q = 0; q < states; q++) {
    const row: (Rule | null)[] = [];
    for (let i = 0; i < cols; i++) {
      if (rules[at] === '-') {
        row.push(null);
        at++;
        continue;
      }
      const w = rules.slice(at, at + 3);
      if (!/^[0-6][LNR][0-7]$/.test(w)) return null;
      const write = Number(w[0]);
      const next = Number(w[2]);
      if (write >= cols || next >= states) return null;
      row.push({ write: write === 0 ? BLANK : syms[write - 1]!, move: w[1] as Move, next });
      at += 3;
    }
    table.push(row);
  }
  if (at !== rules.length) return null;
  return { symbols: syms, rules: table, ends: endList };
}

export function emptyMachine(symbols: string, states = 2): Machine {
  const syms = [...symbols];
  return { symbols: syms, rules: Array.from({ length: states }, () => Array<Rule | null>(syms.length + 1).fill(null)), ends: [states - 1] };
}

export function setRule(m: Machine, q: number, col: number, rule: Rule | null): Machine {
  return { ...m, rules: m.rules.map((row, i) => (i === q ? row.map((r, j) => (j === col ? rule : r)) : row)) };
}

export function addState(m: Machine): Machine {
  if (stateCount(m) >= MAX_STATES) return m;
  return { ...m, rules: [...m.rules, Array<Rule | null>(m.symbols.length + 1).fill(null)] };
}

/** Entfernt den letzten Zustand samt aller Regeln, die dorthin führen. */
export function removeState(m: Machine): Machine {
  const n = stateCount(m);
  if (n <= 1) return m;
  const gone = n - 1;
  return { ...m, ends: m.ends.filter((q) => q !== gone), rules: m.rules.slice(0, gone).map((row) => row.map((r) => (r && r.next === gone ? null : r))) };
}

export function toggleEnd(m: Machine, q: number): Machine {
  return { ...m, ends: m.ends.includes(q) ? m.ends.filter((x) => x !== q) : [...m.ends, q].sort((a, b) => a - b) };
}
