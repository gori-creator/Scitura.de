/** Beispieltexte und Wörter zum Selbstcodieren. */
import { txt, type Txt } from '../../../sim-core/info';

/** Zeichen zum schnellen Einfügen in der Ansicht „Unicode“ mit Namen. */
export const SAMPLES: readonly { c: string; name: Txt }[] = [
  { c: 'A', name: txt('Buchstabe A', 'letter A') },
  { c: 'ä', name: txt('Umlaut ä', 'a with umlaut') },
  { c: 'ß', name: txt('Eszett', 'sharp s') },
  { c: '€', name: txt('Eurozeichen', 'euro sign') },
  { c: 'я', name: txt('kyrillisches Ja', 'Cyrillic ya') },
  { c: 'π', name: txt('griechisches Pi', 'Greek pi') },
  { c: '中', name: txt('chinesisch „Mitte“', 'Chinese “middle”') },
  { c: '😀', name: txt('lachendes Gesicht', 'grinning face') },
];
/** Wörter zum Selbstcodieren, nur Großbuchstaben und Ziffern. */
export const WORDS = ['HALLO', 'BIT', 'KATZE', 'R2D2', 'CODE'] as const;
/** Längstes eigenes Wort. */
export const MAX_WORD = 6;
/** Eigenes Wort: nur Buchstaben ohne Umlaute und Ziffern; leer gilt das erste Beispiel. */
export const ownWord = (raw: string): string => raw.replace(/[^A-Za-z0-9]/g, '').slice(0, MAX_WORD) || WORDS[0];
/** Sechs Antworten beim Zurückübersetzen: der richtige Buchstabe und typische Verwechslungen. */
export function choices(cp: number): number[] {
  const near = [cp, cp ^ 1, cp ^ 2, cp ^ 4, cp + 32, cp ^ 8, cp + 1, cp - 1, cp ^ 16, cp + 2, cp - 2, cp - 3];
  const ok = (x: number) => (x >= 48 && x <= 57) || (x >= 65 && x <= 90) || (x >= 97 && x <= 122);
  return [...new Set(near.filter(ok))].slice(0, 6).sort((a, b) => a - b);
}
