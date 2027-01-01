/** Namen und kurze Texte. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Goal, Housing, Pet } from './model';

export const GOAL: Record<Goal, BiText> = { kurz: L('kurze Beine', 'short legs'), klein: L('klein', 'small'), gross: L('groß', 'large') };
export const GOAL_WHY: Record<Goal, BiText> = {
  kurz: L('Dackel sollten in Baue von Dachs und Fuchs passen. Sehr kurze Beine können aber krank machen.', 'Dachshunds were meant to fit into badger and fox burrows. But very short legs can cause illness.'),
  klein: L('Kleine Hunde jagten Ratten oder lebten mit im Haus. Extrem kleine Tiere sind oft anfällig.', 'Small dogs hunted rats or lived in the house. Extremely small animals are often prone to illness.'),
  gross: L('Große Hunde bewachten Herden. Sehr große Hunde werden oft nicht so alt.', 'Large dogs guarded herds. Very large dogs often do not live as long.'),
};
export const TRAIT: Record<Goal, BiText> = { kurz: L('Beinlänge', 'leg length'), klein: L('Körpergröße', 'body size'), gross: L('Körpergröße', 'body size') };
export const PET: Record<Pet, BiText> = { hund: L('Hund', 'Dog'), rind: L('Hausrind', 'Cattle'), schwein: L('Hausschwein', 'Pig'), ziege: L('Hausziege', 'Goat'), katze: L('Hauskatze', 'Cat'), pferd: L('Hauspferd', 'Horse') };
export const WILD_NAME: Record<Pet, BiText> = { hund: L('Wolf', 'Wolf'), rind: L('Auerochse', 'Aurochs'), schwein: L('Wildschwein', 'Wild boar'), ziege: L('Bezoarziege', 'Bezoar goat'), katze: L('Falbkatze', 'African wildcat'), pferd: L('Wildpferd', 'Wild horse') };
export const USE: Record<Pet, BiText> = {
  hund: L('Jagen, hüten, wachen, begleiten', 'hunting, herding, guarding, company'),
  rind: L('Milch, Fleisch, Leder, Zugkraft', 'milk, meat, leather, pulling'),
  schwein: L('Fleisch', 'meat'),
  ziege: L('Milch, Fleisch, Fell', 'milk, meat, hair'),
  katze: L('Mäuse fangen, Gesellschaft', 'catching mice, company'),
  pferd: L('Reiten, Lasten ziehen', 'riding, pulling loads'),
};
export const CHANGE: Record<Pet, BiText> = {
  hund: L('Viele Größen, oft Hängeohren und kürzere Schnauze', 'many sizes, often floppy ears and a shorter muzzle'),
  rind: L('Kleinere Hörner, großes Euter, viel mehr Milch', 'smaller horns, large udder, much more milk'),
  schwein: L('Langer Körper, kaum Borsten, mehr Ferkel je Wurf', 'long body, hardly any bristles, more piglets per litter'),
  ziege: L('Kleinere Hörner, mehr Milch', 'smaller horns, more milk'),
  katze: L('Wenig verändert, viele Fellfarben', 'little changed, many coat colours'),
  pferd: L('Hängende statt stehende Mähne, viele Größen', 'hanging instead of upright mane, many sizes'),
};
export const HOUSE: Record<Housing, BiText> = { boden: L('Bodenhaltung', 'Barn'), frei: L('Freilandhaltung', 'Free range'), bio: L('Bio-Haltung', 'Organic') };
export const HOUSE_SHORT: Record<Housing, BiText> = { boden: L('Boden', 'Barn'), frei: L('Freiland', 'Free range'), bio: L('Bio', 'Organic') };
