/** Texte für Bildschirmleser und Ansagen; Texte im Bild stehen bei den Ansichten. */
import { bioStrings } from '../../../sim-core/bio';

export const STRINGS = bioStrings({
  canvas: ['Artenvielfalt und Naturschutz', 'Biodiversity and conservation'],
  canvas_zaehlen: ['Fläche mit Pflanzen und Tieren in 16 Feldern, daneben die Funde und eine Kurve: Arten über der Zahl der untersuchten Felder', 'Area with plants and animals in 16 squares, next to it the finds and a curve: species against the number of squares examined'],
  canvas_vielfalt: ['Wiese mit 40 Tieren, daneben Balken je Art, Artenzahl, Gleichmäßigkeit und Vielfaltsindex', 'Meadow with 40 animals, next to it a bar per species, number of species, evenness and diversity index'],
  canvas_flaeche: ['Waldrest zwischen Feldern, daneben die Kurve: Arten über der übrigen Fläche', 'Remaining forest between fields, next to it the curve: species against the area left'],
  canvas_netz: ['Fünf Teiche mit Fröschen, durch Straßen getrennt, mit möglichen Verbindungen; daneben die besetzten Teiche Jahr für Jahr', 'Five ponds with frogs separated by roads, with possible links; next to it the occupied ponds year by year'],
  canvas_neu: ['Fünf eingeführte Arten zur Auswahl und vier Stufen von eingeführt bis invasiv', 'Five introduced species to choose from and four stages from introduced to invasive'],
  canvas_plan: ['Feldlandschaft mit Maßnahmen für den Naturschutz und den Tieren, die dadurch einen Lebensraum finden', 'Farmland with conservation measures and the animals that find a habitat because of them'],
  canvas_ueben: ['Übungsaufgabe zur Artenvielfalt', 'Practice task on biodiversity'],
  sayEnd: ['Nach 40 Jahren sind {n} von 5 Teichen besetzt.', 'After 40 years {n} of 5 ponds are occupied.'],
});
