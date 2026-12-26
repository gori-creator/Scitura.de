/**
 * Biologie-Kern: einziger Einstieg für Biologie-Simulationen
 * (`import { … } from '../../../sim-core/bio'`).
 *
 * - `view`: Zeichenumgebung, Karten, Text mit Umbruch, Zoom-Kreis
 * - `colors`: einheitliche Modellfarben (Organellen, Membran, Teilchen, Herkunft der Chromosomen)
 * - `membrane`: Lipiddoppelschicht und Kanalproteine
 * - `organelles`: Zellorganellen als Schnittbilder
 *
 * Weitere Bausteine entstehen mit der ersten Simulation, die sie braucht. Kugeln und
 * Teilchen (`drawSphere`, `ParticleBox`) kommen aus `sim-core/chem`.
 */
export * from './view';
export * from './colors';
export * from './membrane';
export * from './organelles';
