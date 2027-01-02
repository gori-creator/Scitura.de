/** Gemeinsames aller Ansichten: Bausteine aus dem Tafel-Kern und Eigenes dieser Simulation. */
import type { View as BoardView } from '../../../sim-core/math-board';
import type { Stage3D } from './render';
export * from '../../../sim-core/math-board';

/** Einheiten und Wörter, die im Fließtext an der Zahl davor kleben. */
export const UNITS = 'cm|cm²|cm³|°|%|Flächen|Kanten|Ecken|faces|edges|vertices';

export interface View extends BoardView {
  /** Drehbare 3D-Ansicht */
  three: Stage3D;
  /** Aktueller Drehwinkel der 3D-Ansicht in Grad */
  turn: () => number;
}
