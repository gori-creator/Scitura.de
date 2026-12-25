import { describe, expect, it } from 'vitest';
import {
  airTransfer,
  bodyLoss,
  checkTask,
  collectorEfficiency,
  conductionPower,
  conductionStep,
  CONTAINERS,
  cooling,
  coolingTime,
  diffusivity,
  energyKWh,
  heatLoss,
  makeTask,
  MATERIALS,
  netRadiation,
  parseAnswer,
  radiatedPower,
  uValue,
  wallTemperatures,
  WINDOWS,
  airDensity,
  collectorBalance,
  contactTemperature,
  effusivity,
  ICE_AREA,
  iceLeft,
  iceMeltHours,
  icePower,
  SIGMA,
  SKIN_B,
  waterDensity,
} from '../src/simulations/physik/waermetransport/model';
import sim from '../src/simulations/physik/waermetransport';
import { PRESETS } from '../src/simulations/physik/waermetransport/presets';
import { layerRows } from '../src/simulations/physik/waermetransport/scene-daemmung';
import { radiation, SURFACES } from '../src/simulations/physik/waermetransport/scene-strahlung';
import { flows, spots } from '../src/simulations/physik/waermetransport/scene-stroemung';
import { CONCEPTS, KINDS, SITUATIONS } from '../src/simulations/physik/waermetransport/tasks';

describe('Wärmetransport', () => {
  it('Wärmestrom durch eine Schicht', () => {
    // 1 m² Glas, 4 mm, 20 K: 1 · 1 · 20 / 0,004 = 5000 W
    expect(conductionPower(1, 1, 20, 0.004)).toBeCloseTo(5000, 6);
  });

  it('Metalle leiten viel besser als Holz und Styropor', () => {
    expect(MATERIALS.copper.lambda / MATERIALS.wood.lambda).toBeGreaterThan(1000);
    expect(diffusivity('copper')).toBeGreaterThan(diffusivity('iron'));
  });

  it('Stab strebt einem linearen Temperaturverlauf zu', () => {
    const n = 21;
    const T = Array.from({ length: n }, (_, i) => (i === 0 ? 100 : 20));
    const a = diffusivity('copper');
    for (let k = 0; k < 2000; k++) conductionStep(T, a, 0.01, 1);
    // linear zwischen 100 und 20
    expect(T[10]!).toBeCloseTo(60, 1);
    expect(T[5]!).toBeCloseTo(80, 1);
  });

  it('Stefan-Boltzmann: doppelte Temperatur, 16-fache Leistung', () => {
    expect(radiatedPower(1, 1, 600) / radiatedPower(1, 1, 300)).toBeCloseTo(16, 10);
    expect(netRadiation(1, 1, 300, 300)).toBe(0);
    // Schwarzer Körper bei 300 K: etwa 459 W/m²
    expect(radiatedPower(1, 1, 300)).toBeCloseTo(459.3, 0);
  });

  it('U-Wert: Dämmung senkt den Wärmeverlust', () => {
    const brick = { lambda: 0.8, d: 0.24 };
    const u0 = uValue([brick]);
    expect(u0).toBeCloseTo(1 / (0.13 + 0.3 + 0.04), 10);
    const u1 = uValue([brick, { lambda: 0.035, d: 0.12 }]);
    expect(u1).toBeLessThan(0.3);
    const t = wallTemperatures([brick, { lambda: 0.035, d: 0.12 }], 20, -10);
    expect(t.length).toBe(3);
    expect(t[2]!).toBeCloseTo(-10 + u1 * 30 * 0.04, 8);
  });
});

describe('Abkühlen von Tee', () => {
  it('Newton’sches Abkühlungsgesetz', () => {
    expect(cooling(80, 20, 0.02, 0)).toBe(80);
    expect(cooling(80, 20, 0.02, 50)).toBeCloseTo(20 + 60 * Math.exp(-1), 10);
    expect(coolingTime(80, 20, 0.02, 20 + 60 * Math.exp(-1))).toBeCloseTo(50, 9);
    expect(coolingTime(80, 20, 0.02, 15)).toBe(Infinity);
  });

  it('Reihenfolge: offener Becher kühlt am schnellsten, Thermoskanne am langsamsten', () => {
    const k = (c: keyof typeof CONTAINERS) => CONTAINERS[c].k;
    expect(k('becher')).toBeGreaterThan(k('deckel'));
    expect(k('deckel')).toBeGreaterThan(k('doppel'));
    expect(k('doppel')).toBeGreaterThan(k('thermos'));
    // Becher: von 85 °C nach etwa 20 Minuten unter 65 °C; Thermoskanne nach 6 h noch über 65 °C
    expect(cooling(85, 20, k('becher'), 20)).toBeLessThan(65);
    expect(cooling(85, 20, k('thermos'), 360)).toBeGreaterThan(65);
    for (const c of Object.values(CONTAINERS)) expect(c.share.leitung + c.share.stroemung + c.share.strahlung).toBeCloseTo(1, 12);
  });
});

describe('Fenster', () => {
  it('Verlust und Energie', () => {
    expect(heatLoss(5.8, 4, 25)).toBeCloseTo(580, 10);
    expect(heatLoss(WINDOWS.dreifach, 4, 25)).toBeCloseTo(70, 10);
    expect(energyKWh(580, 24)).toBeCloseTo(13.92, 10);
  });
});

describe('Übung Wärmetransport', () => {
  it('liest Zahlen mit Komma, Punkt und Einheit', () => {
    expect(parseAnswer('12,5 °C')).toBe(12.5);
    expect(parseAnswer('3')).toBe(3);
    expect(parseAnswer('drei')).toBeNull();
  });

  it('jede Aufgabe ist mit ihrer Lösung richtig, mit einer falschen nicht', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer * 1.3 + 1))).toBe(false);
      expect(t.text.de).not.toMatch(/\d\.\d/);
      expect(t.text.en).not.toMatch(/\d,\d/);
    }
  });

  it('Zuordnungsaufgaben haben die Antworten 1, 2 oder 3', () => {
    for (let n = 1; n <= 80; n++) {
      const t = makeTask(n);
      if (t.kind === 'which' || t.kind === 'which2') expect([1, 2, 3]).toContain(t.answer);
    }
  });
});

describe('Kleidung, Wind und Sonnenkollektor', () => {
  it('Wind erhöht den Wärmeübergang, Kleidung senkt die Wärmeabgabe', () => {
    expect(airTransfer(5)).toBeGreaterThan(airTransfer(0));
    expect(bodyLoss(1, 5, 0)).toBeLessThan(bodyLoss(0.5, 5, 0));
    expect(bodyLoss(1, 5, 8)).toBeGreaterThan(bodyLoss(1, 5, 0));
    expect(bodyLoss(1, 33, 3)).toBeCloseTo(0, 9);
    // 1 clo bei 20 °C ohne Wind: etwa 85 W – passt zur Ruhe-Wärme von 100 W
    expect(bodyLoss(1, 20, 0)).toBeGreaterThan(70);
    expect(bodyLoss(1, 20, 0)).toBeLessThan(100);
  });
  it('Kollektor: Glas und schwarzer Absorber helfen, heißes Wasser senkt den Wirkungsgrad', () => {
    expect(collectorEfficiency(800, 20, 20, true, true)).toBeCloseTo(0.855, 9);
    expect(collectorEfficiency(800, 50, 20, true, true)).toBeCloseTo(0.705, 9);
    expect(collectorEfficiency(800, 50, 20, false, true)).toBeLessThan(collectorEfficiency(800, 50, 20, true, true));
    expect(collectorEfficiency(800, 50, 20, true, false)).toBeLessThan(collectorEfficiency(800, 50, 20, true, true));
    expect(collectorEfficiency(200, 90, 0, false, false)).toBe(0);
  });
  it('alle zwölf Aufgabenarten kommen vor, neue sind lösbar', () => {
    expect(new Set(Array.from({ length: 24 }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
    for (let n = 1; n <= 100; n++) {
      const t = makeTask(n);
      if (t.kind === 'body' || t.kind === 'solar') expect(checkTask(t, String(Math.round(t.answer)))).toBe(true);
    }
  });
});

describe('Anfassen: Kontakttemperatur', () => {
  it('Wärmeeindringkoeffizient b = √(λ ρ c) mit Tabellenwerten', () => {
    // Kupfer: √(390 · 8960 · 385) ≈ 36 680 W·√s/(m²·K); Styropor einige Dutzend
    expect(effusivity('copper')).toBeGreaterThan(30_000);
    expect(effusivity('copper')).toBeLessThan(40_000);
    expect(effusivity('wood')).toBeGreaterThan(250);
    expect(effusivity('wood')).toBeLessThan(600);
    expect(effusivity('polystyrene')).toBeLessThan(60);
  });

  it('liegt zwischen beiden Temperaturen und näher beim besseren Leiter', () => {
    // gleiche Stoffe: Mittelwert
    expect(contactTemperature(500, 10, 500, 30)).toBeCloseTo(20, 12);
    const metal = contactTemperature(SKIN_B, 33, effusivity('iron'), 20);
    const wood = contactTemperature(SKIN_B, 33, effusivity('wood'), 20);
    expect(metal).toBeLessThan(wood);
    expect(metal).toBeGreaterThan(20);
    expect(wood).toBeLessThan(33);
  });

  it('in der heißen Sauna fühlt sich Metall heißer an als Holz', () => {
    const metal = contactTemperature(SKIN_B, 33, effusivity('iron'), 80);
    const wood = contactTemperature(SKIN_B, 33, effusivity('wood'), 80);
    expect(metal).toBeGreaterThan(wood);
  });
});

describe('Dichte als Antrieb der Strömung', () => {
  it('Wasser: Tabellenwerte und fallende Dichte', () => {
    expect(waterDensity(20)).toBeCloseTo(998.2, 6);
    expect(waterDensity(30)).toBeCloseTo((998.2 + 992.2) / 2, 6);
    expect(waterDensity(-5)).toBeCloseTo(1000.0, 6);
    expect(waterDensity(150)).toBeCloseTo(959.1, 6);
    for (let t = 4; t < 99; t++) expect(waterDensity(t + 1)).toBeLessThan(waterDensity(t));
  });

  it('Luft als ideales Gas: etwa 1,29 kg/m³ bei 0 °C und 1,20 bei 20 °C', () => {
    expect(airDensity(0)).toBeCloseTo(1.292, 2);
    expect(airDensity(20)).toBeCloseTo(1.204, 2);
    expect(airDensity(30)).toBeLessThan(airDensity(10));
  });

  it('Topf: Strömung nur mit Heizung unten und Schwerkraft', () => {
    expect(flows({ sz: 'topf', heiz: 60, ho: 'unten', gr: true })).toBe(true);
    expect(flows({ sz: 'topf', heiz: 60, ho: 'oben', gr: true })).toBe(false);
    expect(flows({ sz: 'topf', heiz: 60, ho: 'unten', gr: false })).toBe(false);
    expect(flows({ sz: 'topf', heiz: 0, ho: 'unten', gr: true })).toBe(false);
  });

  it('Küste: am Tag ist das Land wärmer, nachts das Meer', () => {
    const day = spots({ sz: 'see', heiz: 60, nacht: false });
    const night = spots({ sz: 'see', heiz: 60, nacht: true });
    expect(day.warm).toBeGreaterThan(day.cool);
    expect(night.warm).toBeGreaterThan(night.cool);
    expect(day.warm).not.toBe(night.warm);
  });
});

describe('Strahlung mit Umgebung', () => {
  it('rechnet in Kelvin: abgestrahlt, aufgenommen, netto', () => {
    const r = radiation({ tk: 34, tu: 20, surf: '0.95' });
    expect(r.emitted).toBeCloseTo(0.95 * SIGMA * 307.15 ** 4, 6);
    expect(r.absorbed).toBeCloseTo(0.95 * SIGMA * 293.15 ** 4, 6);
    expect(r.net).toBeCloseTo(r.emitted - r.absorbed, 9);
    // Lehrbuchgröße: rund 80 W je m² Haut im Zimmer
    expect(r.net).toBeGreaterThan(75);
    expect(r.net).toBeLessThan(90);
  });

  it('gleich warm: netto null; kälter als die Umgebung: netto negativ', () => {
    for (const s of SURFACES) expect(radiation({ tk: 20, tu: 20, surf: s.value }).net).toBeCloseTo(0, 9);
    expect(radiation({ tk: 20, tu: 100, surf: '0.95' }).net).toBeLessThan(0);
  });
});

describe('Wand: Schichten', () => {
  it('angezeigte ΔT ergeben zusammen den ganzen Unterschied', () => {
    for (const dw of [11, 17.5, 24, 36.5]) {
      for (let di = 0; di <= 30; di += 2) {
        for (const ta of [-20, -5, 0, 15]) {
          const rows = layerRows({ dw, di, ta });
          const sum = rows.reduce((a, b) => a + b.dT, 0);
          expect(sum).toBeCloseTo(20 - ta, 6);
          for (const row of rows) expect(row.dT).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('Widerstände ergeben den Kehrwert des U-Werts', () => {
    const rows = layerRows({ dw: 24, di: 16, ta: -5 });
    const R = rows.reduce((a, b) => a + b.R, 0);
    expect(1 / R).toBeCloseTo(uValue([{ lambda: 0.8, d: 0.24 }, { lambda: 0.035, d: 0.16 }]), 10);
  });
});

describe('Kollektor-Bilanz', () => {
  it('Verluste und Nutzen ergeben die eingestrahlte Leistung', () => {
    for (const G of [100, 400, 800, 1000]) {
      for (const T of [10, 50, 90]) {
        for (const glass of [true, false]) {
          for (const black of [true, false]) {
            const b = collectorBalance(G, T, 20, glass, black);
            expect(b.optical + b.thermal + b.useful).toBeCloseTo(b.sun, 6);
            expect(b.useful).toBeGreaterThanOrEqual(0);
            expect(b.useful).toBeLessThanOrEqual(b.sun);
          }
        }
      }
    }
  });
});

describe('Eiswürfel im Wolltuch', () => {
  it('Wärmestrom durch Luftschicht und Wolle, Schmelzzeit', () => {
    // offen: A · 20 K · 10 W/(m²·K)
    expect(icePower(20, 0)).toBeCloseTo(ICE_AREA * 20 * 10, 10);
    // 20 g Eis brauchen 6680 J; 0,94 W ergeben knapp zwei Stunden
    expect(iceMeltHours(20, 0)).toBeCloseTo(6680 / (ICE_AREA * 200) / 3600, 8);
    expect(iceMeltHours(20, 0.01)).toBeGreaterThan(iceMeltHours(20, 0));
    expect(iceMeltHours(0, 0.01)).toBe(Infinity);
    expect(iceMeltHours(-5, 0)).toBe(Infinity);
  });

  it('Restmenge beginnt bei 1 und wird nie negativ', () => {
    expect(iceLeft(20, 0.01, 0)).toBe(1);
    expect(iceLeft(20, 0, 100)).toBe(0);
    expect(iceLeft(-5, 0, 100)).toBe(1);
  });
});

describe('Aufgabenfolge', () => {
  const tasks = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('alle 999 Nummern sind lösbar und wiederholbar', () => {
    for (let n = 1; n <= 999; n++) {
      const t = tasks[n - 1]!;
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(makeTask(n)).toEqual(t);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      expect(t.text.de + t.solution.de).not.toMatch(/NaN|Infinity|undefined/);
      expect(t.photos.length).toBeGreaterThan(0);
    }
  });

  it('kaputte Aufgabennummern aus Links brechen nichts', () => {
    for (const n of [0, -7, 1e9, 2.4]) {
      const t = makeTask(n);
      expect(KINDS).toContain(t.kind);
      expect(Number.isFinite(t.answer)).toBe(true);
    }
  });

  it('Auswahlaufgaben haben drei verschiedene Antworten', () => {
    for (const t of tasks) {
      if (!t.choices) continue;
      expect(new Set(t.choices.map((c) => c.de)).size).toBe(3);
      expect(new Set(t.choices.map((c) => c.en)).size).toBe(3);
      expect([1, 2, 3]).toContain(t.answer);
    }
  });

  it('die ersten zwölf Runden zeigen verschiedene Situationen, die ersten acht verschiedene Begriffe', () => {
    const texts = (kind: string, count: number) => new Set(tasks.filter((t) => t.kind === kind).slice(0, count).map((t) => t.text.de)).size;
    expect(texts('which', SITUATIONS.length)).toBe(SITUATIONS.length);
    expect(texts('which2', CONCEPTS.length)).toBe(CONCEPTS.length);
  });

  it('Grundniveau und erhöhtes Niveau wechseln sich ab', () => {
    tasks.slice(0, 24).forEach((t, i) => expect(t.level).toBe(i % 2 === 0 ? 'basic' : 'advanced'));
  });
});

describe('Beispiele und geteilte Links', () => {
  it('frühere Ansichten und Beispiele bleiben erhalten', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: { value: string }[] };
    expect(mode.options.map((o) => o.value)).toEqual(['leitung', 'stroemung', 'strahlung', 'daemmung', 'abkuehlen', 'koerper', 'kollektor', 'ueben']);
    const ids = PRESETS.map((p) => p.id);
    for (const id of ['cu', 'wood', 'conv', 'rad', 'old', 'new', 'iron', 'shiny', 'body', 'gentle', 'win1', 'win3', 'tea', 'flask', 'winter', 'tshirt', 'sommer', 'nackt', 'quiz']) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('jedes Beispiel nennt Zahlen innerhalb der Reglergrenzen', () => {
    for (const preset of PRESETS) {
      for (const [key, value] of Object.entries(preset.values)) {
        const param = sim.params.find((p) => p.key === key) as unknown as { type: string; min?: number; max?: number; options?: { value: string }[] } | undefined;
        expect(param, `${preset.id}: ${key}`).toBeDefined();
        if (param!.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(param!.min!);
          expect(value as number).toBeLessThanOrEqual(param!.max!);
        }
        if (param!.options) expect(param!.options.map((o) => o.value)).toContain(value);
      }
    }
  });
});
