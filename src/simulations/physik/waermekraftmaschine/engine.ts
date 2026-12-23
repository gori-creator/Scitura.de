/** Zylinder mit Kolben, Ventilen, Zündkerze und Kurbeltrieb, gezeichnet aus demselben Zustand wie das p-V-Diagramm. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { coldColor, heatColor, text, warnColor, type View } from './common';
import type { OttoCycle, OttoState } from './model';

/** Deterministische Verteilung der Teilchen im Gasraum (0…1 × 0…1). */
const SEEDS: readonly (readonly [number, number])[] = Array.from({ length: 34 }, (_, i) => [((i * 0.7548776662 + 0.1) % 1), ((i * 0.5698402909 + 0.3) % 1)] as const);

export function gasColor(v: View, T: number): { color: string; alpha: number } {
  const hot = Math.min(1, Math.max(0, (T - 400) / 1600));
  return hot > 0.02 ? { color: hot > 0.45 ? heatColor(v) : warnColor(v), alpha: 0.18 + 0.42 * hot } : { color: coldColor(v), alpha: 0.14 };
}

/** Gezeichneter Zylinder; `labels` schreibt „Einlass“ und „Auslass“ über die Kanäle. */
export function drawEngine(v: View, r: Rect, c: OttoCycle, s: OttoState, labels = true): void {
  const g = v.g;
  const th = v.th;
  const cw = Math.min(108, r.w * 0.62);
  const cx = r.x + r.w / 2;
  const travel = Math.max(36, Math.min(100, (r.h - 130) * 0.45));
  const clear = Math.max(8, travel / (c.r - 1));
  const top = r.y + 40;
  const pistonH = 26;
  const pistonY = top + clear + travel * s.piston;
  const bottom = top + clear + travel + pistonH + 4;
  const crankY = bottom + travel / 2 + 20;
  const x0 = cx - cw / 2;

  // Gas
  const gc = gasColor(v, s.T);
  g.save();
  g.fillStyle = withAlpha(gc.color, gc.alpha);
  g.fillRect(x0, top, cw, pistonY - top);
  g.fillStyle = withAlpha(th.text, 0.55);
  const count = s.phase === 0 ? Math.round(6 + 26 * s.f) : s.phase === 5 ? Math.round(32 - 26 * s.f) : 30;
  const speed = 0.6 + Math.sqrt(s.T / 300);
  for (let i = 0; i < count; i++) {
    const [a, b] = SEEDS[i]!;
    const jx = Math.sin(v.flow * speed * 2 + i * 2.4) * 3;
    const jy = Math.cos(v.flow * speed * 2.3 + i * 1.7) * 2;
    const px = x0 + 7 + a * (cw - 14) + jx;
    const py = top + 4 + b * Math.max(2, pistonY - top - 8) + jy;
    g.beginPath();
    g.arc(px, Math.min(py, pistonY - 3), 1.9, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Wände und Zylinderkopf
  g.save();
  g.strokeStyle = th.axis;
  g.lineWidth = 4;
  g.lineCap = 'square';
  g.beginPath();
  g.moveTo(x0 - 2, top - 2);
  g.lineTo(x0 - 2, bottom);
  g.moveTo(x0 + cw + 2, top - 2);
  g.lineTo(x0 + cw + 2, bottom);
  g.moveTo(x0 - 2, top - 2);
  g.lineTo(x0 + cw + 2, top - 2);
  g.stroke();
  g.restore();

  // Ventile: offen nach unten versetzt
  const valve = (vx: number, open: boolean, color: string) => {
    const dy = open ? 9 : 0;
    g.save();
    g.strokeStyle = open ? color : th.axis;
    g.fillStyle = open ? color : th.muted;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(vx, top - 18 + dy);
    g.lineTo(vx, top + dy);
    g.stroke();
    g.beginPath();
    g.moveTo(vx - 14, top + 1 + dy);
    g.lineTo(vx + 14, top + 1 + dy);
    g.lineTo(vx + 9, top + 6 + dy);
    g.lineTo(vx - 9, top + 6 + dy);
    g.closePath();
    g.fill();
    g.restore();
  };
  valve(x0 + cw * 0.22, s.intake, coldColor(v));
  valve(x0 + cw * 0.78, s.exhaust, heatColor(v));
  if (labels) {
    text(v, v.tr('oIntake'), cx - 10, r.y + 14, { size: 12, align: 'right', color: s.intake ? coldColor(v) : th.muted, weight: 600 });
    text(v, v.tr('oExhaust'), cx + 10, r.y + 14, { size: 12, align: 'left', color: s.exhaust ? heatColor(v) : th.muted, weight: 600 });
  }

  // Zündkerze und Funke
  g.save();
  g.fillStyle = th.muted;
  roundRect(g, cx - 5, top - 20, 10, 18, 2);
  g.fill();
  if (s.spark) {
    g.strokeStyle = warnColor(v);
    g.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.05 + i * 0.1125);
      const len = 9 + ((i * 7 + Math.floor(v.flow * 14)) % 3) * 4;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 5, top + 3 + Math.sin(a) * 5);
      g.lineTo(cx + Math.cos(a) * len * 1.3, top + 3 + Math.sin(a) * len * 0.7);
      g.stroke();
    }
  }
  g.restore();

  // Kolben
  const grad = g.createLinearGradient(x0, 0, x0 + cw, 0);
  grad.addColorStop(0, withAlpha(th.muted, 0.95));
  grad.addColorStop(0.45, withAlpha(th.muted, 0.6));
  grad.addColorStop(1, withAlpha(th.muted, 0.95));
  g.save();
  g.fillStyle = grad;
  roundRect(g, x0 + 1, pistonY, cw - 2, pistonH, 4);
  g.fill();
  g.strokeStyle = th.axis;
  g.lineWidth = 1.5;
  g.stroke();
  for (const dy of [6, 11]) {
    g.beginPath();
    g.moveTo(x0 + 3, pistonY + dy);
    g.lineTo(x0 + cw - 3, pistonY + dy);
    g.stroke();
  }
  // Kurbelwelle, Pleuel
  const radius = travel / 2;
  const a = (s.angle * Math.PI) / 180;
  const pin = { x: cx + Math.sin(a) * radius, y: crankY - Math.cos(a) * radius };
  g.strokeStyle = th.axis;
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx, pistonY + pistonH - 8);
  g.lineTo(pin.x, pin.y);
  g.stroke();
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, crankY, radius + 8, 0, Math.PI * 2);
  g.strokeStyle = withAlpha(th.text, 0.25);
  g.stroke();
  g.strokeStyle = th.axis;
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(cx, crankY);
  g.lineTo(pin.x, pin.y);
  g.stroke();
  g.fillStyle = th.bg;
  for (const p of [{ x: cx, y: crankY }, pin, { x: cx, y: pistonY + pistonH - 8 }]) {
    g.beginPath();
    g.arc(p.x, p.y, 4, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 2;
    g.stroke();
  }
  g.restore();
}

/** Höhe, die der Zylinder mit Kurbel für die Breite der Bühne braucht. */
export const engineHeight = (travel = 100): number => 40 + 8 + travel + 30 + travel / 2 + 20 + travel / 2 + 12;
