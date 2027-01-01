/** Namen und Texte „Stammbäume beim Menschen“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Before, Conflict, Finding, Mode, Sight, Test } from './model';

export const MODE_NAMES: Record<Mode, BiText> = {
  ad: L('autosomal-dominant', 'autosomal dominant'),
  ar: L('autosomal-rezessiv', 'autosomal recessive'),
  xd: L('X-chromosomal-dominant', 'X-linked dominant'),
  xr: L('X-chromosomal-rezessiv', 'X-linked recessive'),
};
export const MODE_SHORT: Record<Mode, BiText> = {
  ad: L('autosomal-dom.', 'autosomal dom.'),
  ar: L('autosomal-rez.', 'autosomal rec.'),
  xd: L('X-dominant', 'X dominant'),
  xr: L('X-rezessiv', 'X recessive'),
};
/** {a} {b} Eltern, {c} Kind, {m} Mutter, {v} Vater */
export const WHY: Record<Conflict['kind'], BiText> = {
  'doppelt-ohne': L('{a} und {b} zeigen das Merkmal nicht, ihr Kind {c} schon. Ein dominantes Allel wäre aber auch bei einem Elternteil sichtbar.', '{a} and {b} do not show the trait, their child {c} does. A dominant allele would be visible in one parent, too.'),
  'doppelt-mit': L('{a} und {b} zeigen beide das Merkmal, ihr Kind {c} nicht. Bei einem rezessiven Merkmal hätten beide Eltern nur Merkmalsallele zu vererben.', '{a} and {b} both show the trait, their child {c} does not. With a recessive trait both parents would have only trait alleles to pass on.'),
  'mutter-sohn': L('Mutter {m} zeigt das Merkmal, ihr Sohn {c} nicht. Beide X der Mutter trügen das Merkmalsallel, also auch das X des Sohns.', 'Mother {m} shows the trait, her son {c} does not. Both of her X chromosomes would carry the trait allele, so the son’s X would, too.'),
  'vater-tochter-ohne': L('Tochter {c} zeigt das Merkmal, ihr Vater {v} nicht. Von ihm bekommt sie aber sein einziges X, und das trüge das andere Allel.', 'Daughter {c} shows the trait, her father {v} does not. She gets his only X, and it would carry the other allele.'),
  'vater-tochter-mit': L('Vater {v} zeigt das Merkmal, seine Tochter {c} nicht. Sein einziges X geht an jede Tochter, sie müsste das Merkmal zeigen.', 'Father {v} shows the trait, his daughter {c} does not. His only X goes to every daughter, so she would have to show the trait.'),
  'sohn-ohne-mutter': L('Sohn {c} zeigt das Merkmal, seine Mutter {m} nicht. Sein X stammt aber von der Mutter, sie müsste das Merkmal auch zeigen.', 'Son {c} shows the trait, his mother {m} does not. His X comes from his mother, so she would have to show the trait, too.'),
};
export const RULE: Record<Mode, BiText> = {
  ad: L('Ein Merkmalsallel genügt. Das Gen liegt auf einem der Chromosomen 1 bis 22. Prüfe: Hat jedes Kind mit Merkmal ein Elternteil mit Merkmal?', 'One trait allele is enough. The gene is on one of the chromosomes 1 to 22. Check: does every child with the trait have a parent with the trait?'),
  ar: L('Nur zwei Merkmalsallele zeigen sich. Prüfe: Haben zwei Eltern mit Merkmal ein Kind ohne Merkmal?', 'Only two trait alleles show. Check: do two parents with the trait have a child without it?'),
  xd: L('Das Gen liegt auf dem X, ein Merkmalsallel genügt. Prüfe die Töchter der Väter mit Merkmal und die Mütter der Söhne mit Merkmal.', 'The gene is on the X, one trait allele is enough. Check the daughters of fathers with the trait and the mothers of sons with the trait.'),
  xr: L('Das Gen liegt auf dem X. Männer haben nur ein X, bei ihnen zeigt sich das Allel immer. Prüfe die Söhne der Mütter mit Merkmal und die Väter der Töchter mit Merkmal.', 'The gene is on the X. Men have only one X, so the allele always shows. Check the sons of mothers with the trait and the fathers of daughters with the trait.'),
};
export const FINDING_NAMES: Record<Finding, BiText> = {
  frau: L('46, XX: Frau', '46, XX: woman'),
  mann: L('46, XY: Mann', '46, XY: man'),
  trisomie21: L('47: Trisomie 21', '47: trisomy 21'),
  turner: L('45, X: Turner-Syndrom', '45, X: Turner syndrome'),
  klinefelter: L('47, XXY: Klinefelter', '47, XXY: Klinefelter'),
  triplex: L('47, XXX: Triple-X', '47, XXX: triple X'),
};
export const FINDING_TEXT: Record<Finding, BiText> = {
  frau: L('23 Paare, zwei X-Chromosomen. Von jedem Paar stammt ein Chromosom von der Mutter und eines vom Vater.', '23 pairs, two X chromosomes. One chromosome of each pair comes from the mother and one from the father.'),
  mann: L('22 Paare und die Geschlechtschromosomen X und Y. Das Y ist viel kleiner als das X und trägt nur wenige Gene.', '22 pairs and the sex chromosomes X and Y. The Y is much smaller than the X and carries only few genes.'),
  trisomie21: L('Chromosom 21 kommt dreimal vor: Down-Syndrom. Entwicklung und Gesundheit sind von Mensch zu Mensch sehr verschieden. Mit guter Förderung leben viele Erwachsene weitgehend selbstständig.', 'Chromosome 21 is present three times: Down syndrome. Development and health differ greatly from person to person. With good support many adults live largely independently.'),
  turner: L('Nur ein X-Chromosom. Betroffen sind Frauen: Sie sind oft kleiner und meist unfruchtbar. Die Intelligenz ist in der Regel nicht verändert.', 'Only one X chromosome. This affects women: they are often shorter and usually infertile. Intelligence is generally not affected.'),
  klinefelter: L('Zwei X und ein Y. Betroffen sind Männer: Sie bilden weniger Testosteron und meist keine Spermien. Viele erfahren erst bei Kinderwunsch davon.', 'Two X and one Y. This affects men: they produce less testosterone and usually no sperm. Many only find out when they want to have children.'),
  triplex: L('Drei X-Chromosomen. Die meisten Frauen merken davon nichts, denn zusätzliche X-Chromosomen werden in den Zellen weitgehend stillgelegt.', 'Three X chromosomes. Most women do not notice, because extra X chromosomes are largely switched off in the cells.'),
};
export const SIGHT_NAMES: Record<Sight, BiText> = {
  normal: L('ohne Sehschwäche', 'typical vision'),
  deutan: L('ohne grüne Zapfen', 'without green cones'),
  protan: L('ohne rote Zapfen', 'without red cones'),
};
export const SIGHT_TEXT: Record<Sight, BiText> = {
  normal: L('Drei Arten von Zapfen im Auge unterscheiden Rot und Grün. Die Zahl hebt sich ab.', 'Three types of cones in the eye tell red from green. The number stands out.'),
  deutan: L('Rot und Grün reizen die übrigen Zapfen fast gleich. Die Zahl verschwindet, die Beere hebt sich kaum vom Kelch ab.', 'Red and green stimulate the remaining cones almost equally. The number disappears, the berry hardly stands out from its sepals.'),
  protan: L('Rot wirkt dunkel und gelbbraun. Die Zahl ist höchstens an dunkleren Punkten zu erahnen.', 'Red looks dark and yellowish brown. At most, darker dots hint at the number.'),
};
export const BEFORE_NAMES: Record<Before, BiText> = {
  geschwister: L('Geschwister mit Merkmal', 'sibling with the trait'),
  allgemein: L('nichts bekannt', 'nothing known'),
  traeger: L('sicher Überträger', 'certain carrier'),
};
export const BEFORE_WHY: Record<Before, BiText> = {
  geschwister: L('Beide Eltern sind Aa. Ohne Merkmal bleiben AA, Aa, Aa: 2 von 3.', 'Both parents are Aa. Without the trait, AA, Aa, Aa remain: 2 in 3.'),
  allgemein: L('Anteil in der Bevölkerung, hier 1 von 25.', 'Share in the population, here 1 in 25.'),
  traeger: L('Zum Beispiel, weil ein Kind das Merkmal hat.', 'For example because a child has the trait.'),
};
export const TEST_NAMES: Record<Test, BiText> = {
  offen: L('kein Test', 'no test'),
  neg: L('Test negativ', 'test negative'),
  pos: L('Test positiv', 'test positive'),
};
