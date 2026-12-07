import { describe, expect, it } from 'vitest';
import { gasJarProfile, labLampGeometry, photonWavelengthNm, profileHalfWidth, testTubeProfile } from '../src/sim-core/chem';

describe('Chemie-Kern: Reagenzglas, Standzylinder, Laborleuchte', () => {
  it('Reagenzglas: runder Boden (Halbkreis), danach gerade Wand', () => {
    const p = testTubeProfile(150, 20);
    expect(p[0]).toEqual([0, 0]);
    expect(p[p.length - 1]).toEqual([10, 150]);
    // Halbkreis: in Höhe r ist die volle halbe Breite erreicht, darunter Kreisgleichung
    expect(profileHalfWidth(p, 10)).toBeCloseTo(10, 6);
    const r = 10;
    const h = 3;
    expect(profileHalfWidth(p, h)).toBeCloseTo(Math.sqrt(r * r - (r - h) ** 2), 0);
    // Höhen steigen monoton
    for (let i = 1; i < p.length; i++) expect(p[i]![1]).toBeGreaterThanOrEqual(p[i - 1]![1]);
  });

  it('Standzylinder: flacher Boden, Wand senkrecht', () => {
    const p = gasJarProfile(200, 60);
    expect(p[0]).toEqual([0, 0]);
    expect(profileHalfWidth(p, 100)).toBe(30);
    expect(profileHalfWidth(p, 200)).toBe(30);
  });

  it('Leuchte: Austrittsfläche liegt in Leuchtrichtung vor dem Kopf', () => {
    const left = labLampGeometry({ x: 100, y: 300, h: 160 });
    expect(left.angle).toBeCloseTo(Math.PI, 9);
    expect(left.mouthX).toBeLessThan(left.headX);
    expect(left.mouthY).toBeCloseTo(left.headY, 9);
    const down = labLampGeometry({ x: 100, y: 300, h: 160, angle: Math.PI / 2 });
    expect(down.mouthY).toBeGreaterThan(down.headY);
    // Kopf liegt über dem Fuß
    expect(left.headY).toBeLessThan(300);
    // nebenbei: sichtbares Licht (400–700 nm) reicht für Cl–Cl, nicht für C–H
    expect(photonWavelengthNm(242.6)).toBeGreaterThan(400);
    expect(photonWavelengthNm(439.3)).toBeLessThan(400);
  });
});
