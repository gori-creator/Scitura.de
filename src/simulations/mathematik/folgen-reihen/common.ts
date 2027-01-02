/** Gemeinsames aller Ansichten: Bausteine aus dem Tafel-Kern und Eigenes dieser Simulation. */
import type { View } from '../../../sim-core/math-board';
export * from '../../../sim-core/math-board';

/** Einheiten und Wörter, die im Fließtext an der Zahl davor kleben. */
export const UNITS = 's|m|h|km|kg|cm|€|%|Jahre|Jahr|years|year';

/** Geld: immer zwei Nachkommastellen und das Eurozeichen. */
export const euro = (v: Pick<View, 'fmt'>, x: number): string => `${v.fmt.fixed(x, 2)} €`;
