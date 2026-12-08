/**
 * Kleine Teilchen für die Teilchenbilder: O₂, N₂, Ar, CO₂, H₂O, SO₂ und
 * Metallatome als Kugeln in den Atomfarben des Themas; ein runder Zoom-Ausschnitt.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawSphere } from '../../../sim-core/chem';
import { type View } from './common';

export type MolKind = 'o2' | 'n2' | 'ar' | 'co2' | 'h2o' | 'so2' | 'fuel';

/** Farbe eines Atoms nach Elementsymbol */
export function atomColor(v: View, el: string): string {
  switch (el) {
    case 'O':
      return v.colors.o;
    case 'N':
      return v.colors.n;
    case 'C':
      return v.colors.c;
    case 'H':
      return v.colors.h;
    case 'S':
      return v.colors.s;
    case 'Ar':
      return v.colors.noble;
    default:
      return v.colors.c;
  }
}

/** Atome eines Teilchens relativ zur Mitte (in Radien) */
function layout(kind: MolKind): [string, number, number, number][] {
  switch (kind) {
    case 'o2':
      return [
        ['O', -0.55, 0, 1],
        ['O', 0.55, 0, 1],
      ];
    case 'n2':
      return [
        ['N', -0.55, 0, 1],
        ['N', 0.55, 0, 1],
      ];
    case 'ar':
      return [['Ar', 0, 0, 1.1]];
    case 'co2':
      return [
        ['O', -1.05, 0, 0.9],
        ['C', 0, 0, 0.85],
        ['O', 1.05, 0, 0.9],
      ];
    case 'so2':
      return [
        ['O', -0.95, 0.45, 0.85],
        ['S', 0, -0.1, 1.05],
        ['O', 0.95, 0.45, 0.85],
      ];
    case 'h2o':
      return [
        ['H', -0.7, 0.55, 0.6],
        ['O', 0, 0, 0.95],
        ['H', 0.7, 0.55, 0.6],
      ];
    default:
      // Ausschnitt einer Kohlenwasserstoffkette
      return [
        ['C', -1.1, 0.25, 0.8],
        ['C', -0.35, -0.25, 0.8],
        ['C', 0.4, 0.25, 0.8],
        ['C', 1.15, -0.25, 0.8],
      ];
  }
}

/** Ein Teilchen an (x, y) mit Atomradius r und Drehwinkel */
export function drawMol(v: View, x: number, y: number, kind: MolKind, r: number, angle = 0, alpha = 1): void {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  // hintere Atome zuerst, damit die Kugeln sich sauber überdecken
  const atoms = layout(kind).sort((a, b) => a[3] - b[3]);
  for (const [el, dx, dy, k] of atoms) {
    drawSphere(v.g, x + (dx * c - dy * s) * r, y + (dx * s + dy * c) * r, r * k, atomColor(v, el), { dark: v.th.dark, alpha });
  }
}

/** Kugel eines Metallatoms */
export function drawMetal(v: View, x: number, y: number, r: number, color: string, alpha = 1): void {
  drawSphere(v.g, x, y, r, color, { dark: v.th.dark, alpha });
}

/** Runder Zoom-Ausschnitt mit Rahmen; zeichnet den Inhalt beschnitten */
export function zoomCircle(v: View, cx: number, cy: number, rad: number, draw: (box: Rect) => void, from?: { x: number; y: number }): void {
  const g = v.g;
  if (from) {
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.6);
    g.setLineDash([4, 4]);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(from.x, from.y);
    const ang = Math.atan2(from.y - cy, from.x - cx);
    g.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
    g.stroke();
    g.restore();
  }
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? withAlpha('#0b1220', 0.85) : withAlpha('#ffffff', 0.92);
  g.fill();
  g.clip();
  draw({ x: cx - rad, y: cy - rad, w: 2 * rad, h: 2 * rad });
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}
