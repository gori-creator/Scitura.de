/** Programme der Ansichten in der Lehrsprache. */
import type { SearchKind } from './graph';

/** Suche: Breite und Tiefe unterscheiden sich nur in zwei Zeilen. */
export const searchCode = (kind: SearchKind): string =>
  [
    'offen = [start]',
    'while len(offen) > 0:',
    kind === 'breite' ? '    k = offen[0]' : '    k = offen[-1]',
    '    neu = naechster(k)',
    '    if neu == -1:',
    kind === 'breite' ? '        offen.pop(0)' : '        offen.pop()',
    '    else:',
    '        gefunden[neu] = True',
    '        offen.append(neu)',
  ].join('\n');
/** Zeilen zum Hervorheben. */
export const SEARCH_LINE = { take: 3, done: 6, find: 9 } as const;
/** Ergänzt Daten und Hilfsfunktion, damit das gezeigte Programm wirklich läuft (Test). */
export function searchProgram(kind: SearchKind, lists: readonly (readonly number[])[], start: number): string {
  return [
    `nachbarn = [${lists.map((l) => `[${l.join(', ')}]`).join(', ')}]`,
    `start = ${start}`,
    `gefunden = [${lists.map((_, i) => (i === start ? 'True' : 'False')).join(', ')}]`,
    'def naechster(k):',
    '    for x in nachbarn[k]:',
    '        if not gefunden[x]:',
    '            return x',
    '    return -1',
    'print(start)',
    searchCode(kind),
    '        print(neu)',
  ].join('\n');
}
/** Auswertungen der Adjazenzmatrix M für die Übungsaufgaben. */
export const MATRIX_CODE = {
  summe: 's = 0\nfor i in range(5):\n    for j in range(5):\n        s = s + M[i][j]\nprint(s)',
  kanten: 's = 0\nfor i in range(5):\n    for j in range(i):\n        s = s + M[i][j]\nprint(s)',
  grad: 's = 0\nfor j in range(5):\n    s = s + M[2][j]\nprint(s)',
} as const;
export type MatrixCode = keyof typeof MATRIX_CODE;

const EN: readonly [RegExp, string][] = [
  [/\boffen\b/g, 'todo'],
  [/\bneu\b/g, 'new'],
  [/\bnaechster\b/g, 'next_free'],
  [/\bgefunden\b/g, 'found'],
  [/\bnachbarn\b/g, 'neighbours'],
];
/** Programm mit Namen in der Sprache der Seite. */
export const codeIn = (code: string, lang: 'de' | 'en'): string => (lang === 'de' ? code : EN.reduce((s, [a, b]) => s.replace(a, b), code));
