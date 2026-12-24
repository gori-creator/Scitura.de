import { describe, expect, it } from 'vitest';
import { wrapLines } from '../src/sim-core/task-sheet';

const measure = (s: string) => s.length;

describe('wrapLines (Aufgabenkarte)', () => {
  it('bricht nur an Leerzeichen um und hält die Breite ein', () => {
    const lines = wrapLines('Welcher Stoff entsteht beim Erhitzen von Ethanol?', 16, measure);
    expect(lines.every((l) => l.length <= 16)).toBe(true);
    expect(lines.join(' ')).toBe('Welcher Stoff entsteht beim Erhitzen von Ethanol?');
  });
  it('behält Zeilenumbrüche und lässt lange Formeln ganz', () => {
    expect(wrapLines('A\nB', 20, measure)).toEqual(['A', 'B']);
    expect(wrapLines('n = CH₃–CH₂–CH₂–CH₂–OH', 8, measure)).toEqual(['n =', 'CH₃–CH₂–CH₂–CH₂–OH']);
  });
});
