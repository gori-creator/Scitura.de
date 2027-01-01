/** Namen und kurze Texte. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Layer, Penguin, Strategy, WinterAnimal } from './model';

export const ANIMAL: Record<WinterAnimal, BiText> = {
  igel: L('Igel', 'Hedgehog'),
  eichhoernchen: L('Eichhörnchen', 'Squirrel'),
  zauneidechse: L('Zauneidechse', 'Sand lizard'),
  reh: L('Reh', 'Roe deer'),
  storch: L('Weißstorch', 'White stork'),
};
export const STRATEGIES: Record<Strategy, BiText> = {
  schlaf: L('Winterschlaf', 'hibernation'),
  ruhe: L('Winterruhe', 'winter rest'),
  starre: L('Kältestarre', 'cold torpor'),
  aktiv: L('winteraktiv', 'active in winter'),
  zug: L('Vogelzug', 'migration'),
};
export const STRATEGY_TEXT: Record<Strategy, BiText> = {
  schlaf: L('Körpertemperatur, Herzschlag und Atmung sinken stark. Der Igel lebt monatelang von seinem Fett und wacht nur kurz auf.', 'Body temperature, heartbeat and breathing drop sharply. The hedgehog lives on its fat for months and only wakes briefly.'),
  ruhe: L('Das Eichhörnchen ruht viel in seinem Nest, dem Kobel. Seine Körpertemperatur bleibt fast gleich. Es holt Vorräte aus Verstecken.', 'The squirrel rests a lot in its nest, the drey. Its body temperature stays almost the same. It fetches food from hiding places.'),
  starre: L('Die Eidechse ist wechselwarm. Sie sitzt starr in einem frostfreien Versteck und braucht kaum Energie.', 'The lizard is cold-blooded. It sits rigidly in a frost-free hiding place and needs hardly any energy.'),
  aktiv: L('Das Reh bleibt wach und warm. Dichtes Winterfell und Fettreserven helfen. Es frisst Knospen und bewegt sich wenig.', 'The roe deer stays awake and warm. A dense winter coat and fat reserves help. It eats buds and moves little.'),
  zug: L('Der Storch fliegt im Spätsommer nach Süden. Dort findet er auch im Winter Nahrung. Der weite Flug kostet viel Energie.', 'The stork flies south in late summer. There it finds food in winter too. The long flight costs much energy.'),
};
export const PENGUIN: Record<Penguin['id'], BiText> = {
  galapagos: L('Galápagos-Pinguin', 'Galápagos penguin'),
  humboldt: L('Humboldt-Pinguin', 'Humboldt penguin'),
  magellan: L('Magellan-Pinguin', 'Magellanic penguin'),
  koenig: L('Königspinguin', 'King penguin'),
  kaiser: L('Kaiserpinguin', 'Emperor penguin'),
};
export const LAYER: Record<Layer, BiText> = {
  fell: L('Fell mit Luft', 'fur with air'),
  fett: L('Fettschicht', 'layer of fat'),
  nass: L('nasses Fell', 'wet fur'),
};
export const LAYER_TEXT: Record<Layer, BiText> = {
  fell: L('Zwischen den Haaren sitzt Luft. Sie leitet Wärme sehr schlecht. Federn wirken genauso.', 'Air sits between the hairs. It conducts heat very badly. Feathers work the same way.'),
  fett: L('Fett leitet etwas besser als Luft, darum ist die Schicht oft dick. Sie wirkt auch im Wasser: bei Delfinen und Robben.', 'Fat conducts somewhat better than air, so the layer is often thick. It also works in water: in dolphins and seals.'),
  nass: L('Wasser hat die Luft verdrängt und leitet Wärme viel besser. Der Körper kühlt schnell aus.', 'Water has pushed out the air and conducts heat much better. The body cools down quickly.'),
};
export const MONTH_NAMES: readonly BiText[] = [L('Sep', 'Sep'), L('Okt', 'Oct'), L('Nov', 'Nov'), L('Dez', 'Dec'), L('Jan', 'Jan'), L('Feb', 'Feb'), L('Mär', 'Mar'), L('Apr', 'Apr')];
