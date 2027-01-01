/** Übungsaufgaben „Haustiere und Züchtung“: sieben Arten je Niveau. */
import { L, mix, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { EGGS, MILK, PETS, RULES } from './model';
import { CHANGE, HOUSE, PET, WILD_NAME } from './names';

export type TaskKind = 'abstammung' | 'auslese' | 'eltern' | 'aussage' | 'reihenfolge' | 'stall' | 'eier' | 'wurf' | 'vergleich' | 'milch' | 'auslauf' | 'merkmal' | 'nachteil' | 'generationen';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['abstammung', 'auslese', 'eltern', 'aussage', 'reihenfolge', 'stall', 'eier'],
  erhoeht: ['wurf', 'vergleich', 'milch', 'auslauf', 'merkmal', 'nachteil', 'generationen'],
};
export interface TaskFigure {
  pic?: string;
  legs?: readonly number[];
}
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}
const SELECT: readonly Pair[] = [
  { q: L('Was tut ein Mensch, der Tiere züchtet?', 'What does a person who breeds animals do?'), right: L('Er wählt aus, welche Tiere Junge bekommen.', 'They choose which animals have young.'), wrong: [L('Er füttert alle Tiere, bis sie sich verändern.', 'They feed all animals until they change.'), L('Er trainiert den Tieren neue Merkmale an.', 'They train new features into the animals.'), L('Er wartet, bis sich Hunde in Wölfe verwandeln.', 'They wait until dogs turn into wolves.')], why: L('Das heißt Auslese. Die Jungen erben Merkmale ihrer Eltern.', 'This is called selection. The young inherit features of their parents.') },
  { q: L('Warum sind Geschwister in einem Wurf nicht alle gleich?', 'Why are siblings in a litter not all the same?'), right: L('Jedes Junge erbt eine andere Mischung von den Eltern.', 'Each young inherits a different mix from the parents.'), wrong: [L('Sie werden nacheinander geboren.', 'They are born one after the other.'), L('Die Mutter mag nicht alle gleich.', 'The mother does not like all equally.'), L('Sie haben verschiedene Namen.', 'They have different names.')], why: L('Solche Unterschiede heißen Variation. Ohne sie gäbe es nichts auszuwählen.', 'Such differences are called variation. Without them there would be nothing to choose.') },
];
const TRUE = [
  L('Alle Hunderassen stammen vom Wolf ab.', 'All dog breeds descend from the wolf.'),
  L('Züchtung braucht viele Generationen.', 'Breeding takes many generations.'),
  L('Der Hund lebte schon vor dem Ackerbau bei Menschen.', 'The dog lived with people even before farming.'),
] as const;
const FALSE = [
  L('Dackel haben kurze Beine, weil sie viel in Höhlen krochen.', 'Dachshunds have short legs because they crawled in burrows a lot.'),
  L('Ein gezähmter Wolf ist ein Hund.', 'A tamed wolf is a dog.'),
  L('Hauskatzen stammen vom Löwen ab.', 'Domestic cats descend from the lion.'),
  L('Hunde sind mit Füchsen enger verwandt als mit Wölfen.', 'Dogs are more closely related to foxes than to wolves.'),
  L('Haustiere gab es schon immer.', 'Domestic animals have always existed.'),
] as const;
const COMPARE: readonly Pair[] = [
  { q: L('Was unterscheidet Züchtung von Auslese in der Natur?', 'How does breeding differ from selection in nature?'), right: L('Bei der Züchtung wählt der Mensch nach seinem Ziel aus.', 'In breeding, people choose according to their goal.'), wrong: [L('Nur in der Natur werden Merkmale vererbt.', 'Only in nature are features inherited.'), L('Nur bei der Züchtung gibt es Unterschiede zwischen Tieren.', 'Only in breeding are there differences between animals.'), L('In der Natur haben alle Tiere gleich viele Junge.', 'In nature all animals have the same number of young.')], why: L('In der Natur haben Tiere mehr Junge, die zu ihrer Umwelt passen. Ein Ziel gibt es dort nicht.', 'In nature, animals that fit their environment have more young. There is no goal there.') },
  { q: L('Was haben Züchtung und Auslese in der Natur gemeinsam?', 'What do breeding and selection in nature have in common?'), right: L('Merkmale werden vererbt, und nicht alle Tiere bekommen gleich viele Junge.', 'Features are inherited, and not all animals have the same number of young.'), wrong: [L('Beide verfolgen ein Ziel.', 'Both pursue a goal.'), L('Beide wirken schon bei einem einzelnen Tier.', 'Both already act on a single animal.'), L('Beide brauchen einen Menschen.', 'Both need a person.')], why: L('In beiden Fällen ändert sich die Gruppe über Generationen, nicht das einzelne Tier.', 'In both cases the group changes over generations, not the single animal.') },
];
const HARM: readonly Pair[] = [
  { q: L('Warum können manche Zuchtziele Tieren schaden?', 'Why can some breeding goals harm animals?'), right: L('Extreme Merkmale wie sehr kurze Beine können krank machen.', 'Extreme features such as very short legs can cause illness.'), wrong: [L('Gezüchtete Tiere können keine Jungen bekommen.', 'Bred animals cannot have young.'), L('Züchtung macht alle Tiere gefährlich.', 'Breeding makes all animals dangerous.'), L('Haustiere werden nach der Zucht wieder wild.', 'Domestic animals turn wild again after breeding.')], why: L('Wer züchtet, trägt Verantwortung für die Gesundheit der Tiere.', 'Breeders are responsible for the health of the animals.') },
  { q: L('Eine Legehenne legt rund 300 Eier im Jahr. Was bedeutet das für sie?', 'A laying hen lays about 300 eggs a year. What does that mean for her?'), right: L('Ihr Körper braucht viel Energie und Kalk.', 'Her body needs a lot of energy and lime.'), wrong: [L('Sie brütet 300 Küken aus.', 'She hatches 300 chicks.'), L('Sie braucht kein Futter mehr.', 'She no longer needs feed.'), L('Sie lebt deshalb länger als ein wildes Huhn.', 'She therefore lives longer than a wild hen.')], why: L('Jede Schale besteht fast ganz aus Kalk. Hohe Leistung belastet den Körper.', 'Each shell consists almost entirely of lime. High output strains the body.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why);
  };
  switch (kind) {
    case 'abstammung': {
      const x = PETS[(round * 5) % PETS.length]!;
      return choice(L(`Welches Wildtier ist der Vorfahr? ${PET[x].de}`, `Which wild animal is the ancestor? ${PET[x].en}`), WILD_NAME[x], mix(r, PETS.filter((y) => y !== x)).slice(0, 3).map((y) => WILD_NAME[y]), L(`Vorfahr: ${WILD_NAME[x].de}. Menschen hielten zuerst Wildtiere und züchteten sie über viele Generationen.`, `Ancestor: ${WILD_NAME[x].en}. People first kept wild animals and bred them over many generations.`), { x }, { pic: x });
    }
    case 'auslese':
      return ask(SELECT);
    case 'eltern': {
      const short = round % 2 === 0;
      const vals = mix(r, [70, 80, 95, 110, 120]).slice(0, 4);
      const order = vals.map((x, i) => [x, i + 1] as const).sort((a, b) => (short ? a[0] - b[0] : b[0] - a[0]));
      const name = (a: number, b: number): BiText => L(`Hund ${Math.min(a, b)} und Hund ${Math.max(a, b)}`, `dog ${Math.min(a, b)} and dog ${Math.max(a, b)}`);
      const [a, b, c, d] = order.map((x) => x[1]) as [number, number, number, number];
      return choice(L(`Zuchtziel: ${short ? 'kurze' : 'lange'} Beine. Welche zwei Hunde wählst du als Eltern?`, `Breeding goal: ${short ? 'short' : 'long'} legs. Which two dogs do you choose as parents?`), name(a, b), [name(c, d), name(a, d), name(b, c)], L(`Diese beiden haben die ${short ? 'kürzesten' : 'längsten'} Beine: ${order[0]![0]} % und ${order[1]![0]} %.`, `These two have the ${short ? 'shortest' : 'longest'} legs: ${order[0]![0]} % and ${order[1]![0]} %.`), { short: short ? 1 : 0 }, { legs: vals });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Haustiere sind über viele Generationen aus Wildtieren entstanden. Zähmen verändert nur ein einzelnes Tier, Züchten die Nachkommen.', 'Domestic animals arose from wild animals over many generations. Taming changes only a single animal, breeding changes the descendants.'));
    case 'reihenfolge': {
      const first = round % 2 === 0;
      return first
        ? choice(L('Welches Tier war das erste Haustier?', 'Which animal was the first domestic animal?'), PET.hund, [PET.pferd, PET.katze, PET.rind], L('Der Hund lebt seit mindestens 15 000 Jahren bei den Menschen.', 'The dog has lived with people for at least 15,000 years.'))
        : choice(L('Warum kamen Ziege und Rind erst nach dem Hund?', 'Why did goats and cattle come only after the dog?'), L('Erst sesshafte Menschen konnten Herden halten.', 'Only settled people could keep herds.'), [L('Ziegen und Rinder gab es vorher nicht.', 'Goats and cattle did not exist before.'), L('Der Hund hatte sie alle gefressen.', 'The dog had eaten them all.'), L('Sie stammen vom Hund ab.', 'They descend from the dog.')], L('Mit dem Ackerbau vor rund 10 000 Jahren wurden Menschen sesshaft.', 'With farming about 10,000 years ago, people settled down.'), {}, { pic: 'ziege' });
    }
    case 'stall': {
      const h = pick(r, ['boden', 'bio'] as const);
      const a = pick(r, [20, 30, 50, 100, 200]);
      const n = a * RULES[h].perM2;
      return numeric(L(`${HOUSE[h].de}: Auf 1 m² Stall dürfen höchstens ${RULES[h].perM2} Hennen leben. Wie viele dürfen es auf ${a} m² sein?`, `${HOUSE[h].en}: at most ${RULES[h].perM2} hens may live on 1 m² of barn. How many may live on ${a} m²?`), n, 0.5, '', L(`${a} · ${RULES[h].perM2} = ${n}`, `${a} · ${RULES[h].perM2} = ${n}`), { a, h });
    }
    case 'eier': {
      const k = pick(r, [5, 10, 15, 20]);
      return round % 2 === 0
        ? numeric(L(`Ein wildes Huhn legt etwa ${EGGS.wild} Eier im Jahr, eine Legehenne etwa ${EGGS.henne}. Wievielmal so viele sind das?`, `A wild hen lays about ${EGGS.wild} eggs a year, a laying hen about ${EGGS.henne}. How many times as many is that?`), EGGS.henne / EGGS.wild, 0.01, '', L(`${EGGS.henne} : ${EGGS.wild} = ${EGGS.henne / EGGS.wild}`, `${EGGS.henne} ÷ ${EGGS.wild} = ${EGGS.henne / EGGS.wild}`), { k: 0 })
        : numeric(L(`Eine Legehenne legt etwa ${EGGS.henne} Eier im Jahr. Wie viele Eier legen ${k} Hennen?`, `A laying hen lays about ${EGGS.henne} eggs a year. How many eggs do ${k} hens lay?`), EGGS.henne * k, 0.5, '', L(`${EGGS.henne} · ${k} = ${EGGS.henne * k}`, `${EGGS.henne} · ${k} = ${EGGS.henne * k}`), { k });
    }
    case 'wurf': {
      const a = pick(r, [60, 70, 80, 90]);
      const b = a + pick(r, [6, 10, 14, 20]);
      return numeric(L(`Zwei Hunde haben Beinlängen von ${a} % und ${b} %. Welche Beinlänge erwartest du im Modell im Mittel bei ihren Jungen?`, `Two dogs have leg lengths of ${a} % and ${b} %. What mean leg length do you expect in the model for their young?`), (a + b) / 2, 0.01, '%', L(`(${a} + ${b}) : 2 = ${(a + b) / 2} %. Einzelne Junge weichen davon ab.`, `(${a} + ${b}) ÷ 2 = ${(a + b) / 2} %. Individual young differ from this.`), { a, b });
    }
    case 'vergleich':
      return ask(COMPARE);
    case 'milch': {
      const late = round % 2 === 0;
      const kg = late ? 8760 : 2555;
      const year = late ? MILK.to : MILK.from;
      return numeric(L(`Um ${year} gab eine Kuh in Deutschland im Mittel etwa ${kg} kg Milch im Jahr. Wie viel Kilogramm sind das am Tag (365 Tage)?`, `Around ${year} a cow in Germany gave about ${kg} kg of milk a year on average. How many kilograms is that per day (365 days)?`), kg / 365, 0.05, 'kg', L(`${kg} : 365 = ${kg / 365} kg`, `${kg} ÷ 365 = ${kg / 365} kg`), { kg });
    }
    case 'auslauf': {
      const n = pick(r, [150, 250, 500, 750, 1000]);
      return numeric(L(`Ein Hof hält ${n} Hennen im Freiland. Jede braucht mindestens 4 m² Auslauf. Wie groß muss die Fläche mindestens sein?`, `A farm keeps ${n} free-range hens. Each needs at least 4 m² outdoors. How large must the area be at least?`), n * 4, 0.5, 'm²', L(`${n} · 4 m² = ${n * 4} m²`, `${n} · 4 m² = ${n * 4} m²`), { n });
    }
    case 'merkmal': {
      const list = PETS.filter((x) => x !== 'ziege' && x !== 'katze');
      const x = list[round % list.length]!;
      return choice(L(`Was ist beim Haustier anders als beim Wildtier? ${PET[x].de}`, `What is different in the domestic animal? ${PET[x].en}`), CHANGE[x], list.filter((y) => y !== x).map((y) => CHANGE[y]), L('Menschen haben über viele Generationen Tiere mit nützlichen oder gefälligen Merkmalen ausgewählt.', 'Over many generations people chose animals with useful or pleasing features.'), { x }, { pic: x });
    }
    case 'nachteil': {
      const p = HARM[round % HARM.length]!;
      return choice(p.q, p.right, p.wrong, p.why, {}, round % HARM.length === 0 ? { pic: 'dackel' } : undefined);
    }
    case 'generationen': {
      const s = pick(r, [4, 5, 6]);
      const n = pick(r, [3, 5, 8]);
      return numeric(L(`Im Mittel werden die Beine je Generation um ${s} Prozentpunkte kürzer. Am Anfang sind es 100 %. Wie lang sind sie nach ${n} Generationen?`, `On average the legs become ${s} percentage points shorter per generation. At the start they are 100 %. How long are they after ${n} generations?`), 100 - s * n, 0.01, '%', L(`100 − ${n} · ${s} = ${100 - s * n} %`, `100 − ${n} · ${s} = ${100 - s * n} %`), { s, n });
    }
  }
});

