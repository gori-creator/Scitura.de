import { describe, expect, it } from 'vitest';
import { drawLabBench, type ChemTheme } from '../src/sim-core/chem';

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

/** Zeichenfläche, die nur die Aufrufe von drawImage mitschreibt */
function recorder() {
  const images: number[][] = [];
  const grad = { addColorStop: () => undefined };
  const g = new Proxy(
    {},
    {
      get(_, key) {
        if (key === 'drawImage') return (_img: unknown, ...a: number[]) => images.push(a);
        if (key === 'createLinearGradient') return () => grad;
        return () => undefined;
      },
      set: () => true,
    },
  ) as unknown as CanvasRenderingContext2D;
  return { g, images };
}

describe('Chemie-Kern: Labortisch', () => {
  it('Foto wie cover: Tischkante des Fotos (75 % der Höhe) liegt auf der verlangten Höhe', () => {
    const { g, images } = recorder();
    const img = { width: 1600, height: 1000 } as unknown as HTMLImageElement;
    const top = drawLabBench(g, { x: 0, y: 0, w: 800, h: 500, top: 400, theme, image: img });
    expect(top).toBe(400);
    expect(images).toHaveLength(1);
    const [x, y, w, h] = images[0]!;
    // Kante: y + 0,75·h = 400
    expect(y! + 0.75 * h!).toBeCloseTo(400, 6);
    // füllt Breite und Höhe (oben und unten)
    expect(w!).toBeGreaterThanOrEqual(800 - 1e-9);
    expect(y!).toBeLessThanOrEqual(0);
    expect(y! + h!).toBeGreaterThanOrEqual(500 - 1e-9);
    expect(x! + w! / 2).toBeCloseTo(400, 6);
  });

  it('ohne Foto: gezeichneter Ersatz, kein drawImage', () => {
    const { g, images } = recorder();
    expect(drawLabBench(g, { x: 0, y: 0, w: 300, h: 200, top: 150, theme, image: null })).toBe(150);
    expect(images).toHaveLength(0);
  });
});
