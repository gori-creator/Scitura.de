/** Übungsaufgaben „Epigenetik“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import type { Animal } from './draw';
import { CELLS, EVIDENCE, CLAIMS, FIDELITY, GENES, kept, READS } from './model';
import { CELL, CLAIM, EVIDENCE_NAME, GENE } from './names';

export type TaskKind = 'gleich' | 'gen' | 'methyl' | 'acetyl' | 'katze' | 'biene' | 'gesichert' | 'ohne' | 'mit' | 'molekuele' | 'produkt' | 'schleife' | 'xzahl' | 'folge';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['gleich', 'gen', 'methyl', 'acetyl', 'katze', 'biene', 'gesichert'],
  erhoeht: ['ohne', 'mit', 'molekuele', 'produkt', 'schleife', 'xzahl', 'folge'],
};
export type TaskFigure = { pic: Animal };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: Animal;
}

const SAME: readonly Pair[] = [
  { q: L('Warum sehen eine Hautzelle und eine Nervenzelle desselben Menschen so verschieden aus?', 'Why do a skin cell and a nerve cell of the same person look so different?'), right: L('Sie lesen verschiedene Gene ab.', 'They read different genes.'), wrong: [L('Sie enthalten verschiedene Gene.', 'They contain different genes.'), L('Die Nervenzelle hat eine andere Basenfolge.', 'The nerve cell has a different base sequence.'), L('Die Hautzelle hat keine DNA.', 'The skin cell has no DNA.')], why: L('Beide haben (fast) die gleiche DNA. Unterschiedlich ist, welche Gene abgelesen werden.', 'Both have (almost) the same DNA. What differs is which genes are read.') },
  { q: L('Was verändert eine epigenetische Markierung?', 'What does an epigenetic mark change?'), right: L('wie gut ein Gen abgelesen werden kann', 'how well a gene can be read'), wrong: [L('die Reihenfolge der Basen', 'the order of the bases'), L('die Zahl der Chromosomen', 'the number of chromosomes'), L('den genetischen Code', 'the genetic code')], why: L('Methyl- und Acetylgruppen kommen hinzu oder werden entfernt. Die Basenfolge bleibt.', 'Methyl and acetyl groups are added or removed. The base sequence stays.') },
];
const METHYL: readonly Pair[] = [
  { q: L('Am Promotor eines Gens sitzen sehr viele Methylgruppen. Was ist am wahrscheinlichsten?', 'There are very many methyl groups at a gene’s promoter. What is most likely?'), right: L('Das Gen wird wenig abgelesen.', 'The gene is read little.'), wrong: [L('Das Gen wird besonders stark abgelesen.', 'The gene is read very strongly.'), L('Die Basenfolge ändert sich.', 'The base sequence changes.'), L('Die DNA wird gelöscht.', 'The DNA is deleted.')], why: L('Viel Methyl am Promotor geht meist mit dichtem Chromatin und wenig Ablesen einher (Regel mit Ausnahmen).', 'Much methyl at the promoter usually goes with dense chromatin and little reading (a rule with exceptions).') },
  { q: L('An welche Base hängt sich die Methylgruppe beim Menschen fast immer?', 'Which base does the methyl group almost always attach to in humans?'), right: L('an Cytosin vor Guanin (CG)', 'to cytosine before guanine (CG)'), wrong: [L('an jedes Thymin', 'to every thymine'), L('an Uracil', 'to uracil'), L('an die Ribosomen', 'to the ribosomes')], why: L('Diese Stellen heißen CpG-Stellen.', 'These places are called CpG sites.') },
];
const ACETYL: readonly Pair[] = [
  { q: L('Was bewirken Acetylgruppen an den Histonen meist?', 'What do acetyl groups on histones usually do?'), right: L('Die Verpackung wird lockerer, Gene lassen sich besser ablesen.', 'The packing loosens and genes can be read more easily.'), wrong: [L('Die DNA wird dichter gepackt.', 'The DNA is packed more tightly.'), L('Die Basenfolge wird länger.', 'The base sequence gets longer.'), L('Die Zelle teilt sich sofort.', 'The cell divides at once.')], why: L('Acetylgruppen schwächen die Anziehung zwischen Histonen und DNA.', 'Acetyl groups weaken the attraction between histones and DNA.') },
  { q: L('Woraus besteht ein Nukleosom?', 'What is a nucleosome made of?'), right: L('DNA, um acht Histone gewickelt', 'DNA wound around eight histones'), wrong: [L('acht Genen ohne Eiweiß', 'eight genes without protein'), L('zwei Ribosomen', 'two ribosomes'), L('RNA um einen Zellkern', 'RNA around a nucleus')], why: L('Etwa 147 Basenpaare liegen um einen Kern aus acht Histonen.', 'About 147 base pairs lie around a core of eight histones.') },
];
const CAT: readonly Pair[] = [
  { pic: 'schildpattkatze', q: L('Wie entstehen die orangen und schwarzen Flecken einer Schildpattkatze?', 'How do the orange and black patches of a tortoiseshell cat arise?'), right: L('Früh wird in jeder Zelle zufällig ein X stillgelegt, die Nachkommen behalten die Wahl.', 'Early on one X is silenced at random in each cell and the descendants keep the choice.'), wrong: [L('Die Katze hat in den Flecken verschiedene Basenfolgen, die neu entstehen.', 'New base sequences arise in the patches.'), L('Die Sonne färbt einzelne Haare.', 'The sun colours single hairs.'), L('Jede Zelle wechselt täglich ihr aktives X.', 'Each cell swaps its active X every day.')], why: L('Das Gen für Orange liegt auf dem X. Welches X aktiv ist, entscheidet über die Farbe des Flecks.', 'The orange gene lies on the X. Which X is active decides the colour of the patch.') },
  { pic: 'schildpattkatze', q: L('Warum sind Schildpattkatzen fast immer weiblich?', 'Why are tortoiseshell cats almost always female?'), right: L('Man braucht zwei X-Chromosomen mit verschiedenen Farbanlagen.', 'Two X chromosomes with different colour versions are needed.'), wrong: [L('Kater haben keine Haare mit Farbe.', 'Tomcats have no coloured hair.'), L('Kater haben kein X-Chromosom.', 'Tomcats have no X chromosome.'), L('Nur Weibchen haben Histone.', 'Only females have histones.')], why: L('Kater sind XY und haben nur ein X. Sehr selten gibt es XXY-Kater mit Schildpattfell.', 'Tomcats are XY and have only one X. Very rarely there are XXY tomcats with a tortoiseshell coat.') },
];
const BEE: readonly Pair[] = [
  { pic: 'bienenkoenigin', q: L('Im Versuch von 2008 wurde in Bienenlarven das Enzym Dnmt3 ausgeschaltet. Was geschah?', 'In the 2008 experiment the enzyme Dnmt3 was switched off in bee larvae. What happened?'), right: L('Viele Larven wurden Königinnen.', 'Many larvae became queens.'), wrong: [L('Alle Larven wurden Drohnen.', 'All larvae became drones.'), L('Die Basenfolge änderte sich.', 'The base sequence changed.'), L('Die Larven wuchsen nicht mehr.', 'The larvae stopped growing.')], why: L('Dnmt3 setzt Methylgruppen an die DNA. Ohne das Enzym verlief die Entwicklung oft wie nach Gelée royale.', 'Dnmt3 adds methyl groups to DNA. Without it development often went as after royal jelly.') },
  { pic: 'honigbiene', q: L('Eine weibliche Larve kann Königin oder Arbeiterin werden. Woran liegt das vor allem?', 'A female larva can become queen or worker. What mainly decides this?'), right: L('am Futter und daran, welche Gene abgelesen werden', 'the food and which genes are read'), wrong: [L('an verschiedenen Genen in der Eizelle', 'different genes in the egg'), L('an der Farbe der Wabe', 'the colour of the comb'), L('daran, ob das Ei befruchtet war', 'whether the egg was fertilised')], why: L('Beide entstehen aus befruchteten Eiern mit gleichen Möglichkeiten. Unbefruchtete Eier werden Drohnen.', 'Both come from fertilised eggs with the same options. Unfertilised eggs become drones.') },
];
const LOOPS: readonly Pair[] = [
  { q: L('Der Enhancer liegt weit vom Promotor entfernt. Wie kann ein Aktivator dort trotzdem wirken?', 'The enhancer lies far from the promoter. How can an activator there still act?'), right: L('Die DNA bildet eine Schleife.', 'The DNA forms a loop.'), wrong: [L('Der Enhancer wandert ans Ribosom.', 'The enhancer moves to the ribosome.'), L('Die DNA wird zerschnitten und neu verbunden.', 'The DNA is cut and joined again.'), L('Der Aktivator ändert die Basenfolge.', 'The activator changes the base sequence.')], why: L('Durch die Schleife kommen Aktivator, Vermittlerproteine und Polymerase zusammen.', 'The loop brings activator, mediator proteins and polymerase together.') },
  { q: L('Was unterscheidet die Genregulation bei Zellen mit Zellkern vom Lac-Operon der Bakterien?', 'How does gene regulation in cells with a nucleus differ from the bacterial lac operon?'), right: L('Viele Transkriptionsfaktoren, Enhancer und die Verpackung der DNA wirken zusammen.', 'Many transcription factors, enhancers and the packing of DNA act together.'), wrong: [L('Bei Zellen mit Kern gibt es keine Promotoren.', 'Cells with a nucleus have no promoters.'), L('Bakterien haben keine Gene.', 'Bacteria have no genes.'), L('Nur Bakterien bilden mRNA.', 'Only bacteria make mRNA.')], why: L('Histone, Markierungen und weit entfernte Schalter kommen hinzu.', 'Histones, marks and distant switches are added.') },
];
const SEQ: readonly Pair[] = [
  { q: L('Nach einer epigenetischen Veränderung wird die DNA sequenziert. Was findet man in der Basenfolge?', 'After an epigenetic change the DNA is sequenced. What do you find in the base sequence?'), right: L('keinen Unterschied', 'no difference'), wrong: [L('viele neue Basen', 'many new bases'), L('vertauschte Gene', 'swapped genes'), L('fehlende Chromosomen', 'missing chromosomes')], why: L('Epigenetische Markierungen sind Anhänge. Ein gewöhnliches Sequenzieren zeigt sie nicht.', 'Epigenetic marks are tags. Ordinary sequencing does not show them.') },
  { q: L('Was geschieht mit den meisten Methylgruppen in den Keimzellen und im frühen Embryo?', 'What happens to most methyl groups in germ cells and in the early embryo?'), right: L('Sie werden entfernt und später neu gesetzt.', 'They are removed and later set again.'), wrong: [L('Sie werden unverändert an alle Nachkommen weitergegeben.', 'They are passed unchanged to all offspring.'), L('Sie werden in die Basenfolge eingebaut.', 'They are built into the base sequence.'), L('Sie verdoppeln sich.', 'They double.')], why: L('Deshalb ist die Vererbung erworbener Markierungen beim Menschen schwer nachzuweisen.', 'That is why inheritance of acquired marks is hard to prove in humans.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pic: p.pic } : undefined);
  };
  switch (kind) {
    case 'gleich':
      return ask(SAME);
    case 'gen': {
      const c = CELLS[(round * 3 + 1) % CELLS.length]!;
      const right = GENE[READS[c]];
      return choice(
        L(`Vier Gene: Keratin, Neurofilament, Albumin, Myosin. Welches liest die ${CELL[c].de} im Modell stark ab?`, `Four genes: keratin, neurofilament, albumin, myosin. Which one does the ${CELL[c].en.toLowerCase()} read strongly in the model?`),
        right,
        GENES.filter((g) => g !== READS[c]).map((g) => GENE[g]),
        L(`${CELL[c].de}: ${right.de}. Die anderen drei Gene sind auch da, aber stumm.`, `${CELL[c].en}: ${right.en.toLowerCase()}. The other three genes are there too, but silent.`),
        { c },
      );
    }
    case 'methyl':
      return ask(METHYL);
    case 'acetyl':
      return ask(ACETYL);
    case 'katze':
      return ask(CAT);
    case 'biene':
      return ask(BEE);
    case 'gesichert': {
      const i = (round * 3 + 3) % CLAIMS.length;
      const right = CLAIMS[i]!;
      const cl = CLAIM[i]!;
      return choice(
        L(`Wie sicher ist das? „${cl.text.de}“`, `How certain is this? “${cl.text.en}”`),
        EVIDENCE_NAME[right],
        [...EVIDENCE.filter((e) => e !== right).map((e) => EVIDENCE_NAME[e]), L('das ist eine Veränderung der Basenfolge', 'it is a change of the base sequence')],
        cl.why,
        { i },
      );
    }
    case 'ohne': {
      const n = pick(r, [1, 2, 3, 4]);
      const x = kept(n, false) * 100;
      return numeric(
        L(`Ohne Erhaltungsenzym: Wie viel Prozent der Methylgruppen sind nach ${n} Teilungen noch da?`, `Without the maintenance enzyme: what percentage of the methyl groups is left after ${n} divisions?`),
        x,
        0.05,
        '%',
        L(`Nach jeder Teilung die Hälfte: 0,5 hoch ${n} = ${num(x, 'de', 2)} %`, `Half after each division: 0.5 to the power of ${n} = ${num(x, 'en', 2)} %`),
        { n },
      );
    }
    case 'mit': {
      const n = pick(r, [2, 5, 10, 20]);
      const x = kept(n, true) * 100;
      return numeric(
        L(`Einfaches Modell: Je Teilung bleiben ${num(FIDELITY * 100, 'de')} % der Markierungen. Wie viel Prozent sind es nach ${n} Teilungen? Runde auf ganze Prozent.`, `Simple model: ${num(FIDELITY * 100, 'en')} % of the marks remain per division. What percentage is left after ${n} divisions? Round to whole percent.`),
        Math.round(x),
        0.5,
        '%',
        L(`0,98 hoch ${n} = ${num(x / 100, 'de', 3)}, also etwa ${Math.round(x)} %`, `0.98 to the power of ${n} = ${num(x / 100, 'en', 3)}, so about ${Math.round(x)} %`),
        { n },
      );
    }
    case 'molekuele': {
      const n = pick(r, [2, 3, 4, 5]);
      return numeric(
        L(`Aus einem methylierten DNA-Molekül entstehen durch ${n} Verdopplungen ohne Erhaltungsenzym viele Moleküle. Wie viele davon tragen noch Methylgruppen?`, `One methylated DNA molecule is copied ${n} times without the maintenance enzyme. How many of the resulting molecules still carry methyl groups?`),
        2,
        0,
        '',
        L(`Es entstehen 2 hoch ${n} = ${2 ** n} Moleküle. Nur 2 davon enthalten je einen alten, methylierten Strang.`, `There are 2 to the power of ${n} = ${2 ** n} molecules. Only 2 of them contain one old, methylated strand each.`),
        { n },
      );
    }
    case 'produkt': {
      const o = pick(r, [20, 40, 60, 80]);
      const f = pick(r, [5, 20, 50]);
      const x = (o * f) / 100;
      return numeric(
        L(`Im Modell gilt: mRNA-Menge = Öffnungsgrad mal Wirkung der Faktoren. Öffnung ${o} %, Faktoren ${f} %. Wie viel Prozent mRNA sind das?`, `In the model: amount of mRNA = openness times effect of the factors. Openness ${o} %, factors ${f} %. What percentage of mRNA is that?`),
        x,
        0.05,
        '%',
        L(`${num(o / 100, 'de')} · ${num(f / 100, 'de', 2)} = ${num(x / 100, 'de', 2)}, also ${num(x, 'de')} %`, `${num(o / 100, 'en')} · ${num(f / 100, 'en', 2)} = ${num(x / 100, 'en', 2)}, so ${num(x, 'en')} %`),
        { o, f },
      );
    }
    case 'schleife':
      return ask(LOOPS);
    case 'xzahl': {
      const k = pick(r, [1, 2, 3, 4]);
      return numeric(
        L(`In einer Körperzelle eines Säugetiers liegen ${k} X-Chromosomen. Wie viele werden nach der Regel stillgelegt?`, `A body cell of a mammal contains ${k} X chromosomes. How many are silenced according to the rule?`),
        k - 1,
        0,
        '',
        L(`Ein X bleibt aktiv, alle weiteren werden weitgehend stillgelegt: ${k} − 1 = ${k - 1}. Dazu kommt: Die Wahl ist bei XX zufällig.`, `One X stays active, all others are largely silenced: ${k} − 1 = ${k - 1}. With XX the choice is random.`),
        { k },
      );
    }
    case 'folge':
      return ask(mix(r, SEQ));
  }
});
