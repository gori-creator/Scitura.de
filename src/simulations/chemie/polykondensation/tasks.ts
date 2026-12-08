/**
 * Übungsaufgaben „Polykondensation und Polyaddition“: 12 Arten, die ersten
 * sechs auf grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln
 * mit der Aufgabennummer (reproduzierbar).
 */
import { molarMass } from '../../../sim-core/chem';
import { carothers, conversionFor, equilibriumDegree, maxDegree, POLYMER, POLYMERS, repeatMass, rng, type Localized, type PolymerId } from './model';

export const TASK_COUNT = 12;

export interface PolyTask {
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

/** Strukturausschnitt als Text (zwei Wiederholungseinheiten) */
export const SEGMENT: Record<PolymerId, string> = {
  pet: '–CO–C₆H₄–CO–O–CH₂–CH₂–O–CO–C₆H₄–CO–O–CH₂–CH₂–O–',
  pa66: '–CO–(CH₂)₄–CO–NH–(CH₂)₆–NH–CO–(CH₂)₄–CO–NH–(CH₂)₆–NH–',
  pa6: '–NH–(CH₂)₅–CO–NH–(CH₂)₅–CO–',
  pla: '–O–CH(CH₃)–CO–O–CH(CH₃)–CO–',
  pu: '–CO–NH–(CH₂)₆–NH–CO–O–(CH₂)₄–O–',
};

const monomerText = (id: PolymerId): Localized => ({
  de: POLYMER[id].monomers.map((m) => `${m.name.de} (${m.short})`).join(' und '),
  en: POLYMER[id].monomers.map((m) => `${m.name.en} (${m.short})`).join(' and '),
});

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): PolyTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const rand = rng(nn * 41 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): PolyTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): PolyTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const good = pick(
        [
          [L('Ethandiol, HO–CH₂–CH₂–OH', 'ethane-1,2-diol, HO–CH₂–CH₂–OH'), L('Ethanol, CH₃–CH₂–OH', 'ethanol, CH₃–CH₂–OH')],
          [L('Adipinsäure, HOOC–(CH₂)₄–COOH', 'adipic acid, HOOC–(CH₂)₄–COOH'), L('Essigsäure, CH₃–COOH', 'acetic acid, CH₃–COOH')],
          [L('Milchsäure, HO–CH(CH₃)–COOH', 'lactic acid, HO–CH(CH₃)–COOH'), L('Propansäure, CH₃–CH₂–COOH', 'propanoic acid, CH₃–CH₂–COOH')],
        ] as const,
        rand,
      );
      return choice(
        L('Welcher Stoff kann als Monomer für eine Polykondensation dienen?', 'Which substance can serve as a monomer for a polycondensation?'),
        [good[0], good[1], L('Ethen, CH₂=CH₂', 'ethene, CH₂=CH₂'), L('Methan, CH₄', 'methane, CH₄')],
        0,
        L(
          'Für eine Kette braucht jedes Monomer zwei funktionelle Gruppen, die mit anderen Monomeren reagieren können. Mit nur einer Gruppe endet die Kette nach einem Schritt; Ethen polymerisiert an der Doppelbindung (Polymerisation, nicht Polykondensation).',
          'To form a chain every monomer needs two functional groups that can react with other monomers. With only one group the chain stops after one step; ethene polymerises at its double bond (polymerisation, not polycondensation).',
        ),
      );
    }
    case 2: {
      const id = pick(['pet', 'pa66', 'pla', 'pu', 'pa6'] as const, rand);
      const correct = POLYMER[id].link === 'ester' ? 0 : POLYMER[id].link === 'amid' ? 1 : 2;
      return choice(
        L(`Welche Verknüpfung liegt im Strukturausschnitt ${SEGMENT[id]} vor?`, `Which linkage is present in the chain segment ${SEGMENT[id]}?`),
        [L('Estergruppe –CO–O–', 'ester group –CO–O–'), L('Amidgruppe –CO–NH–', 'amide group –CO–NH–'), L('Urethangruppe –NH–CO–O–', 'urethane group –NH–CO–O–'), L('nur C–C-Bindungen', 'only C–C bonds')],
        correct,
        L(
          `${POLYMER[id].name.de}: Die Bausteine sind über ${correct === 0 ? 'Estergruppen' : correct === 1 ? 'Amidgruppen' : 'Urethangruppen'} verbunden. Ester entstehen aus Säure und Alkohol, Amide aus Säure und Amin, Urethane aus Isocyanat und Alkohol.`,
          `${POLYMER[id].name.en}: the units are joined by ${correct === 0 ? 'ester' : correct === 1 ? 'amide' : 'urethane'} groups. Esters form from acid and alcohol, amides from acid and amine, urethanes from isocyanate and alcohol.`,
        ),
      );
    }
    case 3: {
      const which = pick([0, 1, 2] as const, rand);
      const q = [
        L('Terephthalsäure reagiert mit Ethandiol zu PET. Welches Nebenprodukt entsteht?', 'Terephthalic acid reacts with ethane-1,2-diol to form PET. Which by-product forms?'),
        L('Hexamethylendiisocyanat reagiert mit Butan-1,4-diol zu Polyurethan. Welches Nebenprodukt entsteht?', 'Hexamethylene diisocyanate reacts with butane-1,4-diol to form polyurethane. Which by-product forms?'),
        L('Beim Nylonseiltrick reagiert Adipinsäuredichlorid mit Hexamethylendiamin. Welches Nebenprodukt entsteht?', 'In the nylon rope trick, adipoyl dichloride reacts with hexamethylenediamine. Which by-product forms?'),
      ][which]!;
      return choice(
        q,
        [L('Wasser', 'water'), L('keines', 'none'), L('Chlorwasserstoff (HCl)', 'hydrogen chloride (HCl)'), L('Kohlenstoffdioxid', 'carbon dioxide')],
        which,
        L(
          'Säure + Alkohol bzw. Amin: Wasser wird abgespalten (Polykondensation). Säurechlorid + Amin: HCl wird abgespalten. Isocyanat + Alkohol: Das H-Atom wandert nur, es entsteht nichts zusätzlich (Polyaddition).',
          'Acid + alcohol or amine: water is split off (polycondensation). Acid chloride + amine: HCl is split off. Isocyanate + alcohol: the H atom only moves, nothing else forms (polyaddition).',
        ),
      );
    }
    case 4: {
      const id = pick(['pet', 'pa66'] as const, rand);
      const mol = pick([0.5, 1, 2, 0.25], rand);
      const p = POLYMER[id];
      const ms = p.monomers.map((m) => molarMass(m.formula));
      const mPoly = mol * repeatMass(id);
      return numeric(
        T(
          (n) => `${n(mol, 2)} mol ${p.monomers[0]!.name.de} (${n(ms[0]!, 2)} g/mol) reagieren vollständig mit ${n(mol, 2)} mol ${p.monomers[1]!.name.de} (${n(ms[1]!, 2)} g/mol) zu ${p.short}. Je Wiederholungseinheit werden 2 Wassermoleküle (18,02 g/mol) abgespalten. Wie viel Gramm Polymer entstehen (Endgruppen vernachlässigen)?`,
          (n) => `${n(mol, 2)} mol of ${p.monomers[0]!.name.en} (${n(ms[0]!, 2)} g/mol) react completely with ${n(mol, 2)} mol of ${p.monomers[1]!.name.en} (${n(ms[1]!, 2)} g/mol) to form ${p.short}. Two water molecules (18.02 g/mol) are split off per repeat unit. How many grams of polymer form (ignore end groups)?`,
        ),
        mPoly,
        Math.max(0.5, mPoly * 0.005),
        'g',
        T(
          (n) => `m = ${n(mol, 2)} mol · (${n(ms[0]!, 2)} + ${n(ms[1]!, 2)} − 2 · 18,02) g/mol = ${n(mol, 2)} mol · ${n(repeatMass(id), 2)} g/mol = ${n(mPoly, 1)} g. Das Wasser (${n(mol * 2 * 18.015, 1)} g) ist nicht im Polymer.`,
          (n) => `m = ${n(mol, 2)} mol · (${n(ms[0]!, 2)} + ${n(ms[1]!, 2)} − 2 · 18.02) g/mol = ${n(mol, 2)} mol · ${n(repeatMass(id), 2)} g/mol = ${n(mPoly, 1)} g. The water (${n(mol * 2 * 18.015, 1)} g) is not in the polymer.`,
        ),
      );
    }
    case 5: {
      const id = pick(['pet', 'pa66', 'pu'] as const, rand);
      const wrong = POLYMERS.filter((x) => x !== id && x !== 'pa6' && x !== 'pla');
      return choice(
        L(`Aus welchen Monomeren ist der Strukturausschnitt ${SEGMENT[id]} entstanden?`, `From which monomers was the chain segment ${SEGMENT[id]} made?`),
        [monomerText(id), ...wrong.map(monomerText), L('Ethen und Wasser', 'ethene and water')],
        0,
        L(
          `Die Verknüpfungen werden gedanklich wieder gespalten: ${POLYMER[id].kind === 'kond' ? 'An jede Bruchstelle kommt wieder OH an die Carbonylgruppe und H an O bzw. N.' : 'Das H-Atom geht vom N zurück an den Alkohol, N=C=O entsteht wieder.'} Das ergibt ${monomerText(id).de}.`,
          `Split the linkages again in your mind: ${POLYMER[id].kind === 'kond' ? 'at each break OH goes back to the carbonyl group and H to O or N.' : 'the H atom goes back from N to the alcohol, N=C=O forms again.'} This gives ${monomerText(id).en}.`,
        ),
      );
    }
    case 6: {
      const which = pick([0, 1, 2] as const, rand);
      const q = [
        L('Ethen-Moleküle verbinden sich an der Doppelbindung zu Polyethen. Welche Reaktionsart ist das?', 'Ethene molecules join at their double bonds to form polyethene. What type of reaction is this?'),
        L('Milchsäure-Moleküle verbinden sich unter Abspaltung von Wasser zu PLA. Welche Reaktionsart ist das?', 'Lactic acid molecules join while splitting off water to form PLA. What type of reaction is this?'),
        L('Diisocyanat und Diol verbinden sich ohne Nebenprodukt; ein H-Atom wandert. Welche Reaktionsart ist das?', 'A diisocyanate and a diol join with no by-product; an H atom moves. What type of reaction is this?'),
      ][which]!;
      return choice(
        q,
        [L('Polymerisation', 'polymerisation'), L('Polykondensation', 'polycondensation'), L('Polyaddition', 'polyaddition')],
        which,
        L(
          'Polymerisation: Kettenwachstum an C=C, kein Nebenprodukt. Polykondensation: zwei funktionelle Gruppen reagieren, ein kleines Molekül (meist Wasser) wird abgespalten. Polyaddition: funktionelle Gruppen addieren, ein H-Atom wandert, kein Nebenprodukt.',
          'Polymerisation: chain growth at C=C, no by-product. Polycondensation: two functional groups react, a small molecule (usually water) is split off. Polyaddition: functional groups add, an H atom moves, no by-product.',
        ),
      );
    }
    case 7: {
      const p = pick([0.9, 0.95, 0.98, 0.99, 0.995], rand);
      const x = carothers(p);
      return numeric(
        T((n) => `Bei einer Polykondensation (gleiche Mengen beider Gruppen) haben ${n(p * 100, 1)} % der funktionellen Gruppen reagiert. Berechne den mittleren Polymerisationsgrad X̄ₙ.`, (n) => `In a polycondensation (equal amounts of both groups), ${n(p * 100, 1)} % of the functional groups have reacted. Calculate the mean degree of polymerisation X̄ₙ.`),
        x,
        Math.max(0.5, x * 0.01),
        '',
        T((n) => `Carothers: X̄ₙ = 1 / (1 − p) = 1 / (1 − ${n(p, 3)}) = ${n(x, 0)}. Lange Ketten gibt es erst bei sehr hohem Umsatz.`, (n) => `Carothers: X̄ₙ = 1 / (1 − p) = 1 / (1 − ${n(p, 3)}) = ${n(x, 0)}. Long chains only form at very high conversion.`),
      );
    }
    case 8: {
      const xn = pick([50, 100, 200, 250], rand);
      const p = conversionFor(xn);
      return numeric(
        T((n) => `Welcher Umsatz p (in %) ist nötig, damit bei einer Polykondensation X̄ₙ = ${n(xn)} erreicht wird?`, (n) => `What conversion p (in %) is needed for a polycondensation to reach X̄ₙ = ${n(xn)}?`),
        p * 100,
        0.05,
        '%',
        T((n) => `p = 1 − 1 / X̄ₙ = 1 − 1 / ${n(xn)} = ${n(p, 3)}, also ${n(p * 100, 1)} %.`, (n) => `p = 1 − 1 / X̄ₙ = 1 − 1 / ${n(xn)} = ${n(p, 3)}, i.e. ${n(p * 100, 1)} %.`),
      );
    }
    case 9: {
      const r = pick([0.9, 0.95, 0.98, 0.99], rand);
      const x = maxDegree(r);
      return numeric(
        T((n) => `Ein Diol und eine Disäure werden im Stoffmengenverhältnis r = ${n(r, 2)} eingesetzt (Disäure im Überschuss). Welcher mittlere Polymerisationsgrad wird höchstens erreicht (p = 1)?`, (n) => `A diol and a diacid are used in the molar ratio r = ${n(r, 2)} (diacid in excess). What is the highest mean degree of polymerisation (p = 1)?`),
        x,
        Math.max(0.5, x * 0.01),
        '',
        T((n) => `X̄ₙ = (1 + r) / (1 + r − 2r·p) = (1 + r) / (1 − r) = ${n(1 + r, 2)} / ${n(1 - r, 2)} = ${n(x, 0)}. Am Ende tragen alle Ketten Säuregruppen und können nicht mehr verknüpft werden.`, (n) => `X̄ₙ = (1 + r) / (1 + r − 2r·p) = (1 + r) / (1 − r) = ${n(1 + r, 2)} / ${n(1 - r, 2)} = ${n(x, 0)}. In the end all chains carry acid groups and cannot be linked any more.`),
      );
    }
    case 10: {
      const w = pick([1, 0.01, 0.0025, 0.0001], rand);
      const x = equilibriumDegree(4, w);
      return numeric(
        T((n) => `Für die Bildung eines Polyesters gilt K = 4. Im Kolben bleiben ${w === 1 ? 'das gesamte gebildete Wasser (geschlossener Kolben)' : `${n(w * 100, w >= 0.01 ? 0 : 2)} % des gebildeten Wassers`}. Berechne X̄ₙ im Gleichgewicht mit X̄ₙ = 1 + √(K / w).`, (n) => `For the formation of a polyester K = 4. ${w === 1 ? 'All the water formed stays in the flask (closed flask)' : `${n(w * 100, w >= 0.01 ? 0 : 2)} % of the water formed stays in the flask`}. Calculate X̄ₙ at equilibrium using X̄ₙ = 1 + √(K / w).`),
        x,
        Math.max(0.2, x * 0.01),
        '',
        T((n) => `X̄ₙ = 1 + √(4 / ${n(w, w >= 1 ? 0 : 4)}) = 1 + ${n(Math.sqrt(4 / w), 0)} = ${n(x, 0)}. Nur wenn das Wasser fast vollständig entfernt wird, entstehen lange Ketten.`, (n) => `X̄ₙ = 1 + √(4 / ${n(w, w >= 1 ? 0 : 4)}) = 1 + ${n(Math.sqrt(4 / w), 0)} = ${n(x, 0)}. Long chains only form if the water is almost completely removed.`),
      );
    }
    case 11: {
      const id = pick(['pet', 'pa66', 'pla', 'pu'] as const, rand);
      const M = pick([20000, 30000, 45000, 60000], rand);
      const mr = repeatMass(id);
      const k = M / mr;
      return numeric(
        T((n) => `Ein ${POLYMER[id].short}-Molekül hat die molare Masse ${n(M)} g/mol; die Wiederholungseinheit ${POLYMER[id].repeat.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!)} hat ${n(mr, 2)} g/mol. Wie viele Wiederholungseinheiten enthält es?`, (n) => `A ${POLYMER[id].short} molecule has a molar mass of ${n(M)} g/mol; the repeat unit ${POLYMER[id].repeat.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!)} has ${n(mr, 2)} g/mol. How many repeat units does it contain?`),
        k,
        Math.max(1, k * 0.01),
        '',
        T((n) => `n = ${n(M)} / ${n(mr, 2)} ≈ ${n(k, 0)} Wiederholungseinheiten.`, (n) => `n = ${n(M)} / ${n(mr, 2)} ≈ ${n(k, 0)} repeat units.`),
      );
    }
    default:
      return choice(
        L('Warum gibt man beim Nylonseiltrick Natronlauge zur Diamin-Lösung?', 'Why is sodium hydroxide solution added to the diamine solution in the nylon rope trick?'),
        [
          L('Sie bindet den entstehenden Chlorwasserstoff; sonst würde er das Amin zum Ammoniumion protonieren, das nicht mehr reagiert.', 'It neutralises the hydrogen chloride formed; otherwise it would protonate the amine to an ammonium ion that no longer reacts.'),
          L('Sie ist der Katalysator der Reaktion.', 'It is the catalyst of the reaction.'),
          L('Sie macht die beiden Phasen mischbar.', 'It makes the two phases miscible.'),
          L('Sie liefert die OH-Gruppen, die im Nylon eingebaut werden.', 'It supplies the OH groups built into the nylon.'),
        ],
        0,
        L(
          'Je Amidbindung entsteht ein HCl-Molekül. HCl reagiert mit dem basischen Amin zu R–NH₃⁺; dieses hat kein freies Elektronenpaar mehr und greift das Säurechlorid nicht an. Natronlauge neutralisiert HCl zu NaCl und Wasser.',
          'Each amide bond releases one HCl molecule. HCl reacts with the basic amine to give R–NH₃⁺, which has no lone pair left and does not attack the acid chloride. Sodium hydroxide neutralises HCl to NaCl and water.',
        ),
      );
  }
}

/** Antwort prüfen: Auswahl als Nummer (1, 2, …), Zahl mit Komma oder Punkt, Einheit erlaubt */
export function checkTask(task: PolyTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(g\/mol|g|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
