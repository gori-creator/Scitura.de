/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { bits, charOf, hex, points, sizeOf, splitByte, unicodeName, utf8 } from './code';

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
const quoted = (s: string): Txt => txt(`„${s}“`, `“${s}”`);

/* ---------------- Grundniveau ---------------- */
function kindLetter(rand: Rand): Draft {
  const lower = rand() < 0.4;
  const base = lower ? 97 : 65;
  const cp = base + int(rand, 2, 20);
  const c = charOf(cp);
  const first = charOf(base);
  return {
    figure: [`${first} = ${base}`, `${c} = ?`],
    question: txt(`Im ASCII-Code hat ${first} die Nummer ${base}. Welche Nummer hat ${c}?`, `In ASCII, ${first} has the number ${base}. Which number does ${c} have?`),
    answer: cp,
    solution: txt(`${c} steht ${cp - base} Stellen hinter ${first}: ${base} + ${cp - base} = ${cp}.`, `${c} is ${cp - base} places after ${first}: ${base} + ${cp - base} = ${cp}.`),
  };
}
function kindBits(rand: Rand): Draft {
  const cp = 65 + int(rand, 1, 24);
  const wrong = shuffle(
    [cp ^ 1, cp ^ 2, cp ^ 4, cp ^ 8, cp + 1, cp - 1].filter((x) => x >= 65 && x <= 90 && x !== cp),
    rand,
  );
  const list = [cp, ...new Set(wrong)].slice(0, 4);
  const b = bits(cp);
  const sum = [...b].flatMap((x, i) => (x === '1' ? [2 ** (7 - i)] : [])).join(' + ');
  return {
    figure: ['128 64 32 16  8  4  2  1', [...b].map((x, i) => x.padStart(i ? 2 : 3)).join(' '), 'A = 65'],
    question: txt('Welcher Buchstabe ist das?', 'Which letter is this?'),
    ...choice(
      list.map((x) => both(charOf(x))),
      rand,
    ),
    solution: txt(`${sum} = ${cp}. Von A = 65 sind es ${cp - 65} ${cp === 66 ? 'Stelle' : 'Stellen'} weiter: ${charOf(cp)}.`, `${sum} = ${cp}. That is ${cp - 65} ${cp === 66 ? 'place' : 'places'} after A = 65: ${charOf(cp)}.`),
  };
}
function kindCase(rand: Rand, round: number): Draft {
  const up = 65 + int(rand, 0, 25);
  const small = round % 2 === 0;
  const [a, b] = small ? [up, up + 32] : [up + 32, up];
  return {
    figure: [`${charOf(a)} = ${a} = ${bits(a)}`, `${charOf(b)} = ?`],
    question: txt(
      `${charOf(a)} hat die Nummer ${a}. Welche Nummer hat ${charOf(b)}? Groß- und Kleinbuchstabe unterscheiden sich nur im Bit mit dem Wert 32.`,
      `${charOf(a)} has the number ${a}. Which number does ${charOf(b)} have? Capital and small letter differ only in the bit with the value 32.`,
    ),
    answer: b,
    solution: txt(
      `Beim ${small ? 'Kleinbuchstaben' : 'Großbuchstaben'} ist dieses Bit ${small ? '1' : '0'}: ${a} ${small ? '+' : '−'} 32 = ${b}.`,
      `For the ${small ? 'small' : 'capital'} letter this bit is ${small ? '1' : '0'}: ${a} ${small ? '+' : '−'} 32 = ${b}.`,
    ),
  };
}
function kindDigit(rand: Rand, round: number): Draft {
  const d = int(rand, 1, 9);
  if (round % 2)
    return {
      figure: [`${48 + d} = ${bits(48 + d)}`, '0 = 48'],
      question: txt(`Ein Byte hat den Wert ${48 + d}. Welche Ziffer zeigt der Bildschirm?`, `A byte has the value ${48 + d}. Which digit does the screen show?`),
      answer: d,
      solution: txt(`${48 + d} − 48 = ${d}. Das Ziffernzeichen und sein Code sind verschiedene Zahlen.`, `${48 + d} − 48 = ${d}. The digit character and its code are different numbers.`),
    };
  return {
    figure: ['0 = 48', `${d} = ?`],
    question: txt(`Das Zeichen 0 hat die Nummer 48. Welche Nummer hat das Zeichen ${d}?`, `The character 0 has the number 48. Which number does the character ${d} have?`),
    answer: 48 + d,
    solution: txt(`48 + ${d} = ${48 + d}. Das Zeichen ${d} ist also nicht die Zahl ${d}.`, `48 + ${d} = ${48 + d}. So the character ${d} is not the number ${d}.`),
  };
}
const TEXTS = ['OK, 3 mal!', 'Info 7b', 'Start: 8', 'Team A, B', 'Radio 100', 'E-Mail an 9c'] as const;
function kindCount(rand: Rand, round: number): Draft {
  const s = TEXTS[(round + int(rand, 0, 1)) % TEXTS.length]!;
  const n = points(s).length;
  return {
    figure: [quoted(s)],
    question: txt('Wie viele Byte braucht der Text in den Anführungszeichen, gespeichert in ASCII?', 'How many bytes does the text inside the quotation marks need, stored in ASCII?'),
    answer: n,
    solution: txt(`Jedes Zeichen braucht 1 Byte, auch Leerzeichen und Satzzeichen: ${n} Byte.`, `Every character needs 1 byte, spaces and punctuation too: ${n} bytes.`),
  };
}
const TERMS: readonly Fact[] = [
  {
    q: txt('Was wird gespeichert, wenn du in einem Text ein A tippst?', 'What is stored when you type an A in a text?'),
    o: [txt('eine Zahl', 'a number'), txt('ein kleines Bild vom A', 'a small picture of the A'), txt('der Klang des Buchstabens', 'the sound of the letter'), txt('die Lage der Taste', 'the position of the key')],
    s: txt('Eine Tabelle ordnet jedem Zeichen eine Zahl zu. Wie das A aussieht, bestimmt die Schrift.', 'A table assigns a number to every character. The font decides what the A looks like.'),
  },
  {
    q: txt('ASCII benutzt 7 Bit. Wie viele Zeichen gibt es?', 'ASCII uses 7 bits. How many characters are there?'),
    o: [both('128'), both('7'), both('64'), both('256')],
    s: txt('Mit 7 Bit gibt es 2⁷ = 128 verschiedene Muster, von 0 bis 127.', 'With 7 bits there are 2⁷ = 128 different patterns, from 0 to 127.'),
  },
  {
    q: txt('Welches Zeichen gibt es in ASCII nicht?', 'Which character does not exist in ASCII?'),
    o: [both('ä'), both('?'), both('z'), txt('Leerzeichen', 'space')],
    s: txt('ASCII kommt aus den USA und kennt keine Umlaute.', 'ASCII comes from the USA and has no umlauts.'),
  },
  {
    q: txt('Hat das Leerzeichen einen eigenen Code?', 'Does the space have a code of its own?'),
    o: [txt('Ja, in ASCII die 32.', 'Yes, 32 in ASCII.'), txt('Nein, dort steht nichts.', 'No, there is nothing there.'), txt('Nein, es wird weggelassen.', 'No, it is left out.'), txt('Ja, immer die 0.', 'Yes, always 0.')],
    s: txt('Auch eine Lücke muss gespeichert werden, sonst klebten die Wörter zusammen.', 'A gap has to be stored too, otherwise the words would stick together.'),
  },
  {
    q: txt('Warum gibt es Unicode?', 'Why is there Unicode?'),
    o: [
      txt('damit alle Schriften der Welt in einer Tabelle stehen', 'so that all scripts of the world are in one table'),
      txt('damit Texte weniger Platz brauchen', 'so that texts need less space'),
      txt('damit Texte geheim bleiben', 'so that texts stay secret'),
      txt('damit Computer schneller rechnen', 'so that computers calculate faster'),
    ],
    s: txt('Vorher gab es viele Tabellen nebeneinander. Mit der falschen gelesen, wurde aus dem Text Zeichensalat.', 'Before that there were many tables side by side. Read with the wrong one, the text turned into garbled characters.'),
  },
  {
    q: txt('Ein Bitstrom kommt ohne Lücken an. Was muss man zum Lesen wissen?', 'A bit stream arrives without gaps. What do you have to know to read it?'),
    o: [
      txt('Anfang und Zahl der Bits je Zeichen', 'the start and the number of bits per character'),
      txt('nur die Zahl der Bits insgesamt', 'only the total number of bits'),
      txt('nur die Sprache des Textes', 'only the language of the text'),
      txt('gar nichts, das sieht man den Bits an', 'nothing, you can tell from the bits'),
    ],
    s: txt('Schneidet man an der falschen Stelle, entstehen andere Zahlen und damit andere Zeichen.', 'Cutting in the wrong place gives other numbers and so other characters.'),
  },
  {
    q: txt('Latin-1 benutzt alle 8 Bit eines Bytes. Wie viele Nummern gibt es dann?', 'Latin-1 uses all 8 bits of a byte. How many numbers are there then?'),
    o: [both('256'), both('128'), both('8'), both('255')],
    s: txt('2⁸ = 256, von 0 bis 255. Das eine Bit mehr verdoppelt die Tabelle und schafft Platz für ä, ö, ü und ß.', '2⁸ = 256, from 0 to 255. The one extra bit doubles the table and makes room for ä, ö, ü and ß.'),
  },
  {
    q: txt('Wofür stehen in ASCII die Nummern 0 bis 31?', 'What do the numbers 0 to 31 stand for in ASCII?'),
    o: [
      txt('für Steuerzeichen, zum Beispiel den Zeilenwechsel', 'for control characters such as the line break'),
      txt('für die Ziffern 0 bis 31', 'for the digits 0 to 31'),
      txt('für die Umlaute', 'for the umlauts'),
      txt('für nichts, sie sind frei', 'for nothing, they are unused'),
    ],
    s: txt('Steuerzeichen drucken nichts. LF (10) etwa beginnt eine neue Zeile.', 'Control characters print nothing. LF (10), for example, starts a new line.'),
  },
  {
    q: txt('In einem Text steht die Zahl 12. Was wird in ASCII gespeichert?', 'A text contains the number 12. What is stored in ASCII?'),
    o: [
      txt('zwei Zeichen mit den Nummern 49 und 50', 'two characters with the numbers 49 and 50'),
      txt('ein Byte mit dem Wert 12', 'one byte with the value 12'),
      txt('zwei Byte mit den Werten 1 und 2', 'two bytes with the values 1 and 2'),
      txt('ein kleines Bild der Zahl', 'a small picture of the number'),
    ],
    s: txt('Jede Ziffer ist ein eigenes Zeichen. Die 0 hat die Nummer 48, also hat die 1 die 49 und die 2 die 50.', 'Every digit is a character of its own. 0 has the number 48, so 1 has 49 and 2 has 50.'),
  },
  {
    q: txt('Zwei Personen tauschen Bits aus. Was müssen sie vorher vereinbaren?', 'Two people exchange bits. What do they have to agree on beforehand?'),
    o: [
      txt('Tabelle, Anfang und Länge der Zeichen', 'the table, the start and the length of the characters'),
      txt('nur die Zahl der Buchstaben', 'only the number of letters'),
      txt('die Schriftart', 'the typeface'),
      txt('die Farbe der Buchstaben', 'the colour of the letters'),
    ],
    s: txt('Ohne diese Angaben sind Bits nur Nullen und Einsen.', 'Without this information, bits are just zeros and ones.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
const WORDS8 = ['Bär', 'Käse', 'Füße', 'Öl', 'Straße', '5 €', 'Größe', 'Tür zu', 'süß 😀', 'Hallo 😀', '9 € 😀', 'Übung'] as const;
const spelled = (w: string): string =>
  points(w)
    .map((cp) => utf8(cp).length)
    .join(' + ');
function kindUtf8(rand: Rand, round: number): Draft {
  const w = WORDS8[(round * 5 + int(rand, 0, 2)) % WORDS8.length]!;
  const n = sizeOf(w, 'utf8')!;
  return {
    figure: [quoted(w), txt('a = 1 Byte', 'a = 1 byte'), txt('ä, ö, ü, ß = 2 Byte', 'ä, ö, ü, ß = 2 bytes'), txt('€ = 3 Byte, 😀 = 4 Byte', '€ = 3 bytes, 😀 = 4 bytes')],
    question: txt('Wie viele Byte braucht der Text in den Anführungszeichen in UTF-8?', 'How many bytes does the text inside the quotation marks need in UTF-8?'),
    answer: n,
    solution: txt(`${spelled(w)} = ${n}. Zeichen aus ASCII brauchen 1 Byte, auch das Leerzeichen.`, `${spelled(w)} = ${n}. Characters from ASCII need 1 byte, the space too.`),
  };
}
function kindStarts(rand: Rand): Draft {
  const count = int(rand, 2, 4);
  // Bei vier Zeichen ohne Emoji: Die Angabe bleibt bei höchstens vier Zeilen
  const pool = [66, 0xe4, 0x20ac, 0x444, 115, 0x4e2d, ...(count < 4 ? [0x1f600] : [])];
  const cps = Array.from({ length: count }, () => pick(pool, rand));
  const bytes = cps.flatMap(utf8);
  const lines: string[] = [];
  for (let i = 0; i < bytes.length; i += 3)
    lines.push(
      bytes
        .slice(i, i + 3)
        .map((b) => bits(b))
        .join(' '),
    );
  const tails = bytes.filter((b) => b >> 6 === 2).length;
  return {
    figure: lines,
    question: txt('Wie viele Zeichen sind das in UTF-8? Folgebytes beginnen immer mit 10.', 'How many characters is this in UTF-8? Continuation bytes always start with 10.'),
    answer: cps.length,
    solution: txt(
      `${bytes.length} Byte, davon ${tails === 1 ? '1 Folgebyte' : `${tails} Folgebytes`}. Jedes andere Byte beginnt ein neues Zeichen: ${bytes.length} − ${tails} = ${cps.length}.`,
      `${bytes.length} bytes, ${tails === 1 ? '1 of them a continuation byte' : `${tails} of them continuation bytes`}. Every other byte starts a new character: ${bytes.length} − ${tails} = ${cps.length}.`,
    ),
  };
}
function kindPoint(rand: Rand): Draft {
  const cp = pick([0xe4, 0xf6, 0xfc, 0xdf, 0xe9, 0xf1, 0x3c0, 0x44f, 0xc4, 0x3a9], rand);
  const [a, b] = utf8(cp) as [number, number];
  const p = [splitByte(a, 0, 2), splitByte(b, 1, 2)];
  // Falsche Antworten: Kennung mitgelesen, Bytes aneinandergehängt, ein Bit daneben
  const wrong = [(a << 8) | b, cp ^ 0x40, ((a & 0x3f) << 6) | (b & 0x3f), cp ^ 1];
  return {
    figure: [`${hex(a)} ${hex(b)}`, `${bits(a)} ${bits(b)}`],
    question: txt('Zwei Byte in UTF-8. Welcher Codepunkt ist das? Lass die Kennungen 110 und 10 weg.', 'Two bytes in UTF-8. Which code point is this? Leave out the markers 110 and 10.'),
    ...choice(
      [cp, ...new Set(wrong.filter((x) => x !== cp))].slice(0, 4).map((x) => both(unicodeName(x))),
      rand,
    ),
    solution: txt(
      `Es bleiben ${p[0]!.data} und ${p[1]!.data}. Zusammen sind das ${cp} = ${unicodeName(cp)}, das Zeichen ${charOf(cp)}.`,
      `What remains is ${p[0]!.data} and ${p[1]!.data}. Together this is ${cp} = ${unicodeName(cp)}, the character ${charOf(cp)}.`,
    ),
  };
}
const GARBLED = ['Bär', 'Käse', 'Füße', 'Grüße', 'müde', 'Öl', 'für dich', 'schön', 'Größe', 'Tüte'] as const;
function kindGarbled(rand: Rand, round: number): Draft {
  const w = GARBLED[(round * 3 + int(rand, 0, 2)) % GARBLED.length]!;
  const n = sizeOf(w, 'utf8')!;
  const extra = n - points(w).length;
  return {
    figure: [quoted(w)],
    question: txt(
      'Der Text in den Anführungszeichen ist in UTF-8 gespeichert. Ein Programm liest ihn als Latin-1, also jedes Byte als ein Zeichen. Wie viele Zeichen entstehen?',
      'The text inside the quotation marks is stored in UTF-8. A program reads it as Latin-1, that is, every byte as one character. How many characters result?',
    ),
    answer: n,
    solution: txt(
      `${points(w).length} Zeichen, davon ${extra} mit 2 Byte: ${n} Byte. Aus jedem ${extra === 1 ? 'solchen' : 'dieser'} Zeichen werden zwei falsche.`,
      `${points(w).length} characters, ${extra} of them with 2 bytes: ${n} bytes. Each ${extra === 1 ? 'such character' : 'of these characters'} becomes two wrong ones.`,
    ),
  };
}
const COMPARE = [
  ['Hallo', 'utf16'],
  ['中文字', 'utf8'],
  ['π = 3', 'utf8'],
  ['Käse', 'utf16'],
  ['Привет', 'utf8'],
  ['ok 😀', 'utf16'],
  ['Übung', 'utf32'],
  ['Ω 中', 'utf8'],
] as const;
const ENC_NAME = { utf8: 'UTF-8', utf16: 'UTF-16', utf32: 'UTF-32' } as const;
function kindCompare(rand: Rand, round: number): Draft {
  const [w, enc] = COMPARE[(round + int(rand, 0, 1) * 4) % COMPARE.length]!;
  const n = sizeOf(w, enc)!;
  const each = points(w)
    .map((cp) => (enc === 'utf8' ? utf8(cp).length : enc === 'utf16' && cp < 0x10000 ? 2 : 4))
    .join(' + ');
  return {
    figure: [
      quoted(w),
      ENC_NAME[enc],
      ...(enc === 'utf8'
        ? [txt('bis U+007F: 1 Byte', 'up to U+007F: 1 byte'), txt('bis U+07FF: 2 Byte', 'up to U+07FF: 2 bytes'), txt('bis U+FFFF: 3 Byte', 'up to U+FFFF: 3 bytes')]
        : enc === 'utf16'
          ? [txt('bis U+FFFF: 2 Byte', 'up to U+FFFF: 2 bytes'), txt('sonst 4 Byte', 'otherwise 4 bytes')]
          : [txt('immer 4 Byte', 'always 4 bytes')]),
    ],
    question: txt(`Wie viele Byte braucht der Text in den Anführungszeichen in ${ENC_NAME[enc]}?`, `How many bytes does the text inside the quotation marks need in ${ENC_NAME[enc]}?`),
    answer: n,
    solution: txt(`${each} = ${n} Byte.`, `${each} = ${n} bytes.`),
  };
}
const EXPERT: readonly Fact[] = [
  {
    q: txt('In einer Mail steht „fÃ¼r“ statt „für“. Was ist passiert?', 'An email shows “fÃ¼r” instead of “für”. What happened?'),
    o: [
      txt('UTF-8 wurde als Latin-1 gelesen.', 'UTF-8 was read as Latin-1.'),
      txt('Latin-1 wurde als UTF-8 gelesen.', 'Latin-1 was read as UTF-8.'),
      txt('Bei der Übertragung gingen Bytes verloren.', 'Bytes were lost in transmission.'),
      txt('Die Schrift kennt kein ü.', 'The font has no ü.'),
    ],
    s: txt('Aus einem Zeichen wurden zwei. Das ü hat in UTF-8 die Bytes C3 BC, in Latin-1 sind das Ã und ¼.', 'One character became two. In UTF-8, ü has the bytes C3 BC, which are Ã and ¼ in Latin-1.'),
  },
  {
    q: txt('Was ist der Unterschied zwischen Unicode und UTF-8?', 'What is the difference between Unicode and UTF-8?'),
    o: [
      txt('Unicode nummeriert die Zeichen, UTF-8 macht aus den Nummern Bytes.', 'Unicode numbers the characters, UTF-8 turns the numbers into bytes.'),
      txt('UTF-8 kennt nur acht Zeichen.', 'UTF-8 only knows eight characters.'),
      txt('Unicode ist für Emojis, UTF-8 für Buchstaben.', 'Unicode is for emojis, UTF-8 for letters.'),
      txt('Es gibt keinen.', 'There is none.'),
    ],
    s: txt('Dieselbe Nummer lässt sich auch mit UTF-16 oder UTF-32 speichern, dann mit anderen Bytes.', 'The same number can also be stored with UTF-16 or UTF-32, using different bytes.'),
  },
  {
    q: txt('Ein alter englischer Text ist in ASCII gespeichert. Was passiert, wenn man ihn als UTF-8 liest?', 'An old English text is stored in ASCII. What happens if you read it as UTF-8?'),
    o: [
      txt('Er erscheint richtig.', 'It is displayed correctly.'),
      txt('Jedes Zeichen wird verdoppelt.', 'Every character is doubled.'),
      txt('Es erscheinen nur Fragezeichen.', 'Only question marks appear.'),
      txt('Man muss ihn erst umrechnen.', 'You have to convert it first.'),
    ],
    s: txt('Die ersten 128 Codepunkte sind ASCII, und UTF-8 speichert sie mit genau demselben Byte.', 'The first 128 code points are ASCII, and UTF-8 stores them with exactly the same byte.'),
  },
  {
    q: txt('Ein langer englischer Text soll möglichst wenig Platz brauchen. Welche Codierung passt?', 'A long English text should need as little space as possible. Which encoding fits?'),
    o: [both('UTF-8'), both('UTF-16'), both('UTF-32'), txt('Das ist egal.', 'It makes no difference.')],
    s: txt('Fast alle Zeichen stehen in ASCII und brauchen in UTF-8 nur 1 Byte, in UTF-16 sind es 2, in UTF-32 sogar 4.', 'Almost all characters are in ASCII and need only 1 byte in UTF-8, 2 in UTF-16 and even 4 in UTF-32.'),
  },
  {
    q: txt('Zwei Handys zeigen dasselbe Emoji verschieden an. Warum?', 'Two phones show the same emoji differently. Why?'),
    o: [
      txt('Übertragen wird nur die Nummer, das Bild kommt aus der Schrift des Geräts.', 'Only the number is transmitted, the picture comes from the font of the device.'),
      txt('Das Bild wurde beim Senden verkleinert.', 'The picture was shrunk when sent.'),
      txt('Ein Handy benutzt ASCII.', 'One phone uses ASCII.'),
      txt('Beim Senden ging ein Byte verloren.', 'A byte was lost when sending.'),
    ],
    s: txt('😀 ist überall U+1F600. Gezeichnet wird es auf jedem Gerät anders.', '😀 is U+1F600 everywhere. Every device draws it in its own way.'),
  },
  {
    q: txt('In einem Text in UTF-8 geht ein Byte verloren. Was passiert?', 'One byte of a UTF-8 text gets lost. What happens?'),
    o: [
      txt('Nur ein Zeichen ist beschädigt.', 'Only one character is damaged.'),
      txt('Alle Zeichen danach sind falsch.', 'All characters after it are wrong.'),
      txt('Der ganze Text ist unlesbar.', 'The whole text is unreadable.'),
      txt('Nichts, UTF-8 ergänzt es.', 'Nothing, UTF-8 restores it.'),
    ],
    s: txt('Startbytes und Folgebytes haben verschiedene Kennungen. Am nächsten Startbyte geht es richtig weiter.', 'Start bytes and continuation bytes have different markers. Reading recovers at the next start byte.'),
  },
  {
    q: txt('Ein Text zeigt „f�r“ statt „für“. Welche Erklärung passt?', 'A text shows “f�r” instead of “für”. Which explanation fits?'),
    o: [
      txt('Latin-1 wurde als UTF-8 gelesen.', 'Latin-1 was read as UTF-8.'),
      txt('UTF-8 wurde als Latin-1 gelesen.', 'UTF-8 was read as Latin-1.'),
      txt('ASCII wurde als UTF-8 gelesen.', 'ASCII was read as UTF-8.'),
      txt('Der Text wurde zweimal gespeichert.', 'The text was saved twice.'),
    ],
    s: txt('Das Byte FC steht in Latin-1 für ü. In UTF-8 ist es allein ungültig, dafür erscheint �.', 'The byte FC stands for ü in Latin-1. In UTF-8 it is invalid on its own, so � appears.'),
  },
];

const MAKERS: readonly Maker[] = [kindLetter, kindBits, kindCase, kindDigit, kindCount, fact(TERMS), kindUtf8, kindStarts, kindPoint, kindGarbled, kindCompare, fact(EXPERT)];
/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 6607 + 41);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, ...MAKERS[kind - 1]!(rand, round) };
}
export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Prüft die Eingabe: Nummer der Antwort oder eine ganze Zahl. */
export function checkTask(task: Task, raw: string): Verdict {
  const s = raw.trim().replace(/[\s.\u202f\u00a0]/g, '');
  if (!/^\d{1,8}$/.test(s)) return 'invalid';
  const k = Number(s);
  if (!task.options) return k === task.answer ? 'ok' : 'wrong';
  if (k < 1 || k > task.options.length) return 'invalid';
  return k - 1 === task.answer ? 'ok' : 'wrong';
}
