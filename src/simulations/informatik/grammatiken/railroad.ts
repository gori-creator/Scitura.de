/**
 * Syntaxdiagramm zeichnen („Eisenbahndiagramm“): runde Felder für feste
 * Zeichen, eckige für Zeichenklassen, Abzweige für Auswahl, Umgehung für
 * „wahlweise“, Schleife für Wiederholung. Die oberste Folge bricht auf schmalen
 * Flächen in mehrere Zeilen um.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { isClassLeaf, leafLabel } from './diagrams';
import type { Ast } from './regex';

/** Zustand eines Feldes beim Lesen. */
export type BoxState = 'plain' | 'read' | 'next' | 'error';

export interface RailOptions {
  state?: (id: number) => BoxState;
  /** Höchste Vergrößerung. */
  maxScale?: number;
}

const BOX_H = 28;
const ARM = 16;
const GAP = 14;
const VGAP = 8;

interface Node {
  w: number;
  /** Höhe über und unter der Durchgangslinie. */
  up: number;
  down: number;
  draw: (x: number, y: number) => void;
}

function layout(v: View, a: Ast, o: RailOptions): Node {
  const g = v.g;
  const th = v.th;
  const line = () => {
    g.strokeStyle = withAlpha(th.text, 0.75);
    g.lineWidth = 1.8;
    g.setLineDash([]);
  };
  const stroke = (pts: [number, number][]) => {
    line();
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  };
  /** Weiche: von (x0,y0) mit Bögen nach (x1,y1). */
  const branch = (x0: number, y0: number, x1: number, y1: number) => {
    line();
    g.beginPath();
    g.moveTo(x0, y0);
    const mid = (x0 + x1) / 2;
    g.bezierCurveTo(mid, y0, mid, y1, x1, y1);
    g.stroke();
  };
  const arrowRight = (x: number, y: number) => {
    g.fillStyle = withAlpha(th.text, 0.75);
    g.beginPath();
    g.moveTo(x + 4, y);
    g.lineTo(x - 3, y - 4);
    g.lineTo(x - 3, y + 4);
    g.closePath();
    g.fill();
  };

  switch (a.k) {
    case 'lit':
    case 'any':
    case 'class': {
      const label = leafLabel(a, v.lang);
      const w = Math.max(BOX_H, measure(v, label, 14, 700, a.k === 'lit') + 18);
      return {
        w,
        up: BOX_H / 2,
        down: BOX_H / 2,
        draw: (x, y) => {
          const s = o.state?.(a.id) ?? 'plain';
          const color = s === 'read' ? th.series[0]! : s === 'next' ? th.series[3]! : s === 'error' ? th.series[1]! : null;
          g.save();
          roundRect(g, x, y - BOX_H / 2, w, BOX_H, isClassLeaf(a) ? 4 : BOX_H / 2);
          g.fillStyle = th.bg;
          g.fill();
          g.fillStyle = color ? withAlpha(color, th.dark ? 0.42 : 0.24) : withAlpha(th.series[isClassLeaf(a) ? 4 : 0]!, th.dark ? 0.16 : 0.07);
          g.fill();
          g.strokeStyle = color ?? withAlpha(th.text, 0.75);
          g.lineWidth = s === 'read' ? 3.2 : color ? 2.4 : 1.5;
          g.setLineDash(s === 'next' ? [4, 3] : []);
          g.stroke();
          g.restore();
          text(v, label, x + w / 2, y + 1, { size: 14, weight: 700, align: 'center', base: 'middle', mono: a.k === 'lit' });
        },
      };
    }
    case 'empty':
      return { w: GAP, up: 0, down: 0, draw: (x, y) => stroke([[x, y], [x + GAP, y]]) };
    case 'seq': {
      const kids = a.items.map((i) => layout(v, i, o));
      const w = kids.reduce((s, k) => s + k.w, 0) + GAP * (kids.length - 1);
      return {
        w,
        up: Math.max(...kids.map((k) => k.up)),
        down: Math.max(...kids.map((k) => k.down)),
        draw: (x, y) => {
          let cx = x;
          kids.forEach((k, i) => {
            if (i) {
              stroke([[cx, y], [cx + GAP, y]]);
              cx += GAP;
            }
            k.draw(cx, y);
            cx += k.w;
          });
        },
      };
    }
    case 'alt': {
      const kids = a.items.map((i) => layout(v, i, o));
      const inner = Math.max(...kids.map((k) => k.w));
      const offsets: number[] = [0];
      for (let i = 1; i < kids.length; i++) offsets.push(offsets[i - 1]! + kids[i - 1]!.down + VGAP + kids[i]!.up);
      return {
        w: inner + 2 * ARM,
        up: kids[0]!.up,
        down: offsets[offsets.length - 1]! + kids[kids.length - 1]!.down,
        draw: (x, y) => {
          kids.forEach((k, i) => {
            const yi = y + offsets[i]!;
            const start = x + ARM + (inner - k.w) / 2;
            branch(x, y, x + ARM, yi);
            stroke([[x + ARM, yi], [start, yi]]);
            k.draw(start, yi);
            stroke([[start + k.w, yi], [x + ARM + inner, yi]]);
            branch(x + ARM + inner, yi, x + 2 * ARM + inner, y);
          });
        },
      };
    }
    case 'opt': {
      // Durchgang oben (überspringen), der Inhalt darunter
      const kid = layout(v, a.item, o);
      const off = VGAP + kid.up + 6;
      return {
        w: kid.w + 2 * ARM,
        up: 6,
        down: off + kid.down,
        draw: (x, y) => {
          stroke([[x, y], [x + kid.w + 2 * ARM, y]]);
          branch(x, y, x + ARM, y + off);
          kid.draw(x + ARM, y + off);
          branch(x + ARM + kid.w, y + off, x + 2 * ARM + kid.w, y);
          arrowRight(x + ARM + kid.w / 2, y);
        },
      };
    }
    case 'plus':
    case 'star': {
      const kid = layout(v, a.item, o);
      const plus = a.k === 'plus';
      // plus: Inhalt auf der Linie, Rückweg darunter. star: Linie oben, Inhalt darunter (rückwärts).
      const off = plus ? 0 : VGAP + kid.up + 8;
      const back = kid.down + VGAP + 6;
      return {
        w: kid.w + 2 * ARM,
        up: plus ? kid.up : 6,
        down: plus ? back + 4 : off + kid.down,
        draw: (x, y) => {
          const xr = x + ARM + kid.w;
          if (plus) {
            stroke([[x, y], [x + ARM, y]]);
            kid.draw(x + ARM, y);
            stroke([[xr, y], [xr + ARM, y]]);
            stroke([[xr + ARM / 2, y], [xr + ARM / 2, y + back], [x + ARM / 2, y + back], [x + ARM / 2, y]]);
            g.save();
            g.translate(x + ARM + kid.w / 2, y + back);
            g.rotate(Math.PI);
            arrowRight(0, 0);
            g.restore();
          } else {
            stroke([[x, y], [xr + ARM, y]]);
            arrowRight(x + ARM + kid.w / 2, y);
            branch(x + ARM / 2, y, x + ARM, y + off);
            kid.draw(x + ARM, y + off);
            branch(xr, y + off, xr + ARM / 2, y);
          }
        },
      };
    }
  }
}

/** Zeichnet das Diagramm eingepasst ins Rechteck (mit Ein- und Ausgang). */
export function drawRailroad(v: View, r: Rect, ast: Ast, o: RailOptions = {}): void {
  const g = v.g;
  const parts = ast.k === 'seq' ? ast.items.map((i) => layout(v, i, o)) : [layout(v, ast, o)];
  const lead = 22;
  const maxScale = o.maxScale ?? 1.5;
  /** Zeilen bei gegebener Breite (unskaliert). */
  const rowsFor = (width: number) => {
    const rows: Node[][] = [[]];
    let used = 0;
    for (const p of parts) {
      if (rows[rows.length - 1]!.length && used + p.w + GAP > width - 2 * lead) {
        rows.push([]);
        used = 0;
      }
      rows[rows.length - 1]!.push(p);
      used += p.w + GAP;
    }
    return rows;
  };
  const sizeOf = (rows: Node[][]) => ({
    w: Math.max(...rows.map((row) => row.reduce((s, p) => s + p.w, 0) + GAP * (row.length - 1))) + 2 * lead,
    h: rows.reduce((s, row) => s + Math.max(...row.map((p) => p.up)) + Math.max(...row.map((p) => p.down)) + 2 * VGAP, 0),
  });
  let best = { rows: rowsFor(1e9), scale: 0 };
  for (const width of [1e9, r.w, r.w / 0.9, r.w / 0.75, r.w / 0.6]) {
    const rows = rowsFor(width);
    const s = sizeOf(rows);
    const scale = Math.min(maxScale, r.w / s.w, r.h / s.h);
    if (scale > best.scale + 0.02) best = { rows, scale };
  }
  const { rows, scale } = best;
  const size = sizeOf(rows);
  g.save();
  g.translate(r.x + (r.w - size.w * scale) / 2, r.y + (r.h - size.h * scale) / 2);
  g.scale(scale, scale);
  let y = 0;
  rows.forEach((row, k) => {
    const up = Math.max(...row.map((p) => p.up));
    const down = Math.max(...row.map((p) => p.down));
    y += up + VGAP;
    const line = (x0: number, x1: number) => {
      g.strokeStyle = withAlpha(v.th.text, 0.75);
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.stroke();
    };
    // Eingang: Punkt bzw. Fortsetzung der vorigen Zeile
    g.fillStyle = v.th.text;
    if (k === 0) {
      g.beginPath();
      g.arc(4, y, 4, 0, Math.PI * 2);
      g.fill();
    } else text(v, '↳', 0, y + 1, { size: 15, base: 'middle' });
    let x = lead;
    line(k === 0 ? 4 : 14, x);
    row.forEach((p, i) => {
      if (i) {
        line(x, x + GAP);
        x += GAP;
      }
      p.draw(x, y);
      x += p.w;
    });
    line(x, x + lead - 6);
    if (k === rows.length - 1) {
      g.beginPath();
      g.arc(x + lead - 6, y, 4.5, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(x + lead - 6, y, 8, 0, Math.PI * 2);
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.4;
      g.stroke();
    } else text(v, '↴', x + lead - 8, y + 1, { size: 15, base: 'middle' });
    y += down + VGAP;
  });
  g.restore();
}
