import { describe, expect, it } from 'vitest';
import {
  atomCounts,
  atomDist,
  averageMass,
  B_MAX,
  B_MIN,
  basePeak,
  carbonsFromM1,
  checkTask,
  detectorSignal,
  E_CHARGE,
  fieldFor,
  hydrogenCount,
  ionAtDetector,
  ISO_ELEMENTS,
  isotopePattern,
  ISOTOPES,
  kineticEV,
  lossInfo,
  mainIsotope,
  makeTask,
  massLoss,
  MOLECULE_IDS,
  MOLECULES,
  molecularPeak,
  mzAt,
  nominalMass,
  P13C,
  P37CL,
  P81BR,
  parseAnswer,
  patternFormula,
  patternMass,
  patternName,
  patternValid,
  R0,
  radius,
  SAMPLE_IDS,
  sampleMaxMz,
  SAMPLES,
  speed,
  spectrum,
  TASK_COUNT,
  U_KG,
  U_MAX,
  U_MIN,
  Z_OF,
} from '../src/simulations/chemie/massenspektrometrie/model';
import sim from '../src/simulations/chemie/massenspektrometrie/index';
import { elementBySymbol } from '../src/sim-core/chem';

describe('Sektorfeld-Gerät', () => {
  it('Konstanten stimmen', () => {
    expect(E_CHARGE).toBeCloseTo(1.602e-19, 22);
    expect(U_KG).toBeCloseTo(1.6605e-27, 30);
  });

  it('Prüfwert: ²⁰Ne⁺ bei 2 kV und 0,2 T fliegt auf r = 14,4 cm', () => {
    expect(radius(20, 2000, 0.2)).toBeCloseTo(0.144, 3);
  });

  it('r wächst mit √m und √U, fällt mit 1/B', () => {
    const r = radius(20, 2000, 0.2);
    expect(radius(80, 2000, 0.2) / r).toBeCloseTo(2, 6);
    expect(radius(20, 8000, 0.2) / r).toBeCloseTo(2, 6);
    expect(radius(20, 2000, 0.4) / r).toBeCloseTo(0.5, 6);
    // doppelt geladen: wie halbe Masse
    expect(radius(40, 2000, 0.2, 2)).toBeCloseTo(r, 9);
  });

  it('fieldFor und mzAt sind Umkehrungen', () => {
    for (const mz of [12, 20, 44, 78, 110]) {
      for (const U of [800, 2000, 4500]) {
        const B = fieldFor(mz, U);
        expect(mzAt(B, U)).toBeCloseTo(mz, 8);
        expect(radius(mz, U, B)).toBeCloseTo(R0, 9);
      }
    }
  });

  it('Prüfwert: CO₂⁺ bei 2 kV auf 15 cm braucht etwa 0,28 T', () => {
    expect(fieldFor(44, 2000, 0.15)).toBeCloseTo(0.285, 3);
  });

  it('Geschwindigkeit: leichte Ionen schneller, Energie gleich', () => {
    expect(speed(20, 2000)).toBeGreaterThan(speed(22, 2000));
    const v = speed(20, 2000);
    const eKin = 0.5 * 20 * U_KG * v * v;
    expect(eKin / E_CHARGE).toBeCloseTo(2000, 6);
    expect(kineticEV(2000)).toBe(2000);
    // Größenordnung: etwa 139 km/s
    expect(v / 1000).toBeGreaterThan(130);
    expect(v / 1000).toBeLessThan(150);
  });

  it('Regler reichen für alle Proben: jedes Ion lässt sich auf den Spalt bringen', () => {
    for (const id of SAMPLE_IDS) {
      for (const ion of SAMPLES[id].ions) {
        for (const U of [U_MIN, 2000, U_MAX]) {
          const B = fieldFor(ion.mz, U);
          if (U === 2000) {
            expect(B, `${id} ${ion.mz}`).toBeGreaterThanOrEqual(B_MIN);
            expect(B, `${id} ${ion.mz}`).toBeLessThanOrEqual(B_MAX);
          }
        }
      }
    }
  });

  it('Standardwerte: Neon-20 trifft bei U = 2000 V und B = 0,192 T', () => {
    const ion = ionAtDetector('ne', 2000, 0.192);
    expect(ion?.mz).toBe(20);
    expect(ionAtDetector('ne', 2000, 0.3)).toBeNull();
  });

  it('Detektorsignal: Maximum am Peak, null dazwischen', () => {
    const at = (mz: number) => detectorSignal('cl2', 2000, fieldFor(mz, 2000));
    expect(at(35)).toBeCloseTo(100, 6);
    expect(at(37)).toBeCloseTo(32, 6);
    expect(at(36)).toBe(0);
    expect(at(71)).toBe(0);
    expect(at(70)).toBeGreaterThan(at(72));
  });

  it('Proben: Intensitäten relativ (Maximum 100), m/z sortiert und ganzzahlig', () => {
    for (const id of SAMPLE_IDS) {
      const ions = SAMPLES[id].ions;
      expect(Math.max(...ions.map((i) => i.rel)), id).toBe(100);
      for (let i = 1; i < ions.length; i++) expect(ions[i]!.mz).toBeGreaterThan(ions[i - 1]!.mz);
      for (const ion of ions) expect(Number.isInteger(ion.mz)).toBe(true);
      expect(sampleMaxMz(id)).toBe(ions[ions.length - 1]!.mz);
    }
  });

  it('Chlorgas: Molekül-Ionen im Verhältnis 9 : 6 : 1, Atom-Ionen 3 : 1', () => {
    const ion = (mz: number) => SAMPLES.cl2.ions.find((i) => i.mz === mz)!.rel;
    expect(ion(72) / ion(70)).toBeCloseTo(6 / 9 * 0.96, 1);
    expect(ion(74) / ion(70)).toBeCloseTo(1 / 9 * 0.92, 1);
    expect(ion(37) / ion(35)).toBeCloseTo(0.32, 2);
  });

  it('Luft: Stickstoff vor Sauerstoff vor Argon', () => {
    const r = (mz: number) => SAMPLES.luft.ions.find((i) => i.mz === mz)!.rel;
    expect(r(28)).toBeGreaterThan(r(32));
    expect(r(32)).toBeGreaterThan(r(40));
    expect(r(32) / r(28)).toBeCloseTo(21 / 78, 1);
  });
});

describe('Isotope und mittlere Atommasse', () => {
  it('Häufigkeiten ergeben je Element 100 %', () => {
    for (const el of ISO_ELEMENTS) {
      const sum = ISOTOPES[el].reduce((s, i) => s + i.abundance, 0);
      expect(sum, el).toBeGreaterThan(99.9);
      expect(sum, el).toBeLessThan(100.1);
    }
  });

  it('Isotopenmasse liegt nahe der Massenzahl, aufsteigend', () => {
    for (const el of ISO_ELEMENTS) {
      const list = ISOTOPES[el];
      for (const iso of list) expect(Math.abs(iso.mass - iso.a), `${el}${iso.a}`).toBeLessThan(0.1);
      for (let i = 1; i < list.length; i++) expect(list[i]!.a).toBeGreaterThan(list[i - 1]!.a);
    }
  });

  it('mittlere Atommasse trifft das Periodensystem (Kern-Daten)', () => {
    for (const el of ISO_ELEMENTS) {
      const pse = elementBySymbol(el)!.molarMass;
      expect(Math.abs(averageMass(el) - pse), el).toBeLessThan(el === 'Pb' ? 0.05 : 0.01);
    }
  });

  it('Prüfwerte aus dem Steckbrief', () => {
    expect(averageMass('Cl')).toBeCloseTo(35.45, 2);
    expect(averageMass('Ne')).toBeCloseTo(20.18, 2);
    expect(averageMass('Cu')).toBeCloseTo(63.55, 2);
    expect(averageMass('Br')).toBeCloseTo(79.9, 2);
    expect(averageMass('Mg')).toBeCloseTo(24.31, 2);
  });

  it('Rechnung mit Massenzahlen ist eine gute Näherung', () => {
    for (const el of ISO_ELEMENTS) expect(Math.abs(averageMass(el, true) - averageMass(el)), el).toBeLessThan(0.35);
  });

  it('Ordnungszahlen passen zum Periodensystem, Neutronen positiv', () => {
    for (const el of ISO_ELEMENTS) {
      expect(Z_OF[el], el).toBe(elementBySymbol(el)!.z);
      for (const iso of ISOTOPES[el]) expect(iso.a - Z_OF[el]).toBeGreaterThan(0);
    }
  });

  it('häufigstes Isotop', () => {
    expect(mainIsotope('Cl').a).toBe(35);
    expect(mainIsotope('Ar').a).toBe(40);
    expect(mainIsotope('Pb').a).toBe(208);
    expect(mainIsotope('Br').a).toBe(79);
  });

  it('100 Atome: Summe genau 100, Rundung nach Häufigkeit', () => {
    for (const el of ISO_ELEMENTS) {
      const c = atomCounts(el, 100);
      expect(c.reduce((s, x) => s + x, 0), el).toBe(100);
      expect(c.length).toBe(ISOTOPES[el].length);
      for (const x of c) expect(x).toBeGreaterThanOrEqual(0);
    }
    expect(atomCounts('Cl')).toEqual([76, 24]);
    expect(atomCounts('Cu')).toEqual([69, 31]);
    // seltenes, aber sichtbares Isotop bekommt ein Atom
    expect(atomCounts('Zn')[4]).toBe(1);
  });
});

describe('Isotopenmuster', () => {
  it('Anteile der schweren Isotope', () => {
    expect(P13C).toBeCloseTo(0.0107, 4);
    expect(P37CL).toBeCloseTo(0.2424, 4);
    expect(P81BR).toBeCloseTo(0.4931, 4);
  });

  it('Einzelverteilung ist binomial und normiert', () => {
    const d = atomDist(3, 0.25, 2);
    expect(d.length).toBe(7);
    expect(d.reduce((s, x) => s + x, 0)).toBeCloseTo(1, 12);
    expect(d[0]).toBeCloseTo(0.75 ** 3, 12);
    expect(d[2]).toBeCloseTo(3 * 0.75 ** 2 * 0.25, 12);
    expect(d[1]).toBe(0);
  });

  it('Prüfwert Cl₂: 100 : 64,0 : 10,2', () => {
    const p = isotopePattern(0, 2, 0);
    expect(p.map((x) => x.shift)).toEqual([0, 2, 4]);
    expect(p[1]!.rel).toBeCloseTo(64.0, 1);
    expect(p[2]!.rel).toBeCloseTo(10.2, 1);
  });

  it('ein Chlor 3 : 1, ein Brom 1 : 1, zwei Brom 1 : 2 : 1', () => {
    const cl = isotopePattern(0, 1, 0);
    expect(cl[1]!.rel).toBeCloseTo(32, 0);
    const br = isotopePattern(0, 0, 1);
    expect(br[1]!.rel).toBeCloseTo(97.3, 1);
    const br2 = isotopePattern(0, 0, 2);
    expect(br2[1]!.shift).toBe(2);
    expect(br2[1]!.rel).toBe(100);
    expect(br2[0]!.rel / br2[2]!.rel).toBeCloseTo((0.5069 / 0.4931) ** 2, 3);
  });

  it('M+1 wächst mit der Zahl der C-Atome (1,1 % je C)', () => {
    for (const n of [1, 2, 6, 10]) {
      const p = isotopePattern(n, 0, 0, 0);
      const m1 = p.find((x) => x.shift === 1)!;
      expect(m1.rel).toBeCloseTo(100 * n * (P13C / (1 - P13C)), 6);
    }
    expect(carbonsFromM1(6.6)).toBe(6);
    expect(carbonsFromM1(1.1)).toBe(1);
    expect(carbonsFromM1(7.7)).toBe(7);
  });

  it('Wahrscheinlichkeiten summieren sich zu 1', () => {
    for (const [c, cl, br] of [
      [1, 2, 0],
      [2, 0, 1],
      [6, 3, 2],
      [0, 1, 1],
    ] as const) {
      const p = isotopePattern(c, cl, br, 0);
      expect(p.reduce((s, x) => s + x.p, 0)).toBeCloseTo(1, 10);
      expect(Math.max(...p.map((x) => x.rel))).toBeCloseTo(100, 10);
    }
  });

  it('Formel, Wasserstoff und Masse', () => {
    expect(hydrogenCount(1, 2, 0)).toBe(2);
    expect(patternFormula(1, 2, 0)).toBe('CH_2Cl_2');
    expect(patternMass(1, 2, 0)).toBe(84);
    expect(patternFormula(0, 2, 0)).toBe('Cl_2');
    expect(patternMass(0, 2, 0)).toBe(70);
    expect(patternFormula(2, 0, 1)).toBe('C_2H_5Br');
    expect(patternMass(2, 0, 1)).toBe(108);
    expect(patternFormula(1, 4, 0)).toBe('CCl_4');
    expect(patternMass(1, 4, 0)).toBe(152);
    expect(patternName(1, 2, 0)?.de).toBe('Dichlormethan');
  });

  it('nur sinnvolle Kombinationen', () => {
    expect(patternValid(0, 0, 0)).toBe(false);
    expect(patternValid(0, 3, 0)).toBe(false);
    expect(patternValid(0, 1, 1)).toBe(true);
    expect(patternValid(1, 4, 0)).toBe(true);
    expect(patternValid(1, 4, 1)).toBe(false);
  });
});

describe('Molekülspektren', () => {
  it('Molekülmasse passt zur Formel', () => {
    for (const id of MOLECULE_IDS) {
      const mol = MOLECULES[id];
      expect(nominalMass(mol.formula), id).toBe(mol.m);
      expect(molecularPeak(id).mz, id).toBe(mol.m);
    }
  });

  it('jedes Bruchstück hat die Masse seiner Formel', () => {
    for (const id of MOLECULE_IDS) {
      for (const pk of MOLECULES[id].peaks) expect(nominalMass(pk.ion, pk.iso), `${id} ${pk.mz}`).toBe(pk.mz);
    }
  });

  it('Massenbilanz: Bruchstück + abgespaltenes Teilchen = Ausgangs-Ion', () => {
    for (const id of MOLECULE_IDS) {
      const mol = MOLECULES[id];
      for (const pk of mol.peaks) {
        if (!pk.lost) continue;
        const from = pk.from ?? mol.m + (pk.iso ? 2 : 0);
        expect(pk.mz + nominalMass(pk.lost), `${id} ${pk.mz}`).toBe(from);
        if (pk.from) expect(mol.peaks.some((q) => q.mz === pk.from), `${id}: Ausgangs-Ion ${pk.from}`).toBe(true);
      }
    }
  });

  it('Kettenglieder ergeben die Summenformel, behaltene Glieder das Ion', () => {
    for (const id of MOLECULE_IDS) {
      const mol = MOLECULES[id];
      const sum = mol.groups.reduce((s, gr) => s + nominalMass(gr), 0);
      expect(sum, id).toBe(mol.m);
      for (const pk of mol.peaks) {
        if (!pk.keep) continue;
        const part = mol.groups.slice(pk.keep[0], pk.keep[1] + 1).reduce((s, gr) => s + nominalMass(gr), 0);
        expect(part + (pk.iso ? 2 : 0), `${id} ${pk.mz}`).toBe(pk.mz);
      }
    }
  });

  it('Intensitäten: genau ein Basispeak mit 100, Peaks einzeln', () => {
    for (const id of MOLECULE_IDS) {
      const peaks = MOLECULES[id].peaks;
      expect(peaks.filter((p) => p.rel === 100).length, id).toBe(1);
      expect(new Set(peaks.map((p) => p.mz)).size, id).toBe(peaks.length);
      for (const p of peaks) {
        expect(p.rel).toBeGreaterThan(0);
        expect(p.rel).toBeLessThanOrEqual(100);
      }
    }
  });

  it('bekannte Basispeaks (Steckbrief)', () => {
    expect(basePeak('propanon').mz).toBe(43);
    expect(basePeak('propanal').mz).toBe(29);
    expect(basePeak('ethanol').mz).toBe(31);
    expect(basePeak('toluol').mz).toBe(91);
    expect(basePeak('butan').mz).toBe(43);
    expect(basePeak('methylpropan').mz).toBe(43);
    expect(basePeak('pentan3on').mz).toBe(57);
    expect(basePeak('pentan2on').mz).toBe(43);
    expect(basePeak('benzol').mz).toBe(78);
    expect(basePeak('methan').mz).toBe(16);
    expect(basePeak('bromethan').mz).toBe(29);
  });

  it('Isomere: gleiche Masse, unterscheidbar an den Bruchstücken', () => {
    for (const id of MOLECULE_IDS) {
      const partner = MOLECULES[id].partner;
      if (!partner) continue;
      expect(MOLECULES[partner].partner, id).toBe(id);
      expect(MOLECULES[partner].m, id).toBe(MOLECULES[id].m);
    }
    const has = (id: (typeof MOLECULE_IDS)[number], mz: number) => (MOLECULES[id].peaks.find((p) => p.mz === mz)?.rel ?? 0) >= 10;
    // Propanal hat 29, Propanon nicht
    expect(has('propanal', 29)).toBe(true);
    expect(has('propanon', 29)).toBe(false);
    // Pentan-3-on: 57, kein 43; Pentan-2-on: 43, kein 57
    expect(has('pentan3on', 57) && !has('pentan3on', 43)).toBe(true);
    expect(has('pentan2on', 43) && !has('pentan2on', 57)).toBe(true);
    // Butan: deutlich 29; 2-Methylpropan: kaum 29, Molekül-Ion kleiner
    expect(has('butan', 29)).toBe(true);
    expect(has('methylpropan', 29)).toBe(false);
    expect(molecularPeak('methylpropan').rel).toBeLessThan(molecularPeak('butan').rel);
  });

  it('Halogene: M+2 passt zum Isotopenverhältnis', () => {
    const cl = MOLECULES.chlormethan.peaks;
    expect(cl.find((p) => p.mz === 52)!.rel / cl.find((p) => p.mz === 50)!.rel).toBeCloseTo(P37CL / (1 - P37CL), 1);
    const br = MOLECULES.bromethan.peaks;
    expect(br.find((p) => p.mz === 110)!.rel / br.find((p) => p.mz === 108)!.rel).toBeCloseTo(P81BR / (1 - P81BR), 1);
  });

  it('¹³C-Peak (M+1) wird ergänzt und ist klein', () => {
    const tol = spectrum('toluol');
    const m1 = tol.find((p) => p.mz === 93)!;
    expect(m1.c13).toBe(true);
    expect(m1.rel).toBeCloseTo(70 * 7 * (P13C / (1 - P13C)), 6);
    const benz = spectrum('benzol').find((p) => p.mz === 79)!;
    expect(benz.rel).toBeCloseTo(6.5, 1);
    for (const id of MOLECULE_IDS) {
      const s = spectrum(id);
      for (let i = 1; i < s.length; i++) expect(s[i]!.mz).toBeGreaterThan(s[i - 1]!.mz);
    }
  });

  it('Massenverluste und typische Abspaltungen', () => {
    expect(massLoss('propanon', 43)).toBe(15);
    expect(lossInfo(15)?.what).toBe('CH_3');
    expect(lossInfo(17)?.what).toBe('OH');
    expect(lossInfo(45)?.what).toBe('COOH');
    expect(lossInfo(2)).toBeNull();
  });

  it('Formelleser', () => {
    expect(nominalMass('CH(CH_3)_3')).toBe(58);
    expect(nominalMass('C_6H_5CH_3')).toBe(92);
    expect(nominalMass('CH_3Cl', '37Cl')).toBe(52);
    expect(() => nominalMass('Xy')).toThrow();
  });
});

describe('Übungsaufgaben', () => {
  const all = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));

  it('mindestens zwölf Aufgaben auf zwei Stufen, darunter Vorhersagen', () => {
    expect(TASK_COUNT).toBeGreaterThanOrEqual(12);
    expect(all.filter((t) => t.level === 1).length).toBeGreaterThanOrEqual(5);
    expect(all.filter((t) => t.level === 2).length).toBeGreaterThanOrEqual(5);
    expect(all.filter((t) => t.predict).length).toBeGreaterThanOrEqual(2);
  });

  it('die gespeicherte Lösung wird als richtig erkannt, Auswahl im Bereich', () => {
    for (const t of all) {
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer + 5))).toBe(false);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
    }
  });

  it('Rechenaufgaben passen zum Modell', () => {
    const r = all.find((t) => t.unit === 'cm')!;
    expect(r.answer).toBeCloseTo(radius(20, 2000, 0.2) * 100, 1);
    const b = all.find((t) => t.unit === 'T')!;
    expect(b.answer).toBeCloseTo(fieldFor(44, 2000, 0.15), 2);
    expect(b.solution.de).toContain('0,28');
    const cu = all.find((t) => t.text.de.includes('Kupfer'))!;
    expect(cu.answer).toBeCloseTo(63.62, 2);
    const dcm = all.find((t) => t.text.de.includes('Dichlormethan'))!;
    const pat = isotopePattern(1, 2, 0, 0);
    expect(Math.abs(dcm.answer - (pat.find((x) => x.shift === 2)!.p / pat[0]!.p) * 100)).toBeLessThanOrEqual(dcm.tol!);
  });

  it('Antworten lesen', () => {
    expect(parseAnswer('14,4 cm')).toBeCloseTo(14.4, 9);
    expect(parseAnswer('0.28 T')).toBeCloseTo(0.28, 9);
    expect(parseAnswer('63,6 u')).toBeCloseTo(63.6, 9);
    expect(parseAnswer('25 %')).toBe(25);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
  });

  it('Aufgabennummern laufen im Kreis', () => {
    expect(makeTask(1)).toBe(makeTask(TASK_COUNT + 1));
    expect(makeTask(0)).toBe(makeTask(TASK_COUNT));
  });
});

describe('Simulation', () => {
  it('mindestens sechs Beispiele mit gültigen Schlüsseln und Werten', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    const keys = new Set(sim.params.map((p) => p.key));
    for (const pr of sim.presets!) {
      const v = pr.values as Record<string, unknown>;
      for (const k of Object.keys(v)) expect(keys.has(k as never), `${pr.id}: ${k}`).toBe(true);
      if ('pr' in v) expect(SAMPLE_IDS).toContain(v.pr);
      if ('el' in v) expect(ISO_ELEMENTS).toContain(v.el);
      if ('mol' in v) expect(MOLECULE_IDS).toContain(v.mol);
      if ('b' in v) {
        expect(Number(v.b)).toBeGreaterThanOrEqual(B_MIN);
        expect(Number(v.b)).toBeLessThanOrEqual(B_MAX);
      }
    }
  });

  it('Beispiele zeigen das Erwartete', () => {
    const val = (id: string) => sim.presets!.find((p) => p.id === id)!.values as Record<string, unknown>;
    // Geräte-Beispiele bringen ein Ion auf den Spalt
    for (const id of ['neon', 'chlorgas', 'luft']) {
      const v = val(id);
      expect(ionAtDetector(v.pr as never, Number(v.u), Number(v.b)), id).not.toBeNull();
    }
    expect(ionAtDetector('cl2', 2000, Number(val('chlorgas').b))!.mz).toBe(35);
    expect(ionAtDetector('luft', 2000, Number(val('luft').b))!.mz).toBe(28);
    // gewählte Peaks gibt es im Spektrum
    for (const id of ['propanon', 'aldehyd', 'butan', 'toluol', 'bromethan']) {
      const v = val(id);
      expect(spectrum(v.mol as never).some((p) => p.mz === Number(v.pk)), id).toBe(true);
    }
    // Muster-Beispiele sind gültig
    for (const id of ['brom', 'dcm']) {
      const v = val(id);
      expect(patternValid(Number(v.nc), Number(v.ncl), Number(v.nbr)), id).toBe(true);
    }
  });

  it('mindestens drei Ansichten, Schlüssel ohne _, Wahrheitswerte als Schalter', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(3);
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
    expect(sim.params.find((p) => p.key === 'vgl')?.type).toBe('boolean');
  });
});
