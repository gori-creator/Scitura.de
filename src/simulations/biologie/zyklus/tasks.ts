/** Übungsaufgaben „Pubertät, Zyklus und Schwangerschaft“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { HORMONES, massAt, ovulation, PASSAGE, RATES, STAGES, SUBSTANCES, type Hormone, type Stage, type Substance } from './model';
import { SUB_NAMES } from './scene-kind';
import { M_NAMES } from './scene-leben';
import { H_NAMES, S_NAMES } from './scene-zyklus';

export type TaskKind = 'organ' | 'stadium' | 'plazenta' | 'aussage' | 'eisprung' | 'zunahme' | 'schutz' | 'hormon' | 'kurve' | 'teilung' | 'chromosom' | 'pearl' | 'regelung' | 'zyklustag';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['organ', 'stadium', 'eisprung', 'plazenta', 'aussage', 'zunahme', 'schutz'],
  erhoeht: ['hormon', 'kurve', 'teilung', 'regelung', 'pearl', 'zyklustag', 'chromosom'],
};

export type TaskFigure = { type: 'germ'; stage: Stage } | { type: 'curve'; hormone: Hormone } | { type: 'substance'; sub: Substance };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}

const ORGANS: readonly { name: BiText; job: BiText }[] = [
  { name: L('Eierstock', 'Ovary'), job: L('Hier reifen Eizellen.', 'Egg cells mature here.') },
  { name: L('Eileiter', 'Fallopian tube'), job: L('Hier wird die Eizelle meist befruchtet.', 'The egg cell is usually fertilised here.') },
  { name: L('Gebärmutter', 'Uterus'), job: L('Hier wächst das Ungeborene heran.', 'The unborn child grows here.') },
  { name: L('Hoden', 'Testicle'), job: L('Hier entstehen Spermien und Testosteron.', 'Sperm cells and testosterone are made here.') },
  { name: L('Plazenta', 'Placenta'), job: L('Hier werden Stoffe zwischen Mutter und Kind ausgetauscht.', 'Substances are exchanged between mother and child here.') },
  { name: L('Hirnanhangdrüse', 'Pituitary gland'), job: L('Sie gibt die Hormone FSH und LH ab.', 'It releases the hormones FSH and LH.') },
];
const RIGHT = [
  L('Die Pubertät beginnt nicht bei allen im gleichen Alter.', 'Puberty does not start at the same age for everyone.'),
  L('Ein Zyklus kann kürzer oder länger als 28 Tage sein.', 'A cycle can be shorter or longer than 28 days.'),
  L('Der Eisprung kann sich von Zyklus zu Zyklus verschieben.', 'Ovulation can shift from cycle to cycle.'),
  L('Spermien können im Körper mehrere Tage überleben.', 'Sperm cells can survive in the body for several days.'),
  L('Die tiefere Stimme entsteht, weil der Kehlkopf wächst.', 'The deeper voice develops because the larynx grows.'),
] as const;
const WRONG = [
  L('Wer spät in die Pubertät kommt, ist krank.', 'Anyone who starts puberty late is ill.'),
  L('Die Eizelle ist eine ganze Woche lang befruchtbar.', 'The egg cell can be fertilised for a whole week.'),
  L('Das Blut von Mutter und Kind vermischt sich in der Plazenta.', 'The blood of mother and child mixes in the placenta.'),
  L('Die Eizelle wird in der Gebärmutter gebildet.', 'The egg cell is made in the uterus.'),
  L('Jeder Zyklus dauert genau 28 Tage.', 'Every cycle lasts exactly 28 days.'),
  L('Das Ungeborene atmet mit der Lunge das Fruchtwasser.', 'The unborn child breathes amniotic fluid to get oxygen.'),
] as const;
const PROTECT: readonly Pair[] = [
  {
    q: L('Welche Methode verringert auch das Risiko sexuell übertragbarer Infektionen?', 'Which method also lowers the risk of sexually transmitted infections?'),
    right: M_NAMES.kondom,
    wrong: [M_NAMES.pille, M_NAMES.spirale, M_NAMES.tage],
    why: L('Nur das Kondom bildet eine Barriere für viele Erreger.', 'Only the condom forms a barrier to many pathogens.'),
  },
  {
    q: L('Wie wirkt die Pille vor allem?', 'How does the pill mainly work?'),
    right: L('Sie verhindert den Eisprung.', 'It prevents ovulation.'),
    wrong: [L('Sie tötet Krankheitserreger.', 'It kills pathogens.'), L('Sie verschließt die Eierstöcke.', 'It closes the ovaries.'), L('Sie löst die Gebärmutter auf.', 'It dissolves the uterus.')],
    why: L('Ihre Hormone hemmen FSH und LH. Ohne LH-Gipfel gibt es keinen Eisprung.', 'Its hormones inhibit FSH and LH. Without the LH peak there is no ovulation.'),
  },
  {
    q: L('Warum ist das Zählen der Tage allein unsicher?', 'Why is counting days alone unreliable?'),
    right: L('Der Eisprung verschiebt sich, zum Beispiel bei Stress oder Krankheit.', 'Ovulation shifts, for example with stress or illness.'),
    wrong: [L('Die Eizelle lebt zwei Wochen.', 'The egg cell lives for two weeks.'), L('Spermien leben nur wenige Minuten.', 'Sperm cells live for only a few minutes.'), L('Es gibt jeden Tag einen Eisprung.', 'Ovulation happens every day.')],
    why: L('Man weiß erst hinterher genau, wann der Eisprung war.', 'The exact time of ovulation is only known afterwards.'),
  },
];
const ROLE: Record<Hormone, BiText> = {
  fsh: L('Es lässt Follikel im Eierstock reifen.', 'It makes follicles mature in the ovary.'),
  lh: L('Sein steiler Gipfel löst den Eisprung aus.', 'Its steep peak triggers ovulation.'),
  oestrogen: L('Es lässt die Schleimhaut in der ersten Zyklushälfte wachsen.', 'It makes the lining grow in the first half of the cycle.'),
  progesteron: L('Es kommt aus dem Gelbkörper und erhält die Schleimhaut.', 'It comes from the corpus luteum and maintains the lining.'),
};
const SHAPE: Record<Hormone, BiText> = {
  fsh: L('FSH hat einen flachen Gipfel am Anfang und einen zweiten vor dem Eisprung.', 'FSH has a flat peak at the start and a second one before ovulation.'),
  lh: L('LH bleibt niedrig und steigt nur kurz vor dem Eisprung steil an.', 'LH stays low and only rises steeply just before ovulation.'),
  oestrogen: L('Östrogen hat einen hohen Gipfel vor dem Eisprung und einen flacheren danach.', 'Oestrogen has a high peak before ovulation and a flatter one after it.'),
  progesteron: L('Progesteron steigt erst nach dem Eisprung an.', 'Progesterone only rises after ovulation.'),
};
const CONTROL: readonly Pair[] = [
  {
    q: L('Der Keim nistet sich ein. Warum bleibt die nächste Blutung aus?', 'The embryo implants. Why does the next period not come?'),
    right: L('HCG erhält den Gelbkörper, das Progesteron bleibt hoch.', 'hCG maintains the corpus luteum, progesterone stays high.'),
    wrong: [L('Die Eierstöcke lösen sich auf.', 'The ovaries dissolve.'), L('Das Progesteron sinkt auf null.', 'Progesterone falls to zero.'), L('LH steigt jeden Tag weiter an.', 'LH keeps rising every day.')],
    why: L('Nur wenn das Progesteron sinkt, wird die Schleimhaut abgegeben.', 'The lining is only shed when progesterone falls.'),
  },
  {
    q: L('Ohne Befruchtung bildet sich der Gelbkörper zurück. Was folgt?', 'Without fertilisation the corpus luteum breaks down. What follows?'),
    right: L('Das Progesteron sinkt, die Schleimhaut wird abgegeben.', 'Progesterone falls, the lining is shed.'),
    wrong: [L('Das Progesteron steigt, die Schleimhaut wächst weiter.', 'Progesterone rises, the lining keeps growing.'), L('Sofort folgt ein zweiter Eisprung.', 'A second ovulation follows at once.'), L('Das Östrogen bleibt auf dem Höchstwert.', 'Oestrogen stays at its highest value.')],
    why: L('Der Gelbkörper ist die Quelle des Progesterons. Fehlt es, beginnt die Menstruation.', 'The corpus luteum is the source of progesterone. Without it menstruation begins.'),
  },
  {
    q: L('Schwangerschaftstests weisen HCG nach. Woher stammt dieses Hormon?', 'Pregnancy tests detect hCG. Where does this hormone come from?'),
    right: L('aus den äußeren Zellen des eingenisteten Keims', 'from the outer cells of the implanted embryo'),
    wrong: [L('aus der Hirnanhangdrüse', 'from the pituitary gland'), L('aus dem Follikel vor dem Eisprung', 'from the follicle before ovulation'), L('aus den Spermien', 'from the sperm cells')],
    why: L('Darum kann ein Test erst nach der Einnistung anschlagen.', 'That is why a test can only be positive after implantation.'),
  },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const d = (x: number, k = 0) => num(x, 'de', k);
  const e = (x: number, k = 0) => num(x, 'en', k);
  switch (kind) {
    case 'organ': {
      const o = ORGANS[(round * 5) % ORGANS.length]!;
      return choice(L(`Welches Organ ist gemeint? ${o.job.de}`, `Which organ is meant? ${o.job.en}`), o.name, mix(r, ORGANS.filter((x) => x !== o)).slice(0, 3).map((x) => x.name), L(`${o.name.de}: ${o.job.de}`, `${o.name.en}: ${o.job.en}`));
    }
    case 'stadium': {
      const s = STAGES[1 + ((round * 3) % 7)]!;
      const no = mix(r, STAGES.filter((x) => x !== s && x.id !== 'einnistung' && !(s.id === 'einnistung' && x.id === 'blastozyste'))).slice(0, 3);
      const q = s.id === 'einnistung' ? STAGES[6]! : s;
      const wrong = no.filter((x) => x !== q).slice(0, 2);
      return choice(L('Welches Stadium zeigt das Bild?', 'Which stage does the picture show?'), S_NAMES[q.id], wrong.map((x) => S_NAMES[x.id]), L(`${S_NAMES[q.id].de}, etwa ab Tag ${d(q.from, 1)} nach dem Eisprung.`, `${S_NAMES[q.id].en}, from about day ${e(q.from, 1)} after ovulation.`), { stage: q.id }, { type: 'germ', stage: q.id });
    }
    case 'eisprung': {
      const len = 24 + Math.floor(r() * 12);
      const a = ovulation(len);
      return numeric(L(`Ein Zyklus dauert ${len} Tage. Im Modell liegt der Eisprung 14 Tage vor der nächsten Blutung. An welchem Zyklustag ist er etwa?`, `A cycle lasts ${len} days. In the model ovulation is 14 days before the next period. On about which day of the cycle is it?`), a, 0, '', L(`${len} − 14 = ${a}. Das ist nur ein Durchschnitt und zur Verhütung nicht sicher genug.`, `${len} − 14 = ${a}. This is only an average and not reliable enough for contraception.`), { len });
    }
    case 'plazenta': {
      const s = SUBSTANCES[(round * 2) % SUBSTANCES.length]!;
      const ways = { kind: L('von der Mutter zum Kind', 'from mother to child'), mutter: L('vom Kind zur Mutter', 'from child to mother'), nein: L('gar nicht', 'not at all') };
      const way = PASSAGE[s];
      return choice(L(`Auf welchem Weg geht dieser Stoff vor allem durch die Plazenta: ${SUB_NAMES[s].de}?`, `Which way does this substance mainly pass through the placenta: ${SUB_NAMES[s].en}?`), ways[way], (['kind', 'mutter', 'nein'] as const).filter((x) => x !== way).map((x) => ways[x]), way === 'nein' ? L('Blutzellen sind zu groß für die Trennwand.', 'Blood cells are too large for the barrier.') : way === 'kind' ? (s === 'alkohol' ? L('Die Plazenta hält Alkohol nicht auf. Darum schadet er auch dem Kind.', 'The placenta does not stop alcohol. That is why it harms the child too.') : L('Das Kind braucht ihn und kann ihn nicht selbst aufnehmen oder bilden.', 'The child needs it and cannot take it in or make it by itself.')) : L('Es ist ein Abfallstoff, den die Mutter ausscheidet.', 'It is a waste product that the mother gets rid of.'), { sub: s }, { type: 'substance', sub: s });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), RIGHT[round % RIGHT.length]!, mix(r, WRONG).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'zunahme': {
      const w = pick(r, [20, 24, 28, 32, 36]);
      const a = massAt(w);
      const b = massAt(w + 4);
      return numeric(L(`In Woche ${w} wiegt ein Ungeborenes etwa ${d(a)} g, in Woche ${w + 4} etwa ${d(b)} g. Wie viel Gramm nimmt es im Durchschnitt pro Woche zu?`, `In week ${w} an unborn child has a mass of about ${e(a)} g, in week ${w + 4} about ${e(b)} g. How many grams does it gain per week on average?`), (b - a) / 4, 0.5, 'g', L(`(${d(b)} g − ${d(a)} g) : 4 = ${d((b - a) / 4)} g pro Woche`, `(${e(b)} g − ${e(a)} g) : 4 = ${e((b - a) / 4)} g per week`), { w });
    }
    case 'schutz': {
      const p = PROTECT[round % PROTECT.length]!;
      return choice(p.q, p.right, p.wrong, p.why);
    }
    case 'hormon': {
      const h = HORMONES[(round * 3 + 1) % 4]!;
      return choice(L(`Welches Hormon ist gemeint? ${ROLE[h].de}`, `Which hormone is meant? ${ROLE[h].en}`), H_NAMES[h], HORMONES.filter((x) => x !== h).map((x) => H_NAMES[x]), L(`${H_NAMES[h].de}: ${ROLE[h].de}`, `${H_NAMES[h].en}: ${ROLE[h].en}`));
    }
    case 'kurve': {
      const h = HORMONES[round % 4]!;
      return choice(L('Zu welchem Hormon gehört diese Kurve? Der Eisprung ist an Tag 14.', 'Which hormone does this curve belong to? Ovulation is on day 14.'), H_NAMES[h], HORMONES.filter((x) => x !== h).map((x) => H_NAMES[x]), SHAPE[h], { h }, { type: 'curve', hormone: h });
    }
    case 'teilung': {
      const n = 3 + Math.floor(r() * 5);
      return numeric(L(`Eine befruchtete Eizelle teilt sich, und alle Zellen teilen sich gleich oft. Wie viele Zellen sind es nach ${n} Teilungsrunden?`, `A fertilised egg cell divides, and all cells divide equally often. How many cells are there after ${n} rounds of division?`), 2 ** n, 0, '', L(`Jede Runde verdoppelt die Zahl: 2 hoch ${n} = ${2 ** n}.`, `Each round doubles the number: 2 to the power of ${n} = ${2 ** n}.`), { n });
    }
    case 'regelung': {
      const p = CONTROL[round % CONTROL.length]!;
      return choice(p.q, p.right, p.wrong, p.why);
    }
    case 'pearl': {
      const m = pick(r, ['tage', 'kondom', 'pille'] as const);
      const n = pick(r, [200, 300, 400, 500, 1000]);
      const t = RATES[m].typical;
      return numeric(L(`Von 100 Paaren werden mit dieser Methode im Alltag ${t} in einem Jahr schwanger: ${M_NAMES[m].de}. Wie viele sind es bei ${n} Paaren?`, `Out of 100 couples ${t} become pregnant in a year in everyday use of this method: ${M_NAMES[m].en}. How many is that for ${n} couples?`), (t * n) / 100, 0, '', L(`${t} · ${n / 100} = ${(t * n) / 100}`, `${t} · ${n / 100} = ${(t * n) / 100}`), { t, n });
    }
    case 'zyklustag': {
      const len = 25 + Math.floor(r() * 10);
      const from = ovulation(len) - 5;
      return numeric(L(`Spermien überleben bis zu 5 Tage. Ein Zyklus dauert ${len} Tage, der Eisprung ist 14 Tage vor seinem Ende. Ab welchem Zyklustag kann Geschlechtsverkehr zu einer Befruchtung führen?`, `Sperm cells survive for up to 5 days. A cycle lasts ${len} days, ovulation is 14 days before its end. From which day of the cycle can intercourse lead to fertilisation?`), from, 0, '', L(`Eisprung an Tag ${len} − 14 = ${from + 5}, fünf Tage früher ist Tag ${from}. In Wirklichkeit schwankt der Eisprung.`, `Ovulation on day ${len} − 14 = ${from + 5}, five days earlier is day ${from}. In reality ovulation varies.`), { len });
    }
    case 'chromosom': {
      const c = [
        { q: L('Wie viele Chromosomen hat eine menschliche Eizelle?', 'How many chromosomes does a human egg cell have?'), a: 23, s: L('Keimzellen haben den halben Satz: 46 : 2 = 23.', 'Sex cells have half the set: 46 : 2 = 23.') },
        { q: L('Wie viele Chromosomen hat jede Zelle im Vierzellstadium eines Menschen?', 'How many chromosomes does each cell have in the human four-cell stage?'), a: 46, s: L('Vor jeder Teilung wird die DNA verdoppelt. Jede Zelle behält 46 Chromosomen.', 'The DNA is doubled before each division. Every cell keeps 46 chromosomes.') },
        { q: L('Wie viele Chromosomen stammen in einer Körperzelle des Kindes vom Spermium?', 'How many chromosomes in a body cell of the child come from the sperm cell?'), a: 23, s: L('23 stammen vom Spermium und 23 von der Eizelle.', '23 come from the sperm cell and 23 from the egg cell.') },
        { q: L('Wie viele Chromosomen hat eine befruchtete menschliche Eizelle?', 'How many chromosomes does a fertilised human egg cell have?'), a: 46, s: L('23 + 23 = 46', '23 + 23 = 46') },
      ][round % 4]!;
      return numeric(c.q, c.a, 0, '', c.s, {});
    }
  }
});
