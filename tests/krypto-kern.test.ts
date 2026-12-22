/**
 * Tests des Krypto-Kerns (src/sim-core/info/crypto): Text vorbereiten, Caesar,
 * Substitution, Häufigkeiten, Brute Force und die Geometrie der Chiffrierscheibe.
 */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  ALPHABET,
  bruteForce,
  caesar,
  caesarAlphabet,
  discAngle,
  discHit,
  discPoint,
  discTurn,
  factorial,
  groupLetters,
  invertAlphabet,
  isAlphabet,
  keywordAlphabet,
  languageDistance,
  LETTER_FREQUENCY,
  letterCounts,
  lettersOnly,
  mod,
  mostFrequent,
  prepareText,
  randomAlphabet,
  shiftOf,
  substitute,
  swapEntries,
} from '../src/sim-core/info';

describe('Text vorbereiten', () => {
  it('ersetzt Umlaute und ß sichtbar, jede Ersetzung einmal', () => {
    expect(prepareText('Größe, Füße, süß')).toEqual({
      text: 'GROESSE, FUESSE, SUESS',
      replaced: [
        { from: 'Ö', to: 'OE' },
        { from: 'ß', to: 'SS' },
        { from: 'Ü', to: 'UE' },
      ],
    });
  });
  it('entfernt Akzente, auch bei zusammengesetzten Zeichen', () => {
    expect(prepareText('Café à la crème').text).toBe('CAFE A LA CREME');
    expect(prepareText('u\u0308ber').text).toBe('UEBER');
    expect(prepareText('Señor').replaced).toEqual([{ from: 'Ñ', to: 'N' }]);
  });
  it('lässt Ziffern, Satzzeichen und fremde Schriften stehen', () => {
    expect(prepareText('a1 – b2! Ж').text).toBe('A1 – B2! Ж');
    expect(prepareText('').text).toBe('');
  });
  it('bildet Fünfergruppen nur aus Buchstaben', () => {
    expect(groupLetters('TREFFEN UM 8 UHR!')).toBe('TREFF ENUMU HR');
    expect(groupLetters('...')).toBe('');
    expect(lettersOnly('A-B 3 C')).toBe('ABC');
  });
});

describe('Caesar', () => {
  /** Unabhängig gerechnet: über Zeichencodes statt über das Alphabet. */
  const reference = (t: string, k: number) => t.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + k + 2600) % 26) + 65));
  it('stimmt für alle Schlüssel mit einer zweiten Rechnung überein', () => {
    const t = `${ALPHABET} HALLO, WELT 42!`;
    for (let k = -30; k <= 60; k++) expect(caesar(t, k)).toBe(reference(t, k));
  });
  it('feste Prüfwerte', () => {
    expect(caesar('VENI VIDI VICI', 3)).toBe('YHQL YLGL YLFL');
    expect(caesar('XYZ', 3)).toBe('ABC');
    expect(caesar('ABC', -3)).toBe('XYZ');
    expect(caesarAlphabet(3)).toBe('DEFGHIJKLMNOPQRSTUVWXYZABC');
    expect(caesar(caesar('ZWEIMAL', 13), 13)).toBe('ZWEIMAL');
  });
  it('Entschlüsseln macht Verschlüsseln rückgängig, zwei Schlüssel wirken wie ihre Summe', () => {
    for (let a = 0; a < 26; a++) {
      expect(caesar(caesar(ALPHABET, a), -a)).toBe(ALPHABET);
      for (let b = 0; b < 26; b++) expect(caesar(caesar('GEHEIM', a), b)).toBe(caesar('GEHEIM', mod(a + b)));
    }
  });
});

describe('Substitution', () => {
  it('Umkehrung, Tausch und Zufall liefern immer gültige Alphabete', () => {
    const rand = seededRandom(5);
    let a = ALPHABET;
    for (let i = 0; i < 200; i++) {
      a = i % 20 ? swapEntries(a, Math.floor(rand() * 26), Math.floor(rand() * 26)) : randomAlphabet(rand);
      expect(isAlphabet(a)).toBe(true);
      expect(substitute(substitute(ALPHABET, a), invertAlphabet(a))).toBe(ALPHABET);
    }
  });
  it('erkennt verschobene Alphabete', () => {
    for (let k = 0; k < 26; k++) {
      expect(shiftOf(caesarAlphabet(k))).toBe(k);
      expect(shiftOf(swapEntries(caesarAlphabet(k), 0, 5))).toBeNull();
      expect(substitute('BEISPIEL', caesarAlphabet(k))).toBe(caesar('BEISPIEL', k));
    }
  });
  it('Schlüsselwort: ohne doppelte Buchstaben, dann der Rest', () => {
    expect(keywordAlphabet('Kaffee')).toBe('KAFEBCDGHIJLMNOPQRSTUVWXYZ');
    expect(keywordAlphabet('Tür 7')).toBe('TUERABCDFGHIJKLMNOPQSVWXYZ');
    expect(keywordAlphabet('')).toBe(ALPHABET);
  });
  it('lehnt ungültige Alphabete ab', () => {
    expect(isAlphabet('')).toBe(false);
    expect(isAlphabet(ALPHABET.slice(1))).toBe(false);
    expect(isAlphabet('A' + ALPHABET.slice(0, 25))).toBe(false);
  });
  it('Zahl der Tauschtabellen', () => {
    expect([0, 1, 3, 4, 5].map((n) => Number(factorial(n)))).toEqual([1, 1, 6, 24, 120]);
    expect(factorial(26)).toBe(403291461126605635584000000n);
  });
});

describe('Häufigkeiten', () => {
  it('Tabellen: 26 Werte, zusammen rund 100 %, E am häufigsten', () => {
    for (const lang of ['de', 'en'] as const) {
      const f = LETTER_FREQUENCY[lang];
      expect(f).toHaveLength(26);
      const sum = f.reduce((a, b) => a + b, 0);
      expect(sum).toBeGreaterThan(99.5);
      expect(sum).toBeLessThan(100.5);
      expect(f.indexOf(Math.max(...f))).toBe(4);
    }
  });
  it('zählt Buchstaben', () => {
    const n = letterCounts('ANNA 1!');
    expect([n[0], n[13], n.reduce((a, b) => a + b, 0)]).toEqual([2, 2, 4]);
    expect(mostFrequent('ANNA')).toEqual({ letter: 'A', count: 2, tie: true });
    expect(mostFrequent('12')).toBeNull();
  });
  it('Abweichung: leer 0, Sprache kleiner als verschobene Sprache', () => {
    expect(languageDistance('', 'de')).toBe(0);
    const t = 'DIE SONNE SCHEINT HEUTE UND WIR GEHEN IN DEN GARTEN';
    for (let k = 1; k < 26; k++) expect(languageDistance(t, 'de')).toBeLessThan(languageDistance(caesar(t, k), 'de'));
  });
  it('Brute Force liefert alle 25 Schlüssel mit dem passenden Text', () => {
    const all = bruteForce(caesar('KLARTEXT', 9), 'de');
    expect(all.map((g) => g.key)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    expect(all[8]!.text).toBe('KLARTEXT');
    expect(new Set(all.map((g) => g.text)).size).toBe(25);
  });
});

describe('Chiffrierscheibe', () => {
  const d = { cx: 200, cy: 150, r: 100 };
  it('trifft jeden Buchstaben beider Ringe bei jeder Drehung', () => {
    for (let k = 0; k < 26; k++)
      for (let i = 0; i < 26; i++) {
        const p = discPoint(d, 'outer', i);
        expect(discHit(d, p.x, p.y, k)).toEqual({ ring: 'outer', index: i });
        const q = discPoint(d, 'inner', i, k);
        expect(discHit(d, q.x, q.y, k)).toEqual({ ring: 'inner', index: i });
      }
  });
  it('unter jedem Klartextbuchstaben steht sein Geheimbuchstabe', () => {
    for (let k = 0; k < 26; k++)
      for (let i = 0; i < 26; i++) {
        const outer = discPoint(d, 'outer', i);
        const inner = discPoint(d, 'inner', ALPHABET.indexOf(caesar(ALPHABET[i]!, k)), k);
        expect(mod(discAngle(d, outer.x, outer.y) - discAngle(d, inner.x, inner.y) + 0.5)).toBeCloseTo(0.5, 6);
      }
  });
  it('Mitte ist Griff, außerhalb ist nichts', () => {
    expect(discHit(d, 200, 150, 3)).toBe('knob');
    expect(discHit(d, 305, 150, 3)).toBeNull();
  });
  it('Ziehen gegen den Uhrzeigersinn erhöht den Schlüssel, über 25 hinaus geht es bei 0 weiter', () => {
    expect(discTurn(3, 5, 4)).toBe(4);
    expect(discTurn(25, 5, 4)).toBe(0);
    expect(discTurn(0, 5, 6)).toBe(25);
  });
});
