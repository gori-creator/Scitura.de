/**
 * Syntaxdiagramme: derselbe Syntaxbaum wie beim regulären Ausdruck, dazu die
 * EBNF-Schreibweise. Zeichenklassen heißen wie Nichtterminale (Buchstabe,
 * Ziffer) und werden als eigene Regel erklärt.
 */
import { txt, type Lang, type Txt } from './model';
import type { Ast } from './regex';

export type DiagramId = 'name' | 'zahl' | 'schild' | 'uhr';

export interface DiagramDef {
  id: DiagramId;
  title: Txt;
  /** Name der Regel in der EBNF. */
  rule: Txt;
  ast: Ast;
  /** Gültige Beispielwörter. */
  good: string[];
  /** Ungültige Beispielwörter. */
  bad: string[];
  /** Ein Satz, was beschrieben wird. */
  about: Txt;
  picture: string;
}

let next = 0;
const lit = (c: string): Ast => ({ k: 'lit', c, id: next++ });
const cls = (label: Txt, ranges: [string, string][]): Ast => ({ k: 'class', neg: false, ranges, label, src: label.de, id: next++ });
const seq = (...items: Ast[]): Ast => ({ k: 'seq', items });
const alt = (...items: Ast[]): Ast => ({ k: 'alt', items });
const opt = (item: Ast): Ast => ({ k: 'opt', item });
const star = (item: Ast): Ast => ({ k: 'star', item });

const LETTER = txt('Buchstabe', 'Letter');
const DIGIT = txt('Ziffer', 'Digit');
const letter = () => cls(LETTER, [['a', 'z'], ['A', 'Z']]);
const upper = () => cls(txt('Großbuchstabe', 'Capital'), [['A', 'Z']]);
const digit = () => cls(DIGIT, [['0', '9']]);

function build(f: () => Ast): Ast {
  next = 0;
  return f();
}

export const DIAGRAMS: readonly DiagramDef[] = [
  {
    id: 'name',
    title: txt('Bezeichner', 'Identifier'),
    rule: txt('Bezeichner', 'Identifier'),
    ast: build(() => seq(letter(), star(alt(letter(), digit(), lit('_'))))),
    good: ['x', 'summe', 'n2', 'max_wert'],
    bad: ['2n', '_a', 'a b'],
    about: txt('Namen für Variablen: erst ein Buchstabe, dann Buchstaben, Ziffern oder _.', 'Names for variables: a letter first, then letters, digits or _.'),
    picture: 'etiketten',
  },
  {
    id: 'zahl',
    title: txt('Dezimalzahl', 'Decimal number'),
    rule: txt('Zahl', 'Number'),
    ast: build(() => seq(opt(lit('-')), digit(), star(digit()), opt(seq(lit(','), digit(), star(digit()))))),
    good: ['7', '-12', '3,14', '0,5'],
    bad: ['3,', ',5', '1,2,3'],
    about: txt('Ein Minus ist erlaubt, nach dem Komma steht mindestens eine Ziffer.', 'A minus sign is allowed, at least one digit follows the comma.'),
    picture: 'preisschilder',
  },
  {
    id: 'schild',
    title: txt('Kennzeichen (erfunden)', 'Plate (made up)'),
    rule: txt('Kennzeichen', 'Plate'),
    ast: build(() => seq(upper(), opt(upper()), lit('-'), upper(), opt(upper()), digit(), opt(digit()), opt(digit()))),
    good: ['XY-AB12', 'Q-Z7', 'AB-C305'],
    bad: ['XY-12', 'ab-C1', 'XY-AB1234'],
    about: txt('Ein erfundenes Muster: ein bis zwei Buchstaben, Strich, ein bis zwei Buchstaben, ein bis drei Ziffern.', 'A made-up pattern: one or two letters, a dash, one or two letters, one to three digits.'),
    picture: 'schild',
  },
  {
    id: 'uhr',
    title: txt('Uhrzeit', 'Time of day'),
    rule: txt('Uhrzeit', 'Time'),
    ast: build(() =>
      seq(
        alt(seq(opt(alt(lit('0'), lit('1'))), digit()), seq(lit('2'), cls(txt('0 bis 3', '0 to 3'), [['0', '3']]))),
        lit(':'),
        cls(txt('0 bis 5', '0 to 5'), [['0', '5']]),
        digit(),
      ),
    ),
    good: ['8:05', '12:30', '23:59', '07:00'],
    bad: ['24:00', '12:60', '8:5'],
    about: txt('Stunden von 0 bis 23, Minuten von 00 bis 59.', 'Hours from 0 to 23, minutes from 00 to 59.'),
    picture: 'wecker',
  },
];

export const diagramById = (id: string): DiagramDef => DIAGRAMS.find((d) => d.id === id) ?? DIAGRAMS[0]!;

/** Beschriftung eines Feldes. */
export function leafLabel(a: Ast, lang: Lang): string {
  if (a.k === 'lit') return a.c === ' ' ? '␣' : a.c;
  if (a.k === 'any') return lang === 'de' ? 'beliebig' : 'any';
  if (a.k === 'class') return a.label ? a.label[lang] : a.src;
  return '';
}

/** Ist das Feld eine Klasse (Rechteck) oder ein festes Zeichen (rund)? */
export const isClassLeaf = (a: Ast): boolean => a.k === 'class' || a.k === 'any';

const quote = (c: string) => (c === '"' ? '\'"\'' : `"${c}"`);

function ebnfOf(a: Ast, lang: Lang, inSeq = false): string {
  switch (a.k) {
    case 'lit':
      return quote(a.c);
    case 'any':
      return lang === 'de' ? 'Zeichen' : 'Character';
    case 'class':
      if (!a.label) return a.src;
      // Ziffernbereiche wie „0 bis 3“ stehen direkt in der Regel
      return /^\d/.test(a.label[lang]) ? `(${rangeList(a)})` : a.label[lang].replace(/\s+/g, '_');
    case 'empty':
      return '""';
    case 'seq':
      return a.items.map((x) => ebnfOf(x, lang, true)).join(' ');
    case 'alt': {
      const s = a.items.map((x) => ebnfOf(x, lang)).join(' | ');
      return inSeq ? `(${s})` : s;
    }
    case 'opt':
      return `[${ebnfOf(a.item, lang)}]`;
    case 'star':
      return `{${ebnfOf(a.item, lang)}}`;
    case 'plus':
      return `${ebnfOf(a.item, lang, true)} {${ebnfOf(a.item, lang)}}`;
  }
}

function classDefinition(a: Ast & { k: 'class' }, lang: Lang): string {
  const name = a.label![lang].replace(/\s+/g, '_');
  return `${name} = ${rangeList(a)} .`;
}

function rangeList(a: Ast & { k: 'class' }): string {
  return a.ranges.map(([x, y]) => (x === y ? quote(x) : `${quote(x)} | … | ${quote(y)}`)).join(' | ');
}

/** EBNF zum Diagramm: erst die Hauptregel, dann die Zeichenklassen. */
export function ebnf(d: DiagramDef, lang: Lang): string[] {
  const out = [`${d.rule[lang]} = ${ebnfOf(d.ast, lang)} .`];
  const seen = new Set<string>();
  const walk = (a: Ast): void => {
    if (a.k === 'class' && a.label) {
      const line = classDefinition(a, lang);
      if (!seen.has(line)) {
        seen.add(line);
        // Klassen wie „0 bis 3“ erklären sich selbst
        if (!/^\d/.test(a.label[lang])) out.push(line);
      }
    } else if (a.k === 'seq' || a.k === 'alt') a.items.forEach(walk);
    else if (a.k === 'star' || a.k === 'plus' || a.k === 'opt') walk(a.item);
  };
  walk(d.ast);
  return out;
}
