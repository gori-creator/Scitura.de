/**
 * Zwei feste, erfundene Datenbanken in beiden Sprachen: Schulbibliothek und
 * Zoo. Namen von Tabellen, Spalten und Werten gibt es deutsch und englisch;
 * `localizeSql` übersetzt eine getippte Abfrage in die Sprache der Seite.
 */
import { tokenizeSql, type Database, type SqlValue, type TableColumn } from '../../../sim-core/info';

export type Lang = 'de' | 'en';
export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });
export type DbId = 'bib' | 'zoo';

type Cell = Txt | string | number | null;
interface ColumnSpec {
  name: Txt;
  type: 'text' | 'number';
  key?: 'primary' | { ref: Txt };
}
interface TableSpec {
  name: Txt;
  columns: ColumnSpec[];
  rows: Cell[][];
}

const num = (de: string, en: string, key?: ColumnSpec['key']): ColumnSpec => ({ name: txt(de, en), type: 'number', key });
const str = (de: string, en: string): ColumnSpec => ({ name: txt(de, en), type: 'text' });
const id = num('id', 'id', 'primary');

const crime = txt('Krimi', 'Crime');
const fantasy = txt('Fantasy', 'Fantasy');
const facts = txt('Sachbuch', 'Factual');
const lion = txt('Löwe', 'Lion');
const elephant = txt('Elefant', 'Elephant');
const penguin = txt('Pinguin', 'Penguin');

const SPECS: Record<DbId, TableSpec[]> = {
  bib: [
    {
      name: txt('buch', 'book'),
      columns: [id, str('titel', 'title'), str('art', 'genre'), num('seiten', 'pages'), num('jahr', 'year')],
      rows: [
        [1, txt('Nebel im Hafen', 'Harbour Fog'), crime, 240, 2015],
        [2, txt('Die Sternenkarte', 'The Star Map'), fantasy, 410, 2019],
        [3, txt('Vulkane', 'Volcanoes'), facts, 96, 2021],
        [4, txt('Der stille Zug', 'The Silent Train'), crime, 310, 2008],
        [5, txt('Drachenwinter', 'Dragon Winter'), fantasy, 520, 2012],
        [6, txt('Bienen', 'Bees'), facts, 128, 2017],
        [7, txt('Das rote Boot', 'The Red Boat'), crime, 188, 2021],
        [8, txt('Planeten', 'Planets'), facts, 150, 2019],
      ],
    },
    {
      name: txt('leser', 'reader'),
      columns: [id, str('name', 'name'), str('klasse', 'class')],
      rows: [
        [1, 'Ada', '7a'],
        [2, 'Ben', '7b'],
        [3, 'Cem', '7a'],
        [4, 'Dilara', '8a'],
        [5, 'Emil', '8b'],
        [6, 'Fina', '7b'],
      ],
    },
    {
      name: txt('leihe', 'loan'),
      columns: [num('buch_id', 'book_id', { ref: txt('buch.id', 'book.id') }), num('leser_id', 'reader_id', { ref: txt('leser.id', 'reader.id') }), num('tage', 'days')],
      rows: [
        [2, 1, 14],
        [1, 2, 7],
        [3, 1, 21],
        [5, 4, 14],
        [7, 2, 7],
        [2, 3, 10],
        [6, 4, 3],
        [8, 5, 14],
      ],
    },
  ],
  zoo: [
    {
      name: txt('tier', 'animal'),
      columns: [id, str('name', 'name'), str('art', 'species'), num('gewicht', 'weight'), num('gehege_id', 'enclosure_id', { ref: txt('gehege.id', 'enclosure.id') })],
      rows: [
        [1, 'Kito', elephant, 4200, 1],
        [2, 'Nala', lion, 130, 2],
        [3, 'Rani', lion, 185, 2],
        [4, 'Pippa', penguin, 4, 3],
        [5, 'Frido', penguin, 5, 3],
        [6, 'Flo', penguin, 4, 3],
        [7, 'Suri', elephant, 3800, 1],
        [8, 'Momo', txt('Erdmännchen', 'Meerkat'), 1, 4],
        [9, 'Lotte', txt('Igel', 'Hedgehog'), 1, null],
      ],
    },
    {
      name: txt('gehege', 'enclosure'),
      columns: [id, str('name', 'name'), num('flaeche', 'area')],
      rows: [
        [1, txt('Savanne', 'Savanna'), 5000],
        [2, txt('Felsen', 'Rocks'), 1200],
        [3, txt('Eisbecken', 'Ice Pool'), 800],
        [4, txt('Sandhügel', 'Sand Hill'), 300],
        [5, txt('Teich', 'Pond'), 600],
      ],
    },
  ],
};

const pick = (c: Cell, lang: Lang): SqlValue => (c !== null && typeof c === 'object' ? c[lang] : c);

/** Datenbank in der Sprache der Seite. */
export function database(which: DbId, lang: Lang): Database {
  return SPECS[which].map((t) => ({
    name: t.name[lang],
    columns: t.columns.map((c): TableColumn => ({ name: c.name[lang], type: c.type, key: c.key === undefined || c.key === 'primary' ? c.key : { ref: c.key.ref[lang] } })),
    rows: t.rows.map((r) => r.map((c) => pick(c, lang))),
  }));
}
export const DATABASES: Record<DbId, Record<Lang, Database>> = {
  bib: { de: database('bib', 'de'), en: database('bib', 'en') },
  zoo: { de: database('zoo', 'de'), en: database('zoo', 'en') },
};
export const DB_NAMES: Record<DbId, Txt> = { bib: txt('Schulbibliothek', 'School library'), zoo: txt('Zoo', 'Zoo') };

/**
 * Übersetzt Namen und bekannte Textwerte aus der anderen Sprache, damit ein
 * geteilter Link auf beiden Sprachfassungen läuft. Namen, die es in der eigenen
 * Sprache schon gibt, bleiben (z. B. „art“ ist nur deutsch, „name“ in beiden).
 */
export function localizeSql(sql: string, which: DbId, lang: Lang): string {
  const other: Lang = lang === 'de' ? 'en' : 'de';
  const names = new Map<string, string>();
  const values = new Map<string, string>();
  const own = new Set<string>();
  for (const t of SPECS[which]) {
    for (const n of [t.name, ...t.columns.map((c) => c.name)]) {
      own.add(n[lang].toLowerCase());
      names.set(n[other].toLowerCase(), n[lang]);
    }
    for (const r of t.rows) for (const c of r) if (c !== null && typeof c === 'object') values.set(c[other], c[lang]);
  }
  let out = '';
  let at = 0;
  let tokens;
  try {
    tokens = tokenizeSql(sql);
  } catch {
    return sql;
  }
  for (const t of tokens) {
    const to = t.kind === 'name' && !own.has(t.value.toLowerCase()) ? names.get(t.value.toLowerCase()) : t.kind === 'text' ? values.get(t.value) : undefined;
    if (to === undefined) continue;
    out += sql.slice(at, t.pos) + (t.kind === 'text' ? `'${to}'` : to);
    at = t.pos + t.length;
  }
  return out + sql.slice(at);
}
