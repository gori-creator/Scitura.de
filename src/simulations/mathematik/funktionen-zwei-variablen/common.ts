/** Gemeinsames aller Ansichten: Bausteine aus dem Tafel-Kern und Eigenes dieser Simulation. */
import type { Rect } from '../../../sim-core';
import type { View as BoardView } from '../../../sim-core/math-board';
export * from '../../../sim-core/math-board';

/** Einheiten und Wörter, die im Fließtext an der Zahl davor kleben. */
export const UNITS = 'm|km|cm|%|Schritte|steps';

export interface View extends BoardView {
  /** Fläche zum Antippen mit Ort: liefert die Parameter, die dabei gesetzt werden. */
  pick: (r: Rect, set: (px: number, py: number) => Record<string, unknown>) => void;
}
