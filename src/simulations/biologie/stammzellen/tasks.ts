/** Übungsaufgaben „Stammzellen und Entwicklung“: sieben Arten je Niveau. */
import { groupThousands } from '../../../sim-core';
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { cellsAfter, course, divisionsFor, startOf, type Goal, type Start, type Stage } from './model';
import { GOAL, STAGE } from './names';

export type TaskKind = 'stadium' | 'teilungen' | 'potenz' | 'gene' | 'nachwachsen' | 'gewebe' | 'ips' | 'nachkommen' | 'ausbeute' | 'mindestens' | 'schalter' | 'faktoren' | 'blut' | 'recht';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['stadium', 'teilungen', 'potenz', 'gene', 'nachwachsen', 'gewebe', 'ips'],
  erhoeht: ['nachkommen', 'ausbeute', 'mindestens', 'schalter', 'faktoren', 'blut', 'recht'],
};
export type TaskFigure = { stage: Stage } | { cell: Goal | Start } | { photo: 'planarie' | 'axolotl' | 'frosch' | 'nabel' };

const big = (n: number, lang: 'de' | 'en'): string => groupThousands(num(n, lang, 0));

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  figure?: TaskFigure;
}

const POTENZ: readonly Pair[] = [
  { figure: { cell: 'zygote' }, q: L('Eine Zelle kann einen ganzen Organismus samt Mutterkuchen bilden. Wie heißt diese Fähigkeit?', 'A cell can form a whole organism including the placenta. What is this ability called?'), right: L('totipotent', 'totipotent'), wrong: [L('pluripotent', 'pluripotent'), L('multipotent', 'multipotent'), L('unipotent', 'unipotent')], why: L('Totipotent ist zum Beispiel die Zygote.', 'The zygote, for example, is totipotent.') },
  { figure: { cell: 'es' }, q: L('Embryonale Stammzellen können alle Zellen des Körpers bilden, aber allein keinen ganzen Menschen. Wie heißt das?', 'Embryonic stem cells can form all body cells but not a whole human on their own. What is this called?'), right: L('pluripotent', 'pluripotent'), wrong: [L('totipotent', 'totipotent'), L('multipotent', 'multipotent'), L('unipotent', 'unipotent')], why: L('Pluripotent: alle Körperzellen, aber nicht allein ein ganzer Organismus.', 'Pluripotent: all body cells, but not a whole organism on its own.') },
  { figure: { cell: 'blut' }, q: L('Blutstammzellen bilden rote und weiße Blutzellen und Blutplättchen. Wie nennt man sie?', 'Blood stem cells form red and white blood cells and platelets. What are they called?'), right: L('multipotent', 'multipotent'), wrong: [L('totipotent', 'totipotent'), L('pluripotent', 'pluripotent'), L('unipotent', 'unipotent')], why: L('Multipotent: mehrere Zelltypen einer Gruppe.', 'Multipotent: several cell types of one family.') },
  { figure: { cell: 'hautsz' }, q: L('Eine Stammzelle erneuert sich und bildet nur einen Zelltyp. Wie nennt man sie?', 'A stem cell renews itself and forms only one cell type. What is it called?'), right: L('unipotent', 'unipotent'), wrong: [L('totipotent', 'totipotent'), L('pluripotent', 'pluripotent'), L('multipotent', 'multipotent')], why: L('Unipotent: nur ein Zelltyp.', 'Unipotent: only one cell type.') },
];

const GENE: readonly Pair[] = [
  { figure: { cell: 'nerv' }, q: L('Eine Nervenzelle und eine Muskelzelle desselben Menschen sehen sehr verschieden aus. Warum?', 'A nerve cell and a muscle cell of the same person look very different. Why?'), right: L('Sie haben im Wesentlichen dasselbe Erbgut, nutzen aber verschiedene Gene.', 'They have essentially the same genetic material but use different genes.'), wrong: [L('Jede Zelle behält nur die Gene, die sie braucht, die anderen gehen verloren.', 'Each cell keeps only the genes it needs; the others are lost.'), L('Sie haben ganz unterschiedliches Erbgut.', 'They have completely different genetic material.'), L('Nur Nervenzellen besitzen Gene.', 'Only nerve cells have genes.')], why: L('Bei der Differenzierung wird das Erbgut unterschiedlich genutzt.', 'During differentiation the genetic material is used differently.') },
  { figure: { cell: 'muskel' }, q: L('Zwei Schaltergene hemmen einander. Was kann daraus entstehen?', 'Two switch genes inhibit each other. What can result?'), right: L('Aus gleichen Zellen können zwei stabile Zelltypen werden: eines der Gene ist aktiv, das andere kaum.', 'Identical cells can become two stable cell types: one gene is active, the other hardly.'), wrong: [L('Beide Gene werden immer gleich stark und bleiben es bei jedem Signal.', 'Both genes always become equally strong whatever the signal.'), L('Ein Gen wird aus der Zelle ausgeschieden.', 'One gene is excreted from the cell.'), L('Beide Gene werden gleichzeitig am stärksten aktiv.', 'Both genes become maximally active at the same time.')], why: L('Gegenseitige Hemmung verstärkt einen kleinen Vorsprung.', 'Mutual inhibition amplifies a small head start.') },
];

const REGEN: readonly Pair[] = [
  { figure: { photo: 'planarie' }, q: L('Eine Planarie wird quer in zwei Stücke geteilt. Was geschieht unter guten Bedingungen?', 'A planarian is cut across into two pieces. What happens under good conditions?'), right: L('Aus jedem Stück wächst ein vollständiges Tier.', 'Each piece grows into a complete animal.'), wrong: [L('Nur das Stück mit dem Kopf lebt weiter, das andere kann nichts nachbilden.', 'Only the head piece lives on; the other cannot rebuild anything.'), L('Die Stücke wachsen wieder zu einem Tier zusammen, ohne dass Neues entsteht.', 'The pieces simply join again without anything new forming.'), L('Beide Stücke bekommen nur eine Narbe.', 'Both pieces only form a scar.')], why: L('Planarien haben im ganzen Körper Stammzellen.', 'Planarians have stem cells throughout the body.') },
  { figure: { photo: 'axolotl' }, q: L('Was bildet sich beim Axolotl an der Wunde eines abgetrennten Beins?', 'What forms on the wound of an axolotl after a leg is lost?'), right: L('ein Blastem, aus dem ein neues Bein wächst', 'a blastema from which a new leg grows'), wrong: [L('nur eine dauerhafte Narbe', 'only a permanent scar'), L('eine neue befruchtete Eizelle', 'a new fertilised egg'), L('ein Mutterkuchen', 'a placenta')], why: L('Im Blastem teilen sich Zellen und bilden die Gewebe neu.', 'Cells in the blastema divide and rebuild the tissues.') },
];

const TISSUE: readonly Pair[] = [
  { q: L('Wo gibt es beim Erwachsenen Stammzellen, die ständig Zellen erneuern?', 'Where does an adult have stem cells that constantly renew cells?'), right: L('in Darm, Haut und Knochenmark', 'in the gut, skin and bone marrow'), wrong: [L('nirgends, Stammzellen gibt es nur im Embryo', 'nowhere, stem cells exist only in the embryo'), L('nur in den Haaren und Fingernägeln selbst', 'only in the hair and fingernails themselves'), L('nur in roten Blutzellen', 'only in red blood cells')], why: L('Diese Gewebe erneuern sich ein Leben lang.', 'These tissues are renewed throughout life.') },
  { figure: { photo: 'nabel' }, q: L('Welche Stammzellen enthält das Blut der Nabelschnur vor allem als Vorrat für die Blutbildung?', 'Which stem cells for making blood does umbilical cord blood contain?'), right: L('Blutstammzellen, sie sind multipotent', 'blood stem cells, which are multipotent'), wrong: [L('Zygoten, sie sind totipotent', 'zygotes, which are totipotent'), L('Hautstammzellen, sie sind unipotent', 'skin stem cells, which are unipotent'), L('nur fertige Nervenzellen', 'only mature nerve cells')], why: L('Blutstammzellen bilden die verschiedenen Blutzellen.', 'Blood stem cells form the different blood cells.') },
];

const IPS: readonly Pair[] = [
  { q: L('Was sind iPS-Zellen?', 'What are iPS cells?'), right: L('Körperzellen, die man mit Faktoren wieder pluripotent gemacht hat', 'body cells made pluripotent again with factors'), wrong: [L('Zellen, die direkt aus einer Blastozyste entnommen wurden', 'cells taken directly from a blastocyst'), L('befruchtete Eizellen', 'fertilised eggs'), L('Blutplättchen ohne Zellkern', 'platelets without a nucleus')], why: L('iPS steht für „induzierte pluripotente Stammzellen“.', 'iPS means “induced pluripotent stem cells”.') },
  { q: L('Welche Bedeutung haben iPS-Zellen für die Forschung?', 'Why are iPS cells important for research?'), right: L('Man erhält vielseitige Zellen aus Körperzellen, ohne dafür einen Embryo zu verwenden.', 'Versatile cells are obtained from body cells without using an embryo.'), wrong: [L('Sie heilen schon heute fast jede Krankheit.', 'They already cure almost every disease today.'), L('Sie entstehen aus fast allen Zellen eines Kulturgefäßes.', 'Almost every cell in a culture dish turns into one.'), L('Sie bilden nur eine einzige Art Zellen.', 'They form only a single kind of cell.')], why: L('Belegt sind bisher wenige Anwendungen, vieles ist Forschung.', 'So far few uses are established; much is still research.') },
];

const BLUT: readonly Goal[] = ['nerv', 'muskel', 'darm', 'haut'];

const RECHT: readonly Pair[] = [
  { q: L('Was gilt in Deutschland (Stand Januar 2027) für Einfuhr und Verwendung menschlicher embryonaler Stammzellen?', 'What applies in Germany (as of January 2027) to importing and using human embryonic stem cells?'), right: L('grundsätzlich verboten; für Forschung mit Genehmigung Ausnahmen mit Zellen, die vor dem 1. Mai 2007 gewonnen wurden', 'banned in principle; approved research may use cells derived before 1 May 2007'), wrong: [L('ohne jede Genehmigung erlaubt', 'allowed without any approval'), L('ausnahmslos verboten, auch für die Forschung', 'banned without exception, even for research'), L('erlaubt nur mit neu hier aus Embryonen gewonnenen Zellen', 'allowed only with cells newly derived from embryos here')], why: L('So regelt es § 4 Stammzellgesetz.', 'This is set out in section 4 of the Stem Cell Act.') },
  { q: L('Wer genehmigt in Deutschland die Forschung mit eingeführten embryonalen Stammzellen?', 'Who approves research with imported embryonic stem cells in Germany?'), right: L('das Robert Koch-Institut', 'the Robert Koch Institute'), wrong: [L('niemand, eine Genehmigung ist nicht nötig', 'nobody, no approval is needed'), L('jede Schule selbst', 'each school itself'), L('die Firma, die die Zellen verkauft', 'the company selling the cells')], why: L('Ohne diese Genehmigung bleibt die Verwendung verboten.', 'Without this approval use remains banned.') },
  { q: L('Darf man in Deutschland aus menschlichen Embryonen neue Stammzellen gewinnen (Stand Januar 2027)?', 'May new stem cells be derived from human embryos in Germany (as of January 2027)?'), right: L('nein, das verbietet das Embryonenschutzgesetz', 'no, the Embryo Protection Act forbids it'), wrong: [L('ja, ohne Einschränkung', 'yes, without restriction'), L('ja, in jedem Schullabor', 'yes, in any school lab'), L('ja, wenn man die Zellen verkauft', 'yes, if the cells are sold')], why: L('Die Gewinnung aus Embryonen ist verboten.', 'Derivation from embryos is banned.') },
];

const STAGES: readonly Stage[] = ['vier', 'blasto', 'zwei', 'morula', 'acht'];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.figure);
  };
  switch (kind) {
    case 'stadium': {
      const s = STAGES[round % STAGES.length]!;
      const others = mix(r, STAGES.filter((x) => x !== s)).slice(0, 3);
      return choice(L('Welches Stadium der frühen Entwicklung zeigt das Modell?', 'Which stage of early development does the model show?'), STAGE[s], others.map((x) => STAGE[x]), L(`Es ist das Stadium „${STAGE[s].de}“.`, `It is the stage “${STAGE[s].en}”.`), { s }, { stage: s });
    }
    case 'teilungen': {
      const n = pick(r, [3, 4, 5, 6, 10]);
      const x = cellsAfter(n);
      return numeric(L(`Eine Zygote teilt sich ${n}-mal nacheinander, alle Zellen teilen sich mit. Wie viele Zellen sind es höchstens?`, `A zygote divides ${n} times in a row, every cell takes part. How many cells are there at most?`), x, 0, '', L(`2^${n} = ${big(x, 'de')}`, `2^${n} = ${big(x, 'en')}`), { n });
    }
    case 'potenz':
      return ask(POTENZ);
    case 'gene':
      return ask(GENE);
    case 'nachwachsen':
      return ask(REGEN);
    case 'gewebe':
      return ask(TISSUE);
    case 'ips':
      return ask(IPS);
    case 'nachkommen': {
      const [stage, k] = pick(r, [
        ['2-Zell-Stadium', 2],
        ['4-Zell-Stadium', 4],
        ['8-Zell-Stadium', 8],
      ] as const);
      const x = 32 / k;
      return numeric(L(`Im ${stage} wird eine Zelle markiert. Alle Zellen teilen sich gleich oft weiter, keine stirbt. Wie viele von 32 Zellen stammen von ihr ab?`, `At the ${k}-cell stage one cell is marked. All cells divide equally often, none dies. How many of 32 cells descend from it?`), x, 0, '', L(`32 : ${k} = ${x}`, `32 ÷ ${k} = ${x}`), { k }, { stage: k === 2 ? 'zwei' : k === 4 ? 'vier' : 'acht' });
    }
    case 'ausbeute': {
      const cells = pick(r, [200_000, 500_000, 1_000_000, 2_000_000]);
      const per = pick(r, [1000, 10_000]);
      const x = cells / per;
      return numeric(L(`Aus ${big(cells, 'de')} Hautzellen entsteht je ${big(per, 'de')} Zellen eine iPS-Zelle. Wie viele iPS-Zellen sind das?`, `From ${big(cells, 'en')} skin cells, one iPS cell arises per ${big(per, 'en')} cells. How many iPS cells is that?`), x, 0, '', L(`${big(cells, 'de')} : ${big(per, 'de')} = ${big(x, 'de')}`, `${big(cells, 'en')} ÷ ${big(per, 'en')} = ${big(x, 'en')}`), { cells, per });
    }
    case 'mindestens': {
      const cells = pick(r, [20, 50, 100, 200, 500, 1000]);
      const n = divisionsFor(cells);
      return numeric(L(`Wie oft muss sich alles mindestens teilen, damit aus einer Zelle wenigstens ${big(cells, 'de')} Zellen werden können?`, `How many rounds of division are needed at least so that one cell can become at least ${big(cells, 'en')} cells?`), n, 0, '', L(`2^${n - 1} = ${big(2 ** (n - 1), 'de')} reicht nicht, 2^${n} = ${big(2 ** n, 'de')} reicht.`, `2^${n - 1} = ${big(2 ** (n - 1), 'en')} is not enough, 2^${n} = ${big(2 ** n, 'en')} is.`), { cells });
    }
    case 'schalter': {
      const sig = round % 2 === 0 ? pick(r, [10, 6]) : pick(r, [-10, -6]);
      const s = startOf(sig);
      const e = course(s).at(-1)!;
      const aWins = e.a > e.b;
      const A = L('Gen A stark aktiv, Gen B kaum', 'gene A strongly active, gene B hardly');
      const B = L('Gen B stark aktiv, Gen A kaum', 'gene B strongly active, gene A hardly');
      const f = (x: number, l: 'de' | 'en') => num(x, l, 2);
      return choice(
        L(`Zwei Schaltergene hemmen einander. Start: A = ${f(s.a, 'de')}, B = ${f(s.b, 'de')}. Was ist am Ende?`, `Two switch genes inhibit each other. Start: A = ${f(s.a, 'en')}, B = ${f(s.b, 'en')}. What is the end state?`),
        aWins ? A : B,
        [aWins ? B : A, L('beide Gene dauerhaft sehr stark aktiv', 'both genes permanently very active'), L('beide Gene ganz abgeschaltet', 'both genes switched off completely')],
        L(`Der kleine Vorsprung wird verstärkt: A endet bei etwa ${f(e.a, 'de')}, B bei etwa ${f(e.b, 'de')}.`, `The small head start is amplified: A ends at about ${f(e.a, 'en')}, B at about ${f(e.b, 'en')}.`),
        { sig },
      );
    }
    case 'faktoren':
      return round % 2 === 0
        ? choice(L('Welcher der vier Yamanaka-Faktoren ist ein Onkogen, kann also Krebs fördern?', 'Which of the four Yamanaka factors is an oncogene, that is, can promote cancer?'), L('c-Myc', 'c-Myc'), [L('Oct4', 'Oct4'), L('Sox2', 'Sox2'), L('Klf4', 'Klf4')], L('c-Myc ist ein Onkogen. Das ist ein Grund zur Vorsicht bei Anwendungen.', 'c-Myc is an oncogene. This is a reason for caution in applications.'), {})
        : choice(L('Welche vier Faktoren nutzten Takahashi und Yamanaka?', 'Which four factors did Takahashi and Yamanaka use?'), L('Oct4, Sox2, Klf4, c-Myc', 'Oct4, Sox2, Klf4, c-Myc'), [L('Insulin, Glucagon, Adrenalin, Cortisol', 'insulin, glucagon, adrenaline, cortisol'), L('Amylase, Pepsin, Lipase, Trypsin', 'amylase, pepsin, lipase, trypsin'), L('Adenin, Thymin, Guanin, Cytosin', 'adenine, thymine, guanine, cytosine')], L('Diese vier machten Hautzellen der Maus (2006) und des Menschen (2007) wieder pluripotent.', 'These four made skin cells of mice (2006) and humans (2007) pluripotent again.'), {});
    case 'blut': {
      const no = BLUT[round % BLUT.length]!;
      const yes = (['rot', 'weiss', 'platt'] as const).map((k) => GOAL[k]);
      return choice(L('Welcher Zelltyp entsteht im natürlichen Verlauf NICHT aus einer Blutstammzelle?', 'Which cell type does NOT naturally arise from a blood stem cell?'), GOAL[no], yes, L('Blutstammzellen bilden rote und weiße Blutzellen und Blutplättchen.', 'Blood stem cells form red and white blood cells and platelets.'), { no }, { cell: 'blut' });
    }
    case 'recht':
      return ask(RECHT);
  }
});
