/**
 * Alltagsszenen der Ansicht „Verknüpfungen“ und Programmszenen der Ansicht
 * „Bedingungen“.
 */
import { txt, type Txt } from '../../../sim-core/info';
import type { Bit } from './model';
import type { Value } from './cond';
import type { ImageKey } from './tiles';

export type OpId = 'und' | 'oder' | 'xoder' | 'nicht' | 'wenn';
export const OP_IDS: readonly OpId[] = ['und', 'oder', 'xoder', 'nicht', 'wenn'];

export const OP_WORD: Record<OpId, Txt> = {
  und: txt('UND', 'AND'),
  oder: txt('ODER', 'OR'),
  xoder: txt('ENTWEDER-ODER', 'EITHER-OR'),
  nicht: txt('NICHT', 'NOT'),
  wenn: txt('WENN-DANN', 'IF-THEN'),
};

export const OP_SYMBOL: Record<OpId, string> = { und: 'A ∧ B', oder: 'A ∨ B', xoder: 'A ⊕ B', nicht: '¬A', wenn: 'A → B' };

export function apply(op: OpId, a: Bit, b: Bit): Bit {
  if (op === 'und') return a && b ? 1 : 0;
  if (op === 'oder') return a || b ? 1 : 0;
  if (op === 'xoder') return a !== b ? 1 : 0;
  if (op === 'nicht') return a ? 0 : 1;
  return !a || b ? 1 : 0;
}

export interface Scene {
  id: string;
  title: Txt;
  image: ImageKey;
  /** Aussage A und B, je als wahrer und als falscher Satz. */
  a: [Txt, Txt];
  b: [Txt, Txt];
  /** Folge, wenn die Verknüpfung wahr bzw. falsch ist. */
  yes: Txt;
  no: Txt;
  /** Passende Verknüpfung und Begründung. */
  op: OpId;
  why: Txt;
}

export const SCENES: readonly Scene[] = [
  {
    id: 'regen',
    title: txt('Regenschirm', 'Umbrella'),
    image: 'schirm',
    a: [txt('Es regnet.', 'It is raining.'), txt('Es regnet nicht.', 'It is not raining.')],
    b: [txt('Die Sonne sticht.', 'The sun is scorching.'), txt('Die Sonne sticht nicht.', 'The sun is not scorching.')],
    yes: txt('Du nimmst den Schirm mit.', 'You take the umbrella.'),
    no: txt('Der Schirm bleibt zu Hause.', 'The umbrella stays at home.'),
    op: 'oder',
    why: txt('Ein Grund genügt schon. Auch beide zusammen sind ein Grund.', 'One reason is enough. Both together are a reason, too.'),
  },
  {
    id: 'tuer',
    title: txt('Tür mit zwei Schlössern', 'Door with two locks'),
    image: 'schluessel',
    a: [txt('Schloss 1 ist offen.', 'Lock 1 is open.'), txt('Schloss 1 ist zu.', 'Lock 1 is shut.')],
    b: [txt('Schloss 2 ist offen.', 'Lock 2 is open.'), txt('Schloss 2 ist zu.', 'Lock 2 is shut.')],
    yes: txt('Die Tür geht auf.', 'The door opens.'),
    no: txt('Die Tür bleibt zu.', 'The door stays shut.'),
    op: 'und',
    why: txt('Beide Schlösser müssen offen sein.', 'Both locks have to be open.'),
  },
  {
    id: 'alarm',
    title: txt('Alarmanlage', 'Burglar alarm'),
    image: 'alarm',
    a: [txt('Das Fenster ist offen.', 'The window is open.'), txt('Das Fenster ist zu.', 'The window is shut.')],
    b: [txt('Die Tür ist offen.', 'The door is open.'), txt('Die Tür ist zu.', 'The door is shut.')],
    yes: txt('Die Sirene heult.', 'The siren sounds.'),
    no: txt('Die Sirene bleibt still.', 'The siren stays silent.'),
    op: 'oder',
    why: txt('Schon eine offene Stelle ist ein Alarm, zwei erst recht.', 'One opening is already an alarm, two even more so.'),
  },
  {
    id: 'bahn',
    title: txt('Achterbahn', 'Roller coaster'),
    image: 'latte',
    a: [txt('Du bist groß genug.', 'You are tall enough.'), txt('Du bist zu klein.', 'You are too small.')],
    b: [txt('Du hast eine Karte.', 'You have a ticket.'), txt('Du hast keine Karte.', 'You have no ticket.')],
    yes: txt('Du darfst mitfahren.', 'You may ride.'),
    no: txt('Du musst draußen bleiben.', 'You have to stay out.'),
    op: 'und',
    why: txt('Nur mit Körpergröße und Karte geht es los.', 'You need both the height and a ticket.'),
  },
  {
    id: 'ampel',
    title: txt('Fußgängerampel', 'Pedestrian light'),
    image: 'ampel',
    a: [txt('Die Ampel ist grün.', 'The light is green.'), txt('Die Ampel ist rot.', 'The light is red.')],
    b: [txt('Ein Auto kommt.', 'A car is coming.'), txt('Kein Auto kommt.', 'No car is coming.')],
    yes: txt('Du bleibst stehen.', 'You wait.'),
    no: txt('Du darfst los, mit Blick nach links und rechts.', 'You may go, looking left and right.'),
    op: 'nicht',
    why: txt('„Stehen bleiben“ gilt, wenn die Ampel NICHT grün ist.', '“Wait” applies when the light is NOT green.'),
  },
  {
    id: 'menu',
    title: txt('Nachtisch', 'Dessert'),
    image: 'suppe',
    a: [txt('Du nimmst Eis.', 'You take ice cream.'), txt('Du nimmst kein Eis.', 'You take no ice cream.')],
    b: [txt('Du nimmst Kuchen.', 'You take cake.'), txt('Du nimmst keinen Kuchen.', 'You take no cake.')],
    yes: txt('Die Bestellung passt zum Menü.', 'The order fits the set menu.'),
    no: txt('Die Bestellung passt nicht zum Menü.', 'The order does not fit the set menu.'),
    op: 'xoder',
    why: txt('„Eis oder Kuchen“ auf der Karte meint: genau eins davon.', '“Ice cream or cake” on a menu means exactly one of them.'),
  },
  {
    id: 'licht',
    title: txt('Fahrradlicht', 'Bicycle light'),
    image: 'fahrrad',
    a: [txt('Es ist dunkel.', 'It is dark.'), txt('Es ist hell.', 'It is light.')],
    b: [txt('Das Licht ist an.', 'The lamp is on.'), txt('Das Licht ist aus.', 'The lamp is off.')],
    yes: txt('Die Regel ist eingehalten.', 'The rule is kept.'),
    no: txt('Die Regel ist verletzt.', 'The rule is broken.'),
    op: 'wenn',
    why: txt('Wenn es dunkel ist, dann muss das Licht an sein. Bei Tag ist beides erlaubt.', 'If it is dark, then the lamp must be on. By day both are fine.'),
  },
  {
    id: 'aufzug',
    title: txt('Aufzug', 'Lift'),
    image: 'aufzug',
    a: [txt('Die Tür ist zu.', 'The door is shut.'), txt('Die Tür ist offen.', 'The door is open.')],
    b: [txt('Eine Etage ist gedrückt.', 'A floor is selected.'), txt('Keine Etage ist gedrückt.', 'No floor is selected.')],
    yes: txt('Der Aufzug fährt los.', 'The lift starts.'),
    no: txt('Der Aufzug wartet.', 'The lift waits.'),
    op: 'und',
    why: txt('Ohne geschlossene Tür darf er nicht fahren, ohne Ziel hat er keinen Grund.', 'It must not move with the door open, and without a floor it has no reason to.'),
  },
  {
    id: 'spuelmaschine',
    title: txt('Spülmaschine', 'Dishwasher'),
    image: 'spuelmaschine',
    a: [txt('Die Klappe ist zu.', 'The flap is shut.'), txt('Die Klappe ist offen.', 'The flap is open.')],
    b: [txt('Start ist gedrückt.', 'Start is pressed.'), txt('Start ist nicht gedrückt.', 'Start is not pressed.')],
    yes: txt('Das Wasser läuft ein.', 'The water flows in.'),
    no: txt('Es passiert nichts.', 'Nothing happens.'),
    op: 'und',
    why: txt('Aus Sicherheitsgründen braucht es beides.', 'For safety both are needed.'),
  },
];

export const sceneById = (id: string): Scene => SCENES.find((s) => s.id === id) ?? SCENES[0]!;

/* --------------------------- Bedingungen ------------------------------ */

export interface CondVar {
  name: string;
  kind: 'num' | 'bool';
  min: number;
  max: number;
  step: number;
  start: number;
}

export interface CondScene {
  id: string;
  title: Txt;
  image: ImageKey;
  vars: CondVar[];
  cond: string;
  loop?: boolean;
  /** Programmzeilen unter der Bedingung: bei wahr, bei falsch. */
  then: string;
  other: string | null;
  note: Txt;
}

const num = (name: string, min: number, max: number, start: number, step = 1): CondVar => ({ name, kind: 'num', min, max, step, start });
const flag = (name: string, start: number): CondVar => ({ name, kind: 'bool', min: 0, max: 1, step: 1, start });

export const COND_SCENES: readonly CondScene[] = [
  {
    id: 'bahn',
    title: txt('Einlass zur Achterbahn', 'Roller coaster entry'),
    image: 'latte',
    vars: [num('age', 4, 18, 13), num('height', 90, 200, 135, 5)],
    cond: 'age >= 12 and height >= 140',
    then: 'print("please get on")',
    other: 'print("sorry")',
    note: txt('Bei „and“ müssen beide Vergleiche True sein.', 'With “and” both comparisons must be True.'),
  },
  {
    id: 'heizung',
    title: txt('Heizung regeln', 'Control the heating'),
    image: 'thermometer',
    vars: [num('temp', 10, 30, 17), flag('window_open', 0)],
    cond: 'temp < 19 and not window_open',
    then: 'heating_on()',
    other: 'heating_off()',
    note: txt('„not“ dreht den Wahrheitswert um: Bei offenem Fenster wird nicht geheizt.', '“not” flips the truth value: no heating while the window is open.'),
  },
  {
    id: 'oder5',
    title: txt('Falle: x > 3 or 5', 'Trap: x > 3 or 5'),
    image: 'lupe',
    vars: [num('x', 0, 10, 2)],
    cond: 'x > 3 or 5',
    then: 'print("large or 5")',
    other: 'print("neither")',
    note: txt('Gemeint war x > 3 or x == 5. Gelesen wird (x > 3) or 5, und die 5 allein zählt als True.', 'What was meant is x > 3 or x == 5. It reads (x > 3) or 5, and the 5 alone counts as True.'),
  },
  {
    id: 'rang',
    title: txt('Rangfolge: Ausflug', 'Precedence: a day out'),
    image: 'ampel',
    vars: [flag('sunny', 1), flag('free', 0), flag('rain', 1)],
    cond: 'sunny or free and not rain',
    then: 'print("go outside")',
    other: 'print("stay in")',
    note: txt('Gelesen wird sunny or (free and (not rain)). Mit eigenen Klammern änderst du die Bedeutung.', 'It is read as sunny or (free and (not rain)). Your own brackets change the meaning.'),
  },
  {
    id: 'kurz',
    title: txt('Kurzschluss: nie durch 0', 'Short circuit: never divide by 0'),
    image: 'waage',
    vars: [num('n', 0, 10, 0), num('total', 0, 60, 20, 5)],
    cond: 'n != 0 and total // n > 4',
    then: 'print("average above 4")',
    other: 'print("nothing to report")',
    note: txt('Ist n gleich 0, steht das Ergebnis nach dem ersten Vergleich fest. Geteilt wird dann nicht.', 'If n is 0 the result is fixed after the first comparison. No division happens.'),
  },
  {
    id: 'schleife',
    title: txt('Schleife: suchen', 'Loop: searching'),
    image: 'kartei',
    vars: [num('i', 0, 12, 3), flag('found', 0)],
    cond: 'i < 10 and not found',
    loop: true,
    then: 'i = i + 1',
    other: null,
    note: txt('Die Schleife läuft weiter, solange die Bedingung True ist: noch Plätze übrig und noch nichts gefunden.', 'The loop goes on while the condition is True: places left and nothing found yet.'),
  },
];

export const condById = (id: string): CondScene => COND_SCENES.find((s) => s.id === id) ?? COND_SCENES[0]!;

/** Werte aus dem Link („13,135“), auf den erlaubten Bereich begrenzt. */
export function decodeValues(s: string, scene: CondScene): number[] {
  const list = s.split(',');
  return scene.vars.map((v, i) => {
    const x = list[i]?.trim() ? Number(list[i]) : NaN;
    return Number.isFinite(x) ? Math.min(v.max, Math.max(v.min, Math.round(x))) : v.start;
  });
}

export const encodeValues = (values: readonly number[]): string => values.join(',');

export const envOf = (scene: CondScene, values: readonly number[]): Record<string, Value> => Object.fromEntries(scene.vars.map((v, i) => [v.name, v.kind === 'bool' ? values[i] === 1 : values[i]!]));
