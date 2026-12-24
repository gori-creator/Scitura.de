/**
 * Energiediagramm entlang der Reaktionskoordinate (Kurve aus dem Kern,
 * `profileEnergy`) mit Pfeilen für E_A und Δ_rH, wahlweise einer Kugel, die
 * zeigt, wie weit die Energie eines Stoßes reicht, und einer waagerechten
 * Linie für die zugeführte Energie.
 */
import { drawArrowHead, withAlpha, type Rect } from '../../../sim-core';
import { profileEnergy, type EnergyStage } from '../../../sim-core/chem';
import { label, measure, type View } from './common';
import { collisionProfile } from './model';

export interface ProfileView {
  ea: number;
  dH: number;
  /** Kugel auf der Kurve: Position s (0…1) */
  ball?: number;
  /** Farbe der Kugel */
  ballColor?: string;
  /** waagerechte Linie: Energie (kJ/mol) über den Edukten */
  level?: { e: number; text: string; color: string };
  /** Zahlen an den Pfeilen */
  numbers: boolean;
  /** Pfeil für die Rückreaktion */
  reverse?: boolean;
}

/** Zeichnet das Diagramm; gibt die Umrechnung Energie → y zurück. */
export function drawProfile(v: View, r: Rect, s: ProfileView): (e: number) => number {
  const g = v.g;
  const stages: EnergyStage[] = collisionProfile(s.ea, s.dH);
  const eMin = Math.min(0, s.dH, s.level ? s.level.e : 0);
  const eMax = Math.max(s.ea, s.level ? s.level.e : 0) * 1.08 + 4;
  const left = r.x + 26;
  const right = r.x + r.w - 92;
  const top = r.y + 8;
  const bottom = r.y + r.h - 22;
  const Y = (e: number) => bottom - 24 - ((e - eMin) / (eMax - eMin)) * (bottom - 24 - top);
  const X = (t: number) => left + 8 + t * (right - left - 8);
  // Achsen
  g.save();
  g.strokeStyle = v.th.axis;
  g.fillStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(left, bottom);
  g.lineTo(left, top);
  g.moveTo(left, bottom);
  g.lineTo(right + 4, bottom);
  g.stroke();
  drawArrowHead(g, left, top - 2, -Math.PI / 2, 7, v.th.axis);
  drawArrowHead(g, right + 10, bottom, 0, 7, v.th.axis);
  g.restore();
  label(v, v.tr('axisEnergy'), left - 7, top + 4, { size: 11, color: v.th.muted, align: 'right' });
  label(v, v.tr('axisCoord'), right + 6, bottom + 12, { size: 11, color: v.th.muted, align: 'right' });
  // Kurve
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.6;
  g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const y = Y(profileEnergy(stages, t));
    if (i === 0) g.moveTo(X(t), y);
    else g.lineTo(X(t), y);
  }
  g.stroke();
  g.restore();
  // Zugeführte Energie
  if (s.level) {
    g.save();
    g.strokeStyle = s.level.color;
    g.setLineDash([6, 5]);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(X(0), Y(s.level.e));
    g.lineTo(X(0.62), Y(s.level.e));
    g.stroke();
    g.restore();
    label(v, s.level.text, X(0) + 12, Y(s.level.e) - 9, { size: 11, color: s.level.color, weight: 600 });
  }
  // Pfeil E_A (vom Edukt-Niveau senkrecht unter den Gipfel); die Beschriftung
  // steht unter der Grundlinie – dort läuft keine Kurve
  const xa = X(0.5);
  arrow(v, xa, Y(0), xa, Y(s.ea), v.th.series[3]!);
  const eaText = s.numbers ? `E_A = ${v.fmt.num(s.ea, 0)} kJ/mol` : 'E_A';
  const eaW = measure(v, eaText, 11.5, 650);
  const eduRight = Math.max(left + 3 + measure(v, v.tr('reactants'), 11), X(0.07) + measure(v, v.tr('reactants'), 11) / 2);
  const eaX = Math.max(eduRight + 6 + eaW / 2, Math.min(xa, s.reverse ? X(0.64) - 6 - eaW / 2 : xa));
  label(v, eaText, eaX, Y(0) + 13, { size: 11.5, color: v.th.series[3], weight: 650, align: 'center', halo: true });
  // Pfeil Δ_rH (rechts neben der Kurve)
  const xh = right + 14;
  guide(v, X(0.15), Y(0), xh + 6);
  guide(v, X(0.9), Y(s.dH), xh + 6);
  if (Math.abs(s.dH) > 1e-6) arrow(v, xh, Y(0), xh, Y(s.dH), v.th.series[0]!);
  label(v, 'Δ_rH', xh + 8, (Y(0) + Y(s.dH)) / 2 - (s.numbers ? 7 : 0), { size: 12, color: v.th.series[0], weight: 650 });
  if (s.numbers) label(v, `${s.dH > 0 ? '+' : s.dH < 0 ? '−' : ''}${v.fmt.num(Math.abs(s.dH), 0)} kJ/mol`, xh + 8, (Y(0) + Y(s.dH)) / 2 + 8, { size: 11, color: v.th.series[0] });
  // Rückreaktion
  if (s.reverse) {
    const xr = X(0.64);
    arrow(v, xr, Y(s.dH), xr, Y(s.ea), withAlpha(v.th.series[4]!, 0.85), [5, 4]);
    label(v, s.numbers ? `E_A(${v.tr('back')}) = ${v.fmt.num(s.ea - s.dH, 0)} kJ/mol` : `E_A(${v.tr('back')})`, xr + 8, Y(s.ea) + 2, { size: 11, color: v.th.series[4], weight: 600, halo: true });
  }
  // Beschriftung der Stufen
  const eduW = measure(v, v.tr('reactants'), 11);
  const eduX = Math.max(left + 3 + eduW / 2, X(0.07));
  label(v, v.tr('reactants'), eduX, Y(0) + 13, { size: 11, color: v.th.muted, align: 'center' });
  label(v, v.tr('products'), X(0.93), Y(s.dH) + 13, { size: 11, color: v.th.muted, align: 'center' });
  // Kugel
  if (s.ball !== undefined) {
    const t = Math.max(0, Math.min(1, s.ball));
    const y = Y(profileEnergy(stages, t));
    g.save();
    g.fillStyle = s.ballColor ?? v.th.series[1]!;
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X(t), y - 7, 7, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  return Y;
}

function arrow(v: View, x1: number, y1: number, x2: number, y2: number, color: string, dash: number[] = []): void {
  const g = v.g;
  if (Math.abs(y2 - y1) < 4) return;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 2;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.setLineDash([]);
  drawArrowHead(g, x2, y2, Math.atan2(y2 - y1, x2 - x1), 8, color);
  g.restore();
}

function guide(v: View, x1: number, y: number, x2: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.6);
  g.setLineDash([3, 4]);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x1, y);
  g.lineTo(x2, y);
  g.stroke();
  g.restore();
}

/**
 * Position der Kugel (Reaktionskoordinate) im Stoß-Ablauf p (0…1):
 * hinauf, so weit die Energie reicht; dann über den Gipfel (wirksam) oder zurück.
 */
export function ballPosition(p: number, climb: number, effective: boolean): number {
  const top = 0.5 * climbCoord(climb);
  if (p < 0.5) return (top * p) / 0.5;
  if (effective) return 0.5 + (p - 0.5);
  return top * Math.max(0, 1 - (p - 0.5) / 0.5);
}

/**
 * Kugelposition als Anteil des Wegs bis zum Gipfel, bei der die Kurve den Anteil
 * climb der Höhe E_A erreicht. Im Kern liegt der Gipfel bei s = 0,5; das Plateau
 * der Edukte reicht bis 0,17 des Abschnitts, danach steigt die Kurve als
 * Kosinusbogen: E = E_A·(1 − cos(πf))/2 → f = acos(1 − 2c)/π.
 */
export function climbCoord(climb: number): number {
  const c = Math.max(0, Math.min(1, climb));
  const f = Math.acos(1 - 2 * c) / Math.PI;
  return 0.17 + f * 0.83;
}
