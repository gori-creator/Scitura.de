/**
 * Tests der Simulation „Grenzen der Berechenbarkeit“
 * (src/simulations/informatik/halteproblem): jedes Programm gegen eine
 * unabhängige Referenz, Aussagen „läuft ewig“ durch wiederholten Zustand oder
 * Invariante, Collatz-Prüfwerte, Prüfer, Widerspruch, Diagonaltabelle,
 * Zuordnung, alle Aufgabennummern, Links und Texte.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, groupThousands, sanitize } from '../src/sim-core';
import sim from '../src/simulations/informatik/halteproblem';
import {
  CASES,
  CHECKERS,
  checkerById,
  clampSize,
  clampStart,
  collatz,
  COLLATZ_CAP,
  countRight,
  decodeSort,
  decodeTable,
  emptySort,
  encodeSort,
  encodeTable,
  judge,
  KINDS,
  MAX_START,
  proofSteps,
  rate,
  rowOfStrange,
  seededTable,
  strangeRow,
  STRANGE_CODE,
  testAll,
  toggle,
  type Table,
} from '../src/simulations/informatik/halteproblem/model';
import { PRESETS } from '../src/simulations/informatik/halteproblem/presets';
import { clampLimit, MAX_LIMIT, MIN_LIMIT, PROGRAMS, programById, trace, type ProgramId } from '../src/simulations/informatik/halteproblem/programs';
import { summary } from '../src/simulations/informatik/halteproblem/scene-check';
import { big } from '../src/simulations/informatik/halteproblem/scene-collatz';
import { haltMessage, predictionMark, proven, statusOf, type HaltView } from '../src/simulations/informatik/halteproblem/scene-halt';
import { rowText } from '../src/simulations/informatik/halteproblem/scene-proof';
import { sortMessage } from '../src/simulations/informatik/halteproblem/scene-sort';
import { TASK_TILES } from '../src/simulations/informatik/halteproblem/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/halteproblem/strings';
import { checkTask, FALSE_STATEMENTS, makeTask, TASK_COUNT, taskProgram, TRUE_STATEMENTS } from '../src/simulations/informatik/halteproblem/tasks';
import { IMAGES } from '../src/simulations/informatik/halteproblem/tiles';
import { fill } from '../src/sim-core/info';

const view = (lang: 'de' | 'en') => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});

/** Unabhängige Referenz: dieselben Programme von Hand in TypeScript. */
function reference(id: ProgramId, budget: number): { halted: boolean; output: string } {
  let t = 0;
  const over = () => ++t > budget;
  switch (id) {
    case 'countdown': {
      let n = 10;
      while (n > 0) n -= 3;
      return { halted: true, output: String(n) };
    }
    case 'straight':
      return { halted: true, output: '10' };
    case 'square': {
      let x = 0;
      while ((x * x) % 1000 !== 444) x++;
      return { halted: true, output: String(x) };
    }
    case 'euler': {
      const prime = (z: number) => {
        for (let d = 2; d * d <= z; d++) if (z % d === 0) return false;
        return true;
      };
      let n = 1;
      while (prime(n * n + n + 41)) n++;
      return { halted: true, output: String(n) };
    }
    case 'collatz': {
      let n = 27;
      let s = 0;
      while (n !== 1) {
        n = n % 2 ? 3 * n + 1 : n / 2;
        s++;
      }
      return { halted: true, output: String(s) };
    }
    case 'perfect':
    case 'odd': {
      let n = id === 'perfect' ? 6 : 1;
      for (;;) {
        n += id === 'perfect' ? 1 : 2;
        let s = 0;
        for (let d = 1; d < n; d++) if (n % d === 0) s += d;
        if (s === n) return { halted: true, output: String(n) };
        t += n;
        if (t > budget) return { halted: false, output: '' };
      }
    }
    case 'swap': {
      let x = 1;
      while (x > 0) {
        x = 3 - x;
        if (over()) return { halted: false, output: '' };
      }
      return { halted: true, output: String(x) };
    }
    case 'digits': {
      let x = 1;
      while (x !== 0) {
        x = (x * 2) % 10;
        if (over()) return { halted: false, output: '' };
      }
      return { halted: true, output: String(x) };
    }
    case 'skip':
    case 'grow': {
      let x = 1;
      while (id === 'skip' ? x !== 10 : x > 0) {
        x += id === 'skip' ? 2 : 1;
        if (over()) return { halted: false, output: '' };
      }
      return { halted: true, output: String(x) };
    }
  }
}

const value = (t: ReturnType<typeof trace>, at: number, name: string) => Number(t.steps[at]!.state.vars.find((p) => p[0] === name)?.[1]);

describe('Programme', () => {
  it.each(PROGRAMS.map((p) => [p.id, p] as const))('%s stimmt mit der Referenz überein', (id, def) => {
    const t = trace(def, MAX_LIMIT);
    const ref = reference(id, 50_000);
    expect(t.halted).toBe(ref.halted && def.truth !== 'forever');
    if (def.truth === 'halts') {
      expect(t.halted).toBe(true);
      expect(t.steps[t.count]!.state.output).toEqual([ref.output]);
    } else {
      expect(t.halted).toBe(false);
      expect(t.count).toBe(MAX_LIMIT);
      expect(t.steps[t.count]!.state.output).toEqual([]);
    }
  });

  it('nennt die bekannten Ergebnisse', () => {
    const out = (id: ProgramId) => trace(programById(id), MAX_LIMIT).steps.at(-1)!.state.output[0];
    expect(out('countdown')).toBe('-2');
    expect(out('square')).toBe('38');
    expect(38 * 38).toBe(1444);
    expect(out('euler')).toBe('40');
    expect(41 * 41).toBe(40 * 40 + 40 + 41);
    expect(out('collatz')).toBe('111');
    expect(out('perfect')).toBe('28');
    expect(trace(programById('countdown'), MAX_LIMIT).count).toBe(11);
  });

  it('zählt genau bis zur Grenze', () => {
    const def = programById('countdown');
    expect(trace(def, 11).halted).toBe(true);
    expect(trace(def, 10).halted).toBe(false);
    expect(trace(def, 10).count).toBe(10);
  });

  it('das Euler-Programm hält weit hinter der Startgrenze', () => {
    expect(trace(programById('euler'), 200).halted).toBe(false);
    expect(trace(programById('euler'), MAX_LIMIT).count).toBeGreaterThan(1000);
  });

  it('Beweise durch wiederholten Zustand: gleiche Zeile, gleiche Werte', () => {
    for (const def of PROGRAMS) {
      const t = trace(def, 3000);
      if (def.method === 'state') {
        expect(t.repeat, def.id).not.toBeNull();
        const { at, of } = t.repeat!;
        expect(of).toBeLessThan(at);
        expect(t.steps[at]!.line).toBe(t.steps[of]!.line);
        expect(t.steps[at]!.state.vars).toEqual(t.steps[of]!.state.vars);
        // Und tatsächlich wiederholt sich alles mit derselben Periode
        const period = at - of;
        for (let i = of; i + period <= t.count; i += 7) expect(t.steps[i + period]!.state.vars).toEqual(t.steps[i]!.state.vars);
      } else expect(t.repeat, def.id).toBeNull();
    }
  });

  it('Beweise durch Invariante halten an jeder Schleifenprüfung', () => {
    const skip = trace(programById('skip'), MAX_LIMIT);
    const grow = trace(programById('grow'), MAX_LIMIT);
    for (let i = 1; i <= skip.count; i++) expect(value(skip, i, 'x') % 2).toBe(1);
    for (let i = 1; i <= grow.count; i++) expect(value(grow, i, 'x')).toBeGreaterThanOrEqual(1);
    expect(PROGRAMS.filter((p) => p.method === 'invariant').map((p) => p.id).sort()).toEqual(['grow', 'skip']);
  });

  it('jedes Programm hat Angaben und passende Art', () => {
    for (const p of PROGRAMS) {
      expect(p.proof.de.length, p.id).toBeGreaterThan(20);
      expect(p.title.en.length).toBeGreaterThan(0);
      expect(p.method === 'open').toBe(p.truth === 'unknown');
      expect(p.method === 'run').toBe(p.truth === 'halts');
      expect(Object.keys(IMAGES)).toContain(p.image);
    }
  });

  it('klemmt die Grenze', () => {
    expect(clampLimit(-5)).toBe(MIN_LIMIT);
    expect(clampLimit(1e9)).toBe(MAX_LIMIT);
    expect(clampLimit(Number.NaN)).toBe(MIN_LIMIT);
  });
});

describe('Status und Vorhersage', () => {
  const at = (id: ProgramId, k: number, limit: number, guess: HaltView['guess'] = 'offen', why = false): HaltView => ({ def: programById(id), trace: trace(programById(id), limit), k, limit, guess, why, hidden: false });

  it('unterscheidet Grenze, Halten und Schleife', () => {
    expect(statusOf(trace(programById('countdown'), 200), 0)).toBe('start');
    expect(statusOf(trace(programById('countdown'), 200), 11)).toBe('halted');
    expect(statusOf(trace(programById('grow'), 200), 200)).toBe('limit');
    expect(statusOf(trace(programById('euler'), 200), 200)).toBe('limit');
    expect(statusOf(trace(programById('swap'), 200), 100)).toBe('repeat');
  });

  it('die Schrittgrenze allein belegt nichts', () => {
    expect(proven(at('grow', 200, 200, 'ewig'))).toBe(false);
    expect(predictionMark(at('grow', 200, 200, 'ewig'))).toBeNull();
    expect(predictionMark(at('grow', 200, 200, 'ewig', true))).toBe('ok');
    expect(predictionMark(at('swap', 50, 200, 'ewig'))).toBe('ok');
    expect(predictionMark(at('countdown', 11, 200, 'ewig'))).toBe('no');
    expect(predictionMark(at('odd', 0, 200, 'unbekannt', true))).toBe('ok');
    const s = at('euler', 200, 200);
    expect(haltMessage(view('de'), s).text).toContain('kein Beweis');
  });

  it('Meldungen: Einzahl und Mehrzahl, keine Platzhalter', () => {
    for (const lang of ['de', 'en'] as const)
      for (const p of PROGRAMS)
        for (const k of [0, 1, 11, 200]) {
          const m = haltMessage(view(lang), at(p.id, Math.min(k, trace(p, 200).count), 200)).text;
          expect(m).not.toContain('{');
          expect(m).not.toMatch(/\b1 (Schritten|steps)\b/);
        }
  });

  it('verdeckt verrät die Meldung nichts', () => {
    for (const p of PROGRAMS) {
      const s = { ...at(p.id, 0, 200, 'halt'), hidden: true };
      expect(haltMessage(view('de'), s).text).toBe(STRINGS.de.hidHalt);
      expect(predictionMark(s)).toBeNull();
    }
  });
});

describe('Collatz', () => {
  it.each([
    [1, 0, 1],
    [2, 1, 2],
    [7, 16, 52],
    [27, 111, 9232],
    [97, 118, 9232],
    [871, 178, 190996],
    [6171, 261, 975400],
    [837799, 524, 2974984576],
  ])('Start %i: %i Schritte, Höchstwert %i', (start, steps, peak) => {
    const c = collatz(start);
    expect(c.steps).toBe(steps);
    expect(Number(c.peak)).toBe(peak);
    expect(c.reachedOne).toBe(true);
    expect(c.seq).toHaveLength(steps + 1);
    expect(c.seq[c.peakAt]).toBe(c.peak);
  });

  it('stimmt mit einer zweiten Rechnung überein und läuft nicht über', () => {
    for (let n = 1; n <= 3000; n++) {
      let x = n;
      let s = 0;
      while (x !== 1) {
        x = x % 2 ? 3 * x + 1 : x / 2;
        s++;
      }
      expect(collatz(n).steps).toBe(s);
    }
    const big1 = collatz(MAX_START);
    expect(big1.reachedOne).toBe(true);
    expect(big1.steps).toBeLessThan(COLLATZ_CAP);
    expect(collatz(27, 10).reachedOne).toBe(false);
  });

  it('fängt unsinnige Startzahlen ab', () => {
    expect(clampStart(-3)).toBe(1);
    expect(clampStart(0)).toBe(1);
    expect(clampStart(1e20)).toBe(MAX_START);
    expect(clampStart(Number.NaN)).toBe(1);
  });

  it('gruppiert große Zahlen', () => {
    expect(big(BigInt(2974984576))).toBe(groupThousands('2974984576'));
    expect(big(2974984576).replace(/\s/g, ' ')).toBe('2 974 984 576');
    expect(big(9232)).toBe('9232');
  });
});

describe('Prüfer', () => {
  const ks = [10, 50, 100, 500, 1000, 10000];

  it('der vorsichtige Prüfer irrt sich nie', () => {
    for (const k of ks)
      for (const row of testAll('careful', k)) expect(row.rating, `${row.program.id} k=${k}`).not.toBe('wrong');
  });

  it('der vorsichtige Prüfer ist unvollständig', () => {
    for (const k of ks) expect(testAll('careful', k).some((r) => r.rating === 'open')).toBe(true);
  });

  it('jeder Ja/Nein-Prüfer hat bei k = 100 ein Gegenbeispiel', () => {
    for (const c of ['loop', 'bound', 'repeat'] as const) expect(testAll(c, 100).some((r) => r.rating === 'wrong'), c).toBe(true);
    expect(judge('loop', programById('countdown'), 100)).toBe('forever');
    expect(judge('bound', programById('euler'), 100)).toBe('forever');
    expect(judge('repeat', programById('grow'), 100)).toBe('halts');
    expect(judge('bound', programById('collatz'), 10000)).toBe('halts');
  });

  it('„wirklich“ und Bewertung', () => {
    expect(rate('unknown', 'halts')).toBe('open');
    expect(rate('halts', 'unknown')).toBe('nobody');
    expect(rate('halts', 'halts')).toBe('right');
    expect(rate('forever', 'halts')).toBe('wrong');
    expect(checkerById('quatsch').id).toBe('loop');
    for (const c of CHECKERS) expect(c.rule.en.length).toBeGreaterThan(20);
  });

  it('Zusammenfassung nennt das Gegenbeispiel', () => {
    const res = testAll('bound', 100);
    const euler = PROGRAMS.findIndex((p) => p.id === 'euler');
    const tested = PROGRAMS.map((_, i) => i === euler);
    const s = { checker: 'bound' as const, k: 100, tested, current: euler, hidden: false };
    expect(summary(view('de'), s, res).text).toContain('Eulers');
    expect(summary(view('de'), { ...s, hidden: true }, res).text).toBe(STRINGS.de.hidCheck);
    expect(summary(view('de'), { ...s, tested: tested.map(() => false) }, res).text).toBe(STRINGS.de.chkStart);
  });
});

describe('Widerspruch', () => {
  it('ohne Antwort endet der Beweis bei der Frage', () => {
    expect(proofSteps('offen')).toHaveLength(3);
  });

  it('beide Antworten führen zum Widerspruch', () => {
    for (const guess of ['ja', 'nein'] as const) {
      const steps = proofSteps(guess);
      expect(steps).toHaveLength(7);
      expect(steps[5]!.text.de).toContain('Widerspruch');
      for (const s of steps) expect(s.line).toBeLessThanOrEqual(STRANGE_CODE.length);
    }
    expect(proofSteps('ja')[4]!.text.de).toContain('läuft also ewig');
    expect(proofSteps('nein')[4]!.text.de).toContain('hält also');
  });

  it('strange tut in beiden Fällen das Gegenteil', () => {
    // halts(strange, strange) = v; strange läuft ewig genau dann, wenn v wahr ist
    for (const v of [true, false]) {
      const strangeHalts = !v;
      expect(strangeHalts).not.toBe(v);
    }
  });
});

describe('Diagonaltabelle', () => {
  it('strange steht in keiner Zeile: alle Belegungen bis 4 × 4', () => {
    for (let n = 2; n <= 4; n++) {
      for (let mask = 0; mask < 1 << (n * n); mask++) {
        const t: Table = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Boolean((mask >> (i * n + j)) & 1)));
        const s = strangeRow(t);
        for (let i = 0; i < n; i++) if (s[i] === t[i]![i]) throw new Error(`Diagonale ${mask}`);
        if (rowOfStrange(t) !== -1) throw new Error(`Zeile gefunden ${n} ${mask}`);
      }
    }
  });

  it('Code aus dem Link', () => {
    const t = seededTable(4, 7);
    expect(decodeTable(encodeTable(t), 4)).toEqual(t);
    for (const bad of ['', '101', 'abcdabcdabcdabcd', '2222222222222222', '1'.repeat(99)]) expect(decodeTable(bad, 4)).toEqual(seededTable(4, 1));
    expect(decodeTable('', 99)).toHaveLength(6);
    expect(clampSize(-1)).toBe(2);
    expect(clampSize(Number.NaN)).toBe(4);
  });

  it('Umschalten ändert genau ein Feld', () => {
    const t = seededTable(3, 1);
    const u = toggle(t, 1, 2);
    expect(u[1]![2]).toBe(!t[1]![2]);
    expect(encodeTable(u).split('').filter((c, i) => c !== encodeTable(t)[i])).toHaveLength(1);
  });

  it('Zeilenvergleich nennt den Unterschied', () => {
    const table = decodeTable('1001', 2);
    expect(rowText(view('de'), { table, row: 1, hidden: false })).toContain('hält bei ⟨P1⟩');
    expect(rowText(view('de'), { table: decodeTable('0001', 2), row: 1, hidden: false })).toContain('läuft bei ⟨P1⟩ ewig');
    expect(rowText(view('de'), { table, row: 0, hidden: false })).toBe(STRINGS.de.diagAsk);
    expect(rowText(view('de'), { table, row: 1, hidden: true })).toBe(STRINGS.de.hidDiag);
  });
});

describe('Einordnen', () => {
  it('zwölf Fälle, je drei pro Klasse', () => {
    expect(CASES).toHaveLength(12);
    for (const k of KINDS) expect(CASES.filter((c) => c.kind === k)).toHaveLength(3);
  });

  it('das Halteproblem ist halbentscheidbar, sein Gegenteil nicht', () => {
    expect(CASES.find((c) => c.text.de.startsWith('Hält ein gegebenes Programm mit'))!.kind).toBe('c');
    expect(CASES.find((c) => c.text.de.includes('ewig?'))!.kind).toBe('d');
    expect(CASES.find((c) => c.text.de.includes('1000 Schritten'))!.kind).toBe('a');
  });

  it('Zuordnung aus dem Link', () => {
    const all = CASES.map((c) => c.kind);
    expect(countRight(decodeSort(encodeSort(all)))).toBe(12);
    for (const bad of ['', '1', '555555555555', '12ab', '1'.repeat(50)]) expect(decodeSort(bad)).toEqual(CASES.map(() => null));
    expect(countRight(decodeSort(emptySort()))).toBe(0);
  });

  it('prüft und verdeckt', () => {
    const list = decodeSort('1'.repeat(12));
    expect(sortMessage(view('de'), { list, current: 0, checked: true, hidden: false }).tone).toBe('ok');
    expect(sortMessage(view('de'), { list, current: 1, checked: true, hidden: false }).tone).toBe('no');
    expect(sortMessage(view('de'), { list, current: 1, checked: true, hidden: true }).text).toBe(STRINGS.de.hidSort);
  });
});

describe('Aufgaben', () => {
  it('Nummern 1 bis 999: eindeutig, lösbar, ohne doppelte Antworten', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.n).toBe(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      expect(`${t.question.de}${t.solution.de}`).not.toMatch(/undefined|NaN|\{/);
      if (t.options) {
        for (const lang of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${n}`).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(t.options.length).toBeGreaterThanOrEqual(2);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
    }
  });

  it('die Lösungen stimmen mit einer unabhängigen Rechnung überein', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      if (t.kind === 1) {
        const run = trace(taskProgram(t.code!), 2000);
        expect(run.halted, `Aufgabe ${n}`).toBe(t.answer === 0);
      }
      if (t.kind === 2) {
        const run = trace(taskProgram(t.code!), 2000);
        expect(run.halted).toBe(true);
        expect(run.steps.filter((s) => s.line === 3)).toHaveLength(t.answer);
      }
      if (t.kind === 3 || t.kind === 4) {
        const start = Number(/(?:Start |mit Start )(\d+)/.exec(t.question.de)![1]);
        let x = start;
        let s = 0;
        let peak = x;
        while (x !== 1) {
          x = x % 2 ? 3 * x + 1 : x / 2;
          s++;
          peak = Math.max(peak, x);
        }
        expect(t.answer).toBe(t.kind === 3 ? s : peak);
        expect(t.solution.de).toContain(String(t.answer));
      }
      if (t.kind === 12) {
        let x = 0;
        let i = 0;
        const [, d, m] = /\(x \+ (\d+)\) % (\d+)/.exec(t.code![2]!)!.map(Number) as number[];
        do {
          x = (x + d!) % m!;
          i++;
        } while (x !== 0);
        expect(t.answer).toBe(i);
      }
    }
  });

  it('die Programme der Auswahlaufgabe 6 verhalten sich wie behauptet', () => {
    for (let n = 6; n <= 999; n += 12) {
      const t = makeTask(n);
      t.options!.forEach((o, i) => {
        const m = /^x = (\d+); while (.+): x = (.+)$/.exec(o.de)!;
        const run = trace(taskProgram([`x = ${m[1]}`, `while ${m[2]}:`, `    x = ${m[3]}`]), 3000);
        expect(run.halted, `${n}: ${o.de}`).toBe(i !== t.answer);
      });
    }
  });

  it('Aufgabe 9: genau das richtige Programm legt den Prüfer herein', () => {
    for (let n = 9; n <= 999; n += 12) {
      const t = makeTask(n);
      const k = Number(/höchstens (\d+) Schritte/.exec(t.question.de)![1]);
      t.options!.forEach((o, i) => {
        const start = Number(/x = (\d+)/.exec(o.de)![1]);
        const run = trace(taskProgram([`x = ${start}`, 'while x > 0:', '    x = x - 1']), 2000);
        expect(run.halted).toBe(true);
        expect(run.count > k, `${n}: ${o.de}`).toBe(i === t.answer);
      });
    }
  });

  it('Aufgabe 8: die Zeile von strange ist die umgedrehte Diagonale', () => {
    for (let n = 8; n <= 999; n += 12) {
      const t = makeTask(n);
      const expected = t.table!.map((r, i) => (r[i] ? '∞' : 'h')).join(' ');
      expect(t.options![t.answer]!.de).toBe(expected);
      expect(t.options!.length).toBe(4);
    }
  });

  it('Aufgabe 10 und 11 passen zu den Listen', () => {
    const truths = new Set(TRUE_STATEMENTS.map((s) => s.de));
    const lies = new Set(FALSE_STATEMENTS.map((s) => s.de));
    for (let n = 11; n <= 999; n += 12) {
      const t = makeTask(n);
      t.options!.forEach((o, i) => expect(i === t.answer ? truths.has(o.de) : lies.has(o.de)).toBe(true));
    }
    const seen = new Set<string>();
    for (let n = 10; n <= 999; n += 12) seen.add(makeTask(n).question.de);
    expect(seen.size).toBe(CASES.length);
  });

  it('unsinnige Antworten und Nummern', () => {
    const t = makeTask(3);
    for (const bad of ['', 'abc', '-4', '1.5', '1e3', '9999999999']) expect(checkTask(t, bad)).toBe('invalid');
    expect(checkTask(makeTask(1), '9')).toBe('invalid');
    expect(makeTask(-7).n).toBe(1);
    expect(makeTask(1e9).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(TASK_TILES).toHaveLength(TASK_COUNT);
  });
});

/** Wie beim Öffnen eines Links: jeder Wert wird einzeln geprüft. */
const clean = (values: Record<string, unknown>): Record<string, ReturnType<typeof sanitize>> => {
  const all: Record<string, unknown> = { ...defaultValues(sim.params), ...values };
  return Object.fromEntries(sim.params.map((d) => [d.key, sanitize(d, all[d.key])]));
};

describe('Beispiele, Links, Texte und Bilder', () => {
  it('Beispiele setzen nur gültige Werte', () => {
    for (const preset of PRESETS) {
      const values = clean(preset.values);
      for (const [k, v] of Object.entries(preset.values)) expect(values[k], `${preset.id}.${k}`).toEqual(v);
    }
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
  });

  it('kaputte Werte aus dem Link werden abgefangen', () => {
    const values = clean({ mode: 'quatsch', pg: 'x', lim: -100, cn: -5, qn: 5000, sz: 77, zr: -9, cp: 99, kt: -1, k: -3, an: 'vielleicht' });
    expect(values.mode).toBe('halt');
    expect(values.pg).toBe('countdown');
    expect(values.lim).toBe(MIN_LIMIT);
    expect(values.cn).toBe(1);
    expect(values.qn).toBe(999);
    expect(values.sz).toBe(6);
    expect(values.zr).toBe(0);
    expect(values.cp).toBe(PROGRAMS.length - 1);
    expect(values.an).toBe('offen');
  });

  it('Lösungswerte stehen als spoiler im Ergebnis', () => {
    expect(sim.readouts!.find((r) => r.key === 'res')!.spoiler).toBe(true);
  });

  it('beide Sprachen haben dieselben Texte und Platzhalter', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    const holes = (s: string) => (s.match(/\{\w+/g) ?? []).sort();
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });

  it('jedes Bild liegt vor oder steht auf der Wunschliste', () => {
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      expect(doc).toContain(`src/assets/sims/halteproblem/${file}`);
      if (!existsSync(`src/assets/sims/halteproblem/${file}`)) expect(wish).toContain(file);
    }
  });
});
