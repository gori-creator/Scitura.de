/** Namen und kurze Texte. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Cause, Cell, Hormone, Organ, Way } from './model';

export const WAY: Record<Way, BiText> = { nerv: L('Der schnelle Weg', 'The fast pathway'), hormon: L('Der langsame Weg', 'The slow pathway') };
export const STEPS: Record<Way, readonly BiText[]> = {
  nerv: [
    L('Das Gehirn bewertet die Lage als Gefahr.', 'The brain judges the situation as danger.'),
    L('Nerven des Sympathikus leiten ein Signal zum Nebennierenmark.', 'Nerves of the sympathetic system carry a signal to the adrenal medulla.'),
    L('Das Nebennierenmark gibt Adrenalin ins Blut ab.', 'The adrenal medulla releases adrenaline into the blood.'),
    L('Das Herz schlägt schneller, die Leber gibt Zucker ab.', 'The heart beats faster, the liver releases sugar.'),
  ],
  hormon: [
    L('Der Hypothalamus gibt das Hormon CRH ab.', 'The hypothalamus releases the hormone CRH.'),
    L('Die Hypophyse gibt ACTH ins Blut ab.', 'The pituitary gland releases ACTH into the blood.'),
    L('Die Nebennierenrinde gibt Cortisol ab.', 'The adrenal cortex releases cortisol.'),
    L('Die Leber stellt mehr Zucker bereit.', 'The liver provides more sugar.'),
    L('Cortisol bremst Hypothalamus und Hypophyse.', 'Cortisol slows down the hypothalamus and pituitary gland.'),
  ],
};
export const CAUSE: Record<Cause, BiText> = { schreck: L('Ein Hund bellt', 'A dog barks'), referat: L('Ein Referat halten', 'Give a talk'), spiel: L('Ein wichtiges Spiel', 'An important match') };
export const CAUSE_PIC: Record<Cause, string> = { schreck: 'hund', referat: 'mikrofon', spiel: 'basketball' };
export const ORGAN: Record<Organ, BiText> = {
  herz: L('Herz', 'Heart'),
  bronchien: L('Bronchien', 'Bronchi'),
  pupille: L('Pupille', 'Pupil'),
  leber: L('Leber', 'Liver'),
  muskel: L('Muskeln', 'Muscles'),
  verdauung: L('Darm', 'Intestine'),
};
export const QUANTITY: Record<Organ, readonly [BiText, string, number]> = {
  herz: [L('Schläge je Minute', 'beats per minute'), '', 0],
  bronchien: [L('Durchmesser', 'diameter'), '%', 0],
  pupille: [L('Durchmesser', 'diameter'), 'mm', 1],
  leber: [L('Zuckerabgabe', 'sugar release'), '×', 1],
  muskel: [L('Durchblutung', 'blood flow'), '×', 1],
  verdauung: [L('Bewegung', 'movement'), '%', 0],
};
export const ORGAN_TEXT: Record<Organ, BiText> = {
  herz: L('Das Herz schlägt schneller und kräftiger. Es pumpt mehr Blut zu den Muskeln.', 'The heart beats faster and more strongly. It pumps more blood to the muscles.'),
  bronchien: L('Die Bronchien werden weiter. Mehr Luft strömt in die Lunge.', 'The bronchi widen. More air flows into the lungs.'),
  pupille: L('Die Pupille wird größer. Mehr Licht fällt ins Auge.', 'The pupil becomes larger. More light enters the eye.'),
  leber: L('Die Leber baut Glykogen ab und gibt Zucker ins Blut ab.', 'The liver breaks down glycogen and releases sugar into the blood.'),
  muskel: L('Die Adern in den Muskeln werden weiter. Mehr Zucker und Sauerstoff kommen an.', 'The vessels in the muscles widen. More sugar and oxygen arrive.'),
  verdauung: L('Der Darm bewegt sich weniger. Die Verdauung läuft langsamer.', 'The intestine moves less. Digestion slows down.'),
};
export const HORMONE: Record<Hormone, BiText> = { adrenalin: L('Adrenalin', 'Adrenaline'), cortisol: L('Cortisol', 'Cortisol'), acth: L('ACTH', 'ACTH'), tsh: L('TSH', 'TSH') };
export const HORMONE_TEXT: Record<Hormone, BiText> = {
  adrenalin: L('Adrenalin bindet außen an der Zellmembran. Mehrere Organe reagieren.', 'Adrenaline binds to the outside of the cell membrane. Several organs react.'),
  cortisol: L('Cortisol gelangt durch die Membran. Seine Empfänger liegen im Inneren fast aller Zellen.', 'Cortisol passes through the membrane. Its receptors lie inside almost all cells.'),
  acth: L('ACTH aus der Hypophyse wirkt vor allem auf die Nebennierenrinde.', 'ACTH from the pituitary gland acts mainly on the adrenal cortex.'),
  tsh: L('TSH aus der Hypophyse wirkt vor allem auf die Schilddrüse.', 'TSH from the pituitary gland acts mainly on the thyroid.'),
};
export const CELL: Record<Cell, BiText> = { herzzelle: L('Herzmuskel', 'Heart muscle'), leberzelle: L('Leber', 'Liver'), rindenzelle: L('Nebennierenrinde', 'Adrenal cortex'), schilddruese: L('Schilddrüse', 'Thyroid') };
