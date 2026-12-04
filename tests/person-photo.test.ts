import { describe, expect, it } from 'vitest';
import { personPhotoMap } from '../src/sim-core/person-photo';

// Bild 400 × 1000: Scheitel bei y = 20, Sohle bei y = 980, Standpunkt bei x = 150
const img = { width: 400, height: 1000 } as unknown as CanvasImageSource & { width: number; height: number };
const base = { x: 300, footY: 500, h: 192, top: 20, bottom: 980, footX: 150 };

describe('personPhotoMap', () => {
  it('legt Sohle auf footY und Scheitel h darüber', () => {
    const map = personPhotoMap(img, base);
    expect(map(150, 980)).toEqual([300, 500]);
    const [, topY] = map(150, 20);
    expect(topY).toBeCloseTo(500 - 192, 9);
  });

  it('skaliert Bildpunkte gleichmäßig (Maßstab h / (Sohle − Scheitel))', () => {
    const map = personPhotoMap(img, base);
    const s = 192 / 960;
    const [x, y] = map(250, 500);
    expect(x).toBeCloseTo(300 + 100 * s, 9);
    expect(y).toBeCloseTo(500 - 480 * s, 9);
  });

  it('spiegelt waagerecht um den Standpunkt', () => {
    const map = personPhotoMap(img, { ...base, flip: true });
    const s = 192 / 960;
    expect(map(150, 980)).toEqual([300, 500]);
    const [x] = map(250, 500);
    expect(x).toBeCloseTo(300 - 100 * s, 9);
  });
});
