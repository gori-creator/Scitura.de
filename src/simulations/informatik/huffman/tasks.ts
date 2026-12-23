/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { countSymbols, decode, encode, fixedLength, fullTree, readCodes, totalBits, totalCount, type Code, type Count } from './huffman';
import { lzwPack } from './lzw';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Angaben in fester Schriftbreite. */
  figure: readonly (string | Txt)[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;
const int = (rand: Rand, a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;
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

const both = (s: string): Txt => txt(s, s);
/** Verschiedene Zeichen mit vorgegebenen Anzahlen. */
const named = (ns: readonly number[]): Count[] => ns.map((n, i) => ({ s: 'ABCDEFGH'[i]!, n }));
const amounts = (counts: readonly Count[]): Txt[] => [both(counts.map((c) => `${c.s} ${c.n}`).join('   '))];
const tableLine = (code: Code): Txt[] => [both([...code].map(([s, c]) => `${s}=${c}`).join('  '))];
/** Präfixfreier Code mit vier Zeichen und zufällig vertauschten Ästen. */
function fourCode(rand: Rand): Code {
  const [p, q, r] = [int(rand, 0, 1), int(rand, 0, 1), int(rand, 0, 1)];
  const letters = shuffle([...'AEIRST'], rand).slice(0, 4).sort();
  const codes = shuffle([`${p}`, `${1 - p}${q}`, `${1 - p}${1 - q}${r}`, `${1 - p}${1 - q}${1 - r}`], rand);
  return new Map(letters.map((s, i) => [s, codes[i]!]));
}

/* ---------------- Grundniveau ---------------- */
/** Wie oft kommt ein Zeichen vor? */
function kindCount(rand: Rand, round: number): Draft {
  const word = ['ANANASSAFT', 'TOMATENSALAT', 'KAFFEETASSE', 'PAPPELALLEE', 'SEEREISE', 'BANANENBAUM'][round % 6]!;
  const counts = [...countSymbols(word)].sort((a, b) => b.n - a.n);
  const c = pick(counts.slice(0, 2), rand);
  return {
    question: txt(`Wie oft kommt ${c.s} in diesem Text vor?`, `How often does ${c.s} occur in this text?`),
    figure: [word],
    answer: c.n,
    solution: txt(
      `${c.s} kommt ${c.n}-mal vor. Alle Anzahlen: ${counts.map((x) => `${x.s} ${x.n}`).join(', ')}. Zusammen sind es ${word.length}.`,
      `${c.s} occurs ${c.n} times. All counts: ${counts.map((x) => `${x.s} ${x.n}`).join(', ')}. Together they make ${word.length}.`,
    ),
  };
}
/** Erster Schritt: Welche Anzahl steht im neuen Knoten? */
function kindFirst(rand: Rand): Draft {
  const ns = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand).slice(0, 5);
  const [a, b] = [...ns].sort((x, y) => x - y);
  return {
    question: txt('Du baust einen Huffman-Baum. Welche Zahl steht im ersten neuen Knoten?', 'You are building a Huffman tree. Which number is in the first new node?'),
    figure: amounts(named(ns)),
    answer: a! + b!,
    solution: txt(`Die zwei kleinsten Anzahlen sind ${a} und ${b}. ${a} + ${b} = ${a! + b!}.`, `The two smallest counts are ${a} and ${b}. ${a} + ${b} = ${a! + b!}.`),
  };
}
const kindFacts = fact([
  {
    q: txt('Welche Zeichen bekommen bei Huffman die kürzesten Codes?', 'Which characters get the shortest codes with Huffman?'),
    o: [
      txt('Die häufigsten.', 'The most frequent ones.'),
      txt('Die ersten im Alphabet.', 'The first ones in the alphabet.'),
      txt('Die seltensten.', 'The rarest ones.'),
      txt('Alle Codes sind gleich lang.', 'All codes have the same length.'),
    ],
    s: txt('Was oft vorkommt, soll wenig kosten. Seltene Zeichen dürfen lange Codes haben.', 'What occurs often should cost little. Rare characters may have long codes.'),
  },
  {
    q: txt('Was heißt präfixfrei?', 'What does prefix-free mean?'),
    o: [
      txt('Kein Code ist der Anfang eines anderen.', 'No code is the beginning of another one.'),
      txt('Kein Code beginnt mit 0.', 'No code starts with 0.'),
      txt('Alle Codes sind gleich lang.', 'All codes have the same length.'),
      txt('Zwischen den Codes steht eine Lücke.', 'There is a gap between the codes.'),
    ],
    s: txt('Darum ist beim Lesen sofort klar, wann ein Zeichen zu Ende ist.', 'So when reading, it is immediately clear when a character ends.'),
  },
  {
    q: txt('Welche zwei Bäume verbindest du als Nächstes?', 'Which two trees do you join next?'),
    o: [
      txt('Die zwei mit den kleinsten Anzahlen.', 'The two with the smallest counts.'),
      txt('Die zwei mit den größten Anzahlen.', 'The two with the largest counts.'),
      txt('Den kleinsten und den größten.', 'The smallest and the largest.'),
      txt('Zwei beliebige.', 'Any two.'),
    ],
    s: txt('Jedes Verbinden macht die Codes darunter um 1 Bit länger. Das soll möglichst wenige Zeichen treffen.', 'Every join makes the codes below 1 bit longer. That should affect as few characters as possible.'),
  },
  {
    q: txt('Woran erkennst du beim Decodieren, dass ein Zeichen fertig ist?', 'How can you tell when decoding that a character is complete?'),
    o: [
      txt('Du bist an einem Blatt des Baumes.', 'You have reached a leaf of the tree.'),
      txt('Es kommt eine 0.', 'A 0 comes.'),
      txt('Du hast 8 Bits gelesen.', 'You have read 8 bits.'),
      txt('Es kommt ein Leerzeichen.', 'A space comes.'),
    ],
    s: txt('Am Blatt schreibst du das Zeichen auf und beginnst wieder an der Wurzel.', 'At the leaf you write down the character and start again at the root.'),
  },
  {
    q: txt('Wo stehen die Zeichen im Huffman-Baum?', 'Where are the characters in a Huffman tree?'),
    o: [
      txt('Nur an den Blättern.', 'Only at the leaves.'),
      txt('Nur an der Wurzel.', 'Only at the root.'),
      txt('An allen Knoten.', 'At all nodes.'),
      txt('An den Kanten.', 'At the edges.'),
    ],
    s: txt('Stünde ein Zeichen weiter oben, wäre sein Code der Anfang von anderen Codes.', 'If a character were further up, its code would be the beginning of other codes.'),
  },
  {
    q: txt('Im Morsealphabet ist E nur ein Punkt. Warum?', 'In Morse code, E is just a dot. Why?'),
    o: [
      txt('E kommt sehr oft vor.', 'E occurs very often.'),
      txt('E ist ein Selbstlaut.', 'E is a vowel.'),
      txt('E steht vorn im Alphabet.', 'E is near the start of the alphabet.'),
      txt('E ist leicht zu schreiben.', 'E is easy to write.'),
    ],
    s: txt('Dieselbe Idee wie bei Huffman. Morse ist aber nicht präfixfrei und braucht deshalb Pausen.', 'The same idea as with Huffman. But Morse is not prefix-free and therefore needs pauses.'),
  },
]);
/** Wort mit einer Codetabelle codieren. */
function kindEncode(rand: Rand): Draft {
  const code = fourCode(rand);
  const letters = [...code.keys()];
  const word = Array.from({ length: 4 }, (_, i) => (i < 2 ? letters[int(rand, 0, 3)]! : pick(letters, rand))).join('');
  const good = encode(word, code);
  const wrong = new Set<string>();
  const back = [...good].reverse().join('');
  const swapped = [...good].map((b) => (b === '0' ? '1' : '0')).join('');
  for (const w of [swapped, back, good.slice(0, -1), `${good}0`, `${good.slice(0, 1)}${good}`]) if (w !== good && wrong.size < 3) wrong.add(w);
  return {
    question: txt(`Codiere das Wort ${word}.`, `Encode the word ${word}.`),
    figure: tableLine(code),
    ...choice([good, ...wrong].map(both), rand),
    solution: txt(`${[...word].map((s) => `${s} = ${code.get(s)}`).join(', ')}. Aneinandergehängt: ${good}.`, `${[...word].map((s) => `${s} = ${code.get(s)}`).join(', ')}. Put together: ${good}.`),
  };
}
/** Bitfolge decodieren. */
function kindDecode(rand: Rand): Draft {
  const code = fourCode(rand);
  const letters = [...code.keys()];
  const word = Array.from({ length: 4 }, () => pick(letters, rand)).join('');
  const bits = encode(word, code);
  const wrong = new Set<string>();
  while (wrong.size < 3) {
    const at = int(rand, 0, 3);
    const w = word.slice(0, at) + pick(letters, rand) + word.slice(at + 1);
    if (w !== word) wrong.add(w);
  }
  return {
    question: txt(`Decodiere die Bitfolge ${bits}.`, `Decode the bit sequence ${bits}.`),
    figure: tableLine(code),
    ...choice([word, ...wrong].map(both), rand),
    solution: txt(`Von links lesen: ${[...word].map((s) => code.get(s)).join(' | ')}, also ${decode(bits, code).text}.`, `Read from the left: ${[...word].map((s) => code.get(s)).join(' | ')}, so ${decode(bits, code).text}.`),
  };
}
/** Feste Codelänge für k Zeichen. */
function kindFixed(rand: Rand): Draft {
  const k = pick([3, 5, 6, 7, 9, 10, 12, 20, 26, 30, 40], rand);
  const b = fixedLength(k);
  return {
    question: txt(
      `Ein Text enthält ${k} verschiedene Zeichen. Alle Codes sollen gleich lang sein. Wie viele Bits braucht jeder Code mindestens?`,
      `A text contains ${k} different characters. All codes are to have the same length. How many bits does every code need at least?`,
    ),
    answer: b,
    solution: txt(
      `Mit ${b - 1} ${b === 2 ? 'Bit' : 'Bits'} gibt es nur ${2 ** (b - 1)} Muster, mit ${b} Bits sind es ${2 ** b}. Das reicht für ${k} Zeichen.`,
      `With ${b - 1} ${b === 2 ? 'bit' : 'bits'} there are only ${2 ** (b - 1)} patterns, with ${b} bits there are ${2 ** b}. That is enough for ${k} characters.`,
    ),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
/** Bits für den ganzen Text mit fertigem Baum. */
function kindTotal(rand: Rand): Draft {
  const counts = named(split(rand, 5, 9));
  const bits = totalBits(counts, readCodes(fullTree(counts)));
  return {
    question: txt('Baue den Huffman-Baum. Wie viele Bits braucht der ganze Text?', 'Build the Huffman tree. How many bits does the whole text need?'),
    figure: amounts(counts),
    answer: bits,
    solution: sumOfJoins(counts, bits),
  };
}
/** Anzahlen von a bis b, absteigend. */
const split = (rand: Rand, k: number, most: number): number[] => Array.from({ length: k }, () => int(rand, 1, most)).sort((a, b) => b - a);
/** Rechenweg: Die Summe aller neuen Knoten ist die Zahl der Bits. */
function sumOfJoins(counts: readonly Count[], bits: number): Txt {
  const inner: number[] = [];
  const queue = counts.map((c) => c.n);
  while (queue.length > 1) {
    queue.sort((a, b) => a - b);
    const sum = queue.shift()! + queue.shift()!;
    inner.push(sum);
    queue.push(sum);
  }
  return txt(`Neue Knoten: ${inner.join(', ')}. Ihre Summe ist die Zahl der Bits: ${bits}.`, `New nodes: ${inner.join(', ')}. Their sum is the number of bits: ${bits}.`);
}
/** Bits aus Anzahlen und Codelängen; im Lösungstext steht das Mittel. */
function kindMean(rand: Rand): Draft {
  const lengths = [1, 2, 3, 3];
  const [a, b, c, d] = pick(
    [
      [50, 25, 15, 10],
      [60, 20, 10, 10],
      [70, 15, 10, 5],
      [55, 25, 10, 10],
      [40, 30, 20, 10],
      [80, 10, 5, 5],
    ],
    rand,
  ) as [number, number, number, number];
  const sum = [a, b, c, d].reduce((s, n, i) => s + n * lengths[i]!, 0);
  return {
    question: txt(
      'Ein Text hat 100 Zeichen. Du kennst Anzahl und Code jedes Zeichens. Wie viele Bits braucht der ganze Text?',
      'A text has 100 characters. You know the count and the code of every character. How many bits does the whole text need?',
    ),
    figure: [a, b, c, d].map((n, i) => txt(`${'ABCD'[i]}: ${n}-mal, Code ${['0', '10', '110', '111'][i]}`, `${'ABCD'[i]}: ${n} times, code ${['0', '10', '110', '111'][i]}`)),
    answer: sum,
    solution: txt(
      `${a} · 1 + ${b} · 2 + ${c} · 3 + ${d} · 3 = ${sum} Bits. Im Mittel sind das ${String(sum / 100).replace('.', ',')} Bits je Zeichen statt 2 bei fester Länge.`,
      `${a} · 1 + ${b} · 2 + ${c} · 3 + ${d} · 3 = ${sum} bits. On average that is ${sum / 100} bits per character instead of 2 with a fixed length.`,
    ),
  };
}
/** Welcher Code ist präfixfrei? */
function kindPrefix(rand: Rand): Draft {
  const good = [...fourCode(rand).values()].sort((a, b) => a.length - b.length);
  // Ein Code wird durch einen Anfang oder eine Verlängerung eines anderen ersetzt
  const [p, q, r] = [good[0]!, good[1]!, good[2]!];
  const bad = [
    [p, q, r, `${p}0`],
    [p, q, q[0]!, r],
    [p, `${q}0`, q, `${p}1`],
  ];
  const line = (code: readonly string[]) => both(code.join(', '));
  return {
    question: txt('Welcher Code ist präfixfrei?', 'Which code is prefix-free?'),
    ...choice([good, ...bad].map(line), rand),
    solution: txt(`Bei ${good.join(', ')} ist kein Code der Anfang eines anderen. Bei den übrigen gibt es so ein Paar.`, `In ${good.join(', ')} no code is the beginning of another. The others contain such a pair.`),
  };
}
/** Wie viele Bits spart Huffman gegenüber der festen Länge? */
function kindSaved(rand: Rand): Draft {
  const counts = named([int(rand, 9, 16), ...split(rand, 3, 5)]);
  const bits = totalBits(counts, readCodes(fullTree(counts)));
  const total = totalCount(counts);
  const fixed = total * fixedLength(counts.length);
  return {
    question: txt('Wie viele Bits spart der Huffman-Code gegenüber einem Code mit fester Länge?', 'How many bits does the Huffman code save compared with a fixed-length code?'),
    figure: amounts(counts),
    answer: fixed - bits,
    solution: txt(`Fest: ${total} · 2 = ${fixed} Bits. Huffman: ${bits} Bits. ${fixed} − ${bits} = ${fixed - bits}.`, `Fixed: ${total} · 2 = ${fixed} bits. Huffman: ${bits} bits. ${fixed} − ${bits} = ${fixed - bits}.`),
  };
}
/** LZW von Hand: Wie viele Nummern werden ausgegeben? */
function kindLzw(rand: Rand, round: number): Draft {
  const unit = ['AB', 'ABC', 'AAB', 'A', 'ABB', 'ABAC'][round % 6]!;
  const word = unit.repeat(9).slice(0, int(rand, 7, 9));
  const steps = lzwPack(word);
  const start = [...new Set(word)].sort();
  return {
    question: txt(
      `Packe den Text mit LZW. Am Anfang stehen im Wörterbuch ${start.map((s, i) => `${i + 1} = ${s}`).join(', ')}. Wie viele Nummern gibst du aus?`,
      `Pack the text with LZW. At the start the dictionary holds ${start.map((s, i) => `${i + 1} = ${s}`).join(', ')}. How many numbers do you output?`,
    ),
    figure: [word],
    answer: steps.length,
    solution: txt(`Zerlegt: ${steps.map((s) => s.word).join(' | ')}. Ausgabe: ${steps.map((s) => s.out).join(', ')}.`, `Split up: ${steps.map((s) => s.word).join(' | ')}. Output: ${steps.map((s) => s.out).join(', ')}.`),
  };
}
const kindExpert = fact([
  {
    q: txt('Alle acht Zeichen eines Textes sind gleich häufig. Was bringt Huffman?', 'All eight characters of a text are equally frequent. What does Huffman achieve?'),
    o: [
      txt('Nichts: Jeder Code hat 3 Bits.', 'Nothing: every code has 3 bits.'),
      txt('Es spart die Hälfte.', 'It saves half.'),
      txt('Ein Zeichen bekommt 1 Bit.', 'One character gets 1 bit.'),
      txt('Der Text wird länger.', 'The text gets longer.'),
    ],
    s: txt('Der Baum wird ganz gleichmäßig, mit 3 Ebenen für 8 Blätter. Huffman lebt von Unterschieden in der Häufigkeit.', 'The tree becomes perfectly even, with 3 levels for 8 leaves. Huffman lives on differences in frequency.'),
  },
  {
    q: txt('Beim Huffman-Code kippt ein Bit. Was kann passieren?', 'One bit of a Huffman code flips. What can happen?'),
    o: [
      txt('Auch folgende Zeichen werden falsch gelesen.', 'Following characters are read wrongly too.'),
      txt('Immer nur genau ein Zeichen ist falsch.', 'Always exactly one character is wrong.'),
      txt('Der Fehler korrigiert sich von selbst.', 'The error corrects itself.'),
      txt('Das Lesen bricht immer ab.', 'Reading always stops.'),
    ],
    s: txt('Die Grenzen zwischen den Zeichen verschieben sich. Oft findet das Lesen nach einigen Zeichen wieder in den Takt.', 'The boundaries between the characters shift. Often reading gets back in step after a few characters.'),
  },
  {
    q: txt('Zwei Personen bauen zum selben Text verschiedene Huffman-Bäume. Beide haben richtig gearbeitet. Was gilt?', 'Two people build different Huffman trees for the same text. Both worked correctly. What is true?'),
    o: [
      txt('Beide brauchen gleich viele Bits.', 'Both need the same number of bits.'),
      txt('Einer der Bäume ist länger.', 'One of the trees needs more bits.'),
      txt('Das kann nicht sein.', 'That cannot happen.'),
      txt('Beide haben dieselben Codes.', 'Both have the same codes.'),
    ],
    s: txt('Bei Gleichstand darf man wählen, auch links und rechts sind frei. Die Summe der Bits bleibt immer gleich.', 'With a tie you may choose, and left and right are free too. The sum of the bits always stays the same.'),
  },
  {
    q: txt('Was muss man außer den Bits noch mitschicken?', 'What has to be sent besides the bits?'),
    o: [
      txt('Den Baum oder die Codetabelle.', 'The tree or the code table.'),
      txt('Den ganzen Text.', 'The whole text.'),
      txt('Die Uhrzeit.', 'The time of day.'),
      txt('Nichts, der Empfänger rät.', 'Nothing, the receiver guesses.'),
    ],
    s: txt('Ohne den Baum weiß niemand, was die Bits bedeuten. Bei kurzen Texten kostet das mehr, als gespart wird.', 'Without the tree nobody knows what the bits mean. For short texts that costs more than is saved.'),
  },
  {
    q: txt('Warum muss man bei LZW das Wörterbuch nicht mitschicken?', 'Why does the dictionary not have to be sent with LZW?'),
    o: [
      txt('Der Empfänger baut es beim Lesen selbst auf.', 'The receiver builds it up while reading.'),
      txt('Es ist immer leer.', 'It is always empty.'),
      txt('Es steht im Internet.', 'It is on the internet.'),
      txt('Es ist geheim.', 'It is secret.'),
    ],
    s: txt('Nur die Einträge vom Anfang müssen beide kennen. Jeder neue Eintrag ergibt sich aus dem schon Gelesenen.', 'Both only need to know the entries from the start. Every new entry follows from what has been read.'),
  },
  {
    q: txt('Welcher Text eignet sich für LZW besonders gut?', 'Which text suits LZW especially well?'),
    o: [
      txt('Einer, in dem sich Stücke oft wiederholen.', 'One in which pieces repeat often.'),
      txt('Einer, in dem jedes Zeichen nur einmal vorkommt.', 'One in which every character occurs only once.'),
      txt('Einer mit zufälligen Zeichen.', 'One with random characters.'),
      txt('Ein möglichst kurzer.', 'One that is as short as possible.'),
    ],
    s: txt('Je länger die Stücke im Wörterbuch werden, desto mehr Zeichen ersetzt eine einzige Nummer.', 'The longer the pieces in the dictionary get, the more characters a single number replaces.'),
  },
]);

const MAKERS: readonly Maker[] = [kindCount, kindFirst, kindFacts, kindEncode, kindDecode, kindFixed, kindTotal, kindMean, kindPrefix, kindSaved, kindLzw, kindExpert];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const i = (Math.max(1, Math.floor(n)) - 1) % TASK_COUNT;
  const round = Math.floor((Math.max(1, Math.floor(n)) - 1) / TASK_COUNT);
  const draft = MAKERS[i]!(seededRandom(n * 137 + 29), round);
  return { figure: null, options: null, ...draft, n, kind: i + 1, level: i < BASIC ? 'basic' : 'advanced' };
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
