/** Namen und Texte „Populationen wachsen“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Factor } from './model';

export const FACTOR_NAMES: Record<Factor, BiText> = { kaelte: L('Kalter Winter', 'Cold winter'), seuche: L('Seuche', 'Epidemic'), revier: L('Kampf ums Revier', 'Fight for territory'), flut: L('Hochwasser', 'Flood'), hunger: L('Futtermangel', 'Lack of food') };
export const FACTOR_WHY: Record<Factor, BiText> = {
  kaelte: L('Die Kälte trifft jedes Tier, egal wie viele es sind.', 'The cold hits every animal, no matter how many there are.'),
  seuche: L('Dicht beieinander stecken sich viel mehr Tiere an.', 'Close together, many more animals get infected.'),
  revier: L('Wo es eng ist, wird um Bauten und Plätze gekämpft.', 'Where it is crowded, animals fight for burrows and space.'),
  flut: L('Das Wasser überflutet beide Wiesen gleich stark.', 'The water floods both meadows equally.'),
  hunger: L('Viele Tiere teilen sich dieselbe Menge Gras.', 'Many animals share the same amount of grass.'),
};
