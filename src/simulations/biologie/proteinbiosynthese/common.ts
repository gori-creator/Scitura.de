/** Gemeinsame Zeichenhilfen: Aminosäuren, Kugeln, Knöpfe, Codons. */
import { mixColor, roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { AMINO_ACIDS, bioColors, label, measure, type AminoCode, type BioView } from '../../../sim-core/bio';

const ORDER = 'ARNDCQEGHILKMFPSTWYV';

/** feste Farbe je Aminosäure (nur zur Wiedererkennung) */
export function aaColor(v: BioView, aa: AminoCode): string {
  const i = ORDER.indexOf(aa);
  const base = v.th.series[i % 6]!;
  return i < 6 ? base : mixColor(base, i < 12 ? '#ffffff' : '#000000', i < 12 ? 0.28 : i < 18 ? 0.22 : 0.4);
}

export const aaShort = (aa: AminoCode | null): string => (aa ? AMINO_ACIDS[aa].short : '■');
export const aaName = (v: BioView, aa: AminoCode): string => AMINO_ACIDS[aa][v.lang];

/** Kugel mit Glanz und Schatten */
export function sphere(v: BioView, x: number, y: number, r: number, color: string, text = '', alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.5));
  grad.addColorStop(0.55, color);
  grad.addColorStop(1, mixColor(color, '#000000', 0.3));
  g.shadowColor = 'rgba(0,0,0,0.25)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 2;
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.shadowColor = 'transparent';
  if (text) label(v, text, x, y + 0.5, { size: Math.max(9, Math.min(15, r * 0.72)), weight: 700, align: 'center', color: textOn(color, v.th) });
  g.restore();
}

export function bead(v: BioView, x: number, y: number, r: number, aa: AminoCode, hidden = false, alpha = 1): void {
  sphere(v, x, y, r, hidden ? mixColor(v.th.muted, v.th.bg, 0.2) : aaColor(v, aa), hidden ? '?' : AMINO_ACIDS[aa].short, alpha);
}

/** weicher Verlauf für „plastische“ Formen */
export function glossy(v: BioView, color: string, x: number, y: number, r: number, alpha = 1): CanvasGradient {
  const grad = v.g.createRadialGradient(x - r * 0.4, y - r * 0.55, r * 0.05, x, y, r * 1.15);
  grad.addColorStop(0, withAlpha(mixColor(color, '#ffffff', v.th.dark ? 0.28 : 0.55), alpha));
  grad.addColorStop(0.6, withAlpha(color, alpha));
  grad.addColorStop(1, withAlpha(mixColor(color, '#000000', 0.3), alpha));
  return grad;
}

/** Ribosomenfarbe (Modellfarbe, gut hinter Basen lesbar) */
export const riboColor = (v: BioView): string => mixColor(bioColors(v.th).golgi, v.th.dark ? '#283247' : '#f4ead9', v.th.dark ? 0.45 : 0.42);

/** antippbarer Knopf */
export function chip(v: BioView, r: Rect, text: string, id: string, active: boolean, color = v.th.series[0]!, aria = text, size = 13): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(9, r.h / 2));
  g.fillStyle = active ? withAlpha(color, v.th.dark ? 0.32 : 0.17) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.045);
  g.fill();
  g.strokeStyle = active ? color : withAlpha(v.th.text, 0.2);
  g.lineWidth = active ? 2 : 1;
  g.stroke();
  g.restore();
  let s = size;
  while (s > 9.5 && measure(v, text, s, active ? 700 : 500) > r.w - 5) s -= 0.5;
  label(v, text, r.x + r.w / 2, r.y + r.h / 2 + 0.5, { size: s, align: 'center', weight: active ? 700 : 500 });
  v.hit(id, r, aria);
}

/** Text so verkleinern, dass er in die Breite passt */
export function fitLabel(v: BioView, s: string, x: number, y: number, width: number, size: number, o: { weight?: number; color?: string; align?: CanvasTextAlign } = {}): void {
  let z = size;
  while (z > 9 && measure(v, s, z, o.weight) > width) z -= 0.5;
  label(v, s, x, y, { size: z, ...o });
}

/** „5′“ und „3′“ */
export function end(v: BioView, x: number, y: number, five: boolean, size = 14): void {
  label(v, five ? '5′' : '3′', x, y, { size, weight: 700, align: 'center', color: v.th.muted, halo: true });
}
