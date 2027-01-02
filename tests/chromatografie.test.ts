import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  ANALYTE_IDS,
  ANALYTES,
  bestAcetone,
  checkTask,
  DYES,
  ELUENT_IDS,
  EPS_ACETONE,
  EPS_PETROL,
  frontHeight,
  GC_N,
  GC_SAMPLES,
  GC_TM,
  gcK,
  gcPeaks,
  gcSignal,
  kFromRf,
  LEAF_DYES,
  leafEluentStrength,
  leafRfAt,
  leafSpotRf,
  makeTask,
  matchReference,
  minResolution,
  mixStrength,
  PAPER,
  PAPER_DYES,
  PAPER_RF,
  PAPER_SAMPLES,
  paperRf,
  parseAnswer,
  resolution,
  retentionTime,
  rfFromK,
  rfValue,
  SAMPLES,
  simulateWalk,
  spotSigma,
  spotsFor,
  TASK_KINDS,
  timeToFront,
  WASHBURN_K,
  type SampleId,
} from '../src/simulations/chemie/chromatografie/model';

describe('Chromatografie: Grundformeln (Prüfwerte aus dem Steckbrief)', () => {
  it('Rf = Laufstrecke Stoff : Laufstrecke Front', () => {
    expect(rfValue(3.2, 8.0)).toBeCloseTo(0.4, 12);
    expect(rfValue(0, 8)).toBe(0);
    expect(rfValue(8, 8)).toBe(1);
    // nie über 1, nie negativ, Front 0 ergibt 0
    expect(rfValue(9, 8)).toBe(1);
    expect(rfValue(-1, 8)).toBe(0);
    expect(rfValue(1, 0)).toBe(0);
  });

  it('Rf = 1/(1 + k) und k = 1/Rf − 1 sind Umkehrungen', () => {
    expect(rfFromK(1.5)).toBeCloseTo(0.4, 12);
    expect(kFromRf(0.4)).toBeCloseTo(1.5, 12);
    expect(rfFromK(0)).toBe(1);
    expect(kFromRf(0)).toBe(Infinity);
    for (const k of [0.1, 0.5, 1, 2, 3, 9]) expect(kFromRf(rfFromK(k))).toBeCloseTo(k, 10);
  });

  it('Lucas-Washburn: h² = K·t, K = 0,06 cm²/s → 6 cm nach 600 s', () => {
    expect(frontHeight(0.06, 600)).toBeCloseTo(6, 10);
    expect(timeToFront(0.06, 6)).toBeCloseTo(600, 10);
    // doppelte Höhe braucht vierfache Zeit
    expect(timeToFront(0.06, 4) / timeToFront(0.06, 2)).toBeCloseTo(4, 12);
    // Deckel bei hMax
    expect(frontHeight(1, 1000, 8)).toBe(8);
    expect(frontHeight(1, -5)).toBe(0);
  });

  it('Elutionsstärke einer Mischung nach Snyder: 30 % Aceton ≈ 0,340', () => {
    const eps = mixStrength(0.01, 0.53, 0.3, 2.5);
    const byHand = 0.01 + Math.log10(0.3 * 10 ** 1.3 + 0.7) / 2.5;
    expect(eps).toBeCloseTo(byHand, 12);
    expect(eps).toBeCloseTo(0.34, 2);
    expect(mixStrength(0.01, 0.53, 0)).toBe(0.01);
    expect(mixStrength(0.01, 0.53, 1)).toBeCloseTo(0.53, 12);
    // monoton und schon bei wenig B steil
    let last = -1;
    for (let x = 0; x <= 1.0001; x += 0.05) {
      const e = mixStrength(0.01, 0.53, x);
      expect(e).toBeGreaterThan(last);
      last = e;
    }
    expect(mixStrength(0.01, 0.53, 0.1)).toBeGreaterThan(0.01 + 0.1 * 0.52);
  });

  it('Auflösung R_s = Δz / (2(σ₁ + σ₂)): Δz = 0,6 cm, σ = 0,15 cm → 1,0', () => {
    expect(resolution(1, 0.15, 1.6, 0.15)).toBeCloseTo(1, 12);
    expect(resolution(1.6, 0.15, 1, 0.15)).toBeCloseTo(1, 12);
  });

  it('Fleckbreite wächst mit der Laufstrecke (σ² = σ₀² + H·z)', () => {
    expect(spotSigma(0)).toBeCloseTo(0.12, 12);
    expect(spotSigma(5) ** 2).toBeCloseTo(0.12 ** 2 + 0.004 * 5, 12);
    expect(spotSigma(8)).toBeGreaterThan(spotSigma(2));
  });

  it('GC: t_R = t_M · (1 + k); t_M = 1,0 min, k = 3 → 4,0 min', () => {
    expect(retentionTime(1, 3)).toBe(4);
    expect(retentionTime(1.2, 0)).toBe(1.2);
  });
});

describe('Chromatografie: Farbstoffe auf Papier (Modellwerte)', () => {
  it('jeder Rf-Wert liegt zwischen 0 und 1, im unpolaren Benzin fast am Start', () => {
    for (const d of PAPER_DYES)
      for (const e of ELUENT_IDS) {
        const rf = PAPER_RF[d][e];
        expect(rf).toBeGreaterThan(0);
        expect(rf).toBeLessThan(1);
        if (e === 'benzin') expect(rf).toBeLessThanOrEqual(0.05);
        else expect(rf).toBeGreaterThanOrEqual(0.1);
      }
  });

  it('Ethanol dreht die Reihenfolge von Rot und Gelb um (Fehlvorstellung „Masse entscheidet“)', () => {
    expect(paperRf('rot', 'wasser')).toBeLessThan(paperRf('gelb', 'wasser'));
    expect(paperRf('rot', 'ethanol')).toBeGreaterThan(paperRf('gelb', 'ethanol'));
  });

  it('Kochsalzlösung trennt die Lebensmittelfarben besser als Wasser', () => {
    const rs = (e: 'wasser' | 'salz') => minResolution(spotsFor('lebensmittel', (d) => paperRf(d, e), PAPER.maxRun)).rs;
    expect(rs('salz')).toBeGreaterThan(rs('wasser'));
    expect(rs('salz')).toBeGreaterThanOrEqual(1);
  });

  it('schwarzer Filzstift mit Wasser: vier getrennte Flecke', () => {
    const s = spotsFor('schwarz', (d) => paperRf(d, 'wasser'), PAPER.maxRun);
    expect(s).toHaveLength(4);
    expect(minResolution(s).rs).toBeGreaterThanOrEqual(1);
    // Fleck des Allurarots bei 0,45 · 8 cm = 3,6 cm
    expect(s.find((x) => x.dye === 'rot')!.z).toBeCloseTo(3.6, 10);
  });

  it('Gemische haben mehrere Bestandteile, Vergleichsstoffe genau einen', () => {
    for (const id of PAPER_SAMPLES) {
      const s = SAMPLES[id];
      if (s.pure) expect(s.parts).toHaveLength(1);
      else expect(s.parts.length).toBeGreaterThanOrEqual(2);
      for (const p of s.parts) expect(DYES[p.dye].system).toBe('papier');
    }
    expect(SAMPLES.blatt.parts.map((p) => p.dye).sort()).toEqual([...LEAF_DYES].sort());
  });

  it('Startlinie unter dem Fließmittel: kein Chromatogramm', () => {
    expect(spotsFor('schwarz', (d) => paperRf(d, 'wasser'), 8, true)).toEqual([]);
  });

  it('Rf bleibt während des Laufs gleich (Fehlvorstellung „hängt von der Wartezeit ab“)', () => {
    for (const front of [1, 3, 5, 8]) {
      const s = spotsFor('gruen', (d) => paperRf(d, 'wasser'), front);
      for (const sp of s) expect(rfValue(sp.z, front)).toBeCloseTo(paperRf(sp.dye, 'wasser'), 12);
    }
  });

  it('Zuordnung über Vergleichsstoffe, auch mit auf 1 mm gerundeten Messwerten', () => {
    for (const d of ['blau', 'gelb', 'rot', 'violett'] as const) {
      const z = Math.round(paperRf(d, 'wasser') * 8 * 10) / 10;
      expect(matchReference(z / 8, ['blau', 'gelb', 'rot', 'violett'], 'wasser')).toBe(d);
    }
    // fehlt der Vergleichsstoff, gibt es keinen Treffer
    expect(matchReference(paperRf('violett', 'wasser'), ['blau', 'gelb', 'rot'], 'wasser')).toBeNull();
    // brauner Stift: Rot, Gelborange, Blau
    const brown = spotsFor('braun', (d) => paperRf(d, 'wasser'), 8).map((s) => matchReference(s.rf, ['rot', 'orange', 'blau'], 'wasser'));
    expect(brown.sort()).toEqual(['blau', 'orange', 'rot']);
  });

  it('Front erreicht die 8 cm nach Lucas-Washburn in rund 18 min (Papier)', () => {
    const h = PAPER.start + PAPER.maxRun - PAPER.liquid;
    const t = timeToFront(WASHBURN_K.papier, h);
    expect(t).toBeCloseTo((8.5 * 8.5) / 3.6, 10);
    expect(t).toBeGreaterThan(15);
    expect(t).toBeLessThan(25);
  });
});

describe('Chromatografie: Blattfarbstoffe auf Kieselgel', () => {
  it('bei 30 % Aceton die Bezugswerte (Carotin oben, Neoxanthin unten)', () => {
    const eps = leafEluentStrength(30);
    // Bezugsstärke liegt sehr nahe an 0,34
    expect(Math.abs(eps - 0.34)).toBeLessThan(0.002);
    const rf = Object.fromEntries(LEAF_DYES.map((d) => [d, leafRfAt(d, eps)]));
    expect(rf.carotin).toBeGreaterThan(0.9);
    expect(rf.carotin).toBeGreaterThan(rf.chla!);
    expect(rf.chla).toBeGreaterThan(rf.chlb!);
    expect(rf.chlb).toBeGreaterThan(rf.lutein!);
    expect(rf.lutein).toBeGreaterThan(rf.neoxanthin!);
  });

  it('polareres Fließmittel: jeder Rf steigt (Vorhersage-Aufgabe)', () => {
    for (const d of LEAF_DYES) {
      let last = -1;
      for (let p = 0; p <= 100; p += 10) {
        const rf = leafSpotRf(p)(d);
        expect(rf).toBeGreaterThan(last);
        last = rf;
      }
    }
  });

  it('zu unpolar oder zu polar trennt schlecht, 30 % ist am besten', () => {
    const rs = (p: number) => minResolution(spotsFor('blatt', leafSpotRf(p), 8)).rs;
    expect(rs(5)).toBeLessThan(1);
    expect(rs(90)).toBeLessThan(1);
    expect(rs(30)).toBeGreaterThanOrEqual(1);
    const best = bestAcetone();
    expect(best.percent).toBe(30);
    expect(best.rs).toBeCloseTo(rs(30), 12);
  });

  it('Grenzen der Mischung: reiner Petrolether und reines Aceton', () => {
    expect(leafEluentStrength(0)).toBe(EPS_PETROL);
    expect(leafEluentStrength(100)).toBeCloseTo(EPS_ACETONE, 12);
  });
});

describe('Chromatografie: Teilchenmodell', () => {
  it('Zeitanteil in der mobilen Phase nähert sich 1/(1 + k)', () => {
    for (const k of [0.5, 1, 3]) {
      const r = simulateWalk(k, 200000, seededRandom(11));
      expect(r.mobileShare).toBeCloseTo(rfFromK(k), 1);
      expect(Math.abs(r.mobileShare - rfFromK(k))).toBeLessThan(0.03);
    }
  });

  it('k = 0: immer mobil, wandert mit der Front', () => {
    expect(simulateWalk(0, 1000, seededRandom(3)).mobileShare).toBeCloseTo(1, 12);
  });

  it('reproduzierbar mit gleicher Saat (Bildtests)', () => {
    const a = simulateWalk(2, 5000, seededRandom(5));
    const b = simulateWalk(2, 5000, seededRandom(5));
    expect(a).toEqual(b);
  });

  it('Haften dreimal so lange wie mobil → Rf = 0,25', () => {
    expect(rfFromK(3)).toBe(0.25);
  });
});

describe('Chromatografie: Gaschromatografie', () => {
  it('bei 100 °C gilt k = k₁₀₀; Retentionszeiten der Alkane', () => {
    for (const id of ANALYTE_IDS) expect(gcK(id, 100)).toBeCloseTo(ANALYTES[id].k100, 10);
    expect(retentionTime(GC_TM, gcK('c7', 100))).toBeCloseTo(2.8, 10);
    expect(retentionTime(GC_TM, gcK('c9', 100))).toBeCloseTo(9.8, 10);
  });

  it('homologe Reihe: jede CH₂-Gruppe etwa verdoppelt k; Reihenfolge nach Siedetemperatur', () => {
    for (let i = 1; i < ANALYTE_IDS.length; i++) {
      const a = ANALYTE_IDS[i - 1]!;
      const b = ANALYTE_IDS[i]!;
      const f = gcK(b, 100) / gcK(a, 100);
      expect(f).toBeGreaterThan(1.8);
      expect(f).toBeLessThan(2.6);
      expect(ANALYTES[b].bp).toBeGreaterThan(ANALYTES[a].bp);
    }
  });

  it('heißere Säule: kleineres k (van ’t Hoff), Faktor stimmt mit ΔH überein', () => {
    for (const id of ANALYTE_IDS) {
      expect(gcK(id, 160)).toBeLessThan(gcK(id, 100));
      const ratio = gcK(id, 140) / gcK(id, 100);
      const byHand = Math.exp(((ANALYTES[id].dH * 1000) / 8.314462618) * (1 / 413.15 - 1 / 373.15));
      expect(ratio).toBeCloseTo(byHand, 10);
    }
  });

  it('Peakfläche = Stoffmenge (numerisch integriert), Peakbreite σ = t_R/√N', () => {
    const peaks = gcPeaks('unbekannt', 100);
    for (const p of peaks) {
      expect(p.sigma).toBeCloseTo(p.tR / Math.sqrt(GC_N), 12);
      // Fläche um den Peak (±6σ) ohne die anderen Peaks
      const lo = p.tR - 6 * p.sigma;
      const hi = p.tR + 6 * p.sigma;
      let area = 0;
      const n = 4000;
      for (let i = 0; i < n; i++) {
        const t = lo + ((i + 0.5) / n) * (hi - lo);
        area += (gcSignal([p], t) * (hi - lo)) / n;
      }
      expect(area).toBeCloseTo(p.amount, 2);
    }
    // unbekannte Probe: doppelt so viel Nonan wie Heptan
    expect(peaks.find((p) => p.id === 'c9')!.area / peaks.find((p) => p.id === 'c7')!.area).toBe(2);
  });

  it('alle Proben bestehen aus bekannten Alkanen', () => {
    for (const s of Object.values(GC_SAMPLES)) for (const p of s.parts) expect(ANALYTE_IDS).toContain(p.id);
  });
});

describe('Chromatografie: Aufgaben', () => {
  it('zwölf Arten, je sechs Grund- und erhöhtes Niveau, mindestens zwei Vorhersage-Aufgaben', () => {
    expect(TASK_KINDS).toHaveLength(12);
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 1)).toHaveLength(6);
    expect(tasks.filter((t) => t.level === 2)).toHaveLength(6);
    expect(tasks.filter((t) => t.predict).length).toBeGreaterThanOrEqual(2);
  });

  it('jede Aufgabe ist mit ihrer eigenen Lösung richtig und hat Texte in beiden Sprachen', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(t.solution.en.length).toBeGreaterThan(5);
      expect(t.text.de).not.toMatch(/NaN|undefined/);
      expect(t.solution.de).not.toMatch(/NaN|undefined/);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(checkTask(t, String(t.answer))).toBe(true);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer * 1.5 + 1))).toBe(false);
      }
    }
  });

  it('Rf-Aufgabe: Ergebnis aus den Strecken im Text', () => {
    const t = makeTask(1);
    expect(t.kind).toBe('rf');
    const nums = t.text.en.match(/\d+(\.\d+)?/g)!.map(Number);
    expect(t.answer).toBeCloseTo(nums[0]! / nums[1]!, 12);
  });

  it('Zählaufgabe stimmt mit der Zahl der Bestandteile', () => {
    const t = makeTask(2);
    expect(t.kind).toBe('count');
    const sample = (['schwarz', 'gruen', 'braun', 'violettstift', 'lebensmittel'] as SampleId[]).find((s) => t.text.de.includes(SAMPLES[s].name.de))!;
    expect(t.answer).toBe(SAMPLES[sample].parts.length);
  });

  it('Eingaben mit Komma, Punkt und Minuszeichen', () => {
    expect(parseAnswer('0,4')).toBe(0.4);
    expect(parseAnswer(' 2.5 ')).toBe(2.5);
    expect(parseAnswer('−1')).toBe(-1);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBeNull();
  });
});

describe('Aufgabe Rf: Rundung', () => {
  it('auf zwei Nachkommastellen gerundete Rf-Werte gelten', () => {
    let count = 0;
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      if (t.kind !== 'rf') continue;
      count++;
      expect(checkTask(t, t.answer.toFixed(2).replace('.', ',')), `${n}`).toBe(true);
    }
    expect(count).toBeGreaterThan(0);
  });
});
