/**
 * Tests zu Quicksort (`src/simulations/informatik/quicksort`):
 * selbst aufteilen, Baum der Aufrufe, Pivot-Wahl, typische Fehler
 * (Gegenprobe im Interpreter der Lehrsprache), Aufgaben, Beispiele und Texte.
 */
import { describe, expect, it } from 'vitest';
import { sanitize, seededRandom, type ParamDef } from '../src/sim-core';
import { bestDepth, bestQuick, INPUT_KINDS, makeInput, pairs, PIVOT_RULES, quickCode, quickCount, quickShape, quickTrace, traceCalls, valuesOf } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/quicksort';
import {
  BUGS,
  bugCode,
  bugInput,
  bugLine,
  bugPair,
  bugView,
  callTree,
  cardLabel,
  GOOD,
  goodLine,
  levelsOf,
  makeCards,
  missing,
  parseOwn,
  play,
  rightSide,
  runBug,
  SHAPE_SIZES,
  shapeInput,
  SPLIT,
  waiting,
  type Bug,
  type Task,
} from '../src/simulations/informatik/quicksort/model';
import { itemLabel, twinsOf } from '../src/simulations/informatik/quicksort/cells';
import { PRESETS } from '../src/simulations/informatik/quicksort/presets';
import { BUG_ANSWER } from '../src/simulations/informatik/quicksort/scene-bugs';
import { pivotGrade, pivotMessage, pivotState } from '../src/simulations/informatik/quicksort/scene-pivot';
import { STRINGS } from '../src/simulations/informatik/quicksort/strings';
import { checkTask, DEEP, FIXED, fixCode, fixSource, fixView, judgeFix, makeTask, parseFix, SLOTS, TASK_COUNT, WORDS, type Parts } from '../src/simulations/informatik/quicksort/tasks';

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

/** Quicksort nach Lehrbuch, unabhängig vom Kern: Zahl der Vergleiche mit dem letzten Wert als Pivot. */
function countLast(a: readonly number[]): number {
  if (a.length < 2) return 0;
  const p = a[a.length - 1]!;
  const f = [...a];
  let k = 0;
  for (let i = 0; i < f.length - 1; i++) if (f[i]! < p) [f[i], f[k++]] = [f[k]!, f[i]!];
  [f[k], f[f.length - 1]] = [f[f.length - 1]!, f[k]!];
  return a.length - 1 + countLast(f.slice(0, k)) + countLast(f.slice(k + 1));
}

describe('Eingaben', () => {
  it('liest eigene Zahlen und lässt Unbrauchbares weg', () => {
    expect(parseOwn('5, 2;  17 x 100 9')).toEqual([5, 2, 17, 9]);
    expect(parseOwn('')).toEqual([]);
    expect(parseOwn('1 '.repeat(40))).toHaveLength(12);
  });
  it('Karten: Beim einmaligen Aufteilen haben beide Bereiche mindestens eine Karte', () => {
    for (let n = 4; n <= 8; n++)
      for (let s = 1; s <= 99; s++) {
        const c = makeCards(n, s, 'teil');
        const pivot = c[n - 1]!;
        expect(c).toHaveLength(n);
        expect(c.some((x) => x < pivot)).toBe(true);
        expect(c.slice(0, -1).some((x) => x >= pivot)).toBe(true);
        expect(c.slice(0, -1).includes(pivot)).toBe(s % 3 === 0);
        expect(Math.max(...c, ...makeCards(n, s, 'ganz'))).toBeLessThan(100);
        expect(new Set(makeCards(n, s, 'ganz')).size).toBe(s % 3 === 0 ? n - 1 : n);
      }
  });
  it('Zwillinge heißen a und b nach ihrer Reihenfolge', () => {
    expect([2, 1, 2].map((_, i) => cardLabel([2, 1, 2], i))).toEqual(['2a', '1', '2b']);
    const items = [3, 5, 3, 1].map((v, id) => ({ v, id }));
    expect(items.map((x) => itemLabel(x, twinsOf(items)))).toEqual(['3a', '5', '3b', '1']);
  });
});

describe('Selbst aufteilen', () => {
  const solve = (input: readonly number[], task: Task): string => {
    let moves = '';
    for (let g = rightSide(input, play(input, task, moves)); g !== null; g = rightSide(input, play(input, task, moves))) moves += g;
    return moves;
  };
  it('Ganze Liste: Jeder Zug ist ein Vergleich, jeder Zwischenstand ist der des Kerns', () => {
    for (const input of INPUTS.filter((x) => x.length <= 9)) {
      const moves = solve(input, 'ganz');
      const t = quickTrace(input, 'letztes');
      const p = play(input, 'ganz', moves);
      expect(p.f).toEqual(t.steps.at(-1)!.f.map((x) => x.id));
      expect([p.part, p.cmp, p.used]).toEqual([null, countLast(input), moves.length]);
      expect([...p.fixed].sort((x, y) => x - y)).toEqual(input.map((_, i) => i));
      t.steps
        .filter((s) => s.kind === 'look')
        .forEach((s, i) => {
          // Nach dem letzten Vergleich eines Teils legt die Simulation den Pivot sofort ab
          const mine = play(input, 'ganz', moves.slice(0, i + 1));
          if (!mine.last!.placed) expect(mine.f).toEqual(s.f.map((x) => x.id));
        });
    }
  });
  it('Einmal aufteilen: n − 1 Vergleiche, danach liegt nur der Pivot fest', () => {
    for (let n = 4; n <= 8; n++)
      for (let s = 1; s <= 30; s++) {
        const c = makeCards(n, s, 'teil');
        const p = play(c, 'teil', solve(c, 'teil'));
        const at = p.last!.placed!.at;
        expect([p.cmp, p.parts, p.fixed]).toEqual([n - 1, 1, [at]]);
        p.f.forEach((id, i) => (i < at ? expect(c[id]!).toBeLessThan(c[n - 1]!) : expect(c[id]!).toBeGreaterThanOrEqual(c[n - 1]!)));
      }
  });
  it('Falsche Züge ändern nichts; Gleichstand heißt „nicht kleiner“', () => {
    expect(play([1, 3, 2], 'teil', 'R').used).toBe(0);
    expect(play([1, 3, 2], 'teil', 'xL').used).toBe(0);
    expect(play([1, 3, 2], 'teil', 'LRR')).toMatchObject({ used: 2, f: [0, 2, 1], part: null });
    expect(rightSide([2, 2], play([2, 2], 'ganz', ''))).toBe('R');
    expect(play([], 'ganz', 'L')).toMatchObject({ used: 0, part: null });
    expect(play([4], 'ganz', 'L')).toMatchObject({ used: 0, part: null, fixed: [0] });
  });
  it('Der längste Spielverlauf passt in den Link', () => {
    const def = sim.params.find((d) => d.key === 'hz') as { maxLength: number };
    expect(pairs(8)).toBeLessThanOrEqual(def.maxLength);
  });
});

describe('Baum der Aufrufe', () => {
  it('Nummern und Grenzen stimmen mit einem echten Lauf überein (ohne leere Aufrufe)', () => {
    for (const kind of ['random', 'sorted'] as const)
      for (let n = 1; n <= 10; n++) {
        const input = makeInput(kind, n, n);
        const calls = callTree(input);
        const t = traceCalls([...GOOD, `f = ${show(input)}`, `quicksort(f, 0, ${n - 1})`].join('\n').replace('def quicksort(f, lo, hi):', 'def quicksort(f, lo, hi):\n    if lo <= hi:\n        print(lo, hi)'));
        expect(t.output).toEqual(calls.map((c) => `${c.lo} ${c.hi}`));
        // Jeder Aufruf bringt genau einen Wert an seinen Platz
        expect(calls).toHaveLength(n);
        expect(new Set(calls.map((c) => c.at)).size).toBe(n);
      }
  });
  it('Werte, Pivot, Teile und Vergleiche passen für jede Regel zusammen', () => {
    for (const rule of PIVOT_RULES)
      for (const kind of ['random', 'sorted'] as const)
        for (let n = 1; n <= 10; n++) {
          const input = makeInput(kind, n, n + 3);
          const calls = callTree(input, rule);
          expect(calls[0]!.before).toEqual(input);
          expect(calls.reduce((s, c) => s + c.cmp, 0)).toBe(quickCount(input, rule).cmp);
          expect(levelsOf(calls)).toHaveLength(quickCount(input, rule).depth);
          for (const c of calls) {
            const k = c.at - c.lo;
            expect(sorted(c.after)).toEqual(sorted(c.before));
            expect(c.after[k]).toBe(c.pivot);
            expect(sorted(input)[c.at]).toBe(c.pivot);
            expect(c.after.slice(0, k).every((x) => x < c.pivot)).toBe(true);
            const [l, r] = [calls[c.left - 1], calls[c.right - 1]];
            expect([c.left > 0, c.right > 0]).toEqual([k > 0, c.at < c.hi]);
            if (l) expect([l.lo, l.hi, l.before, l.parent]).toEqual([c.lo, c.at - 1, c.after.slice(0, k), c.no]);
            if (r) expect([r.lo, r.hi, r.before, r.parent]).toEqual([c.at + 1, c.hi, c.after.slice(k + 1), c.no]);
            if (rule === 'letztes' && c.lo < c.hi) expect([c.pivot, c.cmp]).toEqual([c.before.at(-1), c.hi - c.lo]);
          }
        }
  });
  it('Sortierte Liste: Der Baum ist eine Kette', () => {
    const calls = callTree([1, 2, 3, 4, 5]);
    expect(levelsOf(calls)).toEqual([4, 3, 2, 1, 0].map((cmp) => ({ parts: 1, cmp })));
    expect(waiting(calls, 5)).toEqual([1, 2, 3, 4]);
    expect(levelsOf(callTree([1, 2, 3, 4, 5, 6, 7], 'mitte'))).toHaveLength(3);
  });
});

describe('Pivot-Wahl', () => {
  it('Die Form zeigt jeden Wert genau einmal als Pivot und zählt wie der Kern', () => {
    for (const rule of PIVOT_RULES)
      for (const kind of INPUT_KINDS)
        for (const n of SHAPE_SIZES) {
          const input = shapeInput(kind, n, 2);
          const s = quickShape(input, rule);
          expect(input).toHaveLength(n);
          expect([s.cmp, s.depth]).toEqual([quickCount(input, rule).cmp, quickCount(input, rule).depth]);
          expect(sorted(s.parts.map((x) => x.pivot))).toEqual(input.map((_, i) => i));
          expect(Math.max(...s.parts.map((x) => x.depth)) + 1).toBe(s.depth);
          for (const x of s.parts) expect(x.pivot >= x.lo && x.pivot <= x.hi).toBe(true);
          if (rule !== 'median') expect(s.cmp >= bestQuick(n) && s.cmp <= pairs(n)).toBe(true);
        }
  });
  it('Grenzfälle und Prüfwerte aus dem Steckbrief', () => {
    expect([bestQuick(7), pairs(7), bestQuick(15), pairs(15)]).toEqual([10, 21, 34, 105]);
    for (const n of SHAPE_SIZES) {
      const up = shapeInput('sorted', n);
      expect(quickCount(up, 'letztes')).toEqual({ cmp: pairs(n), depth: n });
      expect(quickCount(up, 'erstes')).toEqual({ cmp: pairs(n), depth: n });
      expect(quickCount(up, 'mitte')).toEqual({ cmp: bestQuick(n), depth: bestDepth(n) });
      // Lauter gleiche Werte: Der vordere Teil ist immer leer
      for (const r of ['letztes', 'erstes', 'mitte', 'zufall'] as const) expect(quickCount(Array(n).fill(4), r)).toEqual({ cmp: pairs(n), depth: n });
    }
  });
  it('Einordnung: sortiert mit letztem Wert schlecht, mit mittlerem am besten', () => {
    const grade = (kind: (typeof INPUT_KINDS)[number], rule: (typeof PIVOT_RULES)[number], n: number) => pivotGrade(quickShape(shapeInput(kind, n), rule).cmp, n);
    for (const n of SHAPE_SIZES) {
      expect(grade('sorted', 'letztes', n)).toBe('bad');
      expect(grade('sorted', 'mitte', n)).toBe('best');
      // Viele gleiche Werte: Keine Regel hilft
      if (n > 15) for (const r of PIVOT_RULES) expect(['mid', 'bad']).toContain(grade('duplicates', r, n));
    }
    const tv = { tr: (k: string) => k, lang: 'de' as const, fmt: { num: String } as never };
    const state = (hidden: boolean) => pivotState('sorted', 'letztes', 15, makeInput('sorted', 15), hidden);
    expect([pivotMessage(tv, state(false)).text, pivotMessage(tv, state(true)).text]).toEqual(['pBad', 'hiddenMsg']);
  });
  it('Jede Regel sortiert, auch im gezeigten Programm', () => {
    for (const rule of PIVOT_RULES)
      for (const input of INPUTS.filter((x) => x.length > 1).slice(0, 40)) {
        expect(valuesOf(quickTrace(input, rule).steps.at(-1)!.f)).toEqual(sorted(input));
        // Zufall und Median brauchen Hilfsfunktionen, die die Lehrsprache nicht ausführt
        if (rule === 'zufall' || rule === 'median') continue;
        expect(traceCalls([...quickCode(rule), `f = ${show(input)}`, `quicksort(f, 0, ${input.length - 1})`, 'print(f)'].join('\n'), { maxDepth: 60 }).output).toEqual([show(sorted(input))]);
      }
  });
  it('Das Beispiel „nicht stabil“ vertauscht wirklich Zwillinge', () => {
    const list = parseOwn((PRESETS.find((x) => x.id === 'steps-stable')!.values as { ew: string }).ew);
    const f = quickTrace(list, 'letztes').steps.at(-1)!.f;
    expect(f.some((x, i) => i > 0 && x.v === f[i - 1]!.v && x.id < f[i - 1]!.id)).toBe(true);
  });
});

describe('Fehler finden', () => {
  const run = (code: readonly string[], input: readonly number[]) => traceCalls([...code, `f = ${show(input)}`, `quicksort(f, 0, ${input.length - 1})`, 'print(f)'].join('\n'), { maxDepth: 40 });
  it('Das Modell verhält sich wie das gezeigte Programm im Interpreter', () => {
    for (const b of BUGS)
      for (const input of [bugInput(b), ...INPUTS.filter((x) => x.length && x.length <= 7).slice(0, 60)]) {
        const real = run(bugCode(b), input);
        const mine = runBug(b, input);
        expect(real.outcome === 'ok', `${b} ${show(input)}`).toBe(mine.end === 'ok');
        if (mine.end === 'ok') expect(real.output, `${b} ${show(input)}`).toEqual([show(mine.out)]);
      }
  });
  it('Nur die genannte Zeile ist falsch; der Ausschnitt enthält sie', () => {
    for (const b of BUGS) {
      const code = bugCode(b);
      expect(code).toHaveLength(GOOD.length - (missing(b) ? 1 : 0));
      const view = bugView(b);
      const start = code.findIndex((_, i) => view.every((x, k) => code[i + k] === x));
      expect(start).toBeGreaterThanOrEqual(0);
      const at = start + bugLine(b) - 1;
      const fixed = missing(b) ? [...code.slice(0, at + 1), goodLine(b), ...code.slice(at + 1)] : code.map((x, i) => (i === at ? goodLine(b) : x));
      expect(fixed, b).toEqual(GOOD);
      expect(run(GOOD, bugInput(b)).output).toEqual([show(sorted(bugInput(b)))]);
    }
    expect(GOOD[SPLIT - 1]).toBe('def partition(f, lo, hi):');
  });
  it('Die richtige Vorhersage trifft zu', () => {
    const seen = (b: Bug) => {
      const pair = bugPair(b);
      expect(pair.good.out).toEqual(sorted(pair.input));
      return pair.bad;
    };
    expect(seen('haelfte').out).toEqual([1, 2, 4, 3]);
    expect([seen('endlos').end, seen('endlos').out]).toEqual(['endless', bugInput('endlos')]);
    expect(seen('pivot').out).toEqual([1, 3, 2]);
    expect(seen('grenze').out).toEqual([3, 1, 2]);
    expect(seen('anfang').out).toEqual([1, 3, 2]);
    expect(seen('zeichen').out).toEqual([3, 2, 1]);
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
    const num = (s: string) => Number(s.match(/\d+/)![0]);
    for (const t of kind(1)) {
      const p = play(t.cards!, 'teil', '');
      let moves = '';
      for (let g = rightSide(t.cards!, p); g !== null; g = rightSide(t.cards!, play(t.cards!, 'teil', moves))) moves += g;
      expect(t.options![t.answer]!.de).toBe(show(play(t.cards!, 'teil', moves).f.map((i) => t.cards![i]!)));
    }
    for (const t of kind(2)) expect(t.answer).toBe(num(t.question.de) - 1);
    for (const t of kind(3)) expect(sorted(t.cards!)[t.answer]).toBe(t.cards!.at(-1));
    for (const t of kind(5)) {
      const c = t.cards!;
      // Der Kern wählt denselben Pivot
      const first = quickTrace(c, 'median').steps.find((s) => s.kind === 'pivot')!;
      expect(first.f.at(-1)!.v).toBe(t.answer);
    }
    for (const t of kind(6)) expect(t.answer).toBe(countLast(Array.from({ length: num(t.question.de) }, (_, i) => i)));
    for (const t of kind(7)) expect(t.answer).toBe(countLast(t.cards!));
    for (const t of kind(8)) expect(t.answer).toBe(bestDepth(num(t.question.de)));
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
          const fault = judgeFix(p);
          if (!fault) ok.push(fixCode(p));
          else expect(fault.got === null || fault.got.startsWith('[')).toBe(true);
        }
    expect(ok).toEqual(['3 3 3']);
    // Die angenommenen Fassungen sortieren alle Reihenfolgen von 5 Werten
    for (const o of ok) for (const input of orders([1, 2, 3, 4, 5])) expect(traceCalls(fixSource(parseFix(o)!, input)).output).toEqual(['[1, 2, 3, 4, 5]']);
    for (const t of kind(10)) {
      expect(checkTask(t, fixCode(t.fix!))).toBe('wrong');
      expect(checkTask(t, fixCode(FIXED))).toBe('ok');
      expect(checkTask(t, '9 1 1')).toBe('invalid');
    }
    expect(judgeFix([0, 2, 2])?.got).toBeNull();
    expect(judgeFix([2, 1, 2])).toEqual({ input: [2, 1], got: '[2, 1]' });
    // Die gekürzte Anzeige enthält genau die Zeilen des Programms
    for (const ln of fixView(FIXED)
      .split('\n')
      .filter((x) => !x.includes('…')))
      expect(GOOD).toContain(ln);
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
