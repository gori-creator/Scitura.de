/** Übungsaufgaben „Bakterien und Viren“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { STEPS, divide } from './model';
import { PART, PART_TEXT, STEP } from './names';

export type TaskKind = 'teil' | 'teilung' | 'nebeneinander' | 'schritt' | 'antibiotikum' | 'nutzen' | 'vergleich' | 'generationen' | 'verhaeltnis' | 'schwelle' | 'reffektiv' | 'resistenz' | 'phase' | 'kuehlen';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['teil', 'teilung', 'nebeneinander', 'schritt', 'antibiotikum', 'nutzen', 'vergleich'],
  erhoeht: ['generationen', 'verhaeltnis', 'schwelle', 'reffektiv', 'resistenz', 'phase', 'kuehlen'],
};
export type TaskFigure = { pic: 'rods' | 'virus' | 'pills' | 'yog' | 'hemm' | 'dish' };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: TaskFigure['pic'];
}

const PARTS_ASKED = ['wand', 'plasmid', 'ribosom', 'kapsid', 'spikes', 'huelle'] as const;

const ANTI: readonly Pair[] = [
  { pic: 'pills', q: L('Warum hilft ein Antibiotikum nicht gegen eine Erkältung durch Viren?', 'Why does an antibiotic not help against a cold caused by viruses?'), right: L('Viren haben keine Zellwand, keine eigenen Ribosomen und keinen eigenen Stoffwechsel, die es angreifen könnte.', 'Viruses have no cell wall, no ribosomes and no metabolism of their own that it could act on.'), wrong: [L('Viren sind zu groß für das Antibiotikum.', 'Viruses are too large for the antibiotic.'), L('Viren sind immer schon resistent, weil sie Zellen sind.', 'Viruses are always resistant because they are cells.'), L('Antibiotika wirken nur auf der Haut.', 'Antibiotics work only on the skin.')], why: L('Antibiotika greifen Bauteile oder Vorgänge an, die Bakterien haben, Viren aber nicht.', 'Antibiotics act on parts or processes that bacteria have but viruses do not.') },
  { pic: 'hemm', q: L('Im Hemmhof-Test bleibt um ein Plättchen eine klare Zone. Was zeigt das?', 'In a zone test a clear ring remains around a disc. What does it show?'), right: L('Dort wachsen diese Bakterien nicht: Der Stoff hemmt sie.', 'These bacteria do not grow there: the substance inhibits them.'), wrong: [L('Dort sind besonders viele Bakterien.', 'There are especially many bacteria there.'), L('Der Stoff wirkt gegen alle Viren.', 'The substance works against all viruses.'), L('Das Plättchen ist zu klein.', 'The disc is too small.')], why: L('Je größer die klare Zone, desto stärker die Hemmung unter gleichen Bedingungen.', 'The larger the clear zone, the stronger the inhibition under the same conditions.') },
];

const USE: readonly Pair[] = [
  { pic: 'yog', q: L('Welche Leistung von Bakterien steckt im Joghurt?', 'Which work of bacteria is in yoghurt?'), right: L('Milchsäurebakterien bauen Milchzucker zu Milchsäure ab.', 'Lactic acid bacteria turn milk sugar into lactic acid.'), wrong: [L('Viren machen die Milch dick.', 'Viruses make the milk thick.'), L('Bakterien bilden Alkohol und Luftblasen.', 'Bacteria form alcohol and air bubbles.'), L('Bakterien binden Stickstoff aus der Milch.', 'Bacteria fix nitrogen from the milk.')], why: L('Die Säure lässt das Milcheiweiß gerinnen.', 'The acid makes the milk protein curdle.') },
  { q: L('Was tun die Knöllchenbakterien an Wurzeln von Klee oder Bohne?', 'What do rhizobia at the roots of clover or beans do?'), right: L('Sie binden Stickstoff aus der Luft und versorgen die Pflanze damit.', 'They fix nitrogen from the air and supply the plant with it.'), wrong: [L('Sie fressen die Wurzel auf.', 'They eat up the root.'), L('Sie bilden Zucker durch Fotosynthese.', 'They make sugar by photosynthesis.'), L('Sie verhindern die Bestäubung.', 'They prevent pollination.')], why: L('Das ist eine Symbiose: Beide haben einen Vorteil.', 'This is a symbiosis: both benefit.') },
  { q: L('Was machen Bakterien in der Kläranlage?', 'What do bacteria do in a sewage plant?'), right: L('Sie bauen Schmutzstoffe im Wasser ab.', 'They break down pollutants in the water.'), wrong: [L('Sie filtern Steine heraus.', 'They filter out stones.'), L('Sie kühlen das Wasser.', 'They cool the water.'), L('Sie färben das Wasser.', 'They colour the water.')], why: L('Im Belebtschlamm leben viele Bakterien, die die Stoffe als Nahrung nutzen.', 'Many bacteria live in activated sludge and use the substances as food.') },
];

const TRUE: readonly BiText[] = [
  L('Bakterien sind Zellen und vermehren sich selbst durch Teilung.', 'Bacteria are cells and reproduce by dividing.'),
  L('Viren können sich nur in einer Wirtszelle vermehren.', 'Viruses can reproduce only inside a host cell.'),
  L('Viele Bakterien machen nicht krank.', 'Many bacteria do not cause illness.'),
];
const FALSE: readonly BiText[] = [
  L('Viren sind sehr kleine Bakterien.', 'Viruses are very small bacteria.'),
  L('Bakterien haben einen Zellkern wie unsere Zellen.', 'Bacteria have a nucleus like our cells.'),
  L('Alle Bakterien machen krank.', 'All bacteria cause illness.'),
  L('Viren haben eigene Ribosomen.', 'Viruses have their own ribosomes.'),
  L('Ein Mensch wird selbst resistent gegen Antibiotika.', 'A person becomes resistant to antibiotics.'),
];

const RESIST: readonly Pair[] = [
  { q: L('Nach mehreren Tagen mit Antibiotikum sind fast nur noch resistente Bakterien da. Wie kommt das?', 'After several days of antibiotic there are almost only resistant bacteria left. Why?'), right: L('Resistente gab es schon vorher; die empfindlichen sterben, die resistenten bleiben und vermehren sich.', 'Resistant ones existed before; the sensitive ones die, the resistant ones remain and multiply.'), wrong: [L('Jedes Bakterium lernt während der Einnahme, sich zu wehren.', 'Each bacterium learns to defend itself while the drug is taken.'), L('Das Antibiotikum verwandelt empfindliche in resistente.', 'The antibiotic turns sensitive ones into resistant ones.'), L('Der Mensch ist resistent geworden.', 'The person has become resistant.')], why: L('Das ist Auslese (Selektion): Die Anteile in der Population verschieben sich.', 'This is selection: the shares in the population shift.') },
  { q: L('Ein Bakterium ist gegen ein Antibiotikum resistent. Wer oder was ist hier resistent?', 'A bacterium is resistant to an antibiotic. Who or what is resistant here?'), right: L('das Bakterium', 'the bacterium'), wrong: [L('der erkrankte Mensch', 'the ill person'), L('das Antibiotikum', 'the antibiotic'), L('die Körperzellen', 'the body cells')], why: L('Resistenz ist eine Eigenschaft der Bakterien. Sie kann vererbt und weitergegeben werden.', 'Resistance is a property of the bacteria. It can be inherited and passed on.') },
];

const PHASES: readonly Pair[] = [
  { pic: 'dish', q: L('Die Kurve steigt im logarithmischen Maßstab als gerade Linie. Welche Phase ist das?', 'On a logarithmic scale the curve rises as a straight line. Which phase is this?'), right: L('die Vermehrungsphase (exponentiell)', 'the growth phase (exponential)'), wrong: [L('die Anlaufphase', 'the lag phase'), L('die Stillstandsphase', 'the stationary phase'), L('die Absterbephase', 'the death phase')], why: L('In gleichen Zeiten verdoppelt sich die Zahl. Auf der Zehnerpotenz-Achse ergibt das eine Gerade.', 'In equal times the number doubles. On a power-of-ten axis this gives a straight line.') },
  { pic: 'dish', q: L('Warum steigt die Zahl in einer Nährlösung nach einiger Zeit nicht weiter?', 'Why does the number in a nutrient solution stop rising after a while?'), right: L('Nährstoffe werden knapp und Abfallstoffe häufen sich.', 'Nutrients run short and waste builds up.'), wrong: [L('Bakterien dürfen sich nur 20-mal teilen.', 'Bacteria may divide only 20 times.'), L('Die Bakterien werden zu Viren.', 'The bacteria turn into viruses.'), L('Das Wasser wird zu Zucker.', 'The water turns into sugar.')], why: L('Dann entstehen etwa so viele neue Zellen, wie absterben.', 'Then about as many new cells arise as die.') },
];

const COOL: readonly Pair[] = [
  { q: L('Warum bleiben Lebensmittel im Kühlschrank länger frisch?', 'Why does food stay fresh longer in the fridge?'), right: L('Die meisten Bakterien teilen sich bei Kälte viel langsamer oder gar nicht.', 'Most bacteria divide much more slowly or not at all in the cold.'), wrong: [L('Die Kälte tötet alle Bakterien sofort.', 'The cold kills all bacteria at once.'), L('Im Kühlschrank gibt es keine Bakterien.', 'There are no bacteria in a fridge.'), L('Bakterien verwandeln sich in Eis.', 'Bacteria turn into ice.')], why: L('Kälte bremst, sie tötet nicht unbedingt. Nach dem Aufwärmen kann die Vermehrung weitergehen.', 'Cold slows them; it does not necessarily kill. After warming, growth can continue.') },
  { q: L('Wann vermehren sich die Bakterien im Modell am schnellsten?', 'When do the bacteria in the model multiply fastest?'), right: L('bei etwa 37 °C', 'at about 37 °C'), wrong: [L('bei 4 °C', 'at 4 °C'), L('bei 80 °C', 'at 80 °C'), L('bei −20 °C', 'at −20 °C')], why: L('Viele Bakterien, die im Menschen leben, haben ihr Optimum bei Körpertemperatur. Andere Arten mögen es kälter oder heißer.', 'Many bacteria living in humans have their optimum at body temperature. Other species prefer it colder or hotter.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pic: p.pic } : undefined);
  };
  switch (kind) {
    case 'teil': {
      const id = PARTS_ASKED[(round * 5 + 1) % PARTS_ASKED.length]!;
      const others = mix(r, PARTS_ASKED.filter((x) => x !== id)).slice(0, 3);
      return choice(L(`Welches Teil ist gemeint? „${PART_TEXT[id].de}“`, `Which part is meant? “${PART_TEXT[id].en}”`), PART[id], others.map((x) => PART[x]), L(`${PART[id].de}: ${PART_TEXT[id].de}`, `${PART[id].en}: ${PART_TEXT[id].en}`), { id }, { pic: ['kapsid', 'spikes', 'huelle'].includes(id) ? 'virus' : 'rods' });
    }
    case 'teilung': {
      const g = pick(r, [20, 30]);
      const n = pick(r, [3, 4, 5, 6]);
      const min = g * n;
      const x = divide(min, g);
      return numeric(L(`Ein Bakterium teilt sich alle ${g} Minuten. Wie viele sind es nach ${min} Minuten, wenn keines stirbt?`, `A bacterium divides every ${g} minutes. How many are there after ${min} minutes if none dies?`), x, 0, '', L(`${min} : ${g} = ${n} Teilungen, also 2^${n} = ${x}`, `${min} ÷ ${g} = ${n} divisions, so 2^${n} = ${x}`), { g, n }, { pic: 'rods' });
    }
    case 'nebeneinander': {
      const len = pick(r, [1, 2, 4]);
      const cell = pick(r, [20, 40]);
      const x = cell / len;
      return numeric(L(`Eine menschliche Zelle ist ${cell} µm breit, ein Bakterium ${len} µm lang. Wie viele Bakterien passen hintereinander in die Breite der Zelle?`, `A human cell is ${cell} µm wide, a bacterium ${len} µm long. How many bacteria fit end to end across the cell?`), x, 0, '', L(`${cell} : ${len} = ${x}`, `${cell} ÷ ${len} = ${x}`), { cell, len }, { pic: 'rods' });
    }
    case 'schritt': {
      const i = (round * 2) % (STEPS.length - 1);
      const s = STEPS[i]!;
      const next = STEPS[i + 1]!;
      const wrong = mix(r, STEPS.filter((x) => x !== s && x !== next)).slice(0, 3);
      return choice(L(`Ein Virus vermehrt sich. Was folgt auf „${STEP[s].de}“?`, `A virus replicates. What follows “${STEP[s].en}”?`), STEP[next], wrong.map((x) => STEP[x]), L(`Reihenfolge: ${STEPS.map((x) => STEP[x].de).join(', ')}.`, `Order: ${STEPS.map((x) => STEP[x].en.toLowerCase()).join(', ')}.`), { i }, { pic: 'virus' });
    }
    case 'antibiotikum':
      return ask(ANTI);
    case 'nutzen':
      return ask(USE);
    case 'vergleich':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Bakterien sind Zellen. Viren sind keine Zellen und brauchen eine Wirtszelle.', 'Bacteria are cells. Viruses are not cells and need a host cell.'));
    case 'generationen': {
      const start = pick(r, [10, 50, 100]);
      const g = pick(r, [20, 30, 60]);
      const n = pick(r, [6, 8, 9, 10]);
      const min = g * n;
      const x = start * 2 ** n;
      // krumme Stunden (2,67 h) ergäben gerundet keine ganze Zahl von Teilungen
      const inHours = min % 30 === 0;
      const time = (lang: 'de' | 'en'): string => (inHours ? `${num(min / 60, lang)} ${lang === 'de' ? 'Stunden' : 'hours'}` : `${min} ${lang === 'de' ? 'Minuten' : 'minutes'}`);
      return numeric(L(`Zu Beginn sind ${start} Bakterien da, die Verdopplungszeit ist ${g} Minuten. Wie viele sind es nach ${time('de')} (ohne Grenze)?`, `At the start there are ${start} bacteria, the doubling time is ${g} minutes. How many are there after ${time('en')} (without limit)?`), x, 0, '', L(`${min} min : ${g} min = ${n} Teilungen. ${start} · 2^${n} = ${x}`, `${min} min ÷ ${g} min = ${n} divisions. ${start} × 2^${n} = ${x}`), { start, g, n }, { pic: 'dish' });
    }
    case 'verhaeltnis': {
      const b = pick(r, [1, 2, 3]);
      const vir = pick(r, [0.1, 0.05, 0.2]);
      const x = b / vir;
      const t = Math.round(x * 100) / 100;
      return numeric(L(`Ein Bakterium ist ${b} µm lang, ein Virus ${num(vir, 'de', 2)} µm groß. Wie viel mal so lang ist das Bakterium?`, `A bacterium is ${b} µm long, a virus ${num(vir, 'en', 2)} µm. How many times as long is the bacterium?`), x, 0.05, '', L(`${b} : ${num(vir, 'de', 2)} = ${num(t, 'de', 2)}`, `${b} ÷ ${num(vir, 'en', 2)} = ${num(t, 'en', 2)}`), { b, vir }, { pic: 'virus' });
    }
    case 'schwelle': {
      const r0 = pick(r, [2, 3, 4, 5, 10, 15]);
      const x = (1 - 1 / r0) * 100;
      return numeric(L(`Eine Person steckt ohne Immunität im Mittel ${r0} andere an. Ab welchem Anteil Immuner wird jede Runde kleiner? (in %, eine Nachkommastelle)`, `Without immunity one person infects ${r0} others on average. From which share of immune people does each round get smaller? (in %, one decimal)`), x, 0.1, '%', L(`1 − 1/${r0} = ${num(x, 'de', 1)} %`, `1 − 1/${r0} = ${num(x, 'en', 1)} %`), { r0 });
    }
    case 'reffektiv': {
      const r0 = pick(r, [2, 4, 5, 8, 10]);
      const p = pick(r, [20, 40, 50, 60, 80]);
      const x = (r0 * (100 - p)) / 100;
      return numeric(L(`R₀ = ${r0}, ${p} % sind immun. Wie viele steckt eine angesteckte Person jetzt im Mittel an?`, `R₀ = ${r0}, ${p} % are immune. How many does an infected person now infect on average?`), x, 0.05, '', L(`R = ${r0} · (1 − ${num(p / 100, 'de', 1)}) = ${num(x, 'de', 2)}`, `R = ${r0} × (1 − ${num(p / 100, 'en', 1)}) = ${num(x, 'en', 2)}`), { r0, p });
    }
    case 'resistenz':
      return ask(RESIST);
    case 'phase':
      return ask(PHASES);
    case 'kuehlen':
      return ask(COOL);
  }
});

