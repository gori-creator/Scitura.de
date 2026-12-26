import { describe, expect, it } from 'vitest';
import {
  airPressure,
  AREAS,
  barometerHeight,
  BODY_POINTS,
  boilingPoint,
  circleArea,
  ELEPHANT,
  elephantForce,
  KINDS,
  LEVELS,
  LIQUIDS,
  MAX_TASK,
  P0_BAR,
  PLACES,
  pressureCm2,
  pumpWork,
  RHO_FRESH,
  RHO_SEA,
  TASK_COUNT,
  vessels,
  waterPressureBar,
  bloodPressureAt,
  bottomPressure,
  breeze,
  checkTask,
  hemisphereForce,
  hydraulic,
  hydrostatic,
  makeTask,
  MMHG,
  outflowSpeed,
  parseAnswer,
  pressure,
  pumpLift,
  strawHeight,
  tapPressure,
} from '../src/simulations/physik/druck/model';
import { PARAMS } from '../src/simulations/physik/druck/params';
import { IMAGES } from '../src/simulations/physik/druck/tiles';

describe('Druck', () => {
  it('p = F / A', () => {
    // 700 N auf 2 · 150 cm² Schuhsohle
    expect(pressure(700, 0.03)).toBeCloseTo(23333.3, 0);
  });

  it('Hydraulik: Kraftverstärkung, Wegverkleinerung, Arbeit bleibt gleich', () => {
    const h = hydraulic(100, 0.001, 0.1, 0.5);
    expect(h.F2).toBeCloseTo(10000, 6);
    expect(h.s2).toBeCloseTo(0.005, 10);
    expect(100 * 0.5).toBeCloseTo(h.F2 * h.s2, 8);
  });

  it('Schweredruck: 10 m Wasser ≈ 1 bar', () => {
    expect(hydrostatic(1000, 10)).toBeCloseTo(98100, 6);
  });

  it('Luftdruck: auf etwa 5,8 km halbiert', () => {
    expect(airPressure(0)).toBeCloseTo(1013.25, 6);
    expect(airPressure(8400 * Math.LN2)).toBeCloseTo(1013.25 / 2, 6);
  });

  it('Land-See-Wind', () => {
    expect(breeze(30, 20)).toBe('land');
    expect(breeze(10, 16)).toBe('sea');
    expect(breeze(15, 15)).toBe('none');
  });
});

describe('Verbundene Gefäße und Wasserturm', () => {
  it('Bodendruck hängt nur von der Höhe ab (hydrostatisches Paradoxon)', () => {
    expect(bottomPressure(1000, 0.3, 0.01, 10).p).toBe(3000);
    expect(bottomPressure(1000, 0.3, 1, 10).p).toBe(3000);
    expect(bottomPressure(1000, 0.3, 0.02, 10).F).toBeCloseTo(60, 12);
  });

  it('Wasserturm: Überdruck sinkt mit der Höhe des Hahns, oberhalb des Spiegels kein Wasser', () => {
    expect(tapPressure(40, 0, 1000, 10)).toBe(400000);
    expect(tapPressure(40, 30, 1000, 10)).toBe(100000);
    expect(tapPressure(20, 30)).toBe(0);
    expect(outflowSpeed(5, 10)).toBe(10);
    expect(outflowSpeed(-1)).toBe(0);
  });
});

describe('Druck messen', () => {
  it('Barometer: rund 760 mm Quecksilber, rund 10 m Wasser', () => {
    expect(barometerHeight(1013.25, 13546) * 1000).toBeCloseTo(762, 0);
    expect(barometerHeight(1013.25, 1000)).toBeCloseTo(10.33, 2);
  });

  it('Magdeburger Halbkugeln: Kraft aus Druckunterschied und Kreisfläche', () => {
    expect(hemisphereForce(0.25, 0, 1000)).toBeCloseTo(100000 * Math.PI * 0.0625, 6);
    expect(hemisphereForce(0.25, 1013.25)).toBe(0);
    expect(hemisphereForce(0.25, 1200)).toBe(0);
  });
});

describe('Hydraulische Presse: Pumpen', () => {
  it('der große Kolben steigt um n · s₁ · A₁ / A₂; die Arbeit bleibt gleich', () => {
    const A1 = 1;
    const A2 = 100;
    const s2 = pumpLift(10, 0.1, A1, A2);
    expect(s2).toBeCloseTo(0.01, 12);
    const F1 = 100;
    const F2 = (F1 * A2) / A1;
    expect(F1 * 10 * 0.1).toBeCloseTo(F2 * s2, 9);
  });
});

describe('Übung Druck', () => {
  it('liest Zahlen mit Komma, Punkt und Einheit', () => {
    expect(parseAnswer('1,013')).toBe(1.013);
    expect(parseAnswer('2000 Pa')).toBe(2000);
    expect(parseAnswer('x')).toBeNull();
  });

  it('jede Aufgabe ist mit ihrer Lösung richtig, mit einer falschen nicht', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer * 1.3))).toBe(false);
      expect(t.text.de).not.toMatch(/\d\.\d/);
      expect(t.text.en).not.toMatch(/\d,\d/);
    }
  });

  it('Aufgabenarten reihum, gleiche Nummer gleiche Aufgabe', () => {
    expect(new Set(Array.from({ length: 11 }, (_, i) => makeTask(i + 1).kind)).size).toBe(11);
    expect(makeTask(12)).toEqual(makeTask(12));
  });
});

describe('Strohhalm und Blutdruck', () => {
  it('Strohhalm: 100 hPa Unterdruck heben Wasser gut einen Meter, Quecksilber nur 7,5 cm', () => {
    expect(strawHeight(100, 1000)).toBeCloseTo(1.019, 3);
    expect(strawHeight(100, 13546) * 100).toBeCloseTo(7.53, 2);
    expect(strawHeight(0, 1000)).toBe(0);
    // ganzer Luftdruck: etwa 10 m Wasser
    expect(strawHeight(1013.25, 1000)).toBeCloseTo(10.33, 2);
  });
  it('Blutdruck wächst unter dem Herzen und sinkt darüber', () => {
    expect(bloodPressureAt(120, 0)).toBe(120);
    expect(bloodPressureAt(120, 1.3)).toBeCloseTo(120 + (1060 * 9.81 * 1.3) / MMHG, 9);
    expect(bloodPressureAt(120, 1.3)).toBeGreaterThan(215);
    expect(bloodPressureAt(120, -0.45)).toBeLessThan(90);
  });
  it('neue Übungsarten sind lösbar', () => {
    for (let n = 1; n <= 110; n++) {
      const t = makeTask(n);
      if (t.kind === 'straw' || t.kind === 'blood') expect(checkTask(t, String(Math.round(t.answer)))).toBe(true);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Ausbau: Werte der Tabellen, Diagramme und Aufgaben                  */
/* ------------------------------------------------------------------ */

describe('Auflagedruck: Vergleichswerte', () => {
  it('Schuhe, Schneeschuhe und Ski bei 700 N', () => {
    expect(pressureCm2(700, AREAS.absatz)).toBeCloseTo(1_750_000, 6);
    expect(pressureCm2(700, AREAS.schuh)).toBeCloseTo(23_333.33, 1);
    expect(pressureCm2(700, AREAS.schneeschuh)).toBeCloseTo(3500, 6);
    expect(pressureCm2(700, AREAS.ski)).toBeCloseTo(2187.5, 6);
  });

  it('der Absatz drückt stärker als der Elefant, obwohl die Kraft viel kleiner ist', () => {
    expect(elephantForce()).toBeCloseTo(49_050, 6);
    const pElephant = pressureCm2(elephantForce(), ELEPHANT.area);
    expect(pElephant / 1000).toBeCloseTo(102.2, 1);
    expect(pressureCm2(700, AREAS.absatz)).toBeGreaterThan(10 * pElephant);
    expect(700).toBeLessThan(elephantForce() / 50);
  });
});

describe('Schweredruck mit und ohne Luftdruck', () => {
  it('10 m: Süßwasser 0,98 bar, Meerwasser 1,01 bar', () => {
    expect(waterPressureBar(10, RHO_FRESH)).toEqual({ water: 0.98, air: 1.013, total: 1.993 });
    expect(waterPressureBar(10, RHO_SEA).water).toBe(1.01);
    expect(waterPressureBar(0, RHO_FRESH)).toEqual({ water: 0, air: 1.013, total: 1.013 });
  });

  it('die angezeigte Summe geht bei jeder Tiefe und beiden Wassersorten auf', () => {
    for (const rho of [RHO_FRESH, RHO_SEA]) {
      for (let h = 0; h <= 40; h += 0.5) {
        const p = waterPressureBar(h, rho);
        expect(Number((p.water + p.air).toFixed(3))).toBe(p.total);
      }
    }
    expect(P0_BAR).toBeCloseTo(1.01325, 10);
  });
});

describe('Hydraulik: Arbeit', () => {
  it('Kolben 2 cm und 20 cm: hundertfache Kraft, Hundertstel des Weges, gleiche Arbeit', () => {
    const w = pumpWork(100, 2, 20, 0.1, 10);
    expect(w.F2).toBeCloseTo(10_000, 6);
    expect(w.way1).toBeCloseTo(1, 12);
    expect(w.way2).toBeCloseTo(0.01, 12);
    expect(w.W1).toBeCloseTo(100, 9);
    expect(w.W2).toBeCloseTo(w.W1, 9);
  });

  it('für alle einstellbaren Kolben bleibt die Arbeit gleich', () => {
    for (const d1 of [1, 2, 5, 10]) {
      for (const d2 of [5, 10, 20, 40]) {
        for (const n of [0, 1, 10, 30]) {
          const w = pumpWork(150, d1, d2, 0.1, n);
          expect(w.W2).toBeCloseTo(w.W1, 8);
          expect(w.F2).toBeCloseTo(150 * (d2 / d1) ** 2, 6);
        }
      }
    }
    expect(circleArea(100)).toBeCloseTo(Math.PI / 4, 12);
  });
});

describe('Gefäße: Wassermenge und Bodenfläche', () => {
  it('bei 30 cm: etwa 0,6 l, 9,4 l und 66 l', () => {
    const [tube, bucket, bowl] = vessels(30);
    expect(tube!.litres).toBeCloseTo(0.589, 3);
    expect(bucket!.litres).toBeCloseTo(9.425, 3);
    expect(bowl!.litres).toBeCloseTo(65.97, 2);
    // Eimer und Schüssel haben dieselbe Bodenfläche, also dieselbe Bodenkraft
    expect(bowl!.bottom).toBe(bucket!.bottom);
  });

  it('leere Gefäße enthalten nichts', () => {
    expect(vessels(0).map((x) => x.litres)).toEqual([0, 0, 0]);
  });
});

describe('Luft: Höhen und Siedetemperatur', () => {
  it('Höhenformel liegt nahe an der Normatmosphäre (Zugspitze 705 hPa) und am Messwert auf dem Everest (337 hPa)', () => {
    const at = (id: string) => airPressure(PLACES.find((p) => p.id === id)!.h);
    expect(at('sea')).toBeCloseTo(1013.25, 6);
    expect(Math.abs(at('zug') / 705 - 1)).toBeLessThan(0.02);
    expect(Math.abs(at('everest') / 337 - 1)).toBeLessThan(0.06);
  });

  it('Siedetemperatur nach Dampfdrucktafel: 700 hPa rund 90 °C, 500 hPa rund 81 °C', () => {
    expect(boilingPoint(1013.25)).toBeCloseTo(100, 6);
    expect(Math.abs(boilingPoint(700) - 89.9)).toBeLessThan(0.5);
    expect(Math.abs(boilingPoint(500) - 81.3)).toBeLessThan(0.8);
    expect(boilingPoint(354)).toBeGreaterThan(70);
    expect(boilingPoint(354)).toBeLessThan(75);
  });
});

describe('Flüssigkeiten im Halm und Blutsäule', () => {
  it('je dichter die Flüssigkeit, desto niedriger die Säule', () => {
    const h = (l: keyof typeof LIQUIDS) => strawHeight(40, LIQUIDS[l]);
    expect(h('wasser')).toBeGreaterThan(h('saft'));
    expect(h('saft')).toBeGreaterThan(h('quecksilber'));
    expect(h('wasser') * 100).toBeCloseTo(40.8, 1);
  });

  it('Blutdruck: Füße rund 100 mmHg über dem Herzen, angezeigte Summe geht auf', () => {
    expect(Math.round(bloodPressureAt(120, -BODY_POINTS.feet))).toBe(220);
    for (let heart = 90; heart <= 180; heart += 5) {
      for (const dh of [BODY_POINTS.head * -1, 0, -BODY_POINTS.feet, 0.5]) {
        const column = Math.round(bloodPressureAt(heart, dh) - heart);
        expect(heart + column).toBe(Math.round(bloodPressureAt(heart, dh)));
      }
    }
  });
});

describe('Aufgaben 1 bis 999', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));

  it('zwölf Arten, je sechs pro Niveau', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(KINDS.filter((k) => LEVELS[k] === 'basic')).toHaveLength(6);
    expect(KINDS.filter((k) => LEVELS[k] === 'advanced')).toHaveLength(6);
  });

  it('Auswahlaufgaben haben drei verschiedene Antworten und eine gültige Lösung', () => {
    for (const t of all.filter((x) => x.choices)) {
      expect(t.choices).toHaveLength(3);
      expect(new Set(t.choices!.map((c) => c.de)).size).toBe(3);
      expect(new Set(t.choices!.map((c) => c.en)).size).toBe(3);
      expect([1, 2, 3]).toContain(t.answer);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String((t.answer % 3) + 1))).toBe(false);
    }
  });

  it('die Zahl am Ende des Lösungswegs ist die geprüfte Lösung', () => {
    for (const t of all.filter((x) => !x.choices)) {
      for (const [lang, comma] of [['de', ','], ['en', '.']] as const) {
        const numbers = t.solution[lang].replace(/\u202f/g, '').match(new RegExp(`\\d+(\\${comma}\\d+)?`, 'g'))!;
        const last = Number(numbers.at(-1)!.replace(',', '.'));
        expect(checkTask(t, String(last)), `${t.kind}: ${t.solution[lang]}`).toBe(true);
      }
    }
  });

  it('jede Aufgabe hat Fotos und zwischen Zahl und Einheit ein geschütztes Leerzeichen', () => {
    for (const t of all) {
      expect(t.photos.length).toBeGreaterThan(0);
      for (const key of t.photos) expect(IMAGES[key]).toBeDefined();
      expect(t.text.de).not.toMatch(/\d (N|m|cm|bar|hPa|Pa|mmHg)\b/);
    }
  });

  it('die Skizze nennt nie das Ergebnis', () => {
    for (const t of all.filter((x) => !x.choices)) {
      const shown = JSON.stringify(t.sketch);
      const value = String(Math.round(t.answer * 100) / 100).replace('.', ',');
      // nur Zahlen mit der gesuchten Einheit zählen (Angaben dürfen zufällig gleich sein, etwa 1 m)
      if (t.unit !== 'cm') expect(shown).not.toContain(`${value}\u00a0${t.unit}`);
    }
  });

  it('kaputte Aufgabennummern aus Links werden abgefangen', () => {
    expect(makeTask(-7)).toEqual(makeTask(1));
    expect(makeTask(0)).toEqual(makeTask(1));
    expect(makeTask(Number.NaN)).toEqual(makeTask(1));
    expect(makeTask(1e12)).toEqual(makeTask(MAX_TASK));
    expect(checkTask(makeTask(1), 'Unsinn')).toBeNull();
    expect(checkTask(makeTask(1), '1e999')).toBe(false);
  });
});

describe('Geteilte Links', () => {
  it('alle bisherigen Ansichten und Parameter bleiben erhalten', () => {
    const byKey = new Map<string, (typeof PARAMS)[number]>(PARAMS.map((p) => [p.key, p]));
    const mode = byKey.get('mode')!;
    expect(mode.type === 'choice' && mode.options.map((o) => o.value)).toEqual(['auflage', 'hydraulik', 'wasser', 'gefaesse', 'luft', 'messen', 'wind', 'halm', 'blut', 'ueben']);
    for (const key of ['F', 'flaeche', 'F1', 'd1', 'd2', 'h', 'salz', 'gv', 'fh', 'th', 'hoehe', 'mv', 'pa', 'r', 'pin', 'tag', 'hdp', 'hl', 'hfl', 'bsys', 'bmh', 'bliegt', 'qn', 'qa']) {
      expect(byKey.has(key), key).toBe(true);
    }
  });
});
