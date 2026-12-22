/** Programme in der Lehrsprache. 999 steht für „noch unbekannt“ (∞). */

/** Weg über die Vorgänger rückwärts ablesen. */
export const BACK = ['k = ziel', 'weg = [k]', 'while k != start:', '    k = vorgaenger[k]', '    weg.append(k)', 'print(weg)'].join('\n');
/** Der ganze Algorithmus; `nachbarn[k]` enthält Paare [Nachbar, Gewicht]. */
export const DIJKSTRA = [
  'def kleinster():',
  '    k = -1',
  '    for i in range(n):',
  '        if not fertig[i] and abstand[i] < 999:',
  '            if k == -1 or abstand[i] < abstand[k]:',
  '                k = i',
  '    return k',
  '',
  'abstand[start] = 0',
  'k = kleinster()',
  'while k != -1:',
  '    fertig[k] = True',
  '    for paar in nachbarn[k]:',
  '        x = paar[0]',
  '        neu = abstand[k] + paar[1]',
  '        if not fertig[x] and neu < abstand[x]:',
  '            abstand[x] = neu',
  '            vorgaenger[x] = k',
  '    k = kleinster()',
].join('\n');
/** Ergänzt die Daten, damit das Programm läuft (Test, Lernmaterial). */
export function fullProgram(lists: readonly (readonly (readonly [number, number])[])[], start: number): string {
  return [
    `nachbarn = [${lists.map((l) => `[${l.map(([x, w]) => `[${x}, ${w}]`).join(', ')}]`).join(', ')}]`,
    `n = ${lists.length}`,
    `start = ${start}`,
    `abstand = [${lists.map(() => '999').join(', ')}]`,
    `vorgaenger = [${lists.map(() => '-1').join(', ')}]`,
    `fertig = [${lists.map(() => 'False').join(', ')}]`,
    '',
    DIJKSTRA,
    'print(abstand)',
    'print(vorgaenger)',
  ].join('\n');
}
const EN: readonly [RegExp, string][] = [
  [/\bkleinster\b/g, 'nearest'],
  [/\babstand\b/g, 'dist'],
  [/\bvorgaenger\b/g, 'prev'],
  [/\bfertig\b/g, 'done'],
  [/\bnachbarn\b/g, 'neighbours'],
  [/\bpaar\b/g, 'pair'],
  [/\bneu\b/g, 'new'],
  [/\bziel\b/g, 'goal'],
  [/\bweg\b/g, 'path'],
];
export const codeIn = (code: string, lang: 'de' | 'en'): string => (lang === 'de' ? code : EN.reduce((s, [a, b]) => s.replace(a, b), code));
