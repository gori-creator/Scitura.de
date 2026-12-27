/**
 * Übungsaufgaben „Gefahrstoffe und Kennzeichnung“: 12 Arten, die ersten sechs
 * auf grundlegendem, die anderen auf erhöhtem Niveau. Stoffe und Zahlen wechseln
 * mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands } from '../../../sim-core';
import { GHS_INFO, type GhsCode } from '../../../sim-core/chem';
import { airbagGas, dust, energyJ, FUELS, powerW, rng, scaledDoseMg, substance, tox, type Localized, type SubstanceId, type ToxId } from './model';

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

/** Piktogramme, die in den Aufgaben nach ihrer Bedeutung gefragt werden */
const ASK_PICTOGRAMS: GhsCode[] = ['GHS02', 'GHS03', 'GHS04', 'GHS05', 'GHS06', 'GHS08', 'GHS09'];

/** Stoffe mit genau einem unverwechselbaren Piktogramm für Aufgabe 4: [Stoff, gefragtes Piktogramm] */
const KEY_PICTOGRAM: [SubstanceId, GhsCode][] = [
  ['abfluss', 'GHS05'],
  ['kno3', 'GHS03'],
  ['methanol', 'GHS06'],
  ['propan', 'GHS04'],
];

/** Stoffe für Rechenaufgaben (nur harmlose Alltagsstoffe und Koffein) */
const CALC_TOX: ToxId[] = ['koffein', 'kochsalz', 'zucker', 'ethanol'];
const BODY_MASSES = [50, 60, 70, 80];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 61 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized, keepOrder = false): QuizTask => {
    if (keepOrder) return { n: num, kind, level, question, options: opts, answer: correct, solution };
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const code = pick(ASK_PICTOGRAMS, rand);
      const others = ASK_PICTOGRAMS.filter((c) => c !== code);
      const wrong = [pick(others, rand)];
      wrong.push(pick(others.filter((c) => c !== wrong[0]), rand));
      const info = GHS_INFO[code];
      const opts = [code, ...wrong].map((c) => L(GHS_INFO[c].short.de, GHS_INFO[c].short.en));
      return choice(
        L(`Was bedeutet das Piktogramm „${info.symbol.de}“?`, `What does the pictogram “${info.symbol.en}” mean?`),
        opts,
        0,
        L(`„${info.symbol.de}“ steht für: ${info.hazard.de}.`, `“${info.symbol.en}” stands for: ${info.hazard.en}.`),
      );
    }
    case 2:
      return choice(
        L('Welches Signalwort steht für die schwerere Gefahr?', 'Which signal word stands for the more serious hazard?'),
        [L('Gefahr', 'Danger'), L('Achtung', 'Warning'), L('Vorsicht', 'Caution')],
        0,
        L('Es gibt nur zwei Signalwörter: „Gefahr“ (schwerere Gefahren) und „Achtung“ (leichtere). „Vorsicht“ ist kein offizielles Signalwort.', 'There are only two signal words: “Danger” (more serious hazards) and “Warning” (less serious). “Caution” is not an official signal word.'),
      );
    case 3:
      return choice(
        L('Wasserstoffperoxid-Lösung mit 3 % trägt kein Piktogramm, die mit 30 % schon. Warum?', 'Hydrogen peroxide solution with 3 % carries no pictogram, the one with 30 % does. Why?'),
        [
          L('Die Konzentration entscheidet: Die verdünnte Lösung ist unterhalb der Grenzwerte nicht gefährlich genug.', 'The concentration decides: the dilute solution is below the limits and not hazardous enough.'),
          L('Es sind zwei verschiedene Stoffe.', 'They are two different substances.'),
          L('3 % ist zu wenig, um zu wirken.', '3 % is too little to have any effect.'),
        ],
        0,
        L('Beide enthalten H₂O₂. Die Kennzeichnung hängt vom Stoff und von der Konzentration ab. Unter 5 % ist Wasserstoffperoxid nicht eingestuft, die 30-prozentige Lösung schädigt die Augen schwer (Ätzwirkung) und ist beim Verschlucken gesundheitsschädlich.', 'Both contain H₂O₂. Labelling depends on the substance and its concentration. Below 5 % hydrogen peroxide is not classified; the 30 % solution causes serious eye damage (corrosion pictogram) and is harmful if swallowed.'),
      );
    case 4: {
      const [sid, code] = pick(KEY_PICTOGRAM, rand);
      const name = substance(sid).name;
      const others = ASK_PICTOGRAMS.filter((c) => c !== code && !substance(sid).pictograms.includes(c));
      const wrong = [pick(others, rand)];
      wrong.push(pick(others.filter((c) => c !== wrong[0]), rand));
      const opts = [code, ...wrong].map((c) => L(GHS_INFO[c].symbol.de, GHS_INFO[c].symbol.en));
      return choice(
        L(`Welches dieser Piktogramme muss auf dem Etikett von ${name.de} stehen?`, `Which of these pictograms must be on the label of ${name.en}?`),
        opts,
        0,
        L(`${name.de}: ${GHS_INFO[code].symbol.de} (${GHS_INFO[code].hazard.de}).`, `${name.en}: ${GHS_INFO[code].symbol.en} (${GHS_INFO[code].hazard.en}).`),
      );
    }
    case 5: {
      const ids: ToxId[] = ['kochsalz', 'koffein', 'zucker'];
      const sorted = [...ids].sort((a, b) => tox(a).ld50 - tox(b).ld50);
      return choice(
        L('Welcher Stoff ist nach dem LD50 am giftigsten?', 'Which substance is the most toxic according to its LD50?'),
        ids.map((i) => tox(i).name),
        ids.indexOf(sorted[0]!),
        T((x) => `Je kleiner der LD50, desto giftiger: Koffein ${x(192)} mg/kg, Kochsalz ${x(3000)} mg/kg, Zucker ${x(29700)} mg/kg.`, (x) => `The smaller the LD50, the more toxic: caffeine ${x(192)} mg/kg, table salt ${x(3000)} mg/kg, sugar ${x(29700)} mg/kg.`),
      );
    }
    case 6:
      return choice(
        L('Kochsalz trägt kein Piktogramm. Kann man beliebig viel davon essen?', 'Table salt carries no pictogram. Can you eat any amount of it?'),
        [
          L('Nein: Auch Kochsalz hat einen LD50. Die Dosis macht das Gift.', 'No: table salt has an LD50 too. The dose makes the poison.'),
          L('Ja, ohne Piktogramm ist ein Stoff immer völlig ungefährlich.', 'Yes, a substance without a pictogram is always completely harmless.'),
          L('Ja, Salz ist ein Mineral und kann nicht schaden.', 'Yes, salt is a mineral and cannot do any harm.'),
        ],
        0,
        T((x) => `Auch Kochsalz ist in großen Mengen schädlich (LD50 bei der Ratte etwa ${x(3000)} mg/kg). Keine Kennzeichnung heißt: unter den Grenzwerten der Einstufung.`, (x) => `Table salt is harmful in large amounts too (rat LD50 about ${x(3000)} mg/kg). No labelling means: below the limits for classification.`),
      );
    case 7: {
      const id = pick(CALC_TOX, rand);
      const kg = pick(BODY_MASSES, rand);
      const t = tox(id);
      const g = scaledDoseMg(t.ld50, kg) / 1000;
      return numeric(
        T(
          (x) => `${t.name.de} hat bei der Ratte einen LD50 von ${x(t.ld50)} mg/kg. Welche Menge in Gramm ergibt die Hochrechnung für ${x(kg)} kg Körpermasse? (Nur Rechenübung, nicht auf Menschen übertragbar.)`,
          (x) => `${t.name.en} has an LD50 of ${x(t.ld50)} mg/kg in rats. Which amount in grams results from scaling up to ${x(kg)} kg of body mass? (Only a calculation exercise, not transferable to humans.)`,
        ),
        g,
        Math.max(0.05, g * 0.01),
        'g',
        T(
          (x) => `${x(t.ld50)} mg/kg · ${x(kg)} kg = ${x(t.ld50 * kg)} mg = ${x(g, g % 1 ? 2 : 0)} g.`,
          (x) => `${x(t.ld50)} mg/kg · ${x(kg)} kg = ${x(t.ld50 * kg)} mg = ${x(g, g % 1 ? 2 : 0)} g.`,
        ),
      );
    }
    case 8: {
      const m = pick([32.5, 65, 130], rand);
      const r = airbagGas(m, 25);
      const ans = Math.round(r.vGas * 10) / 10;
      return numeric(
        T(
          (x) => `Ein Airbag-Treibsatz enthält ${x(m, m % 1 ? 1 : 0)} g Natriumazid (M = 65,0 g/mol): 2 NaN₃ → 2 Na + 3 N₂. Welches Volumen Stickstoff entsteht bei 25 °C und 1 bar? (V_m = 24,8 L/mol)`,
          (x) => `An airbag propellant contains ${x(m, m % 1 ? 1 : 0)} g of sodium azide (M = 65.0 g/mol): 2 NaN₃ → 2 Na + 3 N₂. What volume of nitrogen forms at 25 °C and 1 bar? (V_m = 24.8 L/mol)`,
        ),
        ans,
        0.5,
        'L',
        T(
          (x) => `n(NaN₃) = ${x(m, m % 1 ? 1 : 0)} g : 65,0 g/mol = ${x(m / 65, 2)} mol; n(N₂) = 1,5 · ${x(m / 65, 2)} mol = ${x((m / 65) * 1.5, 2)} mol; V = ${x((m / 65) * 1.5, 2)} mol · 24,8 L/mol ≈ ${x(ans, 1)} L.`,
          (x) => `n(NaN₃) = ${x(m, m % 1 ? 1 : 0)} g : 65.0 g/mol = ${x(m / 65, 2)} mol; n(N₂) = 1.5 · ${x(m / 65, 2)} mol = ${x((m / 65) * 1.5, 2)} mol; V = ${x((m / 65) * 1.5, 2)} mol · 24.8 L/mol ≈ ${x(ans, 1)} L.`,
        ),
      );
    }
    case 9: {
      const k = pick([1, 2, 3], rand);
      const d = dust(k);
      return numeric(
        T(
          (x) => `Ein Würfel (Kante 10 mm) wird in kleine Würfel mit der ${x(10 ** k)}-fach kürzeren Kante zerteilt. Wievielmal so groß wird die Gesamtoberfläche?`,
          (x) => `A cube (edge 10 mm) is divided into small cubes with an edge ${x(10 ** k)} times shorter. How many times larger does the total surface become?`,
        ),
        d.factor,
        Math.max(0.5, d.factor * 0.01),
        '',
        T(
          (x) => `Es entstehen ${x(10 ** (3 * k))} kleine Würfel; jeder hat nur 1/${x(10 ** (2 * k))} der Fläche des großen. Zusammen: ${x(10 ** (3 * k))} : ${x(10 ** (2 * k))} = ${x(d.factor)}-fache Oberfläche.`,
          (x) => `${x(10 ** (3 * k))} small cubes form; each has only 1/${x(10 ** (2 * k))} of the area of the large one. Together: ${x(10 ** (3 * k))} : ${x(10 ** (2 * k))} = ${x(d.factor)} times the surface.`,
        ),
      );
    }
    case 10: {
      const tnt = FUELS.find((f) => f.id === 'tnt')!;
      const t = pick([1e-3, 1e-5], rand);
      const gw = powerW(tnt, t) / 1e9;
      const tText = t === 1e-3 ? '1 ms' : '10 µs';
      return numeric(
        T(
          () => `1 kg Sprengstoff setzt 4,184 MJ in ${tText} frei. Welche Leistung in Gigawatt (GW) ist das? (P = E : t)`,
          () => `1 kg of explosive releases 4.184 MJ in ${tText}. What power in gigawatts (GW) is that? (P = E : t)`,
        ),
        gw,
        Math.max(0.05, gw * 0.01),
        'GW',
        T(
          (x) => `P = ${x(energyJ(tnt) / 1e6, 3)} MJ : ${tText} = ${x(gw, gw < 10 ? 2 : 1)} GW (1 GW = 10⁹ W).`,
          (x) => `P = ${x(energyJ(tnt) / 1e6, 3)} MJ : ${tText} = ${x(gw, gw < 10 ? 2 : 1)} GW (1 GW = 10⁹ W).`,
        ),
      );
    }
    case 11:
      return choice(
        L('Benzin enthält je kg viel mehr Energie als TNT. Warum ist die Wirkung einer Explosion trotzdem viel stärker?', 'Petrol contains much more energy per kg than TNT. Why is the effect of an explosion still much stronger?'),
        [
          L('Die Energie wird in sehr kurzer Zeit frei: Die Leistung (Energie : Zeit) ist riesig.', 'The energy is released in a very short time: the power (energy : time) is huge.'),
          L('Sprengstoff enthält mehr Energie je kg als Benzin.', 'An explosive contains more energy per kg than petrol.'),
          L('Benzin kann gar nicht verbrennen.', 'Petrol cannot burn at all.'),
        ],
        0,
        L('Benzin: etwa 43 MJ/kg, TNT-Vergleichswert: 4,184 MJ/kg. Beim Sprengstoff reagiert der Stoff in Mikrosekunden, beim Verbrennen dauert es Sekunden bis Minuten (und braucht Luftsauerstoff von außen).', 'Petrol: about 43 MJ/kg, TNT reference value: 4.184 MJ/kg. An explosive reacts within microseconds; burning takes seconds to minutes (and needs oxygen from the air).'),
      );
    default:
      return choice(
        L('Warum darf man den LD50 aus dem Rattenversuch nicht einfach auf Menschen übertragen?', 'Why must the LD50 from rat tests not simply be transferred to humans?'),
        [
          L('Menschen können empfindlicher oder anders reagieren; der Wert dient nur dem Vergleich der Größenordnung.', 'Humans can be more sensitive or react differently; the value only serves to compare orders of magnitude.'),
          L('Ratten sind immer empfindlicher als Menschen.', 'Rats are always more sensitive than humans.'),
          L('Der LD50 gilt nur für Stoffe ohne Piktogramm.', 'The LD50 only applies to substances without a pictogram.'),
        ],
        0,
        L('Der LD50 gilt für eine Tierart und eine Aufnahme durch den Mund. Bei Menschen können Menge, Empfindlichkeit, Vorerkrankungen und Alter viel ausmachen.', 'The LD50 applies to one species and intake by mouth. In humans, amount, sensitivity, previous illnesses and age can matter a lot.'),
      );
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
