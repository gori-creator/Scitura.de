/**
 * Modell der Simulation „Logikgatter und Schaltnetze“: Angaben zu den
 * Grundgattern, Stromkreise aus Schaltern, Aufträge zum Bauen und die
 * Lösungen. Auswertung und Vereinfachung stehen im Kern
 * (`src/sim-core/info/circuit/`).
 */
import { buildCircuit, compareTable, expression, gateCount, inputsOf, isGate, openPins, outputColumn, outputsOf, rowInputs, type Circuit, type GateType, type NodeType, type Signal } from '../../../sim-core/info';

export interface Txt {
  de: string;
  en: string;
}
const T = (de: string, en: string): Txt => ({ de, en });

/* ------------------------- Stromkreis aus Schaltern -------------------- */

/**
 * Schaltbild aus Kontakten: Schließer (`no`, drücken schließt) und Öffner
 * (`nc`, drücken öffnet), in Reihe oder parallel.
 */
export type Contacts = { op: 'series' | 'parallel'; items: Contacts[] } | { op: 'contact'; input: number; kind: 'no' | 'nc' };

const no = (input: number): Contacts => ({ op: 'contact', input, kind: 'no' });
const nc = (input: number): Contacts => ({ op: 'contact', input, kind: 'nc' });
const series = (...items: Contacts[]): Contacts => ({ op: 'series', items });
const parallel = (...items: Contacts[]): Contacts => ({ op: 'parallel', items });

/** Ist der Weg geschlossen, leitet also Strom? */
export function conducts(net: Contacts, inputs: readonly number[]): boolean {
  if (net.op === 'contact') return (inputs[net.input] ? 1 : 0) === (net.kind === 'no' ? 1 : 0);
  return net.op === 'series' ? net.items.every((x) => conducts(x, inputs)) : net.items.some((x) => conducts(x, inputs));
}

/** Zahl der Kontakte (für die Anordnung). */
export function contactCount(net: Contacts): number {
  return net.op === 'contact' ? 1 : net.items.reduce((a, x) => a + contactCount(x), 0);
}

/* ------------------------------ Grundgatter ---------------------------- */

export interface GateInfo {
  type: GateType;
  name: Txt;
  /** Regel in einem Satz. */
  rule: Txt;
  /** Formel mit ¬, ∧, ∨, ⊕. */
  formula: string;
  /** Ausdruck in der Lehrsprache. */
  code: string;
  contacts: Contacts;
  contactText: Txt;
  /** Alltagsbeispiel. */
  title: Txt;
  story: Txt;
  /** Bedeutung von A, B und der Lampe im Beispiel. */
  a: Txt;
  b: Txt | null;
  x: Txt;
  image: string;
}

export const GATES: readonly GateInfo[] = [
  {
    type: 'and',
    name: T('UND', 'AND'),
    rule: T('Der Ausgang ist nur dann 1, wenn beide Eingänge 1 sind.', 'The output is 1 only if both inputs are 1.'),
    formula: 'X = A ∧ B',
    code: 'x = a and b',
    contacts: series(no(0), no(1)),
    contactText: T('Zwei Schalter in Reihe: Nur wenn beide geschlossen sind, fließt Strom.', 'Two switches in series: current flows only if both are closed.'),
    title: T('Presse mit zwei Tastern', 'Press with two buttons'),
    story: T('Die Presse läuft nur, wenn beide Taster gedrückt sind. So sind beide Hände in Sicherheit.', 'The press runs only if both buttons are pressed. That keeps both hands safe.'),
    a: T('linker Taster gedrückt', 'left button pressed'),
    b: T('rechter Taster gedrückt', 'right button pressed'),
    x: T('Presse läuft', 'press runs'),
    image: 'presse',
  },
  {
    type: 'or',
    name: T('ODER', 'OR'),
    rule: T('Der Ausgang ist 1, wenn mindestens ein Eingang 1 ist, also auch bei beiden.', 'The output is 1 if at least one input is 1, so also if both are.'),
    formula: 'X = A ∨ B',
    code: 'x = a or b',
    contacts: parallel(no(0), no(1)),
    contactText: T('Zwei Schalter parallel: Ein geschlossener Schalter genügt.', 'Two switches in parallel: one closed switch is enough.'),
    title: T('Eine Glocke, zwei Klingelknöpfe', 'One bell, two buttons'),
    story: T(
      'Ein Knopf ist unten an der Haustür, einer oben an der Wohnungstür. Jeder allein lässt die Glocke läuten, beide zusammen auch.',
      'One button is at the front door, one at the flat door. Each of them rings the bell, and so do both together.',
    ),
    a: T('Knopf unten gedrückt', 'button downstairs pressed'),
    b: T('Knopf oben gedrückt', 'button upstairs pressed'),
    x: T('Glocke läutet', 'bell rings'),
    image: 'klingel',
  },
  {
    type: 'not',
    name: T('NICHT', 'NOT'),
    rule: T('Der Ausgang ist das Gegenteil des Eingangs.', 'The output is the opposite of the input.'),
    formula: 'X = ¬A',
    code: 'x = not a',
    contacts: nc(0),
    contactText: T('Ein Öffner: Drücken unterbricht den Strom.', 'A normally closed switch: pressing it interrupts the current.'),
    title: T('Licht im Kühlschrank', 'Light in the fridge'),
    story: T('Die geschlossene Tür drückt auf einen Taster. Dann ist das Licht aus. Geht die Tür auf, geht das Licht an.', 'The closed door presses a button. Then the light is off. When the door opens, the light goes on.'),
    a: T('Tür ist zu', 'door is closed'),
    b: null,
    x: T('Licht ist an', 'light is on'),
    image: 'kuehl',
  },
  {
    type: 'xor',
    name: T('XOR', 'XOR'),
    rule: T('Der Ausgang ist 1, wenn genau ein Eingang 1 ist (entweder – oder).', 'The output is 1 if exactly one input is 1 (either – or).'),
    formula: 'X = A ⊕ B',
    code: 'x = a != b',
    contacts: parallel(series(no(0), nc(1)), series(nc(0), no(1))),
    contactText: T('Zwei Wege: Strom fließt, wenn die Schalter verschieden stehen.', 'Two paths: current flows if the switches are in different positions.'),
    title: T('Treppenlicht mit zwei Schaltern', 'Staircase light with two switches'),
    story: T('Ein Schalter unten, einer oben. Ist keiner umgelegt, ist das Licht aus. Jedes Umlegen ändert das Licht, egal an welchem Schalter.', 'One switch at the bottom, one at the top. If neither is flipped, the light is off. Every flip changes the light, no matter which switch you use.'),
    a: T('Schalter unten umgelegt', 'bottom switch flipped'),
    b: T('Schalter oben umgelegt', 'top switch flipped'),
    x: T('Licht ist an', 'light is on'),
    image: 'treppe',
  },
  {
    type: 'nand',
    name: T('NAND', 'NAND'),
    rule: T('Umgekehrtes UND: Der Ausgang ist nur dann 0, wenn beide Eingänge 1 sind.', 'Inverted AND: the output is 0 only if both inputs are 1.'),
    formula: 'X = ¬(A ∧ B)',
    code: 'x = not (a and b)',
    contacts: parallel(nc(0), nc(1)),
    contactText: T('Zwei Öffner parallel: Erst wenn beide gedrückt sind, ist der Strom unterbrochen.', 'Two normally closed switches in parallel: only pressing both interrupts the current.'),
    title: T('Warnlampe im Auto', 'Warning lamp in a car'),
    story: T('Die Warnlampe geht erst aus, wenn der Gurt angelegt und die Tür geschlossen ist.', 'The warning lamp goes out only when the seat belt is fastened and the door is closed.'),
    a: T('Gurt ist angelegt', 'belt is fastened'),
    b: T('Tür ist zu', 'door is closed'),
    x: T('Warnlampe leuchtet', 'warning lamp is on'),
    image: 'warn',
  },
  {
    type: 'nor',
    name: T('NOR', 'NOR'),
    rule: T('Umgekehrtes ODER: Der Ausgang ist nur dann 1, wenn beide Eingänge 0 sind.', 'Inverted OR: the output is 1 only if both inputs are 0.'),
    formula: 'X = ¬(A ∨ B)',
    code: 'x = not (a or b)',
    contacts: series(nc(0), nc(1)),
    contactText: T('Zwei Öffner in Reihe: Jeder gedrückte Schalter unterbricht den Strom.', 'Two normally closed switches in series: every pressed switch interrupts the current.'),
    title: T('Parkplatz ganz frei', 'Both parking bays free'),
    story: T('Zwei Stellplätze, je ein Sensor. Die grüne Lampe leuchtet nur, wenn kein Platz belegt ist.', 'Two parking bays, one sensor each. The green lamp is on only if no bay is taken.'),
    a: T('Platz 1 ist belegt', 'bay 1 is taken'),
    b: T('Platz 2 ist belegt', 'bay 2 is taken'),
    x: T('grüne Lampe leuchtet', 'green lamp is on'),
    image: 'park',
  },
  {
    type: 'xnor',
    name: T('XNOR', 'XNOR'),
    rule: T('Umgekehrtes XOR: Der Ausgang ist 1, wenn beide Eingänge gleich sind.', 'Inverted XOR: the output is 1 if both inputs are equal.'),
    formula: 'X = ¬(A ⊕ B)',
    code: 'x = a == b',
    contacts: parallel(series(no(0), no(1)), series(nc(0), nc(1))),
    contactText: T('Zwei Wege: Strom fließt, wenn beide Schalter gleich stehen.', 'Two paths: current flows if both switches are in the same position.'),
    title: T('Gleich oder verschieden?', 'Equal or different?'),
    story: T('Liegt auf beiden Schalen ein Gewicht oder auf keiner, steht die Waage gerade. So vergleicht man zwei Bits.', 'If there is a weight on both pans or on neither, the scale is level. This is how two bits are compared.'),
    a: T('Gewicht links', 'weight on the left'),
    b: T('Gewicht rechts', 'weight on the right'),
    x: T('Waage steht gerade', 'scale is level'),
    image: 'waage',
  },
];

export const gateInfo = (t: string): GateInfo => GATES.find((g) => g.type === t) ?? GATES[0]!;

/* ------------------------------- Aufträge ------------------------------ */

export interface Goal {
  id: string;
  title: Txt;
  story: Txt;
  /** Bedeutung der Eingänge (für die Tafel). */
  names: Txt[];
  /** Verlangte Ergebnisspalte; `null` = freie Schaltung. */
  table: (0 | 1)[] | null;
  /** Bauteile in der Palette. */
  palette: readonly NodeType[];
  solution: Circuit | null;
  image: string;
  hint: Txt;
}

export const ALL_PARTS: readonly NodeType[] = ['in', 'and', 'or', 'not', 'xor', 'nand', 'nor', 'out'];
const BASIC_PARTS: readonly NodeType[] = ['in', 'and', 'or', 'not', 'out'];
export const NAND_PARTS: readonly NodeType[] = ['in', 'nand', 'out'];

/** Nur die nötigen Schalter und eine Lampe. */
export function starter(n: number): Circuit {
  const step = n > 3 ? 4 : 5;
  const top = Math.round(7 - ((n - 1) * step) / 2);
  return {
    nodes: [...Array.from({ length: n }, (_, i) => ({ type: 'in' as const, x: 0, y: top + i * step, src: [] })), { type: 'out' as const, x: 22, y: 7, src: [null] }],
  };
}

const XOR_BASIC = buildCircuit([
  ['in', 0, 3],
  ['in', 0, 10],
  ['out', 22, 7, 7],
  ['not', 5, 6, 1],
  ['not', 5, 9, 0],
  ['and', 11, 3, 0, 3],
  ['and', 11, 9, 4, 1],
  ['or', 17, 6, 5, 6],
]);

export const GOALS: readonly Goal[] = [
  {
    id: 'frei',
    title: T('Freie Schaltung', 'Free circuit'),
    story: T('Baue, was du willst. Tafel und Formel entstehen von selbst.', 'Build whatever you like. Table and formula appear by themselves.'),
    names: [],
    table: null,
    palette: ALL_PARTS,
    solution: null,
    image: 'brett',
    hint: T('', ''),
  },
  {
    id: 'lueften',
    title: T('Lüfter im Bad', 'Bathroom fan'),
    story: T('Der Lüfter soll laufen, wenn das Licht an ist (A) und das Fenster nicht offen ist (B = Fenster offen).', 'The fan should run if the light is on (A) and the window is not open (B = window open).'),
    names: [T('Licht an', 'light on'), T('Fenster offen', 'window open')],
    table: [0, 0, 1, 0],
    palette: BASIC_PARTS,
    solution: buildCircuit([
      ['in', 0, 4],
      ['in', 0, 9],
      ['out', 22, 6, 4],
      ['not', 6, 9, 1],
      ['and', 13, 5, 0, 3],
    ]),
    image: 'brett',
    hint: T('„Nicht offen“ ist ein NICHT hinter B. Danach ein UND.', '“Not open” is a NOT after B. Then an AND.'),
  },
  {
    id: 'alarm',
    title: T('Alarmanlage', 'Alarm system'),
    story: T('Der Alarm geht los, wenn die Anlage scharf ist (A) und die Tür (B) oder ein Fenster (C) geöffnet wird.', 'The alarm goes off if the system is armed (A) and the door (B) or a window (C) is opened.'),
    names: [T('scharf', 'armed'), T('Tür offen', 'door open'), T('Fenster offen', 'window open')],
    table: [0, 0, 0, 0, 0, 1, 1, 1],
    palette: BASIC_PARTS,
    solution: buildCircuit([
      ['in', 0, 2],
      ['in', 0, 7],
      ['in', 0, 12],
      ['out', 22, 5, 5],
      ['or', 7, 8, 1, 2],
      ['and', 14, 5, 0, 4],
    ]),
    image: 'alarm',
    hint: T('Erst B ODER C, dann das Ergebnis mit A durch ein UND.', 'First B OR C, then the result with A through an AND.'),
  },
  {
    id: 'xor',
    title: T('XOR aus Grundgattern', 'XOR from basic gates'),
    story: T('Baue ein XOR nur aus UND, ODER und NICHT: Die Lampe leuchtet, wenn genau ein Schalter an ist.', 'Build an XOR from AND, OR and NOT only: the lamp is on if exactly one switch is on.'),
    names: [T('unten', 'bottom'), T('oben', 'top')],
    table: [0, 1, 1, 0],
    palette: BASIC_PARTS,
    solution: XOR_BASIC,
    image: 'treppe',
    hint: T('Zwei Fälle: A und nicht B, oder nicht A und B.', 'Two cases: A and not B, or not A and B.'),
  },
  {
    id: 'demorgan',
    title: T('De Morgan: NAND ohne NAND', 'De Morgan: NAND without NAND'),
    story: T('Baue ¬(A ∧ B), ohne die UND-Gatter zu benutzen. Es geht mit NICHT und ODER.', 'Build ¬(A ∧ B) without using AND gates. NOT and OR are enough.'),
    names: [T('Gurt', 'belt'), T('Tür', 'door')],
    table: [1, 1, 1, 0],
    palette: ['in', 'or', 'not', 'out'],
    solution: buildCircuit([
      ['in', 0, 4],
      ['in', 0, 10],
      ['out', 22, 7, 5],
      ['not', 6, 4, 0],
      ['not', 6, 10, 1],
      ['or', 13, 6, 3, 4],
    ]),
    image: 'warn',
    hint: T('Regel von De Morgan: ¬(A ∧ B) = ¬A ∨ ¬B.', 'De Morgan’s law: ¬(A ∧ B) = ¬A ∨ ¬B.'),
  },
  {
    id: 'mehrheit',
    title: T('Mehrheit aus drei', 'Majority of three'),
    story: T('Drei Personen stimmen ab. Die Lampe leuchtet, wenn mindestens zwei zustimmen.', 'Three people vote. The lamp is on if at least two agree.'),
    names: [T('Stimme 1', 'vote 1'), T('Stimme 2', 'vote 2'), T('Stimme 3', 'vote 3')],
    table: [0, 0, 0, 1, 0, 1, 1, 1],
    palette: BASIC_PARTS,
    solution: buildCircuit([
      ['in', 0, 2],
      ['in', 0, 7],
      ['in', 0, 12],
      ['out', 22, 7, 7],
      ['and', 8, 1, 0, 1],
      ['and', 8, 6, 0, 2],
      ['and', 8, 11, 1, 2],
      ['or', 15, 6, 4, 5, 6],
    ]),
    image: 'relais',
    hint: T('Ein UND für jedes Paar, alle drei mit einem ODER (auf 3 Eingänge erweitern).', 'One AND for each pair, all three into one OR (extended to 3 inputs).'),
  },
  {
    id: 'auswahl',
    title: T('Umschalter (Multiplexer)', 'Selector (multiplexer)'),
    story: T('A wählt aus: Bei A = 0 kommt B zur Lampe, bei A = 1 kommt C.', 'A selects: if A = 0, B reaches the lamp, if A = 1, C does.'),
    names: [T('Auswahl', 'select'), T('Signal 1', 'signal 1'), T('Signal 2', 'signal 2')],
    table: [0, 0, 1, 1, 0, 1, 0, 1],
    palette: BASIC_PARTS,
    solution: buildCircuit([
      ['in', 0, 3],
      ['in', 0, 8],
      ['in', 0, 12],
      ['out', 22, 7, 7],
      ['not', 5, 6, 0],
      ['and', 11, 7, 4, 1],
      ['and', 11, 2, 0, 2],
      ['or', 17, 6, 6, 5],
    ]),
    image: 'chip',
    hint: T('¬A lässt B durch, A lässt C durch. Danach ein ODER.', '¬A lets B through, A lets C through. Then an OR.'),
  },
  {
    id: 'genau1',
    title: T('Genau einer von dreien', 'Exactly one of three'),
    story: T('Die Lampe leuchtet, wenn genau ein Schalter an ist. Achtung: Ein XOR nach dem anderen reicht nicht.', 'The lamp is on if exactly one switch is on. Careful: one XOR after the other is not enough.'),
    names: [T('Schalter 1', 'switch 1'), T('Schalter 2', 'switch 2'), T('Schalter 3', 'switch 3')],
    table: [0, 1, 1, 0, 1, 0, 0, 0],
    palette: ALL_PARTS,
    solution: buildCircuit([
      ['in', 0, 2],
      ['in', 0, 7],
      ['in', 0, 12],
      ['out', 22, 5, 7],
      ['xor', 6, 3, 0, 1],
      ['xor', 11, 4, 4, 2],
      ['nand', 11, 9, 0, 1, 2],
      ['and', 17, 5, 5, 6],
    ]),
    image: 'relais',
    hint: T('A ⊕ B ⊕ C ist auch bei drei Einsen 1. Diesen Fall mit einem NAND ausschließen.', 'A ⊕ B ⊕ C is also 1 for three ones. Exclude that case with a NAND.'),
  },
];

export const goalById = (id: string): Goal => GOALS.find((g) => g.id === id) ?? GOALS[0]!;

/* ------------------------------- Nur NAND ------------------------------ */

export interface NandGoal {
  id: 'not' | 'and' | 'or' | 'nor' | 'xor' | 'xnor';
  /** Umformung Schritt für Schritt. */
  steps: Txt[];
  why: Txt;
  solution: Circuit;
}

export const NAND_GOALS: readonly NandGoal[] = [
  {
    id: 'not',
    steps: [T('¬A = ¬(A ∧ A)', '¬A = ¬(A ∧ A)')],
    why: T('Beide Eingänge bekommen dasselbe Signal A.', 'Both inputs get the same signal A.'),
    solution: buildCircuit([
      ['in', 0, 7],
      ['out', 22, 7, 2],
      ['nand', 10, 6, 0, 0],
    ]),
  },
  {
    id: 'and',
    steps: [T('A ∧ B = ¬¬(A ∧ B)', 'A ∧ B = ¬¬(A ∧ B)'), T('= NICHT (A NAND B)', '= NOT (A NAND B)')],
    why: T('Ein NAND, danach ein NAND als NICHT.', 'One NAND, then a NAND used as NOT.'),
    solution: buildCircuit([
      ['in', 0, 4],
      ['in', 0, 10],
      ['out', 22, 7, 4],
      ['nand', 7, 6, 0, 1],
      ['nand', 14, 6, 3, 3],
    ]),
  },
  {
    id: 'or',
    steps: [T('A ∨ B = ¬(¬A ∧ ¬B)', 'A ∨ B = ¬(¬A ∧ ¬B)'), T('= (¬A) NAND (¬B)', '= (¬A) NAND (¬B)')],
    why: T('Beide Eingänge verneinen, dann ein NAND (De Morgan).', 'Invert both inputs, then one NAND (De Morgan).'),
    solution: buildCircuit([
      ['in', 0, 3],
      ['in', 0, 11],
      ['out', 22, 7, 5],
      ['nand', 7, 2, 0, 0],
      ['nand', 7, 10, 1, 1],
      ['nand', 14, 6, 3, 4],
    ]),
  },
  {
    id: 'nor',
    steps: [T('¬(A ∨ B)', '¬(A ∨ B)'), T('= NICHT ((¬A) NAND (¬B))', '= NOT ((¬A) NAND (¬B))')],
    why: T('Wie ODER, am Ende noch ein NAND als NICHT.', 'Like OR, plus a final NAND used as NOT.'),
    solution: buildCircuit([
      ['in', 0, 3],
      ['in', 0, 11],
      ['out', 22, 7, 6],
      ['nand', 5, 2, 0, 0],
      ['nand', 5, 10, 1, 1],
      ['nand', 11, 6, 3, 4],
      ['nand', 17, 6, 5, 5],
    ]),
  },
  {
    id: 'xor',
    steps: [T('M = A NAND B', 'M = A NAND B'), T('A ⊕ B = (A NAND M) NAND (B NAND M)', 'A ⊕ B = (A NAND M) NAND (B NAND M)')],
    why: T('Das erste NAND M wird zweimal benutzt. So reichen vier Gatter.', 'The first NAND M is used twice. That way four gates are enough.'),
    solution: buildCircuit([
      ['in', 0, 2],
      ['in', 0, 12],
      ['out', 22, 7, 6],
      ['nand', 5, 6, 0, 1],
      ['nand', 11, 2, 0, 3],
      ['nand', 11, 11, 3, 1],
      ['nand', 17, 6, 4, 5],
    ]),
  },
  {
    id: 'xnor',
    steps: [T('M = A NAND B', 'M = A NAND B'), T('¬(A ⊕ B) = NICHT ((A NAND M) NAND (B NAND M))', '¬(A ⊕ B) = NOT ((A NAND M) NAND (B NAND M))')],
    why: T('Wie XOR, am Ende noch ein NAND als NICHT.', 'Like XOR, plus a final NAND used as NOT.'),
    solution: buildCircuit([
      ['in', 0, 2],
      ['in', 0, 12],
      ['out', 22, 7, 7],
      ['nand', 4, 6, 0, 1],
      ['nand', 9, 2, 0, 3],
      ['nand', 9, 11, 3, 1],
      ['nand', 13, 6, 4, 5],
      ['nand', 18, 6, 6, 6],
    ]),
  },
];

export const nandGoal = (id: string): NandGoal => NAND_GOALS.find((g) => g.id === id) ?? NAND_GOALS[0]!;

/* ------------------------------- Rückmeldung --------------------------- */

export type Verdict =
  | { kind: 'free' }
  | { kind: 'parts'; used: GateType }
  | { kind: 'inputs'; want: number; have: number }
  | { kind: 'lamp' }
  | { kind: 'open'; pins: number }
  | { kind: 'wrong'; rows: number[]; of: number; example: (0 | 1)[] }
  | { kind: 'ok'; gates: number };

/** Prüft eine Schaltung gegen die verlangte Ergebnisspalte (erste Lampe). */
export function judge(c: Circuit, table: readonly (0 | 1)[] | null, palette: readonly NodeType[]): Verdict {
  if (!table) return { kind: 'free' };
  const foreign = c.nodes.find((n) => isGate(n.type) && !palette.includes(n.type));
  if (foreign) return { kind: 'parts', used: foreign.type as GateType };
  const want = Math.round(Math.log2(table.length));
  const have = inputsOf(c).length;
  if (have !== want) return { kind: 'inputs', want, have };
  if (!outputsOf(c).length) return { kind: 'lamp' };
  const col = outputColumn(c);
  const wrong = compareTable(c, table, col)!;
  if (wrong.length && col!.some((v) => v === null)) return { kind: 'open', pins: openPins(c) };
  if (wrong.length) return { kind: 'wrong', rows: wrong, of: table.length, example: rowInputs(wrong[0]!, want) };
  return { kind: 'ok', gates: gateCount(c) };
}

/* ---------------------------- Schritt für Schritt ---------------------- */

const OP: Record<GateType, string> = { and: '∧', nand: '∧', or: '∨', nor: '∨', xor: '⊕', xnor: '⊕', not: '' };

/** Rechnung an einem Gatter, z. B. „1 ∧ 0 = 0“ oder „¬(1 ∧ 1) = 0“. */
export function gateCalc(t: GateType, inputs: readonly Signal[], out: Signal): string {
  const s = (x: Signal) => (x === null ? '?' : String(x));
  if (t === 'not') return `¬${s(inputs[0] ?? null)} = ${s(out)}`;
  const body = inputs.map(s).join(` ${OP[t]} `);
  return `${t === 'nand' || t === 'nor' || t === 'xnor' ? `¬(${body})` : body} = ${s(out)}`;
}

/** Formel der ersten Lampe („X = …“) oder leer. */
export function formulaOf(c: Circuit, max = 120): string {
  const o = outputsOf(c)[0];
  return o === undefined ? '' : `X = ${expression(c, o, max)}`;
}

/* ------------------------------ Zieltafel ------------------------------ */

/** Ergebnisspalte aus dem Link lesen (zu kurz, zu lang oder falsche Zeichen: aufgefüllt mit 0). */
export function parseTable(code: string, n: number): (0 | 1)[] {
  return Array.from({ length: 1 << n }, (_, k) => (code[k] === '1' ? 1 : 0));
}

export const tableCode = (t: readonly number[]): string => t.map((v) => (v ? '1' : '0')).join('');

/** Schalterstellung aus dem Link: vier Zeichen 0/1. */
export function parseSwitches(code: string): (0 | 1)[] {
  return Array.from({ length: 4 }, (_, i) => (code[i] === '1' ? 1 : 0));
}

/** Name einer bekannten Tafel mit zwei Eingängen (sonst `null`). */
export function knownGate(table: readonly number[]): GateType | null {
  const codes: Record<string, GateType> = { '0001': 'and', '0111': 'or', '0110': 'xor', '1110': 'nand', '1000': 'nor', '1001': 'xnor' };
  return codes[tableCode(table)] ?? null;
}
