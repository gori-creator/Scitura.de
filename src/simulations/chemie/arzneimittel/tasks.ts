/**
 * Übungsaufgaben „Arzneimittel“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar); alle Lösungen werden aus dem Modell
 * gerechnet. Aufbau wie `kalk/tasks.ts`.
 */
import { atomEconomy, curveStats, accumulation, molar, remainingAfter, synthesis, tMaxSingle, unchargedFraction, yieldFraction, type Localized } from './model';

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

/** reproduzierbare Zufallsfolge aus einer Zahl */
export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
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

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 61 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Welche Aussage über die funktionellen Gruppen ist richtig?', 'Which statement about the functional groups is right?'),
        [
          L('ASS hat Benzolring, Carboxygruppe und Estergruppe. Salicylsäure hat statt der Estergruppe eine phenolische OH-Gruppe.', 'ASA has a benzene ring, a carboxy group and an ester group. Salicylic acid has a phenolic OH group instead of the ester group.'),
          L('ASS hat Benzolring, Carboxygruppe und phenolische OH-Gruppe. Salicylsäure hat die Estergruppe.', 'ASA has a benzene ring, a carboxy group and a phenolic OH group. Salicylic acid has the ester group.'),
          L('Beide Stoffe haben genau dieselben funktionellen Gruppen.', 'Both substances have exactly the same functional groups.'),
          L('ASS hat keinen Benzolring, Salicylsäure schon.', 'ASA has no benzene ring, salicylic acid does.'),
        ],
        0,
        L('Beide haben Benzolring und Carboxygruppe. Bei der Synthese wird die phenolische OH-Gruppe der Salicylsäure mit Essigsäureanhydrid zur Estergruppe umgesetzt.', 'Both have a benzene ring and a carboxy group. In the synthesis the phenolic OH group of salicylic acid reacts with acetic anhydride to form the ester group.'),
      );
    case 2:
      return choice(
        L('Warum wurde Salicylsäure chemisch zu ASS verändert?', 'Why was salicylic acid changed chemically into ASA?'),
        [
          L('ASS ist besser verträglich für den Magen.', 'ASA is better tolerated by the stomach.'),
          L('Salicylsäure wirkt überhaupt nicht gegen Schmerzen.', 'Salicylic acid does not work against pain at all.'),
          L('ASS wirkt nur in der Weidenrinde.', 'ASA only works inside willow bark.'),
          L('Weil Naturstoffe verboten sind.', 'Because natural products are forbidden.'),
        ],
        0,
        L('Salicylsäure wirkt, schmeckt aber sehr bitter und reizt den Magen. ASS ist verträglicher (hat aber auch Nebenwirkungen).', 'Salicylic acid works, but tastes very bitter and irritates the stomach. ASA is better tolerated (but also has side effects).'),
      );
    case 3:
      return choice(
        L('Ein selbst hergestelltes Produkt färbt Eisen(III)-chlorid-Lösung violett. Was folgt daraus?', 'A home-made product turns iron(III) chloride solution violet. What follows?'),
        [
          L('Es enthält noch Salicylsäure.', 'It still contains salicylic acid.'),
          L('Es ist reine ASS.', 'It is pure ASA.'),
          L('Es enthält nur Essigsäureanhydrid.', 'It contains only acetic anhydride.'),
          L('Es enthält gar keinen Benzolring.', 'It has no benzene ring at all.'),
        ],
        0,
        L('Die Violettfärbung zeigt die freie phenolische OH-Gruppe der Salicylsäure an. Reine ASS hat sie nicht und färbt nicht violett.', 'The violet colour shows the free phenolic OH group of salicylic acid. Pure ASA does not have it and does not turn violet.'),
      );
    case 4: {
      const hl = pick([2, 3, 4], rand);
      const dose = pick([500, 750], rand);
      const st = curveStats({ dose, interval: 6, count: 1, halfLife: hl, retard: false });
      const a = st.inWindow;
      return numeric(
        T(
          (x) => `Eine schnelle Tablette mit ${x(dose)} mg, Halbwertszeit ${x(hl)} h. Wie viele Stunden liegt die Konzentration im Fenster (4 bis 15 mg/L)? Lies es in „Dosis und Zeit“ ab.`,
          (x) => `One fast tablet of ${x(dose)} mg, half-life ${x(hl)} h. For how many hours is the concentration in the window (4 to 15 mg/L)? Read it in “Dose and time”.`,
        ),
        a,
        Math.max(0.2, a * 0.04),
        'h',
        T(
          (x) => `Die Kurve steigt nach etwa ${x(st.onset ?? 0, 1)} h über 4 mg/L (Höchstwert ${x(st.cmax, 1)} mg/L nach ${x(tMaxSingle(hl, false), 1)} h) und fällt nach etwa ${x((st.onset ?? 0) + a, 1)} h wieder darunter. Dazwischen liegen etwa ${x(a, 1)} h.`,
          (x) => `The curve rises above 4 mg/L after about ${x(st.onset ?? 0, 1)} h (peak ${x(st.cmax, 1)} mg/L after ${x(tMaxSingle(hl, false), 1)} h) and falls below it again after about ${x((st.onset ?? 0) + a, 1)} h. In between are about ${x(a, 1)} h.`,
        ),
      );
    }
    case 5: {
      const k = pick([2, 3, 3, 4, 5], rand);
      const a = remainingAfter(k) * 100;
      return numeric(
        T((x) => `Nach einer Halbwertszeit ist die Hälfte des Wirkstoffs abgebaut. Wie viel Prozent sind nach ${x(k)} Halbwertszeiten noch da?`, (x) => `After one half-life half of the drug is gone. How many percent are left after ${x(k)} half-lives?`),
        a,
        Math.max(0.1, a * 0.01),
        '%',
        T((x) => `0,5^${x(k)} = ${x(a / 100, 4)} = ${x(a, a < 10 ? 2 : 1)} %. Jede Halbwertszeit halbiert den Rest.`, (x) => `0.5^${x(k)} = ${x(a / 100, 4)} = ${x(a, a < 10 ? 2 : 1)} %. Every half-life halves what is left.`),
      );
    }
    case 6:
      return choice(
        L('Welche Reihenfolge der Medikamentenentwicklung ist richtig?', 'Which order of drug development is right?'),
        [
          L('Wirkstoffsuche → Labor- und Tierversuche → klinische Studien (Phase I bis III) → Zulassung', 'drug discovery → lab and animal tests → clinical trials (phase I to III) → approval'),
          L('Zulassung → Wirkstoffsuche → klinische Studien → Tierversuche', 'approval → drug discovery → clinical trials → animal tests'),
          L('klinische Studien → Wirkstoffsuche → Zulassung → Tierversuche', 'clinical trials → drug discovery → approval → animal tests'),
          L('Tierversuche → Zulassung → klinische Studien → Wirkstoffsuche', 'animal tests → approval → clinical trials → drug discovery'),
        ],
        0,
        L('Erst wird ein Stoff gefunden, dann im Labor und an Tieren geprüft, dann an Menschen in drei Phasen. Danach folgt die Zulassung; selbst dann wird weiter beobachtet.', 'First a substance is found, then tested in the lab and in animals, then in humans in three phases. Approval follows; even then monitoring continues.'),
      );
    case 7: {
      const m = pick([1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0], rand);
      const r = synthesis(m, 1);
      return numeric(
        T((x) => `Wie viel g ASS entstehen höchstens aus ${x(m, 1)} g Salicylsäure? (M(Salicylsäure) = ${x(molar('salicylic'), 2)} g/mol, M(ASS) = ${x(molar('ass'), 2)} g/mol)`, (x) => `At most how many g of ASA form from ${x(m, 1)} g of salicylic acid? (M(salicylic acid) = ${x(molar('salicylic'), 2)} g/mol, M(ASA) = ${x(molar('ass'), 2)} g/mol)`),
        r.theoretical,
        Math.max(0.03, r.theoretical * 0.01),
        'g',
        T((x) => `n = ${x(m, 1)} g : ${x(molar('salicylic'), 2)} g/mol = ${x(r.n, 5)} mol. m(ASS) = ${x(r.n, 5)} mol · ${x(molar('ass'), 2)} g/mol ≈ ${x(r.theoretical, 2)} g.`, (x) => `n = ${x(m, 1)} g ÷ ${x(molar('salicylic'), 2)} g/mol = ${x(r.n, 5)} mol. m(ASA) = ${x(r.n, 5)} mol × ${x(molar('ass'), 2)} g/mol ≈ ${x(r.theoretical, 2)} g.`),
      );
    }
    case 8: {
      const m = pick([2.0, 2.5, 3.0, 4.0, 5.0], rand);
      const p = pick([60, 65, 70, 75, 80, 85, 90], rand);
      const th = synthesis(m, 1).theoretical;
      const got = Math.round(th * p) / 100;
      const a = yieldFraction(m, got) * 100;
      return numeric(
        T((x) => `Aus ${x(m, 1)} g Salicylsäure erhält man ${x(got, 2)} g ASS. Wie groß ist die Ausbeute in Prozent?`, (x) => `${x(m, 1)} g of salicylic acid give ${x(got, 2)} g of ASA. What is the yield in percent?`),
        a,
        1,
        '%',
        T((x) => `Theoretisch: ${x(th, 2)} g. Ausbeute = ${x(got, 2)} g : ${x(th, 2)} g = ${x(a, 1)} %.`, (x) => `Theoretical: ${x(th, 2)} g. Yield = ${x(got, 2)} g ÷ ${x(th, 2)} g = ${x(a, 1)} %.`),
      );
    }
    case 9: {
      const waste = rand() < 0.5;
      const eco = atomEconomy() * 100;
      const a = waste ? 100 - eco : eco;
      const sum = molar('salicylic') + molar('anhydride');
      return numeric(
        waste
          ? T((x) => `Bei der ASS-Synthese entstehen ASS (${x(molar('ass'), 2)} g/mol) und Essigsäure. Salicylsäure hat ${x(molar('salicylic'), 2)} g/mol, Essigsäureanhydrid ${x(molar('anhydride'), 2)} g/mol. Wie viel Prozent der Masse der Edukte landen nicht im Produkt?`, (x) => `The ASA synthesis gives ASA (${x(molar('ass'), 2)} g/mol) and acetic acid. Salicylic acid has ${x(molar('salicylic'), 2)} g/mol, acetic anhydride ${x(molar('anhydride'), 2)} g/mol. What percent of the reactant mass does not end up in the product?`)
          : T((x) => `Berechne die Atomökonomie der ASS-Synthese. M(ASS) = ${x(molar('ass'), 2)} g/mol, M(Salicylsäure) = ${x(molar('salicylic'), 2)} g/mol, M(Essigsäureanhydrid) = ${x(molar('anhydride'), 2)} g/mol.`, (x) => `Calculate the atom economy of the ASA synthesis. M(ASA) = ${x(molar('ass'), 2)} g/mol, M(salicylic acid) = ${x(molar('salicylic'), 2)} g/mol, M(acetic anhydride) = ${x(molar('anhydride'), 2)} g/mol.`),
        a,
        0.3,
        '%',
        T(
          (x) => `Atomökonomie = ${x(molar('ass'), 2)} : (${x(molar('salicylic'), 2)} + ${x(molar('anhydride'), 2)}) = ${x(molar('ass'), 2)} : ${x(sum, 2)} = ${x(eco, 1)} %.${waste ? ` Der Rest, ${x(100 - eco, 1)} %, ist die Essigsäure.` : ''}`,
          (x) => `Atom economy = ${x(molar('ass'), 2)} ÷ (${x(molar('salicylic'), 2)} + ${x(molar('anhydride'), 2)}) = ${x(molar('ass'), 2)} ÷ ${x(sum, 2)} = ${x(eco, 1)} %.${waste ? ` The rest, ${x(100 - eco, 1)} %, is the acetic acid.` : ''}`,
        ),
      );
    }
    case 10: {
      const ph = pick([1.5, 2.5, 3.5, 4.5, 5.5, 6.5], rand);
      const a = unchargedFraction(ph) * 100;
      return numeric(
        T((x) => `ASS hat pKₛ = 3,5. Wie viel Prozent der ASS-Teilchen sind bei pH ${x(ph, 1)} ungeladen? Anteil = 1 / (1 + 10^(pH − pKₛ))`, (x) => `ASA has pKₛ = 3.5. What percent of the ASA particles are uncharged at pH ${x(ph, 1)}? Share = 1 / (1 + 10^(pH − pKₛ))`),
        a,
        Math.max(0.05, a * 0.02),
        '%',
        T((x) => `1 / (1 + 10^(${x(ph, 1)} − 3,5)) = 1 / (1 + ${x(Math.pow(10, ph - 3.5), Math.pow(10, ph - 3.5) >= 10 ? 0 : 3)}) = ${x(a / 100, 4)} = ${x(a, a < 10 ? 2 : 1)} %.`, (x) => `1 / (1 + 10^(${x(ph, 1)} − 3.5)) = 1 / (1 + ${x(Math.pow(10, ph - 3.5), Math.pow(10, ph - 3.5) >= 10 ? 0 : 3)}) = ${x(a / 100, 4)} = ${x(a, a < 10 ? 2 : 1)} %.`),
      );
    }
    case 11: {
      const hl = pick([2, 3, 4, 6], rand);
      const tau = pick([2, 4, 6, 8], rand);
      const a = accumulation(hl, tau);
      return numeric(
        T((x) => `Ein Wirkstoff hat die Halbwertszeit ${x(hl)} h und wird alle ${x(tau)} h eingenommen. Wie groß ist der Anreicherungsfaktor 1 / (1 − e^(−kₑ·τ)) mit kₑ = ln 2 / t½?`, (x) => `A drug has a half-life of ${x(hl)} h and is taken every ${x(tau)} h. What is the accumulation factor 1 / (1 − e^(−kₑ·τ)) with kₑ = ln 2 / t½?`),
        a,
        0.03,
        '',
        T((x) => `kₑ = ln 2 : ${x(hl)} h = ${x(Math.LN2 / hl, 4)} h⁻¹. e^(−kₑ·τ) = ${x(Math.exp((-Math.LN2 / hl) * tau), 4)}. Faktor = 1 / (1 − ${x(Math.exp((-Math.LN2 / hl) * tau), 4)}) = ${x(a, 2)}.`, (x) => `kₑ = ln 2 ÷ ${x(hl)} h = ${x(Math.LN2 / hl, 4)} h⁻¹. e^(−kₑ·τ) = ${x(Math.exp((-Math.LN2 / hl) * tau), 4)}. Factor = 1 / (1 − ${x(Math.exp((-Math.LN2 / hl) * tau), 4)}) = ${x(a, 2)}.`),
      );
    }
    default:
      return choice(
        L('Warum wirkt die doppelte Dosis nicht doppelt so lange?', 'Why does a double dose not work twice as long?'),
        [
          L('Der Abbau ist exponentiell: Die Wirkdauer wächst nur um etwa eine Halbwertszeit, der Höchstwert verdoppelt sich aber und kann die Giftgrenze überschreiten.', 'Breakdown is exponential: the duration grows only by about one half-life, but the peak doubles and can exceed the toxic limit.'),
          L('Der Körper baut die doppelte Menge doppelt so schnell ab.', 'The body breaks down double the amount twice as fast.'),
          L('Die doppelte Dosis wirkt doppelt so lange und ist ungefährlich.', 'A double dose works twice as long and is harmless.'),
          L('Mehr Wirkstoff wird nie aufgenommen.', 'More drug is never taken up.'),
        ],
        0,
        L('Nach jeder Halbwertszeit ist nur noch die Hälfte da. Doppelte Menge heißt: Man braucht eine Halbwertszeit länger, bis wieder dieselbe Konzentration erreicht ist. Zugleich verdoppelt sich der Höchstwert.', 'After each half-life only half is left. Double the amount means it takes one half-life longer to reach the same concentration again. At the same time the peak doubles.'),
      );
  }
}

/** Antwort prüfen: Auswahl als Nummer, Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  s = s.replace(/[a-zA-Z%°/]+$/, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
