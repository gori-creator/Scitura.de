/**
 * Ein Agarosegel mit Taschen und Banden: in der Kammer (DNA unsichtbar, nur
 * Farbstoffe) oder auf dem blauen Leuchttisch (leuchtende Banden).
 */
import { drawImageFit, mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, type PanelView } from '../../../sim-core/bio';
import { GEL_MM } from './model';

export interface Band {
  /** Laufstrecke in mm */
  mm: number;
  /** Menge an DNA 0 … 1 (Dicke und Helligkeit) */
  amount: number;
  color?: string;
  /** Beschriftung links vom Gel (nur Marker) */
  text?: string;
}

export interface Lane {
  name: string;
  bands: readonly Band[];
  /** Farbstoff-Banden (auch in der Kammer sichtbar) */
  dyes?: readonly { mm: number; color: string }[];
}

export interface GelOptions {
  light: boolean;
  /** in der Kammer: DNA schwach mitzeichnen */
  ghost?: boolean;
  /** Ableselinie in mm */
  line?: number | null;
  lineColor?: string;
  /** Lineal in mm am rechten Rand */
  ruler?: boolean;
}

export interface GelGeometry {
  gel: Rect;
  /** y-Position zur Laufstrecke */
  y: (mm: number) => number;
  mmAt: (y: number) => number;
  laneX: (i: number) => number;
}

/** Glühfarbe der Banden (gefärbte DNA im blauen Licht) */
export const glowColor = (v: PanelView): string => mixColor(v.th.series[5]!, '#b6ff8a', 0.55);

export function gelGeometry(r: Rect, lanes: number, o: { left?: number; right?: number; top?: number } = {}): GelGeometry {
  const left = o.left ?? 44;
  const right = o.right ?? 8;
  const top = o.top ?? 20;
  const gel: Rect = { x: r.x + left, y: r.y + top, w: r.w - left - right, h: r.h - top };
  const well = gel.y + Math.min(18, gel.h * 0.07);
  const end = gel.y + gel.h - 8;
  return {
    gel,
    y: (mm) => well + (mm / GEL_MM) * (end - well),
    mmAt: (y) => ((y - well) / (end - well)) * GEL_MM,
    laneX: (i) => gel.x + (gel.w / lanes) * (i + 0.5),
  };
}

export function drawGel(v: PanelView, r: Rect, lanes: readonly Lane[], o: GelOptions, geo = gelGeometry(r, lanes.length)): GelGeometry {
  const g = v.g;
  const { gel } = geo;
  const lw = Math.min(46, (gel.w / lanes.length) * 0.68);
  const glow = glowColor(v);
  g.save();
  if (o.light) {
    // Leuchttisch: Rahmen und blaues Licht
    roundRect(g, gel.x - 7, gel.y - 5, gel.w + 14, gel.h + 10, 12);
    g.fillStyle = v.th.dark ? '#05070d' : '#1c2233';
    g.fill();
    const table = v.image('table');
    roundRect(g, gel.x, gel.y, gel.w, gel.h, 8);
    const gr = g.createRadialGradient(gel.x + gel.w / 2, gel.y + gel.h / 2, 10, gel.x + gel.w / 2, gel.y + gel.h / 2, Math.max(gel.w, gel.h) * 0.75);
    gr.addColorStop(0, '#123a78');
    gr.addColorStop(1, '#081a3c');
    g.fillStyle = gr;
    g.fill();
    if (table) {
      g.save();
      g.clip();
      drawImageFit(g, table, gel, 'cover');
      g.fillStyle = 'rgba(4,10,30,0.45)';
      g.fillRect(gel.x, gel.y, gel.w, gel.h);
      g.restore();
    }
  } else {
    // Gelblock mit Kante
    const c = v.th.series[0]!;
    const base = v.th.dark ? '#16202f' : '#ffffff';
    roundRect(g, gel.x + 3, gel.y + 5, gel.w, gel.h, 8);
    g.fillStyle = withAlpha(mixColor(c, '#000000', 0.45), 0.28);
    g.fill();
    roundRect(g, gel.x, gel.y, gel.w, gel.h, 8);
    const gr = g.createLinearGradient(gel.x, gel.y, gel.x + gel.w, gel.y + gel.h);
    gr.addColorStop(0, mixColor(c, base, v.th.dark ? 0.74 : 0.86));
    gr.addColorStop(1, mixColor(c, base, v.th.dark ? 0.62 : 0.74));
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = withAlpha(c, 0.55);
    g.lineWidth = 1.4;
    g.stroke();
  }
  // Taschen
  for (let i = 0; i < lanes.length; i++) {
    const x = geo.laneX(i);
    roundRect(g, x - lw / 2, geo.y(0) - 5, lw, 7, 2);
    g.fillStyle = o.light ? '#03060f' : withAlpha(v.th.dark ? '#05080f' : '#33415c', 0.6);
    g.fill();
  }
  g.restore();
  // Spurnamen
  lanes.forEach((lane, i) => {
    label(v, lane.name, geo.laneX(i), gel.y - 13, { size: fit(v, lane.name, 13, gel.w / lanes.length - 3, 700), weight: 700, align: 'center' });
  });
  // Banden
  g.save();
  g.beginPath();
  g.rect(gel.x, gel.y, gel.w, gel.h);
  g.clip();
  lanes.forEach((lane, i) => {
    const x = geo.laneX(i);
    for (const b of lane.bands) {
      if (b.mm > GEL_MM || b.amount <= 0) continue;
      const y = geo.y(b.mm);
      const th = 2.2 + 5.5 * b.amount;
      g.save();
      if (o.light) {
        const col = b.color ?? glow;
        g.shadowColor = col;
        g.shadowBlur = 8 + 9 * b.amount;
        g.fillStyle = withAlpha(col, 0.55 + 0.4 * b.amount);
        roundRect(g, x - lw / 2, y - th / 2, lw, th, th / 2);
        g.fill();
        g.shadowBlur = 3;
        g.fillStyle = withAlpha('#ffffff', 0.5 * b.amount);
        roundRect(g, x - lw * 0.36, y - th * 0.2, lw * 0.72, th * 0.4, th * 0.2);
        g.fill();
      } else if (o.ghost) {
        g.strokeStyle = withAlpha(v.th.text, 0.55);
        g.setLineDash([3, 3]);
        g.lineWidth = 1.2;
        roundRect(g, x - lw / 2, y - th / 2 - 1, lw, th + 2, th / 2);
        g.stroke();
      }
      g.restore();
    }
    if (!o.light)
      for (const d of lane.dyes ?? []) {
        if (d.mm > GEL_MM) continue;
        const y = geo.y(d.mm);
        g.save();
        g.shadowColor = d.color;
        g.shadowBlur = 8;
        roundRect(g, x - lw / 2, y - 4, lw, 8, 4);
        g.fillStyle = withAlpha(d.color, 0.8);
        g.fill();
        g.restore();
      }
  });
  g.restore();
  // Größen am Marker
  let lastY = -100;
  for (const b of lanes[0]?.bands ?? []) {
    if (!b.text || b.mm > GEL_MM) continue;
    const y = geo.y(b.mm);
    if (y - lastY < 11) continue;
    lastY = y;
    label(v, b.text, gel.x - 10, y, { size: 11.5, align: 'right', color: v.th.muted });
    g.strokeStyle = withAlpha(v.th.muted, 0.6);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(gel.x - 8, y);
    g.lineTo(gel.x - 3, y);
    g.stroke();
  }
  if (o.ruler) {
    const x = gel.x + gel.w + 10;
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, geo.y(0));
    g.lineTo(x, geo.y(GEL_MM));
    g.stroke();
    for (let mm = 0; mm <= GEL_MM; mm += 5) {
      const y = geo.y(mm);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (mm % 20 === 0 ? 8 : 4), y);
      g.stroke();
      if (mm % 20 === 0) label(v, String(mm), x + 11, y, { size: 11, color: v.th.muted });
    }
    label(v, 'mm', x + 11, geo.y(GEL_MM) + 12, { size: 11, color: v.th.muted });
  }
  if (o.line !== undefined && o.line !== null) {
    const y = geo.y(o.line);
    const c = o.lineColor ?? v.th.series[3]!;
    g.save();
    g.strokeStyle = c;
    g.lineWidth = 2;
    g.setLineDash([7, 4]);
    g.beginPath();
    g.moveTo(gel.x - 4, y);
    g.lineTo(gel.x + gel.w + (o.ruler ? 10 : 4), y);
    g.stroke();
    g.setLineDash([]);
    // Griff
    g.beginPath();
    g.arc(gel.x + gel.w, y, 9, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();
  }
  return geo;
}
