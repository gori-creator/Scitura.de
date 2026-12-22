/**
 * Tests der Simulation „Linear Search und Binary Search“ (src/simulations/informatik/suchen):
 * Prüfwerte aus dem Steckbrief, Eigenschaften (gefunden genau dann, wenn
 * enthalten), Randfälle, Kosten gegen direkte Zählung, Zahlenraten, Karten,
 * Aufgaben, fehlerhafte Programme, Beispiele und Texte.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize } from '../src/sim-core';
import sim from '../src/simulations/informatik/suchen';
import {
  ANIMALS,
  answerFor,
  applyGuess,
  binaryDepths,
  breakEven,
  buggyBinary,
  ceilLog2,
  CODE,
  deckBest,
  GUESS_RANGES,
  halvingTries,
  isSorted,
  LINES,
  makeDeck,
  makeList,
  maxBinary,
  MAX_LIST,
  meanBinary,
  meanLinear,
  middleOf,
  mixedList,
  newGame,
  possiblePlaces,
  remaining,
  runBinary,
  runLinear,
  secretOf,
  solved,
  sortCost,
  sortedList,
  targetFor,
  totalLinear,
  totalSorted,
} from '../src/simulations/informatik/suchen/model';
import { cardsMessage, cardsPhase, type CardsState } from '../src/simulations/informatik/suchen/scene-cards';
import { roundPick, stairs } from '../src/simulations/informatik/suchen/scene-cost';
import { firstTip, numberAt } from '../src/simulations/informatik/suchen/scene-guess';
import { worthMax } from '../src/simulations/informatik/suchen/scene-worth';
import { STRINGS } from '../src/simulations/informatik/suchen/strings';
import { bugOf, checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/suchen/tasks';
import { IMAGES } from '../src/simulations/informatik/suchen/tiles';

const F = [3, 5, 8, 12, 17, 21, 30];

describe('Suchverfahren: Prüfwerte', () => {
  it('Binary Search findet 21 mit zwei Vergleichen und meldet 4 nach drei Vergleichen als fehlend', () => {
    const a = runBinary(F, 21);
    expect([a.result, a.comparisons, a.seen]).toEqual([5, 2, [3, 5]]);
    const b = runBinary(F, 4);
    expect([b.result, b.comparisons, b.seen]).toEqual([-1, 3, [3, 1, 0]]);
    expect(b.wrong).toBe(false);
  });
  it('Linear Search', () => {
    expect(runLinear(F, 21).comparisons).toBe(6);
    expect(runLinear(F, 3).comparisons).toBe(1);
    expect(runLinear(F, 4)).toMatchObject({ result: -1, comparisons: 7 });
  });
  it('leere Liste und ein Element', () => {
    for (const run of [runLinear, runBinary]) {
      expect(run([], 5)).toMatchObject({ result: -1, comparisons: 0 });
      expect(run([5], 5)).toMatchObject({ result: 0, comparisons: 1 });
      expect(run([5], 6)).toMatchObject({ result: -1, comparisons: 1 });
    }
  });
});

describe('Suchverfahren: Eigenschaften', () => {
  it('finden genau dann, wenn x enthalten ist (sortiert, alle Längen bis zur Höchstzahl)', () => {
    for (let n = 1; n <= MAX_LIST; n++) {
      const list = sortedList(n, n);
      for (let x = 0; x <= list[n - 1]! + 1; x++) {
        const at = list.indexOf(x);
        expect(runBinary(list, x).result).toBe(at);
        expect(runLinear(list, x).result).toBe(at);
      }
    }
  });
  it('Zähler, angesehene Plätze und Bereiche passen zusammen', () => {
    for (const list of [sortedList(20, 3), mixedList(20, 3)])
      for (const x of list)
        for (const run of [runLinear(list, x), runBinary(list, x)]) {
          expect(run.seen).toHaveLength(run.comparisons);
          expect(run.steps[run.steps.length - 1]!.counters.comparisons).toBe(run.comparisons);
          for (const q of run.ranges) expect(q.m >= q.l && q.m <= q.r).toBe(true);
          expect(new Set(run.seen).size).toBe(run.seen.length);
        }
  });
  it('halbiert mit abgerundeter Mitte und schrumpft bei jedem Vergleich mindestens auf die Hälfte', () => {
    const run = runBinary(sortedList(31, 1), sortedList(31, 1)[0]!);
    run.ranges.forEach((q, i) => {
      expect(q.m).toBe(Math.floor((q.l + q.r) / 2));
      const next = run.ranges[i + 1];
      if (next) expect(next.r - next.l + 1).toBeLessThanOrEqual((q.r - q.l + 1) / 2);
    });
  });
  it('unsortiert: Linear Search findet alles, Binary Search übersieht etwas und sagt es', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const list = mixedList(15, seed);
      const wrong = list.filter((x) => runBinary(list, x).wrong);
      expect(wrong.length).toBeGreaterThan(0);
      for (const x of list) expect(list[runLinear(list, x).result]).toBe(x);
      const run = runBinary(list, wrong[0]!);
      const last = run.steps[run.steps.length - 1]!;
      expect(last.state.result).toBe('wrong');
      expect(last.state.roles[list.indexOf(wrong[0]!)]).toBe('error');
      expect(last.text.de).toContain('falsch');
    }
  });
  it('jeder Schritt zeigt auf eine vorhandene Programmzeile, die letzte ist ein return', () => {
    for (const [algo, run] of [
      ['linear', runLinear(F, 21)],
      ['binary', runBinary(F, 21)],
      ['binary', runBinary(F, 4)],
    ] as const) {
      for (const s of run.steps) expect(CODE[algo][s.line - 1]).toBeTruthy();
      expect(CODE[algo][run.steps[run.steps.length - 1]!.line - 1]).toContain('return');
    }
    expect(CODE.binary[LINES.binary.compare - 1]).toContain('f[m] == x');
    expect(CODE.binary[LINES.binary.goRight - 1]).toContain('left = m + 1');
    expect(CODE.binary[LINES.binary.goLeft - 1]).toContain('right = m - 1');
    expect(CODE.linear[LINES.linear.compare - 1]).toContain('f[i] == x');
  });
});

describe('Kosten', () => {
  it('Höchstzahl ⌊log₂ n⌋ + 1', () => {
    for (const [n, k] of [
      [0, 0],
      [1, 1],
      [7, 3],
      [8, 4],
      [15, 4],
      [16, 5],
      [100, 7],
      [1000, 10],
      [1_000_000, 20],
    ] as const)
      expect(maxBinary(n)).toBe(k);
  });
  it('stimmt mit der direkten Zählung überein (vorhanden und fehlend)', () => {
    for (let n = 1; n <= 40; n++) {
      const list = Array.from({ length: n }, (_, i) => 2 * i);
      const hits = list.map((x) => runBinary(list, x).comparisons);
      const misses = Array.from({ length: n + 1 }, (_, i) => runBinary(list, 2 * i - 1).comparisons);
      expect(Math.max(...hits)).toBe(maxBinary(n));
      expect(Math.max(...misses)).toBe(maxBinary(n));
      expect(binaryDepths(n)).toEqual(hits);
      expect(meanBinary(n)).toBeCloseTo(hits.reduce((a, b) => a + b, 0) / n, 10);
      expect(meanLinear(n)).toBeCloseTo(list.map((x) => runLinear(list, x).comparisons).reduce((a, b) => a + b, 0) / n, 10);
    }
    expect(meanBinary(7)).toBeCloseTo(17 / 7, 12);
    expect(meanLinear(7)).toBe(4);
  });
  it('Verdoppeln kostet genau einen Vergleich mehr', () => {
    for (let n = 1; n < 5000; n += 7) expect(maxBinary(2 * n)).toBe(maxBinary(n) + 1);
  });
  it('Sortieren: Merge Sort im schlechtesten Fall gegen die Rekursionsgleichung, Selection Sort n(n − 1)/2', () => {
    const w = (n: number): number => (n < 2 ? 0 : w(Math.floor(n / 2)) + w(Math.ceil(n / 2)) + n - 1);
    for (let n = 0; n <= 130; n++) expect(sortCost('merge', n)).toBe(w(n));
    expect(sortCost('merge', 8)).toBe(17);
    expect(sortCost('merge', 1000)).toBe(8977);
    expect(sortCost('selection', 5)).toBe(10);
    expect(ceilLog2(1000)).toBe(10);
  });
  it('Schnittpunkt ist das kleinste k mit Vorteil', () => {
    expect(breakEven('merge', 1000)).toBe(19);
    for (const kind of ['merge', 'selection'] as const)
      for (const n of [10, 100, 1000, 10000, 100000]) {
        const k = breakEven(kind, n)!;
        expect(totalSorted(kind, n, k)).toBeLessThan(totalLinear(n, k));
        if (k > 1) expect(totalSorted(kind, n, k - 1)).toBeGreaterThanOrEqual(totalLinear(n, k - 1));
        expect(worthMax(kind, n, 1)).toBeGreaterThanOrEqual(2 * k);
      }
    expect(breakEven('merge', 1)).toBeNull();
    expect(breakEven('merge', 3)).toBeNull();
  });
  it('Treppe im Diagramm springt bei den Zweierpotenzen', () => {
    for (const [n, k] of stairs(100)
      .slice(1, -1)
      .filter((_, i) => i % 2))
      expect(k).toBe(maxBinary(n));
    expect(stairs(1000).at(-1)).toEqual([1000, 10]);
    expect([roundPick(63.6, 100), roundPick(-5, 100), roundPick(123456, 1_000_000), roundPick(2e6, 1_000_000)]).toEqual([64, 1, 120000, 1_000_000]);
  });
});

describe('Listen', () => {
  it('sortiert, verschieden, zwischen zwei Werten fehlt immer eine Zahl; gemischt enthält dieselben', () => {
    for (let n = 1; n <= MAX_LIST; n++)
      for (const seed of [1, 7, 99]) {
        const a = sortedList(n, seed);
        const b = makeList(false, n, seed);
        expect(isSorted(a)).toBe(true);
        for (let i = 1; i < n; i++) expect(a[i]! - a[i - 1]!).toBeGreaterThanOrEqual(2);
        expect([...b].sort((x, y) => x - y)).toEqual(a);
        if (n > 2) expect(isSorted(b)).toBe(false);
        expect(a[n - 1]).toBeLessThan(100);
      }
  });
  it('gesuchte Zahl steht auf dem gewählten Platz oder fehlt', () => {
    for (const list of [sortedList(15, 2), mixedList(15, 2)])
      for (let i = 0; i < 20; i++) {
        expect(targetFor(list, i, false)).toBe(list[Math.min(i, 14)]);
        expect(list).not.toContain(targetFor(list, i, true));
      }
  });
});

describe('Zahlen raten', () => {
  it('Halbieren braucht nie mehr als ⌊log₂ n⌋ + 1 Tipps, und die Grenze wird erreicht', () => {
    for (const max of GUESS_RANGES) {
      const all = Array.from({ length: max }, (_, i) => halvingTries(max, i + 1));
      expect(Math.max(...all)).toBe(maxBinary(max));
    }
  });
  it('grenzt den Bereich ein, erkennt nutzlose Tipps und Widersprüche', () => {
    let g = newGame(100);
    g = applyGuess(g, 50, 'low');
    expect([g.lo, g.hi, remaining(g)]).toEqual([51, 100, 50]);
    g = applyGuess(g, 30, 'low');
    expect(g.tries[1]!.useless).toBe(true);
    expect([g.lo, g.hi]).toEqual([51, 100]);
    g = applyGuess(g, 75, 'high');
    expect([g.lo, g.hi, middleOf(g)]).toEqual([51, 74, 62]);
    expect(solved(g)).toBe(false);
    expect(solved(applyGuess(g, 62, 'hit'))).toBe(true);
    let c = newGame(15);
    c = applyGuess(applyGuess(applyGuess(applyGuess(c, 8, 'low'), 12, 'high'), 10, 'high'), 9, 'low');
    expect(remaining(c)).toBe(0);
    expect(c.lo).toBeGreaterThan(c.hi);
  });
  it('geheime Zahl liegt im Bereich, Zahlenstrahl trifft beide Enden', () => {
    for (const max of GUESS_RANGES)
      for (let seed = 1; seed <= 99; seed++) {
        const s = secretOf(max, seed);
        expect(s >= 1 && s <= max && Number.isInteger(s)).toBe(true);
      }
    expect(answerFor(5, 4)).toBe('low');
    expect(answerFor(5, 6)).toBe('high');
    expect(numberAt({ x: 10, w: 200 }, 100, 10)).toBe(1);
    expect(numberAt({ x: 10, w: 200 }, 100, 210)).toBe(100);
    for (const max of GUESS_RANGES) expect(firstTip(max)).not.toBe(middleOf(newGame(max)));
  });
});

describe('Karten', () => {
  const deck = (sorted: boolean, animals: boolean, mayMiss: boolean, seed: number, n = 15) => makeDeck({ n, seed, sorted, animals, mayMiss, lang: 'de' });
  it('Tiernamen sind alphabetisch, verschieden und reichen für die größte Zahl von Karten', () => {
    for (const lang of ['de', 'en'] as const) {
      const list = [...ANIMALS[lang]];
      expect(list.length).toBeGreaterThan(MAX_LIST);
      expect(new Set(list).size).toBe(list.length);
      expect([...list].sort(new Intl.Collator(lang).compare)).toEqual(list);
    }
  });
  it('gesuchte Karte liegt auf ihrem Platz; fehlt sie, steht sie nirgends', () => {
    let missing = 0;
    for (let seed = 1; seed <= 60; seed++)
      for (const sorted of [true, false])
        for (const animals of [true, false]) {
          const d = deck(sorted, animals, true, seed);
          expect(d.labels).toHaveLength(15);
          expect(isSorted(d.keys)).toBe(sorted);
          if (d.place >= 0) expect(d.labels[d.place]).toBe(d.target);
          else {
            missing++;
            expect(d.labels).not.toContain(d.target);
          }
          expect(deck(sorted, animals, false, seed).place).toBeGreaterThanOrEqual(0);
          expect(deckBest(d).comparisons).toBeLessThanOrEqual(deckBest(d).worst);
        }
    expect(missing).toBeGreaterThan(60);
    expect(missing).toBeLessThan(180);
  });
  it('mögliche Plätze: sortiert grenzt jede Karte ein, gemischt nur sich selbst', () => {
    const s = deck(true, false, false, 1);
    expect(s.place).toBe(9);
    expect(possiblePlaces(s, [7])).toEqual([8, 9, 10, 11, 12, 13, 14]);
    expect(possiblePlaces(s, [7, 11])).toEqual([8, 9, 10]);
    expect(possiblePlaces(deck(false, false, false, 1), [7])).toHaveLength(14);
  });
  it('Meldungen: zu früh aufgegeben, zu Recht aufgegeben, falsch aufgegeben', () => {
    const tr = (k: string) => k;
    const miss = deck(true, false, true, 2);
    expect(miss.place).toBe(-1);
    const base: CardsState = { deck: miss, open: [], gaveUp: true, help: true, mayMiss: true };
    expect(cardsPhase(base)).toBe('absentEarly');
    const open: number[] = [];
    for (let left = possiblePlaces(miss, open); left.length; left = possiblePlaces(miss, open)) open.push(left[Math.floor((left.length - 1) / 2)]!);
    expect(open.length).toBeLessThanOrEqual(4);
    expect(cardsPhase({ ...base, open })).toBe('absentOk');
    const there = deck(true, false, false, 1);
    expect(cardsPhase({ ...base, deck: there })).toBe('absentWrong');
    expect(cardsPhase({ ...base, deck: there, gaveUp: false, open: [there.place] })).toBe('found');
    expect(cardsMessage({ tr }, { ...base, deck: there, gaveUp: false, open: [0] }).text).toBe('cRight');
    expect(cardsMessage({ tr }, { ...base, deck: there, gaveUp: false, open: [14] }).text).toBe('cLeft');
  });
});

describe('Aufgaben', () => {
  it('12 Arten auf zwei Niveaus, eindeutige Antworten, richtige Antwort wird angenommen', () => {
    for (let n = 1; n <= TASK_COUNT * 12; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(makeTask(n)).toEqual(t);
      for (const s of [t.question, t.solution]) for (const lang of ['de', 'en'] as const) expect(s[lang]).not.toMatch(/undefined|NaN|null/);
      if (t.options) {
        expect(t.options.length, `Aufgabe ${n}`).toBe(4);
        for (const lang of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[lang])).size).toBe(4);
        t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
        expect(checkTask(t, '5')).toBe('invalid');
      } else {
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, '')).toBe('invalid');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });
  it('Lösungen unabhängig nachgerechnet', () => {
    for (let r = 0; r < 10; r++) {
      const at = (kind: number) => makeTask(r * TASK_COUNT + kind);
      const x = (q: string) => Number(/x = (\d+)/.exec(q)![1]);
      const one = at(1);
      expect(one.answer).toBe(one.show.indexOf(x(one.question.de)) + 1);
      const two = at(2);
      expect(Number(two.options![two.answer]!.de)).toBe(two.show[Math.floor((two.show.length - 1) / 2)]);
      const [, max, g, word] = /bis (\d+): Du tippst (\d+)\. Antwort: „([^“]+)“/.exec(at(3).question.de)!;
      expect(at(3).options![at(3).answer]!.de).toBe(word === 'zu klein' ? `${Number(g) + 1} bis ${max}` : `1 bis ${Number(g) - 1}`);
      const four = at(4).options!.map((o) => isSorted(JSON.parse(o.de) as number[]));
      expect(four.filter(Boolean)).toHaveLength(1);
      expect(four[at(4).answer]).toBe(true);
      const n5 = Number(/bis ([\d\s\u202f\u00a0.]+):/.exec(at(5).question.de)![1]!.replace(/\D/g, ''));
      expect(2 ** at(5).answer - 1).toBeGreaterThanOrEqual(n5);
      expect(2 ** (at(5).answer - 1) - 1).toBeLessThan(n5);
      const eight = at(8);
      expect(eight.options![eight.answer]!.de.split(' → ').map(Number)).toEqual(runBinary(eight.show, x(eight.question.de)).seen.map((i) => eight.show[i]));
      const ten = at(10);
      const q = runBinary(ten.show, x(ten.question.de)).ranges[2]!;
      expect(ten.options![ten.answer]!.de).toBe(`left = ${q.l}, right = ${q.r}`);
    }
  });
  it('fehlerhafte Programme haben genau die behauptete Wirkung', () => {
    const list = sortedList(15, 1);
    for (const x of list) expect(buggyBinary(list, x, 'none').result).toBe(list.indexOf(x));
    expect(list.some((x) => buggyBinary(list, x, 'strict').result === -1)).toBe(true);
    expect(list.every((x) => !buggyBinary(list, x, 'strict').loops)).toBe(true);
    expect(list.some((x) => buggyBinary(list, x, 'stuckLeft').loops)).toBe(true);
    expect(list.filter((x) => buggyBinary(list, x, 'swapped').result >= 0)).toEqual([list[7]]);
    for (const n of [12, 24, 36]) {
      const t = makeTask(n);
      const { line } = bugOf(n);
      const diff = t.code!.flatMap((l, i) => (l === CODE.binary[i] ? [] : [i + 1]));
      expect(diff).toEqual([line]);
      expect(t.question.de).toContain(`Zeile ${line} `);
    }
    expect(new Set([12, 24, 36].map((n) => bugOf(n).bug)).size).toBe(3);
  });
});

describe('Beispiele, Texte, Bilder', () => {
  const params = sim.params;
  it('alle Beispiele sind gültige Werte', () => {
    for (const preset of sim.presets!) {
      const defaults = defaultValues(params);
      for (const [key, value] of Object.entries(preset.values)) {
        const def = params.find((q) => q.key === key);
        expect(def, `${preset.id}: ${key}`).toBeTruthy();
        expect(sanitize(def!, value), `${preset.id}: ${key}`).toBe(value);
        // Nur Werte, deren Regler in diesem Beispiel sichtbar ist
        const visible = (def as { visibleIf?: (v: Record<string, unknown>) => boolean }).visibleIf;
        expect(visible ? visible({ ...defaults, ...preset.values }) : true, `${preset.id}: ${key} sichtbar`).toBe(true);
      }
    }
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
  });
  it('das Beispiel „unsortiert“ liefert wirklich ein falsches Ergebnis, „x ganz vorn“ ist für Linear Search günstiger', () => {
    const val = (id: string) => sim.presets!.find((q) => q.id === id)!.values as Record<string, number | boolean>;
    const u = val('unsorted');
    const list = makeList(false, u.n as number, u.sd as number);
    expect(runBinary(list, targetFor(list, u.tp as number, false)).wrong).toBe(true);
    const f = val('first');
    const s = makeList(true, f.n as number, f.sd as number);
    expect(runLinear(s, s[0]!).comparisons).toBeLessThan(runBinary(s, s[0]!).comparisons);
  });
  it('Texte haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const [k, de] of Object.entries(STRINGS.de)) expect(marks(STRINGS.en[k as keyof typeof STRINGS.en]), k).toEqual(marks(de));
  });
  it('jedes Bild steht in docs/BILDER.md und in der Wunschliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const [key, file] of Object.entries(IMAGES)) {
      expect(doc).toContain(`| \`${key}\` | \`src/assets/sims/suchen/${file}\``);
      expect(wish).toContain(`\`${file}\``);
    }
    expect(existsSync('src/simulations/informatik/suchen/thumb.svg')).toBe(true);
  });
});
