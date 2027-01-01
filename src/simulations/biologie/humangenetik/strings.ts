/** Texte für Bildschirmleser und Ansagen; Texte im Bild stehen bei den Ansichten. */
import { bioStrings } from '../../../sim-core/bio';

export const STRINGS = bioStrings({
  canvas: ['Stammbäume beim Menschen', 'Human pedigrees'],
  canvas_lesen: ['Stammbaum mit zwölf Personen in drei Generationen, daneben Angaben zur angetippten Person', 'Pedigree with twelve people in three generations, next to it details of the tapped person'],
  canvas_erbgang: ['Stammbaum, daneben vier Erbgänge zum Entscheiden: möglich oder ausgeschlossen', 'Pedigree, next to it four modes of inheritance to decide on: possible or ruled out'],
  canvas_genotypen: ['Stammbaum mit den Genotypen unter den Personen, daneben die Begründung zur gewählten Person', 'Pedigree with genotypes below the people, next to it the reasoning for the selected person'],
  canvas_kreuz: ['Kreuzungsschema mit Chromosomen, daneben die Anteile bei Söhnen und Töchtern', 'Punnett square with chromosomes, next to it the shares among sons and daughters'],
  canvas_sehen: ['Farbtafel aus Punkten und eine Walderdbeere, daneben drei Sehweisen zur Auswahl', 'Plate of coloured dots and a wild strawberry, next to it three types of vision to choose from'],
  canvas_karyo: ['Karyogramm einer Körperzelle, daneben sechs Befunde zur Auswahl', 'Karyogram of a body cell, next to it six results to choose from'],
  canvas_haeufig: ['Kurven für Überträger und Menschen mit Merkmal über der Häufigkeit des Allels, daneben ein Punktfeld', 'Curves for carriers and people with the trait over allele frequency, next to it a field of dots'],
  canvas_beratung: ['Ein Paar mit Vorgeschichte und Gentests, daneben die Wahrscheinlichkeiten', 'A couple with family history and genetic tests, next to it the probabilities'],
  canvas_ueben: ['Übungsaufgabe zu Stammbäumen beim Menschen', 'Practice task on human pedigrees'],
  sayRight: ['Stimmt.', 'Correct.'],
  sayWrong: ['Noch nicht.', 'Not yet.'],
  ofFour: ['# von 4', '# of 4'],
  ofTwelve: ['# von 12', '# of 12'],
});
