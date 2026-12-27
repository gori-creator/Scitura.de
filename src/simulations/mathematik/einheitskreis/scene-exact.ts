/** „Besondere Winkel“: 45° aus dem halben Quadrat, 30° und 60° aus dem halben gleichseitigen Dreieck, dazu der Kranz. */
import { formatPiFraction, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { exactTrig, SPECIAL_ANGLES, tanDefined } from './model';
import { angleMark, arc, cards, disk, dot, line, measure, split, tag, type View } from './ui';

export type ExactKind = '45' | '30' | '60' | 'all';

export interface ExactState {
  kind: ExactKind;
  /** gewählter Winkel im Kranz */
  deg: number;
  secret: boolean;
  focus: number | null;
}

/** Antippbarer Punkt im Kranz. */
export interface Spot {
  deg: number;
  x: number;
  y: number;
}

function panel(v: View, r: Rect, title: string): Rect {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.08 : 0.04);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.1);
  g.stroke();
  g.restore();
  tag(v, title, r.x + r.w / 2, r.y + 14, r, { size: 12.5, color: v.th.muted });
  return { x: r.x + 6, y: r.y + 26, w: r.w - 12, h: r.h - 32 };
}

/** Passt ein Vieleck (Einheiten, y nach oben) mit Rändern in r ein. */
function fit(r: Rect, pts: [number, number][], margin: { l: number; r: number; t: number; b: number }) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  const k = Math.max(1, Math.min((r.w - margin.l - margin.r) / w, (r.h - margin.t - margin.b) / h));
  const ox = r.x + margin.l + (r.w - margin.l - margin.r - w * k) / 2 - Math.min(...xs) * k;
  const oy = r.y + margin.t + (r.h - margin.t - margin.b - h * k) / 2 + Math.max(...ys) * k;
  return { P: (x: number, y: number): [number, number] => [ox + x * k, oy - y * k], k };
}

function polygon(v: View, pts: [number, number][], fill: string, stroke: string, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = stroke;
  g.setLineDash(dash);
  g.stroke();
  g.restore();
}

function rightAngle(v: View, x: number, y: number, dx: number, dy: number): void {
  line(v, x + dx, y, x + dx, y + dy, v.th.muted, 1.5);
  line(v, x + dx, y + dy, x, y + dy, v.th.muted, 1.5);
}

/** Ausgangsfigur: Quadrat mit Diagonale bzw. halbiertes gleichseitiges Dreieck. */
function drawFigure(v: View, r: Rect, kind: ExactKind, secret: boolean): void {
  const th = v.th;
  const half = withAlpha(th.series[3]!, 0.2);
  const ghost = withAlpha(th.text, 0.03);
  const inner = panel(v, r, kind === '45' ? v.say('Halbes Quadrat', 'Half a square') : v.say('Halbes gleichseitiges Dreieck', 'Half an equilateral triangle'));
  if (kind === '45') {
    const { P, k } = fit(inner, [[0, 0], [1, 1]], { l: 20, r: 34, t: 10, b: 24 });
    polygon(v, [P(0, 0), P(0, 1), P(1, 1)], ghost, th.muted, [5, 4]);
    polygon(v, [P(0, 0), P(1, 0), P(1, 1)], half, th.text);
    rightAngle(v, ...P(1, 0), -10, -10);
    angleMark(v, ...P(0, 0), Math.min(30, k * 0.24), Math.PI / 4, th.series[3]!, '45°', inner);
    tag(v, '1', ...((p) => [p[0], p[1] + 14] as const)(P(0.5, 0)), inner);
    tag(v, '1', ...((p) => [p[0] + 14, p[1]] as const)(P(1, 0.5)), inner);
    tag(v, secret ? '?' : '√2', ...((p) => [p[0] - 14, p[1] - 10] as const)(P(0.5, 0.5)), inner, { color: th.series[4]! });
    return;
  }
  const h = Math.sqrt(3) / 2;
  const { P, k } = fit(inner, [[0, 0], [1, h]], { l: 20, r: 20, t: 8, b: 24 });
  polygon(v, [P(0.5, h), P(1, 0), P(0.5, 0)], ghost, th.muted, [5, 4]);
  polygon(v, [P(0, 0), P(0.5, 0), P(0.5, h)], half, th.text);
  rightAngle(v, ...P(0.5, 0), -10, -10);
  angleMark(v, ...P(0, 0), Math.min(28, k * 0.18), Math.PI / 3, th.series[3]!, '60°', inner);
  // Winkel 30° an der Spitze
  const [tx, ty] = P(0.5, h);
  const r30 = Math.min(44, k * 0.3);
  arc(v, tx, ty, r30, (4 * Math.PI) / 3, (3 * Math.PI) / 2, th.series[2]!, 2);
  tag(v, '30°', tx - r30 * 0.42, ty + r30 + 12, inner, { color: th.series[2]!, size: 12.5 });
  tag(v, '1/2', ...((p) => [p[0], p[1] + 14] as const)(P(0.25, 0)), inner);
  tag(v, '1', ...((p) => [p[0] - 14, p[1] - 6] as const)(P(0.25, h / 2)), inner);
  tag(v, secret ? '?' : '√3/2', ...((p) => [p[0] + 8, p[1]] as const)(P(0.5, h * 0.45)), inner, { color: th.series[4]!, align: 'left' });
}

/** Dasselbe Dreieck mit Hypotenuse 1 am Einheitskreis. */
function drawOnCircle(v: View, r: Rect, kind: ExactKind, secret: boolean): void {
  const th = v.th;
  const deg = Number(kind);
  const inner = panel(v, r, v.say('Am Einheitskreis', 'On the unit circle'));
  const R = Math.max(1, Math.min(inner.w - 74, inner.h - 44));
  const ox = inner.x + 18 + Math.max(0, (inner.w - 74 - R) / 2);
  const oy = inner.y + inner.h - 26 - Math.max(0, (inner.h - 44 - R) / 2);
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  line(v, ox - 10, oy, ox + R + 14, oy, th.axis, 1.4);
  line(v, ox, oy + 10, ox, oy - R - 10, th.axis, 1.4);
  arc(v, ox, oy, R, 0, Math.PI / 2, th.muted, 2.5);
  polygon(v, [[ox, oy], [ox + R * c, oy], [ox + R * c, oy - R * s]], withAlpha(th.series[3]!, 0.2), th.text);
  line(v, ox, oy, ox + R * c, oy, th.series[0]!, 4.5);
  line(v, ox + R * c, oy, ox + R * c, oy - R * s, th.series[1]!, 4.5);
  rightAngle(v, ox + R * c, oy, -9, -9);
  angleMark(v, ox, oy, Math.min(30, R * 0.2), a, th.series[3]!, `${deg}°`, inner);
  dot(v, ox + R * c, oy - R * s, 6, th.text);
  tag(v, '1', ox + (R * c) / 2 - s * 14, oy - (R * s) / 2 - c * 14, inner);
  tag(v, secret ? '?' : exactTrig(deg, 'cos')!, ox + (R * c) / 2, oy + 14, inner, { color: th.series[0]! });
  tag(v, secret ? '?' : exactTrig(deg, 'sin')!, ox + R * c + 9, oy - (R * s) / 2, inner, { color: th.series[1]!, align: 'left' });
}

function drawWreath(v: View, r: Rect, s: ExactState): Spot[] {
  const th = v.th;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.max(1, Math.min(r.w / 2 - 44, r.h / 2 - 32));
  disk(v, cx, cy, R, { labels: false, axes: 1.06 });
  const a = (s.deg * Math.PI) / 180;
  const px = cx + R * Math.cos(a);
  const py = cy - R * Math.sin(a);
  // Koordinaten des gewählten Punkts
  line(v, cx, cy, px, cy, th.series[0]!, 4.5);
  line(v, px, cy, px, py, th.series[1]!, 4.5);
  line(v, cx, cy, px, py, th.text, 2);
  angleMark(v, cx, cy, Math.min(28, R * 0.18), a, th.series[3]!, '', r);
  const inside = R >= 165;
  const spots: Spot[] = [];
  for (const d of SPECIAL_ANGLES) {
    const t = (d * Math.PI) / 180;
    const x = cx + R * Math.cos(t);
    const y = cy - R * Math.sin(t);
    spots.push({ deg: d, x, y });
    const sel = d === s.deg;
    const color = d % 90 === 0 ? th.series[4]! : d % 45 === 0 ? th.series[2]! : th.series[0]!;
    line(v, cx + (R - 9) * Math.cos(t), cy - (R - 9) * Math.sin(t), x, y, withAlpha(color, 0.7), 2);
    dot(v, x, y, sel ? 9 : s.focus === d ? 8 : 6, sel ? th.text : color);
    const w = measure(v, `${d}°`, 12.5, sel ? 750 : 600);
    const lx = x + Math.cos(t) * (10 + w / 2);
    const ly = y - Math.sin(t) * 17;
    tag(v, `${d}°`, lx, ly, r, { size: 12.5, weight: sel ? 750 : 600, color: sel ? th.text : color });
    if (inside && !sel && !s.secret && d % 90 !== 0) {
      const rt = formatPiFraction(t)!;
      tag(v, rt, cx + (R - 30) * Math.cos(t), cy - (R - 30) * Math.sin(t), r, { size: 11.5, color: th.muted });
    }
  }
  return spots;
}

export function drawExact(v: View, W: number, H: number, s: ExactState): Spot[] {
  const { scene, side } = split(W, H, 0.64, 0.6);
  const th = v.th;
  if (s.kind === 'all') {
    const spots = drawWreath(v, scene, s);
    const t = (fn: 'sin' | 'cos' | 'tan') => (s.secret ? '= ?' : fn === 'tan' && !tanDefined(s.deg) ? v.say('ist nicht definiert', 'is undefined') : `= ${exactTrig(s.deg, fn)!}`);
    const rad = formatPiFraction((s.deg * Math.PI) / 180)!;
    cards(v, side, [
      {
        title: `α = ${s.deg}° ≙ ${s.secret ? '?' : rad}`,
        accent: th.series[3]!,
        rows: [
          { text: `cos α ${t('cos')}`, color: th.series[0]!, bold: true, big: true },
          { text: `sin α ${t('sin')}`, color: th.series[1]!, bold: true, big: true },
          { text: `tan α ${t('tan')}`, color: th.series[2]!, bold: true },
        ],
      },
      {
        title: v.say('Merkreihe für den Sinus', 'A pattern for the sine'),
        accent: th.muted,
        rows: [
          { text: '0°, 30°, 45°, 60°, 90°', bold: true },
          { text: s.secret ? '√?/2' : '√0/2, √1/2, √2/2, √3/2, √4/2' },
          { text: v.say('Tippe einen Punkt an.', 'Tap a point.'), muted: true, optional: true },
        ],
      },
    ]);
    return spots;
  }
  const stacked = scene.w < scene.h * 1.15;
  const gap = 6;
  const a: Rect = stacked ? { x: scene.x + 6, y: 6, w: scene.w - 12, h: (scene.h - 3 * gap) / 2 } : { x: 8, y: 8, w: (scene.w - 3 * gap) / 2, h: scene.h - 16 };
  const b: Rect = stacked ? { ...a, y: a.y + a.h + gap } : { ...a, x: a.x + a.w + gap };
  drawFigure(v, a, s.kind, s.secret);
  drawOnCircle(v, b, s.kind, s.secret);
  const q = (text: string) => (s.secret ? '?' : text);
  const deg = Number(s.kind);
  const steps =
    s.kind === '45'
      ? [
          { text: v.say('Quadrat mit der Seite 1, Satz des Pythagoras:', 'Square with side 1, Pythagoras:'), muted: true },
          { text: s.secret ? 'd² = 1² + 1², d = ?' : 'd² = 1² + 1² = 2, d = √2' },
          { text: v.say('Alle Seiten durch √2 teilen, damit die Hypotenuse 1 ist:', 'Divide all sides by √2 so the hypotenuse is 1:'), muted: true },
          { text: `1 : √2 = ${q('√2/2 ≈ ' + v.fmt.num(Math.SQRT2 / 2, 3))}` },
        ]
      : [
          { text: v.say('Alle Seiten 1. Die Höhe halbiert die Grundseite:', 'All sides 1. The height halves the base:'), muted: true },
          { text: 'h² + (1/2)² = 1²' },
          { text: s.secret ? 'h² = ?' : 'h² = 1 − 1/4 = 3/4' },
          { text: `h = ${q('√3/2 ≈ ' + v.fmt.num(Math.sqrt(3) / 2, 3))}` },
          ...(s.kind === '30'
            ? [{ text: v.say('Der Winkel 30° liegt an der Spitze: umdrehen und anlegen.', 'The 30° angle is at the top: turn the triangle.'), muted: true, optional: true }]
            : []),
        ];
  cards(v, side, [
    { title: v.say(`Herleitung für ${s.kind}°`, `Derivation for ${s.kind}°`), accent: th.series[3]!, rows: steps },
    {
      title: v.say('Ergebnis', 'Result'),
      accent: th.series[2]!,
      rows: (['sin', 'cos', 'tan'] as const).map((fn, i) => ({ text: `${fn} ${deg}° = ${q(exactTrig(deg, fn)!)}`, color: [th.series[1]!, th.series[0]!, th.series[2]!][i]!, bold: true, big: fn !== 'tan' })),
    },
  ]);
  return [];
}
