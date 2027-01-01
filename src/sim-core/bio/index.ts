/**
 * Biologie-Kern: einziger Einstieg für Biologie-Simulationen
 * (`import { … } from '../../../sim-core/bio'`).
 *
 * - `view`: Zeichenumgebung, Karten, Text mit Umbruch, Zoom-Kreis
 * - `panel`: Aufteilung in Karten, Diagramm mit ziehbarem Punkt, Legende, verdeckte Flächen
 * - `colors`: einheitliche Modellfarben (Organellen, Membran, Teilchen, Herkunft der Chromosomen)
 * - `membrane`: Lipiddoppelschicht und Kanalproteine
 * - `signals`: Ionen, Ionenströme, Na⁺- und K⁺-Kanäle, Regler im Bild
 * - `organelles`: Zellorganellen als Schnittbilder
 * - `genetic-code`: Basenpaarung, Transkription, Translation, genetischer Code
 * - `genetic-draw`: Chromosomen (auch mit Crossing-over) und Nukleotide
 * - `pedigree`: Familienstammbaum (Zeichen, Linien, Anordnung)
 * - `parts`: Fotos und Schilder, Karten nebeneinander, Balken mit Wert
 * - `tasks`, `stage`: Übungsaufgaben und fertige Bühne (Tippen, Ziehen, Übungsansicht)
 *
 * Weitere Bausteine entstehen mit der ersten Simulation, die sie braucht. Kugeln und
 * Teilchen (`drawSphere`, `ParticleBox`) kommen aus `sim-core/chem`.
 */
export * from './view';
export * from './panel';
export * from './colors';
export * from './membrane';
export * from './signals';
export * from './organelles';
export * from './genetic-code';
export * from './genetic-draw';
export * from './pedigree';
export * from './parts';
export * from './tasks';
export * from './stage';
