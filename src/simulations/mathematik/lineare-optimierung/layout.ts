/** Aufteilung der Bühne und Bausteine der rechten (am Handy unteren) Spalte. */
import { type Rect } from '../../../sim-core';
import { badge, colorOf, equation, fitSize, inequality, linear, n2, panel, paragraph, paraHeight, text, wrap, type View } from './common';
import { fillTiles, type ImageKey } from './tiles';
import type { Constraint } from './model';
import type { Story, Txt } from './stories';

export interface Areas {
  plot: Rect;
  side: Rect;
}

/** Breit: Bild links, Spalte rechts. Schmal: Bild oben, Spalte darunter. */
export function areas(v: View, r: Rect, bottom: number, share = 0.56, bare = false): Areas {
  const top = v.top ?? 32;
  if (v.compact) {
    const h = Math.min(r.w, Math.round((bottom - top) * share));
    return {
      plot: { x: 4, y: top, w: r.w - 8, h },
      side: { x: 8, y: top + h + 6, w: r.w - 16, h: bottom - top - h - 6 },
    };
  }
  const w = Math.round((r.w - 24) * (bare ? 0.67 : 0.6));
  return {
    plot: { x: 8, y: top, w, h: bottom - top },
    side: { x: w + 16, y: top, w: r.w - w - 24, h: bottom - top },
  };
}

/** Kleine Spaltenverwaltung: Blöcke untereinander, Rest für Fotos. */
export class Column {
  y: number;
  constructor(
    readonly v: View,
    readonly r: Rect,
  ) {
    this.y = r.y;
  }
  get left(): number {
    return this.r.y + this.r.h - this.y;
  }
  rect(h: number): Rect {
    const out = { x: this.r.x, y: this.y, w: this.r.w, h };
    this.y += h + 6;
    return out;
  }
  /** Karte mit Absatz */
  note(s: string, o: { size?: number; weight?: number; color?: string; fill?: number } = {}): void {
    const size = o.size ?? (this.v.compact ? 12.5 : 13.5);
    const h = paraHeight(this.v, s, this.r.w - 20, size, o.weight) + 12;
    const r = this.rect(h);
    panel(this.v, r, o.fill ?? 0.035);
    paragraph(this.v, s, r.x + 10, r.y + 5, r.w - 20, { size, weight: o.weight, color: o.color });
  }
  /** Fotos in den Rest legen */
  photos(keys: readonly ImageKey[]): void {
    fillTiles(this.v, { x: this.r.x, y: this.y, w: this.r.w, h: this.left }, keys);
  }
}

export interface LegendOptions {
  /** bis zu dieser Zahl sind die Bedingungen schon da */
  show?: number;
  active?: number;
  names?: readonly Txt[];
  /** ✓ oder ✗ je Bedingung */
  marks?: readonly boolean[];
  /** Gleichungen der Randgeraden statt Ungleichungen */
  equations?: boolean;
  veil?: boolean;
}

/** Legende der Bedingungen mit Nummernscheiben. Gibt die Höhe zurück. */
export function legend(col: Column, cons: readonly Constraint[], o: LegendOptions = {}): void {
  const v = col.v;
  const show = o.show ?? cons.length;
  const rowH = v.compact ? 21 : 24;
  const size = v.compact ? 13 : 14;
  const h = (cons.length + 1) * rowH + 8;
  const r = col.rect(h);
  panel(v, r);
  cons.forEach((k, i) => {
    const y = r.y + 4 + i * rowH + rowH / 2;
    const off = i >= show;
    v.g.save();
    if (off) v.g.globalAlpha = 0.35;
    badge(v, r.x + 16, y, i + 1, colorOf(v, i), v.compact ? 9 : 10);
    const s = o.veil ? '?' : o.equations ? equation(v, k) : inequality(v, k);
    text(v, s, r.x + 32, y + 5, { size, weight: i === o.active ? 700 : 500 });
    const mark = o.marks && !off ? o.marks[i] : undefined;
    let right = r.x + r.w - 8;
    if (mark !== undefined) {
      text(v, mark ? '✓' : '✗', right, y + 5, { size: 15, weight: 700, align: 'right', color: mark ? v.th.series[2]! : v.th.series[1]! });
      right -= 20;
    }
    const name = o.names?.[i]?.[v.lang];
    if (name) {
      const used = r.x + 32 + fitWidth(v, s, size) + 10;
      if (right - used > 40) text(v, name, right, y + 4.5, { size: fitSize(v, name, right - used, 12), color: v.th.muted, align: 'right' });
    }
    v.g.restore();
  });
  text(v, 'x ≥ 0,  y ≥ 0', r.x + 32, r.y + 4 + cons.length * rowH + rowH / 2 + 5, { size: 12.5, color: v.th.muted });
}

function fitWidth(v: View, s: string, size: number): number {
  v.g.save();
  v.g.font = `700 ${size}px ${v.th.font}`;
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

/** Zeile „z = 30x + 20y → möglichst groß“ */
export function goalText(v: View, p: number, q: number, goal: 'max' | 'min', name?: Txt): string {
  const dir = goal === 'max' ? v.say('möglichst groß sein', 'be as large as possible') : v.say('möglichst klein sein', 'be as small as possible');
  return `${name ? `${name[v.lang]}: ` : ''}z = ${linear(v, p, q)} ${v.say('soll', 'should')} ${dir}.`;
}

export const axisLabels = (v: View, s: Story): { xLabel: string; yLabel: string } => ({ xLabel: s.xAxis[v.lang], yLabel: s.yAxis[v.lang] });

export const numbered = (v: View, i: number): string => n2(v, i + 1);
export { wrap };
