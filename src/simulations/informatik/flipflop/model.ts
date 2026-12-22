/**
 * Rechenlogik zu Flipflops: RS-Flipflop als Gatternetz mit Laufzeit,
 * getaktete Flipflops über der Zeit, Register und Frequenzteiler.
 *
 * Die Schaltnetze des Informatik-Kerns kennen bewusst keine Kreise. Die
 * Rückkopplung wird deshalb hier gerechnet: Zwei Gatter schauen jeweils auf
 * den Ausgang des anderen, Zeiteinheit für Zeiteinheit.
 */
export type Bit = 0 | 1;
export type GateKind = 'nor' | 'nand';
/** Die beiden Ausgänge: Q und Q̄ (hier `n`). */
export interface Pair {
  q: Bit;
  n: Bit;
}
/**
 * Zustand vor der letzten Änderung der Eingänge: 0 oder 1 gespeichert, `v` =
 * beide Ausgänge gleich (nach dem verbotenen Zustand), `x` = unbestimmt (nach
 * dem Einschalten des Stroms).
 */
export type Before = '0' | '1' | 'v' | 'x';
/** Welches Gatter schneller ist. */
export type Speed = 'gleich' | 'oben' | 'unten';

export const bit = (x: unknown): Bit => (x === true || x === 1 || x === '1' ? 1 : 0);
export const not = (x: Bit): Bit => (x ? 0 : 1);

export function clampInt(x: unknown, lo: number, hi: number, fallback = lo): number {
  const n = typeof x === 'number' ? x : typeof x === 'string' && x.trim() !== '' ? Number(x) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(hi, Math.max(lo, Math.floor(n)));
}

/* ------------------------------ RS-Flipflop ---------------------------- */

export function gate(kind: GateKind, a: Bit, b: Bit): Bit {
  return kind === 'nor' ? not(bit(a || b)) : not(bit(a && b));
}

/** Ruhepegel der Eingänge (nichts passiert): NOR 0, NAND 1. */
export const restLevel = (kind: GateKind): Bit => (kind === 'nor' ? 0 : 1);
/** Wert beider Ausgänge im verbotenen Zustand: NOR 0, NAND 1. */
export const forbiddenOut = (kind: GateKind): Bit => (kind === 'nor' ? 0 : 1);
/** Ist der Eingang mit diesem Pegel aktiv? */
export const isActive = (kind: GateKind, level: Bit): boolean => level !== restLevel(kind);

export type Action = 'hold' | 'set' | 'reset' | 'forbidden';

/** Was die Pegel an S und R (bzw. S̄ und R̄) verlangen. */
export function actionOf(kind: GateKind, s: Bit, r: Bit): Action {
  const a = isActive(kind, s);
  const b = isActive(kind, r);
  if (a && b) return 'forbidden';
  if (a) return 'set';
  return b ? 'reset' : 'hold';
}

/** Eingang des oberen Gatters (Ausgang Q): NOR bekommt R, NAND bekommt S̄. */
export const upperInput = (kind: GateKind, s: Bit, r: Bit): Bit => (kind === 'nor' ? r : s);
/** Eingang des unteren Gatters (Ausgang Q̄). */
export const lowerInput = (kind: GateKind, s: Bit, r: Bit): Bit => (kind === 'nor' ? s : r);

export function pairOf(kind: GateKind, before: Before): Pair {
  if (before === '1') return { q: 1, n: 0 };
  if (before === '0') return { q: 0, n: 1 };
  const f = forbiddenOut(kind);
  return { q: f, n: f };
}

export const beforeOf = (p: Pair): Before => (p.q === p.n ? 'v' : p.q ? '1' : '0');

/** Gatterlaufzeiten (oben, unten) in Zeiteinheiten. */
export function delaysOf(speed: Speed): [number, number] {
  return speed === 'oben' ? [1, 2] : speed === 'unten' ? [2, 1] : [1, 1];
}

/**
 * Verlauf des Gatternetzes. Beide Gatter rechnen mit den Werten der
 * vorherigen Zeiteinheit. Ein Ausgang ändert sich erst, wenn der neue Wert so
 * viele Einheiten lang verlangt wurde, wie das Gatter braucht; vorher kann
 * sich die Änderung erledigen (träge Verzögerung).
 *
 * `inputs(t)` sind die Pegel, die von t bis t + 1 anliegen. Ergebnis: Werte zu
 * den Zeiten 0 bis `steps`.
 */
export function traceLatch(kind: GateKind, start: Pair, inputs: (t: number) => readonly [Bit, Bit], steps: number, speed: Speed = 'gleich'): Pair[] {
  const [du, dl] = delaysOf(speed);
  const out: Pair[] = [{ ...start }];
  let pu = 0;
  let pl = 0;
  for (let t = 0; t < steps; t++) {
    const { q, n } = out[t]!;
    const [s, r] = inputs(t);
    const wantQ = gate(kind, upperInput(kind, s, r), n);
    const wantN = gate(kind, lowerInput(kind, s, r), q);
    let nq = q;
    let nn = n;
    if (wantQ !== q) {
      if (++pu >= du) {
        nq = wantQ;
        pu = 0;
      }
    } else pu = 0;
    if (wantN !== n) {
      if (++pl >= dl) {
        nn = wantN;
        pl = 0;
      }
    } else pl = 0;
    out.push({ q: nq, n: nn });
  }
  return out;
}

/** Zeiteinheiten, die in der RS-Ansicht gezeigt werden. */
export const LATCH_STEPS = 6;

export interface Settled {
  trace: Pair[];
  /** Ab dieser Zeit ändert sich nichts mehr (bei `osc` bedeutungslos). */
  t: number;
  /** Die Ausgänge wechseln immer weiter. */
  osc: boolean;
  /** Unbestimmt (nach dem Einschalten, ohne aktiven Eingang). */
  unknown: boolean;
  end: Pair;
}

const same = (a: Pair, b: Pair) => a.q === b.q && a.n === b.n;

/** Reaktion auf feste Pegel, ausgehend vom Zustand `before`. */
export function settle(kind: GateKind, before: Before, s: Bit, r: Bit, speed: Speed = 'gleich'): Settled {
  const start = pairOf(kind, before);
  if (before === 'x' && actionOf(kind, s, r) === 'hold') {
    const trace = Array.from({ length: LATCH_STEPS + 1 }, () => ({ ...start }));
    return { trace, t: 0, osc: false, unknown: true, end: start };
  }
  const trace = traceLatch(kind, start, () => [s, r], LATCH_STEPS, speed);
  const end = trace[LATCH_STEPS]!;
  const osc = !same(end, trace[LATCH_STEPS - 1]!);
  let t = LATCH_STEPS;
  while (t > 0 && same(trace[t - 1]!, end)) t--;
  return { trace, t: osc ? LATCH_STEPS : t, osc, unknown: false, end };
}

/** Zustand, mit dem es nach dieser Einstellung weitergeht. */
export function nextBefore(kind: GateKind, before: Before, s: Bit, r: Bit, speed: Speed = 'gleich'): Before {
  const res = settle(kind, before, s, r, speed);
  if (res.unknown) return 'x';
  return res.osc ? 'v' : beforeOf(res.end);
}

export interface TruthRow {
  s: Bit;
  r: Bit;
  action: Action;
}

/** Zeilen der Wahrheitstafel in der Reihenfolge 00, 01, 10, 11. */
export function truthRows(kind: GateKind): TruthRow[] {
  return [0, 1, 2, 3].map((k) => {
    const s = bit(k >> 1);
    const r = bit(k & 1);
    return { s, r, action: actionOf(kind, s, r) };
  });
}

/** Abstrakter Speicher ohne Gatter: die Referenz für setzen und zurücksetzen. */
export function rsReference(prev: Bit, set: boolean, reset: boolean): Bit {
  return set ? 1 : reset ? 0 : prev;
}

/* ------------------------- Verbotener Zustand -------------------------- */

/** Welcher Eingang zuerst losgelassen wird. */
export type Release = 'beide' | 's' | 'r';

export const FORBIDDEN_STEPS = 12;
/** Beide Eingänge werden bei t = 1 aktiv. */
export const PRESS_AT = 1;
/** Erstes Loslassen. */
export const RELEASE_AT = 5;
/** Zweites Loslassen, wenn nacheinander losgelassen wird. */
export const SECOND_AT = 8;

export interface ForbiddenRun {
  s: Bit[];
  r: Bit[];
  trace: Pair[];
  osc: boolean;
  end: Pair;
}

/** Beide Eingänge aktivieren und wieder loslassen. */
export function forbiddenRun(kind: GateKind, before: '0' | '1', release: Release, speed: Speed): ForbiddenRun {
  const rest = restLevel(kind);
  const act = not(rest);
  const endS = release === 's' ? RELEASE_AT : release === 'r' ? SECOND_AT : RELEASE_AT;
  const endR = release === 'r' ? RELEASE_AT : release === 's' ? SECOND_AT : RELEASE_AT;
  const level = (t: number, end: number): Bit => (t >= PRESS_AT && t < end ? act : rest);
  const s = Array.from({ length: FORBIDDEN_STEPS + 1 }, (_, t) => level(t, endS));
  const r = Array.from({ length: FORBIDDEN_STEPS + 1 }, (_, t) => level(t, endR));
  const trace = traceLatch(kind, pairOf(kind, before), (t) => [s[t]!, r[t]!], FORBIDDEN_STEPS, speed);
  const end = trace[FORBIDDEN_STEPS]!;
  return { s, r, trace, osc: !same(end, trace[FORBIDDEN_STEPS - 1]!), end };
}

/* ---------------------------- Mit Taktsignal --------------------------- */

/** Zeitabschnitte der Dateneingänge. */
export const SLOTS = 16;
/** Halbe Abschnitte: Flanken liegen mitten in einem Abschnitt der Daten. */
export const SAMPLES = SLOTS * 2;

/** Bitmuster aus einem Link lesen: nur 0 und 1, auf `SLOTS` Stellen gebracht. */
export function parsePattern(text: unknown): Bit[] {
  const clean = String(text ?? '')
    .replace(/[^01]/g, '')
    .slice(0, SLOTS);
  return Array.from({ length: SLOTS }, (_, i) => bit(clean[i] ?? '0'));
}

export const patternText = (bits: readonly Bit[]): string => bits.join('');

export function togglePattern(text: unknown, slot: number): string {
  const bits = parsePattern(text);
  if (slot >= 0 && slot < SLOTS) bits[slot] = not(bits[slot]!);
  return patternText(bits);
}

/** Daten in halben Abschnitten. */
export const samplesOf = (bits: readonly Bit[]): Bit[] => Array.from({ length: SAMPLES }, (_, i) => bits[i >> 1] ?? 0);

/** Takt: Periode 4 Abschnitte, erste steigende Flanke mitten im zweiten Abschnitt. */
export function clockSamples(): Bit[] {
  return Array.from({ length: SAMPLES }, (_, i) => bit((i + 5) % 8 < 4));
}

/** Stellen (in halben Abschnitten), an denen der Takt von 0 auf 1 wechselt. */
export function risingEdges(c: readonly Bit[]): number[] {
  return c.flatMap((x, i) => (i > 0 && x === 1 && c[i - 1] === 0 ? [i] : []));
}

/** Taktzustandsgesteuertes D-Latch: bei C = 1 folgt Q dem Eingang D. */
export function dLatch(d: readonly Bit[], c: readonly Bit[], q0: Bit = 0): Bit[] {
  let q = q0;
  return d.map((x, i) => (q = c[i] ? x : q));
}

/** Taktflankengesteuertes D-Flipflop: übernimmt D nur bei der steigenden Flanke. */
export function dFlipFlop(d: readonly Bit[], c: readonly Bit[], q0: Bit = 0, c0: Bit = 0): Bit[] {
  let q = q0;
  let last = c0;
  return d.map((x, i) => {
    if (c[i] && !last) q = x;
    last = c[i]!;
    return q;
  });
}

/** Wert im Zeitdiagramm: 0, 1, `v` (verboten: Q = Q̄ = 0) oder `x` (unbestimmt). */
export type Level = 0 | 1 | 'v' | 'x';

/** Getaktetes RS-Flipflop (NOR mit zwei UND davor), taktzustandsgesteuert. */
export function clockedRs(s: readonly Bit[], r: readonly Bit[], c: readonly Bit[]): Level[] {
  let q: Level = 0;
  return s.map((x, i) => {
    const set = c[i] === 1 && x === 1;
    const reset = c[i] === 1 && r[i] === 1;
    if (set && reset) q = 'v';
    else if (set) q = 1;
    else if (reset) q = 0;
    // Beide wirksamen Eingänge fallen gleichzeitig weg: Ausgang offen
    else if (q === 'v') q = 'x';
    return q;
  });
}

/* ------------------------------- Register ------------------------------ */

export type RegWidth = 4 | 8;
export const regWidth = (x: unknown): RegWidth => (String(x) === '8' ? 8 : 4);
export const valuesOf = (n: number): number => 2 ** n;
export const clampValue = (x: unknown, n: RegWidth): number => clampInt(x, 0, valuesOf(n) - 1, 0);

/** Bits eines Werts, höchstwertiges zuerst. */
export const bitsMsb = (v: number, n: number): Bit[] => Array.from({ length: n }, (_, i) => bit((v >> (n - 1 - i)) & 1));

export type ShiftDir = 'l' | 'r';

/**
 * Ein Taktimpuls im Schieberegister. `l`: alle Bits eine Stelle nach links,
 * rechts kommt `serial` hinein. `r`: umgekehrt. `out` ist das Bit, das
 * herausfällt.
 */
export function shiftRegister(value: number, serial: Bit, dir: ShiftDir, n: RegWidth): { value: number; out: Bit } {
  const v = clampValue(value, n);
  if (dir === 'l') return { value: ((v << 1) | serial) & (valuesOf(n) - 1), out: bit((v >> (n - 1)) & 1) };
  return { value: (v >> 1) | (serial << (n - 1)), out: bit(v & 1) };
}

/** Ein Taktimpuls beim parallelen Laden: Alle Flipflops übernehmen ihr D. */
export function loadRegister(input: number, n: RegWidth): number {
  return clampValue(input, n);
}

/* -------------------------- Frequenzteiler ----------------------------- */

export const MAX_STAGES = 4;
export const MAX_PULSES = 16;

export interface CounterRun {
  /** Takt: zwei halbe Impulse je Takt, erst 0, dann 1. */
  clock: Bit[];
  /** Ausgänge Q₀, Q₁, … in halben Impulsen. */
  q: Bit[][];
}

/**
 * Kette aus D-Flipflops mit D = Q̄. Die erste Stufe wird vom Takt geschaltet,
 * jede weitere vom Q̄ der vorigen (asynchroner Vorwärtszähler).
 */
export function counterRun(stages: number, pulses = MAX_PULSES): CounterRun {
  const clock = Array.from({ length: pulses * 2 + 1 }, (_, i) => bit(i % 2 === 1));
  const q: Bit[][] = [];
  let c = clock;
  let c0: Bit = 0;
  for (let k = 0; k < stages; k++) {
    let state: Bit = 0;
    let last = c0;
    const line = c.map((x) => {
      if (x && !last) state = not(state);
      last = x;
      return state;
    });
    q.push(line);
    // Q̄ der Stufe taktet die nächste; am Anfang ist Q̄ = 1
    c = line.map(not);
    c0 = 1;
  }
  return { clock, q };
}

/** Zählerstand nach `pulses` steigenden Flanken. */
export function countAfter(pulses: number, stages: number): number {
  return pulses % valuesOf(stages);
}

/** Frequenz hinter `k` Teilerstufen. */
export const dividedFrequency = (f: number, k: number): number => f / valuesOf(k);

/** Uhrenquarz und die Zahl der Stufen bis 1 Hz. */
export const QUARTZ_HZ = 32768;
export const QUARTZ_STAGES = 15;
