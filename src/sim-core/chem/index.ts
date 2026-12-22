/**
 * Chemie-Kern: einziger Einstieg für Chemie-Simulationen
 * (`import { … } from '../../../sim-core/chem'`).
 *
 * Aufteilung (docs/agenten/AUFTRAG-CHEMIE-KERN.md):
 * - Daten und Rechnen (Elemente, Formeln, Tabellen, pH, Gleichgewicht, Kinetik,
 *   Elektrochemie, Energetik): Leitung, Dateien direkt in diesem Ordner.
 * - Zeichnen: zweite Sitzung, nur in `draw/`.
 */
export * from './calc';
export * from './constants';
export * from './data';
export * from './elements';
export * from './formula';
export * from './draw';
export * from './reaction';
