/** Beispieltabellen mit Regeln, Abhängigkeiten und je drei Aufträgen für die Anomalien. */
import { txt, type Txt } from '../../../sim-core/info';
import { closure, project, type Dep, type Grid } from './rel';

export interface Example {
  key: string;
  title: Txt;
  /** Name der einen großen Tabelle. */
  big: string;
  cols: readonly string[];
  pk: readonly [string, string];
  /** Spalte, über die eine andere indirekt vom Schlüssel abhängt. */
  via: string;
  /** Direkte Abhängigkeiten, je Nicht-Schlüssel-Spalte genau eine. */
  deps: readonly Dep[];
  /** Tabellenname je Bestimmungsspalte; `both` für den ganzen Schlüssel. */
  names: Record<string, string>;
  rules: Txt;
  rows: readonly (readonly string[])[];
  /** Ändern: In Zeilen mit `of` = `value` bekommt `col` den Wert `to`. */
  update: { of: string; value: string; col: string; to: string; text: Txt };
  /** Einfügen: Werte ohne den anderen Teil des Schlüssels. */
  insert: { values: Record<string, string>; text: Txt };
  /** Löschen: Zeile mit diesem Schlüssel. */
  remove: { key: readonly [string, string]; text: Txt };
}
export const EXAMPLES: readonly Example[] = [
  {
    key: 'kurse',
    title: txt('Kurse', 'Courses'),
    big: 'Kursliste',
    cols: ['kind_id', 'kurs_id', 'name', 'titel', 'leitung', 'büro', 'note'],
    pk: ['kind_id', 'kurs_id'],
    via: 'leitung',
    deps: [
      { from: ['kind_id'], to: 'name' },
      { from: ['kurs_id'], to: 'titel' },
      { from: ['kurs_id'], to: 'leitung' },
      { from: ['leitung'], to: 'büro' },
      { from: ['kind_id', 'kurs_id'], to: 'note' },
    ],
    names: { kind_id: 'Kind', kurs_id: 'Kurs', leitung: 'Leitung', both: 'Belegung' },
    rules: txt(
      'Jedes Kind hat einen Namen. Jeder Kurs hat einen Titel und eine Leitung. Jede Leitung hat ein festes Büro, manche teilen es sich. Für jeden belegten Kurs bekommt ein Kind eine Note.',
      'Every pupil has a name. Every course has a title and a leader. Every leader has a fixed office, some share one. A pupil gets a mark for every course they take.',
    ),
    rows: [
      ['1', '1', 'Ada', 'Robotik', 'Kra', 'B12', '2'],
      ['1', '2', 'Ada', 'Chor', 'Nov', 'B7', '1'],
      ['2', '1', 'Ben', 'Robotik', 'Kra', 'B12', '3'],
      ['2', '3', 'Ben', 'Schach', 'Kra', 'B12', '2'],
      ['3', '2', 'Cem', 'Chor', 'Nov', 'B7', '2'],
      ['4', '4', 'Dana', 'Theater', 'Sol', 'B7', '1'],
    ],
    update: { of: 'leitung', value: 'Kra', col: 'büro', to: 'B20', text: txt('Kra zieht in Büro B20 um.', 'Kra moves to office B20.') },
    insert: { values: { kurs_id: '5', titel: 'Tanz', leitung: 'Nov', büro: 'B7' }, text: txt('Es gibt den neuen Kurs Tanz bei Nov. Noch hat ihn kein Kind belegt.', 'There is a new course Dance with Nov. No pupil has taken it yet.') },
    remove: { key: ['4', '4'], text: txt('Dana meldet sich vom Kurs Theater ab.', 'Dana drops the course Theatre.') },
  },
  {
    key: 'laden',
    title: txt('Schulladen', 'School shop'),
    big: 'Bestellliste',
    cols: ['bestell_nr', 'artikel_nr', 'kunde_id', 'kunde', 'artikel', 'preis', 'menge'],
    pk: ['bestell_nr', 'artikel_nr'],
    via: 'kunde_id',
    deps: [
      { from: ['bestell_nr'], to: 'kunde_id' },
      { from: ['kunde_id'], to: 'kunde' },
      { from: ['artikel_nr'], to: 'artikel' },
      { from: ['artikel_nr'], to: 'preis' },
      { from: ['bestell_nr', 'artikel_nr'], to: 'menge' },
    ],
    names: { bestell_nr: 'Bestellung', artikel_nr: 'Artikel', kunde_id: 'Kunde', both: 'Position' },
    rules: txt(
      'Jede Bestellung gehört zu einer Kundennummer. Zu jeder Kundennummer gehört ein Name, Namen können doppelt vorkommen. Jeder Artikel hat eine Bezeichnung und einen Preis in Euro. Zu jedem Artikel einer Bestellung gehört eine Menge.',
      'Every order belongs to one customer number. Every customer number has a name, and names can occur twice. Every item has a description and a price in euros. Every item in an order has a quantity.',
    ),
    rows: [
      ['1', '1', '5', 'Ida', 'Heft', '2', '3'],
      ['1', '2', '5', 'Ida', 'Stift', '1', '2'],
      ['2', '1', '6', 'Jan', 'Heft', '2', '1'],
      ['3', '3', '5', 'Ida', 'Mappe', '4', '1'],
      ['3', '2', '5', 'Ida', 'Stift', '1', '4'],
      ['4', '4', '7', 'Ida', 'Zirkel', '4', '1'],
    ],
    update: { of: 'artikel_nr', value: '1', col: 'preis', to: '3', text: txt('Das Heft kostet ab jetzt 3 Euro.', 'The exercise book now costs 3 euros.') },
    insert: { values: { artikel_nr: '5', artikel: 'Kleber', preis: '3' }, text: txt('Neu im Laden: Kleber für 3 Euro. Noch hat ihn niemand bestellt.', 'New in the shop: glue for 3 euros. Nobody has ordered it yet.') },
    remove: { key: ['4', '4'], text: txt('Aus Bestellung 4 wird der Zirkel gestrichen.', 'The compass is removed from order 4.') },
  },
  {
    key: 'sport',
    title: txt('Sportfest', 'Sports day'),
    big: 'Siegerliste',
    cols: ['kind_id', 'sport_id', 'name', 'klasse', 'lehrkraft', 'sportart', 'platz'],
    pk: ['kind_id', 'sport_id'],
    via: 'klasse',
    deps: [
      { from: ['kind_id'], to: 'name' },
      { from: ['kind_id'], to: 'klasse' },
      { from: ['klasse'], to: 'lehrkraft' },
      { from: ['sport_id'], to: 'sportart' },
      { from: ['kind_id', 'sport_id'], to: 'platz' },
    ],
    names: { kind_id: 'Kind', sport_id: 'Sportart', klasse: 'Klasse', both: 'Ergebnis' },
    rules: txt(
      'Jedes Kind hat einen Namen und geht in eine Klasse. Jede Klasse hat eine Lehrkraft für Sport, eine Lehrkraft kann mehrere Klassen haben. Jede Sportart hat eine Bezeichnung. In jeder Sportart belegt ein Kind einen Platz.',
      'Every pupil has a name and is in one class. Every class has one PE teacher, and a teacher can have several classes. Every sport has a name. In every sport a pupil finishes in one place.',
    ),
    rows: [
      ['1', '1', 'Ada', '7a', 'Wei', 'Lauf', '2'],
      ['1', '2', 'Ada', '7a', 'Wei', 'Sprung', '1'],
      ['2', '1', 'Ben', '7b', 'Wei', 'Lauf', '1'],
      ['2', '3', 'Ben', '7b', 'Wei', 'Wurf', '3'],
      ['3', '2', 'Cem', '8a', 'Rot', 'Sprung', '2'],
      ['4', '4', 'Dana', '7a', 'Wei', 'Staffel', '1'],
    ],
    update: { of: 'klasse', value: '7a', col: 'lehrkraft', to: 'Rot', text: txt('Die 7a bekommt Rot als Lehrkraft für Sport.', 'Class 7a gets Rot as PE teacher.') },
    insert: { values: { sport_id: '5', sportart: 'Kugel' }, text: txt('Neu beim Sportfest: Kugelstoßen. Noch gibt es kein Ergebnis.', 'New at the sports day: shot put. There is no result yet.') },
    remove: { key: ['4', '4'], text: txt('Danas Ergebnis in der Staffel wird gestrichen.', 'Dana’s result in the relay is removed.') },
  },
];
export const exampleOf = (key: string): Example => EXAMPLES.find((e) => e.key === key) ?? EXAMPLES[0]!;
export const others = (e: Example): string[] => e.cols.filter((c) => !e.pk.includes(c));
export const depOf = (e: Example, col: string): Dep => e.deps.find((d) => d.to === col)!;
export const isBoth = (d: Dep): boolean => d.from.length > 1;

/** Tabelle aus einigen Spalten; Fremdschlüssel sind Schlüssel anderer Tabellen. */
function table(e: Example, name: string, cols: readonly string[], pk: readonly string[], refs: Record<string, string>): Grid {
  return { name, cols: cols.map((c) => ({ name: c, pk: pk.includes(c), ...(refs[c] && refs[c] !== name ? { ref: refs[c] } : {}) })), rows: project(e.cols, e.rows, cols) };
}
/** Zerlegung bis zur Normalform `level` (1, 2 oder 3). */
export function tablesAt(e: Example, level: number): Grid[] {
  if (level <= 1) return [table(e, e.big, e.cols, e.pk, {})];
  const own = e.deps.filter(isBoth).map((d) => d.to);
  if (level === 2) {
    const refs = Object.fromEntries(e.pk.map((k) => [k, e.names[k]!]));
    return [
      ...e.pk.map((k) => {
        const c = closure([k], e.deps);
        return table(
          e,
          e.names[k]!,
          e.cols.filter((x) => c.has(x)),
          [k],
          refs,
        );
      }),
      table(e, e.names.both!, [...e.pk, ...own], e.pk, refs),
    ];
  }
  const singles = [...e.pk, e.via];
  const refs = Object.fromEntries(singles.map((k) => [k, e.names[k]!]));
  const direct = (k: string) => e.deps.filter((d) => !isBoth(d) && d.from[0] === k).map((d) => d.to);
  return [
    ...singles.map((k) =>
      table(
        e,
        e.names[k]!,
        e.cols.filter((c) => c === k || direct(k).includes(c)),
        [k],
        refs,
      ),
    ),
    table(e, e.names.both!, [...e.pk, ...own], e.pk, refs),
  ];
}
/** Ausgangsliste: eine Zeile je Wert des ersten Schlüsselteils, in den übrigen Feldern Listen. */
export function listForm(e: Example): Grid {
  const first = [...new Set(e.rows.map((r) => r[0]!))];
  const single = closure([e.pk[0]], e.deps);
  return {
    name: e.big,
    cols: e.cols.map((c, i) => ({ name: c, pk: i === 0 })),
    rows: first.map((k) => {
      const mine = e.rows.filter((r) => r[0] === k);
      return e.cols.map((c, i) => (single.has(c) ? mine[0]![i]! : mine.map((r) => r[i]!).join(',\n')));
    }),
  };
}
/** Schlechte Zerlegung: zwei Tabellen, die nur die Spalte `via` gemeinsam haben. */
export function badTables(e: Example): Grid[] {
  const side = e.pk.find((k) => closure([k], e.deps).has(e.via))!;
  const right = closure([side], e.deps);
  const cut = (n: string, cols: string[]): Grid => ({ name: n, cols: cols.map((c) => ({ name: c, pk: false })), rows: project(e.cols, e.rows, cols) });
  return [
    cut(
      'Teil 1',
      e.cols.filter((c) => !right.has(c) || c === e.via),
    ),
    cut(
      'Teil 2',
      e.cols.filter((c) => right.has(c)),
    ),
  ];
}
/** Wie oft eine Angabe steht, obwohl sie schon aus einer früheren Zeile folgt. */
export function repeats(e: Example, tables: readonly Grid[]): number {
  let n = 0;
  for (const t of tables) {
    const names = t.cols.map((c) => c.name);
    for (const c of names) {
      const d = e.deps.find((x) => x.to === c);
      if (!d || !d.from.every((f) => names.includes(f))) continue;
      n += t.rows.length - project(names, t.rows, d.from).length;
    }
  }
  return n;
}
