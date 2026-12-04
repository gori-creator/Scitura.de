import { describe, expect, it } from 'vitest';
import { decimalListFormat, pointListFormat } from '../src/sim-core/input-format';
import { DEFAULT_DATA, parseData } from '../src/simulations/physik/messunsicherheit/model';
import { parsePoints } from '../src/simulations/mathematik/winkelsumme/model';

/** Vorgabe der Ansicht „Vieleck“ (wie in winkelsumme/index.ts). */
const DEFAULT_PTS = '2.5,2;10,1;14,5;9.5,10.5;3,8.5';

describe('Zahlenliste (Messunsicherheit)', () => {
  it('zeigt auf Deutsch Dezimalkommas, im Link bleibt der Punkt', () => {
    expect(decimalListFormat.show('9.8; 10.1; 10.0', 'de')).toBe('9,8; 10,1; 10,0');
    expect(decimalListFormat.store('9,8; 10.1; 10,0', 'de')).toBe('9.8; 10.1; 10.0');
  });
  it('lässt Englisch unverändert', () => {
    expect(decimalListFormat.show(DEFAULT_DATA, 'en')).toBe(DEFAULT_DATA);
    expect(decimalListFormat.store('9.8; 10.1', 'en')).toBe('9.8; 10.1');
  });
  it('Hin und zurück ergibt dieselben Werte', () => {
    const stored = decimalListFormat.store(decimalListFormat.show(DEFAULT_DATA, 'de'), 'de');
    expect(stored).toBe(DEFAULT_DATA);
    expect(parseData(stored).values).toEqual(parseData(DEFAULT_DATA).values);
  });
  it('alte Links mit Dezimalkomma gelten weiter', () => {
    expect(parseData('9,8; 10,1').values).toEqual([9.8, 10.1]);
    expect(decimalListFormat.show('9,8; 10,1', 'de')).toBe('9,8; 10,1');
  });
});

describe('Punktliste (Innenwinkelsumme)', () => {
  it('zeigt auf Deutsch „x | y“ mit Dezimalkomma', () => {
    expect(pointListFormat.show('2.5,2;10,1;14,5.5', 'de')).toBe('2,5 | 2; 10 | 1; 14 | 5,5');
  });
  it('speichert „x | y“ als „x,y“ mit Punkt', () => {
    expect(pointListFormat.store('2,5 | 2; 10 | 1; 14 | 5,5', 'de')).toBe('2.5,2;10,1;14,5.5');
    expect(pointListFormat.store('2.5|2;10|1', 'de')).toBe('2.5,2;10,1');
  });
  it('übernimmt die alte Schreibweise ohne „|“ unverändert', () => {
    expect(pointListFormat.store('2,1;14,1;8,9', 'de')).toBe('2,1;14,1;8,9');
    expect(pointListFormat.store('2 | 1; 14,1', 'de')).toBe('2,1;14,1');
  });
  it('lässt Englisch unverändert', () => {
    expect(pointListFormat.show(DEFAULT_PTS, 'en')).toBe(DEFAULT_PTS);
    expect(pointListFormat.store('2,1;14,1;8,9', 'en')).toBe('2,1;14,1;8,9');
  });
  it('Hin und zurück ergibt dieselben Ecken', () => {
    const stored = pointListFormat.store(pointListFormat.show(DEFAULT_PTS, 'de'), 'de');
    expect(parsePoints(stored)).toEqual(parsePoints(DEFAULT_PTS));
  });
});
