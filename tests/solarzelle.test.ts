/** Solarzelle: Werte unabhängig nachgerechnet, Grenzfälle, Tabellen, Aufgaben, Links und Beispiele. */
import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import {
  airMass, arrayCurrent, arrayData, BATTERY_EFFICIENCY, bestDayTilt, bounded, bypassActive, cellTemperature, cosIncidence,
  dayFlow, declination, directNormal, efficiency, fillFactor, groupVoltage, loadOf, maxPowerPoint, moduleArea, moduleCurrent,
  moduleOf, MODULES, MONTH_GLOBAL, openVoltage, operatingPoint, photoCurrent, powerMaxima, roundedBalance, saturationCurrent,
  saving, shadedString, skyOf, specificYield, stringCurve, stringOpenVoltage, stringShortCurrent, sunPosition, thermalVoltage,
  tiltedIrradiance, yearEnergy, yearIrradiation, type Conditions, type Plant,
} from '../src/simulations/physik/solarzelle/model';
import { shown } from '../src/simulations/physik/solarzelle/draw';
import { PRESETS } from '../src/simulations/physik/solarzelle/presets';
import { yieldRows, type YieldState } from '../src/simulations/physik/solarzelle/scene-ertrag';
import { curveMessage, curveRows, type CurveState } from '../src/simulations/physik/solarzelle/scene-kennlinie';
import { powerRows, temperatureChange, type PowerState } from '../src/simulations/physik/solarzelle/scene-leistung';
import { circuitMessage, circuitRows, type CircuitState } from '../src/simulations/physik/solarzelle/scene-schaltung';
import { shadeResult, shadeRows, type ShadeState } from '../src/simulations/physik/solarzelle/scene-schatten';
import { compassName, sunInSection, tiltRows, type TiltState } from '../src/simulations/physik/solarzelle/scene-neigung';
import { checkTask, makeTask, MAX_TASK, TASK_COUNT } from '../src/simulations/physik/solarzelle/tasks';
import { IMAGES } from '../src/simulations/physik/solarzelle/tiles';
import sim from '../src/simulations/physik/solarzelle';

const de = { lang: 'de' as const, fmt: new Formatter('de'), tr: (k: string) => k };
const num = (s: string): number => Number(s.replace(/[^0-9,.−-]/g, '').replace(/\./g, '').replace(',', '.').replace('−', '-'));
const klein = (G = 1000, celsius = 25): Conditions => ({ module: MODULES.klein, G, celsius });
const dach = (G = 1000, celsius = 25): Conditions => ({ module: MODULES.dach, G, celsius });

describe('Zelle: gleiche Werte wie in der Chemie-Simulation', () => {
  const cell: Conditions = { module: { id: 'klein', cells: 1, area: 100 }, G: 1000, celsius: 25 };

  it('4,00 A Kurzschlussstrom, 0,680 V Leerlaufspannung, 2,29 W', () => {
    expect(moduleCurrent(0, cell)).toBeCloseTo(4, 9);
    expect(openVoltage(cell)).toBeCloseTo(0.68, 9);
    expect(maxPowerPoint(cell).P).toBeCloseTo(2.29, 2);
  });

  it('Temperaturspannung bei 25 °C rund 25,69 mV', () => {
    expect(thermalVoltage(25) * 1000).toBeCloseTo(25.69, 2);
  });

  it('größte Leistung erfüllt dP/dU = 0 (eigene Suche über die Diodengleichung)', () => {
    const ut = 8.617e-5 * 298.15;
    const is = 4 / (Math.exp(0.68 / ut) - 1);
    let best = 0;
    for (let U = 0; U <= 0.68; U += 1e-5) best = Math.max(best, U * (4 - is * (Math.exp(U / ut) - 1)));
    expect(maxPowerPoint(cell).P).toBeCloseTo(best, 5);
  });
});

describe('Module', () => {
  it('Schulmodul und Dachmodul bei Normbedingungen', () => {
    expect(openVoltage(klein())).toBeCloseTo(6 * 0.68, 9);
    expect(moduleCurrent(0, klein())).toBeCloseTo(0.04 * 20, 9);
    expect(openVoltage(dach())).toBeCloseTo(40.8, 9);
    expect(moduleCurrent(0, dach())).toBeCloseTo(12, 9);
    expect(maxPowerPoint(klein()).P).toBeCloseTo(2.75, 2);
    expect(maxPowerPoint(dach()).P).toBeCloseTo(412.9, 1);
  });

  it('Fläche und Wirkungsgrad', () => {
    expect(moduleArea(MODULES.dach)).toBeCloseTo(1.8, 9);
    expect(efficiency(dach())).toBeCloseTo(412.9 / 1800, 3);
    expect(efficiency(dach(0))).toBe(0);
  });

  it('Kurzschlussstrom ist proportional zum Licht, die Spannung nur logarithmisch', () => {
    for (const G of [100, 250, 500, 800]) expect(moduleCurrent(0, klein(G))).toBeCloseTo((0.8 * G) / 1000, 9);
    expect(openVoltage(klein(500))).toBeCloseTo(3.97, 2);
    const d1 = openVoltage(klein(1000)) - openVoltage(klein(500));
    const d2 = openVoltage(klein(500)) - openVoltage(klein(250));
    expect(d1).toBeCloseTo(d2, 4);
    expect(d1).toBeCloseTo(6 * thermalVoltage(25) * Math.log(2), 4);
  });

  it('Wärme senkt Spannung und Leistung, etwa 2 mV je Kelvin und Zelle', () => {
    expect(openVoltage(dach(1000, 25)) - openVoltage(dach(1000, 65))).toBeCloseTo(60 * 0.002 * 40, 6);
    expect(maxPowerPoint(dach(1000, 65)).P).toBeCloseTo(351, 0);
    let last = Infinity;
    for (let t = -20; t <= 75; t += 5) {
      const P = maxPowerPoint(dach(1000, t)).P;
      expect(P).toBeLessThan(last);
      last = P;
    }
  });

  it('Kurzschluss, Leerlauf und Dunkelheit liefern keine Leistung', () => {
    const a = { c: klein(), series: 1, parallel: 1 };
    expect(operatingPoint(a, 8, 'kurz').P).toBe(0);
    expect(operatingPoint(a, 8, 'offen').P).toBeCloseTo(0, 9);
    expect(maxPowerPoint(klein(0)).P).toBe(0);
    expect(openVoltage(klein(0))).toBe(0);
    expect(fillFactor(klein(0))).toBe(0);
  });

  it('Arbeitspunkt liegt auf Kennlinie und Widerstandsgerade', () => {
    for (const R of [0.2, 1, 4.7, 8, 20, 60])
      for (const G of [100, 500, 1000]) {
        const op = operatingPoint({ c: klein(G), series: 1, parallel: 1 }, R);
        expect(op.U / R).toBeCloseTo(op.I, 6);
        expect(moduleCurrent(op.U, klein(G))).toBeCloseTo(op.I, 6);
        expect(op.P).toBeLessThanOrEqual(maxPowerPoint(klein(G)).P + 1e-6);
      }
    const op = operatingPoint({ c: klein(), series: 1, parallel: 1 }, 8);
    expect(op.U).toBeCloseTo(3.93, 2);
    expect(op.P).toBeCloseTo(1.93, 2);
  });

  it('Füllfaktor und MPP-Widerstand', () => {
    const m = maxPowerPoint(klein());
    expect(fillFactor(klein())).toBeCloseTo((m.U * m.I) / (4.08 * 0.8), 6);
    expect(fillFactor(klein())).toBeCloseTo(0.84, 2);
    expect(m.U / m.I).toBeCloseTo(4.7, 1);
  });

  it('Zelltemperatur aus der Lufttemperatur (NOCT 45 °C)', () => {
    expect(cellTemperature(20, 800)).toBeCloseTo(45, 9);
    expect(cellTemperature(20, 0)).toBe(20);
  });

  it('Sättigungsstrom und Lichtstrom', () => {
    expect(saturationCurrent(MODULES.dach, 25)).toBeGreaterThan(0);
    expect(saturationCurrent(MODULES.dach, 65)).toBeGreaterThan(saturationCurrent(MODULES.dach, 25));
    expect(photoCurrent(MODULES.dach, -50)).toBe(0);
  });
});

describe('Reihe und parallel', () => {
  it('Spannungen addieren sich in Reihe, Ströme parallel, Leistung mit der Zahl', () => {
    const one = arrayData({ c: klein(), series: 1, parallel: 1 });
    for (let series = 1; series <= 6; series++)
      for (let parallel = 1; parallel <= 4; parallel++) {
        const a = { c: klein(), series, parallel };
        const d = arrayData(a);
        expect(d.voc).toBeCloseTo(series * one.voc, 6);
        expect(d.isc).toBeCloseTo(parallel * one.isc, 6);
        expect(d.mpp.P).toBeCloseTo(series * parallel * one.mpp.P, 6);
        expect(arrayCurrent(0, a)).toBeCloseTo(d.isc, 9);
      }
  });

  it('sechs Dachmodule in Reihe: rund 245 V und eine Warnung', () => {
    const s: CircuitState = { type: 'dach', series: 6, parallel: 1, G: 1000, celsius: 25, R: 19, load: 'r', hidden: false };
    expect(circuitMessage(de, s).text).toContain('245');
    expect(circuitMessage(de, s).tone).toBe('no');
    expect(circuitMessage(de, { ...s, type: 'klein' }).tone).toBe('info');
  });
});

describe('Schatten und Bypassdioden', () => {
  const state = (o: Partial<ShadeState> = {}): ShadeState => ({ modules: 1, shaded: 1, strength: 0.7, bypass: true, G: 1000, celsius: 25, hidden: false, ...o });

  it('ohne Schatten ist der Strang so gut wie die einzelnen Module', () => {
    for (const modules of [1, 2, 3]) expect(shadeResult(state({ modules, shaded: 0 })).best.P).toBeCloseTo(modules * maxPowerPoint(dach()).P, 0);
  });

  it('eine von drei Gruppen dunkel: mit Bypass zwei Maxima, ohne Bypass eines', () => {
    const on = shadeResult(state());
    expect(on.local).toHaveLength(2);
    expect(on.best.P).toBeCloseTo(269.5, 0);
    const off = shadeResult(state({ bypass: false }));
    expect(off.best.P).toBeCloseTo(133.6, 0);
    expect(off.local).toHaveLength(1);
    expect(on.best.P).toBeGreaterThan(off.best.P);
  });

  it('eine leitende Bypassdiode kostet 0,5 V, ohne Bypass begrenzt die dunkle Gruppe den Strom', () => {
    const s = shadedString(MODULES.dach, 1, 1, 0.7, 1000, 25, true);
    const dark = s.groups.reduce((a, b) => (b.G < a.G ? b : a));
    expect(groupVoltage(8, dark, s)).toBeCloseTo(-0.5, 9);
    expect(bypassActive(8, s).filter(Boolean)).toHaveLength(1);
    const off = shadedString(MODULES.dach, 1, 1, 0.7, 1000, 25, false);
    expect(stringShortCurrent(off)).toBeLessThan(0.3 * 12 + 0.01);
    expect(stringOpenVoltage(off)).toBeLessThanOrEqual(40.8 + 1e-6);
  });

  it('Kurve reicht von Leerlauf bis Kurzschluss, auch ohne Bypass', () => {
    for (const bypass of [true, false]) {
      const c = stringCurve(shadedString(MODULES.dach, 3, 1, 0.8, 1000, 25, bypass), 200);
      expect(Math.min(...c.map((p) => p.U))).toBeLessThan(0.5);
      expect(powerMaxima(c).best.P).toBeGreaterThan(0);
    }
  });

  it('mehr Schatten nimmt nie mehr Leistung weg, als ohne Bypass verloren ginge', () => {
    for (const modules of [1, 2, 3])
      for (let shaded = 0; shaded <= modules * 3; shaded++)
        for (const strength of [0, 0.3, 0.7, 1]) {
          const on = shadeResult(state({ modules, shaded, strength }));
          const off = shadeResult(state({ modules, shaded, strength, bypass: false }));
          expect(on.best.P).toBeGreaterThanOrEqual(off.best.P - 0.5);
          expect(on.best.P).toBeLessThanOrEqual(on.free + 0.5);
        }
  });

  it('Werte der Aufgabe aus dem Lernmaterial: 539 W und 267 W', () => {
    const r = shadeResult(state({ modules: 2, shaded: 2 }));
    expect(r.local.map((p) => Math.round(p.P)).sort((a, b) => b - a)).toEqual([539, 267]);
  });
});

describe('Sonne und Neigung', () => {
  it('Deklination an den Wendepunkten', () => {
    expect(declination(172)).toBeCloseTo(23.45, 1);
    expect(declination(355)).toBeCloseTo(-23.45, 1);
    expect(Math.abs(declination(80))).toBeLessThan(1);
  });

  it('Mittagshöhe = 90° − Breite + Deklination', () => {
    for (const day of [21, 80, 172, 355]) expect(sunPosition(50, day, 12).elevation).toBeCloseTo(40 + declination(day), 6);
    expect(sunPosition(50, 172, 12).elevation).toBeCloseTo(63.4, 1);
    expect(sunPosition(50, 355, 12).elevation).toBeCloseTo(16.6, 1);
  });

  it('vormittags Osten, nachmittags Westen, mittags Süden, nachts unter dem Horizont', () => {
    expect(sunPosition(50, 172, 8).azimuth).toBeLessThan(0);
    expect(sunPosition(50, 172, 16).azimuth).toBeGreaterThan(0);
    expect(sunPosition(50, 172, 12).azimuth).toBeCloseTo(0, 6);
    expect(sunPosition(50, 172, 0).elevation).toBeLessThan(0);
  });

  it('Kosinus des Einfallswinkels: flach = sin(Höhe), senkrecht zur Sonne = 1', () => {
    const sun = sunPosition(50, 172, 12);
    expect(cosIncidence(sun, 0, 0)).toBeCloseTo(Math.sin((sun.elevation * Math.PI) / 180), 9);
    expect(cosIncidence(sun, 90 - sun.elevation, 0)).toBeCloseTo(1, 9);
  });

  it('Luftmasse und direkte Strahlung', () => {
    expect(airMass(90)).toBeCloseTo(1, 2);
    expect(airMass(30)).toBeCloseTo(2, 1);
    expect(directNormal(-5)).toBe(0);
    expect(directNormal(90)).toBeCloseTo(1353 * 0.7, 0);
  });

  it('nachts kein Licht, bedeckt kein direktes Licht', () => {
    expect(tiltedIrradiance(sunPosition(50, 172, 0), 35, 0, 'klar').total).toBe(0);
    const grey = tiltedIrradiance(sunPosition(50, 80, 12), 60, 0, 'bedeckt');
    expect(grey.direct).toBe(0);
    expect(grey.total).toBeLessThan(tiltedIrradiance(sunPosition(50, 80, 12), 0, 0, 'bedeckt').total);
  });

  it('Winter steil, Sommer flach, bedeckt liegend', () => {
    expect(bestDayTilt(50, 355, 'klar')).toBeGreaterThan(60);
    expect(bestDayTilt(50, 172, 'klar')).toBeLessThan(25);
    expect(bestDayTilt(50, 80, 'bedeckt')).toBe(0);
  });

  it('Zahlen der Winteraufgabe: flach rund 230, mit 70° rund 630 W/m²', () => {
    const sun = sunPosition(50, 355, 12);
    expect(Math.round(tiltedIrradiance(sun, 0, 0, 'klar').total / 10) * 10).toBe(230);
    expect(Math.round(tiltedIrradiance(sun, 70, 0, 'klar').total / 10) * 10).toBe(630);
  });
});

describe('Ertrag', () => {
  const plants: Plant[] = [];
  for (const kwp of [0.3, 0.8, 2, 10, 20])
    for (const battery of [0, 2, 8, 15])
      for (const consumption of [1000, 3500, 8000]) plants.push({ kwp, tilt: 35, azimuth: 0, limit: kwp < 3 ? 0.8 : 0, consumption, battery });

  it('Monatswerte ergeben 1092 kWh/m² im Jahr', () => {
    expect(MONTH_GLOBAL.reduce((a, b) => a + b, 0)).toBe(1092);
  });

  it('Größenordnungen: Süd 35° rund 1000 kWh je kWp, andere Lagen weniger', () => {
    expect(specificYield(35, 0)).toBeGreaterThan(900);
    expect(specificYield(35, 0)).toBeLessThan(1100);
    for (const [t, az] of [[0, 0], [90, 0], [35, 90], [35, 180]] as const) expect(yearIrradiation(t, az)).toBeLessThan(yearIrradiation(35, 0));
    expect(specificYield(35, 90)).toBeCloseTo(specificYield(35, -90), -1);
  });

  it('Energie bleibt erhalten, auch mit den gerundeten Zahlen der Tabelle', () => {
    for (const p of plants) {
      const y = yearEnergy(p);
      expect(y.production).toBeCloseTo(y.used + y.feed + y.loss, 3);
      expect(y.consumption).toBeCloseTo(y.used + y.grid, 3);
      const b = roundedBalance(y);
      expect(b.used + b.feed + b.loss).toBe(b.production);
      expect(b.used + b.grid).toBe(b.consumption);
      for (const v of Object.values(b)) expect(v).toBeGreaterThanOrEqual(0);
    }
  });

  it('Speicher erhöht den Eigenverbrauch, Verluste nur mit Speicher', () => {
    const base: Plant = { kwp: 10, tilt: 35, azimuth: 0, limit: 0, consumption: 4000, battery: 0 };
    const a = yearEnergy(base);
    const b = yearEnergy({ ...base, battery: 8 });
    expect(a.loss).toBe(0);
    expect(b.loss).toBeGreaterThan(0);
    expect(b.used).toBeGreaterThan(a.used);
    expect(b.feed).toBeLessThan(a.feed);
    expect(BATTERY_EFFICIENCY).toBeLessThan(1);
  });

  it('Tagesgang: Stundenbilanz und Ladestand in den Grenzen des Speichers', () => {
    for (const month of [0, 5, 11]) {
      const f = dayFlow({ kwp: 10, tilt: 35, azimuth: 0, limit: 0, consumption: 4000, battery: 8 }, month);
      for (let h = 0; h < 24; h++) {
        expect(f.production[h]!).toBeGreaterThanOrEqual(0);
        expect(f.soc[h]!).toBeGreaterThanOrEqual(-1e-9);
        expect(f.soc[h]!).toBeLessThanOrEqual(8 + 1e-9);
        expect(f.load[h]!).toBeCloseTo(f.direct[h]! + f.discharge[h]! + f.grid[h]!, 6);
        expect(f.production[h]!).toBeCloseTo(f.direct[h]! + f.charge[h]! + f.feed[h]!, 6);
      }
    }
  });

  it('die Wechselrichtergrenze kappt die Leistung', () => {
    const f = dayFlow({ kwp: 2, tilt: 35, azimuth: 0, limit: 0.6, consumption: 3500, battery: 0 }, 5, 1.7);
    for (const v of f.production) expect(v).toBeLessThanOrEqual(0.6 + 1e-9);
  });

  it('Ersparnis aus den angenommenen Preisen', () => {
    expect(saving({ used: 600, feed: 100 }, 35, 8)).toBeCloseTo(218, 9);
  });

  it('Aufgabe 8 des Lernmaterials: 685 kWh erzeugt, 557 genutzt', () => {
    const b = roundedBalance(yearEnergy({ kwp: 0.8, tilt: 70, azimuth: 0, limit: 0.8, consumption: 2500, battery: 0 }));
    expect([b.production, b.used, b.consumption]).toEqual([685, 557, 2500]);
  });
});

describe('Tabellen und Anzeigen', () => {
  it('nennt die Himmelsrichtung der Sonne beim Namen', () => {
    const de = { lang: 'de' } as const;
    expect([0, 90, -90, 180, -180, 45, -135, -83].map((a) => compassName(de, a))).toEqual(['Süden', 'Westen', 'Osten', 'Norden', 'Norden', 'Südwesten', 'Nordosten', 'Osten']);
    expect(compassName({ lang: 'en' }, -45)).toBe('south-east');
  });
  it('zeichnet die Sonne auf der Seite, von der sie das Modul trifft', () => {
    // Ostmodul: morgens rechts (vor der Fläche), abends links (dahinter)
    expect(sunInSection(30, -90, -90).x).toBeCloseTo(Math.cos(Math.PI / 6), 9);
    expect(sunInSection(30, 90, -90).x).toBeCloseTo(-Math.cos(Math.PI / 6), 9);
    // Südmodul, Sonne genau im Osten: im Schnitt in der Mitte
    expect(sunInSection(30, -90, 0).x).toBeCloseTo(0, 9);
    expect(sunInSection(30, 0, 0).y).toBeCloseTo(0.5, 9);
  });
  const curve = (o: Partial<CurveState> = {}): CurveState => ({ type: 'klein', G: 1000, celsius: 25, R: 8, load: 'r', hidden: false, ...o });

  it('angezeigte Leistung ist das Produkt der angezeigten Spannung und Stromstärke', () => {
    for (const type of ['klein', 'dach'] as const)
      for (let G = 0; G <= 1000; G += 125)
        for (const R of [0.2, 1.3, 4.7, 8, 19, 60]) {
          const op = operatingPoint({ c: { module: moduleOf(type), G, celsius: 25 }, series: 1, parallel: 1 }, R);
          const s = shown(de, op, type === 'dach');
          expect(Math.abs(num(s.P) - num(s.U) * num(s.I))).toBeLessThanOrEqual(type === 'dach' ? 0.051 : 0.0051);
        }
  });

  it('ausgeblendet steht nirgends ein Ergebnis', () => {
    const hidden = [
      ...curveRows(de, curve({ hidden: true })).slice(1),
      ...powerRows(de, { type: 'klein', G: 1000, celsius: 25, chart: 'pu', hidden: true }),
      ...shadeRows(de, { modules: 2, shaded: 1, strength: 0.7, bypass: true, G: 1000, celsius: 25, hidden: true }),
    ];
    for (const row of hidden) expect(row.at(-1)).toBe('?');
    expect(curveMessage(de, curve({ hidden: true })).text).not.toMatch(/\d/);
  });

  it('Temperaturänderung als Prozentwert', () => {
    const s: PowerState = { type: 'dach', G: 1000, celsius: 65, chart: 'pu', hidden: false };
    expect(temperatureChange(s)).toBeCloseTo(-15, 0);
    expect(temperatureChange({ ...s, celsius: 25 })).toBeCloseTo(0, 9);
  });

  it('Neigungstabelle auch nachts und in Südbreiten ohne NaN', () => {
    for (const lat of [0, 30, 50, 65])
      for (const uhr of [0, 6, 12, 18, 24])
        for (const month of [1, 6, 12]) {
          const s: TiltState = { lat, month, hour: uhr, tilt: 35, azimuth: 0, sky: 'klar', hidden: false };
          for (const row of tiltRows(de, s)) expect(row.join(' ')).not.toMatch(/NaN|Infinity|undefined/);
        }
  });

  it('Kreuz und quer durch alle Regler keine kaputten Werte', () => {
    for (const G of [0, 10, 1000])
      for (const celsius of [-20, 75])
        for (const load of ['r', 'kurz', 'offen'] as const) {
          const rows = [
            ...curveRows(de, curve({ G, celsius, load })),
            ...circuitRows(de, { type: 'dach', series: 6, parallel: 4, G, celsius, R: 0.2, load, hidden: false }),
            ...shadeRows(de, { modules: 3, shaded: 9, strength: 1, bypass: false, G, celsius, hidden: false }),
          ];
          for (const row of rows) expect(row.join(' ')).not.toMatch(/NaN|Infinity|undefined/);
        }
  });

  it('Ertragstabelle', () => {
    const plant: Plant = { kwp: 0.8, tilt: 70, azimuth: 0, limit: 0.8, consumption: 2500, battery: 0 };
    const s: YieldState = { inst: 'balkon', plant, month: 5, chart: 'jahr', buy: 35, feedIn: 8, hidden: false };
    const text = yieldRows(de, s).map((r) => r.join(' ')).join('\n');
    expect(text).toContain('685 kWh');
    expect(text).not.toMatch(/NaN|undefined/);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));

  it('zwölf Arten auf zwei Niveaus', () => {
    expect(TASK_COUNT).toBe(12);
    expect(all.slice(0, 12).map((t) => t.level)).toEqual([...Array(6).fill('basic'), ...Array(6).fill('advanced')]);
  });

  it('Lösung wird angenommen, falsche Antworten nicht', () => {
    for (const t of all) {
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(t.answer).toBeGreaterThan(0);
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(t, `${t.answer} ${t.unit ?? ''}`)).toBe('ok');
        expect(checkTask(t, String(t.answer * 2 + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'abc')).toBe('invalid');
      expect(checkTask(t, '')).toBe('invalid');
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de).not.toMatch(/NaN|undefined/);
      expect(t.photos.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('die Modulwerte in Aufgaben passen zusammen', () => {
    for (const t of all.filter((x) => x.kind === 0)) {
      const m = /U = ([\d,]+) V und I = ([\d,]+) A/.exec(t.question.de)!;
      const P = Number(m[1]!.replace(',', '.')) * Number(m[2]!.replace(',', '.'));
      expect(t.answer).toBeCloseTo(P, 2);
      expect(P).toBeGreaterThan(1);
      expect(P).toBeLessThan(420);
    }
  });

  it('Unsinn aus Links ergibt eine gültige Aufgabe', () => {
    for (const n of [-5, 0, NaN, Infinity, 1e9, 2.7]) expect(makeTask(n).question.de.length).toBeGreaterThan(10);
  });
});

describe('Links, Beispiele, Bilder', () => {
  it('Werte aus Links werden begrenzt', () => {
    expect(bounded('abc', 0, 10, 3)).toBe(3);
    expect(bounded(-7, 0, 10, 3)).toBe(0);
    expect(bounded(1e9, 0, 10, 3)).toBe(10);
    expect(moduleOf('quatsch').id).toBe('klein');
    expect(loadOf(7)).toBe('r');
    expect(skyOf(null)).toBe('klar');
  });

  it('jedes Beispiel setzt nur vorhandene Parameter mit erlaubten Werten', () => {
    const params = new Map<string, (typeof sim.params)[number]>(sim.params.map((p) => [p.key, p]));
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const p = params.get(key)!;
        expect(p, `${preset.id}.${key}`).toBeDefined();
        if (p.type === 'choice') expect(p.options.map((o) => o.value)).toContain(value);
        if (p.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(p.min);
          expect(value as number).toBeLessThanOrEqual(p.max);
        }
      }
  });

  it('keine Parameter beginnen mit einem Unterstrich', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });

  it('jedes Bild ist als Datei vorhanden oder für Runde 156 bestellt', () => {
    const have = new Set(readdirSync('src/assets/sims/solarzelle'));
    const ordered = ['balkonkraftwerk', 'dachanlage', 'wechselrichter', 'stromzaehler', 'schiebewiderstand', 'schornstein-dach', 'laub-auf-modul', 'anschlussdose', 'solarrechner', 'solar-powerbank', 'parkscheinautomat', 'satellit-solarfluegel', 'neigungsmesser'].map((f) => `${f}.webp`);
    for (const file of Object.values(IMAGES)) expect(have.has(file) || ordered.includes(file), file).toBe(true);
    expect(existsSync('src/simulations/physik/solarzelle/thumb.svg')).toBe(true);
  });
});
