/**
 * Tests zu Bubble Sort (`src/simulations/informatik/bubble-sort`): selbst
 * tauschen, Durchläufe, Treppe der Vergleiche, typische Fehler (Gegenprobe im
 * Interpreter der Lehrsprache), Aufgaben, Beispiele und Texte.
 */
import { describe, expect, it } from 'vitest';
import { sanitize, seededRandom, type ParamDef } from '../src/sim-core';
import { CODE, INPUT_KINDS, inversions, makeInput, pairs, runSort, traceCalls } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/bubble-sort';
import { BUGS, bugCode, bugInput, bugLine, bugPair, costLines, goodCode, goodLine, makeCards, neededPasses, nextMove, parseOwn, passTable, pathOf, play, runBug, stairs, type Bug } from '../src/simulations/informatik/bubble-sort/model';
import { PRESETS } from '../src/simulations/informatik/bubble-sort/presets';
import { BUG_ANSWER } from '../src/simulations/informatik/bubble-sort/scene-bugs';
import { MAX_COST } from '../src/simulations/informatik/bubble-sort/scene-cost';
import { STRINGS } from '../src/simulations/informatik/bubble-sort/strings';
import { checkTask, DEEP, FIXED, fixCode, fixSource, judgeFix, makeTask, parseFix, SLOTS, TASK_COUNT, WORDS, type Parts } from '../src/simulations/informatik/bubble-sort/tasks';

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

describe('Selbst tauschen', () => {
  const solve = (input: readonly number[]): string => {
    let moves = '';
    for (let m = nextMove(play(input, moves)); m; m = nextMove(play(input, moves))) moves += m;
    return moves;
  };
  it('Richtige Züge sortieren und zählen wie Bubble Sort mit Abbruch', () => {
    for (const input of INPUTS.filter((x) => x.length <= 9)) {
      const p = play(input, solve(input));
      expect(p.f).toEqual(sorted(input));
      expect(p.done).toBe(true);
      const c = runSort('bubblestop', input).counters;
      expect([p.cmp, p.swaps]).toEqual([c.comparisons ?? 0, c.swaps ?? 0]);
      // Früh fertig heißt: Der Abbruch hat mindestens einen Vergleich gespart
      expect(p.early).toBe(p.cmp < pairs(input.length));
      expect(p.ids.map((i) => input[i])).toEqual(p.f);
    }
  });
  it('Falsche und überzählige Züge ändern nichts', () => {
    const c = [4, 2, 5, 1, 3];
    const right = solve(c);
    expect(right.startsWith('TW')).toBe(true);
    expect(play(c, 'W').used).toBe(0);
    expect(play(c, 'TT').used).toBe(1);
    expect(play(c, 'xyz')).toEqual(play(c, ''));
    expect(play(c, `${right}TTWW`)).toEqual(play(c, right));
    // Der längste Spielverlauf passt in den Link
    expect(pairs(8)).toBeLessThanOrEqual(28);
  });
  it('Nach dem ersten Durchlauf steht der größte Wert hinten', () => {
    const p = play([4, 2, 5, 1, 3], 'TWTT');
    expect([p.f, p.pass, p.j, p.swapped]).toEqual([[2, 4, 1, 3, 5], 1, 0, false]);
  });
});

describe('Durchläufe', () => {
  it('Zeilen stimmen mit dem Kern überein', () => {
    for (const input of INPUTS) {
      const t = passTable(input);
      const run = runSort('bubble', input);
      expect(t.rows.map((r) => r.f)).toEqual([input, ...run.passes]);
      expect(t.rows.reduce((a, r) => a + r.swaps, 0)).toBe(run.counters.swaps ?? 0);
      expect(t.rows[t.rows.length - 1]!.ids).toEqual(run.resultIds);
      if (input.length > 1) expect(t.needed).toBe(runSort('bubblestop', input).passes.length);
    }
  });
  it('Nach Durchlauf i stehen die i letzten Werte endgültig', () => {
    for (const input of INPUTS) passTable(input).rows.forEach((r, i) => expect(r.f.slice(input.length - i)).toEqual(sorted(input).slice(input.length - i)));
  });
  it('Nach vorn geht es je Durchlauf höchstens einen Platz', () => {
    for (const input of INPUTS) {
      const t = passTable(input);
      input.forEach((_, id) => {
        const p = pathOf(t, id);
        for (let i = 1; i < p.length; i++) expect(p[i]!).toBeGreaterThanOrEqual(p[i - 1]! - 1);
      });
    }
  });
  it('Zahl der Durchläufe folgt aus dem weitesten Weg nach vorn (alle 720 Reihenfolgen von 6 Werten)', () => {
    for (const input of [...orders([1, 2, 3, 4, 5, 6]), ...INPUTS.filter((x) => x.length > 1)]) expect(passTable(input).needed).toBe(neededPasses(input));
    expect([neededPasses([]), neededPasses([4])]).toEqual([0, 0]);
  });
});

describe('Treppe der Vergleiche', () => {
  it('zählt wie der Kern, mit und ohne Abbruch', () => {
    for (const input of INPUTS) {
      for (const stop of [false, true]) {
        const s = stairs(input, stop);
        const c = runSort(stop ? 'bubblestop' : 'bubble', input).counters;
        expect([s.cmp, s.swaps]).toEqual([c.comparisons ?? 0, c.swaps ?? 0]);
        expect(s.swaps).toBe(inversions(input));
        expect(s.cmp + s.saved).toBe(pairs(input.length));
        s.rows.forEach((r, i) => expect(r).toHaveLength(input.length - 1 - i));
        if (!stop) expect(s.saved).toBe(0);
      }
    }
  });
  it('Prüfwerte aus dem Steckbrief', () => {
    const n = (a: number[], stop: boolean) => [stairs(a, stop).cmp, stairs(a, stop).swaps];
    expect(n([5, 4, 3, 2, 1], false)).toEqual([10, 10]);
    expect(n([5, 4, 3, 2, 1], true)).toEqual([10, 10]);
    expect(n([1, 2, 3, 4, 5], false)).toEqual([10, 0]);
    expect(n([1, 2, 3, 4, 5], true)).toEqual([4, 0]);
    expect(n([4, 2, 5, 1, 3], false)).toEqual([10, 6]);
  });
  it('Kurven: Tausche ≤ mit Abbruch ≤ ohne Abbruch', () => {
    for (const k of INPUT_KINDS) {
      const d = costLines(k, 2, MAX_COST);
      expect(d.map((x) => x.n)).toEqual(Array.from({ length: MAX_COST - 1 }, (_, i) => i + 2));
      for (const x of d) {
        expect(x.all).toBe(pairs(x.n));
        expect(x.stop).toBeLessThanOrEqual(x.all);
        expect(x.swaps).toBeLessThanOrEqual(x.stop);
      }
    }
  });
});

describe('Fehler finden', () => {
  const run = (code: readonly string[], input: readonly number[]) => traceCalls([...code, `f = ${show(input)}`, 'bubble_sort(f)', 'print(f)'].join('\n'));
  it('Das Modell verhält sich wie das gezeigte Programm im Interpreter', () => {
    for (const b of BUGS)
      for (const input of [bugInput(b), ...INPUTS.filter((x) => x.length <= 8).slice(0, 60)]) {
        const mine = runBug(b, goodCode(b) === CODE.bubblestop, input);
        const real = run(bugCode(b), input);
        expect(real.outcome, `${b} ${show(input)}`).toBe(mine.crash === null ? 'ok' : 'error');
        if (mine.crash === null) expect(real.output).toEqual([show(mine.out)]);
      }
  });
  it('Die Zeile ist wirklich die falsche; mit der richtigen läuft es', () => {
    for (const b of BUGS) {
      expect(bugCode(b)[bugLine(b) - 1]).not.toBe(goodCode(b)[goodLine(b) - 1]);
      expect(bugCode(b).slice(0, bugLine(b) - 1)).toEqual(goodCode(b).slice(0, bugLine(b) - 1));
      expect(run(goodCode(b), bugInput(b)).output).toEqual([show(sorted(bugInput(b)))]);
    }
  });
  it('Die richtige Vorhersage trifft zu', () => {
    const seen = (b: Bug) => {
      const { input, bad, good } = bugPair(b);
      expect(good.out).toEqual(sorted(input));
      return { input, bad, good };
    };
    const t = seen('tausch');
    // Werte gehen verloren
    expect(sorted(t.bad.out)).not.toEqual(sorted(t.input));
    expect(t.bad.out).toEqual([1, 1, 1, 1]);
    expect(seen('grenze').bad.crash).toBe(3);
    const k = seen('kurz');
    expect(k.bad.out[3]).toBe(k.input[3]);
    expect(k.bad.out).toEqual([2, 3, 4, 1]);
    const z = seen('zeichen');
    expect(z.bad.out).toEqual(sorted(z.input).reverse());
    const g = seen('gleich');
    // 2c und 2d stehen vertauscht
    expect([g.bad.out, g.bad.ids, g.good.ids]).toEqual([
      [1, 2, 2, 3],
      [1, 3, 2, 0],
      [1, 2, 3, 0],
    ]);
    const m = seen('merker');
    expect(m.bad.out).toEqual(m.good.out);
    expect(m.bad.cmp).toBeGreaterThan(m.good.cmp);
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
    for (const t of kind(1)) expect(t.options![t.answer]!.de).toBe(show(runSort('bubble', t.cards!).passes[0]!));
    for (const t of kind(7)) expect(t.options![t.answer]!.de).toBe(show(runSort('bubble', t.cards!).passes[1]!));
    for (const t of kind(3)) expect(t.answer).toBe(runSort('bubble', t.cards!).counters.swaps);
    for (const t of kind(8)) expect(t.answer).toBe(runSort('bubblestop', t.cards!).passes.length);
    const nums = (t: (typeof all)[number]) => (t.question.de.match(/\d+/g) ?? []).map(Number);
    for (const t of kind(2)) expect(t.answer).toBe(stairs(makeInput('random', nums(t)[0]!), false).rows[nums(t)[1]! - 1]!.length);
    for (const t of kind(5)) expect(t.answer).toBe(stairs(makeInput('sorted', nums(t)[0]!), true).cmp);
    for (const t of kind(6)) expect(t.answer).toBe(stairs(makeInput('random', nums(t)[0]!), false).cmp);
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
    // Mit n - 1 statt n - 1 - i wird auch sortiert, nur mit mehr Vergleichen
    expect(ok).toEqual(['2 2 2', '3 2 2']);
    // Die angenommenen Fassungen sortieren alle Reihenfolgen von 5 Werten
    for (const o of ok) for (const input of orders([1, 2, 3, 4, 5])) expect(traceCalls(fixSource(parseFix(o)!, input)).output).toEqual(['[1, 2, 3, 4, 5]']);
    for (const t of kind(10)) {
      expect(checkTask(t, fixCode(t.fix!))).toBe('wrong');
      expect(checkTask(t, fixCode(FIXED))).toBe('ok');
      expect(checkTask(t, '9 1 1')).toBe('invalid');
    }
    expect(judgeFix([0, 1, 1])).toEqual({ input: [2, 1], got: null });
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
