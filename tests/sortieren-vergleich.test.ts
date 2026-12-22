/**
 * Tests zum Vergleich aller fünf Verfahren in „Sortierverfahren im Vergleich“:
 * gemeinsamer Lauf, schnelles Zählen, Tabelle der Eigenschaften, Alltagsfälle
 * und die Aufgaben 13 bis 18. Prüfwerte stehen im Steckbrief.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ANY_STABLE,
  anyCost,
  anyCounterNames,
  bestQuick,
  FIVE,
  INPUT_KINDS,
  makeInput,
  mergeBounds,
  pairs,
  runAny,
  runSort,
  totalTicks,
  workOf,
  type AnyAlgo,
  type FiveAlgo,
  type PivotRule,
} from '../src/simulations/informatik/sortieren/model';
import { CASES, caseWork } from '../src/simulations/informatik/sortieren/cases';
import { CELLS, CHOICES, cellIndex, isFive, isProp, measured, PROPS, solveCell, solvedCells, TABLE, WHY } from '../src/simulations/informatik/sortieren/props';
import { makeTask, TASK_COUNT } from '../src/simulations/informatik/sortieren/tasks';
import { makeRacer, raceLength, seekRace } from '../src/simulations/informatik/sortieren/scene-race';

const SIX: AnyAlgo[] = ['bubble', ...FIVE];
const RULES: PivotRule[] = ['letztes', 'mitte', 'zufall'];
const byValue = (a: readonly number[]) => [...a].sort((x, y) => x - y);
const tasks = (kind: number, rounds = 12) => Array.from({ length: rounds }, (_, r) => makeTask(kind + r * TASK_COUNT));

describe('gemeinsamer Lauf (runAny)', () => {
  it('jeder Schritt ist eine Umordnung der Eingabe, am Ende ist alles sortiert und fertig', () => {
    for (const algo of SIX) {
      for (const kind of INPUT_KINDS) {
        for (const n of [0, 1, 2, 3, 7, 16, 32]) {
          const input = makeInput(kind, n, 3);
          const run = runAny(algo, input);
          expect(run.result).toEqual(byValue(input));
          const last = run.steps[run.steps.length - 1]!;
          expect(last.state.roles.every((x) => x === 'done')).toBe(true);
          if (algo === 'merge' || algo === 'quick') {
            for (const s of run.steps) expect([...s.state.ids].sort((a, b) => a - b)).toEqual(input.map((_, i) => i));
          }
        }
      }
    }
  });

  it('Zähler steigen je Schritt höchstens um einen Vergleich und eine Bewegung und enden beim schnellen Zählen', () => {
    for (const algo of SIX) {
      const [, move] = anyCounterNames(algo);
      for (const kind of INPUT_KINDS) {
        const input = makeInput(kind, 13, 5);
        for (const rule of algo === 'quick' ? RULES : RULES.slice(0, 1)) {
          const run = runAny(algo, input, rule, 5);
          run.steps.reduce((a, b) => {
            const dc = b.counters.comparisons! - a.counters.comparisons!;
            const dm = b.counters[move]! - a.counters[move]!;
            expect(dc === 0 || dc === 1).toBe(true);
            expect(dm === 0 || dm === 1).toBe(true);
            return b;
          });
          const w = workOf(algo, input, rule, 5);
          expect([run.counters.comparisons, run.counters[move]]).toEqual([w.cmp, w.mov]);
          expect(totalTicks(run)).toBe(w.cmp + w.mov);
        }
      }
    }
  });

  it('schnelles Zählen der einfachen Verfahren stimmt mit runSort überein', () => {
    for (const algo of ['bubble', 'bubblestop', 'selection', 'insertion'] as const) {
      for (const kind of INPUT_KINDS) {
        for (let n = 0; n <= 32; n++) {
          const input = makeInput(kind, n, n + 1);
          const c = runSort(algo, input).counters;
          expect(workOf(algo, input)).toEqual({ cmp: c.comparisons, mov: c.swaps ?? c.shifts });
        }
      }
    }
  });

  it('Prüfwerte von Hand: Merge Sort 24 Ablagen bei 8 Werten, Quicksort auf 1 … 5 und auf 2, 1, 3', () => {
    expect(workOf('merge', makeInput('random', 8, 1)).mov).toBe(24);
    expect(mergeBounds(8).max).toBe(17);
    expect(workOf('quick', [1, 2, 3, 4, 5])).toEqual({ cmp: 10, mov: 0 });
    expect(workOf('quick', [2, 1, 3])).toEqual({ cmp: 3, mov: 1 });
  });

  it('Stabilität: die Tabelle ANY_STABLE stimmt mit vielen Läufen überein', () => {
    for (const algo of SIX) {
      let broken = false;
      for (let seed = 1; seed <= 40; seed++) {
        const run = runAny(algo, makeInput('duplicates', 12, seed));
        run.result.forEach((x, i) => {
          if (i > 0 && x === run.result[i - 1] && run.resultIds[i]! < run.resultIds[i - 1]!) broken = true;
        });
      }
      expect(broken, algo).toBe(!ANY_STABLE[algo]);
    }
  });
});

describe('Wettlauf mit fünf Verfahren', () => {
  const totals = (kind: 'random' | 'sorted' | 'reversed', n: number) => (['bubble', 'selection', 'insertion', 'merge', 'quick'] as const).map((a) => totalTicks(runAny(a, makeInput(kind, n, 1))));

  it('Takte auf 16 Zufallswerten und auf 32 sortierten Werten (Zahlen aus dem Lernmaterial)', () => {
    expect(totals('random', 16)).toEqual([182, 134, 135, 111, 73]);
    expect(totals('sorted', 32)).toEqual([496, 496, 31, 240, 496]);
    expect(workOf('merge', makeInput('sorted', 32))).toEqual({ cmp: 80, mov: 160 });
  });

  it('mit mittlerem Pivot ist Quicksort auf sortierten Daten schneller als Merge Sort', () => {
    const w = workOf('quick', makeInput('sorted', 32), 'mitte');
    expect(w.cmp + w.mov).toBeLessThan(240);
  });

  it('nach dem längsten Lauf stehen alle am Ende; auch kein Läufer ist erlaubt', () => {
    const racers = FIVE.map((a) => makeRacer(a, runAny(a, makeInput('random', 12, 2))));
    seekRace(racers, raceLength(racers));
    expect(racers.every((x) => x.player.atEnd)).toBe(true);
    expect(raceLength([])).toBe(0);
  });
});

describe('Aufwand aller fünf Verfahren', () => {
  const big = (kind: 'random' | 'sorted' | 'reversed') => FIVE.map((a) => anyCost(a, kind, 1000, 'comparisons'));

  it('Vergleiche bei 1000 Werten (Tabelle im Lernmaterial)', () => {
    expect(big('sorted')).toEqual([999, 499500, 999, 5044, 499500]);
    expect(big('random')).toEqual([499035, 499500, 251503, 8707, 10596]);
    expect(big('reversed')).toEqual([499500, 499500, 499500, 4932, 499500]);
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/sortieren.md`, 'utf8').replace(/(\d)[\u202f ,](\d{3})\b/g, '$1$2');
      FIVE.forEach((_, i) => expect(md).toContain(`| ${big('sorted')[i]} | ${big('random')[i]} | ${big('reversed')[i]} |`));
    }
  });

  it('Merge Sort bleibt für alle n und Eingaben in seinen Grenzen, Quicksort zwischen bestem Fall und n(n−1)/2', () => {
    for (let n = 2; n <= 32; n++) {
      for (const kind of ['sorted', 'random', 'reversed'] as const) {
        const m = anyCost('merge', kind, n, 'comparisons');
        expect(m).toBeGreaterThanOrEqual(mergeBounds(n).min);
        expect(m).toBeLessThanOrEqual(mergeBounds(n).max);
        const q = anyCost('quick', kind, n, 'comparisons');
        expect(q).toBeGreaterThanOrEqual(bestQuick(n));
        expect(q).toBeLessThanOrEqual(pairs(n));
      }
    }
  });
});

describe('Eigenschaften im Vergleich', () => {
  // Faktor der Vergleiche beim Verdoppeln: n ≈ 2, n · log n etwas darüber, n² ≈ 4
  const growth = (algo: FiveAlgo, prop: 'best' | 'avg' | 'worst'): number => {
    const q = measured(algo, prop, 1024)! / measured(algo, prop, 512)!;
    return q < 2.05 ? 0 : q < 3 ? 1 : 2;
  };

  it('die Wachstumsklassen der Tabelle stimmen mit gezählten Vergleichen überein', () => {
    for (const a of FIVE) for (const p of ['best', 'avg', 'worst'] as const) expect(growth(a, p), `${a} ${p}`).toBe(TABLE[a][p]);
  });

  it('Stabilität in der Tabelle = gemessene Stabilität; Speicher: nur Merge Sort legt in eine zweite Liste ab', () => {
    for (const a of FIVE) {
      expect(TABLE[a].stable === 0).toBe(ANY_STABLE[a]);
      expect(TABLE[a].memory === 2).toBe(anyCounterNames(a)[1] === 'placed');
      expect(measured(a, 'stable', 16)).toBeNull();
      expect(measured(a, 'memory', 16)).toBeNull();
    }
  });

  it('gemessene Werte: günstig ≤ Mittel ≤ ungünstig', () => {
    for (const a of FIVE) {
      const [b, m, w] = (['best', 'avg', 'worst'] as const).map((p) => measured(a, p, 16)!) as [number, number, number];
      expect(b).toBeLessThanOrEqual(m);
      expect(m).toBeLessThanOrEqual(w);
    }
  });

  it('Texte in beiden Sprachen, jeder Eintrag ist eine gültige Auswahl', () => {
    for (const a of FIVE) {
      for (const p of PROPS) {
        expect(CHOICES[p][TABLE[a][p]]).toBeDefined();
        expect(WHY[a][p].de.length).toBeGreaterThan(20);
        expect(WHY[a][p].en.length).toBeGreaterThan(20);
      }
    }
  });

  it('Stand der Tabelle: 25 Ziffern, kaputte Links werden aufgefangen', () => {
    expect(CELLS).toBe(25);
    expect(new Set(FIVE.flatMap((a) => PROPS.map((p) => cellIndex(a, p)))).size).toBe(25);
    let raw = '';
    for (const a of FIVE) for (const p of PROPS) raw = solveCell(raw, a, p);
    expect(raw).toBe('1'.repeat(25));
    expect(solvedCells('x1').slice(0, 3)).toEqual([false, true, false]);
    expect(solvedCells('1'.repeat(80))).toHaveLength(25);
    expect(solveCell('zz', 'bubblestop', 'avg')).toBe('01' + '0'.repeat(23));
    expect(isFive('bubble')).toBe(false);
    expect(isProp('x')).toBe(false);
  });
});

describe('Alltagsfälle', () => {
  it('acht Fälle, je genau ein Verfahren passt gut, jedes der fünf ist mindestens einmal das beste', () => {
    expect(CASES).toHaveLength(8);
    const best = CASES.map((c) => FIVE.filter((a) => c.verdict[a][0] === 2));
    for (const b of best) expect(b).toHaveLength(1);
    expect(new Set(best.flat())).toEqual(new Set(FIVE));
  });

  const work = (id: string) =>
    FIVE.map((a) =>
      caseWork(
        CASES.find((c) => c.id === id)!,
        a,
      ),
    );
  const least = (id: string, key: 'cmp' | 'mov', among: readonly FiveAlgo[] = FIVE) => among.reduce((a, b) => (work(id)[FIVE.indexOf(b)]![key] < work(id)[FIVE.indexOf(a)]![key] ? b : a));

  it('die gezählten Zahlen tragen die Urteile', () => {
    expect(least('bestenliste', 'cmp')).toBe('insertion');
    expect(least('messwerte', 'cmp', ['bubblestop', 'selection', 'insertion', 'quick'])).toBe('quick');
    expect(
      least(
        'laden',
        'cmp',
        FIVE.filter((a) => ANY_STABLE[a]),
      ),
    ).toBe('merge');
    expect(least('kisten', 'mov')).toBe('selection');
    expect(work('kisten').map((w) => w.mov)).toEqual([35, 9, 35, 44, 13]);
    expect(least('notruf', 'cmp')).toBe('merge');
    expect(least('umfrage', 'cmp')).toBe('merge');
  });

  it('feste Zahlen in den Texten: 8977 ist die Obergrenze von Merge Sort bei 1000 Werten, die Bestenliste ist fast sortiert', () => {
    expect(mergeBounds(1000).max).toBe(8977);
    const list = CASES.find((c) => c.id === 'bestenliste')!.input();
    expect(list).toHaveLength(500);
    expect(byValue(list)).toEqual(Array.from({ length: 500 }, (_, i) => i + 1));
    expect(byValue(list.slice(0, 499))).toEqual(list.slice(0, 499));
    expect(new Set(CASES.find((c) => c.id === 'umfrage')!.input())).toEqual(new Set([1, 2, 3, 4, 5, 6]));
    expect(new Set(CASES.find((c) => c.id === 'laden')!.input()).size).toBe(5);
    expect(CASES.find((c) => c.id === 'kisten')!.input()).toHaveLength(12);
    expect(CASES.find((c) => c.id === 'karten')!.input()).toHaveLength(10);
  });

  it('Begründungen: beide Sprachen haben dieselben Platzhalter', () => {
    const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const c of CASES) for (const a of FIVE) expect(holes(c.verdict[a][1].en), `${c.id} ${a}`).toEqual(holes(c.verdict[a][1].de));
  });
});

describe('Aufgaben 13 bis 18', () => {
  const chosen = (t: ReturnType<typeof makeTask>) => t.options![t.answer]!.de;

  it('Art 13: das richtige Verfahren hat als einziges die wenigsten Vergleiche', () => {
    const seen = new Set<string>();
    for (const t of tasks(13, 18)) {
      const names = { 'Selection Sort': 'selection', 'Insertion Sort': 'insertion', 'Merge Sort': 'merge', Quicksort: 'quick' } as const;
      const c = Object.entries(names).map(([name, a]) => [name, runAny(a, t.show).counters.comparisons!] as const);
      const min = Math.min(...c.map((x) => x[1]));
      expect(c.filter((x) => x[1] === min).map((x) => x[0])).toEqual([chosen(t)]);
      seen.add(chosen(t));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('Art 14: genau eine Antwort trifft zu', () => {
    const [a, b, c] = tasks(14, 3) as [ReturnType<typeof makeTask>, ReturnType<typeof makeTask>, ReturnType<typeof makeTask>];
    expect(chosen(a)).toBe('Selection Sort');
    expect(chosen(b)).toBe('Merge Sort');
    expect(chosen(c)).toBe('Selection Sort');
    expect(chosen(tasks(14, 4)[3]!)).toBe('Quicksort');
    // „gleich viele Vergleiche für jede Eingabe“ gilt bei keinem der Ablenker
    for (const algo of ['bubblestop', 'insertion', 'quick'] as const) {
      const counts = new Set(Array.from({ length: 10 }, (_, s) => workOf(algo, makeInput('random', 8, s + 1)).cmp));
      expect(counts.size, algo).toBeGreaterThan(1);
    }
  });

  it('Art 15: Faktor zwischen den genannten Zahlen passt zur Wachstumsklasse', () => {
    for (const t of tasks(15)) {
      const [n1, c1, n2, c2] = [...t.question.de.matchAll(/\d+/g)].map((m) => Number(m[0])) as [number, number, number, number];
      expect(n2).toBe(2 * n1);
      const q = c2 / c1;
      expect(t.answer).toBe(q < 2.05 ? 0 : q < 3 ? 1 : 2);
    }
  });

  it('Art 16 und 17: Zahlen stimmen mit den Grenzen und dem gezählten Lauf überein', () => {
    for (const t of tasks(16)) {
      const n = Number(/sortiert (\d+) Werte/.exec(t.question.de)![1]);
      const k = Math.log2(n);
      expect(t.answer).toBe(n * k - (n - 1));
      expect(t.answer).toBe(mergeBounds(n).max);
    }
    for (const t of tasks(17)) {
      const n = Number(/mit (\d+) verschiedenen/.exec(t.question.de)![1]);
      expect(t.answer).toBe((n * (n - 1)) / 2);
    }
  });

  it('Art 18: die richtige Antwort ist das passende Verfahren, Ablenker passen nicht gleich gut; alle Fälle kommen vor', () => {
    const seen = new Set<string>();
    for (const t of tasks(18, 8)) {
      const c = CASES.find((x) => t.question.de.startsWith(x.title.de))!;
      seen.add(c.id);
      expect(t.options).toHaveLength(4);
      const best = FIVE.find((a) => c.verdict[a][0] === 2)!;
      expect(chosen(t)).toBe(runNames[best]);
    }
    expect(seen.size).toBe(8);
  });
  const runNames: Record<FiveAlgo, string> = { bubblestop: 'Bubble Sort mit Abbruch', selection: 'Selection Sort', insertion: 'Insertion Sort', merge: 'Merge Sort', quick: 'Quicksort' };
});
