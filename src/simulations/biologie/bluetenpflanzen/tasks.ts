/**
 * Übungsaufgaben „Von der Blüte zur Frucht“: sieben Arten im Grundniveau, sieben im
 * erhöhten Niveau. Bilder, Zahlen und falsche Antworten wechseln mit der Nummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { endospermPloidy, HAZEL_POLLEN, TRAVELS, TRAVEL_IDS, zygotePloidy, type Conditions, type PartId, type TravelId, type TravelWay } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'teil' | 'aufgabe' | 'wird' | 'vergleich' | 'begriff' | 'ordnen' | 'reise' | 'keim' | 'rate' | 'versuch' | 'folge' | 'ploidie' | 'pollen' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['teil', 'aufgabe', 'wird', 'ordnen', 'vergleich', 'begriff', 'reise'],
  erhoeht: ['keim', 'rate', 'folge', 'versuch', 'ploidie', 'deutung', 'pollen'],
};

export type TaskFigure = { type: 'liste'; items: readonly Loc[] } | { type: 'teil'; part: PartId } | { type: 'schale'; cond: Conditions } | { type: 'reise'; id: TravelId };

export interface FlowerTask {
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
const T = (k: TextKey): Loc => ({ de: STRINGS.de[k]!, en: STRINGS.en[k]! });
type Rand = () => number;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}
const Q = (q: Loc, right: Loc, wrong: readonly Loc[], why: Loc): Question => ({ q, right, wrong, why });

/** Teile, die im Bild markiert werden, mit kurzem Grund */
export const PART_TASKS: readonly PartId[] = ['krone', 'kelch', 'beutel', 'faden', 'narbe', 'griffel', 'knoten', 'anlage'];
const PART_NAME = (p: PartId): Loc => T(`pn_${p}` as TextKey);
const PART_WHY = (p: PartId): Loc => T(`pd_${p}` as TextKey);

const JOBS: readonly (readonly [Loc, PartId, readonly PartId[]])[] = [
  [L('Welcher Teil fängt den Pollen auf?', 'Which part catches the pollen?'), 'narbe', ['griffel', 'kelch', 'faden']],
  [L('Welcher Teil bildet den Pollen?', 'Which part makes the pollen?'), 'beutel', ['narbe', 'anlage', 'krone']],
  [L('Aus welchem Teil wird die Frucht?', 'Which part becomes the fruit?'), 'knoten', ['krone', 'griffel', 'beutel']],
  [L('Aus welchem Teil wird der Samen?', 'Which part becomes the seed?'), 'anlage', ['narbe', 'kelch', 'faden']],
  [L('Welcher Teil schützt die Knospe?', 'Which part protects the bud?'), 'kelch', ['griffel', 'beutel', 'anlage']],
  [L('Welcher Teil lockt Insekten an?', 'Which part attracts insects?'), 'krone', ['anlage', 'griffel', 'faden']],
];

const BECOMES: readonly Question[] = [
  Q(L('Was wird aus dem Fruchtknoten der Kirsche?', 'What does the ovary of the cherry become?'), L('die Kirsche mit Stein', 'the cherry with stone'), [L('der Keimling im Samen', 'the embryo in the seed'), L('neue weiße Kronblätter', 'new white petals'), L('nichts, er fällt ab', 'nothing, it falls off')], L('Die Wand des Fruchtknotens wird zur Fruchtwand: Haut, Fruchtfleisch und Stein.', 'The ovary wall becomes the fruit wall: skin, flesh and stone.')),
  Q(L('Was wird aus der Samenanlage?', 'What does the ovule become?'), L('der Samen', 'the seed'), [L('die Frucht', 'the fruit'), L('der Pollen', 'the pollen'), L('die Narbe', 'the stigma')], L('Aus der Samenanlage wird der Samen, bei der Kirsche liegt er im Stein.', 'The ovule becomes the seed; in the cherry it lies inside the stone.')),
  Q(L('Was geschieht mit den Kronblättern nach der Befruchtung?', 'What happens to the petals after fertilisation?'), L('Sie welken und fallen ab.', 'They wilt and fall off.'), [L('Sie werden zum Fruchtfleisch.', 'They become the flesh.'), L('Sie werden zur Fruchthaut.', 'They become the fruit skin.'), L('Sie wachsen zu Blättern.', 'They grow into leaves.')], L('Die Kronblätter fallen ab. Aus der ganzen Blüte wird nicht die Frucht.', 'The petals fall off. The whole flower does not become the fruit.')),
  Q(L('Was wird aus der befruchteten Eizelle?', 'What does the fertilised egg cell become?'), L('der Keimling', 'the embryo'), [L('die Fruchtschale', 'the fruit skin'), L('das Pollenkorn', 'the pollen grain'), L('der Blütenstiel', 'the flower stalk')], L('Die befruchtete Eizelle teilt sich und wird zum Keimling im Samen.', 'The fertilised egg cell divides and becomes the embryo in the seed.')),
];

const COMPARE: readonly Question[] = [
  Q(L('Was passt zu einer windbestäubten Blüte?', 'What fits a wind-pollinated flower?'), L('viel leichter Pollen', 'lots of light pollen'), [L('bunte Kronblätter', 'colourful petals'), L('süßer Nektar', 'sweet nectar'), L('klebriger Pollen', 'sticky pollen')], L('Wind trägt leichten, glatten Pollen. Viele Körner gehen verloren.', 'Wind carries light, smooth pollen. Many grains are lost.')),
  Q(L('Was passt zu einer insektenbestäubten Blüte?', 'What fits an insect-pollinated flower?'), L('klebriger Pollen', 'sticky pollen'), [L('federige Riesennarben', 'huge feathery stigmas'), L('kein Duft und Nektar', 'no scent or nectar'), L('winzige grüne Blüten', 'tiny green flowers')], L('Klebriger Pollen bleibt am Haarkleid hängen.', 'Sticky pollen catches in the hairs.')),
  Q(L('Wozu braucht die Hasel große federige Narben?', 'Why does hazel need large feathery stigmas?'), L('um Pollen aus der Luft zu fangen', 'to catch pollen from the air'), [L('um Bienen mit Duft anzulocken', 'to attract bees with scent'), L('um Nektar für Käfer zu geben', 'to give beetles nectar'), L('um die Blüte warm zu halten', 'to keep the flower warm')], L('Je größer die Narbe, desto eher trifft ein Korn.', 'The larger the stigma, the more likely a grain hits it.')),
];

const TERMS: readonly Question[] = [
  Q(L('Was ist Bestäubung?', 'What is pollination?'), L('Pollen gelangt auf die Narbe.', 'Pollen reaches the stigma.'), [L('Zwei Zellkerne verschmelzen.', 'Two nuclei fuse.'), L('Aus der Blüte wird die Frucht.', 'The flower becomes the fruit.'), L('Der Samen beginnt zu keimen.', 'The seed begins to germinate.')], L('Bestäubung ist die Übertragung von Pollen auf die Narbe. Befruchtung kommt erst danach.', 'Pollination is the transfer of pollen to the stigma. Fertilisation comes later.')),
  Q(L('Was ist Befruchtung?', 'What is fertilisation?'), L('Zwei Zellkerne verschmelzen.', 'Two nuclei fuse.'), [L('Pollen gelangt auf die Narbe.', 'Pollen reaches the stigma.'), L('Die Biene sammelt den Nektar.', 'The bee collects nectar.'), L('Der Wind verbreitet den Samen.', 'The wind spreads the seed.')], L('Der Kern einer männlichen Zelle verschmilzt mit dem Kern der Eizelle.', 'The nucleus of a male cell fuses with that of the egg cell.')),
  Q(L('Warum besucht die Honigbiene Blüten?', 'Why does the honeybee visit flowers?'), L('Sie sammelt Nahrung.', 'It collects food.'), [L('Sie will der Pflanze helfen.', 'It wants to help the plant.'), L('Sie legt dort Eier ab.', 'It lays its eggs there.'), L('Sie sucht dort Wasser.', 'It looks for water there.')], L('Sie holt Nektar und Pollen. Die Bestäubung geschieht nebenbei.', 'It gathers nectar and pollen. Pollination happens on the side.')),
];

const ORDERS: readonly { title: Loc; steps: readonly Loc[] }[] = [
  { title: L('Von der Blüte zur Frucht', 'From flower to fruit'), steps: [L('Die Blüte ist offen', 'the flower is open'), L('Pollen landet auf der Narbe', 'pollen lands on the stigma'), L('Zellkerne verschmelzen', 'nuclei fuse'), L('Die Frucht wächst', 'the fruit grows')] },
  { title: L('Von der Blüte zur Frucht', 'From flower to fruit'), steps: [L('Die Biene bestäubt die Blüte', 'the bee pollinates the flower'), L('Die Kronblätter fallen ab', 'the petals fall off'), L('Die Kirsche wird rot', 'the cherry turns red'), L('Der Stein gelangt in die Erde', 'the stone reaches the soil')] },
  { title: L('Keimung der Bohne', 'Germination of a bean'), steps: [L('Der Samen quillt', 'the seed swells'), L('Die Keimwurzel wächst', 'the first root grows'), L('Der Haken durchbricht die Erde', 'the hook breaks the soil'), L('Laubblätter entfalten sich', 'foliage leaves unfold')] },
];
const FERT_ORDERS: readonly { title: Loc; steps: readonly Loc[] }[] = [
  { title: L('Befruchtung', 'Fertilisation'), steps: [L('Pollenkorn klebt auf der Narbe', 'pollen sticks to the stigma'), L('Pollenschlauch wächst', 'pollen tube grows'), L('Schlauch erreicht die Samenanlage', 'tube reaches the ovule'), L('Zellkerne verschmelzen', 'nuclei fuse')] },
  { title: L('Entstehung des Samens', 'Formation of the seed'), steps: [L('Befruchtung der Eizelle', 'fertilisation of the egg cell'), L('Zygote teilt sich', 'zygote divides'), L('Keimling entsteht im Samen', 'embryo forms in the seed'), L('Der Samen ruht', 'the seed rests')] },
];

const MEANING: readonly Question[] = [
  Q(L('Warum ist ein Keimling aus dem Dunkeln lang und blass?', 'Why is a seedling grown in the dark long and pale?'), L('Er streckt sich und bildet kein Blattgrün.', 'It stretches and makes no chlorophyll.'), [L('Er hat in der Schale zu viel Wasser.', 'It has too much water in the dish.'), L('Er bekommt zu viel Sauerstoff dort.', 'It gets too much oxygen there.'), L('Er ist krank und stirbt gleich ab.', 'It is ill and dies right away.')], L('Ohne Licht wächst er in die Länge (Vergeilung). So kann er im Freien schneller ans Licht gelangen.', 'Without light it grows long (etiolation). Outdoors this can get it to the light sooner.')),
  Q(L('Warum keimen Samen unter abgekochtem Wasser mit Ölschicht nicht?', 'Why do seeds under boiled water with an oil layer not germinate?'), L('Ihnen fehlt der Sauerstoff zum Atmen.', 'They lack oxygen to respire.'), [L('Ihnen fehlt das Wasser zum Quellen.', 'They lack water to swell.'), L('Ihnen fehlt die Erde mit Nährstoffen.', 'They lack soil with nutrients.'), L('Ihnen fehlt das Licht von der Sonne.', 'They lack light from the sun.')], L('Abkochen treibt Sauerstoff aus dem Wasser, das Öl hält neuen fern.', 'Boiling drives oxygen out of the water, the oil keeps new oxygen out.')),
  Q(L('Warum blüht die Hasel vor dem Laubaustrieb?', 'Why is it helpful that hazel blooms before its leaves?'), L('Ohne Blätter trifft der Pollen leichter.', 'Without leaves, pollen reaches more easily.'), [L('Ohne Blätter wird die Luft viel wärmer.', 'Without leaves the air gets much warmer.'), L('Ohne Blätter finden Bienen mehr Nektar.', 'Without leaves bees find more nectar.'), L('Ohne Blätter keimt der Samen schneller.', 'Without leaves seeds germinate faster.')], L('Blätter würden den Pollen in der Luft abfangen.', 'Leaves would catch the pollen in the air.')),
  Q(L('Warum ist ein Samen nicht tot, obwohl nichts wächst?', 'Why is a seed not dead although nothing grows?'), L('Er ruht und atmet ganz schwach.', 'It rests and respires very weakly.'), [L('Er wächst unsichtbar jeden Tag.', 'It grows invisibly every day.'), L('Er macht Fotosynthese im Inneren.', 'It photosynthesises inside.'), L('Er nimmt Erde als Nahrung auf.', 'It takes up soil as food.')], L('Der Keimling lebt. Er ruht, bis Wasser, Wärme und Sauerstoff da sind.', 'The embryo is alive. It rests until water, warmth and oxygen are there.')),
];

const WAY_NAMES: Record<TravelWay, Loc> = {
  wind: L('mit dem Wind', 'with the wind'),
  tier: L('mit Tieren', 'with animals'),
  wasser: L('mit Wasser', 'with water'),
  schleuder: L('durch Schleudern', 'by flinging'),
};

export function makeTask(n: number, level: Level): FlowerTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 137 : 6011));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: FlowerTask['data'] = {}, figure?: TaskFigure): FlowerTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const ask = (q: Question, data: FlowerTask['data'] = {}): FlowerTask => choice(q.q, q.right, q.wrong, q.why, data);
  const numeric = (question: Loc, answer: number, unit: string, solution: Loc, data: FlowerTask['data'], figure?: TaskFigure): FlowerTask => ({ ...base, question, choices: null, answer, tol: 0.001, unit, solution, data, figure });
  /** vier Einträge in gemischter Reihenfolge; Antwort: ihre Nummern in der richtigen Folge */
  const order = (o: { title: Loc; steps: readonly Loc[] }, data: FlowerTask['data']): FlowerTask => {
    let items = mix(r, o.steps);
    if (items.every((x, i) => x === o.steps[i])) items = [...items].reverse();
    const digits = o.steps.map((x) => items.indexOf(x) + 1).join('');
    // Das Beispiel in der Frage darf nie die Lösung sein
    const example = digits === '2143' ? '3142' : '2143';
    const way = (lang: 'de' | 'en') => o.steps.map((x) => x[lang]).join(' → ');
    return numeric(
      L(`${o.title.de}: In welcher Reihenfolge geschieht das? Gib die vier Nummern ein (z.\u00a0B. ${example}).`, `${o.title.en}: in which order does this happen? Enter the four numbers (e.g. ${example}).`),
      Number(digits),
      '',
      L(`${way('de')}. Also ${digits}.`, `${way('en')}. So ${digits}.`),
      data,
      { type: 'liste', items },
    );
  };
  switch (kind) {
    case 'teil': {
      const part = PART_TASKS[(round * 3 + nn) % PART_TASKS.length]!;
      const others = mix(r, PART_TASKS.filter((x) => x !== part)).slice(0, 3);
      return choice(L('Welcher Teil der Blüte ist hervorgehoben?', 'Which part of the flower is highlighted?'), PART_NAME(part), others.map(PART_NAME), PART_WHY(part), { part }, { type: 'teil', part });
    }
    case 'aufgabe': {
      const i = (round + Math.floor(nn / 5)) % JOBS.length;
      const [q, right, wrong] = JOBS[i]!;
      return choice(q, PART_NAME(right), wrong.map(PART_NAME), PART_WHY(right), { item: i });
    }
    case 'wird':
      return ask(BECOMES[round % BECOMES.length]!, { item: round % BECOMES.length });
    case 'vergleich':
      return ask(COMPARE[round % COMPARE.length]!, { item: round % COMPARE.length });
    case 'begriff':
      return ask(TERMS[round % TERMS.length]!, { item: round % TERMS.length });
    case 'ordnen':
      return order(ORDERS[round % ORDERS.length]!, { item: round % ORDERS.length });
    case 'folge':
      return order(FERT_ORDERS[round % FERT_ORDERS.length]!, { item: round % FERT_ORDERS.length });
    case 'reise': {
      const id = TRAVEL_IDS[(round * 5 + nn) % TRAVEL_IDS.length]!;
      const way = TRAVELS[id];
      const wrong = (Object.keys(WAY_NAMES) as TravelWay[]).filter((w) => w !== way).map((w) => WAY_NAMES[w]);
      return choice(L('Wie wird diese Frucht vor allem ausgebreitet?', 'How is this fruit mainly spread?'), WAY_NAMES[way], wrong, L(`${STRINGS.de[`tn_${id}`]}: ${STRINGS.de[`tx_${id}`]}`, `${STRINGS.en[`tn_${id}`]}: ${STRINGS.en[`tx_${id}`]}`), { id }, { type: 'reise', id });
    }
    case 'keim': {
      const k = (round + Math.floor(r() * 4)) % 4;
      const licht = r() < 0.5;
      const cond: Conditions = { wasser: k !== 2, luft: k !== 3, warm: k !== 1, licht };
      const answers = [
        L('Ja, fast alle bis Tag 4.', 'Yes, nearly all by day 4.'),
        L('Ja, aber viel langsamer.', 'Yes, but much more slowly.'),
        L('Nein, es fehlt Wasser.', 'No, water is missing.'),
        L('Nein, Sauerstoff fehlt.', 'No, oxygen is missing.'),
      ];
      const why = [
        L('Wasser, Sauerstoff und Wärme sind da. Licht braucht Kresse nicht.', 'Water, oxygen and warmth are there. Cress does not need light.'),
        L('Bei 5 °C läuft alles viel langsamer ab.', 'At 5 °C everything happens much more slowly.'),
        L('Ohne Wasser quellen die Samen nicht.', 'Without water the seeds do not swell.'),
        L('Unter abgekochtem Wasser mit Öl fehlt Sauerstoff.', 'Under boiled water with oil there is no oxygen.'),
      ];
      return choice(L('Keimen die Kressesamen in dieser Schale?', 'Will the cress seeds in this dish germinate?'), answers[k]!, answers.filter((_, i) => i !== k), why[k]!, { k }, { type: 'schale', cond });
    }
    case 'rate': {
      const all = [20, 25, 40, 50][(round + Math.floor(r() * 4)) % 4]!;
      const share = [0.6, 0.8, 0.9, 0.4, 0.7][(round * 3 + nn) % 5]!;
      // nur ganze Samenzahlen: bei 25 Samen Fünftel
      const n2 = Math.round(all === 25 ? Math.round(share * 5) * 5 : share * all);
      const p = (n2 / all) * 100;
      return numeric(
        L(`Von ${all} Samen sind ${n2} gekeimt. Wie groß ist die Keimrate in Prozent?`, `${n2} of ${all} seeds have germinated. What is the germination rate in percent?`),
        p,
        '%',
        L(`Keimrate = gekeimte : alle = ${n2} : ${all} = ${p} %.`, `Germination rate = germinated : all = ${n2} : ${all} = ${p} %.`),
        { all, n: n2 },
      );
    }
    case 'versuch': {
      const k = (round + Math.floor(r() * 3)) % 3;
      const what = [L('Licht', 'light'), L('Wasser', 'water'), L('Wärme', 'warmth')][k]!;
      const dishes = {
        dunkel: L('feucht, 20 °C, dunkel', 'damp, 20 °C, dark'),
        trocken: L('trocken, 20 °C, hell', 'dry, 20 °C, light'),
        kalt: L('feucht, 5 °C, hell', 'damp, 5 °C, light'),
        zwei: L('trocken, 5 °C, hell', 'dry, 5 °C, light'),
        drei: L('trocken, 20 °C, dunkel', 'dry, 20 °C, dark'),
      };
      const right = [dishes.dunkel, dishes.trocken, dishes.kalt][k]!;
      const others = mix(r, Object.values(dishes).filter((d) => d !== right)).slice(0, 3);
      return choice(
        L(`Du willst prüfen, ob Kresse zum Keimen ${what.de} braucht. Womit vergleichst du die Schale „feucht, 20 °C, hell“?`, `You want to test whether cress needs ${what.en} to germinate. What do you compare the dish “damp, 20 °C, light” with?`),
        right,
        others,
        L(`Nur ${what.de} darf anders sein: ${right.de}.`, `Only ${what.en} may differ: ${right.en}.`),
        { k },
      );
    }
    case 'ploidie': {
      const c = [6, 7, 8, 10, 12][(round + nn) % 5]!;
      const endo = r() < 0.6;
      const res = c * (endo ? endospermPloidy() : zygotePloidy());
      return numeric(
        L(`Bei einer Pflanze hat die Eizelle n = ${c} Chromosomen. Wie viele Chromosomen hat eine Zelle ${endo ? 'des Nährgewebes (3n)' : 'der Zygote (2n)'}?`, `In a plant the egg cell has n = ${c} chromosomes. How many chromosomes does a cell of the ${endo ? 'food tissue (3n)' : 'zygote (2n)'} have?`),
        res,
        '',
        endo ? L(`3 · ${c} = ${res}: eine Spermazelle und zwei Polkerne.`, `3 · ${c} = ${res}: one sperm cell and two polar nuclei.`) : L(`2 · ${c} = ${res}: Eizelle und Spermazelle.`, `2 · ${c} = ${res}: egg cell and sperm cell.`),
        { c, endo: endo ? 1 : 0 },
      );
    }
    case 'pollen': {
      const k = [3, 5, 8, 20, 50, 200][(round + nn) % 6]!;
      const res = (HAZEL_POLLEN / 1_000_000) * k;
      return numeric(
        L(`Ein Haselkätzchen gibt rund 2 Millionen Pollenkörner ab. Wie viele Millionen Körner sind es bei ${k} Kätzchen?`, `A hazel catkin releases about 2 million pollen grains. How many million grains do ${k} catkins release?`),
        res,
        '',
        L(`${k} · 2 Millionen = ${res} Millionen (Richtwert).`, `${k} · 2 million = ${res} million (typical value).`),
        { k },
      );
    }
    case 'deutung':
      return ask(MEANING[round % MEANING.length]!, { item: round % MEANING.length });
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: FlowerTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(%|Mio\.?|Millionen|million)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
