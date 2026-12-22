/**
 * Tests zu Merge Sort (`src/simulations/informatik/merge-sort`):
 * selbst mischen, Baum der Aufrufe, Aufwand je Ebene, typische Fehler
 * (Gegenprobe im Interpreter der Lehrsprache), Aufgaben, Beispiele und Texte.
 */
import { describe, expect, it } from 'vitest';
import { sanitize, seededRandom, type ParamDef } from '../src/sim-core';
import { INPUT_KINDS, makeInput, mergeBounds, mergeCount, mergeTrace, traceCalls, valuesOf } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/merge-sort';
import {
  BUGS,
  bugCode,
  bugInput,
  bugLine,
  bugPair,
  bugView,
  callTree,
  cardLabel,
  field,
  GOOD,
  goodLines,
  jobsOf,
  levelsOf,
  makeCards,
  missing,
  parseOwn,
  play,
  rightSide,
  runBug,
  waiting,
  type Bug,
  type Task,
} from '../src/simulations/informatik/merge-sort/model';
import { PRESETS } from '../src/simulations/informatik/merge-sort/presets';
import { BUG_ANSWER } from '../src/simulations/informatik/merge-sort/scene-bugs';
import { MAX_COST } from '../src/simulations/informatik/merge-sort/scene-cost';
import { STRINGS } from '../src/simulations/informatik/merge-sort/strings';
import { checkTask, DEEP, FIXED, fixCode, fixSource, fixView, judgeFix, makeTask, parseFix, SLOTS, TASK_COUNT, WORDS, type Parts } from '../src/simulations/informatik/merge-sort/tasks';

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
  it('Karten: bei „stapel“ sind beide Hälften sortiert, jede dritte Liste hat Zwillinge auf beiden Stapeln', () => {
    for (let n = 4; n <= 8; n++)
      for (let s = 1; s <= 99; s++) {
        const all = makeCards(n, s, 'ganz');
        const c = makeCards(n, s, 'stapel');
        const half = Math.ceil(n / 2);
        const [a, b] = [c.slice(0, half), c.slice(half)];
        expect(sorted(c)).toEqual(sorted(all));
        expect([a, b]).toEqual([sorted(a), sorted(b)]);
        expect(new Set(c).size).toBe(s % 3 === 0 ? n - 1 : n);
        if (s % 3 === 0) expect(a.filter((x) => b.includes(x))).toHaveLength(1);
        expect(Math.max(...c)).toBeLessThan(100);
      }
  });
  it('Zwillinge heißen a und b nach ihrer Reihenfolge', () => {
    expect([2, 1, 2].map((_, i) => cardLabel([2, 1, 2], i))).toEqual(['2a', '1', '2b']);
  });
});

describe('Selbst mischen', () => {
  const solve = (input: readonly number[], task: Task): string => {
    let moves = '';
    for (let g = rightSide(input, play(input, task, moves)); g !== null; g = rightSide(input, play(input, task, moves))) moves += g;
    return moves;
  };
  it('Ganze Liste: Jeder Zug ist ein Vergleich, das Ergebnis ist das des Kerns', () => {
    for (const input of INPUTS.filter((x) => x.length <= 9)) {
      const moves = solve(input, 'ganz');
      const p = play(input, 'ganz', moves);
      const end = mergeTrace(input).steps.at(-1)!;
      expect(p.f).toEqual(end.f.map((x) => x.id));
      expect([p.done, p.cmp, p.used]).toEqual([true, mergeCount(input), moves.length]);
    }
  });
  it('Zwei Stapel: nur das letzte Mischen', () => {
    for (let n = 4; n <= 8; n++)
      for (let s = 1; s <= 30; s++) {
        const c = makeCards(n, s, 'stapel');
        const p = play(c, 'stapel', solve(c, 'stapel'));
        expect(p.f.map((i) => c[i]!)).toEqual(sorted(c));
        expect(p.jobs).toHaveLength(1);
        expect(p.cmp).toBeGreaterThanOrEqual(Math.floor(n / 2));
        expect(p.cmp).toBeLessThanOrEqual(n - 1);
        for (let i = 1; i < n; i++) if (c[p.f[i]!] === c[p.f[i - 1]!]) expect(p.f[i]!).toBeGreaterThan(p.f[i - 1]!);
      }
  });
  it('Mischvorgänge in der Reihenfolge des Programms', () => {
    expect(jobsOf(5)).toEqual([
      { lo: 0, mid: 0, hi: 1 },
      { lo: 0, mid: 1, hi: 2 },
      { lo: 3, mid: 3, hi: 4 },
      { lo: 0, mid: 2, hi: 4 },
    ]);
    for (let n = 0; n <= 12; n++) expect(jobsOf(n)).toHaveLength(Math.max(0, n - 1));
  });
  it('Rest ohne Vergleich wird gezählt und gemeldet; falsche Züge ändern nichts', () => {
    // 1, 2 gegen 3, 4: nach zwei Vergleichen ist der linke Stapel leer
    expect(play([1, 2, 3, 4], 'stapel', 'LL')).toMatchObject({ cmp: 2, done: true, last: { id: 1, rest: 2, size: 4 } });
    expect(play([1, 2, 3, 4], 'stapel', 'R').used).toBe(0);
    expect(play([1, 2, 3, 4], 'stapel', 'xyz').used).toBe(0);
    expect(play([1, 2, 3, 4], 'stapel', 'LLLL').used).toBe(2);
    // Gleichstand: links zuerst
    expect(rightSide([2, 2], play([2, 2], 'ganz', ''))).toBe('L');
  });
  it('Der längste Spielverlauf passt in den Link', () => {
    const def = sim.params.find((d) => d.key === 'hz') as { maxLength: number };
    expect(mergeBounds(8).max).toBeLessThanOrEqual(def.maxLength);
  });
});

describe('Baum der Aufrufe', () => {
  it('Nummern, Grenzen und Vergleiche stimmen mit einem echten Lauf überein', () => {
    for (let n = 1; n <= 16; n++) {
      const input = makeInput('random', n, n);
      const calls = callTree(input);
      expect(calls).toHaveLength(2 * n - 1);
      const t = traceCalls([...GOOD, `f = ${show(input)}`, `merge_sort(f, 0, ${n - 1})`].join('\n').replace('def merge_sort(f, lo, hi):', 'def merge_sort(f, lo, hi):\n    print(lo, hi)'));
      expect(t.output).toEqual(calls.map((c) => `${c.lo} ${c.hi}`));
      expect(calls.reduce((s, c) => s + c.cmp, 0)).toBe(mergeCount(input));
      calls.forEach((c, i) => {
        expect(c.no).toBe(i + 1);
        expect(c.before).toEqual(input.slice(c.lo, c.hi + 1));
        expect(c.after).toEqual(sorted(c.before));
        expect(c.kids).toHaveLength(c.lo < c.hi ? 2 : 0);
        for (const k of c.kids) expect(calls[k - 1]!.parent).toBe(c.no);
      });
    }
  });
  it('Wartende Aufrufe und Ebenen bei 8 Werten', () => {
    const calls = callTree([5, 2, 7, 1, 8, 3, 6, 4]);
    expect(waiting(calls, 1)).toEqual([]);
    expect(waiting(calls, 5)).toEqual([1, 2, 3]);
    // Nummer 9 ist die rechte Hälfte: Vorher wird die linke ganz fertig
    expect([calls[8]!.lo, calls[8]!.hi, waiting(calls, 9)]).toEqual([4, 7, [1]]);
    expect(levelsOf(calls).map((l) => l.parts)).toEqual([1, 2, 4, 8]);
  });
});

describe('Aufwand', () => {
  it('Das Feld zeigt jeden Vergleich genau einmal', () => {
    for (const input of INPUTS.filter((x) => x.length)) {
      const f = field(input);
      const flat = f.rows.flat();
      expect(flat.filter((c) => c === 'cmp')).toHaveLength(mergeCount(input));
      expect(f.cmp).toBe(mergeCount(input));
      // Oberste Zeile: Jeder Platz wird gefüllt, der letzte nie nach einem Vergleich
      if (input.length > 1) {
        expect(f.rows[0]).not.toContain('none');
        expect(f.rows[0]!.at(-1)).toBe('rest');
      }
      expect(f.rows).toHaveLength(input.length < 2 ? 0 : Math.ceil(Math.log2(input.length)));
    }
  });
  it('Grenzen und Prüfwerte aus dem Steckbrief', () => {
    expect(mergeBounds(8)).toEqual({ min: 12, max: 17 });
    expect(mergeBounds(1000).max).toBe(8977);
    expect(mergeBounds(2000).max).toBe(19953);
    for (let n = 2; n <= MAX_COST; n++) {
      const { min, max } = mergeBounds(n);
      expect(mergeCount(makeInput('sorted', n))).toBeLessThanOrEqual(max);
      expect(mergeCount(makeInput('sorted', n))).toBeGreaterThanOrEqual(min);
      for (let s = 1; s <= 10; s++) {
        const k = mergeCount(makeInput('random', n, s));
        expect(k >= min && k <= max).toBe(true);
      }
    }
    expect(mergeCount(makeInput('sorted', 8))).toBe(12);
  });
});

describe('Fehler finden', () => {
  const run = (code: readonly string[], input: readonly number[]) => traceCalls([...code, `f = ${show(input)}`, `merge_sort(f, 0, ${input.length - 1})`, 'print(f)'].join('\n'), { maxDepth: 40 });
  it('Das Modell verhält sich wie das gezeigte Programm im Interpreter', () => {
    for (const b of BUGS)
      for (const input of [bugInput(b), ...INPUTS.filter((x) => x.length && x.length <= 7).slice(0, 60)]) {
        const real = run(bugCode(b), input);
        const mine = runBug(b, input);
        expect(real.outcome === 'ok', `${b} ${show(input)}`).toBe(mine.end === 'ok');
        if (mine.end === 'ok') expect(real.output, `${b} ${show(input)}`).toEqual([show(mine.out)]);
      }
  });
  it('Nur die genannte Stelle ist falsch; der Ausschnitt enthält sie', () => {
    for (const b of BUGS) {
      const good = goodLines(b);
      const code = bugCode(b);
      expect(code).toHaveLength(GOOD.length - (missing(b) ? good.length : 0));
      const view = bugView(b);
      expect(code.join('\n')).toContain(view.join('\n'));
      const at = code.findIndex((_, i) => view.every((x, k) => code[i + k] === x)) + bugLine(b) - 1;
      const fixed = missing(b) ? [...code.slice(0, at + 1), ...good, ...code.slice(at + 1)] : code.map((x, i) => (i === at ? good[0]! : x));
      expect(fixed, b).toEqual(GOOD);
      expect(run(GOOD, bugInput(b)).output).toEqual([show(sorted(bugInput(b)))]);
    }
  });
  it('Die richtige Vorhersage trifft zu', () => {
    const seen = (b: Bug) => {
      const pair = bugPair(b);
      expect(pair.good.out).toEqual(sorted(pair.input));
      return pair.bad;
    };
    expect(seen('mischen').out).toEqual(bugInput('mischen'));
    expect(seen('haelfte').out).toEqual([2, 1, 3, 4]);
    expect([seen('endlos').end, seen('endlos').cmp, seen('endlos').out]).toEqual(['endless', 0, bugInput('endlos')]);
    expect(seen('rest').out).toEqual([1, 2, 1, 2]);
    expect(seen('ablage').out).toEqual([3, 4, 4, 3]);
    expect([seen('gleich').out, seen('gleich').ids]).toEqual([
      [1, 2, 2],
      [1, 2, 0],
    ]);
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
    const lists = (s: string) => [...s.matchAll(/\[([\d, ]+)\]/g)].map((m) => m[1]!.split(', ').map(Number));
    const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
    for (const t of kind(1)) {
      const [a, b] = lists(t.question.de) as [number[], number[]];
      expect([a, b]).toEqual([sorted(a), sorted(b)]);
      expect(t.answer).toBe(mergeCount([...a, ...b]) - mergeCount(a) - mergeCount(b));
    }
    for (const t of kind(2)) expect(2 ** t.answer).toBe(nums(t.question.de)[0]);
    for (const t of kind(3)) expect(t.options![t.answer]!.de).toBe(show([...sorted(t.cards!.slice(0, 3)), ...sorted(t.cards!.slice(3))]));
    for (const t of kind(5)) {
      const [lo, hi] = nums(t.question.de) as [number, number];
      expect(t.answer).toBe(Math.floor((lo + hi) / 2));
    }
    for (const t of kind(6)) {
      const [a, b] = nums(t.question.de) as [number, number];
      expect(t.answer).toBe(a + b - 1);
    }
    for (const t of kind(7)) expect(t.answer).toBe(callTree(Array.from({ length: nums(t.question.de)[0]! }, (_, i) => i)).length);
    for (const t of kind(8)) expect(t.answer).toBe(mergeCount(t.cards!));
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
    expect(ok).toEqual(['2 3 3']);
    // Die angenommenen Fassungen sortieren alle Reihenfolgen von 5 Werten
    for (const o of ok) for (const input of orders([1, 2, 3, 4, 5])) expect(traceCalls(fixSource(parseFix(o)!, input)).output).toEqual(['[1, 2, 3, 4, 5]']);
    for (const t of kind(10)) {
      expect(checkTask(t, fixCode(t.fix!))).toBe('wrong');
      expect(checkTask(t, fixCode(FIXED))).toBe('ok');
      expect(checkTask(t, '9 1 1')).toBe('invalid');
    }
    expect(judgeFix([0, 2, 2])?.got).toBeNull();
    expect(judgeFix([2, 2, 2])).toEqual({ input: [2, 1, 2, 1], got: '[1, 2, 2, 1]' });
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
