/**
 * Übungsaufgaben „Artbildung“: sieben Arten im Grundniveau, acht im erhöhten Niveau.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { chromosomeCount, distance, hybridCount, MULE, PLANTS, spread, zoneOf, type Animal, type Finch, type Pair } from './model';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind =
  | 'art'
  | 'maultier'
  | 'ordnen'
  | 'schranke'
  | 'wann'
  | 'fink'
  | 'weizen'
  | 'mischling'
  | 'chromosomen'
  | 'abstand'
  | 'zone'
  | 'drift'
  | 'gruender'
  | 'begriff'
  | 'radiation';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['art', 'ordnen', 'schranke', 'maultier', 'fink', 'wann', 'weizen'],
  erhoeht: ['mischling', 'abstand', 'zone', 'chromosomen', 'gruender', 'drift', 'radiation', 'begriff'],
};

export type TaskFigure = { type: 'liste'; items: readonly Loc[] } | { type: 'tiere'; animals: readonly Animal[] } | { type: 'fink'; finch: Finch } | { type: 'chromosomen'; plant: 'ab' | 'abd' };

export interface SpeciesTask {
  n: number;
  level: Level;
  kind: TaskKind;
  question: Loc;
  choices: Loc[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  figure?: TaskFigure;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
type Rand = () => number;
const pick = <A>(r: Rand, a: readonly A[]): A => a[Math.floor(r() * a.length) % a.length]!;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 3): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
  figure?: TaskFigure;
}
const Q = (q: Loc, right: Loc, wrong: readonly Loc[], why: Loc, figure?: TaskFigure): Question => ({ q, right, wrong, why, figure });
const animals = (a: Animal, b: Animal): TaskFigure => ({ type: 'tiere', animals: [a, b] });

/* ---------- Grundniveau ---------- */

const ONE_SPECIES: readonly (Question & { pair: Pair })[] = [
  {
    pair: 'dogge-dackel',
    ...Q(
      L('Dogge und Dackel sehen ganz verschieden aus. Was gilt?', 'A Great Dane and a dachshund look very different. What is true?'),
      L('Eine Art: fruchtbare Nachkommen', 'One species: fertile offspring'),
      [L('Zwei Arten: sehr ungleiche Größe', 'Two species: very unequal size'), L('Zwei Arten: andere Fellfarben', 'Two species: different coats'), L('Keine Art: nur gezüchtete Tiere', 'No species: only bred animals')],
      L('Beide sind Haushunde. Aussehen allein entscheidet nicht über die Art. Entscheidend sind fruchtbare Nachkommen.', 'Both are domestic dogs. Looks alone do not decide the species. What counts is fertile offspring.'),
      animals('dogge', 'dackel'),
    ),
  },
  {
    pair: 'pferd-esel',
    ...Q(
      L('Pferd und Esel haben Nachkommen, die Maultiere. Was gilt?', 'Horse and donkey have offspring, mules. What is true?'),
      L('Zwei Arten: Maultier meist steril', 'Two species: mule mostly sterile'),
      [L('Eine Art: sie haben Nachkommen', 'One species: they have offspring'), L('Eine Art: beide haben vier Beine', 'One species: both have four legs'), L('Zwei Arten: nie ein Nachkomme', 'Two species: never any offspring')],
      L('Für eine Art braucht es fruchtbare Nachkommen. Das Maultier ist fast immer unfruchtbar.', 'One species needs fertile offspring. The mule is almost always sterile.'),
      animals('pferd', 'esel'),
    ),
  },
  {
    pair: 'amsel-singdrossel',
    ...Q(
      L('Amsel und Singdrossel leben im selben Garten. Was gilt?', 'Blackbird and song thrush live in the same garden. What is true?'),
      L('Zwei Arten: keine Nachkommen', 'Two species: no offspring'),
      [L('Eine Art: gleicher Lebensraum', 'One species: same habitat'), L('Eine Art: beides sind Drosseln', 'One species: both are thrushes'), L('Eine Art: beide singen schön', 'One species: both sing nicely')],
      L('Gleicher Lebensraum und ähnlicher Bau machen noch keine Art. Sie pflanzen sich praktisch nicht miteinander fort.', 'The same habitat and similar build do not make one species. They practically never breed with each other.'),
      animals('amsel', 'singdrossel'),
    ),
  },
];

const BARRIER_NAMES = {
  zeit: L('zeitliche Isolation', 'temporal isolation'),
  oeko: L('ökologische Isolation', 'habitat isolation'),
  verhalten: L('Verhaltensisolation', 'behavioural isolation'),
  mechanik: L('mechanische Isolation', 'mechanical isolation'),
  gameten: L('gametische Isolation', 'gametic isolation'),
  danach: L('Hybridsterilität', 'hybrid sterility'),
} as const;
type BarrierKey = keyof typeof BARRIER_NAMES;

const CASES: readonly (readonly [BarrierKey, Loc, Loc])[] = [
  ['zeit', L('Grasfrösche laichen im Februar, Kleine Wasserfrösche im Mai.', 'Common frogs spawn in February, pool frogs in May.'), L('Die Arten pflanzen sich zu verschiedenen Zeiten fort.', 'The species breed at different times.')],
  ['oeko', L('Bergpieper brüten im Gebirge, Wiesenpieper auf Wiesen.', 'Water pipits breed in mountains, meadow pipits in meadows.'), L('Die Arten brüten in verschiedenen Lebensräumen.', 'The species breed in different habitats.')],
  ['verhalten', L('Zilpzalp und Fitis sehen ähnlich aus, singen aber anders.', 'Chiffchaff and willow warbler look alike but sing differently.'), L('Der Gesang lockt vor allem die eigene Art an.', 'The song mainly attracts the own species.')],
  ['mechanik', L('Die Begattungsorgane zweier Käferarten passen nicht.', 'The mating organs of two beetle species do not fit.'), L('Die Organe passen nicht wie Schlüssel und Schloss.', 'The organs do not fit like key and lock.')],
  ['gameten', L('Die Eihülle eines Seeigels erkennt nur eigene Spermien.', 'A sea urchin’s egg coat only accepts its own sperm.'), L('Fremde Spermien können die Eizelle nicht befruchten.', 'Foreign sperm cannot fertilise the egg.')],
  ['danach', L('Pferd und Esel zeugen das fast immer sterile Maultier.', 'Horse and donkey produce the almost always sterile mule.'), L('Die Befruchtung klappt, der Mischling ist aber unfruchtbar.', 'Fertilisation works, but the hybrid is sterile.')],
];

const BEAKS: readonly (readonly [Finch, Loc, Loc])[] = [
  ['gross', L('große, harte Samen', 'large, hard seeds'), L('Der dicke, kräftige Schnabel knackt harte Samen.', 'The deep, strong beak cracks hard seeds.')],
  ['klein', L('kleine, weiche Samen', 'small, soft seeds'), L('Der kurze Kegelschnabel passt zu kleinen Samen.', 'The short cone beak suits small seeds.')],
  ['specht', L('Larven tief im Holz', 'larvae deep in wood'), L('Mit geradem Schnabel und einem Stachel holt er Larven heraus.', 'With a straight beak and a spine it pulls out larvae.')],
  ['saenger', L('winzige Insekten', 'tiny insects'), L('Der feine, dünne Schnabel pickt kleine Insekten.', 'The fine, thin beak picks small insects.')],
  ['kaktus', L('Kaktusblüten und -früchte', 'cactus flowers and fruit'), L('Der lange, spitze Schnabel reicht in Kakteen.', 'The long, pointed beak reaches into cacti.')],
];

const WHEN: readonly Question[] = [
  Q(
    L('Welche Schranke wirkt erst nach der Befruchtung?', 'Which barrier acts only after fertilisation?'),
    L('Das Maultier ist unfruchtbar.', 'The mule is sterile.'),
    [L('Die Frösche laichen versetzt.', 'The frogs spawn at different times.'), L('Die Vögel singen verschieden.', 'The birds sing differently.'), L('Fremde Spermien werden nicht erkannt.', 'Foreign sperm is not recognised.')],
    L('Alle anderen verhindern schon die Befruchtung. Beim Maultier entsteht zuerst ein Mischling.', 'All the others already prevent fertilisation. With the mule a hybrid arises first.'),
  ),
  Q(
    L('Welche Schranke wirkt schon vor der Befruchtung?', 'Which barrier acts before fertilisation?'),
    L('Die Arten singen verschieden.', 'The species sing differently.'),
    [L('Der Mischling bleibt unfruchtbar.', 'The hybrid stays sterile.'), L('Der Mischling stirbt sehr früh.', 'The hybrid dies very early.'), L('Die Nachkommen sind kaum fruchtbar.', 'The offspring are barely fertile.')],
    L('Verschiedener Gesang verhindert, dass es überhaupt zur Befruchtung kommt.', 'A different song prevents fertilisation from happening at all.'),
  ),
];

const WHEAT_Q: readonly Question[] = [
  Q(
    L('Warum ist der erste Weizen-Mischling (AB) unfruchtbar?', 'Why is the first wheat hybrid (AB) sterile?'),
    L('Die Chromosomen finden keinen Partner.', 'The chromosomes find no partner.'),
    [L('Er hat doppelt so viele Chromosomen.', 'It has twice as many chromosomes.'), L('Er bekam keinen Blütenstaub ab.', 'It did not receive any pollen.'), L('Er wächst auf zu trockenem Boden.', 'It grows on soil that is too dry.')],
    L('Je ein Satz A und B: Bei der Meiose fehlen passende Partner.', 'One set A and one B: in meiosis there are no matching partners.'),
    { type: 'chromosomen', plant: 'ab' },
  ),
  Q(
    L('Was macht den Mischling AB wieder fruchtbar?', 'What makes the hybrid AB fertile again?'),
    L('Die Chromosomen werden verdoppelt.', 'The chromosomes are doubled.'),
    [L('Er wird mit sich selbst bestäubt.', 'It is pollinated with itself.'), L('Er bekommt mehr Wasser und Licht.', 'It gets more water and light.'), L('Er verliert einen Satz Chromosomen.', 'It loses one chromosome set.')],
    L('Nach der Verdopplung hat jedes Chromosom einen Partner (AABB).', 'After doubling every chromosome has a partner (AABB).'),
    { type: 'chromosomen', plant: 'ab' },
  ),
];

const ORDERS: readonly { steps: readonly Loc[] }[] = [
  {
    steps: [
      L('Ein Gebirge trennt eine Art', 'mountains split a species'),
      L('Mutationen ändern jede Gruppe', 'mutations change each group'),
      L('Auslese wirkt lange auf diese Änderungen', 'selection acts on these changes for long'),
      L('Keine fruchtbaren Nachkommen mehr', 'no fertile offspring any more'),
    ],
  },
  {
    steps: [
      L('Wenige Tiere erreichen eine Insel', 'a few animals reach an island'),
      L('Dort wächst eine kleine Gruppe heran', 'a small group grows up there'),
      L('Über lange Zeit häufen sich Unterschiede an', 'over a long time differences add up'),
      L('Sie wird zu einer neuen Art', 'it becomes a new species'),
    ],
  },
];

/* ---------- Erhöhtes Niveau ---------- */

const RADIATION: readonly Question[] = [
  Q(
    L('Wie erklärt man die vielen Schnabelformen der Darwinfinken?', 'How do we explain the many beak shapes of Darwin’s finches?'),
    L('Varianten wurden verschieden ausgelesen.', 'Variants were selected differently.'),
    [L('Die Vögel wollten neue Nahrung nutzen.', 'The birds wanted to use new food.'), L('Der Schnabel wuchs beim vielen Picken.', 'Beaks grew from lots of pecking.'), L('Jede Insel erschuf ihren eigenen Vogel.', 'Each island created its own bird.')],
    L('Unterschiede waren schon da. Wer mit seinem Schnabel besser Nahrung fand, hatte mehr Nachkommen.', 'Differences already existed. Those whose beaks found food better had more offspring.'),
  ),
  Q(
    L('Was bedeutet adaptive Radiation?', 'What does adaptive radiation mean?'),
    L('Eine Stammform fächert sich in Arten auf.', 'One ancestor fans out into species.'),
    [L('Mehrere Arten verschmelzen zu einer Art.', 'Several species merge into one.'), L('Tiere wandern strahlenförmig aus.', 'Animals migrate outwards in rays.'), L('Strahlen lösen viele Mutationen aus.', 'Radiation triggers many mutations.')],
    L('Aus einer Stammform entstehen mehrere Arten, die verschiedene Nischen nutzen.', 'One ancestor gives rise to several species that use different niches.'),
  ),
];

const FOUNDER: readonly Question[] = [
  Q(
    L('Fünf Tiere einer Art gründen eine Inselpopulation. Was gilt?', 'Five animals of a species found an island population. What is true?'),
    L('Häufigkeiten weichen zufällig ab.', 'Frequencies differ by chance.'),
    [L('Häufigkeiten bleiben genau gleich.', 'Frequencies stay exactly the same.'), L('Alle Gene sind genau doppelt da.', 'All genes are exactly doubled.'), L('Die Tiere wählen ihre Gene aus.', 'The animals choose their genes.')],
    L('Die Gründer sind eine zufällige Stichprobe. Sie tragen nur einen Teil der Vielfalt.', 'The founders are a random sample. They carry only part of the variety.'),
  ),
  Q(
    L('Wo ist Gendrift am stärksten?', 'Where is genetic drift strongest?'),
    L('In einer sehr kleinen Gruppe.', 'In a very small group.'),
    [L('In einer riesigen Population.', 'In a huge population.'), L('Bei ganz starkem Genfluss.', 'With very strong gene flow.'), L('Nur in einer großen Stadt.', 'Only in a large city.')],
    L('Je kleiner die Gruppe, desto stärker schwanken die Häufigkeiten durch Zufall.', 'The smaller the group, the more the frequencies fluctuate by chance.'),
  ),
];

const CONCEPT: readonly Question[] = [
  Q(
    L('Für welches Lebewesen passt der biologische Artbegriff schlecht?', 'For which living thing does the biological species concept work badly?'),
    L('Ein Bakterium, das sich nur teilt', 'A bacterium that only divides'),
    [L('Ein Hund, der Welpen bekommt', 'A dog that has puppies'), L('Ein Frosch, der Laich ablegt', 'A frog that lays spawn'), L('Ein Vogel, der Eier ausbrütet', 'A bird that hatches eggs')],
    L('Ohne sexuelle Fortpflanzung gibt es keine gemeinsamen Nachkommen, die man prüfen könnte.', 'Without sexual reproduction there are no shared offspring to check.'),
  ),
  Q(
    L('Ein Fossil: Kann man die Fruchtbarkeit seiner Nachkommen prüfen?', 'A fossil: can you check the fertility of its offspring?'),
    L('Nein, dafür braucht es lebende Tiere.', 'No, that needs living animals.'),
    [L('Ja, man zählt die Zähne im Kiefer.', 'Yes, by counting the teeth.'), L('Ja, man misst das Alter im Gestein.', 'Yes, by measuring the age of the rock.'), L('Ja, man vergleicht die Knochenlänge.', 'Yes, by comparing bone lengths.')],
    L('Bei Fossilien nutzt man Merkmale des Körpers. Der biologische Artbegriff passt nicht.', 'For fossils body features are used. The biological species concept does not work.'),
  ),
  Q(
    L('Raben- und Nebelkrähe haben fruchtbare Mischlinge. Was folgt?', 'Carrion and hooded crows have fertile hybrids. What follows?'),
    L('Die Grenze zwischen Arten ist unscharf.', 'The border between species is fuzzy.'),
    [L('Beide sind sicher zwei getrennte Arten.', 'Both are surely two separate species.'), L('Beide sind ganz sicher nur eine Rasse.', 'Both are surely just one breed.'), L('Der Artbegriff ist damit ganz falsch.', 'The species concept is completely wrong.')],
    L('Artbildung geht langsam. Zwischenstufen gibt es: Fachleute sind sich nicht einig.', 'Speciation is slow. In-between stages exist: experts do not agree.'),
  ),
];

/** Gedachte Elternpaare für die Chromosomenzahl im Mischling */
const PARENTS: readonly (readonly [number, number])[] = [
  [64, 62],
  [38, 36],
  [48, 46],
  [56, 54],
  [32, 40],
  [26, 30],
];

export function makeTask(n: number, level: Level): SpeciesTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 41 : 6007));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: SpeciesTask['data'] = {}, figure?: TaskFigure): SpeciesTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const ask = (q: Question, data: SpeciesTask['data'] = {}): SpeciesTask => choice(q.q, q.right, q.wrong, q.why, data, q.figure);
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: SpeciesTask['data'], figure?: TaskFigure): SpeciesTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });

  switch (kind) {
    case 'art':
      return ask(pick(r, ONE_SPECIES));
    case 'maultier': {
      const q = L('Pferd 2n = 64, Esel 2n = 62. Wie viele Chromosomen hat das Maultier in seinen Körperzellen?', 'Horse 2n = 64, donkey 2n = 62. How many chromosomes does a mule have in its body cells?');
      return numeric(q, MULE, 0, '', L('Vom Pferd kommen 32, vom Esel 31: zusammen 63.', 'The horse gives 32, the donkey 31: 63 in total.'), { a: 64, b: 62 }, animals('pferd', 'esel'));
    }
    case 'ordnen': {
      const names = pick(r, ORDERS).steps;
      const items = mix(r, names);
      const right = names.map((x) => String.fromCharCode(65 + items.indexOf(x))).join(', ');
      const perms = [right];
      while (perms.length < 4) {
        const p = mix(r, ['A', 'B', 'C', 'D']).join(', ');
        if (!perms.includes(p)) perms.push(p);
      }
      const way = (lang: 'de' | 'en') => names.map((x) => x[lang]).join(' → ');
      return choice(
        L('Bringe die Schritte der Artbildung in die richtige Reihenfolge. Welche Folge stimmt?', 'Put the steps of speciation in the right order. Which sequence is correct?'),
        L(right, right),
        perms.slice(1).map((p) => L(p, p)),
        L(`${way('de')}. Also ${right}.`, `${way('en')}. So ${right}.`),
        { right },
        { type: 'liste', items },
      );
    }
    case 'schranke': {
      const [key, text, why] = pick(r, CASES);
      const others = mix(
        r,
        (Object.keys(BARRIER_NAMES) as BarrierKey[]).filter((k) => k !== key),
      ).slice(0, 3);
      return choice(L(`${text.de} Welche Schranke ist das?`, `${text.en} Which barrier is this?`), BARRIER_NAMES[key], others.map((k) => BARRIER_NAMES[k]), why, { barrier: key });
    }
    case 'fink': {
      const [finch, food, why] = pick(r, BEAKS);
      const others = mix(r, BEAKS.filter(([f]) => f !== finch))
        .slice(0, 3)
        .map(([, t]) => t);
      return choice(L('Welche Nahrung passt am besten zu diesem Schnabel?', 'Which food suits this beak best?'), food, others, why, { finch }, { type: 'fink', finch });
    }
    case 'wann':
      return ask(pick(r, WHEN));
    case 'weizen':
      return ask(pick(r, WHEAT_Q));
    case 'mischling': {
      const [a, b] = pick(r, PARENTS);
      const k = hybridCount(a, b);
      return numeric(
        L(`Zwei Tierarten haben 2n = ${a} und 2n = ${b}. Wie viele Chromosomen hat ihr Mischling?`, `Two animal species have 2n = ${a} and 2n = ${b}. How many chromosomes does their hybrid have?`),
        k,
        0,
        '',
        L(`Jeder gibt die Hälfte weiter: ${a / 2} + ${b / 2} = ${k}.`, `Each passes on half: ${a / 2} + ${b / 2} = ${k}.`),
        { a, b },
      );
    }
    case 'abstand': {
      const gen = pick(r, [500, 1000, 1500, 2000, 3000, 4000]);
      const d = distance(gen, false);
      return numeric(
        L(`Im Modell gilt D = 100 · (1 − e^(−t/2000)). Wie groß ist D nach t = ${gen} Generationen ohne Genfluss? Runde auf eine ganze Zahl.`, `In the model D = 100 · (1 − e^(−t/2000)). What is D after t = ${gen} generations without gene flow? Round to a whole number.`),
        Math.round(d),
        0.5,
        '',
        L(`D = 100 · (1 − e^(−${num(gen / 2000, 'de')})) ≈ ${num(d, 'de', 1)}.`, `D = 100 · (1 − e^(−${num(gen / 2000, 'en')})) ≈ ${num(d, 'en', 1)}.`),
        { gen },
      );
    }
    case 'zone': {
      const gen = pick(r, [200, 400, 900, 1200, 2500, 4000]);
      const d = Math.round(distance(gen, false));
      const z = zoneOf(distance(gen, false));
      const names = {
        mischen: L('Die Gruppen vermischen sich wieder.', 'The groups mix again.'),
        hybride: L('Es gibt Mischlinge mit geringer Fruchtbarkeit.', 'There are hybrids with low fertility.'),
        getrennt: L('Die Gruppen bleiben getrennte Arten.', 'The groups stay separate species.'),
      };
      return choice(
        L(`Im Modell ist D = ${d}. Unter 25 vermischen sich die Gruppen, über 60 bleiben sie getrennt. Was passiert beim Brückenbau?`, `In the model D = ${d}. Below 25 the groups mix, above 60 they stay separate. What happens when a bridge is built?`),
        names[z],
        Object.entries(names)
          .filter(([k]) => k !== z)
          .map(([, t]) => t),
        L(`D = ${d} liegt ${z === 'mischen' ? 'unter 25' : z === 'getrennt' ? 'über 60' : 'zwischen 25 und 60'}.`, `D = ${d} is ${z === 'mischen' ? 'below 25' : z === 'getrennt' ? 'above 60' : 'between 25 and 60'}.`),
        { d, gen },
      );
    }
    case 'chromosomen': {
      const which = pick(r, ['abd', 'weizen'] as const);
      const k = chromosomeCount(PLANTS[which]);
      return which === 'abd'
        ? numeric(
            L('Emmer (AABB, 2n = 28) wird mit Ziegengras (DD, 2n = 14) gekreuzt. Wie viele Chromosomen hat der Mischling?', 'Emmer (AABB, 2n = 28) is crossed with goat grass (DD, 2n = 14). How many chromosomes does the hybrid have?'),
            k,
            0,
            '',
            L('14 vom Emmer und 7 vom Ziegengras: zusammen 21 (ABD).', '14 from emmer and 7 from goat grass: 21 in total (ABD).'),
            { plant: which },
          )
        : numeric(
            L('Der Mischling ABD hat 21 Chromosomen. Nach der Verdopplung entsteht Saatweizen. Wie viele Chromosomen hat er?', 'The hybrid ABD has 21 chromosomes. Doubling gives bread wheat. How many chromosomes does it have?'),
            k,
            0,
            '',
            L('2 · 21 = 42 (AABBDD).', '2 · 21 = 42 (AABBDD).'),
            { plant: which },
          );
    }
    case 'gruender':
      return ask(pick(r, FOUNDER));
    case 'drift': {
      const N = pick(r, [8, 18, 32, 50, 200]);
      const x = spread(N);
      return numeric(
        L(`Eine Gründergruppe hat ${N} Tiere, also ${2 * N} Allele. p = 0,5. Wie groß ist √(p·q/(2N))?`, `A founder group has ${N} animals, so ${2 * N} alleles. p = 0.5. What is √(p·q/(2N))?`),
        Number(x.toFixed(4)),
        0.001,
        '',
        L(`√(0,25 / ${2 * N}) ≈ ${num(x, 'de')}. So weit weicht die Häufigkeit im Mittel nach einer Generation ab.`, `√(0.25 / ${2 * N}) ≈ ${num(x, 'en')}. On average the frequency differs this much after one generation.`),
        { N },
      );
    }
    case 'radiation':
      return ask(pick(r, RADIATION));
    default:
      return ask(pick(r, CONCEPT));
  }
}

export function checkTask(t: SpeciesTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
