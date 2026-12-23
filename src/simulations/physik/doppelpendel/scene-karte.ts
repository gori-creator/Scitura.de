/** Ansicht „Ordnung und Chaos“: Karte der Zeit bis zum ersten Überschlag über alle Startwinkel. */
import { mixColor, offscreenCanvas, withAlpha, type Rect } from '../../../sim-core';
import { badColor, chips, frame, fx, mainColor, measure, paragraph, segment, table, text, type Message, type Tv, type View } from './common';
import { flipEnergyLower, flipEnergyUpper, G, MAP_T, potentialEnergy, type FlipMap, type Pendulum } from './model';
import { photos } from './tiles';

export interface KarteState {
  map: FlipMap;
  pendulum: Pendulum;
  a1: number;
  a2: number;
  /** Zeit bis zum ersten Überschlag für den gewählten Punkt (`null` = keiner in MAP_T s). */
  own: number | null;
  hidden: boolean;
}

export const mapChips = (v: View, active: 'flip' | 'log') => [
  { id: 'kt-flip', label: v.tr('mFlip'), aria: v.tr('mFlip'), active: active === 'flip' },
  { id: 'kt-log', label: v.tr('mLog'), aria: v.tr('mLog'), active: active === 'log' },
];

export function karteMessage(t: Tv, s: KarteState): Message {
  if (!s.map.done) return { tone: 'info', text: t.tr('mWorking', { p: fx(t, s.map.progress * 100, 0) }) };
  if (s.hidden) return { tone: 'info', text: t.tr('mHidden') };
  const vars = { a: fx(t, s.a1, 0), b: fx(t, s.a2, 0), t: fx(t, s.own ?? 0, 1), T: MAP_T };
  if (s.own !== null) return { tone: 'no', text: t.tr('mFlipped', vars) };
  const blocked = potentialEnergy([(s.a1 * Math.PI) / 180, (s.a2 * Math.PI) / 180, 0, 0], s.pendulum) < Math.min(flipEnergyLower(s.pendulum), flipEnergyUpper(s.pendulum));
  return { tone: 'ok', text: t.tr(blocked ? 'mBlocked' : 'mNoFlip', vars) };
}

/** Farbe zu einer Zeit: kurz = Warnfarbe, lang = Hauptfarbe. */
export function timeColor(v: Pick<View, 'th'>, time: number): string {
  if (time < 0) return mixColor(v.th.bg, v.th.text, 0.12);
  const u = Math.sqrt(Math.min(1, time / MAP_T));
  return u < 0.5 ? mixColor(badColor(v), v.th.series[3]!, u * 2) : mixColor(v.th.series[3]!, mainColor(v), (u - 0.5) * 2);
}

let cache: { key: string; canvas: HTMLCanvasElement } | null = null;

function mapImage(v: View, map: FlipMap, id: string): HTMLCanvasElement {
  const key = `${id}|${map.progress}|${v.th.dark}|${v.th.bg}|${v.th.series[0]}`;
  if (cache && cache.key === key) return cache.canvas;
  const { canvas, g } = offscreenCanvas(map.n, map.n, 1);
  // Farben nur wenige Male berechnen
  const colors = new Map<number, string>();
  const pick = (value: number): string => {
    const q = value < 0 ? -1 : Math.round(value * 10) / 10;
    let c = colors.get(q);
    if (!c) colors.set(q, (c = timeColor(v, q)));
    return c;
  };
  for (let j = 0; j < map.n; j++) {
    for (let i = 0; i < map.n; i++) {
      const value = map.value(i, j);
      g.fillStyle = Number.isNaN(value) ? mixColor(v.th.bg, v.th.text, 0.04) : pick(value);
      // Zeile 0 ist a2 = −180° und gehört nach unten
      g.fillRect(i, map.n - 1 - j, 1, 1);
    }
  }
  cache = { key, canvas };
  return canvas;
}

export function drawKarte(v: View, r: Rect, s: KarteState, mapId: string): void {
  const a = frame(v, r, v.tr('tKarte'), karteMessage(v, s));
  const chipH = chips(v, a.x, a.y, a.w, mapChips(v, 'flip'), 2, v.compact ? 28 : 32);
  const top = a.y + chipH + 6;
  const h = a.bottom - top;
  const legendW = v.compact ? a.w : Math.max(200, a.w * 0.36);
  const size = Math.max(120, v.compact ? Math.min(a.w - 46, h - 222) : Math.min(h - 54, a.w - legendW - 56));
  const x0 = v.compact ? a.x + 40 + Math.max(0, (a.w - 46 - size) / 2) : a.x + 42;
  const y0 = top + 20;
  const g = v.g;
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(mapImage(v, s.map, mapId), x0, y0, size, size);
  g.restore();
  const px = (a1: number) => x0 + ((a1 + 180) / 360) * size;
  const py = (a2: number) => y0 + size - ((a2 + 180) / 360) * size;

  // Grenze, unter der die Energie für keinen Überschlag reicht
  drawBoundary(v, s.pendulum, px, py);
  segment(v, x0, y0 + size, x0 + size, y0 + size, v.th.text, 1.2);
  segment(v, x0, y0, x0, y0 + size, v.th.text, 1.2);
  for (const t of [-180, -90, 0, 90, 180]) {
    segment(v, px(t), y0 + size, px(t), y0 + size + 4, v.th.text, 1);
    if (size >= 240 || t % 180 === 0) text(v, `${v.fmt.num(t, 0)}°`, Math.min(x0 + size - 14, Math.max(x0 + 14, px(t))), y0 + size + 17, { size: 12, align: 'center', color: v.th.muted });
    segment(v, x0 - 4, py(t), x0, py(t), v.th.text, 1);
    text(v, `${v.fmt.num(t, 0)}°`, x0 - 7, py(t) + 4, { size: 12, align: 'right', color: v.th.muted });
  }
  text(v, v.tr('mYName'), a.x, y0 - 8, { size: 12, weight: 700 });
  text(v, v.tr('mXName'), x0 + size / 2, y0 + size + 32, { size: 12, weight: 700, align: 'center' });
  // gewählter Punkt: Kreis mit dunklem und hellem Rand
  g.save();
  g.lineWidth = 4;
  g.strokeStyle = v.th.bg;
  g.beginPath();
  g.arc(px(s.a1), py(s.a2), 7, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 2;
  g.strokeStyle = v.th.text;
  g.stroke();
  g.restore();
  v.hit(`map:${x0}:${y0}:${size}`, { x: x0, y: y0, w: size, h: size });

  const lx = v.compact ? a.x : x0 + size + 18;
  const lw = v.compact ? a.w : a.x + a.w - lx;
  let ly = v.compact ? y0 + size + 38 : y0;
  // Farbskala
  const barW = lw - 4;
  const steps = 60;
  for (let i = 0; i < steps; i++) {
    g.save();
    g.fillStyle = timeColor(v, (i / (steps - 1)) * MAP_T);
    g.fillRect(lx + (barW * i) / steps, ly, barW / steps + 0.8, 14);
    g.restore();
  }
  text(v, '0 s', lx, ly + 28, { size: 12, color: v.th.muted });
  const mid = v.tr('mScale');
  if (measure(v, mid, 12) < barW - 70) text(v, mid, lx + barW / 2, ly + 28, { size: 12, color: v.th.muted, align: 'center' });
  text(v, `${MAP_T} s`, lx + barW, ly + 28, { size: 12, color: v.th.muted, align: 'right' });
  ly += 36;
  g.save();
  g.fillStyle = timeColor(v, -1);
  g.fillRect(lx, ly, 14, 14);
  g.restore();
  text(v, v.tr('mNoLegend', { T: MAP_T }), lx + 20, ly + 12, { size: 12 });
  ly += 22;
  const rows = [
    [v.tr('mPoint'), `${fx(v, s.a1, 0)}° | ${fx(v, s.a2, 0)}°`],
    [v.tr('mFirst'), s.hidden ? '?' : s.own === null ? v.tr('mNone') : `${fx(v, s.own, 1)} s`],
    [v.tr('mEnergy'), `${fx(v, potentialEnergy([(s.a1 * Math.PI) / 180, (s.a2 * Math.PI) / 180, 0, 0], s.pendulum), 1)} J`],
    [v.tr('mThreshold'), `${fx(v, Math.min(2 * s.pendulum.m2 * G * s.pendulum.l2, flipEnergyUpper(s.pendulum)), 1)} J`],
  ];
  const rowH = v.compact ? 18 : 20;
  if (ly + rowH * 5 <= a.bottom + 2) table(v, lx, ly, lw, [v.tr('colQty'), v.tr('colValue')], rows, { widths: [1.3, 1], rowH });
  const noteY = ly + 21 * 5 + 8;
  if (!v.compact && noteY + 70 <= a.bottom) paragraph(v, v.tr('mNote'), lx, noteY, lw, { size: 12.5, color: v.th.muted });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['winkel', 'kugel', 'gewicht', 'billard', 'wirbel', 'abakus']);
}

function drawBoundary(v: View, P: Pendulum, px: (a: number) => number, py: (a: number) => number): void {
  const eMin = Math.min(flipEnergyLower(P), flipEnergyUpper(P));
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.75);
  g.lineWidth = 1.4;
  g.setLineDash([4, 3]);
  for (const sign of [1, -1]) {
    g.beginPath();
    let open = false;
    for (let a1 = -180; a1 <= 180; a1 += 1) {
      const rest = eMin - (P.m1 + P.m2) * G * P.l1 * (1 - Math.cos((a1 * Math.PI) / 180));
      const c = 1 - rest / (P.m2 * G * P.l2);
      if (rest < 0 || c < -1 || c > 1) {
        open = false;
        continue;
      }
      const a2 = (sign * Math.acos(c) * 180) / Math.PI;
      if (open) g.lineTo(px(a1), py(a2));
      else g.moveTo(px(a1), py(a2));
      open = true;
    }
    g.stroke();
  }
  g.restore();
}
