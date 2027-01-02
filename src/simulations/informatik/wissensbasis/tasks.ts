/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Die Werte wechseln mit der Aufgabennummer (reproduzierbar); alle
 * Lösungen rechnet die Logik-Maschine der Simulation aus.
 */
import { seededRandom } from '../../../sim-core';
import { animalKb, ANIMAL_RULES, animalOf, ANIMALS, FAMILY_RULES, FEATURE_TEXT, formula, orderedRules, ruleText, sentence, SPECIES, THING, txt, type Txt } from './kb';
import { backward, forward, keyOf, lit, type Kb, type Literal } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const NAMES = ['anna', 'ben', 'clara', 'david', 'emma', 'felix', 'greta', 'hanna', 'jonas', 'lena', 'mia', 'paul'] as const;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Gegebenes (Fakten, Regeln), jede Zeile in Festbreite. */
  given: Txt[];
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  photo: ImageKey;
}

type Rand = () => number;
type Body = Omit<Task, 'n' | 'kind' | 'level'>;

const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
const int = (rand: Rand, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

const F = (l: Literal): Txt => both((lang) => formula(l, { lang }));
const factLine = (l: Literal): Txt => both((lang) => `${formula(l, { lang })}.`);
const S = (l: Literal): Txt => both((lang) => sentence(l, lang));
const listed = (list: readonly Txt[], l: 'de' | 'en') => list.map((x) => x[l]).join(', ');

export interface Family {
  names: string[];
  kb: Kb;
}
/** Zufälliger kleiner Stammbaum: sechs Personen, jede außer der ersten hat einen Elternteil. */
export function randomFamily(rand: Rand): Family {
  for (;;) {
    const names = shuffle(NAMES, rand).slice(0, 6);
    const parent = names.map((_, i) => (i === 0 ? -1 : int(rand, Math.max(0, i - 3), i - 1)));
    const facts = names.slice(1).map((c, i) => lit('elternteil', names[parent[i + 1]!]!, c));
    const kb = { facts, rules: FAMILY_RULES };
    // Mindestens drei Ebenen, sonst gäbe es keine Großeltern
    const all = [...forward(kb).known.values()];
    if (all.length > facts.length + 3 && all.some((d) => d.lit.p === 'grosselternteil')) return { names, kb: { facts: shuffle(facts, rand), rules: FAMILY_RULES } };
  }
}

/** Alle beweisbaren Aussagen einer Wissensbasis, je Wissensbasis nur einmal gerechnet. */
const closures = new WeakMap<Kb, ReadonlySet<string>>();
function holds(kb: Kb, goal: Literal): boolean {
  let all = closures.get(kb);
  if (!all) closures.set(kb, (all = new Set(forward(kb).known.keys())));
  return all.has(keyOf(goal));
}
const valuesOf = (kb: Kb, p: string, a: string, names: readonly string[]): string[] => names.filter((n) => holds(kb, lit(p, a, n)));
const ruleGiven = (ids: readonly number[]): Txt[] => ids.map((id) => both((l) => ruleText(FAMILY_RULES[id - 1]!, { lang: l })));

/* ---------------- Grundniveau ---------------- */

function notation(rand: Rand): Body {
  const [a, b] = shuffle(NAMES, rand) as string[];
  const p = pick(['elternteil', 'grosselternteil', 'vorfahre', 'geschwister'], rand);
  const right = lit(p, a!, b!);
  const others = shuffle(['elternteil', 'grosselternteil', 'vorfahre', 'geschwister'].filter((q) => q !== p), rand);
  // Geschwister ist in beide Richtungen wahr: Dort keine vertauschte Antwort anbieten
  const wrong = p === 'geschwister' ? others.map((q) => lit(q, a!, b!)) : [lit(p, b!, a!), lit(others[0]!, a!, b!), lit(others[1]!, a!, b!)];
  const c = choice([right, ...wrong].map(S), rand);
  return {
    question: both((l) => (l === 'de' ? `Welcher Satz sagt dasselbe wie ${formula(right, { lang: l })}?` : `Which sentence says the same as ${formula(right, { lang: l })}?`)),
    given: [],
    ...c,
    solution: both((l) => (l === 'de' ? `Richtig: „${sentence(right, l)}“. Der erste Name steht für die erste Rolle.` : `Correct: “${sentence(right, l)}”. The first name takes the first role.`)),
    photo: 'karteikasten',
  };
}

function derivable(rand: Rand): Body {
  const fam = randomFamily(rand);
  const want = rand() < 0.5;
  const all: Literal[] = [];
  for (const p of ['grosselternteil', 'vorfahre', 'geschwister']) for (const a of fam.names) for (const b of fam.names) if (a !== b) all.push(lit(p, a, b));
  const goal = pick(
    all.filter((g) => holds(fam.kb, g) === want),
    rand,
  );
  const options = [txt('ja, beweisbar', 'yes, provable'), txt('nein, nicht beweisbar', 'no, not provable')];
  const rules = goal.p === 'grosselternteil' ? [1] : goal.p === 'geschwister' ? [2] : [3, 4];
  return {
    question: both((l) => (l === 'de' ? `Ist ${formula(goal, { lang: l })} aus diesen Fakten beweisbar?` : `Can ${formula(goal, { lang: l })} be proved from these facts?`)),
    given: [...fam.kb.facts.map(factLine), ...ruleGiven(rules)],
    options,
    answer: want ? 0 : 1,
    solution: both((l) =>
      want
        ? l === 'de' ? `Ja: Eine Regelkette führt von den Fakten zu ${formula(goal, { lang: l })}.` : `Yes: a chain of rules leads from the facts to ${formula(goal, { lang: l })}.`
        : l === 'de' ? `Nein: Keine Regel führt von diesen Fakten zu ${formula(goal, { lang: l })}.` : `No: no rule leads from these facts to ${formula(goal, { lang: l })}.`,
    ),
    photo: 'lupe',
  };
}

function countSolutions(rand: Rand): Body {
  const fam = randomFamily(rand);
  const p = pick(['elternteil', 'vorfahre', 'grosselternteil', 'geschwister'], rand);
  const who = pick(fam.names, rand);
  const list = valuesOf(fam.kb, p, who, fam.names);
  const goal = lit(p, who, 'X');
  const rules = p === 'grosselternteil' ? [1] : p === 'geschwister' ? [2] : p === 'vorfahre' ? [3, 4] : [];
  return {
    question: both((l) => (l === 'de' ? `Anfrage: ?-\u00a0${formula(goal, { lang: l })}. Wie viele Lösungen hat sie?` : `Query: ?-\u00a0${formula(goal, { lang: l })}. How many solutions does it have?`)),
    given: [...fam.kb.facts.map(factLine), ...ruleGiven(rules)],
    options: null,
    answer: list.length,
    solution: both((l) => (list.length ? (l === 'de' ? `Es sind ${list.length}: X = ${list.join(', ')}.` : `There are ${list.length}: X = ${list.join(', ')}.`) : l === 'de' ? 'Es sind 0: Für kein X ist die Aussage beweisbar.' : 'There are 0: the statement is not provable for any X.')),
    photo: 'regal',
  };
}

function findValue(rand: Rand): Body {
  for (;;) {
    const fam = randomFamily(rand);
    const p = pick(['grosselternteil', 'vorfahre', 'geschwister'], rand);
    const who = pick(fam.names, rand);
    const good = valuesOf(fam.kb, p, who, fam.names);
    const bad = fam.names.filter((n) => n !== who && !good.includes(n));
    if (!good.length || bad.length < 3) continue;
    const goal = lit(p, who, 'X');
    const value = pick(good, rand);
    const c = choice([value, ...shuffle(bad, rand).slice(0, 3)].map((n) => txt(`X = ${n}`, `X = ${n}`)), rand);
    return {
      question: both((l) => (l === 'de' ? `Anfrage: ?-\u00a0${formula(goal, { lang: l })}. Welcher Wert ist eine Lösung?` : `Query: ?-\u00a0${formula(goal, { lang: l })}. Which value is a solution?`)),
      given: [...fam.kb.facts.map(factLine), ...ruleGiven(p === 'grosselternteil' ? [1] : p === 'geschwister' ? [2] : [3, 4])],
      ...c,
      solution: both((l) => (l === 'de' ? `X = ${value}: ${sentence(lit(p, who, value), l)}.` : `X = ${value}: ${sentence(lit(p, who, value), l)}.`)),
      photo: 'puzzle',
    };
  }
}

const featureLines = (features: readonly string[]): Txt[] => features.map((f) => both((l) => `${formula(lit(f, THING), { lang: l })}.`));

function whichAnimal(rand: Rand): Body {
  const a = animalOf(pick(SPECIES, rand));
  let features = [...a.features];
  if (rand() < 0.3) features = features.filter((f) => f !== features[features.length - 1 - (a.id === 'pinguin' || a.id === 'papagei' || a.id === 'frosch' ? 1 : 0)]);
  if (rand() < 0.5 && !features.includes('legt_eier') && a.id !== 'delfin' && a.id !== 'hund') features.push('legt_eier');
  features = shuffle(features, rand);
  const res = forward(animalKb(features));
  const found = SPECIES.find((p) => res.known.has(keyOf(lit(p, THING))));
  const none = txt('keines: kein Tier ist beweisbar', 'none: no animal can be proved');
  const species = (p: string) => both((l) => animalOf(p).label[l]);
  const correct = found ? species(found) : none;
  const wrong = shuffle(SPECIES.filter((p) => p !== found), rand).slice(0, found ? 2 : 3).map(species);
  if (found) wrong.push(none);
  const c = choice([correct, ...wrong], rand);
  return {
    question: txt('Welches Tier folgt aus diesen Fakten mit den Tierregeln?', 'Which animal follows from these facts with the animal rules?'),
    given: [...featureLines(features), ...[1, 2, 3, 4, 5, 6, 7, 8].map((id) => both((l) => ruleText(ANIMAL_RULES[id - 1]!, { lang: l })))],
    ...c,
    solution: found
      ? both((l) => (l === 'de' ? `Richtig: ${correct.de}.` : `Correct: ${correct.en}.`))
      : txt('Kein Tier ist beweisbar: Für jede Tierart fehlt mindestens ein Merkmal.', 'No animal can be proved: for every kind at least one feature is missing.'),
    // Kein Tierbild: Es würde die Antwort verraten
    photo: 'lupe',
  };
}

function firstRule(rand: Rand): Body {
  const a = pick(ANIMALS, rand);
  const res = forward(animalKb(a.features));
  const right = res.rounds[0]!.fired[0]!;
  const show = (id: number) => both((l) => ruleText(ANIMAL_RULES[id - 1]!, { lang: l }));
  const c = choice([right, ...shuffle([4, 5, 6, 7, 8, 9, 10, 12], rand).slice(0, 3)].map(show), rand);
  return {
    question: both((l) => (l === 'de' ? `Welche Regel kann in der ersten Runde feuern, wenn nur diese Fakten da sind (${listed(a.features.map((f) => FEATURE_TEXT[f]), l)})?` : `Which rule can fire in the first round with only these facts (${listed(a.features.map((f) => FEATURE_TEXT[f]), l)})?`)),
    given: featureLines(a.features),
    ...c,
    solution: both((l) => (l === 'de' ? `Nur ${ruleText(ANIMAL_RULES[right - 1]!, { lang: l })} Ihre Voraussetzungen sind schon Fakten.` : `Only ${ruleText(ANIMAL_RULES[right - 1]!, { lang: l })} Its conditions are facts already.`)),
    photo: a.id as ImageKey,
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */

function newInRound(rand: Rand): Body {
  const fam = randomFamily(rand);
  const res = forward(fam.kb);
  const k = res.rounds[1]!.added.length && rand() < 0.6 ? 2 : 1;
  const added = res.rounds[k - 1]!.added.map((key) => F(res.known.get(key)!.lit));
  return {
    question: both((l) => (l === 'de' ? `Vorwärtsverkettung mit allen vier Familienregeln: Wie viele neue Aussagen entstehen in Runde ${k}?` : `Forward chaining with all four family rules: how many new statements appear in round ${k}?`)),
    given: [...fam.kb.facts.map(factLine), ...ruleGiven([1, 2, 3, 4])],
    options: null,
    answer: added.length,
    solution: both((l) => (l === 'de' ? `${added.length}: ${listed(added, l)}. Jede Regel sieht nur die Aussagen vom Rundenbeginn.` : `${added.length}: ${listed(added, l)}. Every rule only sees the statements from the start of the round.`)),
    photo: 'karteikasten',
  };
}

function firstSolution(rand: Rand): Body {
  for (;;) {
    const fam = randomFamily(rand);
    const who = pick(fam.names, rand);
    const order = rand() < 0.5 ? 'gut' : 'rek';
    const rules = orderedRules(order);
    const goal = lit('vorfahre', who, 'X');
    const res = backward({ facts: fam.kb.facts, rules }, goal);
    if (res.solutions.length < 3) continue;
    const values = res.solutions.map((s) => s.a[1]!);
    const others = shuffle(values.slice(1), rand).slice(0, 3);
    for (const n of shuffle(fam.names, rand)) if (others.length < 3 && n !== values[0] && !others.includes(n)) others.push(n);
    const c = choice([values[0]!, ...others].map((n) => txt(`X = ${n}`, `X = ${n}`)), rand);
    return {
      question: both((l) =>
        l === 'de' ? `Fakten von oben nach unten, Regeln in dieser Reihenfolge: Welche Lösung von ${formula(goal, { lang: l })} findet die Suche zuerst?` : `Facts from top to bottom, rules in this order: which solution of ${formula(goal, { lang: l })} does the search find first?`,
      ),
      given: [...rules.map((r) => both((l) => ruleText(r, { lang: l }))), ...fam.kb.facts.map(factLine)],
      ...c,
      solution: both((l) => (l === 'de' ? `Zuerst X = ${values[0]}; danach ${values.slice(1).join(', ')}.` : `First X = ${values[0]}; then ${values.slice(1).join(', ')}.`)),
      photo: 'lupe',
    };
  }
}

function rulesChecked(rand: Rand): Body {
  for (;;) {
    const fam = randomFamily(rand);
    const pairs: Literal[] = [];
    for (const a of fam.names)
      for (const b of fam.names) if (holds(fam.kb, lit('vorfahre', a, b)) && !holds(fam.kb, lit('elternteil', a, b))) pairs.push(lit('vorfahre', a, b));
    if (!pairs.length) continue;
    const goal = pick(pairs, rand);
    const res = backward({ facts: fam.kb.facts, rules: FAMILY_RULES.slice(2) }, goal, { first: true });
    return {
      question: both((l) =>
        l === 'de'
          ? `Rückwärts, nur Regeln 3 und 4, Fakten von oben nach unten: Wie oft wird eine Regel versucht, bis ${formula(goal, { lang: l })} bewiesen ist?`
          : `Backward, only rules 3 and 4, facts from top to bottom: how often is a rule tried until ${formula(goal, { lang: l })} is proved?`,
      ),
      given: [...ruleGiven([3, 4]), ...fam.kb.facts.map(factLine)],
      options: null,
      answer: res.checked,
      solution: both((l) => (l === 'de' ? `${res.checked}. Für jedes Ziel vorfahre wird erst Regel 3, dann Regel 4 versucht, in Sackgassen geht die Suche zurück.` : `${res.checked}. For every ancestor goal rule 3 is tried first, then rule 4; dead ends make the search go back.`)),
      photo: 'puzzle',
    };
  }
}

function meaningOfNo(rand: Rand): Body {
  const [a, b] = shuffle(NAMES, rand) as string[];
  const p = pick(['elternteil', 'vorfahre', 'geschwister', 'grosselternteil'], rand);
  const goal = lit(p, a!, b!);
  const c = choice(
    [
      txt('Die Wissensbasis kann es nicht beweisen. Ob es wirklich stimmt, bleibt offen.', 'The knowledge base cannot prove it. Whether it is really true stays open.'),
      both((l) => (l === 'de' ? `Sicher falsch: ${sentence(goal, l)} – das gibt es nicht.` : `Certainly false: it is not the case that ${sentence(goal, l)}.`)),
      txt('Die Wissensbasis enthält einen Widerspruch.', 'The knowledge base contains a contradiction.'),
      both((l) => (l === 'de' ? `Also gilt das Gegenteil: ${formula(lit(p, b!, a!), { lang: l })}.` : `So the reverse holds: ${formula(lit(p, b!, a!), { lang: l })}.`)),
    ],
    rand,
  );
  return {
    question: both((l) => (l === 'de' ? `Die Anfrage ?-\u00a0${formula(goal, { lang: l })}. liefert „nein“. Was folgt daraus?` : `The query ?-\u00a0${formula(goal, { lang: l })}. answers “no”. What follows?`)),
    given: [],
    ...c,
    solution: txt('„Nein“ heißt nur: aus den Fakten und Regeln nicht beweisbar (Annahme einer geschlossenen Welt).', '“No” only means: not provable from the facts and rules (closed-world assumption).'),
    photo: 'fledermaus',
  };
}

function missingFact(rand: Rand): Body {
  for (;;) {
    const fam = randomFamily(rand);
    const goals: Literal[] = [];
    for (const a of fam.names) for (const b of fam.names) if (holds(fam.kb, lit('grosselternteil', a, b))) goals.push(lit('grosselternteil', a, b));
    const goal = pick(goals, rand);
    const [a, c] = goal.a as string[];
    const link = fam.kb.facts.find((f) => f.a[1] === c)!;
    const facts = fam.kb.facts.filter((f) => f !== link);
    const without = { facts, rules: FAMILY_RULES };
    const wrong = shuffle(
      fam.names.flatMap((x) => fam.names.map((y) => lit('elternteil', x, y))).filter((f) => f.a[0] !== f.a[1] && !facts.some((g) => keyOf(g) === keyOf(f)) && keyOf(f) !== keyOf(link) && !holds({ facts: [...facts, f], rules: FAMILY_RULES }, goal)),
      rand,
    ).slice(0, 2);
    const reverse = lit('elternteil', c!, link.a[0]!);
    if (holds(without, goal) || holds({ facts: [...facts, reverse], rules: FAMILY_RULES }, goal) || wrong.some((w) => keyOf(w) === keyOf(reverse))) continue;
    const ch = choice([link, reverse, ...wrong].map(F), rand);
    return {
      question: both((l) => (l === 'de' ? `Welchen Fakt muss man ergänzen, damit ${formula(goal, { lang: l })} beweisbar wird?` : `Which fact has to be added so that ${formula(goal, { lang: l })} becomes provable?`)),
      given: [...facts.map(factLine), ...ruleGiven([1])],
      ...ch,
      solution: both((l) => (l === 'de' ? `${formula(link, { lang: l })}: Dann ist ${a} über ${link.a[0]} Großelternteil von ${c}.` : `${formula(link, { lang: l })}: then ${a} is a grandparent of ${c} via ${link.a[0]}.`)),
      photo: 'puzzle',
    };
  }
}

function exceptions(rand: Rand): Body {
  const exception = rand() < 0.5;
  const pin = int(rand, 1, 4);
  const par = int(rand, 1, 4);
  const dog = int(rand, 0, 3);
  const answer = exception ? par : par + pin;
  return {
    question: both((l) =>
      l === 'de'
        ? `In der Wissensbasis stehen Pinguine: ${pin}, Papageien: ${par}, Hunde: ${dog}. Die Regeln dazu sind angegeben. Wie viele dieser Tiere fliegen laut Wissensbasis?`
        : `The knowledge base contains penguins: ${pin}, parrots: ${par}, dogs: ${dog}. The rules are given. How many of these animals fly according to the knowledge base?`,
    ),
    given: [
      both((l) => (l === 'de' ? (exception ? 'fliegt(X) :- vogel(X), \\+ flugunfaehig(X).' : 'fliegt(X) :- vogel(X).') : exception ? 'flies(X) :- bird(X), \\+ flightless(X).' : 'flies(X) :- bird(X).')),
      both((l) => (l === 'de' ? 'flugunfaehig(X) :- pinguin(X).' : 'flightless(X) :- penguin(X).')),
    ],
    options: null,
    answer,
    solution: both((l) =>
      exception
        ? l === 'de' ? `${answer}: nur die Papageien. Die Ausnahme schließt Pinguine aus, Hunde sind keine Vögel.` : `${answer}: the parrots only. The exception excludes penguins, dogs are not birds.`
        : l === 'de' ? `${answer}: Ohne Ausnahme fliegen alle Vögel, auch die Pinguine – in Wirklichkeit falsch.` : `${answer}: without the exception all birds fly, penguins too – wrong in reality.`,
    ),
    photo: 'pinguin',
  };
}

const KINDS = [notation, derivable, countSolutions, findValue, whichAnimal, firstRule, newInRound, firstSolution, rulesChecked, meaningOfNo, missingFact, exceptions];

export function makeTask(n: number): Task {
  const i = (((n - 1) % TASK_COUNT) + TASK_COUNT) % TASK_COUNT;
  const rand = seededRandom(n * 7919 + 17);
  // Die ersten Werte eines Zufallsgenerators hängen stark an der Saat
  rand();
  rand();
  return { n, kind: i + 1, level: i < 6 ? 'basic' : 'advanced', ...KINDS[i]!(rand) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(t: Task, answer: string): Verdict {
  const s = answer.trim();
  if (!/^\d{1,3}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (t.options) return x < 1 || x > t.options.length ? 'invalid' : x - 1 === t.answer ? 'ok' : 'wrong';
  return x === t.answer ? 'ok' : 'wrong';
}
