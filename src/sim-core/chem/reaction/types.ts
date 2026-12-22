/** Reaktionsdaten in Bindungslängen (y nach unten), Winkeln in Grad und Sekunden.
 * IDs gehören zum Atom und bleiben über alle Schritte und Ansichten gleich. */
import type { P2 } from '../../motion';
import type { MoleculeStyle } from '../draw/molecule-draw';

export type ReactionView = MoleculeStyle | 'density';
export type Interval = readonly [number, number];
export type Caption = { de: string; en: string };
export interface Position extends P2 {
  z?: number;
}

export interface ReactionAtom {
  el: string;
  /** Richtungen der freien Paare, das letzte wird zuerst abgegeben. */
  directions?: number[];
  badgeAngle?: number;
}
export interface Pose extends Position {
  charge?: number;
  pairs?: number;
  directions?: number[];
  radical?: number;
  delta?: -1 | 1;
  /** Eigene Projektion der Skelettformel. */
  skeletal?: P2;
  /** Entzerrtes Schrägbild, z bestimmt die Parallaxe beim Drehen. */
  diagram?: Position;
}
export interface ReactionBond {
  a: string;
  b: string;
  order: number;
}

export interface Keyframe {
  at: number;
  atoms: Record<string, Pose>;
  bonds: ReactionBond[];
  /** Nur die Stützstellen des Profils brauchen eine Höhe. */
  energy?: number;
  /** Übergangszustand in Klammern: Gesamtladung und die beteiligten Atome (ohne Zuschauer). */
  transition?: { charge: string; ids: string[] };
  /** Flüge aus dem vorigen Bild, ein Weg für die ganze Gruppe. */
  flights?: { ids: string[]; window: Interval; bend: number }[];
  /** Zeitfenster des Umbaus, darf über einen Übergangszustand hinausreichen. */
  rearrange?: Interval;
}

/** Atom-ID für ein freies Paar oder Einzelelektron, zwei IDs für eine Bindung. */
export type Site = string | readonly [string, string];
export interface Transfer {
  from: Site;
  to: Site;
  kind: 'pair' | 'single';
  bend: number;
  /** Elektronenflug und zugehöriger Umbau der Bindungen. */
  window: Interval;
  change: Interval;
}
export interface ReactionSpec {
  atoms: Record<string, ReactionAtom>;
  frames: Keyframe[];
  arrows: Transfer[];
  steps: number[];
  captions: { at: number; text: Caption; focus?: string[] }[];
}
