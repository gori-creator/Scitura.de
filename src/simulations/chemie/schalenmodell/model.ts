/**
 * Rechenlogik für „Schalenmodell“: Besetzung der Schalen K bis N für die
 * Elemente Wasserstoff bis Calcium (vertieft bis Krypton im Trend), Prüfung
 * einer selbst gesetzten Verteilung, Lewis-Punkte, aufeinanderfolgende
 * Ionisierungsenergien mit Sprung, Verlauf der ersten Ionisierungsenergie,
 * Ionen mit Edelgaskonfiguration und die Übungsaufgaben.
 *
 * Tabellenwerte (Elemente, Ionisierungsenergien, Elektronenaffinität) kommen aus
 * dem Chemie-Kern: `elements.ts`, `data/ionization.ts` (CRC Handbook),
 * `data/element-properties.ts` (NIST, CRC Handbook).
 */

import { formatNumber, seededRandom } from '../../../sim-core';
import { elementByZ, elementProperties, ionizationJump, ionizationSum, mainGroup, shellOccupancy, successiveIonization, type Element } from '../../../sim-core/chem';
import { L, type Lang, type Localized } from './util';

export type Level = 'basic' | 'adv';

/** Feste Stofffarben (nur hier); alles andere kommt aus dem Theme. */
export const SUBSTANCE_COLORS = {
  /** Gelbes Licht der Natriumflamme (589 nm) */
  sodium: '#ffb31a',
  /** Rotoranges Licht der Neonröhre */
  neon: '#ff5a2e',
} as const;

/* ------------------------------------------------------------------ */
/* Schreibweise                                                        */
/* ------------------------------------------------------------------ */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => String(n).replace(/\d/g, (d) => SUP[Number(d)]!);

/** Ladung als Hochzahl: +1 → „⁺“, −2 → „²⁻“, 0 → „“. */
export function chargeSup(q: number): string {
  if (q === 0) return '';
  return (Math.abs(q) === 1 ? '' : sup(Math.abs(q))) + (q > 0 ? '⁺' : '⁻');
}

/** Ladung als Text mit echtem Minuszeichen, z. B. „+1“, „−2“, „0“. */
export function signed(q: number): string {
  return q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0';
}

/** Verteilung als Text, z. B. „2 · 8 · 1“ (leere äußere Schalen weggelassen). */
export function shellText(shells: readonly number[]): string {
  const s = trimShells(shells);
  return s.length ? s.join(' · ') : '0';
}

/** Leere Schalen am Ende entfernen. */
export function trimShells(shells: readonly number[]): number[] {
  const s = [...shells];
  while (s.length && s[s.length - 1] === 0) s.pop();
  return s;
}

/** Römische Ziffer für die Hauptgruppe (I bis VIII). */
export function roman(n: number): string {
  return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][n] ?? String(n);
}

/* ------------------------------------------------------------------ */
/* Schalen                                                             */
/* ------------------------------------------------------------------ */

export const SHELL_NAMES = ['K', 'L', 'M', 'N'] as const;

/** Höchstzahl der Elektronen je Schale nach 2n². */
export const SHELL_CAPACITY = [2, 8, 18, 32] as const;

/** Besetzung bis Calcium: M wird nur mit 8 Elektronen besetzt, dann beginnt N. */
export const SCHOOL_CAPACITY = [2, 8, 8, 2] as const;

/** Elemente der Ansicht „Schalen“ und „Ionen“: Wasserstoff bis Calcium. */
export const SHELL_Z_MAX = 20;
/** Trend im vertieften Niveau bis Krypton. */
export const TREND_Z_MAX = 36;

/** Grundzustand: Elektronen je Schale (immer vier Einträge). */
export function groundShells(electrons: number): number[] {
  const e = Math.max(0, Math.min(TREND_Z_MAX, Math.round(electrons)));
  const s = e === 0 ? [] : shellOccupancy(e);
  return [0, 1, 2, 3].map((i) => s[i] ?? 0);
}

export function totalElectrons(shells: readonly number[]): number {
  return shells.reduce((a, b) => a + b, 0);
}

/** Zahl der besetzten Schalen (äußerste besetzte Schale + 1). */
export function occupiedShells(shells: readonly number[]): number {
  return trimShells(shells).length;
}

/** Elektronen auf der äußersten besetzten Schale. */
export function outerElectrons(shells: readonly number[]): number {
  const s = trimShells(shells);
  return s.length ? s[s.length - 1]! : 0;
}

/** Edelgaskonfiguration: äußerste Schale voll (K mit 2, sonst 8 Elektronen). */
export function isNobleGasShell(shells: readonly number[]): boolean {
  const s = trimShells(shells);
  if (!s.length) return false;
  const outer = s[s.length - 1]!;
  return s.length === 1 ? outer === 2 : outer === 8;
}

/** Edelgas mit gleich vielen Elektronen (2, 10, 18, 36), sonst null. */
export function nobleGasWithElectrons(e: number): Element | null {
  const z = ({ 2: 2, 10: 10, 18: 18, 36: 36 } as Record<number, number>)[e];
  return z ? elementByZ(z)! : null;
}

export interface ShellCheck {
  /** Verteilung entspricht dem Grundzustand für diese Elektronenzahl. */
  ground: boolean;
  /** Schalen über der Höchstzahl 2n² (Index). */
  overfull: number[];
  /** M mit mehr als 8 Elektronen, obwohl bis Calcium nur 8 (Index 2). */
  mRule: boolean;
  /** Eine innere Schale ist nicht voll, aber weiter außen sitzen Elektronen (angeregt). */
  excited: number[];
  /** Ladung = Kernladung − Elektronen. */
  charge: number;
}

/** Prüft eine selbst gesetzte Verteilung für ein Atom mit Kernladung z. */
export function checkShells(z: number, shells: readonly number[]): ShellCheck {
  const total = totalElectrons(shells);
  const ground = groundShells(total).every((v, i) => (shells[i] ?? 0) === v);
  const overfull: number[] = [];
  shells.forEach((v, i) => {
    if (v > SHELL_CAPACITY[i]!) overfull.push(i);
  });
  const outerIndex = occupiedShells(shells) - 1;
  const excited: number[] = [];
  for (let i = 0; i < outerIndex; i++) {
    const full = i < 2 ? SHELL_CAPACITY[i]! : SCHOOL_CAPACITY[i]!;
    if ((shells[i] ?? 0) < full) excited.push(i);
  }
  const mRule = (shells[2] ?? 0) > 8 && total <= SHELL_Z_MAX && !overfull.includes(2);
  return { ground, overfull, mRule, excited, charge: z - total };
}

/** Schale, auf die das nächste Elektron im Grundzustand kommt. */
export function nextShell(shells: readonly number[]): number {
  const g = groundShells(totalElectrons(shells) + 1);
  for (let i = 0; i < 4; i++) if ((g[i] ?? 0) > (shells[i] ?? 0)) return i;
  return 3;
}

/** Elektron mit der Schalenbelegung `shells` an Schale i setzen (höchstens 2n² + 2). */
export function addElectron(shells: readonly number[], i: number): number[] {
  const s = [0, 1, 2, 3].map((k) => shells[k] ?? 0);
  if (s[i]! < SHELL_CAPACITY[i]! + 2 && totalElectrons(s) < SHELL_Z_MAX + 4) s[i]! += 1;
  return s;
}

/** Elektron von Schale i entfernen. */
export function removeElectron(shells: readonly number[], i: number): number[] {
  const s = [0, 1, 2, 3].map((k) => shells[k] ?? 0);
  if (s[i]! > 0) s[i]! -= 1;
  return s;
}

/** Periode = Zahl der besetzten Schalen; Hauptgruppe = Valenzelektronen (Edelgase VIII). */
export function periodAndGroup(z: number): { period: number; group: number | null; valence: number | null } {
  const el = elementByZ(z);
  if (!el) return { period: 0, group: null, valence: null };
  const s = groundShells(z);
  const period = occupiedShells(s);
  const mg = mainGroup(el);
  if (mg === null) return { period, group: null, valence: null };
  const valence = z === 2 ? 2 : mg;
  return { period, group: el.category === 'noble-gas' ? 8 : mg, valence };
}

/**
 * Lewis-Punkte je Seite (oben, rechts, unten, links): erst einzeln auf die vier
 * Seiten, dann paarweise. Helium: ein Paar.
 */
export function lewisDots(valence: number, helium = false): [number, number, number, number] {
  const v = Math.max(0, Math.min(8, Math.round(valence)));
  if (helium && v === 2) return [2, 0, 0, 0];
  const sides: [number, number, number, number] = [0, 0, 0, 0];
  for (let i = 0; i < v; i++) sides[i % 4]! += 1;
  return sides;
}

/** Zahl der Elektronenpaare und ungepaarten Elektronen in der Lewis-Schreibweise. */
export function lewisPairs(valence: number, helium = false): { pairs: number; single: number } {
  const d = lewisDots(valence, helium);
  return { pairs: d.filter((x) => x === 2).length, single: d.filter((x) => x === 1).length };
}

/**
 * Schematische Energie einer Schale (nur zum Zeichnen der Energieleiter):
 * wasserstoffähnlich −Z_eff²/n² mit grob abgeschirmter Kernladung.
 * Modellannahme: Abschirmung durch alle inneren Elektronen voll, durch
 * Elektronen derselben Schale zur Hälfte.
 */
export function schematicEnergy(z: number, shells: readonly number[], i: number): number {
  let inner = 0;
  for (let k = 0; k < i; k++) inner += shells[k] ?? 0;
  const same = Math.max(0, (shells[i] ?? 1) - 1);
  const zEff = Math.max(1, z - inner - 0.5 * same);
  const n = i + 1;
  return -(zEff * zEff) / (n * n);
}

/* ------------------------------------------------------------------ */
/* Ionisierung                                                         */
/* ------------------------------------------------------------------ */

/** Elemente der Ansicht „Ionisierung“ (Einstieg: Lithium bis Aluminium). */
export const ION_ELEMENTS_BASIC = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
/** Vertieft dazu Wasserstoff, Helium und Silicium bis Calcium (dort bis zum ersten inneren Elektron). */
export const ION_ELEMENTS_ADV = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] as const;

/** Verteilung nach dem Entfernen von r Elektronen (immer das äußerste zuerst). */
export function shellsAfterRemoval(z: number, r: number): number[] {
  return groundShells(Math.max(0, z - r));
}

/** Schale, aus der das (r + 1)-te Elektron kommt (Index), oder −1, wenn keines mehr da ist. */
export function shellOfNext(z: number, r: number): number {
  const s = shellsAfterRemoval(z, r);
  return occupiedShells(s) - 1;
}

/** Wie viele Elektronen sich in der Tabelle entfernen lassen. */
export function removable(z: number): number {
  return successiveIonization(z).length;
}

/** Verhältnis der i-ten zur (i−1)-ten Ionisierungsenergie (i ab 1). */
export function ionizationRatios(z: number): number[] {
  const ie = successiveIonization(z);
  const out: number[] = [];
  for (let i = 1; i < ie.length; i++) out.push(ie[i]! / ie[i - 1]!);
  return out;
}

/**
 * Index des ersten Elektrons aus einer inneren Schale (0-basiert) – dort liegt
 * der große Sprung. Aus `ionizationJump` (1-basiert: Nummer der Energie).
 */
export function jumpIndex(z: number): number | null {
  const j = ionizationJump(z);
  return j === null ? null : j - 1;
}

/**
 * Ablesen aus den Werten (wie im Unterricht): Elektronen auf der äußersten
 * Schale = Werte vor dem ersten großen Sprung. Großer Sprung: Verhältnis
 * mindestens 2,5 und mindestens drei Viertel des größten Verhältnisses
 * (gleiche Regel wie `ionizationJump` im Kern).
 */
export function valenceFromIonization(ie: readonly number[]): number | null {
  const ratios: number[] = [];
  for (let i = 1; i < ie.length; i++) ratios.push(ie[i]! / ie[i - 1]!);
  const max = Math.max(0, ...ratios);
  if (max < 2.5) return null;
  const k = ratios.findIndex((r) => r >= 0.75 * max);
  return k + 1;
}

/** Logarithmische Achse für die Balken (kJ/mol): Zehnerpotenzen von 100 bis 1 000 000. */
export const LOG_MIN = 2;
export const LOG_MAX = 6;
export function logFraction(v: number): number {
  return Math.max(0, Math.min(1, (Math.log10(Math.max(1, v)) - LOG_MIN) / (LOG_MAX - LOG_MIN)));
}

/** Umrechnung kJ/mol → eV je Atom (1 eV ≙ 96,485 kJ/mol). */
export const KJ_PER_EV = 96.485;
export function toEv(kjPerMol: number): number {
  return kjPerMol / KJ_PER_EV;
}

/* ------------------------------------------------------------------ */
/* Trend                                                               */
/* ------------------------------------------------------------------ */

export interface TrendPoint {
  z: number;
  symbol: string;
  ie: number;
  radius: number | null;
  kind: 'alkali' | 'noble' | 'other';
}

export function trendPoints(zMax: number): TrendPoint[] {
  const out: TrendPoint[] = [];
  for (let z = 1; z <= zMax; z++) {
    const el = elementByZ(z)!;
    const ie = elementProperties(z)?.ionization ?? 0;
    const kind = el.category === 'noble-gas' ? 'noble' : el.category === 'alkali' ? 'alkali' : 'other';
    out.push({ z, symbol: el.symbol, ie, radius: el.radius, kind });
  }
  return out;
}

/** Ausnahmen vom Anstieg in einer Periode: erste IE kleiner als beim Vorgänger (B, O, Al, S, Ga, Se). */
export function trendDips(zMax: number): number[] {
  const pts = trendPoints(zMax);
  const out: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i]!;
    const prev = pts[i - 1]!;
    if (p.kind !== 'alkali' && p.ie < prev.ie && periodAndGroup(p.z).group !== null) out.push(p.z);
  }
  return out;
}

/** Erklärung für einen Punkt im Trend (kurz). */
export function trendReason(z: number, lang: Lang): string {
  const de = lang === 'de';
  const el = elementByZ(z)!;
  const name = el.name[lang];
  if (el.category === 'noble-gas')
    return de
      ? `${name}: äußerste Schale voll, hohe Kernladung bei kleinem Abstand – das Elektron sitzt fest (Maximum der Periode).`
      : `${name}: outer shell full, high nuclear charge at a small distance – the electron is held tightly (maximum of the period).`;
  if (el.category === 'alkali')
    return de
      ? `${name}: ein einzelnes Elektron auf einer neuen, weiter außen liegenden Schale; die inneren Elektronen schirmen die Kernladung ab (Minimum).`
      : `${name}: a single electron on a new shell further out; the inner electrons shield the nuclear charge (minimum).`;
  if (z === 5 || z === 13 || z === 31)
    return de
      ? `${name}: etwas kleiner als beim Vorgänger. Vertieft: Das Elektron sitzt in einer p-Unterschale, die etwas höher liegt als die volle s-Unterschale.`
      : `${name}: slightly lower than the element before. Advanced: the electron sits in a p subshell, slightly higher than the full s subshell.`;
  if (z === 8 || z === 16 || z === 34)
    return de
      ? `${name}: etwas kleiner als beim Vorgänger. Vertieft: Das vierte p-Elektron bildet das erste Paar; die Abstoßung im Paar macht es leichter abtrennbar.`
      : `${name}: slightly lower than the element before. Advanced: the fourth p electron forms the first pair; repulsion within the pair makes it easier to remove.`;
  if (z >= 21 && z <= 30)
    return de
      ? `${name}: Übergangsmetall. Die Elektronen kommen in die innere M-Schale (3d); die erste Ionisierungsenergie ändert sich kaum.`
      : `${name}: transition metal. The electrons go into the inner M shell (3d); the first ionisation energy hardly changes.`;
  return de
    ? `${name}: In der Periode steigt die Kernladung, der Abstand ändert sich wenig – die Ionisierungsenergie steigt.`
    : `${name}: across a period the nuclear charge rises while the distance changes little – the ionisation energy rises.`;
}

/* ------------------------------------------------------------------ */
/* Ionen                                                               */
/* ------------------------------------------------------------------ */

export const ION_CHARGE_MIN = -4;
export const ION_CHARGE_MAX = 4;

/**
 * Typische Ionenladung im Schulmodell (Edelgaskonfiguration): Hauptgruppe I–III
 * gibt ab, V–VII nimmt auf. Kohlenstoff und Silicium (IV) und die Edelgase: null.
 * Wasserstoff: +1 (H⁻ nur in Hydriden, siehe Text).
 */
export function typicalCharge(z: number): number | null {
  const pg = periodAndGroup(z);
  if (pg.group === null || pg.group === 8) return null;
  if (z === 1) return 1;
  if (pg.group <= 3) return pg.group;
  if (pg.group >= 5) return pg.group - 8;
  return null;
}

/** Namen der einatomigen Anionen bis Calcium. */
const ANION_NAMES: Record<number, Localized> = {
  1: L('Hydrid-Ion', 'hydride ion'),
  7: L('Nitrid-Ion', 'nitride ion'),
  8: L('Oxid-Ion', 'oxide ion'),
  9: L('Fluorid-Ion', 'fluoride ion'),
  15: L('Phosphid-Ion', 'phosphide ion'),
  16: L('Sulfid-Ion', 'sulfide ion'),
  17: L('Chlorid-Ion', 'chloride ion'),
};

/** Formel des Teilchens, z. B. „Na⁺“, „O²⁻“, „Cl“. */
export function ionFormula(z: number, q: number): string {
  return `${elementByZ(z)!.symbol}${chargeSup(q)}`;
}

/** Name des Teilchens: Atom, Kation („Natrium-Ion“) oder Anion („Chlorid-Ion“). */
export function ionName(z: number, q: number, lang: Lang): string {
  const el = elementByZ(z)!;
  if (q === 0) return lang === 'de' ? `${el.name.de}-Atom` : `${el.name.en} atom`;
  if (q > 0) return lang === 'de' ? `${el.name.de}-Ion` : `${el.name.en} ion`;
  const a = ANION_NAMES[z];
  if (a && q === typicalCharge(z)) return a[lang];
  return lang === 'de' ? `${el.name.de}-Anion` : `${el.name.en} anion`;
}

export interface IonInfo {
  z: number;
  charge: number;
  electrons: number;
  shells: number[];
  noble: Element | null;
  target: number | null;
  /** Energie zum Abgeben der Elektronen (Summe der Ionisierungsenergien), nur Kationen. */
  cost: number | null;
  /** Freiwerdende Energie bei Aufnahme des ersten Elektrons (Elektronenaffinität). */
  affinity: number | null;
}

export function ionInfo(z: number, q: number): IonInfo {
  const charge = Math.max(ION_CHARGE_MIN, Math.min(ION_CHARGE_MAX, Math.round(q)));
  const electrons = Math.max(0, z - charge);
  const shells = groundShells(electrons);
  const cost = charge > 0 ? ionizationSum(z, charge) : null;
  const ea = elementProperties(z)?.electronAffinity ?? null;
  return { z, charge, electrons, shells, noble: nobleGasWithElectrons(electrons), target: typicalCharge(z), cost, affinity: charge < 0 ? ea : null };
}

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

export type MistakeKind =
  | 'right'
  | 'all-eight'
  | 'neighbour'
  | 'm-rule'
  | 'swapped'
  | 'total'
  | 'shells'
  | 'sign'
  | 'eight-minus'
  | 'atom-ion'
  | 'before-jump'
  | 'after-jump'
  | 'trend'
  | 'dip'
  | 'first-only'
  | 'too-many'
  | 'core'
  | 'nuclear-charge';

export interface QuizOption {
  label: Localized;
  kind: MistakeKind;
}

export interface QuizTask {
  n: number;
  level: Level;
  text: Localized;
  options: QuizOption[];
  solution: Localized;
}

interface Built {
  text: Localized;
  right: Localized;
  wrong: QuizOption[];
  solution: Localized;
}

const pick = <T>(rnd: () => number, xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
const same = (s: string): Localized => ({ de: s, en: s });
export const numText = (x: number, lang: Lang) => formatNumber(Math.round(x), lang, { decimals: 0 });
const loc = (f: (lang: Lang) => string): Localized => ({ de: f('de'), en: f('en') });
const nm = (z: number) => elementByZ(z)!.name;
/** Englischer unbestimmter Artikel vor dem Namen: „an Argon“, „a Neon“ */
const an = (name: string) => `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`;

/** Verteilung, wenn jede Schale 8 Elektronen fasst (typischer Fehler). */
export function allEightShells(e: number): number[] {
  const out: number[] = [];
  let left = e;
  while (left > 0) {
    out.push(Math.min(8, left));
    left -= 8;
  }
  return out;
}

/** Verteilung, wenn M bis 18 aufgefüllt wird, bevor N beginnt (Fehler bei K und Ca). */
export function mFirstShells(e: number): number[] {
  const out: number[] = [];
  let left = e;
  for (const cap of [2, 8, 18, 32]) {
    if (left <= 0) break;
    out.push(Math.min(cap, left));
    left -= cap;
  }
  return out;
}

/** Hauptgruppenelemente bis Calcium ohne Edelgase. */
const MAIN_Z = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 20];
const ION_Z = [3, 4, 7, 8, 9, 11, 12, 13, 15, 16, 17, 19, 20];

/** Drei verschiedene falsche Antworten (Dubletten und die richtige Antwort werden ersetzt). */
function distinct(right: Localized, wrong: QuizOption[], spare: QuizOption[]): QuizOption[] {
  const seen = new Set([right.de]);
  const out: QuizOption[] = [];
  for (const w of [...wrong, ...spare]) {
    if (out.length === 3) break;
    if (seen.has(w.label.de)) continue;
    seen.add(w.label.de);
    out.push(w);
  }
  return out;
}

const shellLabel = (s: readonly number[]) => same(shellText(s));
const pg = (p: number, g: number) => L(`Periode ${p}, Hauptgruppe ${roman(g)}`, `period ${p}, main group ${roman(g)}`);

const TEMPLATES: { level: Level; build: (rnd: () => number) => Built }[] = [
  {
    // Verteilung eines Atoms
    level: 'basic',
    build: (rnd) => {
      const z = pick(rnd, [5, 7, 9, 11, 12, 13, 14, 15, 16, 17, 19, 20]);
      const right = groundShells(z);
      const n = nm(z);
      return {
        text: L(`Wie sind die ${z} Elektronen eines ${n.de}-Atoms auf die Schalen verteilt?`, `How are the ${z} electrons of ${an(n.en)} atom distributed over the shells?`),
        right: shellLabel(right),
        wrong: distinct(
          shellLabel(right),
          [
            { label: shellLabel(allEightShells(z)), kind: 'all-eight' },
            { label: shellLabel(z > 18 ? mFirstShells(z) : groundShells(z + 1)), kind: z > 18 ? 'm-rule' : 'neighbour' },
            { label: shellLabel(groundShells(z - 1)), kind: 'neighbour' },
          ],
          [
            { label: shellLabel([2, ...allEightShells(z - 2).map((v) => v)]), kind: 'all-eight' },
            { label: shellLabel(groundShells(z + 2)), kind: 'neighbour' },
          ],
        ),
        solution: L(
          `Von innen nach außen: K höchstens 2, L höchstens 8, M bis Calcium höchstens 8. ${n.de}: ${shellText(right)}.`,
          `From the inside out: K at most 2, L at most 8, M up to calcium at most 8. ${n.en}: ${shellText(right)}.`,
        ),
      };
    },
  },
  {
    // Periode und Hauptgruppe aus der Verteilung
    level: 'basic',
    build: (rnd) => {
      const z = pick(rnd, MAIN_Z);
      const s = groundShells(z);
      const { period, group } = periodAndGroup(z);
      const g = group!;
      return {
        text: L(
          `Ein Atom hat die Elektronenverteilung ${shellText(s)}. In welcher Periode und Hauptgruppe steht das Element?`,
          `An atom has the electron distribution ${shellText(s)}. In which period and main group is the element?`,
        ),
        right: pg(period, g),
        wrong: distinct(
          pg(period, g),
          [
            { label: pg(g, period), kind: 'swapped' },
            { label: pg(period, Math.min(8, Math.max(1, 8 - g))), kind: 'eight-minus' },
            { label: pg(period + 1, g), kind: 'shells' },
          ],
          [
            { label: pg(Math.max(1, period - 1), g), kind: 'shells' },
            { label: pg(period, Math.min(8, g + 1)), kind: 'neighbour' },
          ],
        ),
        solution: L(
          `Zahl der besetzten Schalen = Periode (${period}); Elektronen auf der äußersten Schale = Hauptgruppe (${roman(g)}). Das Element ist ${nm(z).de}.`,
          `Number of occupied shells = period (${period}); electrons on the outer shell = main group (${roman(g)}). The element is ${nm(z).en}.`,
        ),
      };
    },
  },
  {
    // Valenzelektronen
    level: 'basic',
    build: (rnd) => {
      const z = pick(rnd, MAIN_Z);
      const v = periodAndGroup(z).valence!;
      const n = nm(z);
      const lbl = (k: number) => L(`${k} Valenzelektron${k === 1 ? '' : 'en'}`, `${k} valence electron${k === 1 ? '' : 's'}`);
      return {
        text: L(`Wie viele Valenzelektronen hat ein ${n.de}-Atom (Z = ${z})?`, `How many valence electrons does ${an(n.en)} atom (Z = ${z}) have?`),
        right: lbl(v),
        wrong: distinct(
          lbl(v),
          [
            { label: lbl(z), kind: 'total' },
            { label: lbl(8 - v), kind: 'eight-minus' },
            { label: lbl(periodAndGroup(z).period), kind: 'shells' },
          ],
          [
            { label: lbl(v + 1), kind: 'neighbour' },
            { label: lbl(Math.max(1, v - 1)), kind: 'neighbour' },
          ],
        ),
        solution: L(
          `${n.de}: ${shellText(groundShells(z))}. Auf der äußersten Schale ${v === 1 ? 'sitzt 1 Elektron' : `sitzen ${v} Elektronen`} – Zahl der Valenzelektronen: ${v} (= Hauptgruppe ${roman(v)}).`,
          `${n.en}: ${shellText(groundShells(z))}. The outer shell holds ${v} electron${v === 1 ? '' : 's'} – number of valence electrons: ${v} (= main group ${roman(v)}).`,
        ),
      };
    },
  },
  {
    // Ionenladung
    level: 'basic',
    build: (rnd) => {
      const z = pick(rnd, ION_Z);
      const q = typicalCharge(z)!;
      const v = periodAndGroup(z).valence!;
      const n = nm(z);
      const f = (c: number) => same(ionFormula(z, c));
      const noble = nobleGasWithElectrons(z - q)!;
      return {
        text: L(
          `Welches Ion bildet ${n.de} (Z = ${z}), um die Elektronenverteilung eines Edelgases zu erreichen?`,
          `Which ion does ${n.en} (Z = ${z}) form to reach the electron distribution of a noble gas?`,
        ),
        right: f(q),
        wrong: distinct(
          f(q),
          [
            { label: f(-q), kind: 'sign' },
            { label: f(8 - v <= 4 ? (q > 0 ? -(8 - v) : 8 - v) : q > 0 ? q + 2 : q - 2), kind: 8 - v <= 4 ? 'eight-minus' : 'too-many' },
            { label: f(q > 0 ? q + 1 : q - 1), kind: 'too-many' },
          ],
          [
            { label: f(q > 0 ? Math.max(1, q - 1) : Math.min(-1, q + 1)), kind: 'too-many' },
            { label: f(0), kind: 'atom-ion' },
          ],
        ),
        solution:
          q > 0
            ? L(
                `${n.de} hat ${v} Valenzelektron${v === 1 ? '' : 'en'}. Nach dem Abgeben bleibt die volle Schale darunter: ${shellText(groundShells(z - q))} wie ${noble.name.de}. Ladung ${signed(q)}: ${ionFormula(z, q)}.`,
                `${n.en} has ${v} valence electron${v === 1 ? '' : 's'}. After giving off, the full shell below is left: ${shellText(groundShells(z - q))} like ${noble.name.en}. Charge ${signed(q)}: ${ionFormula(z, q)}.`,
              )
            : L(
                `${n.de} hat ${v} Valenzelektronen. Nimmt es ${-q} dazu auf, ist die äußerste Schale voll: ${shellText(groundShells(z - q))} wie ${noble.name.de}. Ladung ${signed(q)}: ${ionFormula(z, q)}.`,
                `${n.en} has ${v} valence electrons. With ${-q} more the outer shell is full: ${shellText(groundShells(z - q))} like ${noble.name.en}. Charge ${signed(q)}: ${ionFormula(z, q)}.`,
              ),
      };
    },
  },
  {
    // Gleiche Verteilung wie ein Edelgas
    level: 'basic',
    build: (rnd) => {
      const noble = pick(rnd, [10, 18]);
      const candidates = noble === 10 ? [7, 8, 9, 11, 12, 13] : [15, 16, 17, 19, 20];
      const z = pick(rnd, candidates);
      const q = z - noble;
      const right = same(ionFormula(z, q));
      const other = noble === 10 ? pick(rnd, [17, 19, 16]) : pick(rnd, [9, 11, 12]);
      const nOther = other - typicalCharge(other)!;
      const ng = elementByZ(noble)!;
      return {
        text: L(
          `Welches Teilchen hat dieselbe Elektronenverteilung wie ein ${ng.name.de}-Atom (${shellText(groundShells(noble))})?`,
          `Which particle has the same electron distribution as ${an(ng.name.en)} atom (${shellText(groundShells(noble))})?`,
        ),
        right,
        wrong: distinct(
          right,
          [
            { label: same(ionFormula(z, 0)), kind: 'atom-ion' },
            { label: same(ionFormula(z, -q)), kind: 'sign' },
            { label: same(ionFormula(other, typicalCharge(other)!)), kind: 'neighbour' },
          ],
          [{ label: same(ionFormula(z, q > 0 ? q + 1 : q - 1)), kind: 'too-many' }],
        ),
        solution: L(
          `${ionFormula(z, q)} hat ${z} Protonen und ${noble} Elektronen: ${shellText(groundShells(noble))} wie ${ng.name.de}. (${ionFormula(other, typicalCharge(other)!)} hat ${nOther} Elektronen.)`,
          `${ionFormula(z, q)} has ${z} protons and ${noble} electrons: ${shellText(groundShells(noble))} like ${ng.name.en}. (${ionFormula(other, typicalCharge(other)!)} has ${nOther} electrons.)`,
        ),
      };
    },
  },
  {
    // Sprung in den Ionisierungsenergien deuten
    level: 'adv',
    build: (rnd) => {
      const z = pick(rnd, [3, 4, 5, 11, 12, 13]);
      const ie = successiveIonization(z).slice(0, Math.min(5, successiveIonization(z).length));
      const v = valenceFromIonization(ie)!;
      const values = ie.map((x) => numText(x, 'de')).join('; ');
      const valuesEn = ie.map((x) => numText(x, 'en')).join('; ');
      const g = (k: number) => L(`Hauptgruppe ${roman(k)}`, `main group ${roman(k)}`);
      return {
        text: L(
          `Die ersten Ionisierungsenergien eines Elements der ${z > 10 ? '3.' : '2.'} Periode in kJ/mol: ${values}. In welcher Hauptgruppe steht es?`,
          `The first ionisation energies of an element in period ${z > 10 ? 3 : 2} in kJ/mol: ${valuesEn}. In which main group is it?`,
        ),
        right: g(v),
        wrong: distinct(
          g(v),
          [
            { label: g(v + 1), kind: 'after-jump' },
            { label: g(Math.max(1, v - 1)), kind: 'before-jump' },
            { label: g(Math.min(8, ie.length)), kind: 'total' },
          ],
          [
            { label: g(Math.min(8, v + 2)), kind: 'after-jump' },
            { label: g(8), kind: 'total' },
          ],
        ),
        solution: L(
          `Der große Sprung kommt nach dem ${v}. Wert (Faktor ${(ie[v]! / ie[v - 1]!).toFixed(1).replace('.', ',')}): ${v} Elektron${v === 1 ? '' : 'en'} sitzen außen, das nächste kommt aus einer inneren Schale. Also Hauptgruppe ${roman(v)} – das Element ist ${nm(z).de}.`,
          `The big jump comes after value ${v} (factor ${(ie[v]! / ie[v - 1]!).toFixed(1)}): ${v} electron${v === 1 ? '' : 's'} sit on the outside, the next one comes from an inner shell. So main group ${roman(v)} – the element is ${nm(z).en}.`,
        ),
      };
    },
  },
  {
    // Trend: Welches Atom hat die größere erste Ionisierungsenergie?
    level: 'adv',
    build: (rnd) => {
      const pairs: [number, number, MistakeKind][] = [
        [11, 12, 'trend'],
        [3, 11, 'trend'],
        [10, 11, 'trend'],
        [7, 8, 'dip'],
        [4, 5, 'dip'],
        [15, 16, 'dip'],
        [9, 17, 'trend'],
        [2, 10, 'trend'],
      ];
      const [a, b] = pick(rnd, pairs);
      const ia = elementProperties(a)!.ionization!;
      const ib = elementProperties(b)!.ionization!;
      const hi = ia > ib ? a : b;
      const lo = hi === a ? b : a;
      const dip = trendDips(20).includes(hi === a ? b : a) && Math.abs(a - b) === 1;
      // Knick: Grund steht beim Element mit dem kleineren Wert; gleiche Gruppe: Zahl der Schalen
      const reason =
        Math.abs(a - b) >= 8
          ? L(
              `Beide stehen in derselben Gruppe. Bei ${nm(lo).de} sitzt das Außenelektron auf einer Schale weiter außen und lässt sich leichter abtrennen.`,
              `Both are in the same group. In ${nm(lo).en} the outer electron sits on a shell further out and is easier to remove.`,
            )
          : loc((lang) => trendReason(dip ? lo : hi, lang));
      const lbl = (z: number) => L(`${nm(z).de} (${elementByZ(z)!.symbol})`, `${nm(z).en} (${elementByZ(z)!.symbol})`);
      return {
        text: L(`Welches Atom hat die größere erste Ionisierungsenergie: ${nm(a).de} oder ${nm(b).de}?`, `Which atom has the larger first ionisation energy: ${nm(a).en} or ${nm(b).en}?`),
        right: lbl(hi),
        wrong: [
          { label: lbl(lo), kind: dip ? 'dip' : 'trend' },
          { label: L('Beide gleich groß', 'Both the same'), kind: dip ? 'dip' : 'trend' },
          { label: L('Lässt sich nicht sagen', 'Cannot be said'), kind: dip ? 'dip' : 'trend' },
        ],
        solution: L(
          `Erste Ionisierungsenergie: ${nm(a).de} ${numText(ia, 'de')} kJ/mol, ${nm(b).de} ${numText(ib, 'de')} kJ/mol. ${reason.de}`,
          `First ionisation energy: ${nm(a).en} ${numText(ia, 'en')} kJ/mol, ${nm(b).en} ${numText(ib, 'en')} kJ/mol. ${reason.en}`,
        ),
      };
    },
  },
  {
    // Energie zum Bilden eines Kations
    level: 'adv',
    build: (rnd) => {
      const z = pick(rnd, [3, 4, 11, 12, 13]);
      const q = typicalCharge(z)!;
      const sum = ionizationSum(z, q)!;
      const ie = successiveIonization(z);
      const kj = (x: number) => loc((lang) => `${numText(x, lang)} kJ/mol`);
      const dec = (x: number, lang: Lang) => formatNumber(x, lang, { decimals: 1 });
      const given = (lang: Lang) =>
        ie
          .slice(0, q + 1)
          .map((x) => dec(x, lang))
          .join('; ');
      return {
        text: L(
          `Wie viel Energie ist nötig, um aus einem Mol ${nm(z).de}-Atomen (Gas) ${ionFormula(z, q)}-Ionen zu machen? Ionisierungsenergien in kJ/mol: ${given('de')}.`,
          `How much energy is needed to turn one mole of ${nm(z).en} atoms (gas) into ${ionFormula(z, q)} ions? Ionisation energies in kJ/mol: ${given('en')}.`,
        ),
        right: kj(sum),
        wrong: distinct(
          kj(sum),
          [
            { label: kj(ie[0]!), kind: 'first-only' },
            { label: kj(sum + ie[q]!), kind: 'core' },
            { label: kj(ie[0]! * q), kind: 'first-only' },
          ],
          [
            { label: kj(ie[q]!), kind: 'core' },
            { label: kj(ie.slice(0, q + 2).reduce((a, b) => a + b, 0)), kind: 'core' },
          ],
        ),
        solution: L(
          `${q === 1 ? 'Nur das eine äußere Elektron wird entfernt' : `Die Ionisierungsenergien der ${q} äußeren Elektronen addieren`}: ${ie
            .slice(0, q)
            .map((x) => dec(x, 'de'))
            .join(' + ')}${q === 1 ? '' : ` = ${dec(sum, 'de')}`} ≈ ${numText(sum, 'de')} kJ/mol. Dass Ionenverbindungen trotzdem entstehen, liegt an der Anziehung der Ionen im Gitter (Ionenbindung).`,
          `${q === 1 ? 'Only the single outer electron is removed' : `Add the ionisation energies of the ${q} outer electrons`}: ${ie
            .slice(0, q)
            .map((x) => dec(x, 'en'))
            .join(' + ')}${q === 1 ? '' : ` = ${dec(sum, 'en')}`} ≈ ${numText(sum, 'en')} kJ/mol. Ionic compounds still form because the ions attract each other in the lattice (ionic bonding).`,
        ),
      };
    },
  },
  {
    // Kalium: N vor voller M-Schale; oder Elektronenzahl in Ionen
    level: 'adv',
    build: (rnd) => {
      const z = pick(rnd, [19, 20]);
      const right = groundShells(z);
      return {
        text: L(
          `Die M-Schale könnte 18 Elektronen aufnehmen. Wie sind trotzdem die ${z} Elektronen von ${nm(z).de} verteilt?`,
          `The M shell could hold 18 electrons. How are the ${z} electrons of ${nm(z).en} distributed nevertheless?`,
        ),
        right: shellLabel(right),
        wrong: distinct(
          shellLabel(right),
          [
            { label: shellLabel(mFirstShells(z)), kind: 'm-rule' },
            { label: shellLabel(allEightShells(z)), kind: 'all-eight' },
            { label: shellLabel(groundShells(z - 1)), kind: 'neighbour' },
          ],
          [{ label: shellLabel(groundShells(z + 1)), kind: 'neighbour' }],
        ),
        solution: L(
          `Nach 2 · 8 · 8 liegt die N-Schale (4s) energetisch tiefer als die freien Plätze der M-Schale (3d). Deshalb ${nm(z).de}: ${shellText(right)}. Erst ab Scandium wird M weiter aufgefüllt.`,
          `After 2 · 8 · 8 the N shell (4s) lies lower in energy than the free places of the M shell (3d). So ${nm(z).en}: ${shellText(right)}. Only from scandium on is M filled further.`,
        ),
      };
    },
  },
  {
    // Gleiche Verteilung, andere Kernladung: Radius / Elektronenzahl
    level: 'adv',
    build: (rnd) => {
      const set = pick(rnd, [
        [9, 10, 11, 12],
        [8, 10, 11, 13],
        [17, 18, 19, 20],
        [16, 18, 19, 20],
      ]);
      const noble = set[1]!;
      const parts = set.map((z) => ({ z, q: z - noble }));
      const lbl = (k: { z: number; q: number }) => same(ionFormula(k.z, k.q));
      const smallest = parts[parts.length - 1]!;
      return {
        text: L(
          `${parts.map((k) => ionFormula(k.z, k.q)).join(', ')} haben alle ${noble} Elektronen. Welches Teilchen ist am kleinsten?`,
          `${parts.map((k) => ionFormula(k.z, k.q)).join(', ')} all have ${noble} electrons. Which particle is the smallest?`,
        ),
        right: lbl(smallest),
        wrong: [
          { label: lbl(parts[0]!), kind: 'nuclear-charge' },
          { label: lbl(parts[1]!), kind: 'nuclear-charge' },
          { label: lbl(parts[2]!), kind: 'nuclear-charge' },
        ],
        solution: L(
          `Gleiche Elektronenverteilung (${shellText(groundShells(noble))}), aber die Kernladung steigt von ${set[0]} auf ${set[3]}. Der Kern mit der größten Ladung zieht die Schalen am stärksten an: ${ionFormula(smallest.z, smallest.q)} ist am kleinsten.`,
          `Same electron distribution (${shellText(groundShells(noble))}), but the nuclear charge rises from ${set[0]} to ${set[3]}. The nucleus with the highest charge pulls the shells in most strongly: ${ionFormula(smallest.z, smallest.q)} is the smallest.`,
        ),
      };
    },
  },
];

/** Feste Aufgabe je Nummer; „Einstieg“ nur Grundaufgaben, „Vertieft“ alle im Wechsel. */
export function quizTask(n: number, level: Level): QuizTask {
  const pool = TEMPLATES.filter((t) => level === 'adv' || t.level === 'basic');
  const k = Math.max(1, Math.floor(n));
  const rnd = seededRandom(4646 + k * 7919 + (level === 'adv' ? 31 : 0));
  const tpl = pool[(k - 1) % pool.length]!;
  const b = tpl.build(rnd);
  const options: QuizOption[] = [{ label: b.right, kind: 'right' }, ...b.wrong];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { n: k, level: tpl.level, text: b.text, options, solution: b.solution };
}

export const QUIZ_TEMPLATE_COUNT = { basic: TEMPLATES.filter((t) => t.level === 'basic').length, all: TEMPLATES.length };

export const MISTAKE_TEXT: Record<MistakeKind, Localized> = {
  right: L('Richtig!', 'Correct!'),
  'all-eight': L('Die K-Schale fasst nur 2 Elektronen, nicht 8.', 'The K shell holds only 2 electrons, not 8.'),
  neighbour: L('Das gehört zu einem Nachbarelement: Elektronen genau zählen.', 'That belongs to a neighbouring element: count the electrons carefully.'),
  'm-rule': L('Bis Calcium wird die M-Schale nur mit 8 Elektronen besetzt; dann beginnt die N-Schale.', 'Up to calcium the M shell holds only 8 electrons; then the N shell begins.'),
  swapped: L('Periode und Hauptgruppe vertauscht: Schalen zählen die Periode, Außenelektronen die Gruppe.', 'Period and group swapped: shells count the period, outer electrons the group.'),
  total: L('Nur die Elektronen der äußersten Schale zählen, nicht alle.', 'Only the electrons on the outer shell count, not all of them.'),
  shells: L('Zahl der besetzten Schalen = Periode; nicht mit der Gruppe verwechseln.', 'Number of occupied shells = period; do not mix it up with the group.'),
  sign: L(
    'Vorzeichen prüfen: abgegebene Elektronen machen das Teilchen positiv, aufgenommene negativ.',
    'Check the sign: electrons given off make the particle positive, electrons taken up make it negative.',
  ),
  'eight-minus': L('Das ist der Weg in die falsche Richtung: Atome nehmen den kürzeren Weg zur vollen Schale.', 'That is the way in the wrong direction: atoms take the shorter way to a full shell.'),
  'atom-ion': L(
    'Ein neutrales Atom hat so viele Elektronen wie Protonen – hier stimmt die Elektronenzahl nicht.',
    'A neutral atom has as many electrons as protons – here the number of electrons does not match.',
  ),
  'before-jump': L('Der Sprung kommt nach dem letzten Außenelektron: alle Werte vor dem Sprung zählen.', 'The jump comes after the last outer electron: count all values before the jump.'),
  'after-jump': L('Der Wert nach dem Sprung gehört schon zu einer inneren Schale.', 'The value after the jump already belongs to an inner shell.'),
  trend: L(
    'In einer Periode steigt die erste Ionisierungsenergie, in einer Gruppe sinkt sie nach unten; Alkalimetalle haben die kleinsten Werte.',
    'Across a period the first ionisation energy rises, down a group it falls; alkali metals have the lowest values.',
  ),
  dip: L('Hier liegt ein Knick im Trend: Der Nachfolger hat ausnahmsweise den kleineren Wert.', 'There is a dip in the trend here: the next element has the smaller value for once.'),
  'first-only': L('Für mehrere Elektronen alle nötigen Ionisierungsenergien addieren.', 'For several electrons add all the ionisation energies needed.'),
  'too-many': L('Zu viele oder zu wenige Elektronen: nur bis zur vollen Schale.', 'Too many or too few electrons: only up to a full shell.'),
  'nuclear-charge': L(
    'Alle haben gleich viele Elektronen. Dann entscheidet die Kernladung: Mehr Protonen ziehen die Hülle stärker zusammen.',
    'All have the same number of electrons. Then the nuclear charge decides: more protons pull the shell in more strongly.',
  ),
  core: L('Das nächste Elektron käme aus einer inneren Schale – das passiert nicht.', 'The next electron would come from an inner shell – that does not happen.'),
};
