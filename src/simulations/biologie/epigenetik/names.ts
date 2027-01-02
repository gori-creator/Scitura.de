/** Namen, die in Reglern, Bild und Aufgaben gleich sind. */
import { L, type BiText } from '../../../sim-core/bio';
import type { CellType, Evidence, Gene } from './model';

export const CELL: Record<CellType, BiText> = {
  haut: L('Hautzelle', 'Skin cell'),
  nerv: L('Nervenzelle', 'Nerve cell'),
  leber: L('Leberzelle', 'Liver cell'),
  muskel: L('Muskelzelle', 'Muscle cell'),
};
export const GENE: Record<Gene, BiText> = {
  keratin: L('Keratin', 'Keratin'),
  neurofilament: L('Neurofilament', 'Neurofilament'),
  albumin: L('Albumin', 'Albumin'),
  myosin: L('Myosin', 'Myosin'),
};
export const EVIDENCE_NAME: Record<Evidence, BiText> = {
  belegt: L('gut belegt', 'well established'),
  tier: L('beim Tier gezeigt', 'shown in animals'),
  offen: L('beim Menschen offen', 'open in humans'),
};

export interface Claim {
  text: BiText;
  why: BiText;
}

/** Aussagen 1…8 in der Reihenfolge von `CLAIMS` im Modell */
export const CLAIM: readonly Claim[] = [
  {
    text: L('Fast alle Körperzellen eines Menschen haben die gleiche DNA, lesen aber verschiedene Gene ab.', 'Almost all body cells of a human have the same DNA but read different genes.'),
    why: L('Das ist vielfach gezeigt. Ausnahmen sind zum Beispiel rote Blutkörperchen ohne Zellkern und manche Abwehrzellen.', 'This has been shown many times. Exceptions are, for example, red blood cells without a nucleus and some immune cells.'),
  },
  {
    text: L('Viele Methylgruppen am Promotor gehen meist mit wenig Ablesen einher.', 'Many methyl groups at a promoter usually go with little transcription.'),
    why: L('Das ist gut untersucht. Es ist eine Regel mit Ausnahmen. Im Inneren eines Gens kann Methylierung etwas anderes bedeuten.', 'This is well studied. It is a rule with exceptions. Inside a gene, methylation can mean something else.'),
  },
  {
    text: L('Bei Agouti-Mäusen verschiebt das Futter der Mutter die Fellfarben der Jungen.', 'In agouti mice the mother’s diet shifts the coat colours of the young.'),
    why: L('Gezeigt an einem besonderen Mausstamm. Auf den Menschen darf man das nicht einfach übertragen.', 'Shown in a special strain of mice. It cannot simply be applied to humans.'),
  },
  {
    text: L('Erlebnisse der Großeltern werden beim Menschen über Methylgruppen an die Enkel vererbt.', 'In humans, experiences of grandparents are passed to grandchildren through methyl groups.'),
    why: L('Das ist beim Menschen nicht nachgewiesen. Familien teilen auch Gene, Umwelt und Lebensweise. Das lässt sich schwer trennen.', 'This has not been proven in humans. Families also share genes, environment and way of life. That is hard to separate.'),
  },
  {
    text: L('In den Keimzellen und im frühen Embryo werden die meisten Methylierungen gelöscht.', 'In germ cells and in the early embryo most methylation marks are erased.'),
    why: L('Das ist bei Säugetieren gut belegt. Nur ein kleiner Teil der Markierungen bleibt erhalten.', 'This is well established in mammals. Only a small part of the marks remains.'),
  },
  {
    text: L('Bienenlarven ohne das Enzym Dnmt3 werden oft zu Königinnen.', 'Bee larvae without the enzyme Dnmt3 often become queens.'),
    why: L('Gezeigt 2008 an Honigbienen. Bienen-DNA trägt viel weniger Methylgruppen als menschliche.', 'Shown in honeybees in 2008. Bee DNA carries far fewer methyl groups than human DNA.'),
  },
  {
    text: L('Hunger in der Schwangerschaft wird beim Menschen epigenetisch bis zu den Enkeln weitergegeben.', 'In humans, hunger during pregnancy is passed on epigenetically to the grandchildren.'),
    why: L('Studien zu Hungerwintern finden Auffälligkeiten. Ob Epigenetik sie an Enkel weitergibt, ist offen.', 'Studies of famine winters find some effects. Whether epigenetics passes them to grandchildren is open.'),
  },
  {
    text: L('Bei weiblichen Säugetieren wird früh in jeder Zelle eines der beiden X-Chromosomen weitgehend stillgelegt.', 'In female mammals one of the two X chromosomes is largely silenced in every cell early on.'),
    why: L('Das ist gut belegt. Einige Gene auf dem stillen X werden trotzdem abgelesen.', 'This is well established. Some genes on the silent X are still read.'),
  },
];
