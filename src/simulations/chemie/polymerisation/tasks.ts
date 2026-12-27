/**
 * Übungsaufgaben „Polymerisation“: 12 Arten, die ersten sechs auf grundlegendem,
 * die anderen auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { joinThousands } from '../../../sim-core';
import { MEAN_BOND_ENTHALPY } from '../../../sim-core/chem';
import { bondEnthalpyEstimate, MONOMER, monomerMass, MONOMERS, rng, type Localized, type MonomerId } from './model';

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

/** Substituent als Text mit tiefgestellten Ziffern */
const sub = (s: string) => s.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);

/** Strukturausschnitt aus drei Einheiten als Text, z. B. „–CH₂–CHCl–CH₂–CHCl–CH₂–CHCl–“ */
export function segmentText(id: MonomerId, units = 3): string {
  const s = MONOMER[id].sub;
  const c1 = carbonGroup(s[0], s[1]);
  const c2 = carbonGroup(s[2], s[3]);
  return '–' + Array.from({ length: units }, () => `${c1}–${c2}`).join('–') + '–';
}

/** Kohlenstoff mit zwei Substituenten als verkürzte Formel: CH₂, CHCl, CF₂, C(CH₃)(COOCH₃) */
function carbonGroup(a: string, b: string): string {
  const hs = [a, b].filter((x) => x === 'H').length;
  const others = [a, b].filter((x) => x !== 'H');
  if (others.length === 0) return `CH${hs === 2 ? '₂' : ''}`;
  if (others.length === 1) {
    const o = sub(others[0]!);
    return hs === 1 ? (o.length > 2 ? `CH(${o})` : `CH${o}`) : `C${o}`;
  }
  if (others[0] === others[1] && others[0]!.length <= 2) return `C${sub(others[0]!)}₂`;
  return `C(${sub(others[0]!)})(${sub(others[1]!)})`;
}

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): PolyTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const rand = rng(nn * 43 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): PolyTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): PolyTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const id = pick(['propen', 'vinylchlorid', 'styrol', 'tfe'] as const, rand);
      const others = MONOMERS.filter((m) => m !== id && m !== 'mma').slice(0, 3);
      return choice(
        L(`Ein Polymer hat den Strukturausschnitt ${segmentText(id)}. Aus welchem Monomer ist es entstanden?`, `A polymer has the structural section ${segmentText(id)}. Which monomer was it made from?`),
        [id, ...others].map((m) => MONOMER[m].name),
        0,
        L(
          `Die Wiederholungseinheit ist ${segmentText(id, 1).slice(1, -1)}. Mit einer C=C-Doppelbindung zwischen den beiden C-Atomen ergibt sich das Monomer ${MONOMER[id].name.de}; das Polymer heißt ${MONOMER[id].polymer.de} (${MONOMER[id].short}).`,
          `The repeating unit is ${segmentText(id, 1).slice(1, -1)}. With a C=C double bond between the two C atoms this gives the monomer ${MONOMER[id].name.en}; the polymer is ${MONOMER[id].polymer.en} (${MONOMER[id].short}).`,
        ),
      );
    }
    case 2:
      return choice(
        L('Welche Aussage über Polyethen stimmt?', 'Which statement about polyethene is correct?'),
        [
          L('Es enthält nur C–C- und C–H-Einfachbindungen; die Doppelbindungen des Ethens sind verschwunden.', 'It contains only C–C and C–H single bonds; the double bonds of ethene have gone.'),
          L('Jede Einheit enthält noch eine C=C-Doppelbindung.', 'Every unit still contains a C=C double bond.'),
          L('Bei der Bildung wird je Einheit ein Wassermolekül abgespalten.', 'One water molecule is split off for each unit formed.'),
          L('Es besteht aus Ethen-Molekülen, die nur nebeneinanderliegen.', 'It consists of ethene molecules that merely lie side by side.'),
        ],
        0,
        L('Bei der Polymerisation wird aus jeder C=C-Doppelbindung eine Einfachbindung innerhalb der Einheit und eine neue C–C-Bindung zur nächsten Einheit. Es wird nichts abgespalten.', 'In polymerisation each C=C double bond becomes a single bond within the unit plus a new C–C bond to the next unit. Nothing is split off.'),
      );
    case 3: {
      const id = pick(['ethen', 'vinylchlorid', 'styrol', 'propen'] as const, rand);
      const mP = pick([28000, 56000, 84000, 125000, 210000], rand);
      const mm = monomerMass(id);
      const p = mP / mm;
      return numeric(
        T((n) => `Eine Probe ${MONOMER[id].polymer.de} hat eine mittlere molare Masse von ${n(mP)} g/mol. Berechne den mittleren Polymerisationsgrad (M(${sub(MONOMER[id].formula)}) = ${n(mm, 2)} g/mol).`, (n) => `A sample of ${MONOMER[id].polymer.en} has a mean molar mass of ${n(mP)} g/mol. Calculate the mean degree of polymerisation (M(${sub(MONOMER[id].formula)}) = ${n(mm, 2)} g/mol).`),
        p,
        Math.max(1, p * 0.01),
        '',
        T((n) => `n = M(Polymer) / M(Monomer) = ${n(mP)} / ${n(mm, 2)} ≈ ${n(p, 0)}. Die Endgruppen fallen bei so langen Ketten nicht ins Gewicht.`, (n) => `n = M(polymer) / M(monomer) = ${n(mP)} / ${n(mm, 2)} ≈ ${n(p, 0)}. The end groups do not matter for such long chains.`),
      );
    }
    case 4:
      return choice(
        L('Welcher Stoff kann durch Polymerisation (Kettenwachstum an Doppelbindungen) ein Polymer bilden?', 'Which substance can form a polymer by polymerisation (chain growth at double bonds)?'),
        [L('Propen, CH₂=CH–CH₃', 'propene, CH₂=CH–CH₃'), L('Propan, CH₃–CH₂–CH₃', 'propane, CH₃–CH₂–CH₃'), L('Ethanol, C₂H₅OH', 'ethanol, C₂H₅OH'), L('Chlormethan, CH₃Cl', 'chloromethane, CH₃Cl')],
        0,
        L('Für die Polymerisation braucht das Monomer eine C=C-Doppelbindung. Propan, Ethanol und Chlormethan haben nur Einfachbindungen.', 'For polymerisation the monomer needs a C=C double bond. Propane, ethanol and chloromethane have only single bonds.'),
      );
    case 5: {
      const m = pick([5, 10, 12.5, 20, 50], rand);
      const x = pick([0.8, 0.9, 1], rand);
      return numeric(
        T((n) => `Aus ${n(m, 1)} g Styrol werden ${n(x * 100)} % zu Polystyrol umgesetzt. Wie viel Gramm Polystyrol entstehen?`, (n) => `Of ${n(m, 1)} g of styrene, ${n(x * 100)} % is converted to polystyrene. How many grams of polystyrene form?`),
        m * x,
        0.05,
        'g',
        T((n) => `Bei der Polymerisation entsteht kein Nebenprodukt: m(Polymer) = m(umgesetztes Monomer) = ${n(m, 1)} g · ${n(x, 2)} = ${n(m * x, 2)} g.`, (n) => `Polymerisation gives no by-product: m(polymer) = m(converted monomer) = ${n(m, 1)} g · ${n(x, 2)} = ${n(m * x, 2)} g.`),
      );
    }
    case 6:
      return choice(
        L('In welcher Reihenfolge laufen die Schritte der radikalischen Polymerisation ab?', 'In which order do the steps of radical polymerisation happen?'),
        [
          L('Initiator zerfällt → Radikal greift Monomer an → Kette wächst → zwei Radikale vereinigen sich', 'initiator decomposes → radical attacks monomer → chain grows → two radicals combine'),
          L('Monomere verbinden sich → Initiator zerfällt → Kette wächst → Abbruch', 'monomers join → initiator decomposes → chain grows → termination'),
          L('Kette wächst → Initiator zerfällt → Abbruch → Start', 'chain grows → initiator decomposes → termination → initiation'),
          L('Zwei Radikale vereinigen sich → Kette wächst → Initiator zerfällt', 'two radicals combine → chain grows → initiator decomposes'),
        ],
        0,
        L('Start: Der Initiator zerfällt in Radikale, die ein Monomer angreifen. Kettenwachstum: Das Kettenende bleibt ein Radikal und lagert weitere Monomere an. Abbruch: Zwei Radikale reagieren miteinander.', 'Initiation: the initiator splits into radicals that attack a monomer. Propagation: the chain end stays a radical and adds more monomers. Termination: two radicals react with each other.'),
      );
    case 7: {
      const units = pick([1, 2, 3, 5, 10], rand);
      const dH = units * bondEnthalpyEstimate();
      const cc = MEAN_BOND_ENTHALPY['C=C']!;
      const c = MEAN_BOND_ENTHALPY['C-C']!;
      return numeric(
        T((n) => `Schätze mit mittleren Bindungsenthalpien (C=C: ${n(cc)} kJ/mol, C–C: ${n(c)} kJ/mol) die Reaktionsenthalpie, wenn ${n(units)} mol Ethen polymerisieren (in kJ).`, (n) => `Estimate with mean bond enthalpies (C=C: ${n(cc)} kJ/mol, C–C: ${n(c)} kJ/mol) the enthalpy change when ${n(units)} mol of ethene polymerise (in kJ).`),
        dH,
        Math.max(1, Math.abs(dH) * 0.01),
        'kJ',
        T((n) => `Je Monomer wird eine C=C gebrochen und es entstehen zwei C–C: ${n(cc)} − 2 · ${n(c)} = ${n(bondEnthalpyEstimate())} kJ/mol. Für ${n(units)} mol: ${n(dH)} kJ. Die Reaktion ist exotherm.`, (n) => `Per monomer one C=C is broken and two C–C are formed: ${n(cc)} − 2 · ${n(c)} = ${n(bondEnthalpyEstimate())} kJ/mol. For ${n(units)} mol: ${n(dH)} kJ. The reaction is exothermic.`),
      );
    }
    case 8: {
      const f = pick([4, 9, 16, 0.25], rand);
      const r = Math.sqrt(f);
      return numeric(
        T((n) => `Die Initiatorkonzentration wird mit dem Faktor ${n(f, f < 1 ? 2 : 0)} multipliziert, alles andere bleibt gleich. Mit welchem Faktor ändert sich die kinetische Kettenlänge ν?`, (n) => `The initiator concentration is multiplied by ${n(f, f < 1 ? 2 : 0)}; everything else stays the same. By what factor does the kinetic chain length ν change?`),
        1 / r,
        0.01,
        '',
        T((n) => `R_p ∝ √[I], also wird die Reaktion ${n(r, r < 1 ? 1 : 0)}-mal so schnell. ν = R_p / R_i ∝ √[I] / [I] = 1/√[I]: Faktor 1/${n(r, r < 1 ? 1 : 0)} = ${n(1 / r, 2)}. Mehr Initiator ergibt kürzere Ketten.`, (n) => `R_p ∝ √[I], so the reaction becomes ${n(r, r < 1 ? 1 : 0)} times as fast. ν = R_p / R_i ∝ √[I] / [I] = 1/√[I]: factor 1/${n(r, r < 1 ? 1 : 0)} = ${n(1 / r, 2)}. More initiator gives shorter chains.`),
      );
    }
    case 9: {
      const nu = pick([250, 400, 500, 800], rand);
      const mm = monomerMass('styrol');
      const M = 2 * nu * mm;
      return numeric(
        T((n) => `Bei der Polymerisation von Styrol ist die kinetische Kettenlänge ν = ${n(nu)}. Die Ketten brechen durch Rekombination ab. Berechne die mittlere molare Masse des Polystyrols in g/mol (M(C₈H₈) = ${n(mm, 2)} g/mol, Endgruppen vernachlässigen).`, (n) => `In the polymerisation of styrene the kinetic chain length is ν = ${n(nu)}. Chains terminate by recombination. Calculate the mean molar mass of the polystyrene in g/mol (M(C₈H₈) = ${n(mm, 2)} g/mol, ignore end groups).`),
        M,
        M * 0.01,
        'g/mol',
        T((n) => `Bei Rekombination verbinden sich zwei wachsende Ketten: P_n = 2ν = ${n(2 * nu)}. M = ${n(2 * nu)} · ${n(mm, 2)} g/mol ≈ ${n(M, 0)} g/mol.`, (n) => `In recombination two growing chains join: P_n = 2ν = ${n(2 * nu)}. M = ${n(2 * nu)} · ${n(mm, 2)} g/mol ≈ ${n(M, 0)} g/mol.`),
      );
    }
    case 10: {
      const rek = rand() < 0.5;
      return choice(
        rek
          ? L('Wie viele Initiatorbruchstücke trägt ein Polymermolekül, das durch Rekombination entstanden ist?', 'How many initiator fragments does a polymer molecule carry that was formed by recombination?')
          : L('Wie viele Initiatorbruchstücke trägt jedes der beiden Polymermoleküle nach einer Disproportionierung?', 'How many initiator fragments does each of the two polymer molecules carry after disproportionation?'),
        [L('zwei', 'two'), L('eines', 'one'), L('keines', 'none'), L('eines je Einheit', 'one per unit')],
        rek ? 0 : 1,
        L(
          'Jede Kette beginnt mit einem Initiatorbruchstück. Bei der Rekombination verbinden sich zwei Ketten: zwei Bruchstücke, eines an jedem Ende. Bei der Disproportionierung bleiben die Ketten getrennt: je ein Bruchstück. Der Initiator wird also verbraucht – er ist kein Katalysator.',
          'Every chain starts with an initiator fragment. In recombination two chains join: two fragments, one at each end. In disproportionation the chains stay separate: one fragment each. So the initiator is used up – it is not a catalyst.',
        ),
      );
    }
    case 11: {
      const t = pick(['iso', 'syndio', 'ata'] as const, rand);
      const desc = {
        iso: L('alle CH₃-Gruppen auf derselben Seite der Kette', 'all CH₃ groups on the same side of the chain'),
        syndio: L('die CH₃-Gruppen abwechselnd auf beiden Seiten', 'the CH₃ groups alternating on both sides'),
        ata: L('die CH₃-Gruppen zufällig auf beiden Seiten', 'the CH₃ groups randomly on both sides'),
      }[t];
      return choice(
        L(`In einem Polypropen-Molekül liegen (in der gestreckten Zickzack-Kette) ${desc.de}. Wie heißt diese Anordnung?`, `In a polypropene molecule (in the stretched zig-zag chain) there are ${desc.en}. What is this arrangement called?`),
        [L('isotaktisch', 'isotactic'), L('syndiotaktisch', 'syndiotactic'), L('ataktisch', 'atactic')],
        t === 'iso' ? 0 : t === 'syndio' ? 1 : 2,
        L(
          'Isotaktisch: alle Substituenten auf einer Seite; syndiotaktisch: regelmäßig abwechselnd; ataktisch: zufällig. Isotaktisches Polypropen ist teilkristallin und fest, ataktisches weich und klebrig.',
          'Isotactic: all substituents on one side; syndiotactic: regularly alternating; atactic: random. Isotactic polypropene is partly crystalline and rigid, atactic is soft and sticky.',
        ),
      );
    }
    default: {
      const k = pick([1e-4, 2e-4, 5e-5], rand);
      const t = pick([30, 60, 120], rand);
      const x = 1 - Math.exp(-k * t * 60);
      return numeric(
        T((n) => `Bei konstanter Radikalkonzentration gilt für das Monomer ein Geschwindigkeitsgesetz erster Ordnung mit k = ${n(k * 1e4, 1)} · 10⁻⁴ s⁻¹. Welcher Umsatz ist nach ${n(t)} min erreicht (in %)?`, (n) => `At constant radical concentration the monomer follows a first-order rate law with k = ${n(k * 1e4, 1)} · 10⁻⁴ s⁻¹. What conversion is reached after ${n(t)} min (in %)?`),
        x * 100,
        0.5,
        '%',
        T((n) => `[M]/[M]₀ = e^(−k·t) = e^(−${n(k * 1e4, 1)} · 10⁻⁴ s⁻¹ · ${n(t * 60)} s) = ${n(1 - x, 3)}; Umsatz = ${n(x * 100, 1)} %.`, (n) => `[M]/[M]₀ = e^(−k·t) = e^(−${n(k * 1e4, 1)} · 10⁻⁴ s⁻¹ · ${n(t * 60)} s) = ${n(1 - x, 3)}; conversion = ${n(x * 100, 1)} %.`),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer (1, 2, …), Zahl mit Komma oder Punkt, Einheit erlaubt */
export function checkTask(task: PolyTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(kJ|g\/mol|g|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
