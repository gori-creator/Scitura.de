/** „Gleichung lösen“: sin x = k im Intervall, mit Einheitskreis. */
import { drawCard, formatPiFraction, withAlpha, type Rect } from '../../../sim-core';
import { solveSine } from './model';
import { piTicks } from './scene-read';
import { badge, chart, dot, infoCard, label, line, span, type Row, type View } from './ui';

export interface SolveState {
  k: number;
  lo: number;
  hi: number;
  step: number;
  secret: boolean;
}

const U = Math.PI / 12;

/** Exakt bei den bekannten Werten (0, ±1/2, ±1), sonst gerundet mit „≈“. */
export function angle(v: Pick<View, 'fmt'>, x: number, k: number): { eq: string; text: string } {
  const exact = [0, 0.5, 1].some((e) => Math.abs(Math.abs(k) - e) < 1e-9) ? formatPiFraction(x) : null;
  return exact ? { eq: '=', text: exact } : { eq: '≈', text: v.fmt.num(x, 2) };
}

function drawGraph(v: View, R: Rect, s: SolveState): void {
  const th = v.th;
  const x1 = Math.asin(Math.max(-1, Math.min(1, s.k)));
  const from = Math.min(s.lo, Math.abs(s.k) <= 1 && s.step >= 1 ? x1 : s.lo) - 0.3;
  const to = s.hi + 0.3;
  const unit = (to - from) / U;
  const c = chart(v, R, {
    x: [from, to],
    y: [-1.75, 1.75],
    xTicks: piTicks(from / U, to / U, unit > 44 ? 12 : 6).map(([k, t]) => [k * U, t]),
    yTicks: [-1, -0.5, 0, 0.5, 1].map((y) => [y, v.fmt.num(y)]),
    xName: 'x',
  });
  const g = v.g;
  g.fillStyle = withAlpha(th.series[0]!, 0.07);
  g.fillRect(c.X(s.lo), c.r.y, c.X(s.hi) - c.X(s.lo), c.r.h);
  line(v, c.X(s.lo), c.r.y, c.X(s.lo), c.r.y + c.r.h, th.series[0]!, 1.2, [3, 4]);
  line(v, c.X(s.hi), c.r.y, c.X(s.hi), c.r.y + c.r.h, th.series[0]!, 1.2, [3, 4]);
  c.curve(Math.sin, th.series[0]!, 3.2);
  const color = th.series[3]!;
  if (Math.abs(s.k) <= 1.7) line(v, c.r.x, c.Y(s.k), c.r.x + c.r.w, c.Y(s.k), color, 2.4);
  badge(v, `y = ${v.fmt.num(s.k)}`, c.r.x + c.r.w, c.Y(s.k) + (s.k < 0 ? 13 : -13), color, { hi: c.r.x + c.r.w });
  if (s.secret || s.step < 1 || Math.abs(s.k) > 1 + 1e-9) return;
  const x2 = Math.PI - x1;
  const sols = s.step >= 3 ? solveSine(s.k, s.lo, s.hi) : s.step === 2 ? [x1, x2] : [x1];
  if (s.step >= 2) {
    // Symmetrie zur Stelle π/2
    line(v, c.X(Math.PI / 2), c.r.y + 4, c.X(Math.PI / 2), c.Y(0), th.series[4]!, 1.6, [6, 4]);
    badge(v, v.say('Achse π/2', 'axis π/2'), c.X(Math.PI / 2), c.r.y + 9, th.series[4]!, { size: 11.5, lo: c.r.x, hi: c.r.x + c.r.w });
    const y = c.Y(1.32);
    if (Math.abs(x2 - x1) > 0.05) span(v, c.X(x1), y, c.X(x2), y, th.series[4]!);
  }
  const names = new Map<string, number>();
  const sorted = [...sols].sort((a, b) => a - b);
  let lastRight = [-1e9, -1e9];
  sorted.forEach((x, i) => {
    const inside = x >= s.lo - 1e-9 && x <= s.hi + 1e-9;
    line(v, c.X(x), c.Y(s.k), c.X(x), c.Y(0), th.series[1]!, 1.6, [3, 3]);
    dot(v, c.X(x), c.Y(s.k), 6.5, th.series[1]!, !inside);
    dot(v, c.X(x), c.Y(0), 4, th.series[1]!, !inside);
    const a = angle(v, x, s.k);
    const text = `${a.eq === '≈' ? '≈ ' : ''}${a.text}`;
    names.set(text, i);
    // Beschriftungen unten in zwei Reihen, ohne Überlappung
    const w = v.g.measureText(text).width + 22;
    let row = 0;
    if (c.X(x) - w / 2 < lastRight[0]!) row = 1;
    lastRight[row] = c.X(x) + w / 2;
    badge(v, text, c.X(x), c.r.y + c.r.h - 12 - row * 23, th.series[1]!, { lo: c.r.x, hi: c.r.x + c.r.w, size: 12 });
  });
}

/** Einheitskreis: Zu y = k gehören die Winkel x₁ und π − x₁. */
function drawCircle(v: View, R: Rect, s: SolveState): void {
  const th = v.th;
  drawCard(v.g, R, th, th.series[4]);
  label(v, v.say('Am Einheitskreis', 'On the unit circle'), R.x + 12, R.y + 18, R.w - 20, { size: 13.5, weight: 750, color: th.series[4]! });
  const r = Math.max(0, Math.min((R.h - 58) / 2 / Math.max(1, Math.min(1.35, Math.abs(s.k))), (R.w - 60) / 2));
  if (r < 14) return;
  const cx = R.x + R.w / 2;
  const cy = R.y + 36 + (R.h - 44) / 2;
  const g = v.g;
  line(v, cx - r - 10, cy, cx + r + 10, cy, th.axis, 1.2);
  line(v, cx, cy - r - 8, cx, cy + r + 8, th.axis, 1.2);
  g.strokeStyle = th.series[0]!;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();
  if (Math.abs(s.k) > 1.35) return;
  line(v, cx - r - 14, cy - s.k * r, cx + r + 14, cy - s.k * r, th.series[3]!, 2.2);
  if (s.secret || Math.abs(s.k) > 1 + 1e-9 || s.step < 1) return;
  const x1 = Math.asin(s.k);
  const list = s.step >= 2 ? [x1, Math.PI - x1] : [x1];
  list.forEach((a, i) => {
    const px = cx + r * Math.cos(a);
    const py = cy - r * Math.sin(a);
    line(v, cx, cy, px, py, th.series[1]!, 2);
    dot(v, px, py, 6, th.series[1]!);
    label(v, i ? 'π − x₁' : 'x₁', px + (Math.cos(a) >= 0 ? 8 : -8), py - (s.k >= 0 ? 12 : -12), 70, { size: 13, weight: 700, align: Math.cos(a) >= 0 ? 'left' : 'right' });
  });
}

function rows(v: View, s: SolveState): Row[] {
  const th = v.th;
  const range = `[${formatPiFraction(s.lo) ?? ''}; ${formatPiFraction(s.hi) ?? ''}]`.replace(';', v.say(';', ','));
  const eq: Row = { text: `sin x = ${v.fmt.num(s.k)}${v.say(' im Intervall ', ' on ')}${range}`, big: true };
  if (s.secret) return [eq, { text: v.say('Wie viele Lösungen gibt es, und welche?', 'How many solutions are there, and which?'), bold: true }];
  if (Math.abs(s.k) > 1 + 1e-9)
    return [
      eq,
      { text: v.say('Keine Lösung: Der Sinus liegt immer zwischen −1 und 1.', 'No solution: sine always lies between −1 and 1.'), color: th.series[1]!, bold: true },
      { text: v.say('Die Gerade verfehlt die Kurve.', 'The line misses the curve.'), muted: true },
    ];
  if (s.step < 1) return [eq, { text: v.say('Wie oft schneidet die Gerade die Kurve? Drück „Weiter“.', 'How often does the line cross the curve? Press “Next”.') }];
  const x1 = Math.asin(s.k);
  const a1 = angle(v, x1, s.k);
  const out: Row[] = [eq, { text: v.say(`1. Taschenrechner (Bogenmaß): x₁ ${a1.eq} ${a1.text}${x1 < s.lo - 1e-9 ? ' (außerhalb)' : ''}`, `1. calculator (radians): x₁ ${a1.eq} ${a1.text}${x1 < s.lo - 1e-9 ? ' (outside)' : ''}`), color: th.series[1]!, bold: s.step === 1 }];
  if (s.step >= 2) {
    const a2 = angle(v, Math.PI - x1, s.k);
    out.push({ text: v.say(`2. Symmetrie: x₂ = π − x₁ ${a2.eq} ${a2.text}`, `2. symmetry: x₂ = π − x₁ ${a2.eq} ${a2.text}`), color: th.series[4]!, bold: s.step === 2 });
  }
  if (s.step >= 3) {
    const list = solveSine(s.k, s.lo, s.hi);
    const items = list.map((x) => angle(v, x, s.k));
    out.push({ text: v.say('3. Periode: immer ± 2π dazu.', '3. period: add ± 2π again and again.'), color: th.series[3]! });
    out.push({
      text: v.say(`${list.length}\u00a0${list.length === 1 ? 'Lösung' : 'Lösungen'}: `, `${list.length}\u00a0${list.length === 1 ? 'solution' : 'solutions'}: `) + items.map((i) => (i.eq === '≈' ? `≈ ${i.text}` : i.text)).join(v.say('; ', ', ')),
      bold: true,
    });
  }
  return out;
}

export function drawSolveView(v: View, W: number, H: number, s: SolveState): void {
  const gap = 8;
  let graph: Rect;
  let info: Rect;
  let circle: Rect;
  if (!v.compact) {
    const iw = Math.round(Math.min(360, W * 0.38));
    graph = { x: gap, y: gap, w: W - iw - 3 * gap, h: H - 2 * gap };
    const ch = Math.round(H * 0.44);
    info = { x: W - iw - gap, y: gap, w: iw, h: H - ch - 3 * gap };
    circle = { x: W - iw - gap, y: H - ch - gap, w: iw, h: ch };
  } else {
    const gh = Math.round(H * 0.42);
    const ih = Math.round(H * 0.3);
    graph = { x: 4, y: 4, w: W - 8, h: gh };
    info = { x: 4, y: gh + 10, w: W - 8, h: ih };
    circle = { x: 4, y: gh + ih + 16, w: W - 8, h: H - gh - ih - 20 };
  }
  drawGraph(v, graph, s);
  infoCard(v, info, v.say('Lösen', 'Solving'), rows(v, s), v.th.series[3]!);
  drawCircle(v, circle, s);
}
