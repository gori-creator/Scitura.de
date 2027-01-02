/** Texte für Bildschirmleser; Texte im Bild stehen bei den Ansichten. */
import { bioStrings } from '../../../sim-core/bio';

export const STRINGS = bioStrings({
  canvas: ['Krebs: wenn die Zellteilung entgleist', 'Cancer: when cell division goes wrong'],
  canvas_zyklus: ['Ring des Zellzyklus mit Kontrollpunkten, in der Mitte eine Zelle; daneben, was bei einem DNA-Schaden geschieht', 'Ring of the cell cycle with checkpoints and a cell in the middle; next to it what happens after DNA damage'],
  canvas_gene: ['Zelle mit Gaspedal-Gen und Bremsen-Gen, daneben Teilung und Zelltod als Balken', 'Cell with an accelerator gene and a brake gene, next to it bars for division and cell death'],
  canvas_schritte: ['Schnitt durch ein Deckgewebe mit Basalmembran und Blutgefäß, je nach Zahl der Veränderungen', 'Section through a covering tissue with basement membrane and blood vessel, depending on the number of changes'],
  canvas_alter: ['Diagramm des Anteils mit allen Veränderungen über das Alter, daneben hundert Modell-Zellfamilien', 'Chart of the share with all changes against age, next to it one hundred model cell families'],
  canvas_therapie: ['Bild zur gewählten Behandlung, daneben Wirkweise und Nebenwirkungen', 'Picture of the chosen treatment, next to it how it works and its side effects'],
  canvas_ueben: ['Übungsaufgabe zu Zellteilung und Krebs', 'Practice task on cell division and cancer'],
});
