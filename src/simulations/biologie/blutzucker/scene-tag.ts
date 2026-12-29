/** Ansicht „Ein Tag“: Glucose, Insulin und Glucagon über 24 Stunden; Mahlzeiten und Bewegung verschiebbar. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, curve, fit, frame, label, legend, lineIcon, measure, type Axes, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { mmol, SPORT_MINUTES, type Day, type Series } from './model';
import { particleColor } from './parts';

export type MealKey = 'frueh' | 'essen' | 'abend' | 'sport';
export const MEAL_KEYS: readonly MealKey[] = ['frueh', 'essen', 'abend', 'sport'];

export interface TagState {
  day: Day;
  series: Series;
  /** Zeiger in Stunden */
  hour: number;
  move: (key: MealKey, hour: number) => void;
  setHour: (hour: number) => void;
}

/** Uhrzeit „13:30“ */
export function clockText(hour: number): string {
  const m = Math.round(hour * 60) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}
const sample = (a: Float64Array, minute: number): number => a[Math.max(0, Math.min(a.length - 1, Math.round(minute)))]!;

/** Grüner Bereich 70 bis 140 mg/dL */
export function band(v: PanelView, a: Axes): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.18 : 0.13);
  g.fillRect(a.left, a.Y(140), a.right - a.left, a.Y(70) - a.Y(140));
  g.restore();
}

/** Teller, Brot, Frühstück oder Fahrrad als Zeichen auf der Zeitleiste */
export function mealIcon(v: PanelView, key: MealKey, x: number, y: number, size: number): void {
  const g = v.g;
  const img = key === 'sport' ? v.image('fahrrad') : key === 'frueh' ? (v.image('fruehstueck') ?? v.image('brot')) : key === 'abend' ? v.image('brot') : null;
  if (img) {
    const s = size / Math.max(img.width, img.height);
    const k = key === 'sport' ? 1.25 : 1;
    if (key === 'sport' && v.th.dark) {
      // dunkles Rad auf dunklem Grund: helle Scheibe dahinter
      g.save();
      g.fillStyle = withAlpha('#ffffff', 0.75);
      g.beginPath();
      g.ellipse(x, y, size * 0.72, size * 0.52, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.drawImage(img, x - (img.width * s * k) / 2, y - (img.height * s * k) / 2, img.width * s * k, img.height * s * k);
    return;
  }
  const r = size / 2;
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (key === 'sport') {
    g.strokeStyle = v.th.text;
    g.lineWidth = Math.max(1.6, r * 0.11);
    for (const dx of [-0.62, 0.62]) {
      g.beginPath();
      g.arc(x + dx * r, y + r * 0.25, r * 0.42, 0, Math.PI * 2);
      g.stroke();
    }
    g.strokeStyle = v.th.series[3]!;
    g.beginPath();
    g.moveTo(x - 0.62 * r, y + r * 0.25);
    g.lineTo(x - 0.15 * r, y - r * 0.3);
    g.lineTo(x + 0.38 * r, y - r * 0.3);
    g.lineTo(x, y + r * 0.25);
    g.closePath();
    g.moveTo(x + 0.62 * r, y + r * 0.25);
    g.lineTo(x + 0.3 * r, y - r * 0.55);
    g.lineTo(x + 0.55 * r, y - r * 0.55);
    g.moveTo(x - 0.15 * r, y - r * 0.3);
    g.lineTo(x - 0.25 * r, y - r * 0.55);
    g.stroke();
  } else if (key === 'abend') {
    g.beginPath();
    g.moveTo(x - r * 0.75, y + r * 0.65);
    g.lineTo(x - r * 0.75, y - r * 0.2);
    g.bezierCurveTo(x - r * 1.1, y - r * 0.85, x + r * 1.1, y - r * 0.85, x + r * 0.75, y - r * 0.2);
    g.lineTo(x + r * 0.75, y + r * 0.65);
    g.closePath();
    g.fillStyle = mixColor(v.th.series[3]!, '#fff2d8', 0.55);
    g.fill();
    g.strokeStyle = mixColor(v.th.series[3]!, '#3a2000', 0.35);
    g.lineWidth = r * 0.16;
    g.stroke();
  } else {
    g.beginPath();
    g.arc(x, y, r * 0.95, 0, Math.PI * 2);
    g.fillStyle = v.th.dark ? '#c9d0da' : '#ffffff';
    g.fill();
    g.strokeStyle = withAlpha('#000000', 0.35);
    g.lineWidth = 1.4;
    g.stroke();
    g.beginPath();
    g.arc(x, y, r * 0.66, 0, Math.PI * 2);
    g.stroke();
    for (const [dx, dy, rr, c] of [
      [-0.25, -0.1, 0.3, v.th.series[3]!],
      [0.25, -0.15, 0.24, v.th.series[2]!],
      [0.05, 0.28, 0.27, v.th.series[1]!],
    ] as const) {
      g.beginPath();
      g.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2);
      g.fillStyle = key === 'frueh' ? mixColor(c, '#f2c14e', 0.55) : c;
      g.fill();
    }
  }
  g.restore();
}

export function drawTag(v: PanelView, r: Rect, s: TagState): void {
  const { pad, gap } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad - 2 * gap;
  const compact = H < 500;
  const lineH = compact ? 70 : Math.max(84, Math.min(104, H * 0.17));
  const h1 = Math.round((H - lineH) * (compact ? 0.54 : 0.58));
  const h2 = H - lineH - h1;
  const hours = [0, 4, 8, 12, 16, 20, 24];
  const c = particleColor(v, 'glucose');
  const max = Math.max(150, Math.ceil(Math.max(...s.series.G) / 50) * 50);
  const r1: Rect = { x: pad, y: pad, w: full, h: h1 };
  const a = chart(v, r1, { title: v.tr('dayTitle'), short: v.tr('dayShort'), accent: c, x1: 24, y0: 0, y1: max, xTicks: hours, yTicks: [0, 50, 100, 150, 200, 250, 300].filter((q) => q <= max && (!compact || q % 100 === 0)), xLabel: '', yLabel: v.tr('axG'), extraBottom: compact ? -18 : 0 });
  band(v, a);
  const r2: Rect = { x: pad, y: pad + h1 + gap, w: full, h: h2 };
  const hmax = 6;
  const tight = h2 < 210;
  const b = chart(v, r2, { title: v.tr('hormTitle'), short: v.tr('hormShort'), accent: particleColor(v, 'insulin'), x1: 24, y1: hmax, xTicks: hours, xText: (x) => `${x}`, yTicks: tight ? [0, 3, 6] : [0, 2, 4, 6], xLabel: '', yLabel: v.tr('axRel'), extraBottom: compact ? -18 : -14 });
  const at = s.hour * 60;
  const show = !v.hide;
  if (show) {
    curve(v, a, 24, (x) => sample(s.series.G, x * 60), c, { width: 2.8, fill: true });
    curve(v, b, 24, (x) => sample(s.series.I, x * 60), particleColor(v, 'insulin'), { width: 2.6 });
    curve(v, b, 24, (x) => sample(s.series.N, x * 60), particleColor(v, 'glukagon'), { width: 2.6, dash: [7, 4] });
  } else for (const ax of [a, b]) label(v, '?', (ax.left + ax.right) / 2, (ax.top + ax.bottom) / 2, { size: 40, weight: 750, align: 'center', color: v.th.series[4] });

  // Zeiger durch beide Diagramme
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.5;
  for (const ax of [a, b]) {
    g.beginPath();
    g.moveTo(ax.X(s.hour), ax.top - 4);
    g.lineTo(ax.X(s.hour), ax.bottom);
    g.stroke();
  }
  g.restore();
  if (show) {
    for (const [ax, val, col] of [
      [a, sample(s.series.G, at), c],
      [b, sample(s.series.I, at), particleColor(v, 'insulin')],
      [b, sample(s.series.N, at), particleColor(v, 'glukagon')],
    ] as const) {
      g.beginPath();
      g.arc(ax.X(s.hour), ax.Y(Math.min(val, ax === a ? max : hmax)), 5, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
      g.strokeStyle = v.th.bg;
      g.lineWidth = 2;
      g.stroke();
    }
    const G = sample(s.series.G, at);
    const text = `${v.tr('clock', { t: clockText(s.hour) })} · ${v.fmt.num(G, 0)} mg/dL`;
    const room = r1.w - 28;
    const long = `${text} (${v.fmt.num(mmol(G), 1)} mmol/L)`;
    const t = measure(v, long, 13.5, 700) < room - 130 ? long : text;
    label(v, t, r1.x + r1.w - 12, a.top - 18, { size: fit(v, t, 13.5, room, 700), weight: 700, align: 'right' });
    const items = [
      { text: v.tr('p_insulin'), icon: lineIcon(v, particleColor(v, 'insulin')) },
      { text: v.tr('p_glukagon'), icon: lineIcon(v, particleColor(v, 'glukagon'), [5, 3]) },
    ];
    const lw = items.reduce((n, it) => n + measure(v, it.text, 12.5) + 36, 0);
    legend(v, items, Math.max(r2.x + 100, r2.x + r2.w - lw), b.top - 28, lw);
    label(v, v.tr('band'), a.right - 4, a.Y(70) + 10, { size: 11, align: 'right', color: v.th.muted, halo: true });
  }
  for (const [id, ax] of [
    ['cur_1', a],
    ['cur_2', b],
  ] as const)
    v.grab(id, { x: ax.left, y: ax.top, w: ax.right - ax.left, h: ax.bottom - ax.top }, (x) => s.setHour(Math.max(0, Math.min(24, ax.invX(x)))));

  // Zeitleiste mit Mahlzeiten und Bewegung
  const r3: Rect = { x: pad, y: r.h - pad - lineH, w: full, h: lineH };
  card(v, r3);
  label(v, v.tr('timeline'), r3.x + 12, r3.y + 13, { size: fit(v, v.tr('timeline'), 12.5, r3.w - 24, 650), weight: 650 });
  const ty = r3.y + r3.h - 22;
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(a.left, ty);
  g.lineTo(a.right, ty);
  g.stroke();
  for (let h = 0; h <= 24; h += 2) {
    g.beginPath();
    g.moveTo(a.X(h), ty - 4);
    g.lineTo(a.X(h), ty + 4);
    g.stroke();
    if (h % 4 === 0) label(v, `${h}`, a.X(h), ty + 14, { size: 11.5, align: 'center', color: v.th.muted });
  }
  g.restore();
  if (s.day.sport > 0) {
    g.save();
    roundRect(g, a.X(s.day.sport), ty - 7, a.X(SPORT_MINUTES / 60) - a.X(0), 14, 5);
    g.fillStyle = withAlpha(v.th.series[3]!, 0.55);
    g.fill();
    g.restore();
  }
  const size = Math.min(38, lineH - 46, full / 11);
  for (const key of MEAL_KEYS) {
    const hour = s.day[key];
    if (hour <= 0) continue;
    const x = a.X(key === 'sport' ? hour + SPORT_MINUTES / 120 : hour);
    const y = ty - size / 2 - 7;
    mealIcon(v, key, x, y, size);
    v.grab(`m_${key}`, { x: x - size * 0.6, y: y - size / 2 - 3, w: size * 1.2, h: size + 14 }, (px) => s.move(key, Math.max(0.5, Math.min(23, Math.round((a.invX(px) - (key === 'sport' ? 0.5 : 0)) * 2) / 2))));
  }
}
