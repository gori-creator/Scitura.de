/** Skizzen der Übungsaufgaben: genau zu den Zahlen der Aufgabe. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heights, type Sketch } from './tasks';
import { dot, line, paper, tag, type View } from '../../../sim-core/math-view';

export function drawSketch(v: View, box: Rect, s: Sketch): void {
  if (box.w < 60 || box.h < 40) return;
  const { g, th } = v;
  const ask = th.series[1]!;
  const c = th.series[0]!;
  const r = { x: box.x + 4, y: box.y + 4, w: box.w - 8, h: box.h - 8 };
  if (s.kind === 'bars') {
    const top = Math.max(1, ...s.v);
    const low = Math.min(0, ...s.v);
    const end = s.dt * (s.line ? s.v.length - 1 : s.v.length);
    const p = paper(v, r, [-end * 0.1, end * 1.12], [low - (top - low) * (low < 0 ? 0.12 : 0.34), top + (top - low) * 0.2], { xName: s.unit === 'm/s' ? 't in s' : s.unit ? 't in min' : 'x', yName: s.unit, tick: undefined });
    if (s.line) {
      s.v.forEach((y, i) => {
        line(v, p.X(i * s.dt), p.Y(0), p.X(i * s.dt), p.Y(y), c, 1.4, [4, 4]);
        dot(v, p.X(i * s.dt), p.Y(y), 5, c);
      });
      return;
    }
    s.v.forEach((y, i) => {
      const color = y < 0 ? ask : c;
      const [a, b] = [p.X(i * s.dt), p.X((i + 1) * s.dt)];
      g.fillStyle = withAlpha(color, 0.32);
      g.fillRect(a, Math.min(p.Y(0), p.Y(y)), b - a, Math.abs(p.Y(y) - p.Y(0)));
      g.strokeStyle = color;
      g.lineWidth = 1.4;
      g.strokeRect(a, Math.min(p.Y(0), p.Y(y)), b - a, Math.abs(p.Y(y) - p.Y(0)));
      if (!s.unit) tag(v, `${y}`, (a + b) / 2, (p.Y(0) + p.Y(y)) / 2, p.r, { size: 14, color });
    });
    return;
  }
  const f = (x: number) => s.c[0] * x * x + s.c[1] * x + s.c[2];
  const ys = Array.from({ length: 41 }, (_, i) => f(s.a + ((s.b - s.a) * i) / 40));
  const hi = Math.max(0.5, ...ys);
  const lo = Math.min(0, ...ys);
  const w = s.b - s.a;
  const p = paper(v, r, [Math.min(0, s.a) - w * 0.12, s.b + w * 0.16], [lo - (hi - lo) * (lo < 0 ? 0.14 : 0.34), hi + (hi - lo) * 0.2], { grid: !s.bare, numbers: !s.bare });
  const dx = w / s.n;
  if (s.sum)
    heights(s.c, s.a, s.b, s.n, s.sum).forEach((h, i) => {
      const [x0, x1] = [p.X(s.a + i * dx), p.X(s.a + (i + 1) * dx)];
      g.fillStyle = withAlpha(c, 0.18);
      g.fillRect(x0, p.Y(h), x1 - x0, p.Y(0) - p.Y(h));
      g.strokeStyle = withAlpha(c, 0.7);
      g.lineWidth = 1;
      g.strokeRect(x0, p.Y(h), x1 - x0, p.Y(0) - p.Y(h));
    });
  if (s.shade) {
    const part = (sign: 1 | -1, color: string) => {
      g.beginPath();
      g.moveTo(p.X(s.a), p.Y(0));
      for (let i = 0; i <= 80; i++) {
        const x = s.a + (w * i) / 80;
        g.lineTo(p.X(x), p.Y(sign > 0 ? Math.max(0, f(x)) : Math.min(0, f(x))));
      }
      g.lineTo(p.X(s.b), p.Y(0));
      g.closePath();
      g.fillStyle = withAlpha(color, 0.35);
      g.fill();
    };
    part(1, th.series[2]!);
    part(-1, ask);
  }
  if (!s.sum && s.n > 1) for (let i = 0; i <= s.n; i++) line(v, p.X(s.a + i * dx), p.Y(0), p.X(s.a + i * dx), p.Y(f(s.a + i * dx)), c, 1.3, [4, 4]);
  p.curve(f, th.text, 3, s.a, s.b);
  // Frage dorthin, wo der Graph Platz lässt: bei fallenden Graphen rechts, bei der Breite unter den Streifen
  if (s.ask?.startsWith('Δx')) tag(v, s.ask, p.X(s.a + dx / 2), p.Y(0) + 15, { ...p.r, h: p.r.h + 10 }, { size: 16, color: ask });
  else if (s.ask) tag(v, s.ask, p.X(s.a + w * (f(s.b) < f(s.a) ? 0.78 : 0.3)), p.Y(hi) + 4, p.r, { size: 17, color: ask });
}
