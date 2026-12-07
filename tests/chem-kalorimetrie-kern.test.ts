/**
 * Tests der Kalorimetrie-Bausteine im Kern: Temperaturverlauf mit
 * Wärmeverlust (calc/calorimetry.ts), Ausgleichsgeraden und Extrapolation,
 * Kalorimeterkonstante und Mischtemperatur (von Hand gerechnete Prüfwerte aus
 * dem Steckbrief) sowie die Geometrie der Zeichenbausteine (draw/calorimetry.ts).
 */
import { describe, expect, it } from 'vitest';
import {
  CAN_IMAGE,
  calorimeterConstantFromMixing,
  calorimeterRun,
  calorimeterTemperature,
  cupHalfWidth,
  cupLevelY,
  drawBeverageCan,
  drawFlame,
  drawFoamCup,
  drawSpiritBurner,
  extrapolatedDeltaT,
  fitLine,
  FOAM_CUP_IMAGE,
  heatReleased,
  lineAt,
  mixingTemperature,
  SPIRIT_BURNER_IMAGE,
  temperatureChangeFromHeat,
  WATER_SPECIFIC_HEAT,
  type CalorimeterRunOptions,
  type ChemTheme,
} from '../src/sim-core/chem';

function fakeContext(): CanvasRenderingContext2D {
  const grad = { addColorStop: () => undefined };
  const target: Record<string, unknown> = {
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    measureText: () => ({ width: 10 }),
  };
  return new Proxy(target, {
    get: (o, k: string) => (k in o ? o[k] : () => undefined),
    set: (o, k: string, v) => {
      o[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

const theme: ChemTheme = {
  dark: false,
  bg: '#ffffff',
  text: '#111111',
  muted: '#666666',
  axis: '#333333',
  grid: '#dddddd',
  font: 'sans-serif',
  series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'],
};

const base: CalorimeterRunOptions = { T0: 20, ambient: 20, adiabaticDeltaT: 6.67, k: 0, tAdd: 120, tau: 5 };

describe('Temperaturverlauf im Kalorimeter', () => {
  it('ideal isoliert: Endtemperatur ist T0 + ΔT_ad', () => {
    expect(calorimeterTemperature(base, 0)).toBe(20);
    expect(calorimeterTemperature(base, 120)).toBe(20);
    expect(calorimeterTemperature(base, 600)).toBeCloseTo(26.67, 6);
  });

  it('sofortige Wärmefreisetzung (τ = 0) springt bei der Zugabe', () => {
    const o = { ...base, tau: 0 };
    expect(calorimeterTemperature(o, 120.001)).toBeCloseTo(26.67, 6);
  });

  it('nach einer Zeitkonstante ist 1 − 1/e der Wärme frei', () => {
    expect(heatReleased(base, 125)).toBeCloseTo(1 - Math.exp(-1), 9);
    expect(heatReleased(base, 100)).toBe(0);
    expect(heatReleased({ tAdd: 0, tau: 0 }, 1)).toBe(1);
    expect(calorimeterTemperature(base, 125)).toBeCloseTo(20 + 6.67 * (1 - Math.exp(-1)), 9);
  });

  it('mit Wärmeverlust bleibt das Maximum unter T0 + ΔT_ad und die Kurve fällt danach', () => {
    const o = { ...base, k: 1 / 1500 };
    const run = calorimeterRun(o, 600, 30);
    const max = Math.max(...run.map((p) => p.T));
    expect(max).toBeLessThan(26.67);
    expect(max).toBeGreaterThan(26.0);
    expect(run[run.length - 1]!.T).toBeLessThan(max);
  });

  it('löst die Differentialgleichung (Vergleich mit kleinen Euler-Schritten)', () => {
    const o = { ...base, T0: 22, ambient: 20, k: 1 / 400, tau: 30 };
    let T = o.T0;
    const dt = 0.01;
    for (let t = 0; t < 400; t += dt) {
      const P = t > o.tAdd ? (o.adiabaticDeltaT / o.tau) * Math.exp(-(t - o.tAdd) / o.tau) : 0;
      T += (-o.k * (T - o.ambient) + P) * dt;
    }
    expect(calorimeterTemperature(o, 400)).toBeCloseTo(T, 2);
  });

  it('Sonderfall k = 1/τ ist stetig', () => {
    const o = { ...base, k: 1 / 30, tau: 30 };
    const a = calorimeterTemperature(o, 200);
    const b = calorimeterTemperature({ ...o, k: 1 / 30 + 1e-6 }, 200);
    expect(a).toBeCloseTo(b, 4);
  });

  it('endotherm: Temperatur sinkt und nähert sich mit Wärmeverlust wieder der Raumtemperatur', () => {
    const o = { ...base, adiabaticDeltaT: -5.69, k: 1 / 600, tau: 30 };
    expect(calorimeterTemperature(o, 240)).toBeLessThan(16);
    expect(calorimeterTemperature(o, 5000)).toBeCloseTo(20, 1);
  });

  it('Messreihe hat gleichmäßige Abstände und schließt das Ende ein', () => {
    const run = calorimeterRun(base, 600, 30);
    expect(run).toHaveLength(21);
    expect(run[1]!.t).toBe(30);
    expect(run[20]!.t).toBe(600);
  });
});

describe('Ausgleichsgerade und Extrapolation', () => {
  it('Gerade durch exakte Punkte', () => {
    const l = fitLine([
      { t: 0, T: 20 },
      { t: 60, T: 21 },
      { t: 120, T: 22 },
    ])!;
    expect(l.a).toBeCloseTo(20, 12);
    expect(l.b).toBeCloseTo(1 / 60, 12);
    expect(lineAt(l, 180)).toBeCloseTo(23, 12);
    expect(fitLine([])).toBeNull();
    expect(fitLine([{ t: 5, T: 3 }])!.b).toBe(0);
  });

  it('ideal isoliert: extrapoliertes und abgelesenes ΔT stimmen mit ΔT_ad überein', () => {
    const run = calorimeterRun(base, 600, 30);
    const r = extrapolatedDeltaT(run, 120, 240)!;
    expect(r.dT).toBeCloseTo(6.67, 3);
    expect(r.read).toBeCloseTo(6.67, 3);
  });

  it('mit Wärmeverlust ist das extrapolierte ΔT größer als das abgelesene und näher am wahren Wert', () => {
    const o = { ...base, k: 1 / 900, tau: 25 };
    const run = calorimeterRun(o, 600, 30);
    const r = extrapolatedDeltaT(run, 120, 300)!;
    expect(r.dT).toBeGreaterThan(r.read);
    expect(Math.abs(r.dT - 6.67)).toBeLessThan(Math.abs(r.read - 6.67));
    expect(r.post.b).toBeLessThan(0);
  });

  it('endotherm: ΔT negativ, abgelesen ist das Minimum', () => {
    const o = { ...base, adiabaticDeltaT: -5.69, k: 1 / 900, tau: 25 };
    const r = extrapolatedDeltaT(calorimeterRun(o, 600, 30), 120, 300)!;
    expect(r.dT).toBeLessThan(0);
    expect(r.read).toBeLessThan(0);
    expect(r.dT).toBeLessThan(r.read);
  });

  it('ohne Nachperiode kein Ergebnis', () => {
    expect(extrapolatedDeltaT(calorimeterRun(base, 120, 30), 120, 240)).toBeNull();
  });
});

describe('Kalorimeterkonstante und Mischtemperatur', () => {
  it('Prüfwert: 100 g 50 °C + 100 g 20 °C, T_M = 34,6 °C → C_K = 22,9 J/K', () => {
    expect(calorimeterConstantFromMixing(100, 50, 100, 20, 34.6, WATER_SPECIFIC_HEAT)).toBeCloseTo(22.9, 1);
  });

  it('ohne Kalorimeter liegt die Mischtemperatur in der Mitte', () => {
    expect(mixingTemperature(100, 50, 100, 20, WATER_SPECIFIC_HEAT)).toBeCloseTo(35, 12);
  });

  it('Mischtemperatur und Kalorimeterkonstante sind Umkehrungen', () => {
    const Tm = mixingTemperature(80, 60, 120, 18, WATER_SPECIFIC_HEAT, 35);
    expect(Tm).toBeLessThan(mixingTemperature(80, 60, 120, 18, WATER_SPECIFIC_HEAT));
    expect(calorimeterConstantFromMixing(80, 60, 120, 18, Tm, WATER_SPECIFIC_HEAT)).toBeCloseTo(35, 9);
  });

  it('Temperaturänderung aus Wärme: Prüfwerte Neutralisation', () => {
    expect(temperatureChangeFromHeat(2.79, 100, WATER_SPECIFIC_HEAT)).toBeCloseTo(6.67, 2);
    expect(temperatureChangeFromHeat(2.79, 100, WATER_SPECIFIC_HEAT, 20)).toBeCloseTo(6.37, 2);
  });
});

describe('Zeichenbausteine', () => {
  const g = fakeContext();

  it('Styroporbecher: Innenraum liegt im Becher und verjüngt sich nach unten', () => {
    const box = { x: 0, y: 0, w: FOAM_CUP_IMAGE.w, h: FOAM_CUP_IMAGE.h };
    const c = drawFoamCup(g, { ...box, theme, level: 0.5 });
    expect(c.cx).toBe(256);
    expect(c.top).toBeGreaterThan(FOAM_CUP_IMAGE.top);
    expect(c.bottom).toBeLessThan(FOAM_CUP_IMAGE.bottom);
    expect(c.bottomHalfWidth).toBeLessThan(c.topHalfWidth);
    expect(cupHalfWidth(c, c.top)).toBe(c.topHalfWidth);
    expect(cupHalfWidth(c, c.bottom)).toBe(c.bottomHalfWidth);
    expect(cupLevelY(c, 0.5)).toBeCloseTo((c.top + c.bottom) / 2, 9);
    expect(cupLevelY(c, 2)).toBeCloseTo(c.top, 9);
  });

  it('Styroporbecher skaliert mit der Box', () => {
    const c = drawFoamCup(g, { x: 100, y: 50, w: 256, h: 320, theme, lid: false });
    expect(c.cx).toBe(100 + 128);
    expect(c.bottom).toBeCloseTo(50 + (FOAM_CUP_IMAGE.bottom - FOAM_CUP_IMAGE.wall) * 0.5, 9);
  });

  it('Spiritusbrenner: Docht an der Bildstelle, Flammenspitze darüber', () => {
    const r = drawSpiritBurner(g, { x: 0, y: 0, w: SPIRIT_BURNER_IMAGE.w, h: SPIRIT_BURNER_IMAGE.h, theme, flame: 40, time: 1 });
    expect(r.wick).toEqual({ x: 192, y: 92 });
    expect(r.flameTop).toBe(52);
    const off = drawSpiritBurner(g, { x: 0, y: 0, w: 192, h: 224, theme, flame: 0 });
    expect(off.flameTop).toBe(off.wick.y);
    expect(() => drawFlame(g, { x: 0, y: 0, h: 0, theme })).not.toThrow();
  });

  it('Getränkedose: zylindrischer Innenraum', () => {
    const c = drawBeverageCan(g, { x: 0, y: 0, w: CAN_IMAGE.w, h: CAN_IMAGE.h, theme, soot: 0.5 });
    expect(c.topHalfWidth).toBe(c.bottomHalfWidth);
    expect(c.cx).toBe(CAN_IMAGE.cx);
    expect(c.bottom).toBeLessThan(CAN_IMAGE.bottom);
  });
});
