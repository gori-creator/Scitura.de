/** Namen und Texte „Lebewesen im Klimawandel“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Life, LevelKey, Reef } from './model';

export const REEF_NAMES: Record<Reef, BiText> = {
  gesund: L('gesund', 'healthy'),
  stress: L('unter Stress', 'under stress'),
  bleiche: L('Bleiche', 'bleaching'),
  tod: L('Korallen sterben', 'corals are dying'),
};
export const REEF_TEXT: Record<Reef, BiText> = {
  gesund: L('In den Polypen leben Algen. Sie geben der Koralle Zucker ab und färben sie.', 'Algae live in the polyps. They give sugar to the coral and colour it.'),
  stress: L('Das Wasser ist zu warm. Die Koralle stößt die ersten Algen aus.', 'The water is too warm. The coral expels the first algae.'),
  bleiche: L('Viele Algen sind fort, das weiße Kalkskelett scheint durch. Die Koralle hungert, lebt aber noch. Kühlt das Wasser bald ab, kann sie sich erholen.', 'Many algae are gone, the white skeleton shines through. The coral is starving but still alive. If the water soon cools it can recover.'),
  tod: L('Ab etwa 8 Gradwochen sterben empfindliche Korallen. Mit ihnen verschwinden Verstecke für Fische und andere Tiere.', 'From about 8 degree weeks sensitive corals die. With them, shelters for fish and other animals disappear.'),
};
export const LIFE_NAMES: Record<Life, BiText> = {
  insekten: L('Insekten', 'Insects'),
  pflanzen: L('Pflanzen', 'Plants'),
  wirbeltiere: L('Wirbeltiere', 'Vertebrates'),
};
export const LIFE_PIC: Record<Life, string> = { insekten: 'honigbiene', pflanzen: 'apfelbluete', wirbeltiere: 'trauerschnaeper' };
export const LEVEL_NAMES: Record<LevelKey, BiText> = {
  '1.5': L('+1,5 °C', '+1.5 °C'),
  '2': L('+2 °C', '+2 °C'),
  '3.2': L('+3,2 °C', '+3.2 °C'),
};
export const CORAL_LOSS: Record<LevelKey, BiText> = {
  '1.5': L('Korallenriffe: weitere 70 bis 90 % gehen verloren.', 'Coral reefs: a further 70 to 90% are lost.'),
  '2': L('Korallenriffe: mehr als 99 % gehen verloren.', 'Coral reefs: more than 99% are lost.'),
  '3.2': L('Korallenriffe: fast vollständig verloren, schon ab 2 °C.', 'Coral reefs: almost completely lost, already from 2 °C.'),
};
export const COOLED = {
  ja: { name: L('erholt sich', 'is recovering'), text: L('Das Wasser ist wieder kühl. Die Polypen nehmen neue Algen auf, die Farbe kehrt in den nächsten Monaten zurück.', 'The water is cool again. The polyps take up new algae, and the colour returns over the next months.') },
  nein: { name: L('kaum Erholung', 'hardly any recovery'), text: L('Viele Korallen sind tot und von Algen überwachsen. Bis ein Riff nachgewachsen ist, vergehen oft zehn Jahre und mehr.', 'Many corals are dead and overgrown by algae. It often takes ten years or more until a reef has grown back.') },
} as const;
const MONTH = { de: ['Jan.', 'Febr.', 'März', 'April', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'], en: ['Jan', 'Feb', 'March', 'April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'] };
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** Tag des Jahres (1 … 365) als Datum */
export function date(day: number, lang: 'de' | 'en'): string {
  let d = Math.round(day);
  let m = 0;
  while (m < 11 && d > DAYS[m]!) d -= DAYS[m++]!;
  return lang === 'de' ? `${d}. ${MONTH.de[m]!}` : `${d} ${MONTH.en[m]!}`;
}
