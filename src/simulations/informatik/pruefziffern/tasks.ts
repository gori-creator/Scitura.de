/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { FIRST, SETS } from './barcode';
import { check8, checkDigit, complete, digitText, isValid, sum8, sumOf, swap, weight } from './check';
import { DATA_WORDS, LEVELS, REPAIR, WORDS_TOTAL } from './qr';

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
const digits = (rand: Rand, n: number, first = 1): number[] => Array.from({ length: n }, (_, i) => int(rand, i ? 0 : first, 9));
/** Zahl mit Leerzeichen in Gruppen, damit lange Nummern lesbar bleiben. */
const spaced = (d: readonly (number | string)[], sizes: readonly number[]): string => {
  const out: string[] = [];
  let i = 0;
  for (const n of sizes) {
    out.push(
      d
        .slice(i, i + n)
        .map((x) => (typeof x === 'number' ? digitText(x) : x))
        .join(''),
    );
    i += n;
  }
  return out.filter(Boolean).join(' ');
};
const EAN = [1, 6, 6];
/** Rechnung als Zeile: 4·1 + 0·3 + … */
const products = (d: readonly number[], w: (i: number) => number): string => d.map((x, i) => `${x} · ${w(i)}`).join(' + ');

/* ---------------- Grundniveau ---------------- */
/** Kurze Nummer mit acht Ziffern: Prüfziffer berechnen. */
function kindShort(rand: Rand): Draft {
  const body = digits(rand, 7);
  const c = check8(body);
  const s = sum8(body);
  return {
    question: txt(
      'Kleine Packungen tragen nur 8 Ziffern. Von links malnehmen mit 3, 1, 3, 1, 3, 1, 3. Welche Prüfziffer fehlt am Ende?',
      'Small packets carry only 8 digits. From the left, multiply by 3, 1, 3, 1, 3, 1, 3. Which check digit is missing at the end?',
    ),
    figure: [spaced([...body, '?'], [4, 4])],
    answer: c,
    solution: txt(`${products(body, (i) => (i % 2 ? 1 : 3))} = ${s}. Bis zum nächsten Vielfachen von 10 ${c === 1 ? 'fehlt' : 'fehlen'} ${c}.`, `${products(body, (i) => (i % 2 ? 1 : 3))} = ${s}. The next multiple of 10 is ${c} away.`),
  };
}
/** Aus der Summe direkt die Prüfziffer. */
function kindFromSum(rand: Rand): Draft {
  const s = int(rand, 4, 14) * 10 + int(rand, 1, 9);
  const c = (10 - (s % 10)) % 10;
  return {
    question: txt(`Bei einem Strichcode ist die Summe der zwölf Produkte ${s}. Wie heißt die Prüfziffer?`, `For a barcode the sum of the twelve products is ${s}. What is the check digit?`),
    answer: c,
    solution: txt(`${s} + ${c} = ${s + c}. Das ist ein Vielfaches von 10.`, `${s} + ${c} = ${s + c}. That is a multiple of 10.`),
  };
}
const kindFacts = fact([
  {
    q: txt('Wozu dient die letzte Ziffer unter einem Strichcode?', 'What is the last digit under a barcode for?'),
    o: [
      txt('Sie hilft, Tippfehler zu bemerken.', 'It helps to notice typing errors.'),
      txt('Sie nennt den Preis.', 'It gives the price.'),
      txt('Sie nennt das Land.', 'It gives the country.'),
      txt('Sie zählt die Packungen.', 'It counts the packets.'),
    ],
    s: txt('Die Prüfziffer passt nur zu den richtigen Ziffern davor. So fallen viele Fehler auf.', 'The check digit only matches the correct digits before it. That way many errors stand out.'),
  },
  {
    q: txt('Woher kennt die Kasse den Preis?', 'How does the till know the price?'),
    o: [
      txt('Sie sucht die Nummer in ihrer Preisliste.', 'It looks up the number in its price list.'),
      txt('Der Preis steht in den Strichen.', 'The price is in the bars.'),
      txt('Die Prüfziffer ist der Preis.', 'The check digit is the price.'),
      txt('Dicke Striche heißen teuer.', 'Thick bars mean expensive.'),
    ],
    s: txt('Der Strichcode enthält nur eine Nummer. Den Preis speichert das Geschäft.', 'The barcode only contains a number. The shop stores the price.'),
  },
  {
    q: txt('Die Kasse meldet einen Fehler in der Nummer. Was weiß sie?', 'The till reports an error in the number. What does it know?'),
    o: [
      txt('Nur, dass etwas nicht stimmt.', 'Only that something is wrong.'),
      txt('Welche Ziffer falsch ist.', 'Which digit is wrong.'),
      txt('Wie die richtige Nummer heißt.', 'What the correct number is.'),
      txt('Dass die Packung leer ist.', 'That the packet is empty.'),
    ],
    s: txt('Viele verschiedene Fehler führen zur gleichen Summe. Deshalb scannt man noch einmal.', 'Many different errors lead to the same sum. That is why you scan again.'),
  },
  {
    q: txt('Warum bleibt ein QR-Code mit einem kleinen Fleck oft lesbar?', 'Why does a QR code with a small stain often stay readable?'),
    o: [
      txt('Er enthält zusätzliche Daten zum Korrigieren.', 'It contains extra data for correcting.'),
      txt('Jedes Feld ist doppelt da.', 'Every square is there twice.'),
      txt('Das Handy fragt im Internet nach.', 'The phone asks the internet.'),
      txt('Flecken sind für Kameras unsichtbar.', 'Stains are invisible to cameras.'),
    ],
    s: txt('Aus den zusätzlichen Codewörtern lassen sich einige falsche Codewörter berechnen.', 'Some wrong codewords can be calculated from the extra ones.'),
  },
  {
    q: txt('Was haben alle Strichcodes am Anfang, in der Mitte und am Ende?', 'What do all barcodes have at the start, in the middle and at the end?'),
    o: [txt('lange Randzeichen', 'long guard bars'), txt('den Preis', 'the price'), txt('die Prüfziffer', 'the check digit'), txt('einen QR-Code', 'a QR code')],
    s: txt('An den langen Strichen erkennt das Lesegerät, wo der Code anfängt und wie breit ein Streifen ist.', 'The long bars show the scanner where the code starts and how wide a strip is.'),
  },
  {
    q: txt('Wozu dienen die drei großen Quadrate in den Ecken eines QR-Codes?', 'What are the three large squares in the corners of a QR code for?'),
    o: [
      txt('Das Handy findet damit Lage und Drehung.', 'The phone uses them to find position and rotation.'),
      txt('Darin steht der Text.', 'They contain the text.'),
      txt('Sie sind nur Schmuck.', 'They are only decoration.'),
      txt('Dort steht die Prüfziffer.', 'They contain the check digit.'),
    ],
    s: txt('Weil die vierte Ecke frei ist, weiß das Handy auch, wo oben ist.', 'As the fourth corner is empty, the phone also knows which way is up.'),
  },
  {
    q: txt('Ein Buch und ein Joghurt liegen auf dem Kassenband. Was ist bei beiden Strichcodes gleich?', 'A book and a yoghurt lie on the till belt. What is the same about both barcodes?'),
    o: [txt('Die Rechenregel für die Prüfziffer.', 'The rule for the check digit.'), txt('Die Prüfziffer.', 'The check digit.'), txt('Die ersten drei Ziffern.', 'The first three digits.'), txt('Der Preis.', 'The price.')],
    s: txt('Neue Buchnummern (ISBN-13) sind Strichcode-Nummern mit 978 oder 979 am Anfang. Gerechnet wird genauso.', 'New book numbers (ISBN-13) are barcode numbers starting with 978 or 979. The calculation is the same.'),
  },
]);
/** Welche der vier Nummern ist gültig? */
function kindValid(rand: Rand): Draft {
  const good = complete('ean', digits(rand, 12));
  const list = [good];
  while (list.length < 4) {
    const bad = digits(rand, 12);
    list.push([...bad, (checkDigit('ean', bad) + int(rand, 1, 9)) % 10]);
  }
  const line = products(good.slice(0, 12), (i) => weight('ean', i));
  return {
    question: txt('Welche Nummer hat die richtige Prüfziffer? Gewichte von links: 1, 3, 1, 3 …', 'Which number has the correct check digit? Weights from the left: 1, 3, 1, 3 …'),
    ...choice(
      list.map((d) => both(spaced(d, EAN))),
      rand,
    ),
    solution: txt(`${line} = ${sumOf('ean', good.slice(0, 12))}, dazu die Prüfziffer ${good[12]}: ${sumOf('ean', good)}.`, `${line} = ${sumOf('ean', good.slice(0, 12))}, plus the check digit ${good[12]}: ${sumOf('ean', good)}.`),
  };
}
/** Muster in Satz A und Satz C sind Gegenstücke. */
function kindFlip(rand: Rand): Draft {
  const d = int(rand, 0, 9);
  const a = SETS.A[d]!;
  const c = SETS.C[d]!;
  const wrong = [a, SETS.B[d]!, SETS.C[(d + int(rand, 1, 9)) % 10]!];
  return {
    question: txt(
      `Links steht die ${d} als ${a} (1 = dunkel). Rechts sind hell und dunkel vertauscht. Wie steht die ${d} dort?`,
      `On the left the ${d} is written as ${a} (1 = dark). On the right, light and dark are swapped. How is the ${d} written there?`,
    ),
    ...choice([c, ...wrong].map(both), rand),
    solution: txt(`Aus jeder 0 wird 1 und aus jeder 1 wird 0: ${c}.`, `Every 0 becomes 1 and every 1 becomes 0: ${c}.`),
  };
}
/** Wird diese falsche Ziffer bemerkt? Neue Summe berechnen. */
function kindNewSum(rand: Rand): Draft {
  const s = int(rand, 5, 12) * 10;
  const w = pick([1, 3], rand);
  const from = int(rand, 0, 5);
  const to = from + int(rand, 1, 4);
  return {
    question: txt(
      `Die Summe einer richtigen Nummer ist ${s}. An einer Stelle mit Gewicht ${w} wird statt ${from} eine ${to} getippt. Wie groß ist die Summe jetzt?`,
      `The sum of a correct number is ${s}. At a place with weight ${w}, ${to} is typed instead of ${from}. What is the sum now?`,
    ),
    answer: s + w * (to - from),
    solution: txt(
      `Es kommen (${to} − ${from}) · ${w} = ${w * (to - from)} dazu, zusammen ${s + w * (to - from)}. Das ist kein Vielfaches von 10, der Fehler fällt auf.`,
      `(${to} − ${from}) · ${w} = ${w * (to - from)} is added, together ${s + w * (to - from)}. That is not a multiple of 10, so the error is noticed.`,
    ),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
function kindIsbn(rand: Rand, round: number): Draft {
  let body = digits(rand, 9, 0);
  // Jede dritte Runde kommt das X vor
  while ((checkDigit('isbn', body) === 10) !== (round % 3 === 0)) body = digits(rand, 9, 0);
  const c = checkDigit('isbn', body);
  const s = sumOf('isbn', body);
  const others = shuffle(
    Array.from({ length: 11 }, (_, i) => i).filter((x) => x !== c),
    rand,
  ).slice(0, 3);
  return {
    question: txt(
      'Welche Prüfziffer gehört zu dieser alten Buchnummer (ISBN-10)? Gewichte von links: 10, 9, 8 … 2. Die Summe soll ein Vielfaches von 11 werden, X steht für 10.',
      'Which check digit belongs to this old book number (ISBN-10)? Weights from the left: 10, 9, 8 … 2. The sum should become a multiple of 11, X stands for 10.',
    ),
    figure: [spaced([...body, '?'], [3, 3, 3, 1])],
    ...choice(
      [c, ...others].map((x) => both(digitText(x))),
      rand,
    ),
    solution: txt(`Die Summe ist ${s}. ${s} + ${c} = ${s + c} = ${(s + c) / 11} · 11.${c === 10 ? ' Für 10 schreibt man X.' : ''}`, `The sum is ${s}. ${s} + ${c} = ${s + c} = ${(s + c) / 11} · 11.${c === 10 ? ' For 10 you write X.' : ''}`),
  };
}
/** Eine unleserliche Ziffer mitten in der Nummer. */
function kindGap(rand: Rand): Draft {
  const all = complete('ean', digits(rand, 12));
  const i = int(rand, 1, 11);
  const w = weight('ean', i);
  const rest = sumOf('ean', all) - all[i]! * w;
  return {
    question: txt('Eine Ziffer ist verwischt. Wie heißt sie? Gewichte von links: 1, 3, 1, 3 …', 'One digit is smudged. What is it? Weights from the left: 1, 3, 1, 3 …'),
    figure: [
      spaced(
        all.map((d, k) => (k === i ? '?' : d)),
        EAN,
      ),
    ],
    answer: all[i]!,
    solution: txt(
      `Die anderen Produkte ergeben ${rest}. Die fehlende Ziffer hat Gewicht ${w}: ${rest} + ${w} · ${all[i]} = ${rest + w * all[i]!}, ein Vielfaches von 10.`,
      `The other products add up to ${rest}. The missing digit has weight ${w}: ${rest} + ${w} · ${all[i]} = ${rest + w * all[i]!}, a multiple of 10.`,
    ),
  };
}
/** Genau eine von vier Vertauschungen bleibt unbemerkt. */
function kindSwap(rand: Rand): Draft {
  for (;;) {
    const d = complete('ean', digits(rand, 12));
    const pairs = d.slice(0, -1).flatMap((x, i) => (x === d[i + 1] ? [] : [{ i, ok: isValid('ean', swap('ean', d, i)!) }]));
    const key = (i: number) => `${d[i]}${d[i + 1]}`;
    const missed = pairs.filter((p) => p.ok);
    if (missed.length !== 1) continue;
    const names = [...new Set(pairs.filter((p) => !p.ok).map((p) => key(p.i)))].filter((k) => k !== key(missed[0]!.i));
    if (names.length < 3) continue;
    const i = missed[0]!.i;
    const label = (k: string) => txt(`${k[0]} und ${k[1]}`, `${k[0]} and ${k[1]}`);
    return {
      question: txt('Zwei Nachbarn werden vertauscht. Bei welchem Paar bleibt die Summe trotzdem ein Vielfaches von 10?', 'Two neighbours are swapped. For which pair does the sum still stay a multiple of 10?'),
      figure: [spaced(d, EAN)],
      ...choice([key(i), ...shuffle(names, rand).slice(0, 3)].map(label), rand),
      solution: txt(
        `Beim Tauschen ändert sich die Summe um das Doppelte des Unterschieds. Zwischen ${d[i]} und ${d[i + 1]} liegen 5, also 10.`,
        `Swapping changes the sum by twice the difference. ${d[i]} and ${d[i + 1]} differ by 5, so by 10.`,
      ),
    };
  }
}
/** Erste Ziffer aus der Reihenfolge der Sätze. */
function kindFirst(rand: Rand): Draft {
  const four = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], rand).slice(0, 4);
  const d = four[0]!;
  return {
    question: txt(`Die linke Hälfte eines Strichcodes benutzt die Zeichensätze ${FIRST[d]}. Wie heißt die erste Ziffer der Nummer?`, `The left half of a barcode uses the character sets ${FIRST[d]}. What is the first digit of the number?`),
    figure: [...four].sort((a, b) => a - b).map((x) => `${x}: ${FIRST[x]}`),
    answer: d,
    solution: txt(`${FIRST[d]} steht in der Tabelle bei ${d}. Eigene Striche hat die erste Ziffer nicht.`, `In the table, ${FIRST[d]} stands next to ${d}. The first digit has no bars of its own.`),
  };
}
/** Wie viele Flecken verträgt der Code? */
function kindStain(rand: Rand): Draft {
  const level = pick(LEVELS, rand);
  const per = level === 'L' ? 1 : int(rand, 2, 3);
  const n = Math.floor(REPAIR[level] / per);
  return {
    question: txt(
      `Ein kleiner QR-Code der Stufe ${level} hat ${WORDS_TOTAL} Codewörter und korrigiert höchstens ${REPAIR[level]} falsche. Jeder Fleck beschädigt ${per === 1 ? 'ein anderes Codewort' : `${per} andere Codewörter`}. Wie viele Flecken verträgt er sicher?`,
      `A small QR code of level ${level} has ${WORDS_TOTAL} codewords and corrects at most ${REPAIR[level]} wrong ones. Each stain damages ${per === 1 ? 'a different codeword' : `${per} different codewords`}. How many stains can it safely take?`,
    ),
    answer: n,
    solution: txt(
      `${n} · ${per} = ${n * per}, das ist höchstens ${REPAIR[level]}. Ein Fleck mehr wären ${(n + 1) * per}, das ist zu viel.`,
      `${n} · ${per} = ${n * per}, which is at most ${REPAIR[level]}. One more stain would be ${(n + 1) * per}, which is too many.`,
    ),
  };
}
const kindExpert = fact([
  {
    q: txt('Warum wechseln die Gewichte beim EAN-Strichcode zwischen 1 und 3?', 'Why do the weights in an EAN barcode alternate between 1 and 3?'),
    o: [
      txt('Damit die meisten vertauschten Nachbarn auffallen.', 'So that most swapped neighbours stand out.'),
      txt('Damit die Summe kleiner wird.', 'So that the sum gets smaller.'),
      txt('Damit die Striche dünner werden.', 'So that the bars get thinner.'),
      txt('Damit die Prüfziffer nie 0 ist.', 'So that the check digit is never 0.'),
    ],
    s: txt('Bei gleichen Gewichten bliebe die Summe beim Tauschen immer gleich.', 'With equal weights the sum would always stay the same when swapping.'),
  },
  {
    q: txt('Warum nimmt man für die EAN nicht das Gewicht 2?', 'Why is the weight 2 not used for the EAN?'),
    o: [
      txt('0 und 5 hätten dann dieselbe Endziffer im Produkt.', '0 and 5 would then give the same last digit in the product.'),
      txt('Mit 2 rechnen Kassen zu langsam.', 'Tills calculate too slowly with 2.'),
      txt('Die Summe würde dann zu groß.', 'The sum would then get too large.'),
      txt('Dann gäbe es zu viele Nummern.', 'Then there would be too many numbers.'),
    ],
    s: txt('2 · 0 = 0 und 2 · 5 = 10 enden beide auf 0. Den Fehler würde niemand bemerken.', '2 · 0 = 0 and 2 · 5 = 10 both end in 0. Nobody would notice the error.'),
  },
  {
    q: txt('Warum erkennt die ISBN-10 jeden Zahlendreher zweier Nachbarn?', 'Why does the ISBN-10 detect every swap of two neighbours?'),
    o: [
      txt('Die Summe ändert sich um 1 bis 10 und das ist nie ein Vielfaches von 11.', 'The sum changes by 1 to 10 and that is never a multiple of 11.'),
      txt('Sie hat zwei Prüfziffern.', 'It has two check digits.'),
      txt('Sie enthält keine doppelten Ziffern.', 'It contains no repeated digits.'),
      txt('Buchhandlungen prüfen von Hand.', 'Bookshops check by hand.'),
    ],
    s: txt('Benachbarte Gewichte unterscheiden sich um 1. Die Summe ändert sich genau um den Unterschied der beiden Ziffern.', 'Neighbouring weights differ by 1. The sum changes by exactly the difference between the two digits.'),
  },
  {
    q: txt('Stufe H korrigiert mehr als Stufe L. Was ist der Nachteil?', 'Level H corrects more than level L. What is the drawback?'),
    o: [
      txt(`Es bleibt weniger Platz für Text: ${DATA_WORDS.H} statt ${DATA_WORDS.L} Codewörter.`, `Less room is left for text: ${DATA_WORDS.H} instead of ${DATA_WORDS.L} codewords.`),
      txt('Der Code lässt sich nicht drucken.', 'The code cannot be printed.'),
      txt('Flecken schaden dann mehr.', 'Stains then do more damage.'),
      txt('Man braucht zwei Kameras.', 'You need two cameras.'),
    ],
    s: txt('Alle 26 Codewörter teilen sich Text und Korrektur.', 'All 26 codewords are shared between text and correction.'),
  },
  {
    q: txt('Eine Nummer hat eine passende Prüfziffer. Was folgt daraus?', 'A number has a matching check digit. What follows?'),
    o: [
      txt('Vermutlich ist sie richtig, sicher ist es nicht.', 'It is probably correct, but not certain.'),
      txt('Sie ist sicher richtig.', 'It is certainly correct.'),
      txt('Die Ware ist echt.', 'The product is genuine.'),
      txt('Der Preis stimmt.', 'The price is right.'),
    ],
    s: txt('Zwei Fehler können sich ausgleichen. Und wer eine Nummer fälscht, kann die Prüfziffer selbst ausrechnen.', 'Two errors can cancel out. And anyone who fakes a number can work out the check digit too.'),
  },
  {
    q: txt('Was ist der Unterschied zwischen Fehlererkennung und Fehlerkorrektur?', 'What is the difference between error detection and error correction?'),
    o: [
      txt('Erkennen meldet nur, Korrigieren stellt die Daten wieder her.', 'Detection only reports, correction restores the data.'),
      txt('Beides ist dasselbe.', 'Both are the same.'),
      txt('Erkennen braucht mehr Zusatzdaten.', 'Detection needs more extra data.'),
      txt('Korrigieren geht nur mit Internet.', 'Correction only works with internet.'),
    ],
    s: txt('Die Prüfziffer erkennt Fehler. Der QR-Code hat genug Zusatzdaten, um sie auch zu beheben.', 'The check digit detects errors. The QR code has enough extra data to fix them as well.'),
  },
  {
    q: txt('Was bedeutet 89 mod 10 = 9?', 'What does 89 mod 10 = 9 mean?'),
    o: [
      txt('Beim Teilen durch 10 bleibt der Rest 9.', 'Dividing by 10 leaves the remainder 9.'),
      txt('89 ist durch 9 teilbar.', '89 is divisible by 9.'),
      txt('89 minus 10 ist 9.', '89 minus 10 is 9.'),
      txt('Die Prüfziffer ist 9.', 'The check digit is 9.'),
    ],
    s: txt('89 = 8 · 10 + 9. Bis zum nächsten Vielfachen fehlt 10 − 9 = 1, das ist die Prüfziffer.', '89 = 8 · 10 + 9. The next multiple is 10 − 9 = 1 away, and that is the check digit.'),
  },
]);

const MAKERS: readonly Maker[] = [kindShort, kindFromSum, kindFacts, kindValid, kindFlip, kindNewSum, kindIsbn, kindGap, kindSwap, kindFirst, kindStain, kindExpert];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const i = (Math.max(1, Math.floor(n)) - 1) % TASK_COUNT;
  const round = Math.floor((Math.max(1, Math.floor(n)) - 1) / TASK_COUNT);
  const draft = MAKERS[i]!(seededRandom(n * 131 + 17), round);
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
