/**
 * Flipflops: Gatternetz mit Rückkopplung gegen einen Speicher ohne Gatter,
 * D-Latch und D-Flipflop gegen unabhängige Referenzen (alle Eingangsfolgen
 * bis Länge 6), Schieberegister gegen Listenoperationen, Zähler gegen
 * Rechnung, Aufgaben, kaputte Links und Aufgabenmodus.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  actionOf,
  bitsMsb,
  clampInt,
  clampValue,
  clockedRs,
  clockSamples,
  countAfter,
  counterRun,
  dFlipFlop,
  dividedFrequency,
  dLatch,
  forbiddenOut,
  forbiddenRun,
  gate,
  nextBefore,
  not,
  pairOf,
  parsePattern,
  QUARTZ_HZ,
  QUARTZ_STAGES,
  regWidth,
  restLevel,
  risingEdges,
  SAMPLES,
  samplesOf,
  settle,
  shiftRegister,
  SLOTS,
  togglePattern,
  traceLatch,
  truthRows,
  type Before,
  type Bit,
  type Pair,
} from '../src/simulations/informatik/flipflop/model';
import { PRESETS } from '../src/simulations/informatik/flipflop/presets';
import { clockSentence, differences, signalsOf, type ClockState } from '../src/simulations/informatik/flipflop/scene-clock';
import { counterSentence } from '../src/simulations/informatik/flipflop/scene-counter';
import { forbiddenSentence, drawForbiddenView } from '../src/simulations/informatik/flipflop/scene-forbidden';
import { tileFor } from '../src/simulations/informatik/flipflop/scene-quiz';
import { nextValue, registerSentence } from '../src/simulations/informatik/flipflop/scene-register';
import { drawRsView, rsSentence, type RsState } from '../src/simulations/informatik/flipflop/scene-rs';
import { STRINGS } from '../src/simulations/informatik/flipflop/strings';
import { checkTask, makeTask, parseAnswer, TASK_COUNT } from '../src/simulations/informatik/flipflop/tasks';
import { IMAGES } from '../src/simulations/informatik/flipflop/tiles';
import type { View } from '../src/simulations/informatik/flipflop/common';
import sim from '../src/simulations/informatik/flipflop';

const BITS: readonly Bit[] = [0, 1];
/** Alle Eingangspaare. */
const PAIRS: readonly (readonly [Bit, Bit])[] = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];
/** Alle Folgen aus den Paaren bis zur Länge `max`. */
function sequences(max: number): (readonly [Bit, Bit])[][] {
  let layer: (readonly [Bit, Bit])[][] = [[]];
  const all = [...layer];
  for (let n = 1; n <= max; n++) {
    layer = layer.flatMap((s) => PAIRS.map((p) => [...s, p]));
    all.push(...layer);
  }
  return all;
}
const SEQ = sequences(6);

/** Referenz ohne Gatter: gespeicherter Wert oder `v` (beide Ausgänge gleich). */
function reference(before: Before, set: Bit, reset: Bit): Before {
  if (set && reset) return 'v';
  if (set) return '1';
  if (reset) return '0';
  return before;
}

describe('RS-Flipflop', () => {
  it('Gatter', () => {
    for (const a of BITS)
      for (const b of BITS) {
        expect(gate('nor', a, b)).toBe(a === 0 && b === 0 ? 1 : 0);
        expect(gate('nand', a, b)).toBe(a === 1 && b === 1 ? 0 : 1);
      }
  });

  it('alle Eingangsfolgen bis Länge 6 (NOR) stimmen mit der Referenz überein', () => {
    expect(SEQ).toHaveLength(5461);
    let wrong = 0;
    for (const start of ['0', '1'] as const)
      for (const seq of SEQ) {
        let state: Before = start;
        let ref: Before = start;
        for (const [s, r] of seq) {
          state = nextBefore('nor', state, s, r);
          ref = reference(ref, s, r);
          if (state !== ref) wrong++;
        }
      }
    expect(wrong).toBe(0);
  });

  it('NOR- und NAND-Fassung sind bei vertauschter Logik gleichwertig (alle Folgen)', () => {
    let wrong = 0;
    for (const start of ['0', '1'] as const)
      for (const seq of SEQ) {
        let a: Before = start;
        let b: Before = start;
        for (const [s, r] of seq) {
          a = nextBefore('nor', a, s, r);
          b = nextBefore('nand', b, not(s), not(r));
          if (a !== b) wrong++;
        }
      }
    expect(wrong).toBe(0);
  });

  it('Dualität: Das NAND-Netz ist das NOR-Netz mit allen Signalen verneint', () => {
    const inv = (p: Pair): Pair => ({ q: not(p.q), n: not(p.n) });
    for (const q of BITS)
      for (const n of BITS)
        for (const [s, r] of PAIRS)
          for (const speed of ['gleich', 'oben', 'unten'] as const) {
            const nor = traceLatch('nor', { q, n }, () => [s, r], 6, speed);
            // oberes Gatter: NOR bekommt R, NAND bekommt S̄
            const nand = traceLatch('nand', inv({ q, n }), () => [not(r), not(s)], 6, speed);
            expect(nand).toEqual(nor.map(inv));
          }
  });

  it('Umschalten läuft Gatter für Gatter: erst Q̄, dann Q', () => {
    const res = settle('nor', '0', 1, 0);
    expect(res.trace.slice(0, 3)).toEqual([
      { q: 0, n: 1 },
      { q: 0, n: 0 },
      { q: 1, n: 0 },
    ]);
    expect(res.t).toBe(2);
    expect(settle('nor', '1', 0, 1).trace.slice(1, 3)).toEqual([
      { q: 0, n: 0 },
      { q: 0, n: 1 },
    ]);
    expect(settle('nor', '1', 1, 0).t).toBe(0);
  });

  it('S = R = aktiv ist als verboten markiert, beide Ausgänge sind gleich', () => {
    for (const kind of ['nor', 'nand'] as const) {
      const act = not(restLevel(kind));
      expect(actionOf(kind, act, act)).toBe('forbidden');
      expect(truthRows(kind).filter((x) => x.action === 'forbidden')).toHaveLength(1);
      expect(truthRows(kind).filter((x) => x.action === 'hold')).toHaveLength(1);
      for (const a of ['0', '1'] as const) {
        const res = settle(kind, a, act, act);
        expect(res.end).toEqual({ q: forbiddenOut(kind), n: forbiddenOut(kind) });
        expect(nextBefore(kind, a, act, act)).toBe('v');
      }
    }
  });

  it('nach dem Einschalten ohne aktiven Eingang: unbestimmt; setzen entscheidet', () => {
    expect(settle('nor', 'x', 0, 0).unknown).toBe(true);
    expect(nextBefore('nor', 'x', 0, 0)).toBe('x');
    expect(nextBefore('nor', 'x', 1, 0)).toBe('1');
    expect(nextBefore('nor', 'x', 0, 1)).toBe('0');
    expect(nextBefore('nand', 'x', 0, 1)).toBe('1');
  });

  it('gleiche Eingänge, verschiedene Ausgänge', () => {
    expect(settle('nor', '0', 0, 0).end).toEqual(pairOf('nor', '0'));
    expect(settle('nor', '1', 0, 0).end).toEqual(pairOf('nor', '1'));
  });
});

describe('Verbotener Zustand loslassen', () => {
  it('gleich schnelle Gatter, gleichzeitig: keine Entscheidung', () => {
    for (const kind of ['nor', 'nand'] as const) {
      const run = forbiddenRun(kind, '0', 'beide', 'gleich');
      expect(run.osc).toBe(true);
      for (const p of run.trace.slice(6)) expect(p.q).toBe(p.n);
    }
  });
  it('das schnellere Gatter entscheidet', () => {
    for (const start of ['0', '1'] as const) {
      expect(forbiddenRun('nor', start, 'beide', 'oben').end).toEqual({ q: 1, n: 0 });
      expect(forbiddenRun('nor', start, 'beide', 'unten').end).toEqual({ q: 0, n: 1 });
      expect(forbiddenRun('nand', start, 'beide', 'oben').end).toEqual({ q: 0, n: 1 });
      expect(forbiddenRun('nand', start, 'beide', 'unten').end).toEqual({ q: 1, n: 0 });
    }
  });
  it('nacheinander loslassen: der länger aktive Eingang gewinnt, bei jedem Tempo', () => {
    for (const kind of ['nor', 'nand'] as const)
      for (const speed of ['gleich', 'oben', 'unten'] as const)
        for (const start of ['0', '1'] as const) {
          const s = forbiddenRun(kind, start, 's', speed);
          const r = forbiddenRun(kind, start, 'r', speed);
          expect([s.osc, r.osc]).toEqual([false, false]);
          expect(s.end).toEqual({ q: 0, n: 1 });
          expect(r.end).toEqual({ q: 1, n: 0 });
        }
  });
});

/** Alle Folgen von (Takt, Daten) als zwei Listen. */
const CD = SEQ.map((s) => ({ c: s.map((p) => p[0]), d: s.map((p) => p[1]) }));

/** Referenz Latch: letzter D-Wert zu einer Zeit mit C = 1. */
const refLatch = (d: readonly Bit[], c: readonly Bit[]) => d.map((_, i) => d[c.slice(0, i + 1).lastIndexOf(1)] ?? 0);
/** Referenz Flipflop: D-Wert bei der letzten Flanke 0 → 1. */
const refFf = (d: readonly Bit[], c: readonly Bit[]) =>
  d.map((_, i) => {
    for (let k = i; k >= 0; k--) if (c[k] === 1 && (k === 0 || c[k - 1] === 0)) return d[k]!;
    return 0 as Bit;
  });

describe('D-Latch und D-Flipflop', () => {
  it('alle Folgen bis Länge 6 gegen die Referenz', () => {
    let wrong = 0;
    for (const { c, d } of CD) {
      if (dLatch(d, c).join('') !== refLatch(d, c).join('')) wrong++;
      if (dFlipFlop(d, c).join('') !== refFf(d, c).join('')) wrong++;
    }
    expect(wrong).toBe(0);
  });
  it('Latch aus Gattern: S = D ∧ C, R = ¬D ∧ C vor dem NOR-Speicher', () => {
    let wrong = 0;
    for (const { c, d } of CD) {
      const ref = dLatch(d, c);
      let state: Before = '0';
      d.forEach((x, i) => {
        state = nextBefore('nor', state, (x & c[i]!) as Bit, (not(x) & c[i]!) as Bit);
        if (state !== String(ref[i])) wrong++;
      });
    }
    expect(wrong).toBe(0);
  });
  it('zwei Latches hintereinander (Master bei C = 0, Slave bei C = 1) sind ein Flipflop', () => {
    let wrong = 0;
    for (const { c, d } of CD) {
      // ein Takt Vorlauf mit C = 0 und D wie am Anfang, damit der Master geladen ist
      const cc: Bit[] = [0, ...c];
      const dd: Bit[] = [0, ...d];
      const master = dLatch(dd, cc.map(not));
      // der Master übernimmt den Wert unmittelbar vor der Flanke
      const slave = dLatch(master, cc);
      // Vergleich mit dem Flipflop, das D unmittelbar vor der Flanke nimmt
      const before = d.map((_, i) => dd[i]!);
      if (slave.slice(1).join('') !== dFlipFlop(before, c).join('')) wrong++;
    }
    expect(wrong).toBe(0);
  });
  it('Takt: Periode 4 Abschnitte, Flanken mitten in einem Abschnitt von D', () => {
    const c = clockSamples();
    expect(c).toHaveLength(SAMPLES);
    expect(risingEdges(c)).toEqual([3, 11, 19, 27]);
    for (const e of risingEdges(c)) expect(e % 2).toBe(1);
  });
  it('„D wird jederzeit übernommen“ ist falsch: Latch und Flipflop unterscheiden sich', () => {
    const s: ClockState = { type: 'd', d: '0110101101001100', r: '', t: 31 };
    expect(differences(s)).toBeGreaterThan(0);
    const sig = signalsOf(s);
    // Q des Flipflops ändert sich nur an den Flanken
    sig.ff.forEach((q, i) => {
      if (i > 0 && q !== sig.ff[i - 1]) expect(risingEdges(sig.c)).toContain(i);
    });
    // Q des Latches ändert sich nie bei C = 0
    sig.latch.forEach((q, i) => {
      if (i > 0 && q !== sig.latch[i - 1]) expect(sig.c[i]).toBe(1);
    });
  });
  it('getaktetes RS: wirkt nur bei C = 1, verboten und unbestimmt', () => {
    expect(clockedRs([1, 0, 0, 0], [0, 0, 0, 0], [0, 1, 0, 0])).toEqual([0, 0, 0, 0]);
    expect(clockedRs([1, 1, 0, 0], [0, 0, 0, 1], [0, 1, 1, 0])).toEqual([0, 1, 1, 1]);
    expect(clockedRs([1, 1, 1, 0], [1, 1, 1, 0], [1, 1, 0, 1])).toEqual(['v', 'v', 'x', 'x']);
    expect(clockedRs([1, 1], [1, 0], [1, 1])).toEqual(['v', 1]);
  });
});

describe('Register', () => {
  it('Schieberegister gegen Listenoperation (alle Werte, beide Richtungen, 4 und 8 Bit)', () => {
    let wrong = 0;
    for (const n of [4, 8] as const)
      for (let v = 0; v < 2 ** n; v++)
        for (const si of BITS)
          for (const dir of ['l', 'r'] as const) {
            const list = bitsMsb(v, n);
            const out = dir === 'l' ? list.shift()! : list.pop()!;
            if (dir === 'l') list.push(si);
            else list.unshift(si);
            const res = shiftRegister(v, si, dir, n);
            if (res.out !== out || res.value !== parseInt(list.join(''), 2)) wrong++;
          }
    expect(wrong).toBe(0);
  });
  it('seriell 1, 0, 1, 1 in ein leeres Register: 0001, 0010, 0101, 1011', () => {
    let v = 0;
    const seen = ([1, 0, 1, 1] as const).map((b) => (v = shiftRegister(v, b, 'l', 4).value));
    expect(seen).toEqual([1, 2, 5, 11]);
  });
  it('paralleles Laden übernimmt alle Eingänge, Werte bleiben im Bereich', () => {
    expect(nextValue({ n: 4, op: 'laden', input: 11, value: 3, serial: 0, dir: 'l' })).toBe(11);
    expect(regWidth('8')).toBe(8);
    expect(regWidth('unsinn')).toBe(4);
    expect(clampValue(999, 4)).toBe(15);
    expect(clampValue(-5, 8)).toBe(0);
  });
});

describe('Zähler und Frequenzteiler', () => {
  it('nach p Takten steht p mod 2^k in den Flipflops', () => {
    for (let k = 1; k <= 4; k++) {
      const run = counterRun(k);
      for (let p = 0; p <= 16; p++) {
        const at = Math.max(0, 2 * p - 1);
        const value = run.q.reduce((a, line, i) => a + line[at]! * 2 ** i, 0);
        expect(value).toBe(p % 2 ** k);
        expect(countAfter(p, k)).toBe(value);
      }
    }
  });
  it('jede Stufe halbiert die Frequenz', () => {
    const run = counterRun(4);
    const edges = (x: readonly Bit[]) => risingEdges(x).length;
    expect(edges(run.clock)).toBe(16);
    expect(run.q.map((line) => edges(line))).toEqual([8, 4, 2, 1]);
    expect(dividedFrequency(QUARTZ_HZ, QUARTZ_STAGES)).toBe(1);
    expect(dividedFrequency(1000, 3)).toBe(125);
  });
  it('13 Takte: 1101; 16 Takte: 0000', () => {
    const tr = (k: string, v: Record<string, string | number> = {}) => STRINGS.de[k as keyof typeof STRINGS.de].replace(/\{(\w+)\}/g, (_m, n: string) => String(v[n]));
    expect(counterSentence({ tr, hidden: false }, { stages: 4, pulses: 13, freq: 16 })).toContain('1101₂ = 13');
    expect(counterSentence({ tr, hidden: false }, { stages: 4, pulses: 16, freq: 16 })).toContain('0000₂ = 0');
    expect(counterSentence({ tr, hidden: false }, { stages: 4, pulses: 1, freq: 16 })).toContain('1 Takt:');
  });
});

describe('Kaputte Links', () => {
  it('Zahlen und Muster werden abgefangen', () => {
    expect(clampInt('abc', 0, 5, 2)).toBe(2);
    expect(clampInt(Infinity, 0, 5, 1)).toBe(1);
    expect(clampInt(-7, 0, 5)).toBe(0);
    expect(clampInt(1e9, 0, 5)).toBe(5);
    expect(parsePattern('12ab1')).toHaveLength(SLOTS);
    expect(parsePattern('12ab1').join('')).toBe('1100000000000000');
    expect(parsePattern(undefined).every((b) => b === 0)).toBe(true);
    expect(parsePattern('1'.repeat(99))).toHaveLength(SLOTS);
    expect(togglePattern('1', 0)[0]).toBe('0');
    expect(togglePattern('1', 99)).toBe('1000000000000000');
    expect(samplesOf(parsePattern('10'))).toHaveLength(SAMPLES);
  });
  it('unsinnige Aufgabennummern und Antworten', () => {
    for (const n of [-3, 0, NaN, 1e9, 2.7]) expect(makeTask(n).kind).toBeGreaterThanOrEqual(0);
    for (const text of ['', ' ', '-1', '1,5', 'x', '1e3', '1234567']) expect(parseAnswer(text)).toBeNull();
    expect(checkTask(makeTask(1), '9')).toBe('invalid');
  });
});

describe('Aufgaben', () => {
  it('alle 999 Nummern: gültig, zwei Niveaus, eindeutige Antworten', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe((n - 1) % TASK_COUNT);
      expect(t.level).toBe(t.kind < 6 ? 'basic' : 'advanced');
      expect(t.question.de.length).toBeGreaterThan(20);
      expect(t.solution.en.length).toBeGreaterThan(15);
      expect(STRINGS.de).toHaveProperty(tileFor(t).caption);
      expect(IMAGES).toHaveProperty(tileFor(t).key);
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
      } else expect(Number.isInteger(t.answer) && t.answer >= 0).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe('ok');
      expect(checkTask(t, 'x')).toBe('invalid');
    }
  });
  it('Antworten nachgerechnet', () => {
    for (let n = 1; n <= 480; n++) {
      const t = makeTask(n);
      const m = t.material;
      const right = t.options?.[t.answer]?.de;
      if (t.kind === 0 && m.type === 'latch') expect(right).toContain(`Q = ${m.s ? 1 : m.r ? 0 : m.q},`);
      if (t.kind === 1) expect(['S = 0, R = 0', 'S̄ = 1, R̄ = 1']).toContain(right);
      if (t.kind === 2 && m.type === 'latch') expect(right).toMatch(m.s === 0 && m.r === 0 ? /Verboten/ : m.s === 0 ? /^Setzen/ : m.r === 0 ? /^Zurück/ : /^Speichern/);
      if (t.kind === 3 && m.type === 'pulses') expect(t.answer).toBe(m.steps.reduce<number>((q, [s, r]) => (s ? 1 : r ? 0 : q), 0));
      if (t.kind === 4) expect(Math.log2(t.answer) % 1).toBe(0);
      if (t.kind === 5) {
        const max = Number(/bis (\d+) /.exec(t.question.de)![1]);
        expect(t.answer).toBe(max.toString(2).length);
      }
      if ((t.kind === 6 || t.kind === 7) && m.type === 'wave') {
        const d = samplesOf(parsePattern(m.d));
        const c = clockSamples();
        expect(t.answer).toBe((t.kind === 6 ? refLatch(d, c) : refFf(d, c))[m.t]);
      }
      if (t.kind === 8 && m.type === 'shift') expect(t.answer).toBe((m.value * 8 + m.serial[0]! * 4 + m.serial[1]! * 2 + m.serial[2]!) % 16);
      if (t.kind === 9) {
        const [, f, k] = /mit (\d+) Hz läuft durch (\d+)/.exec(t.question.de)!;
        expect(t.answer).toBe(Number(f) / 2 ** Number(k));
      }
      if (t.kind === 10) expect(t.answer).toBe(Number(/nach (\d+) Takten/.exec(t.question.de)![1]) % 16);
      if (t.kind === 11 && m.type === 'forbidden') {
        const q = (m.kind === 'nor') === (m.speed === 'oben') ? 1 : 0;
        expect(right).toContain(`Q = ${q},`);
      }
    }
  });
});

/** Zeichenfläche, die jeden Aufruf mitschreibt. */
function recorder(): { g: CanvasRenderingContext2D; log: string[] } {
  const log: string[] = [];
  const g = new Proxy({} as Record<string, unknown>, {
    get: (o, k: string) =>
      k in o
        ? o[k]
        : (...args: unknown[]) => {
            log.push(`${k}(${args.map((a) => (typeof a === 'number' ? a.toFixed(1) : String(a))).join(',')})`);
            return { width: 7 * String(args[0] ?? '').length, addColorStop: () => {} };
          },
    set: (o, k: string, value) => {
      o[k] = value;
      log.push(`${k}=${String(value)}`);
      return true;
    },
  });
  return { g: g as unknown as CanvasRenderingContext2D, log };
}

function viewOf(hidden: boolean, compact = false): { v: View; log: string[] } {
  const { g, log } = recorder();
  const theme = { dark: false, font: 'sans', text: '#000000', muted: '#555555', bg: '#ffffff', series: ['#0000aa', '#aa0000', '#00aa00', '#aa7700', '#7700aa'] };
  const tr = (key: string, vars: Record<string, string | number> = {}) => (STRINGS.de[key as keyof typeof STRINGS.de] ?? `FEHLT:${key}`).replace(/\{(\w+)\}/g, (_m, n: string) => String(vars[n]));
  const v = { g, th: theme, lang: 'de', fmt: { num: (x: number) => String(x) }, tr, hit: (id: string) => log.push(`hit ${id}`), compact, hidden, style: 'iec', image: () => null } as unknown as View;
  return { v, log };
}

describe('Aufgabenmodus: Die Lösung ist nirgends zu sehen', () => {
  const area = { x: 0, y: 0, w: 760, h: 490 };
  const logRs = (s: Partial<RsState>, hidden: boolean, compact: boolean) => {
    const { v, log } = viewOf(hidden, compact);
    drawRsView(v, compact ? { x: 0, y: 0, w: 360, h: 780 } : area, { kind: 'nor', s: 0, r: 0, before: '0', t: 6, power: true, ...s });
    return log.join('\n');
  };
  it('RS: gleiche Zeichnung, egal was gespeichert ist (auch Farben und Linien)', () => {
    for (const compact of [false, true]) {
      expect(logRs({ before: '0' }, true, compact)).toBe(logRs({ before: '1' }, true, compact));
      expect(logRs({ before: '0' }, false, compact)).not.toBe(logRs({ before: '1' }, false, compact));
      expect(logRs({ before: '0', s: 1 }, true, compact)).not.toContain('FEHLT:');
    }
    expect(logRs({ s: 1 }, true, false)).not.toContain('setzen,verboten');
  });
  it('Verboten: Ergebnis unabhängig vom Startwert nicht erkennbar', () => {
    const log = (before: '0' | '1') => {
      const { v, log: l } = viewOf(true);
      drawForbiddenView(v, area, { kind: 'nor', before, release: 'beide', speed: 'oben', t: 12 });
      return l.join('\n');
    };
    expect(log('0')).toBe(log('1'));
  });
  it('die Sätze stellen nur die Frage', () => {
    const { v } = viewOf(true);
    expect(rsSentence(v, { kind: 'nor', s: 1, r: 0, before: '0', t: 6, power: true })).toBe(STRINGS.de.rsAsk);
    expect(forbiddenSentence(v, { kind: 'nor', before: '0', release: 'beide', speed: 'oben', t: 12 })).toBe(STRINGS.de.fbAsk);
    expect(clockSentence(v, { type: 'd', d: '01', r: '', t: 31 })).toBe(STRINGS.de.ckAsk);
    expect(registerSentence(v, { n: 4, op: 'schieben', input: 0, value: 5, serial: 1, dir: 'l', power: true, history: [5] })).toBe(STRINGS.de.regAskShift);
    expect(counterSentence(v, { stages: 4, pulses: 13, freq: 16 })).toBe(STRINGS.de.cntAsk);
  });
});

describe('Simulation', () => {
  const keys = new Set(sim.params.map((p) => p.key));
  it('sechs Ansichten, Beispiele für alle', () => {
    const mode = sim.params.find((p) => p.key === 'mode')!;
    const modes = ['rs', 'verb', 'takt', 'reg', 'zahl', 'ueben'];
    expect(mode.type === 'choice' && mode.options.map((o) => o.value)).toEqual(modes);
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PRESETS.map((p) => p.values.mode))).toEqual(new Set(modes));
  });
  it('Beispiele nutzen nur vorhandene, gültige Werte', () => {
    for (const p of PRESETS)
      for (const [k, x] of Object.entries(p.values as Record<string, unknown>)) {
        expect(keys.has(k as never), `${p.id}: ${k}`).toBe(true);
        const def = sim.params.find((q) => q.key === k)!;
        if (def.type === 'choice') expect(def.options.map((o) => o.value)).toContain(x);
        if (def.type === 'number') {
          expect(x).toBeGreaterThanOrEqual(def.min);
          expect(x).toBeLessThanOrEqual(def.max);
        }
        if (def.type === 'boolean') expect(typeof x).toBe('boolean');
        if (def.type === 'text' && (k === 'd' || k === 'rp')) expect(parsePattern(x).join('')).toBe(x);
      }
  });
  it('Schlüssel nie mit _, Texte deutsch und englisch, jedes Bild eigene Datei', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const v of [...Object.values(STRINGS.de), ...Object.values(STRINGS.en)]) expect(v.length).toBeGreaterThan(0);
    expect(new Set(Object.values(IMAGES)).size).toBe(Object.keys(IMAGES).length);
  });
  it('jeder benutzte Textschlüssel und jedes Kachelbild ist vorhanden', () => {
    const dir = new URL('../src/simulations/informatik/flipflop/', import.meta.url);
    const code = readdirSync(dir)
      .filter((f) => f.endsWith('.ts') && f !== 'strings.ts')
      .map((f) => readFileSync(new URL(f, dir), 'utf8'))
      .join('\n');
    const used = [...code.matchAll(/\btr\('(\w+)'/g), ...code.matchAll(/caption: v\.tr\('(\w+)'/g)].map((m) => m[1]!);
    expect(used.length).toBeGreaterThan(60);
    for (const k of used) expect(STRINGS.de, k).toHaveProperty(k);
    for (const m of code.matchAll(/key: '(\w+)'( as const)?, caption/g)) expect(IMAGES, m[1]).toHaveProperty(m[1]!);
  });
});
