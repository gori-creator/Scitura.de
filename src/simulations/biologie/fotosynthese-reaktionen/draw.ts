/** Gezeichnete Bausteine: Atomkugeln, Moleküle, Pfeile, Textkarte, Spektralfarben. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, label, meter, paragraph, type PanelView } from '../../../sim-core/bio';

export const C = (v: PanelView) => ({
  light: v.th.dark ? '#ffd54a' : '#d99a00',
  electron: v.th.dark ? '#ffd54a' : '#e0a100',
  proton: v.th.series[1]!,
  water: v.th.series[0]!,
  green: v.th.series[2]!,
  atp: v.th.series[3]!,
  nadph: v.th.series[4]!,
  oxygen: v.th.series[1]!,
  marked: v.th.series[3]!,
  carbon: v.th.dark ? '#8d97a6' : '#59616e',
});

/** Kugel mit Glanzlicht */
export function ball(v: PanelView, x: number, y: number, r: number, color: string, text?: string, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.55));
  gr.addColorStop(0.5, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.3));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  if (text) label(v, text, x, y + 0.5, { size: Math.max(9, r * (text.length > 1 ? 0.9 : 1.15)), weight: 750, align: 'center', color: '#ffffff' });
  g.restore();
}

/** C-Kette aus n Kugeln, mittig um (x, y); `glow` hebt die letzten Kugeln hervor (neu gebunden) */
export function carbonChain(v: PanelView, x: number, y: number, n: number, r: number, glow = 0): void {
  const d = r * 1.7;
  const x0 = x - ((n - 1) * d) / 2;
  for (let i = 0; i < n; i++) ball(v, x0 + i * d, y + (n > 1 ? (i % 2 ? 1 : -1) * r * 0.25 : 0), r, i >= n - glow ? C(v).green : C(v).carbon);
}

export function arrow(v: PanelView, x1: number, y1: number, x2: number, y2: number, color: string, w = 3): void {
  const g = v.g;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 4 + w * 2.2;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(a) * h * 0.8, y2 - Math.sin(a) * h * 0.8);
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - Math.cos(a - 0.45) * h, y2 - Math.sin(a - 0.45) * h);
  g.lineTo(x2 - Math.cos(a + 0.45) * h, y2 - Math.sin(a + 0.45) * h);
  g.closePath();
  g.fill();
  g.restore();
}

export interface Row {
  name: string;
  value: string;
  /** Balkenlänge 0 … 1; ohne Angabe nur Name und Wert */
  share?: number;
}

/** Karte mit Überschrift, Erklärtext und Zeilen darunter; bei verdeckter Lösung stehen Fragezeichen */
export function info(v: PanelView, r: Rect, title: string, accent: string, text: string, rows: readonly Row[] = [], note?: string, short?: string): void {
  const g = v.g;
  card(v, r, accent);
  const y0 = cardTitle(v, r, title, accent, short);
  const x = r.x + 14;
  const w = r.w - 28;
  const noteH = note ? paragraph(v, note, x, 0, w, { size: 11.5, draw: false }) + 6 : 0;
  const end = r.y + r.h - 8 - noteH;
  const avail = end - y0;
  // Zeilen stehen unten; der Text bekommt den Rest
  const rh = rows.length ? Math.max(17, Math.min(rows.some((z) => z.share !== undefined) ? 34 : 26, (avail * 0.62) / rows.length)) : 0;
  const block = rows.length * rh;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const used = text ? paragraph(v, text, x, y0, w, { size: 14, maxH: Math.max(15, avail - block - 8) }) : 0;
  let y = Math.min(y0 + used + (used ? 10 : 0), end - block);
  for (const z of rows) {
    const value = v.hide ? '?' : z.value;
    if (z.share !== undefined && rh >= 31) meter(v, x, y, w, z.name, value, v.hide ? null : z.share, accent);
    else {
      g.fillStyle = withAlpha(v.th.text, 0.1);
      g.fillRect(x, y + 1, w, 1);
      label(v, z.name, x, y + rh / 2 + 1, { size: fit(v, z.name, 13, w - 74) });
      label(v, value, x + w, y + rh / 2 + 1, { size: 14, weight: 700, align: 'right' });
    }
    y += rh;
  }
  if (note) paragraph(v, note, x, end + 4, w, { size: 11.5, color: v.th.muted });
  g.restore();
}

/** Abgerundetes Feld mit Verlauf und Rand */
export function block(v: PanelView, x: number, y: number, w: number, h: number, color: string, radius = 10, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.35));
  gr.addColorStop(1, mixColor(color, '#000000', 0.22));
  roundRect(g, x, y, w, h, radius);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.4);
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
}

/** Anzeigefarbe einer Wellenlänge zwischen 400 und 700 nm (physikalische Farbe, unabhängig vom Thema) */
export function spectral(nm: number): string {
  const stops: readonly [number, number, number, number][] = [
    [400, 118, 0, 180],
    [440, 40, 40, 255],
    [490, 0, 200, 255],
    [520, 40, 220, 60],
    [570, 230, 235, 0],
    [600, 255, 150, 0],
    [650, 255, 20, 0],
    [700, 170, 0, 0],
  ];
  let i = 1;
  while (i < stops.length - 1 && nm > stops[i]![0]) i++;
  const [a, b] = [stops[i - 1]!, stops[i]!];
  const u = Math.min(1, Math.max(0, (nm - a[0]) / (b[0] - a[0])));
  const c = (k: 1 | 2 | 3) => Math.round(a[k] + (b[k] - a[k]) * u);
  return `#${[c(1), c(2), c(3)].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}
