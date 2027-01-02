import { describe, expect, it } from 'vitest';
import {
  AIR_INDEX,
  airToVacuum,
  ALKALI_IDS,
  ALKALIS,
  checkAnalysis,
  checkTask,
  cobaltTransmission,
  colorName,
  doubletSplitting,
  ELEMENT_IDS,
  elementsForLine,
  encodeSelection,
  evFromWavelength,
  H_LEVEL_MAX,
  hEnergy,
  hIonisation,
  hLineName,
  hSeriesLimit,
  hue,
  hWavelength,
  isVisible,
  kjPerMolFromEV,
  lineGreek,
  lineProfile,
  makeTask,
  matchScore,
  parseAnswer,
  parseSelection,
  perceivedColor,
  PROBE_IDS,
  PROBES,
  probeLines,
  regionOf,
  SALT_IDS,
  SALTS,
  saltLines,
  SERIES,
  seriesLines,
  seriesOf,
  SPECTRA,
  strongestLine,
  TASK_COUNT,
  termById,
  toggleSelection,
  transitionData,
  unexplainedLines,
  vacuumToAir,
  visibleBalmerCount,
  visibleIntensity,
  visibleLines,
  wavelengthFromEV,
  wavelengthRGB,
} from '../src/simulations/chemie/atomspektren/model';
import sim from '../src/simulations/chemie/atomspektren/index';

const flameHue = (id: (typeof SALT_IDS)[number], cobalt = false) => hue(perceivedColor(saltLines(id, cobalt)));
/** Abstand zweier Farbtöne auf dem Farbkreis */
const hueDist = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

describe('Umrechnungen', () => {
  it('Photonenenergie und Wellenlänge (E = h·c/λ)', () => {
    // 2,1044 eV ↔ Natrium-D2 (589,00 nm in Luft)
    expect(wavelengthFromEV(2.1044)).toBeCloseTo(589.0, 1);
    expect(evFromWavelength(589.0)).toBeCloseTo(2.1044, 3);
    // Hin und zurück ergibt den Ausgangswert
    for (const nm of [250, 410, 589, 656.3, 900]) expect(wavelengthFromEV(evFromWavelength(nm))).toBeCloseTo(nm, 9);
  });

  it('Luft und Vakuum unterscheiden sich um den Brechungsindex', () => {
    expect(airToVacuum(656.28)).toBeCloseTo(656.28 * AIR_INDEX, 9);
    expect(vacuumToAir(airToVacuum(500))).toBeCloseTo(500, 9);
    // Unterhalb von 200 nm gibt es keine Luftkorrektur (Vakuum-UV)
    expect(vacuumToAir(121.57)).toBe(121.57);
  });

  it('eV pro Teilchen in kJ/mol', () => {
    expect(kjPerMolFromEV(1)).toBeCloseTo(96.485, 3);
    expect(kjPerMolFromEV(evFromWavelength(589))).toBeCloseTo(203, 0);
  });

  it('Bereiche des Spektrums', () => {
    expect(regionOf(300)).toBe('uv');
    expect(regionOf(589)).toBe('vis');
    expect(regionOf(900)).toBe('ir');
    expect(isVisible(404.4)).toBe(true);
    expect(isVisible(780.5)).toBe(false);
  });
});

describe('Farben aus der Wellenlänge', () => {
  it('Unsichtbares Licht ist schwarz', () => {
    expect(wavelengthRGB(300)).toEqual([0, 0, 0]);
    expect(wavelengthRGB(900)).toEqual([0, 0, 0]);
  });

  it('Farbnamen der wichtigen Linien', () => {
    expect(colorName(589).de).toBe('gelb');
    expect(colorName(656).de).toBe('rot');
    expect(colorName(486).de).toBe('blau');
    expect(colorName(434).de).toBe('violett');
  });

  it('Farbton wandert mit der Wellenlänge von Rot nach Violett', () => {
    const hs = [650, 590, 530, 470].map((nm) => hue(wavelengthRGB(nm)));
    // Rot ≈ 0°, Gelb ≈ 60°, Grün ≈ 120°, Blau ≈ 220°
    for (let i = 1; i < hs.length; i++) expect(hs[i]).toBeGreaterThan(hs[i - 1]!);
  });

  it('Farbton grauer Farben ist 0', () => {
    expect(hue([100, 100, 100])).toBe(0);
  });
});

describe('Wasserstoff', () => {
  it('Energiestufen E_n = −13,6 eV / n²', () => {
    expect(hEnergy(1)).toBeCloseTo(-13.598, 3);
    expect(hEnergy(2)).toBeCloseTo(-3.3995, 3);
    expect(hEnergy(3)).toBeCloseTo(-1.5109, 3);
    expect(hIonisation()).toBeCloseTo(13.6, 1);
    for (let n = 1; n < H_LEVEL_MAX; n++) expect(hEnergy(n + 1)).toBeGreaterThan(hEnergy(n));
  });

  it('Balmer-Linien stimmen mit NIST überein (Luft)', () => {
    // NIST: Hα 656,28; Hβ 486,13; Hγ 434,05; Hδ 410,17; Hε 397,01 nm
    expect(hWavelength(2, 3)).toBeCloseTo(656.28, 1);
    expect(hWavelength(2, 4)).toBeCloseTo(486.13, 1);
    expect(hWavelength(2, 5)).toBeCloseTo(434.05, 1);
    expect(hWavelength(2, 6)).toBeCloseTo(410.17, 1);
    expect(hWavelength(2, 7)).toBeCloseTo(397.01, 1);
  });

  it('Lyman- und Paschen-Linien', () => {
    expect(hWavelength(1, 2)).toBeCloseTo(121.57, 1);
    expect(hWavelength(3, 4)).toBeCloseTo(1875.1, 0);
    expect(regionOf(hWavelength(1, 2))).toBe('uv');
    expect(regionOf(hWavelength(3, 4))).toBe('ir');
  });

  it('Seriengrenzen', () => {
    expect(hSeriesLimit(1)).toBeCloseTo(91.18, 1);
    expect(hSeriesLimit(2)).toBeCloseTo(364.6, 1);
    // Alle Linien einer Serie liegen oberhalb ihrer Grenze
    for (const s of SERIES) for (const l of seriesLines(s.n1, 20)) expect(l.nm).toBeGreaterThan(hSeriesLimit(s.n1));
  });

  it('Linien rücken zur Grenze hin zusammen', () => {
    const ls = seriesLines(2, 12);
    for (let i = 2; i < ls.length; i++) expect(ls[i - 1]!.nm - ls[i]!.nm).toBeLessThan(ls[i - 2]!.nm - ls[i - 1]!.nm);
  });

  it('Energie des Photons = Differenz der Stufen', () => {
    for (const [a, b] of [
      [2, 3],
      [2, 5],
      [1, 4],
      [3, 6],
    ] as const) {
      const dE = hEnergy(b) - hEnergy(a);
      expect(evFromWavelength(hWavelength(a, b))).toBeCloseTo(dE, 2);
    }
  });

  it('Genau vier Balmer-Linien sind sichtbar', () => {
    expect(visibleBalmerCount()).toBe(4);
  });

  it('Namen der Linien und Serien', () => {
    expect(lineGreek(2, 3)).toBe('α');
    expect(lineGreek(2, 5)).toBe('γ');
    expect(hLineName(2, 3)).toContain('α');
    expect(seriesOf(2).id).toBe('balmer');
    expect(seriesOf(1).id).toBe('lyman');
    expect(seriesOf(3).id).toBe('paschen');
  });
});

describe('Termschemata der Alkalimetalle', () => {
  it('Lithium: rote Linie 670,8 nm aus 2p → 2s', () => {
    const li = ALKALIS.li;
    const d = transitionData(li, li.transitions[0]!);
    expect(d.nm).toBeCloseTo(670.8, 1);
    expect(d.region).toBe('vis');
    expect(transitionData(li, li.transitions.find((t) => t.upper === '3d')!).nm).toBeCloseTo(610.35, 1);
  });

  it('Natrium: D-Linien 589,00 und 589,59 nm', () => {
    const na = ALKALIS.na;
    const d2 = transitionData(na, na.transitions[0]!);
    const d1 = transitionData(na, na.transitions[1]!);
    expect(d2.nm).toBeCloseTo(589.0, 1);
    expect(d1.nm).toBeCloseTo(589.59, 1);
  });

  it('Kalium: rote Doppellinie und violette Linie', () => {
    const k = ALKALIS.k;
    const nms = k.transitions.map((t) => transitionData(k, t).nm);
    expect(nms.some((x) => Math.abs(x - 766.49) < 0.1)).toBe(true);
    expect(nms.some((x) => Math.abs(x - 769.87) < 0.1)).toBe(true);
    expect(nms.some((x) => Math.abs(x - 404.4) < 0.1)).toBe(true);
  });

  it('Jeder Übergang führt von oben nach unten zwischen vorhandenen Termen', () => {
    for (const id of ALKALI_IDS) {
      const a = ALKALIS[id];
      for (const t of a.transitions) {
        expect(termById(a, t.upper).e).toBeGreaterThan(termById(a, t.lower).e);
        expect(termById(a, t.upper).e).toBeLessThan(a.ionisation);
      }
    }
  });

  it('Erlaubte Übergänge ändern l um genau 1', () => {
    for (const id of ALKALI_IDS) {
      const a = ALKALIS[id];
      for (const t of a.transitions) expect(Math.abs(termById(a, t.upper).l - termById(a, t.lower).l)).toBe(1);
    }
  });

  it('Feinstruktur-Aufspaltung wächst mit der Ordnungszahl', () => {
    const na = doubletSplitting(ALKALIS.na)!;
    const k = doubletSplitting(ALKALIS.k)!;
    expect(na.meV).toBeCloseTo(2.1, 1);
    expect(na.nm).toBeCloseTo(0.59, 1);
    expect(k.meV).toBeCloseTo(7.1, 1);
    expect(k.nm).toBeCloseTo(3.38, 1);
    expect(k.meV).toBeGreaterThan(na.meV);
  });

  it('Ionisierungsenergien sinken in der Gruppe', () => {
    expect(ALKALIS.li.ionisation).toBeGreaterThan(ALKALIS.na.ionisation);
    expect(ALKALIS.na.ionisation).toBeGreaterThan(ALKALIS.k.ionisation);
  });
});

describe('Linienspektren der Elemente', () => {
  it('jedes Element hat mindestens eine sichtbare Linie', () => {
    for (const el of ELEMENT_IDS) expect(visibleLines(el).length, el).toBeGreaterThan(0);
  });

  it('sichtbare Linien sind nach Stärke sortiert', () => {
    for (const el of ELEMENT_IDS) {
      const v = visibleLines(el);
      for (let i = 1; i < v.length; i++) expect(v[i]!.i).toBeLessThanOrEqual(v[i - 1]!.i);
    }
  });

  it('stärkste Linien der Leitelemente', () => {
    expect(strongestLine('Na').nm).toBeCloseTo(589.0, 1);
    expect(strongestLine('Li').nm).toBeCloseTo(670.8, 1);
    expect(strongestLine('H').nm).toBeCloseTo(656.3, 1);
    expect(strongestLine('Hg').nm).toBeCloseTo(546.07, 1);
    expect(strongestLine('He').nm).toBeCloseTo(587.56, 1);
  });

  it('Wasserstoff-Spektrum enthält die Balmer-Linien', () => {
    for (const n2 of [3, 4, 5, 6]) expect(SPECTRA.H.lines.some((l) => Math.abs(l.nm - hWavelength(2, n2)) < 0.01)).toBe(true);
  });

  it('Linienprofil: Maximum in der Mitte, fällt nach außen ab', () => {
    const l = { nm: 500, i: 1 };
    expect(lineProfile(l, 500)).toBeCloseTo(1, 6);
    expect(lineProfile(l, 500.5)).toBeLessThan(lineProfile(l, 500.2));
    expect(lineProfile(l, 520)).toBeLessThan(0.01);
  });

  it('Banden sind breiter als Linien', () => {
    const band = Object.values(SPECTRA).flatMap((s) => s.lines).find((l) => l.band)!;
    expect(band).toBeDefined();
    expect(lineProfile(band, band.nm + 3)).toBeGreaterThan(lineProfile({ nm: band.nm, i: band.i }, band.nm + 3));
  });
});

describe('Flammenfärbung', () => {
  it('typische Flammenfarben', () => {
    expect(hueDist(flameHue('licl'), 0)).toBeLessThan(15); // rot
    expect(hueDist(flameHue('srcl2'), 0)).toBeLessThan(15); // rot
    expect(hueDist(flameHue('nacl'), 55)).toBeLessThan(12); // gelb
    expect(hueDist(flameHue('cacl2'), 28)).toBeLessThan(12); // orange/ziegelrot
    expect(hueDist(flameHue('bacl2'), 110)).toBeLessThan(20); // grün
    expect(hueDist(flameHue('cucl2'), 155)).toBeLessThan(20); // blaugrün
    expect(hueDist(flameHue('cscl'), 225)).toBeLessThan(20); // blau
    expect(hueDist(flameHue('kcl'), 300)).toBeLessThan(25); // violett
    expect(hueDist(flameHue('rbcl'), 265)).toBeLessThan(25); // blauviolett
  });

  it('Kalium wird von Natrium überstrahlt', () => {
    expect(hueDist(flameHue('na-k'), flameHue('nacl'))).toBeLessThan(20);
  });

  it('Cobaltglas schluckt Gelb, lässt Violett und tiefes Rot durch', () => {
    expect(cobaltTransmission(589)).toBeLessThan(0.05);
    expect(cobaltTransmission(404)).toBeGreaterThan(0.5);
    expect(cobaltTransmission(767)).toBeGreaterThan(0.5);
    // Durch Cobaltglas erscheint das Gemisch violett wie Kalium
    expect(hueDist(flameHue('na-k', true), flameHue('kcl'))).toBeLessThan(25);
    // Natrium allein verliert fast seine ganze Helligkeit
    expect(visibleIntensity(saltLines('nacl', true))).toBeLessThan(0.1 * visibleIntensity(saltLines('nacl')));
  });

  it('jedes Salz besteht aus bekannten Elementen und hat eine Formel', () => {
    for (const id of SALT_IDS) {
      expect(SALTS[id].parts.length).toBeGreaterThan(0);
      for (const p of SALTS[id].parts) expect(ELEMENT_IDS).toContain(p.el);
      expect(SALTS[id].formula.length).toBeGreaterThan(1);
    }
  });

  it('ohne Licht keine Farbe', () => {
    expect(perceivedColor([])).toEqual([0, 0, 0]);
    expect(visibleIntensity([{ nm: 300, i: 1 }])).toBe(0);
  });
});

describe('Spektralanalyse', () => {
  it('Auswahl lesen, schreiben und umschalten', () => {
    expect(parseSelection('Na, Li,Na,Xx')).toEqual(['Na', 'Li']);
    expect(encodeSelection(['K', 'Ca'])).toBe('K,Ca');
    expect(toggleSelection('Na', 'Li')).toBe('Na,Li');
    expect(toggleSelection('Na,Li', 'Na')).toBe('Li');
    expect(toggleSelection('', 'H')).toBe('H');
  });

  it('richtige Auswahl wird erkannt', () => {
    for (const id of PROBE_IDS) {
      const r = checkAnalysis(id, PROBES[id].elements.join(','));
      expect(r.correct, id).toBe(true);
      expect(r.missing).toEqual([]);
    }
  });

  it('fehlende und falsche Elemente werden getrennt gemeldet', () => {
    const r = checkAnalysis('gemisch1', 'Na,K');
    expect(r.correct).toBe(false);
    expect(r.hits).toEqual(['Na']);
    expect(r.missing.sort()).toEqual(['Li', 'Sr']);
    expect(r.wrong).toEqual(['K']);
  });

  it('enthaltene Elemente passen vollständig, Zuschauer nicht', () => {
    for (const id of PROBE_IDS) {
      const pr = PROBES[id];
      for (const el of pr.elements) if (pr.candidates.includes(el)) expect(matchScore(id, el), `${id} ${el}`).toBe(1);
      for (const el of pr.candidates) if (!pr.elements.includes(el)) expect(matchScore(id, el), `${id} ${el}`).toBeLessThan(1);
    }
  });

  it('jede Probe ist lösbar: Lösung ⊆ Auswahlliste', () => {
    for (const id of PROBE_IDS) for (const el of PROBES[id].elements) expect(PROBES[id].candidates).toContain(el);
  });

  it('mit der richtigen Lösung bleibt keine Linie unerklärt', () => {
    for (const id of PROBE_IDS) {
      expect(unexplainedLines(id, '').length).toBeGreaterThan(0);
      expect(unexplainedLines(id, PROBES[id].elements.join(','))).toEqual([]);
    }
  });

  it('Tipp führt zu einem enthaltenen Element', () => {
    for (const id of PROBE_IDS) {
      const top = unexplainedLines(id, '')[0]!;
      const els = elementsForLine(id, top.nm);
      expect(els.some((e) => PROBES[id].elements.includes(e)), id).toBe(true);
    }
  });

  it('Probenlinien enthalten die Linien aller Elemente', () => {
    const lines = probeLines('quelle');
    for (const el of PROBES.quelle.elements) expect(lines.some((l) => Math.abs(l.nm - strongestLine(el).nm) < 0.01)).toBe(true);
  });

  it('Sonnenlicht ist ein Absorptionsspektrum', () => {
    expect(PROBES.sonne.kind).toBe('absorption');
    // Moleküle wie CaOH gibt es in der Sonne nicht: keine Banden im Absorptionsspektrum
    expect(probeLines('sonne').some((l) => l.band)).toBe(false);
    expect(matchScore('sonne', 'Ca')).toBe(1);
    expect(PROBES.gemisch1.kind).toBe('emission');
  });
});

describe('Übungsaufgaben', () => {
  it('mindestens sechs Aufgaben auf zwei Stufen, darunter Vorhersagen', () => {
    expect(TASK_COUNT).toBeGreaterThanOrEqual(6);
    const all = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(all.some((t) => t.level === 1)).toBe(true);
    expect(all.some((t) => t.level === 2)).toBe(true);
    expect(all.some((t) => t.predict)).toBe(true);
  });

  it('die gespeicherte Lösung wird als richtig erkannt', () => {
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer).replace('.', ',')), `Aufgabe ${n}`).toBe(true);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
    }
  });

  it('falsche und leere Antworten', () => {
    const t = makeTask(1);
    expect(checkTask(t, '')).toBe(null);
    expect(checkTask(t, String(t.answer + 1))).toBe(false);
  });

  it('Einheiten in der Antwort werden ignoriert', () => {
    expect(parseAnswer('589,0 nm')).toBe(589);
    expect(parseAnswer('2,1 meV')).toBeCloseTo(2.1, 9);
    expect(parseAnswer('203 kJ/mol')).toBe(203);
    expect(parseAnswer('abc')).toBe(null);
  });

  it('Lösungen der Rechenaufgaben stimmen mit dem Modell', () => {
    const all = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    const answers = all.map((t) => t.answer);
    expect(answers.some((a) => Math.abs(a - hSeriesLimit(2)) < 0.1)).toBe(true);
    expect(answers.some((a) => Math.abs(a - 13.6) < 0.01)).toBe(true);
    expect(answers.some((a) => Math.abs(a - 203) < 1)).toBe(true);
  });

  it('jede Aufgabe hat Text und Lösungsweg in beiden Sprachen', () => {
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(t.solution.en.length).toBeGreaterThan(5);
      expect(t.text.de).not.toMatch(/R_H/);
    }
  });

  it('Aufgabennummern laufen im Kreis', () => {
    expect(makeTask(TASK_COUNT + 1)).toBe(makeTask(1));
  });
});

describe('Simulation', () => {
  it('mindestens sechs Beispiele mit gültigen Schlüsseln', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    const keys = new Set(sim.params.map((p) => p.key));
    for (const pr of sim.presets!) for (const k of Object.keys(pr.values)) expect(keys.has(k as never), `${pr.id}: ${k}`).toBe(true);
  });

  it('Beispiele nennen nur vorhandene Salze, Elemente und Proben', () => {
    for (const pr of sim.presets!) {
      const v = pr.values as Record<string, unknown>;
      if ('salz' in v) expect(SALT_IDS).toContain(v.salz);
      if ('el' in v) expect(ALKALI_IDS).toContain(v.el);
      if ('pr' in v) expect(PROBE_IDS).toContain(v.pr);
      if ('n2' in v && 'n1' in v) expect(Number(v.n2)).toBeGreaterThan(Number(v.n1));
    }
  });

  it('mindestens drei Ansichten', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(3);
  });

  it('Parameter-Schlüssel beginnen nicht mit _', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });
});
