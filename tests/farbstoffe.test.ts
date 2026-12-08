import { describe, expect, it } from 'vitest';
import {
  baseFraction,
  boxLevels,
  checkTask,
  colorRange,
  DYES,
  indicatorBands,
  indicatorById,
  perceivedColor,
  photonEV,
  polyeneBands,
  polyeneLambda,
  TASK_KINDS,
  taskFor,
} from '../src/simulations/chemie/farbstoffe/model';

describe('Farbstoffe: Modell', () => {
  it('längere Konjugation → größeres λmax', () => {
    for (let n = 2; n <= 12; n++) expect(polyeneLambda(n)).toBeGreaterThan(polyeneLambda(n - 1));
    expect(polyeneLambda(2)).toBe(217);
    expect(polyeneLambda(11)).toBe(450);
  });

  it('HOMO-LUMO-Abstand schrumpft mit n', () => {
    const gap = (n: number) => {
      const { levels, homo } = boxLevels(n);
      return levels[homo + 1]! - levels[homo]!;
    };
    expect(gap(6)).toBeLessThan(gap(3));
  });

  it('Farben aus dem Spektrum', () => {
    // kurze Polyene: farblos (weiß)
    const c2 = perceivedColor(polyeneBands(2));
    expect(Math.min(...c2)).toBeGreaterThan(240);
    // β-Carotin: orange (viel Rot, wenig Blau)
    const car = perceivedColor(DYES.find((d) => d.id === 'carotin')!.bands);
    expect(car[0]).toBeGreaterThan(car[2] + 100);
    // Chlorophyll: grün
    const chl = perceivedColor(DYES.find((d) => d.id === 'chlorophyll')!.bands);
    expect(chl[1]).toBeGreaterThan(chl[0]);
    expect(chl[1]).toBeGreaterThan(chl[2]);
    // Indigo: blau
    const ind = perceivedColor(DYES.find((d) => d.id === 'indigo')!.bands);
    expect(ind[2]).toBeGreaterThan(ind[0]);
  });

  it('Komplementärfarben', () => {
    expect(colorRange(530)!.comp.de).toBe('Purpur');
    expect(colorRange(450)!.comp.de).toBe('Gelb');
    expect(colorRange(300)).toBeNull();
  });

  it('Indikatoren', () => {
    expect(baseFraction(7.1, 7.1)).toBeCloseTo(0.5, 10);
    const pp = indicatorById('pp');
    expect(Math.min(...perceivedColor(indicatorBands(pp, 4)))).toBeGreaterThan(235);
    const pink = perceivedColor(indicatorBands(pp, 12));
    expect(pink[1]).toBeLessThan(pink[0] - 60);
    const btb = indicatorById('btb');
    const blue = perceivedColor(indicatorBands(btb, 11));
    expect(blue[2]).toBeGreaterThan(blue[0]);
  });

  it('Photonenenergie', () => {
    expect(photonEV(620)).toBeCloseTo(2.0, 2);
  });
});

describe('Farbstoffe: Aufgaben', () => {
  it('alle Aufgabenarten kommen vor und sind lösbar', () => {
    const kinds = new Set<string>();
    for (let n = 1; n <= 48; n++) {
      const t = taskFor(n);
      kinds.add(t.kind);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer + 50 + 3 * t.tol))).toBe(false);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
    expect(checkTask(taskFor(1), '')).toBeNull();
  });
});
