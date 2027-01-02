/** Namen und Texte „Stickstoffkreislauf“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Crop, Place, Source } from './model';

export const PLACE: Record<Place, { name: BiText; form: BiText }> = {
  luft: { name: L('Luft', 'Air'), form: L('N₂, fest gebundenes Gas', 'N₂, a tightly bound gas') },
  ammonium: { name: L('Ammonium', 'Ammonium'), form: L('NH₄⁺ im Boden', 'NH₄⁺ in the soil') },
  nitrat: { name: L('Nitrat', 'Nitrate'), form: L('NO₃⁻ im Bodenwasser', 'NO₃⁻ in the soil water') },
  pflanze: { name: L('Pflanze', 'Plant'), form: L('in Eiweiß und DNA', 'in protein and DNA') },
  tier: { name: L('Tier', 'Animal'), form: L('in Eiweiß und DNA', 'in protein and DNA') },
  reste: { name: L('Reste', 'Remains'), form: L('in Mist, Laub, toten Tieren', 'in dung, leaves, dead animals') },
  wasser: { name: L('Gewässer', 'Water'), form: L('NO₃⁻ im Wasser', 'NO₃⁻ in the water') },
};
export interface WayText {
  name: BiText;
  short: BiText;
  why: BiText;
}
const w = (de: string, en: string, sde: string, sen: string, wde: string, wen: string): WayText => ({ name: L(de, en), short: L(sde, sen), why: L(wde, wen) });
export const WAY: Record<string, WayText> = {
  a: w('Bakterien binden ihn', 'Bacteria bind it', 'Stickstoff-Fixierung', 'nitrogen fixation', 'Nur einige Bakterien können den Stickstoff der Luft in Ammonium umwandeln. Das kostet viel Energie.', 'Only some bacteria can turn nitrogen from the air into ammonium. This takes much energy.'),
  b: w('Ein Blitz schlägt ein', 'Lightning strikes', 'Blitz', 'lightning', 'In der Hitze des Blitzes reagiert Stickstoff mit Sauerstoff. Der Regen bringt Nitrat in den Boden.', 'In the heat of lightning nitrogen reacts with oxygen. Rain brings nitrate into the soil.'),
  c: w('Bakterien mit Sauerstoff', 'Bacteria with oxygen', 'Nitrifikation', 'nitrification', 'Zwei Gruppen von Bakterien machen aus Ammonium erst Nitrit, dann Nitrat. Sie brauchen Sauerstoff.', 'Two groups of bacteria turn ammonium first into nitrite, then into nitrate. They need oxygen.'),
  d: w('Eine Wurzel nimmt es auf', 'A root takes it up', 'Aufnahme', 'uptake', 'Die Pflanze baut daraus Eiweiße, DNA und Chlorophyll.', 'The plant builds proteins, DNA and chlorophyll from it.'),
  e: w('Eine Wurzel nimmt es auf', 'A root takes it up', 'Aufnahme', 'uptake', 'Nitrat löst sich gut in Wasser und kommt so leicht an die Wurzeln.', 'Nitrate dissolves well in water and so easily reaches the roots.'),
  f: w('Bakterien ohne Sauerstoff', 'Bacteria without oxygen', 'Denitrifikation', 'denitrification', 'In nassem Boden nutzen Bakterien Nitrat statt Sauerstoff. Stickstoff wird wieder Gas, dabei kann Lachgas entstehen.', 'In wet soil bacteria use nitrate instead of oxygen. Nitrogen turns back into gas, and nitrous oxide can form.'),
  g: w('Regen spült es aus', 'Rain washes it out', 'Auswaschung', 'leaching', 'Der Boden hält Nitrat kaum fest. Es gelangt ins Grundwasser, in Flüsse und Seen.', 'Soil hardly holds nitrate. It gets into groundwater, rivers and lakes.'),
  h: w('Ein Tier frisst sie', 'An animal eats it', 'Fressen', 'feeding', 'Das Tier verdaut das Eiweiß und baut eigenes daraus.', 'The animal digests the protein and builds its own from it.'),
  i: w('Die Pflanze stirbt ab', 'The plant dies', 'Laub und Wurzeln', 'leaves and roots', 'Blätter, Stängel und Wurzeln bleiben im Boden zurück.', 'Leaves, stems and roots stay behind in the soil.'),
  j: w('Mist, Harn oder Tod', 'Dung, urine or death', 'Ausscheidung', 'excretion', 'Überschüssigen Stickstoff scheiden Säugetiere als Harnstoff aus.', 'Mammals excrete surplus nitrogen as urea.'),
  k: w('Zersetzer bauen es ab', 'Decomposers break it down', 'Ammonifikation', 'ammonification', 'Bakterien und Pilze zerlegen Eiweiß. Übrig bleibt Ammonium.', 'Bacteria and fungi break down protein. Ammonium is left over.'),
  l: w('Bakterien im Schlamm', 'Bacteria in the mud', 'Denitrifikation', 'denitrification', 'Im Schlamm fehlt Sauerstoff. Bakterien machen aus Nitrat wieder Stickstoffgas.', 'The mud lacks oxygen. Bacteria turn nitrate back into nitrogen gas.'),
  m: w('Algen wachsen und sterben', 'Algae grow and die', 'Algenblüte', 'algal bloom', 'Mit viel Nitrat und Phosphat wachsen Algen stark. Ihre Reste sinken zu Boden.', 'With much nitrate and phosphate algae grow strongly. Their remains sink to the bottom.'),
};

export const CROP_NAMES: Record<Crop, BiText> = { w: L('Weizen', 'Wheat'), m: L('Mais', 'Maize'), k: L('Klee', 'Clover') };
export const CROP_PIC: Record<Crop, string> = { w: 'weizenaehren', m: 'maispflanze', k: 'klee' };

export const SOURCE: Record<Source, { name: BiText; pic: string }> = {
  land: { name: L('Bakterien an Land', 'Bacteria on land'), pic: 'klee' },
  blitz: { name: L('Blitze', 'Lightning'), pic: 'blitzeinschlag' },
  meer: { name: L('Bakterien im Meer', 'Bacteria in the sea'), pic: 'meer' },
  fabrik: { name: L('Ammoniak aus Fabriken', 'Ammonia from factories'), pic: 'duengersack' },
  rest: { name: L('Anbau und Verbrennung', 'Farming and burning'), pic: 'auto' },
};
