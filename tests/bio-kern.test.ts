import { describe, expect, it } from 'vitest';
import { bioColors, glue, lipidPositions, ORGANELLE_IDS, sentences, type OrganelleId } from '../src/sim-core/bio';
import { contrastRatio } from '../src/sim-core/draw';
import { readTheme } from '../src/sim-core';

describe('Bio-Kern: Membran', () => {
  it('verteilt die Lipide gleichmäßig über die ganze Länge', () => {
    const p = lipidPositions(100, 10);
    expect(p).toHaveLength(10);
    expect(p[0]).toBeCloseTo(5);
    expect(p[9]).toBeCloseTo(95);
  });

  it('lässt Platz für Kanäle', () => {
    const p = lipidPositions(100, 5, [{ at: 50, width: 30 }]);
    expect(p.length).toBeGreaterThan(0);
    for (const s of p) expect(Math.abs(s - 50)).toBeGreaterThanOrEqual(15);
    // links und rechts gleich viele
    expect(p.filter((s) => s < 50)).toHaveLength(p.filter((s) => s > 50).length);
  });

  it('ohne Länge oder Abstand keine Lipide', () => {
    expect(lipidPositions(0, 5)).toEqual([]);
    expect(lipidPositions(10, 0)).toEqual([]);
  });
});

describe('Bio-Kern: Farben und Text', () => {
  it('jede Farbe ist eine lesbare CSS-Farbe', () => {
    for (const c of Object.values(bioColors(readTheme({} as Element)))) expect(contrastRatio(c, '#ffffff'), c).not.toBeNull();
  });

  it('kennt sieben Organellen', () => {
    const want: OrganelleId[] = ['nucleus', 'mitochondrion', 'chloroplast', 'er', 'golgi', 'vacuole', 'ribosome'];
    expect(ORGANELLE_IDS).toEqual(want);
  });

  it('hält Zahl und Einheit zusammen und trennt Sätze', () => {
    expect(glue('etwa 20 µm groß')).toBe('etwa 20\u00a0µm groß');
    expect(sentences('Erst. Dann z. B. so.')).toEqual(['Erst.', 'Dann z. B. so.']);
  });
});
