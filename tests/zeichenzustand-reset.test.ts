import { describe, expect, it } from 'vitest';
import { Surface } from '../src/sim-core/surface';

/**
 * Der Host setzt vor jedem Bild den Zeichenzustand zurück (`resetSurfaces`).
 * Hier ohne Browser: `resetState` auf einem Ersatz-Kontext, der vorher „verschmutzt“ wurde.
 */
function dirtyContext() {
  const calls: { transform?: number[]; dash?: number[] } = {};
  const g = {
    globalAlpha: 0.3,
    globalCompositeOperation: 'multiply',
    lineWidth: 7,
    lineCap: 'round',
    lineJoin: 'round',
    miterLimit: 2,
    lineDashOffset: 5,
    shadowColor: 'red',
    shadowBlur: 12,
    shadowOffsetX: 3,
    shadowOffsetY: 4,
    textAlign: 'center',
    textBaseline: 'middle',
    imageSmoothingEnabled: false,
    filter: 'blur(2px)',
    fillStyle: '#123456',
    strokeStyle: '#654321',
    setTransform: (...m: number[]) => (calls.transform = m),
    setLineDash: (d: number[]) => (calls.dash = d),
  };
  return { g, calls };
}

describe('Zeichenzustand vor jedem Bild', () => {
  it('setzt alle Werte auf den Grundzustand, Maßstab bleibt dpr × Zoom', () => {
    const { g, calls } = dirtyContext();
    Surface.prototype.resetState.call({ g, dpr: 2, zoom: 1.5 } as unknown as Surface);
    expect(calls.transform).toEqual([3, 0, 0, 3, 0, 0]);
    expect(calls.dash).toEqual([]);
    expect(g).toMatchObject({
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      lineWidth: 1,
      lineCap: 'butt',
      lineJoin: 'miter',
      miterLimit: 10,
      lineDashOffset: 0,
      shadowColor: 'rgba(0, 0, 0, 0)',
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      textAlign: 'start',
      textBaseline: 'alphabetic',
      imageSmoothingEnabled: true,
      filter: 'none',
      fillStyle: '#000',
      strokeStyle: '#000',
    });
  });

  it('kommt ohne `filter` aus (ältere Safari-Versionen)', () => {
    const { g } = dirtyContext();
    delete (g as Partial<typeof g>).filter;
    expect(() => Surface.prototype.resetState.call({ g, dpr: 1, zoom: 1 } as unknown as Surface)).not.toThrow();
    expect('filter' in g).toBe(false);
  });
});
