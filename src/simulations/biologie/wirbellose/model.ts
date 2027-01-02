/**
 * Rechnungen „Wirbellose Tiere“: Gruppen, Beine, Kriechen des Regenwurms,
 * Durchmischung im Wurmglas, Wahlversuch mit Kellerasseln.
 */
import { seededRandom } from '../../../sim-core';

export const ANIMALS = ['weinbergschnecke', 'kreuzspinne', 'regenwurm', 'flusskrebs', 'qualle', 'miesmuschel', 'seestern', 'hundertfuesser', 'kellerassel', 'kalmar', 'koralle', 'seeigel'] as const;
export type Animal = (typeof ANIMALS)[number];
/** w Weichtiere, r Ringelwürmer, s Spinnentiere, k Krebstiere, t Tausendfüßer, e Stachelhäuter, n Nesseltiere */
export const GROUPS = ['n', 'r', 'w', 's', 'k', 't', 'e'] as const;
export type Group = (typeof GROUPS)[number];
export const GROUP_OF: Record<Animal, Group> = {
  weinbergschnecke: 'w', miesmuschel: 'w', kalmar: 'w', regenwurm: 'r', kreuzspinne: 's', flusskrebs: 'k',
  kellerassel: 'k', hundertfuesser: 't', seestern: 'e', seeigel: 'e', qualle: 'n', koralle: 'n',
};

/* ---------- Beine ---------- */
export const LEGGED = ['honigbiene', 'kreuzspinne', 'flusskrebs', 'kellerassel', 'hundertfuesser'] as const;
export type Legged = (typeof LEGGED)[number];
/** Paare von Laufbeinen und Zahl der Fühlerpaare */
export const LEGS: Record<Legged, { pairs: number; antennae: number }> = {
  honigbiene: { pairs: 3, antennae: 1 },
  kreuzspinne: { pairs: 4, antennae: 0 },
  // Scherenpaar mitgezählt: Zehnfußkrebse
  flusskrebs: { pairs: 5, antennae: 2 },
  kellerassel: { pairs: 7, antennae: 1 },
  // Steinläufer
  hundertfuesser: { pairs: 15, antennae: 1 },
};
export const legCount = (k: Legged): number => LEGS[k].pairs * 2;

/* ---------- Blick ins Innere ---------- */
export const INSIDE = ['regenwurm', 'weinbergschnecke', 'kreuzspinne', 'flusskrebs'] as const;
export type Inside = (typeof INSIDE)[number];
export const ORGANS = ['halt', 'atmung', 'kreislauf', 'nerven'] as const;
export type Organ = (typeof ORGANS)[number];

/* ---------- Kriechen ---------- */
export const SEGMENTS = 26;
/** Ringe je Welle */
export const WAVE = SEGMENTS / 1.5;
export const LONG = 1.45;
export const SHORT = 0.7;
/** Streckung eines Körperrings: 1 = lang und dünn (Ringmuskeln), 0 = kurz und dick (Längsmuskeln); die Welle läuft vom Kopf nach hinten */
export const stretch = (i: number, phase: number): number => 0.5 + 0.5 * Math.cos(2 * Math.PI * (i / WAVE - phase));
export const segLength = (s: number): number => SHORT + (LONG - SHORT) * s;
/** Dicke bei gleichem Rauminhalt: Länge · Dicke² bleibt gleich */
export const segWidth = (s: number): number => 1 / Math.sqrt(segLength(s));
/** Vortrieb je Welle in Ringlängen */
export const STEP = ((LONG - SHORT) / 2) * WAVE;
/** Ort der Vorderkante von Ring i (Kopf = 0), wenn die ganz dicken Ringe stillstehen: Ableitung nach `phase` ist 0 bei `stretch` = 0, sonst positiv */
export const segX = (i: number, phase: number): number =>
  STEP * phase - ((LONG + SHORT) / 2) * i - (((LONG - SHORT) * WAVE) / (4 * Math.PI)) * Math.sin(2 * Math.PI * (i / WAVE - phase));

/* ---------- Wurmglas ---------- */
export const WEEKS = 12;
export const WORMS_MAX = 10;
/** Modell: Anteil der durchmischten Erde und des noch vorhandenen Laubs */
export const mixed = (worms: number, weeks: number): number => 1 - Math.exp(-0.028 * worms * weeks);
export const leaves = (worms: number, weeks: number): number => Math.exp(-(0.01 + 0.02 * worms) * weeks);

/* ---------- Wahlversuch ---------- */
export const TRIALS = ['feucht', 'licht', 'gleich'] as const;
export type Trial = (typeof TRIALS)[number];
export const LICE = 20;
export const MINUTES = 15;
/** Wechsel je Minute von links nach rechts und zurück; links ist es feucht bzw. dunkel (Modell) */
export const RATES: Record<Trial, { leave: number; come: number }> = {
  feucht: { leave: 0.06, come: 0.34 },
  licht: { leave: 0.08, come: 0.27 },
  gleich: { leave: 0.25, come: 0.25 },
};
export interface Louse {
  left: boolean;
  /** Ort in der Hälfte, 0 … 1 */
  x: number;
  y: number;
  /** Richtung (rad) */
  a: number;
}
/** Stand nach jeder Minute 0 … 15, hängt nur vom Versuch und der Nummer ab */
export function run(trial: Trial, seed: number): Louse[][] {
  const r = seededRandom(seed * 7411 + TRIALS.indexOf(trial) * 101 + 7);
  const q = RATES[trial];
  let now: Louse[] = Array.from({ length: LICE }, (_, i) => ({ left: i % 2 === 0, x: r(), y: (i + 0.5) / LICE, a: r() * 6.28 }));
  const out = [now];
  for (let m = 1; m <= MINUTES; m++) {
    now = now.map((l) => {
      const go = r() < (l.left ? q.leave : q.come);
      const calm = (go ? !l.left : l.left) && trial !== 'gleich';
      const d = calm ? 0.12 : 0.5;
      const clamp = (z: number) => Math.min(1, Math.max(0, z));
      return { left: go ? !l.left : l.left, x: go ? r() : clamp(l.x + (r() - 0.5) * d), y: clamp(l.y + (r() - 0.5) * d), a: l.a + (r() - 0.5) * (calm ? 0.8 : 3) };
    });
    out.push(now);
  }
  return out;
}
export const countLeft = (l: readonly Louse[]): number => l.filter((z) => z.left).length;
