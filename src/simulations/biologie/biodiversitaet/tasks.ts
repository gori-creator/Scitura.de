/** Übungsaufgaben „Artenvielfalt und Naturschutz“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { MEASURES, NEEDS, type Measure } from './model';
import { M_NAMES } from './scene-mensch';
import { NAMES } from './species';

export type TaskKind = 'arten' | 'hoch' | 'hilft' | 'aussage' | 'fremd' | 'trennung' | 'vergleich' | 'ebene' | 'shannon' | 'areal' | 'zehner' | 'even' | 'deutung' | 'dichte';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['arten', 'hilft', 'hoch', 'aussage', 'vergleich', 'fremd', 'trennung'],
  erhoeht: ['ebene', 'areal', 'shannon', 'deutung', 'zehner', 'even', 'dichte'],
};

/** eine oder zwei Probeflächen mit Tieren */
export interface TaskFigure {
  plots: readonly (readonly string[])[];
}

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}

const RIGHT = [
  L('Ein Lebensraum mit vielen kleinen Strukturen bietet mehr Arten Platz.', 'A habitat with many small structures has room for more species.'),
  L('Zur biologischen Vielfalt gehören auch Unterschiede innerhalb einer Art.', 'Biodiversity also includes differences within a species.'),
  L('Stirbt eine Art überall aus, kommt sie nicht zurück.', 'If a species dies out everywhere, it does not come back.'),
  L('Nicht jede eingeführte Art schadet anderen.', 'Not every introduced species harms others.'),
  L('Auch Blüten am Wegrand helfen Insekten.', 'Flowers along a path help insects too.'),
] as const;
const WRONG = [
  L('Ein kurzer Rasen ist artenreicher als eine bunte Wiese.', 'A short lawn has more species than a colourful meadow.'),
  L('Nur große Tiere sind für ein Ökosystem wichtig.', 'Only large animals matter for an ecosystem.'),
  L('Alle eingeführten Arten verdrängen heimische Arten.', 'All introduced species displace native species.'),
  L('Artenvielfalt bedeutet, dass es von einer Art besonders viele Tiere gibt.', 'Biodiversity means that there are very many animals of one species.'),
  L('Ausgestorbene Arten entstehen nach einigen Jahren neu.', 'Extinct species arise again after a few years.'),
  L('Artenschutz ist nur in Schutzgebieten möglich.', 'Species can only be protected in nature reserves.'),
] as const;

const ALIEN: readonly Pair[] = [
  {
    q: L('Was ist eine invasive Art?', 'What is an invasive species?'),
    right: L('eine eingeführte Art, die andere Arten gefährdet', 'an introduced species that threatens other species'),
    wrong: [L('jede Art, die aus einem anderen Land stammt', 'any species that comes from another country'), L('eine Art, die im Winter wegzieht', 'a species that migrates in winter'), L('eine ausgestorbene Art', 'an extinct species')],
    why: L('Entscheidend ist der Schaden für andere Arten, nicht allein die Herkunft.', 'What counts is the harm to other species, not the origin alone.'),
  },
  {
    q: L('Das Drüsige Springkraut wächst in dichten Beständen am Bach. Warum ist das ein Problem?', 'Himalayan balsam grows in dense stands along a stream. Why is this a problem?'),
    right: L('Andere Pflanzen bekommen zu wenig Licht.', 'Other plants get too little light.'),
    wrong: [L('Es vergiftet das Wasser.', 'It poisons the water.'), L('Es frisst andere Pflanzen.', 'It eats other plants.'), L('Es vertreibt alle Bienen.', 'It drives away all bees.')],
    why: L('Die hohen Pflanzen beschatten den Boden. Bienen besuchen die Blüten sogar gern, darum fehlen sie anderen Blüten.', 'The tall plants shade the ground. Bees even like its flowers, so other flowers get fewer visits.'),
  },
  {
    q: L('Kartoffeln stammen aus Südamerika. Warum gelten sie hier nicht als invasiv?', 'Potatoes come from South America. Why are they not considered invasive here?'),
    right: L('Sie halten sich nur im Anbau und verdrängen niemanden.', 'They survive only in cultivation and displace nobody.'),
    wrong: [L('Sie sind schon immer heimisch.', 'They have always been native.'), L('Sie wachsen unter der Erde.', 'They grow underground.'), L('Nur Tiere können invasiv sein.', 'Only animals can be invasive.')],
    why: L('Frost zerstört die Knollen im Boden. Ohne Menschen halten sich Kartoffeln nicht.', 'Frost destroys the tubers in the ground. Without people potatoes do not last.'),
  },
];
const ISOLATE: readonly Pair[] = [
  {
    q: L('Eine Straße trennt zwei Teiche. In einem sterben die Frösche nach einem trockenen Sommer. Was hilft am meisten?', 'A road separates two ponds. In one the frogs die after a dry summer. What helps most?'),
    right: L('ein Tunnel, durch den Frösche vom anderen Teich einwandern', 'a tunnel through which frogs can move in from the other pond'),
    wrong: [L('ein Zaun um den leeren Teich', 'a fence around the empty pond'), L('mehr Straßenlampen', 'more street lamps'), L('abwarten, ob neue Frösche entstehen', 'waiting for new frogs to appear')],
    why: L('Leere Lebensräume werden nur besiedelt, wenn Tiere sie erreichen können.', 'Empty habitats are only recolonised if animals can reach them.'),
  },
  {
    q: L('Ein Wald wird durch Straßen in vier Stücke geteilt. Warum verschwinden Arten, obwohl kaum Bäume fehlen?', 'Roads split a forest into four pieces. Why do species vanish although hardly any trees are missing?'),
    right: L('Kleine, getrennte Bestände sterben leichter aus.', 'Small separate populations die out more easily.'),
    wrong: [L('Bäume wachsen neben Straßen nicht.', 'Trees do not grow next to roads.'), L('Straßen ziehen alle Nährstoffe aus dem Boden.', 'Roads draw all nutrients from the soil.'), L('Jedes Stück hat anderes Wetter.', 'Each piece has different weather.')],
    why: L('In jedem Stück leben weniger Tiere. Stirbt ein Bestand aus, wandert niemand nach.', 'Fewer animals live in each piece. If one population dies out, none move in.'),
  },
  {
    q: L('Wozu dienen Hecken zwischen zwei Wäldern?', 'What are hedges between two forests good for?'),
    right: L('Tiere wandern in ihrem Schutz von Wald zu Wald.', 'Animals move from forest to forest under their cover.'),
    wrong: [L('Sie halten alle Tiere im Wald fest.', 'They keep all animals inside the forest.'), L('Sie zeigen Wanderern den Weg.', 'They show hikers the way.'), L('Sie ersetzen den Wald.', 'They replace the forest.')],
    why: L('Solche Verbindungen heißen Biotopverbund. Sie geben Deckung und Nahrung unterwegs.', 'Such links are called habitat corridors. They offer cover and food on the way.'),
  },
];
const HELP: readonly { sp: string; need: BiText; why: BiText }[] = [
  { sp: 'grasfrosch', need: L('Grasfrösche legen ihren Laich in flaches Wasser.', 'Common frogs lay their spawn in shallow water.'), why: L('In einem Tümpel entwickeln sich die Kaulquappen.', 'Tadpoles develop in a pond.') },
  { sp: 'waldkauz', need: L('Der Waldkauz brütet in Baumhöhlen.', 'The tawny owl nests in tree holes.'), why: L('Große Höhlen gibt es fast nur in alten Bäumen.', 'Large holes are found almost only in old trees.') },
  { sp: 'zauneidechse', need: L('Zauneidechsen wärmen sich in der Sonne und verstecken sich in Spalten.', 'Sand lizards warm up in the sun and hide in gaps.'), why: L('Ein Steinhaufen in der Sonne bietet beides.', 'A stone pile in the sun offers both.') },
  { sp: 'honigbiene', need: L('Bienen brauchen vom Frühjahr bis zum Herbst Nektar und Pollen.', 'Bees need nectar and pollen from spring to autumn.'), why: L('Ein Blühstreifen mit vielen Pflanzenarten blüht über lange Zeit.', 'A flower strip with many plant species is in bloom for a long time.') },
  { sp: 'amsel', need: L('Die Amsel baut ihr Nest in dichte Sträucher und frisst gern Beeren.', 'The blackbird builds its nest in dense shrubs and likes berries.'), why: L('Eine Hecke bietet Nistplätze und Beeren.', 'A hedge offers nesting sites and berries.') },
  { sp: 'blaumeise', need: L('Die Blaumeise brütet in Höhlen von Bäumen.', 'The blue tit nests in holes in trees.'), why: L('Alte Bäume haben Spechthöhlen und Astlöcher.', 'Old trees have woodpecker holes and knotholes.') },
];
const LEVELS: readonly { text: BiText; k: number }[] = [
  { text: L('In einem Tal gibt es Moor, Buchenwald und Bach.', 'A valley has a bog, a beech forest and a stream.'), k: 2 },
  { text: L('Schnirkelschnecken einer Wiese haben verschieden gebänderte Gehäuse.', 'Banded snails in one meadow have shells with different bands.'), k: 0 },
  { text: L('Auf einer Wiese wachsen 45 verschiedene Blütenpflanzen.', '45 different flowering plants grow in a meadow.'), k: 1 },
  { text: L('Apfelsorten reifen zu verschiedenen Zeiten.', 'Apple varieties ripen at different times.'), k: 0 },
  { text: L('In einem Bach leben Larven von 30 Insektenarten.', 'Larvae of 30 insect species live in a stream.'), k: 1 },
  { text: L('An einer Küste liegen Dünen, Salzwiesen und Watt nebeneinander.', 'Dunes, salt marshes and mudflats lie side by side on a coast.'), k: 2 },
];
const LEVEL_NAMES = [L('genetische Vielfalt', 'genetic diversity'), L('Artenvielfalt', 'species diversity'), L('Vielfalt der Ökosysteme', 'diversity of ecosystems')] as const;
const READ: readonly Pair[] = [
  {
    q: L('Zwei Wiesen haben je 8 Arten. Der Shannon-Index ist 2,0 auf Wiese A und 1,1 auf Wiese B. Was folgt?', 'Two meadows have 8 species each. The Shannon index is 2.0 in meadow A and 1.1 in meadow B. What follows?'),
    right: L('Auf Wiese B überwiegen wenige Arten stark.', 'A few species dominate strongly in meadow B.'),
    wrong: [L('Auf Wiese B fehlen Arten.', 'Species are missing in meadow B.'), L('Wiese A ist größer.', 'Meadow A is larger.'), L('Auf Wiese A leben doppelt so viele Tiere.', 'Twice as many animals live in meadow A.')],
    why: L('Bei gleicher Artenzahl hängt der Index nur von der Gleichmäßigkeit ab.', 'With the same number of species the index depends only on the evenness.'),
  },
  {
    q: L('Warum zählt man auf mehreren kleinen Probeflächen statt auf einer?', 'Why do people count on several small plots instead of one?'),
    right: L('Zufällige Unterschiede zwischen den Stellen gleichen sich aus.', 'Random differences between the spots balance out.'),
    wrong: [L('Dann findet man sicher jede Art.', 'Then every species is found for sure.'), L('Tiere bleiben auf kleinen Flächen stehen.', 'Animals stand still on small plots.'), L('Man muss dann nicht mehr hochrechnen.', 'Then no scaling up is needed.')],
    why: L('Arten sind ungleich verteilt. Mehr Proben machen die Schätzung zuverlässiger, sicher vollständig ist sie nie.', 'Species are spread unevenly. More samples make the estimate more reliable, but it is never certain to be complete.'),
  },
  {
    q: L('Die Kurve „Arten über Fläche“ ist am Anfang steil und dann flach. Was heißt das für den Naturschutz?', 'The curve “species against area” is steep at first and then flat. What does this mean for conservation?'),
    right: L('Der Verlust der letzten Reste kostet besonders viele Arten.', 'Losing the last remnants costs especially many species.'),
    wrong: [L('Kleine Reste sind wertlos.', 'Small remnants are worthless.'), L('Die halbe Fläche hat halb so viele Arten.', 'Half the area has half the species.'), L('Große Flächen brauchen keinen Schutz.', 'Large areas need no protection.')],
    why: L('Bei kleiner Fläche ändert jeder Hektar die Artenzahl stark.', 'For a small area each hectare changes the number of species a lot.'),
  },
];
const ANIMALS = ['heuschrecke', 'honigbiene', 'schnecke', 'schmetterling', 'spinne', 'grasfrosch', 'zauneidechse'] as const;

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  switch (kind) {
    case 'arten': {
      const s = 3 + Math.floor(r() * 4);
      const sp = mix(r, ANIMALS).slice(0, s);
      const all = [...sp];
      const n = 10 + Math.floor(r() * 3);
      while (all.length < n) all.push(pick(r, sp));
      return numeric(L('Wie viele Arten leben auf dieser Probefläche?', 'How many species live on this sample plot?'), s, 0, '', L(`Es sind ${n} Tiere, aber nur ${s} Arten: ${sp.map((k) => NAMES[k]!.de).join(', ')}.`, `There are ${n} animals but only ${s} species: ${sp.map((k) => NAMES[k]!.en).join(', ')}.`), { s, n }, { plots: [mix(r, all)] });
    }
    case 'vergleich': {
      const sp = mix(r, ANIMALS).slice(0, 4) as string[];
      const even = sp.flatMap((k) => [k, k]);
      const skew = [sp[0]!, sp[0]!, sp[0]!, sp[0]!, sp[0]!, sp[1]!, sp[2]!, sp[3]!];
      const few = [sp[0]!, sp[0]!, sp[0]!, sp[0]!, sp[1]!, sp[1]!, sp[1]!, sp[1]!];
      const mode = round % 2;
      const aBetter = r() < 0.5;
      const other = mode ? few : skew;
      const good = L(`Fläche ${aBetter ? 'A' : 'B'}`, `plot ${aBetter ? 'A' : 'B'}`);
      const bad = L(`Fläche ${aBetter ? 'B' : 'A'}`, `plot ${aBetter ? 'B' : 'A'}`);
      return choice(
        L('Auf beiden Flächen leben 8 Tiere. Welche ist vielfältiger?', 'Both plots have 8 animals. Which one is more diverse?'),
        good,
        [bad, L('beide gleich', 'both the same')],
        mode ? L(`${good.de} hat vier Arten, die andere nur zwei.`, `${good.en.charAt(0).toUpperCase() + good.en.slice(1)} has four species, the other only two.`) : L('Beide haben vier Arten. Auf der einen sind sie gleich häufig, auf der anderen überwiegt eine Art. Gleichmäßig verteilt heißt vielfältiger.', 'Both have four species. In one they are equally common, in the other one species dominates. An even spread means more diverse.'),
        { mode },
        { plots: aBetter ? [mix(r, even), mix(r, other)] : [mix(r, other), mix(r, even)] },
      );
    }
    case 'hoch':
    case 'dichte': {
      const plots = pick(r, kind === 'hoch' ? [2, 4, 5] : [4, 5, 8]);
      const k = plots * (2 + Math.floor(r() * 7));
      if (kind === 'hoch') {
        const total = plots * pick(r, [5, 10, 20]);
        const a = (k / plots) * total;
        return numeric(L(`Auf ${plots} von ${total} gleich großen Feldern zählst du zusammen ${k} Grashüpfer. Wie viele leben etwa auf allen Feldern?`, `On ${plots} of ${total} equal squares you count ${k} grasshoppers in all. About how many live on all squares?`), a, 0, '', L(`${k} : ${plots} = ${k / plots} je Feld, ${k / plots} · ${total} = ${a}.`, `${k} : ${plots} = ${k / plots} per square, ${k / plots} · ${total} = ${a}.`), { plots, total, k });
      }
      const side = pick(r, [2, 0.5, 5]);
      const d = k / (plots * side * side);
      const ha = 10000;
      return numeric(L(`Auf ${plots} Probeflächen von je ${num(side, 'de')} m × ${num(side, 'de')} m wachsen zusammen ${k} Orchideen. Schätze die Anzahl je Hektar (10 000 m²).`, `On ${plots} sample plots of ${num(side, 'en')} m × ${num(side, 'en')} m each there are ${k} orchids in all. Estimate the number per hectare (10 000 m²).`), d * ha, d * ha * 0.01, '', L(`Untersuchte Fläche: ${plots} · ${num(side * side, 'de', 2)} m² = ${num(plots * side * side, 'de', 2)} m². ${k} : ${num(plots * side * side, 'de', 2)} · 10 000 ≈ ${Math.round(d * ha)}.`, `Area examined: ${plots} · ${num(side * side, 'en', 2)} m² = ${num(plots * side * side, 'en', 2)} m². ${k} : ${num(plots * side * side, 'en', 2)} · 10 000 ≈ ${Math.round(d * ha)}.`), { plots, side, k });
    }
    case 'hilft': {
      const t = HELP[(round + Math.floor(r() * 2) * 3) % HELP.length]!;
      const m = NEEDS[t.sp]![0]!;
      // Blühstreifen und späte Mahd bringen beide Blüten: nie zusammen zur Wahl
      const no = mix(r, MEASURES.filter((x: Measure) => x !== m && !(m === 'blueh' && x === 'mahd'))).slice(0, 3);
      return choice(L(`${t.need.de} Welche Maßnahme hilft am meisten?`, `${t.need.en} Which measure helps most?`), M_NAMES[m], no.map((x) => M_NAMES[x]), t.why, { sp: t.sp }, { plots: [[t.sp]] });
    }
    case 'aussage': {
      const right = RIGHT[(round + Math.floor(r() * 2)) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `The correct statement is: ${right.en}`));
    }
    case 'fremd':
    case 'trennung':
    case 'deutung': {
      const list = kind === 'fremd' ? ALIEN : kind === 'trennung' ? ISOLATE : READ;
      const t = list[round % list.length]!;
      return choice(t.q, t.right, t.wrong, t.why);
    }
    case 'ebene': {
      const t = LEVELS[round % LEVELS.length]!;
      return choice(L(`${t.text.de} Welche Ebene der Vielfalt ist das?`, `${t.text.en} Which level of diversity is this?`), LEVEL_NAMES[t.k]!, LEVEL_NAMES.filter((_, i) => i !== t.k), L(`Das ist die ${LEVEL_NAMES[t.k]!.de}. Die drei Ebenen sind Gene, Arten und Ökosysteme.`, `This is ${LEVEL_NAMES[t.k]!.en}. The three levels are genes, species and ecosystems.`), { k: t.k });
    }
    case 'shannon': {
      const s = 2 + Math.floor(r() * 9);
      const a = Math.log(s);
      return numeric(L(`Auf einer Wiese sind ${s} Arten genau gleich häufig. Wie groß ist der Shannon-Index (natürlicher Logarithmus)? Runde auf zwei Stellen.`, `In a meadow ${s} species are exactly equally common. What is the Shannon index (natural logarithm)? Round to two decimal places.`), Number(a.toFixed(2)), 0.01, '', L(`Bei gleicher Häufigkeit ist H = ln(Artenzahl) = ln ${s} ≈ ${num(a, 'de', 2)}.`, `With equal frequency H = ln(number of species) = ln ${s} ≈ ${num(a, 'en', 2)}.`), { s });
    }
    case 'areal': {
      const p = pick(r, [50, 25, 20, 10, 5]);
      const S0 = pick(r, [100, 200, 400]);
      const a = S0 * (p / 100) ** 0.25;
      return numeric(L(`Ein Wald hat ${S0} Arten. Es bleiben ${p} % der Fläche übrig. Wie viele Arten sagt S = c · Aᶻ mit z = 0,25 voraus? Runde auf Ganze.`, `A forest has ${S0} species. ${p} % of the area is left. How many species does S = c · Aᶻ with z = 0.25 predict? Round to a whole number.`), Math.round(a), 1, '', L(`${S0} · ${num(p / 100, 'de', 2)} hoch 0,25 ≈ ${Math.round(a)}. Der Verlust ist kleiner als der Flächenverlust, aber er ist da.`, `${S0} · ${num(p / 100, 'en', 2)} to the power of 0.25 ≈ ${Math.round(a)}. The loss is smaller than the loss of area, but it is there.`), { p, S0 });
    }
    case 'zehner': {
      const n = pick(r, [2000, 3000, 5000, 8000, 12000]);
      const st = Math.floor(r() * 2);
      const a = n / (st ? 1000 : 100);
      return numeric(L(`${n} Arten wurden in ein Gebiet eingeführt. Nach der groben Zehnerregel schafft je ein Zehntel die nächste Stufe (wild gefunden, eingebürgert, invasiv). Wie viele Arten werden ${st ? 'invasiv' : 'eingebürgert'}?`, `${n} species were introduced to an area. By the rough tens rule one in ten reaches the next stage (found in the wild, established, invasive). How many species become ${st ? 'invasive' : 'established'}?`), a, 0, '', L(`${n} : 10 : 10${st ? ' : 10' : ''} = ${a}.`, `${n} : 10 : 10${st ? ' : 10' : ''} = ${a}.`), { n, st });
    }
    case 'even': {
      const s = pick(r, [4, 5, 6, 8, 10]);
      const H = Number((Math.log(s) * (0.45 + r() * 0.45)).toFixed(2));
      const a = H / Math.log(s);
      return numeric(L(`Auf einer Wiese mit ${s} Arten ist der Shannon-Index H = ${num(H, 'de', 2)}. Berechne die Gleichmäßigkeit E = H : ln(Artenzahl). Runde auf zwei Stellen.`, `In a meadow with ${s} species the Shannon index is H = ${num(H, 'en', 2)}. Calculate the evenness E = H : ln(number of species). Round to two decimal places.`), Number(a.toFixed(2)), 0.01, '', L(`ln ${s} ≈ ${num(Math.log(s), 'de', 2)}, E = ${num(H, 'de', 2)} : ${num(Math.log(s), 'de', 2)} ≈ ${num(a, 'de', 2)}. Bei 1 wären alle Arten gleich häufig.`, `ln ${s} ≈ ${num(Math.log(s), 'en', 2)}, E = ${num(H, 'en', 2)} : ${num(Math.log(s), 'en', 2)} ≈ ${num(a, 'en', 2)}. At 1 all species would be equally common.`), { s, H });
    }
  }
});
