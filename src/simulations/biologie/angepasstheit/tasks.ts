/** Übungsaufgaben „Angepasstheit“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { heatLoss, LAMBDA, ratio, STRATEGY, WINTER, type Strategy } from './model';
import { ANIMAL, STRATEGIES } from './names';

export type TaskKind = 'weg' | 'schlaf' | 'daemmung' | 'gewicht' | 'wueste' | 'wasser' | 'aussage' | 'quotient' | 'bergmann' | 'entstehung' | 'verlust' | 'speicher' | 'puls' | 'vergleich';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['weg', 'schlaf', 'daemmung', 'gewicht', 'wueste', 'wasser', 'aussage'],
  erhoeht: ['quotient', 'bergmann', 'entstehung', 'verlust', 'speicher', 'puls', 'vergleich'],
};
export type Pic = 'igel' | 'zauneidechse' | 'reh' | 'storch' | 'walnuss' | 'pinguin' | 'delfin' | 'wueste' | 'eichhoernchen' | 'dromedar';
export type TaskFigure = { pics: readonly Pic[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: Pic;
}
const SLEEP: readonly Pair[] = [
  { pic: 'igel', q: L('Was passiert beim Igel im Winterschlaf?', 'What happens to a hedgehog in hibernation?'), right: L('Herzschlag und Atmung werden sehr langsam.', 'Heartbeat and breathing become very slow.'), wrong: [L('Das Herz schlägt schneller, um zu wärmen.', 'The heart beats faster to keep warm.'), L('Herz und Atmung hören ganz auf.', 'Heart and breathing stop completely.'), L('Die Körpertemperatur steigt auf 40 °C.', 'The body temperature rises to 40 °C.')], why: L('Auch die Körpertemperatur sinkt. So braucht der Körper wenig Energie.', 'The body temperature drops too. So the body needs little energy.') },
  { pic: 'igel', q: L('Wovon lebt der Igel im Winterschlaf?', 'What does the hedgehog live on during hibernation?'), right: L('von seinem Körperfett', 'on its body fat'), wrong: [L('von gesammelten Nüssen', 'on nuts it has collected'), L('von Schnee', 'on snow'), L('von Blättern in seinem Nest', 'on leaves in its nest')], why: L('Er hat sich das Fett im Herbst angefressen.', 'It put on the fat in autumn.') },
  { pic: 'eichhoernchen', q: L('Warum legen Eichhörnchen Vorräte an, Igel aber nicht?', 'Why do squirrels store food but hedgehogs do not?'), right: L('Eichhörnchen wachen im Winter oft auf und fressen.', 'Squirrels often wake up in winter and eat.'), wrong: [L('Eichhörnchen sind wechselwarm.', 'Squirrels are cold-blooded.'), L('Igel ziehen in den Süden.', 'Hedgehogs migrate south.'), L('Eichhörnchen haben kein Fell.', 'Squirrels have no fur.')], why: L('Eichhörnchen halten Winterruhe. Ihre Körpertemperatur sinkt kaum.', 'Squirrels have a winter rest. Their body temperature hardly drops.') },
];
const WARM: readonly Pair[] = [
  { pic: 'reh', q: L('Warum hält ein dichtes Winterfell warm?', 'Why does a dense winter coat keep an animal warm?'), right: L('Zwischen den Haaren ist Luft, und die leitet Wärme schlecht.', 'There is air between the hairs, and air conducts heat badly.'), wrong: [L('Die Haare erzeugen Wärme.', 'The hairs produce heat.'), L('Die Haare leiten Wärme besonders gut.', 'The hairs conduct heat especially well.'), L('Kälte kann nicht durch Haare fließen.', 'Cold cannot flow through hair.')], why: L('Wärme entsteht im Körper. Das Fell bremst nur, wie schnell sie verloren geht.', 'Heat is produced in the body. The fur only slows down how fast it is lost.') },
  { pic: 'pinguin', q: L('Warum schadet es einem Vogel, wenn Öl seine Federn verklebt?', 'Why does it harm a bird if oil sticks its feathers together?'), right: L('Die Luft zwischen den Federn geht verloren, und der Vogel kühlt aus.', 'The air between the feathers is lost and the bird cools down.'), wrong: [L('Die Federn wachsen dann zu schnell.', 'The feathers then grow too fast.'), L('Öl macht die Federn zu warm.', 'Oil makes the feathers too warm.'), L('Vögel atmen durch die Federn.', 'Birds breathe through their feathers.')], why: L('Die eingeschlossene Luft dämmt. Wasser auf der Haut leitet Wärme viel besser.', 'The trapped air insulates. Water on the skin conducts heat much better.') },
];
const DESERT: readonly Pair[] = [
  { pic: 'dromedar', q: L('Was speichert der Höcker eines Dromedars?', 'What does a dromedary’s hump store?'), right: L('Fett', 'fat'), wrong: [L('Wasser', 'water'), L('Luft', 'air'), L('Blut', 'blood')], why: L('Der Höcker ist ein Energiespeicher. Dass er Wasser enthält, ist ein verbreiteter Irrtum.', 'The hump is an energy store. That it contains water is a common mistake.') },
  { pic: 'wueste', q: L('Viele kleine Wüstentiere sind nur nachts unterwegs. Welcher Vorteil ist das?', 'Many small desert animals are only out at night. What advantage is that?'), right: L('Nachts ist es kühler, sie verlieren weniger Wasser.', 'It is cooler at night, they lose less water.'), wrong: [L('Nachts regnet es in der Wüste immer.', 'It always rains in the desert at night.'), L('Nachts ist der Sand am heißesten.', 'The sand is hottest at night.'), L('Nachts brauchen Tiere keinen Sauerstoff.', 'Animals need no oxygen at night.')], why: L('Am Tag sitzen sie in Höhlen, in denen es kühler und feuchter ist.', 'During the day they sit in burrows, where it is cooler and moister.') },
  { pic: 'dromedar', q: L('Was spart einem Dromedar am Tag Wasser?', 'What saves a dromedary water during the day?'), right: L('Sein Körper darf wärmer werden, es schwitzt weniger.', 'Its body may become warmer, it sweats less.'), wrong: [L('Es hört auf zu atmen.', 'It stops breathing.'), L('Es kühlt seinen Körper auf 20 °C.', 'It cools its body to 20 °C.'), L('Es schwitzt besonders viel.', 'It sweats especially much.')], why: L('Die Wärme gibt es nachts an die kühle Luft ab.', 'At night it gives the heat off to the cool air.') },
];
const WATER: readonly Pair[] = [
  { pic: 'delfin', q: L('Warum haben Delfine eine dicke Fettschicht statt eines Fells?', 'Why do dolphins have a thick layer of fat instead of fur?'), right: L('Fett dämmt auch im Wasser.', 'Fat insulates in water too.'), wrong: [L('Fett leitet Wärme besser als Wasser.', 'Fat conducts heat better than water.'), L('Fett macht sie schwerer, damit sie sinken.', 'Fat makes them heavier so that they sink.'), L('Fett nimmt Sauerstoff aus dem Wasser auf.', 'Fat takes up oxygen from the water.')], why: L('Ein Fell kann im Wasser seine Luft verlieren, dann dämmt es kaum noch.', 'Fur can lose its air in water, then it hardly insulates.') },
  { pic: 'pinguin', q: L('Pinguine, Delfine und viele Fische haben eine ähnliche Körperform. Welcher Vorteil ist das?', 'Penguins, dolphins and many fish have a similar body shape. What advantage is that?'), right: L('Die Stromlinienform verringert den Wasserwiderstand.', 'The streamlined shape reduces drag in the water.'), wrong: [L('Die Form wärmt das Wasser.', 'The shape warms the water.'), L('Die Form macht sie unsichtbar.', 'The shape makes them invisible.'), L('Mit der Form können sie unter Wasser atmen.', 'The shape lets them breathe under water.')], why: L('Die Arten sind nicht nah verwandt. Die Form ist mehrmals unabhängig entstanden.', 'The species are not closely related. The shape evolved several times independently.') },
];
const TRUE = [
  L('Viele Zugvögel ziehen fort, weil sie im Winter zu wenig Nahrung finden.', 'Many migratory birds leave because they find too little food in winter.'),
  L('Wechselwarme Tiere werden bei Kälte starr.', 'Cold-blooded animals become rigid in the cold.'),
  L('Igel wachen im Winterschlaf ab und zu kurz auf.', 'Hedgehogs wake up briefly now and then during hibernation.'),
] as const;
const FALSE = [
  L('Alle Säugetiere halten Winterschlaf.', 'All mammals hibernate.'),
  L('Ein Fell erzeugt Wärme.', 'Fur produces heat.'),
  L('Dromedare speichern Wasser im Höcker.', 'Dromedaries store water in their hump.'),
  L('Eidechsen heizen ihren Körper im Winter.', 'Lizards heat their bodies in winter.'),
  L('Im Winterschlaf steht das Herz still.', 'The heart stands still during hibernation.'),
] as const;
const BERGMANN: readonly Pair[] = [
  { pic: 'pinguin', q: L('Warum verliert ein großes Tier im Verhältnis weniger Wärme als ein kleines?', 'Why does a large animal lose less heat in proportion than a small one?'), right: L('Es hat je Kilogramm weniger Oberfläche.', 'It has less surface per kilogram.'), wrong: [L('Es hat insgesamt weniger Oberfläche.', 'It has less surface in total.'), L('Es hat eine niedrigere Körpertemperatur.', 'It has a lower body temperature.'), L('Es bewegt sich nie.', 'It never moves.')], why: L('Die Oberfläche wächst mit dem Quadrat der Länge, das Volumen mit der dritten Potenz.', 'The surface grows with the square of the length, the volume with the cube.') },
  { pic: 'pinguin', q: L('Ein Galápagos-Pinguin wiegt etwa 2 kg, ein Kaiserpinguin etwa 40 kg. Was folgt daraus?', 'A Galápagos penguin weighs about 2 kg, an emperor penguin about 40 kg. What follows?'), right: L('Das passt zur Bergmannschen Regel, beweist sie aber nicht.', 'It fits Bergmann’s rule but does not prove it.'), wrong: [L('Alle Tiere am Äquator sind klein.', 'All animals at the equator are small.'), L('Kälte lässt jedes einzelne Tier wachsen.', 'Cold makes every single animal grow.'), L('Große Tiere können nur am Südpol leben.', 'Large animals can only live at the South Pole.')], why: L('Die Regel beschreibt eine Tendenz bei verwandten gleichwarmen Tieren. Elefanten zum Beispiel leben in warmen Gebieten.', 'The rule describes a tendency in related warm-blooded animals. Elephants, for example, live in warm regions.') },
];
const ORIGIN: readonly Pair[] = [
  { pic: 'reh', q: L('Welche Erklärung für dichtes Winterfell ist biologisch richtig?', 'Which explanation for a dense winter coat is biologically correct?'), right: L('Tiere mit dichterem Fell überlebten häufiger und hatten mehr Nachkommen.', 'Animals with denser fur survived more often and had more offspring.'), wrong: [L('Die Tiere wollten nicht mehr frieren.', 'The animals no longer wanted to be cold.'), L('Die Natur gab ihnen das Fell als Schutz.', 'Nature gave them the fur as protection.'), L('Wer oft fror, vererbte dichteres Fell.', 'Those who were often cold passed on denser fur.')], why: L('Angepasstheit entsteht über viele Generationen durch Selektion, nicht durch Absicht oder Übung.', 'Adaptation arises over many generations through selection, not through intention or practice.') },
  { q: L('Ein Hund bekommt im Herbst ein dichteres Fell. Ist das Evolution?', 'A dog gets a denser coat in autumn. Is that evolution?'), right: L('Nein, es ist eine Anpassung eines einzelnen Tieres im Jahreslauf.', 'No, it is an adjustment of a single animal during the year.'), wrong: [L('Ja, weil sich das Tier verändert.', 'Yes, because the animal changes.'), L('Ja, weil es danach vererbt wird.', 'Yes, because it is passed on afterwards.'), L('Nein, denn Hunde verändern sich nie.', 'No, because dogs never change.')], why: L('Evolution betrifft Gruppen über Generationen. Die Fähigkeit zum Fellwechsel selbst ist in der Evolution entstanden.', 'Evolution concerns groups over generations. The ability to change the coat itself arose in evolution.') },
  { pic: 'delfin', q: L('Delfine haben Vorfahren, die an Land lebten. Wie wurden aus Beinen Flossen?', 'Dolphins have ancestors that lived on land. How did legs become flippers?'), right: L('Über viele Generationen hatten Tiere mit flacheren Gliedmaßen Vorteile.', 'Over many generations animals with flatter limbs had advantages.'), wrong: [L('Die Tiere übten das Schwimmen und vererbten es.', 'The animals practised swimming and passed it on.'), L('Die Beine fielen im Wasser ab.', 'The legs fell off in the water.'), L('Die Vorfahren kreuzten sich mit Fischen.', 'The ancestors interbred with fish.')], why: L('Im Flipper stecken noch immer Arm- und Fingerknochen.', 'The flipper still contains arm and finger bones.') },
];
const COMPARE: readonly Pair[] = [
  { pic: 'zauneidechse', q: L('Worin unterscheiden sich Winterschlaf und Kältestarre?', 'How do hibernation and cold torpor differ?'), right: L('Der Winterschläfer kann sich selbst wieder aufheizen.', 'The hibernator can warm itself up again.'), wrong: [L('Nur in der Kältestarre sinkt die Körpertemperatur.', 'The body temperature drops only in cold torpor.'), L('Nur wechselwarme Tiere halten Winterschlaf.', 'Only cold-blooded animals hibernate.'), L('In der Kältestarre frisst das Tier Vorräte.', 'In cold torpor the animal eats stored food.')], why: L('Der Igel bleibt ein gleichwarmes Tier und regelt seine niedrige Temperatur. Die Eidechse folgt der Umgebung.', 'The hedgehog remains a warm-blooded animal and controls its low temperature. The lizard follows its surroundings.') },
  { pic: 'igel', q: L('Warum schadet es einem Igel, wenn er im Winter oft geweckt wird?', 'Why does it harm a hedgehog to be woken often in winter?'), right: L('Jedes Aufheizen kostet viel von seinem Fettvorrat.', 'Each warming-up costs much of its fat reserve.'), wrong: [L('Er vergisst, wo seine Nüsse liegen.', 'It forgets where its nuts are.'), L('Er wird dadurch wechselwarm.', 'It becomes cold-blooded.'), L('Seine Stacheln fallen aus.', 'Its spines fall out.')], why: L('Reicht das Fett nicht bis zum Frühling, verhungert das Tier.', 'If the fat does not last until spring, the animal starves.') },
  { pic: 'storch', q: L('Welchen Nachteil hat der Vogelzug gegenüber dem Bleiben?', 'What disadvantage does migration have compared with staying?'), right: L('Der lange Flug kostet Energie und ist gefährlich.', 'The long flight costs energy and is dangerous.'), wrong: [L('Im Süden gibt es im Winter keine Nahrung.', 'There is no food in the south in winter.'), L('Zugvögel verlieren ihre Federn für immer.', 'Migratory birds lose their feathers forever.'), L('Zugvögel werden wechselwarm.', 'Migratory birds become cold-blooded.')], why: L('Jede Art zu überwintern hat Vorteile und Kosten.', 'Every way of getting through the winter has benefits and costs.') },
];
const PIC: Record<(typeof WINTER)[number], Pic> = { igel: 'igel', eichhoernchen: 'walnuss', zauneidechse: 'zauneidechse', reh: 'reh', storch: 'storch' };

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pics: [p.pic] } : undefined);
  };
  switch (kind) {
    case 'weg': {
      const a = WINTER[round % WINTER.length]!;
      const s = STRATEGY[a];
      const rest = mix(r, (Object.keys(STRATEGIES) as Strategy[]).filter((x) => x !== s)).slice(0, 3);
      return choice(L(`${ANIMAL[a].de}: Wie kommt dieses Tier durch den Winter?`, `${ANIMAL[a].en}: how does this animal get through the winter?`), STRATEGIES[s], rest.map((x) => STRATEGIES[x]), L(`${ANIMAL[a].de}: ${STRATEGIES[s].de}`, `${ANIMAL[a].en}: ${STRATEGIES[s].en}`), { a }, { pics: [PIC[a]] });
    }
    case 'schlaf':
      return ask(SLEEP);
    case 'daemmung':
      return ask(WARM);
    case 'wueste':
      return ask(DESERT);
    case 'wasser':
      return ask(WATER);
    case 'bergmann':
      return ask(BERGMANN);
    case 'entstehung':
      return ask(ORIGIN);
    case 'vergleich':
      return ask(COMPARE);
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'gewicht': {
      const m = pick(r, [800, 900, 1000, 1100, 1200]);
      const a = (m * 7) / 10;
      return numeric(L(`Ein Igel wiegt im Herbst ${m} g. Im Winterschlaf verliert er 30 % seiner Masse. Wie viel wiegt er im Frühling?`, `A hedgehog weighs ${m} g in autumn. During hibernation it loses 30 % of its mass. How much does it weigh in spring?`), a, 1, 'g', L(`30 % von ${m} g sind ${m - a} g. ${m} − ${m - a} = ${a}`, `30 % of ${m} g is ${m - a} g. ${m} − ${m - a} = ${a}`), { m }, { pics: ['igel'] });
    }
    case 'quotient': {
      const a = pick(r, [2, 3, 4, 5, 6, 10]);
      const q = ratio(a);
      return numeric(L(`Ein Würfel hat ${a} cm lange Kanten. Wie viele cm² Oberfläche kommen auf 1 cm³ Volumen?`, `A cube has edges ${a} cm long. How many cm² of surface are there per 1 cm³ of volume?`), q, 0.006, 'cm²', L(`Oberfläche 6 · ${a}² = ${6 * a * a} cm², Volumen ${a}³ = ${a ** 3} cm³. ${6 * a * a} : ${a ** 3} = ${num(q, 'de', 2)}`, `Surface 6 · ${a}² = ${6 * a * a} cm², volume ${a}³ = ${a ** 3} cm³. ${6 * a * a} ÷ ${a ** 3} = ${num(q, 'en', 2)}`), { a });
    }
    case 'verlust': {
      const fur = round % 2 === 0;
      const d = pick(r, [2, 4, 5]);
      const t = pick(r, [-13, -3, 7, 17]);
      const l = fur ? 'fell' : 'fett';
      const P = heatLoss(l, d, t);
      const m = t < 0 ? `−${-t}` : String(t);
      const dt = 37 - t;
      const k = LAMBDA[l];
      return numeric(
        L(`${fur ? 'Trockenes Fell' : 'Eine Fettschicht'} (λ = ${num(k, 'de', 2)} W/(m·K)) ist ${d} cm dick. Innen sind es 37 °C, außen ${m} °C. Wie viel Watt gehen je m² verloren? Rechne P/A = λ · ΔT : d.`, `${fur ? 'Dry fur' : 'A layer of fat'} (λ = ${num(k, 'en', 2)} W/(m·K)) is ${d} cm thick. Inside it is 37 °C, outside ${m} °C. How many watts are lost per m²? Use P/A = λ · ΔT ÷ d.`),
        P, 0.51, 'W',
        L(`ΔT = ${dt} K, d = ${num(d / 100, 'de', 2)} m. ${num(k, 'de', 2)} · ${dt} : ${num(d / 100, 'de', 2)} = ${num(P, 'de', 1)}`, `ΔT = ${dt} K, d = ${num(d / 100, 'en', 2)} m. ${num(k, 'en', 2)} · ${dt} ÷ ${num(d / 100, 'en', 2)} = ${num(P, 'en', 1)}`),
        { d, t, fur: fur ? 1 : 0 }, { pics: [fur ? 'reh' : 'delfin'] },
      );
    }
    case 'speicher': {
      const m = pick(r, [400, 500, 600]);
      const dt = pick(r, [3, 4, 5, 6]);
      const Q = m * 3.5 * dt;
      const w = Q / 2400;
      return numeric(L(`Ein Dromedar (${m} kg) wird am Tag ${dt} °C wärmer. Je kg und °C speichert es 3,5 kJ. 1 Liter Schweiß führt 2400 kJ ab. Wie viel Liter Schweiß spart es?`, `A dromedary (${m} kg) becomes ${dt} °C warmer during the day. It stores 3.5 kJ per kg and °C. 1 litre of sweat carries away 2400 kJ. How many litres of sweat does it save?`), w, 0.051, 'l', L(`${m} · 3,5 · ${dt} = ${Q} kJ. ${Q} : 2400 = ${num(w, 'de', 2)}`, `${m} · 3.5 · ${dt} = ${Q} kJ. ${Q} ÷ 2400 = ${num(w, 'en', 2)}`), { m, dt }, { pics: ['wueste'] });
    }
    case 'puls': {
      const a = pick(r, [160, 180, 200]);
      const b = pick(r, [5, 8, 10]);
      return numeric(L(`Das Herz eines Igels schlägt wach ${a}-mal und im Winterschlaf ${b}-mal je Minute. Wie viele Schläge spart der Winterschlaf in einer Stunde?`, `A hedgehog’s heart beats ${a} times per minute when awake and ${b} times in hibernation. How many beats does hibernation save in one hour?`), (a - b) * 60, 0.5, '', L(`${a} − ${b} = ${a - b} je Minute. ${a - b} · 60 = ${(a - b) * 60}`, `${a} − ${b} = ${a - b} per minute. ${a - b} · 60 = ${(a - b) * 60}`), { a, b }, { pics: ['igel'] });
    }
  }
});
