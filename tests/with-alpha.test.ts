import { describe, expect, it } from 'vitest';
import { withAlpha } from '../src/sim-core/draw';

// Der Build kürzt `--plot-bg: #ffffff` zu `#fff`. Früher kam die Farbe dann deckend zurück,
// und jeder Schleier in Hintergrundfarbe überdeckte Fotos im hellen Modus vollständig.
describe('withAlpha', () => {
  it('lange Hex-Farbe bekommt zwei Hex-Stellen Deckkraft', () => {
    expect(withAlpha('#ffffff', 0.25)).toBe('#ffffff40');
  });
  it('kurze Hex-Farbe wird nicht deckend', () => {
    expect(withAlpha('#fff', 0.25)).toBe('rgba(255,255,255,0.25)');
    expect(withAlpha(' #10a ', 0.5)).toBe('rgba(17,0,170,0.5)');
  });
  it('rgb(…) wird zu rgba(…)', () => {
    expect(withAlpha('rgb(16, 22, 31)', 0.4)).toBe('rgba(16,22,31,0.4)');
  });
  it('Farben mit eigener Deckkraft und Unlesbares bleiben unverändert', () => {
    expect(withAlpha('#ffffff80', 0.2)).toBe('#ffffff80');
    expect(withAlpha('rgba(0,0,0,0.5)', 0.2)).toBe('rgba(0,0,0,0.5)');
    expect(withAlpha('var(--x)', 0.2)).toBe('var(--x)');
  });
});
