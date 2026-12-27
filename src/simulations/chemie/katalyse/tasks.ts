/**
 * Übungsaufgaben „Katalyse“: 12 Arten, die ersten sechs auf grundlegendem,
 * die anderen auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { joinThousands } from '../../../sim-core';
import { GAS_CONSTANT } from '../../../sim-core/chem';
import { coConversion, eaDrop, esterEquilibrium, K0, oxygenFinal, rng, speedUp, SURFACE, tableEnthalpy, type Localized } from './model';

export const TASK_COUNT = 12;

export interface CatTask {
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

/** Zahl in wissenschaftlicher Schreibweise (1 Nachkommastelle in der Mantisse) */
function sci(v: number, n: (v: number, d?: number) => string): string {
  const e = Math.floor(Math.log10(Math.abs(v)));
  const m = v / Math.pow(10, e);
  const sup = String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
  return `${n(m, 1)} · 10${sup}`;
}

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): CatTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const rand = rng(nn * 41 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): CatTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): CatTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Zu Wasserstoffperoxid gibt man etwas Braunstein. Welche Aussage über den Braunstein stimmt?', 'A little manganese dioxide is added to hydrogen peroxide. Which statement about the manganese dioxide is correct?'),
        [
          L('Er beschleunigt die Zersetzung und liegt am Ende unverändert vor; es entsteht nicht mehr Sauerstoff.', 'It speeds up the decomposition and is unchanged at the end; no more oxygen is formed.'),
          L('Er wird verbraucht und liefert den Sauerstoff.', 'It is used up and supplies the oxygen.'),
          L('Er sorgt dafür, dass mehr Sauerstoff entsteht.', 'It makes more oxygen form.'),
          L('Er liefert die Energie, die für die Reaktion nötig ist.', 'It supplies the energy needed for the reaction.'),
        ],
        0,
        L('Ein Katalysator beschleunigt die Reaktion, wird aber nicht verbraucht: Die Masse des Braunsteins ist vorher und nachher gleich, eine zweite Portion H₂O₂ zersetzt sich genauso schnell. Die Sauerstoffmenge hängt nur von der H₂O₂-Menge ab.', 'A catalyst speeds up the reaction but is not used up: the mass of manganese dioxide is the same before and after, and a second portion of H₂O₂ decomposes just as fast. The amount of oxygen depends only on the amount of H₂O₂.'),
      );
    case 2: {
      const ea = pick([60, 75, 90, 120], rand);
      const eaCat = pick([20, 30, 40], rand);
      const dH = -pick([50, 100, 150, 200], rand);
      return choice(
        T((n) => `In einem Energiediagramm liegt der Berg ohne Katalysator ${n(ea)} kJ/mol, mit Katalysator ${n(eaCat)} kJ/mol über den Edukten; die Produkte liegen ${n(-dH)} kJ/mol unter den Edukten. Welche Aussage stimmt?`, (n) => `In an energy diagram the peak lies ${n(ea)} kJ/mol above the reactants without catalyst and ${n(eaCat)} kJ/mol with catalyst; the products lie ${n(-dH)} kJ/mol below the reactants. Which statement is correct?`),
        [
          T((n) => `E_A sinkt um ${n(ea - eaCat)} kJ/mol; Δ_rH = ${n(dH)} kJ/mol mit und ohne Katalysator.`, (n) => `E_A falls by ${n(ea - eaCat)} kJ/mol; Δ_rH = ${n(dH)} kJ/mol with and without catalyst.`),
          T((n) => `E_A sinkt um ${n(ea - eaCat)} kJ/mol; mit Katalysator ist Δ_rH = ${n(dH - (ea - eaCat))} kJ/mol.`, (n) => `E_A falls by ${n(ea - eaCat)} kJ/mol; with catalyst Δ_rH = ${n(dH - (ea - eaCat))} kJ/mol.`),
          T((n) => `Der Katalysator liefert ${n(ea - eaCat)} kJ/mol Energie.`, (n) => `The catalyst supplies ${n(ea - eaCat)} kJ/mol of energy.`),
          T((n) => `E_A steigt auf ${n(ea + eaCat)} kJ/mol.`, (n) => `E_A rises to ${n(ea + eaCat)} kJ/mol.`),
        ],
        0,
        T(
          (n) => `Der Katalysator eröffnet einen Weg mit niedrigerem Berg: E_A = ${n(ea)} → ${n(eaCat)} kJ/mol. Edukte und Produkte bleiben gleich, also auch Δ_rH = ${n(dH)} kJ/mol.`,
          (n) => `The catalyst opens a path with a lower hill: E_A = ${n(ea)} → ${n(eaCat)} kJ/mol. Reactants and products stay the same, and so does Δ_rH = ${n(dH)} kJ/mol.`,
        ),
      );
    }
    case 3: {
      const vol = pick([2, 4, 5, 6, 8], rand);
      const V = oxygenFinal(vol);
      return numeric(
        T((n) => `${n(vol)} mL Wasserstoffperoxid-Lösung (w = 3 %, ρ = 1,0 g/mL) werden mit Braunstein vollständig zersetzt: 2 H₂O₂ → 2 H₂O + O₂. Wie viel Milliliter Sauerstoff entstehen bei 20 °C (V_m = 24,06 L/mol)?`, (n) => `${n(vol)} mL of hydrogen peroxide solution (w = 3 %, ρ = 1.0 g/mL) are completely decomposed with manganese dioxide: 2 H₂O₂ → 2 H₂O + O₂. How many millilitres of oxygen form at 20 °C (V_m = 24.06 L/mol)?`),
        V,
        Math.max(0.5, V * 0.02),
        'mL',
        T(
          (n) => `m(H₂O₂) = ${n(vol)} g · 0,03 = ${n(vol * 0.03, 2)} g; n = ${n(vol * 0.03, 2)} g / 34,01 g/mol = ${n(vol * 0.03 / 34.0147 * 1000, 2)} mmol; n(O₂) = ${n(vol * 0.03 / 34.0147 * 500, 2)} mmol; V = ${n(V, 1)} mL. Der Braunstein ändert daran nichts.`,
          (n) => `m(H₂O₂) = ${n(vol)} g · 0.03 = ${n(vol * 0.03, 2)} g; n = ${n(vol * 0.03, 2)} g / 34.01 g/mol = ${n(vol * 0.03 / 34.0147 * 1000, 2)} mmol; n(O₂) = ${n(vol * 0.03 / 34.0147 * 500, 2)} mmol; V = ${n(V, 1)} mL. The manganese dioxide does not change this.`,
        ),
      );
    }
    case 4: {
      const cases: [Localized, number][] = [
        [L('Braunstein (fest) in Wasserstoffperoxid-Lösung', 'manganese dioxide (solid) in hydrogen peroxide solution'), 1],
        [L('Kaliumiodid-Lösung in Wasserstoffperoxid-Lösung', 'potassium iodide solution in hydrogen peroxide solution'), 0],
        [L('Platin im Abgaskatalysator (Gase an fester Oberfläche)', 'platinum in a catalytic converter (gases on a solid surface)'), 1],
        [L('Katalase aus der Kartoffel', 'catalase from a potato'), 2],
        [L('Schwefelsäure bei der Veresterung (alles gelöst)', 'sulfuric acid in esterification (everything dissolved)'), 0],
        [L('Amylase im Speichel spaltet Stärke', 'amylase in saliva splits starch'), 2],
      ];
      const [what, correct] = pick(cases, rand);
      return choice(
        { de: `Um welche Art von Katalyse handelt es sich: ${what.de}?`, en: `What type of catalysis is this: ${what.en}?` },
        [L('homogen (Katalysator und Stoffe in einer Phase)', 'homogeneous (catalyst and substances in one phase)'), L('heterogen (Katalysator in einer anderen Phase, meist fest)', 'heterogeneous (catalyst in a different phase, usually solid)'), L('enzymatisch (Biokatalysator)', 'enzymatic (biocatalyst)')],
        correct,
        L('Homogen: alles in einer Phase (z. B. gelöst). Heterogen: Der Katalysator ist meist ein Feststoff, die Reaktion läuft an seiner Oberfläche. Enzymatisch: Ein Protein ist der Katalysator.', 'Homogeneous: everything in one phase (e.g. dissolved). Heterogeneous: the catalyst is usually a solid, the reaction takes place on its surface. Enzymatic: a protein is the catalyst.'),
      );
    }
    case 5: {
      const dH = tableEnthalpy('2 H2O2(l) -> 2 H2O(l) + O2(g)');
      return numeric(
        L('Berechne Δ_rH für 2 H₂O₂(l) → 2 H₂O(l) + O₂(g) aus den Bildungsenthalpien Δ_fH(H₂O₂, l) = −187,8 kJ/mol und Δ_fH(H₂O, l) = −285,8 kJ/mol (in kJ/mol).', 'Calculate Δ_rH for 2 H₂O₂(l) → 2 H₂O(l) + O₂(g) from the enthalpies of formation Δ_fH(H₂O₂, l) = −187.8 kJ/mol and Δ_fH(H₂O, l) = −285.8 kJ/mol (in kJ/mol).'),
        dH,
        0.6,
        'kJ/mol',
        T(
          (n) => `Δ_rH = 2 · (−285,8) − 2 · (−187,8) = ${n(dH, 1)} kJ/mol. Ein Katalysator ändert diesen Wert nicht.`,
          (n) => `Δ_rH = 2 · (−285.8) − 2 · (−187.8) = ${n(dH, 1)} kJ/mol. A catalyst does not change this value.`,
        ),
      );
    }
    case 6:
      return choice(
        L('Ein Enzym arbeitet bei 40 °C schneller als bei 20 °C. Bei 70 °C arbeitet es fast gar nicht mehr. Warum?', 'An enzyme works faster at 40 °C than at 20 °C. At 70 °C it hardly works at all. Why?'),
        [
          L('Das Enzym (ein Protein) wird bei hoher Temperatur zerstört (denaturiert); das aktive Zentrum passt nicht mehr.', 'The enzyme (a protein) is destroyed (denatured) at high temperature; the active site no longer fits.'),
          L('Bei 70 °C ist die Aktivierungsenergie größer.', 'At 70 °C the activation energy is larger.'),
          L('Bei 70 °C ist das Substrat verbraucht.', 'At 70 °C the substrate has been used up.'),
          L('Die Teilchen bewegen sich bei 70 °C langsamer.', 'At 70 °C the particles move more slowly.'),
        ],
        0,
        L('Bis zum Optimum steigt die Geschwindigkeit wie bei jeder Reaktion. Darüber verliert das Protein seine räumliche Form, das Substrat passt nicht mehr ins aktive Zentrum – die Geschwindigkeit fällt steil ab.', 'Up to the optimum the rate rises as for any reaction. Above it the protein loses its shape, the substrate no longer fits the active site – the rate drops steeply.'),
      );
    case 7: {
      const ea = pick([60, 75, 90], rand);
      const drop = pick([10, 15, 20, 25], rand);
      const tc = pick([20, 25, 37], rand);
      const f = speedUp(ea, ea - drop, tc + K0);
      return numeric(
        T((n) => `Ein Katalysator senkt die Aktivierungsenergie von ${n(ea)} auf ${n(ea - drop)} kJ/mol. Um welchen Faktor wird die Reaktion bei ${n(tc)} °C schneller, wenn sich der Vorfaktor A nicht ändert? (R = 8,314 J/(mol·K))`, (n) => `A catalyst lowers the activation energy from ${n(ea)} to ${n(ea - drop)} kJ/mol. By what factor does the reaction become faster at ${n(tc)} °C if the pre-exponential factor A does not change? (R = 8.314 J/(mol·K))`),
        f,
        f * 0.03,
        '',
        T(
          (n) => `k_kat/k = e^(ΔE_A/(R·T)) = e^(${n(drop * 1000)} / (8,314 · ${n(tc + K0, 2)})) = e^${n((drop * 1000) / (GAS_CONSTANT * (tc + K0)), 2)} ≈ ${f >= 1e4 ? sci(f, n) : n(f, 0)}.`,
          (n) => `k_cat/k = e^(ΔE_A/(R·T)) = e^(${n(drop * 1000)} / (8.314 · ${n(tc + K0, 2)})) = e^${n((drop * 1000) / (GAS_CONSTANT * (tc + K0)), 2)} ≈ ${f >= 1e4 ? sci(f, n) : n(f, 0)}.`,
        ),
      );
    }
    case 8: {
      const f = pick([100, 1000, 1e4, 1e6], rand);
      const tc = pick([20, 25], rand);
      const drop = eaDrop(f, tc + K0);
      return numeric(
        T((n) => `Mit einem Katalysator läuft eine Reaktion bei ${n(tc)} °C ${f >= 1e4 ? sci(f, n) : n(f)}-mal so schnell (gleicher Vorfaktor). Um wie viel kJ/mol wurde die Aktivierungsenergie gesenkt?`, (n) => `With a catalyst a reaction runs ${f >= 1e4 ? sci(f, n) : n(f)} times as fast at ${n(tc)} °C (same pre-exponential factor). By how many kJ/mol was the activation energy lowered?`),
        drop,
        Math.max(0.3, drop * 0.02),
        'kJ/mol',
        T((n) => `ΔE_A = R · T · ln f = 8,314 · ${n(tc + K0, 2)} · ln(${f >= 1e4 ? sci(f, n) : n(f)}) J/mol = ${n(drop, 1)} kJ/mol.`, (n) => `ΔE_A = R · T · ln f = 8.314 · ${n(tc + K0, 2)} · ln(${f >= 1e4 ? sci(f, n) : n(f)}) J/mol = ${n(drop, 1)} kJ/mol.`),
      );
    }
    case 9:
      return choice(
        L('Iodid katalysiert die Zersetzung von H₂O₂ in zwei Schritten: H₂O₂ + I⁻ → H₂O + IO⁻ und H₂O₂ + IO⁻ → H₂O + O₂ + I⁻. Welche Aussage stimmt?', 'Iodide catalyses the decomposition of H₂O₂ in two steps: H₂O₂ + I⁻ → H₂O + IO⁻ and H₂O₂ + IO⁻ → H₂O + O₂ + I⁻. Which statement is correct?'),
        [
          L('Summe: 2 H₂O₂ → 2 H₂O + O₂; I⁻ ist der Katalysator, IO⁻ eine Zwischenstufe.', 'Sum: 2 H₂O₂ → 2 H₂O + O₂; I⁻ is the catalyst, IO⁻ an intermediate.'),
          L('Summe: 2 H₂O₂ + I⁻ → 2 H₂O + O₂ + IO⁻; I⁻ wird verbraucht.', 'Sum: 2 H₂O₂ + I⁻ → 2 H₂O + O₂ + IO⁻; I⁻ is used up.'),
          L('IO⁻ ist der Katalysator, I⁻ eine Zwischenstufe.', 'IO⁻ is the catalyst, I⁻ an intermediate.'),
          L('Der Katalysator nimmt an keinem Schritt teil.', 'The catalyst takes part in neither step.'),
        ],
        0,
        L('Addiert man beide Schritte, kürzen sich I⁻ und IO⁻ heraus. I⁻ wird im ersten Schritt verbraucht und im zweiten zurückgebildet (Katalysator); IO⁻ entsteht und wird verbraucht (Zwischenstufe).', 'Adding both steps, I⁻ and IO⁻ cancel. I⁻ is used in the first step and regenerated in the second (catalyst); IO⁻ is formed and used up (intermediate).'),
      );
    case 10: {
      const a = pick([1, 2, 3], rand);
      const x = esterEquilibrium(a);
      return numeric(
        T((n) => `1 mol Essigsäure und ${n(a)} mol Ethanol reagieren mit Schwefelsäure als Katalysator zu Ethylacetat und Wasser (K = 4). Wie viel mol Ester liegen im Gleichgewicht vor?`, (n) => `1 mol of acetic acid and ${n(a)} mol of ethanol react with sulfuric acid as catalyst to form ethyl acetate and water (K = 4). How many moles of ester are present at equilibrium?`),
        x,
        0.01,
        'mol',
        T(
          (n) => `x² / ((1 − x)(${n(a)} − x)) = 4 → x = ${n(x, 3)} mol. Ohne Katalysator ist es genauso viel – es dauert nur länger.`,
          (n) => `x² / ((1 − x)(${n(a)} − x)) = 4 → x = ${n(x, 3)} mol. Without catalyst it is exactly the same – it just takes longer.`,
        ),
      );
    }
    case 11: {
      const km = pick([10, 20, 25, 50], rand);
      const k = pick([0.5, 1, 2, 3, 4], rand);
      const S = km * k;
      const v = S / (km + S);
      return numeric(
        T((n) => `Für ein Enzym ist K_M = ${n(km)} mmol/L. Welchen Bruchteil von v_max erreicht es bei [S] = ${n(S)} mmol/L (in %)?`, (n) => `An enzyme has K_M = ${n(km)} mmol/L. What fraction of v_max does it reach at [S] = ${n(S)} mmol/L (in %)?`),
        v * 100,
        0.6,
        '%',
        T((n) => `v / v_max = [S] / (K_M + [S]) = ${n(S)} / (${n(km)} + ${n(S)}) = ${n(v * 100, 1)} %.`, (n) => `v / v_max = [S] / (K_M + [S]) = ${n(S)} / (${n(km)} + ${n(S)}) = ${n(v * 100, 1)} %.`),
      );
    }
    default: {
      const poison = pick([0.5, 0.75, 0.9], rand);
      const tc = pick([250, 300], rand);
      const T0 = tc + K0;
      const kt = SURFACE.aCat * Math.exp((-SURFACE.eaCat * 1000) / (GAS_CONSTANT * T0));
      const x0 = coConversion(T0, { catalyst: true, poison: 0, sites: 'mittel' });
      const x1 = 1 - Math.exp(-kt * (1 - poison));
      return numeric(
        T((n) => `Im Abgaskatalysator gilt für den Umsatz X = 1 − e^(−k·τ). Bei ${n(tc)} °C ist k·τ = ${n(kt, 2)} (Umsatz ${n(x0 * 100, 0)} %). Blei vergiftet ${n(poison * 100)} % der Plätze, k·τ sinkt entsprechend. Welcher Umsatz bleibt (in %)?`, (n) => `In a catalytic converter the conversion is X = 1 − e^(−k·τ). At ${n(tc)} °C, k·τ = ${n(kt, 2)} (conversion ${n(x0 * 100, 0)} %). Lead poisons ${n(poison * 100)} % of the sites, so k·τ falls accordingly. What conversion remains (in %)?`),
        x1 * 100,
        1,
        '%',
        T((n) => `k·τ = ${n(kt, 2)} · ${n(1 - poison, 2)} = ${n(kt * (1 - poison), 2)}; X = 1 − e^(−${n(kt * (1 - poison), 2)}) = ${n(x1 * 100, 1)} %. Bleihaltiges Benzin ist deshalb für Autos mit Katalysator verboten.`, (n) => `k·τ = ${n(kt, 2)} · ${n(1 - poison, 2)} = ${n(kt * (1 - poison), 2)}; X = 1 − e^(−${n(kt * (1 - poison), 2)}) = ${n(x1 * 100, 1)} %. That is why leaded petrol is banned for cars with a catalytic converter.`),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer (1, 2, …), Zahl mit Komma oder Punkt, Einheit erlaubt */
export function checkTask(task: CatTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(kJ\/mol|mL|mol|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
