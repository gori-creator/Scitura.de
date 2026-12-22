/** Programme in der Lehrsprache; die Tests führen sie im Interpreter aus. */
import type { Lang } from './common';
import type { Item } from './pack';
import type { Matrix } from './tour';

/** Nearest Neighbour: `D` ist die Tabelle der Entfernungen, `d` die Zeile der aktuellen Stadt. */
export const NEAREST = `weg = [start]
while len(weg) < n:
    d = D[weg[-1]]
    beste = -1
    for k in range(n):
        if k not in weg:
            if beste == -1 or d[k] < d[beste]:
                beste = k
    weg.append(beste)
print(weg)`;
/** Greedy für den Rucksack: `folge` ist die Reihenfolge nach der Regel. */
export const PACK = `frei = platz
rucksack = []
for i in folge:
    if gewicht[i] <= frei:
        rucksack.append(i)
        frei = frei - gewicht[i]
print(rucksack)`;

const WORDS: readonly (readonly [RegExp, string])[] = [
  [/\bweg\b/g, 'path'],
  [/\bbeste\b/g, 'best'],
  [/\bfrei\b/g, 'free'],
  [/\bplatz\b/g, 'room'],
  [/\brucksack\b/g, 'bag'],
  [/\bfolge\b/g, 'order'],
  [/\bgewicht\b/g, 'weight'],
];
export const codeIn = (source: string, lang: Lang): string => (lang === 'de' ? source : WORDS.reduce((s, [de, en]) => s.replace(de, en), source));

export const nearestProgram = (m: Matrix, start: number): string => `D = [${m.map((r) => `[${r.join(', ')}]`).join(',\n     ')}]
n = ${m.length}
start = ${start}
${NEAREST}`;
export const packProgram = (items: readonly Item[], cap: number, order: readonly number[]): string => `gewicht = [${items.map((i) => i.w).join(', ')}]
folge = [${order.join(', ')}]
platz = ${cap}
${PACK}`;
