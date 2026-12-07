/**
 * Rechenlogik „Molares Volumen“: Satz von Avogadro, V_m = R · T / p,
 * n = V / V_m, Gasdichte ρ = M / V_m, Aufgaben.
 */
import { AVOGADRO, molarMass, molarVolume, T_ZERO_CELSIUS } from '../../../sim-core/chem';

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

/** Normdruck in hPa */
export const P_NORM = 1013.25;

/* ------------------------------------------------------------------ */
/* Gase                                                                */
/* ------------------------------------------------------------------ */

export interface Gas {
  id: string;
  name: Loc;
  formula: string;
  /** Atome eines Teilchens (für die Zeichnung) */
  atoms: string[];
  /** Farbe des Gases (null = farblos) */
  tint: string | null;
}

export const GASES: Gas[] = [
  { id: 'h2', name: L('Wasserstoff', 'Hydrogen'), formula: 'H2', atoms: ['H', 'H'], tint: null },
  { id: 'he', name: L('Helium', 'Helium'), formula: 'He', atoms: ['He'], tint: null },
  { id: 'ch4', name: L('Methan', 'Methane'), formula: 'CH4', atoms: ['C', 'H', 'H', 'H', 'H'], tint: null },
  { id: 'n2', name: L('Stickstoff', 'Nitrogen'), formula: 'N2', atoms: ['N', 'N'], tint: null },
  { id: 'luft', name: L('Luft', 'Air'), formula: 'N2', atoms: ['N', 'N'], tint: null },
  { id: 'o2', name: L('Sauerstoff', 'Oxygen'), formula: 'O2', atoms: ['O', 'O'], tint: null },
  { id: 'co2', name: L('Kohlenstoffdioxid', 'Carbon dioxide'), formula: 'CO2', atoms: ['O', 'C', 'O'], tint: null },
  { id: 'cl2', name: L('Chlor', 'Chlorine'), formula: 'Cl2', atoms: ['Cl', 'Cl'], tint: '#c7d23a' },
];

export const gasById = (id: string): Gas => GASES.find((g) => g.id === id) ?? GASES[0]!;

/** Mittlere molare Masse von Luft (78 % N₂, 21 % O₂, 1 % Ar) in g/mol */
export const M_AIR = 28.96;

/** Molare Masse in g/mol (Luft als Mittelwert) */
export const molarMassOf = (g: Gas): number => (g.id === 'luft' ? M_AIR : molarMass(g.formula));

/* ------------------------------------------------------------------ */
/* Rechnung                                                            */
/* ------------------------------------------------------------------ */

/** Molares Volumen in L/mol bei Temperatur (°C) und Druck (hPa) */
export function vm(tC: number, pHpa: number): number {
  return molarVolume(tC + T_ZERO_CELSIUS, pHpa * 100);
}

export interface GasAmount {
  /** Volumen in mL */
  V: number;
  Vm: number;
  M: number;
  n: number;
  N: number;
  /** Masse in g */
  m: number;
  /** Dichte in g/L */
  rho: number;
}

export function gasAmount(g: Gas, VmL: number, tC: number, pHpa: number): GasAmount {
  const Vm = vm(tC, pHpa);
  const M = molarMassOf(g);
  const n = VmL / 1000 / Vm;
  return { V: VmL, Vm, M, n, N: n * AVOGADRO, m: n * M, rho: M / Vm };
}

/**
 * Verhalten eines dünnen Ballons in Luft (gleiche Bedingungen):
 * 1 steigt deutlich, 0 etwa so schwer wie Luft, −1 sinkt.
 */
export function buoyancy(g: Gas): 1 | 0 | -1 {
  const q = molarMassOf(g) / M_AIR;
  return q < 0.9 ? 1 : q > 1.08 ? -1 : 0;
}

/* ------------------------------------------------------------------ */
/* Zahlen                                                              */
/* ------------------------------------------------------------------ */

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

export function num(lang: 'de' | 'en', x: number, d = 2): string {
  const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);
  const t = s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
  return (lang === 'de' ? t.replace('.', ',') : t).replace(/^-/, '−');
}

/** Drei gültige Ziffern, große und kleine Zahlen mit Zehnerpotenz */
export function smart(lang: 'de' | 'en', x: number): string {
  const a = Math.abs(x);
  if (a === 0) return '0';
  const e = Math.floor(Math.log10(a));
  if (e >= 5 || e <= -4) {
    let mant = Math.round((x / 10 ** e) * 100) / 100;
    let ee = e;
    if (Math.abs(mant) >= 10) {
      mant /= 10;
      ee += 1;
    }
    return `${num(lang, mant, 2)} · 10${String(ee).split('').map((c) => SUP[c] ?? c).join('')}`;
  }
  return num(lang, x, Math.max(0, 2 - e));
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export function rng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export type TaskKind = 'nFromV' | 'VFromN' | 'sameV' | 'mFromV' | 'VFromM' | 'balloon' | 'density' | 'MFromRho' | 'vmAtT' | 'reactionV' | 'particlesInV' | 'compareMass';
export const TASK_KINDS: TaskKind[] = ['nFromV', 'VFromN', 'sameV', 'mFromV', 'VFromM', 'balloon', 'density', 'MFromRho', 'vmAtT', 'reactionV', 'particlesInV', 'compareMass'];

export interface GasTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;
const ft = (s: string) => s.replace(/(\d+)/g, (d) => d.split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join(''));
const both = (f: (l: 'de' | 'en') => string): Loc => ({ de: f('de'), en: f('en') });
/** Schulwerte der molaren Masse */
const M1 = (f: string) => Math.round(molarMass(f) * 10) / 10;

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** In Aufgaben: V_m = 24 L/mol (20 °C) bzw. 22,4 L/mol (0 °C) */
export function makeTask(n: number): GasTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 53);
  const VM = 24;
  const vmTxt = both((l) => (l === 'de' ? 'Rechne mit V_m = 24 L/mol (20 °C, Normaldruck).' : 'Use V_m = 24 L/mol (20 °C, normal pressure).'));
  switch (k) {
    case 'nFromV': {
      const V = pick(r, [12, 48, 6, 72, 2.4]);
      const nn = V / VM;
      return {
        kind: k,
        level: 1,
        text: both((l) => `${l === 'de' ? `Ein Ballon enthält ${num(l, V, 1)} L Helium. Wie viel mol sind das?` : `A balloon holds ${num(l, V, 1)} L of helium. How many mol is that?`} ${vmTxt[l]}`),
        answer: nn,
        tol: 0.01,
        unit: 'mol',
        solution: both((l) => `n = V / V_m = ${num(l, V, 1)} L : 24 L/mol = ${num(l, nn, 3)} mol`),
      };
    }
    case 'VFromN': {
      const nn = pick(r, [0.5, 2, 0.25, 3, 0.1]);
      const V = nn * VM;
      return {
        kind: k,
        level: 1,
        text: both((l) => `${l === 'de' ? `Welches Volumen nehmen ${num(l, nn, 2)} mol Sauerstoff ein?` : `What volume do ${num(l, nn, 2)} mol of oxygen take up?`} ${vmTxt[l]}`),
        answer: V,
        tol: 0.01,
        unit: 'L',
        solution: both((l) => `V = n · V_m = ${num(l, nn, 2)} mol · 24 L/mol = ${num(l, V, 1)} L`),
      };
    }
    case 'sameV': {
      const right = L('Beide enthalten gleich viele Teilchen.', 'Both contain the same number of particles.');
      const wrong = [
        L('Der Kohlenstoffdioxid-Ballon enthält mehr Teilchen, weil CO₂ schwerer ist.', 'The carbon dioxide balloon holds more particles because CO₂ is heavier.'),
        L('Der Wasserstoff-Ballon enthält mehr Teilchen, weil H₂ kleiner ist.', 'The hydrogen balloon holds more particles because H₂ is smaller.'),
        L('Das kann man ohne die Massen nicht sagen.', 'You cannot tell without the masses.'),
      ];
      const s = shuffle(r, right, wrong);
      return {
        kind: k,
        level: 1,
        text: L(
          'Zwei gleich große Ballons bei gleicher Temperatur und gleichem Druck: einer mit Wasserstoff, einer mit Kohlenstoffdioxid. Was stimmt?',
          'Two balloons of the same size at the same temperature and pressure: one with hydrogen, one with carbon dioxide. What is true?',
        ),
        choices: s.choices,
        answer: s.answer,
        tol: 0,
        solution: L('Satz von Avogadro: Gleiche Volumina von Gasen enthalten bei gleichem Druck und gleicher Temperatur gleich viele Teilchen – egal welches Gas.', 'Avogadro’s law: equal volumes of gases at the same pressure and temperature contain the same number of particles – whatever the gas.'),
      };
    }
    case 'mFromV': {
      const f = pick(r, ['CO2', 'O2', 'N2', 'CH4']);
      const V = pick(r, [12, 6, 48, 2.4]);
      const M = M1(f);
      const m = (V / VM) * M;
      return {
        kind: k,
        level: 1,
        text: both((l) => `${l === 'de' ? `Wie viel Gramm wiegen ${num(l, V, 1)} L ${ft(f)}?` : `How many grams do ${num(l, V, 1)} L of ${ft(f)} weigh?`} ${vmTxt[l]}`),
        answer: m,
        tol: 0.015,
        unit: 'g',
        solution: both((l) => `n = ${num(l, V, 1)} L : 24 L/mol = ${num(l, V / VM, 3)} mol; m = n · M = ${num(l, V / VM, 3)} mol · ${num(l, M, 1)} g/mol = ${num(l, m, 2)} g`),
      };
    }
    case 'VFromM': {
      const f = pick(r, ['CO2', 'O2', 'CH4', 'H2']);
      const m = pick(r, [8, 16, 22, 44, 4]);
      const M = M1(f);
      const V = (m / M) * VM;
      return {
        kind: k,
        level: 2,
        text: both((l) => `${l === 'de' ? `Welches Volumen haben ${m} g ${ft(f)}?` : `What volume do ${m} g of ${ft(f)} take up?`} ${vmTxt[l]}`),
        answer: V,
        tol: 0.015,
        unit: 'L',
        solution: both((l) => `n = m / M = ${m} g : ${num(l, M, 1)} g/mol = ${num(l, m / M, 3)} mol; V = n · V_m = ${num(l, V, 2)} L`),
      };
    }
    case 'balloon': {
      const right = L('Methan (CH₄)', 'methane (CH₄)');
      const wrong = [L('Kohlenstoffdioxid (CO₂)', 'carbon dioxide (CO₂)'), L('Sauerstoff (O₂)', 'oxygen (O₂)'), L('Chlor (Cl₂)', 'chlorine (Cl₂)')];
      const s = shuffle(r, right, wrong);
      return {
        kind: k,
        level: 1,
        text: L('Mit welchem Gas gefüllt steigt ein Ballon in Luft nach oben?', 'Filled with which gas does a balloon rise in air?'),
        choices: s.choices,
        answer: s.answer,
        tol: 0,
        solution: L(
          'Gleiches Volumen enthält gleich viele Teilchen. Leichter als Luft ist das Gas, dessen Teilchen leichter sind als die der Luft (M ≈ 29 g/mol): Methan mit 16 g/mol.',
          'Equal volumes hold equal numbers of particles. A gas is lighter than air if its particles are lighter than those of air (M ≈ 29 g/mol): methane with 16 g/mol.',
        ),
      };
    }
    case 'density': {
      const f = pick(r, ['CO2', 'O2', 'H2', 'CH4', 'N2']);
      const M = M1(f);
      const rho = M / VM;
      return {
        kind: k,
        level: 2,
        text: both((l) => `${l === 'de' ? `Berechne die Dichte von ${ft(f)} in g/L.` : `Calculate the density of ${ft(f)} in g/L.`} ${vmTxt[l]}`),
        answer: rho,
        tol: 0.015,
        unit: 'g/L',
        solution: both((l) => `ρ = M / V_m = ${num(l, M, 1)} g/mol : 24 L/mol = ${num(l, rho, 3)} g/L`),
      };
    }
    case 'MFromRho': {
      const g = pick(r, [
        { f: 'CO2', rho: 1.83 },
        { f: 'O2', rho: 1.33 },
        { f: 'CH4', rho: 0.67 },
        { f: 'Cl2', rho: 2.95 },
      ]);
      const M = g.rho * VM;
      return {
        kind: k,
        level: 2,
        text: both((l) => `${l === 'de' ? `Ein unbekanntes Gas hat die Dichte ${num(l, g.rho, 2)} g/L. Berechne seine molare Masse.` : `An unknown gas has a density of ${num(l, g.rho, 2)} g/L. Calculate its molar mass.`} ${vmTxt[l]}`),
        answer: M,
        tol: 0.02,
        unit: 'g/mol',
        solution: both((l) => `M = ρ · V_m = ${num(l, g.rho, 2)} g/L · 24 L/mol = ${num(l, M, 1)} g/mol – ${l === 'de' ? 'passt zu' : 'matches'} ${ft(g.f)} (${num(l, M1(g.f), 1)} g/mol)`),
      };
    }
    case 'vmAtT': {
      const t = pick(r, [0, 25, 100, -20]);
      const V = (8.314 * (t + 273.15)) / 101325 * 1000;
      return {
        kind: k,
        level: 2,
        text: both((l) =>
          l === 'de'
            ? `Berechne das molare Volumen eines Gases bei ${num(l, t, 0)} °C und 1013 hPa mit V_m = R · T / p (R = 8,314 J/(mol·K)). Ergebnis in L/mol.`
            : `Calculate the molar volume of a gas at ${num(l, t, 0)} °C and 1013 hPa using V_m = R · T / p (R = 8.314 J/(mol·K)). Answer in L/mol.`,
        ),
        answer: V,
        tol: 0.01,
        unit: 'L/mol',
        solution: both((l) => `T = ${num(l, t + 273.15, 2)} K; V_m = R · T / p = ${num(l, 8.314, 3)} J/(mol·K) · ${num(l, t + 273.15, 2)} K : 101 325 Pa = ${num(l, V / 1000, 4)} m³/mol = ${num(l, V, 2)} L/mol`),
      };
    }
    case 'reactionV': {
      const vH = pick(r, [2, 4, 6, 10]);
      return {
        kind: k,
        level: 2,
        text: both((l) =>
          l === 'de'
            ? `Knallgas: 2 H₂ + O₂ → 2 H₂O. Wie viel Liter Sauerstoff braucht man für ${vH} L Wasserstoff (gleiche Bedingungen)?`
            : `Oxyhydrogen: 2 H₂ + O₂ → 2 H₂O. How many litres of oxygen are needed for ${vH} L of hydrogen (same conditions)?`,
        ),
        answer: vH / 2,
        tol: 0.01,
        unit: 'L',
        solution: both((l) => (l === 'de' ? `Gleiche Volumina = gleich viele Teilchen. 2 H₂ auf 1 O₂, also halb so viel Sauerstoff: ${num(l, vH / 2, 1)} L.` : `Equal volumes = equal numbers of particles. 2 H₂ to 1 O₂, so half as much oxygen: ${num(l, vH / 2, 1)} L.`)),
      };
    }
    case 'particlesInV': {
      const V = pick(r, [1, 2.4, 12, 0.24]);
      const N = (V / VM) * 6.022;
      return {
        kind: k,
        level: 1,
        text: both((l) => `${l === 'de' ? `Wie viele Teilchen sind in ${num(l, V, 2)} L Luft? Gib die Zahl vor · 10²³ an.` : `How many particles are in ${num(l, V, 2)} L of air? Give the number in front of · 10²³.`} ${vmTxt[l]}`),
        answer: N,
        tol: 0.015,
        unit: '· 10²³',
        solution: both((l) => `n = ${num(l, V, 2)} L : 24 L/mol = ${num(l, V / VM, 3)} mol; N = n · N_A = ${num(l, N, 3)} · 10²³`),
      };
    }
    case 'compareMass': {
      const V = pick(r, [12, 24, 6]);
      const ratio = M1('CO2') / M1('H2');
      return {
        kind: k,
        level: 2,
        text: both((l) => (l === 'de' ? `${V} L Kohlenstoffdioxid und ${V} L Wasserstoff (gleiche Bedingungen): Wievielmal so schwer ist das CO₂?` : `${V} L of carbon dioxide and ${V} L of hydrogen (same conditions): how many times as heavy is the CO₂?`)),
        answer: ratio,
        tol: 0.02,
        solution: both((l) => (l === 'de' ? `Gleich viele Teilchen, also verhalten sich die Massen wie die molaren Massen: 44 : 2 ≈ ${num(l, ratio, 1)}.` : `Same number of particles, so the masses compare like the molar masses: 44 : 2 ≈ ${num(l, ratio, 1)}.`)),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/(g\/mol|l\/mol|g\/l|mol|g|l|·10²³)$/i, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: GasTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
