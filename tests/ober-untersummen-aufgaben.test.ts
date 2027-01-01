import { describe, expect, it } from 'vitest';
import { ADVANCED_CLAIMS, ADVANCED_TYPES, BASIC_CLAIMS, BASIC_TYPES, checkTask, makeTask, parseAnswer } from '../src/simulations/mathematik/ober-untersummen/tasks';
import { breadth, DRIVE_TIME, estimate, GAPS, gapOf, LAKE, LAKE_AREA, measureLake, neededN, proofSteps, readings, speed, squares, upperX2, way, type DriveId, type GapId } from '../src/simulations/mathematik/ober-untersummen/views';

const midpoint = (f: (x: number) => number, a: number, b: number, n = 20000) => {
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
  return s * h;
};
const DRIVES: DriveId[] = ['city', 'road', 'brake'];

describe('Rechtecksummen: neue Ansichten', () => {
  it('Differenzstapel: Streifen einzeln nachgerechnet, kleinstes n unter der Schranke', () => {
    for (const id of Object.keys(GAPS) as GapId[]) {
      const q = GAPS[id];
      for (const n of [1, 4, 7, 64]) {
        const dx = q.b / n;
        let s = 0;
        for (let i = 0; i < n; i++) s += Math.abs(q.f((i + 1) * dx) - q.f(i * dx)) * dx;
        expect(gapOf(id, n)).toBeCloseTo(s, 9);
      }
      const n = neededN(id, 0.01);
      expect(gapOf(id, n)).toBeLessThan(0.01);
      expect(gapOf(id, n - 1)).toBeGreaterThanOrEqual(0.01 - 1e-12);
    }
    expect(neededN('x2', 0.01)).toBe(801);
  });
  it('Obersumme für x² und Grenzwert', () => {
    expect(squares(4)).toBe(1 + 4 + 9 + 16);
    for (const [b, n] of [[2, 4], [3, 7], [1, 12]] as const) {
      let s = 0;
      for (let k = 1; k <= n; k++) s += (b / n) * ((k * b) / n) ** 2;
      expect(upperX2(b, n)).toBeCloseTo(s, 10);
      expect(((b ** 3 / 6) * (1 + 1 / n)) * (2 + 1 / n)).toBeCloseTo(s, 10);
    }
    expect(upperX2(2, 1e6)).toBeCloseTo(8 / 3, 4);
    expect(proofSteps(2, 4, 'de')[3]!.lines.at(-1)).toBe('O₄ = 3,75');
    expect(proofSteps(3, 4, 'de')[4]!.lines.at(-1)).toBe('3³/6 · 1 · 2 = 3³/3 = 9');
  });
  it('Fahrt: Weg ist das Integral des Tempos und liegt zwischen Unter- und Obersumme', () => {
    for (const id of DRIVES) {
      for (const t of [7, 23.5, DRIVE_TIME]) expect(way(id, t)).toBeCloseTo(midpoint((x) => speed(id, x), 0, t), 2);
      let last = Infinity;
      for (const dt of [20, 10, 5, 2]) {
        const [lo, hi] = [estimate(id, dt, 'lower'), estimate(id, dt, 'upper')];
        expect(lo).toBeLessThan(way(id, 60));
        expect(hi).toBeGreaterThan(way(id, 60));
        expect(hi - lo).toBeLessThanOrEqual(last);
        expect(estimate(id, dt, 'trapez')).toBeCloseTo((lo + hi) / 2, 9);
        last = hi - lo;
      }
    }
    expect(readings('brake', 20)).toEqual([30, 26, 12, 0]);
    expect([estimate('brake', 20, 'lower'), estimate('brake', 20, 'upper')]).toEqual([760, 1360]);
    expect(way('brake', 60)).toBeCloseTo(1060, 6);
  });
  it('See: mehr Streifen treffen die Fläche besser', () => {
    expect(LAKE_AREA).toBeCloseTo(midpoint(breadth, 0, LAKE), -1);
    expect(measureLake(4, 'mid').area).toBe(2460);
    for (const kind of ['mid', 'trapez'] as const) expect(Math.abs(measureLake(20, kind).area / LAKE_AREA - 1)).toBeLessThan(0.02);
  });
});

describe('Rechtecksummen: Aufgaben', () => {
  const all = ([1, 2] as const).flatMap((lv) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, lv)));
  const fn = (s: string) => Function('x', `return ${s.replace(/−/g, '-').replace(/,/g, '.').replace(/(\d)x/g, '$1*x').replace(/-x²/g, '-(x**2)').replace(/x²/g, 'x**2')}`) as (x: number) => number;
  const nums = (s: string) => [...s.replace(/−/g, '-').matchAll(/-?\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
  const range = (s: string) => nums(s.match(/\[[^\]]+\]/)![0]) as [number, number];

  it('Summen stimmen mit einer Rechnung allein aus dem Aufgabentext überein', () => {
    let seen = 0;
    for (const t of all) {
      if (!['lower', 'upper', 'mid', 'trapez'].includes(t.type)) continue;
      const f = fn(t.question.de.match(/f\(x\) = (.+?) auf/)![1]!);
      const [a, b] = range(t.question.de);
      const n = Number(t.question.de.match(/n = (\d+)/)![1]);
      const h = (b - a) / n;
      let s = 0;
      for (let i = 0; i < n; i++) {
        const [l, r, m] = [f(a + i * h), f(a + (i + 1) * h), f(a + (i + 0.5) * h)];
        s += h * (t.type === 'lower' ? Math.min(l, r) : t.type === 'upper' ? Math.max(l, r) : t.type === 'mid' ? m : (l + r) / 2);
      }
      expect(t.answer, t.question.de).toBeCloseTo(s, 9);
      seen++;
    }
    expect(seen).toBeGreaterThan(100);
  });
  it('übrige Rechenaufgaben aus dem Text', () => {
    for (const t of all) {
      const q = t.question.de;
      const v = nums(q);
      if (t.type === 'width') {
        const [a, b] = range(q);
        expect(t.answer).toBeCloseTo((b - a) / Number(q.match(/n = (\d+)/)![1]), 9);
      } else if (t.type === 'table') expect(t.answer).toBeCloseTo(v[0]! * v.slice(1, 5).reduce((x, y) => x + y, 0), 9);
      else if (t.type === 'way') expect(t.answer).toBe(v[0]! * v[1]!);
      else if (t.type === 'inflow') expect(t.answer).toBe(v[0]! + v[1]! * v[2]! - v[3]! * v[4]!);
      else if (t.type === 'limit') expect(t.answer).toBeCloseTo(midpoint((x) => x * x, 0, range(q)[1]), 4);
      else if (t.type === 'signed') {
        const [a, b] = range(q);
        expect(t.answer).toBeCloseTo(midpoint(fn(q.match(/f\(x\) = (.+?) über/)![1]!), a, b), 6);
      } else if (t.type === 'sign') {
        const [a, b] = range(q);
        const I = midpoint(fn(q.match(/f\(x\) = (.+?) auf/)![1]!), a, b, 400);
        expect(t.answer).toBe(Math.abs(I) < 1e-6 ? 3 : I > 0 ? 1 : 2);
      } else if (t.type === 'strips') {
        const [, b] = range(q);
        const eps = Number(q.match(/höchstens ([\d,]+)/)![1]!.replace(',', '.'));
        expect(b ** 3 / t.answer).toBeLessThanOrEqual(eps + 1e-12);
        expect(b ** 3 / (t.answer - 1)).toBeGreaterThan(eps);
      } else if (t.type === 'edge') {
        const [a, b] = range(q);
        const f = fn(q.match(/f\(x\) = (.+?) (?:steigt|fällt)/)![1]!);
        expect(f(b) > f(a)).toBe(q.includes('steigt'));
        expect(t.answer).toBe(f(b) > f(a) === q.includes('Untersumme') ? 1 : 2);
      }
    }
  });
  it('alle Arten kommen vor, Lösung wird angenommen, Texte sind sauber, wahr und falsch gemischt', () => {
    expect(new Set(all.filter((t) => t.level === 1).map((t) => t.type))).toEqual(new Set(BASIC_TYPES));
    expect(new Set(all.filter((t) => t.level === 2).map((t) => t.type))).toEqual(new Set(ADVANCED_TYPES));
    for (const list of [BASIC_CLAIMS, ADVANCED_CLAIMS]) expect(new Set(list.map((c) => c[2])).size).toBe(2);
    for (const t of all) {
      expect(checkTask(t, String(t.answer).replace('.', ',')).ok, t.question.de).toBe(true);
      expect(checkTask(t, String(t.answer + 1.37)).ok).toBe(false);
      if (t.choices) {
        expect(t.choices[t.answer - 1]).toBeDefined();
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      }
      for (const s of [t.question, t.solution, t.hint]) for (const x of [s.de, s.en]) expect(x).not.toMatch(/NaN|undefined|(?<!\w)-\d|\+ −|\b1x/);
      expect(t.question.en + t.solution.en).not.toMatch(/\d,\d(?!\d\d)| · /);
    }
    expect(parseAnswer('8/3')).toBeCloseTo(8 / 3, 9);
    expect(makeTask(5, 1)).toEqual(makeTask(5, 1));
  });
});
