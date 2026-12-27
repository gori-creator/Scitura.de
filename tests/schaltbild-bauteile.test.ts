import { describe, expect, it } from 'vitest';
import { colorBands } from '../src/simulations/physik/diode-transistor/parts';
import { colorBands as rcBands } from '../src/simulations/physik/kondensator/parts';

const [black, brown, red, orange, yellow, violet, gold] = ['#111111', '#7a4a21', '#d32f2f', '#f57c00', '#fdd835', '#8e24aa', '#c9a227'];

describe('Widerstands-Farbcode im Schaltbild (diode-transistor)', () => {
  it('liefert zwei Ziffern, Multiplikator und Gold', () => {
    expect(colorBands(4700)).toEqual([yellow, violet, red, gold]);
    expect(colorBands(10_000)).toEqual([brown, black, orange, gold]);
    expect(colorBands(100)).toEqual([brown, black, brown, gold]);
    expect(colorBands(10)).toEqual([brown, black, black, gold]);
    expect(colorBands(1000)).toEqual([brown, black, red, gold]);
  });
  it('zeigt keine Ringe, wenn zwei Ziffern nicht reichen', () => {
    expect(colorBands(1010)).toBeNull();
    expect(colorBands(0)).toBeNull();
  });
});

describe('Widerstands-Farbcode im Schaltbild (kondensator)', () => {
  it('zeigt die Ringe zum eingestellten Wert', () => {
    expect(rcBands(4700)).toEqual([yellow, violet, red, gold]);
    expect(rcBands(10_000)).toEqual([brown, black, orange, gold]);
    expect(rcBands(100_000)).toEqual([brown, black, yellow, gold]);
  });
});
