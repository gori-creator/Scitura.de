/** Übungsaufgaben „Klonen“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { count, lamb } from './model';
import type { TaskFigure } from './scene';

export type TaskKind = 'weg' | 'rechnen' | 'lamm' | 'reihe' | 'befruchtet' | 'stimmt' | 'erfolg' | 'gleich' | 'krank' | 'quote' | 'mito' | 'abgrenzen';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['weg', 'rechnen', 'lamm', 'befruchtet', 'reihe', 'stimmt'],
  erhoeht: ['gleich', 'erfolg', 'krank', 'quote', 'mito', 'abgrenzen'],
};
interface Item {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig: TaskFigure;
}
const pics = (...p: string[]): TaskFigure => ({ pics: p });
const WAY_Q = L('Wie vermehrt sich diese Pflanze hier?', 'How does this plant reproduce here?');
const WAYS: readonly Item[] = [
  { fig: pics('erdbeer-auslaeufer'), q: WAY_Q, right: L('ungeschlechtlich, durch Ausläufer', 'asexually, by runners'), wrong: [L('geschlechtlich, durch Samen', 'sexually, by seeds'), L('ungeschlechtlich, durch Knollen', 'asexually, by tubers'), L('geschlechtlich, durch Pollen', 'sexually, by pollen')], why: L('Am Ende des Ausläufers wächst eine Tochterpflanze mit demselben Erbgut.', 'A daughter plant with the same genes grows at the end of the runner.') },
  { fig: pics('kartoffel-keime'), q: L('Eine gekeimte Kartoffel kommt in die Erde. Was sind die neuen Knollen?', 'A sprouted potato is planted. What are the new tubers?'), right: L('Klone der Mutterknolle', 'clones of the mother tuber'), wrong: [L('Kinder zweier Elternpflanzen', 'offspring of two parent plants'), L('Samen der Kartoffel', 'seeds of the potato'), L('eine neue Art', 'a new species')], why: L('Es gab keine Befruchtung. Alle neuen Knollen haben das Erbgut der Mutterknolle.', 'There was no fertilisation. All new tubers have the genes of the mother tuber.') },
  { fig: pics('gewebekultur'), q: L('Was wächst in diesem Glas auf Nährboden?', 'What is growing on nutrient medium in this jar?'), right: L('Klone aus kleinen Pflanzenstücken', 'clones from small pieces of plant'), wrong: [L('Sämlinge aus vielen Samen', 'seedlings from many seeds'), L('Bakterienkolonien', 'colonies of bacteria'), L('Tierische Embryonen', 'animal embryos')], why: L('Bei der Gewebekultur wird ein Pflanzenstück immer wieder geteilt. Alle Pflänzchen sind erbgleich.', 'In tissue culture a piece of plant is divided again and again. All plantlets are genetically identical.') },
];
const TRIOS: readonly (readonly [number, number, number])[] = [[0, 1, 1], [1, 0, 0], [0, 1, 0], [1, 1, 0]];
const ORDER: readonly Item[] = [
  { fig: pics('zellkerntransfer'), q: L('Was geschieht beim Klonen eines Schafs zuerst mit der Eizelle?', 'What happens first to the egg cell when a sheep is cloned?'), right: L('Ihr Erbgut wird entfernt.', 'Its genetic material is removed.'), wrong: [L('Sie wird befruchtet.', 'It is fertilised.'), L('Sie wird in die Leihmutter gesetzt.', 'It is placed in the surrogate.'), L('Sie teilt sich achtmal.', 'It divides eight times.')], why: L('Erst danach kommt der Kern einer Körperzelle hinein.', 'Only then is the nucleus of a body cell put in.') },
  { fig: pics('zellkerntransfer', 'schaf-weiss'), q: L('Welche Reihenfolge stimmt beim Klonschaf?', 'Which order is correct for the cloned sheep?'), right: L('Kern übertragen, Embryo, Leihmutter, Geburt', 'nuclear transfer, embryo, surrogate, birth'), wrong: [L('Embryo, Kern übertragen, Geburt, Leihmutter', 'embryo, nuclear transfer, birth, surrogate'), L('Leihmutter, Embryo, Kern übertragen, Geburt', 'surrogate, embryo, nuclear transfer, birth'), L('Geburt, Embryo, Leihmutter, Kern übertragen', 'birth, embryo, surrogate, nuclear transfer')], why: L('Aus der Eizelle mit dem neuen Kern wächst ein Embryo. Die Leihmutter trägt ihn aus.', 'An embryo grows from the egg with the new nucleus. The surrogate carries it.') },
  { fig: { embryo: 8 }, q: L('Was geschieht bei der künstlichen Befruchtung nach diesem Stadium?', 'What happens in in vitro fertilisation after this stage?'), right: L('Der Embryo kommt in die Gebärmutter.', 'The embryo is placed in the womb.'), wrong: [L('Eizellen werden entnommen.', 'Egg cells are collected.'), L('Ei- und Samenzelle verschmelzen.', 'Egg and sperm fuse.'), L('Der Zellkern wird entfernt.', 'The nucleus is removed.')], why: L('Das Bild zeigt schon einen Embryo aus acht Zellen. Die Befruchtung liegt etwa drei Tage zurück.', 'The picture already shows an embryo of eight cells. Fertilisation was about three days ago.') },
];
const EGGS: readonly Item[] = [
  { fig: { eggs: true }, q: L('Welche Eizelle ist befruchtet?', 'Which egg cell is fertilised?'), right: L('Nummer 2', 'number 2'), wrong: [L('Nummer 1', 'number 1'), L('Nummer 3', 'number 3'), L('keine', 'none')], why: L('Sie hat zwei Vorkerne: einen von der Eizelle, einen von der Samenzelle.', 'It has two pronuclei: one from the egg, one from the sperm.') },
  { fig: { embryo: 4 }, q: L('Die Kerne in diesem Embryo sind zweifarbig. Was bedeutet das im Modell?', 'The nuclei in this embryo have two colours. What does this mean in the model?'), right: L('Das Erbgut stammt von zwei Menschen.', 'The genes come from two people.'), wrong: [L('Der Embryo ist ein Klon.', 'The embryo is a clone.'), L('Jede Zelle hat zwei Kerne.', 'Each cell has two nuclei.'), L('Die Zellen sind krank.', 'The cells are ill.')], why: L('Eine Hälfte kommt von der Eizelle, die andere von der Samenzelle.', 'One half comes from the egg, the other from the sperm.') },
  { fig: { embryo: 100 }, q: L('Wie heißt ein Embryo in diesem Stadium, etwa fünf Tage alt?', 'What is an embryo at this stage called, about five days old?'), right: L('Keimblase (Blastozyste)', 'blastocyst'), wrong: [L('Vorkern', 'pronucleus'), L('Eizelle', 'egg cell'), L('Plazenta', 'placenta')], why: L('Die Keimblase ist hohl. Innen liegt ein Haufen Zellen.', 'The blastocyst is hollow. A clump of cells lies inside.') },
];
const TRUE: readonly Item[] = [
  { fig: pics('erdbeer-auslaeufer', 'kartoffel'), q: L('„Klonen gibt es nur im Labor.“ Was stimmt?', '“Cloning only exists in the lab.” What is true?'), right: L('Viele Pflanzen klonen sich von selbst.', 'Many plants clone themselves.'), wrong: [L('Nur Tiere lassen sich klonen.', 'Only animals can be cloned.'), L('In der Natur gibt es keine Klone.', 'There are no clones in nature.'), L('Klone entstehen nur aus Samen.', 'Clones only come from seeds.')], why: L('Ausläufer und Knollen liefern erbgleiche Nachkommen. Auch eineiige Zwillinge sind Klone.', 'Runners and tubers give genetically identical offspring. Identical twins are clones too.') },
  { fig: pics('schaf-weiss'), q: L('Ein zehn Jahre altes Schaf wird geklont. Wie alt ist der Klon bei der Geburt?', 'A ten-year-old sheep is cloned. How old is the clone at birth?'), right: L('Er ist ein neugeborenes Lamm.', 'It is a newborn lamb.'), wrong: [L('Er ist zehn Jahre alt.', 'It is ten years old.'), L('Er ist fünf Jahre alt.', 'It is five years old.'), L('Er ist sofort ausgewachsen.', 'It is full-grown at once.')], why: L('Auch ein Klon beginnt als Embryo und wächst im Mutterleib.', 'A clone also starts as an embryo and grows in the womb.') },
  { fig: pics('schaf-schwarzkopf'), q: L('Welche Aufgabe hat die Leihmutter beim Klonen?', 'What does the surrogate do in cloning?'), right: L('Sie trägt den Embryo aus.', 'She carries the embryo.'), wrong: [L('Sie liefert den Zellkern.', 'She supplies the nucleus.'), L('Sie befruchtet die Eizelle.', 'She fertilises the egg.'), L('Sie bestimmt die Farbe des Lamms.', 'She determines the colour of the lamb.')], why: L('Ihr Erbgut kommt im Lamm nicht vor.', 'Her genes do not occur in the lamb.') },
];
const SAMES: readonly Item[] = [
  { fig: { pair: 2 }, q: L('Verglichen sind die Chromosomen zweier Tiere. Was sind sie?', 'The chromosomes of two animals are compared. What are they?'), right: L('Geschwister', 'siblings'), wrong: [L('Klon und Vorbild', 'clone and original'), L('eineiige Zwillinge', 'identical twins'), L('zweimal dasselbe Tier', 'the same animal twice')], why: L('Nur ein Teil der Chromosomen stimmt überein. Klone und eineiige Zwillinge hätten überall dieselben.', 'Only some chromosomes match. Clones and identical twins would have the same ones everywhere.') },
  { fig: { pair: 0 }, q: L('Alle Chromosomen stimmen überein. Was lässt sich daraus NICHT schließen?', 'All chromosomes match. What can NOT be concluded from this?'), right: L('Beide Tiere sind gleich alt.', 'Both animals are the same age.'), wrong: [L('Die Kern-DNA ist gleich.', 'The nuclear DNA is the same.'), L('Es können Klone sein.', 'They may be clones.'), L('Es sind keine gewöhnlichen Geschwister.', 'They are not ordinary siblings.')], why: L('Ein Klon kann Jahre nach seinem Vorbild geboren werden.', 'A clone can be born years after its original.') },
  { fig: { pair: 1 }, q: L('Warum unterscheiden sich auch erbgleiche Tiere ein wenig?', 'Why do genetically identical animals still differ a little?'), right: L('Umwelt und Zufall wirken mit.', 'Environment and chance play a part.'), wrong: [L('Ihre Gene tauschen sich täglich aus.', 'Their genes are exchanged every day.'), L('Sie haben verschieden viele Chromosomen.', 'They have different numbers of chromosomes.'), L('Nur eines hat DNA.', 'Only one of them has DNA.')], why: L('Nahrung, Mutterleib, Krankheiten und Zufall prägen ein Lebewesen mit.', 'Food, womb, diseases and chance also shape a living thing.') },
];
const ILL: readonly Item[] = [
  { fig: pics('kartoffel-keime', 'kartoffel'), q: L('Auf einem Feld stehen nur Klone einer Kartoffelsorte. Warum ist eine neue Krankheit hier besonders gefährlich?', 'Only clones of one potato variety grow in a field. Why is a new disease especially dangerous here?'), right: L('Ist eine Pflanze anfällig, sind es alle.', 'If one plant is susceptible, all are.'), wrong: [L('Klone haben kein Erbgut.', 'Clones have no genes.'), L('Klone wachsen nur im Labor.', 'Clones only grow in the lab.'), L('Die Krankheit verändert alle Gene.', 'The disease changes all genes.')], why: L('Gleiches Erbgut bedeutet gleiche Anfälligkeit. In einem gemischten Bestand überleben eher einige.', 'The same genes mean the same susceptibility. In a mixed stand some are more likely to survive.') },
  { fig: pics('erdbeer-auslaeufer', 'gewebekultur'), q: L('Eine Gärtnerei will viele Erdbeerpflanzen, die genau gleich schmecken. Was passt?', 'A nursery wants many strawberry plants that taste exactly the same. What fits?'), right: L('Vermehrung durch Ausläufer', 'propagation by runners'), wrong: [L('Aussaat von Samen', 'sowing seeds'), L('Kreuzung zweier Sorten', 'crossing two varieties'), L('Bestäubung durch Bienen', 'pollination by bees')], why: L('Nur ungeschlechtliche Vermehrung erhält das Erbgut der Sorte unverändert.', 'Only asexual reproduction keeps the genes of the variety unchanged.') },
  { fig: pics('kartoffel'), q: L('Welchen Vorteil hat die Vermehrung durch Samen bei wechselnder Umwelt?', 'What advantage does reproduction by seeds have in a changing environment?'), right: L('Die Nachkommen sind verschieden.', 'The offspring are different.'), wrong: [L('Alle Nachkommen sind gleich.', 'All offspring are the same.'), L('Es entstehen keine Mutationen.', 'No mutations occur.'), L('Die Pflanzen brauchen kein Wasser.', 'The plants need no water.')], why: L('Unter verschiedenen Nachkommen sind eher welche, die mit den neuen Bedingungen zurechtkommen.', 'Among different offspring some are more likely to cope with the new conditions.') },
];
const MITO: readonly Item[] = [
  { fig: pics('zellkerntransfer'), q: L('Woher stammen die meisten Mitochondrien eines Klonschafs?', 'Where do most mitochondria of a cloned sheep come from?'), right: L('aus der Eizelle', 'from the egg cell'), wrong: [L('aus der Leihmutter', 'from the surrogate'), L('aus dem Zellkern', 'from the nucleus'), L('aus einer Samenzelle', 'from a sperm cell')], why: L('Die große Eizelle enthält sehr viele Mitochondrien. Die kleine Körperzelle bringt nur wenige mit.', 'The large egg contains very many mitochondria. The small body cell brings only a few.') },
  { fig: { trio: [0, 1, 1] }, q: L('Kern von einem weißen Schaf, Eizelle von einem schwarzköpfigen. Wem gleicht die DNA der Mitochondrien?', 'Nucleus from a white sheep, egg from a black-headed one. Whom does the mitochondrial DNA resemble?'), right: L('dem schwarzköpfigen Schaf', 'the black-headed sheep'), wrong: [L('dem weißen Schaf', 'the white sheep'), L('genau zur Hälfte beiden', 'both, exactly half and half'), L('keinem von beiden', 'neither of them')], why: L('Mitochondrien haben eigene DNA. Fast alle kommen mit der Eizelle.', 'Mitochondria have their own DNA. Nearly all come with the egg.') },
  { fig: { pair: 2 }, q: L('Warum haben auch gewöhnliche Geschwister gleiche Mitochondrien-DNA?', 'Why do ordinary siblings have the same mitochondrial DNA too?'), right: L('Sie kommt von derselben Mutter.', 'It comes from the same mother.'), wrong: [L('Sie kommt von beiden Eltern gemischt.', 'It comes mixed from both parents.'), L('Sie liegt auf dem Y-Chromosom.', 'It lies on the Y chromosome.'), L('Sie entsteht erst nach der Geburt.', 'It only forms after birth.')], why: L('Mitochondrien werden fast nur über die Eizelle vererbt.', 'Mitochondria are inherited almost only through the egg cell.') },
];
const LIMIT: readonly Item[] = [
  { fig: { eggs: true }, q: L('Warum ist künstliche Befruchtung kein Klonen?', 'Why is in vitro fertilisation not cloning?'), right: L('Erbgut von Ei- und Samenzelle mischt sich.', 'Genes of egg and sperm mix.'), wrong: [L('Sie geschieht im Labor.', 'It takes place in the lab.'), L('Die Eizelle hat keinen Kern.', 'The egg has no nucleus.'), L('Es entstehen immer Zwillinge.', 'Twins always result.')], why: L('Beim Klonen kommt der ganze Kern aus einer Körperzelle. Nichts wird neu gemischt.', 'In cloning the whole nucleus comes from a body cell. Nothing is newly mixed.') },
  { fig: pics('zellkerntransfer'), q: L('Welche Zelle liefert beim Klonschaf den Kern?', 'Which cell supplies the nucleus for a cloned sheep?'), right: L('eine Körperzelle mit doppeltem Chromosomensatz', 'a body cell with a double set of chromosomes'), wrong: [L('eine Samenzelle mit einfachem Chromosomensatz', 'a sperm cell with a single set of chromosomes'), L('eine rote Blutzelle ohne Kern', 'a red blood cell without nucleus'), L('die Eizelle selbst', 'the egg cell itself')], why: L('Die Körperzelle hat schon alle Chromosomen. Eine Befruchtung ist nicht nötig.', 'The body cell already has all chromosomes. No fertilisation is needed.') },
  { fig: { embryo: 2 }, q: L('Ein Embryo trennt sich in zwei Hälften, aus beiden wächst ein Kind. Was entsteht?', 'An embryo splits into two halves and a child grows from each. What results?'), right: L('eineiige Zwillinge, also natürliche Klone', 'identical twins, that is natural clones'), wrong: [L('zweieiige Zwillinge', 'fraternal twins'), L('Geschwister mit halb gleichem Erbgut', 'siblings with half the same genes'), L('zwei Kinder mit je halbem Chromosomensatz', 'two children with half a set of chromosomes each')], why: L('Beide Hälften haben dasselbe Erbgut aus einer befruchteten Eizelle.', 'Both halves have the same genes from one fertilised egg.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Item[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  switch (kind) {
    case 'weg':
      return ask(WAYS);
    case 'reihe':
      return ask(ORDER);
    case 'befruchtet':
      return ask(EGGS);
    case 'stimmt':
      return ask(TRUE);
    case 'gleich':
      return ask(SAMES);
    case 'krank':
      return ask(ILL);
    case 'mito':
      return ask(MITO);
    case 'abgrenzen':
      return ask(LIMIT);
    case 'rechnen': {
      const k = round % 3;
      const g = k === 1 ? pick(r, [2, 3]) : pick(r, [2, 3, 4]);
      const m = [3, 8, 4][k]!;
      const x = count(k, g);
      const one = [L('einer Erdbeerpflanze', 'one strawberry plant'), L('einer Kartoffelknolle', 'one potato tuber'), L('einem Glas Gewebekultur', 'one jar of tissue culture')][k]!;
      return numeric(
        L(`Aus ${one.de} werden in jeder Runde ${m} neue. Jede neue macht wieder ${m}. Wie viele sind es nach ${g} Runden?`, `In each round ${one.en} becomes ${m} new ones. Each new one again makes ${m}. How many are there after ${g} rounds?`),
        x,
        0.1,
        '',
        L(`${Array(g).fill(m).join(' · ')} = ${x}`, `${Array(g).fill(m).join(' × ')} = ${x}`),
        { m, g },
        pics(['erdbeer-auslaeufer', 'kartoffel-keime', 'gewebekultur'][k]!),
      );
    }
    case 'lamm': {
      const t = TRIOS[round % TRIOS.length]!;
      const head = lamb(...t);
      const a = L('einen weißen Kopf', 'a white head');
      const b = L('einen schwarzen Kopf', 'a black head');
      return choice(
        L('Der Kern stammt vom ersten Schaf, die Eizelle vom zweiten, das dritte trägt aus. Was bekommt das Lamm?', 'The nucleus comes from the first sheep, the egg from the second, the third one carries. What will the lamb have?'),
        head ? b : a,
        [head ? a : b, L('einen halb weißen, halb schwarzen Kopf', 'a half white, half black head'), L('das ist reiner Zufall', 'that is pure chance')],
        L('Das Aussehen folgt dem Kern. Er stammt vom ersten Schaf.', 'The looks follow the nucleus. It comes from the first sheep.'),
        { kern: t[0] },
        { trio: t },
      );
    }
    case 'erfolg': {
      const [n, e, l] = [[277, 29, 1], [500, 60, 4], [400, 50, 2]][round % 3]!;
      const late = r() < 0.5;
      const x = (100 * (late ? l! : e!)) / n!;
      const real = round % 3 === 0;
      const intro = real ? L(`Bei Dolly gab es ${n} Kernübertragungen, ${e} Embryonen und ${l} Lamm.`, `With Dolly there were ${n} nuclear transfers, ${e} embryos and ${l} lamb.`) : L(`In einem gedachten Versuch gibt es ${n} Kernübertragungen, ${e} Embryonen und ${l} Lämmer.`, `In an imagined experiment there are ${n} nuclear transfers, ${e} embryos and ${l} lambs.`);
      return numeric(
        L(`${intro.de} Wie viel Prozent der Übertragungen führten zu ${late ? 'einer Geburt' : 'einem Embryo'}? (eine Nachkommastelle)`, `${intro.en} What percentage of the transfers led to ${late ? 'a birth' : 'an embryo'}? (one decimal place)`),
        x,
        0.06,
        '%',
        L(`${late ? l : e} : ${n} · 100 % ≈ ${num(x, 'de', 1)} %`, `${late ? l : e} ÷ ${n} × 100% ≈ ${num(x, 'en', 1)}%`),
        { n: n!, a: late ? l! : e! },
        pics('zellkerntransfer', 'schaf-weiss'),
      );
    }
    case 'quote': {
      const p = pick(r, [20, 25]);
      const n = [400, 200, 600][round % 3]!;
      const x = (n * p) / 100;
      return numeric(
        L(`Im Mittel führt eine Übertragung in ${p} % der Fälle zu einer Geburt. Wie viele Geburten sind bei ${n} Übertragungen zu erwarten?`, `On average a transfer leads to a birth in ${p}% of cases. How many births are to be expected from ${n} transfers?`),
        x,
        0.1,
        '',
        L(`${n} · ${p} : 100 = ${x}. Im Einzelfall hängt es stark vom Alter ab.`, `${n} × ${p} ÷ 100 = ${x}. In the single case it depends strongly on age.`),
        { n, p },
        { embryo: 100 },
      );
    }
  }
});
