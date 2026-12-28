import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { at, balance, DT, hareIndex, lynxIndex, peaks, run, STD, WILD, wild, YEARS } from '../src/simulations/biologie/raeuber-beute/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/raeuber-beute/tasks';

const base = { ...STD, K: 0 };
const mean = (l: number[], a: number, b: number) => {
  const s = l.slice(Math.round(a / DT), Math.round(b / DT));
  return s.reduce((x, y) => x + y, 0) / s.length;
};

describe('Lotka-Volterra', () => {
  it('Gleichgewicht: Beute 80, Räuber 25', () => {
    expect(balance(base).n).toBeCloseTo(80, 9);
    expect(balance(base).p).toBeCloseTo(25, 9);
    const c = run({ ...base, n0: 80, p0: 25 });
    expect(c.n.at(-1)).toBeCloseTo(80, 6);
  });
  it('kleine Schwankungen haben die Periode 14,05 Jahre', () => {
    const t = peaks(run({ ...base, n0: 82, p0: 25 }).n, 1);
    expect(t[1]! - t[0]!).toBeCloseTo(14.05, 1);
  });
  it('Erhaltungsgröße bleibt gleich (Rechenschritt klein genug)', () => {
    const v = (n: number, p: number) => 0.005 * n - 0.4 * Math.log(n) + 0.02 * p - 0.5 * Math.log(p);
    const c = run({ ...base, n0: 160, p0: 10 });
    for (const i of [200, 700, 1200]) expect(v(c.n[i]!, c.p[i]!)).toBeCloseTo(v(160, 10), 5);
  });
  it.each([[120, 20], [60, 8], [150, 30]])('Mittelwerte über eine Periode sind unabhängig vom Start (%i, %i)', (n0, p0) => {
    const c = run({ ...base, n0, p0 });
    const t = peaks(c.n, 0.5);
    expect(mean(c.n, t[0]!, t[1]!)).toBeGreaterThan(79);
    expect(mean(c.n, t[0]!, t[1]!)).toBeLessThan(81);
    expect(Math.abs(mean(c.p, t[0]!, t[1]!) - 25)).toBeLessThan(0.4);
  });
  it('der Gipfel der Räuber kommt nach dem Gipfel der Beute', () => {
    const c = run({ ...base, n0: 120, p0: 20 });
    const a = peaks(c.n, 0.5)[0]!;
    const b = peaks(c.p, a)[0]!;
    expect(b - a).toBeGreaterThan(1);
    expect(b - a).toBeLessThan(6);
  });
  it('Eingriff d = 0,1: Mittel Beute 100, Räuber 20', () => {
    const e = balance({ ...base, d: 0.1 });
    expect(e.n).toBeCloseTo(100, 9);
    expect(e.p).toBeCloseTo(20, 9);
    const c = run({ ...base, n0: 100, p0: 25, d: 0.1, at: 0 }, 60);
    const t = peaks(c.n, 0.5);
    expect(Math.abs(mean(c.n, t[0]!, t[1]!) - 100)).toBeLessThan(1);
  });
  it('Nahrungsgrenze 400: Schwingung klingt auf 80 und 20 ab', () => {
    const c = run({ ...base, K: 400, n0: 120, p0: 20 }, 200);
    expect(c.n.at(-1)).toBeCloseTo(80, 0);
    expect(c.p.at(-1)).toBeCloseTo(20, 0);
    expect(balance({ ...base, K: 400 }).p).toBeCloseTo(20, 9);
  });
  it('ohne Räuber wächst die Beute, ohne Beute sterben die Räuber mit der Rate 0,4', () => {
    expect(at(run({ ...base, n0: 10, p0: 0 }).n, 4)).toBeCloseTo(10 * Math.exp(2), 3);
    expect(at(run({ ...base, n0: 0, p0: 20 }).p, 5)).toBeCloseTo(20 * Math.exp(-2), 4);
    expect(run({ ...base, K: 400, n0: 20, p0: 0 }).n.at(-1)).toBeCloseTo(400, 1);
  });
});

describe('Lebensraum mit einzelnen Tieren', () => {
  it('Zählung stimmt mit den lebenden Tieren überein und ist mit fester Saat gleich', () => {
    const w = wild(60, 8, true, seededRandom(4));
    expect(wild(60, 8, true, seededRandom(4))).toEqual(w);
    for (const i of [0, 100, 400, 800]) {
      const t = i * DT + 1e-9;
      expect(w.hares.filter((h) => h.born < t && h.died >= t).length).toBe(w.n[i]);
      expect(w.foxes.filter((h) => h.born < t && h.died >= t).length).toBe(w.p[i]);
    }
    for (const h of w.hares) if (h.by !== undefined) expect(w.foxes[h.by]!.died).toBeGreaterThanOrEqual(h.died - DT);
  });
  it('ohne Füchse wächst der Bestand bis zur Nahrungsgrenze', () => {
    const w = wild(20, 0, false, seededRandom(2));
    expect(w.p.every((x) => x === 0)).toBe(true);
    expect(Math.abs(w.n.at(-1)! - WILD.K)).toBeLessThan(40);
  });
  it('Verstecke lassen die Hasen nicht aussterben, Füchse überleben öfter', () => {
    let a = 0;
    let b = 0;
    for (let s = 1; s <= 60; s++) {
      const c = wild(60, 8, true, seededRandom(s));
      expect(c.n.at(-1)).toBeGreaterThan(0);
      if (c.p.at(-1)) a++;
      if (wild(60, 8, false, seededRandom(s)).p.at(-1)) b++;
    }
    expect(a).toBeGreaterThan(b);
  });
});

it('vereinfachte Kurve: Der Luchs folgt dem Hasen', () => {
  const idx = Array.from({ length: YEARS / DT }, (_, i) => i * DT);
  const h = peaks(idx.map(hareIndex)).slice(0, 4);
  const l = peaks(idx.map(lynxIndex)).slice(0, 4);
  h.forEach((t, i) => {
    expect(l[i]! - t).toBeGreaterThan(1);
    expect(l[i]! - t).toBeLessThan(2.5);
  });
});

describe('Aufgaben', () => {
  for (const level of ['grund', 'erhoeht'] as Level[])
    it(`${level}: eindeutig, lösbar, zweisprachig`, () => {
      for (let n = 1; n <= 120; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 6]);
        expect(t.question.de).not.toBe(t.question.en);
        expect(checkTask(t, String(t.answer))).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe(false);
        expect(checkTask(t, 'x')).toBeNull();
        if (t.choices) expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        const d = t.data as Record<string, number>;
        if (t.kind === 'zaehlen') expect(t.answer).toBe(d.n0! + d.born! - d.f! * d.each!);
        if (t.kind === 'zaehlen') expect(t.answer).toBeGreaterThan(50);
        if (t.kind === 'mittelN') expect(t.answer).toBeCloseTo(d.m! / d.c!, 9);
        if (t.kind === 'mittelP') expect(t.answer).toBeCloseTo(d.r! / d.a!, 9);
        if (t.kind === 'grenze') expect(t.answer).toBeCloseTo(25 * (1 - 80 / d.K!), 9);
        if (t.kind === 'gipfel') expect(peaks(t.figure!.p, peaks(t.figure!.n, 0.5)[0])[0]!).toBeGreaterThan(peaks(t.figure!.n, 0.5)[0]!);
      }
    });
});
