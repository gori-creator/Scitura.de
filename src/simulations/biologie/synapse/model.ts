/**
 * Chemische Synapse: Reihenfolge der Schritte, Wirkorte von Stoffen und die Verrechnung
 * von EPSP und IPSP (Modell: sofortiger Anstieg, exponentielles Abklingen, lineare Addition).
 */

export type StepId = 'ankunft' | 'calcium' | 'vesikel' | 'diffusion' | 'bindung' | 'einstrom' | 'abbau';
/** Schritte der Übertragung in der richtigen Reihenfolge */
export const STEPS: readonly StepId[] = ['ankunft', 'calcium', 'vesikel', 'diffusion', 'bindung', 'einstrom', 'abbau'];

/* ---------- Stoffe ---------- */

export type DrugId = 'ohne' | 'botox' | 'curare' | 'e605' | 'atropin' | 'nikotin';
export const DRUGS: readonly DrugId[] = ['ohne', 'botox', 'curare', 'e605', 'atropin', 'nikotin'];
export type Organ = 'muskel' | 'auge' | 'nerv';

export interface Drug {
  /** Schritt, an dem der Stoff angreift */
  site: StepId | null;
  /** Vesikel geben den Botenstoff ab */
  release: boolean;
  /** Rezeptoren sind von einem Stoff besetzt, der sie nicht öffnet */
  blocked: boolean;
  /** Der Stoff öffnet den Rezeptor selbst */
  agonist: boolean;
  /** Das Enzym spaltet Acetylcholin */
  enzyme: boolean;
  organ: Organ;
}
export const DRUG: Record<DrugId, Drug> = {
  ohne: { site: null, release: true, blocked: false, agonist: false, enzyme: true, organ: 'muskel' },
  botox: { site: 'vesikel', release: false, blocked: false, agonist: false, enzyme: true, organ: 'muskel' },
  curare: { site: 'bindung', release: true, blocked: true, agonist: false, enzyme: true, organ: 'muskel' },
  e605: { site: 'abbau', release: true, blocked: false, agonist: false, enzyme: false, organ: 'muskel' },
  atropin: { site: 'bindung', release: true, blocked: true, agonist: false, enzyme: true, organ: 'auge' },
  nikotin: { site: 'bindung', release: true, blocked: false, agonist: true, enzyme: true, organ: 'nerv' },
};

const ramp = (x: number, a: number, b: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export { ramp };

/** Öffnung eines Rezeptors, 0…1, zum Zeitpunkt `pos` (0…7: Schritt und Fortschritt darin) */
export function receptorOpen(pos: number, drug: DrugId = 'ohne', j = 0): number {
  const d = DRUG[drug];
  if (d.blocked || !d.release) return 0;
  if (d.agonist || !d.enzyme) return 1;
  return ramp(pos, 4.3, 4.75) * (1 - ramp(pos, 6.05 + 0.08 * j, 6.35 + 0.08 * j));
}

/** Verkürzung des Muskels, 0…1 */
export function contraction(pos: number, drug: DrugId = 'ohne'): number {
  const d = DRUG[drug];
  if (d.blocked || !d.release) return 0;
  if (!d.enzyme) return 1;
  return ramp(pos, 5.2, 5.7) * (1 - ramp(pos, 6.4, 6.95));
}

/* ---------- Verrechnung ---------- */

export const PSP = { rest: -70, threshold: -55, epsp: 6, ipsp: -5, tau: 10 } as const;
export const E_MAX = 6;
export const I_MAX = 4;
/** Zeitpunkt des ersten Reizes und Ende der Kurve in ms */
export const T0 = 5;
export const T_END = 50;

/** Spannung `t` ms nach einem einzelnen Signal, als Änderung in mV */
export const psp = (t: number, amp: number): number => (t < 0 ? 0 : amp * Math.exp(-t / PSP.tau));

export interface Sum {
  /** Spannung zum Zeitpunkt t, ohne das Aktionspotenzial selbst */
  V: (t: number) => number;
  /** höchste Spannung am Axonhügel */
  peak: number;
  /** Zeitpunkt des Aktionspotenzials oder null */
  spike: number | null;
}

/**
 * `e` erregende Signale: bei dt = 0 gleichzeitig von verschiedenen Synapsen (räumlich),
 * sonst nacheinander von einer Synapse (zeitlich). `i` hemmende Signale kommen mit dem letzten.
 */
export function sum(e: number, i: number, dt: number): Sum {
  const at = new Map<number, number>();
  for (let k = 0; k < e; k++) at.set(T0 + k * dt, (at.get(T0 + k * dt) ?? 0) + PSP.epsp);
  const last = T0 + Math.max(0, e - 1) * dt;
  if (i > 0) at.set(last, (at.get(last) ?? 0) + i * PSP.ipsp);
  const events = [...at].sort((a, b) => a[0] - b[0]);
  // Zustand nach jedem Ereignis; ein Aktionspotenzial setzt die Spannung zurück
  const states: { t: number; u: number }[] = [];
  let u = 0;
  let t = 0;
  let peak = 0;
  let spike: number | null = null;
  for (const [te, a] of events) {
    u = u * Math.exp(-(te - t) / PSP.tau) + a;
    t = te;
    if (Math.abs(u) > Math.abs(peak) || (u > 0 && peak < 0)) peak = u;
    if (u >= PSP.threshold - PSP.rest - 1e-9) {
      spike ??= te;
      u = 0;
    }
    states.push({ t: te, u });
  }
  const V = (x: number): number => {
    let s: { t: number; u: number } | null = null;
    for (const q of states) if (q.t <= x) s = q;
    return PSP.rest + (s ? s.u * Math.exp(-(x - s.t) / PSP.tau) : 0);
  };
  return { V, peak: PSP.rest + peak, spike };
}

/* ---------- Reihenfolge legen ---------- */

/** gemischte Karten; nie schon in der richtigen Reihenfolge */
export function shuffled(rand: () => number): StepId[] {
  const a = [...STEPS];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  if (a.every((x, i) => x === STEPS[i])) a.reverse();
  return a;
}
