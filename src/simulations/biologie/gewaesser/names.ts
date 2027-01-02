/** Namen und Texte „Bach und See“. */
import { L, type BiText, type SortItem } from '../../../sim-core/bio';
import type { Water } from './model';

export const ANIMAL_NAMES: readonly BiText[] = [L('Steinfliegenlarve', 'Stonefly larva'), L('Eintagsfliegenlarve', 'Mayfly larva'), L('Köcherfliegenlarve', 'Caddisfly larva'), L('Bachflohkrebs', 'Freshwater shrimp'), L('Rote Zuckmückenlarve', 'Red midge larva'), L('Schlammröhrenwurm', 'Sludge worm')];
export const ANIMAL_MARKS: readonly BiText[] = [L('zwei Schwanzfäden', 'two tail threads'), L('drei Schwanzfäden', 'three tail threads'), L('Köcher aus Steinchen', 'case of small stones'), L('seitlich flach, gekrümmt', 'flattened sideways, curved'), L('rot, ohne Beine', 'red, without legs'), L('dünn, steckt im Schlamm', 'thin, sits in the mud')];
export const SITES: readonly BiText[] = [L('Waldbach', 'Forest stream'), L('Wiesenbach', 'Meadow stream'), L('am Abfluss', 'at the outflow')];
export const MONTHS: readonly BiText[] = [L('Januar', 'January'), L('Februar', 'February'), L('März', 'March'), L('April', 'April'), L('Mai', 'May'), L('Juni', 'June'), L('Juli', 'July'), L('August', 'August'), L('September', 'September'), L('Oktober', 'October'), L('November', 'November'), L('Dezember', 'December')];
export const WATER_NAMES: Record<Water, BiText> = { see: L('trüber See', 'murky lake'), kueste: L('Küste', 'coast'), ozean: L('klarer Ozean', 'clear ocean') };

const it = (pic: string, group: string, de: string, en: string, cde: string, cen: string): SortItem => ({ pic, group, name: L(de, en), clue: L(cde, cen) });
/** b Bach, s See und Teich, m Meer */
export const DWELLERS: readonly SortItem[] = [
  it('forelle', 'b', 'Bachforelle', 'Brown trout', 'Sie braucht kühles Wasser mit viel Sauerstoff.', 'It needs cool water with plenty of oxygen.'),
  it('seerose', 's', 'Seerose', 'Water lily', 'Ihre Blätter liegen auf ruhigem Wasser.', 'Its leaves lie on still water.'),
  it('seestern', 'm', 'Seestern', 'Starfish', 'Sein Körper verträgt kein Süßwasser.', 'Its body cannot cope with fresh water.'),
  it('koecherfliegenlarve', 'b', 'Köcherfliegenlarve', 'Caddisfly larva', 'Steinchen machen sie in der Strömung schwer.', 'Small stones make it heavy in the current.'),
  it('wasserfloh', 's', 'Wasserfloh', 'Water flea', 'Er schwebt und würde von Strömung fortgetragen.', 'It floats and would be carried away by a current.'),
  it('qualle', 'm', 'Ohrenqualle', 'Moon jelly', 'Sie treibt in salzigem Wasser.', 'It drifts in salty water.'),
  it('hecht', 's', 'Hecht', 'Pike', 'Er lauert zwischen Pflanzen in ruhigem Wasser.', 'It lies in wait between plants in still water.'),
  it('miesmuschel', 'm', 'Miesmuschel', 'Blue mussel', 'Sie hält sich an Felsen der Küste fest.', 'It holds on to rocks along the coast.'),
  it('karpfen', 's', 'Karpfen', 'Carp', 'Er mag warmes, ruhiges Wasser mit weichem Grund.', 'It likes warm, still water with a soft bottom.'),
];
export const HABITATS = [
  { key: 'b', name: L('Bach', 'stream') },
  { key: 's', name: L('See', 'lake') },
  { key: 'm', name: L('Meer', 'sea') },
] as const;
