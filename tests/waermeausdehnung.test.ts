import { describe, expect, it } from 'vitest';
import {
  airDensity,
  ALPHA,
  balloonLift,
  bimetalDeflection,
  cableSag,
  capillaryRise,
  checkTask,
  COMPARE,
  GAMMA_LIQ,
  KINDS,
  lakeProfile,
  lengthAt,
  LEVELS,
  MAX_TASK,
  overflow,
  volumeDelta,
  waterVolumePerKg,
  gapWidth,
  gasVolume,
  ICE_DENSITY,
  ICE_EXPANSION,
  lengthChange,
  riseOf,
  liquidVolume,
  makeTask,
  parseAnswer,
  SEA_DENSITY,
  submergedFraction,
  thermostatStep,
  waterDensity,
} from '../src/simulations/physik/waermeausdehnung/model';

describe('Wärmeausdehnung', () => {
  it('Stahlbrücke: 100 m, 40 K → 4,8 cm', () => {
    expect(lengthChange(ALPHA.steel, 100, 40)).toBeCloseTo(0.0468, 10);
  });

  it('Aluminium dehnt sich etwa doppelt so stark wie Stahl', () => {
    expect(ALPHA.aluminium / ALPHA.steel).toBeGreaterThan(1.8);
  });

  it('Gas: von 0 °C auf 273 °C verdoppelt sich das Volumen', () => {
    expect(gasVolume(1, 0, 273.15)).toBeCloseTo(2, 10);
  });

  it('Wasser hat bei etwa 4 °C die größte Dichte', () => {
    let best = 0;
    for (let t = 0; t <= 10; t += 0.01) if (waterDensity(t) > waterDensity(best)) best = t;
    expect(best).toBeCloseTo(3.98, 1);
    expect(waterDensity(4)).toBeCloseTo(999.97, 1);
    expect(waterDensity(20)).toBeCloseTo(998.2, 1);
    expect(waterDensity(100)).toBeCloseTo(958.4, 0);
    expect(ICE_DENSITY).toBeLessThan(waterDensity(0));
  });
});

describe('Flüssigkeiten und Thermometer', () => {
  it('Ethanol dehnt sich stärker aus als Quecksilber, Wasser hat bei 4 °C sein kleinstes Volumen', () => {
    expect(liquidVolume('ethanol', 70) - 1).toBeCloseTo(1.1e-3 * 50, 12);
    expect(liquidVolume('mercury', 70) - 1).toBeCloseTo(0.18e-3 * 50, 12);
    expect(liquidVolume('water', 20)).toBeCloseTo(1, 12);
    expect(liquidVolume('water', 4)).toBeLessThan(liquidVolume('water', 0));
    expect(liquidVolume('water', 4)).toBeLessThan(liquidVolume('water', 8));
  });

  it('Steighöhe in der Kapillare', () => {
    // 150 mm³, r = 0,15 mm, Ethanol, 10 K: 1,1e-3 · 150 · 10 / (π · 0,0225) ≈ 23,3 mm
    expect(capillaryRise(1.1e-3, 150, 0.15, 10)).toBeCloseTo(23.34, 1);
  });
});

describe('Alltag: Fugen und Leitungen', () => {
  it('Brückenfuge: 100 m Stahl, 40 mm bei 20 °C', () => {
    expect(gapWidth(ALPHA.steel, 100, 0.04, 20)).toBeCloseTo(0.04, 12);
    // bei 50 °C: 40 mm − 11,7e-6 · 100 m · 30 K = 40 mm − 35,1 mm = 4,9 mm (α nach IQB-Formelsammlung)
    expect(gapWidth(ALPHA.steel, 100, 0.04, 50) * 1000).toBeCloseTo(4.9, 9);
    expect(gapWidth(ALPHA.steel, 100, 0.04, -20) * 1000).toBeCloseTo(86.8, 9);
    expect(gapWidth(ALPHA.steel, 30, 0.011, 60)).toBe(0);
  });

  it('Freileitung hängt im Sommer tiefer durch', () => {
    expect(cableSag(200, 3, ALPHA.aluminium, 20)).toBeCloseTo(3, 9);
    expect(cableSag(200, 3, ALPHA.aluminium, 40)).toBeGreaterThan(3);
    expect(cableSag(200, 3, ALPHA.aluminium, -20)).toBeLessThan(3);
  });
});

describe('Bimetall-Thermostat', () => {
  it('Ausbiegung wächst mit ΔT und L², fällt mit der Dicke', () => {
    const y = bimetalDeflection(11e-6, 100, 0.05, 0.001);
    expect(y).toBeCloseTo((3 * 11e-6 * 100 * 0.0025) / 0.004, 12);
    expect(bimetalDeflection(11e-6, 200, 0.05, 0.001)).toBeCloseTo(2 * y, 12);
  });

  it('pendelt um die Solltemperatur', () => {
    let st = { T: 20, on: true };
    const opts = { set: 150, hyst: 12, heat: 9, k: 0.025, env: 20 };
    let max = 0;
    let min = Infinity;
    let switches = 0;
    for (let t = 0; t < 200; t += 0.01) {
      const was = st.on;
      st = thermostatStep(st, 0.01, opts);
      if (st.on !== was) switches++;
      if (t > 60) {
        max = Math.max(max, st.T);
        min = Math.min(min, st.T);
      }
    }
    expect(switches).toBeGreaterThan(3);
    expect(max).toBeLessThan(157);
    expect(min).toBeGreaterThan(143);
  });
});

describe('Übung Wärmeausdehnung', () => {
  it('liest Zahlen und prüft alle Aufgaben', () => {
    expect(parseAnswer('1,2 mm')).toBe(1.2);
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
});

describe('Heißluftballon und Eis', () => {
  it('warme Luft ist leichter, der Ballon trägt mehr bei größerem Unterschied', () => {
    expect(airDensity(0)).toBeCloseTo(1.293, 3);
    expect(airDensity(100)).toBeLessThan(airDensity(15));
    expect(balloonLift(2500, 15, 100)).toBeGreaterThan(600);
    expect(balloonLift(2500, 35, 80)).toBeLessThan(600);
    expect(balloonLift(2500, 20, 20)).toBeCloseTo(0, 9);
  });
  it('Eis braucht etwa 9 % mehr Platz und schwimmt', () => {
    expect(ICE_EXPANSION).toBeCloseTo(1.091, 3);
    expect(submergedFraction(1000)).toBeCloseTo(0.917, 3);
    expect(1 - submergedFraction(SEA_DENSITY)).toBeGreaterThan(0.1);
  });
  it('neue Übungsarten haben eine gültige Antwort', () => {
    for (let n = 1; n <= 100; n++) {
      const t = makeTask(n);
      if (t.kind === 'balloon' || t.kind === 'ice') expect(checkTask(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
    }
  });
});

describe('Ausbau: Loch, doppelte Länge, Teilchen', () => {
  it('Loch wächst wie eine gefüllte Scheibe', () => {
    // 80 mm Aluminium, +80 K: 80 · 23,1e-6 · 80 = 0,14784 mm
    expect(lengthAt(ALPHA.aluminium, 80, 100) - 80).toBeCloseTo(0.14784, 9);
    expect(lengthAt(ALPHA.aluminium, 80, -20)).toBeLessThan(80);
  });
  it('doppelt so lang heißt doppelt so viel länger', () => {
    expect(lengthChange(ALPHA.copper, 20, 60)).toBeCloseTo(2 * lengthChange(ALPHA.copper, 10, 60), 12);
  });
  it('1 kg Wasser braucht bei 4 °C am wenigsten Platz', () => {
    // Lehrbuchwerte (luftfreies Wasser, 1013 hPa): 999,84; 999,97; 999,70 kg/m³
    expect(waterDensity(0)).toBeCloseTo(999.84, 2);
    expect(waterDensity(4)).toBeCloseTo(999.97, 2);
    expect(waterDensity(10)).toBeCloseTo(999.7, 2);
    expect(waterVolumePerKg(4)).toBeCloseTo(1000.03, 2);
    expect(waterVolumePerKg(4)).toBeLessThan(waterVolumePerKg(0));
    expect(waterVolumePerKg(4)).toBeLessThan(waterVolumePerKg(10));
  });
});

describe('Ausbau: Volumenvergleich und Überlaufen', () => {
  it('1 L, von 20 °C auf 80 °C', () => {
    // Stahl: 3 · 11,7e-6 · 1000 mL · 60 K = 2,106 mL; Ethanol: 66 mL; Luft: 1000 · 60 / 293,15
    expect(volumeDelta('steel', 80)).toBeCloseTo(2.106, 9);
    expect(volumeDelta('ethanol', 80)).toBeCloseTo(66, 9);
    expect(volumeDelta('air', 80)).toBeCloseTo(204.67, 1);
    expect(volumeDelta('steel', 20)).toBeCloseTo(0, 12);
    for (const id of COMPARE) expect(Number.isFinite(volumeDelta(id, -20))).toBe(true);
  });
  it('Ethanol im Glas: Das Gefäß wächst mit', () => {
    // (1,1e-3 − 3 · 8,7e-6) · 1000 mL · 30 K = 32,217 mL
    expect(overflow(GAMMA_LIQ.ethanol, ALPHA.glass, 1, 30)).toBeCloseTo(32.217, 9);
  });
  it('Seeprofil: am Grund 4 °C, unter Eis oben 0 °C', () => {
    expect(lakeProfile(-6, 0)).toBe(0);
    expect(lakeProfile(-6, 1)).toBeCloseTo(4, 12);
    expect(lakeProfile(10, 1)).toBe(4);
    expect(lakeProfile(10, 0)).toBe(10);
  });
});

describe('Ausbau: zwölf Aufgabenarten', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
  it('alle Arten auf zwei Niveaus, je sechs', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(12);
    expect(KINDS.filter((k) => LEVELS[k] === 'basic')).toHaveLength(6);
  });
  it('Lösung wird angenommen, Antworten sind eindeutig, Texte zweisprachig sauber', () => {
    for (const t of all) {
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(t.photos.length).toBeGreaterThan(0);
      for (const s of [t.text.de, t.solution.de, ...(t.choices ?? []).map((c) => c.de)]) expect(s).not.toMatch(/\d\.\d|NaN|undefined/);
      for (const s of [t.text.en, t.solution.en]) expect(s).not.toMatch(/\d,\d|NaN|undefined/);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        for (let i = 1; i <= t.choices.length; i++) expect(checkTask(t, String(i))).toBe(i === t.answer);
      } else expect(t.answer).toBeGreaterThan(0);
    }
  });
  it('Zahlenaufgaben: mit den gerundeten Werten aus dem Text nachrechenbar', () => {
    for (const t of all.filter((x) => x.kind === 'dL')) {
      const m = t.text.de.match(/Ein ([\d,]+).m langer.*α\s=\s([\d,]+).*um ([\d,]+).K/)!;
      const [L, a, dT] = m.slice(1).map((x) => Number(x.replace(',', '.')));
      expect(t.answer).toBeCloseTo(L! * a! * 1e-6 * dT! * 1000, 6);
    }
    for (const t of all.filter((x) => x.kind === 'balloon')) {
      const [out, inside] = [...t.text.de.matchAll(/(\d,\d{1,3}).kg\/m³/g)].map((x) => Number(x[1]!.replace(',', '.')));
      const V = Number(t.text.de.match(/von (\d).m³/)![1]);
      expect(t.answer).toBeCloseTo((out! - inside!) * V * 1000, 0);
    }
  });
  it('Bimetall: die längere Schicht liegt außen', () => {
    for (const t of all.filter((x) => x.kind === 'bimetal')) {
      const [a, b] = [...t.text.de.matchAll(/α\s=\s([\d,]+)/g)].map((x) => Number(x[1]!.replace(',', '.')));
      const heated = t.text.de.includes('erwärmt');
      const topLonger = (a! - b!) * (heated ? 1 : -1) > 0;
      expect(t.choices![t.answer - 1]!.de).toContain(topLonger ? 'nach unten' : 'nach oben');
    }
  });
  it('kaputte Nummern werden abgefangen', () => {
    for (const n of [0, -5, 1e9, Number.NaN, 3.7]) expect(makeTask(n).kind).toBeTruthy();
  });
});

describe('Ausbau: Alltagswerte und Lösungstexte', () => {
  it('Schienenlücke schließt sich erst über 50 °C', () => {
    // 11 mm : (11,7e-6 1/K · 30 m) ≈ 31,3 K, also bei etwa 51,3 °C
    expect(gapWidth(ALPHA.steel, 30, 0.011, 50)).toBeGreaterThan(0);
    expect(gapWidth(ALPHA.steel, 30, 0.011, 52)).toBe(0);
  });
  it('Steighöhe im Modellthermometer passt zur Kapillarformel', () => {
    expect(riseOf('ethanol', 80)).toBeCloseTo(capillaryRise(GAMMA_LIQ.ethanol, 150, 0.15, 60), 9);
    expect(riseOf('water', 4)).toBeLessThan(riseOf('water', 0));
  });
  it('Lösungstext nennt das angezeigte Ergebnis', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (t.kind !== 'gap' && t.kind !== 'overflow' && t.kind !== 'gas') continue;
      const digits = t.kind === 'gas' ? 2 : 1;
      const shown = (Math.round(t.answer * 10 ** digits) / 10 ** digits).toString().replace('.', ',');
      expect(t.solution.de).toContain('≈');
      expect(t.solution.de).toContain(shown);
    }
  });
});
