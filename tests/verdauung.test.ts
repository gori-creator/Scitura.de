import { describe, expect, it } from 'vitest';
import { areaAt, BILE_DROPS, courtArea, cuts, digest, fate, fatSplit, FOODS, HOUR, MIN, NUTRIENTS, pieces, PLACES, routeOf, STATIONS, surfaceFactor, totalFactor, tubeArea, UNITS } from '../src/simulations/biologie/verdauung/model';
import { checkTask, KINDS, makeTask, PATH, type Level } from '../src/simulations/biologie/verdauung/tasks';
import { wayPoint } from '../src/simulations/biologie/verdauung/organs';

const station = (id: string) => STATIONS.find((s) => s.id === id)!;

describe('Verdauung: Prüfwerte aus dem Steckbrief', () => {
  it('Reihenfolge der Stationen', () => {
    expect(STATIONS.map((s) => s.id)).toEqual(['mund', 'speiseroehre', 'magen', 'zwoelf', 'duenndarm', 'dickdarm', 'enddarm']);
    expect(PATH).not.toContain('zwoelf');
  });
  it('Verweildauer und pH', () => {
    expect(station('mund').time).toEqual([MIN, MIN]);
    expect(station('speiseroehre').time).toEqual([10, 10]);
    expect(station('magen').time).toEqual([HOUR, 5 * HOUR]);
    expect(station('duenndarm').time).toEqual([3 * HOUR, 6 * HOUR]);
    expect(station('dickdarm').time).toEqual([10 * HOUR, 40 * HOUR]);
    expect(station('magen').ph).toEqual([1, 2]);
    expect(station('mund').ph).toEqual([7, 7]);
    expect(station('duenndarm').ph).toEqual([8, 8]);
  });
  it('Dünndarmfläche', () => {
    expect(tubeArea()).toBeCloseTo(0.236, 3);
    expect(areaAt(1)).toBeCloseTo(0.38, 2);
    expect(areaAt(2)).toBeCloseTo(2.45, 2);
    expect(areaAt(3)).toBeCloseTo(31.9, 1);
    expect(totalFactor(3)).toBeCloseTo(135.2, 1);
    expect(courtArea() / 2).toBeCloseTo(40.9, 1);
  });
  it('Tropfen: Oberfläche × ∛n', () => {
    expect(surfaceFactor(8)).toBeCloseTo(2, 12);
    expect(surfaceFactor(1000)).toBeCloseTo(10, 12);
    expect(surfaceFactor(BILE_DROPS)).toBeCloseTo(10, 12);
  });
  it('Galle allein spaltet nichts, mit Galle geht es schneller', () => {
    for (let t = 0; t <= 100; t += 10) {
      expect(fatSplit(t, true, false)).toBe(0);
      expect(fatSplit(t, false, false)).toBe(0);
      if (t) expect(fatSplit(t, true, true)).toBeGreaterThan(fatSplit(t, false, true));
    }
    expect(fatSplit(100, true, true)).toBeLessThan(1);
    expect(fatSplit(100, false, true)).toBeLessThan(0.5);
  });
});

describe('Verdauung: Nährstoffe und Enzyme', () => {
  it('Enzyme am richtigen Ort', () => {
    expect(digest('staerke', 'mund').enzyme).toBe('amylase');
    expect(digest('staerke', 'darm').enzyme).toBe('amylase');
    expect(digest('staerke', 'wand')).toMatchObject({ enzyme: 'maltase', from: 'maltose', to: 'glucose' });
    expect(digest('eiweiss', 'magen').enzyme).toBe('pepsin');
    expect(digest('eiweiss', 'darm').enzyme).toBe('trypsin');
    expect(digest('eiweiss', 'wand')).toMatchObject({ enzyme: 'peptidasen', to: 'amino' });
    expect(digest('fett', 'darm')).toMatchObject({ enzyme: 'lipase', to: 'teile' });
  });
  it('am falschen Ort geschieht nichts', () => {
    for (const [n, p] of [['eiweiss', 'mund'], ['fett', 'mund'], ['fett', 'magen'], ['staerke', 'magen'], ['fett', 'wand']] as const) {
      const d = digest(n, p);
      expect(d.enzyme).toBeNull();
      expect(d.to).toBe(d.from);
    }
  });
  it('gespalten wird genau dann, wenn ein Enzym da ist; kein Stück geht verloren', () => {
    for (const n of NUTRIENTS)
      for (const p of PLACES) {
        const d = digest(n, p);
        expect(d.from !== d.to).toBe(d.enzyme !== null);
        for (const c of cuts(d.from)) expect(cuts(d.to)).toContain(c);
        expect(pieces(cuts(d.to)).reduce((a, b) => a + b, 0)).toBe(UNITS);
      }
    expect(pieces(cuts('maltose'))).toEqual(Array(6).fill(2));
    expect(pieces(cuts('glucose'))).toEqual(Array(12).fill(1));
    expect(Math.max(...pieces(cuts('kurz')))).toBeLessThan(Math.max(...pieces(cuts('mittel'))));
  });
  it('Aufnahme und Mahlzeit', () => {
    expect(routeOf('fett')).toBe('lymphe');
    for (const a of ['zucker', 'amino', 'wasser'] as const) expect(routeOf(a)).toBe('blut');
    expect(fate('staerke', 'mund')).toBe('spalten');
    expect(fate('eiweiss', 'mund')).toBeNull();
    expect(fate('fett', 'magen')).toBeNull();
    expect(fate('ballast', 'duenndarm')).toBeNull();
    expect(FOODS.apfel).not.toContain('fett');
    for (const parts of Object.values(FOODS)) expect(parts).toContain('wasser');
  });
  it('der Bissen läuft ohne Sprünge vom Mund zum Enddarm', () => {
    for (let i = 1; i < STATIONS.length; i++) {
      const a = wayPoint(STATIONS[i - 1]!.id, 1);
      const b = wayPoint(STATIONS[i]!.id, 0);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(10);
    }
  });
});

describe('Verdauung: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 300 }, (_, i) => makeTask(i + 1, level)));

  it('mindestens zwölf Arten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
    expect(KINDS.grund).toContain('ordnen');
  });
  it('die Lösung wird angenommen, Falsches nicht', () => {
    for (const t of all) {
      const right = t.choices ? String(t.answer) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `${t.level} ${t.n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)), `${t.level} ${t.n}`).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('Antworten sind eindeutig und in beiden Sprachen da', () => {
    for (const t of all) {
      expect(t.question.de && t.question.en && t.solution.de && t.solution.en).toBeTruthy();
      if (!t.choices) continue;
      for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size, `${t.level} ${t.n}`).toBe(t.choices.length);
    }
  });
  it('die richtige Antwort ist nicht immer die längste', () => {
    const choice = all.filter((t) => t.choices);
    const longest = choice.filter((t) => {
      const l = t.choices!.map((c) => c.de.length);
      return l[t.answer - 1] === Math.max(...l) && l.filter((x) => x === Math.max(...l)).length === 1;
    });
    expect(longest.length / choice.length).toBeLessThan(0.45);
  });
  it('Rechenaufgaben nachgerechnet', () => {
    for (const t of all) {
      if (t.kind === 'tropfen') expect(t.answer ** 3).toBe(t.data.n);
      if (t.kind === 'rohr') expect(t.answer).toBeCloseTo(Math.PI * (Number(t.data.d) / 100) * Number(t.data.l), 10);
      if (t.kind === 'flaeche') expect(t.answer).toBeCloseTo(Number(t.data.a) * 10.4 * (t.data.full ? 13 : 1), 10);
      if (t.kind === 'zeit') expect(t.answer).toBe(t.data.most ? 11 : 4);
    }
  });
  it('Ordnen: die Ziffern ergeben den richtigen Weg', () => {
    for (const t of all.filter((x) => x.kind === 'ordnen')) {
      const f = t.figure as unknown as { items: { de: string }[] };
      const names = String(t.answer)
        .split('')
        .map((d) => f.items[Number(d) - 1]!.de);
      const order = ['Mund', 'Speiseröhre', 'Magen', 'Dünndarm', 'Dickdarm', 'Enddarm'];
      expect(names).toEqual([...names].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
    }
  });
});
