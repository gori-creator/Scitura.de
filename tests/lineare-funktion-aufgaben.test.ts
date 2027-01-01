import { describe, expect, it } from 'vitest';
import { lineRelation, lineThrough } from '../src/simulations/mathematik/lineare-funktion/model';
import { ADVANCED_CLAIMS, ADVANCED_TYPES, BASIC_CLAIMS, BASIC_TYPES, checkTask, makeTask, parseAnswer } from '../src/simulations/mathematik/lineare-funktion/tasks';
import { chaseTime, DATA_IDS, judge, meeting, SERIES, SOLVES, solveResult, solveSteps } from '../src/simulations/mathematik/lineare-funktion/views';

/** Term in x aus dem Text: „−0,5x + 2“. */
const fn = (s: string) => Function('x', `return ${s.replace(/−/g, '-').replace(/,/g, '.').replace(/(\d)x/g, '$1*x')}`) as (x: number) => number;

describe('Lineare Funktion: neue Ansichten', () => {
  it('Messreihen: Taxi, Fahrrad und Kerze linear, Tee und Kugel nicht', () => {
    expect(DATA_IDS.map((id) => judge(SERIES[id]).kind)).toEqual(['linear', 'prop', 'linear', 'none', 'none']);
    for (const id of DATA_IDS) {
      const s = SERIES[id];
      const j = judge(s);
      const steps = s.x.slice(1).map((x, i) => x - s.x[i]!);
      expect(new Set(steps).size).toBe(1);
      expect(s.y).toHaveLength(s.x.length);
      if (j.kind === 'none') continue;
      const f = fn(j.eq.de.slice(4));
      s.x.forEach((x, i) => expect(f(x)).toBeCloseTo(s.y[i]!, 9));
    }
  });
  it('Rechnen in Schritten: jede Zeile ist für die Lösung wahr', () => {
    for (const q of SOLVES) {
      const r = solveResult(q);
      const steps = solveSteps(q, 'de');
      expect(steps).toHaveLength(4);
      if (!r) {
        expect(lineRelation(...q.f, ...q.g!).kind).toBe('parallel');
        continue;
      }
      if (q.g) expect(lineRelation(...q.f, ...q.g)).toMatchObject({ kind: 'intersect', x: expect.closeTo(r.x, 9), y: expect.closeTo(r.y, 9) });
      else expect(r.y).toBeCloseTo(0, 6);
      for (const s of steps.slice(0, 2)) {
        const [a, b] = s.lines[0]!.split(' = ') as [string, string];
        expect(fn(a)(r.x), s.lines[0]).toBeCloseTo(fn(b)(r.x), 6);
      }
      for (const l of ['de', 'en'] as const) for (const s of solveSteps(q, l)) for (const x of s.lines) expect(x).not.toMatch(/NaN|undefined|\+ −|\b1x/);
    }
    expect(solveSteps(SOLVES[2]!, 'de')[2]!.lines[0]).toBe('x = −2 : 3 ≈ −0,67');
    expect(solveSteps(SOLVES[3]!, 'de')[3]!.lines).toEqual(['y = 2 · 2 − 1 = 3', 'S(2 | 3)']);
  });
  it('Einholen: am Treffpunkt haben beide denselben Weg', () => {
    for (const [v1, v2, d] of [[5, 10, 60], [4, 13, 90], [2, 2.5, 150]] as const) {
      const q = meeting(v1, v2, d)!;
      expect(v1 * q.t + d).toBeCloseTo(q.s, 9);
      expect(chaseTime(v1, v2, d)).toBeGreaterThan(0);
    }
    expect(meeting(5, 10, 60)).toEqual({ t: 12, s: 120 });
    expect(meeting(5, 5, 60)).toBeNull();
    expect(meeting(8, 5, 60)).toBeNull();
  });
});

describe('Lineare Funktion: Aufgaben', () => {
  const all = ([1, 2] as const).flatMap((lv) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, lv)));
  const nums = (s: string) => [...s.replace(/−/g, '-').matchAll(/-?\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
  const term = (s: string, name = 'f') => fn(s.match(new RegExp(`${name}\\(x\\) = ([^.?]+?)(?= und|\\.|\\?| sein|$)`))![1]!);
  const points = (s: string) => [...s.matchAll(/[PQ]\(([^)]+)\)/g)].map((m) => m[1]!.split('|').map((v) => Number(v.trim().replace('−', '-').replace(',', '.'))));

  it('Lösungen stimmen mit einer Rechnung allein aus dem Text überein', () => {
    const seen = new Set<string>();
    for (const t of all) {
      const q = t.question.de;
      const A = t.answer;
      if (t.type === 'value') expect(A).toBeCloseTo(term(q)(nums(q.split('Berechne')[1]!)[0]!), 9);
      else if (t.type === 'table' && t.sketch.kind === 'table') {
        const s = t.sketch;
        const known = s.x.map((x, i) => [x, s.y[i]!] as const).filter((p) => p[1] !== null);
        const g = lineThrough(known[0]![0], known[0]![1]!, known[1]![0], known[1]![1]!)!;
        expect(A).toBeCloseTo(g.m * nums(q)[0]! + g.t, 9);
      } else if (t.type === 'kind' && t.sketch.kind === 'tables') expect(t.sketch.list.map((s) => judge(s).kind !== 'none')).toEqual(t.sketch.list.map((_, i) => i + 1 === A));
      else if (t.type === 'percent') expect(A).toBeCloseTo((nums(q)[0]! * nums(q)[1]!) / 100, 9);
      else if (t.type === 'cost') expect(A).toBeCloseTo(nums(q)[0]! + nums(q)[1]! * nums(q)[2]!, 9);
      else if (t.type === 'point') {
        const [x, y] = points(q)[0] as [number, number];
        const d = y - term(q)(x);
        expect(A).toBe(Math.abs(d) < 1e-9 ? 1 : d > 0 ? 2 : 3);
      } else if (t.type === 'twoPoints') {
        const [a, b] = points(q) as [number[], number[]];
        expect(A).toBeCloseTo(lineThrough(a[0]!, a[1]!, b[0]!, b[1]!)!.m, 9);
      } else if (t.type === 'findT') {
        const [x, y] = points(q)[0] as [number, number];
        expect(nums(q)[0]! * x + A).toBeCloseTo(y, 9);
      } else if (t.type === 'zero') expect(term(q)(A)).toBeCloseTo(0, 9);
      else if (t.type === 'inverse') expect(term(q)(A)).toBeCloseTo(nums(q.split('gilt')[1]!)[0]!, 9);
      else if (t.type === 'cross') expect(term(q)(A)).toBeCloseTo(term(q, 'g')(A), 9);
      else if (t.type === 'perp') {
        const f = term(q);
        const m = f(1) - f(0);
        expect(q.includes('senkrecht') ? A * m : A - m).toBeCloseTo(q.includes('senkrecht') ? -1 : 0, 9);
      } else if (t.type === 'chase') {
        const [v1, d, v2] = nums(q) as [number, number, number];
        expect(v1 * A + d).toBeCloseTo(v2 * A, 9);
      } else if (t.type === 'tariff') {
        const [t1, m1, t2, m2] = nums(q) as [number, number, number, number];
        expect(m1 * A + t1).toBeCloseTo(m2 * A + t2, 9);
      } else if (t.type === 'slope' || t.type === 'intercept' || t.type === 'equation') {
        // Ablesen: Die Skizze muss genau diese Gerade zeigen
        if (t.sketch.kind !== 'graph') throw new Error('Skizze fehlt');
        const [m, c] = t.sketch.lines[0]!;
        if (t.type === 'equation') {
          const f = term(t.choices![A - 1]!.de);
          expect([f(0), f(1) - f(0)]).toEqual([c, expect.closeTo(m, 9)]);
        } else expect(A).toBe(t.type === 'slope' ? m : c);
      } else continue;
      seen.add(t.type);
    }
    expect(seen.size).toBe(17);
  });
  it('alle Arten kommen vor, Lösung wird angenommen, Texte sind sauber, Antworten verschieden', () => {
    expect(new Set(all.filter((t) => t.level === 1).map((t) => t.type))).toEqual(new Set(BASIC_TYPES));
    expect(new Set(all.filter((t) => t.level === 2).map((t) => t.type))).toEqual(new Set(ADVANCED_TYPES));
    for (const list of [BASIC_CLAIMS, ADVANCED_CLAIMS]) expect(new Set(list.map((c) => c[2])).size).toBe(2);
    for (const t of all) {
      expect(checkTask(t, String(t.answer).replace('.', ',')).ok, t.question.de).toBe(true);
      expect(checkTask(t, String(t.answer + 1.37)).ok).toBe(false);
      if (t.choices) {
        expect(t.choices[t.answer - 1]).toBeDefined();
        expect(new Set(t.choices.map((c) => c.de)).size, t.question.de).toBe(t.choices.length);
      }
      for (const s of [t.question, t.solution, t.hint]) for (const x of [s.de, s.en]) expect(x).not.toMatch(/NaN|undefined|\+ −|− −|\b1x|−0(?![,.])/);
      expect(t.question.en + t.solution.en).not.toMatch(/\d,\d(?!\d\d)| · /);
    }
    expect(parseAnswer('2/3')).toBeCloseTo(2 / 3, 9);
    expect(makeTask(5, 1)).toEqual(makeTask(5, 1));
  });
});
