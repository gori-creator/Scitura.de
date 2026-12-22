/**
 * Tests zu Insertion Sort (`src/simulations/informatik/insertion-sort`):
 * Karten einsortieren, fast sortierte Daten, Aufwand, typische Fehler
 * (Gegenprobe im Interpreter der Lehrsprache), Aufgaben, Beispiele und Texte.
 */
import { describe, expect, it } from 'vitest';
import { sanitize, seededRandom, type ParamDef } from '../src/sim-core';
import { cost, INPUT_KINDS, inversions, makeInput, pairs, runSort, traceCalls } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/insertion-sort';
import {
  BUGS,
  bugCode,
  bugInput,
  bugLine,
  bugPair,
  cardLabel,
  disorderInv,
  disorderLine,
  field,
  gapFault,
  GOOD,
  goodLine,
  makeCards,
  parseOwn,
  play,
  rightGap,
  runBug,
  withDisorder,
  type Bug,
} from '../src/simulations/informatik/insertion-sort/model';
import { PRESETS } from '../src/simulations/informatik/insertion-sort/presets';
import { BUG_ANSWER } from '../src/simulations/informatik/insertion-sort/scene-bugs';
import { MAX_COST, randomLine } from '../src/simulations/informatik/insertion-sort/scene-cost';
import { STRINGS } from '../src/simulations/informatik/insertion-sort/strings';
import { checkTask, DEEP, FIXED, fixCode, fixSource, judgeFix, makeTask, parseFix, SLOTS, TASK_COUNT, WORDS, type Parts } from '../src/simulations/informatik/insertion-sort/tasks';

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
  it('Karten sind unsortiert und wiederholbar; jede dritte Liste hat einen Zwilling', () => {
    for (let n = 3; n <= 8; n++)
      for (let s = 1; s <= 99; s++) {
        const c = makeCards(n, s);
        expect(new Set(c).size).toBe(s % 3 === 0 && n > 3 ? n - 1 : n);
        expect(c).not.toEqual(sorted(c));
        expect(Math.max(...c)).toBeLessThan(100);
        expect(makeCards(n, s)).toEqual(c);
      }
  });
  it('Zwillinge heißen a und b nach ihrer Reihenfolge', () => {
    expect([2, 1, 2].map((_, i) => cardLabel([2, 1, 2], i))).toEqual(['2a', '1', '2b']);
  });
});

describe('Karten selbst einsortieren', () => {
  const solve = (input: readonly number[]): string => {
    let moves = '';
    for (let g = rightGap(input, play(input, moves)); g !== null; g = rightGap(input, play(input, moves))) moves += g;
    return moves;
  };
  it('Richtige Züge sortieren stabil und zählen wie der Kern', () => {
    for (const input of INPUTS.filter((x) => x.length <= 9)) {
      const p = play(input, solve(input));
      const run = runSort('insertion', input);
      expect(p.hand).toEqual(run.resultIds);
      expect(p.done).toBe(true);
      expect([p.cmp, p.shifts]).toEqual([run.counters.comparisons ?? 0, run.counters.shifts ?? 0]);
    }
  });
  it('Nach jeder Karte stimmt die Hand mit dem Kern überein', () => {
    const input = [4, 2, 5, 1, 3];
    const { passes } = runSort('insertion', input);
    expect(solve(input)).toBe('0202');
    for (let k = 1; k <= 4; k++) {
      const p = play(input, '0202'.slice(0, k));
      expect([...p.hand.map((i) => input[i]!), ...input.slice(k + 1)]).toEqual(passes[k - 1]);
    }
    expect(play(input, '02').last).toEqual({ id: 2, cmp: 1, shifts: 0 });
    expect(play(input, '020').last).toEqual({ id: 3, cmp: 3, shifts: 3 });
  });
  it('Falsche und überzählige Züge ändern nichts', () => {
    const c = [4, 2, 5, 1, 3];
    expect(play(c, '1').used).toBe(0);
    expect(play(c, '00').used).toBe(1);
    expect(play(c, 'xyz')).toEqual(play(c, ''));
    expect(play(c, '02020')).toEqual(play(c, '0202'));
  });
  it('Die Rückmeldung nennt den richtigen Grund', () => {
    const c = [5, 8, 5, 2];
    const s = play(c, '1');
    // Hand 5a, 8; neue Karte 5b gehört dazwischen
    expect(gapFault(c, s, 1)).toBeNull();
    expect(gapFault(c, s, 0)).toEqual({ kind: 'twin', other: 0 });
    expect(gapFault(c, s, 2)).toEqual({ kind: 'right', other: 1 });
    expect(gapFault([1, 3, 2], play([1, 3, 2], '1'), 0)).toEqual({ kind: 'left', other: 0 });
    for (let n = 3; n <= 8; n++)
      for (let seed = 1; seed <= 12; seed++) {
        const cards = makeCards(n, seed);
        const p = play(cards, solve(cards).slice(0, n - 2));
        for (let g = 0; g <= p.hand.length; g++) {
          const f = gapFault(cards, p, g);
          expect(f === null).toBe(g === rightGap(cards, p));
          const [x, y] = [cards[p.next]!, f ? cards[f.other]! : 0];
          if (f) expect(f.kind === 'right' ? y > x : f.kind === 'left' ? y < x : y === x).toBe(true);
        }
      }
  });
  it('Der längste Spielverlauf passt in den Link', () => {
    const def = sim.params.find((d) => d.key === 'hz') as { maxLength: number };
    expect(solve(makeCards(8, 5)).length).toBeLessThanOrEqual(def.maxLength);
  });
});

describe('Aufwand', () => {
  it('zählt wie der Kern; Verschiebungen sind die Fehlstände', () => {
    for (const input of INPUTS) {
      const f = field(input);
      const c = runSort('insertion', input).counters;
      expect([f.cmp, f.shifts]).toEqual([c.comparisons ?? 0, c.shifts ?? 0]);
      expect(f.shifts).toBe(inversions(input));
      expect(f.cmp).toBeLessThanOrEqual(pairs(input.length));
      expect(f.cmp).toBeGreaterThanOrEqual(Math.max(0, input.length - 1));
      // Höchstens ein Vergleich je Zeile führt nicht zum Verschieben, und zwar der letzte
      for (const r of f.rows) expect(r.slice(0, -1).every((x) => x === 'shift')).toBe(true);
    }
  });
  it('Prüfwerte aus dem Steckbrief', () => {
    const n = (a: number[]) => [field(a).cmp, field(a).shifts];
    expect(n([1, 2, 3, 4, 5])).toEqual([4, 0]);
    expect(n([5, 4, 3, 2, 1])).toEqual([10, 10]);
    expect(n([4, 2, 5, 1, 3])).toEqual([8, 6]);
    expect(runSort('insertion', [4, 2, 5, 1, 3]).passes).toEqual([
      [2, 4, 5, 1, 3],
      [2, 4, 5, 1, 3],
      [1, 2, 4, 5, 3],
      [1, 2, 3, 4, 5],
    ]);
    expect(runSort('insertion', [2, 1, 2]).resultIds).toEqual([1, 0, 2]);
  });
  it('Kurven: sortiert n − 1, umgekehrt n(n − 1)/2, zufällig dazwischen', () => {
    for (const [n, mid] of randomLine()) {
      expect(field(makeInput('sorted', n)).cmp).toBe(n - 1);
      expect(field(makeInput('reversed', n)).cmp).toBe(pairs(n));
      expect(mid).toBe(cost('insertion', 'random', n, 'comparisons'));
      if (n > 3) expect(mid > n - 1 && mid < pairs(n)).toBe(true);
    }
    expect(randomLine()).toHaveLength(MAX_COST - 1);
  });
});

describe('Fast sortierte Daten', () => {
  it('Die Liste hat genau die gewünschte Zahl von Fehlständen', () => {
    for (let n = 3; n <= 14; n++)
      for (let d = 0; d <= 100; d += 5) {
        const input = withDisorder(n, disorderInv(n, d), 7);
        expect(sorted(input)).toEqual(makeInput('sorted', n));
        expect(inversions(input)).toBe(disorderInv(n, d));
        expect(withDisorder(n, disorderInv(n, d), 7)).toEqual(input);
      }
    expect(withDisorder(12, 0, 1)).toEqual(makeInput('sorted', 12));
    expect(withDisorder(12, 999, 1)).toEqual(makeInput('reversed', 12));
  });
  it('Vergleiche liegen zwischen Fehlständen und Fehlständen plus n − 1', () => {
    for (let s = 1; s <= 20; s++)
      for (const p of disorderLine(12, s)) {
        expect(p.cmp).toBeGreaterThanOrEqual(Math.max(11, p.inv));
        expect(p.cmp).toBeLessThanOrEqual(Math.min(66, p.inv + 11));
      }
  });
  it('Bei 10 % Unordnung spart Insertion Sort mehr als die Hälfte', () => {
    for (let s = 1; s <= 99; s++) expect(field(withDisorder(12, disorderInv(12, 10), s)).cmp).toBeLessThanOrEqual(33);
  });
});

describe('Fehler finden', () => {
  const run = (code: readonly string[], input: readonly number[]) => traceCalls([...code, `f = ${show(input)}`, 'insertion_sort(f)', 'print(f)'].join('\n'));
  it('Das Modell verhält sich wie das gezeigte Programm im Interpreter', () => {
    const outcome = { ok: 'ok', error: 'error', endless: 'limit' } as const;
    for (const b of BUGS)
      for (const input of [bugInput(b), ...INPUTS.filter((x) => x.length <= 7).slice(0, b === 'endlos' ? 25 : 60)]) {
        const real = run(bugCode(b), input);
        const mine = runBug(b, input);
        expect(real.outcome, `${b} ${show(input)}`).toBe(outcome[mine.end]);
        if (mine.end === 'ok') expect(real.output, `${b} ${show(input)}`).toEqual([show(mine.out)]);
      }
  });
  it('Genau eine Zeile ist falsch oder fehlt; mit ihr läuft es', () => {
    for (const b of BUGS) {
      const missing = b === 'endlos';
      expect(bugCode(b)).toHaveLength(GOOD.length - (missing ? 1 : 0));
      expect(bugCode(b)).not.toContain(goodLine(b));
      const fixed = missing ? [...bugCode(b).slice(0, 6), goodLine(b), ...bugCode(b).slice(6)] : bugCode(b).map((x, i) => (i === bugLine(b) - 1 ? goodLine(b) : x));
      expect(fixed).toEqual(GOOD);
      expect(run(GOOD, bugInput(b)).output).toEqual([show(sorted(bugInput(b)))]);
    }
  });
  it('Die richtige Vorhersage trifft zu', () => {
    const seen = (b: Bug) => {
      const pair = bugPair(b);
      expect(pair.good.out).toEqual(sorted(pair.input));
      return pair.bad;
    };
    expect([seen('grenze').end, seen('grenze').out]).toEqual(['error', [2, 2, 3]]);
    // Die 4 bleibt vorn
    expect(seen('null').out).toEqual([4, 1, 2, 3]);
    expect(seen('merker').out).toEqual([1, 3, 3]);
    expect([seen('endlos').end, seen('endlos').out]).toEqual(['endless', [2, 2, 3]]);
    expect([seen('gleich').out, seen('gleich').ids]).toEqual([
      [1, 2, 2],
      [1, 2, 0],
    ]);
    expect(seen('zeichen').out).toEqual([4, 3, 2, 1]);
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
    for (const t of kind(1)) expect(t.options![t.answer]!.de).toBe(show(runSort('insertion', t.cards!).passes[1]!));
    for (const t of kind(7)) expect(t.options![t.answer]!.de).toBe(show(runSort('insertion', t.cards!).passes[2]!));
    // Die Hand ist sortiert, verschoben wird nur für die letzte Karte
    for (const t of kind(2)) {
      expect(t.cards!.slice(0, -1)).toEqual(sorted(t.cards!.slice(0, -1)));
      expect(t.answer).toBe(runSort('insertion', t.cards!).counters.shifts);
    }
    for (const t of kind(3)) expect(t.answer).toBe(runSort('insertion', t.cards!).counters.shifts);
    for (const t of kind(8)) expect(t.answer).toBe(runSort('insertion', t.cards!).counters.comparisons);
    const num = (t: (typeof all)[number]) => Number(t.question.de.match(/\d+/)![0]);
    for (const t of kind(5)) expect(t.answer).toBe(field(Array.from({ length: num(t) }, (_, i) => i)).cmp);
    for (const t of kind(6)) expect(t.answer).toBe(field(makeInput('reversed', num(t))).cmp);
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
          else expect(fault.got).toMatch(/^\[/);
        }
    expect(ok).toEqual(['2 3 3']);
    // Die angenommenen Fassungen sortieren alle Reihenfolgen von 5 Werten
    for (const o of ok) for (const input of orders([1, 2, 3, 4, 5])) expect(traceCalls(fixSource(parseFix(o)!, input)).output).toEqual(['[1, 2, 3, 4, 5]']);
    for (const t of kind(10)) {
      expect(checkTask(t, fixCode(t.fix!))).toBe('wrong');
      expect(checkTask(t, fixCode(FIXED))).toBe('ok');
      expect(checkTask(t, '9 1 1')).toBe('invalid');
    }
    expect(judgeFix([0, 2, 2])).toEqual({ input: [2, 1], got: '[2, 1]' });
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
