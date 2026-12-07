import { describe, expect, it } from 'vitest';
import { checkBalance, equationText, HALF_CELLS } from '../src/sim-core/chem';
import {
  addMeasurement,
  FULL_SERIES,
  HALOGENS,
  halogenColorName,
  halogenWithHalide,
  isMinusPole,
  MEASURABLE,
  MEASURABLE_ADV,
  measuredValue,
  metalInSolution,
  metalOption,
  METALS,
  metalSymbolOf,
  METAL_SERIES,
  NONMETAL_SERIES,
  pair,
  pairForms,
  predict,
  productIonTint,
  seriesPairs,
  solutionOption,
  SOLUTIONS,
  spreadPositions,
  type Measurement,
} from '../src/simulations/chemie/spannungsreihe/model';

const eq = (id: string, red: string) => predict(pair(id), pair(red));

describe('Sätze der Leiter', () => {
  it('alle IDs gibt es in der Kern-Tabelle, ohne Doppelte', () => {
    for (const list of [METAL_SERIES, NONMETAL_SERIES, FULL_SERIES, MEASURABLE, MEASURABLE_ADV]) {
      expect(new Set(list).size).toBe(list.length);
      for (const id of list) expect(() => pair(id)).not.toThrow();
    }
  });

  it('sind nach E° aufsteigend sortiert; Metalle von Kalium bis Gold mit Wasserstoff in der Mitte', () => {
    for (const key of ['metals', 'nonmetals', 'all'] as const) {
      const p = seriesPairs(key);
      for (let i = 1; i < p.length; i++) expect(p[i]!.E0).toBeGreaterThanOrEqual(p[i - 1]!.E0);
    }
    const m = seriesPairs('metals');
    expect(m[0]!.id).toBe('k');
    expect(m[m.length - 1]!.id).toBe('au3');
    expect(m.find((c) => c.id === 'h')!.E0).toBe(0);
  });

  it('Nichtmetalle: Fluor oben, Iod unter Brom unter Chlor', () => {
    const n = seriesPairs('nonmetals').map((c) => c.id);
    expect(n[n.length - 1]).toBe('f2');
    expect(n.indexOf('i2')).toBeLessThan(n.indexOf('br2'));
    expect(n.indexOf('br2')).toBeLessThan(n.indexOf('cl2'));
  });

  it('pairForms trennt oxidierte und reduzierte Form, Zusätze in Klammern entfallen', () => {
    expect(pairForms(pair('zn'))).toEqual({ ox: 'Zn²⁺', red: 'Zn' });
    expect(pairForms(pair('cl2'))).toEqual({ ox: 'Cl₂', red: 'Cl⁻' });
    expect(pairForms(pair('h2o-h2'))).toEqual({ ox: 'H₂O', red: 'H₂' });
    expect(pairForms(pair('mno4'))).toEqual({ ox: 'MnO₄⁻', red: 'Mn²⁺' });
  });

  it('metalSymbolOf erkennt Metall/Metallion-Paare, nicht Wasserstoff oder Halogene', () => {
    expect(metalSymbolOf(pair('cu'))).toBe('Cu');
    expect(metalSymbolOf(pair('au3'))).toBe('Au');
    expect(metalSymbolOf(pair('h'))).toBeNull();
    expect(metalSymbolOf(pair('cl2'))).toBeNull();
    expect(metalSymbolOf(pair('fe3-fe2'))).toBeNull();
  });
});

describe('Vorhersage: oben links reagiert mit unten rechts', () => {
  it('Prüfwert 1: Zn + Cu²⁺ läuft ab (1,10 V), umgekehrt nicht (−1,10 V)', () => {
    const a = eq('cu', 'zn');
    expect(a.spontaneous).toBe(true);
    expect(a.dE0).toBeCloseTo(1.1, 10);
    expect(equationText(a.reaction.overall)).toBe('Cu²⁺(aq) + Zn(s) → Cu(s) + Zn²⁺(aq)');
    const b = eq('zn', 'cu');
    expect(b.spontaneous).toBe(false);
    expect(b.dE0).toBeCloseTo(-1.1, 10);
    // Die Gleichung beschreibt trotzdem die freiwillige Richtung
    expect(equationText(b.reaction.overall)).toBe(equationText(a.reaction.overall));
  });

  it('Prüfwert 2: Cu + 2 Ag⁺: 0,46 V, ΔG° = −88,8 kJ/mol, K ≈ 3,6 · 10¹⁵', () => {
    const p = eq('ag', 'cu');
    expect(p.dE0).toBeCloseTo(0.46, 10);
    expect(p.reaction.z).toBe(2);
    expect(p.dG0).toBeCloseTo(-88.77, 1);
    expect(p.K / 3.56e15).toBeCloseTo(1, 1);
    expect(equationText(p.reaction.overall)).toBe('2 Ag⁺(aq) + Cu(s) → 2 Ag(s) + Cu²⁺(aq)');
  });

  it('Prüfwert 3: Fe + Cu²⁺ 0,78 V; Mg + 2 H⁺ 2,37 V; Cu + H⁺ läuft nicht', () => {
    expect(eq('cu', 'fe2').dE0).toBeCloseTo(0.78, 10);
    const mg = eq('h', 'mg');
    expect(mg.dE0).toBeCloseTo(2.37, 10);
    expect(equationText(mg.reaction.overall)).toBe('2 H⁺(aq) + Mg(s) → H₂(g) + Mg²⁺(aq)');
    expect(eq('h', 'cu').spontaneous).toBe(false);
    expect(eq('h', 'cu').dE0).toBeCloseTo(-0.34, 10);
  });

  it('Prüfwert 4: Kupfer in Salpetersäure, z = 6, 0,62 V, ΔG° = −358,9 kJ/mol', () => {
    const p = eq('no3', 'cu');
    expect(p.spontaneous).toBe(true);
    expect(p.reaction.z).toBe(6);
    expect(p.dE0).toBeCloseTo(0.62, 10);
    expect(p.dG0).toBeCloseTo(-358.9, 1);
    expect(equationText(p.reaction.overall)).toBe('2 NO₃⁻(aq) + 8 H⁺(aq) + 3 Cu(s) → 2 NO(g) + 4 H₂O(l) + 3 Cu²⁺(aq)');
  });

  it('Prüfwert 5: Halogene: Cl₂ + 2 Br⁻ 0,29 V; Br₂ + 2 I⁻ 0,53 V; I₂ + Br⁻ −0,53 V', () => {
    expect(eq('cl2', 'br2').dE0).toBeCloseTo(0.29, 10);
    // Tabelle: Halbzellen-Zustände; im Versuch (Halogenwasser) gelöst
    expect(equationText(eq('cl2', 'br2').reaction.overall)).toBe('Cl₂(g) + 2 Br⁻(aq) → 2 Cl⁻(aq) + Br₂(l)');
    expect(equationText(halogenWithHalide('cl2', 'br2').prediction!.reaction.overall)).toBe('Cl₂(aq) + 2 Br⁻(aq) → 2 Cl⁻(aq) + Br₂(aq)');
    expect(eq('br2', 'i2').dE0).toBeCloseTo(0.53, 10);
    expect(eq('i2', 'br2').spontaneous).toBe(false);
    expect(eq('i2', 'br2').dE0).toBeCloseTo(-0.53, 10);
  });

  it('Prüfwert 7: Permanganat und Eisen(II): 0,74 V, z = 5', () => {
    const p = eq('mno4', 'fe3-fe2');
    expect(p.dE0).toBeCloseTo(0.74, 10);
    expect(p.reaction.z).toBe(5);
    expect(equationText(p.reaction.overall)).toBe('MnO₄⁻(aq) + 8 H⁺(aq) + 5 Fe²⁺(aq) → Mn²⁺(aq) + 4 H₂O(l) + 5 Fe³⁺(aq)');
  });

  it('gleiches Paar: keine Reaktion, ΔE° = 0', () => {
    const p = eq('cu', 'cu');
    expect(p.spontaneous).toBe(false);
    expect(p.dE0).toBe(0);
  });

  it('jede Gesamtgleichung aller Paare der vollständigen Auswahl ist ausgeglichen (Atome und Ladung)', () => {
    const ids = [...new Set([...FULL_SERIES, ...METAL_SERIES, ...NONMETAL_SERIES])];
    let n = 0;
    for (const a of ids)
      for (const b of ids) {
        if (a === b) continue;
        const p = eq(a, b);
        for (const e of [p.reaction.overall, p.reaction.oxidation, p.reaction.reduction]) {
          const bal = checkBalance(e);
          expect(bal.balanced, `${a}/${b}: ${equationText(e)}`).toBe(true);
        }
        expect(p.dG0).toBeLessThanOrEqual(0);
        expect(p.K).toBeGreaterThanOrEqual(1);
        n++;
      }
    expect(n).toBeGreaterThan(400);
  });

  it('ΔE° ist antisymmetrisch und K wächst mit ΔE°', () => {
    expect(eq('ag', 'zn').dE0).toBeCloseTo(-eq('zn', 'ag').dE0, 12);
    expect(eq('ag', 'zn').K).toBeGreaterThan(eq('ag', 'cu').K);
  });
});

describe('Messen gegen einen Bezug', () => {
  it('Prüfwert: gegen Wasserstoff zeigt das Messgerät E° (Zn −0,76 V, Cu +0,34 V)', () => {
    expect(measuredValue('zn', 'h')).toBeCloseTo(-0.76, 10);
    expect(measuredValue('cu', 'h')).toBeCloseTo(0.34, 10);
    expect(isMinusPole('zn', 'h')).toBe(true);
    expect(isMinusPole('cu', 'h')).toBe(false);
  });

  it('Prüfwert 6: Bezug Kupfer verschiebt alle Werte um −0,34 V (Zn −1,10, H₂ −0,34, Ag +0,46)', () => {
    expect(measuredValue('zn', 'cu')).toBeCloseTo(-1.1, 10);
    expect(measuredValue('h', 'cu')).toBeCloseTo(-0.34, 10);
    expect(measuredValue('ag', 'cu')).toBeCloseTo(0.46, 10);
  });

  it('Differenzen hängen nicht vom Bezug ab (Fehlvorstellung 1)', () => {
    for (const a of MEASURABLE)
      for (const b of MEASURABLE) {
        const dH = measuredValue(a, 'h') - measuredValue(b, 'h');
        const dC = measuredValue(a, 'cu') - measuredValue(b, 'cu');
        expect(dH).toBeCloseTo(dC, 12);
      }
  });

  it('Messtabelle: ersetzt doppelte Einträge und sortiert absteigend', () => {
    let list: Measurement[] = [];
    list = addMeasurement(list, { id: 'zn', reference: 'h', value: measuredValue('zn', 'h') });
    list = addMeasurement(list, { id: 'cu', reference: 'h', value: measuredValue('cu', 'h') });
    list = addMeasurement(list, { id: 'ag', reference: 'h', value: measuredValue('ag', 'h') });
    list = addMeasurement(list, { id: 'zn', reference: 'h', value: measuredValue('zn', 'h') });
    expect(list.map((m) => m.id)).toEqual(['ag', 'cu', 'zn']);
    list = addMeasurement(list, { id: 'zn', reference: 'cu', value: measuredValue('zn', 'cu') });
    expect(list).toHaveLength(4);
    expect(list[list.length - 1]!.reference).toBe('cu');
  });
});

describe('Versuch: Metall in Salzlösung oder Säure', () => {
  const run = (m: string, s: string) => metalInSolution(metalOption(m), solutionOption(s));

  it('Zink in Kupfersulfat reagiert, Kupfer in Zinksulfat nicht (Fehlvorstellung 2)', () => {
    expect(run('zn', 'cuso4').outcome).toBe('reacts');
    expect(run('zn', 'cuso4').dE0).toBeCloseTo(1.1, 10);
    expect(run('cu', 'znso4').outcome).toBe('none');
  });

  it('eigene Ionen: keine Reaktion („same“)', () => {
    for (const m of METALS) {
      const s = SOLUTIONS.find((x) => x.cell === m.cell);
      if (s) expect(metalInSolution(m, s).outcome).toBe('same');
    }
  });

  it('Säuren: Metalle mit E° < 0 reagieren mit Salzsäure, Kupfer und Silber nicht; Blei gehemmt', () => {
    expect(run('mg', 'hcl').outcome).toBe('reacts');
    expect(run('zn', 'hcl').outcome).toBe('reacts');
    expect(run('fe', 'hcl').outcome).toBe('reacts');
    expect(run('cu', 'hcl').outcome).toBe('none');
    expect(run('ag', 'hcl').outcome).toBe('none');
    expect(run('pb', 'hcl').outcome).toBe('inhibited');
    expect(run('pb', 'hcl').prediction!.spontaneous).toBe(true);
  });

  it('Salpetersäure löst Kupfer und Silber (Fehlvorstellung 6)', () => {
    expect(run('cu', 'hno3').outcome).toBe('reacts');
    expect(run('ag', 'hno3').outcome).toBe('reacts');
    expect(run('ag', 'hno3').dE0).toBeCloseTo(0.16, 10);
  });

  it('Versuchsmatrix: Reaktion genau dann, wenn das Paar der Lösung höher steht als das Metall', () => {
    for (const m of METALS)
      for (const s of SOLUTIONS) {
        const r = metalInSolution(m, s);
        if (r.outcome === 'same') continue;
        const higher = pair(s.cell).E0 > pair(m.cell).E0;
        expect(r.outcome !== 'none', `${m.key} in ${s.key}`).toBe(higher);
        if (r.prediction) expect(checkBalance(r.prediction.reaction.overall).balanced).toBe(true);
      }
  });

  it('Farbe der entstehenden Ionen: Kupfer blau (Kupfer in Silbernitrat färbt die Lösung blau)', () => {
    expect(productIonTint(metalOption('cu'))).toBe('blue');
    expect(productIonTint(metalOption('fe'))).toBe('paleGreen');
    expect(productIonTint(metalOption('zn'))).toBe('none');
  });

  it('jede Lösung hat ein Produkt (Metall oder Gas); nur Salpetersäure ist vertieft', () => {
    for (const s of SOLUTIONS) expect(Boolean(s.product.metal) || Boolean(s.product.gas)).toBe(true);
    expect(SOLUTIONS.filter((s) => s.advanced).map((s) => s.key)).toEqual(['hno3']);
  });
});

describe('Versuch: Halogenwasser zu Halogenid', () => {
  it('Chlor oxidiert Bromid und Iodid, Brom nur Iodid, Iod keines', () => {
    expect(halogenWithHalide('cl2', 'br2')).toMatchObject({ outcome: 'reacts', free: 'br2' });
    expect(halogenWithHalide('cl2', 'i2')).toMatchObject({ outcome: 'reacts', free: 'i2' });
    expect(halogenWithHalide('br2', 'i2')).toMatchObject({ outcome: 'reacts', free: 'i2' });
    expect(halogenWithHalide('br2', 'cl2')).toMatchObject({ outcome: 'none', free: 'br2' });
    expect(halogenWithHalide('i2', 'br2')).toMatchObject({ outcome: 'none', free: 'i2' });
    expect(halogenWithHalide('i2', 'i2').outcome).toBe('same');
  });

  it('Gleichungen ausgeglichen; Iod in Heptan violett, Brom orangebraun', () => {
    for (const a of HALOGENS)
      for (const b of HALOGENS) {
        const r = halogenWithHalide(a.key, b.key);
        if (r.prediction) expect(checkBalance(r.prediction.reaction.overall).balanced).toBe(true);
      }
    expect(halogenColorName('i2', true).de).toBe('violett');
    expect(halogenColorName('br2', true).en).toBe('orange-brown');
  });
});

describe('Beschriftungen der Leiter entzerren', () => {
  it('lässt weit auseinanderliegende Werte unverändert', () => {
    expect(spreadPositions([0, 50, 100], 10)).toEqual([0, 50, 100]);
  });

  it('schiebt eng liegende Werte symmetrisch auseinander (Sn −0,14 und Pb −0,13)', () => {
    const out = spreadPositions([-14, -13], 16);
    expect(out[1]! - out[0]!).toBeCloseTo(16, 10);
    expect((out[0]! + out[1]!) / 2).toBeCloseTo(-13.5, 10);
  });

  it('hält den Mindestabstand für alle Paare der vollständigen Auswahl ein und bleibt im Bereich', () => {
    const vals = seriesPairs('all').map((c) => c.E0 * 100);
    const out = spreadPositions(vals, 14, -320, 300);
    for (let i = 1; i < out.length; i++) expect(out[i]! - out[i - 1]!).toBeGreaterThanOrEqual(14 - 1e-9);
    expect(out[0]!).toBeGreaterThanOrEqual(-320 - 1e-9);
    expect(out[out.length - 1]!).toBeLessThanOrEqual(300 + 1e-9);
  });

  it('leere Liste', () => {
    expect(spreadPositions([], 10)).toEqual([]);
  });
});

describe('Datenbasis', () => {
  it('alle verwendeten Paare stammen aus HALF_CELLS (keine eigenen Werte)', () => {
    const ids = new Set(HALF_CELLS.map((c) => c.id));
    for (const s of SOLUTIONS) expect(ids.has(s.cell)).toBe(true);
    for (const m of METALS) expect(ids.has(m.cell)).toBe(true);
    for (const h of HALOGENS) expect(ids.has(h.key)).toBe(true);
  });
});
