/** Übungsaufgaben „Wirbeltierklassen“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { ANIMALS, CLASS_OF, CLASSES, EXTRA, type Animal, type AnyAnimal, type Cls } from './model';
import { ANIMAL_NAMES, CLASS_NAMES } from './names';

export type TaskKind = 'klasse' | 'haut' | 'atmung' | 'junge' | 'temperatur' | 'aussage' | 'fremder' | 'steckbrief' | 'begruenden' | 'frosch' | 'ueberleben' | 'energie' | 'unterschied' | 'land';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['klasse', 'haut', 'temperatur', 'atmung', 'fremder', 'junge', 'aussage'],
  erhoeht: ['begruenden', 'ueberleben', 'steckbrief', 'frosch', 'unterschied', 'land', 'energie'],
};
export type TaskFigure = { pics: readonly AnyAnimal[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: Animal;
}
const COVER: Record<Cls, BiText> = {
  f: L('Schuppen mit Schleim', 'scales with mucus'),
  a: L('nackte, feuchte Haut', 'bare, moist skin'),
  r: L('trockene Hornschuppen', 'dry horny scales'),
  v: L('Federn', 'feathers'),
  s: L('Haare', 'hair'),
};
const ORGAN: Record<Cls, BiText> = {
  f: L('mit Kiemen', 'with gills'),
  a: L('mit einfachen Lungen und durch die Haut', 'with simple lungs and through the skin'),
  r: L('mit Lungen, deren Wand Falten hat', 'with lungs whose wall has folds'),
  v: L('mit Lungen und Luftsäcken', 'with lungs and air sacs'),
  s: L('mit Lungen aus vielen Lungenbläschen', 'with lungs made of many alveoli'),
};
const BIRTH: Record<Cls, BiText> = {
  f: L('Viele Eier werden im Wasser befruchtet, daraus schlüpfen Fischlarven.', 'Many eggs are fertilised in the water, and fish larvae hatch from them.'),
  a: L('Der Laich liegt in Gallerte im Wasser, daraus schlüpfen Kaulquappen.', 'The spawn lies in jelly in the water, and tadpoles hatch from it.'),
  r: L('Eier mit weicher, zäher Schale liegen an Land, die Sonne wärmt sie.', 'Eggs with a soft, tough shell lie on land, and the sun warms them.'),
  v: L('Eier mit harter Kalkschale werden von den Eltern ausgebrütet.', 'Eggs with a hard chalky shell are incubated by the parents.'),
  s: L('Die Jungen trinken nach der Geburt Milch.', 'The young drink milk after birth.'),
};
const TRUE = [
  L('Alle Wirbeltiere haben eine Wirbelsäule.', 'All vertebrates have a backbone.'),
  L('Vögel und Säugetiere sind gleichwarm.', 'Birds and mammals are warm-blooded.'),
  L('Auch Tiere ohne Flugvermögen können Vögel sein.', 'Animals that cannot fly can be birds too.'),
  L('Frösche nehmen Sauerstoff auch durch die Haut auf.', 'Frogs also take up oxygen through the skin.'),
] as const;
const FALSE = [
  L('Alle Tiere, die im Wasser leben, sind Fische.', 'All animals that live in water are fish.'),
  L('Alle Tiere, die fliegen, sind Vögel.', 'All animals that fly are birds.'),
  L('Nur Vögel legen Eier.', 'Only birds lay eggs.'),
  L('Wechselwarme Tiere haben immer kaltes Blut.', 'Cold-blooded animals always have cold blood.'),
  L('Eidechsen atmen mit Kiemen.', 'Lizards breathe with gills.'),
  L('Regenwürmer sind Wirbeltiere.', 'Earthworms are vertebrates.'),
] as const;
const PROFILE: readonly { c: Cls; t: BiText }[] = [
  { c: 'a', t: L('wechselwarm, feuchte Haut, Junge atmen mit Kiemen, Erwachsene mit Lungen', 'cold-blooded, moist skin, young breathe with gills, adults with lungs') },
  { c: 'r', t: L('wechselwarm, trockene Hornschuppen, atmet immer mit Lungen', 'cold-blooded, dry horny scales, always breathes with lungs') },
  { c: 's', t: L('gleichwarm, Haare, säugt die Jungen', 'warm-blooded, hair, suckles the young') },
  { c: 'f', t: L('meist wechselwarm, Schuppen mit Schleim, atmet mit Kiemen', 'mostly cold-blooded, scales with mucus, breathes with gills') },
  { c: 'v', t: L('gleichwarm, Federn, Eier mit harter Kalkschale', 'warm-blooded, feathers, eggs with a hard chalky shell') },
];
const REASON: readonly Pair[] = [
  { pic: 'delfin', q: L('Warum zählt der Delfin zu den Säugetieren?', 'Why does the dolphin count as a mammal?'), right: L('Er atmet mit Lungen und säugt seine Jungen.', 'It breathes with lungs and suckles its young.'), wrong: [L('Er lebt in Gruppen und ist schlau.', 'It lives in groups and is clever.'), L('Er hat Flossen und schwimmt schnell.', 'It has fins and swims fast.'), L('Er ist größer als die meisten Fische.', 'It is larger than most fish.')], why: L('Lebensraum und Körperform täuschen. Entscheidend sind Merkmale wie Lunge und Milch.', 'Habitat and body shape are misleading. Features such as lungs and milk are decisive.') },
  { pic: 'schnabeltier', q: L('Das Schnabeltier legt Eier. Warum ist es trotzdem ein Säugetier?', 'The platypus lays eggs. Why is it still a mammal?'), right: L('Es hat ein Fell und ernährt die Jungen mit Milch.', 'It has fur and feeds its young with milk.'), wrong: [L('Es hat einen Schnabel.', 'It has a bill.'), L('Es kann schwimmen.', 'It can swim.'), L('Es ist wechselwarm.', 'It is cold-blooded.')], why: L('Haare und Milch gibt es nur bei Säugetieren.', 'Only mammals have hair and milk.') },
  { pic: 'pinguin', q: L('Ein Pinguin kann nicht fliegen. Warum ist er trotzdem ein Vogel?', 'A penguin cannot fly. Why is it still a bird?'), right: L('Er hat Federn und brütet Eier mit harter Schale aus.', 'It has feathers and incubates eggs with a hard shell.'), wrong: [L('Er taucht nach Fischen.', 'It dives for fish.'), L('Er geht auf zwei Beinen.', 'It walks on two legs.'), L('Er lebt am Meer.', 'It lives by the sea.')], why: L('Federn haben heute nur Vögel. Fliegen ist kein nötiges Merkmal.', 'Today only birds have feathers. Flying is not a required feature.') },
  { pic: 'fledermaus', q: L('Warum ist die Fledermaus kein Vogel?', 'Why is the bat not a bird?'), right: L('Sie hat Haare statt Federn und säugt ihre Jungen.', 'It has hair instead of feathers and suckles its young.'), wrong: [L('Sie fliegt nur nachts.', 'It only flies at night.'), L('Sie ist sehr klein.', 'It is very small.'), L('Sie hängt mit dem Kopf nach unten.', 'It hangs upside down.')], why: L('Ihre Flügel sind Flughäute zwischen langen Fingern.', 'Its wings are skin stretched between long fingers.') },
];
const FROG: readonly Pair[] = [
  { pic: 'grasfrosch', q: L('Welche Beine erscheinen bei der Kaulquappe zuerst?', 'Which legs appear first in the tadpole?'), right: L('die Hinterbeine', 'the hind legs'), wrong: [L('die Vorderbeine', 'the front legs'), L('alle vier gleichzeitig', 'all four at the same time'), L('gar keine, sie kommen erst an Land', 'none, they only come on land')], why: L('Erst wachsen die Hinterbeine, dann die Vorderbeine. Danach schrumpft der Schwanz.', 'First the hind legs grow, then the front legs. After that the tail shrinks.') },
  { pic: 'grasfrosch', q: L('In welcher Reihenfolge atmet ein Frosch im Lauf seines Lebens?', 'In which order does a frog breathe during its life?'), right: L('Außenkiemen, innere Kiemen, Lunge und Haut', 'outer gills, inner gills, lungs and skin'), wrong: [L('innere Kiemen, Lunge, Außenkiemen', 'inner gills, lungs, outer gills'), L('Lunge und Haut, innere Kiemen, Außenkiemen', 'lungs and skin, inner gills, outer gills'), L('immer nur mit Lungen', 'always only with lungs')], why: L('Die Kaulquappe lebt im Wasser, der Frosch kann an Land leben.', 'The tadpole lives in water, the frog can live on land.') },
  { pic: 'grasfrosch', q: L('Was passiert mit dem Schwanz der Kaulquappe?', 'What happens to the tadpole’s tail?'), right: L('Der Körper baut ihn ab und nutzt seine Stoffe.', 'The body breaks it down and uses its substances.'), wrong: [L('Er fällt ab.', 'It falls off.'), L('Er wird zu den Hinterbeinen.', 'It turns into the hind legs.'), L('Er bleibt unter der Haut erhalten.', 'It remains under the skin.')], why: L('Der Schwanz wird von Tag zu Tag kürzer, bis er verschwunden ist.', 'The tail becomes shorter day by day until it has disappeared.') },
];
const LAND: readonly Pair[] = [
  { pic: 'zauneidechse', q: L('Eidechsen leben an trockenen Orten, Frösche an feuchten. Welcher Unterschied erklärt das am besten?', 'Lizards live in dry places, frogs in moist ones. Which difference explains this best?'), right: L('Hornschuppen lassen kaum Wasser durch, nackte Haut schon.', 'Horny scales let hardly any water through, bare skin does.'), wrong: [L('Eidechsen trinken nie.', 'Lizards never drink.'), L('Frösche haben keine Lungen.', 'Frogs have no lungs.'), L('Eidechsen sind gleichwarm.', 'Lizards are warm-blooded.')], why: L('In trockener Luft verliert ein Frosch schnell viel Wasser.', 'In dry air a frog quickly loses a lot of water.') },
  { pic: 'zauneidechse', q: L('Warum können Eidechsen ihre Eier an Land legen, Frösche meist nicht?', 'Why can lizards lay their eggs on land while frogs mostly cannot?'), right: L('Die Schale schützt das Ei vor dem Austrocknen.', 'The shell protects the egg from drying out.'), wrong: [L('Eidechseneier brauchen keinen Sauerstoff.', 'Lizard eggs need no oxygen.'), L('Eidechsen brüten sie im Nest aus wie Amseln.', 'Lizards incubate them in a nest like blackbirds.'), L('Froscheier sind zu schwer.', 'Frog eggs are too heavy.')], why: L('Froschlaich hat keine Schale und trocknet an der Luft aus.', 'Frogspawn has no shell and dries out in air.') },
  { pic: 'grasfrosch', q: L('Warum stirbt ein Frosch, wenn seine Haut ganz austrocknet?', 'Why does a frog die if its skin dries out completely?'), right: L('Er verliert Wasser und bekommt durch trockene Haut kaum Sauerstoff.', 'It loses water and gets hardly any oxygen through dry skin.'), wrong: [L('Seine Federn kleben zusammen.', 'Its feathers stick together.'), L('Er wird dadurch gleichwarm.', 'It becomes warm-blooded.'), L('Seine Kiemen verstopfen.', 'Its gills get blocked.')], why: L('Sauerstoff löst sich im Feuchtigkeitsfilm und gelangt so durch die dünne Haut.', 'Oxygen dissolves in the film of moisture and so passes through the thin skin.') },
];
const ENERGY: readonly Pair[] = [
  { pic: 'igel', q: L('Ein Igel und eine gleich schwere Schildkröte sitzen bei 10 °C. Wer braucht mehr Energie?', 'A hedgehog and a tortoise of the same mass sit at 10 °C. Which needs more energy?'), right: L('der wache Igel, denn er heizt seinen Körper', 'the hedgehog when awake, because it heats its body'), wrong: [L('die Schildkröte, denn sie friert', 'the tortoise, because it is cold'), L('beide gleich viel', 'both the same'), L('die Schildkröte, denn ihr Panzer ist schwer', 'the tortoise, because its shell is heavy')], why: L('Gleichwarme Tiere heizen ständig. Im Winterschlaf senkt der Igel seine Temperatur und spart so Energie.', 'Warm-blooded animals heat constantly. In hibernation the hedgehog lowers its temperature and so saves energy.') },
  { pic: 'zauneidechse', q: L('Warum liegt eine Eidechse morgens in der Sonne?', 'Why does a lizard lie in the sun in the morning?'), right: L('Sie wird dadurch warm und beweglich.', 'This makes it warm and agile.'), wrong: [L('Sie muss ihre Haut trocknen.', 'It has to dry its skin.'), L('Sie atmet so durch die Haut.', 'This is how it breathes through the skin.'), L('Sie kühlt ihren Körper.', 'It cools its body.')], why: L('Wechselwarme Tiere nehmen Wärme von außen auf. Die Sonne kann sie wärmer machen als die Luft.', 'Cold-blooded animals take up heat from outside. The sun can make them warmer than the air.') },
  { pic: 'amsel', q: L('Amseln sind auch im Winter aktiv, Eidechsen nicht. Warum?', 'Blackbirds are active in winter too, lizards are not. Why?'), right: L('Die Amsel hält ihre Körpertemperatur, die Eidechse nicht.', 'The blackbird keeps its body temperature, the lizard does not.'), wrong: [L('Die Amsel frisst im Winter nichts.', 'The blackbird eats nothing in winter.'), L('Eidechsen ziehen in den Süden.', 'Lizards migrate south.'), L('Die Eidechse hat ein zu dickes Fell.', 'The lizard’s fur is too thick.')], why: L('Eidechsen überwintern in Kältestarre. Die Amsel braucht dafür auch im Winter viel Futter.', 'Lizards spend the winter in cold torpor. In return the blackbird needs much food in winter too.') },
];
const rep: Record<Cls, readonly AnyAnimal[]> = { f: ['forelle', 'hai'], a: ['grasfrosch'], r: ['zauneidechse', 'ringelnatter'], v: ['amsel', 'pinguin', 'strauss'], s: ['hund', 'igel', 'fledermaus', 'delfin'] };

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const others = (c: Cls): Cls[] => mix(r, CLASSES.filter((x) => x !== c)).slice(0, 3);
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pics: [p.pic] } : undefined);
  };
  const byClass = (q: (n: BiText) => BiText, t: Record<Cls, BiText>, shift: number) => {
    const c = CLASSES[(round + shift) % 5]!;
    const n = CLASS_NAMES[c];
    return choice(q(n), t[c], others(c).map((x) => t[x]), L(`${n.de}: ${t[c].de}`, `${n.en}: ${t[c].en}`), { c }, { pics: [rep[c][t === BIRTH || (t === COVER && c === 'f') ? 0 : round % rep[c].length]!] });
  };
  switch (kind) {
    case 'klasse': {
      const pool = [...ANIMALS, ...EXTRA];
      const a = pool[(round * 5 + 5) % pool.length]!;
      const c = CLASS_OF[a];
      return choice(L(`${ANIMAL_NAMES[a].de}: Zu welcher Klasse gehört dieses Tier?`, `${ANIMAL_NAMES[a].en}: which class does this animal belong to?`), CLASS_NAMES[c], others(c).map((x) => CLASS_NAMES[x]), L(`${ANIMAL_NAMES[a].de}: ${CLASS_NAMES[c].de}. Typisch: ${COVER[c].de}.`, `${ANIMAL_NAMES[a].en}: ${CLASS_NAMES[c].en.toLowerCase()}. Typical: ${COVER[c].en}.`), { a }, { pics: [a] });
    }
    case 'haut':
      return byClass((n) => L(`${n.de}: Was ist typisch für ihre Haut?`, `${n.en}: what is typical of their skin?`), COVER, 1);
    case 'atmung':
      return byClass((n) => L(`${n.de}: Womit atmen die erwachsenen Tiere?`, `${n.en}: what do the adults breathe with?`), ORGAN, 0);
    case 'junge':
      return byClass((n) => L(`${n.de}: Was ist typisch für ihre Fortpflanzung?`, `${n.en}: what is typical of their reproduction?`), BIRTH, 3);
    case 'temperatur': {
      const t = pick(r, [6, 12, 15, 18, 22, 25]);
      const a = (['zauneidechse', 'grasfrosch', 'forelle'] as const)[round % 3]!;
      const where = a === 'forelle' ? L('Das Wasser', 'The water') : L('Die Umgebung', 'The surroundings');
      const t2 = a === 'forelle' ? Math.min(t, 18) : t;
      return numeric(L(`${ANIMAL_NAMES[a].de} im Schatten: ${where.de} hat ${t2} °C. Welche Körpertemperatur ist zu erwarten?`, `${ANIMAL_NAMES[a].en} in the shade: ${where.en.toLowerCase()} have a temperature of ${t2} °C. What body temperature is to be expected?`.replace('the water have', 'the water has')), t2, 1.01, '°C', L(`Wechselwarm: Der Körper ist etwa so warm wie die Umgebung, also ${t2} °C.`, `Cold-blooded: the body is about as warm as the surroundings, so ${t2} °C.`), { t: t2 }, { pics: [a] });
    }
    case 'fremder': {
      // drei Tiere einer Klasse, eines gehört nicht dazu
      const sets: readonly (readonly [Animal, Animal, Animal, Animal])[] = [['delfin', 'forelle', 'hai', 'hai'] /* nur drei Tiere */, ['fledermaus', 'amsel', 'strauss', 'pinguin'], ['pinguin', 'hund', 'igel', 'delfin'], ['strauss', 'fledermaus', 'schnabeltier', 'hund'], ['zauneidechse', 'igel', 'hund', 'fledermaus']];
      const s = sets[round % sets.length]!;
      const all = mix(r, [...new Set(s)]);
      const c = CLASS_OF[s[1]];
      return choice(L('Welches Tier gehört in eine andere Klasse als die übrigen?', 'Which animal belongs to a different class from the others?'), ANIMAL_NAMES[s[0]], all.filter((x) => x !== s[0]).map((x) => ANIMAL_NAMES[x]), L(`${ANIMAL_NAMES[s[0]].de}: ${CLASS_NAMES[CLASS_OF[s[0]]].de}. Die übrigen: ${CLASS_NAMES[c].de}.`, `${ANIMAL_NAMES[s[0]].en}: ${CLASS_NAMES[CLASS_OF[s[0]]].en.toLowerCase()}. The others: ${CLASS_NAMES[c].en.toLowerCase()}.`), { odd: s[0], c }, { pics: all });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'begruenden':
      return ask(REASON);
    case 'frosch':
      return ask(FROG);
    case 'land':
      return ask(LAND);
    case 'energie':
      return ask(ENERGY);
    case 'steckbrief': {
      const { c, t } = PROFILE[round % PROFILE.length]!;
      return choice(L(`Welche Klasse passt zum Steckbrief? ${t.de[0]!.toUpperCase()}${t.de.slice(1)}.`, `Which class fits the profile? ${t.en[0]!.toUpperCase()}${t.en.slice(1)}.`), CLASS_NAMES[c], others(c).map((x) => CLASS_NAMES[x]), L('Erst wenn alle Merkmale passen, ist die Zuordnung sicher.', 'Only if all features fit is the assignment certain.'), { c });
    }
    case 'ueberleben': {
      const n = pick(r, [1000, 2000, 2500, 4000]);
      const p = pick(r, [0.2, 0.5, 1, 2]);
      const k = Math.round((n * p) / 100);
      return numeric(L(`Aus ${n} Froscheiern werden ${k} erwachsene Frösche. Wie viel Prozent sind das?`, `Out of ${n} frog eggs ${k} become adult frogs. What percentage is that?`), (k / n) * 100, 0.0051, '%', L(`${k} : ${n} = ${num(k / n, 'de', 4)} = ${num((k / n) * 100, 'de', 2)} %`, `${k} ÷ ${n} = ${num(k / n, 'en', 4)} = ${num((k / n) * 100, 'en', 2)} %`), { n, k }, { pics: ['grasfrosch'] });
    }
    case 'unterschied': {
      const bird = round % 2 === 0;
      const body = bird ? 41 : 38;
      const t = pick(r, [-15, -10, -5, 2, 8]);
      const m = (x: number) => (x < 0 ? `−${-x}` : String(x));
      const a: Animal = bird ? 'amsel' : 'hund';
      return numeric(L(`${ANIMAL_NAMES[a].de}: Der Körper hat ${body} °C, draußen sind es ${m(t)} °C. Wie groß ist der Temperaturunterschied?`, `${ANIMAL_NAMES[a].en}: the body is at ${body} °C, outside it is ${m(t)} °C. How large is the temperature difference?`), body - t, 0.01, '°C', L(`${body} − ${t < 0 ? `(${m(t)})` : t} = ${body - t}. Je größer der Unterschied, desto mehr Energie kostet das Heizen.`, `${body} − ${t < 0 ? `(${m(t)})` : t} = ${body - t}. The larger the difference, the more energy heating costs.`), { body, t }, { pics: [a] });
    }
  }
});
