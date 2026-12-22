/**
 * Endliche Automaten (deterministische Akzeptoren) als reine Rechenlogik.
 *
 * Konvention: Fehlt ein Pfeil, geht der Automat in einen gedachten
 * **Fehlerzustand** und bleibt dort; das Wort wird nicht akzeptiert. Mit
 * `complete` wird dieser Zustand sichtbar ergänzt.
 *
 * Gedacht für alle Automaten-Simulationen (`endliche-automaten`, später
 * `automat-mit-ausgabe`, `nea-dea`, `grammatiken`).
 */

/** Zeichenfläche der Zustände in Rastereinheiten (Mittelpunkte). */
export const DFA_W = 24;
export const DFA_H = 16;
/** Höchstzahl der Zustände (Link-Code, Platz auf dem Handy). */
export const MAX_STATES = 8;
/** Mindestabstand zweier Zustände in Rastereinheiten. */
export const STATE_GAP = 4;

export interface DfaState {
  x: number;
  y: number;
  accept: boolean;
}

export interface Dfa {
  /** Eingabezeichen, je genau ein Zeichen. */
  alphabet: readonly string[];
  states: readonly DfaState[];
  /** Startzustand oder `null` (noch keiner gewählt). */
  start: number | null;
  /** `delta[zustand][zeichen]` = Folgezustand oder `null` (kein Pfeil). */
  delta: readonly (readonly (number | null)[])[];
}

/** Kompakte Beschreibung: `delta` als Zeichenkette je Zustand, z. B. `'10'` oder `'1-'`. */
export function makeDfa(alphabet: string, start: number, accept: readonly number[], delta: readonly string[], at: readonly (readonly [number, number])[]): Dfa {
  return {
    alphabet: [...alphabet],
    start,
    states: delta.map((_, i) => ({ x: at[i]![0], y: at[i]![1], accept: accept.includes(i) })),
    delta: delta.map((row) => [...row].map((c) => (c === '-' ? null : Number(c)))),
  };
}

export function emptyDfa(alphabet: string): Dfa {
  return { alphabet: [...alphabet], states: [], start: null, delta: [] };
}

/** Name eines Zustands: q0, q1, … */
export const stateName = (i: number | null): string => (i === null ? '–' : `q${i}`);

/** Beschriftung eines Zeichens: Ein einzelnes Komma wäre am Pfeil kaum zu sehen. */
export const symbolName = (c: string, lang: 'de' | 'en'): string => (c === ',' ? (lang === 'de' ? 'Komma' : 'comma') : c);

/* ------------------------------------------------------------------ */
/* Ausführen                                                           */
/* ------------------------------------------------------------------ */

export function step(d: Dfa, state: number | null, ch: string): number | null {
  if (state === null) return null;
  const k = d.alphabet.indexOf(ch);
  return k < 0 ? null : (d.delta[state]?.[k] ?? null);
}

export interface DfaRun {
  /** Zustand vor dem ersten Zeichen und nach jedem Zeichen; `null` = Fehlerzustand. */
  path: (number | null)[];
  accepted: boolean;
  /** Stelle des Zeichens, für das ein Pfeil fehlte, sonst −1. */
  stuck: number;
}

export function run(d: Dfa, word: string): DfaRun {
  const path: (number | null)[] = [d.start];
  let stuck = -1;
  [...word].forEach((ch, i) => {
    const from = path[i]!;
    const to = step(d, from, ch);
    if (to === null && from !== null) stuck = i;
    path.push(to);
  });
  const end = path[path.length - 1] ?? null;
  return { path, accepted: end !== null && !!d.states[end]?.accept, stuck };
}

export const accepts = (d: Dfa, word: string): boolean => run(d, word).accepted;

/** Alle Wörter bis zur Länge `max`, kurze zuerst, dann in der Reihenfolge des Alphabets. */
export function words(alphabet: readonly string[], max: number): string[] {
  const out = [''];
  for (let i = 0; i < out.length; i++) if (out[i]!.length < max) for (const c of alphabet) out.push(out[i]! + c);
  return out;
}

/** Zahl der akzeptierten Wörter mit genau `n` Zeichen. */
export function countWords(d: Dfa, n: number): number {
  let at: number[] = d.states.map((_, i) => (i === d.start ? 1 : 0));
  for (let k = 0; k < n; k++) {
    const next: number[] = d.states.map(() => 0);
    at.forEach((c, i) => d.delta[i]!.forEach((t) => t !== null && (next[t] = next[t]! + c)));
    at = next;
  }
  return at.reduce((s, c, i) => s + (d.states[i]!.accept ? c : 0), 0);
}

/* ------------------------------------------------------------------ */
/* Untersuchen                                                         */
/* ------------------------------------------------------------------ */

export const isComplete = (d: Dfa): boolean => d.start !== null && d.delta.every((row) => row.every((t) => t !== null));

/** Zahl der fehlenden Pfeile. */
export const missingCount = (d: Dfa): number => d.delta.reduce((s, row) => s + row.filter((t) => t === null).length, 0);

/** Zustände, die vom Start aus erreichbar sind. */
export function reachable(d: Dfa): Set<number> {
  const seen = new Set<number>();
  if (d.start === null) return seen;
  const todo = [d.start];
  seen.add(d.start);
  while (todo.length)
    for (const t of d.delta[todo.pop()!]!)
      if (t !== null && !seen.has(t)) {
        seen.add(t);
        todo.push(t);
      }
  return seen;
}

/**
 * Kürzestes Wort, bei dem sich zwei Automaten unterscheiden (bei gleicher
 * Länge das erste in der Reihenfolge des Alphabets), oder `null`, wenn sie
 * dieselbe Sprache erkennen. Breitensuche über Paare von Zuständen: Das
 * Ergebnis gilt für alle Wörter, nicht nur für eine Stichprobe.
 */
export function difference(a: Dfa, b: Dfa): string | null {
  const ok = (d: Dfa, q: number | null) => q !== null && !!d.states[q]?.accept;
  const key = (p: number | null, q: number | null) => `${p ?? 'x'}/${q ?? 'x'}`;
  const todo: { p: number | null; q: number | null; w: string }[] = [{ p: a.start, q: b.start, w: '' }];
  const seen = new Set([key(a.start, b.start)]);
  for (let i = 0; i < todo.length; i++) {
    const { p, q, w } = todo[i]!;
    if (ok(a, p) !== ok(b, q)) return w;
    for (const ch of a.alphabet) {
      const n = { p: step(a, p, ch), q: step(b, q, ch), w: w + ch };
      const k = key(n.p, n.q);
      if (!seen.has(k)) {
        seen.add(k);
        todo.push(n);
      }
    }
  }
  return null;
}

/** Kürzestes akzeptiertes Wort oder `null` (leere Sprache). */
export function shortestAccepted(d: Dfa): string | null {
  return difference(d, emptyDfa(d.alphabet.join('')));
}

/** Kürzestes Wort, das vom Start zum Zustand `q` führt, oder `null`. */
export function wordTo(d: Dfa, q: number | null): string | null {
  return q === null ? null : shortestAccepted({ ...d, states: d.states.map((s, i) => ({ ...s, accept: i === q })) });
}

/**
 * Kleinste Zahl von Zuständen für dieselbe Sprache: Zustände, die sich durch
 * kein Wort unterscheiden lassen, zählen einmal. Mit `trap` zählt der
 * Fehlerzustand mit (vollständiger Automat), ohne nicht.
 */
export function minimalStates(d: Dfa, trap = false): number {
  const states: (number | null)[] = [...reachable(d)];
  states.push(null);
  const ok = (q: number | null) => q !== null && d.states[q]!.accept;
  let cls = new Map<number | null, number>(states.map((q) => [q, ok(q) ? 1 : 0]));
  for (let size = 0; ;) {
    const ids = new Map<string, number>();
    const next = new Map<number | null, number>();
    for (const q of states) {
      const sig = [cls.get(q), ...d.alphabet.map((ch) => cls.get(step(d, q, ch)))].join(',');
      if (!ids.has(sig)) ids.set(sig, ids.size);
      next.set(q, ids.get(sig)!);
    }
    cls = next;
    if (ids.size === size) break;
    size = ids.size;
  }
  const dead = cls.get(null)!;
  const live = new Set(states.filter((q) => q !== null && cls.get(q) !== dead).map((q) => cls.get(q)));
  const needsTrap = [...reachable(d)].some((q) => cls.get(q) === dead || d.delta[q]!.some((t) => t === null || cls.get(t) === dead));
  return Math.max(1, live.size + (trap && needsTrap && live.size > 0 ? 1 : 0));
}

/* ------------------------------------------------------------------ */
/* Bearbeiten (liefert immer einen neuen Automaten)                    */
/* ------------------------------------------------------------------ */

export const clampPos = (x: number, y: number): { x: number; y: number } => ({
  x: Math.min(DFA_W - 2, Math.max(2, Math.round(x))),
  y: Math.min(DFA_H - 2, Math.max(2, Math.round(y))),
});

const far = (d: Dfa, x: number, y: number, except = -1) => d.states.every((s, i) => i === except || Math.hypot(s.x - x, s.y - y) >= STATE_GAP);

/** Freier Platz möglichst nah an `want`. */
export function freeStateSpot(d: Dfa, want: { x: number; y: number }, except = -1): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bestD = Infinity;
  for (let x = 2; x <= DFA_W - 2; x++)
    for (let y = 2; y <= DFA_H - 2; y++) {
      const dd = Math.hypot(x - want.x, y - want.y);
      if (dd < bestD && far(d, x, y, except)) {
        bestD = dd;
        best = { x, y };
      }
    }
  return best;
}

/** Plätze, die „Zustand hinzufügen“ der Reihe nach anbietet. */
const SPOTS: readonly (readonly [number, number])[] = [
  [5, 8],
  [12, 8],
  [19, 8],
  [12, 13],
  [5, 13],
  [19, 13],
  [8, 3],
  [16, 3],
];

/** Neuer Zustand; der erste wird Startzustand. `null`, wenn kein Platz ist. */
export function addState(d: Dfa, at?: { x: number; y: number }): Dfa | null {
  if (d.states.length >= MAX_STATES) return null;
  const open = SPOTS.find(([x, y]) => far(d, x, y));
  const p = freeStateSpot(d, at ? clampPos(at.x, at.y) : open ? { x: open[0], y: open[1] } : { x: 12, y: 8 });
  if (!p) return null;
  return { ...d, start: d.start ?? d.states.length, states: [...d.states, { ...p, accept: false }], delta: [...d.delta, d.alphabet.map(() => null)] };
}

export function moveState(d: Dfa, i: number, x: number, y: number): Dfa {
  const c = clampPos(x, y);
  const p = freeStateSpot(d, c, i);
  if (!p || !d.states[i]) return d;
  return { ...d, states: d.states.map((s, k) => (k === i ? { ...s, ...p } : s)) };
}

/** Zustand mit allen Pfeilen löschen; spätere Zustände rücken in der Nummer auf. */
export function removeState(d: Dfa, i: number): Dfa {
  const ren = (t: number | null) => (t === null || t === i ? null : t > i ? t - 1 : t);
  return {
    ...d,
    start: ren(d.start),
    states: d.states.filter((_, k) => k !== i),
    delta: d.delta.filter((_, k) => k !== i).map((row) => row.map(ren)),
  };
}

export function setTarget(d: Dfa, from: number, sym: number, to: number | null): Dfa {
  return { ...d, delta: d.delta.map((row, i) => (i === from ? row.map((t, k) => (k === sym ? to : t)) : row)) };
}

export const setStart = (d: Dfa, i: number): Dfa => ({ ...d, start: i });

export const toggleAccept = (d: Dfa, i: number): Dfa => ({ ...d, states: d.states.map((s, k) => (k === i ? { ...s, accept: !s.accept } : s)) });

/** Fehlerzustand sichtbar ergänzen: Alle fehlenden Pfeile führen hinein. `null`, wenn kein Platz ist. */
export function complete(d: Dfa): Dfa | null {
  if (!missingCount(d)) return d;
  const cx = d.states.reduce((s, q) => s + q.x, 0) / d.states.length;
  const next = addState(d, { x: cx, y: DFA_H - 2 });
  if (!next) return null;
  const trap = next.states.length - 1;
  return { ...next, delta: next.delta.map((row) => row.map((t) => t ?? trap)) };
}

/* ------------------------------------------------------------------ */
/* Link-Code                                                           */
/* ------------------------------------------------------------------ */

const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';

/** Kurzer Code: Start, dann je Zustand x, y, Endzustand (0/1) und die Ziele. Das Alphabet steht nicht darin. */
export function encodeDfa(d: Dfa): string {
  const cell = (t: number | null) => (t === null ? '-' : String(t));
  return cell(d.start) + d.states.map((s, i) => B36[s.x]! + B36[s.y]! + (s.accept ? '1' : '0') + d.delta[i]!.map(cell).join('')).join('');
}

/** Code lesen und prüfen; `null` bei jedem Fehler (Länge, Bereich, Abstand). */
export function decodeDfa(code: string, alphabet: string): Dfa | null {
  const size = 3 + alphabet.length;
  const n = (code.length - 1) / size;
  if (!code || !Number.isInteger(n) || n < 0 || n > MAX_STATES) return null;
  const target = (c: string): number | null | undefined => (c === '-' ? null : /^\d$/.test(c) && Number(c) < n ? Number(c) : undefined);
  const start = target(code[0]!);
  if (start === undefined) return null;
  const states: DfaState[] = [];
  const delta: (number | null)[][] = [];
  for (let i = 0; i < n; i++) {
    const part = code.slice(1 + i * size, 1 + (i + 1) * size);
    const x = B36.indexOf(part[0]!);
    const y = B36.indexOf(part[1]!);
    if (x < 2 || x > DFA_W - 2 || y < 2 || y > DFA_H - 2 || !'01'.includes(part[2]!)) return null;
    const row = [...part.slice(3)].map(target);
    if (row.some((t) => t === undefined)) return null;
    states.push({ x, y, accept: part[2] === '1' });
    delta.push(row as (number | null)[]);
  }
  const d: Dfa = { alphabet: [...alphabet], states, start, delta };
  return states.every((s, i) => far(d, s.x, s.y, i)) ? d : null;
}
