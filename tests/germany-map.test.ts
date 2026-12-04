import { describe, expect, it } from 'vitest';
import { GERMANY_MAP, MAP_HEIGHT, MAP_WIDTH } from '../src/lib/germany-map';
import { regionIds, slugifyRegion } from '../src/lib/region';

// Bundesland-Karte (RegionMap.astro): Daten aus scripts/germany-map.mjs
describe('Deutschlandkarte', () => {
  const ids = GERMANY_MAP.map((r) => r.id);

  it('enthält alle 16 Länder genau einmal', () => {
    expect(ids).toHaveLength(16);
    expect(new Set(ids).size).toBe(16);
  });

  it('enthält jedes Land mit Lehrplan unter seiner Region-ID', () => {
    for (const id of regionIds()) expect(ids, id).toContain(id);
    // Sobald alle 16 Länder einen Lehrplan haben, stimmen die Listen genau überein
    if (regionIds().length === 16) expect([...ids].sort()).toEqual([...regionIds()].sort());
  });

  it('benutzt dieselbe ID-Bildung wie die Lehrpläne', () => {
    for (const r of GERMANY_MAP) expect(r.id).toBe(slugifyRegion(r.name.de));
  });

  it('hat für jedes Land einen nicht leeren Pfad und einen Schwerpunkt in der Karte', () => {
    for (const r of GERMANY_MAP) {
      expect(r.d, r.id).toMatch(/^M\d+ \d+l/);
      expect(r.d.endsWith('z'), r.id).toBe(true);
      expect(r.cx).toBeGreaterThan(0);
      expect(r.cx).toBeLessThan(MAP_WIDTH);
      expect(r.cy).toBeGreaterThan(0);
      expect(r.cy).toBeLessThan(MAP_HEIGHT);
      expect(r.name.de && r.name.en, r.id).toBeTruthy();
    }
  });

  it('zeichnet Bremen mit Bremerhaven (zwei Teile, beide antippbar)', () => {
    const bremen = GERMANY_MAP.find((r) => r.id === 'bremen');
    expect(bremen?.d.match(/M/g)).toHaveLength(2);
    expect(bremen?.spots).toHaveLength(2);
  });

  it('gibt kleinen Ländern eigene Tippflächen', () => {
    const small = GERMANY_MAP.filter((r) => r.spots).map((r) => r.id).sort();
    expect(small).toEqual(['berlin', 'bremen', 'hamburg', 'saarland']);
  });
});
