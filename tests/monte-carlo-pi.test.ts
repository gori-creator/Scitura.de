import { describe, expect, it } from 'vitest';
import { pointInPolygon, seededRandom } from '../src/sim-core';
import {
  ballEstimate,
  BIAS,
  binomialSampler,
  estimateIsExact,
  estimatePi,
  gridPoints,
  insideBall,
  insideQuarterCircle,
  MEADOW_H,
  MEADOW_W,
  meadowPoints,
  middle95,
  piEstimates,
  piFunnel,
  polygonArea,
  POND_COUNT,
  pondEstimate,
  pondOutline,
  quarterHits,
  randomPoints,
} from '../src/simulations/mathematik/monte-carlo-pi/model';
import { checkTask, makeTask } from '../src/simulations/mathematik/monte-carlo-pi/tasks';

describe('Monte-Carlo π: Treffer', () => {
  it('zählt den Rand x² + y² = 1 zum Kreis', () => {
    expect(insideQuarterCircle(1, 0)).toBe(true);
    expect(insideQuarterCircle(0.6, 0.8)).toBe(true);
    expect(insideQuarterCircle(0, 0)).toBe(true);
    expect(insideQuarterCircle(0.8, 0.61)).toBe(false);
    expect(insideQuarterCircle(1, 1)).toBe(false);
  });

  it('ganzer Kreis: Umrechnung 2x − 1 auf [−1, 1]² prüft dieselbe Bedingung', () => {
    // Mittelpunkt des Quadrats und Ecken
    expect(insideQuarterCircle(2 * 0.5 - 1, 2 * 0.5 - 1)).toBe(true);
    expect(insideQuarterCircle(2 * 0 - 1, 2 * 0 - 1)).toBe(false);
    expect(insideQuarterCircle(2 * 1 - 1, 2 * 0.5 - 1)).toBe(true);
  });
});

describe('Monte-Carlo π: Schätzwert 4 · k/n', () => {
  it('rechnet Beispiele aus dem Prüfprotokoll nach', () => {
    expect(estimatePi(782, 1000)).toBeCloseTo(3.128, 12);
    expect(estimatePi(88, 100)).toBeCloseTo(3.52, 12);
    expect(estimatePi(2371, 3000)).toBeCloseTo(3.16133, 5);
    expect(estimatePi(1, 1)).toBe(4);
    expect(estimatePi(0, 1)).toBe(0);
  });

  it('liefert NaN ohne Punkte (keine Division durch 0)', () => {
    expect(estimatePi(0, 0)).toBeNaN();
  });

  it('„=“ nur, wenn 4 · k/n mit 4 Nachkommastellen exakt ist', () => {
    expect(estimateIsExact(782, 1000, 4)).toBe(true);
    expect(estimateIsExact(88, 100, 4)).toBe(true);
    expect(estimateIsExact(1, 3, 4)).toBe(false);
    expect(estimateIsExact(2371, 3000, 4)).toBe(false);
    expect(estimateIsExact(4861, 6183, 4)).toBe(false);
    expect(estimateIsExact(0, 0, 4)).toBe(false);
  });

  it('nähert π mit vielen Zufallspunkten an (Startwert fest)', () => {
    const rnd = seededRandom(12345);
    const n = 200_000;
    let k = 0;
    for (let i = 0; i < n; i++) if (insideQuarterCircle(rnd(), rnd())) k++;
    // 95 %-Bereich bei 200 000 Punkten: ±0,0072; großzügig mit dreifacher Breite
    expect(Math.abs(estimatePi(k, n) - Math.PI)).toBeLessThan(3 * piFunnel(n));
  });
});

describe('Monte-Carlo π: Trichter (95 %-Bereich)', () => {
  it('Halbbreite 1,96 · 4 · √(p(1 − p)/n) ≈ 3,22/√n', () => {
    expect(piFunnel(1)).toBeCloseTo(3.2187, 3);
    expect(piFunnel(100_000)).toBeCloseTo(0.01018, 4);
    expect(piFunnel(1000)).toBeCloseTo(0.1018, 3);
  });

  it('schrumpft mit 1/√n: 100-mal mehr Punkte, 10-mal schmaler (Aufgabe 3)', () => {
    expect(piFunnel(100_000) / piFunnel(10_000_000)).toBeCloseTo(10, 10);
    expect(piFunnel(1000) / piFunnel(25_000)).toBeCloseTo(5, 10);
  });

  it('etwa 10 Millionen Punkte für ±0,001', () => {
    const n = Math.ceil((piFunnel(1) / 0.001) ** 2);
    expect(n).toBeGreaterThan(10_000_000);
    expect(n).toBeLessThan(10_500_000);
  });

  it('ohne Punkte die volle Breite 4', () => {
    expect(piFunnel(0)).toBe(4);
  });

  it('enthält in Versuchsreihen mit Startwert etwa 95 % der Schätzwerte', () => {
    const rnd = seededRandom(7);
    const n = 1000;
    let inside = 0;
    const runs = 2000;
    for (let r = 0; r < runs; r++) {
      let k = 0;
      for (let i = 0; i < n; i++) if (insideQuarterCircle(rnd(), rnd())) k++;
      if (Math.abs(estimatePi(k, n) - Math.PI) <= piFunnel(n)) inside++;
    }
    expect(inside / runs).toBeGreaterThan(0.93);
    expect(inside / runs).toBeLessThan(0.97);
  });
});

describe('Teich ausmessen', () => {
  it('Trapezformel: Rechteck 4 × 3 und Dreieck', () => {
    expect(polygonArea([[0, 0], [4, 0], [4, 3], [0, 3]])).toBe(12);
    expect(polygonArea([[0, 0], [4, 0], [0, 3]])).toBe(6);
  });

  it('alle Teiche liegen in der Wiese und haben plausible Flächen', () => {
    for (let shape = 1; shape <= POND_COUNT; shape++) {
      const outline = pondOutline(shape);
      for (const [x, y] of outline) {
        expect(x).toBeGreaterThan(2);
        expect(x).toBeLessThan(MEADOW_W - 2);
        expect(y).toBeGreaterThan(2);
        expect(y).toBeLessThan(MEADOW_H - 2);
      }
      expect(polygonArea(outline)).toBeGreaterThan(1500);
      expect(polygonArea(outline)).toBeLessThan(2600);
    }
  });

  it('Schätzung k/n · 8000 m²; mit vielen Punkten nah an der wahren Fläche', () => {
    expect(pondEstimate(105, 500)).toBe(1680);
    expect(pondEstimate(0, 0)).toBeNaN();
    const outline = pondOutline(1);
    const pts = meadowPoints(100_000, seededRandom(3));
    const k = pts.filter(([x, y]) => pointInPolygon(x, y, outline)).length;
    expect(Math.abs(pondEstimate(k, pts.length) - polygonArea(outline))).toBeLessThan(40);
  });
});

describe('Wie genau? (Binomialverteilung)', () => {
  it('Umkehrmethode: n = 2, p = 0,5 hat die Stufen 1/4 und 3/4', () => {
    const draw = binomialSampler(2, 0.5);
    expect([draw(0.2), draw(0.3), draw(0.7), draw(0.8)]).toEqual([0, 1, 1, 2]);
  });

  it('Mittelwert und Streuung passen, auch für n = 10 000', () => {
    for (const n of [10, 10_000]) {
      const values = piEstimates(n, 4000, seededRandom(9));
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
      const p = Math.PI / 4;
      expect(Math.abs(mean - Math.PI)).toBeLessThan(0.05);
      expect(sd / (4 * Math.sqrt((p * (1 - p)) / n))).toBeCloseTo(1, 1);
    }
  });

  it('mittlere 95 %: von 1 bis 200 bleiben 6 bis 195', () => {
    expect(middle95(Array.from({ length: 200 }, (_, i) => i + 1))).toEqual([6, 195]);
  });
});

describe('Raster oder Zufall?', () => {
  it('Gitter mit 20 × 20 Punkten: 316 Treffer (Aufgabe 4)', () => {
    expect(gridPoints(2)).toEqual([[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]);
    expect(quarterHits(gridPoints(20))).toBe(316);
  });

  it('schiefer Zufall überschätzt π deutlich', () => {
    const pts = randomPoints(50_000, seededRandom(4), BIAS);
    expect(estimatePi(quarterHits(pts), pts.length)).toBeGreaterThan(3.45);
  });
});

describe('Kugel im Würfel', () => {
  it('π ≈ 6 · k/n', () => {
    expect(insideBall(1, 0, 0)).toBe(true);
    expect(insideBall(0.6, 0.6, 0.6)).toBe(false);
    expect(ballEstimate(306, 600)).toBeCloseTo(3.06, 12);
  });
});

describe('Üben', () => {
  it('14 Arten in zwei Stufen, Lösung wird beim Prüfen anerkannt', () => {
    for (const level of [1, 2] as const) {
      const types = new Set<string>();
      for (let q = 1; q <= 70; q++) {
        const task = makeTask(q, level);
        types.add(task.type);
        expect(checkTask(task, String(task.answer).replace('.', ',')).ok, `${level}/${q}`).toBe(true);
        expect(checkTask(task, '').got).toBeNull();
        if (task.options) expect(new Set(task.options.map((o) => o.de)).size).toBe(task.options.length);
        for (const text of [task.question, task.hint, ...task.solution]) expect(`${text.de}${text.en}`).not.toMatch(/undefined|NaN/);
      }
      expect(types.size).toBe(7);
    }
  });

  it('Rechnungen: Nadelformel, Genauigkeit, Tausenderpunkt', () => {
    const needle = makeTask(2, 2);
    const [, l, d, n, k] = needle.question.de.match(/Länge (\d+) cm.*Abstand (\d+) cm\. Von (\d+) Nadeln kreuzen (\d+)/)!.map(Number);
    expect(needle.answer).toBeCloseTo((2 * l! * n!) / (k! * d!), 2);
    const precision = makeTask(3, 2);
    expect(precision.type).toBe('precision');
    expect(checkTask(precision, precision.answer.toLocaleString('de-DE')).ok).toBe(true);
  });

  it('alle fünf Fehlvorstellungen kommen vor', () => {
    const questions = new Set([0, 1, 2, 3, 4].map((i) => makeTask(5 + 7 * i, 2).question.de));
    expect(questions.size).toBe(5);
  });
});
