/**
 * Übungsaufgaben „Nahrungsnetz“: sieben Arten im Grundniveau, sieben im erhöhten Niveau.
 * Arten, Zahlen und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, groupThousands, seededRandom } from '../../../sim-core';
import { cascade, energy, HABITATS, level, preyOf, speciesOf, WEBS, type DecomposerId, type Habitat, type SpeciesId, type Tendency } from './model';
import { isPlural, NAMES, name, object, subject } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'pfeil' | 'rolle' | 'produzent' | 'luecke' | 'frisst' | 'destruent' | 'kette' | 'energie' | 'prozent' | 'verlust' | 'faktor' | 'folge' | 'pyramide' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['pfeil', 'rolle', 'produzent', 'kette', 'frisst', 'destruent', 'luecke'],
  erhoeht: ['folge', 'energie', 'pyramide', 'prozent', 'deutung', 'verlust', 'faktor'],
};

export type TaskFigure = { type: 'arten'; items: readonly (SpeciesId | DecomposerId)[] } | { type: 'kette'; items: readonly SpeciesId[]; hidden?: number } | { type: 'stufen' };

export interface WebTask {
  n: number;
  level: Level;
  kind: TaskKind;
  question: Loc;
  choices: Loc[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  figure?: TaskFigure;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
type Rand = () => number;
const pick = <A>(r: Rand, a: readonly A[]): A => a[Math.floor(r() * a.length) % a.length]!;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen mit Tausendertrennung */
export function num(x: number, lang: 'de' | 'en'): string {
  const s = String(Number(x.toFixed(2))).replace('-', '−');
  return groupThousands(lang === 'de' ? s.replace('.', ',') : s);
}

const nm = (s: SpeciesId | DecomposerId): Loc => L(name(s, 'de'), name(s, 'en'));
/** „Die Raupe frisst die Eiche.“ */
const eats = (eater: SpeciesId, food: SpeciesId): Loc =>
  L(`${subject(eater, 'de')} ${isPlural(eater) ? 'fressen' : 'frisst'} ${food === 'eiche' ? 'Teile der Eiche' : object(food, 'de')}.`, `${subject(eater, 'en')} ${isPlural(eater) ? 'eat' : 'eats'} ${food === 'eiche' ? 'parts of the oak' : object(food, 'en')}.`);
const low = (s: SpeciesId, lang: 'de' | 'en'): string => (lang === 'de' ? NAMES[s][1] : `the ${NAMES[s][3]}`);
const HAB: Record<Habitat, Loc> = { wald: L('Im Wald', 'In the forest'), see: L('Im See', 'In the lake'), wiese: L('Auf der Wiese', 'On the meadow') };
const ROLE: readonly Loc[] = [L('Produzent', 'producer'), L('Konsument 1. Ordnung', 'primary consumer'), L('Konsument 2. Ordnung', 'secondary consumer'), L('Konsument 3. Ordnung', 'tertiary consumer')];
const DESTRUENT = L('Destruent', 'decomposer');
const chainText = (ids: readonly SpeciesId[]): Loc => L(ids.map((s) => name(s, 'de')).join(' → '), ids.map((s) => name(s, 'en')).join(' → '));

/** Fälle für „Folge“: (Lebensraum, fehlende Art, betrachtete Art) mit klarem Ergebnis */
export const FOLLOWS: readonly (readonly [Habitat, SpeciesId, SpeciesId])[] = [
  ['wald', 'blaumeise', 'raupe'],
  ['wald', 'blaumeise', 'eiche'],
  ['wald', 'sperber', 'blaumeise'],
  ['wald', 'sperber', 'raupe'],
  ['wald', 'eiche', 'raupe'],
  ['wald', 'eiche', 'blaumeise'],
  ['wald', 'fuchs', 'waldmaus'],
  ['see', 'rotauge', 'wasserfloh'],
  ['see', 'rotauge', 'algen'],
  ['see', 'rotauge', 'hecht'],
  ['see', 'algen', 'rotauge'],
  ['see', 'hecht', 'rotauge'],
  ['wiese', 'heuschrecke', 'spinne'],
  ['wiese', 'heuschrecke', 'storch'],
  ['wiese', 'feldmaus', 'klee'],
  ['wiese', 'feldmaus', 'bussard'],
];

const TENDENCY: Record<Tendency, Loc> = {
  mehr: L('Es werden eher mehr.', 'There will rather be more.'),
  weniger: L('Es werden eher weniger.', 'There will rather be fewer.'),
  unklar: L('Das bleibt im Modell offen.', 'The model leaves it open.'),
};
const SAME = L('Es ändert sich sicher nichts.', 'Surely nothing changes.');

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const MEANING: readonly Question[] = [
  {
    q: L('Warum gelangt nur ein kleiner Teil der Energie in die nächste Stufe?', 'Why does only a small part of the energy reach the next level?'),
    right: L('Viel Energie geht als Wärme, Kot und Reste verloren.', 'Much energy is lost as heat, faeces and remains.'),
    wrong: [L('Die Fresser geben die Energie an die Sonne zurück.', 'The eaters give the energy back to the sun.'), L('Die Energie läuft im Kreis und bleibt beim Produzenten.', 'The energy goes round in a circle and stays with plants.'), L('Ein Teil der Energie verschwindet einfach ganz spurlos.', 'Part of the energy simply vanishes without a trace.')],
    why: L('Lebewesen brauchen Energie zum Leben, dabei entsteht Wärme. Nicht alles wird gefressen oder verdaut.', 'Living things need energy to live, which produces heat. Not everything is eaten or digested.'),
  },
  {
    q: L('Was passiert auf Dauer, wenn es keine Destruenten mehr gibt?', 'What happens in the long run if there are no decomposers?'),
    right: L('Tote Reste häufen sich und Mineralstoffe fehlen.', 'Dead remains pile up and minerals run short.'),
    wrong: [L('Die Pflanzen wachsen dann besser als zuvor weiter.', 'The plants then grow even better than before.'), L('Die Sonne liefert dann weniger Licht an die Erde.', 'The sun then sends less light to the earth.'), L('Die Fresser bilden dann selbst neue Mineralstoffe.', 'The eaters then make new minerals themselves.')],
    why: L('Destruenten machen Mineralstoffe aus toten Resten wieder frei.', 'Decomposers free minerals from dead remains again.'),
  },
  {
    q: L('Warum gibt es meist nur wenige große Räuber an der Spitze?', 'Why are there usually only few large predators at the top?'),
    right: L('Für sie bleibt nur wenig Energie übrig.', 'Only little energy is left for them.'),
    wrong: [L('Sie fressen am liebsten nur ganz alte Tiere.', 'They like to eat only very old animals.'), L('Sie brauchen gar keine Energie zum Leben.', 'They do not need any energy to live.'), L('Sie werden alle von Pflanzen verdrängt.', 'They are all pushed out by the plants.')],
    why: L('Auf jeder Stufe geht viel Energie verloren. Für die Spitze reicht sie nur für wenige.', 'Much energy is lost at each level. At the top it is enough for only a few.'),
  },
  {
    q: L('Welche Aussage zu Stoffen und Energie im Ökosystem stimmt?', 'Which statement on matter and energy in an ecosystem is true?'),
    right: L('Stoffe laufen im Kreis, Energie fließt nur hindurch.', 'Matter cycles, energy only flows through.'),
    wrong: [L('Energie läuft im Kreis, Stoffe fließen nur hindurch.', 'Energy cycles, matter only flows through.'), L('Stoffe und Energie laufen beide immer im Kreis herum.', 'Matter and energy both always go round in a circle.'), L('Weder Stoffe noch Energie gehen jemals von hier weg.', 'Neither matter nor energy ever leaves the place.')],
    why: L('Kohlenstoff und Mineralstoffe werden wieder genutzt. Wärme geht in die Umgebung und kommt nicht zurück.', 'Carbon and minerals are used again. Heat goes into the surroundings and does not come back.'),
  },
];

const PYRAMIDS: readonly Question[] = [
  {
    q: L('Welche Pyramide kann nie auf dem Kopf stehen?', 'Which pyramid can never be upside down?'),
    right: L('Die Energiepyramide', 'The pyramid of energy'),
    wrong: [L('Die Biomassepyramide', 'The pyramid of biomass'), L('Die Zahlenpyramide', 'The pyramid of numbers'), L('Keine der drei Arten', 'None of the three')],
    why: L('Von jeder Stufe kann höchstens weniger Energie weitergegeben werden, als aufgenommen wurde.', 'A level can never pass on more energy than it takes in.'),
  },
  {
    q: L('Eine große Eiche trägt viele tausend Raupen. Wie sieht die Zahlenpyramide aus?', 'One large oak carries many thousand caterpillars. What does the pyramid of numbers look like?'),
    right: L('Unten ganz schmal, darüber sehr breit.', 'Very narrow at the bottom, very wide above.'),
    wrong: [L('Unten sehr breit, darüber ganz schmal.', 'Very wide at the bottom, very narrow above.'), L('Unten und oben genau gleich breit.', 'Exactly the same width at bottom and top.'), L('Sie lässt sich gar nicht zeichnen.', 'It cannot be drawn at all.')],
    why: L('Gezählt wird nur die Anzahl: eine Eiche, aber sehr viele Raupen.', 'Only the number is counted: one oak but very many caterpillars.'),
  },
  {
    q: L('Warum kann eine Biomassepyramide im Wasser umgekehrt sein?', 'Why can a pyramid of biomass in water be inverted?'),
    right: L('Algen wachsen sehr schnell nach.', 'Algae regrow very quickly.'),
    wrong: [L('Algen sind schwerer als Fische.', 'Algae are heavier than fish.'), L('Im Wasser fehlt das Sonnenlicht.', 'There is no sunlight in water.'), L('Die Tiere fressen dort nie.', 'The animals never feed there.')],
    why: L('Zu einem Zeitpunkt ist wenig Algenmasse da, aber sie wird ständig neu gebildet.', 'At one moment there is little algal mass, but it is constantly renewed.'),
  },
];

const STARTS = [10_000, 20_000, 40_000, 50_000, 80_000] as const;
const ETAS = [5, 10, 15, 20] as const;

export function makeTask(n: number, lvl: Level): WebTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[lvl];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (lvl === 'grund' ? 77 : 5003));
  const base = { n: nn, level: lvl, kind };
  const hab = HABITATS[(round + Math.floor(nn / 3)) % 3]!;
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: WebTask['data'] = {}, figure?: TaskFigure): WebTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, unit: string, solution: Loc, data: WebTask['data'], figure?: TaskFigure): WebTask => ({ ...base, question, choices: null, answer, tol: 0.001, unit, solution, data, figure });
  const others = (h: Habitat, no: (s: SpeciesId) => boolean, k: number): SpeciesId[] => mix(r, speciesOf(h).filter((s) => !no(s))).slice(0, k);
  const stufen: TaskFigure = { type: 'stufen' };

  switch (kind) {
    case 'pfeil': {
      const links = WEBS[hab].links.filter((x) => !x.rare);
      const { from, to } = links[(round * 3 + nn) % links.length]!;
      const a = from;
      const b = to;
      return choice(
        L(`Was bedeutet der Pfeil ${name(a, 'de')} → ${name(b, 'de')}?`, `What does the arrow ${name(a, 'en')} → ${name(b, 'en')} mean?`),
        eats(b, a),
        [
          eats(a, b),
          L(`${subject(a, 'de')} ${isPlural(a) ? 'verwandeln' : 'verwandelt'} sich in ${object(b, 'de')}.`, `${subject(a, 'en')} ${isPlural(a) ? 'turn' : 'turns'} into ${object(b, 'en')}.`),
          L(`${subject(a, 'de')} ${isPlural(a) ? 'verdrängen' : 'verdrängt'} ${object(b, 'de')}.`, `${subject(a, 'en')} ${isPlural(a) ? 'displace' : 'displaces'} ${object(b, 'en')}.`),
        ],
        L('Der Pfeil heißt „wird gefressen von“. Er zeigt den Weg der Stoffe und der Energie.', 'The arrow means “is eaten by”. It shows the way of matter and energy.'),
        { h: hab, a, b },
        { type: 'kette', items: [a, b] },
      );
    }
    case 'rolle': {
      const list = speciesOf(hab);
      const s = list[(round * 4 + nn) % list.length]!;
      const lv = level(hab, s);
      const right = ROLE[lv - 1]!;
      const wrong = [...ROLE.filter((x) => x !== right), DESTRUENT];
      return choice(
        L(`${HAB[hab].de}: Welche Rolle hat ${low(s, 'de')} in diesem Netz?`, `${HAB[hab].en}: what role does ${low(s, 'en')} have in this web?`),
        right,
        mix(r, wrong).slice(0, 3),
        L(`Richtig ist: ${right.de}.`, `Correct: ${right.en}.`),
        { h: hab, s },
        { type: 'arten', items: [s] },
      );
    }
    case 'produzent': {
      const prods = speciesOf(hab).filter((s) => level(hab, s) === 1);
      const s = prods[(round + Math.floor(nn / 7)) % prods.length]!;
      const wrong = others(hab, (x) => level(hab, x) === 1, 3);
      return choice(
        L(`${HAB[hab].de}: Welches Lebewesen ist ein Produzent?`, `${HAB[hab].en}: which living thing is a producer?`),
        nm(s),
        wrong.map(nm),
        L('Produzenten bauen aus Licht, Wasser und Kohlenstoffdioxid selbst Nährstoffe auf.', 'Producers build their own nutrients from light, water and carbon dioxide.'),
        { h: hab, s },
      );
    }
    case 'kette': {
      const c = WEBS[hab].chain;
      const rev = [...c].reverse();
      const swap = (i: number, j: number) => c.map((x, k) => (k === i ? c[j]! : k === j ? c[i]! : x));
      const wrong = [rev, swap(0, 1), swap(c.length - 2, c.length - 1), swap(0, c.length - 1)];
      const right = chainText(c);
      const seen = new Set([right.de]);
      const uniq = mix(r, wrong.map(chainText)).filter((t) => !seen.has(t.de) && !!seen.add(t.de)).slice(0, 3);
      return choice(L(`${HAB[hab].de}: Welche Nahrungskette ist richtig?`, `${HAB[hab].en}: which food chain is right?`), right, uniq, L(`Richtig ist: ${right.de}. Sie beginnt beim Produzenten.`, `Correct: ${right.en}. It starts with the producer.`), { h: hab });
    }
    case 'frisst': {
      const eaters = speciesOf(hab).filter((s) => level(hab, s) > 1);
      const s = eaters[(round * 2 + nn) % eaters.length]!;
      const food = preyOf(hab, s).filter((x) => !x.rare).map((x) => x.from);
      const right = food[round % food.length]!;
      const all = preyOf(hab, s).map((x) => x.from);
      const wrong = others(hab, (x) => x === s || all.includes(x), 3);
      return choice(
        L(`${HAB[hab].de}: Wovon ernährt sich ${low(s, 'de')} in diesem Netz?`, `${HAB[hab].en}: what does ${low(s, 'en')} eat in this web?`),
        nm(right),
        wrong.map(nm),
        L(`In diesem Netz frisst ${low(s, 'de')}: ${food.map((x) => name(x, 'de')).join(', ')}.`, `In this web ${low(s, 'en')} eats: ${food.map((x) => name(x, 'en')).join(', ')}.`),
        { h: hab, s, right },
        { type: 'arten', items: [s] },
      );
    }
    case 'destruent': {
      const all: readonly DecomposerId[] = ['regenwurm', 'pilze', 'bakterien'];
      const right = all[(round + Math.floor(nn / 7)) % 3]!;
      const pool: readonly SpeciesId[] = ['fuchs', 'raupe', 'reh', 'blaumeise', 'hecht', 'waldmaus', 'sperber', 'graureiher', 'eiche', 'schilf'];
      const wrong = mix(r, pool).slice(0, 3);
      return choice(
        L('Welches ist ein Destruent?', 'Which one is a decomposer?'),
        nm(right),
        wrong.map(nm),
        L('Destruenten leben von toten Resten. So werden Mineralstoffe wieder frei.', 'Decomposers live on dead remains. This frees minerals again.'),
        { s: right },
      );
    }
    case 'luecke': {
      const c = WEBS[hab].chain;
      const i = 1 + ((round + Math.floor(nn / 7)) % (c.length - 1));
      const s = c[i]!;
      const wrong = others(hab, (x) => c.includes(x), 3);
      return choice(
        L(`${HAB[hab].de}: Welche Art fehlt in der Kette an der Stelle mit dem Fragezeichen?`, `${HAB[hab].en}: which species is missing where the question mark is?`),
        nm(s),
        wrong.map(nm),
        L(`Die Kette heißt: ${chainText(c).de}.`, `The chain is: ${chainText(c).en}.`),
        { h: hab, i, s },
        { type: 'kette', items: c, hidden: i },
      );
    }
    case 'folge': {
      const [h, gone, target] = FOLLOWS[(round * 3 + Math.floor(nn / 7)) % FOLLOWS.length]!;
      const e = cascade(h, gone).find((x) => x.id === target)!;
      const right = TENDENCY[e.tendency];
      return choice(
        L(
          `${HAB[h].de} fehlt plötzlich: ${name(gone, 'de')}. Wie ändert sich im Modell die Anzahl: ${name(target, 'de')}?`,
          `${HAB[h].en} suddenly missing: ${name(gone, 'en')}. How does the number change in the model: ${name(target, 'en')}?`,
        ),
        right,
        [...Object.values(TENDENCY).filter((x) => x !== right), SAME],
        L(`${subject(gone, 'de')} ${isPlural(gone) ? 'fehlen' : 'fehlt'}. Die Folge läuft Schritt für Schritt durch das Netz. Es ist nur eine Tendenz.`, `${subject(gone, 'en')} ${isPlural(gone) ? 'are' : 'is'} missing. The effect travels step by step through the web. It is only a tendency.`),
        { h, gone, target, t: e.tendency },
        { type: 'arten', items: [gone, target] },
      );
    }
    case 'energie': {
      const start = STARTS[(round * 3 + nn) % STARTS.length]!;
      const eta = pick(r, ETAS);
      const k = r() < 0.5 ? 1 : 2;
      const res = energy(start, eta)[k]!;
      const step = (lang: 'de' | 'en') => `${num(start, lang)} kJ` + ` · ${num(eta / 100, lang)}`.repeat(k) + ` = ${num(res, lang)} kJ`;
      return numeric(
        L(`Die Produzenten haben ${num(start, 'de')} kJ. Von jeder Stufe gelangen ${eta} % weiter. Wie viel kJ erreichen die Konsumenten ${k}. Ordnung?`, `The producers have ${num(start, 'en')} kJ. ${eta} % is passed on from each level. How many kJ reach the ${k === 1 ? 'primary' : 'secondary'} consumers?`),
        res,
        'kJ',
        L(`${step('de')}.`, `${step('en')}.`),
        { start, eta, k },
        stufen,
      );
    }
    case 'prozent': {
      const start = STARTS[(round + nn) % STARTS.length]!;
      const eta = pick(r, ETAS);
      const next = (start * eta) / 100;
      return numeric(
        L(`Von ${num(start, 'de')} kJ der einen Stufe erreichen ${num(next, 'de')} kJ die nächste. Wie viel Prozent sind das?`, `Of ${num(start, 'en')} kJ in one level, ${num(next, 'en')} kJ reach the next. What percentage is that?`),
        eta,
        '%',
        L(`${num(next, 'de')} : ${num(start, 'de')} = ${num(eta / 100, 'de')}, also ${eta} %.`, `${num(next, 'en')} : ${num(start, 'en')} = ${num(eta / 100, 'en')}, so ${eta} %.`),
        { start, eta },
        stufen,
      );
    }
    case 'verlust': {
      const start = STARTS[(round * 2 + nn) % STARTS.length]!;
      const eta = pick(r, ETAS);
      const next = (start * eta) / 100;
      const res = start - next;
      return numeric(
        L(`Eine Stufe hat ${num(start, 'de')} kJ. ${eta} % gelangen in die nächste Stufe. Wie viel kJ werden nicht weitergegeben?`, `One level has ${num(start, 'en')} kJ. ${eta} % reach the next level. How many kJ are not passed on?`),
        res,
        'kJ',
        L(`${num(start, 'de')} − ${num(next, 'de')} = ${num(res, 'de')} kJ. Sie werden zu Wärme, Kot und toten Resten.`, `${num(start, 'en')} − ${num(next, 'en')} = ${num(res, 'en')} kJ. They end up as heat, faeces and dead remains.`),
        { start, eta },
        stufen,
      );
    }
    case 'faktor': {
      const eta = [5, 10, 20][(round + Math.floor(r() * 3)) % 3]!;
      const res = (100 / eta) ** 2;
      return numeric(
        L(`Von jeder Stufe gelangen ${eta} % weiter. Wie viel Mal so viel Energie haben die Produzenten wie die Konsumenten 2. Ordnung?`, `${eta} % is passed on from each level. How many times as much energy do the producers have as the secondary consumers?`),
        res,
        '',
        L(`Je Stufe das ${num(100 / eta, 'de')}-Fache. Zwei Stufen: ${num(100 / eta, 'de')} · ${num(100 / eta, 'de')} = ${num(res, 'de')}.`, `A factor of ${num(100 / eta, 'en')} per level. Two levels: ${num(100 / eta, 'en')} · ${num(100 / eta, 'en')} = ${num(res, 'en')}.`),
        { eta },
        stufen,
      );
    }
    case 'pyramide': {
      const q = PYRAMIDS[(round + Math.floor(nn / 7)) % PYRAMIDS.length]!;
      return choice(q.q, q.right, q.wrong, q.why, { item: (round + Math.floor(nn / 7)) % PYRAMIDS.length });
    }
    case 'deutung': {
      const q = MEANING[(round + Math.floor(nn / 7)) % MEANING.length]!;
      return choice(q.q, q.right, q.wrong, q.why, { item: (round + Math.floor(nn / 7)) % MEANING.length });
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: WebTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(%|kJ)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
