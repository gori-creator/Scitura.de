/**
 * Schemazeichnungen zu den Übungsaufgaben: Größen der Aufgabe ohne Zahlen und
 * ohne die gesuchte Lage, damit die Skizze die Lösung nicht verrät.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { panel, text, type View } from './common';

export type SketchId = 'value' | 'elim' | 'tocart' | 'topolar' | 'quadrant' | 'rose' | 'throw' | 'domain' | 'speed' | 'slope' | 'arc' | 'whichcurve';

interface Pen {
  X: (x: number) => number;
  Y: (y: number) => number;
  curve: (f: (t: number) => [number, number], t0: number, t1: number, color: string, o?: { dash?: boolean; width?: number }) => void;
  line: (a: [number, number], b: [number, number], color?: string, dash?: boolean, width?: number) => void;
  dot: (x: number, y: number, color?: string) => void;
  say: (s: string, x: number, y: number, color?: string, align?: CanvasTextAlign) => void;
  axes: () => void;
}

/** Feld mit x von −8 bis 8 und y von −5 bis 5, gleiche Einheit. */
function pen(v: View, r: Rect): Pen {
  const g = v.g;
  const s = Math.min(r.w / 16, r.h / 10);
  const X = (x: number) => r.x + r.w / 2 + x * s;
  const Y = (y: number) => r.y + r.h / 2 - y * s;
  const line: Pen['line'] = (a, b, color = v.th.muted, dash = false, width = 1.8) => {
    g.save();
    g.beginPath();
    g.moveTo(X(a[0]), Y(a[1]));
    g.lineTo(X(b[0]), Y(b[1]));
    g.strokeStyle = color;
    g.lineWidth = width;
    if (dash) g.setLineDash([5, 4]);
    g.stroke();
    g.restore();
  };
  return {
    X,
    Y,
    line,
    curve: (f, t0, t1, color, o = {}) => {
      g.save();
      g.beginPath();
      for (let i = 0; i <= 160; i++) {
        const [x, y] = f(t0 + ((t1 - t0) * i) / 160);
        if (i) g.lineTo(X(x), Y(y));
        else g.moveTo(X(x), Y(y));
      }
      g.strokeStyle = color;
      g.lineWidth = o.width ?? 2.4;
      if (o.dash) g.setLineDash([6, 5]);
      g.stroke();
      g.restore();
    },
    dot: (x, y, color = v.th.series[1]!) => {
      g.save();
      g.beginPath();
      g.arc(X(x), Y(y), 4.5, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
      g.restore();
    },
    say: (str, x, y, color = v.th.text, align = 'center') => text(v, str, X(x), Y(y), { size: 14, weight: 700, color, align, base: 'middle' }),
    axes: () => {
      line([-7.6, 0], [7.6, 0], v.th.axis, false, 1.2);
      line([0, -4.8], [0, 4.8], v.th.axis, false, 1.2);
      text(v, 'x', X(7.6), Y(0) - 10, { size: 13, color: v.th.muted, align: 'right' });
      text(v, 'y', X(0) + 8, Y(4.6), { size: 13, color: v.th.muted });
    },
  };
}

export function drawSketch(v: View, r: Rect, id: SketchId, data: Record<string, number> = {}): void {
  if (r.h < 70) return;
  panel(v, r, 0.03);
  const p = pen(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 });
  const [blue, red, green] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  const circ = (cx: number, cy: number, rad: number, color = blue, o?: { dash?: boolean; width?: number }) => p.curve((t) => [cx + rad * Math.cos(t), cy + rad * Math.sin(t)], 0, 2 * Math.PI, color, o);
  switch (id) {
    case 'value':
      p.axes();
      p.curve((t) => [t * 2, (t * t) / 1.6 - 2], -2.6, 2.6, blue);
      p.dot(2, -1.4, red);
      p.say('P(t)', 3.4, -1.7, red);
      p.say('t = ?', -4.5, -3.6, v.th.muted);
      return;
    case 'elim':
      p.axes();
      p.curve((t) => [6 * Math.cos(t), 3.4 * Math.sin(t)], 0, 2 * Math.PI, blue);
      p.say('a', 3, -0.8, v.th.text);
      p.say('b', -0.6, 1.8, v.th.text);
      p.line([0, 0], [6, 0], red, false, 2);
      p.line([0, 0], [0, 3.4], green, false, 2);
      return;
    case 'tocart':
    case 'topolar':
    case 'quadrant': {
      // Lage nur nach Quadranten: richtige Seite, aber immer 45° (verrät Winkel und Betrag nicht)
      const rad = ((data.phi ?? 45) * Math.PI) / 180;
      const sx = Math.sign(data.x !== undefined && data.phi === undefined ? data.x : Math.cos(rad)) || 1;
      const sy = Math.sign(data.y ?? Math.sin(rad)) || 1;
      const end = Math.atan2(sy, sx);
      p.axes();
      circ(0, 0, 3.4, v.th.grid, { dash: true, width: 1.4 });
      p.line([0, 0], [3.1 * sx, 3.1 * sy], blue, false, 2.6);
      const sweep = end < 0 ? end + 2 * Math.PI : end;
      p.curve((t) => [1.4 * Math.cos(t), 1.4 * Math.sin(t)], 0, sweep, green);
      p.line([3.1 * sx, 0], [3.1 * sx, 3.1 * sy], v.th.muted, true);
      p.say('φ', 2.2 * Math.cos(sweep / 2 - 0.15), 2.2 * Math.sin(sweep / 2 - 0.15), green);
      p.say('r', 1.1 * sx, 2.0 * sy, blue);
      p.say('P', 3.8 * sx, 3.5 * sy, red);
      p.dot(3.1 * sx, 3.1 * sy, red);
      if (id === 'quadrant') {
        p.say('I', 6, 3, v.th.muted);
        p.say('II', -6, 3, v.th.muted);
        p.say('III', -6, -3, v.th.muted);
        p.say('IV', 6, -3, v.th.muted);
      } else if (id === 'tocart') p.say('(x | y) = ?', -5.2 * sx, -2.4 * sy, v.th.text);
      else p.say('r = ?', -5.2 * sx, -2.4 * sy, v.th.text);
      return;
    }
    case 'rose':
      p.axes();
      circ(0, 0, 4.4, v.th.grid, { dash: true, width: 1.4 });
      // Nur ein Blatt: Die Anzahl ist gefragt
      p.curve((t) => [4.4 * Math.cos(3 * t) * Math.cos(t), 4.4 * Math.cos(3 * t) * Math.sin(t)], -Math.PI / 6, Math.PI / 6, blue);
      p.say('a·cos(kφ)', -4.6, 3.4, blue);
      p.say('?', -4.6, -2.8, red);
      return;
    case 'throw':
      p.line([-7.4, -3.8], [7.4, -3.8], v.th.axis, false, 2);
      p.curve((t) => [-7 + 14 * t, -3.8 + 26 * t * (1 - t)], 0, 1, blue);
      p.dot(-7, -3.8, red);
      p.line([-7, -3.8], [-5, -0.3], red, false, 2.4);
      p.say('v₀', -5.8, 0.4, red);
      p.say('α', -5.3, -3, v.th.text);
      p.say('W = ?', 0, -4.6, v.th.text);
      return;
    case 'domain':
      p.axes();
      if (data.which === 1) p.curve((t) => [t * 2.2, t * t * 0.9 - 1], -2.4, 2.4, v.th.muted, { dash: true, width: 1.8 });
      else if (data.which === 2) circ(0, 0, 3.6, v.th.muted, { dash: true, width: 1.8 });
      else p.curve((t) => [t, t * 0.6 - 0.5], -7, 7, v.th.muted, { dash: true, width: 1.8 });
      p.say('?', 5.6, 3.2, red);
      p.say('?', -5.6, -3.4, red);
      return;
    case 'speed':
      p.axes();
      p.curve((t) => [t * 2, (t * t) / 1.5 - 1], -2.4, 2.4, blue);
      p.dot(2, -0.33, red);
      p.line([2, -0.33], [4.6, 1.6], green, false, 2.6);
      p.line([4.6, 1.6], [3.9, 1.5], green, false, 2.6);
      p.line([4.6, 1.6], [4.3, 0.95], green, false, 2.6);
      p.say('v', 4.2, 2.4, green);
      p.say('|v| = ?', -4.4, -2.8, v.th.text);
      return;
    case 'slope': {
      const k = (data.c ?? 1) > 0 ? 1.1 : -1.6;
      const f = (t: number): [number, number] => [t * t * 1.6, t * t * t * 0.55 + k * t];
      // Seite und Richtung wie in der Aufgabe (steigend, fallend oder waagerecht), aber nicht der Wert
      const top = 3 * (data.k ?? 1) ** 2 + (data.c ?? 1);
      const size = top > 0 ? 1.5 : top < 0 ? 0.6 : Math.sqrt(-k / (3 * 0.55));
      const t0 = Math.sign(data.k ?? 1) * size;
      const at = f(t0);
      const m = (3 * 0.55 * t0 * t0 + k) / (2 * 1.6 * t0);
      p.axes();
      p.curve(f, -1.75, 1.75, blue);
      const w = 2.9 / Math.hypot(1, m);
      p.line([at[0] - w, at[1] - w * m], [at[0] + w, at[1] + w * m], green, true, 2);
      p.dot(at[0], at[1], red);
      p.say('dy/dx = ?', -4.4, 3.2, v.th.text);
      return;
    }
    case 'arc': {
      if (data.circle) {
        const end = ((data.angle ?? 90) * Math.PI) / 180;
        p.axes();
        circ(0, 0, 3.6, v.th.muted, { dash: true, width: 1.4 });
        p.curve((t) => [3.6 * Math.cos(t), 3.6 * Math.sin(t)], 0, end, red, { width: 3 });
        p.dot(3.6, 0, red);
        p.say('L = ?', -5.4, 3.2, v.th.text);
        return;
      }
      p.line([-7.4, -2.6], [7.4, -2.6], v.th.axis, false, 2);
      p.curve((t) => [-6.3 + 2 * (t - Math.sin(t)), -2.6 + 2 * (1 - Math.cos(t))], 0, 2 * Math.PI, red, { width: 3 });
      circ(0.0, -0.6, 2, v.th.muted, { dash: true, width: 1.4 });
      p.say('L = ?', 0, 3.4, v.th.text);
      return;
    }
    case 'whichcurve': {
      const g = v.g;
      g.save();
      g.fillStyle = withAlpha(blue, 0.1);
      g.beginPath();
      g.arc(p.X(0), p.Y(0), p.X(4.6) - p.X(0), 0, Math.PI * 2);
      g.fill();
      g.restore();
      p.axes();
      circ(0, 0, 4.6, v.th.grid, { dash: true, width: 1.4 });
      p.line([0, 0], [3.3, 3.2], blue);
      p.say('r(φ)', 4.8, 3.9, blue);
      p.say('?', -2.2, 1.6, red);
      return;
    }
  }
}
