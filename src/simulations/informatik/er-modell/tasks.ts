/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';
import { CARDS, cardText, foreignKeys, manyA, manyB, MODELS, schemaOf, tightest, type Card, type Column, type Link, type Model } from './erm';
import { PAIRS } from './pairs';
import { readStory, type Role } from './story';
import { say } from './words';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Sheet {
  name: string;
  cols: Column[];
  rows?: string[][];
}
export type Figure =
  | { k: 'symbol'; shape: 'entity' | 'relation' | 'attr' | 'key' }
  | { k: 'er'; model: number; cards: readonly [Card, Card]; from: number; to: number; bare?: boolean }
  | { k: 'tables'; list: Sheet[] }
  | { k: 'links'; left: readonly string[]; right: readonly string[]; links: readonly Link[]; a: string; b: string };
export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  figure: Figure | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;
/** Text mit eingesetzten Namen je Sprache. */
const mix = (de: (c: (s: string) => string) => string, en: (c: (s: string) => string) => string): Txt => {
  const of = (lang: Lang) => (s: string) => say(s, lang);
  return txt(de(of('de')), en(of('en')));
};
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
const col = (name: string, pk = false, ref?: string): Column => ({ name, pk, ref });

/* ---------------- Grundniveau ---------------- */
const ROLE_TEXT: Record<Role, Txt> = {
  e: txt('ein Entitätstyp', 'an entity type'),
  a: txt('ein Attribut', 'an attribute'),
  r: txt('eine Beziehung', 'a relationship'),
  w: txt('ein einzelner Wert', 'a single value'),
};
function kindSymbol(rand: Rand, round: number): Draft {
  const shapes = ['key', 'entity', 'relation', 'attr'] as const;
  const shape = shapes[round % 4]!;
  const mean = {
    entity: ROLE_TEXT.e,
    relation: ROLE_TEXT.r,
    attr: txt('ein Attribut, aber kein Schlüssel', 'an attribute, but not a key'),
    key: txt('ein Schlüsselattribut', 'a key attribute'),
  };
  const why = {
    entity: txt('Ein Rechteck steht für einen Entitätstyp, also für viele gleichartige Dinge.', 'A rectangle stands for an entity type, that is, for many things of the same kind.'),
    relation: txt('Eine Raute steht für eine Beziehung. Darin steht meist ein Verb.', 'A diamond stands for a relationship. It usually contains a verb.'),
    attr: txt('Eine Ellipse steht für ein Attribut. Wäre es der Schlüssel, wäre der Name unterstrichen.', 'An ellipse stands for an attribute. If it were the key, the name would be underlined.'),
    key: txt('Eine Ellipse ist ein Attribut. Der Unterstrich sagt: Das ist der Schlüssel.', 'An ellipse is an attribute. The underline says: this is the key.'),
  };
  return {
    figure: { k: 'symbol', shape },
    question: txt('Was bedeutet dieses Zeichen im ER-Diagramm?', 'What does this symbol mean in an ER diagram?'),
    ...choice([mean[shape], ...shapes.filter((s) => s !== shape).map((s) => mean[s])], rand),
    solution: why[shape],
  };
}
const cardIn = (a: string, b: string, c: Card): Txt =>
  mix(
    (s) => `${s(a)} : ${s(b)} = ${cardText(c)}`,
    (s) => `${s(a)} : ${s(b)} = ${cardText(c)}`,
  );
/** Begründung einer Kardinalität in Worten. */
function whyCard(a: string, b: string, c: Card): Txt {
  const side = (many: boolean) => (many ? 'viele Partner' : 'höchstens ein Partner');
  const sideEn = (many: boolean) => (many ? 'many partners' : 'at most one partner');
  const de = (s: (x: string) => string) => `Von ${s(a)} aus: ${side(manyB(c))}. Von ${s(b)} aus: ${side(manyA(c))}. Also ${cardText(c)}.`;
  const en = (s: (x: string) => string) => `Seen from ${s(a)}: ${sideEn(manyB(c))}. Seen from ${s(b)}: ${sideEn(manyA(c))}. So ${cardText(c)}.`;
  return mix(de, en);
}
function kindRule(rand: Rand, round: number): Draft {
  const p = PAIRS[round % PAIRS.length]!;
  return {
    question: txt(`${p.rule.de} Welche Kardinalität passt?`, `${p.rule.en} Which cardinality fits?`),
    ...choice(
      [p.card, ...CARDS.filter((c) => c !== p.card)].map((c) => cardIn(p.a, p.b, c)),
      rand,
    ),
    solution: whyCard(p.a, p.b, p.card),
  };
}
function kindRole(rand: Rand, round: number): Draft {
  const m = MODELS[round % MODELS.length]!;
  const role = pick(['e', 'a', 'r', 'w', 'w'] as const, rand);
  const [de, en] = (['de', 'en'] as const).map((l) => readStory(m.key, l)) as [ReturnType<typeof readStory>, ReturnType<typeof readStory>];
  const i = pick(
    de.marks.map((k, n) => (k.role === role ? n : -1)).filter((n) => n >= 0),
    rand,
  );
  // Satz mit dem gesuchten Wort
  const sentence = (s: ReturnType<typeof readStory>) => {
    const at = s.pieces.findIndex((p) => p.mark === i);
    const before = s.pieces
      .slice(0, at)
      .map((p) => p.text)
      .join('');
    const all = s.pieces.map((p) => p.text).join('');
    const from = Math.max(before.lastIndexOf('. '), before.lastIndexOf('; ')) + 1;
    const end = all.indexOf('.', before.length + 1);
    return all.slice(from, end + 1).trim();
  };
  const why: Record<Role, Txt> = {
    e: txt('Davon gibt es viele Exemplare mit denselben Eigenschaften: ein Entitätstyp.', 'There are many of these with the same properties: an entity type.'),
    a: txt('Das ist eine Eigenschaft, die für jedes Exemplar einen Wert hat: ein Attribut.', 'This is a property that has a value for each of them: an attribute.'),
    r: txt('Das Verb verbindet zwei Entitätstypen: eine Beziehung.', 'The verb connects two entity types: a relationship.'),
    w: txt('Das ist ein Eintrag in einer Zeile, kein Bauteil des Modells.', 'This is an entry in one row, not a part of the model.'),
  };
  return {
    question: txt(`„${sentence(de)}“ Was ist hier „${de.marks[i]!.word}“?`, `“${sentence(en)}” What is “${en.marks[i]!.word}” here?`),
    ...choice([ROLE_TEXT[role], ...(['e', 'a', 'r', 'w'] as const).filter((r) => r !== role).map((r) => ROLE_TEXT[r])], rand),
    solution: why[role],
  };
}
const randomCards = (rand: Rand): [Card, Card] => [pick(CARDS, rand), pick(CARDS, rand)];
function kindTables(rand: Rand, round: number): Draft {
  const i = round % MODELS.length;
  const cards = randomCards(rand);
  const own = cards.filter((c) => c === 'nm').length;
  return {
    figure: { k: 'er', model: i, cards, from: 0, to: 2 },
    question: txt('Nimm die Kardinalitäten so, wie sie im Diagramm stehen. Wie viele Tabellen entstehen nach den üblichen Regeln?', 'Take the cardinalities as they are in the diagram. How many tables result with the usual rules?'),
    answer: 3 + own,
    solution: txt(
      `3 Entitätstypen ergeben 3 Tabellen. ${own ? `Dazu ${own === 1 ? 'kommt eine Tabelle' : 'kommen zwei Tabellen'} für n : m. Zusammen ${3 + own}.` : 'Eine Beziehung mit einer 1 braucht keine eigene Tabelle.'}`,
      `3 entity types give 3 tables. ${own ? `${own === 1 ? 'One more table is' : 'Two more tables are'} needed for n : m. That makes ${3 + own}.` : 'A relationship with a 1 needs no table of its own.'}`,
    ),
  };
}
function kindHome(rand: Rand, round: number): Draft {
  const i = round % MODELS.length;
  const m = MODELS[i]!;
  const k = pick([0, 1] as const, rand);
  const c = pick(['1n', 'n1'] as const, rand);
  const cards: [Card, Card] = k ? ['11', c] : [c, '11'];
  const [a, b] = [m.entities[k]!, m.entities[k + 1]!];
  const [home, other] = c === '1n' ? [b, a] : [a, b];
  const into = (s: string) =>
    mix(
      (x) => `in die Tabelle ${x(s)}`,
      (x) => `in the table ${x(s)}`,
    );
  return {
    figure: { k: 'er', model: i, cards, from: k, to: k + 1 },
    question: txt('Nimm die Kardinalität so, wie sie im Diagramm steht. Wohin kommt der Fremdschlüssel für diese Beziehung?', 'Take the cardinality as it is in the diagram. Where does the foreign key for this relationship go?'),
    ...choice([into(home.name), into(other.name), txt('in beide Tabellen', 'in both tables'), txt('in eine zusätzliche Tabelle', 'in an additional table')], rand),
    solution: mix(
      (x) => `Jede Zeile in ${x(home.name)} hat höchstens einen Partner in ${x(other.name)}. Dort reicht eine Spalte ${x(other.key)}. Umgekehrt stünden mehrere Werte in einem Feld.`,
      (x) => `Every row in ${x(home.name)} has at most one partner in ${x(other.name)}. One column ${x(other.key)} is enough there. The other way round one cell would hold several values.`,
    ),
  };
}
const KEYS: readonly { q: Txt; o: readonly Txt[]; s: Txt }[] = [
  {
    q: txt('In einer Tabelle stehen alle Kinder einer Schule. Welche Spalte eignet sich als Primärschlüssel?', 'A table contains all pupils of a school. Which column is suitable as the primary key?'),
    o: [txt('eine eigene Nummer kind_id', 'a separate number pupil_id'), txt('der Vorname', 'the first name'), txt('das Geburtsdatum', 'the date of birth'), txt('die Klasse', 'the class')],
    s: txt('Der Schlüssel muss jede Zeile eindeutig bestimmen. Namen und Geburtsdaten können doppelt vorkommen.', 'The key must identify every row uniquely. Names and dates of birth can occur twice.'),
  },
  {
    q: txt('Was gilt für die Werte in einer Primärschlüssel-Spalte?', 'What is true of the values in a primary key column?'),
    o: [
      txt('Jeder Wert kommt nur einmal vor.', 'Every value occurs only once.'),
      txt('Alle Werte sind gleich.', 'All values are the same.'),
      txt('Die Werte müssen lückenlos sein.', 'The values must have no gaps.'),
      txt('Einzelne Felder dürfen leer bleiben.', 'Some cells may stay empty.'),
    ],
    s: txt('Nur so findet man genau eine Zeile. Lücken stören nicht, leere Felder sind verboten.', 'Only then do you find exactly one row. Gaps do not matter, empty cells are not allowed.'),
  },
  {
    q: txt('Was speichert ein Fremdschlüssel?', 'What does a foreign key store?'),
    o: [
      txt('den Schlüsselwert einer Zeile in einer anderen Tabelle', 'the key value of a row in another table'),
      txt('eine Kopie der ganzen anderen Zeile', 'a copy of the whole other row'),
      txt('das Passwort der Datenbank', 'the password of the database'),
      txt('die Zahl aller Zeilen', 'the number of all rows'),
    ],
    s: txt('Ein kurzer Wert reicht: Mit ihm findet man die passende Zeile in der anderen Tabelle.', 'One short value is enough: with it you find the matching row in the other table.'),
  },
  {
    q: txt('Darf derselbe Wert in einer Fremdschlüssel-Spalte mehrmals vorkommen?', 'May the same value occur several times in a foreign key column?'),
    o: [
      txt('Ja, viele Kinder haben dieselbe klasse_id.', 'Yes, many pupils have the same class_id.'),
      txt('Nein, jeder Schlüssel ist einmalig.', 'No, every key is unique.'),
      txt('Nur wenn die Namen gleich sind.', 'Only if the names are the same.'),
      txt('Nur in einer leeren Tabelle.', 'Only in an empty table.'),
    ],
    s: txt('Eindeutig muss nur der Primärschlüssel sein. Bei 1 : n wiederholt sich der Fremdschlüssel sogar meistens.', 'Only the primary key has to be unique. With 1 : n the foreign key usually repeats.'),
  },
  {
    q: txt('Was ist der Unterschied zwischen Entität und Entitätstyp?', 'What is the difference between an entity and an entity type?'),
    o: [
      txt('Der Typ beschreibt alle, die Entität ist ein einzelnes Exemplar.', 'The type describes all of them, the entity is one single thing.'),
      txt('Es gibt keinen.', 'There is none.'),
      txt('Die Entität ist die Tabelle, der Typ eine Zeile.', 'The entity is the table, the type is a row.'),
      txt('Der Typ ist immer eine Zahl.', 'The type is always a number.'),
    ],
    s: txt('Kind ist ein Entitätstyp und wird zur Tabelle. Ada ist eine Entität und wird zu einer Zeile.', 'Pupil is an entity type and becomes a table. Ada is an entity and becomes a row.'),
  },
];
function kindKey(rand: Rand, round: number): Draft {
  const f = KEYS[round % KEYS.length]!;
  return { question: f.q, ...choice(f.o, rand), solution: f.s };
}

/* ---------------- Erhöhtes Niveau ---------------- */
/** Modelle mit n : m als zweite Beziehung. */
const MANY = MODELS.map((m, i) => ({ m, i })).filter(({ m }) => m.relations[1].card === 'nm');
function kindJunction(rand: Rand, round: number): Draft {
  const { m, i } = MANY[round % MANY.length]!;
  const [a, b] = [m.entities[1]!, m.entities[2]!];
  const rel = m.relations[1]!;
  return {
    figure: { k: 'er', model: i, cards: ['1n', 'nm'], from: 1, to: 2 },
    question: mix(
      (x) => `Aus der Beziehung wird die Tabelle ${x(rel.table)}. Was ist ihr Primärschlüssel, wenn jedes Paar nur einmal vorkommt?`,
      (x) => `The relationship becomes the table ${x(rel.table)}. What is its primary key if every pair occurs only once?`,
    ),
    ...choice(
      [
        mix(
          (x) => `${x(a.key)} und ${x(b.key)} zusammen`,
          (x) => `${x(a.key)} and ${x(b.key)} together`,
        ),
        mix(
          (x) => `nur ${x(a.key)}`,
          (x) => `only ${x(a.key)}`,
        ),
        mix(
          (x) => `nur ${x(b.key)}`,
          (x) => `only ${x(b.key)}`,
        ),
        mix(
          (x) => x(rel.attrs[0]!),
          (x) => x(rel.attrs[0]!),
        ),
      ],
      rand,
    ),
    solution: mix(
      (x) => `Jeder einzelne Wert kommt mehrmals vor, das Paar aber nur einmal. ${x(rel.attrs[0]!)} ist eine Eigenschaft der Beziehung.`,
      (x) => `Each single value occurs several times, but the pair only once. ${x(rel.attrs[0]!)} is a property of the relationship.`,
    ),
  };
}
function kindForeign(rand: Rand, round: number): Draft {
  const i = (round + 1) % MODELS.length;
  const cards = randomCards(rand);
  const n = foreignKeys(schemaOf(MODELS[i]!, cards));
  const each = cards.map((c) => (c === 'nm' ? 2 : 1));
  return {
    figure: { k: 'er', model: i, cards, from: 0, to: 2 },
    question: txt(
      'Nimm die Kardinalitäten so, wie sie im Diagramm stehen. Wie viele Fremdschlüssel-Spalten hat das ganze Schema?',
      'Take the cardinalities as they are in the diagram. How many foreign key columns does the whole schema have?',
    ),
    answer: n,
    solution: txt(
      `Eine Beziehung n : m braucht zwei Fremdschlüssel in der eigenen Tabelle, jede andere einen: ${each.join(' + ')} = ${n}.`,
      `An n : m relationship needs two foreign keys in its own table, any other needs one: ${each.join(' + ')} = ${n}.`,
    ),
  };
}
const FAULTS: readonly { list: Sheet[]; q: Txt; o: readonly Txt[]; s: Txt }[] = [
  {
    list: [
      {
        name: 'Kind',
        cols: [col('kind_id', true), col('name'), col('kurse')],
        rows: [
          ['1', 'Ada', '1, 2'],
          ['2', 'Ben', '2, 3'],
        ],
      },
      {
        name: 'Kurs',
        cols: [col('kurs_id', true), col('titel')],
        rows: [
          ['1', 'Robotik'],
          ['2', 'Chor'],
          ['3', 'Schach'],
        ],
      },
    ],
    q: txt('Kind und Kurs stehen im Verhältnis n : m. Was ist hier schlecht gelöst?', 'Pupil and course are related n : m. What is badly solved here?'),
    o: [
      txt('In einem Feld stehen mehrere Werte. Es fehlt eine eigene Tabelle.', 'One cell contains several values. A separate table is missing.'),
      txt('Die Namen müssen unterstrichen sein.', 'The names must be underlined.'),
      txt('In Kurs fehlt eine Spalte kind_id.', 'A column pupil_id is missing in Course.'),
      txt('Die Tabellen haben verschieden viele Zeilen.', 'The tables have different numbers of rows.'),
    ],
    s: txt('Für n : m braucht es eine Tabelle Belegung mit kind_id und kurs_id: eine Zeile je Paar.', 'For n : m you need a table Enrolment with pupil_id and course_id: one row for each pair.'),
  },
  {
    list: [
      {
        name: 'Klasse',
        cols: [col('klasse_id', true), col('name'), col('kind_id', false, 'Kind')],
        rows: [
          ['1', '7a', '1'],
          ['1', '7a', '2'],
          ['2', '7b', '3'],
        ],
      },
    ],
    q: txt('Eine Klasse hat viele Kinder. Was ist hier falsch?', 'A class has many pupils. What is wrong here?'),
    o: [
      txt('Der Fremdschlüssel gehört in die Tabelle Kind.', 'The foreign key belongs in the table Pupil.'),
      txt('Es fehlt eine Zeile für 7c.', 'A row for 7c is missing.'),
      txt('klasse_id müsste ein Text sein.', 'class_id should be text.'),
      txt('Es fehlt die Spalte raum.', 'The column room is missing.'),
    ],
    s: txt(
      'So steht 7a doppelt da, und klasse_id ist kein Schlüssel mehr. Bei 1 : n steht der Fremdschlüssel auf der Seite mit dem n.',
      'Here 7a appears twice, and class_id is no longer a key. With 1 : n the foreign key is on the side with the n.',
    ),
  },
  {
    list: [
      {
        name: 'Belegung',
        cols: [col('kind_id', true, 'Kind'), col('kurs_id', false, 'Kurs'), col('note')],
        rows: [
          ['1', '1', '2'],
          ['1', '2', '1'],
          ['2', '2', '3'],
        ],
      },
    ],
    q: txt('Nur kind_id ist als Primärschlüssel markiert. Warum geht das nicht?', 'Only pupil_id is marked as the primary key. Why does this not work?'),
    o: [
      txt('Der Wert 1 kommt zweimal vor.', 'The value 1 occurs twice.'),
      txt('Ein Schlüssel darf keine Zahl sein.', 'A key must not be a number.'),
      txt('Die Note muss der Schlüssel sein.', 'The mark must be the key.'),
      txt('Die Tabelle hat zu wenige Zeilen.', 'The table has too few rows.'),
    ],
    s: txt('Ada (1) belegt zwei Kurse. Erst kind_id und kurs_id zusammen sind eindeutig.', 'Ada (1) takes two courses. Only pupil_id and course_id together are unique.'),
  },
  {
    list: [
      {
        name: 'Tier',
        cols: [col('tier_id', true), col('name'), col('gehege_id', false, 'Gehege')],
        rows: [
          ['1', 'Momo', '1'],
          ['2', 'Pia', '4'],
        ],
      },
      {
        name: 'Gehege',
        cols: [col('gehege_id', true), col('name')],
        rows: [
          ['1', 'Teich'],
          ['2', 'Felsen'],
        ],
      },
    ],
    q: txt('Welcher Eintrag passt nicht zu den Tabellen?', 'Which entry does not fit the tables?'),
    o: [txt('gehege_id 4 bei Pia', 'enclosure_id 4 for Pia'), txt('gehege_id 1 bei Momo', 'enclosure_id 1 for Momo'), txt('tier_id 2 bei Pia', 'animal_id 2 for Pia'), txt('gehege_id 2 bei Felsen', 'enclosure_id 2 for Rocks')],
    s: txt('Ein Gehege mit der Nummer 4 gibt es nicht. Ein Fremdschlüssel muss auf eine vorhandene Zeile zeigen.', 'There is no enclosure number 4. A foreign key must point to an existing row.'),
  },
];
function kindFault(rand: Rand, round: number): Draft {
  const f = FAULTS[round % FAULTS.length]!;
  return { figure: { k: 'tables', list: f.list }, question: f.q, ...choice(f.o, rand), solution: f.s };
}
/** Zufällige Paare, bei denen jede Zeile links und rechts vorkommt. */
export function randomLinks(rand: Rand, a: number, b: number, count: number): Link[] {
  const all: Link[] = Array.from({ length: a * b }, (_, i) => [Math.floor(i / b), i % b]);
  for (let guard = 0; guard < 200; guard++) {
    const some = shuffle(all, rand).slice(0, count);
    if (new Set(some.map((l) => l[0])).size === a) return some.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  }
  return all.filter((_, i) => i % (b + 1) === 0);
}
function kindRead(rand: Rand, round: number): Draft {
  const { m } = MANY[(round + 1) % MANY.length]!;
  const [a, b] = [m.entities[1]!, m.entities[2]!];
  const rel = m.relations[1]!;
  const links = randomLinks(rand, 3, 3, 5);
  const side = pick([0, 1] as const, rand);
  // Nur nach Zeilen fragen, die wirklich Partner haben
  const who = pick(
    [0, 1, 2].filter((i) => links.some((l) => l[side] === i)),
    rand,
  );
  const [asked, other] = side ? [b, a] : [a, b];
  const n = links.filter((l) => l[side] === who).length;
  const sheet = (e: Model['entities'][number]): Sheet => ({ name: e.name, cols: [col(e.key, true), col(e.attrs[0]!)], rows: e.data.map((d, i) => [String(i + 1), d[0]!]) });
  return {
    figure: { k: 'tables', list: [sheet(asked), { name: rel.table, cols: [col(a.key, true, a.name), col(b.key, true, b.name)], rows: links.map(([p, q]) => [String(p + 1), String(q + 1)]) }] },
    question: mix(
      (x) => `Wie viele Einträge aus ${x(other.name)} sind mit „${x(asked.data[who]![0]!)}“ verbunden?`,
      (x) => `How many entries of ${x(other.name)} are linked to “${x(asked.data[who]![0]!)}”?`,
    ),
    answer: n,
    solution: mix(
      (x) => `„${x(asked.data[who]![0]!)}“ hat ${x(asked.key)} ${who + 1}. In ${x(rel.table)} steht dieser Wert in der Spalte ${x(asked.key)} ${n === 1 ? 'einmal' : `${n}-mal`}.`,
      (x) => `“${x(asked.data[who]![0]!)}” has ${x(asked.key)} ${who + 1}. In ${x(rel.table)} this value appears ${n === 1 ? 'once' : `${n} times`} in the column ${x(asked.key)}.`,
    ),
  };
}
function kindTight(rand: Rand, round: number): Draft {
  const p = PAIRS[(round * 5 + 1) % PAIRS.length]!;
  const want = CARDS[(round + 1) % 4]!;
  const [a, b] = [Math.min(3, p.left.length), 3];
  let links: Link[] = [];
  for (let guard = 0; guard < 300; guard++) {
    links = shuffle(
      Array.from({ length: a * b }, (_, i): Link => [Math.floor(i / b), i % b]),
      rand,
    ).slice(0, want === '11' ? 2 : 3);
    if (tightest(links) === want) break;
  }
  return {
    figure: { k: 'links', left: p.left.slice(0, a), right: p.right.slice(0, b), links, a: p.a, b: p.b },
    question: txt('Welche Kardinalität ist die engste, die zu diesen Daten passt?', 'Which cardinality is the tightest one that fits these data?'),
    ...choice(
      [want, ...CARDS.filter((c) => c !== want)].map((c) => cardIn(p.a, p.b, c)),
      rand,
    ),
    solution: mix(
      (x) =>
        `Links ${manyB(want) ? 'hat jemand' : 'hat niemand'} mehrere Partner, rechts ${manyA(want) ? 'auch jemand' : 'niemand'}: ${cardText(want)}. Ob ${x(p.a)} und ${x(p.b)} immer so zusammengehören, sagt erst die Regel.`.replace(
          'niemand mehrere Partner, rechts auch jemand',
          'niemand mehrere Partner, rechts aber schon',
        ).replace('niemand mehrere Partner, rechts niemand', 'niemand mehrere Partner, rechts auch niemand'),
      (x) =>
        `On the left ${manyB(want) ? 'someone has' : 'no one has'} several partners, on the right ${manyA(want) ? 'someone does' : 'no one does'}: ${cardText(want)}. Whether ${x(p.a)} and ${x(p.b)} always belong together like this is decided by the rule.`,
    ),
  };
}
const CHANGES: readonly { q: Txt; o: readonly Txt[]; s: Txt }[] = [
  {
    q: txt(
      'Bisher gehörte jedes Tier zu genau einem Gehege. Jetzt darf ein Tier zu mehreren gehören. Was ändert sich im Schema?',
      'So far every animal belonged to exactly one enclosure. Now an animal may belong to several. What changes in the schema?',
    ),
    o: [
      txt('Eine neue Tabelle mit tier_id und gehege_id ersetzt den Fremdschlüssel.', 'A new table with animal_id and enclosure_id replaces the foreign key.'),
      txt('In Tier kommen Spalten gehege_id2 und gehege_id3 dazu.', 'Columns enclosure_id2 and enclosure_id3 are added to Animal.'),
      txt('Der Primärschlüssel von Tier fällt weg.', 'The primary key of Animal is dropped.'),
      txt('Es ändert sich nichts.', 'Nothing changes.'),
    ],
    s: txt('Aus 1 : n wird n : m. Mit Spalten auf Vorrat wäre bei drei Gehegen Schluss.', '1 : n becomes n : m. With spare columns you would be stuck at three enclosures.'),
  },
  {
    q: txt('Zu jeder Belegung soll zusätzlich das Datum gespeichert werden. Wohin gehört es?', 'The date should also be stored for every enrolment. Where does it belong?'),
    o: [
      txt('in die Tabelle Belegung', 'in the table Enrolment'),
      txt('in die Tabelle Kind', 'in the table Pupil'),
      txt('in die Tabelle Kurs', 'in the table Course'),
      txt('in eine Tabelle Datum mit einer Zeile', 'in a table Date with one row'),
    ],
    s: txt('Das Datum hängt vom Kind und vom Kurs ab. Es ist ein Attribut der Beziehung.', 'The date depends on the pupil and on the course. It is an attribute of the relationship.'),
  },
  {
    q: txt(
      'Eine Person soll dasselbe Buch zweimal ausleihen können. Reicht buch_id und leser_id als Schlüssel der Tabelle Ausleihe?',
      'A person should be able to borrow the same book twice. Are book_id and reader_id enough as the key of the table Loan?',
    ),
    o: [
      txt('Nein, zum Schlüssel gehört zum Beispiel noch das Datum.', 'No, the key also needs, for example, the date.'),
      txt('Ja, das Paar ist immer eindeutig.', 'Yes, the pair is always unique.'),
      txt('Ja, wenn die Tabelle sortiert ist.', 'Yes, if the table is sorted.'),
      txt('Nein, leser_id allein reicht schon.', 'No, reader_id alone is enough.'),
    ],
    s: txt('Dasselbe Paar käme zweimal vor. Datum oder eine eigene Nummer machen die Zeile wieder eindeutig.', 'The same pair would occur twice. The date or a separate number makes the row unique again.'),
  },
];
function kindChange(rand: Rand, round: number): Draft {
  const f = CHANGES[round % CHANGES.length]!;
  return { question: f.q, ...choice(f.o, rand), solution: f.s };
}

const MAKERS: readonly Maker[] = [kindSymbol, kindRule, kindRole, kindTables, kindHome, kindKey, kindJunction, kindForeign, kindFault, kindRead, kindTight, kindChange];
/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 6791 + 29);
  return { n, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, ...MAKERS[kind - 1]!(rand, round) };
}
/** Ganze Zahl; Tausender nur in Dreiergruppen (Leerzeichen, DE Punkt, EN Komma). */
const WHOLE = { de: /^(\d+|[1-9]\d{0,2}([.\s]\d{3})+)$/, en: /^(\d+|[1-9]\d{0,2}([,\s]\d{3})+)$/ };
export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Prüft die Eingabe: Nummer der Antwort oder eine ganze Zahl. */
export function checkTask(task: Task, raw: string, lang: Lang = 'de'): Verdict {
  const t = raw.trim();
  const s = WHOLE[lang].test(t) ? t.replace(/\D/g, '') : '';
  if (!/^\d{1,8}$/.test(s)) return 'invalid';
  const k = Number(s);
  if (!task.options) return k === task.answer ? 'ok' : 'wrong';
  if (k < 1 || k > task.options.length) return 'invalid';
  return k - 1 === task.answer ? 'ok' : 'wrong';
}
