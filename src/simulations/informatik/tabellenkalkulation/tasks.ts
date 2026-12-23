/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar);
 * gerechnet wird mit demselben Formel-Leser wie in den Ansichten.
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { colName, evaluate, formulaText, parse, shift, type Expr, type Lang, type Value } from './formula';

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
/** Vier verschiedene Antworten: die richtige und die ersten drei anderen falschen. */
function fourOf(right: Txt, wrong: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const list = [right];
  for (const w of wrong) if (list.length < 4 && list.every((o) => o.de !== w.de && o.en !== w.en)) list.push(w);
  return choice(list, rand);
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

/* ---------------- Werkzeug ---------------- */
type Cells = Readonly<Record<string, number>>;
const read = (link: string): Expr => {
  const p = parse(link, 'de');
  if (!p.ok) throw new Error(`Aufgabe mit unlesbarer Formel: ${link}`);
  return p.expr;
};
/** Formel in beiden Schreibweisen. */
export const both = (e: Expr): Txt => txt(formulaText(e, 'de'), formulaText(e, 'en'));
const f = (link: string): Txt => both(read(link));
export const solve = (link: string, cells: Cells): Value => evaluate(read(link), (c, r) => cells[`${colName(c)}${r}`] ?? null);
const calc = (link: string, cells: Cells): number => {
  const v = solve(link, cells);
  if (typeof v !== 'number') throw new Error(`Aufgabe ohne Zahl: ${link}`);
  return v;
};
const between = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
/** Zellen zeilenweise als Angabe: „B2: 3   C2: 4“. */
function showCells(cells: Cells): Txt[] {
  const rows = new Map<string, string[]>();
  for (const [k, x] of Object.entries(cells)) rows.set(k[1]!, [...(rows.get(k[1]!) ?? []), `${k}: ${x}`]);
  return [...rows.entries()].sort(([a], [b]) => Number(a) - Number(b)).map(([, l]) => txt(l.join('   '), l.join('   ')));
}
const column = (letter: string, values: readonly number[]): Record<string, number> => Object.fromEntries(values.map((x, i) => [`${letter}${i + 2}`, x]));

/* ---------------- Grundniveau ---------------- */
const SIMPLE = ['=B2*C2', '=B2+C2*2', '=(B2+C2)*2', '=B2*C2-B3', '=(B2+B3)*C2'] as const;
function kindValue(rand: Rand, round: number): Draft {
  const link = SIMPLE[round % SIMPLE.length]!;
  const cells = { B2: between(rand, 3, 9), C2: between(rand, 2, 6), B3: between(rand, 1, 5) };
  const x = calc(link, cells);
  const put = (s: string) =>
    s
      .slice(1)
      .replace(/[BC][23]/g, (k) => String(cells[k as 'B2']))
      .replaceAll('*', ' · ')
      .replaceAll('+', ' + ')
      .replace(/-/g, ' − ');
  return { question: txt(`In D2 steht ${f(link).de}. Welcher Wert wird angezeigt?`, `D2 contains ${f(link).en}. Which value is shown?`), figure: showCells(cells), answer: x, solution: txt(`${put(link)} = ${x}`, `${put(link)} = ${x}`) };
}
const PURPOSE: readonly { q: Txt; o: readonly [string, string, string, string]; s: Txt }[] = [
  {
    q: txt('In B2 bis B6 stehen fünf Preise. Welche Formel zählt sie zusammen?', 'B2 to B6 hold five prices. Which formula adds them up?'),
    o: ['=SUM(B2:B6)', '=COUNT(B2:B6)', '=B2+B6', '=MAX(B2:B6)'],
    s: txt('SUMME addiert alle Zahlen im Bereich. ANZAHL zählt nur, wie viele es sind.', 'SUM adds all numbers in the range. COUNT only counts how many there are.'),
  },
  {
    q: txt('In B2 bis B6 stehen Sprungweiten. Welche Formel findet den weitesten Sprung?', 'B2 to B6 hold jump lengths. Which formula finds the longest jump?'),
    o: ['=MAX(B2:B6)', '=SUM(B2:B6)', '=MIN(B2:B6)', '=AVERAGE(B2:B6)'],
    s: txt('MAX liefert den größten Wert.', 'MAX gives the largest value.'),
  },
  {
    q: txt('B2 enthält einen Preis, C2 eine Anzahl. Welche Formel berechnet den Betrag?', 'B2 holds a price, C2 a number. Which formula works out the amount?'),
    o: ['=B2*C2', '=B2+C2', '=SUM(B2:C2)', '=B2/C2'],
    s: txt('Betrag = Preis mal Anzahl.', 'Amount = price times number.'),
  },
  {
    q: txt('In B2 bis B6 stehen Temperaturen. Welche Formel berechnet den Mittelwert?', 'B2 to B6 hold temperatures. Which formula works out the mean?'),
    o: ['=AVERAGE(B2:B6)', '=SUM(B2:B6)', '=(B2+B6)/2', '=COUNT(B2:B6)'],
    s: txt('MITTELWERT teilt die Summe durch die Anzahl der Zahlen.', 'AVERAGE divides the total by how many numbers there are.'),
  },
  {
    q: txt('Wie groß ist der Unterschied zwischen dem höchsten und dem kleinsten Wert in B2 bis B6?', 'How big is the difference between the highest and lowest value in B2 to B6?'),
    o: ['=MAX(B2:B6)-MIN(B2:B6)', '=B2-B6', '=MIN(B2:B6)-MAX(B2:B6)', '=MAX(B2:B6)'],
    s: txt('Größter Wert minus kleinster Wert.', 'Largest value minus smallest value.'),
  },
];
function kindPurpose(rand: Rand, round: number): Draft {
  const p = PURPOSE[round % PURPOSE.length]!;
  return { question: p.q, ...choice(p.o.map(f), rand), solution: p.s };
}
/** Kopieren: richtige Formel und typische Fehler. */
function copyTask(rand: Rand, link: string, from: string, dc: number, dr: number, wrong: readonly Expr[], why: Txt): Draft {
  const e = read(link);
  const right = shift(e, dc, dr);
  const to = `${colName(from.charCodeAt(0) - 65 + dc)}${Number(from[1]) + dr}`;
  return {
    question: txt(`In ${from} steht ${both(e).de}. Die Formel wird nach ${to} kopiert. Was steht dann in ${to}?`, `${from} contains ${both(e).en}. The formula is copied to ${to}. What does ${to} contain then?`),
    ...fourOf(both(right), wrong.map(both), rand),
    solution: txt(`${both(right).de}. ${why.de}`, `${both(right).en}. ${why.en}`),
  };
}
function kindCopy(rand: Rand, round: number): Draft {
  const link = ['=B2*C2', '=B2+C2', '=SUM(B2:C2)', '=C2-B2'][round % 4]!;
  const e = read(link);
  const down = round % 2 === 0;
  const n = down ? between(rand, 2, 4) : 1;
  const [dc, dr] = down ? [0, n] : [1, 0];
  return copyTask(
    rand,
    link,
    'D2',
    dc,
    dr,
    [e, shift(e, dr ? 1 : 0, dc ? 1 : 0), shift(e, dc, dr + 1), shift(e, 1, 1)],
    txt(down ? `Alle Zeilen wandern um ${n} mit.` : 'Alle Spalten wandern um eine mit.', down ? `All rows move along by ${n}.` : 'All columns move along by one.'),
  );
}
const RANGES = ['SUM', 'MAX', 'MIN', 'COUNT', 'AVERAGE'] as const;
function kindRange(rand: Rand, round: number): Draft {
  const fn = RANGES[round % RANGES.length]!;
  const values = shuffle([between(rand, 2, 6), between(rand, 7, 11), between(rand, 12, 16), between(rand, 17, 21)], rand);
  // Der Mittelwert soll glatt aufgehen
  if (fn === 'AVERAGE') values[0]! += (4 - (values.reduce((a, b) => a + b, 0) % 4)) % 4;
  const cells = column('B', values);
  const link = `=${fn}(B2:B5)`;
  const x = calc(link, cells);
  const sum = `${values.join(' + ')} = ${values.reduce((a, b) => a + b, 0)}`;
  const why: Record<(typeof RANGES)[number], Txt> = {
    SUM: txt(sum, sum),
    MAX: txt(`${x} ist die größte Zahl.`, `${x} is the largest number.`),
    MIN: txt(`${x} ist die kleinste Zahl.`, `${x} is the smallest number.`),
    COUNT: txt('Gezählt wird, wie viele Zahlen im Bereich stehen: 4.', 'It counts how many numbers are in the range: 4.'),
    AVERAGE: txt(`${sum}. Geteilt durch 4 ist das ${x}.`, `${sum}. Divided by 4 this is ${x}.`),
  };
  return { question: txt(`In B6 steht ${f(link).de}. Welcher Wert wird angezeigt?`, `B6 contains ${f(link).en}. Which value is shown?`), figure: showCells(cells), answer: x, solution: why[fn] };
}
const TESTS = ['>=', '>', '<', '<='] as const;
function kindIf(rand: Rand, round: number): Draft {
  const op = TESTS[round % TESTS.length]!;
  const limit = between(rand, 3, 8) * 5;
  // Ein Wert liegt immer genau auf der Grenze; mindestens zwei erfüllen die Bedingung
  const values = shuffle([limit, limit - between(rand, 1, 4), limit - 5, limit + between(rand, 1, 4), limit + 5], rand);
  const hits = values.filter((x) => solve(`=${x}${op}${limit}`, {}) === true);
  const link = (l: Lang) => (l === 'de' ? `=WENN(B2${op}${limit};"ja";"nein")` : `=IF(B2${op}${limit},"yes","no")`);
  return {
    question: txt(`In C2 steht ${link('de')}. Die Formel wird bis C6 kopiert. Wie oft steht dort „ja“?`, `C2 contains ${link('en')}. The formula is copied down to C6. How often does it say “yes”?`),
    figure: showCells(column('B', values)),
    answer: hits.length,
    solution: txt(
      `Die Bedingung stimmt bei ${hits.join(', ')}. Die Grenze ${limit} selbst zählt ${hits.includes(limit) ? 'mit' : 'nicht mit'}.`,
      `The condition holds for ${hits.join(', ')}. The limit ${limit} itself ${hits.includes(limit) ? 'counts' : 'does not count'}.`,
    ),
  };
}
const kindBasics = fact([
  {
    q: txt('Womit beginnt jede Formel?', 'What does every formula start with?'),
    o: [txt('mit =', 'with ='), txt('mit $', 'with $'), txt('mit #', 'with #'), txt('mit einem Buchstaben', 'with a letter')],
    s: txt('Ohne = ist der Inhalt nur Text oder eine Zahl.', 'Without = the content is just text or a number.'),
  },
  {
    q: txt('Welche Zelle steht in der dritten Spalte und in Zeile 5?', 'Which cell is in the third column and in row 5?'),
    o: [txt('C5', 'C5'), txt('E3', 'E3'), txt('5C', '5C'), txt('D5', 'D5')],
    s: txt('Erst die Spalte (A, B, C), dann die Zeile.', 'First the column (A, B, C), then the row.'),
  },
  {
    q: txt('Du änderst den Preis in B2. Was passiert mit D2, wenn dort =B2*C2 steht?', 'You change the price in B2. What happens to D2 if it contains =B2*C2?'),
    o: [txt('D2 wird sofort neu berechnet.', 'D2 is recalculated at once.'), txt('D2 bleibt gleich.', 'D2 stays the same.'), txt('Die Formel in D2 ändert sich.', 'The formula in D2 changes.'), txt('D2 wird gelöscht.', 'D2 is deleted.')],
    s: txt('Die Formel bleibt gleich, aber sie rechnet mit dem neuen Wert.', 'The formula stays the same, but it calculates with the new value.'),
  },
  {
    q: txt('Was bedeutet B2:B6?', 'What does B2:B6 mean?'),
    o: [txt('alle Zellen von B2 bis B6', 'all cells from B2 to B6'), txt('B2 geteilt durch B6', 'B2 divided by B6'), txt('nur B2 und B6', 'only B2 and B6'), txt('B2 minus B6', 'B2 minus B6')],
    s: txt('Der Doppelpunkt steht für einen Bereich. Geteilt wird mit /.', 'The colon stands for a range. Division is written with /.'),
  },
  {
    q: txt('Welches Diagramm zeigt am besten, wie sich die Temperatur im Lauf einer Woche ändert?', 'Which chart best shows how the temperature changes during a week?'),
    o: [txt('Liniendiagramm', 'line chart'), txt('Kreisdiagramm', 'pie chart'), txt('gar keins', 'none at all'), txt('eine einzige Säule', 'a single column')],
    s: txt('Eine Linie zeigt einen Verlauf.', 'A line shows a development over time.'),
  },
]);

/* ---------------- Erhöhtes Niveau ---------------- */
function kindLock(rand: Rand, round: number): Draft {
  const [link, dc, dr] = (
    [
      ['=B2*$F$1', 0, 3],
      ['=$A3*B$1', 2, 2],
      ['=B$2+$A3', 1, 1],
      ['=$B2*C$1', 1, 2],
    ] as const
  )[round % 4]!;
  const e = read(link);
  const plain = read(link.replaceAll('$', ''));
  return copyTask(
    rand,
    link,
    'C3',
    dc,
    dr,
    [e, shift(plain, dc, dr), shift(e, dr, dc), shift(e, dc + 1, dr + 1), shift(e, dc, dr + 1)],
    txt('Was hinter einem $ steht, bleibt. Alles andere wandert mit.', 'What follows a $ stays. Everything else moves along.'),
  );
}
function kindPostage(rand: Rand, round: number): Draft {
  const free = between(rand, 3, 6) * 10;
  const cost = between(rand, 3, 6);
  const b = between(rand, 5, 15);
  // Abwechselnd unter, genau auf und über der Grenze
  const c = free - b + [-between(rand, 1, 4), 0, between(rand, 1, 9)][round % 3]!;
  const link = `=IF(B2+B3>=${free};B2+B3;B2+B3+${cost})`;
  const cells = { B2: b, B3: c };
  const x = calc(link, cells);
  const sum = b + c;
  const ok = sum >= free;
  return {
    question: txt(`In B4 steht ${f(link).de}. Welcher Wert wird angezeigt?`, `B4 contains ${f(link).en}. Which value is shown?`),
    figure: showCells(cells),
    answer: x,
    solution: txt(
      `${b} + ${c} = ${sum}. ${sum} ≥ ${free} ist ${ok ? 'wahr' : 'falsch'}, also ${ok ? sum : `${sum} + ${cost} = ${x}`}.`,
      `${b} + ${c} = ${sum}. ${sum} ≥ ${free} is ${ok ? 'true' : 'false'}, so ${ok ? sum : `${sum} + ${cost} = ${x}`}.`,
    ),
  };
}
const NEEDS: readonly { q: Txt; o: readonly [string, string, string, string]; s: Txt }[] = [
  {
    q: txt('C2 bis C8: Preis aus Spalte B mal Faktor aus E1. Welche Formel in C2 lässt sich richtig nach unten kopieren?', 'C2 to C8: price from column B times factor from E1. Which formula in C2 can be copied down correctly?'),
    o: ['=B2*$E$1', '=B2*E1', '=$B$2*E1', '=$B$2*$E$1'],
    s: txt('Der Preis soll mitwandern, der Faktor in E1 muss bleiben.', 'The price should move along, the factor in E1 must stay.'),
  },
  {
    q: txt('Einmaleins: Zahlen stehen in Zeile 1 und in Spalte A. Welche Formel in B2 passt für die ganze Tabelle?', 'Times table: numbers are in row 1 and column A. Which formula in B2 fits the whole table?'),
    o: ['=$A2*B$1', '=A2*B1', '=$A$2*$B$1', '=A$2*$B1'],
    s: txt('Spalte A und Zeile 1 bleiben fest, der Rest wandert mit.', 'Column A and row 1 stay fixed, the rest moves along.'),
  },
  {
    q: txt('D2 bis D7: Anteil von Spalte B an der Summe in A8. Welche Formel in D2 lässt sich nach unten kopieren?', 'D2 to D7: share of column B in the total in A8. Which formula in D2 can be copied down?'),
    o: ['=B2/$A$8', '=B2/A8', '=$B$2/A8', '=$A$8/B2'],
    s: txt('Die Summe steht immer in derselben Zelle.', 'The total is always in the same cell.'),
  },
];
function kindNeed(rand: Rand, round: number): Draft {
  const p = NEEDS[round % NEEDS.length]!;
  return { question: p.q, ...choice(p.o.map(f), rand), solution: p.s };
}
function kindChain(rand: Rand, round: number): Draft {
  const values = [between(rand, 2, 9), between(rand, 2, 9), between(rand, 2, 9)];
  const k = between(rand, 2, 5);
  const link = ['=SUM(B2:B4)*C2', '=MAX(B2:B4)*C2-MIN(B2:B4)', '=(SUM(B2:B4)+C2)*2', '=COUNT(B2:B4)*C2+MAX(B2:B4)'][round % 4]!;
  const cells = { ...column('B', values), C2: k };
  const x = calc(link, cells);
  const sum = values[0]! + values[1]! + values[2]!;
  const [hi, lo] = [Math.max(...values), Math.min(...values)];
  const way = [`${sum} · ${k} = ${x}`, `${hi} · ${k} − ${lo} = ${x}`, `(${sum} + ${k}) · 2 = ${x}`, `3 · ${k} + ${hi} = ${x}`][round % 4]!;
  return { question: txt(`Welcher Wert kommt bei ${f(link).de} heraus?`, `Which value does ${f(link).en} give?`), figure: showCells(cells), answer: x, solution: txt(`Von innen nach außen: ${way}`, `From the inside out: ${way}`) };
}
const ERRORS: readonly { q: Txt; right: 'div' | 'value' | 'ref' | 'cycle'; s: Txt }[] = [
  {
    q: txt('In C2 steht =A2/B2. B2 ist leer. Was zeigt C2?', 'C2 contains =A2/B2. B2 is empty. What does C2 show?'),
    right: 'div',
    s: txt('Eine leere Zelle zählt als 0, und durch 0 kann man nicht teilen.', 'An empty cell counts as 0, and you cannot divide by 0.'),
  },
  {
    q: txt('In B2 steht das Wort „drei“, in C2 =B2*2. Was zeigt C2?', 'B2 contains the word “three”, C2 contains =B2*2. What does C2 show?'),
    right: 'value',
    s: txt('Mit einem Text kann man nicht rechnen.', 'You cannot calculate with a text.'),
  },
  {
    q: txt('In B2 steht =C2+1 und in C2 steht =B2+1. Was zeigen beide?', 'B2 contains =C2+1 and C2 contains =B2+1. What do both show?'),
    right: 'cycle',
    s: txt('Beide warten aufeinander: ein Zirkelbezug. Manche Programme zeigen stattdessen eine Warnung.', 'Both wait for each other: a circular reference. Some programs show a warning instead.'),
  },
  {
    q: txt('In B2 steht =A1. Die Formel wird nach A2 kopiert. Was zeigt A2?', 'B2 contains =A1. The formula is copied to A2. What does A2 show?'),
    right: 'ref',
    s: txt('Der Bezug müsste eine Spalte links von A zeigen. Die gibt es nicht.', 'The reference would have to point one column left of A. That does not exist.'),
  },
];
function kindError(rand: Rand, round: number): Draft {
  const e = ERRORS[round % ERRORS.length]!;
  const name = (k: (typeof e)['right']): Txt => ({ div: txt('#DIV/0!', '#DIV/0!'), value: txt('#WERT!', '#VALUE!'), ref: txt('#BEZUG!', '#REF!'), cycle: txt('#ZIRKEL!', '#CYCLE!') })[k];
  return { question: e.q, ...choice([name(e.right), ...(['div', 'value', 'ref', 'cycle'] as const).filter((k) => k !== e.right).map(name)], rand), solution: e.s };
}
const kindExpert = fact([
  {
    q: txt('Warum schreibt man in eine Formel lieber B2 als die Zahl 3?', 'Why is it better to write B2 in a formula than the number 3?'),
    o: [
      txt('Ändert sich der Wert in B2, stimmt das Ergebnis weiter.', 'If the value in B2 changes, the result is still right.'),
      txt('Der Computer rechnet mit Zahlen langsamer.', 'The computer is slower with numbers.'),
      txt('Zahlen sind in Formeln verboten.', 'Numbers are forbidden in formulas.'),
      txt('B2 braucht weniger Platz.', 'B2 takes less space.'),
    ],
    s: txt('Zahlen in Formeln muss man bei jeder Änderung von Hand anpassen.', 'Numbers in formulas have to be adapted by hand at every change.'),
  },
  {
    q: txt('Was hält das $ in B$2 fest?', 'What does the $ in B$2 fix?'),
    o: [txt('nur die Zeile 2', 'only row 2'), txt('nur die Spalte B', 'only column B'), txt('Zeile und Spalte', 'row and column'), txt('den Wert in der Zelle', 'the value in the cell')],
    s: txt('Das $ hält fest, was direkt dahinter steht.', 'The $ fixes what comes directly after it.'),
  },
  {
    q: txt('Eine Säule sieht doppelt so hoch aus wie die andere, die Werte sind aber 24 und 27. Woran liegt das?', 'One column looks twice as high as the other, but the values are 24 and 27. Why?'),
    o: [
      txt('Die Achse beginnt nicht bei 0.', 'The axis does not start at 0.'),
      txt('Die Säulen sind zu breit.', 'The columns are too wide.'),
      txt('Die Werte wurden addiert.', 'The values were added.'),
      txt('Ein Säulendiagramm zeigt nur Anteile.', 'A column chart only shows shares.'),
    ],
    s: txt('Beginnt die Achse zum Beispiel bei 21, bleiben nur 3 und 6 übrig.', 'If the axis starts at 21, for example, only 3 and 6 are left.'),
  },
  {
    q: txt('In B2 bis B5 stehen 4, 6 und 8, eine Zelle ist leer. Was ergibt der Mittelwert dieses Bereichs?', 'B2 to B5 hold 4, 6 and 8, one cell is empty. What is the average of this range?'),
    o: [txt('6', '6'), txt('4,5', '4.5'), txt('18', '18'), txt('8', '8')],
    s: txt('Leere Zellen werden übergangen: 18 : 3 = 6.', 'Empty cells are skipped: 18 ÷ 3 = 6.'),
  },
  {
    q: txt('Was wird bei einer Kette von Funktionen zuerst berechnet?', 'In a chain of functions, what is calculated first?'),
    o: [txt('die innerste Funktion', 'the innermost function'), txt('die äußerste Funktion', 'the outermost function'), txt('die längste Funktion', 'the longest function'), txt('alle gleichzeitig', 'all at the same time')],
    s: txt('Das Ergebnis der inneren Funktion ist die Eingabe der äußeren.', 'The result of the inner function is the input of the outer one.'),
  },
]);

const MAKERS: readonly Maker[] = [kindValue, kindPurpose, kindCopy, kindRange, kindIf, kindBasics, kindLock, kindPostage, kindNeed, kindChain, kindError, kindExpert];

export function makeTask(n: number): Task {
  const i = (Math.max(1, Math.floor(n)) - 1) % TASK_COUNT;
  const round = Math.floor((Math.max(1, Math.floor(n)) - 1) / TASK_COUNT);
  const draft = MAKERS[i]!(seededRandom(n * 157 + 31), round);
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
