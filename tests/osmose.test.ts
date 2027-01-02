import { describe, expect, it } from 'vitest';
import {
  bloodState,
  cellVolume,
  Chamber,
  crossRates,
  equilibriumShift,
  fitLine,
  hemolysis,
  naclMolar,
  osmoticPressure,
  PLANT_C0,
  plantState,
  POTATO_C0,
  potatoRun,
  protoplastVolume,
  rbcVolume,
  turgor,
} from '../src/simulations/biologie/osmose/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/biologie/osmose/tasks';

describe('Osmose: osmotischer Druck', () => {
  it('Saccharose bei 20 °C', () => {
    expect(osmoticPressure(0.1)).toBeCloseTo(2.44, 2);
    expect(osmoticPressure(0.3)).toBeCloseTo(7.31, 2);
  });
  it('Kochsalz 0,9 %', () => {
    expect(naclMolar(0.9)).toBeCloseTo(0.154, 3);
    expect(osmoticPressure(0.154, 37, 2)).toBeCloseTo(7.94, 2);
  });
});

describe('Osmose: Zellen', () => {
  it('Protoplast nach Boyle-van ’t Hoff', () => {
    expect(protoplastVolume(PLANT_C0)).toBe(1);
    expect(protoplastVolume(0.6)).toBeCloseTo(0.1 + 0.9 / 2, 10);
    expect(protoplastVolume(0)).toBe(1);
    expect(plantState(0)).toBe('turgid');
    expect(plantState(0.3)).toBe('limit');
    expect(plantState(0.5)).toBe('plasmolysed');
  });
  it('Zellwand bleibt über die Grenzplasmolyse hinaus unverändert', () => {
    for (const c of [0.3, 0.5, 1]) expect(cellVolume(c)).toBe(1);
    expect(cellVolume(0)).toBeGreaterThan(1);
    expect(turgor(0.3)).toBe(0);
    expect(turgor(0)).toBeCloseTo(7.31, 2);
  });
  it('Blutkörperchen', () => {
    expect(rbcVolume(0.9)).toBeCloseTo(1, 10);
    expect(rbcVolume(3)).toBeLessThan(1);
    expect(hemolysis(0.45)).toBe(0);
    expect(hemolysis(0.3)).toBeCloseTo(1, 10);
    expect(bloodState(0)).toBe('burst');
    expect(bloodState(0.4)).toBe('partly');
    expect(bloodState(0.9)).toBe('normal');
    expect(bloodState(3)).toBe('crenated');
  });
});

describe('Osmose: Kartoffel', () => {
  it('Nullstelle liegt nahe der Modellkonzentration', () => {
    for (let trial = 1; trial <= 99; trial++) {
      const zero = fitLine(potatoRun(trial, 60)).zero!;
      expect(Math.abs(zero - POTATO_C0)).toBeLessThan(0.02);
    }
  });
  it('ohne Zeit keine Änderung', () => {
    expect(potatoRun(1, 0).every((s) => s.before === s.after)).toBe(true);
  });
});

describe('Osmose: Teilchenkammer', () => {
  it('gleiche Konzentrationen: beide Richtungen gleich häufig', () => {
    for (const c of [0, 0.4, 1]) {
      const r = crossRates(c, c, 0);
      expect(r.right).toBe(r.left);
      expect(equilibriumShift(c, c)).toBeCloseTo(0, 6);
    }
  });
  it('gleiche Konzentrationen: Nettostrom im Mittel null', () => {
    let net = 0;
    let crossed = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const ch = new Chamber(0.4, 0.4, 0, seed);
      for (let i = 0; i < 1200; i++) ch.step(0.05, false);
      net += ch.net;
      crossed += ch.toRight + ch.toLeft;
    }
    expect(crossed / 40).toBeGreaterThan(400);
    expect(Math.abs(net / 40)).toBeLessThan(3);
  });
  it('Netto zur höheren Konzentration, bis der Gegendruck ausgleicht', () => {
    const d = equilibriumShift(0.1, 0.7);
    expect(d).toBeGreaterThan(0.05);
    expect(equilibriumShift(0.7, 0.1)).toBeCloseTo(-d, 6);
    const r = crossRates(0.1, 0.7, d);
    expect(r.right).toBeCloseTo(r.left, 6);
    const ch = new Chamber(0.1, 0.7);
    for (let i = 0; i < 2000; i++) ch.step(0.05, false);
    expect(ch.net).toBeGreaterThan(5);
    expect(Math.abs(ch.shift - d)).toBeLessThan(0.15);
  });
  it('gelöste Teilchen bleiben auf ihrer Seite, Wasser geht nicht verloren', () => {
    const ch = new Chamber(0.2, 0.8);
    const water = ch.water.length;
    const left = ch.solute.filter((m) => m.side === 0).length;
    for (let i = 0; i < 600; i++) ch.step(0.05);
    expect(ch.solute.filter((m) => m.side === 0).length).toBe(left);
    expect(ch.water.length + ch.transits.length).toBe(water);
  });
});

describe('Osmose: Aufgaben', () => {
  it('jede Art ist lösbar, beide Niveaus kommen vor', () => {
    const levels = new Set<string>();
    for (let n = 1; n <= TASK_COUNT * 6; n++) {
      const t = makeTask(n);
      levels.add(t.level);
      const good = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, good), `Aufgabe ${n}`).toBe('ok');
      expect(checkTask(t, 'abc')).toBe('invalid');
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
    }
    expect(levels).toEqual(new Set(['basic', 'advanced']));
  });
  it('Rechenaufgaben nehmen gerundete Werte an', () => {
    for (let n = 1; n <= TASK_COUNT * 4; n++) {
      const t = makeTask(n);
      if (t.options) continue;
      const rounded = t.answer.toFixed(t.unit === 'mol/L' ? 3 : t.unit === '%' ? 0 : 2);
      expect(checkTask(t, rounded), `Aufgabe ${n}`).toBe('ok');
    }
  });
});

describe('Osmose: Lösungswege', () => {
  it('der genannte Wert von R führt auf die angegebene Zahl', () => {
    let seen = 0;
    for (let n = 1; n <= TASK_COUNT * 12; n++) {
      const m = /π = (\d) · ([\d.]+) · ([\d.]+) · ([\d.]+) bar ≈ ([\d.]+) bar/.exec(makeTask(n).solution.en);
      if (!m) continue;
      seen++;
      const [i, c, R, T, out] = m.slice(1).map(Number) as [number, number, number, number, number];
      expect((i * c * R * T).toFixed(2), `Aufgabe ${n}`).toBe(out.toFixed(2));
    }
    expect(seen).toBeGreaterThan(4);
  });
});
