import { describe, expect, it } from 'vitest';
import {
  apparent,
  bracket,
  checkTask,
  closestStandard,
  cmf,
  concentration,
  deltaE,
  deltaEPair,
  deltaEWater,
  DYES,
  dyeById,
  epsilon,
  extinction,
  extinctionFromT,
  EYE_DE,
  eyeLimit,
  linearFit,
  measured,
  PATH_SIDE,
  PATH_TOP,
  rgbHex,
  SAMPLES,
  solutionRGB,
  solutionXYZ,
  STANDARDS,
  toLab,
  TASK_KINDS,
  taskFor,
  transmission,
  wavelengthColor,
} from '../src/simulations/chemie/fotometrie/model';

describe('Fotometrie: Lambert-Beer', () => {
  it('E = ε·c·d und T = 10^−E', () => {
    expect(extinction(2400, 0.5e-3, 1)).toBeCloseTo(1.2, 10);
    expect(transmission(1)).toBeCloseTo(0.1, 10);
    expect(transmission(2)).toBeCloseTo(0.01, 10);
    expect(extinctionFromT(0.5)).toBeCloseTo(0.30103, 4);
    expect(concentration(1.2, 2400, 1)).toBeCloseTo(0.5e-3, 10);
  });

  it('doppelte Schichtdicke: E doppelt, T quadriert', () => {
    const E1 = extinction(74000, 10e-6, 1);
    const E2 = extinction(74000, 10e-6, 2);
    expect(E2).toBeCloseTo(2 * E1, 10);
    expect(transmission(E2)).toBeCloseTo(transmission(E1) ** 2, 10);
  });

  it('Spektrum hat Maximum bei λmax', () => {
    for (const d of DYES) {
      expect(epsilon(d, d.lmax)).toBeCloseTo(d.eps, 6);
      expect(epsilon(d, d.lmax + 60)).toBeLessThan(d.eps);
      expect(epsilon(d, d.lmax - 60)).toBeLessThan(d.eps);
    }
  });

  it('Stammlösungen liegen bei 1 cm im gut messbaren Bereich', () => {
    for (const d of DYES) {
      const E = extinction(d.eps, d.stock, 1);
      expect(E).toBeGreaterThan(1);
      expect(E).toBeLessThan(1.6);
    }
  });

  it('Streulicht: kleine E fast unverändert, große E deutlich zu klein', () => {
    expect(apparent(0.2)).toBeCloseTo(0.2, 2);
    expect(apparent(0)).toBeCloseTo(0, 10);
    expect(apparent(3)).toBeLessThan(2.5);
    expect(apparent(3)).toBeGreaterThan(apparent(2));
  });

  it('Kalibriergerade ist linear und trifft die Probe', () => {
    const d = dyeById('kmno4');
    const ys = STANDARDS.map((pc, k) => measured(d, d.eps, pc, 1, k));
    const fit = linearFit(STANDARDS, ys);
    expect(fit.r2).toBeGreaterThan(0.999);
    expect(fit.slope).toBeCloseTo(0.012, 3);
    const E = measured(d, d.eps, 37, 1, 7);
    expect((E - fit.intercept) / fit.slope).toBeCloseTo(37, 0);
  });

  it('Wellenlängenfarben', () => {
    expect(wavelengthColor(650)[0]).toBe(255);
    expect(wavelengthColor(530)[1]).toBe(255);
    expect(wavelengthColor(460)[2]).toBe(255);
  });
});

describe('Fotometrie: Aufgaben', () => {
  it('alle Aufgabenarten kommen vor und sind lösbar', () => {
    const kinds = new Set<string>();
    for (let n = 1; n <= 48; n++) {
      const t = taskFor(n);
      kinds.add(t.kind);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer + 50 + 3 * t.tol))).toBe(false);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
  });

  it('leere Eingabe ist ungültig', () => {
    expect(checkTask(taskFor(1), '')).toBeNull();
    expect(checkTask(taskFor(1), 'abc')).toBeNull();
  });

  it('Aufgabe ist reproduzierbar', () => {
    expect(taskFor(5)).toEqual(taskFor(5));
  });
});

describe('Fotometrie: Farbvergleich mit dem Auge', () => {
  const white: [number, number, number] = [1, 1, 1];

  it('Normspektralwerte: Maxima an der richtigen Stelle', () => {
    // ȳ (Hellempfindlichkeit) hat sein Maximum bei etwa 555–570 nm
    let best = 0;
    let at = 0;
    for (let l = 400; l <= 700; l++) {
      const y = cmf(l)[1];
      if (y > best) {
        best = y;
        at = l;
      }
    }
    expect(at).toBeGreaterThan(550);
    expect(at).toBeLessThan(575);
    expect(cmf(445)[2]).toBeGreaterThan(cmf(600)[2]);
    expect(cmf(600)[0]).toBeGreaterThan(cmf(500)[0]);
  });

  it('Wasser ist weiß, Lab-Weißpunkt L* = 100', () => {
    const d = dyeById('kmno4');
    const xyz = solutionXYZ(d, 0, 1.5);
    xyz.forEach((v) => expect(v).toBeCloseTo(1, 10));
    const [L0, a0, b0] = toLab(white);
    expect(L0).toBeCloseTo(100, 6);
    expect(a0).toBeCloseTo(0, 6);
    expect(b0).toBeCloseTo(0, 6);
    expect(rgbHex(solutionRGB(d, 0, 1.5))).toBe('#ffffff');
    expect(deltaEWater(d, 0, 1.5)).toBeCloseTo(0, 6);
  });

  it('Farbton passt zum absorbierten Licht', () => {
    const rgb = (id: string) => solutionRGB(dyeById(id), dyeById(id).stock, PATH_SIDE);
    const [r1, g1, b1] = rgb('kmno4'); // absorbiert Grün → violett
    expect(g1).toBeLessThan(r1);
    expect(g1).toBeLessThan(b1);
    const [r2, , b2] = rgb('kupfer'); // absorbiert Orange/Rot → blau
    expect(b2).toBeGreaterThan(r2 + 100);
    const [r3, g3, b3] = rgb('tartrazin'); // absorbiert Blau → gelb
    expect(r3).toBeGreaterThan(b3 + 100);
    expect(g3).toBeGreaterThan(b3 + 100);
    const [r4, , b4] = rgb('mblau'); // absorbiert Rot → blau
    expect(b4).toBeGreaterThan(r4 + 100);
  });

  it('mehr Konzentration oder Schichtdicke: dunkler und weiter weg von Wasser', () => {
    for (const d of DYES) {
      let last = -1;
      for (const pct of [0, 5, 20, 50, 100]) {
        const e = deltaEWater(d, pct, PATH_SIDE);
        expect(e).toBeGreaterThan(last);
        last = e;
      }
      const Ls = toLab(solutionXYZ(d, d.stock * 0.5, PATH_SIDE))[0];
      const Lt = toLab(solutionXYZ(d, d.stock * 0.5, PATH_TOP))[0];
      expect(Lt).toBeLessThan(Ls);
    }
  });

  it('Farbabstand ist symmetrisch und null für gleiche Lösungen', () => {
    const d = dyeById('kupfer');
    expect(deltaEPair(d, 40, 40, PATH_SIDE)).toBeCloseTo(0, 10);
    expect(deltaEPair(d, 20, 60, PATH_SIDE)).toBeCloseTo(deltaEPair(d, 60, 20, PATH_SIDE), 10);
    expect(deltaE([50, 0, 0], [50, 3, 4])).toBeCloseTo(5, 10);
  });

  it('Nachweisgrenze: genau an der Schwelle des Auges', () => {
    for (const d of DYES) {
      const lim = eyeLimit(d, PATH_SIDE);
      expect(Number.isFinite(lim)).toBe(true);
      expect(deltaEWater(d, lim, PATH_SIDE)).toBeCloseTo(EYE_DE, 2);
      expect(deltaEWater(d, lim * 0.9, PATH_SIDE)).toBeLessThan(EYE_DE);
    }
  });

  it('von oben (10 cm) etwa 1,5/10 der Nachweisgrenze von der Seite', () => {
    for (const d of DYES) {
      const ratio = eyeLimit(d, PATH_TOP) / eyeLimit(d, PATH_SIDE);
      expect(ratio).toBeGreaterThan(0.12);
      expect(ratio).toBeLessThan(0.18);
    }
    // Kaliumpermanganat: Richtwert um 1 mg/L (≈ 6 µmol/L) von der Seite
    const k = dyeById('kmno4');
    const cSide = (k.stock * eyeLimit(k, PATH_SIDE)) / 100;
    expect(cSide * 1e6).toBeGreaterThan(3);
    expect(cSide * 1e6).toBeLessThan(12);
  });

  it('Vergleichsreihe: Nachbarn und ähnlichster Standard', () => {
    expect(bracket(37)).toEqual([20, 40]);
    expect(bracket(40)).toEqual([40, 40]);
    expect(bracket(81)).toEqual([80, 100]);
    expect(bracket(0)).toEqual([0, 0]);
    for (const d of DYES) {
      for (const s of SAMPLES) {
        const best = closestStandard(d, s, PATH_SIDE);
        const [lo, hi] = bracket(s);
        expect([lo, hi]).toContain(best);
      }
    }
  });

  it('von oben gehen kräftige Lösungen ineinander über', () => {
    const k = dyeById('kmno4');
    expect(deltaEPair(k, 80, 100, PATH_SIDE)).toBeGreaterThan(EYE_DE);
    expect(deltaEPair(k, 80, 100, PATH_TOP)).toBeLessThan(EYE_DE);
  });

  it('Farbe immer im Bildschirm-Farbraum', () => {
    for (const d of DYES) {
      for (const pct of [0, 1, 10, 50, 100, 200]) {
        for (const path of [PATH_SIDE, PATH_TOP]) {
          const c = solutionRGB(d, (d.stock * pct) / 100, path);
          c.forEach((v) => {
            expect(Number.isInteger(v)).toBe(true);
            expect(v).toBeGreaterThanOrEqual(0);
            expect(v).toBeLessThanOrEqual(255);
          });
          expect(rgbHex(c)).toMatch(/^#[0-9a-f]{6}$/);
        }
      }
    }
  });

  it('Farbvergleich-Aufgaben stehen hinten: alte Aufgabennummern bleiben', () => {
    expect(TASK_KINDS.slice(0, 12)).toEqual(['colour', 'tToE', 'lambda', 'double', 'blank', 'eToT', 'conc', 'calib', 'eps', 'dilute', 'linear', 'unit']);
    expect(taskFor(13).kind).toBe('eye');
    expect(taskFor(14).kind).toBe('nessler');
    const t = taskFor(15);
    expect(t.kind).toBe('lod');
    expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
  });
});
