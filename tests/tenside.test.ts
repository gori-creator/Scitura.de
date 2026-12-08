import { describe, expect, it } from 'vitest';
import { checkTask, CLIP_LIMIT, CMC, clipFloats, contactAngle, coverage, hardnessRange, hardWater, makeTask, micelleConc, soapLimitDh, surfaceTension, SURFACTANTS, TASK_KINDS, taskFor, washStep } from '../src/simulations/chemie/tenside/model';

describe('Tenside', () => {
  it('Oberflächenspannung: Wasser, CMC, darüber konstant', () => {
    expect(surfaceTension(0)).toBeCloseTo(72.8, 6);
    expect(surfaceTension(CMC)).toBeCloseTo(39.0, 1);
    expect(surfaceTension(15)).toBeCloseTo(surfaceTension(CMC), 9);
    expect(surfaceTension(1)).toBeGreaterThan(surfaceTension(2));
    expect(coverage(CMC)).toBeGreaterThan(0.98);
    expect(micelleConc(CMC)).toBe(0);
    expect(micelleConc(CMC + 6.2)).toBeCloseTo(0.1, 6);
  });

  it('Büroklammer sinkt erst unter der Grenze', () => {
    expect(clipFloats(0)).toBe(true);
    expect(clipFloats(CMC)).toBe(false);
    let c = 0;
    while (clipFloats(c)) c += 0.01;
    expect(surfaceTension(c)).toBeLessThan(CLIP_LIMIT);
    expect(c).toBeGreaterThan(0.5);
    expect(c).toBeLessThan(2);
  });

  it('hartes Wasser: Fällung, Grenze bei 14 °dH, Härtebereiche', () => {
    expect(hardWater(0, 'seife', false).freeShare).toBe(1);
    expect(soapLimitDh()).toBeCloseTo(14.02, 1);
    expect(hardWater(20, 'seife', false).free).toBe(0);
    expect(hardWater(10, 'seife', false).precipitated).toBeCloseTo(2 * 10 * 0.1783 * 0.1, 9);
    expect(hardWater(20, 'synth', false).freeShare).toBe(1);
    expect(hardWater(0, 'seife', true).acid).toBe(0.5);
    expect(hardnessRange(8)).toBe('weich');
    expect(hardnessRange(10)).toBe('mittel');
    expect(hardnessRange(15)).toBe('hart');
  });

  it('Waschvorgang: Schritte und Randwinkel', () => {
    expect(washStep(0)).toBe(0);
    expect(washStep(0.3)).toBe(1);
    expect(washStep(0.5)).toBe(2);
    expect(washStep(1)).toBe(3);
    expect(contactAngle(0)).toBe(35);
    expect(contactAngle(1)).toBe(180);
  });

  it('Tenside vollständig', () => {
    for (const s of SURFACTANTS) {
      expect(s.formula.length).toBeGreaterThan(3);
      expect(s.use.en.length).toBeGreaterThan(10);
    }
    expect(SURFACTANTS.filter((s) => s.hardSensitive).map((s) => s.id)).toEqual(['seife']);
  });

  it('Aufgaben: alle Arten, lösbar', () => {
    expect(new Set(TASK_KINDS).size).toBe(12);
    for (let n = 1; n <= 48; n++) {
      const t = taskFor(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % 12]);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer + 7))).toBe(false);
    }
    const r = () => 0.3;
    expect(makeTask('sigma', r).answer).toBeGreaterThan(40);
  });
});
