/** LZW: Das Wörterbuch wächst beim Packen mit und wird nicht mitgeschickt. */
import { fixedLength } from './huffman';

export interface LzwStep {
  /** Längstes Stück, das schon im Wörterbuch steht. */
  word: string;
  /** Beginn im Text. */
  at: number;
  out: number;
  /** Neuer Eintrag; am Textende gibt es keinen. */
  add: string | null;
}
/** Start-Einträge: die vorkommenden Zeichen in alphabetischer Reihenfolge, das Leerzeichen am Ende. */
export const startWords = (text: string): string[] => [...new Set(text)].sort((a, b) => (a < b ? -1 : 1));

export function lzwPack(text: string): LzwStep[] {
  const words = startWords(text);
  const steps: LzwStep[] = [];
  let at = 0;
  while (at < text.length) {
    let n = 1;
    while (at + n < text.length && words.includes(text.slice(at, at + n + 1))) n++;
    const word = text.slice(at, at + n);
    const add = at + n < text.length ? text.slice(at, at + n + 1) : null;
    steps.push({ word, at, out: words.indexOf(word) + 1, add });
    if (add) words.push(add);
    at += n;
  }
  return steps;
}
/** Entpacken nur aus den Nummern und den Start-Einträgen. */
export function lzwUnpack(numbers: readonly number[], start: readonly string[]): string {
  const words = [...start];
  let before = '';
  let text = '';
  for (const k of numbers) {
    // Die Nummer kann genau der Eintrag sein, der gerade erst entsteht
    const word = words[k - 1] ?? before + before[0]!;
    if (before) words.push(before + word[0]!);
    text += word;
    before = word;
  }
  return text;
}
/** Bits je Nummer: Die größte ausgegebene muss hineinpassen. */
export const numberBits = (steps: readonly LzwStep[]): number => fixedLength(Math.max(1, ...steps.map((s) => s.out)) + 1);
