/**
 * Titration: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/titration.md),
 * Äquivalenzpunkte, Indikatoren, Schulnäherungen, Teilchen-Lupe und Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation } from '../src/sim-core/chem';
import {
  allEqVolumes,
  bufferCapacityAt,
  checkUnknown,
  measurementVolumes,
  unknownConc,
  approximations,
  axisMax,
  buildSetup,
  checkTask,
  concentrationFromEq,
  curve,
  eqVolumes,
  fractionsAt,
  halfEq,
  halfEqPKa,
  indicatorById,
  indicatorResult,
  largestRemainder,
  lensParticles,
  mainEq,
  makeTask,
  measuredPH,
  parseAnswer,
  phAt,
  POLY_IDS,
  SAMPLE_IDS,
  SAMPLES,
  sampleMmol,
  slopeAt,
  speciesCharges,
  speciesNames,
  startDegree,
  suitableIndicators,
  TASK_KINDS,
  tangentMethod,
  titrantFormula,
  volumeAtPH,
  vinegarPercent,
  type SampleId,
  type TitrationParams,
} from '../src/simulations/chemie/titration/model';

const std = (sample: SampleId, extra: Partial<TitrationParams> = {}): TitrationParams => ({ sample, cs: 0.1, vs: 20, ct: 0.1, ...extra });

describe('Prüfwerte aus dem Steckbrief (20 mL, 0,1 mol/L, 25 °C)', () => {
  it('Salzsäure mit Natronlauge', () => {
    const p = std('hcl');
    expect(phAt(p, 0)).toBeCloseTo(1.0, 3);
    // −lg(0,001 mol / 0,030 L) = 1,477
    expect(phAt(p, 10)).toBeCloseTo(1.477, 3);
    // Neutralpunkt (pKw 13,995 bei 25 °C)
    expect(phAt(p, 20)).toBeCloseTo(6.997, 2);
    // 14 − (−lg 0,02) = 12,30 (pKw 13,995 → 12,296)
    expect(phAt(p, 30)).toBeCloseTo(12.296, 2);
  });

  it('Essigsäure mit Natronlauge', () => {
    const p = std('acetic');
    expect(phAt(p, 0)).toBeCloseTo(2.878, 2);
    expect(phAt(p, 10)).toBeCloseTo(4.75, 2);
    expect(phAt(p, 20)).toBeCloseTo(8.722, 2);
  });

  it('Phosphorsäure: zwei sichtbare Äquivalenzpunkte bei 20 und 40 mL', () => {
    const p = std('h3po4');
    expect(eqVolumes(p)).toEqual([20, 40]);
    expect(allEqVolumes(p)).toEqual([20, 40, 60]);
    expect(phAt(p, 20)).toBeCloseTo(4.7, 1);
    expect(phAt(p, 40)).toBeCloseTo(9.67, 1);
  });

  it('verdünnte Essigsäure (0,001 mol/L): Näherung weicht ab', () => {
    const p = std('acetic', { cs: 0.001, ct: 0.001 });
    expect(phAt(p, 0)).toBeCloseTo(3.904, 2);
    const start = approximations(p).find((a) => a.key === 'start')!;
    expect(start.pH).toBeCloseTo(3.88, 2);
    expect(startDegree(p)!).toBeGreaterThan(0.1);
  });
});

describe('Aufbau der Proben', () => {
  it('alle Proben ergeben sinnvolle Start-pH-Werte', () => {
    const acidStart: Partial<Record<SampleId, [number, number]>> = {
      hcl: [0.9, 1.1],
      acetic: [2.8, 3],
      formic: [2.3, 2.5],
      h3po4: [1.5, 1.8],
      oxalic: [1.1, 1.4],
      nh3: [11, 11.3],
      naoh: [12.9, 13.1],
      na2co3: [11.5, 11.8],
    };
    for (const id of SAMPLE_IDS) {
      const [lo, hi] = acidStart[id]!;
      const pH = phAt(std(id), 0);
      expect(pH, id).toBeGreaterThan(lo);
      expect(pH, id).toBeLessThan(hi);
    }
  });

  it('Säuren werden mit NaOH, Basen mit HCl titriert', () => {
    for (const id of SAMPLE_IDS) {
      const s = SAMPLES[id];
      expect(titrantFormula(s), id).toBe(s.kind === 'acid' ? 'NaOH' : 'HCl');
      const setup = buildSetup(std(id));
      const q = setup.titrant.spectatorCharge!;
      expect(Math.sign(q), id).toBe(s.kind === 'acid' ? 1 : -1);
    }
  });

  it('Säurekurven steigen, Basenkurven fallen (monoton)', () => {
    for (const id of SAMPLE_IDS) {
      const p = std(id);
      const pts = curve(p, axisMax(p), 200);
      const sign = SAMPLES[id].kind === 'acid' ? 1 : -1;
      for (let i = 1; i < pts.length; i++) expect(sign * (pts[i]![1] - pts[i - 1]![1]), `${id} bei ${pts[i]![0]}`).toBeGreaterThan(-1e-9);
    }
  });

  it('Reaktionsgleichungen sind ausgeglichen und passen zur Anzeige', () => {
    for (const id of SAMPLE_IDS) {
      const s = SAMPLES[id];
      expect(s.equations.length, id).toBe(s.equationsAscii.length);
      for (const eq of s.equationsAscii) expect(checkBalance(parseEquation(eq)).balanced, eq).toBe(true);
    }
  });

  it('Wasser verdünnt, ändert aber das Äquivalenzvolumen nicht', () => {
    const a = std('acetic');
    const b = std('acetic', { water: 80 });
    expect(mainEq(a)).toBe(mainEq(b));
    // Start-pH steigt durch Verdünnung, pH am Halbäquivalenzpunkt bleibt fast gleich
    expect(phAt(b, 0)).toBeGreaterThan(phAt(a, 0) + 0.2);
    expect(Math.abs(phAt(b, 10) - phAt(a, 10))).toBeLessThan(0.05);
    // der Sprung ist kleiner
    expect(slopeAt(b, 20)).toBeLessThan(slopeAt(a, 20));
  });

  it('Stoffmenge und Konzentration aus dem Äquivalenzvolumen', () => {
    expect(sampleMmol(std('acetic'))).toBeCloseTo(2, 10);
    expect(concentrationFromEq(20, 0.1, 20)).toBeCloseTo(0.1, 10);
    // zweiprotonig: c = c(NaOH)·V / (2·V(Probe))
    expect(concentrationFromEq(40, 0.1, 20, 2)).toBeCloseTo(0.1, 10);
    expect(vinegarPercent(0.833)).toBeCloseTo(5.0, 1);
  });
});

describe('Äquivalenzpunkte', () => {
  it('liegen bei starker und schwacher Säure gleicher Konzentration beim selben Volumen', () => {
    expect(mainEq(std('hcl'))).toBe(mainEq(std('acetic')));
    expect(mainEq(std('formic'))).toBe(20);
  });

  it('pH am Äquivalenzpunkt: schwache Säure basisch, schwache Base sauer, starke neutral', () => {
    expect(phAt(std('acetic'), 20)).toBeGreaterThan(8);
    expect(phAt(std('nh3'), 20)).toBeLessThan(6);
    expect(phAt(std('nh3'), 20)).toBeCloseTo(5.28, 1);
    expect(Math.abs(phAt(std('hcl'), 20) - 7)).toBeLessThan(0.05);
    expect(Math.abs(phAt(std('naoh'), 20) - 7)).toBeLessThan(0.05);
  });

  it('die Kurve ist am Äquivalenzpunkt am steilsten', () => {
    for (const id of ['hcl', 'acetic', 'formic', 'nh3', 'naoh'] as SampleId[]) {
      const p = std(id);
      const veq = mainEq(p);
      const sEq = Math.abs(slopeAt(p, veq));
      for (const f of [0.3, 0.5, 0.8, 1.2, 1.5]) expect(sEq, `${id} gegen ${f}·V(ÄP)`).toBeGreaterThan(Math.abs(slopeAt(p, veq * f)));
    }
  });

  it('Oxalsäure: nur ein sichtbarer Sprung nach beiden Protonen', () => {
    const p = std('oxalic');
    expect(eqVolumes(p)).toEqual([40]);
    expect(allEqVolumes(p)).toEqual([20, 40]);
    expect(Math.abs(slopeAt(p, 20))).toBeLessThan(1);
    expect(Math.abs(slopeAt(p, 40))).toBeGreaterThan(10);
  });

  it('Phosphorsäure: 3. Stufe ohne Sprung', () => {
    const p = std('h3po4');
    expect(Math.abs(slopeAt(p, 60))).toBeLessThan(0.1);
    expect(Math.abs(slopeAt(p, 20))).toBeGreaterThan(1);
  });

  it('Natriumcarbonat mit Salzsäure: zwei Sprünge, pH etwa 8,3 und 3,9', () => {
    const p = std('na2co3');
    expect(eqVolumes(p)).toEqual([20, 40]);
    expect(phAt(p, 20)).toBeCloseTo(8.34, 1);
    expect(phAt(p, 40)).toBeCloseTo(3.91, 1);
  });

  it('Achsenbereich: etwa 1,6-faches Äquivalenzvolumen, höchstens 50 mL', () => {
    expect(axisMax(std('acetic'))).toBe(40);
    expect(axisMax(std('h3po4'))).toBe(50);
    expect(axisMax(std('acetic', { cs: 0.01 }))).toBe(5);
    expect(axisMax(std('acetic', { cs: 1 }))).toBe(50);
  });
});

describe('Halbäquivalenzpunkt', () => {
  it('pH = pKs bei schwachen Säuren', () => {
    for (const id of ['acetic', 'formic'] as SampleId[]) {
      const h = halfEq(std(id))!;
      expect(h.v).toBe(10);
      expect(h.pH, id).toBeCloseTo(SAMPLES[id].acid!.pKa[0]!, 1);
    }
  });

  it('Ammoniak: pH = pKs(NH₄⁺) = 9,25', () => {
    const h = halfEq(std('nh3'))!;
    expect(h.pH).toBeCloseTo(9.25, 1);
    expect(halfEqPKa(SAMPLES.nh3)).toBe(9.25);
  });

  it('Carbonat: am ersten Halbäquivalenzpunkt pKs(HCO₃⁻)', () => {
    expect(halfEqPKa(SAMPLES.na2co3)).toBe(10.33);
    expect(halfEq(std('na2co3'))!.pH).toBeCloseTo(10.33, 0);
  });

  it('starke Proben haben keinen Halbäquivalenzpunkt', () => {
    expect(halfEq(std('hcl'))).toBeNull();
    expect(halfEq(std('naoh'))).toBeNull();
    expect(halfEqPKa(SAMPLES.hcl)).toBeNull();
  });
});

describe('volumeAtPH', () => {
  it('findet das Volumen für einen pH-Wert (Säure und Base)', () => {
    const a = std('acetic');
    expect(volumeAtPH(a, 4.75, 40)!).toBeCloseTo(10, 1);
    const b = std('nh3');
    expect(volumeAtPH(b, 9.25, 40)!).toBeCloseTo(10, 1);
  });

  it('liefert 0, wenn der pH schon zu Beginn erreicht ist, und null außerhalb', () => {
    expect(volumeAtPH(std('acetic'), 2, 40)).toBe(0);
    expect(volumeAtPH(std('acetic'), 13.5, 40)).toBeNull();
  });
});

describe('Indikatoren', () => {
  it('Phenolphthalein passt bei Essigsäure, Methylorange nicht', () => {
    const p = std('acetic');
    const php = indicatorResult(p, indicatorById('phenolphthalein')!);
    expect(php.suitable).toBe(true);
    expect(Math.abs(php.errorPct!)).toBeLessThan(1);
    const mo = indicatorResult(p, indicatorById('methyl-orange')!);
    expect(mo.suitable).toBe(false);
    expect(mo.errorPct!).toBeLessThan(-50);
  });

  it('bei Ammoniak passt Methylrot, Phenolphthalein nicht', () => {
    const p = std('nh3');
    expect(indicatorResult(p, indicatorById('methyl-red')!).suitable).toBe(true);
    expect(indicatorResult(p, indicatorById('phenolphthalein')!).suitable).toBe(false);
  });

  it('bei starker Säure (0,1 mol/L) passen fast alle', () => {
    const ids = suitableIndicators(std('hcl')).map((i) => i.id);
    for (const id of ['methyl-orange', 'methyl-red', 'bromothymol-blue', 'phenolphthalein']) expect(ids).toContain(id);
  });

  it('bei starker, aber sehr verdünnter Säure wird die Auswahl kleiner', () => {
    const a = suitableIndicators(std('hcl')).length;
    const b = suitableIndicators(std('hcl', { cs: 0.001, ct: 0.001 })).length;
    expect(b).toBeLessThan(a);
  });

  it('Umschlagsvolumen liegt dort, wo pH = pKs des Indikators', () => {
    const p = std('acetic');
    const ind = indicatorById('bromothymol-blue')!;
    const r = indicatorResult(p, ind);
    expect(phAt(p, r.vChange!)).toBeCloseTo(ind.pKa, 3);
  });

  it('unbekannte ID ergibt null', () => {
    expect(indicatorById('none')).toBeNull();
  });
});

describe('Schulnäherungen', () => {
  it('stimmen bei 0,1 mol/L auf 0,05 pH mit der exakten Rechnung überein', () => {
    for (const id of ['hcl', 'acetic', 'formic', 'nh3', 'naoh'] as SampleId[]) {
      for (const a of approximations(std(id))) expect(Math.abs(a.pH - a.exact), `${id} ${a.key}`).toBeLessThan(0.05);
    }
  });

  it('haben vier Stellen bei schwachen, drei bei starken Proben', () => {
    expect(approximations(std('acetic')).map((a) => a.key)).toEqual(['start', 'half', 'eq', 'excess']);
    expect(approximations(std('hcl')).map((a) => a.key)).toEqual(['start', 'eq', 'excess']);
  });

  it('gibt es nicht für mehrprotonige Proben', () => {
    for (const id of POLY_IDS) expect(approximations(std(id))).toEqual([]);
  });

  it('Formeln mit deutschem Dezimalkomma und englischem Punkt', () => {
    const a = approximations(std('acetic'))[0]!;
    expect(a.formula.de).toContain('4,75');
    expect(a.formula.en).toContain('4.75');
    expect(a.formula.de).not.toMatch(/\d\.\d/);
  });

  it('Protolysegrad: klein bei 0,1 mol/L, groß bei starker Verdünnung', () => {
    expect(startDegree(std('acetic'))!).toBeLessThan(0.02);
    expect(startDegree(std('acetic', { cs: 0.0001, ct: 0.001 }))!).toBeGreaterThan(0.3);
    expect(startDegree(std('hcl'))).toBeNull();
  });
});

describe('Teilchen-Lupe und Verteilungsdiagramm', () => {
  it('Anteile summieren sich zu 1', () => {
    for (const id of SAMPLE_IDS) {
      if (!SAMPLES[id].acid) continue;
      for (const v of [0, 5, 20, 33]) {
        const f = fractionsAt(std(id), v);
        expect(f.reduce((a, b) => a + b, 0), `${id} ${v}`).toBeCloseTo(1, 10);
        expect(f.length).toBe(speciesNames(SAMPLES[id]).length);
      }
    }
  });

  it('Ladungen der Formen', () => {
    expect(speciesCharges(SAMPLES.h3po4)).toEqual([0, -1, -2, -3]);
    expect(speciesCharges(SAMPLES.nh3)).toEqual([1, 0]);
    expect(speciesCharges(SAMPLES.na2co3)).toEqual([0, -1, -2]);
  });

  it('am Halbäquivalenzpunkt gleich viele HA und A⁻', () => {
    const parts = lensParticles(std('acetic'), 10, 8);
    const ha = parts.find((p) => p.label === 'CH₃COOH')!.count;
    const a = parts.find((p) => p.label === 'CH₃COO⁻')!.count;
    expect(ha).toBe(a);
  });

  it('am Äquivalenzpunkt der Essigsäure: Acetat und Na⁺, keine Essigsäure', () => {
    const parts = lensParticles(std('acetic'), 20, 8);
    expect(parts.find((p) => p.label === 'CH₃COOH')).toBeUndefined();
    expect(parts.find((p) => p.label === 'CH₃COO⁻')!.count).toBe(8);
    expect(parts.find((p) => p.label === 'Na⁺')!.count).toBe(8);
  });

  it('Salzsäure: Cl⁻ immer, H₃O⁺ zu Beginn, OH⁻ im Überschuss', () => {
    const start = lensParticles(std('hcl'), 0, 8);
    expect(start.find((p) => p.label === 'Cl⁻')!.count).toBe(8);
    expect(start.find((p) => p.label === 'H₃O⁺')!.count).toBeGreaterThan(3);
    const after = lensParticles(std('hcl'), 30, 8);
    expect(after.find((p) => p.label === 'OH⁻')!.count).toBeGreaterThan(3);
    expect(after.find((p) => p.label === 'H₃O⁺')).toBeUndefined();
  });

  it('Natriumcarbonat: zwei Na⁺ je Carbonat', () => {
    const parts = lensParticles(std('na2co3'), 0, 8);
    expect(parts.find((p) => p.label === 'Na⁺')!.count).toBe(16);
  });

  it('largestRemainder verteilt genau die Gesamtzahl', () => {
    expect(largestRemainder([0.5, 0.5], 8)).toEqual([4, 4]);
    expect(largestRemainder([0.34, 0.33, 0.33], 10).reduce((a, b) => a + b, 0)).toBe(10);
    expect(largestRemainder([1, 0], 5)).toEqual([5, 0]);
  });
});

describe('Messstreuung', () => {
  it('ist reproduzierbar und klein', () => {
    const p = std('acetic');
    for (const v of [0, 3.5, 10, 19.95, 25]) {
      const a = measuredPH(p, v, true);
      expect(a).toBe(measuredPH(p, v, true));
      expect(Math.abs(a - phAt(p, v))).toBeLessThan(0.15);
    }
  });

  it('ohne Streuung exakt', () => {
    expect(measuredPH(std('hcl'), 5, false)).toBe(phAt(std('hcl'), 5));
  });
});

describe('Aufgaben', () => {
  it('zwölf Arten auf zwei Niveaus', () => {
    expect(TASK_KINDS.length).toBe(12);
    const levels = new Set<number>();
    for (let n = 1; n <= 12; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[n - 1]);
      levels.add(t.level);
    }
    expect([...levels].sort()).toEqual([1, 2]);
    expect(TASK_KINDS.filter((_, i) => makeTask(i + 1).level === 1).length).toBe(6);
  });

  it('die richtige Antwort wird als richtig erkannt (auch mit Komma)', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      const de = String(Math.round(t.answer * 1000) / 1000).replace('.', ',');
      expect(checkTask(t, de), `Aufgabe ${n} (${t.kind}): ${de}`).toBe(true);
    }
  });

  it('eine deutlich falsche Antwort ist falsch', () => {
    for (let n = 1; n <= 24; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer * 1.5 + 3)), `Aufgabe ${n}`).toBe(false);
    }
  });

  it('Texte zweisprachig, ohne Platzhalter, mit Lösungsweg', () => {
    for (let n = 1; n <= 36; n++) {
      const t = makeTask(n);
      for (const s of [t.text.de, t.text.en, t.solution.de, t.solution.en]) {
        expect(s.length).toBeGreaterThan(20);
        expect(s).not.toMatch(/NaN|undefined|Infinity/);
      }
      expect(t.text.de).not.toMatch(/\d\.\d/);
    }
  });

  it('die Antwort passt zum gezeigten Aufbau (Volumen- und pH-Aufgaben)', () => {
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      if (t.kind === 'veq' || t.kind === 'dilute') expect(mainEq(t.setup), `Aufgabe ${n}`).toBeCloseTo(t.answer, 6);
      if (t.kind === 'phosphor2') expect(eqVolumes(t.setup)[1]!).toBeCloseTo(t.answer, 6);
      if (t.kind === 'phStrong') expect(phAt(t.setup, 0)).toBeCloseTo(t.answer, 1);
      if (t.kind === 'phEq') expect(Math.abs(phAt(t.setup, mainEq(t.setup)) - t.answer)).toBeLessThan(0.06);
      if (t.kind === 'excess') expect(Math.abs(phAt(t.setup, Number(t.text.en.match(/^(\d+) mL/)![1])) - t.answer)).toBeLessThan(0.05);
      if (t.kind === 'halfPH') expect(halfEq(t.setup)!.pH).toBeCloseTo(t.answer, 1);
    }
  });

  it('Indikator-Aufgabe: Nummer 1–3, eindeutig bester Indikator', () => {
    for (let n = 4; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('indicator');
      expect([1, 2, 3]).toContain(t.answer);
      const ids = ['methyl-red', 'bromothymol-blue', 'phenolphthalein'];
      const errs = ids.map((id) => Math.abs(indicatorResult(t.setup, indicatorById(id)!).errorPct ?? 1e9));
      const best = errs.indexOf(Math.min(...errs));
      expect(best + 1).toBe(t.answer);
    }
  });

  it('Indikator-Aufgabe: Umschlagbereiche wie im Kern', () => {
    const t = makeTask(4);
    for (const id of ['methyl-red', 'bromothymol-blue', 'phenolphthalein']) {
      const [lo, hi] = indicatorById(id)!.range;
      expect(t.text.en).toContain(`(${lo.toFixed(1)}–${hi.toFixed(1)})`);
    }
  });

  it('Lernmaterial Aufgabe 1: Probe Nr. 73 hat c = 0,073 mol/L', () => {
    expect(unknownConc(73, 'hcl')).toBe(0.073);
  });

  it('Essig-Aufgabe: typischer Speiseessig (4–6 g in 100 mL)', () => {
    for (let n = 10; n <= 130; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('vinegar');
      expect(t.answer).toBeGreaterThan(4);
      expect(t.answer).toBeLessThan(6.5);
    }
  });

  it('parseAnswer liest Komma, Punkt, Minus und Einheiten', () => {
    expect(parseAnswer('0,15')).toBe(0.15);
    expect(parseAnswer(' 8.73 ')).toBe(8.73);
    expect(parseAnswer('−1,5')).toBe(-1.5);
    expect(parseAnswer('20 mL')).toBe(20);
    expect(parseAnswer('0,1 mol/L')).toBe(0.1);
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('')).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBeNull();
  });
});

describe('Tangentenverfahren', () => {
  it('trifft den Äquivalenzpunkt auf 2 % genau', () => {
    for (const id of ['hcl', 'acetic', 'formic', 'nh3', 'naoh'] as SampleId[]) {
      const p = std(id);
      const t = tangentMethod(p)!;
      expect(t, id).not.toBeNull();
      expect(Math.abs(t.v - mainEq(p)) / mainEq(p), id).toBeLessThan(0.02);
    }
  });

  it('die beiden Tangenten sind parallel und berühren die Kurve', () => {
    const p = std('acetic');
    const t = tangentMethod(p)!;
    expect(slopeAt(p, t.a[0])).toBeCloseTo(t.m, 6);
    expect(Math.abs(slopeAt(p, t.b[0]))).toBeCloseTo(Math.abs(t.m), 3);
    expect(t.a[0]).toBeLessThan(20);
    expect(t.b[0]).toBeGreaterThan(20);
    expect(t.bm).toBeCloseTo((t.ba + t.bb) / 2, 10);
  });

  it('Phosphorsäure: am zweiten Äquivalenzpunkt', () => {
    const t = tangentMethod(std('h3po4'))!;
    expect(Math.abs(t.v - 40)).toBeLessThan(1.5);
  });
});

describe('Unbekannte Probe, Pufferkapazität, Messtabelle', () => {
  it('unbekannte Konzentration: 0,040 … 0,160 mol/L, reproduzierbar', () => {
    for (let n = 1; n <= 50; n++) {
      const c = unknownConc(n, 'hcl');
      expect(c).toBeGreaterThanOrEqual(0.04);
      expect(c).toBeLessThanOrEqual(0.16);
      expect(Math.round(c * 1000)).toBeCloseTo(c * 1000, 6);
      expect(unknownConc(n, 'hcl')).toBe(c);
    }
    const all = new Set(Array.from({ length: 20 }, (_, i) => unknownConc(i + 1, 'acetic')));
    expect(all.size).toBeGreaterThan(10);
  });
  it('Ergebnis prüfen: 3 % Toleranz, Komma erlaubt', () => {
    expect(checkUnknown(0.1, '0,102')!.ok).toBe(true);
    expect(checkUnknown(0.1, '0.105')!.ok).toBe(false);
    expect(checkUnknown(0.1, '0.09')!.off).toBeLessThan(0);
    expect(checkUnknown(0.1, 'abc')).toBeNull();
  });
  it('Pufferkapazität: groß am Halbäquivalenzpunkt, klein am Äquivalenzpunkt', () => {
    const p = { sample: 'acetic' as const, cs: 0.1, vs: 20, ct: 0.1, water: 0 };
    const half = halfEq(p)!.v;
    expect(bufferCapacityAt(p, half)).toBeGreaterThan(5 * bufferCapacityAt(p, 20));
    expect(bufferCapacityAt(p, half)).toBeGreaterThan(bufferCapacityAt(p, 3));
  });
  it('Messtabelle: sortiert, ohne doppelte, endet beim aktuellen Volumen', () => {
    const l = measurementVolumes(3.5, [1, 2.25, 9]);
    expect(l).toEqual([0, 1, 2, 2.25, 3, 3.5]);
  });
});
