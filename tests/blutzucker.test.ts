import { describe, expect, it } from 'vitest';
import {
  bloodGlucose,
  BRAIN_GRAMS_PER_HOUR,
  drinkCurve,
  gameAuto,
  gameStep,
  GAME_MINUTES,
  mmol,
  newGame,
  peak,
  release,
  shareInRange,
  simulate,
  simulateDay,
  twoHour,
  TYPES,
} from '../src/simulations/biologie/blutzucker/model';
import { checkTask, figureCurves, KINDS, makeTask, type Level } from '../src/simulations/biologie/blutzucker/tasks';
import { STRINGS } from '../src/simulations/biologie/blutzucker/strings';

describe('Prüfwerte', () => {
  it('18 mg/dL sind 1 mmol/L, 90 mg/dL sind 5,0 mmol/L', () => {
    expect(mmol(18)).toBe(1);
    expect(mmol(90)).toBe(5);
    expect(mmol(70)).toBeCloseTo(3.9, 1);
    expect(mmol(99)).toBeCloseTo(5.5, 1);
  });
  it('5 L Blut bei 90 mg/dL enthalten 4,5 g Glucose, etwa 1,5 Würfel zu 3 g', () => {
    expect(bloodGlucose(90, 5)).toBe(4.5);
    expect(bloodGlucose(90, 5) / 3).toBe(1.5);
  });
  it('Gehirn: 5 g je Stunde sind 120 g am Tag', () => {
    expect(BRAIN_GRAMS_PER_HOUR * 24).toBe(120);
  });
  it('Einordnung zwei Stunden nach 75 g', () => {
    expect(twoHour(139)).toBe('unauffaellig');
    expect(twoHour(140)).toBe('dazwischen');
    expect(twoHour(199)).toBe('dazwischen');
    expect(twoHour(200)).toBe('zeichen');
  });
});

describe('Modellverlauf', () => {
  const ohne = drinkCurve('ohne');
  const typ1 = drinkCurve('typ1');
  const typ2 = drinkCurve('typ2');
  it('ohne Störung: nüchtern 90, Höchstwert unter 140 nach 30 bis 60 min, nach 2 bis 3 h wieder nahe 90', () => {
    expect(ohne.G[0]).toBeCloseTo(90, 1);
    const p = peak(ohne.G);
    expect(p.value).toBeLessThan(140);
    expect(p.value).toBeGreaterThan(120);
    expect(p.at).toBeGreaterThanOrEqual(30);
    expect(p.at).toBeLessThanOrEqual(60);
    for (let m = 120; m <= 180; m++) expect(Math.abs(ohne.G[m]! - 90)).toBeLessThan(10);
  });
  it('Typ 1 ohne Behandlung: Insulin nahe 0, Wert bleibt hoch', () => {
    expect(Math.max(...typ1.I)).toBeLessThan(0.1);
    for (const g of typ1.G) expect(g).toBeGreaterThan(180);
    expect(typ1.G[120]).toBeGreaterThanOrEqual(200);
  });
  it('Typ 2: Insulin anfangs erhöht, Wert sinkt langsamer, liegt dazwischen', () => {
    expect(typ2.I[0]).toBeGreaterThan(1.5);
    expect(typ2.G[120]).toBeGreaterThanOrEqual(200);
    for (let m = 20; m <= 180; m += 10) {
      expect(typ2.G[m]!).toBeGreaterThan(ohne.G[m]!);
      expect(typ2.G[m]!).toBeLessThan(typ1.G[m]!);
    }
  });
  it('über 24 h ohne Essen stabil', () => {
    const s = simulate({ typ: 'ohne', meals: [], minutes: 1440 });
    for (const g of s.G) expect(Math.abs(g - 90)).toBeLessThan(1);
  });
  it('ein Tag mit Mahlzeiten und Bewegung bleibt zwischen 70 und 140', () => {
    const d = simulateDay({ frueh: 7, essen: 12.5, abend: 18.5, sport: 16 });
    expect(Math.min(...d.G)).toBeGreaterThan(70);
    expect(Math.max(...d.G)).toBeLessThan(140);
    expect(d.G[1440]).toBeCloseTo(90, 0);
  });
  it('Bewegung senkt den Wert, die Leber liefert nach: nicht unter 70', () => {
    const d = simulateDay({ frueh: 0, essen: 0, abend: 0, sport: 16 });
    const low = Math.min(...d.G);
    expect(low).toBeLessThan(86);
    expect(low).toBeGreaterThan(70);
  });
});

describe('Du regelst', () => {
  const play = (rule: boolean) => {
    const g = newGame();
    let last = -99;
    while (g.t < GAME_MINUTES) {
      if (rule && g.s.G > 115 && g.t - last > 20 && g.insulin < 3) {
        release(g, 'insulin');
        last = g.t;
      }
      if (rule && g.s.G < 80 && g.glucagon < 1) release(g, 'glucagon');
      gameStep(g);
    }
    return g;
  };
  it('ohne Eingriff verlässt der Wert den Bereich, mit Eingriffen ist er meist darin', () => {
    expect(shareInRange(play(false).G)).toBeLessThan(0.5);
    expect(shareInRange(play(true).G)).toBeGreaterThan(0.8);
  });
  it('der automatische Regelkreis hält den Bereich', () => {
    expect(shareInRange(gameAuto().G)).toBeGreaterThan(0.95);
  });
  it('nach dem Ende ändert sich nichts mehr', () => {
    const g = play(false);
    release(g, 'insulin');
    gameStep(g);
    expect(g.t).toBe(GAME_MINUTES);
    expect(g.marks).toHaveLength(0);
  });
});

describe('Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  it('zwölf Arten, alle Aufgaben in beiden Sprachen und mit eindeutiger Lösung', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBe(12);
    for (const level of levels)
      for (let n = 1; n <= 60; n++) {
        const t = makeTask(n, level);
        for (const text of [t.question, t.solution, ...(t.choices ?? [])]) {
          expect(text.de.length).toBeGreaterThan(0);
          expect(text.en.length).toBeGreaterThan(0);
        }
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(t.answer).toBeGreaterThanOrEqual(1);
          expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        }
        expect(checkTask(t, String(t.answer))).toBe(true);
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      }
  });
  it('Rechenaufgaben stimmen mit den Ausgangswerten überein', () => {
    for (let n = 1; n <= 60; n++)
      for (const level of levels) {
        const t = makeTask(n, level);
        if (t.kind === 'umrechnen') expect(t.answer).toBeCloseTo(Number(t.data.G) / 18, 6);
        if (t.kind === 'blut') expect(t.answer).toBeCloseTo((Number(t.data.G) * Number(t.data.litres)) / 100, 6);
        if (t.kind === 'gehirn') expect(t.answer).toBe(Number(t.data.h) * 5);
        if (t.kind === 'zweistunden') expect(t.answer).toBe(Number(t.data.G) >= 200 ? 1 : 2);
        if (t.kind === 'kurve') expect(t.figure![t.answer - 1]).toBe(t.data.ask);
      }
  });
  it('die Kurven der Aufgabe sind gut unterscheidbar', () => {
    const curves = figureCurves(TYPES);
    for (let m = 30; m <= 180; m += 30) {
      expect(curves[2]![m]! - curves[0]![m]!).toBeGreaterThan(40);
      expect(curves[1]![m]! - curves[2]![m]!).toBeGreaterThan(40);
    }
  });
  it('keine Zahl und falsche Zahl', () => {
    const t = makeTask(3, 'grund');
    expect(t.kind).toBe('umrechnen');
    expect(checkTask(t, 'viel')).toBeNull();
    expect(checkTask(t, `${t.answer + 1} mmol/L`)).toBe(false);
  });
});

describe('Texte', () => {
  it('Deutsch und Englisch haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
  });
});
