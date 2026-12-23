/** Foto oder Ersatzgrafik zu jeder Seite der beiden Webs. */
import type { ImageKey } from './tiles';
import type { NetId } from './web';

const KEYS: Record<NetId, readonly ImageKey[]> = {
  tiere: ['wiese', 'hund', 'katze', 'igel', 'futternapf', 'garten', 'arztkoffer', 'kamera'],
  rad: ['fahrrad', 'landkarte', 'werkzeug', 'radhelm', 'schluesselbund', 'kompass', 'wolke', 'preisschild'],
};
export const pictureOf = (net: NetId, page: number): ImageKey => KEYS[net][page - 1]!;
