/**
 * Tests der Messgeräte-Bausteine (src/sim-core/chem/draw/devices.ts):
 * Geometrie der Anschlüsse und Anzeigen, Zeigerwinkel, Stoppuhr-Text,
 * Kabelpunkte. Das Aussehen prüfen die Bildschirmfotos der Simulationen.
 */
import { describe, expect, it } from 'vitest';
import {
  BALANCE_IMAGE,
  cablePoint,
  drawCurrentCable,
  drawDigitalBalance,
  drawNeedleMeter,
  drawPowerSupply,
  drawStopwatch,
  fitImageBox,
  needleAngle,
  NEEDLE_METER_IMAGE,
  POWER_SUPPLY_IMAGE,
  stopwatchText,
  STOPWATCH_IMAGE,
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

describe('Bild einpassen', () => {
  it('behält das Seitenverhältnis und zentriert', () => {
    const f = fitImageBox({ x: 0, y: 0, w: 400, h: 100 }, 200, 100);
    expect(f.s).toBe(1);
    expect(f.x).toBe(100);
    expect(f.y).toBe(0);
    const g = fitImageBox({ x: 10, y: 20, w: 100, h: 400 }, 200, 100);
    expect(g.s).toBe(0.5);
    expect(g.y).toBe(20 + (400 - 50) / 2);
  });
});

describe('Netzgerät', () => {
  it('Buchsen liegen an der Stelle des Fotos (Plus links, Minus rechts)', () => {
    const box = { x: 0, y: 0, w: POWER_SUPPLY_IMAGE.w, h: POWER_SUPPLY_IMAGE.h };
    const term = drawPowerSupply(fakeContext(), { ...box, theme, value: '6,0 V', fraction: 0.5, on: true });
    expect(term.plus).toEqual({ x: 152, y: 163 });
    expect(term.minus).toEqual({ x: 213, y: 163 });
  });

  it('skaliert mit der Box, mit und ohne Foto gleich', () => {
    const box = { x: 100, y: 50, w: POWER_SUPPLY_IMAGE.w / 2, h: POWER_SUPPLY_IMAGE.h / 2 };
    const a = drawPowerSupply(fakeContext(), { ...box, theme, value: '', fraction: 0, on: false });
    const img = { width: 347, height: 251 } as HTMLImageElement;
    const b = drawPowerSupply(fakeContext(), { ...box, theme, image: img, value: '', fraction: 2, on: true, label: 'Netzgerät' });
    expect(a).toEqual(b);
    expect(a.plus.x).toBeCloseTo(100 + 76, 9);
  });
});

describe('Zeigerinstrument', () => {
  it('Zeiger: 0 links, Mitte senkrecht, Vollausschlag rechts, Anschlag bei 4 % darüber', () => {
    const span = (62 * Math.PI) / 180;
    expect(needleAngle(0, 2)).toBeCloseTo(-Math.PI / 2 - span, 12);
    expect(needleAngle(1, 2)).toBeCloseTo(-Math.PI / 2, 12);
    expect(needleAngle(2, 2)).toBeCloseTo(-Math.PI / 2 + span, 12);
    expect(needleAngle(10, 2)).toBeCloseTo(needleAngle(2.08, 2), 12);
    expect(needleAngle(-1, 2)).toBe(needleAngle(0, 2));
    expect(needleAngle(1, 0)).toBe(needleAngle(0, 1));
  });

  it('Buchsen unter dem Zifferblatt, Minus links', () => {
    const box = { x: 0, y: 0, w: NEEDLE_METER_IMAGE.w, h: NEEDLE_METER_IMAGE.h };
    const t = drawNeedleMeter(fakeContext(), { ...box, theme, value: 0.5, max: 1, unit: 'A', lang: 'de' });
    expect(t.minus.x).toBeLessThan(t.plus.x);
    expect(t.minus.y).toBe(t.plus.y);
    expect(t.plus.y).toBeGreaterThan(NEEDLE_METER_IMAGE.cy + NEEDLE_METER_IMAGE.dialR * 0.5);
    expect(() => drawNeedleMeter(fakeContext(), { ...box, theme, value: null, max: 1, unit: 'A', lang: 'en', hideValue: true, label: 'A' })).not.toThrow();
  });
});

describe('Zeigerinstrument: Skalenzahlen', () => {
  it('nennt die Skalenmitte ungerundet', () => {
    const numbers = (max: number): string[] => {
      const out: string[] = [];
      const g = new Proxy(fakeContext(), { get: (t, k) => (k === 'fillText' ? (s: string) => void out.push(s) : Reflect.get(t, k)), set: (t, k, v) => Reflect.set(t, k, v) });
      drawNeedleMeter(g, { x: 0, y: 0, w: NEEDLE_METER_IMAGE.w, h: NEEDLE_METER_IMAGE.h, theme, value: 0, max, unit: 'V', lang: 'de' });
      return out;
    };
    expect(numbers(0.5)).toEqual(expect.arrayContaining(['0', '0,25', '0,5']));
    expect(numbers(1)).toEqual(expect.arrayContaining(['0', '0,5', '1']));
    expect(numbers(10)).toEqual(expect.arrayContaining(['0', '5', '10']));
  });
});

describe('Digitalwaage', () => {
  it('Waagschale über dem Anzeigefeld, mittig', () => {
    const r = drawDigitalBalance(fakeContext(), { x: 0, y: 0, w: BALANCE_IMAGE.w, h: BALANCE_IMAGE.h, theme, value: '25,432 g' });
    expect(r.pan.x).toBe(256);
    expect(r.pan.y).toBeLessThan(BALANCE_IMAGE.display.y);
    expect(r.panWidth).toBe(280);
    const half = drawDigitalBalance(fakeContext(), { x: 0, y: 0, w: BALANCE_IMAGE.w / 2, h: 1000, theme, value: '' });
    expect(half.panWidth).toBe(140);
  });
});

describe('Stoppuhr', () => {
  it('Text: m:ss bis eine Stunde, dann h:mm:ss; abgerundet, nie negativ', () => {
    expect(stopwatchText(0)).toBe('0:00');
    expect(stopwatchText(59.9)).toBe('0:59');
    expect(stopwatchText(605)).toBe('10:05');
    expect(stopwatchText(3600)).toBe('1:00:00');
    expect(stopwatchText(3725)).toBe('1:02:05');
    expect(stopwatchText(-5)).toBe('0:00');
  });

  it('Anzeigefeld liegt im Bild', () => {
    const d = STOPWATCH_IMAGE.display;
    expect(d.x + d.w).toBeLessThan(STOPWATCH_IMAGE.w);
    expect(d.y + d.h).toBeLessThan(STOPWATCH_IMAGE.h);
    expect(() => drawStopwatch(fakeContext(), { x: 0, y: 0, w: 100, h: 120, theme, seconds: 75, running: true, time: 0 })).not.toThrow();
  });
});

describe('Kabel mit Elektronen', () => {
  it('Endpunkte und Durchhang', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 100, y: 0 };
    expect(cablePoint(a, b, 40, 0)).toEqual(a);
    expect(cablePoint(a, b, 40, 1)).toEqual(b);
    const mid = cablePoint(a, b, 40, 0.5);
    expect(mid.x).toBeCloseTo(50, 12);
    expect(mid.y).toBeCloseTo(30, 12);
  });

  it('zeichnet ohne Fehler, auch rückwärts', () => {
    expect(() => drawCurrentCable(fakeContext(), { x: 0, y: 0 }, { x: 50, y: 50 }, { color: '#000', theme, electrons: true, phase: 0.3, dir: -1 })).not.toThrow();
  });
});
