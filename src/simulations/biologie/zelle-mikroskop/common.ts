/** Kleine Hilfen mehrerer Ansichten: Auswahlknöpfe im Bild und gestapelte Absätze. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, paragraph, type BioView } from '../../../sim-core/bio';

export interface Chip {
  id: string;
  text: string;
  active: boolean;
  /** Beschriftung für Tastatur und Vorlesen */
  aria?: string;
}

/** Zeilenweise angeordnete Knöpfe; gibt die belegte Höhe zurück. `draw: false` misst nur. */
export function chips(v: BioView, list: Chip[], x: number, y: number, width: number, o: { size?: number; h?: number; center?: boolean; draw?: boolean } = {}): number {
  const size = o.size ?? 13;
  const h = o.h ?? 30;
  const gap = 6;
  const rows: { c: Chip; w: number }[][] = [[]];
  let used = 0;
  for (const c of list) {
    const w = Math.min(width, measure(v, c.text, size, 600) + 22);
    if (used && used + gap + w > width) {
      rows.push([]);
      used = 0;
    }
    rows[rows.length - 1]!.push({ c, w });
    used += (used ? gap : 0) + w;
  }
  const total = rows.length * (h + gap) - gap;
  if (o.draw === false) return total;
  const accent = v.th.series[0]!;
  rows.forEach((row, i) => {
    const sum = row.reduce((s, e) => s + e.w, 0) + gap * (row.length - 1);
    let cx = x + (o.center ? (width - sum) / 2 : 0);
    const cy = y + i * (h + gap);
    for (const { c, w } of row) {
      const r: Rect = { x: cx, y: cy, w, h };
      roundRect(v.g, r.x, r.y, r.w, r.h, h / 2);
      v.g.fillStyle = c.active ? withAlpha(accent, v.th.dark ? 0.3 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.035);
      v.g.fill();
      v.g.strokeStyle = c.active ? accent : withAlpha(v.th.text, 0.18);
      v.g.lineWidth = c.active ? 2 : 1;
      v.g.stroke();
      label(v, c.text, cx + w / 2, cy + h / 2 + 0.5, { size, weight: c.active ? 700 : 500, align: 'center' });
      v.hit(c.id, r, c.aria ?? c.text);
      cx += w + gap;
    }
  });
  return total;
}

export interface Block {
  text: string;
  size?: number;
  color?: string;
  weight?: number | string;
  gap?: number;
}

/** Absätze untereinander; was nicht mehr hineinpasst, wird gekürzt. Gibt die neue y-Position zurück. */
export function blocks(v: BioView, list: Block[], x: number, y: number, width: number, bottom: number): number {
  for (const b of list) {
    const room = bottom - y;
    if (room < 14) break;
    y += paragraph(v, b.text, x, y, width, { size: b.size ?? 14, color: b.color, weight: b.weight, maxH: room }) + (b.gap ?? 8);
  }
  return y;
}
