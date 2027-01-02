/**
 * Rechenlogik der Simulation „Haber-Bosch-Verfahren“.
 *
 * - Gleichgewicht N₂ + 3 H₂ ⇌ 2 NH₃: K_p(T) aus ΔG = ΔH − T·ΔS (Tabellenwerte,
 *   als temperaturunabhängig angenommen), Stoffmengenanteil NH₃ bei Gesamtdruck p
 *   (ideales Gas) über den Gleichgewichtslöser des Kerns; wählbares Verhältnis
 *   H₂ : N₂ und Inertgasanteil.
 * - Kompromiss: Modellkinetik dx/dt = k(T)·(x_GG − x) mit Arrhenius-k; Anteil nach
 *   einer festen Verweilzeit hat ein Optimum der Temperatur.
 * - Kreislauf: Umsatz je Durchgang, Abtrennen des Ammoniaks, Rückführung.
 * - Aufgaben auf zwei Niveaus.
 */
import { GAS_CONSTANT, solveEquilibrium } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** ΔH und ΔS für N₂ + 3 H₂ → 2 NH₃ (298 K, Tabellenwerte des Chemie-Kerns). */
export const DH = -91.8; // kJ/mol
export const DS = -198.1; // J/(mol·K)
export const M_NH3 = 17.031; // g/mol
export const M_N2 = 28.014;
export const M_H2 = 2.016;

/** Reproduzierbarer Zufall (Mulberry32). */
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

// ---------------------------------------------------------------------------
// Gleichgewicht
// ---------------------------------------------------------------------------

/** ΔG in kJ/mol bei T (K). */
export function deltaG(T: number): number {
  return DH - (T * DS) / 1000;
}

/** K_p in bar⁻² bei T (K). */
export function kp(T: number): number {
  return Math.exp((-deltaG(T) * 1000) / (GAS_CONSTANT * T));
}

/** Temperatur, bei der ΔG = 0 (K_p = 1 bar⁻²). */
export function crossover(): number {
  return (DH * 1000) / DS;
}

export interface Composition {
  /** Stoffmengenanteile N₂, H₂, NH₃, Inertgas */
  x: [number, number, number, number];
  /** Umsatz des Stickstoffs (0 … 1) */
  conversionN2: number;
}

/**
 * Gleichgewicht bei T (K) und p (bar). Zulauf: 1 mol N₂, ratio mol H₂, inert-Anteil
 * (Stoffmengenanteil im Zulauf, 0 … 0,5).
 */
export function equilibrium(T: number, p: number, ratio = 3, inert = 0): Composition {
  const total0 = 1 + ratio;
  const nInert = inert > 0 ? (inert * total0) / (1 - inert) : 0;
  const species = [
    { nu: -1, n0: 1 },
    { nu: -3, n0: ratio },
    { nu: 2, n0: 0 },
  ];
  if (nInert > 0) species.push({ nu: 0, n0: nInert });
  const r = solveEquilibrium({ species, K: kp(T), mode: 'pressure', pressureBar: p });
  const n = [r.n[0]!, r.n[1]!, r.n[2]!, nInert];
  const tot = n.reduce((a, b) => a + b, 0);
  return { x: n.map((v) => v / tot) as Composition['x'], conversionN2: r.xi };
}

/** Stoffmengenanteil NH₃ im Gleichgewicht. */
export function nh3Fraction(T: number, p: number, ratio = 3, inert = 0): number {
  return equilibrium(T, p, ratio, inert).x[2];
}

// ---------------------------------------------------------------------------
// Kompromiss: Lage gegen Geschwindigkeit (Modellkinetik)
// ---------------------------------------------------------------------------

/** Aktivierungsenergie mit Eisenkatalysator (Modellwert) und ohne (Größenordnung). */
export const EA_CAT = 100; // kJ/mol
export const EA_NOCAT = 230; // kJ/mol
/** Geschwindigkeitskonstante mit Katalysator bei 450 °C (Modell, 1/s). */
export const K_REF = 0.05;
export const T_REF = 723.15;

/** Modell-Geschwindigkeitskonstante (1/s). */
export function rateConstant(T: number, catalyst = true): number {
  const ea = (catalyst ? EA_CAT : EA_NOCAT) * 1000;
  const base = catalyst ? K_REF : K_REF * Math.exp(-((EA_NOCAT - EA_CAT) * 1000) / (GAS_CONSTANT * T_REF));
  return base * Math.exp((-ea / GAS_CONSTANT) * (1 / T - 1 / T_REF));
}

/** NH₃-Anteil nach der Verweilzeit t (s), Start ohne NH₃. */
export function fractionAfter(T: number, p: number, t: number, catalyst = true, ratio = 3, inert = 0): number {
  const xe = nh3Fraction(T, p, ratio, inert);
  return xe * (1 - Math.exp(-rateConstant(T, catalyst) * t));
}

/** Temperatur (K) mit dem größten Anteil nach der Verweilzeit t (Suche im Bereich 200–800 °C). */
export function optimumTemperature(p: number, t: number, catalyst = true): { T: number; x: number } {
  let best = { T: 473.15, x: -1 };
  for (let c = 200; c <= 800; c += 2) {
    const T = c + 273.15;
    const x = fractionAfter(T, p, t, catalyst);
    if (x > best.x) best = { T, x };
  }
  // fein nachsuchen
  const c0 = best.T;
  for (let T = c0 - 2; T <= c0 + 2; T += 0.1) {
    const x = fractionAfter(T, p, t, catalyst);
    if (x > best.x) best = { T, x };
  }
  return best;
}

// ---------------------------------------------------------------------------
// Kreislauf
// ---------------------------------------------------------------------------

/**
 * Umsatz des Stickstoffs je Durchgang, wenn der Austrittsanteil x(NH₃) erreicht
 * wird (Zulauf N₂ : H₂ = 1 : 3 ohne NH₃): x = 2ξ / (4 − 2ξ) → ξ = 2x / (1 + x).
 */
export function passConversion(xOut: number): number {
  return (2 * xOut) / (1 + xOut);
}

/**
 * Gesamtumsatz des eingesetzten Stickstoffs nach n Durchgängen, wenn nach jedem
 * Durchgang das Ammoniak abgetrennt und ein Anteil purge des Restgases abgelassen wird.
 */
export function totalConversion(perPass: number, passes: number, purge = 0): number {
  let left = 1;
  let made = 0;
  for (let i = 0; i < passes; i++) {
    const react = left * perPass;
    made += react;
    left = (left - react) * (1 - purge);
  }
  return made;
}

/** Gesamtumsatz bei unendlich vielen Durchgängen (geometrische Reihe). */
export function totalConversionLimit(perPass: number, purge: number): number {
  if (purge <= 0) return perPass > 0 ? 1 : 0;
  return perPass / (1 - (1 - perPass) * (1 - purge));
}

/** Masse NH₃ (t) aus Masse N₂ (t), vollständiger Umsatz. */
export function nh3FromN2(tN2: number): number {
  return (tN2 / M_N2) * 2 * M_NH3;
}

/** Abgegebene Wärme (GJ) je Tonne NH₃ (−ΔH, 2 mol NH₃ je Formelumsatz). */
export function heatPerTonne(): number {
  return ((-DH / 2) * (1e6 / M_NH3)) / 1e6;
}

// ---------------------------------------------------------------------------
// Technisches Verfahren: Wärmetauscher, Energiebilanz, Ausbeute
// ---------------------------------------------------------------------------

/** mittlere molare Wärmekapazität des Synthesegases in J/(mol·K) (Richtwert, 300–500 °C) */
export const CP_GAS = 31;
/** Temperatur des Gases nach Verdichter und Kühler in °C */
export const T_FEED = 40;
/** Bezugsmenge: 100 mol Zulaufgas (25 mol N₂, 75 mol H₂) je Durchgang */
export const FEED_MOL = 100;
/** Gas über dieser Temperatur (°C) kann noch Dampf erzeugen; darunter geht die Wärme ins Kühlwasser */
export const T_STEAM = 150;

/**
 * Wärmeübertragungsgrad ε eines Wärmetauschers mit gleich großen Wärmekapazitätsströmen
 * auf beiden Seiten. ntu = Kennzahl für die Fläche (k·A / (ṅ·c_p)).
 * Gegenstrom: ε = NTU / (1 + NTU) → 1; Gleichstrom: ε = (1 − e^(−2·NTU)) / 2 → höchstens 1/2.
 */
export function effectiveness(ntu: number, counter: boolean): number {
  if (ntu <= 0) return 0;
  return counter ? ntu / (1 + ntu) : (1 - Math.exp(-2 * ntu)) / 2;
}

/**
 * Temperaturen im Wärmetauscher an der Stelle s (0 … 1 in Richtung des kalten Gases).
 * Das kalte Gas tritt bei s = 0 ein; das heiße Gas tritt im Gegenstrom bei s = 1 ein,
 * im Gleichstrom bei s = 0.
 */
export function exchangerProfile(hotIn: number, coldIn: number, ntu: number, counter: boolean, s: number): { hot: number; cold: number } {
  const D = hotIn - coldIn;
  if (counter) {
    const eps = effectiveness(ntu, true);
    const cold = coldIn + eps * D * s;
    return { cold, hot: cold + D / (1 + ntu) };
  }
  const gap = D * Math.exp(-2 * ntu * s);
  return { cold: coldIn + (D - gap) / 2, hot: hotIn - (D - gap) / 2 };
}

export interface ProcessResult {
  /** NH₃-Anteil am Reaktorausgang und im Gleichgewicht */
  xOut: number;
  xEq: number;
  /** Ausbeute je Durchgang (Umsatz N₂) und Gleichgewichtsausbeute */
  yieldPass: number;
  yieldEq: number;
  /** Gesamtausbeute mit Rückführung */
  yieldTotal: number;
  /** gebildetes NH₃ je 100 mol Zulauf (mol) */
  nNH3: number;
  /** Temperaturerhöhung im Reaktor durch die Reaktionswärme (K) */
  dTad: number;
  /** Temperaturen in °C: Reaktoreingang, Reaktorausgang, kaltes Gas nach dem Wärmetauscher, heißes Gas nach dem Wärmetauscher */
  tIn: number;
  tOut: number;
  tColdOut: number;
  tHotOut: number;
  /** Wärmeübertragungsgrad */
  eps: number;
  /** Wärmen in kJ je 100 mol Zulauf */
  qReaction: number;
  qPreheat: number;
  qExchanger: number;
  qHeater: number;
  qSteam: number;
  qCooling: number;
  /** ohne Zusatzheizung (Reaktionswärme reicht) */
  autothermal: boolean;
}

/**
 * Ein Durchgang durch den Synthesekreislauf mit Wärmetauscher.
 * tc: mittlere Reaktortemperatur in °C, pb: Druck in bar, vt: Verweilzeit in s,
 * ntu: Größe des Wärmetauschers, counter: Gegenstrom, purge: abgelassener Anteil des Restgases.
 *
 * Vereinfachungen: gleiche Wärmekapazitätsströme (100 mol · c_p) auf beiden Seiten,
 * c_p konstant, Reaktor adiabatisch; die Wärme beim Verflüssigen des Ammoniaks ist nicht enthalten.
 */
export function processNumbers(tc: number, pb: number, vt: number, ntu: number, counter: boolean, purge: number): ProcessResult {
  const T = tc + 273.15;
  const xOut = fractionAfter(T, pb, vt);
  const xEq = nh3Fraction(T, pb);
  const yieldPass = passConversion(xOut);
  const yieldEq = passConversion(xEq);
  const yieldTotal = totalConversionLimit(yieldPass, purge);
  const nNH3 = 2 * (FEED_MOL / 4) * yieldPass;
  const C = (FEED_MOL * CP_GAS) / 1000; // kJ/K
  const qReaction = (nNH3 * -DH) / 2;
  const dTad = qReaction / C;
  const tIn = tc - dTad / 2;
  const tOut = tc + dTad / 2;
  const eps = effectiveness(ntu, counter);
  const qPreheat = Math.max(0, C * (tIn - T_FEED));
  const qPossible = eps * C * (tOut - T_FEED);
  // mehr als nötig wird nicht übertragen (ein Teil des heißen Gases läuft am Wärmetauscher vorbei)
  const qExchanger = Math.min(qPreheat, qPossible);
  const qHeater = qPreheat - qExchanger;
  const tColdOut = T_FEED + qExchanger / C;
  const tHotOut = tOut - qExchanger / C;
  const qSteam = C * Math.max(0, tHotOut - T_STEAM);
  const qCooling = C * (Math.min(tHotOut, Math.max(T_STEAM, T_FEED)) - T_FEED);
  return { xOut, xEq, yieldPass, yieldEq, yieldTotal, nNH3, dTad, tIn, tOut, tColdOut, tHotOut, eps, qReaction, qPreheat, qExchanger, qHeater, qSteam, qCooling, autothermal: qHeater <= 1e-9 };
}

/** Umrechnung kJ je 100 mol Zulauf → GJ je Tonne NH₃ */
export function perTonne(qkJ: number, nNH3: number): number {
  return nNH3 > 0 ? qkJ / (M_NH3 * nNH3) : 0;
}

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'cond' | 'press' | 'why' | 'cat' | 'recycle' | 'ratio' | 'kp' | 'mass' | 'h2' | 'passes' | 'heat' | 'read' | 'counter' | 'yield' | 'adiabatic';
// neue Arten nur hinten anhängen: Die Nummern in den Aufgaben-Links bleiben so gleich
export const TASK_KINDS: TaskKind[] = ['cond', 'press', 'why', 'cat', 'recycle', 'ratio', 'kp', 'mass', 'h2', 'passes', 'heat', 'read', 'counter', 'yield', 'adiabatic'];

export interface HbTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  tol: number;
  solution: Loc;
  choices?: Loc[];
}

function fmt(lang: 'de' | 'en', x: number, d = 2): string {
  const s = Math.abs(x) >= 1e5 || (Math.abs(x) < Math.max(1e-3, 10 ** -d) && x !== 0) ? sci(x, d, lang) : x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',').replace('-', '−') : s.replace('-', '−');
}
function sci(x: number, d: number, lang: 'de' | 'en'): string {
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / 10 ** e;
  if (Math.abs(Number(m.toFixed(d))) >= 10) {
    m /= 10;
    e += 1;
  }
  const sup = String(e)
    .split('')
    .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
    .join('');
  const ms = m.toFixed(d);
  return `${lang === 'de' ? ms.replace('.', ',') : ms} · 10${sup}`;
}
export const de = (x: number, d = 2) => fmt('de', x, d);
export const en = (x: number, d = 2) => fmt('en', x, d);

/** Antwortmöglichkeiten in fester Reihenfolge, richtige zufällig eingemischt. */
function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  const order = all.map((_, i) => i).sort(() => r() - 0.5);
  return { choices: order.map((i) => all[i]!), answer: order.indexOf(0) + 1 };
}

export function makeTask(n: number): HbTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 211);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

  switch (kind) {
    case 'cond': {
      const { choices, answer } = shuffled(r, L('niedrige Temperatur, hoher Druck', 'low temperature, high pressure'), [
        L('hohe Temperatur, hoher Druck', 'high temperature, high pressure'),
        L('niedrige Temperatur, niedriger Druck', 'low temperature, low pressure'),
        L('hohe Temperatur, niedriger Druck', 'high temperature, low pressure'),
      ]);
      return {
        kind,
        level: 1,
        text: L('N₂ + 3 H₂ ⇌ 2 NH₃ ist exotherm (ΔH = −91,8 kJ/mol). Welche Bedingungen geben im Gleichgewicht am meisten Ammoniak? Gib die Nummer an.', 'N₂ + 3 H₂ ⇌ 2 NH₃ is exothermic (ΔH = −91.8 kJ/mol). Which conditions give the most ammonia at equilibrium? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Exotherm → Abkühlen verschiebt nach rechts. Aus 4 Gasteilchen werden 2 → hoher Druck verschiebt nach rechts.`,
          `(${answer}): Exothermic → cooling shifts to the right. 4 gas particles become 2 → high pressure shifts to the right.`,
        ),
      };
    }
    case 'press': {
      const { choices, answer } = shuffled(r, L('Rechts stehen weniger Gasteilchen (2 statt 4).', 'There are fewer gas particles on the right (2 instead of 4).'), [
        L('Hoher Druck beschleunigt nur die Reaktion.', 'High pressure only speeds up the reaction.'),
        L('Hoher Druck erhöht K_p.', 'High pressure increases K_p.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Warum erhöht ein hoher Druck den Ammoniakanteil im Gleichgewicht? Gib die Nummer an.', 'Why does high pressure increase the ammonia fraction at equilibrium? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Das System weicht dem Druck zur Seite mit weniger Gasteilchen aus. K_p hängt nur von der Temperatur ab; der Druck ändert Q.`,
          `(${answer}): The system responds to pressure by shifting to the side with fewer gas particles. K_p depends only on temperature; pressure changes Q.`,
        ),
      };
    }
    case 'why': {
      const { choices, answer } = shuffled(r, L('Bei niedrigerer Temperatur wäre die Reaktion zu langsam.', 'At a lower temperature the reaction would be too slow.'), [
        L('Bei 450 °C liegt das Gleichgewicht am weitesten rechts.', 'At 450 °C the equilibrium lies furthest to the right.'),
        L('Unter 450 °C ist die Reaktion endotherm.', 'Below 450 °C the reaction is endothermic.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Bei niedriger Temperatur läge viel mehr Ammoniak im Gleichgewicht vor. Warum arbeitet man trotzdem bei etwa 450 °C? Gib die Nummer an.', 'At low temperature there would be much more ammonia at equilibrium. Why is the process still run at about 450 °C? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Die Lage wäre kalt besser, aber selbst mit Katalysator stellt sich das Gleichgewicht dann viel zu langsam ein. 450 °C ist ein Kompromiss aus Lage und Geschwindigkeit.`,
          `(${answer}): The position would be better when cold, but even with a catalyst equilibrium would then be reached far too slowly. 450 °C is a compromise between position and rate.`,
        ),
      };
    }
    case 'cat': {
      const { choices, answer } = shuffled(r, L('Er beschleunigt die Einstellung des Gleichgewichts, ändert die Lage aber nicht.', 'It speeds up reaching equilibrium but does not change its position.'), [
        L('Er verschiebt das Gleichgewicht nach rechts.', 'It shifts the equilibrium to the right.'),
        L('Er liefert die Energie für die endotherme Reaktion.', 'It provides the energy for the endothermic reaction.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Welche Aufgabe hat der Eisenkatalysator im Haber-Bosch-Verfahren? Gib die Nummer an.', 'What is the role of the iron catalyst in the Haber–Bosch process? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Der Katalysator senkt die Aktivierungsenergie (vor allem für die Spaltung der N≡N-Bindung an der Oberfläche) für Hin- und Rückreaktion. Die Lage bleibt gleich.`,
          `(${answer}): The catalyst lowers the activation energy (above all for breaking the N≡N bond on the surface) for forward and back reaction. The position stays the same.`,
        ),
      };
    }
    case 'recycle': {
      const { choices, answer } = shuffled(r, L('Nach einem Durchgang ist nur ein Teil umgesetzt; das Restgas wird wieder genutzt.', 'After one pass only part has reacted; the remaining gas is used again.'), [
        L('Das Restgas kühlt den Reaktor.', 'The remaining gas cools the reactor.'),
        L('So entsteht mehr Wärme für den Kompressor.', 'This produces more heat for the compressor.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Warum wird das Gas nach dem Abtrennen des Ammoniaks in den Reaktor zurückgeführt? Gib die Nummer an.', 'Why is the gas returned to the reactor after the ammonia has been removed? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Je Durchgang reagiert nur ein Teil (im Gleichgewicht höchstens etwa ein Drittel bis die Hälfte). Durch Abtrennen des Produkts und Rückführen wird am Ende fast aller Stickstoff umgesetzt – Le Chatelier im Kreislauf.`,
          `(${answer}): Only part reacts per pass (at most about a third to a half at equilibrium). By removing the product and recycling, almost all nitrogen is converted in the end – Le Chatelier in a loop.`,
        ),
      };
    }
    case 'ratio': {
      const { choices, answer } = shuffled(r, L('3 : 1', '3 : 1'), [L('1 : 1', '1 : 1'), L('1 : 3', '1 : 3'), L('2 : 1', '2 : 1')]);
      return {
        kind,
        level: 1,
        text: L('In welchem Stoffmengenverhältnis H₂ : N₂ gibt man die Gase zu, damit im Gleichgewicht der Ammoniakanteil am größten ist? Gib die Nummer an.', 'In which amount ratio H₂ : N₂ are the gases fed so that the ammonia fraction at equilibrium is largest? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}): Im Verhältnis der Gleichung, 3 : 1. Ein Überschuss eines Gases verdünnt das Produkt im Gas.`, `(${answer}): In the ratio of the equation, 3 : 1. An excess of one gas dilutes the product in the gas.`),
      };
    }
    case 'kp': {
      const c = pick([350, 400, 450, 500, 550]);
      const T = c + 273;
      const G = deltaG(T);
      const K = kp(T);
      return {
        kind,
        level: 2,
        text: L(
          `Berechne K_p der Ammoniaksynthese bei ${c} °C (${T} K) mit ΔH = −91,8 kJ/mol und ΔS = −198,1 J/(mol·K) (beide als konstant angenommen). Gib K_p in bar⁻² an.`,
          `Calculate K_p of ammonia synthesis at ${c} °C (${T} K) with ΔH = −91.8 kJ/mol and ΔS = −198.1 J/(mol·K) (both assumed constant). Give K_p in bar⁻².`,
        ),
        answer: K,
        unit: 'bar⁻²',
        tol: 0.05,
        solution: L(
          `ΔG = ΔH − T · ΔS = −91,8 + ${T} · 0,1981 = ${de(G, 1)} kJ/mol. K_p = e^(−ΔG/(R·T)) = e^(−${de(G * 1000, 0)} / (8,314 · ${T})) = ${de(K, 2)} bar⁻².`,
          `ΔG = ΔH − T · ΔS = −91.8 + ${T} · 0.1981 = ${en(G, 1)} kJ/mol. K_p = e^(−ΔG/(R·T)) = e^(−${en(G * 1000, 0)} / (8.314 · ${T})) = ${en(K, 2)} bar⁻².`,
        ),
      };
    }
    case 'mass': {
      const t = pick([14, 28, 56, 100]);
      const m = nh3FromN2(t);
      return {
        kind,
        level: 2,
        text: L(`Wie viele Tonnen Ammoniak entstehen höchstens aus ${t} t Stickstoff?`, `At most how many tonnes of ammonia are formed from ${t} t of nitrogen?`),
        answer: m,
        unit: 't',
        tol: 0.02,
        solution: L(
          `n(N₂) = ${t} t / 28,01 g/mol; aus 1 mol N₂ werden 2 mol NH₃: m = ${t} · 2 · 17,03 / 28,01 = ${de(m, 1)} t.`,
          `n(N₂) = ${t} t / 28.01 g/mol; 1 mol N₂ gives 2 mol NH₃: m = ${t} · 2 · 17.03 / 28.01 = ${en(m, 1)} t.`,
        ),
      };
    }
    case 'h2': {
      const t = pick([1, 2, 5, 10]);
      const mH2 = ((t * 1e6) / M_NH3) * 1.5 * M_H2 / 1e6;
      return {
        kind,
        level: 2,
        text: L(`Wie viele Tonnen Wasserstoff braucht man mindestens für ${t} t Ammoniak?`, `At least how many tonnes of hydrogen are needed for ${t} t of ammonia?`),
        answer: mH2,
        unit: 't',
        tol: 0.02,
        solution: L(
          `n(NH₃) = ${t} t / 17,03 g/mol. Je 2 mol NH₃ braucht man 3 mol H₂: m(H₂) = ${t} / 17,03 · 1,5 · 2,016 = ${de(mH2, 3)} t. Der Wasserstoff stammt heute meist aus Erdgas – daher der große CO₂-Ausstoß.`,
          `n(NH₃) = ${t} t / 17.03 g/mol. 2 mol NH₃ need 3 mol H₂: m(H₂) = ${t} / 17.03 · 1.5 · 2.016 = ${en(mH2, 3)} t. Today the hydrogen mostly comes from natural gas – hence the large CO₂ emissions.`,
        ),
      };
    }
    case 'passes': {
      const c = pick([0.15, 0.2, 0.25, 0.3]);
      const k = pick([3, 5, 10]);
      const tot = totalConversion(c, k);
      return {
        kind,
        level: 2,
        text: L(
          `Je Durchgang durch den Reaktor reagieren ${de(c * 100, 0)} % des Stickstoffs. Das Ammoniak wird abgetrennt, das Restgas zurückgeführt (ohne Verluste, ohne neuen Zulauf). Wie viel Prozent des Stickstoffs sind nach ${k} Durchgängen umgesetzt?`,
          `${en(c * 100, 0)} % of the nitrogen reacts per pass through the reactor. The ammonia is removed and the remaining gas recycled (no losses, no fresh feed). What percentage of the nitrogen has reacted after ${k} passes?`,
        ),
        answer: tot * 100,
        unit: '%',
        tol: 0.01,
        solution: L(
          `Übrig bleibt je Durchgang der Anteil ${de(1 - c, 2)}. Nach ${k} Durchgängen: 1 − ${de(1 - c, 2)}^${k} = ${de(tot * 100, 1)} %.`,
          `The fraction ${en(1 - c, 2)} remains per pass. After ${k} passes: 1 − ${en(1 - c, 2)}^${k} = ${en(tot * 100, 1)} %.`,
        ),
      };
    }
    case 'counter': {
      const { choices, answer } = shuffled(r, L('Im Gegenstrom bleibt überall ein Temperaturunterschied: Das kalte Gas kann fast die Eintrittstemperatur des heißen Gases erreichen.', 'In countercurrent there is a temperature difference everywhere: the cold gas can almost reach the inlet temperature of the hot gas.'), [
        L('Im Gegenstrom strömt das Gas schneller.', 'In countercurrent the gas flows faster.'),
        L('Im Gleichstrom kühlt das heiße Gas zu stark ab.', 'In co-current the hot gas cools down too much.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Warum wärmt man das Zulaufgas im Gegenstrom und nicht im Gleichstrom vor? Gib die Nummer an.', 'Why is the feed gas preheated in countercurrent rather than co-current? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Im Gleichstrom nähern sich beide Gase einer gemeinsamen Mitteltemperatur – mehr als die Hälfte des Unterschieds kann nie übertragen werden. Im Gegenstrom trifft das schon warme Zulaufgas am Ende auf das heißeste Gas und kann fast dessen Temperatur erreichen.`,
          `(${answer}): In co-current both gases approach a common mean temperature – never more than half of the difference can be transferred. In countercurrent the already warm feed meets the hottest gas at the end and can almost reach its temperature.`,
        ),
      };
    }
    case 'yield': {
      const n = pick([10, 12, 15]);
      const y = (n / 50) * 100;
      return {
        kind,
        level: 1,
        text: L(`In den Reaktor strömen 25 mol N₂ und 75 mol H₂. Heraus kommen ${n} mol NH₃. Wie groß ist die Ausbeute in Prozent?`, `25 mol N₂ and 75 mol H₂ flow into the reactor. ${n} mol NH₃ come out. What is the yield in percent?`),
        answer: y,
        unit: '%',
        tol: 0.01,
        solution: L(
          `Höchstens möglich: 2 · 25 mol = 50 mol NH₃. Ausbeute = ${n} mol / 50 mol = ${de(y, 0)} %. Der Rest wird nach dem Abtrennen des Ammoniaks wieder in den Reaktor geführt.`,
          `At most: 2 · 25 mol = 50 mol NH₃. Yield = ${n} mol / 50 mol = ${en(y, 0)} %. The rest is fed back into the reactor after the ammonia is removed.`,
        ),
      };
    }
    case 'adiabatic': {
      const n = pick([10, 14, 18]);
      const dT = (n * (-DH / 2)) / ((FEED_MOL * CP_GAS) / 1000);
      return {
        kind,
        level: 2,
        text: L(
          `In einem Reaktor ohne Kühlung entstehen aus 100 mol Gas ${n} mol NH₃ (45,9 kJ je mol NH₃). Um wie viel Kelvin erwärmt sich das Gas? (c_p = 31 J/(mol·K), mit 100 mol rechnen)`,
          `In a reactor without cooling, ${n} mol NH₃ form from 100 mol of gas (45.9 kJ per mol NH₃). By how many kelvin does the gas warm up? (c_p = 31 J/(mol·K), calculate with 100 mol)`,
        ),
        answer: dT,
        unit: 'K',
        tol: 0.02,
        solution: L(
          `Q = ${n} mol · 45,9 kJ/mol = ${de(n * 45.9, 0)} kJ. ΔT = Q / (n · c_p) = ${de(n * 45.9, 0)} kJ / (100 mol · 0,031 kJ/(mol·K)) ≈ ${de(dT, 0)} K. Darum kühlt man zwischen mehreren Katalysatorschichten.`,
          `Q = ${n} mol · 45.9 kJ/mol = ${en(n * 45.9, 0)} kJ. ΔT = Q / (n · c_p) = ${en(n * 45.9, 0)} kJ / (100 mol · 0.031 kJ/(mol·K)) ≈ ${en(dT, 0)} K. That is why the gas is cooled between several catalyst beds.`,
        ),
      };
    }
    case 'heat': {
      const t = pick([1, 10, 100]);
      const q = heatPerTonne() * t;
      return {
        kind,
        level: 2,
        text: L(`Wie viel Wärme (in GJ) wird bei der Bildung von ${t} t Ammoniak frei? ΔH = −91,8 kJ/mol für N₂ + 3 H₂ → 2 NH₃.`, `How much heat (in GJ) is released when ${t} t of ammonia is formed? ΔH = −91.8 kJ/mol for N₂ + 3 H₂ → 2 NH₃.`),
        answer: q,
        unit: 'GJ',
        tol: 0.02,
        solution: L(
          `Je mol NH₃ werden 45,9 kJ frei. n = ${t} · 10⁶ g / 17,03 g/mol = ${de((t * 1e6) / M_NH3, t > 1 ? 2 : 0)} mol. Q = ${de(q, 1)} GJ. Diese Wärme heizt das einströmende Gas vor.`,
          `45.9 kJ are released per mol NH₃. n = ${t} · 10⁶ g / 17.03 g/mol = ${en((t * 1e6) / M_NH3, t > 1 ? 2 : 0)} mol. Q = ${en(q, 1)} GJ. This heat preheats the incoming gas.`,
        ),
      };
    }
    case 'read': {
      const c = pick([400, 450, 500]);
      const p = pick([100, 200, 300]);
      const x = nh3Fraction(c + 273.15, p);
      const xm = nh3Fraction(c + 273.15, p / 2);
      return {
        kind,
        level: 2,
        text: L(
          `Bei ${c} °C und ${p / 2} bar enthält das Gas im Gleichgewicht ${de(xm * 100, 1)} % NH₃. Berechne den Anteil bei ${c} °C und ${p} bar (in %, N₂ : H₂ = 1 : 3).`,
          `At ${c} °C and ${p / 2} bar the equilibrium gas contains ${en(xm * 100, 1)} % NH₃. Calculate the fraction at ${c} °C and ${p} bar (in %, N₂ : H₂ = 1 : 3).`,
        ),
        answer: x * 100,
        unit: '%',
        tol: 0.03,
        solution: L(
          `K_p = x²(NH₃) / (x(N₂) · x³(H₂) · p²) bleibt gleich. Aus dem ersten Wert folgt K_p = ${de(kp(c + 273.15), 2)} bar⁻². Bei ${p} bar ergibt sich x(NH₃) = ${de(x * 100, 1)} %. Doppelter Druck gibt also mehr, aber nicht doppelt so viel Ammoniak.`,
          `K_p = x²(NH₃) / (x(N₂) · x³(H₂) · p²) stays the same. The first value gives K_p = ${en(kp(c + 273.15), 2)} bar⁻². At ${p} bar, x(NH₃) = ${en(x * 100, 1)} %. Double pressure gives more, but not twice as much ammonia.`,
        ),
      };
    }
  }
}

/** Zahl aus der Eingabe (Komma oder Punkt, „−“, auch 1,2e-3 oder 1,2·10^-3). */
export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/[·x×*]10\^?/i, 'e');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: HbTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-12;
}
