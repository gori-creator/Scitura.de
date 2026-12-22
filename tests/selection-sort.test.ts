/**
 * Tests zu Selection Sort (`src/simulations/informatik/selection-sort`):
 * Minimum selbst suchen, Vergleiche und Tausche, Stabilität, typische Fehler
 * (Gegenprobe im Interpreter der Lehrsprache), Aufgaben, Beispiele und Texte.
 */
import { describe, expect, it } from 'vitest';
import { sanitize, seededRandom, type ParamDef } from '../src/sim-core';
import { INPUT_KINDS, inversions, makeInput, minSwaps, pairs, runSort, traceCalls } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/selection-sort';
import { BUGS, bugCode, bugInput, bugLine, bugPair, costLines, field, GOOD, makeCards, nextMove, parseOwn, play, runBug, stabTable, type Bug } from '../src/simulations/informatik/selection-sort/model';
import { PRESETS } from '../src/simulations/informatik/selection-sort/presets';
import { BUG_ANSWER } from '../src/simulations/informatik/selection-sort/scene-bugs';
import { MAX_COST } from '../src/simulations/informatik/selection-sort/scene-cost';
import { visible } from '../src/simulations/informatik/selection-sort/scene-self';
import { STRINGS } from '../src/simulations/informatik/selection-sort/strings';
import { checkTask, DEEP, FIXED, fixCode, fixSource, judgeFix, makeTask, parseFix, SLOTS, TASK_COUNT, WORDS, type Parts } from '../src/simulations/informatik/selection-sort/tasks';

const sorted = (a: readonly number[]) => [...a].sort((x, y) => x - y);
const show = (a: readonly number[]) => `[${a.join(', ')}]`;
const rand = seededRandom(4711);
/** Randfälle und 200 zufällige Listen mit gleichen Werten. */
const INPUTS: number[][] = [
  [],
  [7],
  [2, 1],
  [1, 2],
  [3, 3, 3],
  ...INPUT_KINDS.flatMap((k) => [2, 5, 9, 16].map((n) => makeInput(k, n, 3))),
  ...Array.from({ length: 200 }, () => Array.from({ length: 2 + Math.floor(rand() * 9) }, () => Math.floor(rand() * 12))),
];
/** Alle Reihenfolgen der Werte. */
function orders(a: readonly number[]): number[][] {
  return a.length < 2 ? [[...a]] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r]));
}

describe('Eingaben', () => {
  it('liest eigene Zahlen und lässt Unbrauchbares weg', () => {
    expect(parseOwn('5, 2;  17 x 100 9')).toEqual([5, 2, 17, 9]);
    expect(parseOwn('')).toEqual([]);
    expect(parseOwn('1 '.repeat(40))).toHaveLength(12);
  });
  it('Karten sind verschieden, unsortiert und wiederholbar', () => {
    for (let n = 3; n <= 8; n++)
      for (let s = 1; s <= 99; s++) {
        const c = makeCards(n, s);
        expect(new Set(c).size).toBe(n);
        expect(c).not.toEqual(sorted(c));
        expect(Math.max(...c)).toBeLessThan(100);
        expect(makeCards(n, s)).toEqual(c);
      }
  });
});

describe('Minimum selbst suchen', () => {
  const solve = (input: readonly number[]): string => {
    let moves = '';
    for (let m = nextMove(play(input, moves)); m; m = nextMove(play(input, moves))) moves += m;
    return moves;
  };
  it('Richtige Züge sortieren und zählen wie der Kern', () => {
    for (const input of INPUTS.filter((x) => x.length <= 9)) {
      const p = play(input, solve(input));
      expect(p.f).toEqual(sorted(input));
      expect(p.done).toBe(true);
      const c = runSort('selection', input).counters;
      expect([p.cmp, p.swaps]).toEqual([c.comparisons ?? 0, c.swaps ?? 0]);
    }
  });
  it('Nach jedem Durchlauf stimmt die Liste mit dem Kern überein', () => {
    const input = [4, 2, 5, 1, 3];
    const all = solve(input);
    const seen: number[][] = [];
    for (let k = 1; k <= all.length; k++) if ('TW'.includes(all[k - 1]!)) seen.push(play(input, all.slice(0, k)).f);
    expect(seen).toEqual(runSort('selection', input).passes);
    expect(seen[0]).toEqual([1, 2, 5, 4, 3]);
  });
  it('Falsche und überzählige Züge ändern nichts', () => {
    const c = [4, 2, 5, 1, 3];
    const right = solve(c);
    expect(right.startsWith('NBNBT')).toBe(true);
    expect(play(c, 'B').used).toBe(0);
    expect(play(c, 'NN').used).toBe(1);
    expect(play(c, 'T').used).toBe(0);
    expect(play(c, 'xyz')).toEqual(play(c, ''));
    expect(play(c, `${right}NBTW`)).toEqual(play(c, right));
  });
  it('Der längste Spielverlauf passt in den Link', () => {
    const def = sim.params.find((d) => d.key === 'hz') as { maxLength: number };
    for (let s = 1; s <= 30; s++) expect(solve(makeCards(8, s)).length).toBeLessThanOrEqual(def.maxLength);
  });
  it('Verdeckte Karten zeigen nur, was das Programm gerade vergleicht', () => {
    const at = (moves: string) => ({ n: 5, play: play([4, 2, 5, 1, 3], moves), covered: true, errors: 0, bad: null });
    const seen = (moves: string) => [0, 1, 2, 3, 4].filter((k) => visible(at(moves), k));
    expect(seen('')).toEqual([0, 1]);
    expect(seen('N')).toEqual([1, 2]);
    expect(seen('NBNB')).toEqual([0, 3]);
    expect(seen('NBNBT')).toEqual([0, 1, 2]);
    expect(seen(solve([4, 2, 5, 1, 3]))).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('Vergleiche und Tausche', () => {
  it('zählt wie der Kern; Vergleiche hängen nur von n ab, Tausche sind höchstens n − 1', () => {
    for (const input of INPUTS) {
      const f = field(input);
      const c = runSort('selection', input).counters;
      expect([f.cmp, f.swaps]).toEqual([c.comparisons ?? 0, c.swaps ?? 0]);
      expect(f.cmp).toBe(pairs(input.length));
      expect(f.swaps).toBeLessThanOrEqual(Math.max(0, input.length - 1));
      expect(f.bubble).toBe(runSort('bubble', input).counters.swaps ?? 0);
      f.rows.forEach((r, i) => expect(r.cells).toHaveLength(input.length - 1 - i));
      // Getauscht wird genau dann, wenn im Durchlauf ein neues Minimum auftaucht
      for (const r of f.rows) expect(r.swap).toBe(r.cells.includes('min'));
      if (new Set(input).size === input.length) expect(f.swaps).toBe(minSwaps(input));
    }
  });
  it('Prüfwerte aus dem Steckbrief', () => {
    const n = (a: number[]) => [field(a).cmp, field(a).swaps];
    expect(n([1, 2, 3, 4, 5])).toEqual([10, 0]);
    expect(n([5, 4, 3, 2, 1])).toEqual([10, 2]);
    expect(n([2, 3, 4, 5, 1])).toEqual([10, 4]);
    expect(n([4, 2, 5, 1, 3])).toEqual([10, 2]);
  });
  it('Kurven stimmen mit dem Kern überein', () => {
    for (const k of INPUT_KINDS)
      for (const x of costLines(k, 2, MAX_COST)) {
        const f = field(makeInput(k, x.n, 2));
        expect([x.cmp, x.swaps, x.bubble]).toEqual([f.cmp, f.swaps, f.bubble]);
      }
  });
});

describe('Stabilität', () => {
  const end = (a: number[], shift: boolean) => stabTable(a, shift).rows[a.length - 1]!;
  it('Mit Tauschen wie der Kern, mit Einschieben immer stabil und sortiert', () => {
    for (const input of INPUTS.filter((x) => x.length)) {
      const run = runSort('selection', input);
      const t = stabTable(input, false);
      expect(t.rows.map((r) => r.f)).toEqual([input, ...run.passes]);
      expect(t.rows[t.rows.length - 1]!.ids).toEqual(run.resultIds);
      expect(t.moves).toBe(run.counters.swaps ?? 0);
      const s = stabTable(input, true);
      expect(s.stable).toBe(true);
      expect(s.rows[s.rows.length - 1]!.f).toEqual(sorted(input));
      // Einschieben kostet so viele Verschiebungen, wie es Fehlstände gibt
      expect(s.moves).toBe(inversions(input));
    }
  });
  it('Beispiele der Simulation', () => {
    expect(end([2, 2, 1], false)).toEqual({ f: [1, 2, 2], ids: [2, 1, 0] });
    expect(end([5, 8, 5, 2, 9], false)).toEqual({ f: [2, 5, 5, 8, 9], ids: [3, 2, 0, 1, 4] });
    expect(
      [
        [2, 2, 1],
        [5, 8, 5, 2, 9],
        [1, 3, 2, 3],
      ].map((a) => stabTable(a, false).stable),
    ).toEqual([false, false, true]);
    expect(stabTable([1, 2, 3], false).twins).toBe(false);
  });
});

describe('Fehler finden', () => {
  const run = (code: readonly string[], input: readonly number[]) => traceCalls([...code, `f = ${show(input)}`, 'selection_sort(f)', 'print(f)'].join('\n'));
  it('Das Modell verhält sich wie das gezeigte Programm im Interpreter', () => {
    for (const b of BUGS)
      for (const input of [bugInput(b), ...INPUTS.filter((x) => x.length <= 8).slice(0, 60)]) {
        const real = run(bugCode(b), input);
        expect(real.outcome).toBe('ok');
        expect(real.output, `${b} ${show(input)}`).toEqual([show(runBug(b, input).out)]);
      }
  });
  it('Die Zeile ist wirklich die falsche; mit der richtigen läuft es', () => {
    for (const b of BUGS) {
      expect(bugCode(b)).toHaveLength(GOOD.length);
      expect(bugCode(b)[bugLine(b) - 1]).not.toBe(GOOD[bugLine(b) - 1]);
      expect(bugCode(b).slice(0, bugLine(b) - 1)).toEqual(GOOD.slice(0, bugLine(b) - 1));
      expect(run(GOOD, bugInput(b)).output).toEqual([show(sorted(bugInput(b)))]);
    }
  });
  it('Die richtige Vorhersage trifft zu', () => {
    const seen = (b: Bug) => {
      const { input, bad, good } = bugPair(b);
      expect(good.out).toEqual(sorted(input));
      return { input, bad, good };
    };
    // Die 1 stand schon vorn und ist wieder weg
    expect(seen('null').bad.out[0]).not.toBe(1);
    const st = seen('start');
    expect(st.bad.out).toEqual(st.good.out);
    expect(st.bad.cmp - st.good.cmp).toBe(st.input.length - 1);
    const k = seen('kurz');
    expect(k.bad.out).toEqual([2, 3, 4, 1]);
    const z = seen('zeichen');
    expect(z.bad.out).toEqual(sorted(z.input).reverse());
    const g = seen('gleich');
    // 2b und 2c stehen vertauscht
    expect([g.bad.out, g.bad.ids, g.good.ids]).toEqual([
      [1, 2, 2, 3],
      [0, 2, 1, 3],
      [0, 1, 2, 3],
    ]);
    expect([g.bad.swaps, g.good.swaps]).toEqual([1, 0]);
    const e = seen('ebene');
    expect(e.bad.out).not.toEqual(e.good.out);
    expect(e.bad.swaps).toBeGreaterThan(e.good.swaps);
  });
  it('Zu jedem Fehler gibt es drei Antworten und eine Erklärung', () => {
    for (const b of BUGS) {
      expect([1, 2, 3]).toContain(BUG_ANSWER[b]);
      for (const k of ['1', '2', '3', 'why']) for (const l of ['de', 'en'] as const) expect(STRINGS[l][`b_${b}_${k}` as keyof typeof STRINGS.de]).toBeTruthy();
    }
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 200 }, (_, i) => makeTask(i + 1));
  const kind = (k: number) => all.filter((t) => t.kind === k);
  it('zehn Arten, je fünf pro Niveau, wiederholbar', () => {
    for (let k = 1; k <= TASK_COUNT; k++) {
      expect(kind(k)).toHaveLength(20);
      expect(kind(k)[0]!.level).toBe(k <= 5 ? 'basic' : 'advanced');
    }
    expect(makeTask(37)).toEqual(makeTask(37));
  });
  it('Die eigene Antwort wird angenommen, andere nicht', () => {
    for (const t of all) {
      if (t.fix) continue;
      const right = String(t.options ? t.answer + 1 : t.answer);
      expect(checkTask(t, ` ${right} `)).toBe('ok');
      expect(checkTask(t, String(t.options ? ((t.answer + 1) % 3) + 1 : t.answer + 1))).toBe('wrong');
      for (const raw of ['', 'abc', '-3', '2,5']) expect(checkTask(t, raw)).toBe('invalid');
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size).toBe(3);
    }
  });
  it('Zahlen stimmen mit dem Kern überein', () => {
    for (const t of kind(1)) expect(t.options![t.answer]!.de).toBe(show(runSort('selection', t.cards!).passes[0]!));
    for (const t of kind(7)) expect(t.options![t.answer]!.de).toBe(show(runSort('selection', t.cards!).passes[1]!));
    for (const t of kind(3)) expect(t.answer).toBe(runSort('selection', t.cards!).counters.swaps);
    // m = j wird in jedem Lauf vor dem ersten Tausch gezählt
    for (const t of kind(8)) {
      const steps = runSort('selection', t.cards!).steps;
      const first = steps.slice(
        0,
        steps.findIndex((x) => x.line === 8),
      );
      expect(t.answer).toBe(first.filter((x) => x.line === 7).length);
    }
    const nums = (t: (typeof all)[number]) => (t.question.de.match(/\d+/g) ?? []).map(Number);
    for (const t of kind(2)) expect(t.answer).toBe(field(makeInput('random', nums(t)[0]!)).rows[nums(t)[1]! - 1]!.cells.length);
    for (const t of kind(6)) expect(t.answer).toBe(field(makeInput('sorted', nums(t)[0]!)).cmp);
    // Höchstzahl der Tausche: erreicht, wenn das Minimum immer ans Ende rückt
    for (const t of kind(5)) {
      const n = nums(t)[0]!;
      expect(t.answer).toBe(field([...Array.from({ length: n - 1 }, (_, i) => i + 2), 1]).swaps);
    }
  });
  it('Wissensfragen sind vollständig zweisprachig', () => {
    for (const f of [...WORDS, ...DEEP]) for (const x of [f.q, f.why, ...f.items]) expect(x.de.length * x.en.length).toBeGreaterThan(0);
  });
  it('Reparieren: genau die sortierenden Fassungen werden angenommen', () => {
    expect(judgeFix(FIXED)).toBeNull();
    const ok: string[] = [];
    for (let a = 0; a < SLOTS[0].length; a++)
      for (let b = 0; b < SLOTS[1].length; b++)
        for (let c = 0; c < SLOTS[2].length; c++) {
          const p: Parts = [a, b, c];
          if (!judgeFix(p)) ok.push(fixCode(p));
        }
    expect(ok).toEqual(['2 2 3']);
    // Die angenommenen Fassungen sortieren alle Reihenfolgen von 5 Werten
    for (const o of ok) for (const input of orders([1, 2, 3, 4, 5])) expect(traceCalls(fixSource(parseFix(o)!, input)).output).toEqual(['[1, 2, 3, 4, 5]']);
    for (const t of kind(10)) {
      expect(checkTask(t, fixCode(t.fix!))).toBe('wrong');
      expect(checkTask(t, fixCode(FIXED))).toBe('ok');
      expect(checkTask(t, '9 1 1')).toBe('invalid');
    }
    expect(judgeFix([1, 1, 0])).toEqual({ input: [2, 1], got: '[2, 1]' });
  });
});

describe('Beschreibung der Simulation', () => {
  it('Beispiele sind gültig und decken alle Ansichten ab', () => {
    expect(new Set(PRESETS.map((x) => x.id)).size).toBe(PRESETS.length);
    const defs = new Map<string, ParamDef>(sim.params.map((d) => [d.key, d]));
    for (const x of PRESETS) for (const [k, val] of Object.entries(x.values)) expect(sanitize(defs.get(k)!, val), `${x.id}.${k}`).toEqual(val);
    expect(new Set(PRESETS.map((x) => x.values.mode)).size).toBe(6);
  });
  it('Texte sind in beiden Sprachen vollständig und haben dieselben Platzhalter', () => {
    const [de, en] = [STRINGS.de as Record<string, string>, STRINGS.en as Record<string, string>];
    expect(Object.keys(en)).toEqual(Object.keys(de));
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const k of Object.keys(de)) expect(holes(en[k]!), k).toEqual(holes(de[k]!));
  });
});
