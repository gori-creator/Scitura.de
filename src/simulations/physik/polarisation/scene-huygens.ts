/** Ansicht „Brechung im Wellenmodell“: Huygens-Prinzip, Kurve des Brechungswinkels und Werte. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { below, foot, layout, text, title, values, type Message, type Tv, type View } from './common';
import { criticalAngle, refractionAngle, wavelengthRatio } from './model';

const DEG = Math.PI / 180;
/** Halbe Breite und halbe Höhe des Ausschnitts in Wellenlängen λ₁. */
const HX = 5;
const HY = 3.2;

export interface HuygensState {
  /** Einfallswinkel in ° */
  alpha: number;
  /** Brechzahl c₁/c₂ */
  n: number;
  t: number;
  hidden: boolean;
}

/** Startzeit: Die hervorgehobene Wellenfront hat die Grenzfläche schon halb überquert. */
export const huygensStart = (alpha: number): number => HX * Math.sin(alpha * DEG) + 0.6;

export function huygensMessage(tv: Tv, s: HuygensState): Message {
  if (s.hidden) return { tone: 'info', text: tv.tr('huyHidden') };
  if (refractionAngle(s.alpha, s.n) === null) return { tone: 'ok', text: tv.tr('huyTotal', { g: tv.fmt.num(criticalAngle(s.n)!, 1) }) };
  return { tone: 'info', text: tv.tr(s.n > 1 ? 'huySlow' : s.n < 1 ? 'huyFast' : 'huySame') };
}

export function huygensSummary(tv: Tv, s: HuygensState): string {
  const b = refractionAngle(s.alpha, s.n);
  if (s.hidden) return tv.tr('huySum', { b: '?' });
  return b === null ? tv.tr('huyTotalSum', { g: tv.fmt.num(criticalAngle(s.n)!, 1) }) : tv.tr('huySum', { b: tv.fmt.num(b, 1) });
}

/** Wellenfronten, Elementarwellen und Strahlen an der Grenzfläche. */
function waves(v: View, r: Rect, st: HuygensState): void {
  const g = v.g;
  const th = v.th;
  
  const s = (r.h - 8) / (2 * HY);
  // Ausschnitt so breit wie die Fläche (mindestens 2 · HX Wellenlängen)
  const hx = Math.max(HX, (r.w - 8) / (2 * s));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const P = (x: number, y: number): [number, number] => [cx + x * s, cy - y * s];
  const left = cx - hx * s;
  const right = cx + hx * s;
  const top = cy - HY * s;
  const bottom = cy + HY * s;
  const a = st.alpha * DEG;
  const sa = Math.sin(a);
  const bDeg = refractionAngle(st.alpha, st.n);
  const tir = bDeg === null;
  const b = (bDeg ?? 0) * DEG;
  const c2 = 1 / st.n;
  const shift = hx * sa;
  // Zeit verschieben, damit der Start unabhängig von der Breite gleich aussieht
  const t = st.t + (hx - HX) * sa;

  // Stoff 2 einfärben
  g.fillStyle = withAlpha(th.series[0]!, 0.09);
  g.fillRect(left, cy, right - left, bottom - cy);
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(left, cy);
  g.lineTo(right, cy);
  g.stroke();

  /** Gerade k·r = d im Halbraum (oben/unten) zeichnen. */
  const front = (kx: number, ky: number, d: number, upper: boolean, color: string, width: number, dash: number[] = []) => {
    g.save();
    g.beginPath();
    if (upper) g.rect(left, top, right - left, cy - top);
    else g.rect(left, cy, right - left, bottom - cy);
    g.clip();
    const L2 = 20;
    const ox = d * kx;
    const oy = d * ky;
    const p1 = P(ox - ky * L2, oy + kx * L2);
    const p2 = P(ox + ky * L2, oy - kx * L2);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(p1[0], p1[1]);
    g.lineTo(p2[0], p2[1]);
    g.stroke();
    g.restore();
  };

  const k1: [number, number] = [sa, -Math.cos(a)];
  const k2: [number, number] = [Math.sin(b), -Math.cos(b)];
  const kr: [number, number] = [sa, Math.cos(a)];
  const faint = withAlpha(th.muted, 0.6);
  const cycle = Math.ceil(2 * hx * sa + 3);
  const mH = t - (t % cycle);
  const tau = t - mH;
  const mMin = Math.floor(t) - 30;
  for (let m = mMin; m <= Math.floor(t) + 30; m++) {
    const ph = t - m;
    if (Math.abs(m - mH) < 1e-9) continue;
    front(k1[0], k1[1], ph - shift, true, faint, 1);
    if (!tir) {
      if (!st.hidden) front(k2[0], k2[1], c2 * ph - hx * Math.sin(b), false, faint, 1);
    } else front(kr[0], kr[1], ph - shift, true, withAlpha(th.series[3]!, 0.45), 1, [4, 4]);
  }
  // hervorgehobene Wellenfront
  const hi = th.series[1]!;
  front(k1[0], k1[1], tau - shift, true, hi, 3);
  if (!tir) {
    if (!st.hidden) front(k2[0], k2[1], c2 * tau - hx * Math.sin(b), false, hi, 3);
  } else front(kr[0], kr[1], tau - shift, true, th.series[3]!, 3);

  // Elementarwellen von der Grenzfläche
  const N = Math.round(2 * hx);
  const speed2 = tir ? 1 : c2;
  g.save();
  g.beginPath();
  if (tir) g.rect(left, top, right - left, cy - top);
  else g.rect(left, cy, right - left, bottom - cy);
  g.clip();
  for (let j = 0; j <= N && !(st.hidden && !tir); j++) {
    const xj = -hx + (2 * hx * j) / N;
    const tj = (xj + hx) * sa;
    if (tau <= tj) continue;
    const rad = speed2 * (tau - tj) * s;
    const [px, py] = P(xj, 0);
    g.strokeStyle = withAlpha(tir ? th.series[3]! : th.series[0]!, 0.8);
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(px, py, rad, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = th.series[0]!;
    g.beginPath();
    g.arc(px, py, 3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Lot und Strahlen
  g.strokeStyle = th.muted;
  g.lineWidth = 1;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(cx, top + 6);
  g.lineTo(cx, bottom - 6);
  g.stroke();
  g.setLineDash([]);
  const ray = (dx: number, dy: number, len: number, color: string, outward: boolean) => {
    const o = P(0, 0);
    const e = P(dx * len, dy * len);
    const [from, to] = outward ? [o, e] : [e, o];
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(from[0], from[1]);
    g.lineTo(to[0], to[1]);
    g.stroke();
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const hx = from[0] + (to[0] - from[0]) * 0.6;
    const hy = from[1] + (to[1] - from[1]) * 0.6;
    g.beginPath();
    g.moveTo(hx + 9 * Math.cos(ang), hy + 9 * Math.sin(ang));
    g.lineTo(hx - 6 * Math.cos(ang) - 5 * Math.sin(ang), hy - 6 * Math.sin(ang) + 5 * Math.cos(ang));
    g.lineTo(hx - 6 * Math.cos(ang) + 5 * Math.sin(ang), hy - 6 * Math.sin(ang) - 5 * Math.cos(ang));
    g.closePath();
    g.fill();
  };
  const rl = Math.min(HY * 0.9, 2.8);
  ray(-sa, Math.cos(a), rl, th.text, false);
  if (!tir) {
    if (!st.hidden) ray(Math.sin(b), -Math.cos(b), rl, th.text, true);
  } else ray(sa, Math.cos(a), rl, th.series[3]!, true);

  // Winkelbögen
  const o = P(0, 0);
  const ra = 0.9 * s;
  g.strokeStyle = th.text;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(o[0], o[1], ra, -Math.PI / 2 - a, -Math.PI / 2);
  g.stroke();
  subText(g, 'α', o[0] - (ra + 12) * Math.sin(a / 2), o[1] - (ra + 12) * Math.cos(a / 2), { size: 14, family: th.mathFont, weight: 700, color: th.text, halo: th.bg });
  if (!tir && !st.hidden) {
    g.beginPath();
    g.arc(o[0], o[1], ra, Math.PI / 2 - b, Math.PI / 2);
    g.stroke();
    subText(g, 'β', o[0] + (ra + 12) * Math.sin(b / 2), o[1] + (ra + 12) * Math.cos(b / 2), { size: 14, family: th.mathFont, weight: 700, color: th.text, halo: th.bg });
  }

  // Beschriftung
  subText(g, v.tr('m1'), left + 8, top + 14, { size: 12, family: th.font, color: th.muted, align: 'left', halo: th.bg });
  subText(g, v.tr('m2'), left + 8, cy + 16, { size: 12, family: th.font, color: th.muted, align: 'left', halo: th.bg });
  subText(g, v.tr('lot'), cx + 6, top + 14, { size: 12, family: th.font, color: th.muted, align: 'left', halo: th.bg });
  if (tir && !st.hidden) subText(g, v.tr('total'), right - 8, cy + 18, { size: 13, family: th.font, weight: 700, color: th.series[3]!, align: 'right', halo: th.bg });
}

export function drawHuygens(v: View, r: Rect, s: HuygensState): void {
  title(v, v.tr('huyTitle'), r.w);
  const L = layout(v, r, 0, v.compact ? { a: 0.29, b: 0.21 } : { a: 0.4, b: 0.23 });
  waves(v, L.a, s);
  const b = refractionAngle(s.alpha, s.n);
  const g = criticalAngle(s.n);
  const c = v.th.series[1]!;
  const a = axes(
    v,
    L.b,
    { min: 0, max: 90, label: v.tr('axisAlpha'), ticks: [0, 30, 60, 90] },
    { min: 0, max: 90, label: v.tr('axisBeta'), ticks: [0, 30, 60, 90] },
  );
  if (!s.hidden) {
    const end = g === null ? 89.9 : g;
    curve(v, a, (x) => refractionAngle(Math.min(x, end), s.n) ?? 90, 0, end, c);
    if (b !== null) dot(v, a.X(s.alpha), a.Y(b), c);
    else text(v, v.tr('noRefraction'), a.X(s.alpha), a.Y(45), { size: 12, weight: 700, color: c, align: 'center' });
  }
  const h = s.hidden;
  const used = values(v, L.t, [
    { label: v.tr('alphaRow'), value: `${v.fmt.num(s.alpha, 0)}°` },
    { label: v.tr('betaRow'), value: h ? '?' : b === null ? v.tr('none') : `${v.fmt.fixed(b, 1)}°`, strong: true },
    { label: v.tr('ratioSin'), value: h ? '?' : b === null ? '–' : v.fmt.fixed(s.n, 2) },
    { label: v.tr('lambdaRow'), value: h ? '?' : `${v.fmt.fixed(wavelengthRatio(s.n), 2)} · λ_1` },
    { label: v.tr('speedRow'), value: h ? '?' : `${v.fmt.fixed(wavelengthRatio(s.n), 2)} · c_1` },
  ]);
  foot(v, below(v, L, used), huygensMessage(v, s), ['laser', 'prisma', 'fish']);
}
