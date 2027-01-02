/** Plastische Bausteine: Kugeln, Lipide, Proteine, Flüssigkeitshintergrund. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, chip, label, loc, type BiText, type PanelView } from '../../../sim-core/bio';

export function sphere(v: PanelView, x: number, y: number, r: number, color: string, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  const gr = g.createRadialGradient(x - r * 0.38, y - r * 0.4, r * 0.08, x, y, r);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.55));
  gr.addColorStop(0.55, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.32));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export interface LipidOptions {
  tails?: 1 | 2;
  /** Länge der Schwänze (px) */
  len: number;
  /** Knick eines Schwanzes (ungesättigt) */
  kink?: boolean;
  wob?: number;
  alpha?: number;
  color?: string;
}

/** Lipid: Kopf bei (x, y), Schwänze zeigen in Richtung `a` (Bogenmaß). */
export function lipid(v: PanelView, x: number, y: number, a: number, r: number, o: LipidOptions): void {
  const g = v.g;
  const color = o.color ?? bioColors(v.th).membrane;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const px = -dy;
  const py = dx;
  const two = (o.tails ?? 2) === 2;
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = mixColor(color, v.th.dark ? '#c9d1de' : '#7a6a58', 0.5);
  g.lineWidth = Math.max(1.4, r * (two ? 0.42 : 0.5));
  const offs = two ? [-0.46, 0.46] : [0];
  offs.forEach((off, i) => {
    g.beginPath();
    const at = (s: number, side: number) => [x + dx * s + px * (off * r + side), y + dy * s + py * (off * r + side)] as const;
    const [x0, y0] = at(r * 0.6, 0);
    g.moveTo(x0, y0);
    const w = (o.wob ?? 0) * r;
    const kink = o.kink && i === offs.length - 1;
    const pts: readonly (readonly [number, number])[] = kink
      ? [at(r * 0.6 + o.len * 0.4, w * 0.4), at(r * 0.6 + o.len * 0.68, r * 0.7 + w), at(r * 0.6 + o.len * 0.94, r * 0.75)]
      : [at(r * 0.6 + o.len * 0.33, w), at(r * 0.6 + o.len * 0.66, -w), at(r * 0.6 + o.len, w * 0.5)];
    for (const [qx, qy] of pts) g.lineTo(qx, qy);
    g.stroke();
  });
  g.restore();
  sphere(v, x, y, r, color, o.alpha ?? 1);
}

/** Protein als weicher Körper mit Verlauf. */
export function blob(v: PanelView, cx: number, cy: number, w: number, h: number, color: string, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  const gr = g.createRadialGradient(cx - w * 0.2, cy - h * 0.28, Math.min(w, h) * 0.05, cx, cy, Math.max(w, h) * 0.65);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.5));
  gr.addColorStop(0.55, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.34));
  g.fillStyle = gr;
  const a = w / 2;
  const b = h / 2;
  g.beginPath();
  g.moveTo(cx - a, cy - b * 0.45);
  g.bezierCurveTo(cx - a, cy - b * 1.1, cx - a * 0.25, cy - b * 1.05, cx, cy - b * 0.86);
  g.bezierCurveTo(cx + a * 0.4, cy - b * 1.12, cx + a, cy - b * 0.9, cx + a * 0.96, cy - b * 0.3);
  g.bezierCurveTo(cx + a * 0.8, cy, cx + a * 1.08, cy + b * 0.45, cx + a * 0.8, cy + b * 0.82);
  g.bezierCurveTo(cx + a * 0.5, cy + b * 1.12, cx - a * 0.2, cy + b * 0.9, cx - a * 0.45, cy + b);
  g.bezierCurveTo(cx - a * 1.1, cy + b * 0.95, cx - a * 0.82, cy + b * 0.25, cx - a, cy - b * 0.45);
  g.closePath();
  g.shadowColor = 'rgba(0,0,0,0.25)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 3;
  g.fill();
  g.restore();
}

/** Cholesterin: starres Ringsystem mit kurzem Schwanz, Kopf (OH) oben bzw. zur Wasserseite (dir = 1 oben). */
export function cholesterol(v: PanelView, x: number, yHead: number, dir: 1 | -1, r: number): void {
  const g = v.g;
  const color = v.th.series[4]!;
  g.save();
  g.fillStyle = color;
  g.strokeStyle = mixColor(color, '#000000', 0.35);
  g.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const cy = yHead + dir * (r * 1.1 + i * r * 1.15);
    const cx = x + (i % 2 ? r * 0.25 : -r * 0.15);
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const q = (Math.PI / 3) * k;
      const X = cx + Math.cos(q) * r * 0.72;
      const Y = cy + Math.sin(q) * r * 0.72;
      if (k) g.lineTo(X, Y);
      else g.moveTo(X, Y);
    }
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.lineWidth = r * 0.4;
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.moveTo(x + r * 0.25, yHead + dir * r * 5);
  g.lineTo(x - r * 0.2, yHead + dir * r * 6.2);
  g.stroke();
  g.restore();
  sphere(v, x - r * 0.15, yHead, r * 0.55, '#e0524c');
}

/** verzweigte Zuckerkette ab (x, y) nach oben; Höhe rund 5·r */
export function sugar(v: PanelView, x: number, y: number, r: number): void {
  const c = v.th.series[2]!;
  const g = v.g;
  const pts: readonly (readonly [number, number])[] = [
    [0, -1],
    [0, -2.7],
    [-1.3, -4],
    [1.3, -4],
    [1.9, -5.6],
  ];
  g.save();
  g.strokeStyle = mixColor(c, '#000000', 0.25);
  g.lineWidth = Math.max(1.5, r * 0.35);
  g.beginPath();
  for (const [a, b] of [
    [-1, 0],
    [0, 1],
    [1, 2],
    [1, 3],
    [3, 4],
  ] as const) {
    const p = a < 0 ? ([0, 0] as const) : pts[a]!;
    g.moveTo(x + p[0] * r, y + p[1] * r);
    g.lineTo(x + pts[b]![0] * r, y + pts[b]![1] * r);
  }
  g.stroke();
  g.restore();
  for (const [px, py] of pts) sphere(v, x + px * r, y + py * r, r * 0.82, c);
}

/** Karte mit Wasser (oder Öl) als Grund; Inhalt wird beschnitten */
export function liquid(v: PanelView, r: Rect, oil: boolean, draw: () => void): void {
  const g = v.g;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  const c = oil ? '#e0a92a' : v.th.series[0]!;
  const base = v.th.dark ? '#0d1420' : '#ffffff';
  const gr = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  gr.addColorStop(0, mixColor(c, base, v.th.dark ? 0.86 : 0.9));
  gr.addColorStop(1, mixColor(c, base, v.th.dark ? 0.72 : 0.76));
  g.fillStyle = gr;
  g.fillRect(r.x, r.y, r.w, r.h);
  draw();
  g.restore();
}

/** Tasten in Reihen zu je `h` Pixeln Höhe; gibt die Höhe zurück. */
export function chips(v: PanelView, x: number, y: number, w: number, items: readonly { id: string; name: BiText; on: boolean; color: string }[], cols: number, h = 33): number {
  const rows = Math.ceil(items.length / cols);
  items.forEach((it, i) => {
    const row = Math.floor(i / cols);
    const n = row === rows - 1 ? items.length - row * cols : cols;
    const bw = (w - (n - 1) * 7) / n;
    const q: Rect = { x: x + (i % cols) * (bw + 7), y: y + row * (h + 6), w: bw, h };
    const name = loc(v, it.name);
    chip(v, q, name, it.on, it.color, h < 30 ? 12.5 : 14);
    v.hit(it.id, q, name);
  });
  return rows * (h + 6) - 6;
}

/** Nummernschild in einem Kreis */
export function badge(v: PanelView, x: number, y: number, n: number | string, on: boolean, color: string): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, 11, 0, Math.PI * 2);
  g.fillStyle = on ? color : v.th.dark ? '#121a26' : '#ffffff';
  g.fill();
  g.strokeStyle = on ? color : withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  label(v, String(n), x, y + 0.5, { size: 12.5, weight: 700, align: 'center', color: on ? (v.th.dark ? '#0d131c' : '#ffffff') : v.th.text });
}
