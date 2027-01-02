/**
 * Übungsaufgaben „Stammbäume und Verwandtschaft“: sieben Arten im Grundniveau,
 * acht im erhöhten Niveau. Zahlen, Bilder und Antworten wechseln mit der Nummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { calibratedRate, clockAge, diffPositions, lca, SPECIES, type Species, type TraitId } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind =
  | 'paar'
  | 'wann'
  | 'zaehlen'
  | 'analog'
  | 'merkmal'
  | 'schwester'
  | 'kriterium'
  | 'drehen'
  | 'mittel'
  | 'knoten'
  | 'uhr'
  | 'rate'
  | 'mono'
  | 'abgeleitet'
  | 'nachbar';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['paar', 'wann', 'zaehlen', 'analog', 'merkmal', 'schwester', 'kriterium'],
  erhoeht: ['drehen', 'mittel', 'knoten', 'uhr', 'rate', 'mono', 'abgeleitet', 'nachbar'],
};

export type TaskFigure =
  | { type: 'baum'; flips: number; marks: readonly Species[]; ages: boolean }
  | { type: 'seq'; a: string; b: string }
  | { type: 'matrix'; names: readonly string[]; values: readonly (readonly number[])[] };

export interface KinTask {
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
const T = (k: TextKey): Loc => ({ de: STRINGS.de[k]!, en: STRINGS.en[k]! });
const sp = (s: Species): Loc => T(`sp_${s}`);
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
export function num(x: number, lang: 'de' | 'en', digits = 2): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

const join = (ids: readonly Species[]): Loc => ({ de: ids.map((i) => sp(i).de).join(' – '), en: ids.map((i) => sp(i).en).join(' – ') });

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

/** Beispiele zu Homologie und Analogie: Antworten etwa gleich lang */
const ANALOG: readonly Question[] = [
  {
    q: L('Delfin und Hai haben eine ähnliche Körperform. Was trifft zu?', 'Dolphin and shark have a similar body shape. Which is true?'),
    right: L('Analog: Die Form entstand unabhängig.', 'Analogous: the shape arose independently.'),
    wrong: [L('Homolog: Sie stammt von einem Vorfahren.', 'Homologous: it comes from one ancestor.'), L('Analog: Beide sind nah verwandte Fische.', 'Analogous: both are closely related fish.'), L('Homolog: Beide leben im gleichen Wasser.', 'Homologous: both live in the same water.')],
    why: L('Der Delfin ist ein Säugetier, der Hai ein Fisch. Ähnliche Lebensweise führte zu ähnlicher Form (Konvergenz).', 'The dolphin is a mammal, the shark a fish. A similar way of life led to a similar shape (convergence).'),
  },
  {
    q: L('Der Arm des Menschen und die Flosse des Wals haben dieselben Knochen. Was trifft zu?', 'The human arm and the whale flipper have the same bones. Which is true?'),
    right: L('Homolog: gleicher Bauplan vom Vorfahren.', 'Homologous: same plan from an ancestor.'),
    wrong: [L('Analog: gleiche Aufgabe, anderer Bauplan.', 'Analogous: same job, a different plan.'), L('Analog: Die Ähnlichkeit ist nur äußerlich.', 'Analogous: the likeness is only outward.'), L('Homolog: Beide werden gleich verwendet.', 'Homologous: both are used the same way.')],
    why: L('Lage und Bau der Knochen stimmen überein. Die Aufgaben sind verschieden.', 'Position and build of the bones match. The jobs differ.'),
  },
  {
    q: L('Der Flügel des Vogels und der Flügel des Schmetterlings: Was trifft zu?', 'The wing of a bird and the wing of a butterfly: which is true?'),
    right: L('Analog: gleiche Aufgabe, anderer Bau.', 'Analogous: same job, different build.'),
    wrong: [L('Homolog: beide haben viele Knochen.', 'Homologous: both have many bones.'), L('Homolog: ein gemeinsamer Flügel früher.', 'Homologous: one shared wing long ago.'), L('Analog: beide haben die gleichen Federn.', 'Analogous: both have the same feathers.')],
    why: L('Der Schmetterlingsflügel hat keine Knochen, sondern Chitin. Beide sind unabhängig entstanden.', 'The butterfly wing has no bones, only chitin. Both arose independently.'),
  },
  {
    q: L('Maulwurf und Maulwurfsgrille haben breite Grabbeine. Was trifft zu?', 'Mole and mole cricket have broad digging legs. Which is true?'),
    right: L('Analog: ähnliche Form, anderes Skelett.', 'Analogous: similar shape, other skeleton.'),
    wrong: [L('Homolog: gleiche Knochen in den Beinen.', 'Homologous: the same bones in the legs.'), L('Homolog: beide sind nah verwandte Arten.', 'Homologous: both are closely related.'), L('Analog: beide Beine bestehen aus Knochen.', 'Analogous: both legs are made of bones.')],
    why: L('Der Maulwurf hat Knochen, die Grille ein Außenskelett aus Chitin.', 'The mole has bones, the cricket an outer skeleton of chitin.'),
  },
];

const KRIT: readonly Question[] = [
  {
    q: L('Der Oberarmknochen liegt bei Mensch und Fledermaus direkt an der Schulter. Welches Homologiekriterium ist das?', 'In human and bat the upper arm bone sits next to the shoulder. Which criterion of homology is this?'),
    right: T('k_lage'),
    wrong: [T('k_kontinuitaet'), T('k_qualitaet'), L('Aufgabe', 'Function')],
    why: L('Das Lagekriterium: gleiche Stelle im Bauplan.', 'The criterion of position: same place in the body plan.'),
  },
  {
    q: L('Zwischenformen verbinden den Pferdehuf mit den Zehen früherer Verwandter. Welches Kriterium ist das?', 'Intermediate forms link the hoof of the horse with the toes of earlier relatives. Which criterion is this?'),
    right: T('k_kontinuitaet'),
    wrong: [T('k_lage'), T('k_qualitaet'), L('Aufgabe', 'Function')],
    why: L('Die Stetigkeit: eine Reihe von Zwischenformen.', 'Continuity: a series of intermediate forms.'),
  },
  {
    q: L('Hautschuppe des Hais und Zahn haben eine harte Außenschicht, Zahnbein und Zahnmark. Welches Kriterium ist das?', 'The skin scale of a shark and a tooth have a hard outer layer, dentine and pulp. Which criterion is this?'),
    right: T('k_qualitaet'),
    wrong: [T('k_lage'), T('k_kontinuitaet'), L('Aufgabe', 'Function')],
    why: L('Viele Einzelheiten im Feinbau stimmen überein: spezifische Qualität.', 'Many details of the fine structure match: specific quality.'),
  },
];

/** Merkmalsfragen: Art mit, Art ohne, Merkmal */
const TRAIT_Q: readonly { with: readonly Species[]; without: Species; t: TraitId }[] = [
  { with: ['frosch', 'maus'], without: 'forelle', t: 'glieder' },
  { with: ['eidechse', 'mensch'], without: 'frosch', t: 'amnion' },
  { with: ['maus', 'mensch'], without: 'eidechse', t: 'haare' },
  { with: ['amsel'], without: 'eidechse', t: 'federn' },
];

const tree = (marks: readonly Species[], ages: boolean, flips = 0): TaskFigure => ({ type: 'baum', flips, marks, ages });

export function makeTask(n: number, level: Level): KinTask {
  const kinds = KINDS[level];
  const i = (n - 1) % kinds.length;
  const kind = kinds[i]!;
  const round = Math.floor((n - 1) / kinds.length);
  const r = seededRandom(n * 7919 + (level === 'grund' ? 0 : 4241));
  r();
  r();
  const base = { n, level, kind, tol: 0, data: {} as Record<string, number | string> };
  const ask = (q: Question, data: Record<string, number | string>, figure?: TaskFigure): KinTask => {
    const list = mix(r, [q.right, ...q.wrong]);
    return { ...base, question: q.q, choices: list, answer: list.indexOf(q.right) + 1, solution: q.why, figure, data };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: Record<string, number | string>, figure?: TaskFigure): KinTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });

  switch (kind) {
    case 'paar': {
      // ein nah verwandtes Paar gegen drei weiter entfernte
      const near: readonly (readonly [Species, Species])[] = [
        ['maus', 'mensch'],
        ['eidechse', 'amsel'],
        ['eidechse', 'mensch'],
        ['frosch', 'maus'],
      ];
      const good = near[(round + Math.floor(r() * 2)) % near.length]!;
      const age = lca(good[0], good[1]).age;
      const others: [Species, Species][] = [];
      for (const a of SPECIES) for (const b of SPECIES) if (a < b && lca(a, b).age > age) others.push([a, b]);
      const wrong = mix(r, others).slice(0, 3);
      return ask(
        {
          q: L('Welches Paar hat den jüngsten letzten gemeinsamen Vorfahren?', 'Which pair has the most recent last common ancestor?'),
          right: join(good),
          wrong: wrong.map(join),
          why: L(`${sp(good[0]).de} und ${sp(good[1]).de} trennten sich vor etwa ${age} Mio. Jahren. Die anderen Paare trennten sich früher.`, `${sp(good[0]).en} and ${sp(good[1]).en} split about ${age} million years ago. The other pairs split earlier.`),
        },
        { a: good[0], b: good[1] },
        tree([], true),
      );
    }
    case 'wann': {
      const pairs: readonly (readonly [Species, Species])[] = [
        ['forelle', 'maus'],
        ['frosch', 'mensch'],
        ['eidechse', 'maus'],
        ['eidechse', 'amsel'],
        ['maus', 'mensch'],
        ['amsel', 'mensch'],
      ];
      const [a, b] = pairs[(round + Math.floor(r() * 3)) % pairs.length]!;
      const age = lca(a, b).age;
      return numeric(
        L(`Wann lebte der letzte gemeinsame Vorfahr von ${sp(a).de} und ${sp(b).de} ungefähr? Gib die Zahl in Millionen Jahren an.`, `About when did the last common ancestor of ${sp(a).en.toLowerCase()} and ${sp(b).en.toLowerCase()} live? Give the number in millions of years.`),
        age,
        0.001,
        'Mio. J.',
        L(`Suche den Knoten, an dem sich die Wege treffen. Er liegt bei etwa ${age} Mio. Jahren.`, `Find the node where the two paths meet. It is at about ${age} million years.`),
        { a, b },
        tree([a, b], true),
      );
    }
    case 'zaehlen': {
      const bases = 'ACGT';
      let a = '';
      for (let k = 0; k < 12; k++) a += bases[Math.floor(r() * 4)]!;
      const k = 2 + ((round + Math.floor(r() * 4)) % 5);
      const at = mix(r, Array.from({ length: 12 }, (_, x) => x)).slice(0, k);
      const b = [...a].map((c, x) => (at.includes(x) ? bases[(bases.indexOf(c) + 1 + Math.floor(r() * 3)) % 4]! : c)).join('');
      const count = diffPositions(a, b).length;
      return numeric(L('Wie viele Stellen der beiden Sequenzen sind verschieden?', 'At how many positions do the two sequences differ?'), count, 0.001, '', L(`Vergleiche Stelle für Stelle. Verschieden sind ${count} Stellen.`, `Compare position by position. ${count} positions differ.`), { a, b }, { type: 'seq', a, b });
    }
    case 'analog':
      return ask(ANALOG[(round + Math.floor(r() * 2) * 2) % ANALOG.length]!, { item: n });
    case 'merkmal': {
      const q = TRAIT_Q[(round + Math.floor(r() * 2) * 2) % TRAIT_Q.length]!;
      const all: TraitId[] = ['wirbel', 'glieder', 'amnion', 'haare', 'federn'];
      const wrong = mix(r, all.filter((t) => t !== q.t)).slice(0, 3);
      const withDe = q.with.map((s) => sp(s).de).join(' und ');
      const withEn = q.with.map((s) => sp(s).en.toLowerCase()).join(' and ');
      return ask(
        {
          q: L(`Welches Merkmal haben ${withDe}, aber nicht die ${sp(q.without).de}?`.replace('die Frosch', 'der Frosch').replace('haben Amsel', 'hat die Amsel'), `Which trait do ${withEn} have, but not the ${sp(q.without).en.toLowerCase()}?`.replace('do blackbird have', 'does the blackbird have')),
          right: T(`tr_${q.t}`),
          wrong: wrong.map((t) => T(`tr_${t}`)),
          why: L(`${STRINGS.de[`tr_${q.t}`]}: Dieses Merkmal entstand erst, nachdem die Linie zur Art „${sp(q.without).de}“ abgezweigt war.`, `The trait ${STRINGS.en[`tr_${q.t}`]!.toLowerCase()} arose after the lineage to the ${sp(q.without).en.toLowerCase()} had branched off.`),
        },
        { t: q.t },
      );
    }
    case 'schwester': {
      const pairs: readonly (readonly [Species, Species])[] = [
        ['amsel', 'eidechse'],
        ['mensch', 'maus'],
        ['eidechse', 'amsel'],
        ['maus', 'mensch'],
      ];
      const [a, b] = pairs[(round + Math.floor(r() * 4)) % pairs.length]!;
      const wrong = mix(
        r,
        SPECIES.filter((s) => s !== a && s !== b),
      ).slice(0, 3);
      return ask(
        {
          q: L(`Welche Art ist am nächsten mit der Art „${sp(a).de}“ verwandt?`, `Which species is most closely related to the ${sp(a).en.toLowerCase()}?`),
          right: sp(b),
          wrong: wrong.map(sp),
          why: L(`${sp(a).de} und ${sp(b).de} sind Schwestergruppen: Sie haben den jüngsten gemeinsamen Vorfahren.`, `${sp(a).en} and ${sp(b).en} are sister groups: they share the most recent common ancestor.`),
        },
        { a, b },
        tree([a], false),
      );
    }
    case 'kriterium':
      return ask(KRIT[(round + Math.floor(r() * 3)) % KRIT.length]!, { item: n });
    case 'drehen': {
      const flips = 1 + Math.floor(r() * 30);
      return ask(
        {
          q: L('Im Bild sind Äste um Knoten gedreht. Was folgt daraus für die Verwandtschaft?', 'In the picture branches were rotated at nodes. What does this mean for the relationships?'),
          right: L('Sie bleibt genau gleich.', 'They stay exactly the same.'),
          wrong: [L('Sie ändert sich an jedem Knoten.', 'They change at every node.'), L('Die obere Art ist höher entwickelt.', 'The top species is more advanced.'), L('Nachbarn sind jetzt näher verwandt.', 'Neighbours are now more closely related.')],
          why: L('Nur die Knoten zählen: Wer hat mit wem den jüngsten Vorfahren? Drehen ändert das nicht.', 'Only the nodes count: who shares the most recent ancestor with whom? Rotating does not change it.'),
        },
        { flips },
        tree([], false, flips),
      );
    }
    case 'mittel': {
      const x = 6 + 2 * Math.floor(r() * 4);
      const y = x + 2 * (1 + Math.floor(r() * 2));
      const ab = 2 * (1 + (round % 2));
      const res = (x + y) / 2;
      return numeric(
        L(`A und B haben die wenigsten Unterschiede und werden zusammengefasst. Wie groß ist der Abstand von (AB) zu C nach UPGMA?`, `A and B differ least and are merged. What is the UPGMA distance from (AB) to C?`),
        res,
        0.001,
        '',
        L(`Mittelwert: (${x} + ${y}) : 2 = ${num(res, 'de')}.`, `Mean: (${x} + ${y}) ÷ 2 = ${num(res, 'en')}.`),
        { ab, x, y },
        { type: 'matrix', names: ['A', 'B', 'C'], values: [[0, ab, x], [ab, 0, y], [x, y, 0]] },
      );
    }
    case 'knoten': {
      const d = 2 * (1 + ((round + Math.floor(r() * 5)) % 6));
      return numeric(
        L(`Zwei Arten unterscheiden sich an ${d} Stellen. In welcher Höhe (halber Abstand) liegt ihr Knoten?`, `Two species differ at ${d} positions. At what height (half distance) is their node?`),
        d / 2,
        0.001,
        '',
        L(`Halber Abstand: ${d} : 2 = ${d / 2}. Jede Linie trägt die Hälfte der Änderungen (bei gleicher Uhr).`, `Half distance: ${d} ÷ 2 = ${d / 2}. Each lineage carries half of the changes (with an equal clock).`),
        { d },
      );
    }
    case 'uhr': {
      const rate = pick(r, [0.5, 1, 0.25]);
      const t = 4 + 2 * ((round + Math.floor(r() * 6)) % 8);
      const d = 2 * rate * t;
      return numeric(
        L(`Zwei Linien ändern sich je um ${num(rate, 'de')} % pro Million Jahre. Sie unterscheiden sich um ${num(d, 'de')} %. Vor wie vielen Millionen Jahren trennten sie sich?`, `Each of two lineages changes by ${num(rate, 'en')} % per million years. They differ by ${num(d, 'en')} %. How many million years ago did they split?`),
        clockAge(d, rate),
        0.001,
        'Mio. J.',
        L(`Unterschiede = 2 · Rate · Zeit, also Zeit = ${num(d, 'de')} : (2 · ${num(rate, 'de')}) = ${t}.`, `Differences = 2 · rate · time, so time = ${num(d, 'en')} ÷ (2 · ${num(rate, 'en')}) = ${t}.`),
        { rate, d },
      );
    }
    case 'rate': {
      const t = 5 * (1 + ((round + Math.floor(r() * 4)) % 4));
      const d = t * pick(r, [0.4, 1, 1.6]);
      const res = d / (2 * t);
      return numeric(
        L(`Ein Fossil zeigt: Zwei Linien trennten sich vor ${t} Mio. Jahren. Heute unterscheiden sie sich um ${num(d, 'de')} %. Wie groß ist die Rate je Linie in % pro Million Jahre?`, `A fossil shows that two lineages split ${t} million years ago. Today they differ by ${num(d, 'en')} %. What is the rate per lineage in % per million years?`),
        res,
        0.005,
        '%',
        L(`Rate = ${num(d, 'de')} : (2 · ${t}) = ${num(res, 'de')}. So wird die Uhr geeicht.`, `Rate = ${num(d, 'en')} ÷ (2 · ${t}) = ${num(res, 'en')}. This is how the clock is calibrated.`),
        { t, d, cal: calibratedRate() },
      );
    }
    case 'mono': {
      const good = pick(r, [
        [['maus', 'mensch'], L('Maus und Mensch', 'mouse and human')],
        [['eidechse', 'amsel'], L('Eidechse und Amsel', 'lizard and blackbird')],
      ] as const);
      return ask(
        {
          q: L('Welche Gruppe ist im Baum monophyletisch?', 'Which group in the tree is monophyletic?'),
          right: good[1],
          wrong: [L('Frosch und Eidechse', 'frog and lizard'), L('Amsel und Maus', 'blackbird and mouse'), L('Forelle und Frosch', 'trout and frog')],
          why: L('Monophyletisch ist eine Gruppe mit einem Vorfahren und allen seinen Nachkommen.', 'A monophyletic group has one ancestor and all of its descendants.'),
        },
        { a: good[0][0], b: good[0][1] },
        tree([], false),
      );
    }
    case 'abgeleitet': {
      const q = pick(r, [
        ['saeuger', 'haare', L('Säugetiere (Maus, Mensch)', 'mammals (mouse, human)')],
        ['land', 'glieder', L('Landwirbeltiere', 'land vertebrates')],
        ['amnion', 'amnion', L('Amnioten', 'amniotes')],
      ] as const);
      // nur Merkmale, die schon vorher da waren oder erst später in einem Teil der Gruppe entstanden
      const list: readonly TraitId[] = q[0] === 'saeuger' ? ['wirbel', 'glieder', 'amnion'] : q[0] === 'land' ? ['wirbel', 'haare', 'federn'] : ['wirbel', 'glieder', 'federn'];
      return ask(
        {
          q: L(`Welches Merkmal entstand neu beim gemeinsamen Vorfahren der ${q[2].de}?`, `Which trait first arose in the common ancestor of ${q[2].en}?`),
          right: T(`tr_${q[1]}`),
          wrong: list.map((t) => T(`tr_${t}`)),
          why: L(`Neu bei diesem Vorfahren: ${STRINGS.de[`tr_${q[1]}`]}. Das ist für die Gruppe ein abgeleitetes Merkmal. Ursprüngliche Merkmale waren schon vorher da.`, `New in this ancestor: ${STRINGS.en[`tr_${q[1]}`]!.toLowerCase()}. This is a derived trait for the group. Ancestral traits were there before.`),
        },
        { group: q[0], t: q[1] },
      );
    }
    case 'nachbar': {
      // Drehen: die Nachbarin an der Spitze ist nicht die nächste Verwandte
      const flips = pick(r, [0, 16]);
      return ask(
        {
          q: L('Ist die Amsel näher mit der Maus oder mit der Eidechse verwandt?', 'Is the blackbird more closely related to the mouse or to the lizard?'),
          right: L('Mit der Eidechse.', 'To the lizard.'),
          wrong: [L('Mit der Maus.', 'To the mouse.'), L('Mit beiden gleich.', 'Equally to both.'), L('Mit keiner davon.', 'To neither of them.')],
          why: L('Amsel und Eidechse trennten sich vor 280 Mio. Jahren, Amsel und Maus vor 320. Nur der letzte gemeinsame Knoten zählt, nicht die Nachbarschaft.', 'Blackbird and lizard split 280 million years ago, blackbird and mouse 320. Only the last common node counts, not the neighbourhood.'),
        },
        { flips },
        tree([], true, flips),
      );
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: KinTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(%|Mio\.?\s*J?\.?|Ma|Mya)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
