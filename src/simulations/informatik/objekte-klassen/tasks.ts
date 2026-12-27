/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { BLUEPRINTS, callOf, constructText } from './classes';
import type { Lang } from './common';
import { attrsWithOrigin, callText, FAMILIES, lookup, objectName } from './family';
import { inRange, rangeText, RELATIONS } from './links';
import { reachable, runScript } from './refs';
import { say } from './words';

export const TASK_COUNT = 12;
export const BASIC = 6;

export type Figure =
  | { k: 'code'; lines: readonly string[]; mark?: number }
  | { k: 'class'; name: string; attrs: readonly string[]; methods: readonly string[] }
  | { k: 'object'; title: string; rows: readonly (readonly [string, string])[] }
  | { k: 'tree'; family: number }
  | { k: 'line'; relation: number };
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
/** Code in beiden Sprachen. */
const both = (code: string): Txt => txt(say(code, 'de'), say(code, 'en'));
/** Text mit eingesetztem Code je Sprache. */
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
const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));

/* ---------------- Grundniveau ---------------- */
const FACTS: readonly { q: Txt; o: readonly Txt[]; s: Txt }[] = [
  {
    q: txt('Was ist eine Klasse?', 'What is a class?'),
    o: [txt('ein Bauplan für Objekte', 'a blueprint for objects'), txt('ein einzelnes Objekt', 'a single object'), txt('der Wert eines Attributs', 'the value of an attribute'), txt('eine Liste aller Objekte', 'a list of all objects')],
    s: txt('Die Klasse legt fest, welche Attribute und Methoden ihre Objekte haben. Die Werte hat erst das Objekt.', 'The class defines which attributes and methods its objects have. Only the object has values.'),
  },
  {
    q: txt('Was haben zwei Objekte derselben Klasse immer gemeinsam?', 'What do two objects of the same class always have in common?'),
    o: [
      txt('welche Attribute und Methoden es gibt', 'which attributes and methods there are'),
      txt('alle Attributwerte', 'all attribute values'),
      txt('den Namen der Variablen', 'the name of the variable'),
      txt('den Speicherplatz', 'the place in memory'),
    ],
    s: txt('Der Bauplan ist gleich, die Werte dürfen verschieden sein.', 'The blueprint is the same, the values may differ.'),
  },
  {
    q: txt('Was macht eine Methode?', 'What does a method do?'),
    o: [
      txt('Sie beschreibt, was ein Objekt tun kann.', 'It describes what an object can do.'),
      txt('Sie speichert einen Wert.', 'It stores a value.'),
      txt('Sie legt eine neue Klasse an.', 'It creates a new class.'),
      txt('Sie ändert alle Objekte der Klasse.', 'It changes all objects of the class.'),
    ],
    s: txt('Eine Methode gehört zur Klasse, wirkt beim Aufruf aber nur auf das Objekt vor dem Punkt.', 'A method belongs to the class, but a call only affects the object before the dot.'),
  },
  {
    q: txt('Wie viele Objekte kann man aus einer Klasse erzeugen?', 'How many objects can be created from one class?'),
    o: [txt('beliebig viele', 'as many as you like'), txt('genau eins', 'exactly one'), txt('so viele, wie sie Attribute hat', 'as many as it has attributes'), txt('keins', 'none')],
    s: txt('Ein Bauplan reicht für beliebig viele Objekte.', 'One blueprint is enough for any number of objects.'),
  },
  {
    q: txt('Was macht der Konstruktor?', 'What does the constructor do?'),
    o: [
      txt('Er setzt die Startwerte eines neuen Objekts.', 'It sets the starting values of a new object.'),
      txt('Er löscht ein Objekt.', 'It deletes an object.'),
      txt('Er zeichnet das Klassendiagramm.', 'It draws the class diagram.'),
      txt('Er vergleicht zwei Objekte.', 'It compares two objects.'),
    ],
    s: txt('In Python heißt er __init__ und läuft bei jedem Erzeugen genau einmal.', 'In Python it is called __init__ and runs exactly once for every new object.'),
  },
];
function kindFacts(rand: Rand, round: number): Draft {
  const f = FACTS[round % FACTS.length]!;
  return { question: f.q, ...choice(f.o, rand), solution: f.s };
}
function kindState(rand: Rand, round: number): Draft {
  if (round % 2) {
    const [r, x] = [pick([5, 10, 20], rand), int(rand, 3, 9) * 10];
    const moves = int(rand, 2, 4);
    const lines = [...Array.from({ length: moves }, () => 'sonne.verschiebe(10, 0)'), 'sonne.skaliere(2)'];
    return {
      figure: {
        k: 'object',
        title: 'sonne: Kreis',
        rows: [
          ['x', String(x)],
          ['y', '80'],
          ['radius', String(r)],
          ['farbe', '"orange"'],
        ],
      },
      question: mix(
        (c) => `Nacheinander wird ${moves}-mal ${c(lines[0]!)} und einmal ${c('sonne.skaliere(2)')} aufgerufen. Welchen Wert hat x danach?`,
        (c) => `${c(lines[0]!)} is called ${moves} times, then ${c('sonne.skaliere(2)')} once. What is the value of x afterwards?`,
      ),
      answer: x + 10 * moves,
      solution: mix(
        (c) => `Jedes ${c('verschiebe')}(10, 0) erhöht x um 10: ${x} + ${moves} · 10 = ${x + 10 * moves}. ${c('skaliere')} ändert nur den Radius.`,
        (c) => `Each ${c('verschiebe')}(10, 0) increases x by 10: ${x} + ${moves} · 10 = ${x + 10 * moves}. ${c('skaliere')} only changes the radius.`,
      ),
    };
  }
  const [start, plus, minus] = [int(rand, 1, 6) * 10, int(rand, 1, 5) * 10, int(rand, 1, 9) * 10];
  const mid = start + plus;
  const end = minus <= mid ? mid - minus : mid;
  return {
    figure: { k: 'code', lines: [`k = Konto("Ada", ${start})`, `k.einzahlen(${plus})`, `k.abheben(${minus})`, 'print(k.stand)'] },
    question: mix(
      (c) => `${c('abheben')} tut nichts, wenn zu wenig Geld da ist. Was wird ausgegeben?`,
      (c) => `${c('abheben')} does nothing if there is not enough money. What is printed?`,
    ),
    answer: end,
    solution:
      minus <= mid
        ? txt(`${start} + ${plus} = ${mid}, dann ${mid} − ${minus} = ${end}.`, `${start} + ${plus} = ${mid}, then ${mid} − ${minus} = ${end}.`)
        : txt(`${start} + ${plus} = ${mid}. ${minus} ist mehr als ${mid}, also bleibt der Stand bei ${mid}.`, `${start} + ${plus} = ${mid}. ${minus} is more than ${mid}, so the balance stays at ${mid}.`),
  };
}
const TERMS = {
  cls: txt('eine Klasse', 'a class'),
  obj: txt('ein Objekt', 'an object'),
  attr: txt('ein Attribut', 'an attribute'),
  value: txt('ein Attributwert', 'an attribute value'),
  method: txt('eine Methode', 'a method'),
} as const;
function kindTerm(rand: Rand, round: number): Draft {
  const b = BLUEPRINTS[round % BLUEPRINTS.length]!;
  const which = pick(['cls', 'obj', 'attr', 'value', 'method'] as const, rand);
  const name = b.cls.toLowerCase();
  const word = { cls: b.cls, obj: name, attr: b.attrs[0]![0], value: `"${String(b.starts[0]![0])}"`, method: b.methods[1]!.name }[which];
  const wrong = (['cls', 'obj', 'attr', 'value', 'method'] as const).filter((k) => k !== which);
  const why = {
    cls: txt('Nach dem Gleichheitszeichen steht mit Großbuchstaben die Klasse, aus der das Objekt entsteht.', 'After the equals sign, the class from which the object is made starts with a capital letter.'),
    obj: txt('Die Variable steht für das eine Objekt, das gerade erzeugt wurde.', 'The variable stands for the one object that has just been created.'),
    attr: txt('Nach dem Punkt ohne Klammern steht ein Attribut.', 'After the dot, without brackets, comes an attribute.'),
    value: txt('Das ist der Inhalt des Attributs bei genau diesem Objekt.', 'This is the content of the attribute in exactly this object.'),
    method: txt('Nach dem Punkt mit Klammern steht eine Methode.', 'After the dot, with brackets, comes a method.'),
  }[which];
  return {
    figure: { k: 'code', lines: [`${name} = ${constructText(b, 0)}`, `print(${name}.${b.attrs[0]![0]})`, `${name}.${callOf(b.methods[1]!)}`] },
    question: mix(
      (c) => `Was ist ${c(word)} in diesem Programm?`,
      (c) => `What is ${c(word)} in this program?`,
    ),
    ...choice(
      [
        TERMS[which],
        ...shuffle(wrong, rand)
          .slice(0, 3)
          .map((k) => TERMS[k]),
      ],
      rand,
    ),
    solution: why,
  };
}
function kindCall(rand: Rand, round: number): Draft {
  const jobs = [
    {
      goal: ['Die Sonne soll um 10 nach rechts rücken.', 'The sun should move 10 to the right.'],
      o: ['sonne.verschiebe(10, 0)', 'sonne.verschiebe(0, 10)', 'verschiebe.sonne(10, 0)', 'Kreis.sonne(10, 0)'],
      s: ['Erst das Objekt, dann Punkt, Methode und Klammern. Der erste Wert ändert x, der zweite y.', 'First the object, then dot, method and brackets. The first value changes x, the second y.'],
    },
    {
      goal: ['Der Baum soll orange werden.', 'The tree should turn orange.'],
      o: ['baum.setze_farbe("orange")', 'baum.setze_farbe = "orange"', 'setze_farbe.baum("orange")', 'baum("orange")'],
      s: ['Eine Methode wird mit Klammern aufgerufen, der neue Wert steht darin.', 'A method is called with brackets, and the new value goes inside.'],
    },
    {
      goal: ['Auf konto2 sollen 20 Euro eingezahlt werden.', '20 euros should be paid into account2.'],
      o: ['konto2.einzahlen(20)', 'Konto.einzahlen(20)', 'konto1.einzahlen(20)', 'einzahlen(konto2.20)'],
      s: ['Vor dem Punkt steht das Objekt, das sich ändern soll, nicht die Klasse.', 'Before the dot comes the object that should change, not the class.'],
    },
    {
      goal: ['Eine neue rote Lampe soll entstehen.', 'A new red lamp should be created.'],
      o: ['a = Lampe("rot")', 'a.Lampe("rot")', 'a = lampe.rot', 'Lampe = a("rot")'],
      s: ['Der Klassenname mit Klammern erzeugt ein Objekt. Die Variable merkt sich den Verweis darauf.', 'The class name with brackets creates an object. The variable keeps the reference to it.'],
    },
  ] as const;
  const j = jobs[round % jobs.length]!;
  return { question: txt(`${j.goal[0]} Welcher Aufruf passt?`, `${j.goal[1]} Which call fits?`), ...choice(j.o.map(both), rand), solution: txt(j.s[0], j.s[1]) };
}
function kindAlias(rand: Rand, round: number): Draft {
  const [c1, c2] = shuffle(['rot', 'blau', 'grün', 'lila'], rand);
  const alias = round % 2 === 0;
  const lines = [`a = Lampe("${c1}")`, alias ? 'b = a' : `b = Lampe("${c1}")`, `b.setze_farbe("${c2}")`, 'print(a.farbe)'];
  const out = runScript(lines).at(-1)!.output[0]!;
  const others = ['rot', 'blau', 'grün', 'lila'].filter((x) => x !== out && x !== c1 && x !== c2);
  return {
    figure: { k: 'code', lines },
    question: txt('Was wird ausgegeben?', 'What is printed?'),
    ...choice([out, out === c1 ? c2! : c1!, others[0]!, 'None'].map(both), rand),
    solution: alias
      ? txt('Mit b = a zeigen beide Namen auf dieselbe Lampe. Die Änderung über b sieht man auch über a.', 'With b = a both names point to the same lamp. The change made via b is also seen via a.')
      : txt('Hier gibt es zwei Lampen. Die Änderung an b betrifft a nicht.', 'Here there are two lamps. Changing b does not affect a.'),
  };
}
function kindDiagram(rand: Rand, round: number): Draft {
  const b = BLUEPRINTS[(round + 1) % BLUEPRINTS.length]!;
  const figure: Figure = { k: 'class', name: b.cls, attrs: b.attrs.map(([a, t]) => `${a}: ${t}`), methods: b.methods.map((m) => `${m.name}(${m.params})`) };
  if (round % 2) {
    const n = int(rand, 2, 6);
    const a = b.attrs.length;
    return {
      figure,
      question: mix(
        (c) => `Aus der Klasse ${c(b.cls)} entstehen ${n} Objekte. Wie viele Attributwerte werden insgesamt gespeichert?`,
        (c) => `${n} objects are created from the class ${c(b.cls)}. How many attribute values are stored in total?`,
      ),
      answer: n * a,
      solution: txt(
        `Jedes Objekt speichert alle ${a} Attribute für sich: ${n} · ${a} = ${n * a}. Die Methoden stehen nur einmal in der Klasse.`,
        `Every object stores all ${a} attributes for itself: ${n} · ${a} = ${n * a}. The methods are kept only once in the class.`,
      ),
    };
  }
  const right = pick(b.methods, rand);
  return {
    figure,
    question: txt('Welcher Eintrag ist eine Methode?', 'Which entry is a method?'),
    ...choice([both(`${right.name}(${right.params})`), both(b.attrs[0]![0]), both(b.attrs[1]![0]), both(b.cls)], rand),
    solution: txt(
      'Methoden stehen im unteren Feld und haben Klammern. In der Mitte stehen die Attribute, oben der Klassenname.',
      'Methods are in the bottom field and have brackets. The attributes are in the middle, the class name is at the top.',
    ),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
function kindInherit(rand: Rand, round: number): Draft {
  const f = round % FAMILIES.length;
  const fam = FAMILIES[f]!;
  const who = pick(f === 1 ? [1, 2, 3] : [1, 2, 3, 3], rand);
  const attrs = attrsWithOrigin(fam, who);
  const own = attrs.filter((a) => a.from === who).length;
  const names = (lang: Lang) => attrs.map((a) => say(a.name, lang)).join(', ');
  return {
    figure: { k: 'tree', family: f },
    question: mix(
      (c) => `Wie viele Attribute hat ein Objekt der Klasse ${c(fam.members[who]!.cls)}?`,
      (c) => `How many attributes does an object of the class ${c(fam.members[who]!.cls)} have?`,
    ),
    answer: attrs.length,
    solution: txt(`Eigene: ${own}, geerbte: ${attrs.length - own}. Zusammen ${attrs.length}: ${names('de')}.`, `Its own: ${own}, inherited: ${attrs.length - own}. Together ${attrs.length}: ${names('en')}.`),
  };
}
function kindLookup(rand: Rand, round: number): Draft {
  const f = (round + 1) % FAMILIES.length;
  const fam = FAMILIES[f]!;
  const options = [0, 1, 2, 3].flatMap((who) => fam.calls.map((_, call) => ({ who, call, ...lookup(fam, who, fam.calls[call]![0]) }))).filter((x) => x.found >= 0 && x.who > 0);
  const t = pick(options, rand);
  const cls = fam.members.map((m) => m.cls);
  const line = `${objectName(fam, t.who)}.${callText(fam, t.call)}`;
  const chain = (lang: Lang) => t.path.map((k) => say(cls[k]!, lang)).join(' → ');
  return {
    figure: { k: 'tree', family: f },
    question: mix(
      (c) => `Aus welcher Klasse stammt die Methode, die bei ${c(line)} läuft?`,
      (c) => `Which class does the method come from that runs for ${c(line)}?`,
    ),
    ...choice([cls[t.found]!, ...cls.filter((_, k) => k !== t.found)].map(both), rand),
    solution: txt(`Gesucht wird ab der Klasse des Objekts nach oben: ${chain('de')}. Dort steht die Methode.`, `The search starts at the class of the object and goes up: ${chain('en')}. That is where the method is.`),
  };
}
function kindMulti(rand: Rand, round: number): Draft {
  const i = round % RELATIONS.length;
  const rel = RELATIONS[i]!;
  const range = rel.perA;
  const all = [0, 1, 2, 3, 4, 5];
  const good = all.filter((n) => inRange(n, range));
  const bad = all.filter((n) => !inRange(n, range));
  // Bei vielen erlaubten Zahlen wird die verbotene gesucht, sonst die erlaubte
  const askBad = good.length >= 3;
  const right = pick(askBad ? bad : good, rand);
  const rest = shuffle(askBad ? good : bad, rand).slice(0, 3);
  const t = rangeText(range);
  return {
    figure: { k: 'line', relation: i },
    question: mix(
      (c) => `Welche Anzahl von Objekten der Klasse ${c(rel.b)} ist bei einem Objekt der Klasse ${c(rel.a)} ${askBad ? 'nicht erlaubt' : 'erlaubt'}?`,
      (c) => `Which number of ${c(rel.b)} objects is ${askBad ? 'not allowed' : 'allowed'} for one ${c(rel.a)} object?`,
    ),
    ...choice(
      [right, ...rest].map((n) => txt(String(n), String(n))),
      rand,
    ),
    solution: mix(
      (c) => `Am Ende bei ${c(rel.b)} steht ${t}. ${right} liegt ${askBad ? 'nicht ' : ''}in diesem Bereich.`,
      (c) => `The end at ${c(rel.b)} says ${t}. ${right} is ${askBad ? 'not ' : ''}in this range.`,
    ),
  };
}
export const MEMORY: readonly (readonly string[])[] = [
  ['a = Lampe("rot")', 'b = Lampe("blau")', 'c = a', 'a = b'],
  ['a = Lampe("rot")', 'b = a', 'a = Lampe("grün")', 'b = a'],
  ['p = Person("Ada")', 'p.freund = Person("Ben")', 'q = p.freund', 'p = None'],
  ['a = Kreis(10)', 'b = Kreis(10)', 'c = b', 'b = None', 'a = None'],
  ['p = Person("Ada")', 'q = Person("Ben")', 'p.freund = q', 'q = Person("Cem")', 'p = q'],
];
function kindMemory(rand: Rand, round: number): Draft {
  const lines = MEMORY[round % MEMORY.length]!;
  const s = runScript(lines).at(-1)!;
  const n = reachable(s).size;
  const ask = rand() < 0.5;
  const total = s.objs.length;
  const left = ask ? n : total - n;
  return {
    figure: { k: 'code', lines },
    question: ask
      ? txt('Wie viele Objekte sind am Ende noch über eine Variable erreichbar?', 'How many objects can still be reached from a variable at the end?')
      : txt('Wie viele der erzeugten Objekte sind am Ende nicht mehr erreichbar?', 'How many of the created objects can no longer be reached at the end?'),
    answer: left,
    solution: txt(
      `Erzeugt werden ${total} Objekte. Am Ende führt noch zu ${n} von ihnen ein Weg, zu ${total - n} nicht mehr.`,
      `${total} objects are created. At the end there is still a path to ${n} of them, but not to the other ${total - n}.`,
    ),
  };
}
const KINDS = {
  inherit: txt('Vererbung (ist ein)', 'inheritance (is a)'),
  comp: txt('Komposition (gehört fest dazu)', 'composition (firmly part of it)'),
  aggr: txt('Aggregation (besteht auch allein)', 'aggregation (also exists alone)'),
  assoc: txt('einfache Assoziation (kennt)', 'plain association (knows)'),
} as const;
function kindRelation(rand: Rand, round: number): Draft {
  const jobs: readonly { q: Txt; k: keyof typeof KINDS; s: Txt }[] = [
    { q: txt('Elektroauto und Auto', 'electric car and car'), k: 'inherit', s: txt('Ein Elektroauto ist ein Auto. Es übernimmt alle Attribute und Methoden.', 'An electric car is a car. It takes over all attributes and methods.') },
    { q: txt('Haus und Raum', 'house and room'), k: 'comp', s: txt('Ein Haus hat Räume. Wird das Haus abgerissen, gibt es auch die Räume nicht mehr.', 'A house has rooms. If the house is torn down, the rooms no longer exist either.') },
    { q: txt('Mannschaft und Spieler', 'team and player'), k: 'aggr', s: txt('Eine Mannschaft hat Spieler. Löst sie sich auf, gibt es die Spieler weiter.', 'A team has players. If it breaks up, the players still exist.') },
    { q: txt('Leser und Buch in der Bücherei', 'reader and book in the library'), k: 'assoc', s: txt('Wer liest, leiht das Buch nur aus. Keins ist Teil des anderen.', 'A reader only borrows the book. Neither is part of the other.') },
    { q: txt('Quadrat und Rechteck', 'square and rectangle'), k: 'inherit', s: txt('Jedes Quadrat ist ein Rechteck mit gleich langen Seiten.', 'Every square is a rectangle with sides of equal length.') },
  ];
  const j = jobs[round % jobs.length]!;
  const wrong = (Object.keys(KINDS) as (keyof typeof KINDS)[]).filter((k) => k !== j.k);
  return { question: txt(`Welche Beziehung passt am besten zu „${j.q.de}“?`, `Which relationship fits “${j.q.en}” best?`), ...choice([KINDS[j.k], ...wrong.map((k) => KINDS[k])], rand), solution: j.s };
}
function kindFault(rand: Rand, round: number): Draft {
  const jobs: readonly { lines: readonly string[]; q: Txt; o: readonly [string, string][]; s: Txt }[] = [
    {
      lines: ['class Lampe:', '    def __init__(self, farbe):', '        self.farbe = farbe', '    def setze_farbe(self, wert):', '        farbe = wert'],
      q: txt('Nach dem Aufruf von setze_farbe hat die Lampe noch die alte Farbe. Was fehlt?', 'After calling set_color the lamp still has its old colour. What is missing?'),
      o: [
        ['In Zeile 5 fehlt self. vor farbe.', 'self. is missing before color in line 5.'],
        ['In Zeile 4 fehlt der Parameter farbe.', 'The parameter color is missing in line 4.'],
        ['In Zeile 1 fehlen Klammern.', 'Brackets are missing in line 1.'],
        ['Es fehlt ein return.', 'A return is missing.'],
      ],
      s: txt('Ohne self. entsteht nur eine lokale Variable. Das Attribut heißt self.farbe.', 'Without self. only a local variable is created. The attribute is self.color.'),
    },
    {
      lines: ['class Konto:', '    def __init__(self, stand):', '        self.stand = stand', 'a = Konto(50)', 'Konto.stand = 80', 'print(a.stand)'],
      q: txt('Es soll 80 herauskommen, ausgegeben wird 50. Was ist falsch?', 'The output should be 80, but 50 is printed. What is wrong?'),
      o: [
        ['Zeile 5 muss a.stand = 80 heißen.', 'Line 5 must be a.balance = 80.'],
        ['In Zeile 6 fehlt self.', 'self is missing in line 6.'],
        ['Konto(50) erzeugt kein Objekt.', 'Account(50) does not create an object.'],
        ['Zeile 3 ist überflüssig.', 'Line 3 is not needed.'],
      ],
      s: txt('Ändern soll sich das Objekt a, nicht die Klasse. Vor dem Punkt gehört also a.', 'The object a should change, not the class. So a belongs before the dot.'),
    },
    {
      lines: ['a = Kreis(10)', 'b = a', 'b.skaliere(2)', 'print(a.radius)'],
      q: txt('Der Kreis a soll 10 behalten, ausgegeben wird 20. Wie lässt sich das beheben?', 'Circle a should keep 10, but 20 is printed. How can this be fixed?'),
      o: [
        ['Zeile 2: b = Kreis(10)', 'Line 2: b = Circle(10)'],
        ['Zeile 2: a = b', 'Line 2: a = b'],
        ['Zeile 3: a.skaliere(2)', 'Line 3: a.scale(2)'],
        ['Zeile 4: print(b.radius)', 'Line 4: print(b.radius)'],
      ],
      s: txt('b = a macht keine Kopie. Für zwei Kreise braucht es zweimal den Konstruktor.', 'b = a does not make a copy. Two circles need two constructor calls.'),
    },
  ];
  const j = jobs[round % jobs.length]!;
  return {
    figure: { k: 'code', lines: j.lines },
    question: j.q,
    ...choice(
      j.o.map(([de, en]) => txt(de, en)),
      rand,
    ),
    solution: j.s,
  };
}

const MAKERS: readonly Maker[] = [kindFacts, kindState, kindTerm, kindCall, kindAlias, kindDiagram, kindInherit, kindLookup, kindMulti, kindMemory, kindRelation, kindFault];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7331 + 53);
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
