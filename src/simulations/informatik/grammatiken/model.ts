/**
 * Formale Grammatiken als reine Rechenlogik: Lesen der eigenen Grammatik,
 * Ableitungsschritte, Ableitungsbaum, Erreichbarkeit eines Zielworts, kürzeste
 * Ableitung, alle Wörter bis zu einer Länge, alle Bäume (Mehrdeutigkeit) und
 * der Typ nach Chomsky. Nichtterminale stehen in `n`, alles andere ist
 * terminal. Zeichen dürfen auch ganze Wörter sein (Satzbau).
 */
export type Lang = 'de' | 'en';
export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface Rule {
  l: readonly string[];
  r: readonly string[];
}

export interface Grammar {
  n: readonly string[];
  t: readonly string[];
  rules: readonly Rule[];
  start: string;
}

export const EPS = 'ε';
/** Höchstzahl der Ableitungsschritte (steht im Link). */
export const MAX_STEPS = 30;
/** Höchstlänge eines Zielworts in Zeichen (Symbolen). */
export const MAX_TARGET = 14;
export const MAX_CODE = 90;
export const MAX_RULES = 14;
export const MAX_RHS = 8;

export const isNonterminal = (g: Grammar, s: string): boolean => g.n.includes(s);

/** Regeln als Text: „S → aSb | ε“ (Alternativen zusammengefasst). */
export function ruleText(rule: Rule, sep = ''): string {
  const side = (a: readonly string[]) => (a.length ? a.join(sep) : EPS);
  return `${side(rule.l)} → ${side(rule.r)}`;
}

/** Zeichenfolge der Symbole; Wörter mit mehrstelligen Terminalen werden mit Leerzeichen getrennt. */
export const joinSymbols = (g: Grammar, a: readonly string[]): string => (a.length ? a.join(separator(g)) : EPS);
export const separator = (g: Grammar): string => (g.t.some((t) => t.length > 1) ? ' ' : '');

/** Zielwort bzw. Eingabe in Symbole zerlegen. */
export function tokenize(g: Grammar, s: string): string[] {
  const clean = s.replace(/ε/g, '');
  if (separator(g)) return clean.split(/\s+/).filter(Boolean).slice(0, MAX_TARGET);
  return [...clean.replace(/\s+/g, '')].slice(0, MAX_TARGET);
}

/** Aufbau aus den Regeln: Nichtterminale sind die linken Seiten und Großbuchstaben. */
export function makeGrammar(rules: readonly Rule[], start = 'S', extra: readonly string[] = []): Grammar {
  const n: string[] = [start];
  const add = (list: string[], s: string) => {
    if (!list.includes(s)) list.push(s);
  };
  // Nichtterminale: Großbuchstaben, dazu benannte linke Seiten (z. B. „Satz“)
  for (const r of rules) for (const s of r.l) if (/^[A-Z][A-Za-z]*$/.test(s)) add(n, s);
  for (const r of rules) for (const s of r.r) if (/^[A-Z]$/.test(s)) add(n, s);
  for (const s of extra) add(n, s);
  const t: string[] = [];
  for (const r of rules) for (const s of [...r.l, ...r.r]) if (!n.includes(s)) add(t, s);
  return { n, t, rules, start };
}

/** Kurzschreibweise der Beispiele: ['S>aSb', 'S>'] – jedes Zeichen ein Symbol. */
export function grammarOf(list: readonly string[], start = 'S'): Grammar {
  const rules = list.map((line) => {
    const [l, r] = line.split('>') as [string, string];
    return { l: [...l], r: [...r] };
  });
  return makeGrammar(rules, start);
}

/* ------------------------------------------------------------------ */
/* Eigene Grammatik                                                    */
/* ------------------------------------------------------------------ */

export type ParseError = 'empty' | 'long' | 'arrow' | 'left' | 'start' | 'symbol' | 'rules' | 'rhs' | 'nont';

export interface ParsedGrammar {
  grammar: Grammar | null;
  error: ParseError | null;
  /** Regel mit dem Fehler (ab 1). */
  at: number;
}

const FORBIDDEN_SYMBOLS = '|;>→<=-';

/**
 * Eigene Grammatik lesen: „S>aSb|ε;A>a“. Großbuchstaben sind Nichtterminale,
 * jedes andere sichtbare Zeichen ist terminal. `→` und `->` gehen auch,
 * eine leere Seite oder ε steht für das leere Wort.
 */
export function parseGrammar(code: string): ParsedGrammar {
  const fail = (error: ParseError, at = 0): ParsedGrammar => ({ grammar: null, error, at });
  const src = code.trim();
  if (!src) return fail('empty');
  if (src.length > MAX_CODE) return fail('long');
  const rules: Rule[] = [];
  const parts = src.split(';').map((p) => p.trim()).filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]!.replace(/->|→/g, '>');
    const sides = part.split('>');
    if (sides.length !== 2) return fail('arrow', i + 1);
    const l = [...sides[0]!.replace(/\s+/g, '')];
    if (!l.length || l.includes('ε') || l.some((c) => FORBIDDEN_SYMBOLS.includes(c))) return fail('left', i + 1);
    if (!l.some((c) => /[A-Z]/.test(c))) return fail('nont', i + 1);
    for (const alt of sides[1]!.split('|')) {
      const raw = alt.replace(/\s+/g, '');
      const r = raw === 'ε' ? [] : [...raw];
      if (r.includes('ε')) return fail('symbol', i + 1);
      if (r.some((c) => FORBIDDEN_SYMBOLS.includes(c))) return fail('symbol', i + 1);
      if (r.length > MAX_RHS || l.length > 4) return fail('rhs', i + 1);
      if (!rules.some((q) => q.l.join('') === l.join('') && q.r.join('') === r.join(''))) rules.push({ l, r });
    }
  }
  if (rules.length > MAX_RULES) return fail('rules');
  if (!rules.some((r) => r.l.length === 1 && r.l[0] === 'S')) return fail('start');
  return { grammar: makeGrammar(rules), error: null, at: 0 };
}

/** Grammatik zurück in die kompakte Schreibweise für den Link. */
export function encodeGrammar(g: Grammar): string {
  const by = new Map<string, string[]>();
  for (const r of g.rules) {
    const key = r.l.join('');
    by.set(key, [...(by.get(key) ?? []), r.r.join('') || EPS]);
  }
  return [...by].map(([l, rs]) => `${l}>${rs.join('|')}`).join(';');
}

/* ------------------------------------------------------------------ */
/* Ableiten                                                            */
/* ------------------------------------------------------------------ */

export interface Step {
  rule: number;
  /** Stelle in der Satzform, an der die linke Seite beginnt. */
  pos: number;
}

export function matches(form: readonly string[], rule: Rule, pos: number): boolean {
  if (pos < 0 || pos + rule.l.length > form.length) return false;
  return rule.l.every((s, i) => form[pos + i] === s);
}

export function applyStep(form: readonly string[], rule: Rule, pos: number): string[] {
  return [...form.slice(0, pos), ...rule.r, ...form.slice(pos + rule.l.length)];
}

/** Alle Regeln, die an der Stelle `pos` passen. */
export const rulesAt = (g: Grammar, form: readonly string[], pos: number): number[] => g.rules.map((_, i) => i).filter((i) => matches(form, g.rules[i]!, pos));

/** Alle möglichen Schritte aus der Satzform. */
export function moves(g: Grammar, form: readonly string[]): Step[] {
  const out: Step[] = [];
  for (let pos = 0; pos < form.length; pos++) for (const rule of rulesAt(g, form, pos)) out.push({ rule, pos });
  return out;
}

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

/** Zwei Zeichen je Schritt: Regel und Stelle (Basis 36). */
export const encodeSteps = (steps: readonly Step[]): string => steps.map((s) => DIGITS[s.rule]! + DIGITS[s.pos]!).join('');

export interface Derivation {
  /** Gültige Schritte (Ungültiges am Ende wird abgeschnitten). */
  steps: Step[];
  /** Satzform vor dem ersten und nach jedem Schritt. */
  forms: string[][];
}

/** Aus dem Link-Code die Ableitung aufbauen; beim ersten ungültigen Schritt endet sie. */
export function derive(g: Grammar, code: string): Derivation {
  const steps: Step[] = [];
  const forms: string[][] = [[g.start]];
  for (let i = 0; i + 1 < code.length && steps.length < MAX_STEPS; i += 2) {
    const rule = DIGITS.indexOf(code[i]!);
    const pos = DIGITS.indexOf(code[i + 1]!);
    const form = forms[forms.length - 1]!;
    if (rule < 0 || pos < 0 || rule >= g.rules.length || !matches(form, g.rules[rule]!, pos)) break;
    const next = applyStep(form, g.rules[rule]!, pos);
    if (next.length > 34) break;
    steps.push({ rule, pos });
    forms.push(next);
  }
  return { steps, forms };
}

export const isContextFree = (g: Grammar): boolean => g.rules.every((r) => r.l.length === 1 && isNonterminal(g, r.l[0]!));
export const isNonContracting = (g: Grammar): boolean =>
  g.rules.every((r) => r.r.length >= r.l.length || (r.r.length === 0 && r.l.length === 1 && r.l[0] === g.start && !g.rules.some((q) => q.r.includes(g.start))));

/** Ist die Satzform nur noch aus Terminalen? */
export const isWord = (g: Grammar, form: readonly string[]): boolean => form.every((s) => !isNonterminal(g, s));

/* ------------------------------------------------------------------ */
/* Erreichbarkeit                                                      */
/* ------------------------------------------------------------------ */

export type Reach = 'yes' | 'no' | 'unknown';

/** Tabelle: aus welchem Nichtterminal entsteht welches Teilwort i..j (kontextfrei). */
function cfTable(g: Grammar, word: readonly string[]): Map<string, Set<number>> {
  const len = word.length;
  const key = (i: number, j: number) => i * (len + 1) + j;
  const table = new Map<string, Set<number>>(g.n.map((n) => [n, new Set<number>()]));
  for (let changed = true; changed; ) {
    changed = false;
    for (const rule of g.rules) {
      const set = table.get(rule.l[0]!)!;
      for (let i = 0; i <= len; i++) {
        for (const j of ends(g, table, word, rule.r, i)) {
          if (!set.has(key(i, j))) {
            set.add(key(i, j));
            changed = true;
          }
        }
      }
    }
  }
  return table;
}

/** Alle Endpunkte, bis zu denen die Symbolfolge ab Stelle `i` das Wort erzeugen kann. */
function ends(g: Grammar, table: Map<string, Set<number>>, word: readonly string[], form: readonly string[], i: number): number[] {
  const len = word.length;
  let at = new Set<number>([i]);
  for (const s of form) {
    const next = new Set<number>();
    for (const k of at) {
      if (isNonterminal(g, s)) {
        const set = table.get(s)!;
        for (let j = k; j <= len; j++) if (set.has(k * (len + 1) + j)) next.add(j);
      } else if (k < len && word[k] === s) next.add(k + 1);
    }
    at = next;
    if (!at.size) break;
  }
  return [...at];
}

export interface Deriver {
  /** Kann aus der Satzform noch das Zielwort entstehen? */
  can(form: readonly string[]): Reach;
}

const BFS_CAP = 40000;
/** So viele Wörter je Nichtterminal werden höchstens gesammelt (eigene Grammatiken). */
const WORD_CAP = 12000;

export function makeDeriver(g: Grammar, word: readonly string[]): Deriver {
  if (isContextFree(g)) {
    const table = cfTable(g, word);
    return { can: (form) => (ends(g, table, word, form, 0).includes(word.length) ? 'yes' : 'no') };
  }
  const limit = isNonContracting(g) ? Math.max(1, word.length) : word.length + 4;
  const goal = word.join('\u0001');
  return {
    can(form) {
      const seen = new Set<string>([form.join('\u0001')]);
      const queue: (readonly string[])[] = [form];
      for (let i = 0; i < queue.length; i++) {
        const f = queue[i]!;
        if (f.join('\u0001') === goal) return 'yes';
        for (const m of moves(g, f)) {
          const next = applyStep(f, g.rules[m.rule]!, m.pos);
          if (next.length > limit) continue;
          const k = next.join('\u0001');
          if (seen.has(k)) continue;
          if (seen.size >= BFS_CAP) return 'unknown';
          seen.add(k);
          queue.push(next);
        }
      }
      return isNonContracting(g) ? 'no' : 'unknown';
    },
  };
}

/**
 * Kürzeste Fortsetzung bis zum Zielwort (höchstens `MAX_STEPS` Schritte) oder
 * `null`. Bei kontextfreien Grammatiken wird immer das linkeste Nichtterminal ersetzt.
 */
export function shortestSteps(g: Grammar, form: readonly string[], word: readonly string[]): Step[] | null {
  const goal = word.join('\u0001');
  const cf = isContextFree(g);
  const deriver = cf ? makeDeriver(g, word) : null;
  if (deriver && deriver.can(form) === 'no') return null;
  const limit = cf ? word.length * 2 + 3 : isNonContracting(g) ? Math.max(1, word.length) : word.length + 4;
  const seen = new Set<string>([form.join('\u0001')]);
  const queue: { form: readonly string[]; path: Step[] }[] = [{ form, path: [] }];
  for (let i = 0; i < queue.length && seen.size < BFS_CAP; i++) {
    const { form: f, path } = queue[i]!;
    if (f.join('\u0001') === goal) return path;
    if (path.length >= MAX_STEPS) continue;
    const at = cf ? f.findIndex((s) => isNonterminal(g, s)) : -1;
    const list = cf ? (at < 0 ? [] : rulesAt(g, f, at).map((rule) => ({ rule, pos: at }))) : moves(g, f);
    for (const m of list) {
      const next = applyStep(f, g.rules[m.rule]!, m.pos);
      if (next.length > limit) continue;
      const k = next.join('\u0001');
      if (seen.has(k)) continue;
      seen.add(k);
      if (deriver && deriver.can(next) === 'no') continue;
      queue.push({ form: next, path: [...path, m] });
    }
  }
  return null;
}

/** Alle Wörter der Sprache mit höchstens `max` Symbolen (kurze zuerst, dann alphabetisch). */
export function wordsUpTo(g: Grammar, max: number): string[] {
  const sep = '\u0001';
  let found: Set<string>;
  if (isContextFree(g)) {
    const sets = new Map<string, Set<string>>(g.n.map((n) => [n, new Set<string>()]));
    const len = (w: string) => (w ? w.split(sep).length : 0);
    for (let changed = true; changed; ) {
      changed = false;
      for (const rule of g.rules) {
        let acc = [''];
        for (const s of rule.r) {
          const options = isNonterminal(g, s) ? [...sets.get(s)!] : [s];
          const next = new Set<string>();
          for (const a of acc) {
            for (const b of options) {
              const w = a && b ? a + sep + b : a || b;
              if (len(w) <= max) next.add(w);
            }
            if (next.size >= WORD_CAP) break;
          }
          acc = [...next];
          if (!acc.length) break;
        }
        const set = sets.get(rule.l[0]!)!;
        for (const w of acc)
          if (!set.has(w) && set.size < WORD_CAP) {
            set.add(w);
            changed = true;
          }
      }
    }
    found = sets.get(g.start)!;
  } else {
    found = new Set<string>();
    const limit = isNonContracting(g) ? Math.max(1, max) : max + 4;
    const seen = new Set<string>([g.start]);
    const queue: string[][] = [[g.start]];
    for (let i = 0; i < queue.length && seen.size < BFS_CAP; i++) {
      const f = queue[i]!;
      if (isWord(g, f) && f.length <= max) found.add(f.join(sep));
      for (const m of moves(g, f)) {
        const next = applyStep(f, g.rules[m.rule]!, m.pos);
        const k = next.join(sep);
        if (next.length > limit || seen.has(k)) continue;
        seen.add(k);
        queue.push(next);
      }
    }
  }
  const join = separator(g);
  const count = (w: string) => (w ? w.split(sep).length : 0);
  return [...found].sort((a, b) => count(a) - count(b) || (a < b ? -1 : a > b ? 1 : 0)).map((w) => w.split(sep).join(join));
}

/* ------------------------------------------------------------------ */
/* Ableitungsbaum                                                      */
/* ------------------------------------------------------------------ */

export interface Node {
  s: string;
  /** Nummer des Schritts, der diesen Knoten erzeugt hat (0 = Start). */
  step: number;
  children?: Node[];
}

/** Baum zur Ableitung: Die Blätter von links nach rechts sind die Satzform. */
export function treeOf(g: Grammar, steps: readonly Step[]): Node {
  const root: Node = { s: g.start, step: 0 };
  let leaves: Node[] = [root];
  steps.forEach((st, i) => {
    const rule = g.rules[st.rule]!;
    const node = leaves[st.pos];
    if (!node) return;
    const kids: Node[] = rule.r.map((s) => ({ s, step: i + 1 }));
    node.children = kids.length ? kids : [{ s: EPS, step: i + 1 }];
    leaves = [...leaves.slice(0, st.pos), ...kids, ...leaves.slice(st.pos + rule.l.length)];
  });
  return root;
}

/** Terminale Blätter (ε entfällt) von links nach rechts. */
export function leaves(node: Node): string[] {
  if (!node.children) return node.s === EPS ? [] : [node.s];
  return node.children.flatMap(leaves);
}

/**
 * Alle Ableitungsbäume des Wortes (höchstens `limit`) bei kontextfreier
 * Grammatik. Ein Nichtterminal darf sich nicht selbst für dasselbe Teilwort
 * enthalten, sonst gäbe es unendlich viele Bäume.
 */
export function parseTrees(g: Grammar, word: readonly string[], limit = 20): Node[] {
  const busy = new Set<string>();
  function forSymbol(s: string, i: number, j: number): Node[] {
    if (!isNonterminal(g, s)) return j === i + 1 && word[i] === s ? [{ s, step: 0 }] : [];
    const key = `${s}|${i}|${j}`;
    if (busy.has(key)) return [];
    busy.add(key);
    const out: Node[] = [];
    for (const rule of g.rules) {
      if (rule.l[0] !== s || out.length >= limit) continue;
      if (!rule.r.length) {
        if (i === j) out.push({ s, step: 0, children: [{ s: EPS, step: 0 }] });
        continue;
      }
      for (const kids of split(rule.r, 0, i, j)) {
        out.push({ s, step: 0, children: kids });
        if (out.length >= limit) break;
      }
    }
    busy.delete(key);
    return out;
  }
  function split(rhs: readonly string[], k: number, i: number, j: number): Node[][] {
    if (k === rhs.length) return i === j ? [[]] : [];
    const out: Node[][] = [];
    for (let m = i; m <= j && out.length < limit; m++) {
      const first = forSymbol(rhs[k]!, i, m);
      if (!first.length) continue;
      for (const rest of split(rhs, k + 1, m, j)) for (const f of first) if (out.length < limit) out.push([f, ...rest]);
    }
    return out;
  }
  return isContextFree(g) ? forSymbol(g.start, 0, word.length) : [];
}

/** Ausrechnen eines Rechenbaums mit +, *, Klammern; `a` hat den Wert `value`. */
export function evaluate(node: Node, value: number): number {
  const k = node.children;
  if (!k) return node.s === 'a' ? value : Number(node.s);
  if (k.length === 1) return evaluate(k[0]!, value);
  if (k.length === 3 && k[0]!.s === '(') return evaluate(k[1]!, value);
  const [x, op, y] = [k[0]!, k[1]!, k[2]!];
  const [a, b] = [evaluate(x, value), evaluate(y, value)];
  return op.s === '+' ? a + b : a * b;
}

/** Klammerschreibweise, wie der Baum rechnet: „(a+a)*a“. */
export function bracketed(node: Node, top = true): string {
  const k = node.children;
  if (!k) return node.s;
  if (k.length === 1) return bracketed(k[0]!, top);
  if (k.length === 3 && k[0]!.s === '(') return bracketed(k[1]!, false);
  const inner = k.map((c) => bracketed(c, false)).join('');
  return top ? inner : `(${inner})`;
}

/* ------------------------------------------------------------------ */
/* Typ nach Chomsky                                                    */
/* ------------------------------------------------------------------ */

/** 3 = regulär (rechts- oder linkslinear), 2 = kontextfrei, 1 = kontextsensitiv (nicht verkürzend), 0 = allgemein. */
export function grammarType(g: Grammar): 0 | 1 | 2 | 3 {
  if (isContextFree(g)) {
    const term = (s: string) => !isNonterminal(g, s);
    const right = g.rules.every((r) => r.r.length === 0 || (r.r.length === 1 && term(r.r[0]!)) || (r.r.length === 2 && term(r.r[0]!) && !term(r.r[1]!)));
    const left = g.rules.every((r) => r.r.length === 0 || (r.r.length === 1 && term(r.r[0]!)) || (r.r.length === 2 && !term(r.r[0]!) && term(r.r[1]!)));
    return right || left ? 3 : 2;
  }
  return isNonContracting(g) ? 1 : 0;
}

/** Werte aus Links absichern: ganze Zahl im Bereich. */
export const clampInt = (v: number, min: number, max: number): number => (Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : min);
