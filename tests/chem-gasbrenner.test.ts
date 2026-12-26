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

  it('gespiegeltes Foto (Schlauch rechts): das Luftloch liegt weiter auf dem Brenner', () => {
    // Kontext mit Verschiebung und Spiegelung, der die echte Lage gefüllter Flächen merkt
    let m = { sx: 1, tx: 0 };
    const stack: typeof m[] = [];
    let pts: number[] = [];
    const fills: number[][] = [];
    const grad = { addColorStop: () => undefined };
    const at = (x: number) => pts.push(m.sx * x + m.tx);
    const known: Record<string, unknown> = {
      save: () => stack.push({ ...m }),
      restore: () => (m = stack.pop()!),
      translate: (x: number) => (m = { sx: m.sx, tx: m.tx + m.sx * x }),
      scale: (x: number) => (m = { sx: m.sx * x, tx: m.tx }),
      beginPath: () => (pts = []),
      moveTo: at,
      lineTo: at,
      arcTo: (x1: number, _y1: number, x2: number) => {
        at(x1);
        at(x2);
      },
      quadraticCurveTo: (_cx: number, _cy: number, x: number) => at(x),
      rect: (x: number, _y: number, w: number) => {
        at(x);
        at(x + w);
      },
      roundRect: (x: number, _y: number, w: number) => {
        at(x);
        at(x + w);
      },
      fill: () => fills.push(pts),
      createLinearGradient: () => grad,
      createRadialGradient: () => grad,
    };
    const g = new Proxy(known, { get: (o, k: string) => (k in o ? o[k] : () => undefined), set: () => true }) as unknown as CanvasRenderingContext2D;
    const image = { width: 100, height: 200 } as unknown as HTMLImageElement;
    drawGasBurner(g, { x: 300, y: 400, h: 100, theme, air: 1, flame: 0, hose: 1, image });
    expect(fills.length).toBe(1);
    expect(fills[0]!.length).toBeGreaterThan(1);
    for (const x of fills[0]!) expect(Math.abs(x - 300)).toBeLessThan(10);
  });
});
