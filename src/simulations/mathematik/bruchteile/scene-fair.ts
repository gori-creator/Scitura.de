/** „Ist das wirklich ein Viertel?“: Figur beurteilen, dann Teile vergleichen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { area as size, coloredShare, FAIR_CASES, isQuarter, type FairCase, type Point } from './fair';
import { box } from './food';
import { inset } from './layout';
import { shadowOn, tag, write, type Block, type View } from './ui';

export interface FairState {
  nr: number;
  answer: '0' | 'ja' | 'nein';
  /** Fortschritt beim Übereinanderlegen (0…1) */
  move: number;
}

const centroid = (p: readonly Point[]): Point => {
  let x = 0;
  let y = 0;
  let a = 0;
  p.forEach(([px, py], i) => {
    const [qx, qy] = p[(i + 1) % p.length]!;
    const c = px * qy - qx * py;
    a += c;
    x += (px + qx) * c;
    y += (py + qy) * c;
  });
  return [x / (3 * a), y / (3 * a)];
};

function path(g: CanvasRenderingContext2D, pts: readonly Point[], X: (x: number) => number, Y: (y: number) => number): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
  g.closePath();
}

const inside = (p: readonly Point[], x: number, y: number): boolean => {
  let hit = false;
  p.forEach(([ax, ay], i) => {
    const [bx, by] = p[(i + 1) % p.length]!;
    if (ay > y !== by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay)) hit = !hit;
  });
  return hit;
};

/** Platz für die Nummer: Schwerpunkt, bei Winkelformen der nächste Punkt im Inneren. */
function labelPoint(p: readonly Point[]): Point {
  const c = centroid(p);
  if (inside(p, c[0], c[1])) return c;
  let best: Point = c;
  let dist = Infinity;
  for (let x = 0.5; x < 4; x += 0.5)
    for (let y = 0.5; y < 4; y += 0.5) {
      const d = Math.hypot(x - c[0], y - c[1]);
      if (d < dist && inside(p, x, y)) [best, dist] = [[x, y], d];
    }
  return best;
}

/** Figur auf einem Blatt Papier; `colors` färbt die gefärbten Teile. */
export function drawFigure(v: View, r: Rect, c: FairCase, o: { grid?: boolean } = {}): { X: (x: number) => number; Y: (y: number) => number } {
  const g = v.g;
  const u = Math.min(r.w, r.h) / 4;
  const x0 = r.x + (r.w - 4 * u) / 2;
  const top = c.outline === 'triangle' ? 4 - 2 * Math.sqrt(3) : 0;
  const y0 = r.y + (r.h - (4 - top) * u) / 2 - top * u;
  const X = (x: number) => x0 + x * u;
  const Y = (y: number) => y0 + y * u;
  c.parts.forEach((p, i) => {
    g.save();
    path(g, p, X, Y);
    shadowOn(v, 6, 3);
    g.fillStyle = v.th.bg;
    g.fill();
    g.shadowColor = 'transparent';
    if (c.colored.includes(i)) {
      g.fillStyle = v.th.series[3]!;
      g.fill();
    }
    g.restore();
  });
  if (o.grid && c.outline === 'square') {
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 1; k < 4; k++) {
      g.moveTo(X(k), Y(0));
      g.lineTo(X(k), Y(4));
      g.moveTo(X(0), Y(k));
      g.lineTo(X(4), Y(k));
    }
    g.stroke();
  }
  for (const p of c.parts) {
    path(g, p, X, Y);
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.5;
    g.stroke();
  }
  return { X, Y };
}

export function drawFair(v: View, areaR: Rect, s: FairState): void {
  const c = FAIR_CASES[s.nr - 1]!;
  const g = v.g;
  const a = inset(areaR, 14);
  const open = s.answer !== '0';
  const figure: Rect = { x: a.x, y: a.y + 4, w: a.w, h: open ? a.h * 0.58 : a.h - 8 };
  box(v, inset({ x: figure.x + (figure.w - Math.min(figure.w, figure.h)) / 2, y: figure.y, w: Math.min(figure.w, figure.h), h: figure.h }, 0), v.th.dark ? '#2b3342' : '#eef1f6');
  const { X, Y } = drawFigure(v, inset(figure, 16), c, { grid: open });
  if (!open) return;
  // Die übrigen Teile wandern auf das gefärbte: passen sie darauf?
  const home = centroid(c.parts[c.colored[0]!]!);
  c.parts.forEach((p, i) => {
    if (!c.overlay || c.colored.includes(i)) return;
    const from = centroid(p);
    const t = s.move;
    let moved: Point[];
    if (c.overlay === 'spin') {
      let turn = Math.atan2(home[1] - 2, home[0] - 2) - Math.atan2(from[1] - 2, from[0] - 2);
      turn = Math.atan2(Math.sin(turn), Math.cos(turn)) * t;
      moved = p.map(([x, y]) => [2 + (x - 2) * Math.cos(turn) - (y - 2) * Math.sin(turn), 2 + (x - 2) * Math.sin(turn) + (y - 2) * Math.cos(turn)]);
    } else {
      const turn = c.overlay === 'flip' ? Math.PI * t : 0;
      const cx = from[0] + (home[0] - from[0]) * t;
      const cy = from[1] + (home[1] - from[1]) * t;
      moved = p.map(([x, y]) => [cx + (x - from[0]) * Math.cos(turn) - (y - from[1]) * Math.sin(turn), cy + (x - from[0]) * Math.sin(turn) + (y - from[1]) * Math.cos(turn)]);
    }
    g.save();
    path(g, moved, X, Y);
    g.setLineDash([7, 5]);
    g.strokeStyle = v.th.series[i % 2 === 0 ? 0 : 1]!;
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();
  });
  // Nummern der Teile (wie bei den Balken)
  c.parts.forEach((p, i) => {
    const [lx, ly] = labelPoint(p);
    tag(v, String(i + 1), X(lx), Y(ly), { size: 12 });
  });
  // Größen der Teile als Balken
  const bars: Rect = { x: a.x, y: figure.y + figure.h + 10, w: a.w, h: a.y + a.h - figure.y - figure.h - 10 };
  box(v, bars, v.th.bg);
  const total = c.parts.reduce((x, p) => x + size(p), 0);
  const max = Math.max(...c.parts.map(size), total / 4);
  const rows = c.parts.length;
  const lh = Math.min(24, (bars.h - 10) / rows);
  const labelW = 112;
  const barW = bars.w - labelW - 20;
  const y0 = bars.y + (bars.h - lh * rows) / 2;
  c.parts.forEach((p, i) => {
    const y = y0 + i * lh;
    const value = c.outline === 'square' ? `${v.fmt.num(size(p), 1)} ${v.say('Kästchen', size(p) === 1 ? 'square' : 'squares')}` : `${v.fmt.num((size(p) / total) * 100, 0)} %`;
    write(v, `${i + 1}:  ${value}`, bars.x + 8, y + lh / 2, { size: 12.5, align: 'left', maxW: labelW - 8 });
    g.fillStyle = c.colored.includes(i) ? v.th.series[3]! : withAlpha(v.th.muted, 0.45);
    roundRect(g, bars.x + labelW, y + 2, (barW * size(p)) / max, lh - 4, 4);
    g.fill();
  });
  // Marke für ein Viertel
  const xq = bars.x + labelW + (barW * total) / 4 / max;
  g.save();
  g.setLineDash([5, 4]);
  g.strokeStyle = v.th.series[2]!;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(xq, y0 - 4);
  g.lineTo(xq, y0 + lh * rows + 4);
  g.stroke();
  g.restore();
  tag(v, '1/4', xq, y0 - 8, { size: 12, color: v.th.series[2] });
}

export function fairPanel(v: View, s: FairState): Block[] {
  const c = FAIR_CASES[s.nr - 1]!;
  const say = v.say;
  const blocks: Block[] = [
    { t: 'text', text: say(`Fall ${s.nr} von ${FAIR_CASES.length}`, `Case ${s.nr} of ${FAIR_CASES.length}`), size: 13, color: v.th.muted },
    { t: 'text', text: say('Ist die Farbfläche genau ein Viertel?', 'Is the coloured part exactly a quarter?'), size: 19, weight: 800 },
    {
      t: 'chips',
      chips: [
        { id: 'fa:ja', label: say('Ja', 'Yes'), active: s.answer === 'ja' },
        { id: 'fa:nein', label: say('Nein', 'No'), active: s.answer === 'nein' },
      ],
    },
  ];
  if (s.answer !== '0') {
    const yes = isQuarter(c);
    const right = (s.answer === 'ja') === yes;
    blocks.push(
      { t: 'text', text: right ? say('✓ Richtig!', '✓ Correct!') : say('✗ Noch nicht.', '✗ Not quite.'), size: 18, weight: 800, color: v.th.series[right ? 2 : 1] },
      { t: 'text', text: `${yes ? say('Ja, ein Viertel.', 'Yes, a quarter.') : say(`Nein, es sind ${v.fmt.num(coloredShare(c) * 100, 0)} %, nicht 25 %.`, `No, it is ${v.fmt.num(coloredShare(c) * 100, 0)} %, not 25 %.`)} ${c.why[v.lang]}`, size: 14.5 },
      { t: 'chips', chips: [{ id: 'fc:next', label: say('Nächste Figur ▶', 'Next figure ▶'), color: v.th.series[2] }] },
    );
  }
  return blocks;
}
