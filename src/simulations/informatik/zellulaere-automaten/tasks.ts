/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { alive, emptyGrid, fromRows, moving, neighbours, ruleBit, ruleBits, stepGrid, stepLine, TRIPLES, type Grid } from './model';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Angaben in fester Schriftbreite. */
  figure: readonly (string | Txt)[] | null;
  /** Gitter als Abbildung; `mark` ist die umrahmte Zelle. */
  grid: { g: Grid; mark: number | null } | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
interface Fact {
  q: Txt;
  o: readonly Txt[];
  s: Txt;
}
const fact =
  (list: readonly Fact[]): Maker =>
  (rand, round) => {
    const f = list[round % list.length]!;
    return { question: f.q, ...choice(f.o, rand), solution: f.s };
  };
const between = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const spaced = (row: readonly number[]): string => row.join(' ');

/* ---------------- Grundniveau ---------------- */
/** Lebende Nachbarn zählen. */
function kindCount(rand: Rand): Draft {
  const g = emptyGrid(5, 5);
  for (let i = 0; i < 25; i++) g.cells[i] = rand() < 0.45 ? 1 : 0;
  const [x, y] = [between(rand, 1, 3), between(rand, 1, 3)];
  const n = neighbours(g, x, y);
  const self = g.cells[y * 5 + x] === 1;
  return {
    question: txt('Wie viele lebende Nachbarn hat die umrahmte Zelle?', 'How many living neighbours does the framed cell have?'),
    grid: { g, mark: y * 5 + x },
    answer: n,
    solution: txt(
      `Von den acht Feldern ringsum leben ${n}.${self ? ' Die Zelle selbst zählt nicht mit.' : ' Auch schräge Felder zählen mit.'}`,
      `Of the eight fields around it, ${n} are alive.${self ? ' The cell itself does not count.' : ' Diagonal fields count too.'}`,
    ),
  };
}
const FATES = {
  stay: txt('Sie lebt weiter.', 'It stays alive.'),
  few: txt('Sie stirbt: zu wenige Nachbarn.', 'It dies: too few neighbours.'),
  many: txt('Sie stirbt: zu viele Nachbarn.', 'It dies: too many neighbours.'),
  birth: txt('Sie wird lebendig.', 'It comes to life.'),
  none: txt('Sie bleibt tot.', 'It stays dead.'),
};
/** Schicksal einer Zelle im Lebensspiel. */
function kindFate(rand: Rand): Draft {
  const on = rand() < 0.6;
  const n = between(rand, 0, on ? 6 : 5);
  const right = on ? (n < 2 ? 'few' : n > 3 ? 'many' : 'stay') : n === 3 ? 'birth' : 'none';
  const set: (keyof typeof FATES)[] = on ? ['stay', 'few', 'many'] : ['birth', 'none', 'few'];
  const nb = n === 1 ? txt('einen lebenden Nachbarn', 'one living neighbour') : txt(`${n || 'keine'} lebende${n ? '' : 'n'} Nachbarn`, `${n || 'no'} living neighbours`);
  return {
    question: txt(`Lebensspiel: Eine ${on ? 'lebende' : 'tote'} Zelle hat ${nb.de}. Was passiert?`, `Game of Life: a ${on ? 'living' : 'dead'} cell has ${nb.en}. What happens?`),
    ...choice([FATES[right], ...set.filter((k) => k !== right).map((k) => FATES[k])], rand),
    solution: txt('Geburt bei genau 3 Nachbarn, Überleben bei 2 oder 3.', 'Birth with exactly 3 neighbours, survival with 2 or 3.'),
  };
}
const KINDS = {
  bleibt: txt('Es bleibt, wie es ist.', 'It stays as it is.'),
  blinkt: txt('Es blinkt.', 'It blinks.'),
  wandert: txt('Es wandert.', 'It moves.'),
  stirbt: txt('Es stirbt aus.', 'It dies out.'),
};
/** Kleine Muster und ihr Verhalten (durch Rechnen geprüft, siehe Tests). */
export const FIGURES: readonly { rows: readonly string[]; is: keyof typeof KINDS; s: Txt }[] = [
  { rows: ['.....', '..#..', '..#..', '..#..', '.....'], is: 'blinkt', s: txt('Der Blinker klappt in jeder Generation um: senkrecht, waagerecht, senkrecht.', 'The blinker flips in every generation: vertical, horizontal, vertical.') },
  { rows: ['.....', '.##..', '.##..', '.....', '.....'], is: 'bleibt', s: txt('Im Block hat jede Zelle drei Nachbarn, und keine tote Zelle hat drei.', 'In the block every cell has three neighbours, and no dead cell has three.') },
  { rows: ['.....', '..#..', '...#.', '.###.', '.....'], is: 'wandert', s: txt('Das ist der Gleiter: alle 4 Generationen eine Zelle schräg weiter.', 'This is the glider: one cell diagonally every 4 generations.') },
  { rows: ['.....', '.#...', '..#..', '.....', '.....'], is: 'stirbt', s: txt('Jede Zelle hat nur einen Nachbarn. Beide sterben sofort.', 'Each cell has only one neighbour. Both die at once.') },
  { rows: ['......', '..##..', '.#..#.', '..##..', '......'], is: 'bleibt', s: txt('Das ist ein Bienenkorb: Jede Zelle hat zwei Nachbarn, keine tote hat drei.', 'This is a beehive: every cell has two neighbours, no dead cell has three.') },
  { rows: ['......', '......', '..###.', '.###..', '......', '......'], is: 'blinkt', s: txt('Das ist die Kröte: Sie wechselt zwischen zwei Formen, Periode 2.', 'This is the toad: it switches between two shapes, period 2.') },
];
function kindFigure(rand: Rand, round: number): Draft {
  const f = FIGURES[round % FIGURES.length]!;
  const rest = (Object.keys(KINDS) as (keyof typeof KINDS)[]).filter((k) => k !== f.is);
  return {
    question: txt('Lebensspiel: Was macht dieses Muster?', 'Game of Life: what does this pattern do?'),
    grid: { g: fromRows(f.rows), mark: null },
    ...choice([KINDS[f.is], ...rest.map((k) => KINDS[k])], rand),
    solution: f.s,
  };
}
/** Zahl der lebenden Zellen nach einer Generation. */
function kindNext(rand: Rand): Draft {
  const g = emptyGrid(5, 5);
  for (let i = 0; i < 5; i++) {
    let k = between(rand, 0, 8);
    while (g.cells[(1 + Math.floor(k / 3)) * 5 + 1 + (k % 3)]) k = (k + 1) % 9;
    g.cells[(1 + Math.floor(k / 3)) * 5 + 1 + (k % 3)] = 1;
  }
  const next = stepGrid(g);
  const stay = next.cells.reduce<number>((a, c, i) => a + (c && g.cells[i] ? 1 : 0), 0);
  const born = alive(next) - stay;
  return {
    question: txt('Lebensspiel: Wie viele Zellen leben eine Generation später? Außerhalb ist alles tot.', 'Game of Life: how many cells are alive one generation later? Outside, everything is dead.'),
    grid: { g, mark: null },
    answer: stay + born,
    solution: txt(`Es überleben ${stay}, neu geboren werden ${born}. Zusammen ${stay + born}.`, `${stay} survive, ${born} are born. Together ${stay + born}.`),
  };
}
const PARTS: readonly Fact[] = [
  {
    q: txt('Wann wechseln die Zellen eines zellulären Automaten ihren Zustand?', 'When do the cells of a cellular automaton change their state?'),
    o: [txt('alle gleichzeitig', 'all at the same time'), txt('nacheinander von links nach rechts', 'one after the other from left to right'), txt('in zufälliger Reihenfolge', 'in random order')],
    s: txt('Alle Zellen lesen den alten Zustand ihrer Nachbarn und wechseln im selben Takt.', 'All cells read the old state of their neighbours and change in the same tick.'),
  },
  {
    q: txt('Du startest das Lebensspiel zweimal mit demselben Muster. Was passiert?', 'You start the Game of Life twice with the same pattern. What happens?'),
    o: [txt('Beide Läufe sind gleich.', 'Both runs are the same.'), txt('Der Zufall entscheidet.', 'Chance decides.'), txt('Der zweite Lauf ist kürzer.', 'The second run is shorter.')],
    s: txt('Die Regel lässt keinen Spielraum. Der Start legt alles fest.', 'The rule leaves no choice. The start determines everything.'),
  },
  {
    q: txt('Wovon hängt der neue Zustand einer Zelle ab?', 'What does the new state of a cell depend on?'),
    o: [txt('von ihr und ihren Nachbarn', 'on itself and its neighbours'), txt('vom ganzen Gitter', 'on the whole grid'), txt('von der Nummer der Generation', 'on the number of the generation')],
    s: txt('Jede Zelle sieht nur ihre Nachbarschaft. Trotzdem entstehen große Muster.', 'Every cell only sees its neighbourhood. Still, large patterns arise.'),
  },
  {
    q: txt('Ein Gleiter wandert über das Gitter. Was bewegt sich wirklich?', 'A glider moves across the grid. What really moves?'),
    o: [txt('nur das Muster', 'only the pattern'), txt('fünf Zellen rutschen weiter', 'five cells slide along'), txt('das ganze Gitter', 'the whole grid')],
    s: txt('Die Zellen bleiben an ihrem Platz und gehen nur an und aus. Wie bei einer Laufschrift.', 'The cells stay in place and only switch on and off. As in a moving light display.'),
  },
];
/** Fahrende Autos auf einer Ringstraße zählen. */
function kindRoad(rand: Rand): Draft {
  const row: number[] = Array.from({ length: 10 }, () => (rand() < 0.55 ? 1 : 0));
  if (!row.includes(1)) row[between(rand, 0, 9)] = 1;
  if (!row.includes(0)) row[between(rand, 0, 9)] = 0;
  const k = moving(row);
  const all = row.reduce((a, b) => a + b, 0);
  return {
    question: txt(
      'Ringstraße: 1 ist ein Auto, 0 ein freies Feld. Autos rücken nach rechts, wenn das Feld davor frei ist. Nach dem letzten Feld kommt wieder das erste. Wie viele Autos fahren?',
      'Ring road: 1 is a car, 0 a free field. Cars move to the right if the field ahead is free. After the last field comes the first again. How many cars drive?',
    ),
    figure: [spaced(row)],
    answer: k,
    solution: txt(`Fahren kann, wer eine 0 vor sich hat: ${k} von ${all}.`, `A car can drive if there is a 0 ahead: ${k} of ${all}.`),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
const TABLE = (rule: number): string[] => [TRIPLES.join(' '), TRIPLES.map((_, i) => ` ${ruleBit(rule, 7 - i)} `).join(' ')];
/** Regelnummer aus der Tabelle berechnen. */
function kindNumber(rand: Rand): Draft {
  const rule = between(rand, 1, 254);
  const parts = [128, 64, 32, 16, 8, 4, 2, 1].filter((p) => rule & p);
  return {
    question: txt('Welche Nummer hat diese Regel? Lies die untere Zeile als Dualzahl.', 'Which number does this rule have? Read the lower line as a binary number.'),
    figure: TABLE(rule),
    answer: rule,
    solution: txt(`${ruleBits(rule)} (dual) = ${parts.join(' + ')}${parts.length > 1 ? ` = ${rule}` : ''}.`, `${ruleBits(rule)} (binary) = ${parts.join(' + ')}${parts.length > 1 ? ` = ${rule}` : ''}.`),
  };
}
/** Nächste Reihe nach einer Regel. */
function kindRow(rand: Rand, round: number): Draft {
  const rule = [90, 30, 110, 184, 150, 54][round % 6]!;
  let row: number[] = [];
  let next: number[] = [];
  let wrong: string[] = [];
  // So lange würfeln, bis vier verschiedene Antworten entstehen
  for (let i = 0; i < 60; i++) {
    row = Array.from({ length: 8 }, () => (rand() < 0.45 ? 1 : 0));
    next = stepLine(row, rule);
    const flip = (k: number) => next.map((c, j) => (j === k ? 1 - c : c));
    const all = [stepLine([...row].reverse(), rule).reverse(), stepLine(row, rule ^ 18), [...next].map((c) => 1 - c), flip(between(rand, 1, 6)), flip(0)].map(spaced);
    wrong = [...new Set(all)].filter((s) => s !== spaced(next)).slice(0, 3);
    if (wrong.length === 3 && row.includes(1) && next.includes(1)) break;
  }
  return {
    question: txt(`Regel ${rule}, die Reihe ist zum Ring geschlossen. Welche Reihe folgt?`, `Rule ${rule}, the row is closed to a ring. Which row follows?`),
    figure: [...TABLE(rule), '', txt(`Reihe:  ${spaced(row)}`, `Row:    ${spaced(row)}`)],
    ...choice(
      [spaced(next), ...wrong].map((s) => txt(s, s)),
      rand,
    ),
    solution: txt(`Für jede Zelle links, sie selbst und rechts ablesen. Erste Zelle: ${row[7]}${row[0]}${row[1]} → ${next[0]}.`, `For each cell read left, itself and right. First cell: ${row[7]}${row[0]}${row[1]} → ${next[0]}.`),
  };
}
/** Weg eines Gleiters. */
function kindGlider(rand: Rand, round: number): Draft {
  const ship = round % 2 === 1;
  const n = 4 * between(rand, 3, 25);
  const d = ship ? n / 2 : n / 4;
  return {
    question: ship
      ? txt(`Ein Segler steht nach 4 Generationen 2 Zellen weiter rechts. Wie viele Zellen sind es nach ${n} Generationen?`, `After 4 generations a spaceship is 2 cells further to the right. How many cells after ${n} generations?`)
      : txt(
          `Ein Gleiter steht nach 4 Generationen eine Zelle weiter rechts und eine weiter unten. Wie viele Zellen weiter rechts ist er nach ${n} Generationen?`,
          `After 4 generations a glider is one cell further right and one further down. How many cells further right is it after ${n} generations?`,
        ),
    answer: d,
    solution: txt(`${n} : 4 = ${n / 4} Durchgänge, je ${ship ? '2 Zellen' : 'eine Zelle'}: ${d}.`, `${n} : 4 = ${n / 4} rounds, ${ship ? '2 cells' : 'one cell'} each: ${d}.`),
  };
}
/** Zustand eines Oszillators mit Division mit Rest. */
function kindPeriod(rand: Rand, round: number): Draft {
  const [de, en, p] = (
    [
      ['Blinker', 'blinker', 2],
      ['Pulsar', 'pulsar', 3],
      ['Pentadekathlon', 'pentadecathlon', 15],
    ] as const
  )[round % 3]!;
  const n = p * between(rand, 4, 30) + between(rand, 0, p - 1);
  return {
    question: txt(
      `Ein ${de} wiederholt sich alle ${p} Generationen. In welcher der Generationen 0 bis ${p - 1} sah er genauso aus wie in Generation ${n}?`,
      `A ${en} repeats every ${p} generations. In which of the generations 0 to ${p - 1} did it look exactly as in generation ${n}?`,
    ),
    answer: n % p,
    solution: txt(`${n} : ${p} = ${Math.floor(n / p)} Rest ${n % p}. Der Rest ist die gesuchte Generation.`, `${n} : ${p} = ${Math.floor(n / p)} remainder ${n % p}. The remainder is the generation.`),
  };
}
const THEORY: readonly Fact[] = [
  {
    q: txt('Warum gibt es genau 256 Regeln für eine Reihe mit zwei Nachbarn?', 'Why are there exactly 256 rules for one row with two neighbours?'),
    o: [
      txt('8 Nachbarschaften mit je 2 Ergebnissen: 2⁸', '8 neighbourhoods with 2 results each: 2⁸'),
      txt('8 Nachbarschaften mal 32 Zellen', '8 neighbourhoods times 32 cells'),
      txt('Mehr passen nicht in den Computer.', 'More do not fit into the computer.'),
      txt('3 Zellen mit je 2 Zuständen: 2³', '3 cells with 2 states each: 2³'),
    ],
    s: txt('2³ = 8 Nachbarschaften, für jede wählst du 0 oder 1: 2⁸ = 256.', '2³ = 8 neighbourhoods, for each you choose 0 or 1: 2⁸ = 256.'),
  },
  {
    q: txt('Regel 30 sieht zufällig aus. Ist sie es?', 'Rule 30 looks random. Is it?'),
    o: [
      txt('Nein, derselbe Start ergibt dasselbe Bild.', 'No, the same start gives the same picture.'),
      txt('Ja, der Computer würfelt.', 'Yes, the computer rolls dice.'),
      txt('Ja, aber nur am Rand.', 'Yes, but only at the edge.'),
      txt('Nein, sie wiederholt sich alle 8 Reihen.', 'No, it repeats every 8 rows.'),
    ],
    s: txt('Jede Zelle folgt der Tabelle. Man spricht von Pseudozufall.', 'Every cell follows the table. This is called pseudorandomness.'),
  },
  {
    q: txt('Mit Regel 110 und dem Lebensspiel kann man alles berechnen, was ein Computer berechnen kann. Was folgt?', 'With rule 110 and the Game of Life you can compute everything a computer can compute. What follows?'),
    o: [
      txt('Auch einfache Regeln können alles rechnen.', 'Even simple rules can compute everything.'),
      txt('Sie sind schneller als ein Computer.', 'They are faster than a computer.'),
      txt('Jede Regel kann das.', 'Every rule can do that.'),
      txt('Man braucht keine Programme mehr.', 'Programs are no longer needed.'),
    ],
    s: txt('Solche Systeme heißen turingvollständig. Praktisch rechnet so niemand, es wäre sehr langsam.', 'Such systems are called Turing complete. Nobody computes this way in practice, it would be very slow.'),
  },
  {
    q: txt('Wie weit kann eine geänderte Zelle im Lebensspiel nach 10 Generationen höchstens wirken?', 'How far can one changed cell have an effect after 10 generations in the Game of Life at most?'),
    o: [txt('10 Zellen weit', '10 cells far'), txt('eine Zelle weit', 'one cell far'), txt('sofort überall', 'everywhere at once'), txt('80 Zellen weit', '80 cells far')],
    s: txt('Je Generation wirkt eine Zelle nur auf ihre direkten Nachbarn.', 'Per generation a cell only affects its direct neighbours.'),
  },
];
const TRAFFIC: readonly Fact[] = [
  {
    q: txt('Auf 30 Feldern im Ring fahren 20 Autos nach Regel 184. Wie viele können auf Dauer höchstens fahren?', '20 cars follow rule 184 on a ring of 30 fields. How many can drive at most in the long run?'),
    o: [txt('10', '10'), txt('20', '20'), txt('15', '15'), txt('keins', 'none')],
    s: txt('Jedes fahrende Auto braucht ein freies Feld vor sich. Frei sind nur 30 − 20 = 10.', 'Every driving car needs a free field ahead. Only 30 − 20 = 10 are free.'),
  },
  {
    q: txt('Im Staumodell fahren alle Autos nach rechts. Wohin wandert der Stau?', 'In the jam model all cars drive to the right. Where does the jam move?'),
    o: [txt('nach links', 'to the left'), txt('nach rechts', 'to the right'), txt('Er bleibt stehen.', 'It stays in place.'), txt('Er springt zufällig.', 'It jumps at random.')],
    s: txt('Vorn fahren Autos heraus, hinten kommen neue an. Das Stauende wandert gegen die Fahrtrichtung.', 'Cars leave at the front, new ones arrive at the back. The jam moves against the direction of travel.'),
  },
  {
    q: txt('Was fehlt dem Staumodell mit Regel 184 im Vergleich zu echtem Verkehr?', 'What is missing in the rule 184 jam model compared with real traffic?'),
    o: [txt('verschiedene Geschwindigkeiten', 'different speeds'), txt('Autos', 'cars'), txt('eine Fahrtrichtung', 'a direction of travel'), txt('ein Zeittakt', 'a clock tick')],
    s: txt('Hier fährt jedes Auto ein Feld oder keins. Echte Autos bremsen, beschleunigen und überholen.', 'Here every car moves one field or none. Real cars brake, accelerate and overtake.'),
  },
  {
    q: txt('Ein Waldbrand soll als zellulärer Automat laufen. Welche Regel passt?', 'A forest fire is to run as a cellular automaton. Which rule fits?'),
    o: [
      txt('Ein Baum brennt, wenn ein Nachbar brennt.', 'A tree burns if a neighbour burns.'),
      txt('Alle Bäume brennen sofort.', 'All trees burn at once.'),
      txt('Ein Baum brennt, wenn er alt ist.', 'A tree burns if it is old.'),
      txt('Das Feuer springt immer 10 Felder.', 'The fire always jumps 10 fields.'),
    ],
    s: txt('Die Regel darf nur die Zelle und ihre Nachbarn benutzen. Zustände: Baum, Feuer, Asche.', 'The rule may only use the cell and its neighbours. States: tree, fire, ash.'),
  },
];

const MAKERS: readonly Maker[] = [kindCount, kindFate, kindFigure, kindNext, fact(PARTS), kindRoad, kindNumber, kindRow, kindGlider, kindPeriod, fact(THEORY), fact(TRAFFIC)];
/** Aufgabe Nr. n (ab 1): Arten 1–6 Grundniveau, 7–12 erhöhtes Niveau, dann von vorn. */
export function makeTask(n: number): Task {
  const k = Math.max(1, Math.floor(n));
  const kind = ((k - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(k * 7919 + 13);
  return { n: k, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, grid: null, options: null, ...MAKERS[kind - 1]!(rand, Math.floor((k - 1) / TASK_COUNT)) };
}

/* ---------------- Prüfen ---------------- */
export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, answer: string): Verdict {
  const raw = answer.trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
