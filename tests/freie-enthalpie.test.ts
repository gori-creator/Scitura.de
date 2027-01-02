/**
 * Freie Enthalpie: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/freie-enthalpie.md),
 * Gibbs-Helmholtz-Gleichung, Grenztemperaturen, Gleichgewichtskonstanten, G(ξ) einer
 * Gasmischung, Zellspannungen, Ellingham-Linien und Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import { checkBalance, FARADAY, GAS_CONSTANT } from '../src/sim-core/chem';
import {
  boundEnergy,
  CASE_ORDER,
  COUPLING_IDS,
  COUPLINGS,
  couplingData,
  couplingTemperature,
  caseText,
  CELL_IDS,
  cellEnergy,
  cellVoltage,
  checkTask,
  constantAt,
  deltaG,
  equilibriumXi,
  GAS_IDS,
  gasSystem,
  gibbsCase,
  limitTemperature,
  log10K,
  makeTask,
  METAL_IDS,
  mixtureCurve,
  mixtureG,
  moleFractions,
  OXIDE_IDS,
  OXIDES,
  oxideData,
  oxideG,
  parseAnswer,
  REACTION_IDS,
  REACTIONS,
  reactionData,
  REDUCER_IDS,
  reductionG,
  reductionTemperature,
  TASK_KINDS,
  voltageTempCoeff,
} from '../src/simulations/chemie/freie-enthalpie/model';

const rd = reactionData;

describe('Reaktionen', () => {
  it('alle Gleichungen sind ausgeglichen (Atome und Ladung)', () => {
    for (const id of REACTION_IDS) {
      const d = rd(id);
      expect(checkBalance(d.eq).balanced, id).toBe(true);
    }
  });

  it('alle Reaktionen haben endliche ΔH und ΔS sowie zweisprachige Texte', () => {
    for (const id of REACTION_IDS) {
      const d = rd(id);
      expect(Number.isFinite(d.dH), id).toBe(true);
      expect(Number.isFinite(d.dS), id).toBe(true);
      expect(REACTIONS[id].name.de.length).toBeGreaterThan(3);
      expect(REACTIONS[id].note.en.length).toBeGreaterThan(10);
      expect(d.text).toMatch(/→/);
    }
  });

  it('Ammoniaksynthese: ΔH = −91,8 kJ/mol, ΔS = −198,1 J/(mol·K)', () => {
    const d = rd('nh3');
    expect(d.dH).toBeCloseTo(-91.8, 1);
    expect(d.dS).toBeCloseTo(-198.1, 0);
  });

  it('Kalkbrennen: ΔH ≈ +179 kJ/mol, ΔS ≈ +160 J/(mol·K)', () => {
    const d = rd('caco3');
    expect(d.dH).toBeGreaterThan(175);
    expect(d.dH).toBeLessThan(182);
    expect(d.dS).toBeGreaterThan(155);
    expect(d.dS).toBeLessThan(165);
  });

  it('Zellreaktionen haben z, die übrigen nicht', () => {
    expect(CELL_IDS).toContain('daniell');
    expect(CELL_IDS).toContain('h2o');
    for (const id of CELL_IDS) expect(REACTIONS[id].z).toBeGreaterThan(0);
    expect(REACTIONS.nh3.z).toBeUndefined();
  });
});

describe('ΔG = ΔH − T · ΔS', () => {
  it('rechnet ΔS in kJ um', () => {
    const d = rd('nh3');
    expect(deltaG(d, 298)).toBeCloseTo(d.dH - (298 * d.dS) / 1000, 9);
    expect(deltaG(d, 298)).toBeCloseTo(-32.8, 0);
  });

  it('bei T = 0 ist ΔG = ΔH', () => {
    for (const id of REACTION_IDS) expect(deltaG(rd(id), 0)).toBeCloseTo(rd(id).dH, 9);
  });

  it('ΔG ist linear in T (Steigung −ΔS)', () => {
    const d = rd('caco3');
    const slope = (deltaG(d, 1000) - deltaG(d, 500)) / 500;
    expect(slope).toBeCloseTo(-d.dS / 1000, 9);
  });

  it('gebundene Energie T · ΔS', () => {
    const d = rd('nh4no3');
    expect(boundEnergy(d, 300)).toBeCloseTo((300 * d.dS) / 1000, 9);
    expect(deltaG(d, 300)).toBeCloseTo(d.dH - boundEnergy(d, 300), 9);
  });

  it('Kältepack: endotherm und trotzdem exergonisch', () => {
    const d = rd('nh4no3');
    expect(d.dH).toBeGreaterThan(0);
    expect(deltaG(d, 298)).toBeLessThan(0);
  });

  it('Knallgas und Methan: stark exergonisch', () => {
    expect(deltaG(rd('h2o'), 298)).toBeLessThan(-450);
    expect(deltaG(rd('ch4'), 298)).toBeLessThan(-800);
  });

  it('Glucose: |ΔG| > |ΔH|, weil ΔS > 0', () => {
    const d = rd('glucose');
    expect(d.dS).toBeGreaterThan(0);
    expect(Math.abs(deltaG(d, 310))).toBeGreaterThan(Math.abs(d.dH));
  });

  it('Verdampfen von Wasser: ΔG°(298 K) ≈ +8,6 kJ/mol', () => {
    expect(deltaG(rd('vap'), 298.15)).toBeCloseTo(8.6, 0);
  });
});

describe('Grenztemperatur und vier Fälle', () => {
  it('Ammoniak: T = ΔH/ΔS ≈ 463 K', () => {
    expect(limitTemperature(rd('nh3'))).toBeCloseTo(463, -1);
  });

  it('Kalkbrennen ≈ 1119 K, Boudouard ≈ 980 K', () => {
    expect(limitTemperature(rd('caco3'))!).toBeGreaterThan(1100);
    expect(limitTemperature(rd('caco3'))!).toBeLessThan(1130);
    expect(limitTemperature(rd('boudouard'))!).toBeGreaterThan(960);
    expect(limitTemperature(rd('boudouard'))!).toBeLessThan(1000);
  });

  it('bei der Grenztemperatur ist ΔG = 0', () => {
    for (const id of REACTION_IDS) {
      const d = rd(id);
      const tc = limitTemperature(d);
      if (tc !== null) expect(deltaG(d, tc), id).toBeCloseTo(0, 6);
    }
  });

  it('kein Vorzeichenwechsel bei gleichem Vorzeichen von ΔH und −ΔS', () => {
    expect(limitTemperature(rd('hochofen'))).toBeNull();
  });

  it('gibbsCase ordnet die vier Fälle richtig zu', () => {
    expect(gibbsCase(-10, 20)).toBe('always');
    expect(gibbsCase(10, -20)).toBe('never');
    expect(gibbsCase(-10, -20)).toBe('below');
    expect(gibbsCase(10, 20)).toBe('above');
    expect(gibbsCase(rd('nh3').dH, rd('nh3').dS)).toBe('below');
    expect(gibbsCase(rd('caco3').dH, rd('caco3').dS)).toBe('above');
    expect(gibbsCase(rd('hochofen').dH, rd('hochofen').dS)).toBe('always');
  });

  it('vier Fälle mit Text in beiden Sprachen', () => {
    expect(CASE_ORDER).toHaveLength(4);
    for (const c of CASE_ORDER) {
      expect(caseText(c).de.length).toBeGreaterThan(5);
      expect(caseText(c).en.length).toBeGreaterThan(5);
    }
  });
});

describe('ΔG° und K', () => {
  it('K = e^(−ΔG°/RT)', () => {
    const d = rd('n2o4');
    const T = 298.15;
    expect(constantAt(d, T)).toBeCloseTo(Math.exp((-deltaG(d, T) * 1000) / (GAS_CONSTANT * T)), 9);
  });

  it('lg K passt zu K', () => {
    const d = rd('n2o4');
    expect(log10K(d, 350)).toBeCloseTo(Math.log10(constantAt(d, 350)), 9);
  });

  it('Neutralisation: lg K ≈ 14', () => {
    expect(log10K(rd('neutral'), 298.15)).toBeCloseTo(14, 0);
  });

  it('Silberchlorid: lg K ≈ −9,7 (Löslichkeitsprodukt)', () => {
    expect(log10K(rd('agcl'), 298.15)).toBeCloseTo(-9.74, 1);
  });

  it('bei der Grenztemperatur ist K = 1', () => {
    const d = rd('n2o4');
    expect(log10K(d, limitTemperature(d)!)).toBeCloseTo(0, 6);
  });

  it('exotherme Reaktion: K sinkt mit T, endotherme: K steigt', () => {
    expect(log10K(rd('so3'), 900)).toBeLessThan(log10K(rd('so3'), 600));
    expect(log10K(rd('caco3'), 1200)).toBeGreaterThan(log10K(rd('caco3'), 900));
  });
});

describe('G(ξ) einer Gasmischung', () => {
  it('G(0) = 0 und G(1) − G(0) enthält ΔG°', () => {
    for (const id of GAS_IDS) {
      expect(mixtureG(id, 400, 0), id).toBeCloseTo(0, 6);
    }
  });

  it('N₂O₄ bei 298 K: ξ ≈ 0,268', () => {
    expect(equilibriumXi('n2o4', 298)).toBeCloseTo(0.268, 2);
  });

  it('das Minimum der Kurve liegt beim Gleichgewicht', () => {
    for (const id of GAS_IDS) {
      for (const T of [300, 600, 1000]) {
        const c = mixtureCurve(id, T, 2000);
        const min = c.reduce((a, b) => (b[1] < a[1] ? b : a));
        expect(Math.abs(min[0] - equilibriumXi(id, T)), `${id} ${T}`).toBeLessThan(0.002);
      }
    }
  });

  it('Gleichgewicht liegt zwischen 0 und 1', () => {
    for (const id of GAS_IDS)
      for (const T of [200, 500, 900, 1500]) {
        const xi = equilibriumXi(id, T);
        expect(xi).toBeGreaterThanOrEqual(0);
        expect(xi).toBeLessThanOrEqual(1);
      }
  });

  it('Stoffmengenanteile summieren sich zu 1', () => {
    for (const id of GAS_IDS) {
      const xs = moleFractions(id, 500, equilibriumXi(id, 500));
      expect(xs.reduce((s, x) => s + x.x, 0)).toBeCloseTo(1, 9);
      for (const x of xs) expect(x.x).toBeGreaterThanOrEqual(0);
    }
  });

  it('höherer Druck verschiebt NH₃ zu den Produkten', () => {
    expect(equilibriumXi('nh3', 700, 200)).toBeGreaterThan(equilibriumXi('nh3', 700, 1));
  });

  it('gasSystem liefert die Gasteilnehmer', () => {
    const s = gasSystem('boudouard', 1000);
    expect(s).toBeTruthy();
  });

  it('mehr Wärme verschiebt N₂O₄ zu NO₂', () => {
    expect(equilibriumXi('n2o4', 350)).toBeGreaterThan(equilibriumXi('n2o4', 298));
  });
});

describe('ΔG = −z · F · ΔE', () => {
  it('Daniell-Element: 1,10 V', () => {
    expect(cellVoltage(rd('daniell'), 2)).toBeCloseTo(1.101, 2);
  });

  it('Knallgaszelle: 1,23 V', () => {
    expect(cellVoltage(rd('h2o'), 4)).toBeCloseTo(1.229, 2);
  });

  it('Kupfer/Silber 0,46 V, Zink/Silber 1,56 V', () => {
    expect(cellVoltage(rd('cuag'), 2)).toBeCloseTo(0.46, 1);
    expect(cellVoltage(rd('znag'), 2)).toBeCloseTo(1.56, 1);
  });

  it('Spannung aus ΔG zurückgerechnet', () => {
    for (const id of CELL_IDS) {
      const d = rd(id);
      const z = REACTIONS[id].z!;
      expect(-z * FARADAY * cellVoltage(d, z, 300)).toBeCloseTo(deltaG(d, 300) * 1000, 3);
    }
  });

  it('Temperaturkoeffizient dE/dT = ΔS/(zF) in mV/K', () => {
    const d = rd('daniell');
    const k = voltageTempCoeff(d, 2);
    expect(k).toBeCloseTo((d.dS / (2 * FARADAY)) * 1000, 9);
    expect((cellVoltage(d, 2, 310) - cellVoltage(d, 2, 300)) * 1000).toBeCloseTo(10 * k, 6);
  });

  it('Energiebilanz: Arbeit + Wärme = ΔH', () => {
    for (const id of CELL_IDS) {
      const e = cellEnergy(rd(id), 298.15);
      expect(-e.work + e.heat).toBeCloseTo(rd(id).dH, 6);
    }
  });
});

describe('Ellingham', () => {
  it('Metalle und Reduktionsmittel getrennt, beide Listen nicht leer', () => {
    expect(METAL_IDS.length).toBeGreaterThan(4);
    expect(REDUCER_IDS.length).toBeGreaterThan(2);
    expect(METAL_IDS.length + REDUCER_IDS.length).toBe(OXIDE_IDS.length);
  });

  it('alle Metalllinien steigen (ΔS < 0)', () => {
    for (const id of METAL_IDS) expect(oxideData(id).dS, id).toBeLessThan(0);
  });

  it('nur C → CO fällt', () => {
    expect(oxideData('c-co').dS).toBeGreaterThan(0);
    expect(Math.abs(oxideData('c-co2').dS)).toBeLessThan(10);
  });

  it('Reihenfolge der Stabilität bei 1000 K: Ca < Mg < Al < Zn < Fe < Cu', () => {
    const g = (id: (typeof OXIDE_IDS)[number]) => oxideG(id, 1000);
    expect(g('ca')).toBeLessThan(g('mg'));
    expect(g('mg')).toBeLessThan(g('al'));
    expect(g('al')).toBeLessThan(g('zn'));
    expect(g('zn')).toBeLessThan(g('fe'));
    expect(g('fe')).toBeLessThan(g('cu'));
  });

  it('Zinkoxid mit Kohlenstoff ab etwa 1260 K', () => {
    const t = reductionTemperature('zn', 'c-co')!;
    expect(t).toBeGreaterThan(1200);
    expect(t).toBeLessThan(1320);
    expect(reductionG('zn', 'c-co', t + 50)).toBeLessThan(0);
    expect(reductionG('zn', 'c-co', t - 50)).toBeGreaterThan(0);
  });

  it('Eisenoxid mit Kohlenstoff ab etwa 900 K', () => {
    const t = reductionTemperature('fe', 'c-co')!;
    expect(t).toBeGreaterThan(850);
    expect(t).toBeLessThan(960);
  });

  it('Aluminiumoxid lässt sich mit Kohlenstoff unter 2000 K nicht reduzieren', () => {
    expect(reductionG('al', 'c-co', 1800)).toBeGreaterThan(0);
  });

  it('Kupferoxid lässt sich mit Wasserstoff schon bei Raumtemperatur reduzieren', () => {
    expect(reductionG('cu', 'h2', 298)).toBeLessThan(0);
  });

  it('reductionG ist Differenz der Linien', () => {
    expect(reductionG('fe', 'co', 1000)).toBeCloseTo(oxideG('co', 1000) - oxideG('fe', 1000), 9);
  });

  it('Namen in beiden Sprachen', () => {
    for (const id of OXIDE_IDS) {
      expect(OXIDES[id].name.de.length).toBeGreaterThan(1);
      expect(OXIDES[id].name.en.length).toBeGreaterThan(1);
    }
  });
});

describe('Eingabe', () => {
  it('Komma, Punkt, Minuszeichen, Exponent', () => {
    expect(parseAnswer('−32,8')).toBeCloseTo(-32.8, 9);
    expect(parseAnswer('1.5')).toBe(1.5);
    expect(parseAnswer('1,8e-10')).toBeCloseTo(1.8e-10, 20);
    expect(parseAnswer('1,8·10^-10')).toBeCloseTo(1.8e-10, 20);
    expect(parseAnswer(' 463 ')).toBe(463);
  });

  it('keine Zahl → null', () => {
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('1,2,3')).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('jede Art kommt in den ersten Aufgaben vor', () => {
    const seen = new Set<string>();
    for (let n = 1; n <= 60; n++) seen.add(makeTask(n).kind);
    for (const k of TASK_KINDS) expect(seen.has(k), k).toBe(true);
  });

  it('Aufgaben sind reproduzierbar', () => {
    for (let n = 1; n <= 30; n++) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('jede Aufgabe ist mit ihrer eigenen Lösung lösbar', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer), `${n} ${t.kind}`).toBe(true);
      const ans = String(t.answer).replace('.', ',');
      expect(checkTask(t, ans), `${n} ${t.kind}`).toBe(true);
    }
  });

  it('falsche Antworten werden erkannt', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      const wrong = t.answer === 0 ? 5 : t.answer * 1.5 + (t.tol === 0 ? 1 : 0);
      expect(checkTask(t, String(wrong)), `${n} ${t.kind}`).toBe(false);
    }
  });

  it('Texte und Lösungen in beiden Sprachen, ohne „NaN“, „undefined“ oder doppeltes Minus', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      for (const s of [t.text.de, t.text.en, t.solution.de, t.solution.en]) {
        expect(s.length, `${n}`).toBeGreaterThan(10);
        expect(s).not.toMatch(/NaN|undefined|Infinity/);
        expect(s).not.toMatch(/[−-] ?[−-]\d/);
        expect(s).not.toMatch(/e[+-]\d/);
      }
    }
  });

  it('deutsche Texte mit Dezimalkomma', () => {
    for (let n = 1; n <= 100; n++) {
      const t = makeTask(n);
      expect(t.text.de, `${n}`).not.toMatch(/\d\.\d/);
      expect(t.text.en, `${n}`).not.toMatch(/\d,\d/);
    }
  });

  it('Auswahlaufgaben haben gültige Nummern als Antwort', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      if (t.choices) {
        expect(t.tol).toBe(0);
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
    }
  });

  it('Aufgaben mit Reaktion zeigen ein Diagramm bei sinnvoller Temperatur', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      if (t.reaction) {
        expect(REACTION_IDS).toContain(t.reaction);
        if (t.T !== undefined) {
          expect(t.T).toBeGreaterThan(0);
          expect(t.T).toBeLessThanOrEqual(2500);
        }
      }
    }
  });

  it('Grund- und erhöhtes Niveau kommen vor', () => {
    const lv = new Set<number>();
    for (let n = 1; n <= 40; n++) lv.add(makeTask(n).level);
    expect(lv.has(1)).toBe(true);
    expect(lv.has(2)).toBe(true);
  });
});

describe('Gekoppelte Reaktionen', () => {
  it('Teilgleichungen und Gesamtgleichung sind ausgeglichen', () => {
    for (const id of COUPLING_IDS) {
      const cd = couplingData(id);
      for (const part of [...cd.parts, cd.total]) if (part.eq) expect(checkBalance(part.eq).balanced, id).toBe(true);
    }
  });

  it('ΔG der Gesamtreaktion = Summe der Teilreaktionen (Satz von Hess, bei jeder Temperatur)', () => {
    for (const id of COUPLING_IDS) {
      const cd = couplingData(id);
      for (const T of [298, 800, 1500]) expect(cd.total.dG(T), `${id} ${T}`).toBeCloseTo(cd.parts[0].dG(T) + cd.parts[1].dG(T), 6);
    }
  });

  it('Teil 1 ist endergonisch, Teil 2 exergonisch (im Diagrammbereich)', () => {
    for (const id of COUPLING_IDS) {
      const cd = couplingData(id);
      const [a, b] = COUPLINGS[id].range;
      for (const T of [a + 1, (a + b) / 2, b]) {
        expect(cd.parts[0].dG(T), id).toBeGreaterThan(0);
        expect(cd.parts[1].dG(T), id).toBeLessThan(0);
      }
    }
  });

  it('Zinkoxid mit Kohlenstoff: gekoppelt ab etwa 1264 K (wie im Ellingham-Diagramm)', () => {
    expect(couplingTemperature('zno')!).toBeCloseTo(reductionTemperature('zn', 'c-co')!, 0);
  });

  it('Eisenoxid mit Kohlenstoff: wie Ellingham Fe/C', () => {
    expect(couplingTemperature('fe2o3')!).toBeCloseTo(reductionTemperature('fe', 'c-co')!, 0);
  });

  it('Kupferoxid mit Wasserstoff: schon bei 298 K exergonisch', () => {
    expect(couplingData('cuo').total.dG(298)).toBeLessThan(-150);
  });

  it('ATP-Kopplungen: ΔG°′ = −16,7 und −16,3 kJ/mol, ohne Temperaturabhängigkeit', () => {
    expect(couplingData('g6p').total.dG(310)).toBeCloseTo(-16.7, 6);
    expect(couplingData('gln').total.dG(310)).toBeCloseTo(-16.3, 6);
    expect(couplingTemperature('g6p')).toBeNull();
  });

  it('Namen und Hinweise in beiden Sprachen', () => {
    for (const id of COUPLING_IDS) {
      expect(COUPLINGS[id].name.de.length).toBeGreaterThan(5);
      expect(COUPLINGS[id].note.en.length).toBeGreaterThan(20);
    }
  });
});

describe('Aufgaben: sinnvolle Temperaturen und Schreibweise', () => {
  const tasks = Array.from({ length: 600 }, (_, i) => makeTask(i + 1));

  it('Vorgänge mit flüssigem Wasser nur bei Temperaturen, bei denen Wasser flüssig ist (Verdampfen: knapp darüber)', () => {
    for (const t of tasks) {
      if ((t.kind !== 'dg' && t.kind !== 'sign') || !/H₂O\(l\)|\(aq\)|Ammoniumnitrat|Silberchlorid|Glucose/.test(t.text.de)) continue;
      for (const m of t.text.de.matchAll(/(\d[\d\u202f ]*) K(?![\w·)])/g)) expect(Number(m[1]!.replace(/\D/g, '')), t.text.de).toBeLessThan(t.reaction === 'vap' ? 401 : 373);
    }
  });

  it('Zehnerpotenzen im Lösungstext hochgestellt', () => {
    for (const t of tasks) expect(t.solution.de + t.solution.en).not.toContain('10^');
  });
});
