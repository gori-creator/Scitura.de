/** Übungsaufgaben „Reaktionen der Fotosynthese“: sieben Arten je Niveau, Zahlen wechseln mit der Nummer. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { ATP_PER_CO2, calvinBalance, CYCLE, lightBalance, perGlucose } from './model';

export type TaskKind = 'ort' | 'aussage' | 'ursprung' | 'kohlen' | 'farbe' | 'chroma' | 'dunkel' | 'atp' | 'umlauf' | 'wasser' | 'quanten' | 'hemm' | 'c4' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['ort', 'ursprung', 'aussage', 'kohlen', 'farbe', 'chroma', 'dunkel'],
  erhoeht: ['atp', 'umlauf', 'wasser', 'quanten', 'hemm', 'c4', 'deutung'],
};

/** Bild zur Aufgabe: die C-Ketten vor dem Schritt */
export interface TaskFigure {
  from: number;
  nFrom: number;
}

const PLACES: readonly { q: BiText; right: BiText }[] = [
  { q: L('Wo laufen die Lichtreaktionen ab?', 'Where do the light reactions take place?'), right: L('in der Thylakoidmembran', 'in the thylakoid membrane') },
  { q: L('Wo läuft der Calvin-Zyklus ab?', 'Where does the Calvin cycle take place?'), right: L('im Stroma', 'in the stroma') },
  { q: L('Wo sammeln sich bei Licht die Protonen (H⁺)?', 'Where do the protons (H⁺) collect in the light?'), right: L('im Thylakoid-Innenraum', 'in the thylakoid lumen') },
];
const PLACE_WRONG: readonly BiText[] = [L('in der Thylakoidmembran', 'in the thylakoid membrane'), L('im Stroma', 'in the stroma'), L('im Thylakoid-Innenraum', 'in the thylakoid lumen'), L('im Zellkern', 'in the cell nucleus'), L('im Mitochondrium', 'in the mitochondrion')];

interface Meaning {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}

const RIGHT: readonly BiText[] = [
  L('Der freie Sauerstoff stammt aus dem Wasser.', 'The released oxygen comes from water.'),
  L('Aus dem Calvin-Zyklus geht ein Zucker mit drei C-Atomen hervor.', 'The Calvin cycle releases a sugar with three C atoms.'),
  L('Der Calvin-Zyklus braucht ATP und NADPH aus den Lichtreaktionen.', 'The Calvin cycle needs ATP and NADPH from the light reactions.'),
  L('Grünes Licht wird von Blattfarbstoffen am schwächsten absorbiert.', 'Leaf pigments absorb green light the least.'),
  L('Fotosynthese braucht zwei Fotosysteme.', 'Photosynthesis needs two photosystems.'),
];
const WRONG: readonly BiText[] = [
  L('Der freie Sauerstoff stammt aus dem CO₂.', 'The released oxygen comes from CO₂.'),
  L('Die „Dunkelreaktion“ läuft nur nachts ab.', 'The “dark reaction” runs only at night.'),
  L('Im Calvin-Zyklus entsteht direkt Glucose.', 'The Calvin cycle makes glucose directly.'),
  L('Grünes Licht nutzt die Pflanze am besten, weil sie grün ist.', 'Plants use green light best because they are green.'),
  L('Die ATP-Synthase verbraucht Licht.', 'The ATP synthase uses up light.'),
  L('Nur Tiere haben Mitochondrien.', 'Only animals have mitochondria.'),
];

const DARK: readonly Meaning[] = [
  {
    q: L('Eine Pflanze steht plötzlich im Dunkeln. Was passiert mit dem Calvin-Zyklus?', 'A plant is suddenly in the dark. What happens to the Calvin cycle?'),
    right: L('Er bleibt bald stehen, weil ATP und NADPH fehlen.', 'It soon stops because ATP and NADPH run out.'),
    wrong: [L('Er läuft erst jetzt richtig los.', 'Only now does it really start.'), L('Er läuft die ganze Nacht weiter.', 'It carries on all night.'), L('Er bildet nun Sauerstoff.', 'It now produces oxygen.')],
    why: L('Die Lichtreaktionen liefern ATP und NADPH. Ohne Licht gehen beide schnell aus.', 'The light reactions supply ATP and NADPH. Without light both run out quickly.'),
  },
  {
    q: L('Warum ist der Name „Dunkelreaktion“ irreführend?', 'Why is the name “dark reaction” misleading?'),
    right: L('Der Calvin-Zyklus läuft am Tag, weil er Stoffe aus den Lichtreaktionen braucht.', 'The Calvin cycle runs by day because it needs substances from the light reactions.'),
    wrong: [L('Er braucht sehr starkes Licht zum Spalten von Wasser.', 'It needs very strong light to split water.'), L('Er läuft nur bei Mondlicht.', 'It runs only in moonlight.'), L('Er findet in den Wurzeln statt.', 'It takes place in the roots.')],
    why: L('Der Zyklus nimmt selbst kein Licht auf, hängt aber an den Produkten der Lichtreaktionen.', 'The cycle absorbs no light itself but depends on the products of the light reactions.'),
  },
];

const POISON: readonly Meaning[] = [
  {
    q: L('Das Unkrautmittel DCMU stoppt den Elektronentransport nach Fotosystem II. Was entsteht dann nicht mehr?', 'The weedkiller DCMU stops electron transport after photosystem II. What is no longer formed?'),
    right: L('Sauerstoff und NADPH', 'oxygen and NADPH'),
    wrong: [L('nur Wärme', 'only heat'), L('Kohlenstoffdioxid', 'carbon dioxide'), L('Chlorophyll sofort', 'chlorophyll, at once')],
    why: L('Die Elektronen kommen nicht weiter. Fotosystem II nimmt keine neuen vom Wasser, und NADP⁺ bleibt ohne Elektronen.', 'The electrons cannot move on. Photosystem II takes no new ones from water, and NADP⁺ gets none.'),
  },
  {
    q: L('Die ATP-Synthase wird blockiert, das Licht bleibt an. Was fehlt dem Calvin-Zyklus zuerst?', 'The ATP synthase is blocked and the light stays on. What does the Calvin cycle lack first?'),
    right: L('ATP', 'ATP'),
    wrong: [L('Wasser', 'water'), L('CO₂', 'CO₂'), L('Chlorophyll', 'chlorophyll')],
    why: L('Das Protonengefälle wird nicht mehr genutzt, es entsteht kein ATP.', 'The proton gradient is no longer used, so no ATP is made.'),
  },
];

const MEANING: readonly Meaning[] = [
  {
    q: L('Beim Emerson-Effekt wirken 680 nm und 700 nm zusammen stärker als einzeln. Was folgt daraus?', 'In the Emerson effect, 680 nm and 700 nm together work better than each alone. What does this show?'),
    right: L('Es arbeiten zwei Fotosysteme zusammen.', 'Two photosystems work together.'),
    wrong: [L('Nur grünes Licht wirkt.', 'Only green light works.'), L('Ein Fotosystem wird überflüssig.', 'One photosystem is not needed.'), L('Wärme ersetzt Licht.', 'Heat replaces light.')],
    why: L('Beide Fotosysteme müssen Licht bekommen, damit der Elektronenfluss gut läuft.', 'Both photosystems need light for the electrons to flow well.'),
  },
  {
    q: L('Der gerade Elektronenweg liefert je NADPH zu wenig ATP für den Calvin-Zyklus. Was hilft?', 'The linear electron path gives too little ATP per NADPH for the Calvin cycle. What helps?'),
    right: L('ein zyklischer Weg um Fotosystem I', 'a cyclic path around photosystem I'),
    wrong: [L('mehr Wasser spalten ohne Licht', 'splitting more water without light'), L('Glucose direkt veratmen im Stroma', 'respiring glucose in the stroma'), L('das CO₂ aus der Luft speichern', 'storing CO₂ from the air')],
    why: L('Im Kreislauf fließen Elektronen zurück, dabei entsteht ein Protonengefälle, aber kein NADPH und kein O₂.', 'In the cycle electrons flow back, building a proton gradient but no NADPH and no O₂.'),
  },
  {
    q: L('Mais schließt an heißen Tagen die Spaltöffnungen weiter und wächst trotzdem gut. Warum?', 'On hot days maize closes its stomata more and still grows well. Why?'),
    right: L('PEP-Carboxylase bindet auch wenig CO₂ sehr gut.', 'PEP carboxylase binds CO₂ well even when there is little.'),
    wrong: [L('Mais braucht kein CO₂.', 'Maize needs no CO₂.'), L('Mais macht nachts Fotosynthese.', 'Maize photosynthesises at night.'), L('Mais hat keine Rubisco.', 'Maize has no Rubisco.')],
    why: L('Die Säure mit vier C-Atomen bringt das CO₂ in die Bündelscheide, dort ist es angereichert.', 'The four-carbon acid carries the CO₂ into the bundle sheath, where it is concentrated.'),
  },
];

const COLOURS: readonly { q: BiText; right: BiText; wrong: readonly BiText[]; why: BiText }[] = [
  {
    q: L('Welches Licht absorbieren die Blattfarbstoffe am schwächsten?', 'Which light do the leaf pigments absorb the least?'),
    right: L('grünes', 'green'),
    wrong: [L('blaues', 'blue'), L('rotes', 'red'), L('violettes', 'violet')],
    why: L('Von grünem Licht wird mehr zurückgeworfen oder durchgelassen. Deshalb sehen Blätter grün aus.', 'More of the green light is reflected or passed through. That is why leaves look green.'),
  },
  {
    q: L('In Engelmanns Versuch sammeln sich Bakterien an manchen Stellen der Alge. Warum?', 'In Engelmann’s experiment bacteria gather at certain places of the alga. Why?'),
    right: L('Dort entsteht am meisten Sauerstoff.', 'Most oxygen is formed there.'),
    wrong: [L('Dort ist es am wärmsten.', 'It is warmest there.'), L('Dort ist die Alge am dicksten.', 'The alga is thickest there.'), L('Dort gibt es kein Licht.', 'There is no light there.')],
    why: L('Die Bakterien brauchen Sauerstoff. Sie zeigen, wo die Fotosynthese am stärksten läuft: im blauen und im roten Licht.', 'The bacteria need oxygen. They show where photosynthesis is strongest: in blue and red light.'),
  },
];

const ORDER = [L('Carotin', 'carotene'), L('Chlorophyll a', 'chlorophyll a'), L('Chlorophyll b', 'chlorophyll b')] as const;

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, t) => {
  const { r, round, choice, numeric } = t;
  const meaning = (list: readonly Meaning[]) => {
    const i = (round + t.n) % list.length;
    const m = list[i]!;
    return choice(m.q, m.right, m.wrong, m.why, { item: i });
  };
  switch (kind) {
    case 'ort': {
      const p = PLACES[(round + t.n) % PLACES.length]!;
      return choice(p.q, p.right, mix(r, PLACE_WRONG.filter((w) => w.de !== p.right.de)).slice(0, 3), L(`Richtig ist: ${p.right.de}.`, `Correct: ${p.right.en}.`), { place: p.right.de });
    }
    case 'aussage': {
      const right = RIGHT[(round * 2 + t.n) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'ursprung': {
      const water = (round + t.n) % 2 === 0;
      return choice(
        water
          ? L('Man gibt Pflanzen Wasser mit schwerem Sauerstoff (¹⁸O). Wo findet man ihn zuerst wieder?', 'Plants get water containing heavy oxygen (¹⁸O). Where is it found first?')
          : L('Man gibt Pflanzen CO₂ mit schwerem Sauerstoff (¹⁸O). Wo findet man ihn nicht?', 'Plants get CO₂ containing heavy oxygen (¹⁸O). Where is it not found?'),
        L('im freigesetzten Gas O₂', 'in the released O₂ gas'),
        water
          ? [L('im Zucker', 'in the sugar'), L('im CO₂', 'in CO₂'), L('im Stickstoff der Luft', 'in the nitrogen of the air')]
          : [L('im Zucker', 'in the sugar'), L('in neu gebildetem Wasser', 'in newly formed water'), L('in Stoffen des Calvin-Zyklus', 'in substances of the Calvin cycle')],
        L('Der Sauerstoff des Gases stammt aus der Spaltung von Wasser.', 'The oxygen of the gas comes from splitting water.'),
        { water: water ? 1 : 0 },
      );
    }
    case 'kohlen': {
      const cases = [
        { f: { from: 5, nFrom: 1 }, q: L('Ein CO₂ kommt dazu. Wie viele Moleküle mit 3 C-Atomen entstehen aus einem RuBP (5 C)?', 'One CO₂ is added. How many 3-carbon molecules form from one RuBP (5 C)?'), a: 2, why: L('5 + 1 = 6 C-Atome, also zwei Moleküle mit je 3.', '5 + 1 = 6 C atoms, so two molecules of 3.') },
        { f: { from: 3, nFrom: CYCLE.back.count }, q: L('Fünf G3P (je 3 C) werden zurückgebildet. Wie viele RuBP (je 5 C) entstehen?', 'Five G3P (3 C each) are recycled. How many RuBP (5 C each) form?'), a: 3, why: L('5 · 3 = 15 C-Atome, 15 : 5 = 3.', '5 · 3 = 15 C atoms, 15 ÷ 5 = 3.') },
      ] as const;
      const c = cases[(round + t.n) % cases.length]!;
      return numeric(c.q, c.a, 0, '', c.why, { i: (round + t.n) % cases.length }, c.f);
    }
    case 'farbe': {
      const c = COLOURS[(round + t.n) % COLOURS.length]!;
      return choice(c.q, c.right, c.wrong, c.why, { i: (round + t.n) % COLOURS.length });
    }
    case 'chroma': {
      const i = (round + t.n) % 2;
      const q = i === 0
        ? L('Papierchromatografie mit unpolarem Laufmittel: Welcher der drei Farbstoffe läuft am weitesten?', 'Paper chromatography with a non-polar solvent: which of the three pigments travels farthest?')
        : L('Welcher der drei Farbstoffe bleibt im selben Versuch am weitesten unten?', 'Which of the three pigments stays lowest in the same experiment?');
      const right = i === 0 ? ORDER[0] : ORDER[2];
      return choice(q, right, [...ORDER.filter((o) => o !== right), L('alle gleich weit', 'all equally far')], L('Von oben nach unten: Carotin, Chlorophyll a, Chlorophyll b.', 'From top to bottom: carotene, chlorophyll a, chlorophyll b.'), { i });
    }
    case 'dunkel':
      return meaning(DARK);
    case 'atp': {
      const g = pick(r, [1, 2, 3, 5, 10] as const);
      const b = perGlucose(g);
      const nadph = r() < 0.5;
      return numeric(
        nadph
          ? L(`Wie viele NADPH braucht der Calvin-Zyklus für ${g} ${g === 1 ? 'Molekül' : 'Moleküle'} Glucose?`, `How many NADPH does the Calvin cycle need for ${g} ${g === 1 ? 'molecule' : 'molecules'} of glucose?`)
          : L(`Wie viele ATP braucht der Calvin-Zyklus für ${g} ${g === 1 ? 'Molekül' : 'Moleküle'} Glucose?`, `How many ATP does the Calvin cycle need for ${g} ${g === 1 ? 'molecule' : 'molecules'} of glucose?`),
        nadph ? b.nadph : b.atp,
        0,
        '',
        nadph ? L(`Je Glucose 6 CO₂ und je CO₂ 2 NADPH: ${g} · 12 = ${b.nadph}.`, `6 CO₂ per glucose and 2 NADPH per CO₂: ${g} · 12 = ${b.nadph}.`) : L(`Je Glucose 6 CO₂ und je CO₂ 3 ATP: ${g} · 18 = ${b.atp}.`, `6 CO₂ per glucose and 3 ATP per CO₂: ${g} · 18 = ${b.atp}.`),
        { g, nadph: nadph ? 1 : 0 },
      );
    }
    case 'umlauf': {
      const n = pick(r, [3, 6, 9, 12, 15, 30] as const);
      const b = calvinBalance(n);
      return numeric(L(`Wie viele G3P verlassen den Calvin-Zyklus nach ${n} Umdrehungen (je Umdrehung ein CO₂)?`, `How many G3P leave the Calvin cycle after ${n} turns (one CO₂ per turn)?`), b.g3p, 0, '', L(`${n} CO₂ sind ${n} C-Atome. ${n} : 3 = ${b.g3p} G3P.`, `${n} CO₂ are ${n} C atoms. ${n} ÷ 3 = ${b.g3p} G3P.`), { n });
    }
    case 'wasser': {
      const o = pick(r, [1, 2, 3, 6, 12] as const);
      const b = lightBalance(2 * o);
      return numeric(L(`Wie viele Wassermoleküle werden gespalten, damit ${o} O₂ frei werden?`, `How many water molecules are split to release ${o} O₂?`), b.water, 0, '', L(`2 H₂O → O₂ + 4 H⁺ + 4 e⁻. Also ${o} · 2 = ${b.water}.`, `2 H₂O → O₂ + 4 H⁺ + 4 e⁻. So ${o} · 2 = ${b.water}.`), { o });
    }
    case 'quanten': {
      const o = pick(r, [1, 2, 3, 6] as const);
      const b = lightBalance(2 * o);
      return numeric(L(`Für jedes O₂ sind im Modell acht Lichtquanten nötig. Wie viele NADPH entstehen, wenn ${b.photons} Lichtquanten aufgenommen werden?`, `In the model, eight light quanta are needed per O₂. How many NADPH form when ${b.photons} light quanta are absorbed?`), b.nadph, 0, '', L(`${b.photons} : 8 = ${o} O₂. Je O₂ zwei NADPH: ${b.nadph}.`, `${b.photons} ÷ 8 = ${o} O₂. Two NADPH per O₂: ${b.nadph}.`), { o, photons: b.photons });
    }
    case 'hemm':
      return meaning(POISON);
    case 'c4': {
      const n = pick(r, [6, 12, 30, 60] as const);
      const diff = n * (ATP_PER_CO2.c4 - ATP_PER_CO2.c3);
      return numeric(L(`Je CO₂ braucht eine C3-Pflanze 3 ATP, eine C4-Pflanze 5 ATP. Wie viele ATP braucht die C4-Pflanze für ${n} CO₂ mehr?`, `Per CO₂ a C3 plant needs 3 ATP and a C4 plant 5 ATP. How many more ATP does the C4 plant need for ${n} CO₂?`), diff, 0, '', L(`${n} · (5 − 3) = ${num(diff, 'de')}.`, `${n} · (5 − 3) = ${num(diff, 'en')}.`), { n });
    }
    case 'deutung':
      return meaning(MEANING);
  }
});
