/** Namen und Texte „Vögel und Fliegen“. */
import { L, type BiText, type SortGroup, type SortItem } from '../../../sim-core/bio';
import type { Area, Glider, Style } from './model';

export type Feather = 'schwung' | 'daune';
export const FEATHER_NAMES: Record<Feather, BiText> = { schwung: L('Schwungfeder', 'Flight feather'), daune: L('Daune', 'Down feather') };
export const AREA_NAMES: Record<Area, BiText> = { klein: L('klein', 'small'), normal: L('normal', 'normal'), gross: L('groß', 'large') };
export const GLIDER_NAMES: Record<Glider, BiText> = { bussard: L('Bussard', 'Buzzard'), mauersegler: L('Mauersegler', 'Swift'), albatros: L('Albatros', 'Albatross') };
export const GLIDER_PICS: Record<Glider, string> = { bussard: 'bussard-segelnd', mauersegler: 'mauersegler', albatros: 'albatros' };
export const STYLE_NAMES: Record<Style, BiText> = { gleiten: L('Gleiten', 'Gliding'), segeln: L('Segeln', 'Soaring'), schlagen: L('Schlagen', 'Flapping'), schwirren: L('Schwirren', 'Hovering') };
export const STYLE_PICS: Record<Style, string> = { gleiten: 'mauersegler', segeln: 'bussard-segelnd', schlagen: 'taube-flug', schwirren: 'kolibri' };
export const STYLE_TEXT: Record<Style, BiText> = {
  gleiten: L('Der Mauersegler hält die Flügel still und verliert langsam Höhe.', 'The swift keeps its wings still and slowly loses height.'),
  segeln: L('Der Bussard kreist mit stillen Flügeln in warmer Luft, die aufsteigt.', 'The buzzard circles on still wings in rising warm air.'),
  schlagen: L('Die Taube schlägt etwa 8-mal je Sekunde. Große Brustmuskeln ziehen die Flügel nach unten.', 'The pigeon beats its wings about 8 times per second. Large breast muscles pull the wings down.'),
  schwirren: L('Der Kolibri steht in der Luft. Kleine Arten schlagen etwa 50-mal je Sekunde.', 'The hummingbird stays in one place in the air. Small species beat about 50 times per second.'),
};

const item = (pic: string, group: string, de: string, en: string, cde: string, cen: string): SortItem => ({ pic, group, name: L(de, en), clue: L(cde, cen) });
export const BIRDS: readonly SortItem[] = [
  item('albatros', 's', 'Albatros', 'Albatross', 'Flügel sehr lang und schmal. Lebt über dem offenen Meer.', 'Very long, narrow wings. Lives above the open sea.'),
  item('taube-flug', 'k', 'Taube', 'Pigeon', 'Flügel mittellang und spitz. Startet steil und laut.', 'Medium, pointed wings. Takes off steeply and loudly.'),
  item('pinguin', 'n', 'Pinguin', 'Penguin', 'Flügel kurz, schmal und steif wie ein Paddel.', 'Short, narrow wings, stiff like a paddle.'),
  item('bussard-segelnd', 's', 'Bussard', 'Buzzard', 'Flügel breit, am Ende gefingert. Kreist über Feldern.', 'Broad wings with fingered tips. Circles above fields.'),
  item('kolibri', 'w', 'Kolibri', 'Hummingbird', 'Flügel klein. Trinkt Nektar, ohne sich zu setzen.', 'Small wings. Drinks nectar without sitting down.'),
  item('strauss', 'n', 'Strauß', 'Ostrich', 'Flügel klein für über 100 kg. Lange, starke Beine.', 'Small wings for over 100 kg. Long, strong legs.'),
  item('storch', 's', 'Storch', 'Stork', 'Flügel lang und breit. Zieht an warmen Tagen weit.', 'Long, broad wings. Travels far on warm days.'),
  item('mauersegler', 'k', 'Mauersegler', 'Swift', 'Flügel schmal wie eine Sichel. Jagt Insekten im raschen Flug.', 'Wings narrow like a sickle. Hunts insects in rapid flight.'),
];
export const WAYS: readonly SortGroup[] = [
  { key: 's', name: L('segelt lange', 'soars for long'), color: '' },
  { key: 'k', name: L('schlägt viel', 'flaps a lot'), color: '' },
  { key: 'w', name: L('schwirrt', 'hovers'), color: '' },
  { key: 'n', name: L('fliegt nicht', 'does not fly'), color: '' },
];
