/**
 * Klassische Verschlüsselung mit den 26 Buchstaben A bis Z: Text vorbereiten,
 * verschieben (Caesar), Buchstaben beliebig tauschen (Substitution), Schlüsselraum.
 *
 * Klartext und Geheimtext stehen immer in Großbuchstaben. Zeichen außerhalb von
 * A bis Z bleiben beim Ver- und Entschlüsseln unverändert.
 */

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const LETTERS = 26;

/** Rest, der auch bei negativen Zahlen zwischen 0 und m − 1 liegt. */
export function mod(a: number, m = LETTERS): number {
  return ((a % m) + m) % m;
}

/** Nummer des Buchstabens (A = 0 … Z = 25) oder −1. */
export function letterIndex(c: string): number {
  return c.length === 1 ? ALPHABET.indexOf(c) : -1;
}

/** Ersetzung beim Vorbereiten, z. B. Ä → AE. */
export interface Replacement {
  from: string;
  to: string;
}

const UMLAUTS: Record<string, string> = { Ä: 'AE', Ö: 'OE', Ü: 'UE', ß: 'SS', ẞ: 'SS', Æ: 'AE', Œ: 'OE', Ø: 'OE', Å: 'AA' };

/**
 * Text für das Verschlüsseln vorbereiten: Großbuchstaben, Umlaute und ß
 * ausgeschrieben, Akzente weg. `replaced` nennt jede Ersetzung einmal.
 */
export function prepareText(input: string): { text: string; replaced: Replacement[] } {
  const replaced: Replacement[] = [];
  let text = '';
  for (const raw of input.normalize('NFC')) {
    // ß bleibt beim Großschreiben erhalten, damit die Ersetzung sichtbar ist
    const c = raw === 'ß' ? raw : raw.toUpperCase();
    let out = UMLAUTS[c];
    if (out === undefined) {
      const base = c.normalize('NFD').charAt(0);
      out = letterIndex(c) < 0 && letterIndex(base) >= 0 ? base : c;
    }
    if (out !== c && !replaced.some((r) => r.from === c)) replaced.push({ from: c, to: out });
    text += out;
  }
  return { text, replaced };
}

/** Nur die Buchstaben A bis Z. */
export function lettersOnly(text: string): string {
  return [...text].filter((c) => letterIndex(c) >= 0).join('');
}

/** Buchstaben in Gruppen (früher üblich, damit man die Wortlängen nicht sieht). */
export function groupLetters(text: string, size = 5): string {
  return (lettersOnly(text).match(new RegExp(`.{1,${size}}`, 'g')) ?? []).join(' ');
}

/** Buchstaben um k Stellen weiterschieben; nach Z geht es mit A weiter. */
export function shiftLetter(c: string, k: number): string {
  const i = letterIndex(c);
  return i < 0 ? c : ALPHABET[mod(i + k)]!;
}

/** Caesar Cipher: jeden Buchstaben um k Stellen verschieben (Entschlüsseln mit −k). */
export function caesar(text: string, k: number): string {
  return [...text].map((c) => shiftLetter(c, k)).join('');
}

/** Geheimtextalphabet zum Schlüssel k: An Stelle i steht das Bild des Buchstabens Nr. i. */
export function caesarAlphabet(k: number): string {
  return caesar(ALPHABET, k);
}

/** Enthält jeden der 26 Buchstaben genau einmal? */
export function isAlphabet(s: string): boolean {
  return s.length === LETTERS && [...ALPHABET].every((c) => s.includes(c));
}

/** Monoalphabetische Substitution mit einem beliebigen Geheimtextalphabet. */
export function substitute(text: string, cipherAlphabet: string): string {
  return [...text]
    .map((c) => {
      const i = letterIndex(c);
      return i < 0 ? c : cipherAlphabet[i]!;
    })
    .join('');
}

/** Umgekehrte Zuordnung: Substitution mit dem Ergebnis macht `cipherAlphabet` rückgängig. */
export function invertAlphabet(cipherAlphabet: string): string {
  return [...ALPHABET].map((c) => ALPHABET[cipherAlphabet.indexOf(c)]!).join('');
}

/** Schlüssel k, wenn das Alphabet nur verschoben ist, sonst `null`. */
export function shiftOf(cipherAlphabet: string): number | null {
  const k = letterIndex(cipherAlphabet.charAt(0));
  return k >= 0 && caesarAlphabet(k) === cipherAlphabet ? k : null;
}

/** Schlüsselwort-Alphabet: erst das Wort ohne doppelte Buchstaben, dann der Rest von A bis Z. */
export function keywordAlphabet(word: string): string {
  return [...new Set(lettersOnly(prepareText(word).text) + ALPHABET)].join('');
}

/** Zufälliges Geheimtextalphabet (Fisher-Yates mit dem übergebenen Zufall). */
export function randomAlphabet(rand: () => number): string {
  const a = [...ALPHABET];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a.join('');
}

/** Zwei Einträge im Geheimtextalphabet tauschen; es bleibt immer umkehrbar. */
export function swapEntries(cipherAlphabet: string, i: number, j: number): string {
  const a = [...cipherAlphabet];
  [a[i], a[j]] = [a[j]!, a[i]!];
  return a.join('');
}

/** Zahl der Möglichkeiten, n verschiedene Buchstaben anzuordnen: n! (genau). */
export function factorial(n: number): bigint {
  let f = 1n;
  for (let i = 2n; i <= BigInt(n); i++) f *= i;
  return f;
}
