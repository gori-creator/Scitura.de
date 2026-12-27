/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { bits, capacity, charBits, embed, pixelsFor, setLow } from './model';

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
const same = (s: string): Txt => txt(s, s);
const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;

/* ---------------- Grundniveau ---------------- */
interface Note {
  de: readonly string[];
  en: readonly string[];
  /** Richtige Lösung zuerst. */
  o: readonly Txt[];
  rule: Txt;
}
const NOTES: readonly Note[] = [
  {
    de: ['Hier ist es schön.', 'Abends grillen wir.', 'Lisa singt dazu.', 'Leider regnet es.', 'Eva liest viel.'],
    en: ['Here it is lovely.', 'All of us swim.', 'Lisa sings a lot.', 'Lunch was good.', 'Someone fell asleep.'],
    o: [txt('HALLE', 'HALLS'), txt('HIER', 'HERE'), txt('SEE', 'LAKE'), txt('GARTEN', 'GARDEN')],
    rule: txt('Anfangsbuchstaben der Zeilen', 'first letters of the lines'),
  },
  {
    de: ['Bald ist Ferienzeit.', 'Am Montag packe ich.', 'Heute scheint die Sonne.', 'Nimm Badesachen mit.'],
    en: ['Soon it is holiday time.', 'Hope you are well.', 'On Monday I pack.', 'Please bring a towel.'],
    o: [txt('BAHN', 'SHOP'), txt('BADEN', 'SWIM'), txt('MONTAG', 'MONDAY'), txt('SONNE', 'TOWEL')],
    rule: txt('Anfangsbuchstaben der Zeilen', 'first letters of the lines'),
  },
  {
    de: ['Papa kocht heute Suppe.', 'Am Abend spielen wir Karten.', 'Robin kommt auch mit.', 'Kannst du Brot kaufen?'],
    en: ['Breakfast was late today.', 'Our cat is asleep.', 'After lunch it rained.', 'Tom is reading a book.'],
    o: [txt('PARK', 'BOAT'), txt('SUPPE', 'LUNCH'), txt('KARTEN', 'BOOK'), txt('BROT', 'RAIN')],
    rule: txt('Anfangsbuchstaben der Zeilen', 'first letters of the lines'),
  },
  {
    de: ['Karla hat Geburtstag.', 'Ihre Torte war lecker.', 'Nachher gab es Musik.', 'Onkel Ben hat getanzt.'],
    en: ['Carla has a birthday.', 'Lots of guests came.', 'Uncle Ben danced.', 'Balloons were everywhere.'],
    o: [txt('KINO', 'CLUB'), txt('TORTE', 'CAKE'), txt('MUSIK', 'MUSIC'), txt('ONKEL', 'UNCLE')],
    rule: txt('Anfangsbuchstaben der Zeilen', 'first letters of the lines'),
  },
];
/** Botschaft im Text. */
function kindNote(rand: Rand, round: number): Draft {
  const n = NOTES[round % NOTES.length]!;
  return {
    question: txt('Lies den ersten Buchstaben jeder Zeile. Welches Wort steckt darin?', 'Read the first letter of each line. Which word is hidden there?'),
    figure: n.de.map((l, i) => txt(l, n.en[i] ?? '')),
    ...choice(n.o, rand),
    solution: txt(`Die ${n.rule.de} ergeben ${n.o[0]!.de}.`, `The ${n.rule.en} give ${n.o[0]!.en}.`),
  };
}
/** Farbwert nach dem Verstecken eines Bits. */
function kindSet(rand: Rand, round: number): Draft {
  const value = between(rand, 60, 240);
  // Abwechselnd ein Bit, das den Wert ändert, und eins, das schon passt
  const last = value % 2;
  const bit = round % 3 === 2 ? last : 1 - last;
  const out = setLow(value, String(bit));
  return {
    question: txt(`Ein Farbwert ist ${value}. Im letzten Bit soll ${bit} stehen. Welchen Wert hat er danach?`, `A colour value is ${value}. Its last bit is to become ${bit}. What is the value afterwards?`),
    figure: [same(`${value} = ${bits(value)}`)],
    answer: out,
    solution: txt(
      `${bits(out)} = ${out}. ${out === value ? 'Das Bit passt schon, nichts ändert sich.' : 'Der Wert ändert sich nur um 1.'}`,
      `${bits(out)} = ${out}. ${out === value ? 'The bit already fits, nothing changes.' : 'The value changes by only 1.'}`,
    ),
  };
}
const WORDS = 'ABCDEFGHIKLMNOPRSTUVWZ';
/** Acht letzte Bits zu einem Buchstaben, mit Code-Hilfe. */
function kindChar(rand: Rand): Draft {
  const c = pick([...WORDS], rand);
  const code = c.charCodeAt(0);
  return {
    question: txt('Aus acht Farbwerten hast du diese letzten Bits gelesen. Welche Zahl ist das? (Sie steht für einen Buchstaben.)', 'You read these last bits from eight colour values. Which number is it? (It stands for a letter.)'),
    figure: [same(charBits(c)), txt('A = 65, B = 66, C = 67 …', 'A = 65, B = 66, C = 67 …')],
    answer: code,
    solution: txt(`${charBits(c)} = ${code}, also „${c}“.`, `${charBits(c)} = ${code}, so “${c}”.`),
  };
}
/** Speicherplatz: Pixel für eine Nachricht. */
function kindPixels(rand: Rand, round: number): Draft {
  if (round % 2 === 0) {
    const n = 3 * between(rand, 2, 12);
    return {
      question: txt(
        `Ein Bild hat ${n} Pixel mit je drei Farbwerten. In jedem Farbwert steckt ein Bit. Wie viele Bits passen hinein?`,
        `A picture has ${n} pixels with three colour values each. Every colour value holds one bit. How many bits fit in?`,
      ),
      answer: n * 3,
      solution: txt(`${n} · 3 = ${n * 3} Bits`, `${n} · 3 = ${n * 3} bits`),
    };
  }
  const n = between(rand, 3, 12);
  return {
    question: txt(
      `Eine Nachricht hat ${n} Zeichen, jedes braucht 8 Bits. Wie viele Farbwerte brauchst du mit einem Bit je Farbwert? (Ohne Endezeichen)`,
      `A message has ${n} characters, each needs 8 bits. How many colour values do you need with one bit per value? (Without the end mark)`,
    ),
    answer: n * 8,
    solution: txt(`${n} · 8 = ${n * 8} Farbwerte`, `${n} · 8 = ${n * 8} colour values`),
  };
}
/** Größte Änderung bei k Bits. */
function kindMax(rand: Rand, round: number): Draft {
  const k = (round % 5) + 1;
  const value = 8 * between(rand, 6, 24);
  if (round % 2 === 0)
    return {
      question: txt(
        k === 1 ? 'Du ersetzt das letzte Bit eines Farbwerts. Um wie viel kann er sich höchstens ändern?' : `Du ersetzt die letzten ${k} Bits eines Farbwerts. Um wie viel kann er sich höchstens ändern?`,
        k === 1 ? 'You replace the last bit of a colour value. By how much can it change at most?' : `You replace the last ${k} bits of a colour value. By how much can it change at most?`,
      ),
      answer: 2 ** k - 1,
      solution: txt(
        k === 1 ? 'Das letzte Bit ist 1 wert.' : `Die letzten ${k} Bits sind zusammen höchstens ${Array.from({ length: k }, (_, i) => 2 ** (k - 1 - i)).join(' + ')} = ${2 ** k - 1} wert.`,
        k === 1 ? 'The last bit is worth 1.' : `The last ${k} bits are worth at most ${Array.from({ length: k }, (_, i) => 2 ** (k - 1 - i)).join(' + ')} = ${2 ** k - 1} together.`,
      ),
    };
  return {
    question: txt(`Welche Zahl entsteht, wenn du in ${value} das erste Bit umdrehst (Wert 128)?`, `Which number do you get if you flip the first bit (value 128) of ${value}?`),
    figure: [same(`${value} = ${bits(value)}`)],
    answer: value ^ 128,
    solution: txt(`${value} ${value >= 128 ? '−' : '+'} 128 = ${value ^ 128}. Das wäre deutlich zu sehen.`, `${value} ${value >= 128 ? '−' : '+'} 128 = ${value ^ 128}. That would be clearly visible.`),
  };
}
const IDEAS: readonly Fact[] = [
  {
    q: txt('Was ist Steganografie?', 'What is steganography?'),
    o: [
      txt('eine Nachricht so verstecken, dass sie niemand bemerkt', 'hiding a message so that nobody notices it'),
      txt('eine Nachricht unlesbar machen', 'making a message unreadable'),
      txt('ein Bild kleiner speichern', 'saving a picture in a smaller file'),
      txt('eine Nachricht sehr schnell schreiben', 'writing a message very quickly'),
    ],
    s: txt('Unlesbar machen heißt Verschlüsseln. Beides lässt sich verbinden.', 'Making it unreadable is called encryption. Both can be combined.'),
  },
  {
    q: txt('Warum nimmt man das letzte Bit eines Farbwerts?', 'Why do you use the last bit of a colour value?'),
    o: [
      txt('Es ändert die Farbe am wenigsten.', 'It changes the colour the least.'),
      txt('Es ist immer 0.', 'It is always 0.'),
      txt('Es wird nicht gespeichert.', 'It is not stored.'),
      txt('Es bestimmt, ob das Pixel rot ist.', 'It decides whether the pixel is red.'),
    ],
    s: txt('Das letzte Bit ist nur 1 wert, das erste 128.', 'The last bit is worth only 1, the first one 128.'),
  },
  {
    q: txt('Jemand kennt das Verfahren und bekommt dein Bild. Was gilt?', 'Someone knows the method and gets your picture. What is true?'),
    o: [
      txt('Die Person kann die Nachricht auslesen.', 'The person can read out the message.'),
      txt('Die Nachricht ist trotzdem sicher.', 'The message is safe anyway.'),
      txt('Das Bild löscht sich.', 'The picture deletes itself.'),
      txt('Nur du kannst das Bild öffnen.', 'Only you can open the picture.'),
    ],
    s: txt('Verstecken allein schützt nicht. Darum verschlüsselt man vorher.', 'Hiding alone does not protect. That is why you encrypt first.'),
  },
  {
    q: txt('Ein Text lautet „WUHIIHQ“. Was ist das?', 'A text reads “PHHW PH”. What is this?'),
    o: [
      txt('verschlüsselt: sichtbar, aber nicht lesbar', 'encrypted: visible but not readable'),
      txt('versteckt: niemand bemerkt etwas', 'hidden: nobody notices anything'),
      txt('offen: alle können es lesen', 'open: everyone can read it'),
      txt('komprimiert: kürzer gespeichert', 'compressed: stored in less space'),
    ],
    s: txt('Man sieht sofort, dass es ein Geheimnis gibt.', 'You see at once that there is a secret.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
/** Buchstabe aus drei Pixeln auslesen. */
function kindExtract(rand: Rand): Draft {
  const c = pick([...WORDS], rand);
  const cover = Array.from({ length: 9 }, () => between(rand, 60, 220));
  const px = embed(cover, charBits(c), 1);
  const wrong = shuffle(
    [...WORDS].filter((q) => q !== c),
    rand,
  ).slice(0, 3);
  return {
    question: txt(
      'Drei Pixel, je Rot, Grün, Blau. Lies die letzten Bits der ersten acht Werte (gerade 0, ungerade 1). A hat den Code 65. Welcher Buchstabe ist es?',
      'Three pixels, each red, green, blue. Read the last bits of the first eight values (even 0, odd 1). A has the code 65. Which letter is it?',
    ),
    figure: [0, 1, 2].map((i) =>
      same(
        px
          .slice(i * 3, i * 3 + 3)
          .map((x) => String(x).padStart(3, ' '))
          .join('  '),
      ),
    ),
    ...choice([c, ...wrong].map(same), rand),
    solution: txt(`${charBits(c)} = ${c.charCodeAt(0)} = „${c}“`, `${charBits(c)} = ${c.charCodeAt(0)} = “${c}”`),
  };
}
/** Fassungsvermögen eines Bilds. */
function kindCapacity(rand: Rand, round: number): Draft {
  const w = 8 * between(rand, 2, 10);
  const h = 10 * between(rand, 1, 6);
  const k = (round % 2) + 1;
  const n = capacity(w * h * 3, k);
  return {
    question: txt(
      `Ein Bild hat ${w} × ${h} Pixel mit je drei Farbwerten. Du nutzt ${k === 1 ? 'das letzte Bit' : `die letzten ${k} Bits`} je Farbwert. Wie viele Zeichen zu 8 Bit passen hinein?`,
      `A picture has ${w} × ${h} pixels with three colour values each. You use the last ${k === 1 ? 'bit' : `${k} bits`} of each value. How many characters of 8 bits fit in?`,
    ),
    answer: n,
    solution: txt(`${w} · ${h} · 3 · ${k} : 8 = ${n}`, `${w} · ${h} · 3 · ${k} ÷ 8 = ${n}`),
  };
}
/** Pixel für eine Nachricht mit Endezeichen. */
function kindNeed(rand: Rand, round: number): Draft {
  const n = between(rand, 4, 20);
  const k = (round % 3) + 1;
  const total = (n + 1) * 8;
  return {
    question: txt(
      `Du versteckst ${n} Zeichen und ein Endezeichen, je 8 Bits. Je Farbwert nutzt du ${k === 1 ? 'ein Bit' : `${k} Bits`}, je Pixel drei Farbwerte. Wie viele Pixel brauchst du mindestens?`,
      `You hide ${n} characters and an end mark, 8 bits each. You use ${k === 1 ? 'one bit' : `${k} bits`} per colour value and three values per pixel. What is the smallest number of pixels you need?`,
    ),
    answer: pixelsFor(n, k),
    solution: txt(`${n + 1} · 8 = ${total} Bits, je Pixel ${3 * k}. ${total} : ${3 * k}, aufgerundet ${pixelsFor(n, k)}.`, `${n + 1} · 8 = ${total} bits, ${3 * k} per pixel. ${total} ÷ ${3 * k}, rounded up ${pixelsFor(n, k)}.`),
  };
}
/** Zwei Bits in einem Farbwert. */
function kindTwo(rand: Rand, round: number): Draft {
  const k = (round % 2) + 2;
  const value = between(rand, 64, 240);
  const low = bits(between(rand, 0, 2 ** k - 1), k);
  const out = setLow(value, low);
  return {
    question: txt(`Ersetze die letzten ${k} Bits von ${value} durch ${low}. Welcher Wert entsteht?`, `Replace the last ${k} bits of ${value} with ${low}. Which value do you get?`),
    figure: [same(`${value} = ${bits(value)}`)],
    answer: out,
    solution: txt(`${bits(out)} = ${out}`, `${bits(out)} = ${out}`),
  };
}
const LIMITS: readonly Fact[] = [
  {
    q: txt('Ein Bild mit Nachricht wird beim Weiterleiten mit Verlust komprimiert. Was passiert?', 'A picture with a message is compressed with loss when forwarded. What happens?'),
    o: [
      txt('Die letzten Bits ändern sich, die Nachricht ist zerstört.', 'The last bits change, the message is destroyed.'),
      txt('Die Nachricht wird sichtbar.', 'The message becomes visible.'),
      txt('Die Nachricht wird verschlüsselt.', 'The message gets encrypted.'),
      txt('Nichts, die Nachricht bleibt erhalten.', 'Nothing, the message is preserved.'),
    ],
    s: txt('Verlustbehaftete Verfahren wie JPEG ändern die Farbwerte leicht. Genau dort steckte die Nachricht.', 'Lossy methods such as JPEG change the colour values slightly. That is exactly where the message was.'),
  },
  {
    q: txt('In welchem Bild fällt eine lange Nachricht in der letzten Bitebene am ehesten auf?', 'In which picture is a long message most likely to show in the last bit plane?'),
    o: [
      txt('in einem glatten Farbverlauf ohne Rauschen', 'in a smooth colour gradient without noise'),
      txt('im Foto einer Wiese', 'in a photo of a meadow'),
      txt('im Foto von Kies', 'in a photo of gravel'),
      txt('in einem verrauschten Nachtfoto', 'in a noisy night photo'),
    ],
    s: txt('Dort ist die letzte Bitebene sonst regelmäßig. Die Nachricht sieht aus wie Rauschen.', 'There the last bit plane is otherwise regular. The message looks like noise.'),
  },
  {
    q: txt('Was schützt eine Nachricht am besten vor fremden Augen?', 'What protects a message best from other eyes?'),
    o: [
      txt('erst sicher verschlüsseln, dann verstecken', 'first encrypt securely, then hide'),
      txt('nur verstecken', 'only hide it'),
      txt('das Bild umbenennen', 'rename the picture'),
      txt('mehr Bits je Farbwert nutzen', 'use more bits per colour value'),
    ],
    s: txt('Wird das Versteck gefunden, bleibt die Nachricht trotzdem unlesbar.', 'If the hiding place is found, the message is still unreadable.'),
  },
  {
    q: txt('Du hast Original und verändertes Bild. Wie findest du die Nachricht am schnellsten?', 'You have the original and the changed picture. How do you find the message fastest?'),
    o: [
      txt('beide Farbwert für Farbwert vergleichen', 'compare both colour value by colour value'),
      txt('beide ausdrucken und ansehen', 'print both and look at them'),
      txt('die Dateinamen vergleichen', 'compare the file names'),
      txt('beide verkleinern', 'shrink both'),
    ],
    s: txt('Darum veröffentlicht man das Original nie zusammen mit dem veränderten Bild.', 'That is why you never publish the original together with the changed picture.'),
  },
];
/** Wie viele Farbwerte ändern sich? */
function kindChanged(rand: Rand): Draft {
  const c = pick([...WORDS], rand);
  const cover = Array.from({ length: 8 }, () => between(rand, 60, 220));
  const after = embed(cover, charBits(c), 1);
  const n = cover.filter((x, i) => x !== after[i]).length;
  if (n === 0) return kindChanged(rand);
  return {
    question: txt(
      'Diese acht Bits kommen der Reihe nach in die letzten Bits der acht Farbwerte. Wie viele Farbwerte ändern sich?',
      'These eight bits go into the last bits of the eight colour values in order. How many colour values change?',
    ),
    figure: [same(cover.slice(0, 4).join('  ')), same(cover.slice(4).join('  ')), same(`Bits ${charBits(c)}`)],
    answer: n,
    solution: txt(`Letzte Bits vorher: ${cover.map((x) => x % 2).join('')}. Unterschiede zu ${charBits(c)}: ${n}.`, `Last bits before: ${cover.map((x) => x % 2).join('')}. Differences to ${charBits(c)}: ${n}.`),
  };
}

const MAKERS: readonly Maker[] = [kindNote, kindSet, kindChar, kindPixels, kindMax, fact(IDEAS), kindExtract, kindCapacity, kindNeed, kindTwo, fact(LIMITS), kindChanged];
/** Aufgabe Nr. n (ab 1): Arten 1–6 Grundniveau, 7–12 erhöhtes Niveau, dann von vorn. */
export function makeTask(n: number): Task {
  const k = Math.max(1, Math.floor(n));
  const kind = ((k - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(k * 7919 + 13);
  return { n: k, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, ...MAKERS[kind - 1]!(rand, Math.floor((k - 1) / TASK_COUNT)) };
}

/* ---------------- Prüfen ---------------- */
export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const raw = answer.trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
