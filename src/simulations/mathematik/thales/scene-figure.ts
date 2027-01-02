/** Figuren zu „Rechnen in Schritten“ und zu den Übungsaufgaben. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arc, cards, dot, label, line, paper, split, tag, type Row, type View } from '../../../sim-core/math-view';
import { firstSpoil, SOLVE_STEPS, type Fig, type Solve } from './views';

type Px = readonly [number, number];

/** Winkelbogen bei `q` zwischen den Strahlen zu a und b (Bildschirmpunkte), dazu die Beschriftung auf der Winkelhalbierenden. */
export function wedge(v: View, q: Px, a: Px, b: Px, r: number, color: string, text?: string, box?: Rect, size = 14): void {
  const { g } = v;
  const a1 = Math.atan2(a[1] - q[1], a[0] - q[0]);
  let d = Math.atan2(b[1] - q[1], b[0] - q[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  g.save();
  g.beginPath();
  g.moveTo(q[0], q[1]);
  g.arc(q[0], q[1], r, a1, a1 + d, d < 0);
  g.closePath();
  g.fillStyle = withAlpha(color, 0.2);
  g.fill();
  g.beginPath();
  g.arc(q[0], q[1], r, a1, a1 + d, d < 0);
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  if (!text) return;
  // Spitze Winkel: Beschriftung weiter außen, damit sie die Schenkel nicht verdeckt
  const out = r + 16 + Math.max(0, 10 - Math.abs(d) * 10);
  const m = a1 + d / 2;
  const [x, y] = [q[0] + out * Math.cos(m), q[1] + out * Math.sin(m)];
  if (box) tag(v, text, x, y, box, { size, color });
  else label(v, text, x, y, 70, { size, weight: 700, color, align: 'center' });
}

/** Zeichen für den rechten Winkel: Viertelbogen mit Punkt. */
export function rightMark(v: View, q: Px, a: Px, b: Px, r: number, color: string): void {
  wedge(v, q, a, b, r, color);
  const u = (p: Px) => {
    const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1;
    return [(p[0] - q[0]) / l, (p[1] - q[1]) / l] as const;
  };
  const [p, s] = [u(a), u(b)];
  v.g.beginPath();
  v.g.arc(q[0] + (p[0] + s[0]) * r * 0.42, q[1] + (p[1] + s[1]) * r * 0.42, 2.2, 0, 2 * Math.PI);
  v.g.fillStyle = color;
  v.g.fill();
}

/** Beschriftung einer Strecke, um `off` Pixel vom Punkt `away` weg versetzt. */
function side(v: View, a: Px, b: Px, text: string, away: Px, box: Rect, color: string, off = 16): void {
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let [nx, ny] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  if (nx * (mx - away[0]) + ny * (my - away[1]) < 0) [nx, ny] = [-nx, -ny];
  // Seitlich braucht breiter Text mehr Abstand
  const k = off + Math.abs(nx) * text.length * 3.2;
  tag(v, text, mx + nx * k, my + ny * k, box, { size: 14, color });
}

function poly(v: View, pts: readonly Px[], fill: string, stroke: string, width = 2.5): void {
  const { g } = v;
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = stroke;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.stroke();
}

function ring(v: View, c: Px, r: number, color: string, width = 2, dash: number[] = [], fill?: string): void {
  const { g } = v;
  g.save();
  g.beginPath();
  g.arc(c[0], c[1], r, 0, 2 * Math.PI);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  g.setLineDash(dash);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
  g.restore();
}

/** Name eines Punkts, vom Bezugspunkt weg nach außen gesetzt. */
function name(v: View, q: Px, c: Px, s: string, color: string, off = 16): void {
  const l = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1;
  label(v, s, q[0] + ((q[0] - c[0]) / l) * off, q[1] + ((q[1] - c[1]) / l) * off, 40, { size: 16, weight: 750, color, align: 'center' });
}

export function drawFigure(v: View, r: Rect, f: Fig): void {
  if (r.w < 60 || r.h < 40) return;
  const { th } = v;
  const [blue, red, green, gold, violet] = th.series as [string, string, string, string, string];
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const small = Math.min(r.w, r.h) < 240;
  const w = small ? 22 : 30;
  const P = (x: number, y: number): Px => [x, y];

  if (f.kind === 'thales') {
    const reach = Math.max(1, f.off ?? 1);
    // Liegt C außerhalb, rückt der Kreis nach unten, damit alles ins Bild passt
    // In kleinen Feldern genügt der obere Halbkreis, dafür größer
    const foot = f.sides?.c ? 44 : 26;
    const R = small ? Math.min(r.w / 2 - 28, (r.h - 26 - foot) / reach) : Math.min(r.w / 2 - 26, (r.h - 48) / (1 + reach));
    const M = P(cx, small ? r.y + 26 + (r.h - 26 - foot - R * reach) / 2 + R * reach : r.y + 24 + R * reach);
    const a = (f.phi * Math.PI) / 180;
    const A = P(M[0] - R, M[1]);
    const B = P(M[0] + R, M[1]);
    const C = P(M[0] + R * (f.off ?? 1) * Math.cos(a), M[1] - R * (f.off ?? 1) * Math.sin(a));
    if (small) arc(v, M[0], M[1], R, 0, Math.PI, violet, 2);
    else ring(v, M, R, violet, 2, [], withAlpha(violet, 0.05));
    if (f.noC) line(v, A[0], A[1], B[0], B[1], th.text, 2.5);
    else poly(v, [A, B, C], withAlpha(blue, 0.08), th.text);
    if (f.radius) line(v, M[0], M[1], C[0], C[1], violet, 2.2, [6, 4]);
    const t = f.at ?? {};
    if (t.A) wedge(v, A, B, C, w, blue, t.A, r);
    if (t.B) wedge(v, B, A, C, w, red, t.B, r);
    if (t.ACM) wedge(v, C, A, M, w, blue, t.ACM, r);
    if (t.AMC) wedge(v, M, A, C, w * 0.8, gold, t.AMC, r);
    if (t.CMB) wedge(v, M, B, C, w * 0.8, gold, t.CMB, r);
    if (f.right) rightMark(v, C, A, B, w * 0.85, green);
    else if (t.C) wedge(v, C, A, B, w, green, t.C, r);
    const s = f.sides ?? {};
    if (s.a) side(v, B, C, s.a, M, r, red);
    if (s.b) side(v, A, C, s.b, M, r, blue);
    if (s.c) tag(v, s.c, M[0], M[1] + 30, r, { size: 14 });
    dot(v, M[0], M[1], 4, violet);
    label(v, 'M', M[0], M[1] + 15, 30, { size: 15, weight: 700, color: violet, align: 'center' });
    for (const [q, n] of [[A, 'A'], [B, 'B'], [C, 'C']] as const) {
      if (n === 'C' && f.noC) continue;
      dot(v, q[0], q[1], 5, n === 'C' ? green : th.text);
      name(v, q, M, n, n === 'C' ? green : th.text);
    }
    return;
  }

  if (f.kind === 'chord') {
    const R = Math.min(r.w, r.h) / 2 - 24;
    const M = P(cx, cy);
    const at = (d: number): Px => [M[0] + R * Math.cos((d * Math.PI) / 180), M[1] - R * Math.sin((d * Math.PI) / 180)];
    const A = at(270 - f.half);
    const B = at(270 + f.half);
    const C = at(f.phi);
    ring(v, M, R, violet, 2, [], withAlpha(violet, 0.05));
    poly(v, [A, B, C], withAlpha(blue, 0.08), th.text);
    line(v, M[0], M[1], A[0], A[1], violet, 2);
    line(v, M[0], M[1], B[0], B[1], violet, 2);
    if (f.radius) line(v, M[0], M[1], C[0], C[1], violet, 2.2, [6, 4]);
    wedge(v, M, A, B, w * 0.8, gold, f.M, r);
    wedge(v, C, A, B, w, green, f.C, r);
    dot(v, M[0], M[1], 4, violet);
    label(v, 'M', M[0] - 15, M[1] - 2, 30, { size: 15, weight: 700, color: violet, align: 'center' });
    for (const [q, n] of [[A, 'A'], [B, 'B'], [C, 'C']] as const) {
      dot(v, q[0], q[1], 5, n === 'C' ? green : th.text);
      name(v, q, M, n, n === 'C' ? green : th.text);
    }
    return;
  }

  if (f.kind === 'tangent') {
    const R = Math.min((r.h - 56) / 2, (r.w - 60) / (1 + f.k));
    const O = P(cx - ((f.k - 1) * R) / 2, cy);
    const Q = P(O[0] + f.k * R, cy);
    const a = Math.acos(1 / f.k);
    const T = P(O[0] + R * Math.cos(a), cy - R * Math.sin(a));
    const U = P(T[0], 2 * cy - T[1]);
    ring(v, O, R, blue, 2.4, [], withAlpha(blue, 0.07));
    ring(v, P((O[0] + Q[0]) / 2, cy), (f.k * R) / 2, withAlpha(violet, 0.7), 1.6, [6, 5]);
    line(v, O[0], O[1], Q[0], Q[1], withAlpha(th.text, 0.7), 2);
    for (const X of [T, U]) {
      line(v, Q[0], Q[1], X[0], X[1], gold, 2.8);
      line(v, O[0], O[1], X[0], X[1], blue, 2);
      rightMark(v, X, O, Q, w * 0.6, green);
      dot(v, X[0], X[1], 5, green);
    }
    if (f.P) {
      wedge(v, Q, T, U, w, red);
      tag(v, f.P, Q[0] + 4, Q[1] - 24, r, { size: 14, color: red });
    }
    if (f.O) wedge(v, O, T, U, w * 0.8, red, f.O, r);
    if (f.r) side(v, O, T, f.r, P(Q[0], cy), r, blue, 12);
    if (f.d) tag(v, f.d, (O[0] + Q[0]) / 2, cy + 16, r, { size: 14 });
    if (f.t) side(v, Q, T, f.t, O, r, gold);
    dot(v, O[0], O[1], 4.5, blue);
    label(v, 'O', O[0] - 14, O[1] + 8, 30, { size: 15, weight: 700, color: blue, align: 'center' });
    dot(v, Q[0], Q[1], 5, th.text);
    label(v, 'P', Q[0] + 14, Q[1], 30, { size: 16, weight: 750, align: 'center' });
    label(v, f.P || f.O ? 'T₁' : 'T', T[0] - 4, T[1] - 15, 30, { size: 15, weight: 750, color: green, align: 'center' });
    if (f.P || f.O) label(v, 'T₂', U[0] - 4, U[1] + 16, 30, { size: 15, weight: 750, color: green, align: 'center' });
    return;
  }

  if (f.kind === 'rect') {
    const R = Math.min(r.w, r.h) / 2 - 12;
    const bw = R * f.k;
    const bh = R * Math.sqrt(Math.max(0, 1 - f.k * f.k));
    ring(v, P(cx, cy), R, violet, 2.2, [], withAlpha(violet, 0.06));
    poly(v, [P(cx - bw, cy - bh), P(cx + bw, cy - bh), P(cx + bw, cy + bh), P(cx - bw, cy + bh)], withAlpha(blue, 0.12), th.text);
    if (f.d) {
      line(v, cx - bw, cy + bh, cx + bw, cy - bh, gold, 2.4, [7, 4]);
      tag(v, f.d, cx - bw * 0.3, cy + bh * 0.3, r, { size: 14, color: gold });
    }
    rightMark(v, P(cx - bw, cy - bh), P(cx + bw, cy - bh), P(cx - bw, cy + bh), w * 0.6, green);
    if (f.b) tag(v, f.b, cx, cy + bh - 14, r, { size: 14, color: blue });
    if (f.h) tag(v, f.h, cx + bw - 10, cy + bh * 0.25, r, { size: 14, color: red, align: 'right' });
    dot(v, cx, cy, 4, violet);
    return;
  }

  if (f.kind === 'ladder') {
    const s = Math.min(r.w - 60, r.h - 40) * 0.98;
    const E = P(cx - s * 0.36, r.y + r.h - 20);
    const top = P(E[0], E[1] - s * Math.sqrt(1 - f.k * f.k));
    const foot = P(E[0] + s * f.k, E[1]);
    const M = P((top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2);
    line(v, E[0], r.y + 8, E[0], E[1], withAlpha(th.text, 0.6), 5);
    line(v, E[0], E[1], Math.min(r.x + r.w - 8, E[0] + s), E[1], withAlpha(th.text, 0.6), 5);
    rightMark(v, E, top, foot, w * 0.7, green);
    line(v, top[0], top[1], foot[0], foot[1], gold, 6);
    line(v, E[0], E[1], M[0], M[1], violet, 2.4, [6, 4]);
    dot(v, M[0], M[1], 5, violet);
    side(v, top, foot, f.len, E, r, gold, 18);
    if (f.mid) tag(v, f.mid, (E[0] + M[0]) / 2 + 12, (E[1] + M[1]) / 2, r, { size: 15, color: violet, align: 'left' });
    return;
  }

  const lim = f.r * 1.45;
  const p = paper(v, r, [-lim, lim], [-lim, lim], { equal: true });
  ring(v, P(p.X(0), p.Y(0)), f.r * p.sx, violet, 2, [6, 5]);
  line(v, p.X(-f.r), p.Y(0), p.X(f.r), p.Y(0), th.text, 3);
  for (const [x, y, n] of f.pts) {
    const c = n === 'A' || n === 'B' ? th.text : green;
    dot(v, p.X(x), p.Y(y), 5.5, c);
    tag(v, n, p.X(x) + (x < 0 ? -12 : 12), p.Y(y) - 14, p.r, { size: 15, color: c });
  }
}

export function drawSolve(v: View, W: number, H: number, s: { q: Solve; step: number; secret: boolean }): void {
  const { th, say, lang } = v;
  const { scene, side: col } = split(W, H, 0.54, 0.44);
  const i = lang === 'de' ? 0 : 1;
  const gold = th.series[3]!;
  drawFigure(v, { x: 8, y: 6, w: scene.w - 16, h: scene.h - 10 }, s.q.fig(s.secret ? Math.min(s.step, firstSpoil(s.q) - 1) : s.step));
  const rows: Row[] = [];
  s.q.steps.slice(0, s.step).forEach((t, k) => {
    rows.push({ text: `${k + 1}. ${t.title[i]}`, muted: true });
    rows.push(s.secret && t.spoil ? { text: '?', bold: true } : { text: t.line(lang), bold: true, color: k === s.step - 1 ? gold : undefined });
  });
  cards(v, col, [
    { title: s.q.question[i], accent: th.series[0]!, rows: [{ text: say(`Gegeben: ${s.q.given('de')}`, `Given: ${s.q.given('en')}`) }] },
    { title: say(`Schritt ${s.step} von ${SOLVE_STEPS}`, `Step ${s.step} of ${SOLVE_STEPS}`), accent: gold, rows },
  ]);
}
