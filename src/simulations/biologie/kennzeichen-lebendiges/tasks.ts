/** Übungsaufgaben „Was lebt?“: sieben Arten je Niveau. */
import { L, mix, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { SIGNS, type Sign, type Thing } from './model';
import { SIGN, THING } from './names';

export type TaskKind = 'kennzeichen' | 'lebt' | 'kerze' | 'samen' | 'bedingung' | 'wurzel' | 'aussage' | 'sauerstoff' | 'virus' | 'reaktion' | 'kristall' | 'keimrate' | 'teilung' | 'versuch';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['kennzeichen', 'lebt', 'kerze', 'samen', 'bedingung', 'wurzel', 'aussage'],
  erhoeht: ['sauerstoff', 'virus', 'reaktion', 'kristall', 'keimrate', 'teilung', 'versuch'],
};
export interface TaskFigure {
  thing?: Thing;
  things?: readonly Thing[];
}
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig?: TaskFigure;
}
const CASES: readonly (readonly [BiText, Sign, BiText, Thing])[] = [
  [L('Ein Hund hört ein Geräusch und dreht den Kopf.', 'A dog hears a sound and turns its head.'), 'reiz', L('Er nimmt einen Reiz wahr und reagiert darauf.', 'It senses a stimulus and reacts to it.'), 'hund'],
  [L('Aus einer Eichel wird ein hoher Baum.', 'An acorn becomes a tall tree.'), 'wachstum', L('Das Lebewesen wird größer und entwickelt sich.', 'The living thing gets larger and develops.'), 'eiche'],
  [L('Pilze bilden Sporen, aus denen neue Pilze entstehen.', 'Fungi form spores from which new fungi grow.'), 'fort', L('Es entstehen Nachkommen.', 'Offspring are produced.'), 'pilze'],
  [L('Ein Hund frisst, atmet und scheidet Stoffe aus.', 'A dog eats, breathes and gets rid of waste.'), 'stoff', L('Stoffe werden aufgenommen, umgewandelt und abgegeben.', 'Substances are taken in, converted and released.'), 'hund'],
];
const CANDLE: readonly Pair[] = [
  { q: L('Eine Kerze braucht Sauerstoff. Warum lebt sie trotzdem nicht?', 'A candle needs oxygen. Why is it not alive all the same?'), right: L('Ihr fehlen andere Kennzeichen, zum Beispiel Zellen.', 'It lacks other signs, for example cells.'), wrong: [L('Sie ist zu klein.', 'It is too small.'), L('Sie ist zu heiß.', 'It is too hot.'), L('Lebewesen brauchen keinen Sauerstoff.', 'Living things need no oxygen.')], why: L('Ein Lebewesen zeigt alle Kennzeichen. Eines allein reicht nicht.', 'A living thing shows all the signs. One alone is not enough.'), fig: { thing: 'kerze' } },
  { q: L('Ein Roboter fährt herum und weicht aus. Warum lebt er nicht?', 'A robot drives around and avoids things. Why is it not alive?'), right: L('Er wächst nicht, pflanzt sich nicht fort und hat keine Zellen.', 'It does not grow or reproduce and has no cells.'), wrong: [L('Er fährt zu langsam.', 'It drives too slowly.'), L('Er hat kein Gesicht.', 'It has no face.'), L('Er macht keine Geräusche.', 'It makes no sounds.')], why: L('Bewegung und Reaktion stammen von Motor und Programm. Die übrigen Kennzeichen fehlen.', 'Movement and reaction come from motor and program. The other signs are missing.'), fig: { thing: 'roboter' } },
];
const SEED: readonly Pair[] = [
  { q: L('Ein trockener Samen liegt seit einem Jahr in der Tüte. Was stimmt?', 'A dry seed has been in its bag for a year. What is true?'), right: L('Er kann noch leben und ruht.', 'It can still be alive and is resting.'), wrong: [L('Er ist sicher tot.', 'It is certainly dead.'), L('Er hat nie gelebt.', 'It has never been alive.'), L('Er lebt erst, wenn er grün ist.', 'It is alive only once it is green.')], why: L('Im Samen liegt ein lebender Embryo. Mit Wasser und Wärme kann er keimen.', 'Inside the seed is a living embryo. With water and warmth it can germinate.'), fig: { thing: 'samen' } },
  { q: L('Wie prüfst du, ob Samen noch leben?', 'How do you test whether seeds are still alive?'), right: L('Ich lege sie feucht und warm und warte auf die Wurzel.', 'I keep them moist and warm and wait for the root.'), wrong: [L('Ich schüttle sie und höre hin.', 'I shake them and listen.'), L('Ich koche sie kurz.', 'I boil them briefly.'), L('Ich schaue, ob sie braun sind.', 'I check whether they are brown.')], why: L('Nur lebende Samen keimen. Kochen tötet den Embryo.', 'Only living seeds germinate. Boiling kills the embryo.'), fig: { thing: 'samen' } },
];
const NEED: readonly Pair[] = [
  { q: L('In welchem Glas keimt die Bohne?', 'In which glass does the bean germinate?'), right: L('feucht und 20 °C', 'moist and 20 °C'), wrong: [L('trocken und 20 °C', 'dry and 20 °C'), L('feucht und 4 °C', 'moist and 4 °C'), L('gekocht und feucht', 'boiled and moist')], why: L('Die Bohne braucht Wasser und Wärme, und sie muss leben.', 'The bean needs water and warmth, and it must be alive.') },
  { q: L('Was erscheint beim Keimen der Bohne zuerst?', 'What appears first when the bean germinates?'), right: L('die Wurzel', 'the root'), wrong: [L('die Blüte', 'the flower'), L('das grüne Blatt', 'the green leaf'), L('die Frucht', 'the fruit')], why: L('Die Wurzel verankert den Keimling und nimmt Wasser auf.', 'The root anchors the seedling and takes up water.') },
];
const TRUE = [
  L('Auch Pflanzen und Pilze sind Lebewesen.', 'Plants and fungi are living things too.'),
  L('Ein Lebewesen zeigt alle Kennzeichen des Lebendigen.', 'A living thing shows all the signs of life.'),
  L('Alle Lebewesen bestehen aus Zellen.', 'All living things consist of cells.'),
] as const;
const FALSE = [
  L('Alles, was sich bewegt, lebt.', 'Everything that moves is alive.'),
  L('Pflanzen leben nicht, weil sie stehen bleiben.', 'Plants are not alive because they stay in one place.'),
  L('Feuer lebt, weil es Luft braucht.', 'Fire is alive because it needs air.'),
  L('Trockene Samen sind immer tot.', 'Dry seeds are always dead.'),
  L('Nur Tiere und Menschen leben.', 'Only animals and people are alive.'),
] as const;
const VIRUS: readonly Pair[] = [
  { q: L('Warum zählen Viren meist nicht zu den Lebewesen?', 'Why are viruses usually not counted as living things?'), right: L('Sie haben keine Zellen und vermehren sich nur in fremden Zellen.', 'They have no cells and multiply only inside other cells.'), wrong: [L('Sie sind zu klein, um zu leben.', 'They are too small to be alive.'), L('Sie machen krank.', 'They cause illness.'), L('Sie enthalten kein Erbgut.', 'They contain no genetic material.')], why: L('Viren haben Erbgut, aber keinen eigenen Stoffwechsel und keinen Aufbau aus Zellen.', 'Viruses have genetic material, but no metabolism of their own and no cells.'), fig: { thing: 'virus' } },
  { q: L('Was unterscheidet ein Bakterium von einem Virus?', 'How does a bacterium differ from a virus?'), right: L('Das Bakterium ist eine Zelle mit eigenem Stoffwechsel.', 'The bacterium is a cell with its own metabolism.'), wrong: [L('Nur das Virus hat Erbgut.', 'Only the virus has genetic material.'), L('Das Bakterium ist immer gefährlich.', 'The bacterium is always dangerous.'), L('Nur das Virus wächst und teilt sich.', 'Only the virus grows and divides.')], why: L('Bakterien sind Lebewesen aus einer einzigen Zelle. Viren sind keine Zellen.', 'Bacteria are living things made of a single cell. Viruses are not cells.'), fig: { thing: 'virus' } },
];
const REACT: readonly Pair[] = [
  { q: L('Ein Keimling krümmt sich zum Fenster. Was geschieht?', 'A seedling bends towards the window. What happens?'), right: L('Die Schattenseite des Stängels wächst stärker.', 'The shaded side of the stem grows more.'), wrong: [L('Das Licht zieht die Blätter an.', 'The light attracts the leaves.'), L('Der Stängel wird vom Licht weich.', 'The light makes the stem soft.'), L('Die Wurzel schiebt ihn zur Seite.', 'The root pushes it sideways.')], why: L('Der Keimling reagiert auf Licht durch ungleiches Wachstum.', 'The seedling reacts to light by uneven growth.') },
  { q: L('Roboter und Pflanze reagieren auf Licht. Was ist der Unterschied?', 'Robot and plant react to light. What is the difference?'), right: L('Den Roboter steuert ein Programm, das ein Mensch geschrieben hat.', 'The robot is controlled by a program that a person wrote.'), wrong: [L('Nur der Roboter bemerkt das Licht.', 'Only the robot notices the light.'), L('Die Pflanze reagiert schneller.', 'The plant reacts faster.'), L('Der Roboter wächst zum Licht.', 'The robot grows towards the light.')], why: L('Die Pflanze reagiert mit eigenen Zellen und wächst dabei. Der Roboter folgt Sensor und Programm.', 'The plant reacts with its own cells and grows. The robot follows sensor and program.'), fig: { thing: 'roboter' } },
];
const CRYSTAL: readonly Pair[] = [
  { q: L('Wie unterscheidet sich das Wachsen von Kristall und Pflanze?', 'How does the growth of a crystal differ from that of a plant?'), right: L('Beim Kristall lagern sich Teilchen an, bei der Pflanze teilen sich Zellen.', 'Particles attach to the crystal, cells divide in the plant.'), wrong: [L('Der Kristall wächst von innen, die Pflanze von außen.', 'The crystal grows from inside, the plant from outside.'), L('Der Kristall hat größere Zellen.', 'The crystal has larger cells.'), L('Die Pflanze wird nur durch Wasser dicker.', 'The plant only gets thicker through water.')], why: L('Größer werden allein ist noch kein Zeichen von Leben.', 'Getting larger alone is not yet a sign of life.'), fig: { thing: 'kristall' } },
  { q: L('Lebt ein leeres Schneckenhaus?', 'Is an empty snail shell alive?'), right: L('Nein, aber ein Lebewesen hat es gebaut.', 'No, but a living thing built it.'), wrong: [L('Ja, denn es ist gewachsen.', 'Yes, because it has grown.'), L('Ja, denn es besteht aus Zellen.', 'Yes, because it consists of cells.'), L('Nein, es ist ein Stein vom Strand.', 'No, it is a stone from the beach.')], why: L('Die Schnecke hat die Schale aus Kalk gebaut. Ohne Schnecke gibt es keinen Stoffwechsel und kein Wachstum.', 'The snail built the shell from lime. Without the snail there is no metabolism and no growth.'), fig: { thing: 'schneckenhaus' } },
];
const TEST: readonly Pair[] = [
  { q: L('Du willst zeigen, dass Bohnen zum Keimen Wasser brauchen. Was vergleichst du?', 'You want to show that beans need water to germinate. What do you compare?'), right: L('feuchte und trockene Bohnen, beide bei 20 °C', 'moist and dry beans, both at 20 °C'), wrong: [L('feuchte Bohnen bei 20 °C und trockene bei 4 °C', 'moist beans at 20 °C and dry ones at 4 °C'), L('feuchte Bohnen bei 4 °C und bei 20 °C', 'moist beans at 4 °C and at 20 °C'), L('nur feuchte Bohnen bei 20 °C', 'only moist beans at 20 °C')], why: L('Nur eine Bedingung darf sich unterscheiden: hier das Wasser.', 'Only one condition may differ: here the water.') },
  { q: L('Wozu dient im Atemversuch das Glas mit Kieselsteinen?', 'What is the jar with pebbles for in the respiration experiment?'), right: L('Es zeigt, dass sich die Luft ohne Lebewesen nicht ändert.', 'It shows that the air does not change without living things.'), wrong: [L('Steine nehmen Sauerstoff auf.', 'Stones take up oxygen.'), L('Es macht das Glas schwerer.', 'It makes the jar heavier.'), L('Steine geben den Bohnen Nährstoffe.', 'Stones give nutrients to the beans.')], why: L('Das ist die Kontrolle. Erst der Vergleich zeigt, dass die Bohnen die Ursache sind.', 'This is the control. Only the comparison shows that the beans are the cause.') },
];
const LIVE: readonly Thing[] = ['hund', 'eiche', 'pilze', 'samen'];
const DEAD: readonly Thing[] = ['schneckenhaus', 'kerze', 'roboter', 'auto', 'kristall'];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  switch (kind) {
    case 'kennzeichen': {
      const [text, sign, why, thing] = CASES[round % CASES.length]!;
      return choice(L(`${text.de} Welches Kennzeichen ist das?`, `${text.en} Which sign is this?`), SIGN[sign], mix(r, SIGNS.filter((s) => s !== sign && s !== 'bewegung')).slice(0, 3).map((s) => SIGN[s]), why, { sign }, { thing });
    }
    case 'lebt': {
      const a = LIVE[round % LIVE.length]!;
      const b = mix(r, DEAD).slice(0, 3);
      return choice(L('Was davon lebt?', 'Which of these is alive?'), THING[a], b.map((x) => THING[x]), a === 'samen' ? L('Im Leinsamen ruht ein lebender Embryo. Die anderen zeigen nicht alle Kennzeichen.', 'A living embryo rests in the linseed. The others do not show all the signs.') : L('Nur dieses Lebewesen zeigt alle sechs Kennzeichen.', 'Only this living thing shows all six signs.'), { a }, { things: mix(r, [a, ...b]) });
    }
    case 'kerze':
      return ask(CANDLE);
    case 'samen':
      return ask(SEED);
    case 'bedingung':
      return ask(NEED);
    case 'wurzel': {
      const a = pick(r, [1, 2, 3]);
      const d = pick(r, [2, 3, 4]);
      const s = pick(r, [0.5, 1, 1.5]);
      const b = a + s * d;
      return numeric(L(`Eine Wurzel ist ${String(a)} cm lang, ${d} Tage später ${String(b).replace('.', ',')} cm. Wie viele Zentimeter wächst sie im Mittel am Tag?`, `A root is ${a} cm long, ${d} days later ${b} cm. How many centimetres does it grow per day on average?`), s, 0.01, 'cm', L(`(${String(b).replace('.', ',')} − ${a}) : ${d} = ${String(s).replace('.', ',')} cm am Tag`, `(${b} − ${a}) ÷ ${d} = ${s} cm per day`), { a, b, d });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Ein einzelnes Kennzeichen genügt nicht. Lebewesen zeigen alle, auch wenn manche langsam ablaufen.', 'A single sign is not enough. Living things show all of them, even if some run slowly.'));
    case 'sauerstoff': {
      const e = pick(r, [17, 18, 19]);
      const h = pick(r, [10, 20]);
      return round % 2 === 0
        ? numeric(L(`Im geschlossenen Glas mit Keimlingen sinkt der Sauerstoff von 21 % auf ${e} %. Um wie viele Prozentpunkte?`, `In a closed jar with seedlings oxygen falls from 21 % to ${e} %. By how many percentage points?`), 21 - e, 0.01, '', L(`21 − ${e} = ${21 - e} Prozentpunkte`, `21 − ${e} = ${21 - e} percentage points`), { e })
        : numeric(L(`Ein Glas fasst 5 Liter Luft mit 21 % Sauerstoff. Nach ${h} Stunden sind es ${e} %. Wie viele Milliliter Sauerstoff wurden verbraucht?`, `A jar holds 5 litres of air with 21 % oxygen. After ${h} hours it is ${e} %. How many millilitres of oxygen were used?`), (21 - e) * 50, 0.5, 'ml', L(`${21 - e} % von 5000 ml = ${(21 - e) * 50} ml`, `${21 - e} % of 5000 ml = ${(21 - e) * 50} ml`), { e, h });
    }
    case 'virus':
      return ask(VIRUS);
    case 'reaktion':
      return ask(REACT);
    case 'kristall':
      return ask(CRYSTAL);
    case 'keimrate': {
      const n = pick(r, [20, 25, 40, 50]);
      const p = pick(r, [60, 80, 90, 92].filter((x) => (x * n) % 100 === 0));
      const k = (p * n) / 100;
      return numeric(L(`Von ${n} Samen keimen ${k}. Wie viel Prozent sind das?`, `Of ${n} seeds, ${k} germinate. What percentage is that?`), p, 0.1, '%', L(`${k} : ${n} · 100 % = ${p} %`, `${k} ÷ ${n} · 100 % = ${p} %`), { n, k });
    }
    case 'teilung': {
      const n = pick(r, [3, 4, 5, 6]);
      return numeric(L(`Eine Zelle teilt sich, alle Tochterzellen teilen sich ebenso. Wie viele Zellen sind es nach ${n} Teilungsrunden?`, `A cell divides, and so do all daughter cells. How many cells are there after ${n} rounds of division?`), 2 ** n, 0.01, '', L(`Bei jeder Runde verdoppelt sich die Zahl: 2 hoch ${n} = ${2 ** n}`, `The number doubles in each round: 2 to the power of ${n} = ${2 ** n}`), { n });
    }
    case 'versuch':
      return ask(TEST);
  }
});
