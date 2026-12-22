/**
 * Ansicht „Klassen“: vier Klassen als Bauplan. Zu jeder Klasse gehören
 * Attribute mit Typ, Methoden mit Programmtext und das Verhalten als Funktion.
 * Der Test führt den Programmtext aus und vergleicht ihn mit der Funktion.
 */
import { txt, type Txt } from '../../../sim-core/info';

export type Value = string | number | boolean;
export type Values = Record<string, Value>;
export interface Method {
  name: string;
  params: string;
  /** Argument beim Aufruf in der Simulation. */
  arg?: number;
  body: readonly string[];
  run: (s: Values, arg: number) => Values;
  /** Rückgabewert (nur bei Anfragen). */
  ask?: (s: Values) => Value;
}
export interface Blueprint {
  key: string;
  cls: string;
  about: Txt;
  attrs: readonly (readonly [string, 'Text' | 'Zahl' | 'Wahrheitswert'])[];
  /** Parameter des Konstruktors; übrige Attribute bekommen einen festen Startwert. */
  params: readonly string[];
  fixed: Values;
  /** Werte für die ersten vier Objekte. */
  starts: readonly (readonly Value[])[];
  methods: readonly Method[];
}
export const BLUEPRINTS: readonly Blueprint[] = [
  {
    key: 'konto',
    cls: 'Konto',
    about: txt('Jedes Konto hat einen eigenen Stand.', 'Every account has its own balance.'),
    attrs: [
      ['inhaber', 'Text'],
      ['stand', 'Zahl'],
    ],
    params: ['inhaber', 'stand'],
    fixed: {},
    starts: [
      ['Ada', 50],
      ['Ben', 20],
      ['Cem', 0],
      ['Dana', 80],
    ],
    methods: [
      { name: 'einzahlen', params: 'betrag', arg: 20, body: ['self.stand = self.stand + betrag'], run: (s, a) => ({ ...s, stand: Number(s.stand) + a }) },
      { name: 'abheben', params: 'betrag', arg: 50, body: ['if betrag <= self.stand:', '    self.stand = self.stand - betrag'], run: (s, a) => (a <= Number(s.stand) ? { ...s, stand: Number(s.stand) - a } : s) },
      { name: 'ist_leer', params: '', body: ['return self.stand == 0'], run: (s) => s, ask: (s) => s.stand === 0 },
    ],
  },
  {
    key: 'lampe',
    cls: 'Lampe',
    about: txt('Jede Lampe ist für sich an oder aus.', 'Every lamp is on or off by itself.'),
    attrs: [
      ['farbe', 'Text'],
      ['an', 'Wahrheitswert'],
      ['stufe', 'Zahl'],
    ],
    params: ['farbe'],
    fixed: { an: false, stufe: 1 },
    starts: [['rot'], ['blau'], ['grün'], ['orange']],
    methods: [
      { name: 'schalte', params: '', body: ['self.an = not self.an'], run: (s) => ({ ...s, an: !s.an }) },
      { name: 'heller', params: '', body: ['if self.stufe < 3:', '    self.stufe = self.stufe + 1'], run: (s) => (Number(s.stufe) < 3 ? { ...s, stufe: Number(s.stufe) + 1 } : s) },
      { name: 'setze_farbe', params: 'farbe', body: ['self.farbe = farbe'], run: (s) => ({ ...s, farbe: 'lila' }) },
    ],
  },
  {
    key: 'hund',
    cls: 'Hund',
    about: txt('Jeder Hund hat Namen, Alter und Hunger für sich.', 'Every dog has its own name, age and appetite.'),
    attrs: [
      ['name', 'Text'],
      ['alter', 'Zahl'],
      ['satt', 'Wahrheitswert'],
    ],
    params: ['name', 'alter'],
    fixed: { satt: false },
    starts: [
      ['Rex', 3],
      ['Luna', 1],
      ['Balu', 7],
      ['Kira', 5],
    ],
    methods: [
      { name: 'friss', params: '', body: ['self.satt = True'], run: (s) => ({ ...s, satt: true }) },
      { name: 'spiele', params: '', body: ['self.satt = False'], run: (s) => ({ ...s, satt: false }) },
      { name: 'geburtstag', params: '', body: ['self.alter = self.alter + 1'], run: (s) => ({ ...s, alter: Number(s.alter) + 1 }) },
    ],
  },
  {
    key: 'fahrrad',
    cls: 'Fahrrad',
    about: txt('Gang und Tempo gehören zu jedem Fahrrad einzeln.', 'Gear and speed belong to each bicycle separately.'),
    attrs: [
      ['farbe', 'Text'],
      ['gang', 'Zahl'],
      ['tempo', 'Zahl'],
    ],
    params: ['farbe'],
    fixed: { gang: 1, tempo: 0 },
    starts: [['blau'], ['rot'], ['grün'], ['lila']],
    methods: [
      { name: 'schalte_hoch', params: '', body: ['if self.gang < 7:', '    self.gang = self.gang + 1'], run: (s) => (Number(s.gang) < 7 ? { ...s, gang: Number(s.gang) + 1 } : s) },
      { name: 'tritt', params: '', body: ['self.tempo = self.tempo + self.gang'], run: (s) => ({ ...s, tempo: Number(s.tempo) + Number(s.gang) }) },
      { name: 'bremse', params: '', body: ['self.tempo = 0'], run: (s) => ({ ...s, tempo: 0 }) },
    ],
  },
];
export const blueprintOf = (key: string): Blueprint => BLUEPRINTS.find((b) => b.key === key) ?? BLUEPRINTS[0]!;
export const literal = (x: Value): string => (typeof x === 'string' ? `"${x}"` : typeof x === 'boolean' ? (x ? 'True' : 'False') : String(x));
/** Argumente beim Aufruf einer Methode, zum Beispiel `20` oder `"lila"`. */
export const argText = (m: Method): string => (m.name === 'setze_farbe' ? '"lila"' : m.arg === undefined ? '' : String(m.arg));
export const callOf = (m: Method): string => `${m.name}(${argText(m)})`;
export const signature = (m: Method): string => `${m.name}(${m.params})`;

/** Programmtext der Klasse. */
export function classCode(b: Blueprint): string[] {
  const lines = [`class ${b.cls}:`, `    def __init__(self, ${b.params.join(', ')}):`];
  for (const [a] of b.attrs) lines.push(`        self.${a} = ${a in b.fixed ? literal(b.fixed[a]!) : a}`);
  for (const m of b.methods) {
    lines.push(`    def ${m.name}(self${m.params ? `, ${m.params}` : ''}):`);
    lines.push(...m.body.map((l) => `        ${l}`));
  }
  return lines;
}
/** Zeile der Methode im Programmtext (ab 1); `-1` meint den Konstruktor. */
export const methodLine = (b: Blueprint, i: number): number => classCode(b).findIndex((l) => l.includes(`def ${i < 0 ? '__init__' : b.methods[i]!.name}(`)) + 1;

/* ---------------- Verlauf ---------------- */
export const MAX_OBJECTS = 4;
export const MAX_OPS = 30;
/** „n“ erzeugt ein Objekt; „b1“ ruft beim zweiten Objekt die zweite Methode auf. */
export type FactoryOp = { k: 'new' } | { k: 'call'; who: number; m: number };
export function readOps(raw: string): FactoryOp[] {
  const out: FactoryOp[] = [];
  let made = 0;
  for (const m of raw.matchAll(/n|([a-d])([0-2])/g)) {
    if (out.length >= MAX_OPS) break;
    if (m[0] === 'n') {
      if (made < MAX_OBJECTS) {
        out.push({ k: 'new' });
        made++;
      }
    } else {
      const who = 'abcd'.indexOf(m[1]!);
      if (who < made) out.push({ k: 'call', who, m: Number(m[2]) });
    }
  }
  return out;
}
export const writeOps = (ops: readonly FactoryOp[]): string => ops.map((o) => (o.k === 'new' ? 'n' : 'abcd'[o.who]! + o.m)).join('');

export function construct(b: Blueprint, i: number): Values {
  const given = b.starts[i % b.starts.length]!;
  return Object.fromEntries(b.attrs.map(([a]) => [a, a in b.fixed ? b.fixed[a]! : given[b.params.indexOf(a)]!]));
}
export const constructText = (b: Blueprint, i: number): string => `${b.cls}(${b.starts[i % b.starts.length]!.map(literal).join(', ')})`;
export interface FactoryState {
  objects: Values[];
  last: { op: FactoryOp; who: number; before: Values | null; after: Values; back?: Value } | null;
}
export function runOps(b: Blueprint, ops: readonly FactoryOp[]): FactoryState {
  const objects: Values[] = [];
  let last: FactoryState['last'] = null;
  for (const op of ops) {
    if (op.k === 'new') {
      const after = construct(b, objects.length);
      objects.push(after);
      last = { op, who: objects.length - 1, before: null, after };
    } else {
      const before = objects[op.who]!;
      const m = b.methods[op.m]!;
      const after = m.run(before, m.arg ?? 0);
      objects[op.who] = after;
      last = { op, who: op.who, before, after, back: m.ask?.(before) };
    }
  }
  return { objects, last };
}
