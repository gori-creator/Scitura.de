/** Gemeinsames aller Ansichten: Bausteine aus dem Tafel-Kern und Eigenes dieser Simulation. */
import type { Rect } from '../../../sim-core';
import { L, panel, text, wrap, type View } from '../../../sim-core/math-board';
export * from '../../../sim-core/math-board';

/** Einheiten und Wörter, die im Fließtext an der Zahl davor kleben. */
export const UNITS = 's|m|h|km|MJ|kg|dm|L|mg|km/s';

/**
 * Ersatz für Tabelle und Wertekurve in Aufgabenlinks: Beides würde den
 * gesuchten Wert verraten.
 */
export function veilCard(v: View, r: Rect): void {
  const h = Math.min(r.h, 110);
  const box: Rect = { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h };
  panel(v, box, 0.04);
  text(v, '?', box.x + box.w / 2, box.y + 30, { size: 24, weight: 700, align: 'center', color: v.th.series[0]! });
  const s = v.say('Werte und Grenzwert sind ausgeblendet, damit du selbst rechnen kannst.', 'Values and limit are hidden so that you can do the calculation yourself.');
  wrap(v, s, box.w - 24, 13).forEach((ln, i) => text(v, ln, box.x + box.w / 2, box.y + 56 + i * 18, { size: 13, align: 'center', color: v.th.muted }));
}
