import { describe, expect, it } from 'vitest';
import { shownAnswer, wrapLines } from '../src/sim-core/task-sheet';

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

describe('shownAnswer (Aufgabenkarte)', () => {
  it('zeigt nach dem Lösen weiter die richtige Antwort', () => {
    const a = shownAnswer(null, { answer: '4', verdict: true });
    expect(a).toEqual({ answer: '4', solved: '4' });
    expect(shownAnswer(a.solved, { answer: '1', verdict: true }).answer).toBe('4');
  });
  it('folgt sonst der Eingabe und vergisst die alte Lösung', () => {
    expect(shownAnswer('4', { answer: '1', verdict: null })).toEqual({ answer: '1', solved: null });
    expect(shownAnswer('4', { answer: '2', verdict: false })).toEqual({ answer: '2', solved: null });
  });
});
