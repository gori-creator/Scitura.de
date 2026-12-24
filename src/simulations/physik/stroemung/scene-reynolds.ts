/** Ansicht „Laminar und turbulent“: Farbfaden, Geschwindigkeitsprofil und Reynolds-Zahl. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, forceColor, layout, num, okColor, pressColor, q, text, title, values, warnColor, waterColor, type Message, type Row, type Tv, type View } from './common';
import { dotAt, hash } from './draw';
import { arrow, segment } from './graph';
import { FLUIDS, FLUID_IDS, RE_LAMINAR, RE_TURBULENT, criticalSpeed, pressureLossPerMetre, profile, regime, reynolds, type FluidId, type Regime } from './model';
import { foot, type ImageKey } from './tiles';

export interface ReynoldsState {
  fluid: FluidId;
  /** Mittlere Geschwindigkeit in m/s. */
  v: number;
  /** Durchmesser in mm. */
  d: number;
  time: number;
  hidden: boolean;
}

export const REYNOLDS_PHOTOS: ImageKey[] = ['rauch', 'honig', 'oel', 'rohr'];

export function reynoldsValues(s: ReynoldsState) {
  const nu = FLUIDS[s.fluid].nu;
  const d = s.d / 1000;
  const re = reynolds(s.v, d, nu);
  const kind = regime(re);
  return {
    re,
    kind,
    nu,
    critical: criticalSpeed(d, nu),
    loss: pressureLossPerMetre(s.v, d, s.fluid),
    umax: s.v * profile(0, kind),
  };
}

export function reynoldsMessage(t: Tv, s: ReynoldsState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const k = reynoldsValues(s).kind;
  return { text: t.tr(`re_${k}`), tone: k === 'laminar' ? 'ok' : k === 'transition' ? 'info' : 'no' };
}

export function reynoldsRows(t: Tv, s: ReynoldsState): Row[] {
  const w = reynoldsValues(s);
  const h = s.hidden;
  return [
    { label: t.tr('rowNu'), value: `${num(t, w.nu * 1e6)}\u00A0mm²/s` },
    { label: t.tr('rowRe'), value: h ? '?' : num(t, w.re, 3), strong: true },
    { label: t.tr('rowKind'), value: h ? '?' : t.tr(`kind_${w.kind}`), strong: true },
    { label: t.tr('rowCrit'), value: q(t, w.critical, 'm/s', h) },
    { label: t.tr('rowUmax'), value: q(t, w.umax, 'm/s', h) },
    { label: t.tr('rowLoss'), value: w.kind === 'transition' ? (h ? '?' : t.tr('unsure')) : q(t, w.loss, 'Pa/m', h) },
  ];
}

/** Rohr mit Farbfaden (Reynolds-Versuch). */
function pipe(v: View, r: Rect, s: ReynoldsState): void {
  const g = v.g;
  const th = v.th;
  const w = reynoldsValues(s);
  // Im Aufgabenmodus verrät das Bild die Strömungsart nicht: kein Farbfaden, gleichförmige Teilchen
  const kind = s.hidden ? 'laminar' : w.kind;
  const cy = r.y + r.h / 2 + 4;
  const R = Math.min(r.h / 2 - 16, 52);
  const x0 = r.x + 4;
  const x1 = r.x + r.w - 4;
  g.save();
  g.fillStyle = withAlpha(waterColor(v), 0.1);
  g.fillRect(x0, cy - R, x1 - x0, 2 * R);
  g.strokeStyle = th.text;
  g.lineWidth = 2.5;
  for (const y of [cy - R, cy + R]) {
    g.beginPath();
    g.moveTo(x0, y);
    g.lineTo(x1, y);
    g.stroke();
  }
  // Farbfaden aus der Düse
  g.strokeStyle = forceColor(v);
  g.lineWidth = 2.5;
  g.beginPath();
  const n = s.hidden ? -1 : 120;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = x0 + 18 + (x1 - x0 - 18) * u;
    const phase = u * 26 - s.time * 6;
    let off = 0;
    if (kind !== 'laminar') {
      const amp = (kind === 'turbulent' ? 0.55 : 0.28) * R * Math.min(1, u * (kind === 'turbulent' ? 3 : 1.4));
      off = amp * (Math.sin(phase) * 0.6 + (kind === 'turbulent' ? Math.sin(phase * 2.7 + 1) * 0.4 : 0));
    }
    if (i) g.lineTo(x, cy + off);
    else g.moveTo(x, cy + off);
  }
  g.stroke();
  g.fillStyle = th.text;
  g.fillRect(x0, cy - 3, 18, 6);
  g.restore();
  // Teilchen: in der Mitte schneller
  for (let i = 0; i < 80; i++) {
    const o = hash(i, 2) * 1.86 - 0.93;
    const speed = s.hidden ? 0.14 : 0.14 * profile(o, kind);
    const u = (hash(i) + s.time * speed) % 1;
    const wobble = kind === 'turbulent' ? 0.12 * Math.sin(u * 55 + i * 3 + s.time * 3) : kind === 'transition' ? 0.05 * Math.sin(u * 30 + i) : 0;
    dotAt(v, x0 + (x1 - x0) * u, cy + Math.max(-0.95, Math.min(0.95, o + wobble)) * R, 2, waterColor(v));
  }
  if (!s.hidden) text(v, v.tr('dye'), x0 + 2, r.y + 12, { size: 12, weight: 700, color: forceColor(v) });
  text(v, `d = ${v.fmt.num(s.d)} mm`, x1, r.y + 12, { size: 12, color: th.muted, align: 'right' });
}

/** Geschwindigkeitsprofil quer über das Rohr. */
function profileGraph(v: View, r: Rect, s: ReynoldsState): void {
  const th = v.th;
  const w = reynoldsValues(s);
  text(v, v.tr('profileHead'), r.x, r.y + 12, { size: 12.5, weight: 700, color: th.muted });
  const top = r.y + 22;
  const bottom = r.y + r.h - 48;
  const cy = (top + bottom) / 2;
  const R = Math.max(20, (bottom - top) / 2);
  const x0 = r.x + 10;
  const unit = (r.w - 30) / (2 * Math.max(s.v, 1e-9));
  segment(v, x0, top, x0, bottom, th.text, 2);
  if (!s.hidden) {
    const kinds: Regime[] = w.kind === 'transition' ? ['laminar', 'turbulent'] : [w.kind];
    kinds.forEach((kind, k) => {
      const col = k === 0 && w.kind === 'transition' ? waterColor(v) : w.kind === 'transition' ? pressColor(v) : waterColor(v);
      const g = v.g;
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 2.5;
      g.setLineDash(k ? [5, 4] : []);
      g.beginPath();
      for (let i = 0; i <= 60; i++) {
        // an den Wänden dichter abtasten, dort fällt das Profil steil auf null
        const o = Math.sin((i / 30 - 1) * (Math.PI / 2));
        const x = x0 + s.v * profile(o, kind) * unit;
        if (i) g.lineTo(x, cy + o * R);
        else g.moveTo(x, cy + o * R);
      }
      g.stroke();
      g.restore();
    });
    for (let i = -3; i <= 3; i++) {
      const o = i / 4;
      const x = x0 + s.v * profile(o, w.kind) * unit;
      arrow(v, x0, cy + o * R, x, cy + o * R, withAlpha(forceColor(v), 0.8), 1.8);
    }
    const mx = x0 + s.v * unit;
    segment(v, mx, top, mx, bottom, th.muted, 1.5, [4, 4]);
    text(v, v.tr('meanSpeed', { v: num(v, s.v) }), mx, bottom + 16, { size: 12, color: th.muted, align: 'center' });
  }
}

/** Zahlenstrahl der Reynolds-Zahl (logarithmisch). */
function scale(v: View, r: Rect, s: ReynoldsState): void {
  const th = v.th;
  const g = v.g;
  const w = reynoldsValues(s);
  const lo = 1;
  const hi = 1e6;
  const X = (re: number) => r.x + 8 + ((r.w - 16) * Math.log10(Math.max(lo, Math.min(hi, re)))) / 6;
  const y = r.y + r.h - 22;
  g.save();
  for (const [a, b, col] of [[lo, RE_LAMINAR, okColor(v)], [RE_LAMINAR, RE_TURBULENT, warnColor(v)], [RE_TURBULENT, hi, pressColor(v)]] as const) {
    g.fillStyle = withAlpha(col, 0.35);
    g.fillRect(X(a), y - 8, X(b) - X(a), 12);
  }
  g.restore();
  for (const t of [10, 1000, 100000]) {
    segment(v, X(t), y - 8, X(t), y + 6, th.muted, 1);
    text(v, v.fmt.num(t), X(t), y + 20, { size: 12, color: th.muted, align: 'center' });
  }
  if (!s.hidden) {
    const x = X(w.re);
    arrow(v, x, y - 30, x, y - 10, th.text, 3);
  }
  text(v, v.tr('reScale'), r.x, y - 34, { size: 12, color: th.muted, weight: 700 });
}

export function drawReynolds(v: View, r: Rect, s: ReynoldsState): void {
  title(v, v.tr('reTitle'), r.w);
  const h = chips(v, r.x + 8, 30, r.w - 16, FLUID_IDS.map((k) => ({ id: `fl-${k}`, label: v.tr(`fl_${k}`), active: s.fluid === k })));
  const l = layout(v, r, h + 4, { a: 0.24, b: 0.28, t: 0.22, wide: 0.55, body: 0.68 });
  const scaleH = 66;
  pipe(v, { x: l.a.x, y: l.a.y, w: l.a.w, h: l.a.h - scaleH }, s);
  scale(v, { x: l.a.x, y: l.a.y + l.a.h - scaleH, w: l.a.w, h: scaleH }, s);
  profileGraph(v, l.b, s);
  values(v, l.t, reynoldsRows(v, s));
  foot(v, l.foot, reynoldsMessage(v, s), REYNOLDS_PHOTOS);
}
