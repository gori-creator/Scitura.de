/**
 * Buchstabenhäufigkeiten: zählen, mit Deutsch oder Englisch vergleichen und
 * Caesar-Schlüssel nach Ähnlichkeit ordnen.
 */
import { ALPHABET, caesar, LETTERS, letterIndex } from './letters';

/**
 * Häufigkeiten in Prozent, A bis Z.
 *
 * Deutsch: A. Beutelspacher, „Kryptologie“ (Vieweg), Tabelle der
 * Buchstabenhäufigkeiten; dort zusätzlich ß mit 0,31 %, hier weggelassen.
 * Die häufigsten Werte sind mit Unterrichtsmaterial der Universität Wuppertal
 * (Spioncamp) abgeglichen, die Zuordnung zum Buch nicht.
 * Englisch: R. E. Lewand, „Cryptological Mathematics“ (MAA, 2000).
 * Andere Textsammlungen liefern leicht andere Werte.
 */
export const LETTER_FREQUENCY: Record<'de' | 'en', readonly number[]> = {
  de: [6.51, 1.89, 3.06, 5.08, 17.4, 1.66, 3.01, 4.76, 7.55, 0.27, 1.21, 3.44, 2.53, 9.78, 2.51, 0.79, 0.02, 7.0, 7.27, 6.15, 4.35, 0.67, 1.89, 0.03, 0.04, 1.13],
  en: [8.167, 1.492, 2.782, 4.253, 12.702, 2.228, 2.015, 6.094, 6.966, 0.153, 0.772, 4.025, 2.406, 6.749, 7.507, 1.929, 0.095, 5.987, 6.327, 9.056, 2.758, 0.978, 2.36, 0.15, 1.974, 0.074],
};

/** Wie oft kommt jeder Buchstabe vor? */
export function letterCounts(text: string): number[] {
  const n = new Array<number>(LETTERS).fill(0);
  for (const c of text) {
    const i = letterIndex(c);
    if (i >= 0) n[i]!++;
  }
  return n;
}

/** Häufigster Buchstabe (bei Gleichstand der erste im Alphabet) oder `null`. */
export function mostFrequent(text: string): { letter: string; count: number; tie: boolean } | null {
  const n = letterCounts(text);
  const count = Math.max(...n);
  return count ? { letter: ALPHABET[n.indexOf(count)]!, count, tie: n.indexOf(count) !== n.lastIndexOf(count) } : null;
}

/**
 * Abweichung von der Sprache (Chi-Quadrat): Summe über (gezählt − erwartet)² / erwartet.
 * 0 = genau wie erwartet; je größer, desto unähnlicher.
 */
export function languageDistance(text: string, lang: 'de' | 'en'): number {
  const n = letterCounts(text);
  const total = n.reduce((a, b) => a + b, 0);
  if (!total) return 0;
  const ref = LETTER_FREQUENCY[lang];
  const sum = ref.reduce((a, b) => a + b, 0);
  return n.reduce((s, x, i) => {
    const e = (total * ref[i]!) / sum;
    return s + (x - e) ** 2 / e;
  }, 0);
}

export interface KeyGuess {
  key: number;
  text: string;
  distance: number;
}

/** Brute Force: alle 25 Schlüssel, jeweils mit entschlüsseltem Text und Abweichung von der Sprache. */
export function bruteForce(cipher: string, lang: 'de' | 'en'): KeyGuess[] {
  return Array.from({ length: LETTERS - 1 }, (_, i) => {
    const text = caesar(cipher, -(i + 1));
    return { key: i + 1, text, distance: languageDistance(text, lang) };
  });
}
