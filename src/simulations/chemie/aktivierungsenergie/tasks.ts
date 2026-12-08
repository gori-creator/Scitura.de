/**
 * Übungsaufgaben „Stoßtheorie und Aktivierungsenergie“: 12 Arten, die ersten
 * sechs auf grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit
 * der Aufgabennummer (reproduzierbar).
 */
import { arrheniusFactor, GAS_CONSTANT } from '../../../sim-core/chem';
import { COLLISION, collisionVerdict, DATA, eaForFactor, eaTwoPoint, K0, reverseEa, rng, type Localized } from './model';

export const TASK_COUNT = 12;

export interface EaTask {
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

/** Zahl in wissenschaftlicher Schreibweise (2 Nachkommastellen in der Mantisse) */
function sci(v: number, n: (v: number, d?: number) => string): string {
  const e = Math.floor(Math.log10(Math.abs(v)));
  const m = v / Math.pow(10, e);
  const sup = String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
  return `${n(m, 2)} · 10${sup}`;
}

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): EaTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const rand = rng(nn * 37 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): EaTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): EaTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const ea = pick([40, 60, 80, 120], rand);
      const dH = pick([-150, -90, -40, 30, 60], rand);
      const exo = dH < 0;
      return choice(
        T((f) => `In einem Energiediagramm liegen die Produkte ${f(Math.abs(dH))} kJ/mol ${exo ? 'unter' : 'über'} den Edukten; der Berg ist ${f(ea + Math.max(0, dH))} kJ/mol höher als die Edukte. Welche Aussage stimmt?`, (f) => `In an energy diagram the products lie ${f(Math.abs(dH))} kJ/mol ${exo ? 'below' : 'above'} the reactants; the peak is ${f(ea + Math.max(0, dH))} kJ/mol above the reactants. Which statement is correct?`),
        [
          T((f) => `${exo ? 'Exotherm' : 'Endotherm'}, E_A = ${f(ea + Math.max(0, dH))} kJ/mol, Δ_rH = ${f(dH)} kJ/mol`, (f) => `${exo ? 'Exothermic' : 'Endothermic'}, E_A = ${f(ea + Math.max(0, dH))} kJ/mol, Δ_rH = ${f(dH)} kJ/mol`),
          T((f) => `${exo ? 'Endotherm' : 'Exotherm'}, E_A = ${f(ea + Math.max(0, dH))} kJ/mol, Δ_rH = ${f(-dH)} kJ/mol`, (f) => `${exo ? 'Endothermic' : 'Exothermic'}, E_A = ${f(ea + Math.max(0, dH))} kJ/mol, Δ_rH = ${f(-dH)} kJ/mol`),
          T((f) => `${exo ? 'Exotherm' : 'Endotherm'}, E_A = ${f(ea + Math.max(0, dH) - dH)} kJ/mol, Δ_rH = ${f(dH)} kJ/mol`, (f) => `${exo ? 'Exothermic' : 'Endothermic'}, E_A = ${f(ea + Math.max(0, dH) - dH)} kJ/mol, Δ_rH = ${f(dH)} kJ/mol`),
          T((f) => `Ohne Aktivierungsenergie, Δ_rH = ${f(dH)} kJ/mol`, (f) => `No activation energy, Δ_rH = ${f(dH)} kJ/mol`),
        ],
        0,
        T(
          (f) => `E_A wird von den Edukten bis zum Gipfel gemessen: ${f(ea + Math.max(0, dH))} kJ/mol. Δ_rH = Produkte − Edukte = ${f(dH)} kJ/mol, ${exo ? 'negativ: exotherm' : 'positiv: endotherm'}.`,
          (f) => `E_A is measured from the reactants to the peak: ${f(ea + Math.max(0, dH))} kJ/mol. Δ_rH = products − reactants = ${f(dH)} kJ/mol, ${exo ? 'negative: exothermic' : 'positive: endothermic'}.`,
        ),
      );
    }
    case 2:
      return choice(
        L('Ein Gemisch aus Eisen und Schwefel wird kurz mit dem Brenner erhitzt. Danach glüht es ohne Brenner weiter, bis alles umgesetzt ist. Warum?', 'A mixture of iron and sulfur is heated briefly with a burner. After that it keeps glowing without the burner until everything has reacted. Why?'),
        [
          L('Die Reaktion ist exotherm: Die frei werdende Energie liefert den benachbarten Teilchen die Aktivierungsenergie.', 'The reaction is exothermic: the energy released supplies the neighbouring particles with the activation energy.'),
          L('Der Brenner hat genug Energie für das ganze Gemisch geliefert.', 'The burner supplied enough energy for the whole mixture.'),
          L('Nach dem Zünden gibt es keine Aktivierungsenergie mehr.', 'After ignition there is no activation energy any more.'),
          L('Schwefel verbrennt mit dem Sauerstoff der Luft.', 'Sulfur burns with the oxygen in the air.'),
        ],
        0,
        L('Das Zünden liefert nur am Anfang die Aktivierungsenergie. Weil die Reaktion exotherm ist, wird viel mehr Energie frei, als zum Aktivieren nötig ist; sie heizt die Nachbarteilchen auf. Eine endotherme Reaktion hört dagegen auf, sobald man nicht mehr heizt.', 'Ignition only supplies the activation energy at the start. Because the reaction is exothermic, much more energy is released than is needed for activation; it heats the neighbouring particles. An endothermic reaction, on the other hand, stops as soon as heating stops.'),
      );
    case 3: {
      const rx = COLLISION.no2co;
      const e = pick([80, 120, 150, 180], rand);
      const good = rand() < 0.5;
      const verdict = collisionVerdict(rx, e, good ? 'gut' : 'ende');
      const order = ['ok', 'energy', 'orientation', 'both'] as const;
      const where = good ? L('ein O-Atom des NO₂ auf das C-Atom des CO', 'an O atom of NO₂ hits the C atom of CO') : L('das N-Atom des NO₂ auf das O-Atom des CO', 'the N atom of NO₂ hits the O atom of CO');
      return choice(
        { de: `NO₂ + CO → NO + CO₂ hat E_A = ${de(rx.ea)} kJ/mol. Zwei Teilchen stoßen mit ${de(e)} kJ/mol zusammen; dabei trifft ${where.de}. Führt der Stoß zur Reaktion?`, en: `NO₂ + CO → NO + CO₂ has E_A = ${en(rx.ea)} kJ/mol. Two particles collide with ${en(e)} kJ/mol; ${where.en}. Does the collision lead to a reaction?` },
        [
          L('Ja: passende Ausrichtung und genug Energie', 'Yes: suitable orientation and enough energy'),
          L('Nein: Die Energie reicht nicht.', 'No: the energy is not enough.'),
          L('Nein: Die Ausrichtung passt nicht.', 'No: the orientation is wrong.'),
          L('Nein: zu wenig Energie und falsche Ausrichtung', 'No: too little energy and wrong orientation'),
        ],
        order.indexOf(verdict),
        T(
          (f) => `Ein Stoß ist wirksam, wenn die Ausrichtung passt (O des NO₂ trifft C des CO) und die Energie mindestens E_A ist. Hier passt die Ausrichtung${good ? '' : ' nicht'}; ${f(e)} kJ/mol ist ${e >= rx.ea ? 'mindestens' : 'weniger als'} ${f(rx.ea)} kJ/mol.`,
          (f) => `A collision is effective if the orientation is right (O of NO₂ hits C of CO) and the energy is at least E_A. Here the orientation is ${good ? 'right' : 'wrong'}; ${f(e)} kJ/mol is ${e >= rx.ea ? 'at least' : 'less than'} ${f(rx.ea)} kJ/mol.`,
        ),
      );
    }
    case 4:
      return choice(
        L('Die Temperatur steigt von 20 °C auf 30 °C. Was ändert sich an der Energieverteilung der Teilchen?', 'The temperature rises from 20 °C to 30 °C. What changes in the energy distribution of the particles?'),
        [
          L('Die Kurve wird flacher und breiter; der kleine Anteil über E_A wächst stark (etwa auf das Doppelte).', 'The curve becomes flatter and wider; the small fraction above E_A grows strongly (roughly doubles).'),
          L('Alle Teilchen haben jetzt mindestens E_A.', 'All particles now have at least E_A.'),
          L('Die Aktivierungsenergie sinkt um 10 kJ/mol.', 'The activation energy falls by 10 kJ/mol.'),
          L('Die Teilchen stoßen doppelt so oft zusammen; die Verteilung bleibt gleich.', 'The particles collide twice as often; the distribution stays the same.'),
        ],
        0,
        L('Die mittlere Energie steigt nur um etwa 3 %, die meisten Teilchen haben weiterhin viel weniger als E_A. Der Anteil über E_A liegt aber weit außen im Ausläufer der Kurve und wächst deshalb stark. Das erklärt die RGT-Regel. E_A selbst ändert sich nicht.', 'The mean energy rises by only about 3 %; most particles still have far less than E_A. But the fraction above E_A lies far out in the tail of the curve and therefore grows strongly. This explains the 10-degree rule. E_A itself does not change.'),
      );
    case 5: {
      // Bildungsenthalpien: NO2 33,2; CO −110,5; NO 91,3; CO2 −393,5 (kJ/mol)
      const dH = 91.3 - 393.5 - 33.2 + 110.5;
      return numeric(
        L('Berechne Δ_rH für NO₂ + CO → NO + CO₂ aus den Standardbildungsenthalpien: Δ_fH(NO₂) = 33,2; Δ_fH(CO) = −110,5; Δ_fH(NO) = 91,3; Δ_fH(CO₂) = −393,5 (alle in kJ/mol).', 'Calculate Δ_rH for NO₂ + CO → NO + CO₂ from the standard enthalpies of formation: Δ_fH(NO₂) = 33.2; Δ_fH(CO) = −110.5; Δ_fH(NO) = 91.3; Δ_fH(CO₂) = −393.5 (all in kJ/mol).'),
        dH,
        0.6,
        'kJ/mol',
        T((f) => `Δ_rH = [91,3 + (−393,5)] − [33,2 + (−110,5)] = ${f(dH, 1)} kJ/mol (exotherm).`, (f) => `Δ_rH = [91.3 + (−393.5)] − [33.2 + (−110.5)] = ${f(dH, 1)} kJ/mol (exothermic).`),
      );
    }
    case 6: {
      const ea = pick([50, 75, 100, 134], rand);
      const dH = pick([-225, -120, -60, 40], rand);
      const back = reverseEa(ea + Math.max(0, dH), dH);
      return numeric(
        T((f) => `Eine Reaktion hat E_A = ${f(ea + Math.max(0, dH))} kJ/mol und Δ_rH = ${f(dH)} kJ/mol. Wie groß ist die Aktivierungsenergie der Rückreaktion (in kJ/mol)?`, (f) => `A reaction has E_A = ${f(ea + Math.max(0, dH))} kJ/mol and Δ_rH = ${f(dH)} kJ/mol. What is the activation energy of the reverse reaction (in kJ/mol)?`),
        back,
        0.6,
        'kJ/mol',
        T((f) => `Die Rückreaktion startet bei den Produkten: E_A(rück) = E_A(hin) − Δ_rH = ${f(ea + Math.max(0, dH))} − (${f(dH)}) = ${f(back)} kJ/mol.`, (f) => `The reverse reaction starts at the products: E_A(reverse) = E_A(forward) − Δ_rH = ${f(ea + Math.max(0, dH))} − (${f(dH)}) = ${f(back)} kJ/mol.`),
      );
    }
    case 7: {
      const ea = pick([40, 50, 60, 80, 100], rand);
      const t1 = pick([20, 25, 30], rand);
      const dT = pick([10, 20], rand);
      const f = arrheniusFactor(ea, t1 + K0, t1 + dT + K0);
      return numeric(
        T((n) => `Eine Reaktion hat E_A = ${n(ea)} kJ/mol. Um welchen Faktor wird sie schneller, wenn die Temperatur von ${n(t1)} °C auf ${n(t1 + dT)} °C steigt? (R = 8,314 J/(mol·K))`, (n) => `A reaction has E_A = ${n(ea)} kJ/mol. By what factor does it become faster when the temperature rises from ${n(t1)} °C to ${n(t1 + dT)} °C? (R = 8.314 J/(mol·K))`),
        f,
        Math.max(0.05, f * 0.02),
        '',
        T(
          (n) => `k₂/k₁ = exp[E_A/R · (1/T₁ − 1/T₂)] = exp[${n(ea * 1000)}/8,314 · (1/${n(t1 + K0, 2)} − 1/${n(t1 + dT + K0, 2)})] = ${n(f, 2)}.`,
          (n) => `k₂/k₁ = exp[E_A/R · (1/T₁ − 1/T₂)] = exp[${n(ea * 1000)}/8.314 · (1/${n(t1 + K0, 2)} − 1/${n(t1 + dT + K0, 2)})] = ${n(f, 2)}.`,
        ),
      );
    }
    case 8: {
      const d = DATA.n2o5;
      const pairs: [number, number][] = [[0, 2], [0, 4], [1, 3], [1, 4], [2, 4]];
      const [i, j] = pick(pairs, rand);
      const ea = eaTwoPoint(d, i, j);
      return numeric(
        T((n) => `Zerfall von N₂O₅: k = ${sci(d.k[i]!, n)} s⁻¹ bei ${n(d.T[i]! - K0)} °C und k = ${sci(d.k[j]!, n)} s⁻¹ bei ${n(d.T[j]! - K0)} °C. Berechne die Aktivierungsenergie in kJ/mol.`, (n) => `Decomposition of N₂O₅: k = ${sci(d.k[i]!, n)} s⁻¹ at ${n(d.T[i]! - K0)} °C and k = ${sci(d.k[j]!, n)} s⁻¹ at ${n(d.T[j]! - K0)} °C. Calculate the activation energy in kJ/mol.`),
        ea,
        Math.max(1, ea * 0.02),
        'kJ/mol',
        T(
          (n) => `E_A = R · ln(k₂/k₁) / (1/T₁ − 1/T₂) = 8,314 · ln(${n(d.k[j]! / d.k[i]!, 1)}) / (1/${n(d.T[i]!, 2)} − 1/${n(d.T[j]!, 2)}) J/mol = ${n(ea, 1)} kJ/mol.`,
          (n) => `E_A = R · ln(k₂/k₁) / (1/T₁ − 1/T₂) = 8.314 · ln(${n(d.k[j]! / d.k[i]!, 1)}) / (1/${n(d.T[i]!, 2)} − 1/${n(d.T[j]!, 2)}) J/mol = ${n(ea, 1)} kJ/mol.`,
        ),
      );
    }
    case 9: {
      const slope = -pick([6000, 7500, 9000, 12000, 15000], rand);
      const ea = (-slope * GAS_CONSTANT) / 1000;
      return numeric(
        T((n) => `Die Auftragung von ln k gegen 1/T ergibt eine Gerade mit der Steigung ${n(slope)} K. Wie groß ist die Aktivierungsenergie (in kJ/mol)?`, (n) => `The plot of ln k against 1/T gives a straight line with gradient ${n(slope)} K. What is the activation energy (in kJ/mol)?`),
        ea,
        Math.max(0.5, ea * 0.01),
        'kJ/mol',
        T((n) => `ln k = ln A − E_A/(R·T): Die Steigung ist −E_A/R. E_A = −Steigung · R = ${n(-slope)} K · 8,314 J/(mol·K) = ${n(ea, 1)} kJ/mol.`, (n) => `ln k = ln A − E_A/(R·T): the gradient is −E_A/R. E_A = −gradient · R = ${n(-slope)} K · 8.314 J/(mol·K) = ${n(ea, 1)} kJ/mol.`),
      );
    }
    case 10: {
      const f = pick([2, 3, 4], rand);
      const ea = eaForFactor(f, 20 + K0, 30 + K0);
      return numeric(
        T((n) => `Nach der RGT-Regel wird eine Reaktion bei einer Erwärmung von 20 °C auf 30 °C ${n(f)}-mal so schnell. Welche Aktivierungsenergie folgt daraus (in kJ/mol)?`, (n) => `According to the 10-degree rule, a reaction becomes ${n(f)} times as fast when warmed from 20 °C to 30 °C. What activation energy follows from this (in kJ/mol)?`),
        ea,
        Math.max(0.6, ea * 0.015),
        'kJ/mol',
        T((n) => `E_A = R · ln ${n(f)} / (1/293,15 K − 1/303,15 K) = ${n(ea, 1)} kJ/mol.`, (n) => `E_A = R · ln ${n(f)} / (1/293.15 K − 1/303.15 K) = ${n(ea, 1)} kJ/mol.`),
      );
    }
    case 11: {
      const ea = pick([40, 60, 80], rand);
      const t1 = pick([0, 20, 40], rand);
      const t2 = t1 + 20;
      const f = arrheniusFactor(ea, t1 + K0, t2 + K0);
      return numeric(
        T((n) => `Näherungsweise wächst der Anteil der Teilchen mit E ≥ E_A wie e^(−E_A/(RT)). Um welchen Faktor nimmt dieser Anteil zu, wenn die Temperatur von ${n(t1)} °C auf ${n(t2)} °C steigt (E_A = ${n(ea)} kJ/mol)?`, (n) => `Approximately, the fraction of particles with E ≥ E_A grows like e^(−E_A/(RT)). By what factor does this fraction increase when the temperature rises from ${n(t1)} °C to ${n(t2)} °C (E_A = ${n(ea)} kJ/mol)?`),
        f,
        Math.max(0.05, f * 0.02),
        '',
        T((n) => `e^(−E_A/(R·T₂)) / e^(−E_A/(R·T₁)) = exp[E_A/R · (1/T₁ − 1/T₂)] = ${n(f, 2)}. Die Energieverteilung genau gerechnet gibt einen etwas kleineren Wert.`, (n) => `e^(−E_A/(R·T₂)) / e^(−E_A/(R·T₁)) = exp[E_A/R · (1/T₁ − 1/T₂)] = ${n(f, 2)}. The exact energy distribution gives a slightly smaller value.`),
      );
    }
    default: {
      const ea = pick([50, 60, 75], rand);
      const A = 1e10;
      const k = pick([0.01, 0.1, 1], rand);
      const Tk = (ea * 1000) / (GAS_CONSTANT * Math.log(A / k));
      const tc = Tk - K0;
      return numeric(
        T((n) => `Für eine Reaktion gilt k = A · e^(−E_A/(RT)) mit A = 10¹⁰ s⁻¹ und E_A = ${n(ea)} kJ/mol. Bei welcher Temperatur (in °C) erreicht k den Wert ${n(k, 2)} s⁻¹?`, (n) => `A reaction has k = A · e^(−E_A/(RT)) with A = 10¹⁰ s⁻¹ and E_A = ${n(ea)} kJ/mol. At what temperature (in °C) does k reach ${n(k, 2)} s⁻¹?`),
        tc,
        1.5,
        '°C',
        T((n) => `T = E_A / (R · ln(A/k)) = ${n(ea * 1000)} / (8,314 · ln(${sci(A / k, n)})) K = ${n(Tk, 1)} K = ${n(tc, 1)} °C.`, (n) => `T = E_A / (R · ln(A/k)) = ${n(ea * 1000)} / (8.314 · ln(${sci(A / k, n)})) K = ${n(Tk, 1)} K = ${n(tc, 1)} °C.`),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer (1, 2, …), Zahl mit Komma oder Punkt, Einheit erlaubt */
export function checkTask(task: EaTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(kJ\/mol|°C|K)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
