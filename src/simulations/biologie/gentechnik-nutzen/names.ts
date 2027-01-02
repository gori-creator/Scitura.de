/** Namen und Texte „Gentechnik: Anwendungen“. Die Karten zum Abwägen sind je Fall drei und drei. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Case, Gene, Molecule, Outcome, Promoter, Step } from './model';

export const PROMOTER_NAMES: Record<Promoter, BiText> = { ohne: L('fehlt', 'none'), mensch: L('Mensch', 'human'), bakterium: L('Bakterium', 'bacterial') };
export const GENE_NAMES: Record<Gene, BiText> = { ohne: L('fehlt', 'none'), introns: L('mit Introns', 'with introns'), cdna: L('ohne Introns', 'no introns') };
export const STEP_NAMES: Record<Step, BiText> = { '1': L('1 Einschleusen', '1 Insert'), '2': L('2 Auslesen', '2 Select'), '3': L('3 Vermehren', '3 Grow'), '4': L('4 Reinigen', '4 Purify') };
export const STEP_TEXT: Record<Step, BiText> = {
  '1': L('Der Plasmidring gelangt in einige Bakterien. Die meisten nehmen keinen auf.', 'The plasmid ring enters some bacteria. Most of them take up none.'),
  '2': L('Auf einem Nährboden mit Antibiotikum wachsen nur Bakterien mit dem Resistenzgen, also mit Plasmid.', 'On a medium with an antibiotic only bacteria with the resistance gene grow, so only those with the plasmid.'),
  '3': L('Im Bioreaktor vermehren sich die Bakterien und bauen die Vorstufe Proinsulin.', 'In the bioreactor the bacteria multiply and build the precursor proinsulin.'),
  '4': L('Das Protein wird von den Bakterien getrennt, zurechtgeschnitten und gereinigt. Im Medikament sind keine Bakterien.', 'The protein is separated from the bacteria, trimmed and purified. There are no bacteria in the medicine.'),
};
export const FAIL_TEXT: Record<Exclude<Outcome, 'ok'>, BiText> = {
  auslese: L('Keine Kolonie wächst. Ohne Resistenzgen sterben auch die Bakterien mit Plasmid.', 'No colony grows. Without the resistance gene even the bacteria with a plasmid die.'),
  gen: L('Die Bakterien wachsen, aber es entsteht kein Insulin. Das Gen fehlt.', 'The bacteria grow, but no insulin forms. The gene is missing.'),
  mrna: L('Die Bakterien wachsen, aber das Gen wird nicht abgelesen. Ihre RNA-Polymerase braucht einen Promotor vom Bakterium.', 'The bacteria grow, but the gene is not read. Their RNA polymerase needs a bacterial promoter.'),
  introns: L('Es entsteht ein falsches Protein. Bakterien können Introns nicht herausschneiden.', 'A wrong protein forms. Bacteria cannot cut out introns.'),
};
export const MOLECULE_NAMES: Record<Molecule, BiText> = { vorstufe: L('Vorstufe', 'Precursor'), phytoen: L('Phytoen', 'Phytoene'), lycopin: L('Lycopin', 'Lycopene'), carotin: L('Beta-Carotin', 'Beta-carotene') };
export const MOLECULE_HINT: Record<Molecule, BiText> = { vorstufe: L('farblos, im Korn', 'colourless, in the grain'), phytoen: L('farblos', 'colourless'), lycopin: L('rot', 'red'), carotin: L('gelborange', 'yellow-orange') };
export const ENZYME_NAMES: readonly BiText[] = [L('Enzym 1 (Gen aus Mais)', 'Enzyme 1 (gene from maize)'), L('Enzym 2 (Gen vom Bakterium)', 'Enzyme 2 (bacterial gene)'), L('Enzym 3 (hat der Reis selbst)', 'Enzyme 3 (rice has its own)')];

export const CASE_NAMES: Record<Case, BiText> = { soja: L('Soja', 'Soya'), mais: L('Bt-Mais', 'Bt maize'), reis: L('Goldener Reis', 'Golden Rice'), therapie: L('Gentherapie', 'Gene therapy') };
export const CASE_TEXT: Record<Case, BiText> = {
  soja: L('Diese Sojapflanzen überstehen ein Mittel, das alle Unkräuter tötet.', 'These soya plants survive a product that kills all weeds.'),
  mais: L('Dieser Mais bildet ein Bt-Protein gegen Raupen.', 'This maize makes a Bt protein against caterpillars.'),
  reis: L('Dieser Reis bildet im Korn Beta-Carotin.', 'This rice makes beta-carotene in its grains.'),
  therapie: L('Die Genschere verändert Blutstammzellen von Menschen mit Sichelzellkrankheit.', 'Gene scissors change blood stem cells of people with sickle cell disease.'),
};
export const CASE_PICS: Record<Case, string> = { soja: 'sojabohnen', mais: 'maispflanze', reis: 'reis-golden', therapie: 'mikropipette' };
export const SIDE_NAMES: Record<string, BiText> = { f: L('spricht dafür', 'in favour'), d: L('spricht dagegen', 'against'), o: L('noch offen', 'still open') };
export interface Card {
  /** Beleg (Ergebnis, das sich prüfen lässt) oder Wertung (was jemandem wichtig ist) */
  fact: boolean;
  text: BiText;
  short: BiText;
}
const c = (fact: boolean, sde: string, sen: string, de: string, en: string): Card => ({ fact, short: L(sde, sen), text: L(de, en) });
export const CARDS: Record<Case, readonly Card[]> = {
  soja: [
    c(true, 'Ertrag', 'Yield', 'Weniger Unkraut auf dem Feld hat zu höheren Erträgen beigetragen.', 'Fewer weeds in the field have contributed to higher yields.'),
    c(true, 'Resistente Unkräuter', 'Resistant weeds', 'In vielen Gegenden sind Unkräuter gegen das Mittel resistent geworden.', 'In many places weeds have become resistant to the product.'),
    c(false, 'Freie Wahl', 'Free choice', 'Landwirte sollen ihr Saatgut selbst wählen dürfen.', 'Farmers should be free to choose their seed.'),
    c(true, 'Mehr Spritzen', 'More spraying', 'Wo Unkräuter resistent sind, wird mehr oder öfter gespritzt.', 'Where weeds are resistant, more or more frequent spraying follows.'),
    c(true, 'Umwelt', 'Environment', 'Ein großer Bericht fand keinen sicheren Beweis, dass der Anbau selbst die Umwelt schädigt.', 'A large report found no conclusive proof that growing the crop itself harms the environment.'),
    c(false, 'Abhängigkeit', 'Dependence', 'Saatgut und Spritzmittel sollten nicht von denselben wenigen Firmen kommen.', 'Seed and spray should not come from the same few companies.'),
  ],
  mais: [
    c(true, 'Resistente Raupen', 'Resistant larvae', 'Ohne Ausweichflächen können Raupen resistent werden.', 'Without refuge areas caterpillars can become resistant.'),
    c(true, 'Weniger Gift', 'Less pesticide', '147 Studien zu veränderten Pflanzen fanden im Mittel 37 % weniger Pflanzenschutzmittel.', '147 studies of modified crops found 37% less pesticide on average.'),
    c(false, 'Natur lassen', 'Leave nature alone', 'Der Mensch sollte so wenig wie möglich in das Erbgut eingreifen.', 'People should interfere with the genome as little as possible.'),
    c(true, 'Lange wirksam', 'Long effective', 'Mit Ausweichflächen blieb der Maiszünsler über 20 Jahre lang meist empfindlich.', 'With refuge areas the corn borer mostly stayed sensitive for over 20 years.'),
    c(true, 'Ertrag unsicher', 'Yield uncertain', 'Einige Feldversuche fanden keinen gesicherten Mehrertrag.', 'Some field trials found no reliable increase in yield.'),
    c(false, 'Gesunde Felder', 'Healthy fields', 'Jedes Spritzen, das wegfällt, ist ein Gewinn für Mensch und Tier.', 'Every spraying that is avoided is a gain for people and animals.'),
  ],
  reis: [
    c(true, 'Vitamin A', 'Vitamin A', 'Der Körper kann aus Beta-Carotin Vitamin A bilden.', 'The body can make vitamin A from beta-carotene.'),
    c(true, 'Lagern', 'Storage', 'Beim Lagern an der Luft geht ein großer Teil des Beta-Carotins verloren.', 'During storage in air a large part of the beta-carotene is lost.'),
    c(true, 'Andere Wege', 'Other ways', 'Auch Gemüse, Obst und Vitaminkapseln helfen gegen den Mangel.', 'Vegetables, fruit and vitamin capsules also help against the deficiency.'),
    c(true, 'Tägliches Essen', 'Daily food', 'In vielen Gegenden essen Menschen ohnehin jeden Tag Reis.', 'In many regions people eat rice every day anyway.'),
    c(false, 'Ursache angehen', 'Tackle the cause', 'Man sollte die Armut bekämpfen und nicht eine einzelne Pflanze ändern.', 'We should fight poverty rather than change a single plant.'),
    c(false, 'Jede Hilfe zählt', 'Every help counts', 'Wenn es Kindern helfen kann, sollte man es nutzen.', 'If it can help children, it should be used.'),
  ],
  therapie: [
    c(true, 'Ergebnis', 'Result', 'In einer Studie blieben 29 von 30 Behandelten mindestens ein Jahr ohne schwere Schmerzkrisen.', 'In one study 29 of 30 people treated had no severe pain crises for at least a year.'),
    c(true, 'Belastung', 'Strain', 'Vorher zerstört eine starke Chemotherapie das alte Knochenmark.', 'Before that, strong chemotherapy destroys the old bone marrow.'),
    c(true, 'Nicht vererbt', 'Not inherited', 'Verändert werden Blutstammzellen, nicht Ei- oder Spermienzellen.', 'Blood stem cells are changed, not egg or sperm cells.'),
    c(true, 'Falsche Schnitte', 'Wrong cuts', 'Schnitte an falschen Stellen sind möglich. Die Behandelten werden 15 Jahre lang beobachtet.', 'Cuts in the wrong place are possible. The people treated are followed for 15 years.'),
    c(false, 'Leiden lindern', 'Relieve suffering', 'Schwer kranke Menschen sollen neue Wege nutzen dürfen.', 'Seriously ill people should be allowed to use new options.'),
    c(false, 'Gerechtigkeit', 'Fairness', 'Eine Behandlung, die nur wenige bezahlen können, ist ungerecht.', 'A treatment that only a few can afford is unfair.'),
  ],
};
