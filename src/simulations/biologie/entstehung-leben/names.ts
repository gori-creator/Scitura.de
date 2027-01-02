/** Namen und feste Texte in beiden Sprachen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Card, EventId, Feature, Gas, Organelle, Place } from './model';

export const GAS: Record<Gas, BiText> = { ur: L('Millers Gemisch', 'Miller’s mixture'), neutral: L('CO₂ und N₂', 'CO₂ and N₂'), luft: L('mit Sauerstoff', 'with oxygen') };
export const GAS_LIST: Record<Gas, BiText> = {
  ur: L('Methan, Ammoniak, Wasserstoff, Wasserdampf', 'methane, ammonia, hydrogen, water vapour'),
  neutral: L('Kohlenstoffdioxid, Stickstoff, Wasserdampf', 'carbon dioxide, nitrogen, water vapour'),
  luft: L('heutige Luft mit Sauerstoff, Wasserdampf', 'today’s air with oxygen, water vapour'),
};
export const AMINO: readonly BiText[] = [L('Glycin', 'glycine'), L('α-Alanin', 'α-alanine'), L('β-Alanin', 'β-alanine'), L('Asparaginsäure', 'aspartic acid'), L('α-Aminobuttersäure', 'α-aminobutyric acid')];

export const PLACE: Record<Place, BiText> = { teich: L('Warmer Teich', 'Warm pond'), tiefsee: L('Tiefsee', 'Deep sea'), meteorit: L('Meteorit', 'Meteorite') };
export const PLACE_TEXT: Record<Place, BiText> = {
  teich: L('Vermutung: Flache Tümpel trocknen aus und füllen sich wieder. Dabei werden Stoffe angereichert.', 'Hypothesis: shallow pools dry out and fill again. This concentrates substances.'),
  tiefsee: L('Vermutung: An warmen, alkalischen Quellen liefern Gesteinsporen Energie und kleine Räume. Das Foto zeigt einen viel heißeren Schwarzen Raucher.', 'Hypothesis: at warm alkaline vents, rock pores provide energy and small spaces. The photo shows a much hotter black smoker.'),
  meteorit: L('Gesichert: In Meteoriten stecken Aminosäuren. Vermutung: Ein Teil der Bausteine kam so auf die Erde.', 'Established: meteorites contain amino acids. Hypothesis: some building blocks reached Earth this way.'),
};
export const CARD: Record<Card, BiText> = { 1: L('Bausteine', 'Building blocks'), 2: L('Ketten', 'Chains'), 3: L('Bläschen', 'Vesicles'), 4: L('Vererbung', 'Heredity') };
export const CARD_TEXT: Record<Card, { shown: BiText; open: BiText }> = {
  1: {
    shown: L('Aminosäuren und andere kleine Moleküle entstehen im Versuch aus einfachen Stoffen.', 'Amino acids and other small molecules form in experiments from simple substances.'),
    open: L('Offen: Wie war die frühe Luft zusammengesetzt, und wo war genug davon?', 'Open: what was the early air made of, and where was there enough of it?'),
  },
  2: {
    shown: L('Kurze Ketten bilden sich zum Beispiel an Tonmineralen oder beim Eintrocknen.', 'Short chains form, for example on clay minerals or during drying.'),
    open: L('Offen: Wie entstanden lange Ketten mit sinnvoller Reihenfolge?', 'Open: how did long chains with a useful sequence arise?'),
  },
  3: {
    shown: L('Fettsäuren lagern sich in Wasser von selbst zu Bläschen mit Doppelschicht zusammen.', 'In water, fatty acids assemble by themselves into vesicles with a double layer.'),
    open: L('Offen: Wie bekamen Bläschen einen Stoffwechsel und teilten sich geregelt?', 'Open: how did vesicles gain a metabolism and divide in a controlled way?'),
  },
  4: {
    shown: L('Bisher kopieren RNA-Moleküle im Labor nur Teile oder kurze Stücke.', 'So far RNA molecules in the lab copy only parts or short pieces.'),
    open: L('Offen: Wie begann ein System, das sich selbst kopiert und vererbt? (RNA-Welt ist eine Hypothese.)', 'Open: how did a system arise that copies itself and passes on traits? (The RNA world is a hypothesis.)'),
  },
};

export const ORG: Record<Organelle, BiText> = { mito: L('Mitochondrium', 'Mitochondrion'), plastid: L('Plastid', 'Plastid') };
export const ANCESTOR: Record<Organelle, BiText> = { mito: L('Alphaproteobakterium', 'alphaproteobacterium'), plastid: L('Cyanobakterium', 'cyanobacterium') };

export const FEATURE: Record<Feature, BiText> = {
  dna: L('Form der DNA', 'Shape of DNA'),
  rib: L('Ribosomen', 'Ribosomes'),
  teil: L('Vermehrung', 'Reproduction'),
  huelle: L('Hülle', 'Envelope'),
  folge: L('Basenfolge', 'Base sequence'),
  prot: L('Proteine', 'Proteins'),
};

export const EVENT: Record<EventId, BiText> = {
  strom: L('Älteste Stromatolithen', 'Oldest stromatolites'),
  o2: L('Sauerstoff steigt stark an', 'Oxygen rises strongly'),
  mehr: L('Vielzeller mit Zellkern', 'Multicellular eukaryotes'),
  tier: L('Tiere mit Schalen', 'Animals with shells'),
  mensch: L('Homo sapiens', 'Homo sapiens'),
};
export const AGE_TEXT: Record<EventId, BiText> = {
  strom: L('vor rund 3,5 Milliarden Jahren', 'about 3.5 billion years ago'),
  o2: L('vor etwa 2,4 Milliarden Jahren', 'about 2.4 billion years ago'),
  mehr: L('Fund: 1,63 Milliarden Jahre alt', 'fossil: 1.63 billion years old'),
  tier: L('vor rund 540 Millionen Jahren', 'about 540 million years ago'),
  mensch: L('vor rund 300 000 Jahren', 'about 300,000 years ago'),
};
export const EVENT_TEXT: Record<EventId, BiText> = {
  strom: L('Gut belegt ab rund 3,5 Milliarden Jahren. Ältere Spuren (3,7) sind umstritten.', 'Well supported from about 3.5 billion years. Older traces (3.7) are disputed.'),
  o2: L('Gut belegt. Der Sauerstoff stammt aus der Fotosynthese von Cyanobakterien.', 'Well supported. The oxygen came from photosynthesis by cyanobacteria.'),
  mehr: L('Ein früher Fund. Wann die ersten Zellen mit Kern entstanden, ist unsicher.', 'An early fossil. When the first cells with a nucleus arose is uncertain.'),
  tier: L('Gut belegt: Ab dieser Zeit finden sich viele Fossilien.', 'Well supported: from this time on there are many fossils.'),
  mensch: L('Gut belegt durch Fossilfunde. Im Bild der Erde ein winziger Rest.', 'Well supported by fossils. Only a tiny remainder of Earth’s history.'),
};
export const EVENT_PIC: Record<EventId, string> = { strom: 'stromatolithen', o2: 'cyanobakterien', mehr: 'gesteinsschichten', tier: 'gesteinsschichten', mensch: 'gesteinsschichten' };
export const EVENT_CAPTION: Record<EventId, BiText> = {
  strom: L('Foto: heutige Stromatolithen', 'Photo: present-day stromatolites'),
  o2: L('Foto: heutige Cyanobakterien', 'Photo: present-day cyanobacteria'),
  mehr: L('Foto: Gesteinsschichten heute', 'Photo: rock layers today'),
  tier: L('Foto: Gesteinsschichten heute', 'Photo: rock layers today'),
  mensch: L('Foto: Gesteinsschichten heute', 'Photo: rock layers today'),
};
