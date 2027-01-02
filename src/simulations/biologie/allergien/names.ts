/** Texte zu Schritten, Pflanzen, Testfeldern und Notfall (de/en). */
import { L, type BiText } from '../../../sim-core/bio';
import type { Field, Plant, Verdict } from './model';

export interface ContactStep {
  title: BiText;
  text: BiText;
}

export const CONTACT_STEP: readonly (readonly ContactStep[])[] = [
  [
    { title: L('Pollen in der Luft', 'Pollen in the air'), text: L('Pollen sind für den Körper eigentlich harmlos. Beim ersten Kontakt spürt man nichts.', 'Pollen is actually harmless to the body. Nothing is felt at the first contact.') },
    { title: L('Eiweiße werden erkannt', 'Proteins are recognised'), text: L('Aus dem Pollen lösen sich Eiweiße. Abwehrzellen (B-Zellen) nehmen sie auf und halten sie fälschlich für gefährlich.', 'Proteins come off the pollen. Immune cells (B cells) take them up and wrongly treat them as dangerous.') },
    { title: L('IgE entsteht', 'IgE is made'), text: L('Aus B-Zellen werden Plasmazellen. Sie stellen Antikörper der Klasse IgE her, die genau zu diesem Eiweiß passen.', 'B cells become plasma cells. They make antibodies of the class IgE that fit exactly this protein.') },
    { title: L('Mastzellen werden beladen', 'Mast cells are loaded'), text: L('IgE setzt sich auf Mastzellen. Das heißt Sensibilisierung. Noch gibt es keine Beschwerden.', 'IgE sits down on mast cells. This is called sensitisation. There are no symptoms yet.') },
  ],
  [
    { title: L('Pollen wieder da', 'Pollen again'), text: L('Die Mastzellen tragen noch IgE. Das Eiweiß kommt ein weiteres Mal an die Schleimhaut.', 'The mast cells still carry IgE. The protein reaches the lining once more.') },
    { title: L('Allergen verbindet IgE', 'Allergen links IgE'), text: L('Ein Eiweißteilchen (Allergen) wird von zwei benachbarten IgE-Antikörpern festgehalten.', 'One protein particle (allergen) is held by two neighbouring IgE antibodies.') },
    { title: L('Histamin wird frei', 'Histamine is released'), text: L('Die Mastzelle entleert ihre Bläschen. Histamin und weitere Botenstoffe gelangen ins Gewebe.', 'The mast cell empties its granules. Histamine and other messengers get into the tissue.') },
    { title: L('Beschwerden', 'Symptoms'), text: L('Die Schleimhaut schwillt an: Niesen, laufende Nase, juckende Augen. Wie stark, ist verschieden.', 'The lining swells: sneezing, a runny nose, itchy eyes. How strong it is varies.') },
  ],
];

export const PLANT: Record<Plant, { name: BiText; short: BiText }> = {
  hasel: { name: L('Hasel und Erle', 'Hazel and alder'), short: L('Hasel/Erle', 'Hazel/alder') },
  birke: { name: L('Birke', 'Birch'), short: L('Birke', 'Birch') },
  graeser: { name: L('Gräser', 'Grasses'), short: L('Gräser', 'Grasses') },
  beifuss: { name: L('Beifuß', 'Mugwort'), short: L('Beifuß', 'Mugwort') },
};

export const SEASON_TEXT: Record<Plant, BiText> = {
  hasel: L('ab Januar, manchmal Dezember; Hauptzeit Februar bis März', 'from January, sometimes December; peak February to March'),
  birke: L('April bis Mai', 'April to May'),
  graeser: L('Mai bis Ende Juli', 'May to the end of July'),
  beifuss: L('Ende Juli bis Spätsommer', 'end of July to late summer'),
};

export const MONTH: readonly BiText[] = [
  L('Januar', 'January'), L('Februar', 'February'), L('März', 'March'), L('April', 'April'), L('Mai', 'May'), L('Juni', 'June'),
  L('Juli', 'July'), L('August', 'August'), L('September', 'September'), L('Oktober', 'October'), L('November', 'November'), L('Dezember', 'December'),
];

export const FIELD: Record<Field, BiText> = {
  salz: L('Kochsalz', 'Saline'),
  histamin: L('Histamin', 'Histamine'),
  birke: L('Birke', 'Birch'),
  graeser: L('Gräser', 'Grasses'),
  milbe: L('Milbe', 'Mite'),
  katze: L('Katze', 'Cat'),
  erdnuss: L('Erdnuss', 'Peanut'),
  nuss: L('Walnuss', 'Walnut'),
};

export const PERSON_TEXT: readonly BiText[] = [
  L('Im April und Mai: Niesen, juckende Augen.', 'In April and May: sneezing, itchy eyes.'),
  L('Keine Beschwerden. Der Test gehört zu einer Untersuchung.', 'No symptoms. The test is part of a study.'),
  L('Das ganze Jahr morgens Schnupfen, vor allem im Bett.', 'A stuffy nose every morning all year, mostly in bed.'),
  L('Manchmal juckende Augen. Hat vorher ein Medikament genommen.', 'Itchy eyes now and then. Took a medicine beforehand.'),
];

export const VERDICT: Record<Verdict, { name: BiText; why: BiText }> = {
  a: { name: L('passt: Allergie naheliegend', 'fits: allergy likely'), why: L('Quaddel und Beschwerden passen zusammen. Die Ärztin oder der Arzt klärt das ab.', 'Wheal and symptoms fit together. A doctor clarifies this.') },
  n: { name: L('nur sensibilisiert', 'sensitised only'), why: L('Der Körper hat IgE gebildet, es gibt aber keine Beschwerden. Das ist keine Allergie.', 'The body has made IgE, but there are no symptoms. That is not an allergy.') },
  x: { name: L('Test nicht auswertbar', 'test not readable'), why: L('Auch bei Histamin ist keine Quaddel da. Dann sagt der Test nichts, zum Beispiel wegen eines Medikaments.', 'There is no wheal even with histamine. Then the test tells nothing, for example because of a medicine.') },
};

export const EMERGENCY: readonly { title: BiText; short: BiText; text: BiText }[] = [
  { title: L('Zeichen erkennen', 'Notice the signs'), short: L('Zeichen', 'Signs'), text: L('Nach einem Wespenstich: Quaddeln am ganzen Körper, Zunge oder Hals schwellen, Atemnot, Schwindel. Das kann ein allergischer Schock sein.', 'After a wasp sting: hives all over, tongue or throat swelling, trouble breathing, dizziness. This may be an allergic shock.') },
  { title: L('Notruf 112', 'Call 112'), short: L('112', '112'), text: L('Sofort 112 anrufen und „allergischer Schock“ sagen. Erwachsene holen. Wenn mehrere helfen: Eine Person telefoniert, eine holt den Pen.', 'Call 112 at once and say “allergic shock”. Get an adult. If several help: one calls, one fetches the pen.') },
  { title: L('Notfall-Pen', 'Emergency pen'), short: L('Pen', 'Pen'), text: L('Den verordneten Notfall-Pen so früh wie möglich anwenden, nach ärztlicher Anweisung: an der Außenseite des Oberschenkels.', 'Use the prescribed emergency pen as early as possible, as instructed by the doctor: on the outer side of the thigh.') },
  { title: L('Dabeibleiben', 'Stay there'), short: L('Bleiben', 'Stay'), text: L('Bei der Person bleiben, sie nicht aufstehen oder weglaufen lassen, Atmung beobachten. Atmet sie nicht normal: Wiederbelebung.', 'Stay with the person, do not let them walk away, watch their breathing. If breathing is not normal: CPR.') },
  { title: L('Rettungsdienst', 'Ambulance'), short: L('Klinik', 'Hospital'), text: L('Der Rettungsdienst übernimmt. Auch wenn es besser geht, muss die Person ins Krankenhaus: Die Beschwerden können wiederkommen.', 'The ambulance crew takes over. Even if things improve, the person must go to hospital: the symptoms can return.') },
];

export const VERDICTS: readonly Verdict[] = ['a', 'n', 'x'];
