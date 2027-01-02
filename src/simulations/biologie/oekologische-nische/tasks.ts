/**
 * Übungsaufgaben „Umweltfaktoren und ökologische Nische“: sieben Arten im Grundniveau,
 * acht im erhöhten Niveau. Zahlen, Bilder und falsche Antworten wechseln mit der
 * Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { BIRD_IDS, BIRDS, bodyTemp, ORGAN_MIN, sectionCounts, SECTION, TREE_IDS, type BugId, type GrassId, type KonkId, type SpeciesId, type TreeId } from './model';
import { STRINGS } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'faktor' | 'begriff' | 'ablesen' | 'orgel' | 'koerper' | 'vogel' | 'nische' | 'pessimum' | 'breite' | 'kultur' | 'potenz' | 'baum' | 'anteil' | 'fehler' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['faktor', 'begriff', 'ablesen', 'orgel', 'koerper', 'vogel', 'nische'],
  erhoeht: ['pessimum', 'kultur', 'potenz', 'baum', 'breite', 'anteil', 'fehler', 'deutung'],
};

export type TaskFigure =
  | { type: 'toleranz'; min: number; opt: number; max: number; mark?: number }
  | { type: 'saeulen'; counts: readonly number[] }
  | { type: 'kultur'; mit: KonkId; ids: readonly SpeciesId[]; names: readonly string[] }
  | { type: 'gras'; id: GrassId; swap: boolean }
  | { type: 'baum'; tree: TreeId };

export interface NicheTask {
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
const name = (key: string): Loc => ({ de: STRINGS.de[key]!, en: STRINGS.en[key]! });
type Rand = () => number;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Kurven für Ablese-Aufgaben: Minimum, Optimum, Maximum auf den Gitterlinien */
const CURVES: readonly (readonly [number, number, number])[] = [
  [0, 15, 25],
  [5, 20, 30],
  [5, 25, 35],
  [10, 30, 40],
  [0, 20, 30],
  [10, 25, 35],
];

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const ABIOTIC: readonly Loc[] = [L('die Temperatur', 'temperature'), L('das Licht', 'light'), L('die Bodenfeuchte', 'soil moisture'), L('der Salzgehalt', 'salt content'), L('der pH-Wert', 'the pH value'), L('der Wind', 'wind')];
const BIOTIC: readonly Loc[] = [L('ein Räuber', 'a predator'), L('ein Konkurrent', 'a competitor'), L('ein Parasit', 'a parasite'), L('die Beutetiere', 'the prey'), L('eine Krankheit', 'a disease'), L('die Artgenossen', 'members of its own species')];

const BIRD_Q: readonly { bird: (typeof BIRD_IDS)[number]; de: string; en: string; why: Loc }[] = [
  { bird: 'reiherente', de: 'taucht tief und frisst Muscheln', en: 'dives deep and eats mussels', why: L('Die Reiherente taucht etwa 1 bis 5 m tief nach Muscheln.', 'The tufted duck dives about 1 to 5 m for mussels.') },
  { bird: 'haubentaucher', de: 'taucht und jagt kleine Fische', en: 'dives and hunts small fish', why: L('Der Haubentaucher taucht etwa 1 bis 6 m tief nach kleinen Fischen.', 'The great crested grebe dives about 1 to 6 m for small fish.') },
  { bird: 'graureiher', de: 'watet und jagt im flachen Wasser', en: 'wades and hunts in shallow water', why: L('Der Graureiher watet und stößt nach Fischen und Fröschen.', 'The grey heron wades and strikes at fish and frogs.') },
  { bird: 'stockente', de: 'gründelt im flachen Wasser', en: 'dabbles in shallow water', why: L('Die Stockente gründelt bis etwa 0,4 m und frisst Pflanzen und Kleintiere.', 'The mallard dabbles to about 0.4 m and eats plants and small animals.') },
  { bird: 'schwan', de: 'erreicht gründelnd fast 1 m Tiefe', en: 'reaches almost 1 m without diving', why: L('Der Höckerschwan taucht den langen Hals bis etwa 0,9 m ein.', 'The mute swan dips its long neck down to about 0.9 m.') },
];

const NICHE: readonly Question[] = [
  {
    q: L('Was beschreibt die ökologische Nische einer Art?', 'What does the ecological niche of a species describe?'),
    right: L('Alle Ansprüche der Art an ihre Umwelt.', 'All demands of the species on its environment.'),
    wrong: [L('Den Ort, an dem die Art ihr Nest baut.', 'The place where the species builds its nest.'), L('Die Höhle, in der die Art den Winter verbringt.', 'The cave where the species spends the winter.'), L('Die Fläche, die ein einzelnes Tier verteidigt.', 'The area that a single animal defends.')],
    why: L('Die Nische ist kein Ort. Sie umfasst alles, was eine Art braucht und nutzt.', 'A niche is not a place. It covers everything a species needs and uses.'),
  },
  {
    q: L('Fünf Wasservögel leben am selben See. Was stimmt?', 'Five water birds live at the same lake. What is true?'),
    right: L('Sie haben verschiedene Nischen am selben Ort.', 'They have different niches in the same place.'),
    wrong: [L('Sie haben dieselbe Nische, weil der Ort gleich ist.', 'They share one niche because the place is the same.'), L('Nur eine Art davon hat überhaupt eine Nische.', 'Only one of these species has a niche at all.'), L('Sie teilen die Nahrung nach Absprache auf.', 'They agree among themselves to split the food.')],
    why: L('Sie suchen verschieden tief und auf verschiedene Weise. Das ist ein Teil ihrer Nischen.', 'They search at different depths and in different ways. That is part of their niches.'),
  },
  {
    q: L('Welcher Satz über Nischen stimmt?', 'Which statement about niches is correct?'),
    right: L('Zwei Arten mit gleicher Nische bleiben selten zusammen.', 'Two species with the same niche rarely stay together.'),
    wrong: [L('Zwei Arten mit gleicher Nische helfen sich immer.', 'Two species with the same niche always help each other.'), L('Jede Art wählt ihre Nische ganz bewusst aus.', 'Each species chooses its niche on purpose.'), L('Eine Nische ist immer ein fester Platz im Wald.', 'A niche is always a fixed spot in the forest.')],
    why: L('Sind die Ansprüche gleich, verdrängt meist eine Art die andere (Konkurrenzausschluss).', 'If the demands are the same, one species usually displaces the other (competitive exclusion).'),
  },
];

const PESS: readonly Question[] = [
  {
    q: L('Ein Fisch lebt im Pessimum. Was trifft zu?', 'A fish lives in the pessimum. What applies?'),
    right: L('Er lebt, pflanzt sich aber meist nicht fort.', 'It lives but usually does not reproduce.'),
    wrong: [L('Er stirbt sofort, sobald er dort ist.', 'It dies at once as soon as it is there.'), L('Er ist dort am aktivsten und wächst schnell.', 'It is most active there and grows fast.'), L('Er kann sich dort am besten fortpflanzen.', 'It can reproduce there best of all.')],
    why: L('Pessimum heißt: nahe an Minimum oder Maximum. Überleben geht, Fortpflanzen meist nicht.', 'Pessimum means close to the minimum or maximum. Survival is possible, reproduction usually not.'),
  },
  {
    q: L('Wo liegt das Pessimum einer Toleranzkurve?', 'Where is the pessimum of a tolerance curve?'),
    right: L('An beiden Rändern, kurz vor Minimum und Maximum.', 'At both edges, just before minimum and maximum.'),
    wrong: [L('In der Mitte, genau an der Stelle des Optimums.', 'In the middle, exactly at the optimum.'), L('Außerhalb von Minimum und Maximum, wo nichts lebt.', 'Outside minimum and maximum, where nothing lives.'), L('Nur dort, wo die Kurve ihren höchsten Punkt hat.', 'Only where the curve has its highest point.')],
    why: L('Im Modell ist die Aktivität dort kleiner als 20 %.', 'In the model, activity there is below 20 %.'),
  },
];

const MEANING: readonly Question[] = [
  {
    q: L('Warum verschwindet P. caudatum neben P. aurelia?', 'Why does P. caudatum disappear next to P. aurelia?'),
    right: L('P. aurelia kommt mit wenig Nahrung besser zurecht.', 'P. aurelia copes better with little food.'),
    wrong: [L('P. aurelia greift P. caudatum an und frisst sie.', 'P. aurelia attacks P. caudatum and eats it.'), L('P. caudatum zieht freiwillig aus dem Gefäß aus.', 'P. caudatum leaves the vessel voluntarily.'), L('P. caudatum frisst nur Hefe und findet keine.', 'P. caudatum eats only yeast and finds none.')],
    why: L('Beide fressen dieselben Bakterien. Die Tiere kämpfen nicht, sie nehmen sich die Nahrung weg.', 'Both eat the same bacteria. The animals do not fight, they use up each other’s food.'),
  },
  {
    q: L('Warum können P. caudatum und P. bursaria zusammenleben?', 'Why can P. caudatum and P. bursaria live together?'),
    right: L('Sie nutzen vor allem verschiedene Nahrung und Orte.', 'They mainly use different food and places.'),
    wrong: [L('Sie haben sich auf getrennte Zeiten geeinigt.', 'They have agreed on separate feeding times.'), L('Sie haben genau dieselbe ökologische Nische.', 'They have exactly the same ecological niche.'), L('Eine der beiden Arten braucht gar keine Nahrung.', 'One of the two species needs no food at all.')],
    why: L('P. caudatum frisst vor allem Bakterien im freien Wasser, P. bursaria vor allem Hefe am Boden.', 'P. caudatum mainly eats bacteria in open water, P. bursaria mainly yeast at the bottom.'),
  },
  {
    q: L('Wie sind Unterschiede in der Nahrung bei Vogelarten entstanden?', 'How did differences in the food of bird species arise?'),
    right: L('Durch Selektion auf vorhandene Unterschiede.', 'Through selection on existing differences.'),
    wrong: [L('Weil die Vögel sich die Nahrung aufgeteilt haben.', 'Because the birds divided up the food.'), L('Weil die Vögel sich absichtlich angepasst haben.', 'Because the birds adapted on purpose.'), L('Weil jeder Jungvogel die Nahrung neu erfindet.', 'Because every young bird invents its food anew.')],
    why: L('Selektion wirkt auf vorhandene Unterschiede. Eine Absicht steht nicht dahinter.', 'Selection acts on existing differences. There is no intention behind it.'),
  },
  {
    q: L('Warum wachsen Gräser zusammen anders als einzeln?', 'Why do grasses grow differently together than alone?'),
    right: L('Konkurrenz verschiebt, wo jedes Gras gut wächst.', 'Competition shifts where each grass grows well.'),
    wrong: [L('Die Gräser verändern ihre Gene während des Versuchs.', 'The grasses change their genes during the test.'), L('Zusammen bekommt jedes Gras viel mehr Grundwasser.', 'Together each grass gets much more ground water.'), L('Die Gräser werden im Versuch von Tieren gefressen.', 'Animals eat the grasses during the test.')],
    why: L('Allein zeigt sich die physiologische, zusammen die ökologische Potenz.', 'Alone you see the physiological potential, together the ecological one.'),
  },
];

const ERRORS_RIGHT: readonly Loc[] = [
  L('Die Nische ist kein Ort in der Landschaft.', 'A niche is not a place in the landscape.'),
  L('Konkurrenz bedeutet nicht immer Kampf.', 'Competition does not always mean fighting.'),
  L('Eine Art lebt oft nicht an ihrem Optimum.', 'A species often does not live at its optimum.'),
  L('Die Maus hält ihre Körperwärme selbst.', 'The mouse keeps up its own body heat.'),
];
const ERRORS_WRONG: readonly Loc[] = [
  L('Die Nische ist zum Beispiel eine Höhle.', 'A niche is, for example, a cave.'),
  L('Konkurrenz ist immer ein Kampf mit Bissen.', 'Competition is always a fight with bites.'),
  L('Jede Art lebt stets genau an ihrem Optimum.', 'Every species always lives exactly at its optimum.'),
  L('Im Pessimum sind sofort alle Tiere tot.', 'In the pessimum all animals are dead at once.'),
  L('Arten teilen sich die Nahrung absichtlich auf.', 'Species divide up food on purpose.'),
  L('Die Eidechse heizt sich durch Zittern auf.', 'The lizard warms itself by shivering.'),
];

export function makeTask(n: number, level: Level): NicheTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 6131 + (level === 'grund' ? 17 : 5081));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: NicheTask['data'] = {}, figure?: TaskFigure): NicheTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const ask = (q: Question, data: NicheTask['data'] = {}): NicheTask => choice(q.q, q.right, q.wrong, q.why, data);
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: NicheTask['data'], figure?: TaskFigure): NicheTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  const curveAt = (k: number) => CURVES[k % CURVES.length]!;

  switch (kind) {
    case 'faktor': {
      const bio = r() < 0.5;
      const right = mix(r, bio ? BIOTIC : ABIOTIC)[0]!;
      const wrong = mix(r, bio ? ABIOTIC : BIOTIC).slice(0, 3);
      return choice(
        bio ? L('Welches ist ein biotischer Umweltfaktor?', 'Which one is a biotic factor?') : L('Welches ist ein abiotischer Umweltfaktor?', 'Which one is an abiotic factor?'),
        right,
        wrong,
        bio ? L('Biotisch heißt: Er geht von Lebewesen aus.', 'Biotic means it comes from living things.') : L('Abiotisch heißt: Er gehört zur unbelebten Umwelt.', 'Abiotic means it belongs to the non-living environment.'),
        { bio: bio ? 1 : 0 },
      );
    }
    case 'begriff': {
      const [min, opt, max] = curveAt(round + nn);
      const which = (round + Math.floor(r() * 2)) % 4;
      const marks = [min, opt, max, min + 0.17 * (opt - min)];
      const words = [name('kMin'), name('kOpt'), name('kMax'), name('kPess')];
      return choice(
        L('Wofür steht der Punkt A auf der Kurve?', 'What does point A on the curve mark?'),
        words[which]!,
        words.filter((_, i) => i !== which),
        [
          L('Am Minimum beginnt die Kurve: Kälter geht es nicht.', 'The curve starts at the minimum: colder is not possible.'),
          L('Am Optimum hat die Kurve ihren höchsten Punkt.', 'At the optimum the curve has its highest point.'),
          L('Am Maximum endet die Kurve: Wärmer geht es nicht.', 'The curve ends at the maximum: warmer is not possible.'),
          L('Kurz nach dem Minimum ist die Aktivität sehr klein. Das ist das Pessimum.', 'Just after the minimum activity is very low. That is the pessimum.'),
        ][which]!,
        { which },
        { type: 'toleranz', min, opt, max, mark: marks[which]! },
      );
    }
    case 'ablesen': {
      const [min, opt, max] = curveAt(round * 2 + nn);
      const which = (round + nn) % 3;
      const ans = [min, opt, max][which]!;
      const word = [name('kMin'), name('kOpt'), name('kMax')][which]!;
      return numeric(
        L(`Lies ab: Bei welcher Temperatur liegt das ${word.de}?`, `Read off: at which temperature is the ${word.en.toLowerCase()}?`),
        ans,
        1,
        '°C',
        L(`Das ${word.de} liegt bei ${ans} °C.`, `The ${word.en.toLowerCase()} is at ${ans} °C.`),
        { which, min, opt, max },
        { type: 'toleranz', min, opt, max },
      );
    }
    case 'orgel': {
      const art: BugId = r() < 0.5 ? 'heimchen' : 'feuerwanze';
      const counts = sectionCounts(art, 1);
      // Säulen um einen zufälligen Betrag verschieben, damit nicht immer derselbe Abschnitt vorn liegt
      const shift = Math.floor(r() * 7) - 3;
      const moved = new Array<number>(8).fill(0);
      counts.forEach((c, i) => (moved[Math.min(7, Math.max(0, i + shift))]! += c));
      const top = moved.indexOf(Math.max(...moved));
      const range = (i: number): Loc => L(`${ORGAN_MIN + i * SECTION} bis ${ORGAN_MIN + (i + 1) * SECTION} °C`, `${ORGAN_MIN + i * SECTION} to ${ORGAN_MIN + (i + 1) * SECTION} °C`);
      const others = mix(r, [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i !== top)).slice(0, 3);
      return choice(
        L('Die Tiere haben sich in der Temperaturorgel verteilt. In welchem Abschnitt sind die meisten?', 'The animals have spread out in the trough. Which section holds the most?'),
        range(top),
        others.map(range),
        L(`Die höchste Säule steht bei ${range(top).de}. Dort liegt der Vorzugsbereich.`, `The tallest column is at ${range(top).en}. That is the preferred range.`),
        { top },
        { type: 'saeulen', counts: moved },
      );
    }
    case 'koerper': {
      const lizard = (round + nn) % 2 === 0;
      const ut = [4, 8, 12, 16, 22, 27, 31][Math.floor(r() * 7)]!;
      const res = bodyTemp(lizard ? 'eidechse' : 'maus', ut);
      return numeric(
        lizard
          ? L(`Die Luft hat ${ut} °C, die Zauneidechse hat sich nicht gesonnt. Welche Körpertemperatur hat sie etwa?`, `The air is at ${ut} °C and the sand lizard has not basked. About what is its body temperature?`)
          : L(`Die Luft hat ${ut} °C. Welche Körpertemperatur hat eine Hausmaus etwa?`, `The air is at ${ut} °C. About what is the body temperature of a house mouse?`),
        res,
        1,
        '°C',
        lizard ? L(`Sie ist wechselwarm: Ihr Körper ist so warm wie die Umgebung, also ${ut} °C.`, `It is cold-blooded: its body is as warm as the surroundings, so ${ut} °C.`) : L('Die Maus ist gleichwarm: Ihr Körper bleibt bei etwa 37 °C.', 'The mouse is warm-blooded: its body stays at about 37 °C.'),
        { lizard: lizard ? 1 : 0, ut },
      );
    }
    case 'vogel': {
      const q = BIRD_Q[(round * 2 + nn) % BIRD_Q.length]!;
      // auch der Schwan gründelt: nicht als falsche Antwort zur Stockente
      const others = mix(r, BIRD_IDS.filter((b) => b !== q.bird && !(q.bird === 'stockente' && b === 'schwan') && !(q.bird === 'graureiher' && BIRDS[b].method === 'waten'))).slice(0, 3);
      return choice(L(`Welcher Wasservogel ${q.de}?`, `Which water bird ${q.en}?`), name(`sp_${q.bird}`), others.map((b) => name(`sp_${b}`)), q.why, { bird: q.bird });
    }
    case 'nische':
      return ask(NICHE[round % NICHE.length]!, { item: round % NICHE.length });
    case 'pessimum':
      return ask(PESS[round % PESS.length]!, { item: round % PESS.length });
    case 'kultur': {
      const coexist = (round + Math.floor(r() * 2)) % 2 === 1;
      const mit: KonkId = coexist ? 'caudatum-bursaria' : 'aurelia-caudatum';
      const pair: SpeciesId[] = coexist ? ['caudatum', 'bursaria'] : ['aurelia', 'caudatum'];
      const flip = r() < 0.5;
      const ids = flip ? [pair[1]!, pair[0]!] : pair;
      // Kurve A ist die erste der Liste
      const winner = ids[0] === 'aurelia' ? 'A' : 'B';
      const loser = winner === 'A' ? 'B' : 'A';
      const both = L('A und B leben dauerhaft zusammen.', 'A and B live together for good.');
      const aWins = L('A verdrängt B aus dem Gefäß.', 'A displaces B from the vessel.');
      const bWins = L('B verdrängt A aus dem Gefäß.', 'B displaces A from the vessel.');
      const none = L('A und B sterben beide aus.', 'A and B both die out.');
      const right = coexist ? both : winner === 'A' ? aWins : bWins;
      return choice(
        L('Zwei Arten von Pantoffeltierchen wachsen in einem Gefäß. Was zeigen die Kurven?', 'Two species of paramecium grow in one vessel. What do the curves show?'),
        right,
        [both, aWins, bWins, none].filter((x) => x !== right),
        coexist ? L('Beide Kurven bleiben hoch: Die Arten nutzen vor allem verschiedene Nahrung.', 'Both curves stay high: the species mainly use different food.') : L(`Kurve ${loser} fällt fast auf null. Das heißt Konkurrenzausschluss.`, `Curve ${loser} drops to almost zero. This is competitive exclusion.`),
        { mit, first: ids[0]! },
        { type: 'kultur', mit, ids, names: ['A', 'B'] },
      );
    }
    case 'potenz': {
      const ids = ['glatthafer', 'trespe', 'fuchsschwanz'] as const;
      const id = ids[(round + nn) % 3]!;
      const swap = r() < 0.5;
      // swap: die Kurve mit Konkurrenz heißt P
      const eco = swap ? 'P' : 'Q';
      const askEco = r() < 0.5;
      const rightLetter = askEco ? eco : eco === 'P' ? 'Q' : 'P';
      const curveName = (x: string) => L(`Kurve ${x}`, `Curve ${x}`);
      return choice(
        L(
          `Dieselbe Grasart einmal allein und einmal mit anderen Gräsern. Welche Kurve zeigt die ${askEco ? 'ökologische' : 'physiologische'} Potenz?`,
          `The same grass once alone and once with other grasses. Which curve shows the ${askEco ? 'ecological' : 'physiological'} potential?`,
        ),
        curveName(rightLetter),
        [curveName(rightLetter === 'P' ? 'Q' : 'P'), L('beide Kurven', 'both curves'), L('keine davon', 'neither one')],
        askEco ? L('Ökologisch heißt: mit Konkurrenz. Diese Kurve ist niedriger und verschoben.', 'Ecological means with competition. That curve is lower and shifted.') : L('Physiologisch heißt: allein. Diese Kurve ist höher, das Gras hat die Fläche für sich.', 'Physiological means alone. That curve is higher because the grass has the space to itself.'),
        { id, swap: swap ? 1 : 0, eco: askEco ? 1 : 0 },
        { type: 'gras', id, swap },
      );
    }
    case 'baum': {
      const tree = TREE_IDS[(round + Math.floor(nn / 3)) % TREE_IDS.length]!;
      const why: Record<TreeId, Loc> = {
        buche: L('Breite Fläche in der Mitte: Das ist die Rotbuche.', 'A wide area in the middle: that is the beech.'),
        eiche: L('Zwei schmale Bereiche an den Rändern auf saurem Boden: Das ist die Stieleiche.', 'Two narrow areas at the margins on acidic soil: that is the oak.'),
        kiefer: L('Sehr trocken oder nass und sauer: Das ist die Waldkiefer.', 'Very dry, or wet and acidic: that is the pine.'),
        erle: L('Nass und nicht sehr sauer: Das ist die Schwarzerle.', 'Wet and not very acidic: that is the alder.'),
      };
      return choice(
        L('Kräftig: setzt sich durch. Blass: wächst allein. Welcher Baum passt?', 'Strong colour: wins here. Pale: grows alone. Which tree fits?'),
        name(`sp_${tree}`),
        TREE_IDS.filter((t) => t !== tree).map((t) => name(`sp_${t}`)),
        why[tree],
        { tree },
        { type: 'baum', tree },
      );
    }
    case 'breite': {
      const sets: readonly (readonly [Loc, number, number])[] = [
        [L('die Bachforelle', 'the brown trout'), 0, 25],
        [L('der Karpfen', 'the carp'), 2, 36],
        [L('eine Muschelart', 'a mussel species'), 4, 28],
        [L('eine Schneckenart', 'a snail species'), 1, 33],
        [L('eine Algenart', 'an alga species'), 8, 35],
      ];
      const [who, min, max] = sets[(round * 2 + nn) % sets.length]!;
      return numeric(
        L(`Modellwerte: Für ${who.de.replace(/^der /, 'den ')} liegt das Minimum bei ${min} °C und das Maximum bei ${max} °C. Wie breit ist der Toleranzbereich in °C?`, `Model values: for ${who.en} the minimum is ${min} °C and the maximum ${max} °C. How wide is the tolerance range in °C?`),
        max - min,
        0.001,
        '°C',
        L(`${max} °C − ${min} °C = ${max - min} °C.`, `${max} °C − ${min} °C = ${max - min} °C.`),
        { min, max },
      );
    }
    case 'anteil': {
      const k = [24, 26, 28, 30, 32, 34, 36][Math.floor(r() * 7)]!;
      const res = (k / 40) * 100;
      return numeric(
        L(`In der Temperaturorgel sind ${k} von 40 Tieren im Vorzugsbereich. Wie viel Prozent sind das?`, `In the trough, ${k} of 40 animals are in the preferred range. What percentage is that?`),
        res,
        0.001,
        '%',
        L(`${k} : 40 = ${String(k / 40).replace('.', ',')}, also ${res} %.`, `${k} ÷ 40 = ${k / 40}, so ${res} %.`),
        { k },
      );
    }
    case 'fehler': {
      const right = ERRORS_RIGHT[(round + nn) % ERRORS_RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, ERRORS_WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'deutung':
      return ask(MEANING[(round + Math.floor(nn / 8)) % MEANING.length]!, { item: (round + Math.floor(nn / 8)) % MEANING.length });
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: NicheTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(%|°\s*C|°|grad)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
