/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';
import { EXAMPLES, isBoth, listForm, others, tablesAt, type Example } from './data';
import { candidateKeys, closure, counterexample, joinFrom, normalForm, project, subsets, type Dep, type Grid } from './rel';
import { say } from './words';

export const TASK_COUNT = 12;
export const BASIC = 6;

export type Figure =
  | { k: 'tables'; list: Grid[] }
  /** Schema mit Abhängigkeiten als Text. */
  | { k: 'deps'; cols: readonly string[]; pk: readonly string[]; deps: readonly Dep[] };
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
export const arrow = (d: Dep): string => `${d.from.join(', ')} → ${d.to}`;
const arrowText = (d: Dep): Txt =>
  mix(
    (c) => c(arrow(d)),
    (c) => c(arrow(d)),
  );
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

/* ---------------- Grundniveau ---------------- */
const ANOMALY = {
  u: txt('Änderungsanomalie', 'update anomaly'),
  i: txt('Einfügeanomalie', 'insertion anomaly'),
  d: txt('Löschanomalie', 'deletion anomaly'),
  n: txt('gar keine Anomalie', 'no anomaly at all'),
} as const;
const SCENES: readonly { q: Txt; k: keyof typeof ANOMALY; s: Txt }[] = [
  {
    q: txt('Kra zieht um. In der Kursliste wird das neue Büro nur in einer von drei Zeilen eingetragen.', 'Kra moves. In the course list the new office is only entered in one of three rows.'),
    k: 'u',
    s: txt('Jetzt widersprechen sich die Zeilen. Beim Ändern wurde etwas übersehen.', 'Now the rows contradict each other. Something was missed when changing.'),
  },
  {
    q: txt('Ein neuer Artikel lässt sich nicht speichern, weil ihn noch niemand bestellt hat.', 'A new item cannot be stored because nobody has ordered it yet.'),
    k: 'i',
    s: txt('Ohne Bestellnummer fehlt ein Teil des Schlüssels. Die Zeile darf nicht eingefügt werden.', 'Without an order number part of the key is missing. The row must not be inserted.'),
  },
  {
    q: txt('Das letzte Kind verlässt den Kurs Theater. Danach weiß niemand mehr, wer den Kurs leitet.', 'The last pupil leaves the Theatre course. After that nobody knows who leads the course.'),
    k: 'd',
    s: txt('Mit der Zeile verschwindet mehr, als gemeint war.', 'More disappears with the row than was intended.'),
  },
  {
    q: txt('In der Tabelle Artikel(artikel_nr, artikel, preis) wird der Preis in der einen Zeile geändert.', 'In the table Item(item_no, item, price) the price is changed in the one row.'),
    k: 'n',
    s: txt('Der Preis steht nur einmal da. Es kann kein Widerspruch entstehen.', 'The price is only stored once. No contradiction can arise.'),
  },
  {
    q: txt('Eine Bestellung wird gelöscht. Damit ist auch die Adresse des Kunden weg.', 'An order is deleted. The address of the customer is gone as well.'),
    k: 'd',
    s: txt('Die Adresse stand nur in dieser Bestellung. Sie gehört in eine eigene Tabelle.', 'The address was only stored in this order. It belongs in a table of its own.'),
  },
  {
    q: txt('Eine neue Klasse soll in die Siegerliste, hat aber noch kein Ergebnis.', 'A new class should go into the result list but has no result yet.'),
    k: 'i',
    s: txt('Die Liste kennt nur Zeilen mit Kind und Sportart. Für die Klasse allein gibt es keinen Platz.', 'The list only has rows with pupil and sport. There is no place for the class alone.'),
  },
];
function kindScene(rand: Rand, round: number): Draft {
  const f = SCENES[round % SCENES.length]!;
  return {
    question: txt(`${f.q.de} Was ist das?`, `${f.q.en} What is this?`),
    ...choice([ANOMALY[f.k], ...(['u', 'i', 'd', 'n'] as const).filter((k) => k !== f.k).map((k) => ANOMALY[k])], rand),
    solution: f.s,
  };
}
const big = (e: Example): Grid => tablesAt(e, 1)[0]!;
function kindCells(rand: Rand, round: number): Draft {
  const e = EXAMPLES[round % EXAMPLES.length]!;
  const at = (c: string) => e.cols.indexOf(c);
  const jobs = e.deps
    .filter((d) => !isBoth(d))
    .flatMap((d) => [...new Set(e.rows.map((r) => r[at(d.from[0]!)]!))].map((v) => ({ d, v, n: e.rows.filter((r) => r[at(d.from[0]!)] === v).length })))
    .filter((j) => j.n > 1);
  const { d, v, n } = pick(jobs, rand);
  const f = d.from[0]!;
  return {
    figure: { k: 'tables', list: [big(e)] },
    question: mix(
      (c) => `Zu ${c(f)} = ${c(v)} ändert sich ${c(d.to)}. In wie vielen Zeilen muss man den neuen Wert eintragen?`,
      (c) => `For ${c(f)} = ${c(v)} the value of ${c(d.to)} changes. In how many rows do you have to enter the new value?`,
    ),
    answer: n,
    solution: mix(
      (c) => `${c(f)} = ${c(v)} steht in ${n} Zeilen. In einer Tabelle mit dem Schlüssel ${c(f)} stünde ${c(d.to)} nur einmal.`,
      (c) => `${c(f)} = ${c(v)} appears in ${n} rows. In a table with the key ${c(f)}, ${c(d.to)} would be stored only once.`,
    ),
  };
}
const NF = [txt('1. NF', '1NF'), txt('2. NF', '2NF'), txt('3. NF', '3NF'), txt('keine', 'none')] as const;
function kindBroken(rand: Rand, round: number): Draft {
  const e = EXAMPLES[int(rand, 0, EXAMPLES.length - 1)]!;
  const which = [2, 0, 1, 3][round % 4]!;
  const t = which === 0 ? listForm(e) : which === 1 ? big(e) : which === 2 ? tablesAt(e, 2).find((x) => x.cols.some((c) => c.name === e.via))! : pick(tablesAt(e, 3), rand);
  const why = [
    mix(
      () => 'In einigen Feldern stehen mehrere Werte.',
      () => 'Some cells contain several values.',
    ),
    mix(
      (c) => `Zum Beispiel hängt ${c(e.deps[0]!.to)} nur von ${c(e.deps[0]!.from[0]!)} ab, also nur von einem Teil des Schlüssels.`,
      (c) => `For example, ${c(e.deps[0]!.to)} depends only on ${c(e.deps[0]!.from[0]!)}, that is, on part of the key.`,
    ),
    mix(
      (c) => `${c(e.deps.find((d) => d.from[0] === e.via)!.to)} hängt von ${c(e.via)} ab, und das ist hier kein Schlüssel.`,
      (c) => `${c(e.deps.find((d) => d.from[0] === e.via)!.to)} depends on ${c(e.via)}, which is not a key here.`,
    ),
    mix(
      () => 'Jede andere Spalte hängt direkt vom ganzen Schlüssel ab und nur von ihm.',
      () => 'Every other column depends directly on the whole key and on nothing else.',
    ),
  ][which]!;
  return {
    figure: { k: 'tables', list: [t] },
    question: txt(`${e.rules.de} Welche Normalform verletzt die Tabelle zuerst?`, `${e.rules.en} Which normal form does the table violate first?`),
    ...choice([NF[which]!, ...NF.filter((_, i) => i !== which)], rand),
    solution: why,
  };
}
function kindRefute(rand: Rand, round: number): Draft {
  const e = EXAMPLES[(round + 1) % EXAMPLES.length]!;
  const all = e.cols.flatMap((a) => e.cols.filter((b) => b !== a).map((b): Dep => ({ from: [a], to: b })));
  const bad = all.filter((d) => counterexample(e.cols, e.rows, d.from, d.to));
  const good = all.filter((d) => !counterexample(e.cols, e.rows, d.from, d.to));
  const right = pick(bad, rand);
  const [i, j] = counterexample(e.cols, e.rows, right.from, right.to)!;
  const at = (c: string) => e.cols.indexOf(c);
  const f = right.from[0]!;
  return {
    figure: { k: 'tables', list: [big(e)] },
    question: txt('Welche Abhängigkeit widerlegen diese Daten?', 'Which dependency is disproved by these data?'),
    ...choice([right, ...shuffle(good, rand).slice(0, 3)].map(arrowText), rand),
    solution: mix(
      (c) => `Zeile ${i + 1} und ${j + 1}: ${c(f)} ist beide Male ${c(e.rows[i]![at(f)]!)}, ${c(right.to)} aber ${c(e.rows[i]![at(right.to)]!)} und ${c(e.rows[j]![at(right.to)]!)}.`,
      (c) => `Rows ${i + 1} and ${j + 1}: ${c(f)} is ${c(e.rows[i]![at(f)]!)} both times, but ${c(right.to)} is ${c(e.rows[i]![at(right.to)]!)} and ${c(e.rows[j]![at(right.to)]!)}.`,
    ),
  };
}
function kindDirect(rand: Rand, round: number): Draft {
  const e = EXAMPLES[(round + 2) % EXAMPLES.length]!;
  const d = pick(e.deps, rand);
  const same = e.deps.filter((x) => arrow({ ...x, to: '' }) === arrow({ ...d, to: '' })).map((x) => x.to);
  const wrong = shuffle(
    others(e).filter((c) => !same.includes(c) && !d.from.includes(c)),
    rand,
  ).slice(0, 3);
  return {
    question: mix(
      (c) => `${e.rules.de} Welche Spalte hängt direkt von ${d.from.map(c).join(' und ')}${isBoth(d) ? ' zusammen' : ''} ab?`,
      (c) => `${e.rules.en} Which column depends directly on ${d.from.map(c).join(' and ')}${isBoth(d) ? ' together' : ''}?`,
    ),
    ...choice(
      [d.to, ...wrong].map((x) =>
        mix(
          (c) => c(x),
          (c) => c(x),
        ),
      ),
      rand,
    ),
    solution: mix(
      (c) => `${c(arrow(d))}: Zu jedem Wert links gehört genau ein Wert rechts, ohne Umweg über eine andere Spalte.`,
      (c) => `${c(arrow(d))}: for every value on the left there is exactly one value on the right, without a detour via another column.`,
    ),
  };
}
const TERMS: readonly Fact[] = [
  {
    q: txt('Was heißt Redundanz?', 'What does redundancy mean?'),
    o: [
      txt('Dieselbe Angabe ist mehrmals gespeichert.', 'The same fact is stored several times.'),
      txt('Eine Angabe fehlt.', 'A fact is missing.'),
      txt('Eine Tabelle hat keinen Schlüssel.', 'A table has no key.'),
      txt('Zwei Tabellen haben denselben Namen.', 'Two tables have the same name.'),
    ],
    s: txt('Doppelte Angaben kosten Platz. Schlimmer ist, dass sie sich widersprechen können.', 'Duplicate facts cost space. What is worse is that they can contradict each other.'),
  },
  {
    q: txt('Was verlangt die 1. Normalform?', 'What does first normal form require?'),
    o: [
      txt('In jedem Feld steht genau ein Wert.', 'Every cell contains exactly one value.'),
      txt('Jede Tabelle hat genau eine Zeile.', 'Every table has exactly one row.'),
      txt('Kein Wert kommt zweimal vor.', 'No value occurs twice.'),
      txt('Es gibt nur eine Tabelle.', 'There is only one table.'),
    ],
    s: txt('Listen wie „1, 2“ in einem Feld lassen sich schlecht suchen und verbinden.', 'Lists such as “1, 2” in one cell are hard to search and to join.'),
  },
  {
    q: txt('Eine Tabelle in 1. Normalform hat nur einen Schlüssel, und der besteht aus einer Spalte. Was gilt?', 'A table in first normal form has only one key, and it is a single column. What is true?'),
    o: [
      txt('Sie ist automatisch in 2. Normalform.', 'It is automatically in second normal form.'),
      txt('Sie ist automatisch in 3. Normalform.', 'It is automatically in third normal form.'),
      txt('Sie verletzt die 2. Normalform.', 'It violates second normal form.'),
      txt('Sie braucht noch einen zweiten Schlüssel.', 'It still needs a second key.'),
    ],
    s: txt(
      'Von einem Teil des Schlüssels kann nichts abhängen, wenn er nur aus einer Spalte besteht. Die 3. Normalform kann trotzdem verletzt sein.',
      'Nothing can depend on part of the key if it is a single column. Third normal form can still be violated.',
    ),
  },
  {
    q: txt('Was heißt kurs_id → titel?', 'What does course_id → title mean?'),
    o: [
      txt('Zu jeder kurs_id gehört genau ein Titel.', 'Every course_id has exactly one title.'),
      txt('Zu jedem Titel gehört genau eine kurs_id.', 'Every title has exactly one course_id.'),
      txt('Der Titel steht rechts neben der kurs_id.', 'The title is to the right of the course_id.'),
      txt('Kurse haben viele Titel.', 'Courses have many titles.'),
    ],
    s: txt('Die Richtung zählt: Zwei Kurse dürfen denselben Titel haben.', 'The direction matters: two courses may have the same title.'),
  },
  {
    q: txt('Darf sich ein Fremdschlüssel nach dem Zerlegen in vielen Zeilen wiederholen?', 'May a foreign key repeat in many rows after decomposing?'),
    o: [
      txt('Ja, er ist nur der Verweis auf die eine Zeile mit den Angaben.', 'Yes, it is only the reference to the one row with the facts.'),
      txt('Nein, das verletzt die 1. Normalform.', 'No, that violates first normal form.'),
      txt('Nein, jeder Wert darf nur einmal vorkommen.', 'No, every value may occur only once.'),
      txt('Nur wenn die Tabelle leer ist.', 'Only if the table is empty.'),
    ],
    s: txt('Der Verweis wiederholt sich, die Angabe selbst nicht. Ändert sich das Büro, bleibt der Verweis gleich.', 'The reference repeats, the fact itself does not. If the office changes, the reference stays the same.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
const letters = (deps: readonly Dep[], cols: readonly string[], pk: readonly string[]): Figure => ({ k: 'deps', cols, pk, deps });
function kindCount(rand: Rand): Draft {
  const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
  const where = ['A', 'B', 'AB', 'A', 'B'] as const;
  const deps: Dep[] = [{ from: [pick(['A', 'B'] as const, rand)], to: 'C' }];
  for (const c of ['D', 'E', 'F']) {
    const w = pick(['C', ...where] as const, rand);
    deps.push({ from: w === 'AB' ? ['A', 'B'] : [w], to: c });
  }
  const left = [...new Set(deps.map((d) => d.from.join(', ')))];
  const n = new Set([...left, 'A, B']).size;
  const list = [...new Set([...left.sort(), 'A, B'])].map((x) => `(${x})`).join(', ');
  return {
    figure: letters(deps, cols, ['A', 'B']),
    question: txt('In wie viele Tabellen zerlegst du dieses Schema für die 3. Normalform?', 'Into how many tables do you decompose this schema for third normal form?'),
    answer: n,
    solution: txt(
      `Jede linke Seite wird Schlüssel einer Tabelle: ${list}. Die Tabelle mit A und B bleibt immer, sonst ginge die Verbindung verloren.`,
      `Every left side becomes the key of a table: ${list}. The table with A and B always stays, otherwise the link would be lost.`,
    ),
  };
}
const LEVEL = [
  txt('nur die 1. Normalform', 'only first normal form'),
  txt('die 2., aber nicht die 3. Normalform', 'second but not third normal form'),
  txt('die 3. Normalform', 'third normal form'),
  txt('nicht einmal die 1. Normalform', 'not even first normal form'),
] as const;
function kindLevel(rand: Rand, round: number): Draft {
  const want = (round % 3) + 1;
  const one = round % 2 === 1 && want > 1;
  const pk = one ? ['A'] : ['A', 'B'];
  const cols = one ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C', 'D', 'E'];
  const rest = cols.filter((c) => !pk.includes(c));
  const deps: Dep[] = rest.map((c) => ({ from: pk, to: c }));
  const [x, y] = shuffle(rest, rand) as [string, string];
  if (want === 1) deps[rest.indexOf(x)] = { from: [pick(pk, rand)], to: x };
  if (want === 2) deps[rest.indexOf(x)] = { from: [y], to: x };
  const nf = normalForm(cols, deps);
  const d = deps[rest.indexOf(x)]!;
  return {
    figure: letters(deps, cols, pk),
    question: txt('In jedem Feld steht genau ein Wert. Welche Normalform erfüllt das Schema?', 'Every cell contains exactly one value. Which normal form does the schema satisfy?'),
    ...choice([LEVEL[nf - 1]!, ...LEVEL.filter((_, i) => i !== nf - 1)], rand),
    solution: [
      txt(`${arrow(d)}: ${x} hängt nur von einem Teil des Schlüssels ab.`, `${arrow(d)}: ${x} depends on only part of the key.`),
      txt(`${arrow(d)}: ${y} ist kein Schlüssel. ${x} hängt also nur auf dem Umweg über ${y} vom Schlüssel ab.`, `${arrow(d)}: ${y} is not a key. So ${x} depends on the key only via ${y}.`),
      txt('Links steht immer der ganze Schlüssel.', 'The left side is always the whole key.'),
    ][nf - 1]!,
  };
}
function kindKey(rand: Rand): Draft {
  const cols = ['A', 'B', 'C', 'D'];
  let deps: Dep[] = [];
  let keys: string[][] = [];
  for (let guard = 0; guard < 400; guard++) {
    deps = shuffle(cols, rand)
      .slice(0, int(rand, 2, 3))
      .map((to) => ({
        from: shuffle(
          cols.filter((c) => c !== to),
          rand,
        )
          .slice(0, rand() < 0.3 ? 2 : 1)
          .sort(),
        to,
      }));
    keys = candidateKeys(cols, deps);
    if (keys.length === 1 && keys[0]!.length <= 2) break;
  }
  const key = keys[0]!;
  const same = (a: readonly string[]) => a.join() === key.join();
  // Eine Obermenge ist verlockend, die übrigen legen nicht alles fest
  const more = shuffle(
    subsets(cols).filter((s) => !same(s) && key.every((k) => s.includes(k)) && s.length === key.length + 1),
    rand,
  )[0]!;
  const less = shuffle(
    subsets(cols).filter((s) => s.length > 0 && s.length < 3 && closure(s, deps).size < cols.length),
    rand,
  ).slice(0, 2);
  const show = (s: readonly string[]) => txt(s.join(', '), s.join(', '));
  return {
    figure: letters(deps, cols, []),
    question: txt('Welche Spalten bilden den Schlüssel, also die kleinste Auswahl, die alles festlegt?', 'Which columns form the key, that is, the smallest selection that determines everything?'),
    ...choice([key, more, ...less].map(show), rand),
    solution: txt(
      `Mit ${key.join(' und ')} lassen sich alle anderen Spalten bestimmen. ${more.join(', ')} geht auch, enthält aber mehr als nötig.`,
      `With ${key.join(' and ')} all other columns can be determined. ${more.join(', ')} also works but contains more than needed.`,
    ),
  };
}
/** Zufällige Zeilen (Name, Leitung, Kurs) ohne Wiederholung. */
function triples(rand: Rand, n: number): string[][] {
  const names = shuffle(['Ada', 'Ben', 'Cem', 'Dana'], rand).slice(0, 3);
  const leads = shuffle(['Kra', 'Nov', 'Sol'], rand).slice(0, 2);
  const offers = shuffle(['Robotik', 'Chor', 'Schach', 'Tanz'], rand).map((c, i) => [leads[i % 2]!, c] as const);
  const all = names.flatMap((x) => offers.map(([l, c]) => [x, l, c]));
  return shuffle(all, rand).slice(0, n);
}
const T3 = ['name', 'leitung', 'titel'];
const cutGrid = (name: string, rows: string[][], cols: string[]): Grid => ({ name, cols: cols.map((c) => ({ name: c, pk: false })), rows: project(T3, rows, cols) });
const joinedRows = (a: Grid, b: Grid): string[][] => a.rows.flatMap((_, i) => joinFrom([a, b], 0, i, T3).map((q) => q.row));
function kindJoin(rand: Rand): Draft {
  const rows = triples(rand, 4);
  const a = cutGrid('Teil 1', rows, ['name', 'leitung']);
  const b = cutGrid('Teil 2', rows, ['leitung', 'titel']);
  const n = joinedRows(a, b).length;
  const parts = a.rows.map((r) => b.rows.filter((q) => q[0] === r[1]).length);
  return {
    figure: { k: 'tables', list: [a, b] },
    question: mix(
      (c) => `Die Tabellen werden über ${c('leitung')} verbunden. Wie viele Zeilen hat das Ergebnis?`,
      (c) => `The tables are joined on ${c('leitung')}. How many rows does the result have?`,
    ),
    answer: n,
    solution: mix(
      (c) => `Jede Zeile aus ${c('Teil 1')} passt zu allen Zeilen mit derselben Leitung: ${parts.join(' + ')} = ${n}.`,
      (c) => `Every row of ${c('Teil 1')} matches all rows with the same leader: ${parts.join(' + ')} = ${n}.`,
    ),
  };
}
function kindFalse(rand: Rand): Draft {
  let rows = triples(rand, 4);
  const extra = () => joinedRows(cutGrid('a', rows, ['name', 'leitung']), cutGrid('b', rows, ['leitung', 'titel'])).length - rows.length;
  for (let guard = 0; guard < 60 && extra() < 1; guard++) rows = triples(rand, 4);
  const n = extra();
  return {
    figure: { k: 'tables', list: [{ name: 'Kursliste', cols: T3.map((c) => ({ name: c, pk: false })), rows }] },
    question: mix(
      (c) => `Jemand zerlegt die Tabelle in (${c('name')}, ${c('leitung')}) und (${c('leitung')}, ${c('titel')}). Wie viele falsche Zeilen liefert der Verbund?`,
      (c) => `Someone splits the table into (${c('name')}, ${c('leitung')}) and (${c('leitung')}, ${c('titel')}). How many false rows does the join produce?`,
    ),
    answer: n,
    solution: txt(
      `Der Verbund hat ${rows.length + n} Zeilen, eingetragen waren ${rows.length}. ${n === 1 ? 'Eine Zeile ist' : `${n} Zeilen sind`} erfunden, weil die Leitung in keinem der Teile ein Schlüssel ist.`,
      `The join has ${rows.length + n} rows, ${rows.length} had been entered. ${n === 1 ? 'One row is' : `${n} rows are`} made up, because the leader is not a key in either part.`,
    ),
  };
}
const EXPERT: readonly Fact[] = [
  {
    q: txt('Eine Tabelle Kind hat die Spalten telefon1, telefon2 und telefon3. Was ist die beste Lösung?', 'A table Pupil has the columns phone1, phone2 and phone3. What is the best solution?'),
    o: [
      txt('eine Tabelle Telefon mit kind_id und Nummer', 'a table Phone with pupil_id and number'),
      txt('noch eine Spalte telefon4', 'another column phone4'),
      txt('alle Nummern in ein Feld schreiben', 'write all numbers into one cell'),
      txt('für jede Nummer das Kind mit allen Angaben wiederholen', 'repeat the pupil with all details for every number'),
    ],
    s: txt('So kann ein Kind beliebig viele Nummern haben, und keine Spalte bleibt leer.', 'This way a pupil can have any number of phone numbers, and no column stays empty.'),
  },
  {
    q: txt('In Kunde(kunde_id, name, plz, ort) gilt plz → ort. Was tust du für die 3. Normalform?', 'In Customer(customer_id, name, postcode, town), postcode → town holds. What do you do for third normal form?'),
    o: [
      txt('eine Tabelle Ort(plz, ort) anlegen, in Kunde bleibt plz', 'create a table Town(postcode, town), postcode stays in Customer'),
      txt('plz löschen', 'delete postcode'),
      txt('plz zum Schlüssel von Kunde dazunehmen', 'add postcode to the key of Customer'),
      txt('ort und plz in ein Feld schreiben', 'write town and postcode into one cell'),
    ],
    s: txt('Der Ort hängt von der plz ab und nur darüber vom Kunden. plz bleibt als Fremdschlüssel.', 'The town depends on the postcode and only through it on the customer. The postcode stays as a foreign key.'),
  },
  {
    q: txt('Ein Shop speichert in jeder Bestellposition den Preis, obwohl er auch bei Artikel steht. Ist das ein Fehler?', 'A shop stores the price in every order item although it is also in Item. Is this a mistake?'),
    o: [
      txt('Nein, wenn der Preis zum Zeitpunkt der Bestellung gemeint ist.', 'No, if it means the price at the time of the order.'),
      txt('Ja, Zahlen dürfen nie doppelt vorkommen.', 'Yes, numbers must never occur twice.'),
      txt('Ja, das verletzt die 1. Normalform.', 'Yes, this violates first normal form.'),
      txt('Nein, denn Preise ändern sich nie.', 'No, because prices never change.'),
    ],
    s: txt('Der damalige Preis ist eine eigene Angabe. Er hängt von Bestellung und Artikel ab, nicht nur vom Artikel.', 'The price back then is a fact of its own. It depends on order and item, not on the item alone.'),
  },
  {
    q: txt('Warum lässt man für schnelle Auswertungen manchmal doppelte Angaben stehen?', 'Why are duplicate facts sometimes kept for fast reports?'),
    o: [
      txt('Weil dann weniger Tabellen verbunden werden müssen.', 'Because fewer tables then have to be joined.'),
      txt('Weil Redundanz Fehler verhindert.', 'Because redundancy prevents errors.'),
      txt('Weil die 3. Normalform keinen Verbund erlaubt.', 'Because third normal form does not allow joins.'),
      txt('Weil doppelte Angaben weniger Platz brauchen.', 'Because duplicate facts need less space.'),
    ],
    s: txt('Das ist eine bewusste Abwägung. Wer sie trifft, muss alle Kopien aktuell halten.', 'This is a deliberate trade-off. Whoever makes it has to keep all copies up to date.'),
  },
];

const MAKERS: readonly Maker[] = [kindScene, kindCells, kindBroken, kindRefute, kindDirect, fact(TERMS), kindCount, kindLevel, kindKey, kindJoin, kindFalse, fact(EXPERT)];
/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 5953 + 30);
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
