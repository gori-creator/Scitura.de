import { afterEach, describe, expect, it, vi } from 'vitest';
import { stageShrink } from '../src/sim-core/surface';

// Handy hochkant: global.css stellt die Bühne schmaler, damit das Bild höchstens ~70 % der
// Bildschirmhöhe einnimmt. stageShrink liefert dann den Faktor, um den die Zeichnung verkleinert wird.
function stageIn(roomWidth: number, padding = 0): HTMLElement {
  const parent = { clientWidth: roomWidth + 2 * padding, padding } as unknown as HTMLElement;
  return { parentElement: parent } as unknown as HTMLElement;
}

describe('stageShrink', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('ist 1, wenn die Bühne die ganze Breite nutzt', () => {
    vi.stubGlobal('getComputedStyle', () => ({ paddingLeft: '8px', paddingRight: '8px' }));
    expect(stageShrink(stageIn(374, 8), 374)).toBe(1);
    expect(stageShrink(stageIn(374, 8), 373)).toBe(1); // Rundung
  });

  it('verkleinert im Verhältnis zur verfügbaren Breite', () => {
    vi.stubGlobal('getComputedStyle', () => ({ paddingLeft: '8px', paddingRight: '8px' }));
    expect(stageShrink(stageIn(374, 8), 187)).toBeCloseTo(0.5);
  });

  it('ist 1 ohne Elternelement', () => {
    expect(stageShrink({ parentElement: null } as unknown as HTMLElement, 100)).toBe(1);
  });
});
