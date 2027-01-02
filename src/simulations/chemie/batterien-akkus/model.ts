/**
 * Rechenlogik der Simulation „Batterien und Akkus“ (ohne Zeichnen).
 *
 * Grundlage sind die Kern-Bausteine `data/batteries.ts` (Zelldaten,
 * Richtwerte) und `calc/battery.ts` (Faraday-Kapazität, Kennlinien, Schaltungen).
 * Hier kommen dazu: Entladen und Laden im Zeitraffer (Schritt für Schritt),
 * Überladen mit Gasen, Rollen von Anode und Kathode, Oxidationszahlen,
 * Anwendungen für den Vergleich und Elektrodenmaterialien für die
 * Kapazitätsrechnung.
 */
import {
  battery,
  BATTERIES,
  cellPack,
  chargeAh,
  chargeCurve,
  energyWh,
  equationText,
  FARADAY,
  interpolate,
  leadAcidDensity,
  leadAcidRestVoltage,
  massForCapacity,
  molarMass,
  parseEquation,
  parseFormula,
  peukertCapacity,
  specificCapacity,
  terminalVoltage,
  type BatteryChemistry,
  type BatteryId,
  type CellPack,
  type ChargeStep,
  type Equation,
} from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

export { battery, BATTERIES, type BatteryChemistry, type BatteryId };

/* ------------------------------------------------------------------ */
/* Zelltypen                                                           */
/* ------------------------------------------------------------------ */

/** Kurzname für Regler und Balken. */
export const SHORT_NAME: Record<BatteryId, Localized> = {
  'zinc-carbon': L('Zink-Kohle', 'Zinc–carbon'),
  alkaline: L('Alkali-Mangan', 'Alkaline'),
  'lead-acid': L('Bleiakku', 'Lead–acid'),
  nimh: L('NiMH-Akku', 'NiMH'),
  'li-ion': L('Lithium-Ionen', 'Lithium-ion'),
  lfp: L('LiFePO₄', 'LiFePO₄'),
};

/** Bauform der Zeichnung im Schnittbild. */
export type CellShape = 'round' | 'plates' | 'wound';

export function cellShape(id: BatteryId): CellShape {
  if (id === 'lead-acid') return 'plates';
  if (id === 'li-ion' || id === 'lfp') return 'wound';
  return 'round';
}

/** Teile einer Zelle, die im Schnittbild angetippt werden können. */
export type PartId = 'minus' | 'plus' | 'electrolyte' | 'separator' | 'case' | 'collector';

export const PART_IDS: readonly PartId[] = ['minus', 'plus', 'electrolyte', 'separator', 'case', 'collector'];

/** Beschriftung eines Bauteils (abhängig vom Zelltyp). */
export function partText(id: BatteryId, part: PartId): { name: Localized; text: Localized } {
  const b = battery(id);
  switch (part) {
    case 'minus':
      return { name: L('Minuspol', 'Negative electrode'), text: b.minusMaterial };
    case 'plus':
      return { name: L('Pluspol', 'Positive electrode'), text: b.plusMaterial };
    case 'electrolyte':
      return { name: L('Elektrolyt', 'Electrolyte'), text: L(`${b.electrolyte.de} – leitet Ionen, keine Elektronen`, `${b.electrolyte.en} – conducts ions, not electrons`) };
    case 'separator':
      return {
        name: L('Separator', 'Separator'),
        text:
          id === 'lead-acid'
            ? L('poröse Kunststofftaschen zwischen den Platten', 'porous plastic pockets between the plates')
            : L('poröse Trennschicht: Ionen gehen durch, die Elektroden berühren sich nicht', 'porous layer: ions pass, the electrodes do not touch'),
      };
    case 'case':
      return {
        name: L('Gehäuse', 'Case'),
        text:
          id === 'zinc-carbon'
            ? L('Der Zinkbecher ist zugleich Minuspol und Gehäuse – er wird beim Entladen dünner', 'the zinc can is both negative electrode and case – it gets thinner during discharge')
            : id === 'lead-acid'
              ? L('säurefester Kunststoffkasten', 'acid-resistant plastic box')
              : L('Stahlbecher, dicht verschlossen', 'steel can, sealed'),
      };
    case 'collector':
      return {
        name: L('Ableiter', 'Current collector'),
        text:
          id === 'zinc-carbon'
            ? L('Kohlestab: leitet die Elektronen zum Braunstein', 'carbon rod: carries the electrons to the manganese dioxide')
            : id === 'alkaline'
              ? L('Messingnagel im Zinkgel: leitet die Elektronen zum Minuspol', 'brass nail in the zinc gel: carries the electrons to the negative terminal')
              : id === 'lead-acid'
                ? L('Bleigitter tragen die aktive Masse und leiten den Strom', 'lead grids hold the active material and carry the current')
                : id === 'nimh'
                  ? L('Nickelschaum und Stahlnetz als Träger der Elektroden', 'nickel foam and steel mesh carry the electrodes')
                  : L('Kupferfolie (Minus) und Aluminiumfolie (Plus)', 'copper foil (negative) and aluminium foil (positive)'),
      };
  }
}

/* ------------------------------------------------------------------ */
/* Reaktionen, Rollen, Oxidationszahlen                                */
/* ------------------------------------------------------------------ */

export type Direction = 'discharge' | 'charge';

/** Gleichung umdrehen (Laden: Edukte und Produkte tauschen). */
export function reverseEquation(eq: Equation): Equation {
  return { ...eq, reactants: eq.products, products: eq.reactants };
}

/** Gleichungstext aus Kern-Schreibweise oder Fließtext; beim Laden umgedreht. */
export function reactionText(src: string | undefined, text: string | undefined, dir: Direction): string {
  if (src) {
    const eq = parseEquation(src);
    return equationText(dir === 'charge' ? reverseEquation(eq) : eq);
  }
  if (!text) return '–';
  if (dir === 'discharge') return text;
  const [a, b] = text.split(' → ');
  return b ? `${b} → ${a}` : text;
}

/** Elektrodenreaktionen und Gesamtreaktion eines Zelltyps in einer Richtung. */
export function reactions(id: BatteryId, dir: Direction): { minus: string; plus: string; overall: string } {
  const b = battery(id);
  return {
    minus: reactionText(b.minus, b.minusText, dir),
    plus: reactionText(b.plus, undefined, dir),
    overall: reactionText(b.overall, b.overallText, dir),
  };
}

/**
 * Rolle einer Elektrode. Beim Entladen ist der Minuspol die Anode (Oxidation),
 * beim Laden läuft alles erzwungen rückwärts: Der Minuspol wird zur Kathode
 * (Reduktion), der Pluspol zur Anode. Die Pole selbst bleiben.
 */
export function electrodeRole(pole: 'minus' | 'plus', dir: Direction): { role: 'anode' | 'cathode'; process: 'ox' | 'red' } {
  const anode = (pole === 'minus') === (dir === 'discharge');
  return anode ? { role: 'anode', process: 'ox' } : { role: 'cathode', process: 'red' };
}

/** Änderung einer Oxidationszahl an einer Elektrode (beim Entladen). */
export interface OxChange {
  element: string;
  from: string;
  to: string;
}

/**
 * Oxidationszahlen der Elemente, die beim Entladen Elektronen abgeben (Minuspol)
 * oder aufnehmen (Pluspol). Lithium im Grafit wird formal mit 0 gezählt,
 * Wasserstoff in der Speicherlegierung ebenso (übliche Schulbetrachtung).
 */
export const OX_CHANGES: Record<BatteryId, { minus: OxChange; plus: OxChange }> = {
  'zinc-carbon': { minus: { element: 'Zn', from: '0', to: '+II' }, plus: { element: 'Mn', from: '+IV', to: '+III' } },
  alkaline: { minus: { element: 'Zn', from: '0', to: '+II' }, plus: { element: 'Mn', from: '+IV', to: '+III' } },
  'lead-acid': { minus: { element: 'Pb', from: '0', to: '+II' }, plus: { element: 'Pb', from: '+IV', to: '+II' } },
  nimh: { minus: { element: 'H', from: '0', to: '+I' }, plus: { element: 'Ni', from: '+III', to: '+II' } },
  'li-ion': { minus: { element: 'Li', from: '0', to: '+I' }, plus: { element: 'Co', from: '+IV', to: '+III' } },
  lfp: { minus: { element: 'Li', from: '0', to: '+I' }, plus: { element: 'Fe', from: '+III', to: '+II' } },
};

/** Oxidationszahlen in Laufrichtung („Zn: 0 → +II“); beim Laden umgekehrt. */
export function oxText(c: OxChange, dir: Direction): string {
  return dir === 'discharge' ? `${c.element}: ${c.from} → ${c.to}` : `${c.element}: ${c.to} → ${c.from}`;
}

/** Wandernde Ionen im Elektrolyten (Richtung beim Entladen: zum Pluspol oder zum Minuspol). */
export function migratingIons(id: BatteryId): { cation: string; anion: string | null; note: Localized } {
  switch (id) {
    case 'zinc-carbon':
      return { cation: 'NH₄⁺', anion: 'Cl⁻', note: L('NH₄⁺ wandert zum Braunstein, Cl⁻ zum Zink', 'NH₄⁺ moves to the MnO₂, Cl⁻ to the zinc') };
    case 'alkaline':
      return { cation: 'K⁺', anion: 'OH⁻', note: L('OH⁻ wandert zum Zink, wo es verbraucht wird', 'OH⁻ moves to the zinc, where it is used up') };
    case 'lead-acid':
      return { cation: 'H⁺', anion: 'SO₄²⁻', note: L('Schwefelsäure wird an beiden Platten verbraucht: Die Säure wird dünner', 'sulfuric acid is used up at both plates: the acid gets weaker') };
    case 'nimh':
      return {
        cation: 'K⁺',
        anion: 'OH⁻',
        note: L('OH⁻ wandert zum Minuspol, H₂O entsteht dort und wird am Pluspol verbraucht', 'OH⁻ moves to the negative electrode; water forms there and is used at the positive one'),
      };
    default:
      return { cation: 'Li⁺', anion: null, note: L('Li⁺ wandert vom Grafit ins Metalloxid („Schaukelstuhl“)', 'Li⁺ moves from the graphite into the metal oxide (“rocking chair”)') };
  }
}

/** Hinweis zu den Ionen in Laufrichtung: Beim Laden wandern sie umgekehrt. */
export function ionMoveNote(id: BatteryId, dir: Direction): Localized {
  if (dir === 'discharge') return migratingIons(id).note;
  switch (id) {
    case 'zinc-carbon':
      return L('NH₄⁺ wandert zum Zink, Cl⁻ zum Braunstein', 'NH₄⁺ moves to the zinc, Cl⁻ to the MnO₂');
    case 'alkaline':
      return L('OH⁻ entsteht am Zink und wandert zum Braunstein', 'OH⁻ forms at the zinc and moves to the MnO₂');
    case 'lead-acid':
      return L('Schwefelsäure entsteht an beiden Platten: Die Säure wird stärker', 'sulfuric acid forms at both plates: the acid gets stronger');
    case 'nimh':
      return L('OH⁻ wandert zum Pluspol, H₂O entsteht dort und wird am Minuspol verbraucht', 'OH⁻ moves to the positive electrode; water forms there and is used at the negative one');
    default:
      return L('Li⁺ wandert aus dem Metalloxid zurück in den Grafit („Schaukelstuhl“)', 'Li⁺ moves from the metal oxide back into the graphite (“rocking chair”)');
  }
}

/* ------------------------------------------------------------------ */
/* Last und Strom                                                      */
/* ------------------------------------------------------------------ */

export type LoadKind = 'lamp' | 'motor' | 'resistor';

/** Entladestrom in A aus der relativen Belastung (Vielfaches der Kapazität je Stunde, „C-Rate“). */
export function currentFromRate(id: BatteryId, rate: number): number {
  return battery(id).capacity * Math.max(0, rate);
}

/** Strom passend gerundet anzeigen (mA unter 1 A). */
export function currentLabel(I: number, fmt: (v: number, d: number) => string): string {
  if (I < 1) return `${fmt(I * 1000, 0)} mA`;
  return `${fmt(I, I < 10 ? 2 : 1)} A`;
}

/** Helligkeit der Lampe 0…1 aus der elektrischen Leistung (relativ zur Leistung bei 0,5 C). */
export function lampBrightness(id: BatteryId, power: number): number {
  const b = battery(id);
  const ref = b.nominal * b.capacity * 0.5;
  if (!(ref > 0) || !(power > 0)) return 0;
  return Math.max(0, Math.min(1, Math.sqrt(power / ref)));
}

/* ------------------------------------------------------------------ */
/* Entladen im Zeitraffer                                              */
/* ------------------------------------------------------------------ */

/** Zustand einer Entladung. */
export interface DischargeRun {
  /** Zeit in h. */
  t: number;
  /** Entnommene Ladung in Ah. */
  q: number;
  /** Abgegebene Energie in Wh (am Verbraucher). */
  w: number;
  /** Wärme im Innenwiderstand in Wh. */
  heat: number;
  /** Ladezustand 0…1 (bezogen auf die beim gewählten Strom nutzbare Ladung). */
  soc: number;
  /** Klemmenspannung in V. */
  u: number;
  done: boolean;
  /** Messpunkte [Q in Ah, U in V]. */
  points: [number, number][];
}

/** Bei diesem Strom nutzbare Kapazität (Peukert, Modellannahme). */
export function effectiveCapacity(id: BatteryId, I: number): number {
  const b = battery(id);
  return peukertCapacity(b.capacity, b.ratedCurrent, I, b.peukert);
}

/** Breite des Spannungsknicks am Ende der Entladung (Anteil des Ladezustands). */
export const KNEE_WIDTH = 0.03;

/**
 * Klemmenspannung beim Entladen mit Strom I im Ladezustand soc:
 * U = U₀(soc) − I · Rᵢ − Knick. Der Knick (**Modellannahme**) lässt die
 * Spannung kurz vor dem Ende steil fallen, so dass die Kurve die
 * Entladeschlussspannung erreicht – wie bei echten Zellen, deren aktive
 * Masse am Ende schlechter erreichbar ist.
 */
export function dischargeU(id: BatteryId, soc: number, I: number): number {
  const b = battery(id);
  const base = terminalVoltage(interpolate(b.ocv, soc), I, b.internalResistance);
  const end = terminalVoltage(interpolate(b.ocv, 0), I, b.internalResistance);
  const depth = Math.max(0, end - b.cutoff + 0.02);
  return base - depth * Math.exp(-Math.max(0, soc) / KNEE_WIDTH);
}

/** Ruhespannung (ohne Strom) im Ladezustand soc. */
export function restVoltage(id: BatteryId, soc: number): number {
  return interpolate(battery(id).ocv, soc);
}

export function startDischarge(id: BatteryId, I: number, soc = 1): DischargeRun {
  const u = dischargeU(id, soc, I);
  const done = u <= battery(id).cutoff || soc <= 0;
  return { t: 0, q: 0, w: 0, heat: 0, soc, u, done, points: [[0, u]] };
}

/**
 * Entladung um dt Stunden weiterrechnen (feste Unterschritte). Ende, wenn die
 * Klemmenspannung die Entladeschlussspannung erreicht oder der Ladezustand 0 ist.
 */
export function stepDischarge(id: BatteryId, run: DischargeRun, I: number, dt: number): DischargeRun {
  if (run.done || !(I > 0) || !(dt > 0)) return run;
  const b = battery(id);
  const cap = effectiveCapacity(id, I);
  const r = { ...run, points: run.points };
  const n = Math.max(1, Math.ceil((dt * I) / cap / 0.002));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    const soc = Math.max(0, r.soc - (I * h) / cap);
    const u = dischargeU(id, soc, I);
    if (u <= b.cutoff) {
      // Schnittpunkt mit der Entladeschlussspannung (linear)
      const f = (r.u - b.cutoff) / Math.max(1e-12, r.u - u);
      const hh = h * Math.max(0, Math.min(1, f));
      r.t += hh;
      r.q += I * hh;
      r.w += ((r.u + b.cutoff) / 2) * I * hh;
      r.heat += I * I * b.internalResistance * hh;
      r.soc = Math.max(0, r.soc - (I * hh) / cap);
      r.u = b.cutoff;
      r.done = true;
      break;
    }
    r.t += h;
    r.q += I * h;
    r.w += ((r.u + u) / 2) * I * h;
    r.heat += I * I * b.internalResistance * h;
    r.soc = soc;
    r.u = u;
    if (soc <= 0) {
      r.done = true;
      break;
    }
  }
  const last = r.points[r.points.length - 1];
  if (!last || r.q - last[0] > cap / 300 || r.done) r.points = [...r.points, [r.q, r.u]];
  return r;
}

/** Laufzeit in h bis zur Entladeschlussspannung (ganze Entladung durchrechnen). */
export function fullDischarge(id: BatteryId, I: number): DischargeRun {
  let run = startDischarge(id, I);
  const est = effectiveCapacity(id, I) / Math.max(I, 1e-9);
  for (let i = 0; i < 400 && !run.done; i++) run = stepDischarge(id, run, I, est / 200);
  return run;
}

/* ------------------------------------------------------------------ */
/* Laden                                                               */
/* ------------------------------------------------------------------ */

/** Ende des Ladens: Strom, bei dem das Ladegerät abschaltet (Anteil des Ladestroms). */
export const END_CURRENT_FRACTION = 0.1;

/** Spannung des Ladegeräts beim Überladen (ohne Begrenzung): Wasser wird zersetzt. Richtwert. */
export const GASSING_VOLTAGE: Partial<Record<BatteryId, number>> = { 'lead-acid': 2.6, nimh: 1.55 };

/** Ab dieser Zellspannung beginnt beim Bleiakku merkliches Gasen (Richtwert). */
export const LEAD_GASSING_START = 2.35;

/**
 * Spannung beim Laden ohne Strom-Anteil: Beim Bleiakku und beim NiMH-Akku
 * steigt die Ladespannung gegen Ende stark an (Überspannung der Gasentwicklung).
 * Vereinfachte Stützpunkte, **Richtwerte**; bei den Lithium-Zellen genügt die
 * Ruhespannung plus Innenwiderstand.
 */
export const CHARGE_OCV: Partial<Record<BatteryId, readonly (readonly [number, number])[]>> = {
  'lead-acid': [
    [0, 2.02],
    [0.5, 2.12],
    [0.75, 2.2],
    [0.9, 2.3],
    [1, 2.4],
  ],
  nimh: [
    [0, 1.25],
    [0.1, 1.34],
    [0.8, 1.42],
    [0.95, 1.47],
    [1, 1.5],
  ],
};

/**
 * Ladekurve des Zelltyps: konstanter Strom bis zur Ladeschlussspannung, dann
 * konstante Spannung, bis der Strom auf ein Zehntel gesunken ist (CC-CV).
 * Beim Überladen (nur Blei und NiMH) gibt es keine Spannungsgrenze: nur CC.
 */
export function chargeProfile(id: BatteryId, I: number, start: number, overcharge = false): ChargeStep[] {
  const b = battery(id);
  const over = overcharge && (id === 'lead-acid' || id === 'nimh');
  return chargeCurve({
    ocv: CHARGE_OCV[id] ?? b.ocv,
    capacity: b.capacity,
    current: I,
    resistance: b.internalResistance,
    maxVoltage: over ? Infinity : (b.chargeMax ?? b.nominal * 1.15),
    endCurrent: I * END_CURRENT_FRACTION,
    start,
    dt: Math.max(1 / 600, b.capacity / Math.max(I, 1e-9) / 400),
  });
}

/** Zustand beim Laden zur Zeit t (h). */
export interface ChargeState {
  t: number;
  soc: number;
  current: number;
  u: number;
  phase: 'cc' | 'cv' | 'full' | 'gas';
  /** Bisher zugeführte Ladung in Ah. */
  q: number;
  /** Bisher zugeführte Energie in Wh. */
  w: number;
  /** Beim Überladen entstandenes Gas in mol (H₂ und O₂). */
  h2: number;
  o2: number;
}

/**
 * Zustand zur Zeit t: entlang der vorab gerechneten Ladekurve. Danach ist der
 * Akku voll; beim Überladen (ohne Spannungsbegrenzung) fließt der Ladestrom
 * weiter und zersetzt Wasser: H₂ am Minuspol, O₂ am Pluspol.
 */
export function chargeAt(id: BatteryId, curve: readonly ChargeStep[], I: number, t: number, overcharge: boolean): ChargeState {
  const first = curve[0];
  if (!first) return { t, soc: 0, current: 0, u: 0, phase: 'full', q: 0, w: 0, h2: 0, o2: 0 };
  let q = 0;
  let w = 0;
  let prev = first;
  const end = curve[curve.length - 1]!.t;
  for (let i = 1; i < curve.length; i++) {
    const s = curve[i]!;
    // Am Ende der Kurve gilt der Akku als voll (Phase „full“, Strom 0)
    if (s.t >= t && t < end) {
      const f = (t - prev.t) / Math.max(1e-12, s.t - prev.t);
      const cur = prev.current + (s.current - prev.current) * f;
      const u = prev.u + (s.u - prev.u) * f;
      q += ((prev.current + cur) / 2) * (t - prev.t);
      w += ((prev.current * prev.u + cur * u) / 2) * (t - prev.t);
      const soc = prev.soc + (s.soc - prev.soc) * f;
      const phase = overcharge ? 'cc' : s.phase;
      return { t, soc, current: cur, u, phase, q, w, ...gasAt(id, soc, cur, 0, overcharge) };
    }
    q += ((prev.current + s.current) / 2) * (s.t - prev.t);
    w += ((prev.current * prev.u + s.current * s.u) / 2) * (s.t - prev.t);
    prev = s;
  }
  const last = curve[curve.length - 1]!;
  if (!overcharge) return { t, soc: last.soc, current: 0, u: last.u, phase: 'full', q, w, h2: 0, o2: 0 };
  // Überladen: Strom fließt weiter, die Energie geht in die Wasserzersetzung
  const over = Math.max(0, t - last.t);
  const ug = GASSING_VOLTAGE[id] ?? last.u;
  const gas = gasAt(id, 1, I, over, true);
  return { t, soc: 1, current: I, u: ug, phase: 'gas', q: q + I * over, w: w + ug * I * over, h2: gas.h2, o2: gas.o2 };
}

/** Entstandenes Gas: alles, was nach dem Vollladen an Ladung fließt (h Stunden), zersetzt Wasser. */
function gasAt(id: BatteryId, soc: number, I: number, hoursOver: number, overcharge: boolean): { h2: number; o2: number } {
  if (!overcharge || (id !== 'lead-acid' && id !== 'nimh') || soc < 1 || hoursOver <= 0) return { h2: 0, o2: 0 };
  const ne = (I * hoursOver * 3600) / FARADAY;
  return { h2: ne / 2, o2: ne / 4 };
}

/** Gasvolumen in L bei 25 °C und 1013 hPa (24,5 L/mol). */
export function gasVolume(mol: number): number {
  return mol * 24.5;
}

/** Ladedauer bis „voll“ in h (Ende der Kurve). */
export function chargeDuration(curve: readonly ChargeStep[]): number {
  return curve.length ? curve[curve.length - 1]!.t : 0;
}

/** Säuredichte und Ruhespannung des Bleiakkus im Ladezustand soc. */
export function leadAcidState(soc: number): { density: number; rest: number } {
  const density = leadAcidDensity(soc);
  return { density, rest: leadAcidRestVoltage(density) };
}

/* ------------------------------------------------------------------ */
/* Schaltung                                                           */
/* ------------------------------------------------------------------ */

/** Zellen eines Typs in Reihe (s) und parallel (p). */
export function pack(id: BatteryId, series: number, parallel: number): CellPack & { mass: number } {
  const b = battery(id);
  const p = cellPack({ voltage: b.nominal, capacity: b.capacity, resistance: b.internalResistance }, series, parallel);
  return { ...p, mass: (p.cells * b.mass) / 1000 };
}

/** Kurzschreibweise „3s2p“. */
export function packCode(series: number, parallel: number): string {
  return `${Math.max(1, Math.round(series))}s${Math.max(1, Math.round(parallel))}p`;
}

/* ------------------------------------------------------------------ */
/* Anwendungen                                                         */
/* ------------------------------------------------------------------ */

export type AppId = 'remote' | 'flashlight' | 'hearing' | 'phone' | 'starter' | 'ecar';

export interface Application {
  id: AppId;
  name: Localized;
  /** Bildschlüssel. */
  image: string;
  /** Benötigte Energie in Wh (Richtwert, gerundet). */
  energy: number;
  /** Strom bzw. Leistung: hoch (z. B. Anlasser) oder klein. */
  highPower: boolean;
  /** Wird oft geladen (viele Zyklen)? */
  rechargeable: boolean;
  /** Masse zählt stark (tragbar, Fahrzeug)? */
  light: boolean;
  /** Lange Lagerung ohne Benutzung (geringe Selbstentladung wichtig)? */
  longStorage: boolean;
  /** Geeignete Zelltypen (fachlich übliche Wahl). */
  good: readonly BatteryId[];
  why: Localized;
}

export const APPLICATIONS: readonly Application[] = [
  {
    id: 'remote',
    name: L('Fernbedienung', 'Remote control'),
    image: 'remote',
    energy: 7.5,
    highPower: false,
    rechargeable: false,
    light: false,
    longStorage: true,
    good: ['alkaline', 'zinc-carbon'],
    why: L(
      'Sehr kleiner Strom über Monate: Eine Alkali-Mangan-Zelle verliert kaum Ladung beim Lagern. Ein NiMH-Akku würde sich in der Zeit selbst entladen.',
      'Very small current over months: an alkaline cell hardly loses charge in storage. A NiMH cell would discharge itself in that time.',
    ),
  },
  {
    id: 'flashlight',
    name: L('Taschenlampe', 'Torch'),
    image: 'flashlight',
    energy: 7.5,
    highPower: false,
    rechargeable: true,
    light: false,
    longStorage: false,
    good: ['nimh', 'alkaline'],
    why: L(
      'Zwei Mignon-Zellen in Reihe. Wird sie oft benutzt, lohnt sich ein NiMH-Akku (1,2 V reichen den meisten Lampen); für die Notfall-Lampe im Schrank besser Alkali-Mangan.',
      'Two AA cells in series. If it is used often, NiMH cells pay off (1.2 V is enough for most torches); for an emergency torch in a cupboard alkaline is better.',
    ),
  },
  {
    id: 'hearing',
    name: L('Hörgerät', 'Hearing aid'),
    image: 'hearing',
    energy: 1,
    highPower: false,
    rechargeable: true,
    light: true,
    longStorage: false,
    good: ['li-ion'],
    why: L(
      'Winzig, leicht, täglich geladen: Lithium-Ionen hat die größte Energie je Volumen und Masse. (Früher: Zink-Luft-Knopfzellen, hier nicht dabei.)',
      'Tiny, light, charged every day: lithium-ion has the most energy per volume and mass. (Formerly zinc–air button cells, not included here.)',
    ),
  },
  {
    id: 'phone',
    name: L('Smartphone', 'Smartphone'),
    image: 'phone',
    energy: 15,
    highPower: false,
    rechargeable: true,
    light: true,
    longStorage: false,
    good: ['li-ion'],
    why: L(
      'Rund 15 Wh, täglich geladen, möglichst leicht und flach: Nur Lithium-Ionen hat genug Energie je Kilogramm und je Liter und hält über 500 Ladezyklen.',
      'About 15 Wh, charged daily, as light and flat as possible: only lithium-ion has enough energy per kilogram and per litre and lasts over 500 cycles.',
    ),
  },
  {
    id: 'starter',
    name: L('Auto-Starterbatterie', 'Car starter battery'),
    image: 'lead',
    energy: 720,
    highPower: true,
    rechargeable: true,
    light: false,
    longStorage: false,
    good: ['lead-acid', 'lfp'],
    why: L(
      'Der Anlasser braucht kurz mehrere hundert Ampere; die Masse ist im Auto zweitrangig. Der Bleiakku ist robust, billig und fast vollständig recycelbar.',
      'The starter motor briefly needs several hundred amperes; mass hardly matters in a car. The lead–acid battery is robust, cheap and almost fully recyclable.',
    ),
  },
  {
    id: 'ecar',
    name: L('Elektroauto', 'Electric car'),
    image: 'ecar',
    energy: 60000,
    highPower: true,
    rechargeable: true,
    light: true,
    longStorage: false,
    good: ['li-ion', 'lfp'],
    why: L(
      'Rund 60 kWh: Mit Bleiakkus wären das fast zwei Tonnen. Lithium-Ionen (NMC) oder Lithium-Eisenphosphat (langlebiger, ohne Cobalt) bringen die Masse auf etwa 300–500 kg.',
      'About 60 kWh: with lead–acid this would be almost two tonnes. Lithium-ion (NMC) or lithium iron phosphate (longer life, no cobalt) bring the mass down to about 300–500 kg.',
    ),
  },
];

export function application(id: string): Application {
  return APPLICATIONS.find((a) => a.id === id) ?? APPLICATIONS[3]!;
}

/** Bewertung eines Zelltyps für eine Anwendung: Gründe dafür und dagegen. */
export interface Suitability {
  good: boolean;
  pros: Localized[];
  cons: Localized[];
  /** Masse der Zellen für die benötigte Energie in kg (mittlere Energiedichte). */
  mass: number;
}

export function suitability(id: BatteryId, app: Application): Suitability {
  const b = battery(id);
  const pros: Localized[] = [];
  const cons: Localized[] = [];
  const whkg = (b.whPerKg[0] + b.whPerKg[1]) / 2;
  const mass = app.energy / whkg;
  if (app.rechargeable && !b.rechargeable) cons.push(L('nicht wiederaufladbar – wird oft gebraucht', 'not rechargeable – used often'));
  if (app.rechargeable && b.rechargeable) pros.push(L(`wiederaufladbar (etwa ${b.cycles} Zyklen)`, `rechargeable (about ${b.cycles} cycles)`));
  if (app.longStorage && b.selfDischarge >= 5) cons.push(L(`entlädt sich selbst (etwa ${b.selfDischarge} % im Monat)`, `self-discharges (about ${b.selfDischarge} % per month)`));
  if (app.longStorage && b.selfDischarge < 1) pros.push(L('kaum Selbstentladung', 'hardly any self-discharge'));
  if (app.light && whkg < 90) cons.push(L(`schwer: ${num1(mass).replace('.', ',')} kg für ${energyLabel(app.energy)}`, `heavy: ${num1(mass)} kg for ${energyLabel(app.energy)}`));
  if (app.light && whkg >= 150) pros.push(L('hohe Energiedichte, leicht', 'high energy density, light'));
  if (app.highPower && b.internalResistance > 0.1) cons.push(L('großer Innenwiderstand: hoher Strom unmöglich', 'large internal resistance: no high current'));
  if (app.highPower && id === 'lead-acid') pros.push(L('liefert kurz sehr hohe Ströme, billig, recycelbar', 'delivers very high currents briefly, cheap, recyclable'));
  if (!app.rechargeable && b.rechargeable && b.selfDischarge >= 5) cons.push(L('Akku lohnt kaum bei seltenem Gebrauch', 'a rechargeable is hardly worth it for rare use'));
  return { good: app.good.includes(id), pros, cons, mass };
}

function num1(v: number): string {
  return v >= 100 ? String(Math.round(v)) : v >= 1 ? v.toFixed(1) : v.toFixed(3);
}

function energyLabel(wh: number): string {
  return wh >= 1000 ? `${Math.round(wh / 1000)} kWh` : `${wh} Wh`;
}

/* ------------------------------------------------------------------ */
/* Kapazität aus den Faraday-Gesetzen                                  */
/* ------------------------------------------------------------------ */

export type MaterialId = 'zn' | 'pb' | 'pbo2' | 'mno2' | 'li' | 'lic6' | 'licoo2' | 'nioh' | 'fepo4';

export interface ElectrodeMaterial {
  id: MaterialId;
  formula: string;
  /** Anzeige mit Tiefstellung. */
  label: string;
  /** Elektronen je Formeleinheit. */
  z: number;
  name: Localized;
  /** In welchen Zellen (Zelltyp-IDs). */
  cells: readonly BatteryId[];
  /** Teilreaktion zur Anzeige. */
  half: string;
}

export const MATERIALS: readonly ElectrodeMaterial[] = [
  { id: 'zn', formula: 'Zn', label: 'Zn', z: 2, name: L('Zink', 'Zinc'), cells: ['zinc-carbon', 'alkaline'], half: 'Zn → Zn²⁺ + 2 e⁻' },
  { id: 'pb', formula: 'Pb', label: 'Pb', z: 2, name: L('Blei', 'Lead'), cells: ['lead-acid'], half: 'Pb + SO₄²⁻ → PbSO₄ + 2 e⁻' },
  { id: 'pbo2', formula: 'PbO2', label: 'PbO₂', z: 2, name: L('Bleidioxid', 'Lead dioxide'), cells: ['lead-acid'], half: 'PbO₂ + SO₄²⁻ + 4 H⁺ + 2 e⁻ → PbSO₄ + 2 H₂O' },
  { id: 'mno2', formula: 'MnO2', label: 'MnO₂', z: 1, name: L('Braunstein', 'Manganese dioxide'), cells: ['zinc-carbon', 'alkaline'], half: 'MnO₂ + H₂O + e⁻ → MnO(OH) + OH⁻' },
  { id: 'li', formula: 'Li', label: 'Li', z: 1, name: L('Lithium (Metall)', 'Lithium (metal)'), cells: [], half: 'Li → Li⁺ + e⁻' },
  { id: 'lic6', formula: 'LiC6', label: 'LiC₆', z: 1, name: L('Lithium im Grafit', 'Lithium in graphite'), cells: ['li-ion', 'lfp'], half: 'LiC₆ → C₆ + Li⁺ + e⁻' },
  { id: 'licoo2', formula: 'LiCoO2', label: 'LiCoO₂', z: 1, name: L('Lithium-Cobalt-Oxid', 'Lithium cobalt oxide'), cells: ['li-ion'], half: 'LiCoO₂ → CoO₂ + Li⁺ + e⁻' },
  { id: 'nioh', formula: 'NiO(OH)', label: 'NiO(OH)', z: 1, name: L('Nickeloxidhydroxid', 'Nickel oxide hydroxide'), cells: ['nimh'], half: 'NiO(OH) + H₂O + e⁻ → Ni(OH)₂ + OH⁻' },
  { id: 'fepo4', formula: 'LiFePO4', label: 'LiFePO₄', z: 1, name: L('Lithium-Eisenphosphat', 'Lithium iron phosphate'), cells: ['lfp'], half: 'LiFePO₄ → FePO₄ + Li⁺ + e⁻' },
];

export function material(id: string): ElectrodeMaterial {
  return MATERIALS.find((m) => m.id === id) ?? MATERIALS[0]!;
}

export function materialMolarMass(m: ElectrodeMaterial): number {
  return molarMass(parseFormula(m.formula));
}

/** Rechenweg für ein Elektrodenmaterial der Masse mass (g). */
export interface CapacityCalc {
  M: number;
  n: number;
  ne: number;
  /** Ladung in C. */
  Q: number;
  /** Ladung in Ah. */
  ah: number;
  /** Spezifische Kapazität in mAh/g. */
  specific: number;
  /** Masse für 1 Ah in g. */
  perAh: number;
}

export function capacityCalc(m: ElectrodeMaterial, mass: number): CapacityCalc {
  const M = materialMolarMass(m);
  const n = mass / M;
  const ne = n * m.z;
  const Q = ne * FARADAY;
  return { M, n, ne, Q, ah: chargeAh(n, m.z), specific: specificCapacity(M, m.z), perAh: massForCapacity(1, M, m.z) };
}

/**
 * Theoretische Werte einer ganzen Zelle aus der Gesamtreaktion: Masse aller
 * Edukte je Formelumsatz (ohne Elektronen), Ladung z·F, Spannung = Nennspannung.
 * Für NiMH (Platzhalter „M“) nicht berechenbar.
 */
export function cellTheory(id: BatteryId): { z: number; mass: number; ahPerKg: number; whPerKg: number; voltage: number } | null {
  const b = battery(id);
  if (!b.overall || !b.minus) return null;
  const eq = parseEquation(b.overall);
  const minus = parseEquation(b.minus);
  const z = minus.products.find((x) => x.formula.electron)?.coefficient ?? 0;
  if (!z) return null;
  let mass = 0;
  for (const r of eq.reactants) if (!r.formula.electron) mass += r.coefficient * molarMass(r.formula);
  const voltage = id === 'lead-acid' ? 2.05 : b.nominal;
  const ahPerKg = (chargeAh(1, z) / mass) * 1000;
  return { z, mass, ahPerKg, whPerKg: energyWh(voltage, ahPerKg), voltage };
}

/** Reale Energiedichte (Mitte des Bereichs) geteilt durch die theoretische: Ausnutzung. */
export function utilisation(id: BatteryId): number | null {
  const th = cellTheory(id);
  if (!th) return null;
  const b = battery(id);
  return (b.whPerKg[0] + b.whPerKg[1]) / 2 / th.whPerKg;
}

/** Stoffmenge Elektronen bei Q Ah. */
export function electronsFromAh(ah: number): number {
  return (ah * 3600) / FARADAY;
}

/* ------------------------------------------------------------------ */
/* Teilchen für die Animation                                          */
/* ------------------------------------------------------------------ */

/**
 * Anteil der umgesetzten aktiven Masse für die Zeichnung (0 = geladen,
 * 1 = entladen). Primärzellen: nie ganz, weil Material übrig bleibt.
 */
export function convertedFraction(id: BatteryId, soc: number): number {
  const s = Math.max(0, Math.min(1, soc));
  return battery(id).rechargeable ? 1 - s : 0.85 * (1 - s);
}

/** Pseudozufall (für feste Teilchenlagen). */
export function hash(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/* ------------------------------------------------------------------ */
/* Stofffarben (fest, wie in „Aggregatzustände“: echte Farben der Stoffe) */
/* ------------------------------------------------------------------ */

/** Farben der Elektrodenstoffe im Schnittbild (geladen → entladen wird gemischt). */
export const SUBSTANCE_COLORS = {
  zinc: '#9aa3ad',
  zincOxide: '#e8eaec',
  zincIon: '#c9d3dc',
  mno2: '#2d2b2a',
  mnooh: '#6e4d33',
  carbon: '#3a3a3c',
  brass: '#c8a24a',
  steel: '#b5bcc4',
  lead: '#7c838d',
  pbo2: '#5b3a28',
  pbso4: '#f1f1ee',
  copper: '#c57a3c',
  aluminium: '#d4d8dd',
  graphite: '#47484c',
  lic6: '#c9a640',
  coo2: '#2f3a4a',
  licoo2: '#45618a',
  fepo4: '#9aa57a',
  lifepo4: '#5f7f4c',
  nioh: '#2b332b',
  niOH2: '#7fae6a',
  mh: '#6f757e',
  metal: '#a9aeb5',
  separator: '#ece3cb',
  plastic: '#3c4350',
  gel: '#e6e2d6',
  paste: '#cfc8b8',
} as const;

/** Stoff am Minus- und Pluspol: geladen und entladen (Farben aus `SUBSTANCE_COLORS`). */
export const ELECTRODE_STUFF: Record<BatteryId, { minus: [string, string]; plus: [string, string]; minusLabel: [string, string]; plusLabel: [string, string] }> = {
  'zinc-carbon': { minus: [SUBSTANCE_COLORS.zinc, SUBSTANCE_COLORS.zincIon], plus: [SUBSTANCE_COLORS.mno2, SUBSTANCE_COLORS.mnooh], minusLabel: ['Zn', 'Zn²⁺'], plusLabel: ['MnO₂', 'MnO(OH)'] },
  alkaline: { minus: [SUBSTANCE_COLORS.zinc, SUBSTANCE_COLORS.zincOxide], plus: [SUBSTANCE_COLORS.mno2, SUBSTANCE_COLORS.mnooh], minusLabel: ['Zn', 'ZnO'], plusLabel: ['MnO₂', 'MnO(OH)'] },
  'lead-acid': { minus: [SUBSTANCE_COLORS.lead, SUBSTANCE_COLORS.pbso4], plus: [SUBSTANCE_COLORS.pbo2, SUBSTANCE_COLORS.pbso4], minusLabel: ['Pb', 'PbSO₄'], plusLabel: ['PbO₂', 'PbSO₄'] },
  nimh: { minus: [SUBSTANCE_COLORS.mh, SUBSTANCE_COLORS.metal], plus: [SUBSTANCE_COLORS.nioh, SUBSTANCE_COLORS.niOH2], minusLabel: ['MH', 'M'], plusLabel: ['NiO(OH)', 'Ni(OH)₂'] },
  'li-ion': { minus: [SUBSTANCE_COLORS.lic6, SUBSTANCE_COLORS.graphite], plus: [SUBSTANCE_COLORS.coo2, SUBSTANCE_COLORS.licoo2], minusLabel: ['LiC₆', 'C₆'], plusLabel: ['CoO₂', 'LiCoO₂'] },
  lfp: { minus: [SUBSTANCE_COLORS.lic6, SUBSTANCE_COLORS.graphite], plus: [SUBSTANCE_COLORS.fepo4, SUBSTANCE_COLORS.lifepo4], minusLabel: ['LiC₆', 'C₆'], plusLabel: ['FePO₄', 'LiFePO₄'] },
};
