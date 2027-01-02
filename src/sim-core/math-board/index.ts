/**
 * Tafel-Kern: Bausteine für Mathematik-Simulationen mit mehreren Ansichten aus
 * Text, Formeln, Tabelle, Diagramm und Übungsaufgaben
 * (`import { … } from '../../../sim-core/math-board'`).
 *
 * - `common`: Zeichenumgebung `View`, Text mit Formeln, Karten, Legende, Meldung, Aufteilung
 * - `formula`: Formelsatz zwischen Dollarzeichen im Text
 * - `table`: Wertetabelle mit hervorgehobener Zeile
 * - `chart`: Diagramm mit Punkten, Linien, Flächen, Säulen, auch logarithmisch
 * - `quiz`: Übungsansicht
 */
export * from './common';
export * from './formula';
export * from './table';
export * from './chart';
export * from './quiz';
