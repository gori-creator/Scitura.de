import { describe, expect, it } from 'vitest';
import { StepPlayer, StepRecorder, STEP_SPEEDS, counterLabel, pickTxt, txt } from '../src/sim-core/info';

function makeSteps(n: number) {
  const rec = new StepRecorder<number>(['comparisons', 'swaps']);
  for (let i = 0; i < n; i++) {
    rec.count('comparisons');
    if (i % 2 === 0) rec.count('swaps');
    rec.emit(i, (i % 3) + 1, txt(`Schritt ${i}`, `Step ${i}`));
  }
  return rec;
}

describe('StepRecorder', () => {
  it('speichert Zählerstände je Schritt als Kopie', () => {
    const rec = makeSteps(4);
    expect(rec.steps.map((s) => s.counters.comparisons)).toEqual([1, 2, 3, 4]);
    expect(rec.steps.map((s) => s.counters.swaps)).toEqual([1, 1, 2, 2]);
    rec.count('comparisons', 10);
    expect(rec.steps[3]!.counters.comparisons).toBe(4);
    expect(rec.get('comparisons')).toBe(14);
  });

  it('beginnt alle genannten Zähler bei 0 und kennt neue Zähler', () => {
    const rec = new StepRecorder<null>(['a', 'b']);
    expect(rec.snapshot()).toEqual({ a: 0, b: 0 });
    rec.count('c', 2);
    expect(rec.snapshot()).toEqual({ a: 0, b: 0, c: 2 });
  });

  it('hört bei der Höchstzahl auf und merkt sich das', () => {
    const rec = new StepRecorder<number>([], 3);
    for (let i = 0; i < 5; i++) rec.emit(i, 0, txt('', ''));
    expect(rec.steps).toHaveLength(3);
    expect(rec.truncated).toBe(true);
  });
});

describe('StepPlayer', () => {
  it('braucht mindestens einen Schritt', () => {
    expect(() => new StepPlayer([])).toThrow();
  });

  it('geht vor, zurück, an den Anfang und ans Ende', () => {
    const p = new StepPlayer(makeSteps(5).steps);
    expect(p.atStart).toBe(true);
    expect(p.prev()).toBe(false);
    expect(p.next()).toBe(true);
    expect(p.index).toBe(1);
    expect(p.last()).toBe(true);
    expect(p.atEnd).toBe(true);
    expect(p.next()).toBe(false);
    expect(p.index).toBe(4);
    p.prev();
    expect(p.index).toBe(3);
    p.first();
    expect(p.index).toBe(0);
    expect(p.goto(99)).toBe(true);
    expect(p.index).toBe(4);
    p.goto(-3);
    expect(p.index).toBe(0);
  });

  it('läuft mit dem Tempo weiter und bleibt am Ende stehen', () => {
    const p = new StepPlayer(makeSteps(6).steps);
    expect(p.advance(0.4, 2)).toBe(0);
    expect(p.progress).toBeCloseTo(0.8);
    expect(p.advance(0.1, 2)).toBe(1);
    expect(p.index).toBe(1);
    expect(p.advance(10, 2)).toBe(4);
    expect(p.atEnd).toBe(true);
    expect(p.progress).toBe(0);
    expect(p.advance(1, 2)).toBe(0);
  });

  it('nimmt keine Schritte bei dt ≤ 0 oder Tempo ≤ 0', () => {
    const p = new StepPlayer(makeSteps(3).steps);
    expect(p.advance(0, 4)).toBe(0);
    expect(p.advance(-1, 4)).toBe(0);
    expect(p.advance(1, 0)).toBe(0);
    expect(p.advance(Number.NaN, 4)).toBe(0);
    expect(p.index).toBe(0);
  });

  it('setzt den Restweg beim Springen zurück', () => {
    const p = new StepPlayer(makeSteps(4).steps);
    p.advance(0.3, 2);
    p.next();
    expect(p.progress).toBe(0);
  });

  it('lädt neue Schritte und beginnt vorne', () => {
    const p = new StepPlayer(makeSteps(4).steps);
    p.last();
    p.load(makeSteps(2).steps);
    expect(p.index).toBe(0);
    expect(p.length).toBe(2);
    expect(() => p.load([])).toThrow();
  });

  it('beschreibt den Schritt mit Stand in beiden Sprachen', () => {
    const p = new StepPlayer(makeSteps(3).steps);
    p.next();
    expect(p.describe('de')).toBe('Schritt 2 von 3: Schritt 1');
    expect(p.describe('en')).toBe('Step 2 of 3: Step 1');
    expect(p.step.line).toBe(2);
  });

  it('ein einzelner Schritt ist zugleich Anfang und Ende', () => {
    const p = new StepPlayer(makeSteps(1).steps);
    expect(p.atStart && p.atEnd).toBe(true);
    expect(p.advance(5, 8)).toBe(0);
  });
});

describe('Hilfen', () => {
  it('Tempo-Stufen steigen', () => {
    for (let i = 1; i < STEP_SPEEDS.length; i++) expect(STEP_SPEEDS[i]!).toBeGreaterThan(STEP_SPEEDS[i - 1]!);
  });
  it('Zählernamen und Texte', () => {
    expect(counterLabel('comparisons', 'de')).toBe('Vergleiche');
    expect(counterLabel('swaps', 'en')).toBe('Swaps');
    expect(counterLabel('foo', 'de')).toBe('foo');
    expect(pickTxt(txt('a', 'b'), 'en')).toBe('b');
    expect(pickTxt('x', 'de')).toBe('x');
  });
});
