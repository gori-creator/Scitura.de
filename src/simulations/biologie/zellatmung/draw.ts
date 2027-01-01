/** Gezeichnete Bausteine: Kohlenstoffketten, Münzen für ATP und Überträger, Mitochondrium, Pfeile. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, label, type PanelView } from '../../../sim-core/bio';

export const ink = (v: PanelView): string => (v.th.dark ? '#10161f' : '#ffffff');

/** Farben der Überträger und Stoffe, überall gleich */
export const C = (v: PanelView) => ({
  atp: v.th.series[3]!,
  nadh: v.th.series[4]!,
  fadh2: v.th.series[5]!,
  co2: v.th.muted,
  o2: v.th.series[1]!,
  water: v.th.series[0]!,
  proton: v.th.series[1]!,
  electron: v.th.dark ? '#ffd54a' : '#e0a100',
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
  g.restore();
  if (text) {
    g.save();
    g.globalAlpha *= alpha;
    label(v, text, x, y + 0.5, { size: Math.max(8, r * 0.95), weight: 750, align: 'center', color: '#ffffff' });
    g.restore();
  }
}

/** Kohlenstoff: dunkelgrau, im dunklen Farbschema heller */
export const carbon = (v: PanelView): string => (v.th.dark ? '#8d97a6' : '#59616e');

/** Kette aus n Kohlenstoffatomen, waagerecht um (x, y) */
export function chain(v: PanelView, x: number, y: number, n: number, r: number, alpha = 1): void {
  const g = v.g;
  const d = r * 1.75;
  const x0 = x - ((n - 1) * d) / 2;
  for (let i = 0; i < n; i++) {
    const dy = n > 1 ? (i % 2 ? 1 : -1) * r * 0.3 : 0;
    ball(v, x0 + i * d, y + dy, r, carbon(v), undefined, alpha);
  }
  g.globalAlpha = 1;
}

/** CO₂: Kohlenstoff mit zwei roten Sauerstoffkugeln */
export function co2(v: PanelView, x: number, y: number, r: number, alpha = 1): void {
  ball(v, x - r * 1.35, y, r * 0.85, v.th.series[1]!, undefined, alpha);
  ball(v, x + r * 1.35, y, r * 0.85, v.th.series[1]!, undefined, alpha);
  ball(v, x, y, r, carbon(v), undefined, alpha);
}

/** Münze: ATP als geladener Akku der Zelle, Überträger als runde Marke */
export function coin(v: PanelView, x: number, y: number, r: number, text: string, color: string, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  const gr = g.createLinearGradient(x, y - r, x, y + r);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.35));
  gr.addColorStop(1, mixColor(color, '#000000', 0.12));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.35);
  g.lineWidth = Math.max(1, r * 0.1);
  g.stroke();
  if (r >= 9) label(v, text, x, y + 0.5, { size: Math.max(7, r * (text.length > 3 ? 0.53 : 0.66)), weight: 800, align: 'center', color: v.th.dark ? '#1b1f27' : '#ffffff' });
  g.restore();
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

/** Mitochondrium im Schnitt: Außenmembran, gefaltete Innenmembran, Matrix */
export function mitochondrion(v: PanelView, r: Rect, folds = 5): void {
  const g = v.g;
  const c = bioColors(v.th).mitochondrion;
  const base = v.th.dark ? '#1b1418' : '#ffffff';
  const R = Math.min(r.h / 2, r.w * 0.27);
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.22)';
  g.shadowBlur = 14;
  g.shadowOffsetY = 5;
  roundRect(g, r.x, r.y, r.w, r.h, R);
  g.fillStyle = mixColor(c, base, v.th.dark ? 0.62 : 0.72);
  g.fill();
  g.restore();
  roundRect(g, r.x, r.y, r.w, r.h, R);
  g.strokeStyle = mixColor(c, '#000000', v.th.dark ? 0.1 : 0.22);
  g.lineWidth = 4;
  g.stroke();
  // Innenmembran: Kapsel mit Falten von oben und unten
  const m = 11;
  const x0 = r.x + m;
  const x1 = r.x + r.w - m;
  const y0 = r.y + m;
  const y1 = r.y + r.h - m;
  const q = R - m;
  const inner = (): void => {
    g.beginPath();
    g.moveTo(x0 + q, y0);
    const span = x1 - x0 - 2 * q;
    const w = Math.min(7, span / folds / 3);
    for (let i = 0; i < folds; i++) {
      const x = x0 + q + (span * (i + 0.5)) / folds;
      const d = (y1 - y0) * (i % 2 ? 0.16 : 0.24);
      g.lineTo(x - w, y0);
      g.lineTo(x - w, y0 + d - w);
      g.arc(x, y0 + d - w, w, Math.PI, 0, true);
      g.lineTo(x + w, y0);
    }
    g.lineTo(x1 - q, y0);
    g.arcTo(x1, y0, x1, y0 + q, q);
    g.lineTo(x1, y1 - q);
    g.arcTo(x1, y1, x1 - q, y1, q);
    for (let i = folds - 1; i >= 0; i--) {
      const x = x0 + q + (span * (i + 0.5)) / folds;
      const d = (y1 - y0) * (i % 2 ? 0.16 : 0.1);
      g.lineTo(x + w, y1);
      g.lineTo(x + w, y1 - d + w);
      g.arc(x, y1 - d + w, w, 0, Math.PI, true);
      g.lineTo(x - w, y1);
    }
    g.lineTo(x0 + q, y1);
    g.arcTo(x0, y1, x0, y1 - q, q);
    g.lineTo(x0, y0 + q);
    g.arcTo(x0, y0, x0 + q, y0, q);
    g.closePath();
  };
  inner();
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, mixColor(c, base, v.th.dark ? 0.84 : 0.91));
  gr.addColorStop(1, mixColor(c, base, v.th.dark ? 0.76 : 0.82));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', v.th.dark ? 0 : 0.1);
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.stroke();
}

/** Farbige Tafel mit mittigem Text */
export function plate(v: PanelView, r: Rect, text: string, color: string, size = 13, strong = false): void {
  const g = v.g;
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  // deckender Grund, damit die Schrift auch auf einem Foto lesbar ist
  g.fillStyle = withAlpha(ink(v), 0.88);
  g.fill();
  g.fillStyle = withAlpha(color, strong ? (v.th.dark ? 0.42 : 0.26) : v.th.dark ? 0.24 : 0.13);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.75);
  g.lineWidth = strong ? 2 : 1.2;
  g.stroke();
  label(v, text, r.x + r.w / 2, r.y + r.h / 2 + 0.5, { size, weight: 650, align: 'center' });
}

/** Foto einpassen (ganz sichtbar, unten mittig); false, wenn es (noch) fehlt */
export function photo(v: PanelView, key: string, r: Rect): boolean {
  const img = v.image(key);
  if (!img) return false;
  const k = Math.min(r.w / img.width, r.h / img.height);
  const w = img.width * k;
  const h = img.height * k;
  v.g.drawImage(img, r.x + (r.w - w) / 2, r.y + r.h - h, w, h);
  return true;
}
