/** Ansicht „Ballon und Papierschnipsel“: Polarisation im Isolator und Anziehung über dem Abstand. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, box, excessMarks, foot, layout, line, mark, power, segment, text, title, wrap, type Message, type Tv, type View } from './common';
import { polarization, scrapLiftRatio } from './model';
import { sketchIn } from './rod';

export interface BalloonState {
  /** Ladung des Ballons in nC. */
  q: number;
  /** Abstand in cm. */
  d: number;
  t: number;
  hidden: boolean;
}

export function ratioText(t: Pick<Tv, 'fmt'>, ratio: number): string {
  return t.fmt.num(ratio, ratio < 1 ? 2 : ratio < 10 ? 1 : 0);
}

export function balloonMessage(t: Tv, s: BalloonState): Message {
  if (s.hidden) return { text: t.tr('bInfo'), tone: 'info' };
  const jumps = scrapLiftRatio(s.q, s.d) >= 1;
  return { text: `${t.tr(jumps ? 'bJump' : 'bStay')} ${t.tr('bInfo')}`, tone: 'info' };
}

export function balloonSummary(t: Tv, s: BalloonState): string {
  return t.tr('bLift', { r: s.hidden ? '?' : ratioText(t, scrapLiftRatio(s.q, s.d)) });
}

export function drawBalloon(v: View, r: Rect, s: BalloonState): void {
  title(v, v.tr('bTitle'), r.w);
  const L = layout(v, r, 0, { a: v.compact ? 0.32 : 0.44, b: 0.24, t: 135 });
  drawScene(v, L.a, s);
  // Anziehung über dem Abstand, logarithmisch
  const lg = (d: number) => Math.log10(Math.max(1e-6, scrapLiftRatio(s.q, d)));
  const a = axes(
    v,
    L.b,
    { min: 1, max: 8, label: v.tr('bAxisD'), ticks: [1, 2, 3, 4, 5, 6, 7, 8] },
    { min: -4, max: 3, label: v.tr('bChart'), ticks: [-4, -2, 0, 2], format: (y) => (y === 0 ? '1' : power(y)) },
  );
  segment(v, a.plot.x, a.Y(0), a.plot.x + a.plot.w, a.Y(0), v.th.series[3]!, 2, [6, 4]);
  if (s.q > 0 && !s.hidden) {
    curve(v, a, lg, 1, 8, v.th.series[2]!);
    dot(v, a.X(s.d), a.Y(Math.max(-4, Math.min(3, lg(s.d)))), v.th.series[1]!);
  }
  drawZoom(v, L.t, s);
  foot(v, L.foot, balloonMessage(v, s), ['kamm', 'wasserstrahl', 'schnipsel', 'pullover']);
}

function drawScene(v: View, r: Rect, s: BalloonState): void {
  const g = v.g;
  box(v, r);
  const table = r.y + r.h - (v.compact ? 44 : 30);
  const R = Math.min(r.h * 0.17, r.w * 0.11, 62);
  const ppc = (table - r.y - 2 * R - 16) / 8;
  const bx = r.x + r.w * 0.5;
  const by = table - s.d * ppc - R;
  const ratio = scrapLiftRatio(s.q, s.d);
  const jumps = ratio >= 1;
  segment(v, r.x + 14, table + 4, r.x + r.w - 14, table + 4, withAlpha(v.th.muted, 0.6), 6);
  for (let k = 0; k < 9; k++) {
    const x = bx + (k - 4) * (R * 0.34);
    const lift = jumps ? Math.min(1, ((s.t * 1.5 + k * 0.13) % 2) * 1.2) : 0;
    const y = table - 2 - lift * Math.max(0, table - (by + R) - 8);
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(k * 1.7 + (jumps ? s.t * 3 : 0)) * 0.6);
    g.fillStyle = withAlpha(v.th.text, 0.75);
    g.fillRect(-6, -2.5, 12, 5);
    g.restore();
  }
  const img = v.image('balloon');
  const w = (2 * R * 512) / 465;
  if (img && img.naturalWidth > 0) g.drawImage(img, 0, 15, 512, 465, bx - w / 2, by - R, w, 2 * R);
  else sketchIn(v, { x: bx - R * 1.8, y: by - R * 1.3, w: R * 3.6, h: R * 2.7 }, 'balloon');
  const n = Math.round(s.q / 3);
  if (n) excessMarks(v, { x: bx - R * 0.65, y: by - R * 0.8, w: R * 1.3, h: R * 1.2 }, -n, 6.5);
  // Maßpfeil Ballon–Tisch
  const mx = bx + w / 2 + 22;
  segment(v, mx, by + R, mx, table, v.th.muted, 1);
  for (const y of [by + R, table]) segment(v, mx - 5, y, mx + 5, y, v.th.muted, 1);
  text(v, `${v.fmt.num(s.d, 1)} cm`, mx + 10, (by + R + table) / 2 + 4, { size: 12.5, weight: 700 });
  if (s.q > 0 && !v.compact) {
    arrow(v, r.x + r.w - 60, table - 6, r.x + r.w - 60, table - 46, v.th.series[2]!, 3);
    text(v, 'F', r.x + r.w - 46, table - 30, { size: 13, weight: 700, color: v.th.series[2]! });
  }
  const lines = wrap(v, v.tr('bNote'), r.w - 16, 12);
  lines.forEach((ln, k) => text(v, ln, r.x + 8, r.y + r.h - 7 - (lines.length - 1 - k) * 14, { size: 12, color: v.th.muted }));
  if (!s.hidden) text(v, v.tr('bLift', { r: ratioText(v, ratio) }), r.x + r.w - 10, r.y + 18, { size: 13, weight: 700, align: 'right', color: jumps ? v.th.series[2]! : v.th.muted });
}

/** Moleküle im Papier als Dipole: je stärker das Feld, desto mehr drehen sich die + nach oben. */
function drawZoom(v: View, r: Rect, s: BalloonState): void {
  const g = v.g;
  box(v, r);
  line(v, v.tr('bZoom'), r.x + 8, r.y + 16, r.w - 16, { size: 12, color: v.th.muted });
  const pol = polarization(s.q, s.d);
  const cols = v.compact ? 7 : 6;
  const rows = 3;
  const top = r.y + 22;
  const ch = (r.h - 26) / rows;
  const d = Math.min(11, ch * (v.compact ? 0.24 : 0.34));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const cx = r.x + ((i + 0.5) * r.w) / cols;
      const cy = top + (j + 0.5) * ch;
      const rnd = Math.sin(i * 12.9898 + j * 78.233) * Math.PI;
      // Winkel zwischen zufällig und „+ oben“ (zum negativen Ballon)
      const diff = Math.atan2(Math.sin(rnd + Math.PI / 2), Math.cos(rnd + Math.PI / 2));
      const ang = -Math.PI / 2 + diff * (1 - pol);
      const dx = Math.cos(ang) * d;
      const dy = Math.sin(ang) * d;
      g.save();
      g.beginPath();
      g.ellipse(cx, cy, d * 1.5, d * 0.85, ang, 0, Math.PI * 2);
      g.fillStyle = withAlpha(v.th.muted, 0.18);
      g.fill();
      g.restore();
      mark(v, cx + dx, cy + dy, 1, 4.5);
      mark(v, cx - dx, cy - dy, -1, 4.5);
    }
  }
}
