/** Kleine Fallübersicht im freien Teil der Karte: Kreis, Ellipse, Parabel, Hyperbel. */
import { roundRect, text, withAlpha, type Rect } from '../../../sim-core';
import type { Kind } from './model';

export interface CaseTheme {
  dark: boolean;
  text: string;
  muted: string;
  grid: string;
  font: string;
}

export interface CaseSpec {
  names: Record<Kind, string>;
  /** Zusatzzeile je Fall (z. B. Vorzeichen der Diskriminante). */
  notes?: Partial<Record<Kind, string>>;
  active: Kind | null;
  color: string;
}

const KINDS: Kind[] = ['circle', 'ellipse', 'parabola', 'hyperbola'];

function curve(g: CanvasRenderingContext2D, kind: Kind, cx: number, cy: number, s: number): void {
  g.beginPath();
  if (kind === 'circle') g.arc(cx, cy, s, 0, 2 * Math.PI);
  else if (kind === 'ellipse') g.ellipse(cx, cy, s * 1.55, s * 0.85, 0, 0, 2 * Math.PI);
  else if (kind === 'parabola') {
    for (let i = -20; i <= 20; i++) {
      const u = i / 20;
      const x = cx + u * s * 1.2;
      const y = cy + s - u * u * 2 * s;
      if (i === -20) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
  } else {
    for (const side of [-1, 1]) {
      for (let i = -20; i <= 20; i++) {
        const u = (i / 20) * 1.3;
        const x = cx + side * s * 0.6 * Math.cosh(u);
        const y = cy + s * 0.6 * Math.sinh(u);
        if (i === -20) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
    }
  }
  g.stroke();
}

/** Zeichnet die Übersicht in `r`; entfällt, wenn der Platz nicht reicht. */
export function drawCases(g: CanvasRenderingContext2D, t: CaseTheme, r: Rect, spec: CaseSpec): void {
  const cols = r.h >= 150 ? 2 : 4;
  const rows = 4 / cols;
  const noteH = spec.notes ? 15 : 0;
  const ch = Math.min(104, (r.h - (rows - 1) * 8) / rows);
  const cw = (r.w - (cols - 1) * 8) / cols;
  if (ch < 56 + noteH || cw < 66) return;
  const top = r.y + Math.min(20, (r.h - rows * ch - (rows - 1) * 8) / 2);
  KINDS.forEach((kind, i) => {
    const x = r.x + (i % cols) * (cw + 8);
    const y = top + Math.floor(i / cols) * (ch + 8);
    const on = spec.active === kind;
    g.save();
    g.fillStyle = on ? withAlpha(spec.color, t.dark ? 0.2 : 0.1) : withAlpha(t.grid, 0.25);
    roundRect(g, x, y, cw, ch, 10);
    g.fill();
    if (on) {
      g.strokeStyle = spec.color;
      g.lineWidth = 1.5;
      g.stroke();
    }
    const curveH = ch - 22 - noteH;
    g.strokeStyle = on ? spec.color : t.muted;
    g.lineWidth = on ? 2.6 : 1.8;
    curve(g, kind, x + cw / 2, y + 6 + curveH / 2, Math.min(curveH / 2 - 3, cw / 4, 24));
    g.restore();
    text(g, spec.names[kind], x + cw / 2, y + ch - 12 - noteH, { font: `${on ? 800 : 600} 12px ${t.font}`, color: on ? t.text : t.muted });
    if (spec.notes?.[kind]) text(g, spec.notes[kind]!, x + cw / 2, y + ch - 10, { font: `500 12px ${t.font}`, color: t.muted });
  });
}
