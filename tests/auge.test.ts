import { describe, expect, it } from 'vitest';
import {
  areaFactor,
  blindDistance,
  CONE_PEAKS,
  coneDensity,
  coneShare,
  CORNEA_DPT,
  correctionFor,
  focus,
  imagePlace,
  LENS_DPT,
  lensForFarPoint,
  maxAccommodation,
  nearPoint,
  neededPower,
  PART_IDS,
  pupilDiameter,
  residual,
  rodDensity,
  ROD_PEAK,
  SIGHT_TYPES,
  TOTAL_DPT,
  vanishes,
} from '../src/simulations/biologie/auge/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/auge/tasks';
import { NERVE_A } from '../src/simulations/biologie/auge/eye';
import { STRINGS } from '../src/simulations/biologie/auge/strings';

describe('Auge: Prüfwerte aus dem Steckbrief', () => {
  it('Brechkraft fern', () => {
    expect(CORNEA_DPT).toBe(43);
    expect(LENS_DPT).toBe(19);
    expect(TOTAL_DPT).toBe(60);
    expect(CORNEA_DPT / TOTAL_DPT).toBeGreaterThan(0.6);
  });
  it('nötige Brechkraft 1/a', () => {
    expect(neededPower(25)).toBeCloseTo(4, 10);
    expect(neededPower(10)).toBeCloseTo(10, 10);
    expect(neededPower(50)).toBeCloseTo(2, 10);
    expect(neededPower(200)).toBeCloseTo(0.5, 10);
  });
  it('größte Zunahme und Nahpunkt nach Alter', () => {
    expect([10, 20, 40, 60].map(maxAccommodation)).toEqual([12, 10, 5, 1]);
    expect(nearPoint(10)).toBeCloseTo(8.33, 2);
    expect(nearPoint(20)).toBeCloseTo(10, 10);
    expect(nearPoint(40)).toBeCloseTo(20, 10);
    expect(nearPoint(60)).toBeCloseTo(100, 10);
    for (let a = 11; a <= 60; a++) expect(maxAccommodation(a)).toBeLessThan(maxAccommodation(a - 1));
  });
  it('zu nah heißt unscharf', () => {
    expect(focus(25, 20).sharp).toBe(true);
    expect(focus(25, 60).sharp).toBe(false);
    expect(focus(25, 60).lack).toBeCloseTo(3, 10);
    expect(focus(9, 20).sharp).toBe(false);
    expect(focus(600, 60).sharp).toBe(true);
  });
  it('Pupille 2 bis 8 mm, Fläche 16-fach', () => {
    expect(pupilDiameter(100)).toBe(2);
    expect(pupilDiameter(0)).toBe(8);
    expect(areaFactor(8)).toBe(16);
  });
  it('Sehzellen', () => {
    expect(CONE_PEAKS).toEqual([420, 535, 565]);
    expect(ROD_PEAK).toBe(498);
    expect(rodDensity(0)).toBe(0);
    expect(coneShare(0)).toBe(1);
    expect(coneDensity(0)).toBeGreaterThan(coneDensity(10));
    expect(coneShare(30)).toBeLessThan(0.1);
  });
  it('blinder Fleck: 8 cm → etwa 30 cm', () => {
    expect(blindDistance(8)).toBeCloseTo(29.9, 1);
    expect(vanishes(8, blindDistance(8))).toBe(true);
    expect(vanishes(8, 60)).toBe(false);
    expect(vanishes(8, 15)).toBe(false);
    // Netzhautbild des Punktes liegt dort, wo der Sehnerv austritt: unter 15° durch den Knotenpunkt
    const k = Math.tan((15 * Math.PI) / 180);
    const xr = (-6 * k * k + Math.sqrt(9.9 ** 2 * (1 + k * k) - (6 * k) ** 2)) / (1 + k * k);
    expect(Math.abs(Math.atan2(k * (xr + 6), xr) - NERVE_A)).toBeLessThan(0.05);
  });
  it('Fehlsichtigkeit und Fernpunkt', () => {
    expect(lensForFarPoint(50)).toBe(-2);
    expect(lensForFarPoint(25)).toBe(-4);
    expect(correctionFor('kurz2')).toBe(-2);
    expect(correctionFor('kurz4')).toBe(-4);
    expect(correctionFor('weit2')).toBe(2);
    expect(correctionFor('normal')).toBe(0);
    for (const t of SIGHT_TYPES) expect(imagePlace(residual(t, correctionFor(t)))).toBe('auf');
    expect(imagePlace(residual('kurz2', 0))).toBe('vor');
    expect(imagePlace(residual('weit2', 0))).toBe('hinter');
    expect(imagePlace(residual('normal', 3))).toBe('vor');
    expect(imagePlace(residual('normal', -3))).toBe('hinter');
  });
});

describe('Auge: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 140 }, (_, i) => makeTask(i + 1, level)));
  it('mindestens 12 Arten, zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('jede Aufgabe lösbar, Antworten eindeutig', () => {
    for (const t of all) {
      expect(t.question.de.length).toBeGreaterThan(5);
      expect(t.question.en.length).toBeGreaterThan(5);
      expect(t.solution.de.length).toBeGreaterThan(5);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        expect(checkTask(t, String(t.answer))).toBe(true);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      } else {
        const de = String(t.answer).replace('.', ',');
        expect(checkTask(t, de)).toBe(true);
        expect(checkTask(t, String(t.answer + (t.tol + 1)))).toBe(false);
      }
    }
  });
  it('Rechenaufgaben stimmen', () => {
    for (const t of all) {
      if (t.kind === 'brechkraft') expect(t.answer).toBeCloseTo(100 / Number(t.data.cm), 10);
      if (t.kind === 'nahpunkt') expect(t.answer).toBeCloseTo(nearPoint(Number(t.data.age)), 10);
      if (t.kind === 'flaeche') expect(t.answer).toBeCloseTo((Number(t.data.b) / Number(t.data.a)) ** 2, 10);
      if (t.kind === 'fernpunkt') expect(t.answer).toBeCloseTo(-100 / Number(t.data.cm), 10);
      if (t.kind === 'abstand') expect(t.answer).toBe(Math.round(blindDistance(Number(t.data.marks))));
    }
  });
  it('Eingaben mit Einheit, Komma und Minuszeichen', () => {
    const t = makeTask(4, 'erhoeht');
    expect(t.kind).toBe('fernpunkt');
    expect(checkTask(t, `−${String(-t.answer).replace('.', ',')} dpt`)).toBe(true);
    expect(checkTask(t, 'abc')).toBeNull();
  });
  it('die richtige Antwort ist nicht regelmäßig die längste', () => {
    let longest = 0;
    let count = 0;
    for (const t of all) {
      if (!t.choices || t.kind === 'teil') continue;
      count++;
      const lens = t.choices.map((c) => c.de.length);
      const right = lens[t.answer - 1]!;
      if (lens.every((l, i) => i === t.answer - 1 || l < right - 3)) longest++;
    }
    expect(longest / count).toBeLessThan(0.2);
  });
});

describe('Auge: Texte', () => {
  it('jeder Teil hat Name und Erklärung in beiden Sprachen', () => {
    for (const id of PART_IDS)
      for (const lang of ['de', 'en'] as const) {
        expect(STRINGS[lang][`p_${id}`].length).toBeGreaterThan(2);
        expect(STRINGS[lang][`w_${id}`].length).toBeGreaterThan(20);
      }
  });
});
