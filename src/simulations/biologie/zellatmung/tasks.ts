/** Übungsaufgaben „Zellatmung und Gärung“: sieben Arten je Niveau, Zahlen wechseln mit der Nummer. */
import { L, num, pick, mix, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { ATP_KJ, carriers, chainAtp, GLUCOSE_KJ, PROTONS, STAGE_YIELD, totalAtp } from './model';

export type TaskKind = 'ort' | 'aussage' | 'atp' | 'bild' | 'sauer' | 'hefe' | 'reihe' | 'kette' | 'faktor' | 'nad' | 'gas' | 'wirkung' | 'deutung' | 'protonen';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['ort', 'atp', 'aussage', 'bild', 'sauer', 'hefe', 'reihe'],
  erhoeht: ['kette', 'nad', 'faktor', 'deutung', 'gas', 'wirkung', 'protonen'],
};

/** Bild zur Aufgabe: Ketten aus C-Atomen vor und nach einem Schritt */
export interface TaskFigure {
  from: readonly number[];
  to: readonly number[];
  co2: number;
}

const STEPS: readonly { name: BiText; place: BiText }[] = [
  { name: L('die Glykolyse', 'glycolysis'), place: L('im Zellplasma', 'in the cytoplasm') },
  { name: L('der Citratzyklus', 'the citric acid cycle'), place: L('in der Matrix des Mitochondriums', 'in the matrix of the mitochondrion') },
  { name: L('die Atmungskette', 'the respiratory chain'), place: L('an der Innenmembran des Mitochondriums', 'at the inner membrane of the mitochondrion') },
];
const CHLORO = L('in den Chloroplasten', 'in the chloroplasts');

const RIGHT: readonly BiText[] = [
  L('Auch Pflanzen betreiben Zellatmung.', 'Plants carry out cellular respiration too.'),
  L('Die Glykolyse läuft auch ohne Sauerstoff.', 'Glycolysis also runs without oxygen.'),
  L('Das ausgeatmete CO₂ stammt aus den Nährstoffen.', 'The CO₂ we breathe out comes from nutrients.'),
  L('Ein Teil der Energie wird bei der Zellatmung zu Wärme.', 'Part of the energy becomes heat in cellular respiration.'),
  L('Der eingeatmete Sauerstoff wird in der Zelle zu Wasser.', 'The oxygen we breathe in becomes water in the cell.'),
  L('Hefe kann mit und ohne Sauerstoff leben.', 'Yeast can live with and without oxygen.'),
];
const WRONG: readonly BiText[] = [
  L('Pflanzen betreiben nur Fotosynthese, keine Zellatmung.', 'Plants only carry out photosynthesis, not respiration.'),
  L('Zellatmung ist dasselbe wie Ein- und Ausatmen.', 'Cellular respiration is the same as breathing in and out.'),
  L('Aus dem eingeatmeten Sauerstoff wird direkt CO₂.', 'The oxygen we breathe in turns directly into CO₂.'),
  L('Bei der Gärung entsteht mehr ATP als bei der Zellatmung.', 'Fermentation makes more ATP than respiration.'),
  L('ATP ist ein Zucker, den wir essen.', 'ATP is a sugar that we eat.'),
  L('Zellatmung findet nur in der Lunge statt.', 'Cellular respiration takes place only in the lungs.'),
  L('Bei der Zellatmung geht Energie verloren und verschwindet.', 'In cellular respiration energy is lost and disappears.'),
];

const PICTURES: readonly (TaskFigure & { right: number; why: BiText })[] = [
  { from: [6], to: [3, 3], co2: 0, right: 0, why: L('Aus einer Kette mit sechs C-Atomen werden zwei mit je drei: Glucose wird zu zwei Pyruvat.', 'One chain with six C atoms becomes two with three each: glucose turns into two pyruvate.') },
  { from: [3, 3], to: [3, 3], co2: 0, right: 1, why: L('Die Zahl der C-Atome bleibt gleich, und es entsteht kein CO₂: Pyruvat wird zu Milchsäure.', 'The number of C atoms stays the same and no CO₂ forms: pyruvate turns into lactic acid.') },
  { from: [3, 3], to: [2, 2], co2: 2, right: 2, why: L('Jedes Pyruvat verliert ein CO₂. Das Endprodukt Ethanol hat zwei C-Atome.', 'Each pyruvate loses one CO₂. The end product ethanol has two C atoms.') },
];
const PIC_NAMES = [L('Glykolyse', 'glycolysis'), L('Milchsäuregärung', 'lactic acid fermentation'), L('alkoholische Gärung', 'alcoholic fermentation'), L('Atmungskette', 'respiratory chain')] as const;

interface Meaning {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}
const LACK: readonly Meaning[] = [
  {
    q: L('Warum brauchen wir Sauerstoff zum Leben?', 'Why do we need oxygen to live?'),
    right: L('Er nimmt am Ende der Atmungskette die Elektronen auf.', 'It takes up the electrons at the end of the respiratory chain.'),
    wrong: [L('Aus ihm bestehen die ATP-Moleküle.', 'ATP molecules are made of it.'), L('Er spaltet die Glucose in der Glykolyse.', 'It splits glucose in glycolysis.'), L('Er wird in CO₂ umgewandelt.', 'It is turned into CO₂.')],
    why: L('Ohne Sauerstoff staut sich die Atmungskette. Dann fehlt der größte Teil des ATP.', 'Without oxygen the respiratory chain jams. Then most of the ATP is missing.'),
  },
  {
    q: L('Was geschieht mit Hefe in einer verschlossenen Flasche mit Zuckerlösung, wenn der Sauerstoff verbraucht ist?', 'What happens to yeast in a closed bottle of sugar solution when the oxygen is used up?'),
    right: L('Sie stellt auf alkoholische Gärung um.', 'It switches to alcoholic fermentation.'),
    wrong: [L('Sie stirbt sofort.', 'It dies at once.'), L('Sie beginnt mit Fotosynthese.', 'It starts photosynthesis.'), L('Sie bildet Milchsäure.', 'It makes lactic acid.')],
    why: L('Hefe gewinnt ATP dann durch Gärung. Dabei entstehen Ethanol und CO₂.', 'Yeast then gets its ATP by fermentation. Ethanol and CO₂ are formed.'),
  },
  {
    q: L('Warum atmet man nach einem Sprint noch eine Weile schneller?', 'Why do you keep breathing faster for a while after a sprint?'),
    right: L('Der Körper füllt Vorräte wieder auf und verwertet das Lactat.', 'The body refills its stores and uses up the lactate.'),
    wrong: [L('Der Körper speichert Sauerstoff für den nächsten Tag.', 'The body stores oxygen for the next day.'), L('Die Lunge bildet jetzt ATP für die Muskeln.', 'The lungs now make ATP for the muscles.'), L('Die Muskeln machen Fotosynthese.', 'The muscles carry out photosynthesis.')],
    why: L('Kreatinphosphat wird neu gebildet, Lactat wird veratmet oder in der Leber wieder zu Glucose. Beides braucht Sauerstoff.', 'Creatine phosphate is rebuilt, lactate is respired or turned back into glucose in the liver. Both need oxygen.'),
  },
];

const NAD: readonly Meaning[] = [
  {
    q: L('Die Gärung nach der Glykolyse liefert selbst kein ATP. Wozu ist sie trotzdem nötig?', 'The steps after glycolysis in fermentation make no ATP themselves. Why are they still needed?'),
    right: L('Sie bildet NAD⁺ zurück, das die Glykolyse braucht.', 'They regenerate NAD⁺, which glycolysis needs.'),
    wrong: [L('Sie erzeugt Sauerstoff.', 'They produce oxygen.'), L('Sie baut Glucose auf.', 'They build up glucose.'), L('Sie pumpt Protonen durch die Membran.', 'They pump protons across the membrane.')],
    why: L('Ohne NAD⁺ steht die Glykolyse still, und die 2 ATP je Glucose entfallen.', 'Without NAD⁺ glycolysis stops, and the 2 ATP per glucose are missing.'),
  },
  {
    q: L('Welcher Stoff nimmt bei der Milchsäuregärung die Elektronen vom NADH auf?', 'Which substance takes the electrons from NADH in lactic acid fermentation?'),
    right: L('Pyruvat', 'pyruvate'),
    wrong: [L('Sauerstoff', 'oxygen'), L('Kohlenstoffdioxid', 'carbon dioxide'), L('ATP', 'ATP')],
    why: L('Pyruvat wird dabei zu Lactat. Bei der Zellatmung übernimmt am Ende Sauerstoff diese Aufgabe.', 'Pyruvate becomes lactate. In respiration oxygen takes over this role at the end.'),
  },
  {
    q: L('Welcher Stoff nimmt bei der alkoholischen Gärung die Elektronen vom NADH auf?', 'Which substance takes the electrons from NADH in alcoholic fermentation?'),
    right: L('Ethanal (Acetaldehyd)', 'ethanal (acetaldehyde)'),
    wrong: [L('Glucose', 'glucose'), L('Sauerstoff', 'oxygen'), L('Ethanol', 'ethanol')],
    why: L('Pyruvat verliert erst CO₂ und wird zu Ethanal. Dieses nimmt die Elektronen auf und wird zu Ethanol.', 'Pyruvate first loses CO₂ and becomes ethanal. This takes up the electrons and becomes ethanol.'),
  },
];

const MEANING: readonly Meaning[] = [
  {
    q: L('Ein Stoff macht die Innenmembran durchlässig für Protonen. Was folgt?', 'A substance makes the inner membrane permeable to protons. What follows?'),
    right: L('weniger ATP, mehr Wärme', 'less ATP, more heat'),
    wrong: [L('mehr ATP, weniger Wärme', 'more ATP, less heat'), L('kein Sauerstoffverbrauch mehr', 'no more oxygen use'), L('mehr ATP und mehr Wärme', 'more ATP and more heat')],
    why: L('Die Protonen umgehen die ATP-Synthase. Die Elektronenkette läuft weiter, ihre Energie wird zu Wärme.', 'The protons bypass the ATP synthase. The electron chain keeps running, and its energy becomes heat.'),
  },
  {
    q: L('Ein Gift blockiert den letzten Komplex der Atmungskette. Was geschieht zuerst?', 'A poison blocks the last complex of the respiratory chain. What happens first?'),
    right: L('Die Elektronen stauen sich, das Protonengefälle bricht zusammen.', 'The electrons back up and the proton gradient collapses.'),
    wrong: [L('Die Zelle bildet mehr CO₂.', 'The cell makes more CO₂.'), L('Die ATP-Synthase arbeitet schneller.', 'The ATP synthase works faster.'), L('Die Glykolyse hat kein Substrat mehr.', 'Glycolysis has no substrate left.')],
    why: L('Der Sauerstoff kann die Elektronen nicht mehr aufnehmen. Ohne Pumpen gibt es kein Gefälle und kein ATP aus der Kette.', 'Oxygen can no longer take up the electrons. Without pumping there is no gradient and no ATP from the chain.'),
  },
  {
    q: L('Hefe mit viel Sauerstoff verbraucht für das gleiche ATP weniger Glucose als ohne. Warum?', 'With plenty of oxygen yeast uses less glucose for the same amount of ATP than without. Why?'),
    right: L('Die Zellatmung liefert je Glucose viel mehr ATP.', 'Respiration yields much more ATP per glucose.'),
    wrong: [L('Sauerstoff ersetzt die Glucose.', 'Oxygen replaces glucose.'), L('Die Hefe braucht dann kein ATP.', 'The yeast then needs no ATP.'), L('Die Glykolyse entfällt.', 'Glycolysis is skipped.')],
    why: L('Etwa 30 statt 2 ATP je Glucose. Diese Beobachtung heißt Pasteur-Effekt.', 'About 30 instead of 2 ATP per glucose. This observation is called the Pasteur effect.'),
  },
  {
    q: L('Warum haben Herzmuskelzellen besonders viele Mitochondrien?', 'Why do heart muscle cells have so many mitochondria?'),
    right: L('Sie brauchen ununterbrochen viel ATP.', 'They need a lot of ATP all the time.'),
    wrong: [L('Sie speichern darin Blut.', 'They store blood in them.'), L('Sie betreiben dort Glykolyse.', 'They carry out glycolysis there.'), L('Sie bilden darin Sauerstoff.', 'They make oxygen in them.')],
    why: L('Das Herz arbeitet ein Leben lang ohne Pause und deckt seinen Bedarf fast nur durch Zellatmung.', 'The heart works for a whole lifetime without a break and meets its needs almost entirely by respiration.'),
  },
];

const ORDER = ['Glykolyse', 'Abspaltung von CO₂', 'Citratzyklus', 'Atmungskette'] as const;
const ORDER_EN = ['glycolysis', 'removal of CO₂', 'citric acid cycle', 'respiratory chain'] as const;

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, t) => {
  const { r, round, choice, numeric } = t;
  const meaning = (list: readonly Meaning[]) => {
    const m = list[round % list.length]!;
    return choice(m.q, m.right, m.wrong, m.why, { item: round % list.length });
  };
  switch (kind) {
    case 'ort': {
      const s = STEPS[(round + t.n) % STEPS.length]!;
      return choice(
        L(`Wo läuft ${s.name.de} ab?`, `Where does ${s.name.en} take place?`),
        s.place,
        [...STEPS.filter((x) => x !== s).map((x) => x.place), CHLORO],
        L(`${s.name.de.charAt(0).toUpperCase()}${s.name.de.slice(1)} läuft ${s.place.de} ab.`, `${s.name.en.charAt(0).toUpperCase()}${s.name.en.slice(1)} takes place ${s.place.en}.`),
        { place: s.place.de },
      );
    }
    case 'atp': {
      const n = pick(r, [3, 4, 5, 6, 8, 10, 12, 20] as const);
      const air = r() < 0.5;
      const per = air ? 32 : 2;
      return numeric(
        air
          ? L(`Eine Zelle veratmet ${n} Glucosemoleküle mit Sauerstoff. Rechne mit 32 ATP je Glucose. Wie viele ATP entstehen?`, `A cell respires ${n} glucose molecules with oxygen. Use 32 ATP per glucose. How many ATP are made?`)
          : L(`Eine Hefezelle vergärt ${n} Glucosemoleküle ohne Sauerstoff. Je Glucose entstehen 2 ATP. Wie viele ATP sind es zusammen?`, `A yeast cell ferments ${n} glucose molecules without oxygen. Each glucose gives 2 ATP. How many ATP is that in total?`),
        n * per,
        0,
        'ATP',
        L(`${n} · ${per} = ${n * per} ATP.`, `${n} · ${per} = ${n * per} ATP.`),
        { n, per },
      );
    }
    case 'aussage': {
      const right = RIGHT[(round * 5 + t.n) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'bild': {
      const i = (round + t.n) % PICTURES.length;
      const p = PICTURES[i]!;
      return choice(
        L('Die Kugeln sind C-Atome. Welcher Vorgang ist gezeigt?', 'The balls are C atoms. Which process is shown?'),
        PIC_NAMES[p.right]!,
        PIC_NAMES.filter((_, k) => k !== p.right),
        p.why,
        { i },
        { from: p.from, to: p.to, co2: p.co2 },
      );
    }
    case 'sauer':
      return meaning(LACK);
    case 'hefe': {
      const cases = [
        [L('bei 35 °C mit Zucker', 'at 35 °C with sugar'), [L('bei 5 °C mit Zucker', 'at 5 °C with sugar'), L('bei 35 °C ohne Zucker', 'at 35 °C without sugar'), L('bei 70 °C mit Zucker', 'at 70 °C with sugar')], L('Hefe braucht Zucker und Wärme. Bei 5 °C arbeitet sie sehr langsam, bei 70 °C sind ihre Enzyme zerstört.', 'Yeast needs sugar and warmth. At 5 °C it works very slowly, at 70 °C its enzymes are destroyed.')],
        [L('bei 30 °C mit 2 g Zucker', 'at 30 °C with 2 g of sugar'), [L('bei 30 °C mit 0 g Zucker', 'at 30 °C with 0 g of sugar'), L('bei 10 °C mit 2 g Zucker', 'at 10 °C with 2 g of sugar'), L('bei 65 °C mit 2 g Zucker', 'at 65 °C with 2 g of sugar')], L('Nur in dieser Flasche hat die Hefe Zucker und eine günstige Temperatur.', 'Only in this bottle does the yeast have sugar and a suitable temperature.')],
      ] as const;
      const c = cases[round % cases.length]!;
      return choice(L('Vier Flaschen mit gleich viel Hefe tragen einen Luftballon. In welcher wird er in einer Stunde am größten?', 'Four bottles with equal amounts of yeast each carry a balloon. In which one is it largest after one hour?'), c[0], c[1], c[2], { i: round % cases.length });
    }
    case 'reihe': {
      const k = 1 + ((round + t.n) % 3);
      return choice(
        L(`Welcher Schritt der Zellatmung folgt auf „${ORDER[k - 1]}“?`, `Which step of respiration follows “${ORDER_EN[k - 1]}”?`),
        L(ORDER[k]!, ORDER_EN[k]!),
        ORDER.flatMap((x, i) => (i === k || i === k - 1 ? [] : [L(x, ORDER_EN[i]!)])),
        L(`Reihenfolge: ${ORDER.join(', ')}.`, `Order: ${ORDER_EN.join(', ')}.`),
        { k },
      );
    }
    case 'kette': {
      const a = pick(r, [2, 4, 6, 8, 10] as const);
      const b = pick(r, [0, 1, 2, 4] as const);
      const x = chainAtp(a, b, 'neu');
      return numeric(
        L(`In der Atmungskette liefert ein NADH etwa 2,5 ATP, ein FADH₂ etwa 1,5 ATP. Wie viele ATP entstehen aus ${a} NADH und ${b} FADH₂?`, `In the respiratory chain one NADH yields about 2.5 ATP, one FADH₂ about 1.5 ATP. How many ATP are made from ${a} NADH and ${b} FADH₂?`),
        x,
        0.01,
        'ATP',
        L(`${a} · 2,5 + ${b} · 1,5 = ${num(x, 'de')} ATP.`, `${a} · 2.5 + ${b} · 1.5 = ${num(x, 'en')} ATP.`),
        { a, b },
      );
    }
    case 'nad':
      return meaning(NAD);
    case 'faktor': {
      const n = pick(r, [2, 3, 5, 10] as const);
      const all = totalAtp('neu');
      return numeric(
        L(`Eine Zelle gewinnt aus ${n} Glucosemolekülen durch Zellatmung je ${all} ATP. Wie viele Glucosemoleküle müsste sie für ebenso viel ATP vergären (2 ATP je Glucose)?`, `A cell gains ${all} ATP from each of ${n} glucose molecules by respiration. How many glucose molecules would it have to ferment for as much ATP (2 ATP per glucose)?`),
        (n * all) / 2,
        0,
        '',
        L(`${n} · ${all} = ${n * all} ATP. ${n * all} : 2 = ${(n * all) / 2} Glucosemoleküle.`, `${n} · ${all} = ${n * all} ATP. ${n * all} ÷ 2 = ${(n * all) / 2} glucose molecules.`),
        { n, all },
      );
    }
    case 'deutung':
      return meaning(MEANING);
    case 'gas': {
      const m = pick(r, [1.8, 3.6, 5.4, 9, 18, 36] as const);
      const x = (m / 180) * 2 * 24;
      return numeric(
        L(`C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂. Hefe vergärt ${num(m, 'de')} g Glucose (180 g/mol) vollständig. Wie viel Liter CO₂ entstehen bei 24 L/mol?`, `C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂. Yeast ferments ${num(m, 'en')} g of glucose (180 g/mol) completely. How many litres of CO₂ form at 24 L/mol?`),
        x,
        0.006,
        'L',
        L(`${num(m, 'de')} g : 180 g/mol = ${num(m / 180, 'de', 3)} mol Glucose, also ${num(m / 90, 'de', 3)} mol CO₂. Mal 24 L/mol: ${num(x, 'de', 2)} L.`, `${num(m, 'en')} g ÷ 180 g/mol = ${num(m / 180, 'en', 3)} mol of glucose, so ${num(m / 90, 'en', 3)} mol of CO₂. Times 24 L/mol: ${num(x, 'en', 2)} L.`),
        { m },
      );
    }
    case 'wirkung': {
      const n = pick(r, [2, 30, 32, 38] as const);
      const x = ((n * ATP_KJ) / GLUCOSE_KJ) * 100;
      return numeric(
        L(`1 mol Glucose enthält ${GLUCOSE_KJ} kJ nutzbare Energie, 1 mol ATP speichert ${num(ATP_KJ, 'de')} kJ. Wie viel Prozent der Energie stecken in ${n} mol ATP? Runde auf eine Nachkommastelle.`, `1 mol of glucose holds ${GLUCOSE_KJ} kJ of usable energy, 1 mol of ATP stores ${num(ATP_KJ, 'en')} kJ. What percentage of the energy is in ${n} mol of ATP? Round to one decimal place.`),
        x,
        0.06,
        '%',
        L(`${n} · ${num(ATP_KJ, 'de')} kJ = ${num(n * ATP_KJ, 'de')} kJ. ${num(n * ATP_KJ, 'de')} : ${GLUCOSE_KJ} ≈ ${num(x, 'de')} %. Der Rest wird zu Wärme oder bleibt in den Endprodukten.`, `${n} · ${num(ATP_KJ, 'en')} kJ = ${num(n * ATP_KJ, 'en')} kJ. ${num(n * ATP_KJ, 'en')} ÷ ${GLUCOSE_KJ} ≈ ${num(x, 'en')} %. The rest becomes heat or stays in the end products.`),
        { n },
      );
    }
    case 'protonen': {
      const s = carriers();
      const a = pick(r, [s.nadh, STAGE_YIELD[3].nadh, 4, 2] as const);
      const b = pick(r, [0, s.fadh2] as const);
      const h = a * PROTONS.nadh + b * PROTONS.fadh2;
      return numeric(
        L(`Je NADH werden 10 Protonen gepumpt, je FADH₂ 6. Für ein ATP fließen 4 Protonen zurück. Wie viele ATP ergeben ${a} NADH und ${b} FADH₂?`, `Per NADH 10 protons are pumped, per FADH₂ 6. For one ATP 4 protons flow back. How many ATP do ${a} NADH and ${b} FADH₂ give?`),
        h / PROTONS.perAtp,
        0.01,
        'ATP',
        L(`${a} · 10 + ${b} · 6 = ${h} Protonen. ${h} : 4 = ${num(h / 4, 'de')} ATP.`, `${a} · 10 + ${b} · 6 = ${h} protons. ${h} ÷ 4 = ${num(h / 4, 'en')} ATP.`),
        { a, b },
      );
    }
  }
});
