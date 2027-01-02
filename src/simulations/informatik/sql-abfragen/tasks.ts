/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Fälle und Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung rechnet der SQL-Baustein aus. Bei drei Arten
 * schreibt man die Abfrage selbst, verglichen wird das Ergebnis.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { runSql, sameResult, type SqlError, type SqlValue } from '../../../sim-core/info';
import { DATABASES, localizeSql, txt, type DbId, type Lang, type Txt } from './data';
import { mustRun } from './model';

export const TASK_COUNT = 12;

export interface SqlTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlen und selbst geschriebenem SQL. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  /** Musterabfrage bei selbst geschriebenem SQL. */
  sql: { text: Txt; ordered: boolean } | null;
  solution: Txt;
  db: DbId;
  /** Gezeigte Tabellen (Nummern in der Datenbank). */
  tables: number[];
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

/** Deutsche Abfrage in beiden Sprachen. */
export const both = (sql: string, db: DbId): Txt => txt(sql, localizeSql(sql, db, 'en'));
const rowsOf = (sql: string, db: DbId): (readonly SqlValue[])[] => mustRun(sql, DATABASES[db].de).result.rows.map((r) => r.values);
const count = (sql: string, db: DbId) => rowsOf(sql, db).length;

interface Fact {
  q: Txt;
  right: Txt;
  wrong: [Txt, Txt];
  why: Txt;
  db: DbId;
  tables: number[];
}
const fact = (q: Txt, right: Txt, wrong: [Txt, Txt], why: Txt, db: DbId = 'bib', tables: number[] = [0]): Fact => ({ q, right, wrong, why, db, tables });

const TERMS: Fact[] = [
  fact(
    txt('Wie heißt eine Zeile in einer Datenbanktabelle?', 'What is a row in a database table called?'),
    txt('Datensatz', 'Record'),
    [txt('Attribut', 'Attribute'), txt('Primärschlüssel', 'Primary key')],
    txt('Eine Zeile ist ein Datensatz, zum Beispiel ein Buch. Die Spalten heißen Attribute.', 'A row is a record, for example one book. The columns are called attributes.'),
  ),
  fact(
    txt('Warum ist „id“ der Primärschlüssel und nicht „art“?', 'Why is “id” the primary key and not “genre”?'),
    txt('Der Wert ist in jeder Zeile anders.', 'Its value is different in every row.'),
    [txt('Die Spalte steht ganz links.', 'The column is on the far left.'), txt('In der Spalte stehen Zahlen.', 'The column contains numbers.')],
    txt('Ein Primärschlüssel ist in jeder Zeile anders. Werte von „art“ und „jahr“ kommen mehrfach vor.', 'A primary key is different in every row. Values of “genre” and “year” repeat.'),
  ),
  fact(
    txt('Was ist „gehege_id“ in der Tabelle „tier“?', 'What is “enclosure_id” in the table “animal”?'),
    txt('Ein Fremdschlüssel: Er verweist auf ein Gehege.', 'A foreign key: it points to an enclosure.'),
    [txt('Der Primärschlüssel der Tiere', 'The primary key of the animals'), txt('Die Zahl der Gehege', 'The number of enclosures')],
    txt('Die Zahl steht auch in „gehege“ in der Spalte „id“. So findet man zu einem Tier sein Gehege.', 'The number also appears in “enclosure” in the column “id”. This is how you find the enclosure of an animal.'),
    'zoo',
    [0, 1],
  ),
  fact(
    txt('Lotte hat bei „gehege_id“ den Wert NULL. Was heißt das?', 'Lotte has the value NULL in “enclosure_id”. What does it mean?'),
    txt('Es ist kein Wert eingetragen.', 'No value is entered.'),
    [txt('Lotte wohnt in Gehege 0.', 'Lotte lives in enclosure 0.'), txt('Die Tabelle hat einen Fehler.', 'The table has an error.')],
    txt('NULL ist keine Zahl. Es heißt: Hier steht nichts, oder man weiß es nicht.', 'NULL is not a number. It means: nothing is entered here, or it is unknown.'),
    'zoo',
    [0],
  ),
];

const WORDS: Fact[] = [
  fact(
    txt('Welcher Teil einer Abfrage wählt die Zeilen aus?', 'Which part of a query chooses the rows?'),
    txt('WHERE', 'WHERE'),
    [txt('SELECT', 'SELECT'), txt('FROM', 'FROM')],
    txt('WHERE prüft jede Zeile. SELECT wählt die Spalten, FROM die Tabelle.', 'WHERE checks each row. SELECT chooses the columns, FROM the table.'),
  ),
  fact(
    txt('Jede Art soll im Ergebnis nur einmal stehen. Was hilft?', 'Each genre should appear only once in the result. What helps?'),
    txt('SELECT DISTINCT', 'SELECT DISTINCT'),
    [txt('ORDER BY', 'ORDER BY'), txt('LIMIT 1', 'LIMIT 1')],
    txt('DISTINCT entfernt doppelte Zeilen. LIMIT 1 zeigt nur die erste Zeile.', 'DISTINCT removes duplicate rows. LIMIT 1 shows only the first row.'),
  ),
  fact(
    txt('Das neueste Buch soll oben stehen. Was gehört ans Ende der Abfrage?', 'The newest book should be on top. What goes at the end of the query?'),
    txt('ORDER BY jahr DESC', 'ORDER BY year DESC'),
    [txt('ORDER BY jahr', 'ORDER BY year'), txt('WHERE jahr DESC', 'WHERE year DESC')],
    txt('DESC heißt absteigend: die größte Zahl zuerst. Ohne DESC steht das älteste Buch oben.', 'DESC means descending: the largest number first. Without DESC the oldest book is on top.'),
  ),
  fact(
    txt('Du führst SELECT titel FROM buch aus. Was passiert mit der Tabelle „buch“?', 'You run SELECT title FROM book. What happens to the table “book”?'),
    txt('Nichts, sie bleibt, wie sie ist.', 'Nothing, it stays as it is.'),
    [txt('Alle anderen Spalten werden gelöscht.', 'All other columns are deleted.'), txt('Sie wird nach dem Titel sortiert.', 'It is sorted by title.')],
    txt('SELECT liest nur. Das Ergebnis ist eine neue Tabelle.', 'SELECT only reads. The result is a new table.'),
  ),
];

/** Bedingungen zum Zählen: Tabelle, Abfrage und die Zeilen, die passen. */
const FILTERS: { db: DbId; table: number; where: string; id: string }[] = [
  { db: 'bib', table: 0, where: "art = 'Sachbuch' AND jahr > 2018", id: 'titel' },
  { db: 'bib', table: 0, where: "seiten < 150 OR art = 'Krimi'", id: 'titel' },
  { db: 'bib', table: 0, where: 'jahr = 2019 OR jahr = 2021', id: 'titel' },
  { db: 'bib', table: 0, where: 'seiten > 200 AND seiten < 420', id: 'titel' },
  { db: 'zoo', table: 0, where: "art = 'Pinguin' AND gewicht < 5", id: 'name' },
  { db: 'zoo', table: 0, where: "art = 'Elefant' OR art = 'Löwe'", id: 'name' },
  { db: 'zoo', table: 0, where: 'gewicht > 100 AND gehege_id = 2', id: 'name' },
  { db: 'bib', table: 2, where: 'tage = 14', id: 'buch_id' },
];

/** Gesuchte Liste, passende Bedingung und zwei falsche. */
const CONDITIONS: { db: DbId; q: Txt; right: string; wrong: [string, string]; why: Txt }[] = [
  {
    db: 'bib',
    q: txt('Du suchst alle Krimis und alle Fantasybücher. Welche Bedingung passt?', 'You want all crime books and all fantasy books. Which condition fits?'),
    right: "art = 'Krimi' OR art = 'Fantasy'",
    wrong: ["art = 'Krimi' AND art = 'Fantasy'", "NOT art = 'Krimi'"],
    why: txt('Kein Buch hat zwei Arten zugleich. Bei AND bleibt deshalb nichts übrig, OR nimmt beide.', 'No book has two genres at once. So AND leaves nothing, OR takes both.'),
  },
  {
    db: 'bib',
    q: txt('Du suchst Krimis mit mehr als 200 Seiten. Welche Bedingung passt?', 'You want crime books with more than 200 pages. Which condition fits?'),
    right: "art = 'Krimi' AND seiten > 200",
    wrong: ["art = 'Krimi' OR seiten > 200", "art = 'Krimi' AND seiten < 200"],
    why: txt('Beides muss stimmen, also AND. Mit OR kämen auch dicke Fantasybücher dazu.', 'Both must be true, so AND. With OR, thick fantasy books would be included too.'),
  },
  {
    db: 'zoo',
    q: txt('Du suchst alle Tiere außer den Pinguinen. Welche Bedingung passt?', 'You want all animals except the penguins. Which condition fits?'),
    right: "art <> 'Pinguin'",
    wrong: ["art = 'Pinguin'", "art = 'Löwe' AND art = 'Elefant'"],
    why: txt('<> heißt „ungleich“. Es bleiben alle Zeilen, in denen etwas anderes steht.', '<> means “not equal”. All rows with a different value remain.'),
  },
  {
    db: 'zoo',
    q: txt('Du suchst Löwen über 150 kg. Welche Bedingung passt?', 'You want lions heavier than 150 kg. Which condition fits?'),
    right: "art = 'Löwe' AND gewicht > 150",
    wrong: ["art = 'Löwe' OR gewicht > 150", 'gewicht > 150'],
    why: txt('Beides muss stimmen. Ohne die Art kämen auch die Elefanten ins Ergebnis.', 'Both must be true. Without the species, the elephants would be in the result too.'),
  },
];

/** Selbst schreiben: Auftrag und Musterabfrage. */
const WRITE: Record<5 | 9 | 12, { db: DbId; tables: number[]; q: Txt; sql: string; ordered?: boolean }[]> = {
  5: [
    { db: 'bib', tables: [0], q: txt('Zeige titel und jahr aller Fantasybücher.', 'Show title and year of all fantasy books.'), sql: "SELECT titel, jahr FROM buch WHERE art = 'Fantasy'" },
    { db: 'bib', tables: [0], q: txt('Zeige den titel aller Bücher mit weniger als 150 Seiten.', 'Show the title of all books with fewer than 150 pages.'), sql: 'SELECT titel FROM buch WHERE seiten < 150' },
    { db: 'zoo', tables: [0], q: txt('Zeige name und gewicht aller Löwen.', 'Show name and weight of all lions.'), sql: "SELECT name, gewicht FROM tier WHERE art = 'Löwe'" },
    { db: 'zoo', tables: [1], q: txt('Zeige den name aller Gehege mit einer Fläche über 700.', 'Show the name of all enclosures with an area above 700.'), sql: 'SELECT name FROM gehege WHERE flaeche > 700' },
    { db: 'bib', tables: [1], q: txt('Zeige den name aller Leser aus der Klasse 7a.', 'Show the name of all readers from class 7a.'), sql: "SELECT name FROM leser WHERE klasse = '7a'" },
  ],
  9: [
    {
      db: 'bib',
      tables: [0],
      q: txt('Zeige titel und seiten der drei dünnsten Bücher, das dünnste zuerst.', 'Show title and pages of the three thinnest books, the thinnest first.'),
      sql: 'SELECT titel, seiten FROM buch ORDER BY seiten LIMIT 3',
      ordered: true,
    },
    {
      db: 'zoo',
      tables: [0],
      q: txt('Zeige name und gewicht der zwei schwersten Tiere, das schwerste zuerst.', 'Show name and weight of the two heaviest animals, the heaviest first.'),
      sql: 'SELECT name, gewicht FROM tier ORDER BY gewicht DESC LIMIT 2',
      ordered: true,
    },
    {
      db: 'bib',
      tables: [0],
      q: txt('Zeige titel und jahr aller Krimis, der neueste zuerst.', 'Show title and year of all crime books, the newest first.'),
      sql: "SELECT titel, jahr FROM buch WHERE art = 'Krimi' ORDER BY jahr DESC",
      ordered: true,
    },
    { db: 'zoo', tables: [1], q: txt('Zeige den name aller Gehege, das größte zuerst.', 'Show the name of all enclosures, the largest first.'), sql: 'SELECT name FROM gehege ORDER BY flaeche DESC', ordered: true },
  ],
  12: [
    { db: 'zoo', tables: [0], q: txt('Zeige jede art und die Anzahl ihrer Tiere.', 'Show each species and the number of its animals.'), sql: 'SELECT art, COUNT(*) FROM tier GROUP BY art' },
    { db: 'bib', tables: [0], q: txt('Zeige jede art und die größte Seitenzahl.', 'Show each genre and the largest number of pages.'), sql: 'SELECT art, MAX(seiten) FROM buch GROUP BY art' },
    { db: 'bib', tables: [2, 1], q: txt('Zeige name und tage zu jeder Ausleihe.', 'Show name and days for each loan.'), sql: 'SELECT name, tage FROM leihe JOIN leser ON leser_id = leser.id' },
    {
      db: 'zoo',
      tables: [0, 1],
      q: txt('Zeige zu jedem Tier mit Gehege: tier.name und flaeche.', 'Show for every animal with an enclosure: animal.name and area.'),
      sql: 'SELECT tier.name, flaeche FROM tier JOIN gehege ON gehege_id = gehege.id',
    },
  ],
};

const JOIN_FACTS: Fact[] = [
  fact(
    txt('tier wird über gehege_id = gehege.id mit gehege verbunden. Welches Gehege fehlt im Ergebnis?', 'animal is joined with enclosure using enclosure_id = enclosure.id. Which enclosure is missing in the result?'),
    txt('Teich', 'Pond'),
    [txt('Eisbecken', 'Ice Pool'), txt('Sandhügel', 'Sand Hill')],
    txt('Im Teich wohnt kein Tier. Ohne Partner gibt es keine Zeile im Ergebnis.', 'No animal lives in the pond. Without a partner there is no row in the result.'),
    'zoo',
    [0, 1],
  ),
  fact(
    txt('tier wird über gehege_id = gehege.id mit gehege verbunden. Welches Tier fehlt im Ergebnis?', 'animal is joined with enclosure using enclosure_id = enclosure.id. Which animal is missing in the result?'),
    txt('Lotte', 'Lotte'),
    [txt('Momo', 'Momo'), txt('Kito', 'Kito')],
    txt('Bei Lotte steht NULL. NULL ist mit nichts gleich, also passt keine Zeile.', 'Lotte has NULL. NULL equals nothing, so no row fits.'),
    'zoo',
    [0, 1],
  ),
  fact(
    txt('leihe wird über leser_id = leser.id mit leser verbunden. Wer fehlt im Ergebnis?', 'loan is joined with reader using reader_id = reader.id. Who is missing in the result?'),
    txt('Fina', 'Fina'),
    [txt('Emil', 'Emil'), txt('Cem', 'Cem')],
    txt('Fina hat die id 6. Diese Zahl kommt in leser_id nicht vor, sie hat nichts geliehen.', 'Fina has the id 6. This number does not appear in reader_id, nothing was borrowed.'),
    'bib',
    [2, 1],
  ),
  fact(
    txt('leihe wird über leser_id = leser.id mit leser verbunden. Wie oft kommt Ada im Ergebnis vor?', 'loan is joined with reader using reader_id = reader.id. How often does Ada appear in the result?'),
    txt('zweimal', 'twice'),
    [txt('einmal', 'once'), txt('gar nicht', 'not at all')],
    txt('Adas id 1 steht in zwei Ausleihen. Jede Ausleihe ergibt eine Zeile.', 'Ada’s id 1 appears in two loans. Each loan gives one row.'),
    'bib',
    [2, 1],
  ),
];

const ORDER_FACTS: Fact[] = [
  fact(
    txt('Was ist der Unterschied zwischen WHERE und HAVING?', 'What is the difference between WHERE and HAVING?'),
    txt('WHERE prüft Zeilen vor dem Gruppieren, HAVING prüft fertige Gruppen.', 'WHERE checks rows before grouping, HAVING checks finished groups.'),
    [txt('Es gibt keinen, beide prüfen Zeilen.', 'There is none, both check rows.'), txt('HAVING prüft Zeilen vor dem Gruppieren, WHERE prüft fertige Gruppen.', 'HAVING checks rows before grouping, WHERE checks finished groups.')],
    txt('Deshalb darf COUNT(*) bei HAVING stehen, aber nicht bei WHERE.', 'This is why COUNT(*) may appear in HAVING but not in WHERE.'),
  ),
  fact(
    txt('In welcher Reihenfolge wird eine Abfrage ausgewertet?', 'In which order is a query evaluated?'),
    txt('FROM, WHERE, GROUP BY, SELECT, ORDER BY', 'FROM, WHERE, GROUP BY, SELECT, ORDER BY'),
    [txt('SELECT, FROM, WHERE, GROUP BY, ORDER BY', 'SELECT, FROM, WHERE, GROUP BY, ORDER BY'), txt('FROM, SELECT, ORDER BY, GROUP BY, WHERE', 'FROM, SELECT, ORDER BY, GROUP BY, WHERE')],
    txt('Erst müssen die Zeilen da sein, dann wird gefiltert und gruppiert. SELECT kommt fast zum Schluss.', 'The rows must be there first, then they are filtered and grouped. SELECT comes almost last.'),
  ),
  fact(
    txt('COUNT(*) über „tier“ ergibt 9, COUNT(gehege_id) ergibt 8. Warum?', 'COUNT(*) on “animal” gives 9, COUNT(enclosure_id) gives 8. Why?'),
    txt('COUNT(gehege_id) lässt NULL aus.', 'COUNT(enclosure_id) leaves out NULL.'),
    [txt('COUNT(gehege_id) zählt jedes Gehege nur einmal.', 'COUNT(enclosure_id) counts each enclosure only once.'), txt('COUNT(*) zählt die Kopfzeile mit.', 'COUNT(*) also counts the header row.')],
    txt('Bei Lotte ist kein Gehege eingetragen. COUNT(*) zählt Zeilen, COUNT(spalte) nur vorhandene Werte.', 'Lotte has no enclosure entered. COUNT(*) counts rows, COUNT(column) only existing values.'),
    'zoo',
    [0],
  ),
  fact(
    txt('WHERE gehege_id = NULL findet Lotte nicht. Was ist richtig?', 'WHERE enclosure_id = NULL does not find Lotte. What is correct?'),
    txt('WHERE gehege_id IS NULL', 'WHERE enclosure_id IS NULL'),
    [txt("WHERE gehege_id = 'NULL'", "WHERE enclosure_id = 'NULL'"), txt('WHERE gehege_id = 0', 'WHERE enclosure_id = 0')],
    txt('Ein Vergleich mit NULL ist nie wahr. Darum gibt es IS NULL.', 'A comparison with NULL is never true. That is what IS NULL is for.'),
    'zoo',
    [0],
  ),
];

/** Ausdruck der Relationenalgebra und passende Abfrage. */
const EXPRESSIONS: { db: DbId; tables: number[]; expr: Txt; right: string; wrong: [string, string]; why: Txt }[] = [
  {
    db: 'bib',
    tables: [0],
    expr: txt("π[titel](σ[art = 'Krimi'](buch))", "π[title](σ[genre = 'Crime'](book))"),
    right: "SELECT DISTINCT titel FROM buch WHERE art = 'Krimi'",
    wrong: ["SELECT DISTINCT art FROM buch WHERE titel = 'Krimi'", 'SELECT DISTINCT titel, art FROM buch'],
    why: txt('π wählt Spalten wie SELECT, σ wählt Zeilen wie WHERE.', 'π chooses columns like SELECT, σ chooses rows like WHERE.'),
  },
  {
    db: 'zoo',
    tables: [0],
    expr: txt('σ[gewicht > 100](π[name, gewicht](tier))', 'σ[weight > 100](π[name, weight](animal))'),
    right: 'SELECT DISTINCT name, gewicht FROM tier WHERE gewicht > 100',
    wrong: ['SELECT DISTINCT gewicht FROM tier WHERE name > 100', 'SELECT DISTINCT name FROM tier ORDER BY gewicht'],
    why: txt('Erst bleiben zwei Spalten, dann die Zeilen über 100. In SQL stehen beide Teile in einer Abfrage.', 'First two columns remain, then the rows above 100. In SQL both parts are in one query.'),
  },
  {
    db: 'zoo',
    tables: [0, 1],
    expr: txt('π[flaeche](tier ⋈[gehege_id = gehege.id] gehege)', 'π[area](animal ⋈[enclosure_id = enclosure.id] enclosure)'),
    right: 'SELECT DISTINCT flaeche FROM tier JOIN gehege ON gehege_id = gehege.id',
    wrong: ['SELECT DISTINCT flaeche FROM tier, gehege', 'SELECT DISTINCT gehege_id FROM tier WHERE flaeche > 0'],
    why: txt('⋈ ist der Verbund mit Bedingung, also JOIN … ON. Ein Komma allein wäre das Kreuzprodukt.', '⋈ is the join with a condition, so JOIN … ON. A comma alone would be the cross product.'),
  },
];

const AGGS: { db: DbId; table: number; sql: string; q: Txt }[] = (['Krimi', 'Fantasy'] as const)
  .flatMap((w, i): { db: DbId; table: number; sql: string; q: Txt }[] => [
    {
      db: 'bib',
      table: 0,
      sql: `SELECT SUM(seiten) FROM buch WHERE art = '${w}'`,
      q: txt(`SELECT art, SUM(seiten) FROM buch GROUP BY art\nWelche Zahl steht neben ${w}?`, `SELECT genre, SUM(pages) FROM book GROUP BY genre\nWhich number appears next to ${['Crime', 'Fantasy'][i]}?`),
    },
    {
      db: 'bib',
      table: 0,
      sql: `SELECT MIN(jahr) FROM buch WHERE art = '${w}'`,
      q: txt(`SELECT art, MIN(jahr) FROM buch GROUP BY art\nWelche Zahl steht neben ${w}?`, `SELECT genre, MIN(year) FROM book GROUP BY genre\nWhich number appears next to ${['Crime', 'Fantasy'][i]}?`),
    },
    {
      db: 'bib',
      table: 0,
      sql: `SELECT AVG(seiten) FROM buch WHERE art = '${w}'`,
      q: txt(`SELECT art, AVG(seiten) FROM buch GROUP BY art\nWelche Zahl steht neben ${w}?`, `SELECT genre, AVG(pages) FROM book GROUP BY genre\nWhich number appears next to ${['Crime', 'Fantasy'][i]}?`),
    },
  ])
  .concat([
    {
      db: 'zoo',
      table: 0,
      sql: "SELECT COUNT(*) FROM tier WHERE art = 'Pinguin'",
      q: txt('SELECT art, COUNT(*) FROM tier GROUP BY art\nWelche Zahl steht neben Pinguin?', 'SELECT species, COUNT(*) FROM animal GROUP BY species\nWhich number appears next to Penguin?'),
    },
    {
      db: 'bib',
      table: 2,
      sql: 'SELECT SUM(tage) FROM leihe WHERE leser_id = 1',
      q: txt('SELECT leser_id, SUM(tage) FROM leihe GROUP BY leser_id\nWelche Zahl steht neben der leser_id 1?', 'SELECT reader_id, SUM(days) FROM loan GROUP BY reader_id\nWhich number appears next to reader_id 1?'),
    },
  ]);

const PAIRS: { db: DbId; tables: [number, number] }[] = [
  { db: 'zoo', tables: [0, 1] },
  { db: 'bib', tables: [0, 1] },
  { db: 'bib', tables: [2, 1] },
  { db: 'bib', tables: [2, 0] },
];

/** Aufgabe Nr. n (ab 1): Art der Reihe nach, Fall aus der Nummer. */
export function makeTask(n: number): SqlTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7919 + 13);
  /** Je Runde der nächste Fall, damit sich Aufgaben spät wiederholen. */
  const turn = <T>(list: readonly T[]): T => list[(round + kind) % list.length]!;
  const base = { n, kind, level: kind <= 6 ? ('basic' as const) : ('advanced' as const), options: null, answer: -1, sql: null };
  const facts = (list: readonly Fact[]): SqlTask => {
    const f = turn(list);
    return { ...base, ...choice([f.right, ...f.wrong], rand), question: f.q, solution: f.why, db: f.db, tables: f.tables };
  };
  switch (kind) {
    case 1:
      return facts(TERMS);
    case 2: {
      const f = turn(FILTERS);
      const t = DATABASES[f.db].de[f.table]!.name;
      const list = rowsOf(`SELECT ${f.id} FROM ${t} WHERE ${f.where}`, f.db).map((r) => r[0]!);
      const sql = both(`SELECT * FROM ${t} WHERE ${f.where}`, f.db);
      // Werte über die Zeilennummer übersetzen
      const en = mustRun(localizeSql(`SELECT ${f.id} FROM ${t} WHERE ${f.where}`, f.db, 'en'), DATABASES[f.db].en).result.rows.map((r) => r.values[0]!);
      return {
        ...base,
        answer: list.length,
        question: txt(`${sql.de}\nWie viele Zeilen hat das Ergebnis?`, `${sql.en}\nHow many rows does the result have?`),
        solution: txt(`Es passen ${list.length} Zeilen: ${list.join(', ')}.`, `${list.length} rows fit: ${en.join(', ')}.`),
        db: f.db,
        tables: [f.table],
      };
    }
    case 3: {
      const f = turn(CONDITIONS);
      const where = (s: string) => {
        const t = both(`SELECT * FROM x WHERE ${s}`, f.db);
        return txt(t.de.slice(16), t.en.slice(16));
      };
      return { ...base, ...choice([f.right, ...f.wrong].map(where), rand), question: f.q, solution: f.why, db: f.db, tables: [0] };
    }
    case 4:
      return facts(WORDS);
    case 5:
    case 9:
    case 12: {
      const w = turn(WRITE[kind]);
      const text = both(w.sql, w.db);
      return { ...base, sql: { text, ordered: w.ordered ?? false }, question: w.q, solution: txt(`So geht es zum Beispiel:\n${text.de}`, `For example like this:\n${text.en}`), db: w.db, tables: w.tables };
    }
    case 6: {
      const p = turn(PAIRS);
      const [a, b] = p.tables.map((i) => DATABASES[p.db].de[i]!) as [(typeof DATABASES)['bib']['de'][number], (typeof DATABASES)['bib']['de'][number]];
      const sql = both(`SELECT * FROM ${a.name}, ${b.name}`, p.db);
      const [x, y] = [a.rows.length, b.rows.length];
      return {
        ...base,
        answer: x * y,
        question: txt(`${sql.de}\nWie viele Zeilen hat das Ergebnis ohne Bedingung?`, `${sql.en}\nHow many rows does the result have without a condition?`),
        solution: txt(`Jede der ${x} Zeilen wird mit jeder der ${y} Zeilen kombiniert: ${x} · ${y} = ${x * y}.`, `Each of the ${x} rows is combined with each of the ${y} rows: ${x} · ${y} = ${x * y}.`),
        db: p.db,
        tables: [...p.tables],
      };
    }
    case 7:
      return facts(JOIN_FACTS);
    case 8: {
      const a = turn(AGGS);
      const value = Number(rowsOf(a.sql, a.db)[0]![0]);
      const [, fn, col, table, where] = /^SELECT (\w+)\((.+?)\) FROM (\w+) WHERE (.+)$/.exec(a.sql)!;
      const parts = rowsOf(`SELECT ${col === '*' ? 'id' : col} FROM ${table} WHERE ${where}`, a.db).map((r) => Number(r[0]));
      const sum = `${parts.join(' + ')}${fn === 'AVG' ? '' : ` = ${value}`}`;
      const de = fn === 'SUM' ? sum : fn === 'AVG' ? `(${sum}) : ${parts.length} = ${value}` : fn === 'MIN' ? `Das Kleinste von ${parts.join(', ')} ist ${value}.` : `Die Gruppe hat ${value} Zeilen.`;
      const en = fn === 'SUM' ? sum : fn === 'AVG' ? `(${sum}) ÷ ${parts.length} = ${value}` : fn === 'MIN' ? `The smallest of ${parts.join(', ')} is ${value}.` : `The group has ${value} rows.`;
      return { ...base, answer: value, question: a.q, solution: txt(`Nur die Zeilen dieser Gruppe zählen. ${de}`, `Only the rows of this group count. ${en}`), db: a.db, tables: [a.table] };
    }
    case 10:
      return facts(ORDER_FACTS);
    default: {
      const e = turn(EXPRESSIONS);
      return {
        ...base,
        ...choice(
          [e.right, ...e.wrong].map((s) => both(s, e.db)),
          rand,
        ),
        question: txt(`Welche Abfrage passt zu diesem Ausdruck?\n${e.expr.de}`, `Which query matches this expression?\n${e.expr.en}`),
        solution: e.why,
        db: e.db,
        tables: e.tables,
      };
    }
  }
}
export const taskCases = { FILTERS, CONDITIONS, WRITE, AGGS, PAIRS, EXPRESSIONS, count };

export type Verdict = 'ok' | 'wrong' | 'invalid';
export type SqlFeedback = { why: 'error'; error: SqlError } | { why: 'columns' | 'rows'; got: number; want: number } | { why: 'order' | 'other' };

/** Vergleicht das Ergebnis der eigenen Abfrage mit dem der Musterabfrage. */
export function judgeSql(task: SqlTask, input: string, lang: Lang): SqlFeedback | null {
  const db = DATABASES[task.db][lang];
  const mine = runSql(localizeSql(input, task.db, lang), db);
  if ('error' in mine) return { why: 'error', error: mine.error };
  const goal = mustRun(task.sql!.text[lang], db).result;
  if (sameResult(mine.result, goal, task.sql!.ordered)) return null;
  if (mine.result.columns.length !== goal.columns.length) return { why: 'columns', got: mine.result.columns.length, want: goal.columns.length };
  if (mine.result.rows.length !== goal.rows.length) return { why: 'rows', got: mine.result.rows.length, want: goal.rows.length };
  return { why: sameResult(mine.result, goal) ? 'order' : 'other' };
}

export function checkTask(task: SqlTask, input: string, lang: Lang): Verdict {
  const s = input.trim();
  if (task.sql) return s === '' ? 'invalid' : judgeSql(task, s, lang) ? 'wrong' : 'ok';
  const num = joinThousands(s, task.answer);
  if (!/^\d{1,6}$/.test(num)) return 'invalid';
  const x = Number(num);
  if (!task.options) return x === task.answer ? 'ok' : 'wrong';
  if (x < 1 || x > task.options.length) return 'invalid';
  return x - 1 === task.answer ? 'ok' : 'wrong';
}
