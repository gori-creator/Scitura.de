/**
 * Übungsaufgaben „Verbrennung und Oxidation“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar).
 */
import { burnTime, copperFor, ELEMENT, ELEMENTS, o2Share, oxideBalance, rng, syringeVolume, type ElementId, type Localized } from './model';

export const TASK_COUNT = 12;

export interface QuizTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

const L = (de: string, en: string): Localized => ({ de, en });

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');
/** Text mit Zahlen in beiden Sprachen */
const T = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(de), en: enText(en) });

const sub = (f: string) => f.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);

const CONDITIONS = [L('Brennstoff', 'fuel'), L('Sauerstoff', 'oxygen'), L('Zündtemperatur', 'ignition temperature')];

/** Löschmaßnahmen und die Bedingung, die sie aufheben (Index in CONDITIONS) */
const MEASURES: { text: Localized; cond: number; why: Localized }[] = [
  { text: L('Ein Glas wird über die brennende Kerze gestülpt.', 'A glass is put over the burning candle.'), cond: 1, why: L('Unter dem Glas wird der Sauerstoff knapp.', 'Under the glass oxygen runs short.') },
  { text: L('Ein brennender Papierkorb wird mit Wasser gelöscht.', 'A burning waste-paper basket is put out with water.'), cond: 2, why: L('Wasser verdampft und kühlt das Papier unter die Zündtemperatur.', 'Water evaporates and cools the paper below its ignition temperature.') },
  { text: L('Bei einem Waldbrand wird eine Schneise geschlagen.', 'A firebreak is cut during a forest fire.'), cond: 0, why: L('Dem Feuer fehlt in der Schneise der Brennstoff.', 'In the firebreak the fire has no fuel.') },
  { text: L('Der Gashahn des Brenners wird zugedreht.', 'The gas tap of the burner is turned off.'), cond: 0, why: L('Es strömt kein Brennstoff mehr nach.', 'No more fuel flows in.') },
  { text: L('Brennende Kleidung wird mit einer Löschdecke erstickt.', 'Burning clothes are smothered with a fire blanket.'), cond: 1, why: L('Die Decke hält die Luft fern.', 'The blanket keeps the air away.') },
  { text: L('Ein kleines Feuer wird mit Sand bedeckt.', 'A small fire is covered with sand.'), cond: 1, why: L('Der Sand hält die Luft und damit den Sauerstoff fern.', 'The sand keeps air and thus oxygen away.') },
  { text: L('Die Kerze wird ausgeblasen.', 'The candle is blown out.'), cond: 2, why: L('Der Luftstrom kühlt den Docht und trägt den Wachsdampf fort; die Temperatur fällt unter die Zündtemperatur.', 'The draught cools the wick and carries the wax vapour away; the temperature falls below the ignition temperature.') },
];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const rand = rng(nn * 41 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const m = pick(MEASURES, rand);
      return choice(
        L(`${m.text.de} Welche Bedingung des Branddreiecks wird aufgehoben?`, `${m.text.en} Which condition of the fire triangle is removed?`),
        CONDITIONS,
        m.cond,
        L(`${CONDITIONS[m.cond]!.de}: ${m.why.de} Fehlt eine der drei Bedingungen, erlischt das Feuer.`, `${CONDITIONS[m.cond]!.en}: ${m.why.en} If one of the three conditions is missing, the fire goes out.`),
      );
    }
    case 2: {
      const v = pick([0, 1], rand);
      if (v === 0)
        return choice(
          L('In einer Pfanne brennt Öl. Was tust du?', 'Oil is burning in a pan. What do you do?'),
          [L('Deckel auflegen und den Herd ausschalten', 'put on a lid and switch off the cooker'), L('mit Wasser löschen', 'put it out with water'), L('kräftig hineinpusten', 'blow hard into it'), L('die Pfanne zum Spülbecken tragen', 'carry the pan to the sink')],
          0,
          L('Der Deckel nimmt dem Feuer den Sauerstoff. Wasser sinkt ins über 300 °C heiße Öl, verdampft schlagartig und reißt brennende Öltröpfchen mit (Fettexplosion).', 'The lid takes away the oxygen. Water sinks into the oil at over 300 °C, evaporates suddenly and throws burning oil droplets up (fat explosion).'),
        );
      return choice(
        L('Warum darf ein Fettbrand nicht mit Wasser gelöscht werden?', 'Why must a fat fire not be put out with water?'),
        [L('Das Wasser verdampft schlagartig und reißt brennendes Fett mit.', 'The water evaporates suddenly and throws burning fat up.'), L('Wasser enthält Sauerstoff und facht das Feuer an.', 'Water contains oxygen and fans the fire.'), L('Wasser ist brennbar.', 'Water is flammable.'), L('Wasser kühlt das Fett zu stark ab.', 'Water cools the fat too much.')],
        0,
        L('Wasser ist schwerer als Fett, sinkt hinein und verdampft im heißen Fett schlagartig. Aus 1 mL Wasser wird mehr als 1 L Dampf; dabei fliegt brennendes Fett hoch.', 'Water is denser than fat, sinks in and evaporates suddenly. 1 mL of water gives more than 1 L of steam, which throws burning fat up.'),
      );
    }
    case 3: {
      const iron = rand() < 0.5;
      const fast = rand() < 0.6;
      const opts = iron ? [L('Eisennagel', 'iron nail'), L('Eisenwolle', 'steel wool'), L('Eisenpulver', 'iron powder')] : [L('Holzklotz', 'block of wood'), L('Holzspäne', 'wood shavings'), L('aufgewirbelter Mehlstaub', 'flour dust in the air')];
      return choice(
        fast ? L('Welche Probe verbrennt in der Brennerflamme am schnellsten?', 'Which sample burns fastest in the burner flame?') : L('Welche Probe brennt am langsamsten bzw. gar nicht weiter, wenn man sie aus der Flamme nimmt?', 'Which sample burns slowest or stops burning when taken out of the flame?'),
        opts,
        fast ? 2 : 0,
        L('Je feiner zerteilt, desto größer die Oberfläche, an der Sauerstoff angreifen kann. Ein Würfel von 1 cm³ hat 6 cm²; in Würfel von 0,01 mm zerteilt sind es 6000 cm².', 'The finer the material, the larger the surface where oxygen can react. A 1 cm³ cube has 6 cm²; cut into cubes of 0.01 mm it has 6000 cm².'),
      );
    }
    case 4: {
      const id = pick(ELEMENTS, rand);
      const e = ELEMENT[id];
      const others = ELEMENTS.filter((x) => x !== id).slice(0, 3);
      return choice(
        L(`Welcher Stoff entsteht, wenn ${e.name.de} in Sauerstoff verbrennt?`, `Which substance forms when ${e.name.en} burns in oxygen?`),
        [e.oxideName, ...others.map((x) => ELEMENT[x].oxideName)],
        0,
        L(`${e.oxideName.de}: ${sub(e.equation).replace('->', '→')}. Bei jeder Verbrennung verbindet sich der Stoff mit Sauerstoff zu einem Oxid.`, `${e.oxideName.en}: ${sub(e.equation).replace('->', '→')}. In every combustion the substance combines with oxygen to form an oxide.`),
      );
    }
    case 5: {
      const id = pick(['mg', 'c', 's', 'cu'] as const, rand);
      const e = ELEMENT[id];
      const opts = [L('alkalisch (Indikator blau bis violett)', 'alkaline (indicator blue to violet)'), L('sauer (Indikator orange bis rot)', 'acidic (indicator orange to red)'), L('unlöslich, Indikator bleibt grün', 'insoluble, indicator stays green')];
      const ans = e.water === 'alkalisch' ? 0 : e.water === 'sauer' ? 1 : 2;
      return choice(
        L(`Das Verbrennungsprodukt von ${e.name.de} wird in Wasser mit Universalindikator gegeben. Was beobachtest du?`, `The combustion product of ${e.name.en} is added to water with universal indicator. What do you observe?`),
        opts,
        ans,
        L(
          e.metal ? (ans === 0 ? 'Metalloxide wie MgO bilden mit Wasser alkalische Lösungen (Magnesiumhydroxid).' : 'Kupferoxid ist in Wasser unlöslich; die Lösung bleibt neutral.') : 'Nichtmetalloxide wie CO₂ und SO₂ bilden mit Wasser saure Lösungen (Kohlensäure, schweflige Säure).',
          e.metal ? (ans === 0 ? 'Metal oxides such as MgO form alkaline solutions with water (magnesium hydroxide).' : 'Copper oxide is insoluble in water; the solution stays neutral.') : 'Non-metal oxides such as CO₂ and SO₂ form acidic solutions with water (carbonic acid, sulfurous acid).',
        ),
      );
    }
    case 6: {
      const item = pick(
        [
          { s: L('ein Magnesiumband', 'a magnesium ribbon'), a: 0, why: L('Magnesium bindet Sauerstoff aus der Luft; das weiße Oxid ist schwerer.', 'Magnesium binds oxygen from the air; the white oxide is heavier.') },
          { s: L('ein Bausch Eisenwolle', 'a tuft of steel wool'), a: 0, why: L('Eisen bindet Sauerstoff; das Eisenoxid bleibt auf der Waage.', 'Iron binds oxygen; the iron oxide stays on the balance.') },
          { s: L('ein Stück Holzkohle', 'a piece of charcoal'), a: 1, why: L('Das Produkt Kohlenstoffdioxid ist ein Gas und entweicht; nur Asche bleibt.', 'The product carbon dioxide is a gas and escapes; only ash remains.') },
          { s: L('ein Teelicht', 'a tea light'), a: 1, why: L('Kohlenstoffdioxid und Wasserdampf entweichen in die Luft.', 'Carbon dioxide and water vapour escape into the air.') },
        ],
        rand,
      );
      return choice(
        L(`Auf einer offenen Waage verbrennt ${item.s.de}. Was zeigt die Waage danach?`, `${item.s.en[0]!.toUpperCase()}${item.s.en.slice(1)} burns on an open balance. What does the balance show afterwards?`),
        [L('mehr als vorher', 'more than before'), L('weniger als vorher', 'less than before'), L('genauso viel wie vorher', 'the same as before')],
        item.a,
        L(`${item.why.de} Insgesamt bleibt die Masse erhalten, wenn man den Sauerstoff und die Gase mitzählt.`, `${item.why.en} In total mass is conserved if oxygen and the gases are counted too.`),
      );
    }
    case 7: {
      const edge = pick([1, 2], rand);
      const a = pick([0.5, 0.2, 0.1], rand);
      const S = (6 * Math.pow(edge, 3)) / a;
      return numeric(
        T((n) => `Ein Holzwürfel mit ${n(edge)} cm Kantenlänge wird in Würfel mit ${n(a * 10)} mm Kantenlänge zersägt. Wie groß ist die Oberfläche aller Stücke zusammen?`, (n) => `A wooden cube with an edge of ${n(edge)} cm is sawn into cubes with an edge of ${n(a * 10)} mm. What is the total surface area of all pieces?`),
        S,
        S * 0.01,
        'cm²',
        T(
          (n) => `Zahl der Würfel: (${n(edge)} cm / ${n(a, 1)} cm)³ = ${n(Math.pow(edge / a, 3))}; Oberfläche je Würfel 6 · (${n(a, 1)} cm)² = ${n(6 * a * a, 2)} cm²; zusammen ${n(S)} cm² statt ${n(6 * edge * edge)} cm².`,
          (n) => `Number of cubes: (${n(edge)} cm / ${n(a, 1)} cm)³ = ${n(Math.pow(edge / a, 3))}; surface per cube 6 · (${n(a, 1)} cm)² = ${n(6 * a * a, 2)} cm²; in total ${n(S)} cm² instead of ${n(6 * edge * edge)} cm².`,
        ),
      );
    }
    case 8: {
      const V = pick([0.5, 1, 1.5, 2, 3], rand);
      const t = burnTime('kerze', V);
      return numeric(
        T((n) => `Eine Kerze verbraucht 4,3 mL Sauerstoff pro Sekunde und erlischt, wenn der Sauerstoffanteil von 21 % auf 16 % gesunken ist. Nach wie vielen Sekunden erlischt sie unter einem Glas mit ${n(V, 1)} L Luft?`, (n) => `A candle uses 4.3 mL of oxygen per second and goes out when the oxygen content has fallen from 21 % to 16 %. After how many seconds does it go out under a glass with ${n(V, 1)} L of air?`),
        t,
        t * 0.03,
        's',
        T(
          (n) => `Verbrauchbar sind 5 % von ${n(V * 1000)} mL = ${n(V * 50)} mL O₂; ${n(V * 50)} mL / 4,3 mL/s = ${n(t, 1)} s.`,
          (n) => `5 % of ${n(V * 1000)} mL = ${n(V * 50)} mL of O₂ can be used; ${n(V * 50)} mL / 4.3 mL/s = ${n(t, 1)} s.`,
        ),
      );
    }
    case 9: {
      const V0 = pick([50, 60, 80, 100], rand);
      const V1 = syringeVolume(V0, 1000);
      return numeric(
        T((n) => `In einem Kolbenprober sind ${n(V0)} mL Luft. Sie wird so lange über glühendes Kupfer geleitet, bis sich nichts mehr ändert. Welches Volumen bleibt nach dem Abkühlen?`, (n) => `A gas syringe holds ${n(V0)} mL of air. It is passed over glowing copper until nothing changes any more. What volume remains after cooling?`),
        V1,
        0.5,
        'mL',
        T((n) => `Das Kupfer bindet den Sauerstoff (21 %): ${n(V0)} mL · 0,79 = ${n(V1, 1)} mL. Übrig bleibt vor allem Stickstoff.`, (n) => `The copper binds the oxygen (21 %): ${n(V0)} mL · 0.79 = ${n(V1, 1)} mL. What remains is mainly nitrogen.`),
      );
    }
    case 10: {
      const id: ElementId = pick(['mg', 'cu'] as const, rand);
      const m = pick(id === 'mg' ? [0.5, 1, 2, 2.4, 3] : [0.5, 1, 2, 3.2, 4], rand);
      const b = oxideBalance(id, m);
      const e = ELEMENT[id];
      return numeric(
        T((n) => `${n(m, 1)} g ${e.name.de} verbrennen vollständig zu ${sub(e.oxide)} (${sub(e.equation).replace('->', '→')}). Welche Masse an Oxid entsteht?`, (n) => `${n(m, 1)} g of ${e.name.en} burn completely to ${sub(e.oxide)} (${sub(e.equation).replace('->', '→')}). What mass of oxide forms?`),
        b.oxide,
        b.oxide * 0.02,
        'g',
        T(
          (n) => `n = ${n(m, 1)} g / ${n(m / b.n, 2)} g/mol = ${n(b.n * 1000, 1)} mmol; ebenso viel ${sub(e.oxide)}: m = ${n(b.n * 1000, 1)} mmol · ${n(b.oxide / b.n, 2)} g/mol = ${n(b.oxide, 2)} g. Die Zunahme (${n(b.o2, 2)} g) ist der gebundene Sauerstoff.`,
          (n) => `n = ${n(m, 1)} g / ${n(m / b.n, 2)} g/mol = ${n(b.n * 1000, 1)} mmol; the same amount of ${sub(e.oxide)}: m = ${n(b.n * 1000, 1)} mmol · ${n(b.oxide / b.n, 2)} g/mol = ${n(b.oxide, 2)} g. The increase (${n(b.o2, 2)} g) is the oxygen bound.`,
        ),
      );
    }
    case 11: {
      const V0 = pick([50, 80, 100], rand);
      const vO2 = 0.21 * V0;
      const mg = copperFor(vO2) * 1000;
      return numeric(
        T((n) => `Im Kolbenprober sind ${n(V0)} mL Luft (21 % Sauerstoff, 20 °C, 24,06 L/mol). Wie viel Milligramm Kupfer werden mindestens gebraucht, um den Sauerstoff zu CuO zu binden?`, (n) => `The gas syringe holds ${n(V0)} mL of air (21 % oxygen, 20 °C, 24.06 L/mol). How many milligrams of copper are needed at least to bind the oxygen as CuO?`),
        mg,
        mg * 0.02,
        'mg',
        T(
          (n) => `V(O₂) = ${n(vO2, 1)} mL → n(O₂) = ${n(vO2, 1)} mL / 24,06 L/mol = ${n(vO2 / 24.055, 3)} mmol; 2 Cu + O₂ → 2 CuO: n(Cu) = ${n((2 * vO2) / 24.055, 3)} mmol → m = ${n(mg, 0)} mg.`,
          (n) => `V(O₂) = ${n(vO2, 1)} mL → n(O₂) = ${n(vO2, 1)} mL / 24.06 L/mol = ${n(vO2 / 24.055, 3)} mmol; 2 Cu + O₂ → 2 CuO: n(Cu) = ${n((2 * vO2) / 24.055, 3)} mmol → m = ${n(mg, 0)} mg.`,
        ),
      );
    }
    default: {
      const V0 = pick([100, 80, 50], rand);
      const V1 = pick(V0 === 100 ? [80, 79, 81] : V0 === 80 ? [64, 63] : [40, 39.5], rand);
      const share = o2Share(V0, V1);
      return numeric(
        T((n) => `In einem Versuch nimmt das Volumen im Kolbenprober von ${n(V0)} mL auf ${n(V1, V1 % 1 ? 1 : 0)} mL ab. Welcher Sauerstoffanteil der Luft ergibt sich daraus?`, (n) => `In an experiment the volume in the gas syringe falls from ${n(V0)} mL to ${n(V1, V1 % 1 ? 1 : 0)} mL. What oxygen content of air does this give?`),
        share,
        0.3,
        '%',
        T((n) => `Anteil = (${n(V0)} − ${n(V1, V1 % 1 ? 1 : 0)}) / ${n(V0)} = ${n(share, 1)} %. Der Literaturwert ist 20,95 %.`, (n) => `Share = (${n(V0)} − ${n(V1, V1 % 1 ? 1 : 0)}) / ${n(V0)} = ${n(share, 1)} %. The literature value is 20.95 %.`),
      );
    }
  }
}

/** Antwort prüfen: Nummer der Auswahl oder Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(cm²|cm2|mg|ml|mL|g|s|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
