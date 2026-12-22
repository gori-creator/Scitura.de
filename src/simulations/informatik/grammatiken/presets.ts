import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'anbn', label: L('Ableiten: aaabbb', 'Derive: aaabbb'), values: val({ mode: 'ableiten', gr: 'anbn', z: '', d: '' }) },
  { id: 'brackets', label: L('Klammern ableiten: (()())', 'Derive brackets: (()())'), values: val({ mode: 'ableiten', gr: 'klammern', z: '', d: '' }) },
  { id: 'dead-end', label: L('Sackgasse: falsche Regel', 'Dead end: wrong rule'), values: val({ mode: 'ableiten', gr: 'anbn', z: '', d: '0011' }) },
  { id: 'sentence', label: L('Satzbau mit Regeln', 'Sentences from rules'), values: val({ mode: 'ableiten', gr: 'satz', z: '', d: '' }) },
  { id: 'abc', label: L('aⁿbⁿcⁿ: mehrere Zeichen links', 'aⁿbⁿcⁿ: several symbols on the left'), values: val({ mode: 'ableiten', gr: 'abc', z: '', d: '' }) },
  { id: 'tree', label: L('Baum wächst: a+a*a', 'Growing tree: a+a*a'), values: val({ mode: 'baum', tv: 'wachsen', gr: 'term', z: '', d: '' }) },
  { id: 'ambiguous', label: L('Mehrdeutig: a+a*a', 'Ambiguous: a+a*a'), values: val({ mode: 'baum', tv: 'zwei', ex: 'a+a*a', va: 2 }) },
  { id: 'identifier', label: L('Syntaxdiagramm: Bezeichner', 'Syntax diagram: identifier'), values: val({ mode: 'diagramm', dg: 'name', w: 'max_wert', k: 0 }) },
  { id: 'number', label: L('Syntaxdiagramm: Dezimalzahl mit Fehler', 'Syntax diagram: decimal number with a mistake'), values: val({ mode: 'diagramm', dg: 'zahl', w: '3,', k: 2 }) },
  { id: 'plate', label: L('Syntaxdiagramm: Kennzeichen', 'Syntax diagram: plate'), values: val({ mode: 'diagramm', dg: 'schild', w: 'XY-AB12', k: 0 }) },
  { id: 'automaton', label: L('Grammatik und Automat: endet auf ab', 'Grammar and automaton: ends with ab'), values: val({ mode: 'regulaer', rg: 'endet-ab', w: 'baab', k: 0 }) },
  { id: 'regex', label: L('Regulärer Ausdruck: (a|b)*abb', 'Regular expression: (a|b)*abb'), values: val({ mode: 'regex', rx: '(a|b)*abb', w: 'aabb', k: 0, zl: 'none' }) },
  { id: 'regex-anbn', label: L('Reicht a*b* für aⁿbⁿ?', 'Is a*b* enough for aⁿbⁿ?'), values: val({ mode: 'regex', rx: 'a*b*', w: 'aab', k: 3, zl: 'anbn' }) },
  { id: 'chomsky', label: L('Chomsky: Grammatik Typ 2, Sprache Typ 3', 'Chomsky: grammar type 2, language type 3'), values: val({ mode: 'chomsky', cl: 'astarbstar', gv: 2, w: 'aabbb' }) },
  { id: 'hierarchy', label: L('Chomsky: aⁿbⁿcⁿ', 'Chomsky: aⁿbⁿcⁿ'), values: val({ mode: 'chomsky', cl: 'anbncn', gv: 1, w: 'aabbcc' }) },
  { id: 'own', label: L('Eigene Grammatik: Wörter mit mehr a als b', 'Own grammar: more a than b'), values: val({ mode: 'ableiten', gr: 'eigen', eg: 'S>aS|aSb|a', z: 'aaab', d: '' }) },
  { id: 'quiz', label: L('Üben: 15 Aufgabenarten', 'Practice: 15 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
