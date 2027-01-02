/** Übungsaufgaben „Vom Einzeller zum Vielzeller“: sechs Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { CREATURES, LENGTH, LEVELS5, ratio, type Creature, type Example, type Level5 } from './model';
import { CREATURE_NAMES, CREATURE_TEXT, LEVEL_NAMES, PART_NAMES } from './names';

export type TaskKind = 'erkennen' | 'merkmal' | 'ebene' | 'wuerfel' | 'strecke' | 'aussage' | 'vakuole' | 'verhaeltnis' | 'vermehrung' | 'massstab' | 'verband' | 'begruenden';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['erkennen', 'merkmal', 'ebene', 'strecke', 'aussage', 'wuerfel'],
  erhoeht: ['vakuole', 'verhaeltnis', 'begruenden', 'vermehrung', 'massstab', 'verband'],
};
export type Pic = Creature | 'volvox' | 'heuaufguss';
export type TaskFigure = { pics?: readonly Pic[]; part?: readonly [Example, Level5]; cube?: readonly [number, boolean] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: readonly Pic[];
}
const SIGNS: readonly Pair[] = [
  { pics: ['pantoffeltierchen'], q: L('Ein Pantoffeltierchen stößt an ein Hindernis, schwimmt zurück und dreht ab. Welches Kennzeichen des Lebendigen zeigt es?', 'A paramecium bumps into an obstacle, swims back and turns away. Which sign of life does it show?'), right: L('Reizbarkeit', 'response to stimuli'), wrong: [L('Wachstum', 'growth'), L('Fortpflanzung', 'reproduction'), L('Stoffwechsel', 'metabolism')], why: L('Es nimmt einen Reiz wahr und reagiert darauf.', 'It senses a stimulus and responds to it.') },
  { pics: ['amoebe'], q: L('Eine Amöbe umfließt eine Alge und zerlegt sie in einem Nahrungsbläschen. Welches Kennzeichen des Lebendigen zeigt sie?', 'An amoeba flows around an alga and breaks it down in a food vacuole. Which sign of life does it show?'), right: L('Stoffwechsel', 'metabolism'), wrong: [L('Fortpflanzung', 'reproduction'), L('Wachstum', 'growth'), L('Aufbau aus vielen Zellen', 'being made of many cells')], why: L('Sie nimmt Stoffe auf, wandelt sie um und gibt Reste ab.', 'It takes in substances, converts them and gives off what is left.') },
  { pics: ['pantoffeltierchen'], q: L('Ein Pantoffeltierchen schnürt sich in der Mitte durch. Danach schwimmen zwei. Welches Kennzeichen des Lebendigen ist das?', 'A paramecium pinches in the middle. Afterwards two swim away. Which sign of life is this?'), right: L('Fortpflanzung', 'reproduction'), wrong: [L('Reizbarkeit', 'response to stimuli'), L('Bewegung', 'movement'), L('Stoffwechsel', 'metabolism')], why: L('Aus einem Lebewesen entstehen durch Teilung zwei.', 'One living thing becomes two by dividing.') },
];
const REASONS: readonly Pair[] = [
  { pics: ['volvox'], q: L('Warum gilt Volvox als Vielzeller und nicht als Zellkolonie?', 'Why is Volvox regarded as a multicellular organism and not as a cell colony?'), right: L('Die Zellen haben verschiedene Aufgaben und brauchen einander.', 'The cells have different tasks and need each other.'), wrong: [L('Volvox besteht aus mehr als hundert Zellen.', 'Volvox consists of more than a hundred cells.'), L('Volvox ist rund.', 'Volvox is round.'), L('Alle Zellen können sich einzeln vermehren.', 'All cells can reproduce on their own.')], why: L('Die Zahl der Zellen entscheidet nicht, sondern die Arbeitsteilung.', 'It is not the number of cells that decides but the division of labour.') },
  { pics: ['pantoffeltierchen'], q: L('Warum braucht ein Pantoffeltierchen im Süßwasser eine pulsierende Vakuole?', 'Why does a paramecium in fresh water need a contractile vacuole?'), right: L('Ständig strömt Wasser ein und muss hinaus.', 'Water constantly flows in and must be removed.'), wrong: [L('Sie verdaut die Bakterien.', 'It digests the bacteria.'), L('Sie treibt die Wimpern an.', 'It drives the cilia.'), L('Sie speichert Luft zum Schwimmen.', 'It stores air for swimming.')], why: L('In der Zelle ist mehr gelöst als im Süßwasser. Durch Osmose strömt Wasser ein.', 'More is dissolved in the cell than in fresh water. Water flows in by osmosis.') },
  { pics: ['euglena'], q: L('Ein Augentierchen lebt wochenlang im Dunkeln weiter, wenn Nährstoffe im Wasser gelöst sind. Was zeigt das?', 'A euglena lives on for weeks in the dark if nutrients are dissolved in the water. What does this show?'), right: L('Es kann sich auch ohne Fotosynthese ernähren.', 'It can also feed without photosynthesis.'), wrong: [L('Es braucht nie Licht.', 'It never needs light.'), L('Es ist eine Pflanze.', 'It is a plant.'), L('Es besteht aus vielen Zellen.', 'It consists of many cells.')], why: L('Im Licht macht es Fotosynthese, im Dunkeln nimmt es gelöste Stoffe auf.', 'In light it carries out photosynthesis, in the dark it takes up dissolved substances.') },
  { pics: ['heuaufguss'], q: L('Warum erscheinen im Heuaufguss zuerst Bakterien und später Pantoffeltierchen?', 'Why do bacteria appear first in a hay infusion and paramecia later?'), right: L('Pantoffeltierchen fressen Bakterien und brauchen viele davon.', 'Paramecia eat bacteria and need many of them.'), wrong: [L('Bakterien verwandeln sich in Pantoffeltierchen.', 'Bacteria turn into paramecia.'), L('Pantoffeltierchen entstehen aus Heu.', 'Paramecia arise from hay.'), L('Bakterien sind größer.', 'Bacteria are larger.')], why: L('Erst das Futter, dann die Fresser. Am Heu haften Dauerformen der Einzeller.', 'First the food, then the eaters. Resting stages of the protozoa stick to the hay.') },
];
const GROUPS: readonly Pair[] = [
  { q: L('Aus einer Zelle eines Verbands wächst ein neuer, vollständiger Verband. Alle Zellen sind gleich. Was ist es?', 'One cell of a group grows into a new, complete group. All cells are the same. What is it?'), right: L('eine Zellkolonie', 'a cell colony'), wrong: [L('ein Vielzeller', 'a multicellular organism'), L('ein Gewebe', 'a tissue'), L('ein Organ', 'an organ')], why: L('Die Zellen leben zusammen, sind aber nicht aufeinander angewiesen.', 'The cells live together but do not depend on each other.') },
  { q: L('Ein Verband hat Zellen zum Schwimmen und andere zur Fortpflanzung. Allein geht jede zugrunde. Was ist es?', 'A group has cells for swimming and others for reproduction. On its own each one dies. What is it?'), right: L('ein Vielzeller', 'a multicellular organism'), wrong: [L('eine Zellkolonie', 'a cell colony'), L('ein Einzeller', 'a single-celled organism'), L('ein Bakterium', 'a bacterium')], why: L('Arbeitsteilung und Abhängigkeit kennzeichnen den Vielzeller.', 'Division of labour and dependence mark a multicellular organism.') },
  { pics: ['volvox'], q: L('Was sind die großen grünen Kugeln im Inneren von Volvox?', 'What are the large green balls inside Volvox?'), right: L('Tochterkugeln', 'daughter balls'), wrong: [L('Zellkerne', 'nuclei'), L('Nahrung', 'food'), L('Luftblasen', 'air bubbles')], why: L('Sie entstehen aus den Fortpflanzungszellen und werden frei, wenn die Mutterkugel aufreißt.', 'They form from the reproductive cells and are set free when the mother ball tears open.') },
];
const TRUE = [
  L('Einzeller zeigen alle Kennzeichen des Lebendigen.', 'Single-celled organisms show all signs of life.'),
  L('Große Tiere haben mehr Zellen, nicht größere.', 'Large animals have more cells, not larger ones.'),
  L('Ein Organ besteht aus mehreren Geweben.', 'An organ consists of several tissues.'),
  L('Augentierchen können Fotosynthese machen.', 'Euglena can carry out photosynthesis.'),
] as const;
const FALSE = [
  L('Einzeller können sich nicht fortpflanzen.', 'Single-celled organisms cannot reproduce.'),
  L('Ein Elefant hat viel größere Zellen als eine Maus.', 'An elephant has much larger cells than a mouse.'),
  L('Jeder Zellhaufen ist ein Vielzeller.', 'Every clump of cells is a multicellular organism.'),
  L('Einzeller sind unfertige Tiere.', 'Single-celled organisms are unfinished animals.'),
  L('Ein Gewebe besteht aus mehreren Organen.', 'A tissue consists of several organs.'),
] as const;

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  switch (kind) {
    case 'merkmal':
      return ask(SIGNS);
    case 'begruenden':
      return ask(REASONS);
    case 'verband':
      return ask(GROUPS);
    case 'erkennen': {
      const c = CREATURES[round % CREATURES.length]!;
      return choice(L('Welches Lebewesen siehst du?', 'Which living thing do you see?'), CREATURE_NAMES[c], CREATURES.filter((x) => x !== c).map((x) => CREATURE_NAMES[x]), CREATURE_TEXT[c], { c }, { pics: [c] });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'ebene': {
      const ex: Example = round % 2 ? 'pflanze' : 'mensch';
      const k = LEVELS5[(round * 3 + 1) % 4]!;
      return choice(L('Zu welcher Ebene gehört das Bild?', 'To which level does the picture belong?'), LEVEL_NAMES[k], mix(r, LEVELS5.filter((x) => x !== k)).slice(0, 3).map((x) => LEVEL_NAMES[x]), L(`Das Bild zeigt: ${PART_NAMES[ex][k].de}. Die Reihe lautet Zelle, Gewebe, Organ, Organsystem, Lebewesen.`, `The picture shows: ${PART_NAMES[ex][k].en}. The sequence is cell, tissue, organ, organ system, organism.`), { k }, { part: [ex, k] });
    }
    case 'strecke': {
      const cm = pick(r, [3, 6, 9, 12, 15]);
      return numeric(L(`Ein Pantoffeltierchen schwimmt etwa 1 mm in der Sekunde. Wie viele Sekunden braucht es für ${cm} cm?`, `A paramecium swims about 1 mm per second. How many seconds does it need for ${cm} cm?`), cm * 10, 0.5, 's', L(`${cm} cm = ${cm * 10} mm, also ${cm * 10} s`, `${cm} cm = ${cm * 10} mm, so ${cm * 10} s`), { cm }, { pics: ['pantoffeltierchen'] });
    }
    case 'wuerfel': {
      const k = pick(r, [2, 3, 4, 5]);
      return numeric(L(`Ein Würfel hat ${k} Kästchen Kantenlänge. Wie viele Kästchenflächen hat seine Oberfläche?`, `A cube has an edge length of ${k} units. How many unit squares does its surface have?`), 6 * k * k, 0.1, '', L(`Sechs Seiten mit je ${k} · ${k} = ${k * k} Flächen: 6 · ${k * k} = ${6 * k * k}`, `Six sides with ${k} × ${k} = ${k * k} squares each: 6 × ${k * k} = ${6 * k * k}`), { k }, { cube: [k, false] });
    }
    case 'vakuole': {
      const s = pick(r, [6, 10, 12, 15, 20, 30]);
      const m = pick(r, [2, 3, 5]);
      return numeric(L(`Eine pulsierende Vakuole entleert sich alle ${s} Sekunden. Wie oft entleert sie sich in ${m} Minuten?`, `A contractile vacuole empties every ${s} seconds. How often does it empty in ${m} minutes?`), (m * 60) / s, 0.1, '', L(`${m} · 60 s = ${m * 60} s, ${m * 60} : ${s} = ${(m * 60) / s}`, `${m} × 60 s = ${m * 60} s, ${m * 60} ÷ ${s} = ${(m * 60) / s}`), { s, m }, { pics: ['pantoffeltierchen'] });
    }
    case 'verhaeltnis': {
      const k = pick(r, [2, 3, 4, 5, 6, 10]);
      const x = ratio(k, false);
      return numeric(L(`Ein Würfel hat ${k} Kästchen Kantenlänge. Berechne das Verhältnis Oberfläche zu Volumen.`, `A cube has an edge length of ${k} units. Work out the ratio of surface to volume.`), x, 0.01, '', L(`O = 6 · ${k}² = ${6 * k * k}, V = ${k}³ = ${k ** 3}, ${6 * k * k} : ${k ** 3} = ${num(x, 'de', 2)}`, `S = 6 × ${k}² = ${6 * k * k}, V = ${k}³ = ${k ** 3}, ${6 * k * k} ÷ ${k ** 3} = ${num(x, 'en', 2)}`), { k }, { cube: [k, false] });
    }
    case 'vermehrung': {
      const h = pick(r, [8, 12, 24]);
      const n = pick(r, [3, 4, 5, 6]);
      return numeric(L(`Ein Pantoffeltierchen teilt sich alle ${h} Stunden. Wie viele sind es nach ${n * h} Stunden, wenn alle überleben?`, `A paramecium divides every ${h} hours. How many are there after ${n * h} hours if all survive?`), 2 ** n, 0.1, '', L(`${n * h} : ${h} = ${n} Teilungen, 2 hoch ${n} = ${2 ** n}`, `${n * h} ÷ ${h} = ${n} divisions, 2 to the power of ${n} = ${2 ** n}`), { h, n }, { pics: ['pantoffeltierchen'] });
    }
    case 'massstab': {
      const c = CREATURES[round % CREATURES.length]!;
      const z = pick(r, [40, 100, 200, 400]);
      const mm = (LENGTH[c] * z) / 1000;
      const [de, en] = [num(mm, 'de'), num(mm, 'en')];
      return numeric(L(`Auf einem Foto mit ${z}-facher Vergrößerung ist die Zelle ${de} mm lang. Wie lang ist sie wirklich (in µm)?`, `On a photo magnified ${z} times the cell is ${en} mm long. How long is it really (in µm)?`), LENGTH[c], 0.5, 'µm', L(`${de} mm = ${num(mm * 1000, 'de')} µm, ${num(mm * 1000, 'de')} : ${z} = ${LENGTH[c]} µm`, `${en} mm = ${num(mm * 1000, 'en')} µm, ${num(mm * 1000, 'en')} ÷ ${z} = ${LENGTH[c]} µm`), { z, mm }, { pics: [c] });
    }
  }
});
