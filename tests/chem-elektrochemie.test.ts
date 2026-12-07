import { describe, expect, it } from 'vitest';
import {
  checkBalance,
  equationText,
  galvanicReaction,
  halfCellById,
  halfCellSpeciesState,
  HALF_CELLS,
  parseFormula,
  withHalfCellStates,
  type HalfCell,
} from '../src/sim-core/chem';

const hc = (id: string): HalfCell => {
  const c = halfCellById(id);
  if (!c) throw new Error(id);
  return c;
};

describe('galvanicReaction: zwei Halbzellen verbinden', () => {
  it('Daniell-Element: Zn + Cu²⁺ → Zn²⁺ + Cu, z = 2, ΔE° = 1,10 V', () => {
    const r = galvanicReaction(hc('cu'), hc('zn'));
    expect(equationText(r.overall)).toBe('Cu²⁺ + Zn → Cu + Zn²⁺');
    expect(r.z).toBe(2);
    expect(r.dE0).toBeCloseTo(1.1, 10);
    expect(equationText(r.oxidation)).toBe('Zn → Zn²⁺ + 2 e⁻');
    expect(equationText(r.reduction)).toBe('Cu²⁺ + 2 e⁻ → Cu');
  });

  it('Zn/Ag: Silber-Teilgleichung mal 2, ΔE° bleibt 1,56 V', () => {
    const r = galvanicReaction(hc('ag'), hc('zn'));
    expect(r.cathodeFactor).toBe(2);
    expect(r.anodeFactor).toBe(1);
    expect(equationText(r.overall)).toBe('2 Ag⁺ + Zn → 2 Ag + Zn²⁺');
    expect(r.dE0).toBeCloseTo(1.56, 10);
  });

  it('Al/Cu: kgV der Elektronenzahlen ist 6', () => {
    const r = galvanicReaction(hc('cu'), hc('al'));
    expect(r.z).toBe(6);
    expect(equationText(r.overall)).toBe('3 Cu²⁺ + 2 Al → 3 Cu + 2 Al³⁺');
  });

  it('Ni/Cl₂ aus dem Unterrichtsbeispiel: 1,62 V', () => {
    const r = galvanicReaction(hc('cl2'), hc('ni'));
    expect(r.dE0).toBeCloseTo(1.62, 10);
    expect(equationText(r.overall)).toBe('Cl₂ + Ni → 2 Cl⁻ + Ni²⁺');
  });

  it('Sn²⁺/Fe³⁺ an Platin: 2 Fe³⁺ + Sn²⁺ → 2 Fe²⁺ + Sn⁴⁺, 0,62 V', () => {
    const r = galvanicReaction(hc('fe3-fe2'), hc('sn4'));
    expect(equationText(r.overall)).toBe('2 Fe³⁺ + Sn²⁺ → 2 Fe²⁺ + Sn⁴⁺');
    expect(r.dE0).toBeCloseTo(0.62, 10);
  });

  it('kürzt H⁺ und H₂O, wenn sie auf beiden Seiten stehen (Permanganat gegen Wasserstoffperoxid → O₂)', () => {
    const r = galvanicReaction(hc('mno4'), hc('o2-h2o2'));
    // 2 MnO₄⁻ + 16 H⁺ + 5 H₂O₂ → 2 Mn²⁺ + 8 H₂O + 5 O₂ + 10 H⁺ → gekürzt 6 H⁺
    expect(equationText(r.overall)).toBe('2 MnO₄⁻ + 6 H⁺ + 5 H₂O₂ → 2 Mn²⁺ + 8 H₂O + 5 O₂');
    expect(r.z).toBe(10);
  });

  it('Pb/Cu (Unterrichtsskript): 0,47 V; Kathode und Anode vertauscht ergibt −0,47 V', () => {
    expect(galvanicReaction(hc('cu'), hc('pb')).dE0).toBeCloseTo(0.47, 10);
    expect(galvanicReaction(hc('pb'), hc('cu')).dE0).toBeCloseTo(-0.47, 10);
  });

  it('jede Kombination aus der Tabelle ergibt eine ausgeglichene Gleichung ohne Elektronen', () => {
    let n = 0;
    for (const c of HALF_CELLS) {
      for (const a of HALF_CELLS) {
        if (c === a) continue;
        const r = galvanicReaction(c, a);
        const all = [...r.overall.reactants, ...r.overall.products];
        expect(all.some((t) => t.formula.electron)).toBe(false);
        expect(checkBalance(r.overall).balanced).toBe(true);
        expect(checkBalance(r.reduction).balanced).toBe(true);
        expect(checkBalance(r.oxidation).balanced).toBe(true);
        expect(r.z % c.z).toBe(0);
        expect(r.z % a.z).toBe(0);
        n++;
      }
    }
    expect(n).toBe(HALF_CELLS.length * (HALF_CELLS.length - 1));
  });

  it('Elektronen in Oxidation und Reduktion sind gleich viele (z)', () => {
    const r = galvanicReaction(hc('cr2o7'), hc('fe3-fe2'));
    const eRed = r.reduction.reactants.find((t) => t.formula.electron)!.coefficient;
    const eOx = r.oxidation.products.find((t) => t.formula.electron)!.coefficient;
    expect(eRed).toBe(6);
    expect(eOx).toBe(6);
    expect(r.z).toBe(6);
  });
});

describe('Zustandsangaben für Halbzellen-Teilchen', () => {
  it('Ionen (aq), Gase (g), Wasser (l), Metalle (s)', () => {
    expect(halfCellSpeciesState(parseFormula('Zn^2+'))).toBe('aq');
    expect(halfCellSpeciesState(parseFormula('Zn'))).toBe('s');
    expect(halfCellSpeciesState(parseFormula('H2'))).toBe('g');
    expect(halfCellSpeciesState(parseFormula('Cl2'))).toBe('g');
    expect(halfCellSpeciesState(parseFormula('H2O'))).toBe('l');
    expect(halfCellSpeciesState(parseFormula('Hg'))).toBe('l');
    expect(halfCellSpeciesState(parseFormula('PbSO4'))).toBe('s');
    expect(halfCellSpeciesState(parseFormula('H2O2'))).toBe('aq');
    expect(halfCellSpeciesState(parseFormula('e-'))).toBeUndefined();
  });

  it('withHalfCellStates schreibt die Gleichung des Daniell-Elements mit Zuständen', () => {
    const r = galvanicReaction(hc('cu'), hc('zn'));
    expect(equationText(withHalfCellStates(r.overall))).toBe('Cu²⁺(aq) + Zn(s) → Cu(s) + Zn²⁺(aq)');
    expect(equationText(withHalfCellStates(r.oxidation))).toBe('Zn(s) → Zn²⁺(aq) + 2 e⁻');
  });

  it('withHalfCellStates ändert die Eingabe nicht', () => {
    const r = galvanicReaction(hc('cu'), hc('zn'));
    withHalfCellStates(r.overall);
    expect(r.overall.reactants[0]!.formula.state).toBeUndefined();
  });
});
