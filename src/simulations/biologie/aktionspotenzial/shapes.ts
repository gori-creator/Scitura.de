/** Bausteine der Ansichten: Ionen, Kanäle mit Tor und Verschluss, Pumpe, Regler im Bild. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawChannel, fit, label, measure, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import type { NaGate } from './model';

export type Ion = 'na' | 'k' | 'cl';
/** Modellfarben der Ionen */
export const ionColor = (v: PanelView, i: Ion): string => v.th.series[i === 'na' ? 1 : i === 'k' ? 0 : 2]!;
export const ION_TEXT: Record<Ion, string> = { na: 'Na⁺', k: 'K⁺', cl: 'Cl⁻' };

export function drawIon(v: PanelView, x: number, y: number, r: number, ion: Ion, alpha = 1): void {
  const g = v.g;
  const c = ionColor(v, ion);
  g.save();
  g.globalAlpha *= alpha;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  gr.addColorStop(0, mixColor(c, '#ffffff', 0.5));
  gr.addColorStop(1, c);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  // Ladungszeichen
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = Math.max(1, r * 0.28);
  g.beginPath();
  g.moveTo(x - r * 0.5, y);
  g.lineTo(x + r * 0.5, y);
  if (ion !== 'cl') {
    g.moveTo(x, y - r * 0.5);
    g.lineTo(x, y + r * 0.5);
  }
  g.stroke();
  g.restore();
}

export const wrap1 = (x: number): number => ((x % 1) + 1) % 1;

/** Ionen, die durch einen offenen Kanal wandern; `dir` +1 = nach unten (ins Axon) */
export function flow(v: PanelView, x: number, y: number, half: number, ion: Ion, dir: 1 | -1, strength: number, phase: number, r = 5): void {
  const n = Math.max(0, Math.min(6, Math.round(strength * 6)));
  for (let i = 0; i < n; i++) {
    const f = wrap1(phase + i / n);
    const s = (f * 2 - 1) * dir;
    const spread = Math.abs(f * 2 - 1);
    drawIon(v, x + Math.sin(i * 2.4) * 16 * Math.max(0, spread - 0.45), y + s * half * 1.75, r, ion, Math.min(1, Math.sin(Math.PI * f) * 2.4));
  }
}

/** Spannungsgesteuerter Na⁺-Kanal: Tor oben, Verschlussteil (Kugel an einer Kette) unten */
export function drawNaChannel(v: PanelView, x: number, y: number, w: number, h: number, gate: NaGate): void {
  const g = v.g;
  const c = mixColor(ionColor(v, 'na'), v.th.series[5]!, 0.35);
  drawChannel(g, v.th, x, y, { width: w, height: h, open: gate === 'zu' ? 0 : 1, color: c });
  const plug = gate === 'inaktiv';
  const bx = plug ? x : x + w * 0.42;
  const by = y + h * (plug ? 0.4 : 0.72);
  g.save();
  g.strokeStyle = mixColor(c, '#000000', 0.35);
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + w * 0.36, y + h * 0.42);
  g.quadraticCurveTo(x + w * 0.5, y + h * 0.62, bx, by);
  g.stroke();
  g.fillStyle = v.th.series[3]!;
  g.strokeStyle = mixColor(v.th.series[3]!, '#000000', 0.4);
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(bx, by, w * 0.2, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
}

export const drawKChannel = (v: PanelView, x: number, y: number, w: number, h: number, open: number): void =>
  drawChannel(v.g, v.th, x, y, { width: w, height: h, open, color: mixColor(ionColor(v, 'k'), v.th.series[5]!, 0.3) });

/** Natrium-Kalium-Pumpe: je Runde 3 Na⁺ hinaus, 2 K⁺ hinein. `phase` null = steht still */
export function drawPump(v: PanelView, x: number, y: number, w: number, h: number, phase: number | null): void {
  const g = v.g;
  const on = phase !== null;
  const c = on ? v.th.series[4]! : v.th.muted;
  const p = phase ?? 0.1;
  const out = p < 0.5;
  g.save();
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, mixColor(c, '#000000', 0.2));
  gr.addColorStop(0.5, mixColor(c, '#ffffff', 0.3));
  gr.addColorStop(1, mixColor(c, '#000000', 0.2));
  g.fillStyle = gr;
  g.strokeStyle = mixColor(c, '#000000', 0.4);
  g.lineWidth = 1.3;
  // zwei Hälften, die sich abwechselnd nach innen und nach außen öffnen
  for (const s of [-1, 1]) {
    const top = out ? 0.3 : 0.05;
    const bot = out ? 0.05 : 0.3;
    g.beginPath();
    g.moveTo(x + s * w * (out ? top : 0.08), y - h / 2);
    g.quadraticCurveTo(x + s * w * 0.56, y - h * 0.52, x + s * w * 0.5, y);
    g.quadraticCurveTo(x + s * w * 0.56, y + h * 0.52, x + s * w * (out ? 0.08 : bot), y + h / 2);
    g.quadraticCurveTo(x + s * w * 0.18, y, x + s * w * (out ? top : 0.08), y - h / 2);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
  if (!on) return;
  const q = out ? p * 2 : (p - 0.5) * 2;
  const n = out ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const dy = out ? 0.75 - 1.7 * q : -0.75 + 1.7 * q;
    drawIon(v, x + (i - (n - 1) / 2) * 11, y + dy * h * 0.62, 5, out ? 'na' : 'k', Math.min(1, Math.sin(Math.PI * q) * 3));
  }
}

export interface SliderOptions {
  id: string;
  text: string;
  value: string;
  min: number;
  max: number;
  x: number;
  color: string;
  set: (x: number) => void;
}

/** Regler im Bild mit Name und Wert darüber; Höhe 40 */
export function slider(v: PanelView, r: Rect, o: SliderOptions): void {
  const g = v.g;
  const vw = measure(v, o.value, 13.5, 700);
  label(v, o.text, r.x, r.y + 9, { size: fit(v, o.text, 13, r.w - vw - 10) });
  label(v, o.value, r.x + r.w, r.y + 9, { size: 13.5, weight: 700, align: 'right' });
  const y = r.y + 29;
  const x0 = r.x + 8;
  const x1 = r.x + r.w - 8;
  const px = x0 + ((o.x - o.min) / (o.max - o.min)) * (x1 - x0);
  roundRect(g, x0, y - 3, x1 - x0, 6, 3);
  g.fillStyle = withAlpha(v.th.text, 0.14);
  g.fill();
  if (px > x0 + 1) {
    roundRect(g, x0, y - 3, px - x0, 6, 3);
    g.fillStyle = o.color;
    g.fill();
  }
  g.beginPath();
  g.arc(px, y, 8, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#f2f5f9' : '#ffffff';
  g.fill();
  g.strokeStyle = o.color;
  g.lineWidth = 3;
  g.stroke();
  v.grab(o.id, { x: r.x - 4, y: r.y + 14, w: r.w + 8, h: 30 }, (x) => o.set(o.min + (Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))) * (o.max - o.min)));
}

/** Zeile „Punkt – Text – Wert“ */
export function row(v: PanelView, x: number, y: number, w: number, color: string, text: string, value: string, strong?: string): void {
  v.g.fillStyle = color;
  v.g.beginPath();
  v.g.arc(x + 6, y, 5, 0, Math.PI * 2);
  v.g.fill();
  const vw = measure(v, value, 13, 700);
  label(v, text, x + 18, y, { size: fit(v, text, 13, w - vw - 26) });
  label(v, value, x + w, y, { size: 13, weight: 700, align: 'right', color: strong });
}
