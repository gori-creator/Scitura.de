/** Übungsaufgaben „Vögel und Fliegen“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { GLIDE, GLIDERS } from './model';
import { BIRDS, GLIDER_PICS, WAYS } from './names';

export type TaskKind = 'feder' | 'flugart' | 'lebensweise' | 'koerper' | 'schlaege' | 'weite' | 'auftrieb' | 'aufwind' | 'knochen' | 'irrtum' | 'hoehe' | 'vergleich';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['feder', 'flugart', 'schlaege', 'lebensweise', 'koerper', 'weite'],
  erhoeht: ['auftrieb', 'aufwind', 'knochen', 'hoehe', 'irrtum', 'vergleich'],
};
export type TaskFigure = { pics: readonly string[] };
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: readonly string[];
}
const FEATHERS: readonly Pair[] = [
  { pics: ['daunenfeder'], q: L('Welche Aufgabe hat diese Feder?', 'What is the job of this feather?'), right: L('Sie hält warm.', 'It keeps the bird warm.'), wrong: [L('Sie bildet die Flügelfläche.', 'It forms the surface of the wing.'), L('Sie lenkt beim Fliegen.', 'It steers in flight.'), L('Sie macht den Flug leise.', 'It makes the flight quiet.')], why: L('Eine Daune ist locker. Zwischen ihren Ästen steht Luft, und Luft leitet Wärme schlecht.', 'A down feather is loose. Air stays between its barbs, and air conducts heat badly.') },
  { pics: ['schwungfeder'], q: L('Was hält die Fahne dieser Feder zusammen?', 'What holds the vane of this feather together?'), right: L('feine Haken', 'fine hooks'), wrong: [L('Klebstoff', 'glue'), L('kleine Muskeln', 'small muscles'), L('Blut in den Ästen', 'blood in the barbs')], why: L('Die Haken greifen in die Strahlen des nächsten Astes. Der Vogel kann sie wieder schließen.', 'The hooks grip the barbules of the next barb. The bird can close them again.') },
  { pics: ['schwungfeder'], q: L('Die Fahne ist aufgerissen. Was macht der Vogel?', 'The vane is torn open. What does the bird do?'), right: L('Er zieht sie mit dem Schnabel glatt.', 'It pulls it smooth with its beak.'), wrong: [L('Er reißt die Feder sofort aus.', 'It pulls the feather out at once.'), L('Er wartet, bis sie zusammenwächst.', 'It waits until it grows together.'), L('Er klebt sie mit Speichel.', 'It glues it with saliva.')], why: L('Beim Putzen greifen die Haken wieder ineinander. Erst bei der Mauser wird die Feder ersetzt.', 'During preening the hooks lock again. The feather is only replaced during the moult.') },
];
const STYLE_TASKS: readonly Pair[] = [
  { pics: ['bussard-segelnd'], q: L('Ein Bussard kreist ohne Flügelschlag und steigt dabei. Wie heißt das?', 'A buzzard circles without a wingbeat and climbs. What is this called?'), right: L('Segeln', 'soaring'), wrong: [L('Schwirren', 'hovering'), L('Gleiten', 'gliding'), L('Schlagflug', 'flapping flight')], why: L('Beim Segeln trägt aufsteigende Luft den Vogel höher. Beim Gleiten verliert er Höhe.', 'In soaring, rising air carries the bird up. In gliding it loses height.') },
  { pics: ['kolibri'], q: L('Dieser Vogel bleibt vor einer Blüte in der Luft stehen. Wie heißt das?', 'This bird stays in the air in front of a flower. What is this called?'), right: L('Schwirren', 'hovering'), wrong: [L('Segeln', 'soaring'), L('Gleiten', 'gliding'), L('Landen', 'landing')], why: L('Der Kolibri schlägt dabei sehr schnell, kleine Arten etwa 50-mal je Sekunde.', 'The hummingbird beats its wings very fast, small species about 50 times per second.') },
  { pics: ['taube-flug'], q: L('Eine Taube startet vom Boden. Welche Flugart nutzt sie?', 'A pigeon takes off from the ground. Which way of flying does it use?'), right: L('Schlagflug', 'flapping flight'), wrong: [L('Gleiten', 'gliding'), L('Segeln', 'soaring'), L('gar keine, sie springt nur', 'none, it only jumps')], why: L('Nur mit Flügelschlägen kommt sie aus eigener Kraft nach oben.', 'Only by beating its wings can it rise by its own power.') },
];
const BODY: readonly Pair[] = [
  { pics: ['vogelskelett'], q: L('Was setzt am großen Brustbeinkamm an?', 'What is attached to the large keel?'), right: L('die Flugmuskeln', 'the flight muscles'), wrong: [L('die Beinmuskeln', 'the leg muscles'), L('die Schwanzfedern', 'the tail feathers'), L('der Schnabel', 'the beak')], why: L('Der Kamm ist eine große Fläche für die Muskeln, die die Flügel bewegen.', 'The keel is a large surface for the muscles that move the wings.') },
  { pics: ['vogelknochen'], q: L('Was siehst du im aufgeschnittenen Vogelknochen?', 'What do you see in the bird bone that was cut open?'), right: L('einen Hohlraum mit Streben', 'a hollow space with struts'), wrong: [L('festen Knochen bis innen', 'solid bone all the way through'), L('einen Muskel', 'a muscle'), L('Federn', 'feathers')], why: L('Viele Vogelknochen sind hohl. Die Streben stützen die dünne Wand.', 'Many bird bones are hollow. The struts support the thin wall.') },
  { pics: ['pinguin'], q: L('Warum gehört der Pinguin zu den Vögeln, obwohl er nicht fliegt?', 'Why is the penguin a bird although it does not fly?'), right: L('Er hat Federn und Flügel und legt Eier.', 'It has feathers and wings and lays eggs.'), wrong: [L('Er lebt am Wasser.', 'It lives by the water.'), L('Er hat zwei Beine.', 'It has two legs.'), L('Er frisst Fisch.', 'It eats fish.')], why: L('Entscheidend sind Merkmale wie Federn und Schnabel. Seine Flügel nutzt er beim Schwimmen.', 'What counts are features such as feathers and a beak. It uses its wings for swimming.') },
];
const LIFT: readonly Pair[] = [
  { q: L('Der Wind am Flügel wird doppelt so schnell. Was macht der Auftrieb?', 'The wind at the wing becomes twice as fast. What happens to the lift?'), right: L('Er wird viermal so groß.', 'It becomes four times as large.'), wrong: [L('Er wird doppelt so groß.', 'It becomes twice as large.'), L('Er bleibt gleich.', 'It stays the same.'), L('Er wird halb so groß.', 'It becomes half as large.')], why: L('Der Auftrieb wächst mit dem Quadrat der Geschwindigkeit: 2 · 2 = 4.', 'Lift grows with the square of the speed: 2 × 2 = 4.') },
  { q: L('Ein Flügel wird immer steiler gegen den Wind gestellt. Was passiert, wenn es zu steil ist?', 'A wing is tilted more and more steeply into the wind. What happens when it is too steep?'), right: L('Die Strömung reißt ab, der Auftrieb sinkt.', 'The flow breaks away and lift drops.'), wrong: [L('Der Auftrieb wächst immer weiter.', 'Lift keeps growing.'), L('Der Vogel wird leichter.', 'The bird gets lighter.'), L('Der Wind hört auf.', 'The wind stops.')], why: L('Die Luft folgt der Oberseite dann nicht mehr. Im Modell geschieht das ab 15°.', 'The air then no longer follows the upper side. In the model this happens above 15°.') },
  { q: L('Ein schwerer und ein leichter Vogel haben gleich große Flügel. Wer muss schneller fliegen?', 'A heavy and a light bird have wings of the same size. Which has to fly faster?'), right: L('der schwere', 'the heavy one'), wrong: [L('der leichte', 'the light one'), L('beide gleich schnell', 'both equally fast'), L('keiner, das Gewicht ist egal', 'neither, weight does not matter')], why: L('Sein Gewicht braucht mehr Auftrieb. Den bekommt er bei gleicher Fläche durch mehr Geschwindigkeit.', 'Its weight needs more lift. With the same area it gets this from more speed.') },
];
const MYTHS: readonly Pair[] = [
  { pics: ['bussard-segelnd'], q: L('„Vögel fliegen, weil sie fast nichts wiegen.“ Was stimmt?', '“Birds fly because they weigh almost nothing.” What is true?'), right: L('Der Auftrieb muss ihr Gewicht tragen.', 'Lift has to carry their weight.'), wrong: [L('Vögel haben kein Gewicht.', 'Birds have no weight.'), L('Federn sind leichter als Luft.', 'Feathers are lighter than air.'), L('Nur Vögel unter 100 g fliegen.', 'Only birds below 100 g fly.')], why: L('Ein Bussard wiegt fast 1 kg, ein Albatros sogar um 8 kg. Beide fliegen gut.', 'A buzzard weighs almost 1 kg, an albatross even about 8 kg. Both fly well.') },
  { pics: ['bussard-segelnd'], q: L('Ein Bussard segelt und steigt. Bewegt er sich in der Luft um ihn herum nach oben?', 'A buzzard soars and climbs. Does it move upwards through the air around it?'), right: L('Nein, darin sinkt er. Die Luft selbst steigt schneller.', 'No, it sinks in it. The air itself rises faster.'), wrong: [L('Ja, er schlägt ganz langsam.', 'Yes, it flaps very slowly.'), L('Ja, warme Federn steigen auf.', 'Yes, warm feathers rise.'), L('Ja, der Schwanz schiebt ihn.', 'Yes, the tail pushes it.')], why: L('Steigen = Aufwind minus Sinken. Ohne Aufwind geht es nur abwärts.', 'Climb = rising air minus sinking. Without rising air it only goes down.') },
  { pics: ['vogelknochen'], q: L('„Hohle Knochen brechen sofort.“ Was stimmt?', '“Hollow bones break at once.” What is true?'), right: L('Ein Rohr ist steifer als ein gleich schwerer voller Stab.', 'A tube is stiffer than a solid rod of the same weight.'), wrong: [L('Hohle Knochen sind weich wie Gummi.', 'Hollow bones are as soft as rubber.'), L('Vögel haben keine hohlen Knochen.', 'Birds have no hollow bones.'), L('Der Hohlraum ist ein Schaden.', 'The hollow space is damage.')], why: L('Beim Rohr sitzt das Material weiter außen. Dort hilft es mehr gegen das Biegen.', 'In a tube the material sits further out. There it helps more against bending.') },
];
const COMPARE: readonly Pair[] = [
  { pics: ['albatros', 'kolibri'], q: L('Albatros und Kolibri: Welche Aussage stimmt?', 'Albatross and hummingbird: which statement is true?'), right: L('Lange, schmale Flügel passen zum Segeln.', 'Long, narrow wings suit soaring.'), wrong: [L('Kleine Flügel schlagen langsamer.', 'Small wings beat more slowly.'), L('Der Albatros schwirrt über dem Meer.', 'The albatross hovers above the sea.'), L('Der Kolibri segelt stundenlang.', 'The hummingbird soars for hours.')], why: L('Der Albatros gleitet sehr weit. Der Kolibri schlägt seine kurzen Flügel sehr schnell.', 'The albatross glides very far. The hummingbird beats its short wings very fast.') },
  { pics: ['schwungfeder', 'daunenfeder'], q: L('Schwungfeder und Daune: Was ist der wichtigste Unterschied im Bau?', 'Flight feather and down feather: what is the main difference in structure?'), right: L('Nur die Fahne der Schwungfeder ist fest verhakt.', 'Only the vane of the flight feather is hooked firmly.'), wrong: [L('Nur die Daune hat Äste.', 'Only the down feather has barbs.'), L('Nur die Schwungfeder enthält Luft.', 'Only the flight feather contains air.'), L('Die Daune besteht aus Haaren.', 'The down feather is made of hairs.')], why: L('Beide haben Äste und Strahlen. Bei der Daune sind sie nicht verhakt und bleiben locker.', 'Both have barbs and barbules. In down they are not hooked and stay loose.') },
  { pics: ['pinguin', 'strauss'], q: L('Pinguin und Strauß fliegen nicht. Wozu dienen ihre Flügel?', 'Penguin and ostrich do not fly. What do they use their wings for?'), right: L('zum Schwimmen; zum Balancieren und Zeigen', 'for swimming; for balance and display'), wrong: [L('zu gar nichts, sie fehlen', 'for nothing, they are missing'), L('beide zum Segeln', 'both for soaring'), L('beide zum Schwirren', 'both for hovering')], why: L('Der Pinguin rudert damit unter Wasser. Der Strauß breitet sie beim Laufen und bei der Balz aus.', 'The penguin paddles with them under water. The ostrich spreads them when running and courting.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  const both = (x: number, d = 1) => [num(x, 'de', d), num(x, 'en', d)] as const;
  switch (kind) {
    case 'feder':
      return ask(FEATHERS);
    case 'flugart':
      return ask(STYLE_TASKS);
    case 'koerper':
      return ask(BODY);
    case 'auftrieb':
      return ask(LIFT);
    case 'irrtum':
      return ask(MYTHS);
    case 'vergleich':
      return ask(COMPARE);
    case 'lebensweise': {
      const b = pick(r, BIRDS);
      const right = WAYS.find((w) => w.key === b.group)!;
      return choice(L(`${b.clue.de} Was passt dazu?`, `${b.clue.en} What fits?`), right.name, WAYS.filter((w) => w !== right).map((w) => w.name), L(`Das ist beim Vogel auf dem Bild so: ${b.name.de}.`, `This is true of the bird in the picture: ${b.name.en}.`), { b: b.pic }, { pics: [b.pic] });
    }
    case 'schlaege': {
      const [de, en, n, pic] = pick(r, [
        ['Eine Taube', 'A pigeon', 8, 'taube-flug'],
        ['Ein kleiner Kolibri', 'A small hummingbird', 50, 'kolibri'],
      ] as const);
      const t = pick(r, [3, 4, 5, 10, 20]);
      return numeric(L(`${de} schlägt ${n}-mal je Sekunde mit den Flügeln. Wie viele Schläge sind das in ${t} Sekunden?`, `${en} beats its wings ${n} times per second. How many beats is this in ${t} seconds?`), n * t, 0.1, '', L(`${n} · ${t} = ${n * t}`, `${n} × ${t} = ${n * t}`), { n, t }, { pics: [pic] });
    }
    case 'weite': {
      const ratio = pick(r, [5, 10, 11, 12, 20]);
      const h = pick(r, [20, 30, 50, 100]);
      return numeric(L(`Ein Vogel gleitet je 1 m Höhe ${ratio} m weit. Er startet in ${h} m Höhe. Wie weit kommt er?`, `A bird glides ${ratio} m for each 1 m of height. It starts at a height of ${h} m. How far does it get?`), ratio * h, 0.5, 'm', L(`${h} · ${ratio} m = ${ratio * h} m`, `${h} × ${ratio} m = ${ratio * h} m`), { ratio, h }, { pics: [pick(r, GLIDERS.map((g) => GLIDER_PICS[g]))] });
    }
    case 'aufwind': {
      const up = pick(r, [1.5, 2, 2.5, 3]);
      const s = pick(r, [0.5, 0.8, 1]);
      const d = Math.round((up - s) * 10) / 10;
      const [a, b, c] = [both(up), both(s), both(d)];
      return numeric(L(`Die Luft steigt mit ${a[0]} m je Sekunde. In dieser Luft sinkt der Bussard ${b[0]} m je Sekunde. Um wie viele Meter steigt er je Sekunde?`, `The air rises by ${a[1]} m per second. In this air the buzzard sinks by ${b[1]} m per second. By how many metres does it climb per second?`), d, 0.02, 'm', L(`${a[0]} m − ${b[0]} m = ${c[0]} m`, `${a[1]} m − ${b[1]} m = ${c[1]} m`), { up, s }, { pics: ['bussard-segelnd'] });
    }
    case 'knochen': {
      const list: readonly Pair[] = [
        { q: L('Ein Rohr und ein voller Stab sind gleich lang und gleich schwer. Was stimmt?', 'A tube and a solid rod have the same length and the same weight. What is true?'), right: L('Das Rohr biegt sich weniger.', 'The tube bends less.'), wrong: [L('Der volle Stab biegt sich weniger.', 'The solid rod bends less.'), L('Beide biegen sich gleich.', 'Both bend the same.'), L('Das Rohr bricht ohne Gewicht.', 'The tube breaks without a weight.')], why: L('Das Rohr ist dicker. Sein Material sitzt weiter außen und hilft dort mehr.', 'The tube is thicker. Its material sits further out and helps more there.') },
        { q: L('Wozu dienen die feinen Streben im Vogelknochen?', 'What are the fine struts in the bird bone for?'), right: L('Sie stützen die dünne Wand.', 'They support the thin wall.'), wrong: [L('Sie pumpen Blut.', 'They pump blood.'), L('Sie machen den Knochen weich.', 'They make the bone soft.'), L('Sie bewegen den Flügel.', 'They move the wing.')], why: L('Ohne Stützen könnte ein dünnes Rohr beim Biegen einknicken.', 'Without supports a thin tube could buckle when bent.') },
      ];
      const p = list[round % list.length]!;
      return choice(p.q, p.right, p.wrong, p.why, {}, { pics: ['vogelknochen'] });
    }
    case 'hoehe': {
      const b = pick(r, ['bussard', 'mauersegler'] as const);
      const ratio = GLIDE[b].ratio;
      const h = pick(r, [10, 20, 40]);
      const x = ratio * h;
      const q = both(ratio);
      return numeric(L(`${b === 'bussard' ? 'Ein Bussard' : 'Ein Mauersegler'} gleitet je 1 m Höhe ${q[0]} m weit. Er will ${x} m weit gleiten. Aus welcher Höhe muss er starten?`, `${b === 'bussard' ? 'A buzzard' : 'A swift'} glides ${q[1]} m for each 1 m of height. It wants to glide ${x} m. From which height must it start?`), h, 0.1, 'm', L(`${x} : ${q[0]} = ${h}, also ${h} m`, `${x} ÷ ${q[1]} = ${h}, so ${h} m`), { b, h }, { pics: [GLIDER_PICS[b]] });
    }
  }
});
