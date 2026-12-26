/**
 * Karte neben (am Handy unter) dem Koordinatensystem: Überschrift, Brüche und
 * kurze Texte. Die Höhe richtet sich nach dem Inhalt.
 */
import { drawCard, roundRect, subText, measureSubText, text, withAlpha, type Rect } from '../../../sim-core';
import { wrapText } from './kopfzeile';

export interface SideTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
}

export type SideBlock =
  /** „lead  Zähler/Nenner“ */
  | { kind: 'frac'; lead: string; num: string; den: string; tail?: string }
  | { kind: 'result'; value: string; color: string }
  | { kind: 'text'; value: string; muted?: boolean; bold?: boolean; color?: string }
  /** Steigungsdreieck mit 1 nach rechts und m nach oben. */
  | { kind: 'slope'; m: number; color: string; right: string; up: string };

const PAD = 12;
const GAP = 8;

/** Zeichnet die Karte oben in `r` (so hoch wie nötig, höchstens r.h). */
export function drawSide(g: CanvasRenderingContext2D, t: SideTheme, r: Rect, title: string, accent: string, blocks: SideBlock[]): void {
  const inner = r.w - 2 * PAD;
  const size = r.w < 260 ? 13 : 14;
  const lh = Math.round(size * 1.4);
  const sub = (weight: number, s = size, color = t.text) => ({ size: s, family: t.font, weight, color, align: 'left' as const });
  const width = (s: string, weight: number, sz: number) => measureSubText(g, s, sub(weight, sz));
  const lines = (b: SideBlock & { kind: 'text' }) => {
    g.font = `${b.bold ? 700 : 500} ${size}px ${t.font}`;
    return wrapText(g, b.value, inner);
  };
  const height = (b: SideBlock) => (b.kind === 'frac' ? size * 2.7 : b.kind === 'result' ? size + 16 : b.kind === 'slope' ? 112 : lines(b).length * lh);
  const h = Math.min(r.h, PAD + 22 + blocks.reduce((s, b) => s + height(b) + GAP, 0) + 4);
  drawCard(g, { x: r.x, y: r.y, w: r.w, h }, t, accent);
  const x = r.x + PAD;
  text(g, title, x, r.y + PAD + 6, { align: 'left', font: `750 ${size}px ${t.font}`, color: t.text });
  let y = r.y + PAD + 22;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, h);
  g.clip();
  for (const b of blocks) {
    const bh = height(b);
    if (b.kind === 'frac') {
      let s = size;
      const need = () => width(b.lead, 600, s) + 8 + Math.max(width(b.num, 500, s), width(b.den, 500, s)) + 8;
      while (s > 12 && need() > inner) s -= 0.5;
      const lw = width(b.lead, 600, s) + 8;
      const fw = Math.max(width(b.num, 500, s), width(b.den, 500, s)) + 8;
      const mid = y + bh / 2;
      subText(g, b.lead, x, mid, sub(600, s));
      subText(g, b.num, x + lw + (fw - width(b.num, 500, s)) / 2, mid - s * 0.72, sub(500, s));
      subText(g, b.den, x + lw + (fw - width(b.den, 500, s)) / 2, mid + s * 0.82, sub(500, s));
      g.strokeStyle = t.text;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(x + lw, mid);
      g.lineTo(x + lw + fw, mid);
      g.stroke();
      if (b.tail) subText(g, b.tail, x + lw + fw + 8, mid, sub(800, s + 1, accent));
    } else if (b.kind === 'result') {
      g.fillStyle = withAlpha(b.color, t.dark ? 0.2 : 0.1);
      roundRect(g, x - 4, y, inner + 8, bh, 8);
      g.fill();
      subText(g, b.value, x + 4, y + bh / 2, sub(800, size + 1, b.color));
    } else if (b.kind === 'text') {
      lines(b).forEach((ln, i) => subText(g, ln, x, y + lh / 2 + i * lh, sub(b.bold ? 700 : 500, size, b.color ?? (b.muted ? t.muted : t.text))));
    } else {
      // Dreieck passend in das Feld skalieren
      const unit = Math.min(inner * 0.45, (bh - 30) / Math.max(0.2, Math.abs(b.m)));
      const up = b.m * unit;
      const x0 = x + (inner - unit) / 2 - 20;
      const y0 = y + bh / 2 + up / 2;
      g.strokeStyle = b.color;
      g.lineWidth = 2;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0 + unit, y0);
      g.lineTo(x0 + unit, y0 - up);
      g.stroke();
      g.setLineDash([]);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0 + unit, y0 - up);
      g.stroke();
      text(g, b.right, x0 + unit / 2, y0 + (up >= 0 ? 12 : -12), { font: `600 12px ${t.font}`, color: t.muted });
      text(g, b.up, x0 + unit + 8, y0 - up / 2, { align: 'left', font: `700 12px ${t.font}`, color: b.color });
    }
    y += bh + GAP;
  }
  g.restore();
}
