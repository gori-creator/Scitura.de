/** Texte für Bildschirmleser und Ansagen; Texte im Bild stehen bei den Ansichten. */
import { bioStrings } from '../../../sim-core/bio';

export const STRINGS = bioStrings({
  canvas: ['Die fünf Wirbeltierklassen', 'The five classes of vertebrates'],
  canvas_klassen: ['Ein Tier mit Steckbrief und fünf Klassen zur Auswahl, daneben alle zwölf Tiere', 'An animal with a profile and five classes to choose from, next to it all twelve animals'],
  canvas_haut: ['Ein Tier der gewählten Klasse, daneben seine Haut stark vergrößert', 'An animal of the chosen class, next to it its skin strongly magnified'],
  canvas_atmung: ['Ein Tier der gewählten Klasse, daneben ein Schema seiner Atmungsorgane mit Sauerstoff', 'An animal of the chosen class, next to it a diagram of its breathing organs with oxygen'],
  canvas_waerme: ['Ein Tier mit Thermometer, daneben die Körpertemperatur in Abhängigkeit von der Außentemperatur', 'An animal with a thermometer, next to it body temperature depending on outside temperature'],
  canvas_junge: ['Gelege oder Junge der gewählten Klasse, daneben ein Punkt je Ei', 'Clutch or young of the chosen class, next to it one dot per egg'],
  canvas_frosch: ['Entwicklung vom Laich zum Frosch im Teich, daneben Balken für Kiemen, Beine, Lunge und Schwanz', 'Development from spawn to frog in the pond, next to it bars for gills, legs, lungs and tail'],
  canvas_ueben: ['Übungsaufgabe zu den Wirbeltieren', 'Practice task on vertebrates'],
  ofTwelve: ['# von 12', '# of 12'],
  sayRight: ['Stimmt.', 'Correct.'],
  sayWrong: ['Noch nicht.', 'Not yet.'],
});
