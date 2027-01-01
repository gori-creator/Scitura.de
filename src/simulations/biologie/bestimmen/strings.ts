/** Texte für Bildschirmleser und Ansagen; Texte im Bild stehen bei den Ansichten. */
import { bioStrings } from '../../../sim-core/bio';

export const STRINGS = bioStrings({
  canvas: ['Bestimmen und Ordnen', 'Identifying and classifying'],
  canvas_schluessel: ['Bild eines Fundes mit Ja-Nein-Frage, daneben der nummerierte Bestimmungsschlüssel', 'Picture of a find with a yes-no question, next to it the numbered identification key'],
  canvas_bauen: ['Gruppe von Lebewesen, Merkmale zum Teilen und der entstehende Baum', 'Group of living things, features for splitting and the growing tree'],
  canvas_blaetter: ['Acht Blätter heimischer Bäume, eines groß mit seinen Merkmalen', 'Eight leaves of native trees, one of them large with its features'],
  canvas_ordnen: ['Zwölf Tiere in Gruppen nach dem gewählten Merkmal', 'Twelve animals in groups by the chosen feature'],
  canvas_stufen: ['Zwei Lebewesen mit ihren Gruppen vom Reich bis zur Art, gemeinsame Stufen sind verbunden', 'Two living things with their groups from kingdom to species, shared levels are joined'],
  canvas_ueben: ['Übungsaufgabe zum Bestimmen und Ordnen', 'Practice task on identifying and classifying'],
  sayRight: ['Stimmt. Alle Antworten passen zum Bild.', 'Correct. All answers match the picture.'],
  sayWrong: ['Das passt nicht zum Bild.', 'This does not match the picture.'],
});
