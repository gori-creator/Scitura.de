/** Ansicht „Raben- und Nebelkrähe“: Profil von West nach Ost mit der Mischzone. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, clipTo, curve, fit, frame, handle, label, measure, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { drawCarrionCrow, drawHoodedCrow, drawMixedCrow } from './art-birds';
import { lin, rnd, type G } from './art-util';
import { crowMix, greyShare, inZone, X_MAX, ZONE_KM } from './model';

export interface CrowState {
  x: number;
  onX: (x: number) => void;
}

type Kind = 'black' | 'mixed' | 'grey';
const DRAW: Record<Kind, (g: G) => void> = { black: drawCarrionCrow, mixed: drawMixedCrow, grey: drawHoodedCrow };

/** Krähe mit Fußsohle bei (x, y), `size` = Breite in Pixeln */
function crow(v: PanelView, kind: Kind, x: number, y: number, size: number, mirror = false): void {
  const g = v.g;
  const img = kind === 'black' ? v.image('rabenkraehe') : kind === 'grey' ? v.image('nebelkraehe') : null;
  g.save();
  g.translate(x, y);
  if (mirror) g.scale(-1, 1);
  if (img) {
    const k = size / img.width;
    g.drawImage(img, -size / 2, -img.height * k * 0.95, size, img.height * k);
  } else {
    g.scale(size / 100, size / 100);
    g.translate(-50, -93);
    DRAW[kind](g);
  }
  g.restore();
}

function landscape(v: PanelView, r: Rect, s: CrowState): void {
  const g = v.g;
  const dark = v.th.dark;
  const X = (km: number) => r.x + ((km + X_MAX) / (2 * X_MAX)) * r.w;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 14);
  g.clip();
  g.fillStyle = lin(g, 0, r.y, 0, r.y + r.h, dark ? ['#152238', '#2b3d55'] : ['#b5dcf4', '#eef7fc']);
  g.fillRect(r.x, r.y, r.w, r.h);
  const base = r.y + r.h * 0.72;
  const hill = (km: number) => base - (Math.sin(km * 0.021 + 1) * 0.5 + Math.sin(km * 0.05) * 0.2) * r.h * 0.13;
  for (const [dy, c] of [
    [-r.h * 0.14, dark ? '#22324a' : '#a9c4d4'],
    [0, dark ? '#2c4526' : '#8fbf64'],
  ] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(r.x, r.y + r.h);
    for (let km = -X_MAX; km <= X_MAX; km += 8) g.lineTo(X(km), hill(dy ? km * 1.7 + 90 : km) + dy);
    g.lineTo(r.x + r.w, r.y + r.h);
    g.fill();
  }
  // Fluss in der Mitte, Felder und Bäume
  g.fillStyle = dark ? '#2a5a78' : '#6fb4d8';
  g.beginPath();
  g.moveTo(X(-3), hill(0));
  g.bezierCurveTo(X(12), base + r.h * 0.08, X(-20), base + r.h * 0.16, X(-4), r.y + r.h);
  g.lineTo(X(12), r.y + r.h);
  g.bezierCurveTo(X(-2), base + r.h * 0.16, X(24), base + r.h * 0.08, X(3), hill(0));
  g.fill();
  for (let i = 0; i < 34; i++) {
    const km = -X_MAX + rnd(i, 95) * 2 * X_MAX;
    if (Math.abs(km) < 14) continue;
    const y = hill(km) + 3;
    const h = r.h * (0.05 + rnd(i, 96) * 0.05);
    g.fillStyle = dark ? '#3a2a1c' : '#6d4a2b';
    g.fillRect(X(km) - h * 0.09, y - h * 0.7, h * 0.18, h * 0.75);
    g.fillStyle = dark ? '#1f3a1c' : '#4d8a3a';
    for (const [dx, dy, rr] of [
      [0, -1.5, 0.62],
      [-0.42, -1.05, 0.5],
      [0.42, -1.05, 0.5],
    ] as const) {
      g.beginPath();
      g.arc(X(km) + dx * h, y + dy * h, rr * h, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Mischzone
  g.fillStyle = withAlpha(v.th.series[3]!, 0.17);
  g.fillRect(X(-ZONE_KM / 2), r.y, X(ZONE_KM / 2) - X(-ZONE_KM / 2), r.h);
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.9);
  g.setLineDash([5, 4]);
  g.lineWidth = 1.5;
  for (const km of [-ZONE_KM / 2, ZONE_KM / 2]) {
    g.beginPath();
    g.moveTo(X(km), r.y);
    g.lineTo(X(km), r.y + r.h);
    g.stroke();
  }
  g.setLineDash([]);
  // Krähen in der Landschaft: nach dem Anteil am jeweiligen Ort
  const n = 15;
  const size = Math.max(22, Math.min(46, r.w / 13));
  for (let i = 0; i < n; i++) {
    const km = -X_MAX + ((i + 0.5) / n) * 2 * X_MAX;
    const m = crowMix(km);
    const u = rnd(i, 97) * 12;
    const kind: Kind = u < m.black ? 'black' : u < m.black + m.mixed ? 'mixed' : 'grey';
    const flying = i % 3;
    crow(v, kind, X(km), Math.min(r.y + r.h - 5, hill(km) + 8 + rnd(i, 98) * r.h * 0.18 - (flying === 0 ? r.h * 0.2 : 0)), size, rnd(i, 99) > 0.5);
  }
  // Standort
  const px = Math.min(r.x + r.w - 10, Math.max(r.x + 10, X(s.x)));
  g.fillStyle = v.th.series[0]!;
  g.beginPath();
  g.moveTo(px, r.y + 46);
  g.lineTo(px - 8, r.y + 32);
  g.lineTo(px + 8, r.y + 32);
  g.closePath();
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.9);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(px, r.y + 46);
  g.lineTo(px, r.y + r.h);
  g.stroke();
  g.restore();
  const west = `← ${v.tr('k_west')}`;
  const east = `${v.tr('k_east')} →`;
  label(v, west, r.x + 10, r.y + 15, { size: 13.5, weight: 750, halo: true });
  label(v, east, r.x + r.w - 10, r.y + 15, { size: 13.5, weight: 750, align: 'right', halo: true });
  const room = r.w - measure(v, west, 13.5, 750) - measure(v, east, 13.5, 750) - 50;
  const zone = v.tr('k_zone');
  const fs = fit(v, zone, 12.5, room, 700);
  label(v, zone, r.x + r.w / 2, r.y + 15, { size: fs, weight: 700, align: 'center', halo: true });
  v.grab('x', r, (mx) => s.onX(Math.round((((mx - r.x) / r.w) * 2 * X_MAX - X_MAX) / 5) * 5));
}

function graph(v: PanelView, r: Rect, s: CrowState): void {
  const col = v.th.series[4]!;
  const a = chart(v, r, {
    title: v.tr('k_chart'),
    accent: col,
    x0: -X_MAX,
    x1: X_MAX,
    y1: 100,
    xTicks: [-200, -100, 0, 100, 200],
    yTicks: [0, 50, 100],
    xLabel: v.tr('k_x'),
    yLabel: '%',
  });
  v.g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.14);
  v.g.fillRect(a.X(-ZONE_KM / 2), a.top, a.X(ZONE_KM / 2) - a.X(-ZONE_KM / 2), a.bottom - a.top);
  if (v.hide) {
    veil(v, { x: a.left + 8, y: a.top + 4, w: a.right - a.left - 16, h: a.bottom - a.top - 8 }, v.tr('veil'));
    return;
  }
  curve(v, a, X_MAX, (x) => 100 * greyShare(x), col, { x0: -X_MAX, width: 3 });
  handle(v, a, s.x, 100 * greyShare(s.x), col);
  v.grab('x2', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 16 }, (px) => s.onX(Math.round(Math.max(-X_MAX, Math.min(X_MAX, a.invX(px))) / 5) * 5));
}

function here(v: PanelView, r: Rect, s: CrowState, inner: number): void {
  const col = v.th.series[0]!;
  card(v, r, col);
  clipTo(v, r, () => {
    const w = r.w - 2 * inner;
    let y = cardTitle(v, r, v.tr('k_here'), col, `x = ${v.fmt.num(s.x, 0)} km`);
    const bottom = r.y + r.h - 6;
    if (v.hide) {
      veil(v, { x: r.x + inner, y, w, h: bottom - y - 4 }, v.tr('veil'));
      return;
    }
    const where = `x = ${v.fmt.num(s.x, 0)} km · ${v.tr('k_share', { p: v.fmt.num(100 * greyShare(s.x), 0) })}`;
    label(v, where, r.x + inner, y + 6, { size: fit(v, where, 13.5, w, 700), weight: 700 });
    y += 18;
    const m = crowMix(s.x);
    const kinds: Kind[] = [...Array<Kind>(m.black).fill('black'), ...Array<Kind>(m.mixed).fill('mixed'), ...Array<Kind>(m.grey).fill('grey')];
    const textH = Math.min(86, (bottom - y) * 0.42);
    const gridH = bottom - y - textH - 18;
    const cols = gridH < 70 ? 12 : 4 * Math.ceil(w / Math.max(1, gridH) / 1.6) > 8 ? 6 : 4;
    const rows = Math.ceil(12 / cols);
    const cell = Math.min(w / cols, gridH / rows);
    const x0 = r.x + inner + (w - cell * cols) / 2;
    kinds.forEach((k, i) => crow(v, k, x0 + cell * ((i % cols) + 0.5), y + cell * (Math.floor(i / cols) + 0.95), cell * 1.04));
    y += cell * rows + 9;
    const counts = [v.tr('k_black', { n: m.black }), v.tr('k_mixed', { n: m.mixed }), v.tr('k_grey', { n: m.grey })].join(' · ');
    label(v, counts, r.x + r.w / 2, y, { size: fit(v, counts, 13, w, 650), weight: 650, align: 'center' });
    y += 12;
    const key = inZone(s.x) ? 'k_zone_t' : s.x < 0 ? 'k_west_t' : 'k_east_t';
    paragraph(v, `${v.tr(key)} ${v.tr('k_dispute')}`, r.x + inner, y, w, { size: 13, maxH: bottom - y });
  });
}

export function drawCrows(v: PanelView, r: Rect, s: CrowState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  if (narrow) {
    const lh = Math.round(r.h * 0.23);
    const gh = Math.round(r.h * 0.32);
    landscape(v, { x: pad, y: pad, w: full, h: lh }, s);
    graph(v, { x: pad, y: pad + lh + gap, w: full, h: gh }, s);
    here(v, { x: pad, y: pad + lh + gh + 2 * gap, w: full, h: r.h - 2 * pad - lh - gh - 2 * gap }, s, inner);
    return;
  }
  const lh = Math.round(r.h * 0.42);
  landscape(v, { x: pad, y: pad, w: full, h: lh }, s);
  const gw = Math.round((full - gap) * 0.54);
  const top = pad + lh + gap;
  graph(v, { x: pad, y: top, w: gw, h: r.h - pad - top }, s);
  here(v, { x: pad + gw + gap, y: top, w: full - gap - gw, h: r.h - pad - top }, s, inner);
}
