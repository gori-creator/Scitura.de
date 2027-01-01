/**
 * Mathe-Kern: gemeinsame Bausteine der Mathematik-Simulationen
 * (`import { … } from '../../../sim-core/math'`).
 *
 * - `formula`: Formeln auf der Zeichenfläche in Kurzschrift (Brüche, Wurzeln, Indizes, Matrizen)
 * - `cards`: Aufteilung Zeichnung/Karten und Karten mit Textzeilen
 * - `notation`: Formeln im Fließtext zusammenhalten
 * - `terms`: Zahlen und Summen in üblicher Schreibweise („x² − 4x + 4“)
 * - `rich`: Hochzahlen im Text, auch verschachtelt und als HTML
 * - `fraction-text`: gestapelte Brüche im Fließtext
 *
 * Ganze Ansichten (Koordinatenpapier, Karten, Beschriftungen) stehen in `sim-core/math-view`.
 */
export * from './formula';
export * from './cards';
export * from './notation';
export * from './terms';
export * from './rich';
export * from './fraction-text';
