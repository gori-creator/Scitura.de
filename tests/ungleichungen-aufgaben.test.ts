/**
 * Unabhängige Nachrechnung: Jede Lösung wird aus den Zahlen des Fragetextes mit
 * einem eigenen kleinen Rechner bestimmt und mit der Aufgabe verglichen.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, asFraction, boundaryProbes, checkTask, order, reverses, SCENARIOS, scenarioAnswer, solve, type Op } from '../src/simulations/mathematik/ungleichungen/model';
import { PARAMS } from '../src/simulations/mathematik/ungleichungen/params';
import { PRESETS } from '../src/simulations/mathematik/ungleichungen/presets';
import { BASIC_TYPES, makeQuiz, MAX_TASK, TASK_TYPES } from '../src/simulations/mathematik/ungleichungen/tasks';

const value = (s: string) => Number(s.replace(/−/g, '-').replace(',', '.'));
const rel = (l: number, sign: string, r: number): boolean => (sign === '<' ? l < r : sign === '>' ? l > r : sign === '≤' ? l <= r : l >= r);

/** Term wie „−2x + 5“, „x“, „3“ an der Stelle x auswerten. */
function term(text: string, x: number): number {
  const parts = text.replace(/−/g, '-').replace(/,/g, '.').replace(/\s/g, '').match(/[+-]?[^+-]+/g)!;
  return parts.reduce((sum, part) => {
    if (!part.endsWith('x')) return sum + Number(part);
    const k = part.slice(0, -1);
    return sum + (k === '' || k === '+' ? 1 : k === '-' ? -1 : Number(k)) * x;
  }, 0);
}
const truth = (ineq: string, x: number): boolean => {
  const [, l, sign, r] = /^(.*?) (<|>|≤|≥) (.*)$/.exec(ineq)!;
  return rel(term(l!, x), sign!, term(r!, x));
};
/** Lösungen auf einem feinen Raster: „all“, „none“ oder Grenze mit Richtung. */
function scan(ineq: string): { count: number; total: number; sample: number[] } {
  const sample: number[] = [];
  for (let i = -400; i <= 400; i++) if (truth(ineq, i / 4)) sample.push(i / 4);
  return { count: sample.length, total: 801, sample };
}

function expected(n: number): number {
  const t = makeQuiz(n);
  const q = t.question.de;
  const choice = (label: string) => t.choices!.findIndex((c) => c.de === label) + 1;
  switch (t.type) {
    case 0: {
      const m = /x = (\S+) eine Lösung von (.+)\?/.exec(q)!;
      return truth(m[2]!, value(m[1]!)) ? 1 : 2;
    }
    case 1: {
      const m = /bei (\S+) ein (gefüllter|offener) Kreis.*nach (links|rechts)/.exec(q)!;
      const sign = m[3] === 'links' ? (m[2] === 'offener' ? '<' : '≤') : m[2] === 'offener' ? '>' : '≥';
      return choice(`x ${sign} ${m[1]}`);
    }
    case 2: {
      const m = /(kleinste|größte) ganze Zahl mit x (<|>|≤|≥) (\S+?)\?/.exec(q)!;
      const hits = [];
      for (let z = -30; z <= 30; z++) if (rel(z, m[2]!, value(m[3]!))) hits.push(z);
      return m[1] === 'kleinste' ? Math.min(...hits) : Math.max(...hits);
    }
    case 3: {
      const m = /erfüllen (\S+) (<|≤) x (<|≤) (\S+)\?/.exec(q)!;
      let count = 0;
      for (let z = -40; z <= 40; z++) if (rel(value(m[1]!), m[2]!, z) && rel(z, m[3]!, value(m[4]!))) count++;
      return count;
    }
    case 4: {
      // genau die Antwort mit negativem Faktor oder Divisor
      const hits = t.choices!.map((c, i) => (/(multiplizieren|teilen)/.test(c.de) && c.de.includes('(−') ? i + 1 : 0)).filter(Boolean);
      expect(hits).toHaveLength(1);
      return hits[0]!;
    }
    case 5: {
      const limit = /(höchstens|mindestens|weniger als|mehr als) (\d+)/.exec(q)!;
      const sign = { höchstens: '≤', mindestens: '≥', 'weniger als': '<', 'mehr als': '>' }[limit[1]!]!;
      return choice(`x ${sign} ${limit[2]}`);
    }
    case 6: {
      const ineq = /Löse (.+)\. Welches/.exec(q)!;
      const { sample } = scan(ineq[1]!);
      const up = truth(ineq[1]!, 1000);
      const boundary = up ? Math.min(...sample) : Math.max(...sample);
      const closed = !truth(ineq[1]!, boundary + (up ? -0.25 : 0.25)) && /[≤≥]/.test(ineq[1]!);
      return up ? (closed ? 4 : 3) : closed ? 2 : 1;
    }
    case 7: {
      const [, l, sign, r] = /Löse (.*?) (<|>|≤|≥) (.*?)\. Mit/.exec(q)!;
      const diff = (x: number) => term(l!, x) - term(r!, x);
      expect(sign).toBeTruthy();
      return -diff(0) / (diff(1) - diff(0)) || 0;
    }
    case 8: {
      const z = [...q.matchAll(/\d+(?:,\d+)?/g)].map((m) => value(m[0]));
      const count = (ok: (x: number) => boolean) => {
        let x = 0;
        while (!ok(x)) x++;
        return x;
      };
      if (q.includes('Fahrrad')) return count((x) => z[0]! + z[1]! * x >= z[2]! - 1e-9);
      if (q.includes('Aufzug')) return count((x) => z[1]! + z[2]! * (x + 1) > z[0]!);
      return count((x) => z[0]! + z[1]! * x > z[2]! + 1e-9);
    }
    case 9: {
      const [money, price, extra] = [...q.matchAll(/(\d+) €/g)].map((m) => Number(m[1]));
      const list = [];
      for (let x = 0; x * price! + extra! <= money!; x++) list.push(x);
      return choice(`{${list.join('; ')}}`);
    }
    case 10: {
      const { count, total } = scan(/erfüllen (.+)\?/.exec(q)![1]!);
      return count === total ? 1 : count === 0 ? 2 : 3;
    }
    default: {
      const m = /Punkt \((\S+) \| (\S+)\).*von y (<|>|≤|≥) (.+)\?/.exec(q)!;
      return rel(value(m[2]!), m[3]!, term(m[4]!, value(m[1]!))) ? 1 : 2;
    }
  }
}

describe('Üben mit zwölf Aufgabenarten', () => {
  it('jede Nummer 1 … 999 hat die nachgerechnete Lösung und wird angenommen', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeQuiz(n);
      expect(t.answer, `Nr. ${n}: ${t.question.de}`).toBeCloseTo(expected(n), 6);
      expect(checkTask(t, String(t.answer).replace('-', '−'))).toBe(true);
      expect(checkTask(t, String(t.answer + 1))).toBe(false);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      expect(t.question.en + t.solution.en, `Nr. ${n}`).not.toMatch(/\d,\d/);
      expect(t.question.de + t.solution.de, `Nr. ${n}`).not.toMatch(/\d\.\d|undefined|NaN|≤ ≈|≥ ≈/);
    }
  });
  it('hat zwölf Arten auf zwei Niveaus', () => {
    const tasks = Array.from({ length: TASK_TYPES }, (_, i) => makeQuiz(i + 1));
    expect(new Set(tasks.map((t) => t.type)).size).toBe(12);
    expect(tasks.filter((t) => t.level === 'basic')).toHaveLength(BASIC_TYPES);
  });
  it('fängt unsinnige Nummern ab', () => {
    for (const n of [0, -5, 1000, 1e9, Number.NaN]) expect(makeQuiz(n).question.de.length).toBeGreaterThan(5);
  });
});

describe('Zahlenstrahl spiegeln', () => {
  it('dreht die Reihenfolge genau bei negativem Faktor oder Divisor', () => {
    for (const op of ['plus', 'minus', 'mal', 'durch'] as Op[])
      for (let k = -6; k <= 6; k++)
        for (let a = -6; a <= 6; a++)
          for (let b = -6; b <= 6; b++) {
            const x = applyOp(a, op, k);
            const y = applyOp(b, op, k);
            if (x === null || y === null) {
              expect(op === 'durch' && k === 0).toBe(true);
              continue;
            }
            if (a === b || (op === 'mal' && k === 0)) expect(order(x, y)).toBe('=');
            else expect(order(x, y) !== order(a, b)).toBe(reverses(op, k));
          }
  });
});

describe('Probe an der Grenze', () => {
  it('nimmt bei gebrochener Grenze die ganzen Nachbarzahlen', () => {
    expect(boundaryProbes(solve(3, 1, 0, 8, 'ge')).map((p) => [p.x, p.ok])).toEqual([
      [2, false],
      [7 / 3, true],
      [3, true],
    ]);
    expect(boundaryProbes(solve(1, 0, 0, 3, 'gt')).map((p) => p.ok)).toEqual([false, false, true]);
    expect(boundaryProbes(solve(1, 0, 0, 3, 'ge')).map((p) => p.ok)).toEqual([false, true, true]);
  });
  it('schreibt nicht abbrechende Grenzen als Bruch', () => {
    expect(asFraction(7 / 3)).toEqual({ num: 7, den: 3 });
    expect(asFraction(-10 / 7)).toEqual({ num: -10, den: 7 });
    expect(asFraction(0.25)).toBeNull();
    expect(asFraction(-4)).toBeNull();
  });
});

describe('Beispiele und Alltag', () => {
  it('jeder Beispielwert kommt an (Schlüssel und Bereich)', () => {
    const byKey = new Map(PARAMS.map((p) => [p.key as string, p as { type: string; min?: number; max?: number; options?: readonly { value: string }[] }]));
    for (const preset of PRESETS)
      for (const [key, v] of Object.entries(preset.values as Record<string, unknown>)) {
        const p = byKey.get(key)!;
        expect(p, `${preset.id}.${key}`).toBeDefined();
        if (p.type === 'number') {
          expect(v as number).toBeGreaterThanOrEqual(p.min!);
          expect(v as number).toBeLessThanOrEqual(p.max!);
        }
        if (p.type === 'choice') expect(p.options!.map((o) => o.value)).toContain(v);
      }
  });
  it('behält die bisherigen Beispiele', () => {
    const ids = PRESETS.map((p) => p.id);
    for (const id of ['einfach', 'dreh', 'beide', 'tarif', 'immer', 'nie', 'waage', 'waageDreh', 'zwischen', 'oder', 'leer', 'handy', 'fitness', 'sparen', 'taxi', 'aufzug', 'unter', 'ueber', 'quiz']) expect(ids).toContain(id);
  });
  it('rechnet die neuen Situationen richtig', () => {
    expect(scenarioAnswer(SCENARIOS.groesse)).toMatchObject({ best: 24, side: 'min' });
    expect(scenarioAnswer(SCENARIOS.kino)).toMatchObject({ best: 5, side: 'max', bound: 5.5 });
  });
});
