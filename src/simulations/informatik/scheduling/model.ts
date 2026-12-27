/**
 * Rechenlogik: ein Prozessorkern, ganze Zeiteinheiten.
 *
 * `simulate` rechnet ereignisgesteuert (von Ereignis zu Ereignis) und liefert
 * Zeitabschnitte für den Zeitstrahl und je Prozess die Zustandsabschnitte.
 *
 * Feste Regeln:
 * - Gleichstand bei Auswahl nach Zahl (Rechenzeit, Restzeit, Priorität):
 *   zuerst, wer früher angekommen ist, dann der Name.
 * - Shortest Remaining Time First unterbricht nur bei echt kleinerer Restzeit.
 * - Zur gleichen Zeit kommen in die Warteschlange: erst neue Ankünfte, dann
 *   Rückkehrer aus der Ein-/Ausgabe, zuletzt der gerade Unterbrochene.
 * - Priorität 1 ist die höchste; Prioritäten unterbrechen nicht.
 * - Umschaltkosten nur bei Round Robin, beim Wechsel zu einem anderen Prozess
 *   (nicht beim ersten Start, nicht nach Leerlauf).
 */

export const ALGS = ['fcfs', 'sjf', 'srtf', 'rr', 'prio'] as const;
export type Alg = (typeof ALGS)[number];

export interface Proc {
  name: string;
  arrival: number;
  burst: number;
  /** 1 = höchste. */
  prio: number;
  /** Ein-/Ausgabe: nach `after` Zeiteinheiten Rechnen `length` Einheiten warten. */
  io?: { after: number; length: number };
}

export interface Options {
  alg: Alg;
  /** Zeitscheibe (Round Robin). */
  q?: number;
  /** Umschaltkosten (Round Robin). */
  cost?: number;
  /** Altern: je so viele Zeiteinheiten Warten eine Prioritätsstufe höher; 0 = aus. */
  aging?: number;
}

export interface Segment {
  from: number;
  to: number;
  kind: 'run' | 'switch' | 'idle';
  /** Nummer des Prozesses; −1 bei Leerlauf. */
  p: number;
}

export type State = 'neu' | 'bereit' | 'rechnend' | 'wartend' | 'fertig';
/** Weg in die Warteschlange: neu angekommen, aus Ein-/Ausgabe zurück, unterbrochen. */
export type Entry = 0 | 1 | 2;
export const ENTRY = { arrival: 0, back: 1, preempted: 2 } as const;

export interface ReadySpan {
  from: number;
  to: number;
  entry: Entry;
}
export interface Span {
  from: number;
  to: number;
}

export interface Run {
  procs: readonly Proc[];
  opts: Options;
  segments: Segment[];
  end: number;
  /** Erster Rechenbeginn. */
  first: number[];
  finish: number[];
  ready: ReadySpan[][];
  blocked: Span[][];
  /** Zahl der Umschaltungen von einem Prozess zum anderen, auch ohne Kosten. */
  switches: number;
}

export function simulate(procs: readonly Proc[], opts: Options): Run {
  const n = procs.length;
  const q = Math.max(1, Math.round(opts.q ?? 2));
  const cost = opts.alg === 'rr' ? Math.max(0, Math.round(opts.cost ?? 0)) : 0;
  const aging = Math.max(0, Math.round(opts.aging ?? 0));
  const rem = procs.map((p) => p.burst);
  const ioDone = procs.map((p) => !p.io || p.io.after >= p.burst || p.io.after < 1 || p.io.length < 1);
  const first = procs.map(() => -1);
  const finish = procs.map(() => -1);
  const ready: ReadySpan[][] = procs.map(() => []);
  const blocked: Span[][] = procs.map(() => []);
  const segments: Segment[] = [];
  const queue: number[] = [];
  /** Künftige Eintritte in die Warteschlange. */
  const pending: { at: number; entry: Entry; p: number }[] = procs.map((p, i) => ({ at: p.arrival, entry: ENTRY.arrival, p: i }));
  let t = 0;
  let cur = -1;
  let last = -1;
  let slice = 0;
  let open = n;
  let switches = 0;

  const order = () => pending.sort((a, b) => a.at - b.at || a.entry - b.entry || a.p - b.p);
  const enter = (p: number, from: number, entry: Entry) => {
    queue.push(p);
    ready[p]!.push({ from, to: -1, entry });
  };
  const admit = () => {
    order();
    while (pending.length && pending[0]!.at <= t) {
      const e = pending.shift()!;
      enter(e.p, e.at, e.entry);
    }
  };
  /** Rechenzeit bis zum Ende des laufenden Rechenabschnitts. */
  const burstLeft = (p: number) => (ioDone[p] ? rem[p]! : procs[p]!.io!.after - (procs[p]!.burst - rem[p]!));
  const add = (from: number, to: number, kind: Segment['kind'], p: number) => {
    if (to <= from) return;
    const prev = segments[segments.length - 1];
    if (prev && prev.to === from && prev.kind === kind && prev.p === p) prev.to = to;
    else segments.push({ from, to, kind, p });
  };
  const better = (a: number, b: number): number => {
    const tie = procs[a]!.arrival - procs[b]!.arrival || a - b;
    if (opts.alg === 'sjf' || opts.alg === 'srtf') return burstLeft(a) - burstLeft(b) || tie;
    return effectivePrio(procs[a]!.prio, t - ready[a]![ready[a]!.length - 1]!.from, aging) - effectivePrio(procs[b]!.prio, t - ready[b]![ready[b]!.length - 1]!.from, aging) || tie;
  };
  const pick = (): number => {
    let at = 0;
    if (opts.alg !== 'fcfs' && opts.alg !== 'rr') for (let i = 1; i < queue.length; i++) if (better(queue[i]!, queue[at]!) < 0) at = i;
    return queue.splice(at, 1)[0]!;
  };

  while (open > 0) {
    admit();
    if (cur < 0) {
      if (!queue.length) {
        order();
        const next = pending[0]!.at;
        add(t, next, 'idle', -1);
        t = next;
        last = -1;
        continue;
      }
      cur = pick();
      const span = ready[cur]![ready[cur]!.length - 1]!;
      if (last >= 0 && last !== cur) {
        switches++;
        if (cost > 0) {
          add(t, t + cost, 'switch', cur);
          t += cost;
          // Während des Umschaltens gilt der gewählte Prozess noch als bereit.
          admit();
        }
      }
      span.to = t;
      slice = q;
    }
    let len = burstLeft(cur);
    if (opts.alg === 'rr') len = Math.min(len, slice);
    if (opts.alg === 'srtf' && pending.length) {
      order();
      len = Math.min(len, pending[0]!.at - t);
    }
    if (first[cur]! < 0) first[cur] = t;
    add(t, t + len, 'run', cur);
    t += len;
    rem[cur]! -= len;
    slice -= len;
    last = cur;
    admit();
    if (rem[cur] === 0) {
      finish[cur] = t;
      open--;
      cur = -1;
    } else if (!ioDone[cur] && burstLeft(cur) === 0) {
      const io = procs[cur]!.io!;
      ioDone[cur] = true;
      blocked[cur]!.push({ from: t, to: t + io.length });
      pending.push({ at: t + io.length, entry: ENTRY.back, p: cur });
      cur = -1;
    } else if (opts.alg === 'rr' && slice === 0) {
      enter(cur, t, ENTRY.preempted);
      cur = -1;
    } else if (opts.alg === 'srtf' && queue.some((p) => burstLeft(p) < burstLeft(cur))) {
      enter(cur, t, ENTRY.preempted);
      cur = -1;
    }
  }
  return { procs, opts, segments, end: t, first, finish, ready, blocked, switches };
}

/** Priorität nach dem Altern. */
export const effectivePrio = (prio: number, waited: number, aging: number): number => (aging > 0 ? Math.max(1, prio - Math.floor(waited / aging)) : prio);

/* ---------------- Auswertung zu einem Zeitpunkt ---------------- */

export const segmentAt = (run: Run, t: number): Segment | null => run.segments.find((s) => s.from <= t && t < s.to) ?? null;

/** Zustand eines Prozesses in der Zeiteinheit, die bei `t` beginnt. */
export function stateAt(run: Run, p: number, t: number): State {
  if (t < run.procs[p]!.arrival) return 'neu';
  if (t >= run.finish[p]!) return 'fertig';
  const s = segmentAt(run, t);
  if (s && s.kind === 'run' && s.p === p) return 'rechnend';
  if (run.blocked[p]!.some((b) => b.from <= t && t < b.to)) return 'wartend';
  return 'bereit';
}

/** Noch zu rechnende Zeit zu Beginn der Zeiteinheit `t`. */
export const remainingAt = (run: Run, p: number, t: number): number =>
  run.procs[p]!.burst - run.segments.filter((s) => s.kind === 'run' && s.p === p).reduce((sum, s) => sum + Math.max(0, Math.min(s.to, t) - s.from), 0);

/**
 * Warteschlange zur Zeit `t` in der Reihenfolge, in der ausgewählt würde.
 * Ein Prozess, zu dem gerade umgeschaltet wird, steht vorn.
 */
export function queueAt(run: Run, t: number): number[] {
  const list = run.procs.map((_, p) => p).filter((p) => stateAt(run, p, t) === 'bereit');
  const span = (p: number): ReadySpan => [...run.ready[p]!].reverse().find((s) => s.from <= t)!;
  const s = segmentAt(run, t);
  const chosen = s?.kind === 'switch' ? s.p : -1;
  const { alg, aging = 0 } = run.opts;
  const key = (p: number): number => {
    if (alg === 'sjf' || alg === 'srtf') return burstLeftAt(run, p, t);
    if (alg === 'prio') return effectivePrio(run.procs[p]!.prio, t - span(p).from, aging);
    return 0;
  };
  return list.sort((a, b) => {
    if (a === chosen || b === chosen) return a === chosen ? -1 : 1;
    if (alg === 'fcfs' || alg === 'rr') return span(a).from - span(b).from || span(a).entry - span(b).entry || a - b;
    return key(a) - key(b) || run.procs[a]!.arrival - run.procs[b]!.arrival || a - b;
  });
}

export function burstLeftAt(run: Run, p: number, t: number): number {
  const { burst, io } = run.procs[p]!;
  const done = burst - remainingAt(run, p, t);
  return io && io.after < burst && done < io.after ? io.after - done : burst - done;
}

export type EventKind = 'arrive' | 'finish' | 'preempt' | 'block' | 'back' | 'switch' | 'start' | 'idle';
export interface Event {
  kind: EventKind;
  p: number;
}

/** Was zur Zeit `t` geschieht, in der Reihenfolge der Regeln. */
export function eventsAt(run: Run, t: number): Event[] {
  const out: Event[] = [];
  const each = (kind: EventKind, test: (p: number) => boolean) => run.procs.forEach((_, p) => test(p) && out.push({ kind, p }));
  each('finish', (p) => run.finish[p] === t);
  each('block', (p) => run.blocked[p]!.some((b) => b.from === t));
  each('arrive', (p) => run.procs[p]!.arrival === t);
  each('back', (p) => run.blocked[p]!.some((b) => b.to === t));
  each('preempt', (p) => run.ready[p]!.some((s) => s.from === t && s.entry === ENTRY.preempted) && stateAt(run, p, t) === 'bereit');
  const s = segmentAt(run, t);
  if (s && s.from === t) {
    if (s.kind === 'switch') out.push({ kind: 'switch', p: s.p });
    else if (s.kind === 'idle') out.push({ kind: 'idle', p: -1 });
    else out.push({ kind: 'start', p: s.p });
  }
  return out;
}

/* ---------------- Kennzahlen ---------------- */

export interface Metrics {
  turnaround: number[];
  waiting: number[];
  response: number[];
  meanTurnaround: number;
  meanWaiting: number;
  meanResponse: number;
  /** Anteil der Zeit, in der gerechnet wird (0 bis 1), von 0 bis zum Ende. */
  utilisation: number;
  /** Zeiteinheiten, die das Umschalten kostet. */
  lost: number;
}

export const mean = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);

export function metrics(run: Run): Metrics {
  const turnaround = run.procs.map((p, i) => run.finish[i]! - p.arrival);
  const waiting = run.procs.map((p, i) => turnaround[i]! - p.burst - run.blocked[i]!.reduce((s, b) => s + b.to - b.from, 0));
  const response = run.procs.map((p, i) => run.first[i]! - p.arrival);
  const total = (kind: Segment['kind']) => run.segments.filter((s) => s.kind === kind).reduce((s, x) => s + x.to - x.from, 0);
  return {
    turnaround,
    waiting,
    response,
    meanTurnaround: mean(turnaround),
    meanWaiting: mean(waiting),
    meanResponse: mean(response),
    utilisation: run.end ? total('run') / run.end : 0,
    lost: total('switch'),
  };
}

/* ---------------- Verhungern ---------------- */

/**
 * Ein benachteiligter Prozess X und ein Strom bevorzugter Prozesse, die immer
 * ankommen, kurz bevor der Kern frei wird.
 */
export function hungerProcs(count: number, alg: 'prio' | 'sjf'): Proc[] {
  const stream = (k: number): Proc => ({ name: 'ABCDEFGHIJKL'[k]!, arrival: k === 0 ? 0 : 3 * k - 1, burst: 3, prio: 1 });
  const slow: Proc = { name: 'X', arrival: 0, burst: alg === 'sjf' ? 8 : 4, prio: 5 };
  // X steht hinter A, damit A bei gleicher Ankunft zuerst rechnet.
  return [stream(0), slow, ...Array.from({ length: count }, (_, i) => stream(i + 1))];
}

/* ---------------- Mehrere Kerne (Ausblick) ---------------- */

export interface CoreRun {
  cores: Segment[][];
  end: number;
  waiting: number[];
  meanWaiting: number;
}

/** First Come First Served auf `m` Kernen: Der nächste Prozess nimmt den zuerst freien Kern. */
export function multiCore(procs: readonly Proc[], m: number): CoreRun {
  const cores: Segment[][] = Array.from({ length: Math.max(1, m) }, () => []);
  const free = cores.map(() => 0);
  const waiting = procs.map(() => 0);
  const order = procs.map((_, i) => i).sort((a, b) => procs[a]!.arrival - procs[b]!.arrival || a - b);
  for (const p of order) {
    let c = 0;
    for (let i = 1; i < free.length; i++) if (free[i]! < free[c]!) c = i;
    const start = Math.max(free[c]!, procs[p]!.arrival);
    if (start > free[c]!) cores[c]!.push({ from: free[c]!, to: start, kind: 'idle', p: -1 });
    cores[c]!.push({ from: start, to: start + procs[p]!.burst, kind: 'run', p });
    free[c] = start + procs[p]!.burst;
    waiting[p] = start - procs[p]!.arrival;
  }
  return { cores, end: Math.max(0, ...free), waiting, meanWaiting: mean(waiting) };
}
