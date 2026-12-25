/** Ansicht „Influenz“: Stab, Kugel mit ortsfesten Rümpfen und beweglichen Elektronen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, box, chips, excessMarks, foot, layout, mark, segment, signed, text, title, values, type Message, type Tv, type View } from './common';
import { inducedCharge, inductionSites, SITES, sphereNet, type InductionState } from './model';
import { rod } from './rod';

export interface IndState {
  sign: 1 | -1;
  /** Abstand Stab–Kugel in cm. */
  d: number;
  state: InductionState;
  /** beim Erden abgeflossene Zeichen. */
  earthed: number;
  t: number;
  hidden: boolean;
}

/** Zahl der verschobenen Zeichen im Teilchenbild (qualitativ, mindestens eines). */
export function shifted(s: Pick<IndState, 'd' | 'state' | 'earthed'>): number {
  if (s.state === 1 || s.state === 2) return s.earthed;
  return Math.min(SITES / 2, Math.ceil((inducedCharge(1, s.d / 100) / 0.8) * (SITES / 2)));
}

const sites = (s: IndState) => inductionSites(s.sign, shifted(s), s.state);
/** Nach dem Erden ist die Ladung die gesuchte Antwort; im Aufgabenmodus verdecken. */
const veiled = (s: IndState) => s.hidden && (s.state === 1 || s.state === 2);

export function indMessage(t: Tv, s: IndState): Message {
  if (veiled(s)) return { text: t.tr('indHidden'), tone: 'info' };
  return { text: t.tr(`indWhat${s.state}`), tone: 'info' };
}

export function indSummary(t: Tv, s: IndState): string {
  const p = t.fmt.num(inducedCharge(1, s.d / 100) * 100, 0);
  return t.tr('indVal', { p, n: signed(sphereNet(sites(s))) });
}

export function drawInduction(v: View, r: Rect, s: IndState): void {
  title(v, v.tr('indTitle'), r.w);
  const step = s.state === 0 ? 0 : s.state === 1 ? 1 : 2;
  const L = layout(v, r, 34, { a: v.compact ? 0.34 : 0.45, b: 0.24, t: 130 });
  chips(
    v,
    r.x + 8,
    r.y + 30,
    r.w - 16,
    [0, 1, 2].map((k) => ({ id: `step-${k}`, label: v.tr(`indStep${k}`), active: k === step })),
    28,
  );
  drawScene(v, L.a, s);
  const share = (d: number) => inducedCharge(1, d / 100) * 100;
  const a = axes(v, L.b, { min: 5, max: 40, label: v.tr('indDist'), ticks: [5, 10, 20, 30, 40] }, { min: 0, max: 80, label: v.tr('indShare'), ticks: [0, 20, 40, 60, 80] });
  curve(v, a, share, 5, 40, v.th.series[2]!);
  dot(v, a.X(s.d), a.Y(share(s.d)), v.th.series[1]!);
  const e = sites(s);
  const half = SITES / 2;
  const q = (x: number | string) => (veiled(s) ? '?' : String(x));
  const near = half - e.slice(0, half).reduce((x, y) => x + y, 0);
  const far = half - e.slice(half).reduce((x, y) => x + y, 0);
  values(v, L.t, [
    { label: v.tr('ions'), value: String(SITES) },
    { label: v.tr('electrons'), value: q(SITES - sphereNet(e)) },
    { label: v.tr('near'), value: q(signed(near)) },
    { label: v.tr('far'), value: q(signed(far)) },
    { label: v.tr('net'), value: q(signed(sphereNet(e))), strong: true },
  ]);
  foot(v, L.foot, indMessage(v, s), ['sphere', 'erdung', 'bandgenerator', 'kupfer']);
}

function drawScene(v: View, r: Rect, s: IndState): void {
  const g = v.g;
  box(v, r);
  const rodThere = s.state < 2;
  const R = Math.min(r.h * 0.34, r.w * 0.22);
  const sx = r.x + r.w * 0.67;
  const cy = r.y + r.h * 0.45;
  const ppc = (r.w * 0.34) / 40;
  const end = sx - R - s.d * ppc;
  if (rodThere) {
    const len = Math.min(r.w * 0.3, end - r.x - 8);
    if (len > 24) {
      const rr: Rect = { x: end - len, y: cy - 13, w: len, h: 26 };
      // negativ wie ein mit Wolle geriebener Kunststoffstab, positiv wie ein mit Seide geriebener Glasstab
      rod(v, rr, s.sign > 0 ? 'glass' : 'pvc');
      excessMarks(v, { x: rr.x + 4, y: rr.y + 3, w: rr.w - 8, h: 20 }, s.sign * 6, 6);
    }
    segment(v, end, cy + R * 0.75, sx - R, cy + R * 0.75, v.th.muted, 1);
    text(v, `d = ${v.fmt.num(s.d, 0)} cm`, (end + sx - R) / 2, cy + R * 0.75 + 16, { size: 12, color: v.th.muted, align: 'center' });
  }
  const img = v.image('sphere');
  if (img && img.naturalWidth > 0) {
    g.drawImage(img, 26, 26, 588, 588, sx - R, cy - R, 2 * R, 2 * R);
    g.save();
    g.beginPath();
    g.arc(sx, cy, R * 0.97, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.5 : 0.25);
    g.fill();
    g.restore();
  } else {
    g.save();
    g.beginPath();
    g.arc(sx, cy, R, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.muted, 0.2);
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
  }
  // Erdung
  if (s.state === 1) {
    const y0 = cy + R;
    const y1 = Math.min(r.y + r.h - 22, y0 + 26);
    segment(v, sx, y0, sx, y1, v.th.text, 2);
    for (let k = 0; k < 3; k++) segment(v, sx - 14 + k * 4, y1 + k * 5, sx + 14 - k * 4, y1 + k * 5, v.th.text, 2);
    text(v, v.tr('earth'), sx + 22, y1 + 8, { size: 12, color: v.th.muted });
    if (!s.hidden) {
      // Elektronen fließen ab (negativer Stab) bzw. kommen nach (positiver Stab)
      for (let k = 0; k < 2; k++) mark(v, sx + 9, y0 + ((s.t * 0.8 + k / 2) % 1) * (y1 - y0), -1, 5);
      arrow(v, sx - 16, s.sign < 0 ? y0 + 2 : y1, sx - 16, s.sign < 0 ? y1 : y0 + 2, v.th.series[0]!, 2);
    }
  }
  text(v, v.tr('sphere'), sx, cy - R - 8, { size: 12, color: v.th.muted, align: 'center' });
  if (veiled(s)) {
    text(v, '?', sx, cy + 4, { size: R * 0.8, weight: 800, align: 'center', base: 'middle' });
    return;
  }
  // Rümpfe in 5 Spalten × 2 Reihen, von links (nah) nach rechts (fern)
  const e = sites(s);
  const rad = Math.max(4, Math.min(8, R / 9));
  const jit = (k: number) => Math.sin(s.t * 3 + k * 1.7) * 1.2;
  e.forEach((count, i) => {
    const x = sx + (Math.floor(i / 2) - 2) * R * 0.34;
    const y = cy + (i % 2 ? 1 : -1) * R * 0.4;
    mark(v, x, y, 1, rad);
    for (let k = 0; k < count; k++) mark(v, x + jit(i + k), y + (k ? -1 : 1) * rad * 2 + jit(i + k + 3), -1, rad);
  });
}
