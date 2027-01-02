/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { compareAsText } from './data';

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
const same = (s: string): Txt => txt(s, s);
const between = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const NAMES = ['Mia', 'Ben', 'Lea', 'Can', 'Ida', 'Jonas', 'Noor', 'Tom'] as const;
/** Kleine Tabelle in fester Breite; die erste Zeile sind die Attribute. */
export function grid(lines: readonly (readonly string[])[]): string[] {
  const w = lines[0]!.map((_, c) => Math.max(...lines.map((l) => l[c]!.length)));
  return lines.map((l) =>
    l
      .map((s, c) => s.padEnd(w[c]!))
      .join('  ')
      .trimEnd(),
  );
}
const figure = (de: readonly (readonly string[])[], en: readonly (readonly string[])[]): Txt[] => {
  const e = grid(en);
  return grid(de).map((s, i) => txt(s, e[i]!));
};
const yes = (b: boolean, l: 'de' | 'en'): string => (l === 'de' ? (b ? 'ja' : 'nein') : b ? 'yes' : 'no');

/* ---------------- Grundniveau ---------------- */
const TERMS = { record: txt('Datensatz', 'record'), attribute: txt('Attribut', 'attribute'), value: txt('Attributwert', 'attribute value'), type: txt('Datentyp', 'data type') };
const term = (key: keyof typeof TERMS): Txt[] => [TERMS[key], ...Object.values(TERMS).filter((t) => t !== TERMS[key])];
const WORDS: readonly Fact[] = [
  {
    q: txt('Eine Tabelle enthält Bücher. Wie heißt eine ganze Zeile, also alle Angaben zu einem Buch?', 'A table holds books. What do you call a whole row, all the facts about one book?'),
    o: term('record'),
    s: txt('Eine Zeile ist ein Datensatz. Sie entspricht einer Karteikarte.', 'A row is a record. It matches one index card.'),
  },
  {
    q: txt('Eine Tabelle hat die Spalten Nr, Titel und Jahr. Wie nennt man „Jahr“?', 'A table has the columns No, Title and Year. What is “Year” called?'),
    o: term('attribute'),
    s: txt('Eine Spalte steht für ein Attribut, also eine Eigenschaft.', 'A column stands for an attribute, a property.'),
  },
  {
    q: txt('Bei einem Buch steht in der Spalte Jahr die Zahl 2019. Wie nennt man 2019?', 'For one book the column Year says 2019. What is 2019 called?'),
    o: term('value'),
    s: txt('Ein einzelnes Feld enthält einen Attributwert.', 'A single field holds an attribute value.'),
  },
  {
    q: txt('In der Spalte Seiten sind nur Zahlen erlaubt. Was wurde dafür festgelegt?', 'Only numbers are allowed in the column Pages. What was set for this?'),
    o: term('type'),
    s: txt('Der Datentyp legt fest, welche Werte in eine Spalte passen.', 'The data type sets which values fit into a column.'),
  },
  {
    q: txt('Auf einer Karteikarte steht „Farbe: rot“. Was ist „Farbe“?', 'An index card says “Colour: red”. What is “Colour”?'),
    o: term('attribute'),
    s: txt('Farbe ist das Attribut, rot ist der Attributwert.', 'Colour is the attribute, red is the attribute value.'),
  },
];
interface Kid {
  name: string;
  age: number;
  bike: boolean;
}
/** Kinder mit zufälligem Alter; das erste liegt genau auf der Grenze. */
function kids(rand: Rand, n: number, limit: number): Kid[] {
  const names = shuffle(NAMES, rand);
  const list = names.slice(0, n).map((name, i) => ({ name, age: i === 0 ? limit : limit + [-2, 1, 2, -1, 3][(i - 1 + between(rand, 0, 4)) % 5]!, bike: rand() < 0.5 }));
  return shuffle(list, rand);
}
function kindFilter(rand: Rand, round: number): Draft {
  const limit = between(rand, 11, 13);
  const list = kids(rand, 5, limit);
  const gt = round % 2 === 0;
  const hit = list.filter((k) => (gt ? k.age > limit : k.age < limit));
  const names = hit.map((k) => k.name).join(', ');
  return {
    question: txt(`Gesucht sind alle Kinder mit Alter ${gt ? '>' : '<'} ${limit}. Wie viele Datensätze passen?`, `Find all children with age ${gt ? '>' : '<'} ${limit}. How many records match?`),
    figure: figure([['Name', 'Alter'], ...list.map((k) => [k.name, String(k.age)])], [['Name', 'Age'], ...list.map((k) => [k.name, String(k.age)])]),
    answer: hit.length,
    solution: txt(`${names ? `${hit.length === 1 ? 'Es passt' : 'Es passen'}: ${names}.` : 'Es passt keiner.'} Wer genau ${limit} ist, zählt nicht mit.`, `${names ? `${hit.length === 1 ? 'This one matches' : 'These match'}: ${names}.` : 'None match.'} Anyone exactly ${limit} does not count.`),
  };
}
function kindFirst(rand: Rand, round: number): Draft {
  const names = shuffle(NAMES, rand).slice(0, 4);
  const pts = shuffle([between(rand, 5, 9), between(rand, 11, 19), between(rand, 21, 29), between(rand, 31, 39)], rand);
  const down = round % 2 === 0;
  const order = names.map((name, i) => ({ name, p: pts[i]! })).sort((a, b) => (down ? b.p - a.p : a.p - b.p));
  return {
    question: txt(`Die Tabelle wird nach Punkten ${down ? 'absteigend' : 'aufsteigend'} sortiert. Welcher Datensatz steht dann oben?`, `The table is sorted by points, ${down ? 'descending' : 'ascending'}. Which record is at the top then?`),
    figure: figure([['Name', 'Punkte'], ...names.map((n, i) => [n, String(pts[i])])], [['Name', 'Points'], ...names.map((n, i) => [n, String(pts[i])])]),
    ...choice(
      order.map((o) => same(o.name)),
      rand,
    ),
    solution: txt(
      `${down ? 'Absteigend' : 'Aufsteigend'} heißt: der ${down ? 'größte' : 'kleinste'} Wert zuerst. Das ist ${order[0]!.p}.`,
      `${down ? 'Descending' : 'Ascending'} means: the ${down ? 'largest' : 'smallest'} value first. That is ${order[0]!.p}.`,
    ),
  };
}
const TYPES = { number: txt('Zahl', 'number'), text: txt('Text', 'text'), bool: txt('Ja/Nein', 'yes/no'), image: txt('Bild', 'image') };
const type = (key: keyof typeof TYPES): Txt[] => [TYPES[key], ...Object.values(TYPES).filter((t) => t !== TYPES[key])];
const DATA_TYPES: readonly Fact[] = [
  {
    q: txt('Eine Spalte speichert Hausnummern wie 7, 12a oder 30b. Welcher Datentyp passt?', 'A column stores house numbers such as 7, 12a or 30b. Which data type fits?'),
    o: type('text'),
    s: txt('12a ist keine Zahl. Darum passt nur Text.', '12a is not a number. So only text fits.'),
  },
  {
    q: txt('Eine Spalte speichert, ob ein Buch gerade verliehen ist. Welcher Datentyp passt am besten?', 'A column stores whether a book is on loan. Which data type fits best?'),
    o: type('bool'),
    s: txt('Es gibt nur zwei Möglichkeiten: ja oder nein.', 'There are only two possibilities: yes or no.'),
  },
  {
    q: txt('Eine Spalte speichert die Seitenzahl. Bücher sollen danach sortiert werden. Welcher Datentyp passt?', 'A column stores the number of pages. Books are to be sorted by it. Which data type fits?'),
    o: type('number'),
    s: txt('Zahlen werden nach ihrer Größe sortiert. Als Text stünde 1020 vor 96.', 'Numbers are sorted by size. As text, 1020 would come before 96.'),
  },
  {
    q: txt('Eine Spalte speichert Telefonnummern wie 0170 5550. Welcher Datentyp passt?', 'A column stores phone numbers such as 0170 5550. Which data type fits?'),
    o: type('text'),
    s: txt('Als Zahl ginge die 0 am Anfang verloren. Gerechnet wird damit nie.', 'As a number, the 0 at the start would be lost. You never calculate with it.'),
  },
  {
    q: txt('Eine Spalte speichert das Gewicht von Tieren in Kilogramm. Welcher Datentyp passt?', 'A column stores the weight of animals in kilograms. Which data type fits?'),
    o: type('number'),
    s: txt('Mit Gewichten rechnet und vergleicht man. Das geht nur mit Zahlen.', 'You calculate and compare with weights. That only works with numbers.'),
  },
];
const KEYS: readonly Fact[] = [
  {
    q: txt('Welches Attribut passt in einer Bücherei am besten als Primärschlüssel für Leserinnen und Leser?', 'Which attribute is the best primary key for the readers of a library?'),
    o: [txt('Ausweisnummer', 'card number'), txt('Nachname', 'last name'), txt('Geburtstag', 'birthday'), txt('Wohnort', 'home town')],
    s: txt('Die Nummer wird nur einmal vergeben. Namen, Geburtstage und Orte kommen mehrfach vor.', 'The number is given out only once. Names, birthdays and towns occur several times.'),
  },
  {
    q: txt('Welches Attribut passt für die Räder eines Fahrradverleihs als Primärschlüssel?', 'Which attribute is a good primary key for the bikes of a rental shop?'),
    o: [txt('Radnummer', 'bike number'), txt('Farbe', 'colour'), txt('Größe', 'size'), txt('Anzahl der Gänge', 'number of gears')],
    s: txt('Zwei Räder können gleich aussehen. Ihre Nummer ist verschieden.', 'Two bikes can look the same. Their numbers differ.'),
  },
  {
    q: txt('Was muss für einen Primärschlüssel immer gelten?', 'What must always be true for a primary key?'),
    o: [
      txt('Jeder Wert kommt nur einmal vor.', 'Every value occurs only once.'),
      txt('Er ist immer ein Name.', 'It is always a name.'),
      txt('Er steht in der letzten Spalte.', 'It is in the last column.'),
      txt('Er ist geheim.', 'It is secret.'),
    ],
    s: txt('Nur so findet man genau einen Datensatz. Mit Geheimhaltung hat er nichts zu tun.', 'Only then do you find exactly one record. It has nothing to do with secrecy.'),
  },
  {
    q: txt('In einem Verein heißen gerade alle Mitglieder verschieden. Warum ist der Name trotzdem kein guter Schlüssel?', 'In a club all members currently have different names. Why is the name still not a good key?'),
    o: [
      txt('Später kann jemand mit demselben Namen dazukommen.', 'Later someone with the same name may join.'),
      txt('Namen sind zu kurz.', 'Names are too short.'),
      txt('Text kann nie ein Schlüssel sein.', 'Text can never be a key.'),
      txt('Namen kann man nicht sortieren.', 'Names cannot be sorted.'),
    ],
    s: txt('Ein Schlüssel muss auch für spätere Datensätze eindeutig bleiben.', 'A key must stay unique for later records too.'),
  },
  {
    q: txt('Welches Attribut passt in einem Tierheim als Primärschlüssel?', 'Which attribute is a good primary key in an animal shelter?'),
    o: [txt('Chipnummer', 'chip number'), txt('Tierart', 'species'), txt('Rufname', 'pet name'), txt('Alter', 'age')],
    s: txt('Jeder Chip hat eine eigene Nummer. Es gibt aber viele Hunde namens Bella.', 'Every chip has its own number. But there are many dogs called Bella.'),
  },
];
function kindPlaces(rand: Rand, round: number): Draft {
  const n = between(rand, 3, 9);
  const name = NAMES[between(rand, 0, NAMES.length - 1)]!;
  const two = round % 2 === 1;
  return two
    ? {
        question: txt(
          `${name} hat ${n} Bücher ausgeliehen. Die Adresse steht nur in der Tabelle „Personen“. ${name} zieht um. Wie viele Felder musst du ändern?`,
          `${name} has borrowed ${n} books. The address is only in the table “People”. ${name} moves house. How many fields do you have to change?`,
        ),
        answer: 1,
        solution: txt('Die Adresse steht nur einmal da. Eine Änderung genügt.', 'The address is stored only once. One change is enough.'),
      }
    : {
        question: txt(
          `${name} hat ${n} Bücher ausgeliehen. Alles steht in einer Tabelle, die Adresse bei jeder Ausleihe. ${name} zieht um. Wie viele Felder musst du ändern?`,
          `${name} has borrowed ${n} books. Everything is in one table, with the address next to every loan. ${name} moves house. How many fields do you have to change?`,
        ),
        answer: n,
        solution: txt(`Die Adresse steht in ${n} Datensätzen. Vergisst du einen, entsteht ein Widerspruch.`, `The address is in ${n} records. If you miss one, there is a contradiction.`),
      };
}

/* ---------------- Erhöhtes Niveau ---------------- */
function kindLogic(rand: Rand, round: number): Draft {
  const limit = between(rand, 11, 13);
  const list = kids(rand, 5, limit);
  const and = round % 2 === 0;
  const hit = list.filter((k) => (and ? k.age > limit && k.bike : k.age > limit || k.bike));
  const names = hit.map((k) => k.name).join(', ');
  return {
    question: txt(`Bedingung: Alter > ${limit} ${and ? 'UND' : 'ODER'} Rad = ja. Wie viele Datensätze passen?`, `Condition: Age > ${limit} ${and ? 'AND' : 'OR'} Bike = yes. How many records match?`),
    figure: figure([['Name', 'Alter', 'Rad'], ...list.map((k) => [k.name, String(k.age), yes(k.bike, 'de')])], [['Name', 'Age', 'Bike'], ...list.map((k) => [k.name, String(k.age), yes(k.bike, 'en')])]),
    answer: hit.length,
    solution: txt(
      `${names ? `${hit.length === 1 ? 'Es passt' : 'Es passen'}: ${names}.` : 'Es passt keiner.'} ${and ? 'Bei UND müssen beide Bedingungen gelten.' : 'Bei ODER genügt eine. Gelten beide, passt es auch.'}`,
      `${names ? `${hit.length === 1 ? 'This one matches' : 'These match'}: ${names}.` : 'None match.'} ${and ? 'With AND both conditions must hold.' : 'With OR one is enough. If both hold, it matches too.'}`,
    ),
  };
}
const TEXT_SETS = [
  [100, 25, 9, 3],
  [1000, 200, 30, 4],
  [12, 110, 2, 9],
  [7, 64, 512, 1024],
  [90, 8, 700, 65],
] as const;
function kindAsText(rand: Rand, round: number): Draft {
  const set = shuffle(TEXT_SETS[round % TEXT_SETS.length]!, rand);
  const last = Math.floor(round / TEXT_SETS.length) % 2 === 1;
  const order = [...set].map(String).sort(compareAsText);
  if (last) order.reverse();
  const all = last ? [...order].reverse() : order;
  return {
    question: txt(
      `Diese Zahlen sind als Text gespeichert und werden aufsteigend sortiert. Welche steht ${last ? 'ganz unten' : 'ganz oben'}?`,
      `These numbers are stored as text and sorted in ascending order. Which one is ${last ? 'at the bottom' : 'at the top'}?`,
    ),
    figure: [set.join('  ')],
    ...choice(order.map(same), rand),
    solution: txt(`Verglichen wird Zeichen für Zeichen, das erste zuerst. Reihenfolge: ${all.join(', ')}.`, `The comparison goes character by character, starting with the first. Order: ${all.join(', ')}.`),
  };
}
/** Vorname, Name, Klasse als Nummern; genau eine der Antworten ist eindeutig. */
export const COMBOS: readonly { rows: readonly (readonly [number, number, number])[]; right: readonly number[]; wrong: readonly (readonly number[])[] }[] = [
  {
    rows: [
      [0, 0, 0],
      [0, 0, 1],
      [1, 0, 0],
      [1, 1, 1],
    ],
    right: [0, 2],
    wrong: [[0, 1], [1, 2], [0]],
  },
  {
    rows: [
      [0, 0, 0],
      [0, 1, 0],
      [1, 0, 0],
      [1, 1, 1],
    ],
    right: [0, 1],
    wrong: [[0, 2], [1, 2], [1]],
  },
  {
    rows: [
      [0, 0, 0],
      [0, 0, 1],
      [1, 1, 0],
      [0, 1, 1],
    ],
    right: [1, 2],
    wrong: [[0, 1], [0, 2], [2]],
  },
];
const HEADS = [txt('Vorname', 'First name'), txt('Name', 'Last name'), txt('Klasse', 'Class')] as const;
function kindCombo(rand: Rand, round: number): Draft {
  const c = COMBOS[round % COMBOS.length]!;
  const first = shuffle(NAMES, rand);
  const last = shuffle(['Koch', 'Roth', 'Yilmaz', 'Wolf'], rand);
  const grade = between(rand, 5, 9);
  const rows = shuffle(c.rows, rand).map(([a, b, k]) => [first[a]!, last[b]!, `${grade}${'ab'[k]}`]);
  const label = (cols: readonly number[]): Txt => txt(cols.map((i) => HEADS[i]!.de).join(' + '), cols.map((i) => HEADS[i]!.en).join(' + '));
  return {
    question: txt('Welche Auswahl kennzeichnet hier jeden Datensatz eindeutig?', 'Which selection identifies every record here?'),
    figure: figure([HEADS.map((h) => h.de), ...rows], [HEADS.map((h) => h.en), ...rows]),
    ...choice([label(c.right), ...c.wrong.map(label)], rand),
    solution: txt(
      `${label(c.right).de}: Jede Kombination kommt nur einmal vor. Sicher ist das nur für diese vier Datensätze, eine Nummer wäre besser.`,
      `${label(c.right).en}: every combination occurs only once. That is only certain for these four records, a number would be better.`,
    ),
  };
}
function kindTwoKeys(rand: Rand, round: number): Draft {
  const names = shuffle(NAMES, rand).slice(0, 5);
  const grade = between(rand, 5, 9);
  const list = names.map((name, i) => ({ name, k: `${grade}${i < 3 ? 'a' : 'b'}` }));
  const shown = shuffle(list, rand);
  const order = [...list].sort((a, b) => compareAsText(a.k, b.k) || compareAsText(a.name, b.name));
  // Gefragt ist ein Platz, bei dem das zweite Attribut entscheidet
  const at = [1, 3, 0, 2][round % 4]!;
  const right = order[at]!.name;
  const others = order.filter((o) => o.name !== right).map((o) => o.name);
  return {
    question: txt(`Sortiert wird nach Klasse, bei gleicher Klasse nach Name (beides aufsteigend). Wer steht in Zeile ${at + 1}?`, `Sorted by class and, for equal classes, by name (both ascending). Who is in row ${at + 1}?`),
    figure: figure([['Name', 'Klasse'], ...shown.map((o) => [o.name, o.k])], [['Name', 'Class'], ...shown.map((o) => [o.name, o.k])]),
    ...choice([right, ...others.slice(0, 3)].map(same), rand),
    solution: txt(`Reihenfolge: ${order.map((o) => `${o.name} (${o.k})`).join(', ')}.`, `Order: ${order.map((o) => `${o.name} (${o.k})`).join(', ')}.`),
  };
}
const DOUBLES: readonly Fact[] = [
  {
    q: txt('Bei Mia steht einmal „Am Bach 3“ und einmal „Waldweg 1“. Wie nennt man das?', 'For Mia it says “3 Brook Rd” once and “1 Forest Rd” once. What is this called?'),
    o: [txt('ein Widerspruch', 'a contradiction'), txt('ein Primärschlüssel', 'a primary key'), txt('eine Sortierung', 'a sort order'), txt('ein Filter', 'a filter')],
    s: txt('Niemand weiß mehr, welche Angabe stimmt. Das passiert, wenn dieselbe Angabe mehrfach gespeichert ist.', 'Nobody knows which entry is right any more. This happens when the same fact is stored several times.'),
  },
  {
    q: txt('Wozu dient ein Fremdschlüssel?', 'What is a foreign key for?'),
    o: [
      txt('Er verweist auf einen Datensatz einer anderen Tabelle.', 'It points to a record of another table.'),
      txt('Er sperrt die Tabelle für Fremde.', 'It locks the table for strangers.'),
      txt('Er übersetzt die Tabelle.', 'It translates the table.'),
      txt('Er zählt die Datensätze.', 'It counts the records.'),
    ],
    s: txt('Der Fremdschlüssel enthält den Primärschlüssel des anderen Datensatzes.', 'The foreign key holds the primary key of the other record.'),
  },
  {
    q: txt('Eine Adresse steht nur einmal in der Tabelle „Personen“. Was ist der wichtigste Vorteil?', 'An address is stored only once in the table “People”. What is the main advantage?'),
    o: [
      txt('Nach einer Änderung stimmt sie überall.', 'After a change it is right everywhere.'),
      txt('Niemand kann sie lesen.', 'Nobody can read it.'),
      txt('Die Tabelle ist bunter.', 'The table is more colourful.'),
      txt('Man braucht keine Schlüssel mehr.', 'You no longer need keys.'),
    ],
    s: txt('Alle Ausleihen verweisen auf dieselbe Stelle.', 'All loans point to the same place.'),
  },
  {
    q: txt('Was passt am besten in zwei getrennte Tabellen?', 'What fits best into two separate tables?'),
    o: [
      txt('Personen und ihre Ausleihen', 'people and their loans'),
      txt('Titel und Seitenzahl eines Buchs', 'title and number of pages of a book'),
      txt('Vorname und Nachname', 'first name and last name'),
      txt('gerade und ungerade Nummern', 'even and odd numbers'),
    ],
    s: txt('Eine Person kann viele Bücher ausleihen. Zusammen in einer Tabelle stünden ihre Daten mehrfach da.', 'One person can borrow many books. Together in one table, their data would be stored several times.'),
  },
  {
    q: txt('Eine Sicherungskopie enthält dieselben Daten noch einmal. Warum ist das kein Fehler?', 'A backup holds the same data once more. Why is this not a mistake?'),
    o: [
      txt('Sie wird nicht einzeln geändert, sondern als Ganzes erneuert.', 'It is not edited piece by piece but renewed as a whole.'),
      txt('Sie enthält keine Adressen.', 'It holds no addresses.'),
      txt('Computer merken sich nur eine Kopie.', 'Computers remember only one copy.'),
      txt('Sie ist sortiert.', 'It is sorted.'),
    ],
    s: txt('Gefährlich sind doppelte Angaben, die man einzeln pflegen muss.', 'What is risky is double entries that must be kept up to date one by one.'),
  },
];
const STREETS = [txt('Am Bach 3', '3 Brook Rd'), txt('Ringweg 8', '8 Ring Rd'), txt('Parkweg 5', '5 Park Rd'), txt('Waldweg 1', '1 Forest Rd')] as const;
function kindForeign(rand: Rand): Draft {
  // Verschoben, damit die Nummern links und rechts nie zufällig gleich sind
  const turn = between(rand, 1, 3);
  const refs = [0, 1, 2, 3].map((i) => ((i + turn) % 4) + 1);
  const streets = shuffle(STREETS, rand);
  const at = between(rand, 0, 3);
  const k = refs[at]!;
  const table = (l: 'de' | 'en') => [l === 'de' ? ['Ausl.', 'Pers.', '|', 'Nr', 'Adresse'] : ['Loan', 'Person', '|', 'No', 'Address'], ...refs.map((r, i) => [String(i + 1), String(r), '|', String(i + 1), streets[i]![l]])];
  return {
    question: txt(
      `Links stehen Ausleihen mit der Personennummer, rechts die Personen. Welche Adresse gehört zu Ausleihe ${at + 1}?`,
      `On the left are loans with the person’s number, on the right the people. Which address belongs to loan ${at + 1}?`,
    ),
    figure: figure(table('de'), table('en')),
    ...choice([streets[k - 1]!, ...streets.filter((_, i) => i !== k - 1)], rand),
    solution: txt(`Ausleihe ${at + 1} verweist auf Person ${k}. Dort steht: ${streets[k - 1]!.de}.`, `Loan ${at + 1} points to person ${k}. It says: ${streets[k - 1]!.en}.`),
  };
}

const MAKERS: readonly Maker[] = [fact(WORDS), kindFilter, kindFirst, fact(DATA_TYPES), fact(KEYS), kindPlaces, kindLogic, kindAsText, kindCombo, kindTwoKeys, fact(DOUBLES), kindForeign];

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
  const raw = answer.trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
