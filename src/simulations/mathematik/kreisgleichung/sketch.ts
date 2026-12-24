/**
 * Schemazeichnung zu einer Übungsaufgabe: Kreis mit den Größen der Aufgabe,
 * aber ohne Zahlen und ohne die gesuchte Lage, damit die Skizze die Lösung
 * nicht verrät.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { panel, text, type View } from './common';

export type SketchId = 'centre' | 'radius' | 'point' | 'half' | 'complete' | 'line' | 'tangent' | 'length' | 'two' | 'bridge' | 'mast';

interface Pen {
  X: (x: number) => number;
  Y: (y: number) => number;
  s: number;
  circle: (x: number, y: number, r: number, color?: string, fill?: boolean) => void;
  line: (a: [number, number], b: [number, number], color?: string, dash?: boolean, width?: number) => void;
  dot: (x: number, y: number, color?: string) => void;
  say: (s: string, x: number, y: number, color?: string, align?: CanvasTextAlign) => void;
  rightAngle: (x: number, y: number, ux: number, uy: number, vx: number, vy: number) => void;
}

/** Zeichnet in einem Feld mit x von −8 bis 8 und y von −5 bis 5. */
function pen(v: View, r: Rect): Pen {
  const g = v.g;
  const s = Math.min(r.w / 16, r.h / 10);
  const X = (x: number) => r.x + r.w / 2 + x * s;
  const Y = (y: number) => r.y + r.h / 2 - y * s;
  const blue = v.th.series[0]!;
  return {
    X,
    Y,
    s,
    circle: (x, y, rad, color = blue, fill = true) => {
      g.save();
      g.beginPath();
      g.arc(X(x), Y(y), rad * s, 0, Math.PI * 2);
      if (fill) {
        g.fillStyle = withAlpha(color, 0.08);
        g.fill();
      }
      g.strokeStyle = color;
      g.lineWidth = 2.4;
      g.stroke();
      g.restore();
    },
    line: (a, b, color = v.th.muted, dash = false, width = 1.8) => {
      g.save();
      g.beginPath();
      g.moveTo(X(a[0]), Y(a[1]));
      g.lineTo(X(b[0]), Y(b[1]));
      g.strokeStyle = color;
      g.lineWidth = width;
      if (dash) g.setLineDash([5, 4]);
      g.stroke();
      g.restore();
    },
    dot: (x, y, color = blue) => {
      g.save();
      g.beginPath();
      g.arc(X(x), Y(y), 4, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
      g.restore();
    },
    say: (str, x, y, color = v.th.text, align = 'center') => text(v, str, X(x), Y(y), { size: 14, weight: 700, color, align, base: 'middle' }),
    rightAngle: (x, y, ux, uy, vx, vy) => {
      const k = 0.55;
      g.save();
      g.beginPath();
      g.moveTo(X(x + ux * k), Y(y + uy * k));
      g.lineTo(X(x + (ux + vx) * k), Y(y + (uy + vy) * k));
      g.lineTo(X(x + vx * k), Y(y + vy * k));
      g.strokeStyle = v.th.muted;
      g.lineWidth = 1.2;
      g.stroke();
      g.restore();
    },
  };
}

export function drawSketch(v: View, r: Rect, id: SketchId): void {
  if (r.h < 70) return;
  panel(v, r, 0.03);
  const p = pen(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 });
  const [blue, red, green] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  const axes = () => {
    p.line([-7.5, -4.6], [7.5, -4.6], v.th.axis, false, 1.2);
    p.line([-7.2, -4.9], [-7.2, 4.6], v.th.axis, false, 1.2);
    p.say('x', 7.6, -4, v.th.muted);
    p.say('y', -6.5, 4.4, v.th.muted);
  };
  switch (id) {
    case 'centre':
    case 'radius':
      axes();
      p.circle(0.5, 0, 3.8);
      p.dot(0.5, 0);
      p.say('M(?|?)', 0.5, -0.9, blue);
      p.line([0.5, 0], [3.2, 2.7], red, false, 2);
      p.say('r', 1.4, 1.8, red);
      return;
    case 'point':
      p.circle(-1.5, 0, 4);
      p.dot(-1.5, 0);
      p.say('M', -2.3, 0, blue);
      p.line([-1.5, 0], [1.3, 2.85], red);
      p.say('r', -0.6, 2, red);
      p.say('P?', 5.5, -2.5, v.th.text);
      p.say('d ⋛ r', 5.5, 1, v.th.muted);
      return;
    case 'half':
      p.circle(0, 0, 4.2);
      p.dot(0, 0);
      p.say('M', -0.8, -0.2, blue);
      p.line([0, 0], [2.6, 0], red, true);
      p.line([2.6, 0], [2.6, 3.3], red, true);
      p.line([0, 0], [2.6, 3.3], v.th.text);
      p.rightAngle(2.6, 0, -1, 0, 0, 1);
      p.say('Δx', 1.3, -0.7, red);
      p.say('Δy', 3.4, 1.6, red);
      p.say('r', 0.8, 2, v.th.text);
      return;
    case 'complete': {
      const side = 6;
      const box = (x: number, y: number, w: number, h: number, c: string, a: number) => {
        v.g.save();
        v.g.fillStyle = withAlpha(c, a);
        v.g.strokeStyle = c;
        v.g.lineWidth = 1.4;
        v.g.fillRect(p.X(x), p.Y(y + h), w * p.s, h * p.s);
        v.g.strokeRect(p.X(x), p.Y(y + h), w * p.s, h * p.s);
        v.g.restore();
      };
      box(-side / 2 - 1, -2, side - 1.6, side - 1.6, blue, 0.18);
      box(side / 2 - 2.6, -2, 1.6, side - 1.6, green, 0.3);
      box(-side / 2 - 1, -3.6, side - 1.6, 1.6, green, 0.3);
      box(side / 2 - 2.6, -3.6, 1.6, 1.6, red, 0.1);
      p.say('x²', -1.8, 0.2);
      p.say('?', 1.2, -2.8, red);
      p.say('x² + Dx → (x + D/2)²', 0, 3.8, v.th.muted);
      return;
    }
    case 'line':
      p.circle(0, 0, 3.4);
      p.dot(0, 0);
      p.say('M', -0.7, -0.4, blue);
      p.line([-6, -0.2], [2.4, 4.6], green, false, 2);
      p.line([-4.6, 3.4], [6, 3.4], red, false, 2);
      p.line([-5, -4.5], [6.5, -1.2], v.th.muted, false, 2);
      p.say('g₁', 2.8, 4.4, green, 'left');
      p.say('g₂', 6.6, 3.4, red, 'left');
      p.say('g₃', 6.9, -1.1, v.th.muted, 'left');
      return;
    case 'tangent':
    case 'length': {
      p.circle(-2, 0, 3.6);
      p.dot(-2, 0);
      p.say('M', -2.8, -0.2, blue);
      if (id === 'tangent') {
        p.line([-2, 0], [0.16, 2.88], red);
        p.line([-3.2, 5.4], [5.6, -1.2], green, false, 2.2);
        p.rightAngle(0.16, 2.88, -0.6, -0.8, 0.8, -0.6);
        p.dot(0.16, 2.88, green);
        p.say('T', 0.7, 3.6, green);
        p.say('r', -0.5, 1.2, red);
        return;
      }
      // Tangente von P: Berührpunkt B mit |MB| = 3,6 und |MP| = 7
      const bx = -2 + (3.6 * 3.6) / 7;
      const by = (3.6 * Math.sqrt(7 * 7 - 3.6 * 3.6)) / 7;
      p.line([-2, 0], [5, 0], v.th.muted, true);
      p.line([-2, 0], [bx, by], red);
      p.line([bx, by], [5, 0], green, false, 2.4);
      p.dot(bx, by, green);
      p.dot(5, 0, red);
      p.say('B', bx - 0.1, by + 0.8, green);
      p.say('P', 5.7, 0, red);
      p.say('r', -1.6, 1.8, red);
      p.say('t = ?', 3.1, by / 2 + 1.1, green);
      p.say('d', 1.6, -0.7, v.th.muted);
      return;
    }
    case 'two':
      p.circle(-2, 0, 3.2);
      p.circle(3.2, 0.4, 2, red);
      p.dot(-2, 0);
      p.dot(3.2, 0.4, red);
      p.line([-2, 0], [3.2, 0.4], v.th.muted, true);
      p.say('M₁', -2.4, -0.9, blue);
      p.say('M₂', 3.6, -0.5, red);
      p.say('D = ?', 0.6, 0.9, v.th.text);
      p.say('r₁, r₂', -2, -4.2, v.th.muted);
      return;
    case 'bridge': {
      const g = v.g;
      g.save();
      g.beginPath();
      g.arc(p.X(0), p.Y(-3.5), 6.5 * p.s, Math.PI + 0.3947, 2 * Math.PI - 0.3947);
      g.strokeStyle = v.th.series[3]!;
      g.lineWidth = 3;
      g.stroke();
      g.restore();
      p.line([-7, -1], [7, -1], v.th.axis, false, 2);
      p.line([0, -1], [0, 3], red, true);
      p.say('h', 0.6, 1.2, red);
      p.say('s', 0, -2, v.th.text);
      p.line([-6, -1.5], [6, -1.5], v.th.muted);
      p.say('r = ?', 3.8, 3.6, blue);
      return;
    }
    case 'mast':
      axes();
      p.line([-3, -2], [4, 2], red, true);
      p.dot(-3, -2);
      p.dot(4, 2, red);
      p.say('M', -3, -3.1, blue);
      p.say('H', 4, 3.1, red);
      p.say('d = ?', -0.3, 1.2, v.th.text);
      return;
  }
}
