import { describe, expect, it } from 'vitest';
import { burnerFlameShape, burnerFlameTemperature, drawGasBurner, type ChemTheme } from '../src/sim-core/chem';

const theme: ChemTheme = {
  dark: false,
  bg: '#ffffff',
  text: '#1b2330',
  muted: '#5a6577',
  axis: '#3b4554',
  grid: '#d9dee7',
  font: 'sans-serif',
  series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'],
};

/** Zeichenfläche, die alle Aufrufe schluckt */
function sink(): CanvasRenderingContext2D {
  const grad = { addColorStop: () => undefined };
  return new Proxy(
    {},
    {
      get(_, key) {
        if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => grad;
        return () => undefined;
      },
      set: () => true,
    },
  ) as unknown as CanvasRenderingContext2D;
}

describe('Chemie-Kern: Gasbrenner', () => {
  it('Luft zu: leuchtende, hohe Flamme; Luft offen: kürzer, schlanker, größerer Innenkegel', () => {
    const zu = burnerFlameShape(0);
    const offen = burnerFlameShape(1);
    expect(zu.luminous).toBe(1);
    expect(offen.luminous).toBe(0);
    expect(offen.height).toBeLessThan(zu.height);
    expect(offen.width).toBeLessThan(zu.width);
    expect(offen.cone).toBeGreaterThan(zu.cone);
  });

  it('rauschende Flamme ist heißer (Größenordnung 1000 bzw. 1500 °C)', () => {
    expect(burnerFlameTemperature(0)).toBe(1000);
    expect(burnerFlameTemperature(1)).toBe(1500);
    expect(burnerFlameTemperature(2)).toBe(1500);
  });

  it('Geometrie: Mündung h über dem Fuß, heißeste Stelle zwischen Mündung und Flammenspitze', () => {
    const geo = drawGasBurner(sink(), { x: 100, y: 300, h: 80, theme, air: 1, flame: 100 });
    expect(geo.mouth).toEqual({ x: 100, y: 220 });
    expect(geo.flameTop).toBeLessThan(geo.hottest);
    expect(geo.hottest).toBeLessThan(geo.mouth.y);
  });

  it('ohne Flamme liegen Spitze und heißeste Stelle auf der Mündung', () => {
    const geo = drawGasBurner(sink(), { x: 0, y: 100, h: 50, theme, flame: 0 });
    expect(geo.flameTop).toBe(50);
    expect(geo.hottest).toBe(50);
  });
});
