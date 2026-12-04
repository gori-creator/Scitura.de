import { describe, expect, it } from 'vitest';
import { nearestFreeShift } from '../src/sim-core/plot';

const area = { x: 0, y: 0, w: 400, h: 300 };

describe('nearestFreeShift (Beschriftungen ausweichen lassen)', () => {
  it('lässt ein freies Rechteck an seinem Platz', () => {
    expect(nearestFreeShift([{ x: 200, y: 200, w: 20, h: 10 }], { x: 10, y: 10, w: 50, h: 20 }, area)).toEqual([0, 0]);
  });

  it('verschiebt bevorzugt senkrecht und nur so weit wie nötig', () => {
    // Achsenzahl direkt unter dem oberen Teil des Schildes: nach oben ist es näher frei
    const taken = [{ x: 100, y: 112, w: 20, h: 12 }];
    const [dx, dy] = nearestFreeShift(taken, { x: 90, y: 100, w: 60, h: 20 }, area);
    expect(dx).toBe(0);
    expect(dy).toBe(-9);
  });

  it('bleibt im Plotbereich (am oberen Rand geht es nach unten)', () => {
    const taken = [{ x: 0, y: 0, w: 400, h: 12 }];
    const [dx, dy] = nearestFreeShift(taken, { x: 50, y: 4, w: 60, h: 16 }, area);
    expect(dx).toBe(0);
    expect(dy).toBeGreaterThan(0);
    expect(4 + dy).toBeGreaterThanOrEqual(12);
  });

  it('gibt [0, 0] zurück, wenn innerhalb von maxShift nichts frei ist', () => {
    const taken = [{ x: 0, y: 0, w: 400, h: 300 }];
    expect(nearestFreeShift(taken, { x: 50, y: 50, w: 60, h: 16 }, area, 30)).toEqual([0, 0]);
  });
});
