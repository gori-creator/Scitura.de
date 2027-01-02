/** Übungsaufgaben „Insekten“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { ANIMALS, CASTES, D_AIR, diffusionTime, EYE, GROW, growDays, JOBS, ORDER_OF, TONGUES, type Animal, type Caste, type Job, type Order } from './model';
import { ANIMAL_NAMES, CASTE_NAMES, JOB_NAMES, ORDER_NAMES } from './names';

export type TaskKind = 'koerper' | 'fremder' | 'ordnung' | 'verwandlung' | 'beine' | 'aufgabe' | 'aussage' | 'mund' | 'vergleich' | 'weg' | 'entwicklung' | 'begruenden' | 'auge' | 'ruessel';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['koerper', 'ordnung', 'fremder', 'verwandlung', 'beine', 'aufgabe', 'aussage'],
  erhoeht: ['mund', 'begruenden', 'weg', 'vergleich', 'entwicklung', 'ruessel', 'auge'],
};
export type Pic = Animal | 'tagpfauenauge-puppe' | 'tagpfauenauge-raupe' | 'heuschrecke-larve' | 'bienenkoenigin';
export type TaskFigure = { pics: readonly Pic[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: Pic;
}
const BODY: readonly Pair[] = [
  { pic: 'honigbiene', q: L('An welchem Körperabschnitt sitzen die Beine eines Insekts?', 'To which section of the body are an insect’s legs attached?'), right: L('an der Brust', 'to the thorax'), wrong: [L('am Hinterleib', 'to the abdomen'), L('am Kopf', 'to the head'), L('an Brust und Hinterleib', 'to thorax and abdomen')], why: L('Alle sechs Beine und alle Flügel sitzen an der Brust.', 'All six legs and all wings are attached to the thorax.') },
  { pic: 'hummel', q: L('In welche Abschnitte ist der Körper eines Insekts gegliedert?', 'Into which sections is an insect’s body divided?'), right: L('Kopf, Brust, Hinterleib', 'head, thorax, abdomen'), wrong: [L('Kopf, Hals, Rumpf', 'head, neck, trunk'), L('Kopfbrust und Hinterleib', 'cephalothorax and abdomen'), L('Kopf, Rumpf, Schwanz', 'head, trunk, tail')], why: L('Kopfbrust und Hinterleib sind typisch für Spinnen.', 'Cephalothorax and abdomen are typical of spiders.') },
  { pic: 'maikaefer', q: L('Was stützt den Körper eines Insekts?', 'What supports an insect’s body?'), right: L('eine feste Hülle außen', 'a firm shell on the outside'), wrong: [L('Knochen im Inneren', 'bones inside'), L('eine Wirbelsäule', 'a backbone'), L('Luft in den Flügeln', 'air in the wings')], why: L('Insekten haben ein Außenskelett aus Chitin. Knochen haben sie nicht.', 'Insects have an exoskeleton made of chitin. They have no bones.') },
  { pic: 'ameise', q: L('Wozu dienen die Fühler?', 'What are the antennae for?'), right: L('zum Riechen und Tasten', 'for smelling and touching'), wrong: [L('zum Atmen', 'for breathing'), L('zum Kauen', 'for chewing'), L('zum Sehen', 'for seeing')], why: L('Auf den Fühlern sitzen viele Sinneshaare.', 'Many sensory hairs sit on the antennae.') },
];
const CHANGE: readonly Pair[] = [
  { pic: 'tagpfauenauge', q: L('Welche Reihenfolge ist bei einem Schmetterling richtig?', 'Which order is correct for a butterfly?'), right: L('Ei, Raupe, Puppe, Falter', 'egg, caterpillar, pupa, butterfly'), wrong: [L('Ei, Puppe, Raupe, Falter', 'egg, pupa, caterpillar, butterfly'), L('Raupe, Ei, Puppe, Falter', 'caterpillar, egg, pupa, butterfly'), L('Ei, Raupe, Falter, Puppe', 'egg, caterpillar, butterfly, pupa')], why: L('In der Puppe wird die Raupe zum Falter umgebaut.', 'Inside the pupa the caterpillar is rebuilt into a butterfly.') },
  { pic: 'heuschrecke-larve', q: L('Welche Stufe fehlt in der Entwicklung der Heuschrecke?', 'Which stage is missing in a grasshopper’s development?'), right: L('die Puppe', 'the pupa'), wrong: [L('das Ei', 'the egg'), L('die Larve', 'the nymph (larva)'), L('das erwachsene Tier', 'the adult')], why: L('Die Larve ähnelt dem erwachsenen Tier. Diese Verwandlung heißt unvollständig.', 'The nymph resembles the adult. This metamorphosis is called incomplete.') },
  { pic: 'tagpfauenauge-raupe', q: L('Warum häutet sich eine Raupe mehrmals?', 'Why does a caterpillar moult several times?'), right: L('Ihre feste Haut wächst nicht mit.', 'Its firm skin does not grow with it.'), wrong: [L('Sie wird so unsichtbar.', 'It becomes invisible.'), L('Sie atmet dann besser mit Lungen.', 'It then breathes better with lungs.'), L('Sie wirft so ihre Flügel ab.', 'It sheds its wings that way.')], why: L('Unter der alten Hülle liegt schon eine neue, größere.', 'A new, larger covering already lies beneath the old one.') },
  { pic: 'tagpfauenauge-puppe', q: L('Was geschieht in der Puppe?', 'What happens inside the pupa?'), right: L('Der Körper wird umgebaut.', 'The body is rebuilt.'), wrong: [L('Das Tier frisst einen Vorrat.', 'The animal eats a store of food.'), L('Das Tier legt Eier.', 'The animal lays eggs.'), L('Nichts, es schläft nur.', 'Nothing, it just sleeps.')], why: L('Die Puppe ruht nur äußerlich. Innen entstehen Flügel, Rüssel und lange Beine.', 'The pupa only rests on the outside. Inside, wings, proboscis and long legs form.') },
];
const TRUE = [
  L('Alle Insekten haben sechs Beine.', 'All insects have six legs.'),
  L('Insekten atmen mit Röhren, die Luft direkt zu den Zellen bringen.', 'Insects breathe with tubes that carry air directly to the cells.'),
  L('Ein Schmetterling wächst nicht mehr.', 'A butterfly no longer grows.'),
  L('Fliegen haben nur zwei Flügel.', 'Flies have only two wings.'),
] as const;
const FALSE = [
  L('Spinnen sind Insekten.', 'Spiders are insects.'),
  L('Alle Insekten haben vier Flügel.', 'All insects have four wings.'),
  L('Insekten haben Knochen in den Beinen.', 'Insects have bones in their legs.'),
  L('Kleine Fliegen sind junge Fliegen.', 'Small flies are young flies.'),
  L('Das Blut der Insekten bringt den meisten Sauerstoff zu den Zellen.', 'Insect blood carries most of the oxygen to the cells.'),
  L('Die Bienenkönigin befiehlt, was jede Biene tun soll.', 'The queen bee orders what each bee has to do.'),
] as const;
const MOUTHS: readonly Pair[] = [
  { pic: 'heuschrecke', q: L('Welche Nahrung passt zu kräftigen Oberkiefern, die sich seitwärts bewegen?', 'Which food suits strong mandibles that move sideways?'), right: L('Blätter', 'leaves'), wrong: [L('Nektar in tiefen Blüten', 'nectar in deep flowers'), L('Blut unter der Haut', 'blood under the skin'), L('gelöster Zucker', 'dissolved sugar')], why: L('Kauende Mundwerkzeuge schneiden und zerkleinern feste Nahrung.', 'Chewing mouthparts cut and crush solid food.') },
  { pic: 'stubenfliege', q: L('Wie frisst eine Stubenfliege ein Zuckerkorn?', 'How does a housefly eat a grain of sugar?'), right: L('Sie löst es mit Speichel und tupft es auf.', 'It dissolves it with saliva and sponges it up.'), wrong: [L('Sie zerbeißt es mit den Kiefern.', 'It crushes it with its jaws.'), L('Sie sticht es an.', 'It pierces it.'), L('Sie schluckt es ganz.', 'It swallows it whole.')], why: L('Die Stubenfliege hat ein Tupfkissen und keine Kiefer zum Kauen.', 'The housefly has a sponging pad and no jaws for chewing.') },
  { pic: 'stechmuecke', q: L('Warum stechen nur weibliche Stechmücken?', 'Why do only female mosquitoes bite?'), right: L('Sie brauchen Stoffe aus dem Blut für ihre Eier.', 'They need substances from blood for their eggs.'), wrong: [L('Männchen leben nur als Larven.', 'Males live only as larvae.'), L('Nur Weibchen haben einen Kopf mit Mund.', 'Only females have a head with a mouth.'), L('Sie brauchen Blut zum Atmen.', 'They need blood for breathing.')], why: L('Männchen ernähren sich von Nektar. Auch Weibchen trinken Nektar, um Energie zu bekommen.', 'Males feed on nectar. Females also drink nectar for energy.') },
  { pic: 'tagpfauenauge', q: L('Wo ist der Rüssel eines Schmetterlings, wenn er nicht trinkt?', 'Where is a butterfly’s proboscis when it is not drinking?'), right: L('aufgerollt unter dem Kopf', 'coiled under the head'), wrong: [L('im Hinterleib', 'in the abdomen'), L('zwischen den Flügeln', 'between the wings'), L('er fällt ab und wächst nach', 'it falls off and grows again')], why: L('Zum Trinken rollt der Falter ihn aus.', 'The butterfly unrolls it to drink.') },
];
const REASON: readonly Pair[] = [
  { pic: 'libelle', q: L('Warum gibt es keine Insekten, die so groß sind wie ein Hund?', 'Why are there no insects as large as a dog?'), right: L('Sauerstoff wandert in langen Röhren zu langsam.', 'Oxygen travels too slowly in long tubes.'), wrong: [L('Große Insekten würden zu viel sehen.', 'Large insects would see too much.'), L('Ihre sechs Beine wären zu schnell.', 'Their six legs would be too fast.'), L('Sie könnten keine Eier legen.', 'They could not lay eggs.')], why: L('Der doppelte Weg dauert viermal so lang. Auch die schwere Außenhülle begrenzt die Größe.', 'Twice the distance takes four times as long. The heavy outer shell limits size too.') },
  { pic: 'honigbiene', q: L('Insekten haben ein offenes Blutsystem. Warum reicht das auch beim Fliegen?', 'Insects have an open circulation. Why is that enough even for flying?'), right: L('Sauerstoff kommt über Tracheen, nicht über das Blut.', 'Oxygen comes through tracheae, not through the blood.'), wrong: [L('Fliegen kostet keine Energie.', 'Flying costs no energy.'), L('Insekten brauchen keinen Sauerstoff.', 'Insects need no oxygen.'), L('Ihre Flügel haben eigene Lungen.', 'Their wings have lungs of their own.')], why: L('Flugmuskeln brauchen sehr viel Sauerstoff. Die Röhren reichen bis an die Muskelzellen.', 'Flight muscles need a great deal of oxygen. The tubes reach right up to the muscle cells.') },
  { pic: 'tagpfauenauge', q: L('Raupe und Falter fressen Verschiedenes. Welche Folge hat das?', 'Caterpillar and butterfly eat different things. What follows from this?'), right: L('Sie nehmen sich gegenseitig keine Nahrung weg.', 'They do not take food away from each other.'), wrong: [L('Der Falter frisst die Raupe.', 'The butterfly eats the caterpillar.'), L('Der Falter wächst schneller als die Raupe.', 'The butterfly grows faster than the caterpillar.'), L('Die Raupe braucht keine Nahrung.', 'The caterpillar needs no food.')], why: L('Die Raupe frisst Brennnesseln, der Falter trinkt Nektar.', 'The caterpillar eats nettles, the butterfly drinks nectar.') },
  { pic: 'wespe', q: L('Schwebfliegen sind gelb-schwarz wie Wespen, können aber nicht stechen. Was erkennt man daran?', 'Hoverflies are yellow and black like wasps but cannot sting. What does this show?'), right: L('Fressfeinde meiden sie oft, weil sie wie Wespen aussehen.', 'Predators often avoid them because they look like wasps.'), wrong: [L('Schwebfliegen sind junge Wespen.', 'Hoverflies are young wasps.'), L('Schwebfliegen wollen Wespen sein.', 'Hoverflies want to be wasps.'), L('Die Farbe entsteht durch die Nahrung der Wespen.', 'The colour comes from the food of the wasps.')], why: L('Auffällig gefärbte Tiere wurden seltener gefressen und hatten mehr Nachkommen.', 'Conspicuously coloured animals were eaten less often and had more offspring.') },
];
const COMPARE: readonly Pair[] = [
  { pic: 'spinne', q: L('Welcher Unterschied zwischen Insekten und Spinnen ist richtig?', 'Which difference between insects and spiders is correct?'), right: L('Insekten haben sechs Beine, Spinnen acht.', 'Insects have six legs, spiders eight.'), wrong: [L('Insekten haben Knochen, Spinnen nicht.', 'Insects have bones, spiders do not.'), L('Insekten haben acht Beine, Spinnen sechs.', 'Insects have eight legs, spiders six.'), L('Spinnen haben Fühler, Insekten nicht.', 'Spiders have antennae, insects do not.')], why: L('Spinnen haben außerdem keine Fühler und keine Flügel.', 'Spiders also have no antennae and no wings.') },
  { pic: 'honigbiene', q: L('Wo liegt der große Nervenstrang bei Insekten, wo beim Menschen?', 'Where is the main nerve cord in insects, and where in humans?'), right: L('beim Insekt am Bauch, beim Menschen am Rücken', 'on the belly side in insects, along the back in humans'), wrong: [L('beim Insekt am Rücken, beim Menschen am Bauch', 'along the back in insects, on the belly side in humans'), L('bei beiden am Rücken', 'along the back in both'), L('Insekten haben keine Nerven', 'insects have no nerves')], why: L('Das Herz der Insekten liegt dafür am Rücken.', 'In return, the insect heart lies along the back.') },
  { pic: 'heuschrecke', q: L('Worin unterscheidet sich das Herz der Insekten von unserem?', 'How does an insect’s heart differ from ours?'), right: L('Es ist ein Schlauch am Rücken.', 'It is a tube along the back.'), wrong: [L('Es hat vier Kammern.', 'It has four chambers.'), L('Es pumpt Luft.', 'It pumps air.'), L('Es liegt im Kopf.', 'It lies in the head.')], why: L('Es pumpt das Blut nach vorn. Von dort fließt es frei zwischen den Organen zurück.', 'It pumps the blood forwards. From there it flows freely back between the organs.') },
];
const DO: Record<Job, BiText> = {
  putzen: L('Sie säubert leere Zellen.', 'It cleans empty cells.'),
  fuettern: L('Sie füttert Larven.', 'It feeds larvae.'),
  bauen: L('Sie baut Waben aus Wachs.', 'It builds comb from wax.'),
  wachen: L('Sie bewacht den Eingang.', 'It guards the entrance.'),
  sammeln: L('Sie sammelt Nektar und Pollen.', 'It collects nectar and pollen.'),
};

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pics: [p.pic] } : undefined);
  };
  switch (kind) {
    case 'koerper':
      return ask(BODY);
    case 'verwandlung':
      return ask(CHANGE);
    case 'mund':
      return ask(MOUTHS);
    case 'begruenden':
      return ask(REASON);
    case 'vergleich':
      return ask(COMPARE);
    case 'ordnung': {
      const list = ANIMALS.filter((a) => a !== 'spinne');
      const a = list[(round * 4 + 1) % list.length]!;
      const o = ORDER_OF[a];
      const rest = mix(r, (['h', 'k', 's', 'z', 'g', 'l'] as Order[]).filter((x) => x !== o)).slice(0, 3);
      return choice(L(`${ANIMAL_NAMES[a].de}: Zu welcher Gruppe der Insekten gehört dieses Tier?`, `${ANIMAL_NAMES[a].en}: which group of insects does this animal belong to?`), ORDER_NAMES[o], rest.map((x) => ORDER_NAMES[x]), L('Die Flügel verraten die Ordnung: Zahl, Härte und Schuppen.', 'The wings reveal the order: their number, hardness and scales.'), { a }, { pics: [a] });
    }
    case 'fremder': {
      // drei einer Ordnung, eines gehört nicht dazu
      const sets: readonly (readonly [Animal, Animal, Animal, Animal])[] = [
        ['spinne', 'marienkaefer', 'libelle', 'ameise'],
        ['stubenfliege', 'honigbiene', 'hummel', 'wespe'],
        ['maikaefer', 'ameise', 'wespe', 'honigbiene'],
        ['libelle', 'hummel', 'ameise', 'wespe'],
      ];
      const i = round % sets.length;
      const s = sets[i]!;
      const all = mix(r, s);
      const no = ANIMAL_NAMES[s[0]];
      return choice(i === 0 ? L('Welches Tier ist kein Insekt?', 'Which animal is not an insect?') : L('Welches Tier gehört in eine andere Ordnung als die übrigen?', 'Which animal belongs to a different order from the others?'), no, s.slice(1).map((x) => ANIMAL_NAMES[x]), i === 0 ? L('Die Spinne hat acht Beine und keine Fühler.', 'The spider has eight legs and no antennae.') : L(`Die übrigen sind Hautflügler: vier durchsichtige Flügel und eine schmale Taille. ${no.de}: ${ORDER_NAMES[ORDER_OF[s[0]]].de}.`, `The others belong to the bees, wasps and ants: four clear wings and a narrow waist. ${no.en}: ${ORDER_NAMES[ORDER_OF[s[0]]].en.toLowerCase()}.`), { odd: s[0] }, { pics: all });
    }
    case 'beine': {
      const a = pick(r, [3, 4, 5, 6, 7, 8]);
      const b = pick(r, [1, 2, 3]);
      return numeric(L(`Auf einer Wiese sitzen ${a} Grashüpfer und ${b === 1 ? 'eine Spinne' : `${b} Spinnen`}. Wie viele Beine sind das zusammen?`, `${a} grasshoppers and ${b === 1 ? 'one spider' : `${b} spiders`} sit in a meadow. How many legs is that in total?`), a * 6 + b * 8, 0.01, '', L(`${a} · 6 + ${b} · 8 = ${a * 6 + b * 8}. Insekten haben sechs Beine, Spinnen acht.`, `${a} × 6 + ${b} × 8 = ${a * 6 + b * 8}. Insects have six legs, spiders eight.`), { a, b }, { pics: ['heuschrecke', 'spinne'] });
    }
    case 'aufgabe': {
      const j = JOBS[(round * 2 + 1) % JOBS.length]!;
      const age = pick(r, j.k === 'sammeln' ? [26, 28, 30, 35] : j.k === 'putzen' ? [1, 2] : j.k === 'wachen' ? [19, 20] : [j.from + 1, j.from + 2, j.from + 3]);
      return choice(L(`Eine Arbeiterin der Honigbiene ist ${age} ${age === 1 ? 'Tag' : 'Tage'} alt. Was tut sie im Sommer meist?`, `A worker honeybee is ${age} ${age === 1 ? 'day' : 'days'} old. What does it usually do in summer?`), DO[j.k], mix(r, JOBS.filter((x) => x.k !== j.k)).slice(0, 3).map((x) => DO[x.k]), L(`Tag ${j.from} bis ${j.to}: ${JOB_NAMES[j.k].de}. Das sind Richtwerte, das Volk passt die Arbeit dem Bedarf an.`, `Day ${j.from} to ${j.to}: ${JOB_NAMES[j.k].en.toLowerCase()}. These are approximate values, the colony adjusts the work to what is needed.`), { age }, { pics: ['honigbiene'] });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'weg': {
      const x = pick(r, [2, 3, 4, 5]);
      const k = pick(r, [2, 3, 4]);
      const t = diffusionTime(x, D_AIR);
      const [a, b] = [num(t, 'de', 3), num(t, 'en', 3)];
      return numeric(L(`Sauerstoff braucht für ${x} mm in einer Trachee im Mittel ${a} s. Wie lange braucht er für ${x * k} mm? Die Zeit wächst mit dem Quadrat des Wegs.`, `Oxygen takes ${b} s on average for ${x} mm in a trachea. How long does it take for ${x * k} mm? The time grows with the square of the distance.`), t * k * k, 0.015, 's', L(`Der Weg ist ${k}-mal so lang, die Zeit ${k * k}-mal so lang: ${a} s · ${k * k} = ${num(t * k * k, 'de', 3)} s`, `The distance is ${k} times as long, the time ${k * k} times as long: ${b} s × ${k * k} = ${num(t * k * k, 'en', 3)} s`), { x, k }, { pics: ['libelle'] });
    }
    case 'entwicklung': {
      const c: Caste = CASTES[round % 3]!;
      const g = GROW[c];
      const lay = pick(r, [2, 3, 5, 6]);
      return numeric(L(`${CASTE_NAMES[c].de}: ${g[0]} Tage Ei, ${g[1]} Tage Larve, ${g[2]} Tage Puppe. Das Ei wird am ${lay}. Mai gelegt. An welchem Tag im Mai schlüpft die Biene?`, `${CASTE_NAMES[c].en}: ${g[0]} days egg, ${g[1]} days larva, ${g[2]} days pupa. The egg is laid on ${lay} May. On which day in May does the bee hatch?`), lay + growDays(c), 0.01, '', L(`${g[0]} + ${g[1]} + ${g[2]} = ${growDays(c)} Tage, ${lay} + ${growDays(c)} = ${lay + growDays(c)}`, `${g[0]} + ${g[1]} + ${g[2]} = ${growDays(c)} days, ${lay} + ${growDays(c)} = ${lay + growDays(c)}`), { lay }, c === 'drohn' ? undefined : { pics: [c === 'koenigin' ? 'bienenkoenigin' : 'honigbiene'] });
    }
    case 'ruessel': {
      const d = [8, 12, 5, 1][round % 4]!;
      const ok = TONGUES.filter((t) => t.mm >= d).map((t) => t.k);
      const name = (ks: readonly (typeof TONGUES)[number]['k'][], l: 'de' | 'en') => ks.map((k) => ANIMAL_NAMES[k][l]).join(', ');
      const set = (n: number) => {
        const ks = TONGUES.slice(TONGUES.length - n).map((t) => t.k);
        return L(name(ks, 'de'), name(ks, 'en'));
      };
      const wrong = [1, 2, 3, 4].filter((n) => n !== ok.length).map(set);
      const de = TONGUES.map((t) => `${ANIMAL_NAMES[t.k].de} ${num(t.mm, 'de')} mm`).join(', ');
      const en = TONGUES.map((t) => `${ANIMAL_NAMES[t.k].en} ${num(t.mm, 'en')} mm`).join(', ');
      return choice(L(`Der Nektar liegt ${d} mm tief. Rüssel: ${de}. Wer kommt heran?`, `The nectar is ${d} mm deep. Proboscis lengths: ${en}. Who can reach it?`), set(ok.length), wrong, L(`Der Rüssel muss mindestens ${d} mm lang sein.`, `The proboscis must be at least ${d} mm long.`), { d }, { pics: TONGUES.map((t) => t.k) });
    }
    case 'auge': {
      const k = (['honigbiene', 'libelle', 'stubenfliege'] as const)[round % 3]!;
      const a = EYE[k].angle;
      const n = pick(r, [8, 10, 12, 20]);
      const w = a * n;
      return numeric(L(`${ANIMAL_NAMES[k].de}: Zwischen zwei Facetten liegen ${num(a, 'de')}°. Eine Blüte erscheint unter einem Winkel von ${num(w, 'de')}°. Wie viele Bildpunkte liegen quer über der Blüte?`, `${ANIMAL_NAMES[k].en}: neighbouring facets are ${num(a, 'en')}° apart. A flower appears at an angle of ${num(w, 'en')}°. How many picture points lie across the flower?`), n, 0.01, '', L(`${num(w, 'de')}° : ${num(a, 'de')}° = ${n}`, `${num(w, 'en')}° ÷ ${num(a, 'en')}° = ${n}`), { a, n }, { pics: [k] });
    }
  }
});
