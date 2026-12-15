import { describe, expect, it } from 'vitest';
import {
  accumulation,
  activeEnzyme,
  ENZYME_BLOCKED,
  atomEconomy,
  concentration,
  curveStats,
  decomposedImpurity,
  decompositionBalanced,
  isViolet,
  MTC,
  molar,
  OLD_TABLET_DECOMPOSED,
  remainingAfter,
  singleDose,
  SITES,
  STAGES,
  synthesis,
  synthesisBalanced,
  tMaxSingle,
  unchargedCount,
  unchargedFraction,
  verdict,
  violetIntensity,
  yieldFraction,
  type Dosing,
} from '../src/simulations/chemie/arzneimittel/model';

const base: Dosing = { dose: 500, interval: 6, count: 1, halfLife: 2, retard: false };

describe('Arzneimittel: Synthese', () => {
  it('Molmassen wie im Steckbrief', () => {
    expect(molar('salicylic')).toBeCloseTo(138.12, 1);
    expect(molar('anhydride')).toBeCloseTo(102.09, 1);
    expect(molar('ass')).toBeCloseTo(180.16, 1);
    expect(molar('acetic')).toBeCloseTo(60.05, 1);
  });
  it('Gleichungen ausgeglichen (Synthese und Zersetzung)', () => {
    expect(synthesisBalanced()).toBe(true);
    expect(decompositionBalanced()).toBe(true);
  });
  it('Atomökonomie 75,0 %', () => {
    expect(atomEconomy() * 100).toBeCloseTo(75.0, 1);
  });
  it('2,00 g Salicylsäure ergeben 2,609 g ASS', () => {
    const r = synthesis(2, 1);
    expect(r.n).toBeCloseTo(0.01448, 5);
    expect(r.theoretical).toBeCloseTo(2.609, 3);
    expect(r.leftover).toBe(0);
    expect(r.impurity).toBe(0);
  });
  it('Ausbeute 2,10 g von 2,00 g: 80,5 %', () => {
    expect(yieldFraction(2, 2.1) * 100).toBeCloseTo(80.5, 1);
  });
  it('Massenerhaltung: Salicylsäure + Anhydrid = ASS + Essigsäure', () => {
    const r = synthesis(3, 0.7);
    const used = 3 * 0.7 + r.n * 0.7 * molar('anhydride');
    expect(r.ass + r.acetic).toBeCloseTo(used, 6);
  });
  it('Reinheitsprobe: reine ASS nicht violett, Rest-Salicylsäure violett', () => {
    expect(isViolet(0)).toBe(false);
    expect(violetIntensity(0)).toBe(0);
    expect(isViolet(synthesis(2, 0.8).impurity)).toBe(true);
    expect(isViolet(1)).toBe(true);
    expect(violetIntensity(0.5)).toBeGreaterThan(violetIntensity(0.1));
  });
  it('alte Tablette enthält Salicylsäure und färbt violett', () => {
    const imp = decomposedImpurity(OLD_TABLET_DECOMPOSED);
    expect(imp).toBeGreaterThan(0.2);
    expect(imp).toBeLessThan(0.3);
    expect(isViolet(imp)).toBe(true);
    expect(decomposedImpurity(0)).toBe(0);
  });
});

describe('Arzneimittel: Aufnahme', () => {
  it('Anteil ungeladene ASS: Magen 99,0 %, Darm 0,10 %, Blut 0,013 %', () => {
    expect(unchargedFraction(SITES.magen.ph) * 100).toBeCloseTo(99.0, 1);
    expect(unchargedFraction(SITES.darm.ph) * 100).toBeCloseTo(0.1, 2);
    expect(unchargedFraction(SITES.blut.ph) * 100).toBeCloseTo(0.0126, 3);
  });
  it('bei pH = pKs genau die Hälfte', () => {
    expect(unchargedFraction(3.5)).toBeCloseTo(0.5, 9);
  });
  it('Teilchenbild: 99 von 100 im Magen, 0 im Blut', () => {
    expect(unchargedCount(1.5)).toBe(99);
    expect(unchargedCount(7.4)).toBe(0);
  });
});

describe('Arzneimittel: Enzym und Entwicklung', () => {
  it('Blutplättchen bilden kein neues Enzym', () => {
    expect(ENZYME_BLOCKED).toBe(0.9);
    expect(activeEnzyme(ENZYME_BLOCKED, 6, true)).toBeCloseTo(0.55, 9);
    expect(activeEnzyme(ENZYME_BLOCKED, 24, false)).toBeCloseTo(0.1, 9);
    expect(activeEnzyme(0.9, 24, false)).toBeCloseTo(0.1, 9);
    expect(activeEnzyme(0.9, 0, true)).toBeCloseTo(0.1, 9);
    expect(activeEnzyme(0.9, 24, true)).toBeGreaterThan(0.9);
  });
  it('sieben Stufen, Phase I vor II vor III vor Zulassung', () => {
    const ids = STAGES.map((s) => s.id);
    expect(ids.length).toBe(7);
    expect(ids.indexOf('phase1')).toBeLessThan(ids.indexOf('phase2'));
    expect(ids.indexOf('phase2')).toBeLessThan(ids.indexOf('phase3'));
    expect(ids.indexOf('phase3')).toBeLessThan(ids.indexOf('zulassung'));
  });
});

describe('Arzneimittel: Pharmakokinetik', () => {
  it('500 mg: Höchstwert 8,05 mg/L nach 1,27 h', () => {
    const tm = tMaxSingle(2, false);
    expect(tm).toBeCloseTo(1.27, 2);
    expect(singleDose(tm, 500, 2, false)).toBeCloseTo(8.05, 2);
    const s = curveStats(base);
    expect(s.cmax).toBeCloseTo(8.05, 2);
    expect(s.tmax).toBeCloseTo(1.27, 1);
  });
  it('500 mg: im Fenster von 0,27 h bis 4,02 h (3,7 h)', () => {
    const s = curveStats(base);
    expect(s.onset!).toBeCloseTo(0.27, 1);
    expect(s.inWindow).toBeCloseTo(3.74, 1);
    expect(verdict(base)).toBe('ok');
  });
  it('doppelte Dosis: Höchstwert 16,1 mg/L über der Giftgrenze, Wirkdauer nicht doppelt', () => {
    const d = { ...base, dose: 1000 };
    const s = curveStats(d);
    expect(s.cmax).toBeCloseTo(16.1, 1);
    expect(s.cmax).toBeGreaterThan(MTC);
    expect(verdict(d)).toBe('toxic');
    const single = curveStats(base).effective;
    expect(s.effective).toBeLessThan(2 * single);
    // etwa eine Halbwertszeit länger
    expect(s.effective - single).toBeGreaterThan(1.5);
    expect(s.effective - single).toBeLessThan(2.5);
  });
  it('Anreicherungsfaktor 1,33 (τ 4 h) und 2,0 (τ 2 h)', () => {
    expect(accumulation(2, 4)).toBeCloseTo(1.333, 3);
    expect(accumulation(2, 2)).toBeCloseTo(2, 9);
  });
  it('zu früh nachgenommen (alle 2 h, 4 Tabletten) wird giftig, alle 6 h nicht', () => {
    expect(verdict({ ...base, interval: 2, count: 4 })).toBe('toxic');
    expect(verdict({ ...base, interval: 6, count: 4 })).toBe('ok');
  });
  it('Retard: späterer und niedrigerer Höchstwert', () => {
    const r = curveStats({ ...base, retard: true });
    const f = curveStats(base);
    expect(r.tmax).toBeGreaterThan(f.tmax);
    expect(r.cmax).toBeLessThan(f.cmax);
  });
  it('längere Halbwertszeit reichert an', () => {
    const slow = curveStats({ ...base, halfLife: 6, count: 4 });
    const fast = curveStats({ ...base, halfLife: 2, count: 4 });
    expect(slow.cmax).toBeGreaterThan(fast.cmax);
  });
  it('Überlagerung: zweite Gabe addiert sich', () => {
    const d = { ...base, count: 2, interval: 3 };
    expect(concentration(4, d)).toBeCloseTo(singleDose(4, 500, 2, false) + singleDose(1, 500, 2, false), 9);
    expect(concentration(-1, d)).toBe(0);
  });
  it('nach drei Halbwertszeiten 12,5 %', () => {
    expect(remainingAfter(3)).toBeCloseTo(0.125, 9);
  });
});
