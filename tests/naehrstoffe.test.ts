import { describe, expect, it } from 'vitest';
import {
  byEnergy,
  dropColor,
  DROP_T,
  dry,
  DRY_T,
  energy,
  fatLevel,
  fatShare,
  FOOD,
  FOODS,
  glucoseLevel,
  IODINE,
  isFood,
  KCAL_PER_G,
  KJ_PER_G,
  kjToKcal,
  levelSign,
  MYSTERY,
  mysteryChoices,
  mysteryFood,
  positive,
  sameEnergy,
  signature,
  spot,
  starchLevel,
  STRIP_COLORS,
  STRIP_WAIT,
  stripColor,
  TEST_KINDS,
  testLevel,
  TILES,
} from '../src/simulations/chemie/naehrstoffe/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/naehrstoffe/tasks';

describe('Nährstoffe: Daten der Lebensmittel', () => {
  it('20 Lebensmittel mit vollständigen, plausiblen Richtwerten', () => {
    expect(FOODS).toHaveLength(20);
    for (const id of FOODS) {
      const f = FOOD[id];
      expect(f.name.de.length).toBeGreaterThan(1);
      expect(f.name.en.length).toBeGreaterThan(1);
      expect(f.image).toBe(id);
      for (const k of ['fat', 'carbs', 'starch', 'sugar', 'glucose', 'protein', 'water'] as const) {
        expect(f[k]).toBeGreaterThanOrEqual(0);
        expect(f[k]).toBeLessThanOrEqual(100);
      }
      // Stärke und Zucker sind Teil der Kohlenhydrate, Traubenzucker Teil des Zuckers
      expect(f.starch + f.sugar).toBeLessThanOrEqual(f.carbs + 0.6);
      expect(f.glucose).toBeLessThanOrEqual(f.sugar + 1e-9);
      // Nährstoffe und Wasser zusammen höchstens 100 g
      expect(f.fat + f.carbs + f.protein + f.water).toBeLessThanOrEqual(101);
    }
  });

  it('Kacheln enthalten nur bekannte Lebensmittel, je 8, ohne Doppelte', () => {
    for (const list of Object.values(TILES)) {
      expect(list).toHaveLength(8);
      expect(new Set(list).size).toBe(8);
      for (const id of list) expect(isFood(id)).toBe(true);
    }
    expect(isFood('pizza')).toBe(false);
  });

  it('Wasser ist eine echte Blindprobe', () => {
    for (const k of TEST_KINDS) expect(testLevel(k, 'wasser')).toBe(0);
    expect(energy('wasser').kj).toBe(0);
  });
});

describe('Nährstoffe: Stärkenachweis', () => {
  it('stärkehaltige Lebensmittel werden blauschwarz', () => {
    for (const id of ['kartoffel', 'brot', 'nudeln', 'haferflocken', 'chips'] as const) expect(starchLevel(id)).toBe(2);
  });

  it('Zucker, Obst, Fett und Milch zeigen keine Stärke', () => {
    for (const id of ['apfel', 'zucker', 'traubenzucker', 'honig', 'butter', 'oel', 'milch', 'kaese', 'gurke', 'schokolade'] as const) expect(starchLevel(id)).toBe(0);
  });

  it('reife Banane: nur schwach', () => {
    expect(starchLevel('banane')).toBe(1);
  });

  it('Tropfenfarbe: beginnt braun, endet blauschwarz bzw. bleibt braun', () => {
    expect(dropColor('kartoffel', 0)).toBe(IODINE.brown);
    expect(dropColor('kartoffel', DROP_T)).toBe(IODINE.blue);
    expect(dropColor('apfel', DROP_T)).toBe(IODINE.brown);
    expect(dropColor('banane', DROP_T)).toBe(IODINE.violet);
    // Zwischenwert liegt dazwischen
    expect(dropColor('kartoffel', DROP_T / 2)).not.toBe(IODINE.brown);
    expect(dropColor('kartoffel', DROP_T / 2)).not.toBe(IODINE.blue);
  });
});

describe('Nährstoffe: Fettfleckprobe', () => {
  it('fettreiche Lebensmittel: deutlicher Fleck', () => {
    for (const id of ['butter', 'oel', 'nuesse', 'chips', 'kaese', 'schokolade'] as const) expect(fatLevel(id)).toBe(2);
  });

  it('Milch und Haferflocken: schwacher Fleck; Obst, Zucker, Honig: keiner', () => {
    expect(fatLevel('milch')).toBe(1);
    expect(fatLevel('haferflocken')).toBe(1);
    for (const id of ['apfel', 'zucker', 'honig', 'gurke', 'kartoffel', 'apfelsaft'] as const) expect(fatLevel(id)).toBe(0);
  });

  it('der Wasserfleck verschwindet beim Trocknen, der Fettfleck bleibt', () => {
    const wet0 = spot('apfel', 0);
    expect(wet0.wet).toBeGreaterThan(0.5);
    expect(spot('apfel', DRY_T).wet).toBeLessThan(0.05);
    expect(spot('apfel', DRY_T).fat).toBe(0);
    expect(spot('butter', 0).fat).toBe(spot('butter', DRY_T).fat);
    expect(spot('butter', DRY_T).fat).toBeGreaterThan(0.5);
    // Halbwertszeit 1,5 min
    expect(spot('wasser', 1.5).wet).toBeCloseTo(spot('wasser', 0).wet / 2, 6);
  });

  it('nach der Trockenzeit sind alle Proben trocken', () => {
    for (const id of FOODS) expect(dry(id, DRY_T)).toBe(true);
    expect(dry('milch', 0)).toBe(false);
  });

  it('Gesamtdeckkraft bleibt zwischen 0 und 1', () => {
    for (const id of FOODS)
      for (const t of [0, 1, 3, 10]) {
        const s = spot(id, t);
        expect(s.total).toBeGreaterThanOrEqual(0);
        expect(s.total).toBeLessThanOrEqual(1);
      }
  });
});

describe('Nährstoffe: Traubenzucker-Teststreifen', () => {
  it('Traubenzucker und Honig: viel', () => {
    expect(glucoseLevel('traubenzucker')).toBe(3);
    expect(glucoseLevel('honig')).toBe(3);
  });

  it('Apfel und Apfelsaft: mittel; Gurke: wenig', () => {
    expect(glucoseLevel('apfel')).toBe(2);
    expect(glucoseLevel('apfelsaft')).toBe(2);
    expect(glucoseLevel('gurke')).toBe(1);
  });

  it('Haushaltszucker, Milchzucker, Schokolade und Stärke färben nicht (Fehlvorstellung „jeder Zucker“)', () => {
    for (const id of ['zucker', 'milch', 'schokolade', 'brot', 'kartoffel', 'nudeln'] as const) expect(glucoseLevel(id)).toBe(0);
    // süß, aber negativ
    expect(FOOD.zucker.sugar).toBe(100);
    expect(positive('zucker', 'zucker')).toBe(false);
  });

  it('Streifenfarbe: gelb am Anfang, Skalenfarbe am Ende', () => {
    for (const id of FOODS) {
      expect(stripColor(id, 0)).toBe(STRIP_COLORS[0]);
      expect(stripColor(id, STRIP_WAIT)).toBe(STRIP_COLORS[glucoseLevel(id)]);
    }
  });
});

describe('Nährstoffe: Ergebnistabelle und Detektiv', () => {
  it('Zeichen der Tabelle', () => {
    expect(levelSign(0)).toBe('−');
    expect(levelSign(1)).toBe('(+)');
    expect(levelSign(2)).toBe('+');
    expect(levelSign(3)).toBe('++');
  });

  it('Chips: Stärke und Fett, kein Traubenzucker (Fehlvorstellung „nur ein Nährstoff“)', () => {
    expect(signature('chips')).toBe('1-1-0');
    expect(signature('kartoffel')).toBe('1-0-0');
    expect(signature('honig')).toBe('0-0-1');
    expect(signature('banane')).toBe('1-0-1');
    expect(signature('zucker')).toBe('0-0-0');
  });

  it('unbekannte Proben wiederholen sich reihum', () => {
    expect(mysteryFood(1)).toBe(MYSTERY[0]);
    expect(mysteryFood(MYSTERY.length + 1)).toBe(MYSTERY[0]);
    expect(mysteryFood(5)).toBe('chips');
  });

  it('Auswahl beim Raten: vier verschiedene, richtige dabei, Ergebnisse eindeutig', () => {
    for (let n = 1; n <= 60; n++) {
      const c = mysteryChoices(n);
      expect(c).toHaveLength(4);
      expect(new Set(c).size).toBe(4);
      expect(c).toContain(mysteryFood(n));
      expect(new Set(c.map(signature)).size).toBe(4);
    }
  });
});

describe('Nährstoffe: Brennwert (EU 1169/2011, Anhang XIV)', () => {
  it('Umrechnungsfaktoren', () => {
    expect(KJ_PER_G).toEqual({ fat: 37, carbs: 17, protein: 17 });
    expect(KCAL_PER_G).toEqual({ fat: 9, carbs: 4, protein: 4 });
  });

  it('Prüfwert 1: Vollmilchschokolade 2198 kJ und 526 kcal je 100 g', () => {
    const e = energy('schokolade');
    expect(e.fat).toBeCloseTo(1110, 6);
    expect(e.carbs).toBeCloseTo(969, 6);
    expect(e.protein).toBeCloseTo(119, 6);
    expect(e.kj).toBeCloseTo(2198, 6);
    expect(e.kcal).toBeCloseTo(526, 6);
  });

  it('Prüfwert 2: Apfel 206 kJ, Schokolade etwa das 11-fache', () => {
    expect(energy('apfel').kj).toBeCloseTo(206.3, 1);
    expect(energy('schokolade').kj / energy('apfel').kj).toBeCloseTo(10.65, 1);
  });

  it('Prüfwert 3: Portion von 25 g Schokolade ≈ 550 kJ', () => {
    expect(energy('schokolade', 25).kj).toBeCloseTo(549.5, 6);
    expect(energy('schokolade', 25).grams.fat).toBeCloseTo(7.5, 9);
  });

  it('Prüfwert 4: 10 g Fett = 21,8 g Zucker', () => {
    expect(sameEnergy('oel', 10, 'zucker')).toBeCloseTo((10 * 37) / 17, 6);
    expect((10 * 37) / 17).toBeCloseTo(21.76, 2);
    expect(sameEnergy('apfel', 100, 'wasser')).toBeNull();
  });

  it('Prüfwert 5: Anteil aus Fett bei Schokolade 50,5 %', () => {
    expect(fatShare('schokolade')).toBeCloseTo(0.505, 3);
    expect(fatShare('oel')).toBe(1);
    expect(fatShare('wasser')).toBe(0);
  });

  it('Prüfwert 6: Walnüsse 2779 kJ', () => {
    expect(energy('nuesse').kj).toBeCloseTo(2779, 6);
  });

  it('kJ in kcal', () => {
    expect(kjToKcal(4184)).toBeCloseTo(1000, 9);
    expect(kjToKcal(2100)).toBeCloseTo(501.9, 1);
  });

  it('Rangliste: Öl vor Butter vor Nüssen; Nüsse vor Gummibärchen (Fehlvorstellung „Süßes hat die meiste Energie“)', () => {
    const r = byEnergy();
    expect(r[0]).toBe('oel');
    expect(r.indexOf('butter')).toBeLessThan(r.indexOf('nuesse'));
    expect(r.indexOf('nuesse')).toBeLessThan(r.indexOf('gummibaerchen'));
    expect(r.indexOf('nuesse')).toBeLessThan(r.indexOf('zucker'));
    expect(r[r.length - 1]).toBe('wasser');
  });

  it('Brennwert wächst linear mit der Portion', () => {
    for (const id of FOODS) expect(energy(id, 200).kj).toBeCloseTo(2 * energy(id, 100).kj, 6);
  });
});

describe('Nährstoffe: Aufgaben', () => {
  it('12 Arten, 6 grundlegend, 6 erhöht', () => {
    expect(TASK_COUNT).toBe(12);
    const levels = Array.from({ length: 12 }, (_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 'basic')).toHaveLength(6);
    expect(levels.filter((l) => l === 'advanced')).toHaveLength(6);
  });

  it('jede Aufgabe ist lösbar und hat Texte in beiden Sprachen', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(t.solution.en.length).toBeGreaterThan(5);
      expect(t.question.de).not.toMatch(/undefined|NaN/);
      expect(t.solution.de).not.toMatch(/undefined|NaN/);
      expect(t.solution.en).not.toMatch(/undefined|NaN/);
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(2);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(t, String(t.answer * 2 + 50))).toBe('wrong');
      }
    }
  });

  it('Aufgabe 6: die richtige Antwort hat den größten Brennwert', () => {
    for (let n = 6; n <= 240; n += 12) {
      const t = makeTask(n);
      const names = t.options!.map((o) => o.de.toLowerCase());
      const ids = names.map((nm) => FOODS.find((f) => FOOD[f].short.de.toLowerCase() === nm)!);
      const best = ids.reduce((a, b) => (energy(b).kj > energy(a).kj ? b : a));
      expect(ids[t.answer]).toBe(best);
    }
  });

  it('Aufgabe 7: Brennwert-Rechnung stimmt mit dem Modell überein', () => {
    for (let n = 7; n <= 240; n += 12) {
      const t = makeTask(n);
      expect(t.unit).toBe('kJ');
      const id = FOODS.find((f) => t.question.de.includes(`100 g ${FOOD[f].short.de} `))!;
      expect(t.answer).toBe(Math.round(energy(id).kj));
    }
  });

  it('Aufgabe 9 und 11: Umrechnungen', () => {
    const t9 = makeTask(9);
    const m = Number(t9.question.de.match(/wie (\d+) g Fett/)![1]);
    expect(t9.answer).toBeCloseTo((m * 37) / 17, 9);
    const t11 = makeTask(11);
    const kj = Number(t11.question.de.match(/steht (\d+) kJ/)![1]);
    expect(t11.answer).toBeCloseTo(kj / 4.184, 9);
  });

  it('Aufgabe 12: die Tabelle passt nur zur richtigen Antwort', () => {
    for (let n = 12; n <= 240; n += 12) {
      const t = makeTask(n);
      const ids = t.options!.map((o) => FOODS.find((f) => FOOD[f].short.de.toLowerCase() === o.de.toLowerCase())!);
      const sigs = ids.map(signature);
      expect(new Set(sigs).size).toBe(ids.length);
    }
  });

  it('Eingaben: Komma, Einheit, ungültig', () => {
    const t = makeTask(11);
    expect(checkTask(t, `${String(t.answer).replace('.', ',')} kcal`)).toBe('ok');
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    const c = makeTask(1);
    expect(checkTask(c, '9')).toBe('invalid');
  });
});
