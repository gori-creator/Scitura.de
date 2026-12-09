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

import def from '../src/simulations/chemie/spannungsreihe/index';
import { halfCellTint, solutionLabel } from '../src/simulations/chemie/spannungsreihe/measure';
import {
  halogenObservation,
  measurePanelLines,
  metalObservation,
  metalPanelLines,
  pairPanelLines,
  predictionFeedback,
  type PanelContext,
} from '../src/simulations/chemie/spannungsreihe/panels';
import { chargeOf, metalIon, oxidantOf } from '../src/simulations/chemie/spannungsreihe/tubes';
import { plainVolt, signedVolt } from '../src/simulations/chemie/spannungsreihe/util';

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

  it('Prüfwert 3: Fe + Cu²⁺ 0,79 V; Mg + 2 H⁺ 2,37 V; Cu + H⁺ läuft nicht', () => {
    expect(eq('cu', 'fe2').dE0).toBeCloseTo(0.79, 10);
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

/* ------------------------------------------------------------------ */
/* Seitenfelder, Hilfen der Zeichenteile und Definition                 */
/* ------------------------------------------------------------------ */


const theme = { dark: false, bg: '#ffffff', text: '#1b2330', muted: '#5a6577', axis: '#3b4554', grid: '#d9dee7', font: 'sans-serif', series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'] };
const ctxFor = (lang: 'de' | 'en', advanced = false, hideValues = false): PanelContext => ({
  theme,
  lang,
  states: true,
  hideValues,
  advanced,
  num: (v, d) => v.toFixed(d),
});
const allText = (lines: { label?: string; text: string }[]) => lines.map((l) => `${l.label ?? ''} ${l.text}`).join('\n');

describe('Zahlen und Teilchen in den Zeichenteilen', () => {
  it('schreibt Spannungen mit Vorzeichen und Dezimalkomma', () => {
    expect(signedVolt(-0.76, 'de')).toBe('−0,76 V');
    expect(signedVolt(0.34, 'de')).toBe('+0,34 V');
    expect(signedVolt(0.34, 'en')).toBe('+0.34 V');
    expect(plainVolt(1.1, 'de')).toBe('1,10 V');
  });

  it('leitet Ionen und Ladungen aus dem Metall ab', () => {
    expect(metalIon('Zn')).toBe('Zn²⁺');
    expect(metalIon('Ag')).toBe('Ag⁺');
    expect(chargeOf('Cu²⁺')).toBe(2);
    expect(chargeOf('H⁺')).toBe(1);
    expect(chargeOf('Al³⁺')).toBe(3);
  });

  it('nennt das Oxidationsmittel der Lösung (Kation, H⁺ oder Nitrat)', () => {
    expect(oxidantOf(solutionOption('cuso4'))).toBe('Cu²⁺');
    expect(oxidantOf(solutionOption('agno3'))).toBe('Ag⁺');
    expect(oxidantOf(solutionOption('hcl'))).toBe('H⁺');
    expect(oxidantOf(solutionOption('hno3'))).toBe('NO₃⁻');
  });

  it('färbt die Halbzellen in Schulfarben', () => {
    expect(halfCellTint('cu')).toBe('blue');
    expect(halfCellTint('ni')).toBe('green');
    expect(halfCellTint('zn')).toBe('none');
    expect(solutionLabel('zn', 'de')).toBe('Zn²⁺ 1 mol/L');
    expect(solutionLabel('h', 'en')).toContain('H⁺');
  });
});

describe('Seitenfeld der Reihe', () => {
  it('nennt Oxidations- und Reduktionsmittel und ΔE° für Zn/Cu', () => {
    const text = allText(pairPanelLines(ctxFor('de'), pair('zn'), pair('cu'), false));
    expect(text).toContain('Oxidationsmittel: Cu²⁺');
    expect(text).toContain('Reduktionsmittel: Zn');
    expect(text).toContain('1,10 V');
  });

  it('meldet bei gleichem Paar keine Reaktion', () => {
    const text = allText(pairPanelLines(ctxFor('de'), pair('cu'), pair('cu'), false));
    expect(text).toContain('keine Reaktion');
  });

  it('zeigt vertieft ΔG° und K (Cu/Ag: −88,8 kJ/mol)', () => {
    const text = allText(pairPanelLines(ctxFor('de', true), pair('cu'), pair('ag'), false));
    expect(text).toContain('-88.8 kJ/mol');
    expect(text).toContain('10¹⁵');
  });

  it('verdeckt Werte im Aufgabenmodus', () => {
    const lines = pairPanelLines(ctxFor('de', false, true), pair('zn'), pair('cu'), true);
    expect(lines.filter((l) => l.hidden).length).toBeGreaterThan(2);
    expect(allText(lines)).not.toContain('1,10 V');
  });
});

describe('Seitenfeld „Messen“', () => {
  it('deutet einen negativen Messwert als Minuspol der Messhalbzelle', () => {
    const text = allText(measurePanelLines(ctxFor('de'), 'zn', 'h', false));
    expect(text).toContain('−0,76 V');
    expect(text).toContain('Minuspol');
  });

  it('rechnet vom Kupfer-Bezug auf Wasserstoff um', () => {
    const text = allText(measurePanelLines(ctxFor('de'), 'ag', 'cu', false));
    expect(text).toContain('+0,46 V');
    expect(text).toContain('+0,80 V');
  });
});

describe('Beobachtungen', () => {
  it('beschreibt Kupferbelag und verblassende Farbe bei Zink in CuSO₄', () => {
    const r = metalInSolution(metalOption('zn'), solutionOption('cuso4'));
    const text = metalObservation(metalOption('zn'), solutionOption('cuso4'), r, 'de');
    expect(text).toContain('Kupfer');
    expect(text).toContain('verblasst');
  });

  it('beschreibt Silberkristalle und blaue Lösung bei Kupfer in AgNO₃', () => {
    const r = metalInSolution(metalOption('cu'), solutionOption('agno3'));
    const text = metalObservation(metalOption('cu'), solutionOption('agno3'), r, 'de');
    expect(text).toContain('Silber');
    expect(text).toContain('blau');
  });

  it('nennt bei Blei in Salzsäure die Hemmung', () => {
    const r = metalInSolution(metalOption('pb'), solutionOption('hcl'));
    expect(metalObservation(metalOption('pb'), solutionOption('hcl'), r, 'de')).toContain('Bleichlorid');
    const lines = metalPanelLines(ctxFor('de'), metalOption('pb'), solutionOption('hcl'), r, false, true);
    expect(allText(lines)).toContain('nicht wie schnell');
  });

  it('Halogene: Brom entsteht, Heptan orangebraun', () => {
    const r = halogenWithHalide('cl2', 'br2');
    const text = halogenObservation('cl2', r, true, 'de');
    expect(text).toContain('Brom');
    expect(text).toContain('orangebraun');
  });

  it('Rückmeldung zur Vorhersage', () => {
    expect(predictionFeedback('yes', true, 'de').right).toBe(true);
    expect(predictionFeedback('no', true, 'de').right).toBe(false);
    expect(predictionFeedback('yes', false, 'en').text).toContain('no reaction');
  });
});

describe('Definition der Simulation', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  it('hat vier Ansichten, mindestens acht Beispiele und nur bekannte Schlüssel darin', () => {
    const mode = def.params.find((p) => p.key === 'mode') as unknown as { options: readonly { value: string }[] };
    expect(mode.options.map((o) => o.value)).toEqual(['reihe', 'messen', 'metalle', 'halogene']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
  });

  it('alle Paare der Beispiele gibt es in der Kern-Tabelle', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of ['a', 'b', 'cell']) if (typeof v[k] === 'string') expect(() => pair(v[k] as string), `${p.id}.${k}`).not.toThrow();
    }
  });
});
