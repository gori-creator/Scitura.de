/**
 * Tests zu „Laufzeit und O-Notation“ (`src/simulations/informatik/laufzeit`):
 * Schrittzahlen (Gegenprobe im Interpreter der Lehrsprache), Wachstum, Zeiten,
 * drei Fälle, obere Schranke, Finden und prüfen, Aufgaben, Beispiele, Texte.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter, sanitize, type ParamDef } from '../src/sim-core';
import { pairs, quickCount } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/laufzeit';
import { big, niceStep, power } from '../src/simulations/informatik/laufzeit/chart';
import { BOUNDS, CLASSES, duel, duration, firstBreak, grow, isBig, largestN, NAME, poly, polyText, racerValue, smallestN0, SPANS, UNIVERSE, type Growth } from '../src/simulations/informatik/laufzeit/growth';
import { JOBS, measure, MEASURES, SIZES } from '../src/simulations/informatik/laufzeit/measure';
import {
  binaryPath,
  casesOf,
  countByRun,
  countOf,
  DOUBLE_OF,
  DOUBLINGS,
  dotsOf,
  insertionByCore,
  insertionCount,
  makePuzzle,
  MAX_BOXES,
  MIN_BOXES,
  permutations,
  PROGRAM,
  programCode,
  PROGRAMS,
  searchList,
  sumOf,
  tries,
  type Doubling,
} from '../src/simulations/informatik/laufzeit/model';
import { PRESETS } from '../src/simulations/informatik/laufzeit/presets';
import { boundMessage, boundSpan, judgeBound, tableOf } from '../src/simulations/informatik/laufzeit/scene-bound';
import { caseMessage, caseState } from '../src/simulations/informatik/laufzeit/scene-cases';
import { countMessage, markedCode } from '../src/simulations/informatik/laufzeit/scene-count';
import { growthMessage, topOf } from '../src/simulations/informatik/laufzeit/scene-growth';
import { factors, timeText } from '../src/simulations/informatik/laufzeit/scene-measure';
import { searchMessage, solved } from '../src/simulations/informatik/laufzeit/scene-search';
import { durationText, reach, secondMessage, wait } from '../src/simulations/informatik/laufzeit/scene-second';
import { STRINGS } from '../src/simulations/informatik/laufzeit/strings';
import { BASIC, checkTask, DEEP, makeTask, TASK_COUNT, WORDS } from '../src/simulations/informatik/laufzeit/tasks';

/** Übersetzer wie in der Simulation. */
const tvOf = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const text = (STRINGS[lang] as Record<string, string>)[key];
    if (text === undefined) throw new Error(`Text fehlt: ${key}`);
    return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
  },
});
const tv = tvOf('de');
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe('Schritte zählen', () => {
  it('Prüfwerte aus dem Steckbrief (n = 8)', () => {
    expect(PROGRAMS.map((p) => PROGRAM[p].count(8))).toEqual([1, 8, 16, 64, 28, 3, 24, 256]);
  });
  it('Die markierten Zeilen laufen im Interpreter genau so oft wie berechnet', () => {
    for (const id of PROGRAMS)
      for (const n of range(1, id === 'auswahl' ? 8 : 16)) {
        const run = countByRun(id, n);
        expect([id, n, run.count]).toEqual([id, n, PROGRAM[id].count(n)]);
        expect(run.output).toHaveLength(1);
      }
  });
  it('Die Programme rechnen, was der Text sagt', () => {
    for (const n of range(1, 16)) {
      const out = (id: 'formel' | 'schleife' | 'zwei' | 'paare' | 'halb') => Number(countByRun(id, n).output[0]);
      const squares = range(1, n).reduce((s, x) => s + x * x, 0);
      expect([out('formel'), out('schleife')]).toEqual([(n * (n + 1)) / 2, (n * (n + 1)) / 2]);
      expect(out('zwei')).toBe((n * (n + 1)) / 2 + squares);
      expect(out('paare')).toBe(pairs(n));
      expect(out('halb')).toBe(PROGRAM.halb.count(n));
    }
    expect(countByRun('auswahl', 5).output).toEqual(['32']);
  });
  it('Punktbild: ein Feld je Ausführung, alle verschieden und im Raster', () => {
    for (const id of PROGRAMS)
      for (const n of range(1, id === 'auswahl' ? 8 : 16)) {
        const d = dotsOf(id, n);
        expect(d.cells).toHaveLength(PROGRAM[id].count(n));
        expect(new Set(d.cells.map((c) => `${c.x},${c.y}`)).size).toBe(d.cells.length);
        expect(d.cells.every((c) => c.x >= 0 && c.x < d.cols && c.y >= 0 && c.y < d.rows)).toBe(true);
      }
  });
  it('Verdopplungstest: Die richtige Antwort passt zu den gezählten Werten', () => {
    const test: Record<Doubling, (a: number, b: number) => boolean> = {
      gleich: (a, b) => a === b,
      eins: (a, b) => b === a + 1,
      doppelt: (a, b) => b === 2 * a,
      mehr: (a, b) => b > 2 * a && b < 3 * a,
      vier: (a, b) => b >= 4 * a && b < 4.7 * a,
      quadrat: (a, b) => b === a * a,
    };
    for (const id of PROGRAMS)
      for (const n of [8, 16]) {
        const [a, b] = [PROGRAM[id].count(n), PROGRAM[id].count(2 * n)];
        expect(test[DOUBLE_OF[PROGRAM[id].growth]](a, b)).toBe(true);
      }
    expect(new Set(Object.values(DOUBLE_OF)).size).toBe(DOUBLINGS.length);
  });
  it('Markierung und Meldungen; Formel und Lösung bleiben vor der Vorhersage verborgen', () => {
    expect(markedCode('zwei', 5, 'zählt').match(/# zählt/g)).toHaveLength(2);
    for (const id of PROGRAMS) {
      const lines = programCode(id, 4).split('\n');
      expect(PROGRAM[id].marks.every((m) => m > 1 && m <= lines.length)).toBe(true);
      const s = { id, n: 8, guess: null, shown: null, hidden: false };
      expect(countMessage(tv, s).text).not.toContain(PROGRAM[id].formula === '1' ? 'konstant' : 'Wachstum');
      for (const guess of DOUBLINGS) expect(countMessage(tv, { ...s, guess }).tone).toBe(guess === DOUBLE_OF[PROGRAM[id].growth] ? 'ok' : 'no');
      expect(countMessage(tv, { ...s, guess: 'vier', hidden: true }).text).toBe(STRINGS.de.hiddenMsg);
    }
  });
});

describe('Zeit messen', () => {
  it('Jede Größe ist doppelt so groß wie die davor; die Rechnungen liefern Werte', () => {
    for (const id of MEASURES) {
      SIZES[id].forEach((n, i, all) => i && expect(n).toBe(2 * all[i - 1]!));
      expect(Number.isFinite(JOBS[id](10))).toBe(true);
    }
    expect(JOBS.schleife(100)).toBe(5050);
    expect(JOBS.paare(10)).toBe(45);
  });
  it('Mit einer künstlichen Uhr: Zeit je Lauf, endet immer', () => {
    // Die Uhr rückt bei jedem Ablesen um 2 ms vor: Eine Messung endet nach zwei Läufen
    let t = 0;
    expect(measure('paare', () => (t += 2))).toEqual([2, 2, 2, 2]);
    // Eine stehende Uhr (grobe Auflösung) darf nicht hängen
    expect(measure('schleife', () => 0)).toEqual([0, 0, 0, 0]);
  });
  it('Faktoren und Einheiten', () => {
    expect(factors([1, 4, 8])).toEqual([null, 4, 2]);
    expect(factors([0, 4])).toEqual([null, null]);
    expect([timeText(tv, 2.5), timeText(tv, 0.5)]).toEqual(['2,50 ms', '500 µs']);
  });
});

describe('Wachstum', () => {
  it('Werte bei n = 8 und Reihenfolge für große n', () => {
    expect(CLASSES.map((c) => grow(c, 8))).toEqual([1, 3, 8, 24, 64, 256]);
    for (const n of [32, 100, 1000]) CLASSES.forEach((c, i) => i && expect(grow(c, n)).toBeGreaterThan(grow(CLASSES[i - 1]!, n)));
  });
  it('Duell: Ab n₀ ist der Sieger immer mindestens gleich gut, direkt davor nicht', () => {
    for (const a of CLASSES)
      for (const b of CLASSES)
        for (const [ka, kb] of [
          [1, 1],
          [100, 1],
          [1, 200],
          [7, 3],
        ] as const) {
          const [A, B] = [
            { c: a, k: ka },
            { c: b, k: kb },
          ];
          const d = duel(A, B);
          if (!d) {
            expect([a, ka]).toEqual([b, kb]);
            continue;
          }
          const [w, l] = d.winner === 'a' ? [A, B] : [B, A];
          const ok = (n: number) => racerValue(w, n) <= racerValue(l, n) * (1 + 1e-9);
          for (const n of [0, 1, 2, 3, 10, 100, 1000]) expect(ok(d.from + n)).toBe(true);
          // Jenseits von 10¹⁵ unterscheiden Kommazahlen n und n − 1 nicht mehr
          if (d.from > 1 && d.from < 1e15) expect(ok(d.from - 1)).toBe(false);
        }
  });
  it('Feste Prüfwerte: 100 · n gegen n² ab 100, n² gegen 2ⁿ ab 4', () => {
    expect(duel({ c: 'n', k: 100 }, { c: 'n2', k: 1 })).toEqual({ winner: 'a', from: 100 });
    expect(duel({ c: '2n', k: 1 }, { c: 'n2', k: 1 })).toEqual({ winner: 'b', from: 4 });
    expect(duel({ c: 'eins', k: 200 }, { c: 'log', k: 1 })!.from / 2 ** 200).toBeCloseTo(1, 6);
    const s = { a: { c: 'n' as Growth, k: 100 }, b: { c: 'n2' as Growth, k: 1 }, span: 200, n: 50, log: false, hidden: false };
    expect(growthMessage(tv, s).text).toContain('Ab n = 100 braucht 100 · n');
    expect(growthMessage(tv, { ...s, b: s.a }).text).toBe(STRINGS.de.gSame);
    // Der Schnittpunkt liegt unter der Oberkante des Diagramms
    expect(topOf(s)).toBeGreaterThan(10000);
    expect(Number.isFinite(topOf({ a: { c: '2n', k: 200 }, b: { c: '2n', k: 1 }, span: 1000 }))).toBe(true);
  });
  it('Zahlen, Potenzen, Schrittweiten', () => {
    expect([big(tv, 999999999), big(tv, 1e9), big(tv, 3.96e16), big(tv, 9.99e12), big(tv, Infinity)]).toEqual(['999\u202f999\u202f999', '10⁹', '4 · 10¹⁶', '10¹³', '∞']);
    expect([power(12), power(-9)]).toEqual(['10¹²', '10⁻⁹']);
    expect([0.3, 1, 1.2, 3, 70].map(niceStep)).toEqual([0.5, 1, 2, 5, 100]);
  });
});

describe('In einer Sekunde', () => {
  it('Prüfwerte bei 10⁹ Schritten', () => {
    expect(CLASSES.map((c) => largestN(c, 1e9))).toEqual([Infinity, Infinity, 1e9, 39620077, 31622, 29]);
    expect(largestN('log', 10)).toBe(1024);
    expect(CLASSES.map((c) => largestN(c, 0.5))).toEqual([0, 0, 0, 0, 0, 0]);
  });
  it('n passt gerade noch, n + 1 nicht mehr', () => {
    for (const c of ['n', 'nlog', 'n2', '2n'] as const)
      for (const steps of [2, 1000, 1e6, 6e10, 3.6e15]) {
        const n = largestN(c, steps);
        expect(grow(c, n)).toBeLessThanOrEqual(steps);
        expect(grow(c, n + 1)).toBeGreaterThan(steps);
      }
  });
  it('Alle einstellbaren Kombinationen enden und liefern sinnvolle Werte, auch über 2⁵³', () => {
    for (const speed of [6, 9, 12])
      for (const factor of [1, 2, 10, 1000])
        for (const span of Object.keys(SPANS) as (keyof typeof SPANS)[]) {
          const steps = 10 ** speed * SPANS[span] * factor;
          for (const c of ['nlog', 'n2', '2n'] as const) {
            const n = largestN(c, steps);
            expect(grow(c, n)).toBeLessThanOrEqual(steps);
            expect(grow(c, n * 1.0001 + 1)).toBeGreaterThan(steps);
          }
        }
  });
  it('1000-mal so schnell: bei 2ⁿ nur etwa 10 mehr, bei n genau 1000-mal so viele', () => {
    for (const speed of [6, 9, 12])
      for (const span of Object.keys(SPANS) as (keyof typeof SPANS)[]) {
        const s = { speed, factor: 1000, span };
        const [a, b] = reach(s, '2n');
        expect([9, 10]).toContain(b - a);
        const [c, d] = reach(s, 'n');
        expect(d).toBe(1000 * c);
      }
    expect(secondMessage(tv, { view: 'groesse', speed: 9, factor: 1000, span: 's', n: 50, hidden: false }).text).toBe('1000-mal so schnell: Bei 2ⁿ wächst n nur um 10, von 29 auf 39.');
  });
  it('Dauer in passender Einheit', () => {
    expect([1e-9, 5e-6, 0.02, 1, 90, 7200, 2 * 86400, 3 * SPANS.jahr].map((x) => durationText(tv, x))).toEqual(['1 ns', '5 µs', '20 ms', '1 s', '1,5 min', '2 h', '2 Tage', '3 Jahre']);
    expect([durationText(tv, 86400), durationText(tv, SPANS.jahr)]).toEqual(['1 Tag', '1 Jahr']);
    expect(durationText(tv, UNIVERSE * 1.5)).toBe(STRINGS.de.uUniverse1);
    expect(durationText(tv, Infinity)).toBe(STRINGS.de.uNever);
    expect(duration(UNIVERSE * 20)).toEqual({ value: 20, unit: 'ewig' });
    expect(durationText(tv, wait({ speed: 9, factor: 1, n: 60 }, '2n')[0])).toBe('37 Jahre');
    expect(durationText(tv, wait({ speed: 9, factor: 1, n: 40 }, '2n')[0])).toBe('18 min');
  });
});

describe('Drei Fälle', () => {
  it('Prüfwerte: Linear Search, Binary Search, Insertion Sort, Quicksort', () => {
    const show = (c: ReturnType<typeof casesOf>) => [c.best, c.mean, c.worst, c.total];
    expect(show(casesOf('linear', 8))).toEqual([1, 4.5, 8, 8]);
    expect(show(casesOf('binaer', 7))).toEqual([1, 17 / 7, 3, 7]);
    expect(show(casesOf('insertion', 5))).toEqual([4, 7.7166666666666668, 10, 120].map((x) => (Number.isInteger(x) ? x : expect.closeTo(x, 9))));
    expect(show(casesOf('quick', 5))).toEqual([6, expect.closeTo(7.4, 9), 10, 120]);
  });
  it('Jeder Balken: Beispiel braucht genau so viele Vergleiche, zusammen alle Eingaben', () => {
    for (const algo of ['linear', 'binaer', 'insertion', 'quick'] as const)
      for (const n of range(2, 16)) {
        const c = casesOf(algo, n);
        expect(c.bars.reduce((s, b) => s + b.inputs, 0)).toBe(c.total);
        for (const b of c.bars) {
          const e = b.example;
          const cmp = algo === 'linear' ? e[0]! + 1 : algo === 'binaer' ? binaryPath(c.n, e[0]!).length : algo === 'insertion' ? insertionByCore(e) : quickCount(e, 'letztes').cmp;
          expect(cmp).toBe(b.cmp);
        }
        if (algo === 'binaer') expect(c.worst).toBe(Math.floor(Math.log2(c.n)) + 1);
        if (algo === 'insertion' || algo === 'quick') expect(c.worst).toBe(pairs(c.n));
      }
  });
  it('Zähler von Insertion Sort stimmt mit dem Kern überein (auch Randfälle)', () => {
    for (const list of [[], [3], [2, 2, 2], [5, 4, 3, 2, 1], [1, 2, 3], ...permutations(5)]) expect(insertionCount(list)).toBe(insertionByCore(list));
    expect(permutations(4)).toHaveLength(24);
  });
  it('Suchliste ist aufsteigend, Auswahl bleibt im erlaubten Bereich, Einzahl stimmt', () => {
    for (const n of range(2, 16)) searchList(n).forEach((x, i, all) => i && expect(x).toBeGreaterThan(all[i - 1]!));
    expect(caseState('linear', 8, 99, false).at).toBe(7);
    expect(caseMessage(tv, caseState('linear', 8, 0, false)).text).toBe('Bester Fall: 1 Vergleich. Das gilt für 1 von 8 Plätzen. n ist in allen Fällen gleich.');
    expect(caseMessage(tv, caseState('insertion', 5, 6, false)).text).toContain('Schlechtester Fall: 10 Vergleiche.');
  });
});

describe('Obere Schranke', () => {
  const f = { a: 3, b: 5, c: 10 };
  it('Prüfwert: 3 · n² + 5 · n + 10 ≤ 4 · n² ab n₀ = 7', () => {
    expect(smallestN0(f, 'n2', 4)).toBe(7);
    expect(smallestN0(f, 'n2', 3)).toBeNull();
    expect(isBig(f, 'nlog')).toBe(false);
    expect([polyText(f), polyText({ a: 1, b: 0, c: 0 }), polyText({ a: 0, b: 1, c: 5 }), polyText({ a: 0, b: 0, c: 0 })]).toEqual(['3 · n² + 5 · n + 10', 'n²', 'n + 5', '0']);
  });
  it('n₀ und erster Verstoß stimmen mit direktem Nachrechnen überein', () => {
    for (const a of [0, 1, 3, 5])
      for (const b of [0, 1, 7, 20])
        for (const c of [0, 10, 100])
          for (const g of BOUNDS)
            for (const k of [1, 2, 4, 9, 30]) {
              const p = { a, b, c };
              const ok = (n: number) => poly(p, n) <= k * grow(g, n) * (1 + 1e-12);
              const n0 = smallestN0(p, g, k);
              if (n0 === null) {
                const at = firstBreak(p, g, k, 1)!;
                expect(ok(at)).toBe(false);
                // Auch weit hinten hält die Schranke nicht
                expect(ok(1e4)).toBe(false);
              } else {
                for (const d of [0, 1, 2, 5, 50, 1000]) expect(ok(n0 + d)).toBe(true);
                if (n0 > 1) expect(ok(n0 - 1)).toBe(false);
                expect(firstBreak(p, g, k, n0)).toBeNull();
                if (n0 > 1) expect(ok(firstBreak(p, g, k, 1)!)).toBe(false);
              }
            }
  });
  it('Die Tabelle zeigt die Stelle, an der die Schranke reißt', () => {
    const p = { a: 1, b: 0, c: 0 };
    const s = { p, g: 'n' as const, c: 20, m: 1, hidden: false };
    expect(tableOf(s)).toEqual([1, 2, 21]);
    expect(tableOf({ ...s, m: 15 })).toEqual([8, 15, 21, 150]);
    expect(tableOf({ ...s, hidden: true })).toEqual([1, 2, 10]);
    expect(tableOf({ p: f, g: 'n2', c: 4, m: 7, hidden: false })).toEqual([4, 7, 14, 70]);
  });
  it('Urteil und Meldung', () => {
    const j = (g: 'n' | 'n2' | '2n', c: number, m: number) => judgeBound({ p: f, g, c, m });
    expect([j('n2', 4, 7), j('n2', 4, 6), j('n2', 3, 60), j('n', 30, 60), j('2n', 9, 1)]).toEqual(['ok', 'later', 'factor', 'never', 'ok']);
    expect(boundMessage(tv, { p: f, g: 'n2', c: 4, m: 7, hidden: false }).text).toBe('Passt: 3 · n² + 5 · n + 10 ≤ 4 · n² für alle n ≥ 7. Also ist f(n) in O(n²).');
    expect(boundMessage(tv, { p: { a: 1, b: 0, c: 0 }, g: 'n', c: 20, m: 1, hidden: false }).text).toContain('Bei n = 21');
    expect(boundSpan({ p: f, g: 'n2', c: 4, m: 7 })).toBeGreaterThan(7);
  });
});

describe('Finden und prüfen', () => {
  it('Kisten: verschieden, Ziel erreichbar oder sicher nicht erreichbar', () => {
    for (const n of range(MIN_BOXES, MAX_BOXES))
      for (const seed of range(1, 99))
        for (const solvable of [true, false]) {
          const p = makePuzzle(n, seed, solvable);
          expect(new Set(p.weights).size).toBe(n);
          expect(Math.min(...p.weights) >= 20 && Math.max(...p.weights) <= 99).toBe(true);
          const all = range(0, 2 ** n - 1).filter((m) => sumOf(p.weights, m) === p.target);
          expect(all.length > 0).toBe(solvable);
          expect(tries(p)).toEqual(solvable ? { count: all[0]! + 1, found: all[0] } : { count: 2 ** n, found: null });
          // Leere Auswahl und alle Kisten sind nie die Lösung
          expect(all.includes(0) || all.includes(2 ** n - 1)).toBe(false);
        }
  });
  it('Summe, Anzahl, Meldungen', () => {
    const p = { weights: [20, 30, 41], target: 61, solvable: true };
    expect([sumOf(p.weights, 5), countOf(5), solved({ puzzle: p, mask: 5 })]).toEqual([61, 2, true]);
    const m = (mask: number) => searchMessage(tv, { puzzle: p, mask, hidden: false }).text;
    expect([m(1), m(3 | 4)]).toEqual(['20 kg: Es fehlen noch 41 kg.', '91 kg: Das sind 30 kg zu viel.']);
    expect(m(5)).toContain('du addierst nur 2 Zahlen');
    const none = makePuzzle(4, 1, false);
    expect(searchMessage(tv, { puzzle: none, mask: 15, hidden: false }).text).toContain('Alle 16 Auswahlen');
    expect(searchMessage(tv, { puzzle: none, mask: 15, hidden: true }).text).not.toContain('Alle 16');
  });
});

describe('Aufgaben', () => {
  const all = range(1, TASK_COUNT * 30).map(makeTask);
  it('Zwölf Arten, zwei Niveaus, reproduzierbar, Antworten eindeutig', () => {
    expect([TASK_COUNT, BASIC]).toEqual([12, 6]);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(Number.isInteger(t.answer) && t.answer >= 0).toBe(true);
      for (const x of [t.question, t.solution]) expect(x.de.length > 5 && x.en.length > 5).toBe(true);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        expect(t.options.map((_, i) => checkTask(t, String(i + 1))).filter((v) => v === 'ok')).toHaveLength(1);
      } else {
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        expect(t.solution.de.replace(/[\u202f.]/g, '')).toContain(String(t.answer));
      }
    }
  });
  it('Programme in Aufgaben: gezählte Zahl stimmt mit dem Interpreter überein', () => {
    for (const t of all.filter((x) => x.kind === 1)) {
      const lines = t.code!.split('\n');
      const n = Number(lines[0]!.slice(4));
      const id = PROGRAMS.find((p) => PROGRAM[p].body.join() === lines.slice(1).join())!;
      expect(countByRun(id, n).count).toBe(t.answer);
    }
  });
  it('Schnittpunkt, Hochrechnen, schnellerer Rechner', () => {
    for (const t of all.filter((x) => x.kind === 10)) {
      const [, k, m] = /braucht (\d+) · n Schritte, Verfahren B braucht (?:(\d+) · )?n²/.exec(t.question.de)!;
      expect(Number(k) * t.answer).toBe(Number(m ?? 1) * t.answer ** 2);
    }
    for (const t of all.filter((x) => x.kind === 11)) expect(t.answer).toBeGreaterThan(1);
  });
  it('Eingaben: Tausenderzeichen erlaubt, Unsinn nicht', () => {
    const t = { ...makeTask(5), answer: 1200 };
    expect(['1200', ' 1 200 ', '1.200', '1,200', '1\u202f200'].map((s) => checkTask(t, s))).toEqual(Array(5).fill('ok'));
    expect(['', 'abc', '1.2', '-5', '12,00'].map((s) => checkTask(t, s))).toEqual(Array(5).fill('invalid'));
    expect(checkTask(makeTask(3), '9')).toBe('invalid');
  });
  it('Wissensfragen: richtige Antwort zuerst, vier je Niveau', () => {
    expect([WORDS.length, DEEP.length]).toEqual([4, 4]);
    for (const f of [...WORDS, ...DEEP]) expect(new Set(f.items.map((i) => i.de)).size).toBe(3);
  });
});

describe('Beispiele, Regler und Texte', () => {
  const defs = sim.params as readonly ParamDef[];
  it('Alle Voreinstellungen sind gültig, jede Ansicht ist dabei', () => {
    const modes = (defs.find((d) => d.key === 'mode') as unknown as { options: { value: string }[] }).options.map((o) => o.value);
    expect(modes).toHaveLength(8);
    expect(new Set(PRESETS.map((p) => p.values.mode))).toEqual(new Set(modes));
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const p of PRESETS)
      for (const [k, v] of Object.entries(p.values)) {
        const def = defs.find((d) => d.key === k);
        expect(def, `${p.id}: ${k}`).toBeDefined();
        expect(sanitize(def!, v), `${p.id}: ${k}`).toEqual(v);
      }
  });
  it('Voreinstellungen zeigen, was ihr Name sagt', () => {
    const val = (id: string) => PRESETS.find((p) => p.id === id)!.values as unknown as Record<string, number>;
    const ok = val('bound-ok');
    expect(judgeBound({ p: { a: ok.oa!, b: ok.ob!, c: ok.oc! }, g: 'n2', c: ok.of!, m: ok.om! })).toBe('ok');
    const no = val('bound-no');
    expect(judgeBound({ p: { a: no.oa!, b: no.ob!, c: no.oc! }, g: 'n', c: no.of!, m: no.om! })).toBe('never');
    expect(makePuzzle(6, 2, false).solvable).toBe(false);
  });
  it('Texte: beide Sprachen vollständig, gleiche Platzhalter, alle benutzten Schlüssel da', () => {
    const [de, en] = [STRINGS.de, STRINGS.en] as [Record<string, string>, Record<string, string>];
    expect(Object.keys(en)).toEqual(Object.keys(de));
    const holes = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();
    for (const k of Object.keys(de)) expect(holes(en[k]!), k).toEqual(holes(de[k]!));
    const dir = 'src/simulations/informatik/laufzeit';
    const code = readdirSync(dir)
      .filter((x) => x.endsWith('.ts') && x !== 'strings.ts')
      .map((x) => readFileSync(`${dir}/${x}`, 'utf8'))
      .join('\n');
    for (const m of code.matchAll(/\btr\('(\w+)'/g)) expect(de[m[1]!], m[1]).toBeDefined();
    for (const c of CLASSES) expect(NAME[c].de && NAME[c].en && de[`cWhy_${c}`]).toBeTruthy();
    for (const p of PROGRAMS) expect(de[`cDots_${p}`] && de[`cStory_${p}`]).toBeTruthy();
  });
  it('Meldungen in beiden Sprachen ohne offene Platzhalter', () => {
    for (const lang of ['de', 'en'] as const) {
      const t = tvOf(lang);
      const texts = [
        ...PROGRAMS.flatMap((id) => [null, ...DOUBLINGS].map((guess) => countMessage(t, { id, n: 4, guess, shown: null, hidden: false }).text)),
        ...(['groesse', 'dauer'] as const).flatMap((view) => [1, 1000].map((factor) => secondMessage(t, { view, speed: 9, factor, span: 'h', n: 100, hidden: false }).text)),
        ...(['linear', 'binaer', 'insertion', 'quick'] as const).flatMap((a) => [0, 1, 9].map((at) => caseMessage(t, caseState(a, 6, at, false)).text)),
        ...BOUNDS.flatMap((g) => [1, 4].map((c) => boundMessage(t, { p: { a: 3, b: 5, c: 10 }, g, c, m: 2, hidden: false }).text)),
      ];
      for (const x of texts) expect(x).not.toMatch(/[{}]|undefined|NaN/);
    }
  });
});
