/**
 * Ansicht „Vererbung“: drei Familien aus je vier Klassen (Oberklasse, zwei
 * Unterklassen, eine Unterklasse davon). Gezeigt wird, wo ein Aufruf seine
 * Methode findet. Der Test führt die Klassentexte aus.
 */
import { txt, type Txt } from '../../../sim-core/info';
import { literal, type Value, type Values } from './classes';

export interface FamilyMethod {
  name: string;
  params?: string;
  body: readonly string[];
  /** Rückgabewert; fehlt er, ändert die Methode ein Attribut. */
  back?: (s: Values) => Value;
}
export interface Member {
  cls: string;
  parent: number;
  attrs: readonly (readonly [string, 'Text' | 'Zahl' | 'Wahrheitswert'])[];
  methods: readonly FamilyMethod[];
  /** Attributwerte des Beispielobjekts. */
  sample: Values;
}
export interface Family {
  key: string;
  name: Txt;
  /** Klassen: 0 Oberklasse, 1 und 2 Unterklassen, 3 Unterklasse von 1. */
  members: readonly [Member, Member, Member, Member];
  /** Aufrufe zur Auswahl: Name der Methode und Argument. */
  calls: readonly (readonly [string, string])[];
  idea: Txt;
}
const back = (name: string, code: string, f: (s: Values) => Value): FamilyMethod => ({ name, body: [`return ${code}`], back: f });
const says = (name: string, word: string): FamilyMethod => back(name, `"${word}"`, () => word);
const setColor: FamilyMethod = { name: 'setze_farbe', params: 'farbe', body: ['self.farbe = farbe'] };

export const FAMILIES: readonly Family[] = [
  {
    key: 'figuren',
    name: txt('Figuren', 'Shapes'),
    members: [
      { cls: 'Figur', parent: -1, attrs: [['farbe', 'Text']], methods: [setColor, back('inhalt', '0', () => 0)], sample: { farbe: 'rot' } },
      {
        cls: 'Rechteck',
        parent: 0,
        attrs: [
          ['breite', 'Zahl'],
          ['höhe', 'Zahl'],
        ],
        methods: [back('inhalt', 'self.breite * self.höhe', (s) => Number(s.breite) * Number(s.höhe)), back('ist_quadrat', 'self.breite == self.höhe', (s) => s.breite === s.höhe)],
        sample: { farbe: 'grün', breite: 6, höhe: 4 },
      },
      { cls: 'Kreis', parent: 0, attrs: [['radius', 'Zahl']], methods: [back('inhalt', '3.14 * self.radius * self.radius', (s) => 3.14 * Number(s.radius) * Number(s.radius))], sample: { farbe: 'orange', radius: 10 } },
      { cls: 'Quadrat', parent: 1, attrs: [], methods: [], sample: { farbe: 'lila', breite: 5, höhe: 5 } },
    ],
    calls: [
      ['inhalt', ''],
      ['setze_farbe', '"blau"'],
      ['ist_quadrat', ''],
    ],
    idea: txt('Quadrat hat keine eigene Methode inhalt(). Es benutzt die von Rechteck.', 'Square has no area() method of its own. It uses the one from Rectangle.'),
  },
  {
    key: 'tiere',
    name: txt('Tiere', 'Animals'),
    members: [
      {
        cls: 'Tier',
        parent: -1,
        attrs: [
          ['name', 'Text'],
          ['alter', 'Zahl'],
        ],
        methods: [says('laut', '...'), says('schlafe', 'Zzz')],
        sample: { name: 'Pip', alter: 2 },
      },
      { cls: 'Hund', parent: 0, attrs: [], methods: [says('laut', 'Wuff'), back('hole_ball', 'self.name + " rennt"', (s) => `${String(s.name)} rennt`)], sample: { name: 'Rex', alter: 3 } },
      { cls: 'Katze', parent: 0, attrs: [], methods: [says('laut', 'Miau')], sample: { name: 'Mia', alter: 5 } },
      { cls: 'Welpe', parent: 1, attrs: [], methods: [says('laut', 'Wiff')], sample: { name: 'Leo', alter: 0 } },
    ],
    calls: [
      ['laut', ''],
      ['schlafe', ''],
      ['hole_ball', ''],
    ],
    idea: txt('Welpe überschreibt laut(). Alles andere erbt er von Hund und Tier.', 'Puppy overrides sound(). It inherits everything else from Dog and Animal.'),
  },
  {
    key: 'fahrzeuge',
    name: txt('Fahrzeuge', 'Vehicles'),
    members: [
      { cls: 'Fahrzeug', parent: -1, attrs: [['tempo', 'Zahl']], methods: [says('fahre', 'rollt'), says('antrieb', '?')], sample: { tempo: 10 } },
      { cls: 'Auto', parent: 0, attrs: [['sitze', 'Zahl']], methods: [says('antrieb', 'Benzin'), says('öffne_kofferraum', 'offen')], sample: { tempo: 50, sitze: 5 } },
      { cls: 'Fahrrad', parent: 0, attrs: [['gang', 'Zahl']], methods: [says('antrieb', 'Muskeln')], sample: { tempo: 15, gang: 3 } },
      { cls: 'Elektroauto', parent: 1, attrs: [['akku', 'Zahl']], methods: [says('antrieb', 'Strom')], sample: { tempo: 50, sitze: 4, akku: 80 } },
    ],
    calls: [
      ['antrieb', ''],
      ['fahre', ''],
      ['öffne_kofferraum', ''],
    ],
    idea: txt('Derselbe Aufruf antrieb() liefert bei jeder Klasse etwas anderes. Das heißt Polymorphie.', 'The same call power() gives a different result for each class. This is called polymorphism.'),
  },
];
export const familyOf = (key: string): Family => FAMILIES.find((f) => f.key === key) ?? FAMILIES[0]!;

/** Klassen von `i` bis zur Oberklasse. */
export function lineage(f: Family, i: number): number[] {
  const out: number[] = [];
  for (let k = i; k >= 0; k = f.members[k]!.parent) out.push(k);
  return out;
}
export const owns = (f: Family, i: number, method: string): boolean => f.members[i]!.methods.some((m) => m.name === method);
export interface Lookup {
  /** Besuchte Klassen der Reihe nach. */
  path: number[];
  /** Klasse mit der gefundenen Methode, sonst -1. */
  found: number;
}
export function lookup(f: Family, i: number, method: string): Lookup {
  const line = lineage(f, i);
  const at = line.findIndex((k) => owns(f, k, method));
  return { path: at < 0 ? line : line.slice(0, at + 1), found: at < 0 ? -1 : line[at]! };
}
/** Attribute eines Objekts mit der Klasse, aus der sie stammen (Oberklasse zuerst). */
export function attrsWithOrigin(f: Family, i: number): { name: string; from: number }[] {
  return lineage(f, i)
    .reverse()
    .flatMap((k) => f.members[k]!.attrs.map(([name]) => ({ name, from: k })));
}
/** Ergebnis eines Aufrufs: Rückgabewert, neue Attributwerte oder `null`, wenn es die Methode nicht gibt. */
export function answer(f: Family, i: number, call: number): { back?: Value; after: Values } | null {
  const [name, arg] = f.calls[call]!;
  const { found } = lookup(f, i, name);
  if (found < 0) return null;
  const m = f.members[found]!.methods.find((x) => x.name === name)!;
  const s = f.members[i]!.sample;
  return m.back ? { back: m.back(s), after: s } : { after: { ...s, farbe: arg.replace(/"/g, '') } };
}
export const objectName = (f: Family, i: number): string => f.members[i]!.cls.toLowerCase();
export const callText = (f: Family, call: number): string => `${f.calls[call]![0]}(${f.calls[call]![1]})`;
/** Programmtext einer Klasse ohne Konstruktor. */
export function memberCode(f: Family, i: number): string[] {
  const m = f.members[i]!;
  const lines = [`class ${m.cls}${m.parent >= 0 ? `(${f.members[m.parent]!.cls})` : ''}:`];
  for (const x of m.methods) lines.push(`    def ${x.name}(self${x.params ? `, ${x.params}` : ''}):`, ...x.body.map((l) => `        ${l}`));
  if (!m.methods.length) lines.push('    pass');
  return lines;
}
export const constructorText = (f: Family, i: number): string => `${f.members[i]!.cls}(${Object.values(f.members[i]!.sample).map(literal).join(', ')})`;
