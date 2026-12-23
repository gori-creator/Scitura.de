/**
 * Kleine Logik-Maschine der Simulation (reine Rechenlogik, ohne Zeichnen).
 *
 * Fakten sind Grundaussagen wie `elternteil(anna, ben)`, Regeln haben die Form
 * `kopf :- ziel1, ziel2.` wie in Prolog. Es gibt zwei Sonderziele: `verschieden`
 * (zwei Werte sind nicht gleich) und `nicht` (etwas ist nicht beweisbar).
 *
 * - `forward`: Vorwärtsverkettung Runde für Runde. Jede Regel sieht nur die Fakten
 *   vom Rundenbeginn. Regeln mit `nicht` kommen erst an die Reihe, wenn die
 *   Aussagen, auf die sie sich beziehen, vollständig sind (Schichten).
 * - `backward`: Rückwärtsverkettung mit Tiefensuche wie in Prolog (Fakten vor
 *   Regeln, Regeln von oben nach unten, Ziele von links nach rechts) mit
 *   Tiefengrenze und allen Zwischenschritten.
 *
 * Gezählt wird in beiden Richtungen, wie oft eine Regel geprüft wird.
 */

export interface Literal {
  /** Prädikat, z. B. `elternteil`. */
  p: string;
  /** Argumente; Großbuchstabe am Anfang = Variable. */
  a: readonly string[];
  /** `nicht`: gilt, wenn die Aussage nicht beweisbar ist. */
  not?: boolean;
}

export interface Rule {
  /** Feste Nummer der Regel (für Anzeige und Begründung). */
  id: number;
  head: Literal;
  body: readonly Literal[];
}

export interface Kb {
  facts: readonly Literal[];
  /** Die Reihenfolge ist die Suchreihenfolge. */
  rules: readonly Rule[];
}

export type Env = Readonly<Record<string, string>>;

export const NEQ = 'verschieden';

export const isVar = (t: string): boolean => /^[A-Z]/.test(t);
export const lit = (p: string, ...a: string[]): Literal => ({ p, a });
export const notLit = (p: string, ...a: string[]): Literal => ({ p, a, not: true });
export const keyOf = (l: Pick<Literal, 'p' | 'a'>): string => `${l.p}(${l.a.join(',')})`;

/** Variablen umbenennen (jede Regelanwendung bekommt eigene) – `X` wird zu `X_3`. */
const rename = (l: Literal, n: number): Literal => ({ ...l, a: l.a.map((t) => (isVar(t) ? `${t}_${n}` : t)) });
/** Variablenname ohne die Nummer der Umbenennung. */
export const plainVar = (t: string): string => t.replace(/_\d+$/, '');

export function deref(t: string, env: Env): string {
  let out = t;
  while (isVar(out) && env[out] !== undefined) out = env[out]!;
  return out;
}

export function bind(l: Literal, env: Env): Literal {
  return { ...l, a: l.a.map((t) => deref(t, env)) };
}

/** Zwei Aussagen zur Deckung bringen; `null`, wenn das nicht geht. */
export function unify(x: Literal, y: Literal, env: Env): Env | null {
  if (x.p !== y.p || x.a.length !== y.a.length) return null;
  const out: Record<string, string> = { ...env };
  for (let i = 0; i < x.a.length; i++) {
    const a = deref(x.a[i]!, out);
    const b = deref(y.a[i]!, out);
    if (a === b) continue;
    if (isVar(a)) out[a] = b;
    else if (isVar(b)) out[b] = a;
    else return null;
  }
  return out;
}

/* ---------------- Vorwärtsverkettung ---------------- */

export interface Derived {
  lit: Literal;
  /** Runde, in der die Aussage entstand (0 = Fakt). */
  round: number;
  /** Nummer der Regel; 0 bei Fakten. */
  rule: number;
  /** Voraussetzungen; `nicht`-Ziele tragen `not`. */
  from: readonly Literal[];
}

export interface Round {
  n: number;
  /** Zahl der in dieser Runde geprüften Regeln. */
  checked: number;
  /** Regeln, die etwas Neues geliefert haben. */
  fired: number[];
  added: string[];
}

export interface ForwardResult {
  known: Map<string, Derived>;
  rounds: Round[];
  checked: number;
  /** Das gesuchte Ziel wurde gefunden. */
  found: boolean;
}

/** Schicht jedes Prädikats: `nicht p` steht immer höher als alle Regeln für p. */
export function strata(rules: readonly Rule[]): Map<string, number> {
  const s = new Map<string, number>();
  const of = (p: string) => s.get(p) ?? 0;
  for (let i = 0; i <= rules.length; i++) {
    let changed = false;
    for (const r of rules) {
      const need = Math.max(of(r.head.p), ...r.body.map((b) => of(b.p) + (b.not ? 1 : 0)));
      if (need > of(r.head.p)) {
        s.set(r.head.p, need);
        changed = true;
      }
    }
    if (!changed) return s;
  }
  throw new Error('Regeln mit nicht im Kreis');
}

/** Alle Belegungen, mit denen der Rumpf aus den bekannten Aussagen folgt. */
function matches(body: readonly Literal[], known: readonly Literal[], env: Env): { env: Env; from: Literal[] }[] {
  const [first, ...rest] = body;
  if (!first) return [{ env, from: [] }];
  if (first.p === NEQ) {
    const [a, b] = bind(first, env).a;
    return a === b ? [] : matches(rest, known, env);
  }
  if (first.not) {
    const g = bind(first, env);
    if (known.some((k) => unify(g, k, {}))) return [];
    return matches(rest, known, env).map((m) => ({ env: m.env, from: [g, ...m.from] }));
  }
  const out: { env: Env; from: Literal[] }[] = [];
  for (const k of known) {
    const e = unify(first, k, env);
    if (!e) continue;
    for (const m of matches(rest, known, e)) out.push({ env: m.env, from: [k, ...m.from] });
  }
  return out;
}

/**
 * Vorwärtsverkettung. Ohne `goal` läuft sie, bis nichts Neues mehr kommt;
 * mit `goal` hört sie nach der Runde auf, in der das Ziel entstanden ist.
 */
export function forward(kb: Kb, goals: readonly Literal[] = []): ForwardResult {
  const known = new Map<string, Derived>();
  for (const f of kb.facts) known.set(keyOf(f), { lit: f, round: 0, rule: 0, from: [] });
  const s = strata(kb.rules);
  const top = Math.max(0, ...kb.rules.map((r) => s.get(r.head.p) ?? 0));
  const rounds: Round[] = [];
  let checked = 0;
  const reached = () => goals.some((g) => [...known.values()].some((d) => unify(g, d.lit, {})));
  let found = goals.length > 0 && reached();
  for (let layer = 0; layer <= top && !found; layer++) {
    const rules = kb.rules.filter((r) => (s.get(r.head.p) ?? 0) === layer);
    for (let more = true; more && !found; ) {
      const facts = [...known.values()].map((d) => d.lit);
      const round: Round = { n: rounds.length + 1, checked: rules.length, fired: [], added: [] };
      for (const rule of rules) {
        for (const m of matches(rule.body, facts, {})) {
          const head = bind(rule.head, m.env);
          const key = keyOf(head);
          if (known.has(key)) continue;
          known.set(key, { lit: head, round: round.n, rule: rule.id, from: m.from });
          round.added.push(key);
          if (!round.fired.includes(rule.id)) round.fired.push(rule.id);
        }
      }
      checked += round.checked;
      rounds.push(round);
      more = round.added.length > 0;
      found = goals.length > 0 && reached();
    }
  }
  return { known, rounds, checked, found };
}

/** Begründungskette einer Aussage: zuerst die Voraussetzungen, zuletzt sie selbst. */
export function explain(known: ReadonlyMap<string, Derived>, key: string, seen = new Set<string>()): Derived[] {
  const d = known.get(key);
  if (!d || seen.has(key)) return [];
  seen.add(key);
  return [...d.from.filter((f) => !f.not).flatMap((f) => explain(known, keyOf(f), seen)), d];
}

/* ---------------- Rückwärtsverkettung ---------------- */

export type RowKind = 'goal' | 'fact' | 'rule' | 'cut';
export type RowState = 'open' | 'ok' | 'fail';

export interface Row {
  id: number;
  parent: number;
  /** Einrücktiefe im Suchbaum. */
  indent: number;
  kind: RowKind;
  /** Ziel bzw. Fakt mit den Werten beim Aufruf. */
  lit: Literal;
  rule: number;
}

export type StepType = 'call' | 'fact' | 'try' | 'exit' | 'fail' | 'cut' | 'solution';

export interface Step {
  type: StepType;
  row: number;
  /** Bei `exit`: die Fakt- oder Regelzeile, mit der das Ziel erfüllt wurde (sonst −1). */
  via: number;
  /** Bisher geprüfte Regeln. */
  checked: number;
  /** Bisher gefundene Lösungen (ohne Wiederholungen). */
  found: number;
}

export interface BackwardResult {
  rows: Row[];
  steps: Step[];
  /** Verschiedene Lösungen in der Reihenfolge, in der die Suche sie findet. */
  solutions: Literal[];
  checked: number;
  /** Wie oft die Tiefengrenze erreicht wurde. */
  cuts: number;
  /** Größte erreichte Regeltiefe. */
  depth: number;
  /** Nach zu vielen Schritten abgebrochen. */
  aborted: boolean;
}

export interface BackwardOptions {
  /** Höchste Zahl ineinander angewendeter Regeln. */
  maxDepth?: number;
  maxSteps?: number;
  /** Nach der ersten Lösung aufhören. */
  first?: boolean;
}

export const DEFAULT_DEPTH = 12;
export const MAX_STEPS = 4000;

export function backward(kb: Kb, goal: Literal, o: BackwardOptions = {}): BackwardResult {
  const maxDepth = o.maxDepth ?? DEFAULT_DEPTH;
  const maxSteps = o.maxSteps ?? MAX_STEPS;
  const rows: Row[] = [];
  const steps: Step[] = [];
  const solutions: Literal[] = [];
  const seen = new Set<string>();
  let checked = 0;
  let cuts = 0;
  let depth = 0;
  let uses = 0;
  let stop = false;
  let aborted = false;

  const emit = (type: StepType, row: number, via = -1) => {
    if (steps.length >= maxSteps) {
      stop = aborted = true;
      return;
    }
    steps.push({ type, row, via, checked, found: solutions.length });
  };
  const add = (kind: RowKind, l: Literal, parent: number, rule = 0): number => {
    const id = rows.length;
    rows.push({ id, parent, indent: parent < 0 ? 0 : rows[parent]!.indent + 1, kind, lit: l, rule });
    return id;
  };

  /** Löst ein Ziel; `next` wird für jede Lösung aufgerufen. */
  function solve(g: Literal, env: Env, level: number, parent: number, next: (e: Env) => void): void {
    if (stop) return;
    const call = bind(g, env);
    const row = add('goal', call, parent);
    emit('call', row);
    let any = false;
    const done = (e: Env, via = -1) => {
      any = true;
      emit('exit', row, via);
      if (!stop) next(e);
    };
    if (call.p === NEQ) {
      if (call.a[0] !== call.a[1]) done(env);
    } else if (call.not) {
      // „nicht beweisbar“: eine eigene Teilsuche; findet sie nichts, gilt das Ziel
      let proven = false;
      const outer = stop;
      solve({ p: call.p, a: call.a }, env, level, row, () => {
        proven = true;
        stop = true;
      });
      if (proven && !aborted) stop = outer;
      if (!proven) done(env);
    } else {
      for (const f of kb.facts) {
        if (stop) break;
        const e = unify(call, f, env);
        if (!e) continue;
        const child = add('fact', f, row);
        emit('fact', child);
        done(e, child);
      }
      for (const rule of kb.rules) {
        if (stop) break;
        const n = ++uses;
        const head = rename(rule.head, n);
        const e = unify(call, head, env);
        if (!e) continue;
        if (level >= maxDepth) {
          cuts++;
          emit('cut', add('cut', call, row, rule.id));
          continue;
        }
        checked++;
        depth = Math.max(depth, level + 1);
        const child = add('rule', bind(head, e), row, rule.id);
        emit('try', child);
        const body = rule.body.map((b) => rename(b, n));
        let worked = false;
        const all = (i: number, env2: Env): void => {
          if (stop) return;
          if (i === body.length) {
            worked = true;
            done(env2, child);
          } else solve(body[i]!, env2, level + 1, child, (e3) => all(i + 1, e3));
        };
        all(0, e);
        if (!worked && !stop) emit('fail', child);
      }
    }
    if (!any && !stop) emit('fail', row);
  }

  solve(goal, {}, 0, -1, (env) => {
    const answer = bind(goal, env);
    const key = keyOf(answer);
    if (seen.has(key)) return;
    seen.add(key);
    solutions.push(answer);
    emit('solution', 0);
    if (o.first) stop = true;
  });
  return { rows, steps, solutions, checked, cuts, depth, aborted };
}

/** Zustand jeder sichtbaren Zeile nach den ersten `upto` + 1 Schritten. */
export function rowStates(res: BackwardResult, upto: number): { visible: number; states: Map<number, RowState> } {
  const states = new Map<number, RowState>();
  let visible = 0;
  for (let i = 0; i <= upto && i < res.steps.length; i++) {
    const s = res.steps[i]!;
    const row = res.rows[s.row]!;
    visible = Math.max(visible, s.row + 1);
    if (s.type === 'call' || s.type === 'try') states.set(row.id, 'open');
    else if (s.type === 'fail' || s.type === 'cut') states.set(row.id, 'fail');
    else if (s.type === 'fact') states.set(row.id, 'ok');
    else if (s.type === 'exit') {
      states.set(row.id, 'ok');
      if (s.via >= 0) states.set(s.via, 'ok');
    }
  }
  return { visible, states };
}
