/** Vorlagen zum Umbauen (erfundene Maße). */
import { txt, type Txt } from '../../../sim-core/info';
import { decodeBodies, encodeBodies, type Body } from './solids';

export interface Model {
  name: Txt;
  /** Satz zur Idee der Vorlage. */
  idea: Txt;
  code: string;
  image: string;
}
export const MODEL_IDS = ['wuerfel', 'tasse', 'anhaenger', 'figur', 'bruecke', 'spielwuerfel'] as const;
export type ModelId = (typeof MODEL_IDS)[number];
export const MODELS: Record<ModelId, Model> = {
  wuerfel: {
    name: txt('Würfel mit Loch', 'Cube with a hole'),
    idea: txt('Ein Loch entsteht, indem du einen Körper abziehst.', 'A hole appears when you subtract a solid.'),
    code: 'q+0,0,0,40,40,40;q-0,0,-2,20,20,44',
    image: 'lochwuerfel',
  },
  tasse: {
    name: txt('Tasse', 'Mug'),
    idea: txt('Erst Henkel anbauen, dann aushöhlen: Die Reihenfolge zählt.', 'First add the handle, then hollow out: the order matters.'),
    code: 'z+0,0,0,44,44,50;q+26,0,10,24,8,30;q-27,0,17,10,12,16;z-0,0,4,36,36,48',
    image: 'tasse',
  },
  anhaenger: {
    name: txt('Schlüsselanhänger', 'Key ring tag'),
    idea: txt('Flache Körper drucken schnell und brauchen keine Stützen.', 'Flat solids print fast and need no supports.'),
    code: 'q+6,0,0,44,24,4;z+-16,0,0,24,24,4;z--18,0,-2,8,8,8;q-12,0,2,24,4,4;q-20,0,2,4,14,4',
    image: 'anhaenger',
  },
  figur: {
    name: txt('Spielfigur', 'Game piece'),
    idea: txt('Drei Grundkörper übereinander genügen für eine Figur.', 'Three basic solids on top of each other are enough for a piece.'),
    code: 'z+0,0,0,34,34,8;z+0,0,8,16,16,24;k+0,0,28,24,24,24',
    image: 'spielfigur',
  },
  bruecke: {
    name: txt('Brücke', 'Bridge'),
    idea: txt('Unter dem Bogen ist Luft. Dort braucht der Druck Stützen.', 'There is air under the arch. There the print needs supports.'),
    code: 'q+0,0,0,70,24,30;q-0,0,-2,40,30,20;q+0,0,26,78,24,6',
    image: 'bruecke',
  },
  spielwuerfel: {
    name: txt('Spielwürfel', 'Die'),
    idea: txt('Schneiden mit einer Kugel rundet die Ecken ab.', 'Intersecting with a sphere rounds off the corners.'),
    code: 'q+0,0,0,40,40,40;k&0,0,-8,56,56,56;k-0,0,36,10,10,8;k--10,-20,24,8,8,8;k-10,-20,8,8,8,8',
    image: 'spielwuerfel',
  },
};
export const modelId = (s: string): ModelId => MODEL_IDS.find((x) => x === s) ?? 'wuerfel';
export const modelBodies = (id: ModelId): Body[] => decodeBodies(MODELS[id].code);
/** Name in der Kopfzeile: Wer die Vorlage umbaut, hat ein eigenes Modell. */
export const modelTitle = (id: ModelId, list: readonly Body[]): Txt => (encodeBodies(list) === MODELS[id].code ? MODELS[id].name : txt('eigenes Modell', 'your own model'));
/** Neuer Körper, der sichtbar neben der Mitte landet. */
export const FRESH: Body = { k: 'q', op: '+', x: 20, y: 0, z: 0, a: 20, b: 20, c: 20 };
