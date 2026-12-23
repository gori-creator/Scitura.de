/**
 * Rechenlogik ohne Zeichnen: eine kleine Maschine mit mehreren Threads (lesen,
 * rechnen, schreiben, sperren), alle Abläufe, Semaphor, Puffer, Philosophen und
 * ein einfaches Zeitmodell. Ein Schritt ist immer unteilbar.
 */

export type ThreadId = 0 | 1;
/** Buchstabe eines Threads im Ablauf (`a` oder `b`). */
export const LETTERS = ['a', 'b'] as const;

export type Instr =
  | { op: 'prep' }
  | { op: 'lock'; res: string }
  | { op: 'lockboth'; res: [string, string] }
  | { op: 'unlock'; res: string }
  | { op: 'read' }
  | { op: 'add'; n: number }
  | { op: 'write' }
  | { op: 'work' };

export interface Machine {
  programs: Instr[][];
  start: number;
}

export interface State {
  pc: number[];
  /** Lokale Variable `alt` je Thread. */
  reg: (number | null)[];
  shared: number;
  /** Gehaltene Sperren: Name → Thread. */
  owner: Record<string, number>;
}

export const initial = (m: Machine): State => ({ pc: m.programs.map(() => 0), reg: m.programs.map(() => null), shared: m.start, owner: {} });

export const nextInstr = (m: Machine, s: State, t: number): Instr | null => m.programs[t]![s.pc[t]!] ?? null;

export const finished = (m: Machine, s: State, t: number): boolean => s.pc[t]! >= m.programs[t]!.length;
export const allDone = (m: Machine, s: State): boolean => m.programs.every((_, t) => finished(m, s, t));

/** Sperren, auf die der nächste Befehl von `t` wartet (leer, wenn er ausgeführt werden kann). */
export function waitsFor(m: Machine, s: State, t: number): string[] {
  const i = nextInstr(m, s, t);
  if (!i) return [];
  const wanted = i.op === 'lock' ? [i.res] : i.op === 'lockboth' ? i.res : [];
  return wanted.filter((r) => s.owner[r] !== undefined && s.owner[r] !== t);
}
export const enabled = (m: Machine, s: State, t: number): boolean => !finished(m, s, t) && waitsFor(m, s, t).length === 0;

/** Führt den nächsten Befehl von Thread `t` aus; `null`, wenn er warten muss oder fertig ist. */
export function step(m: Machine, s: State, t: number): State | null {
  if (!enabled(m, s, t)) return null;
  const i = nextInstr(m, s, t)!;
  const n: State = { pc: [...s.pc], reg: [...s.reg], shared: s.shared, owner: { ...s.owner } };
  n.pc[t] = s.pc[t]! + 1;
  if (i.op === 'lock') n.owner[i.res] = t;
  else if (i.op === 'lockboth') for (const r of i.res) n.owner[r] = t;
  else if (i.op === 'unlock') delete n.owner[i.res];
  else if (i.op === 'read') n.reg[t] = s.shared;
  else if (i.op === 'add') n.reg[t] = (s.reg[t] ?? 0) + i.n;
  else if (i.op === 'write') n.shared = s.reg[t] ?? s.shared;
  return n;
}

export interface TraceRow {
  thread: number;
  instr: Instr | null;
  /** `true`: Der Thread wollte, musste aber warten (oder war schon fertig). */
  waited: boolean;
  state: State;
}

/** Ablauf aus Buchstaben (`a`, `b`); ungültige Zeichen werden übergangen. */
export function runSchedule(m: Machine, schedule: string): { rows: TraceRow[]; state: State; waits: number } {
  let state = initial(m);
  const rows: TraceRow[] = [];
  let waits = 0;
  for (const ch of schedule) {
    const t = LETTERS.indexOf(ch as 'a' | 'b');
    if (t < 0 || t >= m.programs.length || finished(m, state, t)) continue;
    const instr = nextInstr(m, state, t);
    const next = step(m, state, t);
    if (next) state = next;
    else waits++;
    rows.push({ thread: t, instr, waited: !next, state });
  }
  return { rows, state, waits };
}

/** Nur Zeichen `a`/`b`, die im Ablauf etwas bedeuten, höchstens `max`. */
export function cleanSchedule(text: string, max = 40): string {
  return String(text).toLowerCase().replace(/[^ab]/g, '').slice(0, max);
}

/** Ergänzt einen Ablauf so, dass beide Threads fertig werden (abwechselnd, Wartende überspringen). */
export function completeSchedule(m: Machine, schedule: string): string {
  let state = runSchedule(m, schedule).state;
  let out = schedule;
  // Weiter im Wechsel: zuerst der Thread, der nicht zuletzt dran war
  let turn = schedule.endsWith('a') ? 1 : 0;
  for (let guard = 0; guard < 100 && !allDone(m, state); guard++) {
    const order = [turn, 1 - turn];
    const t = order.find((x) => enabled(m, state, x));
    if (t === undefined) break;
    state = step(m, state, t)!;
    out += LETTERS[t]!;
    turn = 1 - t;
  }
  return out;
}

const key = (s: State): string => `${s.pc.join(',')}|${s.reg.join(',')}|${s.shared}|${Object.keys(s.owner).sort().map((r) => `${r}${s.owner[r]}`).join('')}`;

export interface Exploration {
  /** Alle erreichbaren Zustände. */
  states: State[];
  /** Zustände, in denen nicht alle fertig sind und doch keiner weiterkann. */
  deadlocks: State[];
  /** Vollständige Abläufe (nur ausführbare Schritte), mit Endstand. */
  runs: { schedule: string; shared: number }[];
  /** Abläufe, die in einer Verklemmung enden. */
  stuck: string[];
}

/** Durchsucht den ganzen Zustandsraum. */
export function explore(m: Machine): Exploration {
  const seen = new Map<string, State>();
  const deadlocks: State[] = [];
  const runs: Exploration['runs'] = [];
  const stuck: string[] = [];
  const visit = (s: State, path: string): void => {
    seen.set(key(s), s);
    const can = m.programs.map((_, t) => t).filter((t) => enabled(m, s, t));
    if (!can.length) {
      if (allDone(m, s)) runs.push({ schedule: path, shared: s.shared });
      else {
        stuck.push(path);
        if (!deadlocks.some((d) => key(d) === key(s))) deadlocks.push(s);
      }
      return;
    }
    for (const t of can) visit(step(m, s, t)!, path + LETTERS[t]!);
  };
  visit(initial(m), '');
  return { states: [...seen.values()], deadlocks, runs, stuck };
}

/* ---------------- Konto ---------------- */

export interface Case {
  id: string;
  start: number;
  a: number;
  b: number;
}
export const ACCOUNT_CASES: readonly Case[] = [
  { id: 'zehn', start: 100, a: 10, b: 10 },
  { id: 'ein', start: 100, a: 50, b: 30 },
  { id: 'aus', start: 100, a: 50, b: -30 },
];
export const caseOf = (id: string): Case => ACCOUNT_CASES.find((c) => c.id === id) ?? ACCOUNT_CASES[0]!;
export const correctResult = (c: Case): number => c.start + c.a + c.b;

const body = (n: number): Instr[] => [{ op: 'read' }, { op: 'add', n }, { op: 'write' }];

/** Wettlauf ohne Schutz: je drei Schritte. */
export const raceMachine = (c: Case): Machine => ({ start: c.start, programs: [body(c.a), body(c.b)] });

export type LockMode = 'keine' | 'ganz' | 'schreiben' | 'eigene';
export const LOCK_MODES: readonly LockMode[] = ['ganz', 'keine', 'schreiben', 'eigene'];

/** Wie der Wettlauf, aber mit einem Schritt ohne gemeinsame Daten und je nach Art mit Sperre. */
export function lockMachine(c: Case, mode: LockMode): Machine {
  const program = (t: number, n: number): Instr[] => {
    const res = mode === 'eigene' ? `S${t + 1}` : 'S';
    const [r, a, w] = body(n) as [Instr, Instr, Instr];
    if (mode === 'keine') return [{ op: 'prep' }, r, a, w];
    if (mode === 'schreiben') return [{ op: 'prep' }, r, a, { op: 'lock', res }, w, { op: 'unlock', res }];
    return [{ op: 'prep' }, { op: 'lock', res }, r, a, w, { op: 'unlock', res }];
  };
  return { start: c.start, programs: [program(0, c.a), program(1, c.b)] };
}

/** Alle Verzahnungen von `na` Schritten A und `nb` Schritten B, in alphabetischer Reihenfolge. */
export function interleavings(na: number, nb: number): string[] {
  if (na === 0) return ['b'.repeat(nb)];
  if (nb === 0) return ['a'.repeat(na)];
  return [...interleavings(na - 1, nb).map((s) => `a${s}`), ...interleavings(na, nb - 1).map((s) => `b${s}`)];
}

/** Binomialkoeffizient (Zahl der Verzahnungen). */
export function binomial(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

export type Loss = 'keine' | 'a' | 'b';
export interface Interleaving {
  schedule: string;
  shared: number;
  ok: boolean;
  /** Wessen Buchung fehlt. */
  lost: Loss;
}

export function raceTable(c: Case): Interleaving[] {
  const m = raceMachine(c);
  return interleavings(3, 3).map((schedule) => {
    const shared = runSchedule(m, schedule).state.shared;
    return { schedule, shared, ok: shared === correctResult(c), lost: lossOf(c, schedule) };
  });
}
/** Wer zuletzt schreibt, gewinnt: Verloren geht die Buchung des anderen (Ablauf mit beiden Threads ganz). */
export function lossOf(c: Case, schedule: string): Loss {
  if (runSchedule(raceMachine(c), schedule).state.shared === correctResult(c)) return 'keine';
  return schedule.endsWith('a') ? 'b' : 'a';
}

/* ---------------- Semaphor ---------------- */

/** Gewählte Zählweise: Der Wert wird nie negativ, Wartende stehen in einer Schlange (FIFO). */
export interface Sem {
  value: number;
  queue: number[];
}
/** `P` (warten): nimmt eine Marke oder stellt `who` in die Schlange. Gibt `true`, wenn es sofort klappt. */
export function acquire(s: Sem, who: number): boolean {
  if (s.value > 0) {
    s.value--;
    return true;
  }
  s.queue.push(who);
  return false;
}
/** `V` (freigeben): weckt den ersten Wartenden (Wert bleibt) oder erhöht den Wert. Gibt den Geweckten zurück. */
export function release(s: Sem): number | null {
  const next = s.queue.shift();
  if (next !== undefined) return next;
  s.value++;
  return null;
}

export interface ParkEvent {
  kind: 'in' | 'out';
  car: number;
  /** Ergebnis: hineingefahren, wartet, weggefahren (mit nachrückendem Auto) oder nicht möglich. */
  result: 'in' | 'wait' | 'out' | 'none';
  woken: number | null;
}
export interface Park {
  places: number;
  /** Autos im Parkhaus, nach Reihenfolge der Einfahrt. */
  inside: number[];
  /** Autos an der Schranke. */
  queue: number[];
  value: number;
  events: ParkEvent[];
  /** Ohne Semaphor: Autos, für die kein Platz war. */
  clash: number;
}

export const PARK_MAX_QUEUE = 6;

/** Ereignisse: `k` = ein Auto kommt, `f` = das am längsten geparkte Auto fährt weg. */
export function simulatePark(places: number, events: string, withSem = true): Park {
  const sem: Sem = { value: places, queue: [] };
  const inside: number[] = [];
  const log: ParkEvent[] = [];
  let next = 1;
  let clash = 0;
  for (const ch of events) {
    if (ch === 'k') {
      if (sem.queue.length >= PARK_MAX_QUEUE || inside.length >= places + PARK_MAX_QUEUE) continue;
      const car = next++;
      if (!withSem) {
        inside.push(car);
        if (inside.length > places) clash++;
        sem.value = Math.max(0, places - inside.length);
        log.push({ kind: 'in', car, result: 'in', woken: null });
      } else if (acquire(sem, car)) {
        inside.push(car);
        log.push({ kind: 'in', car, result: 'in', woken: null });
      } else log.push({ kind: 'in', car, result: 'wait', woken: null });
    } else if (ch === 'f') {
      const car = inside.shift();
      if (car === undefined) {
        log.push({ kind: 'out', car: 0, result: 'none', woken: null });
        continue;
      }
      let woken: number | null = null;
      if (withSem) {
        woken = release(sem);
        if (woken !== null) inside.push(woken);
      } else sem.value = Math.max(0, places - inside.length);
      log.push({ kind: 'out', car, result: 'out', woken });
    }
  }
  return { places, inside, queue: sem.queue, value: sem.value, events: log, clash };
}

export interface BufferEvent {
  kind: 'put' | 'take';
  result: 'done' | 'wait' | 'busy' | 'lost' | 'empty';
  item: number;
  /** Der wartende Partner, der dadurch weiterkommt. */
  woke: 'producer' | 'consumer' | null;
}
export interface Buffer {
  size: number;
  items: number[];
  free: number;
  used: number;
  producerWaits: boolean;
  consumerWaits: boolean;
  events: BufferEvent[];
  /** Ohne Semaphor: verlorene Pakete und Griffe ins Leere. */
  errors: number;
}

/**
 * Erzeuger und Verbraucher mit begrenztem Puffer. `p`: Der Erzeuger will ablegen,
 * `c`: Der Verbraucher will holen. Ein wartender Thread tut nichts, bis der andere ihn weckt.
 */
export function simulateBuffer(size: number, events: string, withSem = true): Buffer {
  const items: number[] = [];
  const free: Sem = { value: size, queue: [] };
  const used: Sem = { value: 0, queue: [] };
  const log: BufferEvent[] = [];
  let made = 0;
  let errors = 0;
  const put = () => {
    items.push(++made);
    return made;
  };
  for (const ch of events) {
    if (ch !== 'p' && ch !== 'c') continue;
    const kind = ch === 'p' ? 'put' : 'take';
    if (!withSem) {
      if (ch === 'p') {
        if (items.length >= size) {
          errors++;
          log.push({ kind, result: 'lost', item: ++made, woke: null });
        } else log.push({ kind, result: 'done', item: put(), woke: null });
      } else {
        const item = items.shift();
        if (item === undefined) errors++;
        log.push({ kind, result: item === undefined ? 'empty' : 'done', item: item ?? 0, woke: null });
      }
      continue;
    }
    if (ch === 'p') {
      if (free.queue.length) log.push({ kind, result: 'busy', item: 0, woke: null });
      else if (acquire(free, 0)) {
        const item = put();
        const woken = release(used);
        if (woken !== null) {
          items.shift();
          release(free);
        }
        log.push({ kind, result: 'done', item, woke: woken === null ? null : 'consumer' });
      } else log.push({ kind, result: 'wait', item: 0, woke: null });
    } else if (used.queue.length) log.push({ kind, result: 'busy', item: 0, woke: null });
    else if (acquire(used, 1)) {
      const item = items.shift()!;
      const woken = release(free);
      if (woken !== null) {
        put();
        release(used);
      }
      log.push({ kind, result: 'done', item, woke: woken === null ? null : 'producer' });
    } else log.push({ kind, result: 'wait', item: 0, woke: null });
  }
  const freeValue = withSem ? free.value : Math.max(0, size - items.length);
  const usedValue = withSem ? used.value : items.length;
  return { size, items, free: freeValue, used: usedValue, producerWaits: free.queue.length > 0, consumerWaits: used.queue.length > 0, events: log, errors };
}

/** Nur erlaubte Zeichen, begrenzte Länge (für Ereignislisten aus Links). */
export const cleanEvents = (text: string, allowed: string, max = 30): string =>
  [...String(text).toLowerCase()].filter((c) => allowed.includes(c)).join('').slice(0, max);

/* ---------------- Verklemmung ---------------- */

export type Remedy = 'keine' | 'ordnung' | 'alles';
export const REMEDIES: readonly Remedy[] = ['keine', 'ordnung', 'alles'];
/** Die zwei Betriebsmittel: Drucker `D` und Scanner `S`. */
export const RESOURCES = ['D', 'S'] as const;
export type Resource = (typeof RESOURCES)[number];

export function deadlockMachine(remedy: Remedy): Machine {
  const use = (first: Resource, second: Resource): Instr[] => [
    { op: 'lock', res: first },
    { op: 'lock', res: second },
    { op: 'work' },
    { op: 'unlock', res: second },
    { op: 'unlock', res: first },
  ];
  if (remedy === 'alles') {
    const all = (): Instr[] => [{ op: 'lockboth', res: ['D', 'S'] }, { op: 'work' }, { op: 'unlock', res: 'S' }, { op: 'unlock', res: 'D' }];
    return { start: 0, programs: [all(), all()] };
  }
  return { start: 0, programs: [use('D', 'S'), remedy === 'ordnung' ? use('D', 'S') : use('S', 'D')] };
}

export interface Edge {
  /** Knoten: `t0`, `t1` für Threads, `D`, `S` für Betriebsmittel. */
  from: string;
  to: string;
  kind: 'belegt' | 'wartet';
}

/** Betriebsmittelzuteilungsgraph: belegte Sperren (Betriebsmittel → Thread), Warten (Thread → Betriebsmittel). */
export function resourceGraph(m: Machine, s: State): Edge[] {
  const edges: Edge[] = [];
  for (const r of Object.keys(s.owner).sort()) edges.push({ from: r, to: `t${s.owner[r]}`, kind: 'belegt' });
  m.programs.forEach((_, t) => {
    for (const r of waitsFor(m, s, t)) edges.push({ from: `t${t}`, to: r, kind: 'wartet' });
  });
  return edges;
}

/** Ein Kreis im Graphen als Knotenfolge oder `null`. */
export function findCycle(edges: readonly Edge[]): string[] | null {
  const next = new Map<string, string[]>();
  for (const e of edges) next.set(e.from, [...(next.get(e.from) ?? []), e.to]);
  const path: string[] = [];
  const done = new Set<string>();
  const visit = (node: string): string[] | null => {
    const at = path.indexOf(node);
    if (at >= 0) return path.slice(at);
    if (done.has(node)) return null;
    path.push(node);
    for (const n of next.get(node) ?? []) {
      const found = visit(n);
      if (found) return found;
    }
    path.pop();
    done.add(node);
    return null;
  };
  for (const start of next.keys()) {
    const found = visit(start);
    if (found) return found;
  }
  return null;
}

/** Keiner kann weiter, obwohl nicht alle fertig sind. */
export const isDeadlock = (m: Machine, s: State): boolean => !allDone(m, s) && !m.programs.some((_, t) => enabled(m, s, t));

/** Kann von diesem Zustand aus noch eine Verklemmung eintreten? */
export function canStillDeadlock(m: Machine, s: State): boolean {
  if (isDeadlock(m, s)) return true;
  return m.programs.some((_, t) => {
    const n = step(m, s, t);
    return n !== null && canStillDeadlock(m, n);
  });
}

export type Condition = 'ausschluss' | 'halten' | 'entzug' | 'kreis';
export const CONDITIONS: readonly Condition[] = ['ausschluss', 'halten', 'entzug', 'kreis'];
/** Welche der vier Bedingungen die Abhilfe aufhebt. */
export const brokenBy = (remedy: Remedy): Condition | null => (remedy === 'ordnung' ? 'kreis' : remedy === 'alles' ? 'halten' : null);

/* ---------------- Speisende Philosophen ---------------- */

export interface Table {
  n: number;
  /** 0 denkt, 1 hat die erste Gabel, 2 isst (beide Gabeln). */
  stage: number[];
  /** Wer hält Gabel `i`? Gabel `i` liegt links von Teller `i`, Gabel `i + 1` rechts. */
  fork: (number | null)[];
  meals: number[];
  /** Zuletzt angetippt und warten müssen. */
  blocked: number | null;
}

/** Reihenfolge der zwei Gabeln eines Platzes; mit fester Ordnung zuerst die mit der kleineren Nummer. */
export function forksOf(i: number, n: number, ordered: boolean): [number, number] {
  const left = i;
  const right = (i + 1) % n;
  return ordered && right < left ? [right, left] : [left, right];
}

export const emptyTable = (n: number): Table => ({ n, stage: Array<number>(n).fill(0), fork: Array<number | null>(n).fill(null), meals: Array<number>(n).fill(0), blocked: null });

/** Platz `i` macht den nächsten Schritt: Gabel nehmen, zweite Gabel nehmen, essen beenden. */
export function advance(t: Table, i: number, ordered: boolean): Table | null {
  const out: Table = { n: t.n, stage: [...t.stage], fork: [...t.fork], meals: [...t.meals], blocked: null };
  const [first, second] = forksOf(i, t.n, ordered);
  if (t.stage[i] === 2) {
    out.fork[first] = null;
    out.fork[second] = null;
    out.stage[i] = 0;
    out.meals[i]!++;
    return out;
  }
  const wanted = t.stage[i] === 0 ? first : second;
  if (t.fork[wanted] !== null) return null;
  out.fork[wanted] = i;
  out.stage[i]!++;
  return out;
}

/** Ereignisse sind Ziffern 1 bis `n` (Platznummern). */
export function simulateTable(n: number, events: string, ordered: boolean): Table {
  let t = emptyTable(n);
  for (const ch of events) {
    const i = Number(ch) - 1;
    if (!Number.isInteger(i) || i < 0 || i >= n) continue;
    const next = advance(t, i, ordered);
    t = next ?? { ...t, blocked: i };
  }
  return t;
}

export const tableStuck = (t: Table, ordered: boolean): boolean => t.stage.every((_, i) => advance(t, i, ordered) === null);

/** Plätze, die auf eine Gabel warten, und wer sie hält. */
export function tableWaits(t: Table, ordered: boolean): { seat: number; fork: number; holder: number }[] {
  return t.stage.flatMap((stage, i) => {
    if (stage === 2) return [];
    const [first, second] = forksOf(i, t.n, ordered);
    const fork = stage === 0 ? first : second;
    const holder = t.fork[fork];
    return holder === null || holder === undefined ? [] : [{ seat: i, fork, holder }];
  });
}

/** Kreis des Wartens am Tisch? */
export function tableCycle(t: Table, ordered: boolean): boolean {
  const edges: Edge[] = [];
  for (const w of tableWaits(t, ordered)) edges.push({ from: `p${w.seat}`, to: `p${w.holder}`, kind: 'wartet' });
  return findCycle(edges) !== null;
}

/** Alle erreichbaren Tischzustände (ohne Zähler der Mahlzeiten). */
export function exploreTable(n: number, ordered: boolean): Table[] {
  const seen = new Map<string, Table>();
  const todo = [emptyTable(n)];
  const id = (t: Table) => `${t.stage.join('')}|${t.fork.map((f) => f ?? '-').join('')}`;
  seen.set(id(todo[0]!), todo[0]!);
  while (todo.length) {
    const t = todo.pop()!;
    for (let i = 0; i < n; i++) {
      const next = advance(t, i, ordered);
      if (next && !seen.has(id(next))) {
        seen.set(id(next), next);
        todo.push(next);
      }
    }
  }
  return [...seen.values()];
}

/* ---------------- Zeitmodell ---------------- */

export type Phase = 'ready' | 'setup' | 'free' | 'lock' | 'wait' | 'done';
export interface Timeline {
  /** Je Thread die Phase in jeder Zeiteinheit. */
  lanes: Phase[][];
  total: number;
  /** Zeiteinheiten, die Threads an der Sperre gewartet haben. */
  waited: number;
}

export const WORK = 24;
export const OVERHEAD = 2;

const split = (total: number, parts: number): number[] => Array.from({ length: parts }, (_, i) => Math.floor(total / parts) + (i < total % parts ? 1 : 0));

/**
 * `threads` Threads teilen sich `WORK` Einheiten Arbeit auf `cores` Rechenkernen.
 * Jeder Thread braucht zuerst `OVERHEAD` Einheiten Verwaltung, dann seinen freien
 * Anteil und dann den Anteil im kritischen Abschnitt (nur einer gleichzeitig).
 */
export function schedule(threads: number, cores: number, lockedPercent: number): Timeline {
  const locked = Math.round((WORK * lockedPercent) / 100);
  const free = split(WORK - locked, threads);
  const lock = split(locked, threads);
  const left = Array.from({ length: threads }, (_, i) => ({ setup: OVERHEAD, free: free[i]!, lock: lock[i]! }));
  const lanes: Phase[][] = left.map(() => []);
  let holder: number | null = null;
  let waited = 0;
  let time = 0;
  let turn = 0;
  const done = (i: number) => left[i]!.setup + left[i]!.free + left[i]!.lock === 0;
  while (left.some((_, i) => !done(i)) && time < 500) {
    const now: Phase[] = left.map((_, i) => (done(i) ? 'done' : 'ready'));
    let used = 0;
    // Der Halter der Sperre läuft zuerst weiter, die übrigen Kerne werden reihum vergeben
    const order = Array.from({ length: threads }, (_, i) => (turn + i) % threads);
    if (holder !== null) order.sort((a, b) => Number(b === holder) - Number(a === holder));
    for (const i of order) {
      const w = left[i]!;
      if (done(i)) continue;
      const needsLock = w.setup === 0 && w.free === 0;
      if (needsLock && holder !== null && holder !== i) {
        now[i] = 'wait';
        waited++;
        continue;
      }
      if (used >= cores) continue;
      used++;
      if (w.setup > 0) {
        w.setup--;
        now[i] = 'setup';
      } else if (w.free > 0) {
        w.free--;
        now[i] = 'free';
      } else {
        holder = i;
        w.lock--;
        now[i] = 'lock';
      }
    }
    if (holder !== null && left[holder]!.lock === 0) holder = null;
    now.forEach((p, i) => lanes[i]!.push(p));
    turn = (turn + cores) % threads;
    time++;
  }
  return { lanes, total: time, waited };
}

/** Kürzest mögliche Zeit mit unbegrenzt vielen Threads ohne Verwaltung (Amdahl). */
export const amdahlTime = (total: number, serial: number, cores: number): number => serial + (total - serial) / cores;

/**
 * Zwei Threads auf einem oder zwei Kernen: Reihen der laufenden Threads je Kern.
 * Ein Kern: abwechselnd (nebenläufig); zwei Kerne: gleichzeitig (parallel).
 */
export function coreRows(cores: 1 | 2, slices = 6): number[][] {
  if (cores === 1) return [Array.from({ length: slices }, (_, i) => i % 2)];
  return [Array.from({ length: slices / 2 }, () => 0), Array.from({ length: slices / 2 }, () => 1)];
}
