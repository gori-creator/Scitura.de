/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { DATA_AT, decode, dataOf, distance, encode, failed } from './hamming';
import { choose, flip, ones, withCross, withParity, type Parity } from './parity';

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
const word = (bits: readonly number[]): string => bits.join('');
const bitsOf = (rand: Rand, n: number): number[] => Array.from({ length: n }, () => int(rand, 0, 1));
/** Datenwort, das weder nur aus Nullen noch nur aus Einsen besteht. */
function mixed(rand: Rand, n: number): number[] {
  for (;;) {
    const d = bitsOf(rand, n);
    if (ones(d) > 0 && ones(d) < n) return d;
  }
}
const KINDS: Record<Parity, Txt> = { gerade: txt('gerade', 'even'), ungerade: txt('ungerade', 'odd') };

/* ---------------- Grundniveau ---------------- */
/** Prüfbit rechts anhängen: Welches Wort wird gesendet? */
function kindAppend(rand: Rand, round: number): Draft {
  const kind: Parity = round % 2 ? 'ungerade' : 'gerade';
  const d = mixed(rand, 7);
  const good = withParity(d, kind);
  const k = ones(d);
  const other = flip(d, [int(rand, 0, 6)]);
  return {
    question: txt(
      `Hänge rechts ein Paritätsbit an. Die Zahl der Einsen soll zusammen ${KINDS[kind].de} sein. Was wird gesendet?`,
      `Append a parity bit on the right. The number of ones should be ${KINDS[kind].en} altogether. What is sent?`,
    ),
    figure: [word(d)],
    ...choice(
      [good, flip(good, [7]), withParity(other, kind), flip(withParity(other, kind), [7])].map((b) => both(word(b))),
      rand,
    ),
    solution: txt(
      `${k} ${k === 1 ? 'Eins' : 'Einsen'} im Wort, das ist ${KINDS[k % 2 ? 'ungerade' : 'gerade'].de}. Das Prüfbit ist ${good[7]}.`,
      `${k} ${k === 1 ? 'one' : 'ones'} in the word, which is ${KINDS[k % 2 ? 'ungerade' : 'gerade'].en}. The check bit is ${good[7]}.`,
    ),
  };
}
/** Genau eines von vier Wörtern verletzt die Regel. */
function kindBroken(rand: Rand): Draft {
  const bad = flip(withParity(mixed(rand, 7), 'gerade'), [int(rand, 0, 7)]);
  const list = [bad];
  while (list.length < 4) {
    const b = withParity(mixed(rand, 7), 'gerade');
    if (!list.some((x) => word(x) === word(b))) list.push(b);
  }
  return {
    question: txt('Vereinbart ist gerade Parität. Welches Wort ist sicher beschädigt?', 'Even parity was agreed. Which word is certainly damaged?'),
    ...choice(
      list.map((b) => both(word(b))),
      rand,
    ),
    solution: txt(
      `${word(bad)} hat ${ones(bad)} ${ones(bad) === 1 ? 'Eins' : 'Einsen'}, das ist ungerade. Bei den anderen ist die Zahl gerade.`,
      `${word(bad)} has ${ones(bad)} ${ones(bad) === 1 ? 'one' : 'ones'}, which is odd. In the others the number is even.`,
    ),
  };
}
const kindFacts = fact([
  {
    q: txt('Wozu schickt man ein Paritätsbit mit?', 'Why is a parity bit sent along?'),
    o: [
      txt('Damit der Empfänger ein gekipptes Bit bemerkt.', 'So that the receiver notices a flipped bit.'),
      txt('Damit die Nachricht geheim bleibt.', 'So that the message stays secret.'),
      txt('Damit die Nachricht kürzer wird.', 'So that the message gets shorter.'),
      txt('Damit die Leitung schneller ist.', 'So that the line is faster.'),
    ],
    s: txt('Der Empfänger zählt die Einsen nach. Passt die Zahl nicht, ist unterwegs etwas gekippt.', 'The receiver counts the ones again. If the number does not match, something flipped on the way.'),
  },
  {
    q: txt('Das Paritätsbit meldet einen Fehler. Was weiß der Empfänger?', 'The parity bit reports an error. What does the receiver know?'),
    o: [
      txt('Nur, dass etwas falsch ist.', 'Only that something is wrong.'),
      txt('Welches Bit gekippt ist.', 'Which bit flipped.'),
      txt('Wie die Nachricht richtig heißt.', 'What the correct message is.'),
      txt('Wer die Leitung gestört hat.', 'Who disturbed the line.'),
    ],
    s: txt('Jedes einzelne gekippte Bit führt zur selben Meldung. Der Empfänger bittet, noch einmal zu senden.', 'Every single flipped bit leads to the same report. The receiver asks for the message again.'),
  },
  {
    q: txt('Was kann bei der Kreuzparität passieren, wenn genau ein Bit kippt?', 'With two-dimensional parity, what happens if exactly one bit flips?'),
    o: [
      txt('Eine Zeile und eine Spalte passen nicht mehr.', 'One row and one column no longer match.'),
      txt('Alle Zeilen passen nicht mehr.', 'All rows no longer match.'),
      txt('Es fällt niemandem auf.', 'Nobody notices.'),
      txt('Nur die Prüfzeile passt nicht mehr.', 'Only the check row no longer matches.'),
    ],
    s: txt('Das falsche Bit steht dort, wo sich diese Zeile und diese Spalte kreuzen.', 'The wrong bit is where that row and that column cross.'),
  },
  {
    q: txt('Kann auch das Prüfbit selbst unterwegs kippen?', 'Can the check bit itself flip on the way?'),
    o: [
      txt('Ja, und der Empfänger meldet dann auch einen Fehler.', 'Yes, and then the receiver also reports an error.'),
      txt('Nein, Prüfbits sind geschützt.', 'No, check bits are protected.'),
      txt('Ja, aber das merkt nie jemand.', 'Yes, but nobody ever notices.'),
      txt('Nein, es wird nicht gesendet.', 'No, it is not sent.'),
    ],
    s: txt('Für die Leitung ist das Prüfbit ein Bit wie jedes andere. Kippt es, passt die Zahl der Einsen auch nicht mehr.', 'For the line, the check bit is a bit like any other. If it flips, the number of ones no longer matches either.'),
  },
  {
    q: txt('Du sendest jedes Bit dreimal. Es kommt 1 0 1 an. Was war vermutlich gemeint?', 'You send every bit three times. 1 0 1 arrives. What was probably meant?'),
    o: [
      txt('1, denn die Mehrheit entscheidet.', '1, because the majority decides.'),
      txt('0, denn das mittlere Bit zählt.', '0, because the middle bit counts.'),
      txt('Das lässt sich nie sagen.', 'You can never tell.'),
      txt('Beides gleichzeitig.', 'Both at once.'),
    ],
    s: txt('Dass ein Bit kippt, ist wahrscheinlicher als zwei gekippte Bits. Dafür muss man dreimal so viel senden.', 'One flipped bit is more likely than two. The price is sending three times as much.'),
  },
  {
    q: txt('Welche Störung kippt Bits auf dem Weg?', 'Which disturbance flips bits on the way?'),
    o: [
      txt('Ein Blitz in der Nähe der Leitung.', 'Lightning close to the line.'),
      txt('Ein leiser Lüfter.', 'A quiet fan.'),
      txt('Ein zu heller Bildschirm.', 'A screen that is too bright.'),
      txt('Ein langer Dateiname.', 'A long file name.'),
    ],
    s: txt('Störungen verändern Spannungen oder Funkwellen. Dann liest der Empfänger manchmal 1 statt 0.', 'Disturbances change voltages or radio waves. Then the receiver sometimes reads 1 instead of 0.'),
  },
  {
    q: txt('Auf einer CD ist ein kleiner Kratzer, die Musik läuft trotzdem. Warum?', 'A CD has a small scratch, yet the music plays. Why?'),
    o: [
      txt('Zusätzliche Bits helfen, die fehlenden zu berechnen.', 'Extra bits help to calculate the missing ones.'),
      txt('Der Kratzer ist unsichtbar.', 'The scratch is invisible.'),
      txt('Die Musik steht zweimal komplett darauf.', 'The music is stored twice in full.'),
      txt('Der Player lädt die Musik aus dem Internet.', 'The player downloads the music from the internet.'),
    ],
    s: txt('Die CD nutzt einen Code, der viele Fehler hintereinander repariert. Erst bei großen Kratzern springt die Musik.', 'A CD uses a code that repairs many errors in a row. Only large scratches make the music skip.'),
  },
]);
/** Kreuzparität: Wo ist das gekippte Bit? */
function kindCross(rand: Rand): Draft {
  const n = 3;
  const w = n + 1;
  const at = int(rand, 0, w * w - 1);
  const got = flip(withCross(mixed(rand, n * n), n), [at]);
  const place = (i: number) => txt(`Zeile ${Math.floor(i / w) + 1}, Spalte ${(i % w) + 1}`, `row ${Math.floor(i / w) + 1}, column ${(i % w) + 1}`);
  const row = Math.floor(at / w);
  const col = at % w;
  // Falsche Antworten: gleiche Zeile, gleiche Spalte, beides daneben
  const r2 = (row + int(rand, 1, n)) % w;
  const c2 = (col + int(rand, 1, n)) % w;
  return {
    question: txt(
      'Kreuzparität: In jeder Zeile und jeder Spalte soll die Zahl der Einsen gerade sein. Ein Bit ist gekippt. Welches?',
      'Two-dimensional parity: the number of ones should be even in every row and column. One bit has flipped. Which one?',
    ),
    figure: Array.from({ length: w }, (_, r) => got.slice(r * w, (r + 1) * w).join(' ')),
    ...choice([at, row * w + c2, r2 * w + col, r2 * w + c2].map(place), rand),
    solution: txt(
      `Zeile ${row + 1} und Spalte ${col + 1} haben eine ungerade Zahl an Einsen. Dort, wo sie sich kreuzen, steht das falsche Bit.`,
      `Row ${row + 1} and column ${col + 1} have an odd number of ones. The wrong bit is where they cross.`,
    ),
  };
}
/** Wie viele Prüfbits braucht ein Feld? */
function kindCost(rand: Rand): Draft {
  const a = int(rand, 3, 9);
  const b = int(rand, 3, 9);
  return {
    question: txt(
      `Ein Feld hat ${a} Zeilen und ${b} Spalten mit Datenbits. Jede Zeile und jede Spalte bekommt ein Prüfbit, dazu kommt eines in der Ecke. Wie viele Prüfbits sind das?`,
      `A grid has ${a} rows and ${b} columns of data bits. Every row and every column gets a check bit, plus one in the corner. How many check bits is that?`,
    ),
    answer: a + b + 1,
    solution: txt(`${a} + ${b} + 1 = ${a + b + 1} Prüfbits für ${a} · ${b} = ${a * b} Datenbits.`, `${a} + ${b} + 1 = ${a + b + 1} check bits for ${a} · ${b} = ${a * b} data bits.`),
  };
}
/** Welche Zahl gekippter Bits bleibt unbemerkt? */
function kindEven(rand: Rand): Draft {
  const even = pick([2, 4, 6], rand);
  const odd = shuffle([1, 3, 5, 7], rand).slice(0, 3);
  const label = (k: number) => txt(k === 1 ? '1 Bit' : `${k} Bits`, k === 1 ? '1 bit' : `${k} bits`);
  return {
    question: txt('Ein Wort aus 8 Bits hat ein Paritätsbit. Bei wie vielen gekippten Bits bemerkt der Empfänger nichts?', 'A word of 8 bits has a parity bit. For how many flipped bits does the receiver notice nothing?'),
    ...choice([even, ...odd].map(label), rand),
    solution: txt(`Jedes gekippte Bit wechselt zwischen gerade und ungerade. Nach ${even} Wechseln ist alles wieder wie vorher.`, `Every flipped bit switches between even and odd. After ${even} switches everything is as before.`),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
/** Fehlerstelle aus den Prüfgruppen. */
function kindSyndrome(rand: Rand, round: number): Draft {
  // Nicht mit einer einzelnen Gruppe beginnen, das wäre bloßes Ablesen
  const at = round % 3 === 2 ? pick([1, 2, 4], rand) : pick([3, 5, 6, 7], rand);
  const list = [1, 2, 4].filter((c) => at & c);
  const de = list.length === 1 ? `Nur Prüfgruppe ${list[0]} ist` : `Die Prüfgruppen ${list.slice(0, -1).join(', ')} und ${list.at(-1)} sind`;
  const en = list.length === 1 ? `Only check group ${list[0]} is` : `Check groups ${list.slice(0, -1).join(', ')} and ${list.at(-1)} are`;
  return {
    question: txt(`Hamming-Code mit 7 Bits, höchstens ein Bit ist gekippt. ${de} ungerade. Welche Stelle ist falsch?`, `Hamming code with 7 bits, at most one bit has flipped. ${en} odd. Which position is wrong?`),
    figure: [txt('Gruppe 1: 1, 3, 5, 7', 'Group 1: 1, 3, 5, 7'), txt('Gruppe 2: 2, 3, 6, 7', 'Group 2: 2, 3, 6, 7'), txt('Gruppe 4: 4, 5, 6, 7', 'Group 4: 4, 5, 6, 7')],
    answer: at,
    solution: txt(
      list.length === 1 ? `Nur Stelle ${at} kommt allein in Gruppe ${at} vor. Hier ist also das Prüfbit selbst gekippt.` : `${list.join(' + ')} = ${at}. Nur Stelle ${at} steht in genau diesen Gruppen.`,
      list.length === 1 ? `Only position ${at} appears in group ${at} alone. So the check bit itself has flipped.` : `${list.join(' + ')} = ${at}. Only position ${at} is in exactly these groups.`,
    ),
  };
}
const RULE: readonly Txt[] = [txt('Stelle  1 2 3 4 5 6 7', 'Place   1 2 3 4 5 6 7'), txt('Inhalt  p p d p d d d', 'Content p p d p d d d')];
/** Vier Datenbits schützen. */
function kindEncode(rand: Rand): Draft {
  const d = mixed(rand, 4);
  const good = encode(d);
  const [a, b] = shuffle([1, 2, 4], rand);
  return {
    question: txt(
      `Schütze die Daten ${word(d)} mit dem Hamming-Code (gerade Parität). Prüfbit 1 gehört zu 1, 3, 5, 7, Prüfbit 2 zu 2, 3, 6, 7, Prüfbit 4 zu 4, 5, 6, 7. Welches Wort wird gesendet?`,
      `Protect the data ${word(d)} with the Hamming code (even parity). Check bit 1 belongs to 1, 3, 5, 7, check bit 2 to 2, 3, 6, 7, check bit 4 to 4, 5, 6, 7. Which word is sent?`,
    ),
    figure: RULE,
    ...choice(
      [good, flip(good, [a! - 1]), flip(good, [b! - 1]), flip(good, [a! - 1, b! - 1])].map((x) => both(word(x))),
      rand,
    ),
    solution: txt(`Die Prüfbits an 1, 2 und 4 sind ${good[0]}, ${good[1]} und ${good[3]}: ${word(good)}.`, `The check bits at 1, 2 and 4 are ${good[0]}, ${good[1]} and ${good[3]}: ${word(good)}.`),
  };
}
/** Ein gekipptes Bit finden und die Daten lesen. */
function kindDecode(rand: Rand): Draft {
  const d = mixed(rand, 4);
  const pos = pick(DATA_AT, rand);
  const got = flip(encode(d), [pos - 1]);
  const groups = failed(got);
  const raw = dataOf(got);
  const others = shuffle([0, 1, 2, 3], rand)
    .map((i) => flip(d, [i]))
    .filter((x) => word(x) !== word(raw))
    .slice(0, 2);
  return {
    question: txt(
      'Dieses Hamming-Wort kam an, höchstens ein Bit ist gekippt. Daten stehen an 3, 5, 6 und 7. Wie heißen die richtigen Daten?',
      'This Hamming word arrived, at most one bit has flipped. Data is at 3, 5, 6 and 7. What is the correct data?',
    ),
    figure: [RULE[0]!, txt(`Bits    ${got.join(' ')}`, `Bits    ${got.join(' ')}`)],
    ...choice(
      [d, raw, ...others].map((x) => both(word(x))),
      rand,
    ),
    solution: txt(
      `Ungerade sind die Gruppen ${groups.join(', ')}. ${groups.join(' + ')} = ${decode(got).fix}: Stelle ${pos} zurückkippen, dann ${word(d)} lesen.`,
      `Groups ${groups.join(', ')} are odd. ${groups.join(' + ')} = ${decode(got).fix}: flip position ${pos} back, then read ${word(d)}.`,
    ),
  };
}
/** Abstand zweier Wörter und was er bringt. */
function kindDistance(rand: Rand): Draft {
  const a = bitsOf(rand, 7);
  const k = int(rand, 2, 5);
  const b = flip(a, shuffle([0, 1, 2, 3, 4, 5, 6], rand).slice(0, k));
  return {
    question: txt('An wie vielen Stellen unterscheiden sich die beiden Wörter? Diese Zahl heißt Hamming-Abstand.', 'In how many positions do the two words differ? This number is called the Hamming distance.'),
    figure: [word(a), word(b)],
    answer: distance(a, b),
    solution: txt(`Es sind ${k} Stellen. Es müssten also ${k} Bits kippen, um das eine Wort in das andere zu verwandeln.`, `There are ${k} positions. So ${k} bits would have to flip to turn one word into the other.`),
  };
}
/** Wie viele Stellen können r Prüfbits unterscheiden? */
function kindGrow(rand: Rand, round: number): Draft {
  const r = 3 + ((round + int(rand, 0, 1)) % 4);
  const all = 2 ** r - 1;
  return {
    question: txt(
      `${r} Prüfgruppen melden jeweils „gerade“ oder „ungerade“. Eine der Meldungen heißt „alles in Ordnung“, jede andere zeigt auf eine Stelle. Wie lang darf das Codewort höchstens sein, damit jede Stelle ihre eigene Meldung hat?`,
      `${r} check groups each report “even” or “odd”. One of the reports means “all fine”, every other one points to a position. How long can the code word be at most so that every position has its own report?`,
    ),
    answer: all,
    solution: txt(
      `Es gibt ${Array(r).fill(2).join(' · ')} = ${all + 1} Meldungen, also ${all} Stellen. Davon sind ${r} Prüfbits und ${all - r} Datenbits.`,
      `There are ${Array(r).fill(2).join(' · ')} = ${all + 1} reports, so ${all} positions. Of these, ${r} are check bits and ${all - r} are data bits.`,
    ),
  };
}
const kindExpert = fact([
  {
    q: txt('Beim Hamming-Code mit 7 Bits kippen zwei Bits. Was passiert?', 'In the Hamming code with 7 bits, two bits flip. What happens?'),
    o: [
      txt('Der Empfänger kippt ein drittes Bit und liest falsche Daten.', 'The receiver flips a third bit and reads wrong data.'),
      txt('Er repariert beide Bits.', 'It repairs both bits.'),
      txt('Er bemerkt gar nichts.', 'It notices nothing at all.'),
      txt('Er meldet genau zwei Fehler.', 'It reports exactly two errors.'),
    ],
    s: txt(
      'Die Rechnung zeigt immer auf eine Stelle, aber auf die falsche. Ein achtes Bit über alle anderen deckt das auf.',
      'The calculation always points to a position, but to the wrong one. An eighth bit over all the others reveals this.',
    ),
  },
  {
    q: txt('Zwei gültige Wörter unterscheiden sich immer an mindestens 3 Stellen. Was folgt daraus?', 'Two valid words always differ in at least 3 positions. What follows?'),
    o: [
      txt('Ein gekipptes Bit lässt sich reparieren.', 'One flipped bit can be repaired.'),
      txt('Drei gekippte Bits lassen sich reparieren.', 'Three flipped bits can be repaired.'),
      txt('Kein Fehler wird bemerkt.', 'No error is noticed.'),
      txt('Es gibt nur drei gültige Wörter.', 'There are only three valid words.'),
    ],
    s: txt(
      'Nach einem Fehler liegt das richtige Wort 1 entfernt, jedes andere mindestens 2. Das nächste gültige Wort ist also das richtige.',
      'After one error the correct word is 1 away, every other at least 2. So the nearest valid word is the correct one.',
    ),
  },
  {
    q: txt('Bei der Kreuzparität kippen vier Bits. Wann bemerkt es niemand?', 'With two-dimensional parity, four bits flip. When does nobody notice?'),
    o: [
      txt('Wenn sie die Ecken eines Rechtecks bilden.', 'When they form the corners of a rectangle.'),
      txt('Wenn sie in einer Zeile nebeneinander stehen.', 'When they are next to each other in one row.'),
      txt('Immer, denn vier ist gerade.', 'Always, because four is even.'),
      txt('Wenn sie in vier verschiedenen Zeilen stehen.', 'When they are in four different rows.'),
    ],
    s: txt(
      'Dann kippen in jeder betroffenen Zeile und Spalte genau zwei Bits. Bei vier Bits in einer Zeile fallen dagegen vier Spalten auf.',
      'Then exactly two bits flip in every affected row and column. Four bits in one row, however, show up in four columns.',
    ),
  },
  {
    q: txt('Warum schickt man nicht einfach jedes Bit dreimal?', 'Why not simply send every bit three times?'),
    o: [
      txt('Es braucht für 4 Datenbits 12 Bits, der Hamming-Code nur 7.', 'For 4 data bits it needs 12 bits, the Hamming code only 7.'),
      txt('Es repariert keinen einzigen Fehler.', 'It does not repair a single error.'),
      txt('Es ist verboten.', 'It is forbidden.'),
      txt('Der Empfänger kann nicht bis drei zählen.', 'The receiver cannot count to three.'),
    ],
    s: txt('Beide reparieren einen einzelnen Fehler. Der Hamming-Code braucht dafür viel weniger zusätzliche Bits.', 'Both repair a single error. The Hamming code needs far fewer extra bits for this.'),
  },
  {
    q: txt('Wann genügt es, Fehler nur zu erkennen?', 'When is it enough just to detect errors?'),
    o: [
      txt('Wenn man die Daten schnell noch einmal anfordern kann.', 'When the data can quickly be requested again.'),
      txt('Wenn eine Raumsonde sehr weit weg ist.', 'When a space probe is very far away.'),
      txt('Wenn die Daten auf einer zerkratzten CD stehen.', 'When the data is on a scratched CD.'),
      txt('Wenn der Empfänger nicht antworten kann.', 'When the receiver cannot reply.'),
    ],
    s: txt('Im Internet wird ein beschädigtes Paket einfach neu geschickt. Bei einer Raumsonde dauert die Nachfrage zu lange.', 'On the internet a damaged packet is simply sent again. With a space probe, asking again takes too long.'),
  },
  {
    q: txt('Warum stehen die Prüfbits im Hamming-Code an den Stellen 1, 2 und 4?', 'Why are the check bits of the Hamming code at positions 1, 2 and 4?'),
    o: [
      txt('Diese Stellen liegen in nur einer Prüfgruppe.', 'These positions are in only one check group.'),
      txt('Dort kippen Bits nie.', 'Bits never flip there.'),
      txt('Dort sind die Leitungen dicker.', 'The wires are thicker there.'),
      txt('Damit die Daten vorne stehen.', 'So that the data comes first.'),
    ],
    s: txt('1, 2 und 4 sind Zweierpotenzen. So lässt sich jedes Prüfbit unabhängig von den anderen berechnen.', '1, 2 and 4 are powers of two. That way every check bit can be calculated independently of the others.'),
  },
  {
    q: txt(`Bei 8 Bits kippen genau zwei. Wie viele Möglichkeiten gibt es und wie viele bemerkt das Paritätsbit?`, `Exactly two of 8 bits flip. How many ways are there and how many does the parity bit notice?`),
    o: [
      txt(`${choose(8, 2)} Möglichkeiten, keine wird bemerkt`, `${choose(8, 2)} ways, none is noticed`),
      txt(`${choose(8, 2)} Möglichkeiten, alle werden bemerkt`, `${choose(8, 2)} ways, all are noticed`),
      txt('16 Möglichkeiten, die Hälfte wird bemerkt', '16 ways, half are noticed'),
      txt('8 Möglichkeiten, keine wird bemerkt', '8 ways, none is noticed'),
    ],
    s: txt('8 · 7 : 2 = 28 Paare. Zwei Wechsel heben sich auf, deshalb stimmt die Zahl der Einsen jedes Mal.', '8 · 7 : 2 = 28 pairs. Two switches cancel out, so the number of ones matches every time.'),
  },
]);

const MAKERS: readonly Maker[] = [kindAppend, kindBroken, kindFacts, kindCross, kindCost, kindEven, kindSyndrome, kindEncode, kindDecode, kindDistance, kindGrow, kindExpert];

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
