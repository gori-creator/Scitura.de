/** Namen und Texte „Der Wald im Jahr“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Bag, Layer, Leaf, Tree } from './model';

export const LAYER_NAMES: Record<Layer, BiText> = { b: L('Baumschicht', 'Tree layer'), s: L('Strauchschicht', 'Shrub layer'), k: L('Krautschicht', 'Herb layer'), m: L('Moosschicht', 'Moss layer'), w: L('Wurzelschicht', 'Root layer') };
export const LAYER_HEIGHT: Record<Layer, BiText> = { b: L('über 5 m', 'above 5 m'), s: L('bis 5 m', 'up to 5 m'), k: L('bis 1,5 m', 'up to 1.5 m'), m: L('bis 15 cm', 'up to 15 cm'), w: L('im Boden', 'in the soil') };
export const TREE_NAMES: Record<Tree, BiText> = { buche: L('Buchenwald', 'Beech forest'), fichte: L('Fichtenforst', 'Spruce plantation') };
export const LEAF_NAMES: Record<Leaf, BiText> = { esche: L('Esche', 'Ash'), buche: L('Buche', 'Beech'), fichte: L('Fichte', 'Spruce') };
export const BAG_NAMES: Record<Bag, BiText> = { grob: L('grobes Netz', 'coarse net'), fein: L('feines Netz', 'fine net'), steril: L('keimfrei', 'germ-free') };
export const BAG_WHO: Record<Bag, BiText> = { grob: L('Tiere, Pilze, Bakterien', 'animals, fungi, bacteria'), fein: L('Pilze, Bakterien', 'fungi, bacteria'), steril: L('niemand', 'nobody') };
export const MONTHS: readonly BiText[] = [L('Januar', 'January'), L('Februar', 'February'), L('März', 'March'), L('April', 'April'), L('Mai', 'May'), L('Juni', 'June'), L('Juli', 'July'), L('August', 'August'), L('September', 'September'), L('Oktober', 'October'), L('November', 'November'), L('Dezember', 'December')];

export interface Dweller {
  pic: string;
  name: BiText;
  /** passende Stockwerke, das wichtigste zuerst */
  at: readonly Layer[];
  clue: BiText;
  why: BiText;
}
const d = (pic: string, at: string, de: string, en: string, cde: string, cen: string, wde: string, wen: string): Dweller => ({ pic, name: L(de, en), at: [...at] as Layer[], clue: L(cde, cen), why: L(wde, wen) });
export const DWELLERS: readonly Dweller[] = [
  d('buntspecht', 'b', 'Buntspecht', 'Great spotted woodpecker', 'Er klopft Höhlen in Stämme.', 'It pecks holes in trunks.', 'Er brütet und frisst an Stämmen und Ästen.', 'It breeds and feeds on trunks and branches.'),
  d('buschwindroeschen', 'k', 'Buschwindröschen', 'Wood anemone', 'Es blüht, bevor die Bäume Blätter haben.', 'It flowers before the trees have leaves.', 'Es ist ein Kraut und wird etwa 20 cm hoch.', 'It is a herb and grows about 20 cm tall.'),
  d('regenwurm', 'w', 'Regenwurm', 'Earthworm', 'Er zieht Blätter in seine Röhren.', 'It pulls leaves into its burrows.', 'Er lebt in der Erde und lockert sie.', 'It lives in the soil and loosens it.'),
  d('eichhoernchen', 'b', 'Eichhörnchen', 'Red squirrel', 'Es baut ein Nest aus Zweigen, den Kobel.', 'It builds a nest of twigs called a drey.', 'Der Kobel liegt hoch in der Krone. Nüsse versteckt es auch am Boden.', 'The drey is high in the crown. It also hides nuts on the ground.'),
  d('moospolster', 'm', 'Moos', 'Moss', 'Es ist klein und speichert viel Wasser.', 'It is small and stores much water.', 'Es wächst dicht am Boden, auf Steinen und totem Holz.', 'It grows close to the ground, on stones and dead wood.'),
  d('reh', 'ks', 'Reh', 'Roe deer', 'Es frisst Kräuter, Knospen und Blätter.', 'It eats herbs, buds and leaves.', 'Es frisst in der Krautschicht und knabbert an Sträuchern.', 'It feeds in the herb layer and nibbles at shrubs.'),
  d('farn', 'k', 'Farn', 'Fern', 'Er kommt mit wenig Licht aus.', 'It manages with little light.', 'Seine Wedel werden meist kniehoch bis hüfthoch.', 'Its fronds mostly grow knee-high to waist-high.'),
  d('eichelhaeher', 'bs', 'Eichelhäher', 'Jay', 'Er vergräbt Eicheln als Vorrat.', 'It buries acorns as a store.', 'Er lebt in Bäumen und großen Sträuchern. Aus vergessenen Eicheln wachsen Eichen.', 'It lives in trees and large shrubs. Oaks grow from forgotten acorns.'),
  d('kellerassel', 'm', 'Kellerassel', 'Woodlouse', 'Sie frisst totes Laub und braucht Feuchte.', 'It eats dead leaves and needs moisture.', 'Sie lebt zwischen Laub, Moos und totem Holz.', 'It lives among leaves, moss and dead wood.'),
  d('fuchs', 'kw', 'Fuchs', 'Fox', 'Er jagt Mäuse und gräbt einen Bau.', 'It hunts mice and digs a den.', 'Er jagt zwischen Kräutern. Sein Bau liegt im Boden.', 'It hunts among herbs. Its den is in the soil.'),
  d('pilze', 'mw', 'Pilze', 'Fungi', 'Den größten Teil siehst du nicht.', 'You cannot see the largest part.', 'Die Hüte stehen am Boden, das Geflecht wächst darunter.', 'The caps stand on the ground, the threads grow below.'),
  d('waldkauz', 'b', 'Waldkauz', 'Tawny owl', 'Er schläft am Tag in einer Baumhöhle.', 'It sleeps in a tree hole by day.', 'Er wohnt in Baumhöhlen und jagt nachts am Boden.', 'It lives in tree holes and hunts on the ground at night.'),
];
