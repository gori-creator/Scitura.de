/**
 * Übungsaufgaben „Nachhaltigkeit und Energiebilanz“: 12 Arten, die ersten
 * sechs auf grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln
 * mit der Aufgabennummer (reproduzierbar). Alle Lösungen werden aus dem Modell
 * gerechnet, nicht abgetippt. Aufbau wie in `kalk/tasks.ts`.
 */
import { equationText } from '../../../sim-core/chem';
import {
  breakEvenGrid,
  economy,
  eFactor,
  energyBalance,
  energyCase,
  energySaving,
  lowerCo2,
  minPrimaryAl,
  PAIRS,
  parsed,
  PRODUCTS,
  routeValues,
  type Localized,
  type Reaction,
} from './model';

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

/** kleiner, reproduzierbarer Zufallsgenerator (mulberry32) */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

const reaction = (id: string): Reaction => {
  for (const p of PAIRS) for (const r of p.reactions) if (r.id === id) return r;
  throw new Error(id);
};

/** Atomökonomie einer Reaktion in Prozent */
export const aePercent = (id: string): number => economy(reaction(id)).ae * 100;

/** Gleichung der Reaktion mit tiefgestellten Ziffern (aus dem Kern, nicht abgetippt) */
export const eqText = (id: string): string => equationText(parsed(reaction(id)));

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 97 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });

  switch (kind) {
    case 1: {
      const id = pick(['alu', 'pet'] as const, rand);
      const p = PRODUCTS[id];
      const [a, b] = p.routes;
      const s = energySaving(p);
      const nameDe = id === 'alu' ? 'Aluminium' : 'PET';
      return numeric(
        T(
          (n) => `${nameDe} braucht ${n(a.energy)} MJ/kg, wenn es neu hergestellt wird, und ${n(b.energy)} MJ/kg, wenn es recycelt wird. Wie viel Prozent Energie spart das Recycling?`,
          (n) => `${nameDe} needs ${n(a.energy)} MJ/kg when made new and ${n(b.energy)} MJ/kg when recycled. How many percent of energy does recycling save?`,
        ),
        s,
        1,
        '%',
        T(
          (n) => `Ersparnis = (1 − ${n(b.energy)} / ${n(a.energy)}) · 100 % = ${n(s, 1)} %.`,
          (n) => `Saving = (1 − ${n(b.energy)} / ${n(a.energy)}) × 100 % = ${n(s, 1)} %.`,
        ),
      );
    }
    case 2: {
      const g = pick([40, 100, 500, 650, 800], rand);
      const w = lowerCo2(PRODUCTS.nh3, g); // 0 = grau, 1 = grün
      const [grey, green] = PRODUCTS.nh3.routes;
      const cg = routeValues(grey, g).co2;
      const cn = routeValues(green, g).co2;
      return choice(
        T(
          (n) => `Ammoniak aus Erdgas (grau) verursacht ${n(grey.co2, 1)} kg CO₂ je kg. Grüner Ammoniak braucht ${n(green.electricity!, 1)} kWh Strom je kg. Der Strom verursacht ${n(g)} g CO₂ je kWh. Welcher Weg verursacht weniger CO₂?`,
          (n) => `Ammonia from natural gas (grey) causes ${n(grey.co2, 1)} kg CO₂ per kg. Green ammonia needs ${n(green.electricity!, 1)} kWh of electricity per kg. The electricity causes ${n(g)} g CO₂ per kWh. Which route causes less CO₂?`,
        ),
        [L('grauer Ammoniak', 'grey ammonia'), L('grüner Ammoniak', 'green ammonia'), L('beide gleich viel', 'both the same'), L('das lässt sich nicht sagen', 'this cannot be said')],
        w === 0 ? 0 : 1,
        T(
          (n) => `Grün: ${n(green.electricity!, 1)} kWh · ${n(g)} g/kWh = ${n(cn, 1)} kg CO₂ je kg. Grau: ${n(cg, 1)} kg. ${w === 0 ? 'Bei so viel CO₂ im Strom ist grün schlechter.' : 'Bei so wenig CO₂ im Strom ist grün besser.'}`,
          (n) => `Green: ${n(green.electricity!, 1)} kWh × ${n(g)} g/kWh = ${n(cn, 1)} kg CO₂ per kg. Grey: ${n(cg, 1)} kg. ${w === 0 ? 'With this much CO₂ in the electricity green is worse.' : 'With this little CO₂ in the electricity green is better.'}`,
        ),
      );
    }
    case 3: {
      const id = pick(['nh3', 'hydratisierung'] as const, rand);
      const eq = eqText(id);
      return choice(
        T(() => `Wie groß ist die Atomökonomie dieser Reaktion? ${eq}`, () => `How large is the atom economy of this reaction? ${eq}`),
        [L('100 %', '100 %'), L('75 %', '75 %'), L('50 %', '50 %'), L('25 %', '25 %')],
        0,
        L('Alle Atome der Edukte stecken im Produkt, es entsteht kein Nebenprodukt. Das gilt für jede Reaktion mit nur einem Produkt, zum Beispiel Additionen.', 'All atoms of the reactants end up in the product; there is no by-product. This is true for every reaction with only one product, for example additions.'),
      );
    }
    case 4: {
      const pair = pick(PAIRS.slice(0, 3), rand);
      const [ra, rb] = pair.reactions as [Reaction, Reaction];
      const aa = aePercent(ra.id);
      const ab = aePercent(rb.id);
      const best = aa >= ab ? 0 : 1;
      return choice(
        T(() => `Für ${pair.name.de} gibt es zwei Wege. Welcher hat die größere Atomökonomie?`, () => `There are two routes to ${pair.name.en.toLowerCase()}. Which has the higher atom economy?`),
        [ra.name, rb.name, L('beide gleich', 'both the same'), L('das lässt sich nicht sagen', 'this cannot be said')],
        best,
        T(
          (n) => `${ra.name.de}: ${n(aa, 1)} %. ${rb.name.de}: ${n(ab, 1)} %.`,
          (n) => `${ra.name.en}: ${n(aa, 1)} %. ${rb.name.en}: ${n(ab, 1)} %.`,
        ),
      );
    }
    case 5: {
      const be = breakEvenGrid();
      const [grey, green] = PRODUCTS.nh3.routes;
      return numeric(
        T(
          (n) => `Grauer Ammoniak verursacht ${n(grey.co2, 1)} kg CO₂ je kg, grüner braucht ${n(green.electricity!, 1)} kWh Strom je kg. Bei wie viel g CO₂ je kWh Strom verursachen beide gleich viel CO₂?`,
          (n) => `Grey ammonia causes ${n(grey.co2, 1)} kg CO₂ per kg, green needs ${n(green.electricity!, 1)} kWh of electricity per kg. At how many g CO₂ per kWh of electricity do both cause the same CO₂?`,
        ),
        be,
        5,
        'g/kWh',
        T(
          (n) => `${n(green.electricity!, 1)} kWh · x = ${n(grey.co2, 1)} kg → x = ${n(grey.co2 * 1000 / green.electricity!, 0)} g/kWh. Mit weniger CO₂ im Strom ist grüner Ammoniak besser.`,
          (n) => `${n(green.electricity!, 1)} kWh × x = ${n(grey.co2, 1)} kg → x = ${n(grey.co2 * 1000 / green.electricity!, 0)} g/kWh. With less CO₂ in the electricity green ammonia is better.`,
        ),
      );
    }
    case 6:
      return choice(
        L('Ein Verfahren hat den E-Faktor 0. Was bedeutet das?', 'A process has an E factor of 0. What does that mean?'),
        [
          L('Es entsteht kein Abfall.', 'No waste is produced.'),
          L('Es braucht keine Energie.', 'It needs no energy.'),
          L('Es entsteht kein Produkt.', 'No product is made.'),
          L('Es entsteht so viel Abfall wie Produkt.', 'As much waste as product is made.'),
        ],
        0,
        L('E-Faktor = Masse Abfall : Masse Produkt. Bei 0 ist die Abfallmasse 0. Das ist ein Ideal, das echte Verfahren kaum erreichen.', 'E factor = mass of waste : mass of product. At 0 the waste mass is 0. That is an ideal that real processes hardly reach.'),
      );
    case 7: {
      const id = pick(['gaerung', 'reform', 'elektrolyse', 'ass'] as const, rand);
      const e = economy(reaction(id));
      const eq = eqText(id);
      return numeric(
        T(
          () => `Berechne die Atomökonomie in Prozent: ${eq}. Das gewünschte Produkt ist ${id === 'gaerung' || id === 'ass' ? 'der erste Stoff rechts (Ethanol bzw. Acetylsalicylsäure)' : 'Wasserstoff'}.`,
          () => `Calculate the atom economy in percent: ${eq}. The wanted product is ${id === 'gaerung' || id === 'ass' ? 'the first substance on the right (ethanol or acetylsalicylic acid)' : 'hydrogen'}.`,
        ),
        e.ae * 100,
        0.5,
        '%',
        T(
          (n) => `AE = m(Produkt) / m(Edukte) je Formelumsatz = ${n(e.massProduct, 2)} g / ${n(e.massIn, 2)} g = ${n(e.ae * 100, 1)} %.`,
          (n) => `AE = m(product) / m(reactants) per formula unit = ${n(e.massProduct, 2)} g / ${n(e.massIn, 2)} g = ${n(e.ae * 100, 1)} %.`,
        ),
      );
    }
    case 8: {
      const yi = pick([60, 70, 80, 90], rand);
      const aux = pick([0, 0, 1, 2], rand);
      const e = eFactor(1, yi / 100, aux);
      return numeric(
        T(
          (n) => `Die Direktoxidation von Ethen hat die Atomökonomie 100 %. Die Ausbeute beträgt ${n(yi)} %${aux ? `, dazu kommen ${n(aux)} kg Lösungsmittel je kg Produkt` : ''}. Wie groß ist der E-Faktor? (E = 1 / (AE · Ausbeute) − 1 + Hilfsstoffe)`,
          (n) => `The direct oxidation of ethene has an atom economy of 100 %. The yield is ${n(yi)} %${aux ? `, plus ${n(aux)} kg of solvent per kg of product` : ''}. What is the E factor? (E = 1 / (AE · yield) − 1 + auxiliaries)`,
        ),
        e,
        0.02,
        '',
        T(
          (n) => `E = 1 / (1 · ${n(yi / 100, 2)}) − 1${aux ? ` + ${n(aux)}` : ''} = ${n(e, 2)}.`,
          (n) => `E = 1 / (1 × ${n(yi / 100, 2)}) − 1${aux ? ` + ${n(aux)}` : ''} = ${n(e, 2)}.`,
        ),
      );
    }
    case 9: {
      const e = economy(reaction('chlorhydrin'));
      return numeric(
        T(
          () => `Chlorhydrinverfahren: ${eqText('chlorhydrin')}. Berechne die Atomökonomie für Ethylenoxid (C₂H₄O) in Prozent.`,
          () => `Chlorohydrin process: ${eqText('chlorhydrin')}. Calculate the atom economy for ethylene oxide (C₂H₄O) in percent.`,
        ),
        e.ae * 100,
        0.5,
        '%',
        T(
          (n) => `M(Edukte) = ${n(e.massIn, 2)} g, M(C₂H₄O) = ${n(e.massProduct, 2)} g. AE = ${n(e.massProduct, 2)} / ${n(e.massIn, 2)} = ${n(e.ae * 100, 1)} % (je Formelumsatz). Der Rest ist Calciumchlorid und Wasser.`,
          (n) => `M(reactants) = ${n(e.massIn, 2)} g, M(C₂H₄O) = ${n(e.massProduct, 2)} g. AE = ${n(e.massProduct, 2)} / ${n(e.massIn, 2)} = ${n(e.ae * 100, 1)} % (per formula unit). The rest is calcium chloride and water.`,
        ),
      );
    }
    case 10: {
      const m = pick([1, 2, 5, 10], rand);
      const min1 = minPrimaryAl();
      const a = min1 * m;
      return numeric(
        T(
          (n) => `Aluminium wird aus Aluminiumoxid gewonnen: Al₂O₃(s) → 2 Al(s) + 1,5 O₂(g), Δ_{r}H = +1675,7 kJ je Formelumsatz. Wie viel MJ braucht man mindestens für ${n(m)} kg Aluminium? (M(Al) = 26,98 g/mol)`,
          (n) => `Aluminium is made from aluminium oxide: Al₂O₃(s) → 2 Al(s) + 1.5 O₂(g), Δ_{r}H = +1675.7 kJ per formula unit. How many MJ are needed at least to produce ${n(m)} kg of aluminium? (M(Al) = 26.98 g/mol)`,
        ),
        a,
        Math.max(0.5, a * 0.01),
        'MJ',
        T(
          (n) => `1675,7 kJ / (2 · 26,98 g) = ${n(min1, 2)} kJ/g = ${n(min1, 1)} MJ/kg. Für ${n(m)} kg: ${n(a, 1)} MJ.`,
          (n) => `1675.7 kJ / (2 × 26.98 g) = ${n(min1, 2)} kJ/g = ${n(min1, 1)} MJ/kg. For ${n(m)} kg: ${n(a, 1)} MJ.`,
        ),
      );
    }
    case 11: {
      const g = pick([100, 200, 380, 500, 800], rand);
      const [, green] = PRODUCTS.nh3.routes;
      const a = routeValues(green, g).co2;
      return numeric(
        T(
          (n) => `Grüner Ammoniak braucht ${n(green.electricity!, 1)} kWh Strom je kg. Der Strom verursacht ${n(g)} g CO₂ je kWh. Wie viel kg CO₂ sind das je kg Ammoniak?`,
          (n) => `Green ammonia needs ${n(green.electricity!, 1)} kWh of electricity per kg. The electricity causes ${n(g)} g CO₂ per kWh. How many kg of CO₂ is that per kg of ammonia?`,
        ),
        a,
        0.1,
        'kg',
        T(
          (n) => `${n(green.electricity!, 1)} kWh · ${n(g)} g/kWh = ${n(green.electricity! * g, 0)} g = ${n(a, 2)} kg CO₂.`,
          (n) => `${n(green.electricity!, 1)} kWh × ${n(g)} g/kWh = ${n(green.electricity! * g, 0)} g = ${n(a, 2)} kg CO₂.`,
        ),
      );
    }
    default: {
      const id = pick(['nh3-grau', 'nh3-gruen', 'alu-prim'] as const, rand);
      const c = energyCase(id);
      const b = energyBalance(c, 0);
      const name = id === 'nh3-grau' ? L('grauen Ammoniak', 'grey ammonia') : id === 'nh3-gruen' ? L('grünen Ammoniak', 'green ammonia') : L('primäres Aluminium', 'primary aluminium');
      return numeric(
        T(
          (n) => `Für ${name.de} werden ${n(b.input, 1)} MJ je kg aufgewendet. Mindestens nötig sind ${n(b.min, 1)} MJ je kg. Wie groß ist der Wirkungsgrad in Prozent? (Wirkungsgrad = Mindestbedarf : Aufwand)`,
          (n) => `For ${name.en}, ${n(b.input, 1)} MJ per kg are used. At least ${n(b.min, 1)} MJ per kg are needed. What is the efficiency in percent? (efficiency = minimum demand : input)`,
        ),
        b.efficiency * 100,
        1,
        '%',
        T(
          (n) => `${n(b.min, 1)} / ${n(b.input, 1)} = ${n(b.efficiency * 100, 1)} %. Der Rest (${n(b.loss, 1)} MJ je kg) wird zu Abwärme.`,
          (n) => `${n(b.min, 1)} / ${n(b.input, 1)} = ${n(b.efficiency * 100, 1)} %. The rest (${n(b.loss, 1)} MJ per kg) becomes waste heat.`,
        ),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer, Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(g\/kWh|MJ\/kg|MJ|kg|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}

