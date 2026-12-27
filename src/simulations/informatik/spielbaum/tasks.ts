/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import {
  EMPTY,
  freeCells,
  isOver,
  leafCount,
  leafValues,
  leavesSeen,
  miniSteps,
  miniTree,
  minimax,
  moveValues,
  nimTreeCounts,
  nimWinning,
  place,
  toMove,
  winningCells,
  type Board,
} from './model';

export const TASK_COUNT = 12;
export type Txt = { de: string; en: string };
const txt = (de: string, en: string): Txt => ({ de, en });

export type Figure =
  | { type: 'sticks'; n: number }
  | { type: 'board'; board: Board }
  | { type: 'tree'; width: number; depth: number; leaves: number[] }
  | null;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  figure: Figure;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Draft = Pick<Task, 'question' | 'figure' | 'options' | 'answer' | 'solution'>;

export interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}
export const BASIC_FACTS: readonly Fact[] = [
  {
    q: txt('Gewinnt beim NIM-Spiel immer, wer anfängt?', 'Does the player who starts always win at Nim?'),
    items: [
      txt('Nein. Das hängt von der Zahl der Hölzer und der Höchstzahl ab.', 'No. It depends on the number of matches and the maximum per turn.'),
      txt('Ja, der erste Zug ist immer ein Vorteil.', 'Yes, the first move is always an advantage.'),
      txt('Ja, solange man möglichst viele Hölzer nimmt.', 'Yes, as long as you take as many matches as possible.'),
    ],
    why: txt('Bei 12 Hölzern und höchstens 3 verliert die anfangende Seite, wenn die Gegenseite richtig antwortet.', 'With 12 matches and at most 3 per turn, the starting player loses if the opponent answers correctly.'),
  },
  {
    q: txt('Wie findet der perfekte Rechner bei Tic-Tac-Toe seinen Zug?', 'How does the perfect computer find its move in tic-tac-toe?'),
    items: [
      txt('Er rechnet alle Fortsetzungen durch und wählt den besten Wert.', 'It works through all continuations and picks the best value.'),
      txt('Er errät, was du als Nächstes tust.', 'It guesses what you will do next.'),
      txt('Er überlegt wie ein Mensch, nur schneller.', 'It thinks like a human, only faster.'),
    ],
    why: txt('Der Rechner prüft jede mögliche Antwort. Was du wirklich tust, muss er nicht wissen.', 'The computer checks every possible reply. It does not need to know what you will actually do.'),
  },
  {
    q: txt('Was ist in einem Spielbaum ein Blatt?', 'What is a leaf in a game tree?'),
    items: [
      txt('Eine Stellung, in der das Spiel zu Ende ist.', 'A position in which the game is over.'),
      txt('Die Stellung, mit der das Spiel beginnt.', 'The position in which the game starts.'),
      txt('Ein Zug, der verboten ist.', 'A move that is forbidden.'),
    ],
    why: txt('Die Wurzel ist der Anfang, Kanten sind Züge, Blätter sind die Enden.', 'The root is the start, edges are moves, leaves are the ends.'),
  },
  {
    q: txt('Ein Spiel Tic-Tac-Toe endet unentschieden. Was folgt daraus?', 'A game of tic-tac-toe ends in a draw. What follows?'),
    items: [
      txt('Nichts Schlechtes: Spielen beide perfekt, endet es immer unentschieden.', 'Nothing bad: if both play perfectly, it always ends in a draw.'),
      txt('Mindestens eine Seite hat schlecht gespielt.', 'At least one side played badly.'),
      txt('Die anfangende Seite hat einen Gewinn verschenkt.', 'The starting player gave away a win.'),
    ],
    why: txt('Die leere Stellung hat den Wert Unentschieden.', 'The empty position has the value draw.'),
  },
];
export const DEEP_FACTS: readonly Fact[] = [
  {
    q: txt('Kann ein Rechner jedes Spiel vollständig durchrechnen und perfekt spielen?', 'Can a computer work through every game completely and play perfectly?'),
    items: [
      txt('Nein. Bei Schach sind es viel zu viele Stellungen.', 'No. Chess has far too many positions.'),
      txt('Ja, man muss nur lange genug warten, etwa einen Tag.', 'Yes, you only have to wait long enough, about a day.'),
      txt('Ja, weil jedes Spiel endlich ist.', 'Yes, because every game is finite.'),
    ],
    why: txt('Endlich heißt nicht machbar. Programme für große Spiele bewerten Stellungen nur näherungsweise.', 'Finite does not mean feasible. Programs for large games only estimate the value of positions.'),
  },
  {
    q: txt('Was leistet Alpha-Beta?', 'What does alpha-beta pruning do?'),
    items: [
      txt('Es liefert denselben Wert wie Minimax und lässt oft Blätter aus.', 'It gives the same value as minimax and often skips leaves.'),
      txt('Es liefert nur eine Schätzung, ist aber schneller.', 'It only gives an estimate but is faster.'),
      txt('Es errät die Werte der übersprungenen Blätter.', 'It guesses the values of the skipped leaves.'),
    ],
    why: txt('Ein Zweig wird nur dann ausgelassen, wenn er das Ergebnis nicht mehr ändern kann.', 'A branch is only skipped if it can no longer change the result.'),
  },
  {
    q: txt('Was wird im Turing-Test geprüft?', 'What does the Turing test check?'),
    items: [
      txt('Ob man ein Programm im schriftlichen Gespräch von einem Menschen unterscheiden kann.', 'Whether a program can be told apart from a human in a written conversation.'),
      txt('Ob ein Programm jedes Brettspiel gewinnt.', 'Whether a program wins every board game.'),
      txt('Ob ein Programm schneller rechnet als ein Mensch.', 'Whether a program calculates faster than a human.'),
    ],
    why: txt('Gutes Spielen allein sagt nichts darüber, ob jemand wie ein Mensch denkt.', 'Playing well alone says nothing about thinking like a human.'),
  },
  {
    q: txt('Warum lohnt es sich, gleiche Stellungen zusammenzufassen?', 'Why is it worth merging equal positions?'),
    items: [
      txt('Jede Stellung muss dann nur einmal bewertet werden.', 'Each position then has to be rated only once.'),
      txt('Das Spiel wird dadurch kürzer.', 'This makes the game shorter.'),
      txt('Dadurch ändert sich, wer gewinnt.', 'This changes who wins.'),
    ],
    why: txt('Der Wert hängt nur von der Stellung ab, nicht vom Weg dorthin.', 'The value depends only on the position, not on the way there.'),
  },
];

const int = (rand: () => number, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
function factDraft(f: Fact, rand: () => number): Draft {
  const order = shuffle([0, 1, 2], rand);
  return { question: f.q, figure: null, options: order.map((i) => f.items[i]!), answer: order.indexOf(0), solution: f.why };
}
/** Zufällige Stellung aus einer Partie mit `moves` Zügen, noch nicht zu Ende. */
export function randomBoard(rand: () => number, accept: (b: Board) => boolean): Board {
  for (let tries = 0; tries < 5000; tries++) {
    let b = EMPTY;
    const moves = int(rand, 3, 6);
    for (let i = 0; i < moves && !isOver(b); i++) {
      const free = freeCells(b);
      b = place(b, free[Math.floor(rand() * free.length)]!);
    }
    if (!isOver(b) && accept(b)) return b;
  }
  throw new Error('keine passende Stellung');
}
const other = (m: 'x' | 'o') => (m === 'x' ? 'o' : 'x');

const stickRule = (m: number) => txt(`Jeder nimmt abwechselnd 1 bis ${m} Hölzer. Wer das letzte nimmt, gewinnt.`, `Players take 1 to ${m} matches in turn. Whoever takes the last one wins.`);
const join = (a: Txt, b: Txt): Txt => txt(`${a.de} ${b.de}`, `${a.en} ${b.en}`);

function takeTask(rand: () => number, m: number, misere: boolean): Draft {
  const d = m + 1;
  const start = int(rand, m + 2, 4 * d + m);
  const n = nimWinning(start, { max: m, misere }) ? start : start + 1;
  const k = misere ? (n - 1) % d : n % d;
  const rule = misere
    ? txt(`Jeder nimmt 1 bis ${m} Hölzer. Wer das letzte nimmt, verliert.`, `Players take 1 to ${m} matches. Whoever takes the last one loses.`)
    : stickRule(m);
  const goal = n - k;
  return {
    question: join(rule, txt(`Es liegen ${n} Hölzer und du bist am Zug. Wie viele nimmst du, um sicher zu gewinnen?`, `There are ${n} matches and it is your turn. How many do you take to win for certain?`)),
    figure: { type: 'sticks', n },
    options: null,
    answer: k,
    solution: txt(
      `Nimm ${k}. Dann liegen ${goal} Hölzer, eine Verluststellung: ${goal} geteilt durch ${d} lässt den Rest ${goal % d}.`,
      `Take ${k}. Then ${goal} are left, a losing position: ${goal} divided by ${d} leaves remainder ${goal % d}.`,
    ),
  };
}

const MAKERS: readonly ((rand: () => number) => Draft)[] = [
  (rand) => takeTask(rand, 3, false),
  (rand) => {
    const win = rand() < 0.5;
    const n = win ? 4 * int(rand, 1, 7) + int(rand, 1, 3) : 4 * int(rand, 1, 7);
    return {
      question: join(stickRule(3), txt(`Du bist am Zug und es liegen ${n} Hölzer. Was für eine Stellung ist das?`, `It is your turn and there are ${n} matches. What kind of position is this?`)),
      figure: { type: 'sticks', n },
      options: [txt('Gewinnstellung', 'winning position'), txt('Verluststellung', 'losing position')],
      answer: win ? 0 : 1,
      solution: win
        ? txt(`${n} ist kein Vielfaches von 4. Du kannst ${n % 4} nehmen und ${n - (n % 4)} liegen lassen.`, `${n} is not a multiple of 4. You can take ${n % 4} and leave ${n - (n % 4)}.`)
        : txt(`${n} ist ein Vielfaches von 4. Jeder Zug lässt der Gegenseite eine Gewinnstellung.`, `${n} is a multiple of 4. Every move leaves the opponent a winning position.`),
    };
  },
  (rand) => {
    const b = randomBoard(rand, (s) => winningCells(s, toMove(s)).length === 1);
    const cell = winningCells(b, toMove(b))[0]! + 1;
    const me = toMove(b).toUpperCase();
    return {
      question: txt(`${me} ist am Zug. Auf welches Feld muss ${me} setzen, um sofort zu gewinnen? Gib die Feldnummer an.`, `It is ${me}’s turn. Which square wins immediately? Enter its number.`),
      figure: { type: 'board', board: b },
      options: null,
      answer: cell,
      solution: txt(`Feld ${cell} macht drei in einer Reihe.`, `Square ${cell} completes three in a row.`),
    };
  },
  (rand) => {
    const b = randomBoard(rand, (s) => winningCells(s, toMove(s)).length === 0 && winningCells(s, other(toMove(s))).length === 1);
    const me = toMove(b);
    const cell = winningCells(b, other(me))[0]! + 1;
    const [a, c] = [me.toUpperCase(), other(me).toUpperCase()];
    return {
      question: txt(`${a} ist am Zug und kann nicht sofort gewinnen. Auf welches Feld muss ${a} setzen, damit ${c} nicht im nächsten Zug gewinnt?`, `It is ${a}’s turn and ${a} cannot win at once. Which square stops ${c} from winning next turn?`),
      figure: { type: 'board', board: b },
      options: null,
      answer: cell,
      solution: txt(`${c} droht auf Feld ${cell}. Dort muss ${a} setzen.`, `${c} threatens square ${cell}. ${a} has to take it.`),
    };
  },
  (rand) => {
    const n = int(rand, 2, 6);
    const leaves = rand() < 0.5;
    const c = nimTreeCounts(n, 2);
    const answer = leaves ? c.leaves : c.nodes;
    return {
      question: join(
        txt(`NIM mit ${n} Hölzern, je Zug 1 oder 2.`, `Nim with ${n} matches, 1 or 2 per turn.`),
        leaves ? txt('Wie viele Blätter hat der vollständige Spielbaum?', 'How many leaves does the complete game tree have?') : txt('Wie viele Knoten hat der vollständige Spielbaum?', 'How many nodes does the complete game tree have?'),
      ),
      figure: { type: 'sticks', n },
      options: null,
      answer,
      solution: leaves
        ? txt(`Es sind ${answer} Blätter: so viele Spielverläufe gibt es.`, `There are ${answer} leaves: that is the number of possible games.`)
        : txt(`Es sind ${answer} Knoten: die Wurzel und die Knoten der Teilbäume für ${n - 1} und ${n - 2} Hölzer.`, `There are ${answer} nodes: the root plus the nodes of the subtrees for ${n - 1} and ${n - 2} matches.`),
    };
  },
  (rand) => factDraft(BASIC_FACTS[int(rand, 0, BASIC_FACTS.length - 1)]!, rand),
  (rand) => takeTask(rand, [2, 4, 5, 6][int(rand, 0, 3)]!, false),
  (rand) => takeTask(rand, int(rand, 2, 4), true),
  (rand) => {
    const [width, depth] = [
      [2, 2],
      [2, 3],
      [3, 2],
    ][int(rand, 0, 2)]!;
    const leaves = leafValues(leafCount(width!, depth!), int(rand, 1, 99999));
    const answer = minimax(miniTree(width!, depth!, leaves));
    return {
      question: txt('Oben ist MAX am Zug, die Ebenen wechseln ab. Welchen Wert hat die Wurzel nach Minimax?', 'MAX moves at the top and the levels alternate. What value does the root get by minimax?'),
      figure: { type: 'tree', width: width!, depth: depth!, leaves },
      options: null,
      answer,
      solution: txt(`Von unten nach oben abwechselnd Maximum und Minimum bilden: Die Wurzel erhält ${answer}.`, `Take maximum and minimum in turn from the bottom up: the root gets ${answer}.`),
    };
  },
  (rand) => {
    const [width, depth] = [
      [2, 2],
      [2, 3],
      [3, 2],
    ][int(rand, 0, 2)]!;
    const total = leafCount(width!, depth!);
    let leaves: number[];
    let seen: number;
    let tie: boolean;
    do {
      leaves = leafValues(total, int(rand, 1, 99999));
      const steps = miniSteps(miniTree(width!, depth!, leaves), true);
      seen = leavesSeen(steps);
      // Bei Gleichstand schneidet nicht jede Fassung ab: Die Anzahl wäre nicht eindeutig
      tie = steps.some((s) => s.kind === 'cut' && s.have === s.bound);
    } while (seen === total || tie);
    return {
      question: txt('Oben ist MAX am Zug. Wie viele Blätter wertet Alpha-Beta aus, wenn es von links nach rechts geht?', 'MAX moves at the top. How many leaves does alpha-beta evaluate, going from left to right?'),
      figure: { type: 'tree', width: width!, depth: depth!, leaves },
      options: null,
      answer: seen,
      solution: txt(`Es werden ${seen} von ${total} Blättern ausgewertet, die anderen können das Ergebnis nicht mehr ändern.`, `${seen} of ${total} leaves are evaluated; the others can no longer change the result.`),
    };
  },
  (rand) => {
    const want = int(rand, -1, 1);
    const b = randomBoard(rand, (s) => {
      const values = moveValues(s).map((x) => x.value);
      return freeCells(s).length >= 3 && freeCells(s).length <= 6 && Math.max(...values) === want;
    });
    const me = toMove(b).toUpperCase();
    const options = [txt(`${me} gewinnt`, `${me} wins`), txt('unentschieden', 'draw'), txt(`${me} verliert`, `${me} loses`)];
    const answer = 1 - want;
    return {
      question: txt(`${me} ist am Zug. Wie endet das Spiel, wenn beide Seiten perfekt spielen?`, `It is ${me}’s turn. How does the game end if both sides play perfectly?`),
      figure: { type: 'board', board: b },
      options,
      answer,
      solution: [
        txt(`Gegen richtiges Spiel kann ${me} den Verlust nicht verhindern.`, `Against correct play ${me} cannot avoid losing.`),
        txt('Mit dem besten Zug bleibt es unentschieden, mehr ist nicht möglich.', 'With the best move it stays a draw; more is not possible.'),
        txt(`${me} hat einen Zug, nach dem der Sieg nicht mehr zu verhindern ist.`, `${me} has a move after which the win cannot be stopped.`),
      ][want + 1]!,
    };
  },
  (rand) => factDraft(DEEP_FACTS[int(rand, 0, DEEP_FACTS.length - 1)]!, rand),
];

export function makeTask(n: number): Task {
  const num = Number.isFinite(n) ? Math.max(1, Math.min(999, Math.round(n))) : 1;
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(num * 4177 + 11);
  return { n: num, kind, level: kind <= 6 ? 'basic' : 'advanced', ...MAKERS[kind - 1]!(rand) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, input: string): Verdict {
  const s = input.trim();
  if (!/^\d{1,4}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
