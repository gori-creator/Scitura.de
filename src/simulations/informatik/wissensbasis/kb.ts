/**
 * Die beiden Wissensbasen (erfundene Familie, Tierbestimmung) und ihre
 * Darstellung als deutscher bzw. englischer Satz und in logischer Schreibweise.
 */
import { isVar, lit, NEQ, notLit, plainVar, type Kb, type Literal, type Rule } from './model';
import type { Lang } from './common';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/* ---------------- Namen ---------------- */

const EN_NAMES: Record<string, string> = {
  elternteil: 'parent',
  grosselternteil: 'grandparent',
  geschwister: 'sibling',
  vorfahre: 'ancestor',
  [NEQ]: 'different',
  vogel: 'bird',
  saeugetier: 'mammal',
  amphibie: 'amphibian',
  wirbeltier: 'vertebrate',
  pinguin: 'penguin',
  papagei: 'parrot',
  frosch: 'frog',
  delfin: 'dolphin',
  hund: 'dog',
  flugunfaehig: 'flightless',
  fliegt: 'flies',
  federn: 'feathers',
  saeugt: 'nurses_young',
  fell: 'fur',
  bellt: 'barks',
  ganz_im_wasser: 'lives_in_water',
  feuchte_haut: 'moist_skin',
  kaulquappe: 'was_tadpole',
  sprungbeine: 'jumping_legs',
  paddelfluegel: 'paddle_wings',
  krummschnabel: 'hooked_beak',
  kletterfuss: 'climbing_feet',
  legt_eier: 'lays_eggs',
  tier: 'animal',
};

/** Sinnlose Namen: Der Rechner arbeitet damit genauso. */
const BLIND = ['p', 'q', 'r', 's', 't', 'u', 'v', 'w'];
export function blindName(name: string): string {
  const all = Object.keys(EN_NAMES);
  const i = all.indexOf(name);
  return i < 0 ? name : `${BLIND[i % BLIND.length]}${i + 1}`;
}

export interface Show {
  lang: Lang;
  /** Sinnlose statt sprechende Namen. */
  blind?: boolean;
}

export function nameOf(n: string, s: Show): string {
  if (s.blind) return blindName(n);
  return s.lang === 'en' ? (EN_NAMES[n] ?? n) : n;
}

/** Aussage in logischer Schreibweise, z. B. `elternteil(anna, ben)`. */
export function formula(l: Literal, s: Show): string {
  const args = l.a.map((a) => (isVar(a) ? plainVar(a) : nameOf(a, s)));
  const core = l.p === NEQ ? `${args[0]} \\= ${args[1]}` : `${nameOf(l.p, s)}(${args.join(', ')})`;
  return l.not ? `\\+ ${core}` : core;
}

export function ruleLines(r: Rule, s: Show): string[] {
  return [`${formula(r.head, s)} :-`, ...r.body.map((b, i) => `  ${formula(b, s)}${i === r.body.length - 1 ? '.' : ','}`)];
}
export const ruleText = (r: Rule, s: Show): string => ruleLines(r, s).map((x) => x.trim()).join(' ');

/* ---------------- Familie ---------------- */

/** Erfundene Familie: nur Namensschilder. */
export const PEOPLE = ['anna', 'ben', 'clara', 'david', 'emma', 'felix', 'greta'] as const;
export const PARENTS: readonly (readonly [string, string])[] = [
  ['anna', 'ben'],
  ['anna', 'clara'],
  ['ben', 'david'],
  ['ben', 'emma'],
  ['clara', 'felix'],
  ['emma', 'greta'],
];

const R = (id: number, head: Literal, ...body: Literal[]): Rule => ({ id, head, body });

export const FAMILY_RULES: readonly Rule[] = [
  R(1, lit('grosselternteil', 'X', 'Z'), lit('elternteil', 'X', 'Y'), lit('elternteil', 'Y', 'Z')),
  R(2, lit('geschwister', 'X', 'Y'), lit('elternteil', 'E', 'X'), lit('elternteil', 'E', 'Y'), lit(NEQ, 'X', 'Y')),
  R(3, lit('vorfahre', 'X', 'Y'), lit('elternteil', 'X', 'Y')),
  R(4, lit('vorfahre', 'X', 'Z'), lit('elternteil', 'X', 'Y'), lit('vorfahre', 'Y', 'Z')),
];

/** Faktenliste; `off` nennt die Nummern (1–6) der ausgeschalteten Fakten. */
export function familyFacts(off = ''): Literal[] {
  return PARENTS.filter((_, i) => !off.includes(String(i + 1))).map(([x, y]) => lit('elternteil', x, y));
}
export const familyKb = (off = '', rules: readonly Rule[] = FAMILY_RULES): Kb => ({ facts: familyFacts(off), rules });

/** Regelreihenfolge für die Frage „Ist die Reihenfolge egal?“ */
export type Order = 'gut' | 'rek' | 'links';
const LEFT = R(4, lit('vorfahre', 'X', 'Z'), lit('vorfahre', 'X', 'Y'), lit('elternteil', 'Y', 'Z'));
export function orderedRules(order: Order): Rule[] {
  const base = FAMILY_RULES[2]!;
  const rec = FAMILY_RULES[3]!;
  if (order === 'rek') return [rec, base];
  if (order === 'links') return [LEFT, base];
  return [base, rec];
}

/** Fragen der Ansicht „Anfrage“. */
export const QUERIES: readonly Literal[] = [
  lit('elternteil', 'anna', 'ben'),
  lit('elternteil', 'ben', 'X'),
  lit('grosselternteil', 'anna', 'X'),
  lit('geschwister', 'david', 'X'),
  lit('vorfahre', 'anna', 'greta'),
  lit('vorfahre', 'X', 'greta'),
  lit('vorfahre', 'anna', 'X'),
  lit('elternteil', 'greta', 'anna'),
];

/* ---------------- Tiere ---------------- */

export const FEATURES = ['federn', 'saeugt', 'fell', 'bellt', 'ganz_im_wasser', 'feuchte_haut', 'kaulquappe', 'sprungbeine', 'paddelfluegel', 'krummschnabel', 'kletterfuss', 'legt_eier'] as const;
export type Feature = (typeof FEATURES)[number];

export const FEATURE_TEXT: Record<Feature, Txt> = {
  federn: txt('hat Federn', 'has feathers'),
  saeugt: txt('säugt seine Jungen', 'nurses its young'),
  fell: txt('hat Fell', 'has fur'),
  bellt: txt('bellt', 'barks'),
  ganz_im_wasser: txt('lebt nur im Wasser', 'lives only in water'),
  feuchte_haut: txt('feuchte, nackte Haut', 'moist bare skin'),
  kaulquappe: txt('war eine Kaulquappe', 'was a tadpole'),
  sprungbeine: txt('lange Sprungbeine', 'long jumping legs'),
  paddelfluegel: txt('rudert mit Flügeln', 'swims with its wings'),
  krummschnabel: txt('krummer Schnabel', 'hooked beak'),
  kletterfuss: txt('2 Zehen vor, 2 zurück', '2 toes fore, 2 aft'),
  legt_eier: txt('legt Eier', 'lays eggs'),
};

export type AnimalId = 'pinguin' | 'papagei' | 'frosch' | 'delfin' | 'hund' | 'fledermaus';
export const ANIMALS: readonly { id: AnimalId; label: Txt; features: readonly Feature[] }[] = [
  { id: 'pinguin', label: txt('Pinguin', 'Penguin'), features: ['federn', 'paddelfluegel', 'legt_eier'] },
  { id: 'papagei', label: txt('Papagei', 'Parrot'), features: ['federn', 'krummschnabel', 'kletterfuss', 'legt_eier'] },
  { id: 'frosch', label: txt('Frosch', 'Frog'), features: ['feuchte_haut', 'kaulquappe', 'sprungbeine', 'legt_eier'] },
  { id: 'delfin', label: txt('Delfin', 'Dolphin'), features: ['saeugt', 'ganz_im_wasser'] },
  { id: 'hund', label: txt('Hund', 'Dog'), features: ['saeugt', 'fell', 'bellt'] },
  { id: 'fledermaus', label: txt('Fledermaus', 'Bat'), features: ['saeugt', 'fell'] },
];
export const animalOf = (id: string) => ANIMALS.find((a) => a.id === id) ?? ANIMALS[0]!;

/** Merkmale aus dem Link (12 Zeichen 0/1); sonst die des Tieres. */
export function featuresOf(id: string, mask: string): Feature[] {
  if (/^[01]{12}$/.test(mask)) return FEATURES.filter((_, i) => mask[i] === '1');
  return [...animalOf(id).features];
}
export const maskOf = (list: readonly string[]): string => FEATURES.map((f) => (list.includes(f) ? '1' : '0')).join('');

const is = (p: string, ...body: string[]) => [lit(p, 'X'), ...body.map((b) => lit(b, 'X'))] as const;
const A = (id: number, [head, ...body]: readonly Literal[]): Rule => ({ id, head: head!, body });

export const EXCEPTION_RULE = 13;
export const ANIMAL_RULES: readonly Rule[] = [
  A(1, is('vogel', 'federn')),
  A(2, is('saeugetier', 'saeugt')),
  A(3, is('amphibie', 'kaulquappe', 'feuchte_haut')),
  A(4, is('pinguin', 'vogel', 'paddelfluegel')),
  A(5, is('papagei', 'vogel', 'krummschnabel', 'kletterfuss')),
  A(6, is('frosch', 'amphibie', 'sprungbeine')),
  A(7, is('delfin', 'saeugetier', 'ganz_im_wasser')),
  A(8, is('hund', 'saeugetier', 'fell', 'bellt')),
  A(9, is('wirbeltier', 'vogel')),
  A(10, is('wirbeltier', 'saeugetier')),
  A(11, is('wirbeltier', 'amphibie')),
  A(12, is('flugunfaehig', 'pinguin')),
  { id: EXCEPTION_RULE, head: lit('fliegt', 'X'), body: [lit('vogel', 'X'), notLit('flugunfaehig', 'X')] },
];
/** Die Ausnahme weggelassen: „Alle Vögel fliegen.“ */
export const SIMPLE_FLY: Rule = A(EXCEPTION_RULE, is('fliegt', 'vogel'));
/** Eine falsche Regel für die Frage „Werden mehr Regeln immer klüger?“ */
export const WRONG_RULE: Rule = A(14, is('vogel', 'legt_eier'));

export const SPECIES = ['pinguin', 'papagei', 'frosch', 'delfin', 'hund'] as const;

export const THING = 'tier';
export function animalKb(features: readonly string[], o: { exception?: boolean; wrong?: boolean } = {}): Kb {
  let rules = o.exception === false ? ANIMAL_RULES.map((r) => (r.id === EXCEPTION_RULE ? SIMPLE_FLY : r)) : [...ANIMAL_RULES];
  if (o.wrong) rules = [...rules, WRONG_RULE];
  return { facts: features.map((f) => lit(f, THING)), rules };
}

/* ---------------- Sätze ---------------- */

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const person = (t: string, s: Show): string => (isVar(t) ? plainVar(t) : s.blind ? blindName(t) : cap(t));

const KINDS: Record<string, Txt> = {
  vogel: txt('ein Vogel', 'a bird'),
  saeugetier: txt('ein Säugetier', 'a mammal'),
  amphibie: txt('eine Amphibie', 'an amphibian'),
  wirbeltier: txt('ein Wirbeltier', 'a vertebrate'),
  pinguin: txt('ein Pinguin', 'a penguin'),
  papagei: txt('ein Papagei', 'a parrot'),
  frosch: txt('ein Frosch', 'a frog'),
  delfin: txt('ein Delfin', 'a dolphin'),
  hund: txt('ein Hund', 'a dog'),
  flugunfaehig: txt('flugunfähig', 'flightless'),
};

/** Dieselbe Aussage als Satz (ohne Schlusspunkt). */
export function sentence(l: Literal, lang: Lang): string {
  const s: Show = { lang };
  const [x = '', y = ''] = l.a.map((a) => person(a, s));
  const de = lang === 'de';
  let out: string;
  if (l.p === 'elternteil') out = de ? `${x} ist ein Elternteil von ${y}` : `${x} is a parent of ${y}`;
  else if (l.p === 'grosselternteil') out = de ? `${x} ist ein Großelternteil von ${y}` : `${x} is a grandparent of ${y}`;
  else if (l.p === 'geschwister') out = de ? `${x} und ${y} sind Geschwister` : `${x} and ${y} are siblings`;
  else if (l.p === 'vorfahre') out = de ? `${x} gehört zu den Vorfahren von ${y}` : `${x} is an ancestor of ${y}`;
  else if (l.p === NEQ) out = de ? `${x} und ${y} sind verschieden` : `${x} and ${y} are different`;
  else if (l.p === 'fliegt') out = de ? 'Das Tier fliegt' : 'The animal flies';
  else if (KINDS[l.p]) out = de ? `Das Tier ist ${KINDS[l.p]!.de}` : `The animal is ${KINDS[l.p]!.en}`;
  else out = `${de ? 'Das Tier' : 'The animal'}: ${FEATURE_TEXT[l.p as Feature]?.[lang] ?? l.p}`;
  return l.not ? `${de ? 'Nicht beweisbar' : 'Not provable'}: ${out}` : out;
}

/** Frage als Satz, z. B. „Von wem ist Ben ein Elternteil?“ */
export function question(l: Literal, lang: Lang): string {
  const vars = l.a.filter(isVar);
  const s = sentence(l, lang);
  if (!vars.length) return lang === 'de' ? `Stimmt es: ${s}?` : `Is it true: ${s}?`;
  return lang === 'de' ? `Für welche ${vars[0]} gilt: ${s}?` : `For which ${vars[0]} is it true: ${s}?`;
}
