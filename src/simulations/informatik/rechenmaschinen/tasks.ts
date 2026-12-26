/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { EVENTS } from './history';
import { addSteps, beadsUsed, binary, BITS, digitsOf, napierRow, relayAdd, relaysOn, turnsFor } from './model';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Angaben in fester Schriftbreite. */
  figure: readonly (string | Txt)[] | null;
  /** Zahl, die ein gezeichneter Abakus zeigt. */
  abacus?: number;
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
const big = (n: number): Txt => txt(n > 9999 ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f') : String(n), n > 9999 ? String(n).replace(/\B(?=(\d{3})+$)/g, ',') : String(n));

/* ---------------- Grundniveau ---------------- */
/** Zahl am Abakus ablesen. */
function kindRead(rand: Rand, round: number): Draft {
  const n = round % 2 ? between(rand, 1000, 9999) : between(rand, 100, 999);
  return {
    question: txt('Welche Zahl zeigt der Abakus? Nur Perlen am Steg zählen.', 'Which number does the abacus show? Only beads at the bar count.'),
    abacus: n,
    answer: n,
    solution: txt(`Die Fünferperle zählt 5, jede Einerperle 1. Ziffern: ${digitsOf(n).join(', ')}, also ${n}.`, `The five bead counts 5, every one bead 1. Digits: ${digitsOf(n).join(', ')}, so ${n}.`),
  };
}
/** Überträge zählen. */
function kindCarries(rand: Rand, round: number): Draft {
  let [a, b] = [0, 0];
  do [a, b] = round % 2 ? [between(rand, 1000, 8999), between(rand, 100, 999)] : [between(rand, 100, 899), between(rand, 100, 899)];
  while (!addSteps(a, b).some((s) => s.carry));
  const n = addSteps(a, b).filter((s) => s.carry).length;
  return {
    question: txt(
      `Du addierst ${a} + ${b} Stelle für Stelle von rechts. Wie oft ergeben zwei Ziffern (mit Übertrag) mindestens 10?`,
      `You add ${a} + ${b} place by place from the right. How often do two digits (with carry) make at least 10?`,
    ),
    answer: n,
    solution: txt(`${n}-mal. Ergebnis: ${a + b}.`, `${n} ${n === 1 ? 'time' : 'times'}. Result: ${a + b}.`),
  };
}
/** Rechenstäbchen: Diagonalen addieren. */
function kindRods(rand: Rand, round: number): Draft {
  // Ohne Nullen und Einsen, sonst sind die Felder zu leicht
  const digit = () => between(rand, 2, 9);
  const n = (round % 2 ? 100 * digit() : 0) + 10 * digit() + digit();
  const f = between(rand, 3, 9);
  const row = napierRow(n, f);
  const cells = row.cells.map((c) => `${c.tens}/${c.ones}`).join('   ');
  return {
    question: txt(
      `Zeile ${f} der Stäbchen für ${n}: In jedem Feld stehen Zehner/Einer. Addiere die Diagonalen. Welche Zahl kommt heraus?`,
      `Row ${f} of the rods for ${n}: every field shows tens/ones. Add the diagonals. Which number comes out?`,
    ),
    figure: [same(cells)],
    answer: row.product,
    solution: txt(`${n} · ${f} = ${row.product}. Von rechts: ${row.diagonals.map((d) => d.digit).join(', ')}.`, `${n} · ${f} = ${row.product}. From the right: ${row.diagonals.map((d) => d.digit).join(', ')}.`),
  };
}
/** Umdrehungen mit und ohne Schlitten. */
function kindTurns(rand: Rand, round: number): Draft {
  const f = between(rand, 12, 49);
  const n = between(rand, 12, 98);
  if (round % 2 === 0)
    return {
      question: txt(
        `Du rechnest ${n} · ${f} mit der Staffelwalze und verschiebst den Schlitten. Wie viele Umdrehungen brauchst du insgesamt?`,
        `You calculate ${n} · ${f} with the stepped drum and shift the carriage. How many turns do you need in total?`,
      ),
      answer: turnsFor(f),
      solution: txt(`${f % 10} für die Einer und ${Math.floor(f / 10)} für die Zehner: ${turnsFor(f)}.`, `${f % 10} for the ones and ${Math.floor(f / 10)} for the tens: ${turnsFor(f)}.`),
    };
  const k = between(rand, 3, 9);
  return {
    question: txt(
      `Eingestellt ist ${n}, alles andere steht auf 0. Du drehst ${k}-mal, ohne den Schlitten zu verschieben. Was zeigt das Ergebniswerk?`,
      `${n} is set, everything else is 0. You turn ${k} times without shifting the carriage. What does the result show?`,
    ),
    answer: n * k,
    solution: txt(`Jede Umdrehung addiert ${n}: ${k} · ${n} = ${n * k}.`, `Every turn adds ${n}: ${k} · ${n} = ${n * k}.`),
  };
}
/** Ältester von vier Meilensteinen. */
function kindOldest(rand: Rand, round: number): Draft {
  const list = shuffle(EVENTS, rand).slice(0, 4);
  const late = round % 2 === 1;
  const sorted = [...list].sort((a, b) => (late ? b.year - a.year : a.year - b.year));
  const order = [...list].sort((a, b) => a.year - b.year);
  const say = (l: 'de' | 'en') => order.map((e) => `${e.name[l]} (${e.when[l]})`).join(', ');
  return {
    question: late ? txt('Was kam zuletzt?', 'Which came last?') : txt('Was kam zuerst?', 'Which came first?'),
    ...choice(
      sorted.map((e) => e.name),
      rand,
    ),
    solution: txt(`Reihenfolge: ${say('de')}.`, `Order: ${say('en')}.`),
  };
}
const IDEAS: readonly Fact[] = [
  {
    q: txt('Wie multipliziert eine Maschine mit Staffelwalze?', 'How does a machine with a stepped drum multiply?'),
    o: [
      txt('Sie addiert dieselbe Zahl immer wieder.', 'It adds the same number again and again.'),
      txt('Sie liest das Ergebnis aus einer Tabelle ab.', 'It reads the result from a table.'),
      txt('Sie schaltet Strom mit Relais.', 'It switches current with relays.'),
      txt('Sie schätzt das Ergebnis.', 'It estimates the result.'),
    ],
    s: txt('Jede Umdrehung addiert die eingestellte Zahl. Der Schlitten verschiebt sie auf die nächste Stelle.', 'Every turn adds the number set. The carriage shifts it to the next place.'),
  },
  {
    q: txt('Was macht der Abakus selbst?', 'What does the abacus do by itself?'),
    o: [
      txt('Er merkt sich die Zahl. Rechnen musst du.', 'It keeps the number. You do the calculating.'),
      txt('Er gibt den Übertrag von allein weiter.', 'It passes on the carry by itself.'),
      txt('Er multipliziert mit einer Kurbel.', 'It multiplies with a crank.'),
      txt('Er zeigt Fehler an.', 'It shows mistakes.'),
    ],
    s: txt('Auch der Übertrag ist beim Abakus Handarbeit. Erst Maschinen mit Zahnrädern geben ihn selbst weiter.', 'On the abacus even the carry is done by hand. Only machines with gear wheels pass it on by themselves.'),
  },
  {
    q: txt('Was ist ein Relais?', 'What is a relay?'),
    o: [
      txt('ein Schalter, den ein Elektromagnet bewegt', 'a switch moved by an electromagnet'),
      txt('ein Zahnrad mit zehn Zähnen', 'a gear wheel with ten teeth'),
      txt('eine Lampe, die Zahlen speichert', 'a lamp that stores numbers'),
      txt('eine Karte mit Löchern', 'a card with holes'),
    ],
    s: txt('Fließt Strom durch die Spule, zieht sie den Schalter an.', 'When current flows through the coil, it pulls the switch.'),
  },
  {
    q: txt('Wofür standen die Löcher in einer Lochkarte?', 'What did the holes in a punched card stand for?'),
    o: [
      txt('für Angaben, zum Beispiel Alter oder Beruf', 'for data, for example age or occupation'),
      txt('für Fehler beim Drucken', 'for printing errors'),
      txt('für die Farbe der Karte', 'for the colour of the card'),
      txt('für nichts, sie sparten Papier', 'for nothing, they saved paper'),
    ],
    s: txt('Durch ein Loch schließt sich ein Stromkreis, und ein Zähler rückt weiter.', 'Through a hole a circuit closes and a counter moves on.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
/** Dualzahlen im Relais-Addierer. */
function kindBinary(rand: Rand, round: number): Draft {
  const [a, b] = [between(rand, 3, 15), between(rand, 3, 15)];
  const fig = [same(`A  ${binary(a, BITS)}`), same(`B  ${binary(b, BITS)}`)];
  if (round % 2 === 0)
    return {
      question: txt('Der Relais-Addierer bekommt diese Dualzahlen. Welche Summe entsteht? Gib sie als Dezimalzahl an.', 'The relay adder gets these binary numbers. What is the sum? Give it as a decimal number.'),
      figure: fig,
      answer: a + b,
      solution: txt(`${a} + ${b} = ${a + b}, dual ${binary(a + b, BITS)}.`, `${a} + ${b} = ${a + b}, in binary ${binary(a + b, BITS)}.`),
    };
  const n = relayAdd(a, b).filter((s) => s.carryOut).length;
  if (!n) return kindBinary(rand, round);
  return {
    question: txt('An wie vielen der vier Stellen entsteht ein Übertrag?', 'At how many of the four places is there a carry?'),
    figure: fig,
    answer: n,
    solution: txt(
      `Von rechts sind es ${relayAdd(a, b)
        .map((s) => s.level)
        .join(', ')} Einsen je Stelle. Ab 2 entsteht ein Übertrag: ${n}.`,
      `From the right there are ${relayAdd(a, b)
        .map((s) => s.level)
        .join(', ')} ones per place. From 2 on there is a carry: ${n}.`,
    ),
  };
}
/** Angezogene Relais. */
function kindPulled(rand: Rand): Draft {
  const [a, b] = [between(rand, 1, 15), between(rand, 1, 15)];
  const list = relayAdd(a, b).map((s) => s.a + s.b + s.carryIn);
  return {
    question: txt(
      'Jede Stelle hat drei Relais: für A, für B und für den Übertrag von rechts. Wie viele ziehen bei dieser Rechnung insgesamt an?',
      'Every place has three relays: for A, for B and for the carry from the right. How many are switched on in total for this addition?',
    ),
    figure: [same(`A  ${binary(a, BITS)}`), same(`B  ${binary(b, BITS)}`)],
    answer: relaysOn(a, b),
    solution: txt(`Von rechts: ${list.join(' + ')} = ${relaysOn(a, b)}.`, `From the right: ${list.join(' + ')} = ${relaysOn(a, b)}.`),
  };
}
/** Geschickt kurbeln: mit Rückwärtsdrehen. */
function kindClever(rand: Rand, round: number): Draft {
  const n = between(rand, 12, 98);
  if (round % 2 === 0) {
    // Bis 49 ist der Weg über den nächsten Zehner der kürzeste
    const f = 10 * between(rand, 1, 4) + 9;
    const up = Math.floor(f / 10) + 1;
    return {
      question: txt(
        `Du rechnest ${n} · ${f} und darfst auch rückwärts drehen (abziehen). Wie viele Umdrehungen brauchst du mindestens?`,
        `You calculate ${n} · ${f} and may also turn backwards (subtract). What is the smallest number of turns you need?`,
      ),
      answer: up + 1,
      solution: txt(
        `${f} = ${up} · 10 − 1: ${up} Umdrehungen bei den Zehnern und eine rückwärts bei den Einern, zusammen ${up + 1} statt ${turnsFor(f)}.`,
        `${f} = ${up} · 10 − 1: ${up} turns at the tens and one backwards at the ones, ${up + 1} together instead of ${turnsFor(f)}.`,
      ),
    };
  }
  const f = 100 * between(rand, 1, 4) + 10 * between(rand, 0, 4) + between(rand, 1, 4);
  return {
    question: txt(`Wie viele Umdrehungen spart der Schlitten bei ${n} · ${f} gegenüber dem Drehen ohne Verschieben?`, `How many turns does the carriage save for ${n} · ${f} compared with turning without shifting?`),
    answer: f - turnsFor(f),
    solution: txt(`Ohne Schlitten ${f}, mit Schlitten ${turnsFor(f)}: ${f - turnsFor(f)} weniger.`, `Without the carriage ${f}, with it ${turnsFor(f)}: ${f - turnsFor(f)} fewer.`),
  };
}
const HISTORY: readonly Fact[] = [
  {
    q: txt('Was war an Elektronenröhren gegenüber Relais neu?', 'What was new about valves compared with relays?'),
    o: [
      txt('Sie schalten ohne bewegte Teile und deshalb viel schneller.', 'They switch without moving parts and therefore much faster.'),
      txt('Sie brauchen keinen Strom.', 'They need no electricity.'),
      txt('Sie rechnen mit Zahnrädern.', 'They calculate with gear wheels.'),
      txt('Sie speichern Lochkarten.', 'They store punched cards.'),
    ],
    s: txt('Ein Relais muss einen Schalter bewegen. In der Röhre steuern Spannungen den Strom direkt.', 'A relay has to move a switch. In a valve, voltages control the current directly.'),
  },
  {
    q: txt('Was machte die geplante Analytische Maschine zu einem Vorläufer des Computers?', 'What made the planned Analytical Engine a forerunner of the computer?'),
    o: [
      txt('Rechenwerk, Speicher und ein austauschbares Programm', 'a calculating unit, a store and an exchangeable program'),
      txt('Sie war elektrisch.', 'It was electric.'),
      txt('Sie passte in eine Tasche.', 'It fitted into a pocket.'),
      txt('Sie wurde in Büros viel benutzt.', 'It was widely used in offices.'),
    ],
    s: txt('Das Programm sollte auf Lochkarten stehen. Fertig gebaut wurde sie nie.', 'The program was to be on punched cards. It was never completed.'),
  },
  {
    q: txt('Warum passt das Dualsystem gut zu Relais?', 'Why does the binary system suit relays?'),
    o: [
      txt('Ein Relais hat zwei Zustände: angezogen oder nicht.', 'A relay has two states: on or off.'),
      txt('Dualzahlen sind kürzer als Dezimalzahlen.', 'Binary numbers are shorter than decimal numbers.'),
      txt('Relais haben zehn Stellungen.', 'Relays have ten positions.'),
      txt('Mit Dualzahlen gibt es keinen Übertrag.', 'With binary numbers there is no carry.'),
    ],
    s: txt('Zwei Zustände stehen für 0 und 1. Auch Transistoren in heutigen Chips schalten so.', 'Two states stand for 0 and 1. Transistors in today’s chips switch like this too.'),
  },
  {
    q: txt('Warum sprechen Fachleute nicht von einer einzigen Erfinderin oder einem einzigen Erfinder des Computers?', 'Why do experts not speak of one single inventor of the computer?'),
    o: [
      txt('Viele Menschen in mehreren Ländern trugen Teile bei.', 'Many people in several countries contributed parts.'),
      txt('Niemand weiß, wann er entstand.', 'Nobody knows when it came about.'),
      txt('Er wurde zufällig gefunden.', 'It was found by accident.'),
      txt('Alle Namen sind geheim.', 'All names are secret.'),
    ],
    s: txt('Mechanik, Lochkarten, Relais, Röhren und Transistoren haben jeweils eine eigene Geschichte.', 'Mechanics, punched cards, relays, valves and transistors each have their own history.'),
  },
];
/** Wie viele Perlen liegen an? */
function kindBeads(rand: Rand, round: number): Draft {
  if (round % 2 === 0) {
    const n = between(rand, 1000, 99999);
    return {
      question: txt(`Wie viele Perlen liegen am Steg an, wenn der Abakus ${big(n).de} zeigt?`, `How many beads touch the bar when the abacus shows ${big(n).en}?`),
      answer: beadsUsed(n),
      solution: txt(
        `Je Ziffer: ${digitsOf(n)
          .map((d) => beadsUsed(d))
          .join(' + ')} = ${beadsUsed(n)}.`,
        `Per digit: ${digitsOf(n)
          .map((d) => beadsUsed(d))
          .join(' + ')} = ${beadsUsed(n)}.`,
      ),
    };
  }
  const k = between(rand, 2, 5);
  return {
    question: txt(`Was ist die größte Zahl, die ein Abakus mit ${k} Stäben zeigen kann?`, `What is the largest number an abacus with ${k} rods can show?`),
    answer: 10 ** k - 1,
    solution: txt(`Jeder Stab zeigt höchstens 9 (5 + 4): ${big(10 ** k - 1).de}.`, `Every rod shows 9 at most (5 + 4): ${big(10 ** k - 1).en}.`),
  };
}
/** Rechnen mit Angaben aus der Zeitleiste. */
function kindNumbers(rand: Rand, round: number): Draft {
  const dated = EVENTS.filter((e) => e.year > 0);
  if (round % 2 === 0) {
    const i = between(rand, 0, dated.length - 2);
    const [a, b] = [dated[i]!, dated[between(rand, i + 1, dated.length - 1)]!];
    return {
      question: txt(`${a.name.de}: ${a.year}. ${b.name.de}: ${b.year}. Wie viele Jahre liegen dazwischen?`, `${a.name.en}: ${a.year}. ${b.name.en}: ${b.year}. How many years are there between them?`),
      answer: b.year - a.year,
      solution: txt(`${b.year} − ${a.year} = ${b.year - a.year} Jahre`, `${b.year} − ${a.year} = ${b.year - a.year} years`),
    };
  }
  const k = 20 * between(rand, 2, 9);
  return {
    question: txt(
      `Die Z3 brauchte für eine Multiplikation etwa 3 Sekunden. Wie viele Minuten dauern ${k} Multiplikationen hintereinander?`,
      `The Z3 needed about 3 seconds for one multiplication. How many minutes do ${k} multiplications in a row take?`,
    ),
    answer: (k * 3) / 60,
    solution: txt(`${k} · 3 s = ${k * 3} s = ${(k * 3) / 60} min`, `${k} · 3 s = ${k * 3} s = ${(k * 3) / 60} min`),
  };
}

const MAKERS: readonly Maker[] = [kindRead, kindCarries, kindRods, kindTurns, kindOldest, fact(IDEAS), kindBinary, kindPulled, kindClever, fact(HISTORY), kindBeads, kindNumbers];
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
