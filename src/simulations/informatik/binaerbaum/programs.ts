/** Programme in der Lehrsprache; Knoten als `k.wert`, `k.links`, `k.rechts`. */
import type { Lang } from './common';
import type { Order } from './tree';

export const SEARCH = `def suche(k, x):
    while k != None:
        if x == k.wert:
            return True
        if x < k.wert:
            k = k.links
        else:
            k = k.rechts
    return False`;

export const INSERT = `def einfuegen(k, x):
    if k == None:
        return Knoten(x)
    if x < k.wert:
        k.links = einfuegen(k.links, x)
    elif x > k.wert:
        k.rechts = einfuegen(k.rechts, x)
    return k`;

const walk = (name: string, lines: readonly string[]) => [`def ${name}(k):`, '    if k != None:', ...lines.map((l) => `        ${l}`)].join('\n');
export const WALK: Readonly<Record<Order, string>> = {
  pre: walk('preorder', ['print(k.wert)', 'preorder(k.links)', 'preorder(k.rechts)']),
  in: walk('inorder', ['inorder(k.links)', 'print(k.wert)', 'inorder(k.rechts)']),
  post: walk('postorder', ['postorder(k.links)', 'postorder(k.rechts)', 'print(k.wert)']),
};
/** Zeile mit der Ausgabe je Reihenfolge. */
export const PRINT_LINE: Readonly<Record<Order, number>> = { pre: 3, in: 4, post: 5 };

/** Funktionen für die Aufgabe „Was liefert das Programm?“. */
export const COUNTERS = {
  hoehe: `def f(k):
    if k == None:
        return 0
    a = f(k.links)
    b = f(k.rechts)
    if a > b:
        return a + 1
    return b + 1`,
  anzahl: `def f(k):
    if k == None:
        return 0
    return 1 + f(k.links) + f(k.rechts)`,
  blaetter: `def f(k):
    if k == None:
        return 0
    if k.links == None and k.rechts == None:
        return 1
    return f(k.links) + f(k.rechts)`,
} as const;
export type Counter = keyof typeof COUNTERS;

const EN: readonly (readonly [RegExp, string])[] = [
  [/\bsuche\b/g, 'search'],
  [/\beinfuegen\b/g, 'insert'],
  [/\bKnoten\b/g, 'Node'],
  [/\.wert\b/g, '.value'],
  [/\.links\b/g, '.left'],
  [/\.rechts\b/g, '.right'],
];
/** Programm mit englischen Namen in der englischen Fassung. */
export const codeIn = (code: string, lang: Lang): string => (lang === 'de' ? code : EN.reduce((s, [a, b]) => s.replace(a, b), code));
