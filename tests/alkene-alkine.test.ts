import { describe, expect, it } from 'vitest';
import { MEAN_BOND_ENTHALPY } from '../src/sim-core/chem';
import { BONDS, bp, checkTask, FAMILIES, frameFormula, frameGeometry, hCount, ISOMER_SETS, makeTask, molarMass, seriesFrame, seriesName, TASK_KINDS } from '../src/simulations/chemie/alkene-alkine/model';

describe('alkene-alkine: Reihen', () => {
  it('Formeln, Namen, Massen', () => {
    expect([hCount('an', 2), hCount('en', 2), hCount('in', 2)]).toEqual([6, 4, 2]);
    expect(seriesName('en', 2).de).toBe('Ethen');
    expect(seriesName('in', 3).en).toBe('propyne');
    expect(seriesName('en', 5).de).toBe('Pent-1-en');
    expect(seriesName('in', 4).en).toBe('but-1-yne');
    expect(molarMass('in', 2)).toBeCloseTo(26.04, 2);
    expect(molarMass('en', 2)).toBeCloseTo(28.05, 2);
  });
  it('Bindungen werden mit der Ordnung kürzer und stärker', () => {
    expect(BONDS.an.length).toBeGreaterThan(BONDS.en.length);
    expect(BONDS.en.length).toBeGreaterThan(BONDS.in.length);
    expect(BONDS.en.energy).toBeLessThan(2 * BONDS.an.energy);
    expect(BONDS.in.energy).toBeLessThan(3 * BONDS.an.energy);
  });
  it('Bindungsenthalpien stammen aus der gemeinsamen Tabelle (612 / 837 kJ/mol)', () => {
    expect(BONDS.an.energy).toBe(MEAN_BOND_ENTHALPY['C-C']);
    expect(BONDS.en.energy).toBe(612);
    expect(BONDS.in.energy).toBe(837);
  });
  it('Aufgabe zur Isomerenzahl fragt nur nach Alkenen bzw. Alkinen (C₅H₈ hat auch Diene)', () => {
    const k = TASK_KINDS.indexOf('isoCount') + 1;
    for (let i = 0; i < 12; i++) {
      const t = makeTask(k + i * TASK_KINDS.length);
      expect(t.text.de).toMatch(/Alkine|Alkene/);
      expect(t.text.en).toMatch(/alkynes|alkenes/);
      expect(t.answer).toBe(t.text.de.includes('C₄H₈') ? 4 : t.text.de.includes('C₅H₈') ? 3 : t.answer);
    }
  });
  it('Aufgabe zur Bindungsstärke nennt 612 kJ/mol', () => {
    const t = makeTask(TASK_KINDS.indexOf('energy') + 1);
    expect(t.text.de).toContain('612');
    expect(t.solution.de).toContain('612');
  });
  it('Siedetemperatur steigt mit der Kettenlänge', () => {
    for (const f of FAMILIES) for (let n = 3; n <= 6; n++) expect(bp(f, n)).toBeGreaterThan(bp(f, n - 1));
  });
  it('Gerüste der Reihe passen zur Formel', () => {
    for (const f of FAMILIES)
      for (let n = 2; n <= 6; n++) {
        const fr = seriesFrame(f, n);
        expect(frameFormula(fr)).toEqual({ c: n, h: hCount(f, n) });
      }
  });
});

describe('alkene-alkine: Isomere', () => {
  it('Summenformeln stimmen, Namen verschieden', () => {
    for (const set of ISOMER_SETS) {
      for (const fr of set.list) expect(frameFormula(fr), fr.id).toEqual({ c: set.n, h: hCount(set.family, set.n) });
      expect(new Set(set.list.map((x) => x.name.de)).size).toBe(set.list.length);
    }
    expect(ISOMER_SETS.map((s) => s.list.length)).toEqual([4, 6, 2, 3]);
  });
  it('Geometrie: Bindungslänge 1, Abstände, cis/trans, linear', () => {
    for (const set of ISOMER_SETS)
      for (const fr of set.list) {
        const { P, bonds } = frameGeometry(fr);
        for (const [a, b] of bonds) expect(Math.hypot(P[a]!.x - P[b]!.x, P[a]!.y - P[b]!.y)).toBeCloseTo(1, 6);
        for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) expect(Math.hypot(P[a]!.x - P[b]!.x, P[a]!.y - P[b]!.y), fr.id).toBeGreaterThan(0.9);
      }
    const d03 = (id: string) => {
      const fr = ISOMER_SETS[0]!.list.find((x) => x.id === id)!;
      const { P } = frameGeometry(fr);
      return Math.hypot(P[0]!.x - P[3]!.x, P[0]!.y - P[3]!.y);
    };
    expect(d03('cisbut2en')).toBeLessThan(d03('transbut2en'));
    const { P } = frameGeometry(ISOMER_SETS[2]!.list[1]!);
    // But-2-in: alle vier C auf einer Linie
    expect(Math.hypot(P[0]!.x - P[3]!.x, P[0]!.y - P[3]!.y)).toBeCloseTo(3, 6);
  });
});

describe('alkene-alkine: Aufgaben', () => {
  it('alle Arten lösbar', () => {
    for (let n = 1; n <= TASK_KINDS.length * 3; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % TASK_KINDS.length]);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(t.choices.length).toBeGreaterThanOrEqual(3);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      }
    }
  });
});
