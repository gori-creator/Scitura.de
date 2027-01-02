/** Texte für Bildschirmleser; Texte im Bild stehen bei den Ansichten. */
import { bioStrings } from '../../../sim-core/bio';

export const STRINGS = bioStrings({
  canvas: ['Stammbäume beim Menschen', 'Human pedigrees'],
  canvas_lesen: ['Stammbaum über drei Generationen, daneben Angaben zur gewählten Person', 'Pedigree over three generations, next to it data on the chosen person'],
  canvas_erbgang: ['Stammbaum mit Genotypen oder Widerspruchsstelle, daneben vier Erbgänge zur Auswahl', 'Pedigree with genotypes or the place of contradiction, next to it four kinds of inheritance to choose from'],
  canvas_kinder: ['Kombinationsquadrat, ausgeloste Familien und Balken für die Zahl betroffener Kinder', 'Punnett square, randomly drawn families and bars for the number of affected children'],
  canvas_xchrom: ['Chromosomen X und Y der Eltern und vier mögliche Kinder', 'X and Y chromosomes of the parents and four possible children'],
  canvas_karyo: ['Chromosomen einer Zelle, ungeordnet oder nach Größe geordnet, daneben Befund', 'Chromosomes of one cell, unsorted or sorted by size, next to it the finding'],
  canvas_alter: ['Tausend Punkte für tausend Geburten und Kurve der Häufigkeit nach Alter', 'A thousand dots for a thousand births and a curve of the frequency by age'],
  canvas_ueben: ['Übungsaufgabe zu Stammbäumen', 'Practice task on pedigrees'],
});
