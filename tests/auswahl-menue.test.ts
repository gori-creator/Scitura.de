import { describe, expect, it } from 'vitest';
import { choiceDisplay, isStepperChoice } from '../src/sim-core/controls';
import type { ChoiceParam } from '../src/sim-core/types';

const choice = (labels: string[], display?: 'buttons' | 'menu'): ChoiceParam => ({
  key: 'x',
  type: 'choice',
  label: { de: 'x', en: 'x' },
  options: labels.map((l, i) => ({ value: String(i), label: { de: l, en: l } })),
  default: '0',
  ...(display ? { display } : {}),
});

describe('Auswahl: Knöpfe oder Menü', () => {
  it('kurze Einträge bleiben Knöpfe', () => {
    expect(choiceDisplay(choice(['mm', 'cm', 'dm', 'm', 'km']))).toBe('buttons');
    expect(choiceDisplay(choice(['Gerade', 'Parabel', 'Sinus']))).toBe('buttons');
  });
  it('viele lange Einträge (Ansichten) werden ein Menü', () => {
    expect(choiceDisplay(choice(['Thaleskreis erkunden', 'Beweis Schritt für Schritt', 'Tangenten an einen Kreis', 'Dreieck konstruieren', 'Kreismitte finden']))).toBe('menu');
  });
  it('ab sieben Einträgen immer ein Menü, darunter kurze als Knöpfe', () => {
    expect(choiceDisplay(choice(['a', 'b', 'c', 'd', 'e', 'f', 'g']))).toBe('menu');
    expect(choiceDisplay(choice(['a', 'b', 'c', 'd', 'e', 'f']))).toBe('buttons');
  });
  it('lange Einträge ab vier als Menü, drei bleiben Knöpfe', () => {
    const long = ['Wirkungen des Stroms', 'Gefahr für den Menschen', 'Schutzleiter und FI-Schalter', 'Verkupfern: chemische Wirkung'];
    expect(choiceDisplay(choice(long))).toBe('menu');
    expect(choiceDisplay(choice(long.slice(0, 3)))).toBe('buttons');
  });
  it('nur die Ansicht (mode) wird zum Blättern angezeigt', () => {
    expect(isStepperChoice({ ...choice(['a']), key: 'mode' })).toBe(true);
    expect(isStepperChoice(choice(['a']))).toBe(false);
  });
  it('feste Angabe gewinnt', () => {
    expect(choiceDisplay(choice(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'], 'buttons'))).toBe('buttons');
    expect(choiceDisplay(choice(['a', 'b'], 'menu'))).toBe('menu');
  });
});
