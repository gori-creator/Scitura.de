/** Gemeinsame Zeichnungen: Kugeln, Marken „gezeigt/offen“, Lipidbläschen, Bakterium, Organellen, Ribosom. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, label, measure, wrap, type PanelView } from '../../../sim-core/bio';
import type { Organelle } from './model';

export const TAU = Math.PI * 2;
export const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const paper = (v: PanelView): string => (v.th.dark ? '#10161f' : '#ffffff');

export function ball(v: PanelView, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.65));
  gr.addColorStop(1, color);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.35);
  g.lineWidth = Math.max(0.6, r * 0.09);
  g.stroke();
}

export const atom = (v: PanelView, e: 'C' | 'H' | 'O' | 'N'): string => (e === 'C' ? (v.th.dark ? '#8b93a1' : '#4a515e') : e === 'H' ? (v.th.dark ? '#e8edf4' : '#d5dbe4') : e === 'O' ? v.th.series[1]! : v.th.series[0]!);

/** Schild mit deckendem Grund, mittig um (x, y), bleibt in `m` */
export function tag(v: PanelView, text: string, x: number, y: number, m: Rect, size = 12.5): void {
  const s = Math.max(11, Math.min(size, (size * (m.w - 16)) / Math.max(1, measure(v, text, size, 600))));
  const w = measure(v, text, s, 600) + 10;
  const cx = Math.max(m.x + w / 2 + 2, Math.min(m.x + m.w - w / 2 - 2, x));
  roundRect(v.g, cx - w / 2, y - 10, w, 20, 7);
  v.g.fillStyle = withAlpha(paper(v), 0.86);
  v.g.fill();
  label(v, text, cx, y + 0.5, { size: s, weight: 600, align: 'center' });
}

export type Mark = 'shown' | 'open' | 'supported';
export const markColor = (v: PanelView, m: Mark): string => v.th.series[m === 'shown' ? 2 : m === 'supported' ? 0 : 3]!;

/** Marke mit Zeichen (Haken, Fragezeichen) und Wort, linke obere Ecke (x, y); gibt die Breite zurück */
export function badge(v: PanelView, mark: Mark | null, text: string, x: number, y: number, draw = true): number {
  const g = v.g;
  const w = measure(v, text, 12, 650) + 31;
  if (!draw) return w;
  const c = mark ? markColor(v, mark) : v.th.muted;
  roundRect(g, x, y, w, 20, 10);
  g.fillStyle = withAlpha(c, v.th.dark ? 0.28 : 0.14);
  g.fill();
  g.strokeStyle = c;
  g.lineWidth = 1.3;
  g.setLineDash(mark === 'open' ? [3, 2.5] : []);
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.arc(x + 11, y + 10, 7, 0, TAU);
  g.fillStyle = c;
  g.fill();
  label(v, mark === 'shown' || mark === 'supported' ? '✓' : '?', x + 11, y + 10.5, { size: 11, weight: 800, align: 'center', color: paper(v) });
  label(v, text, x + 22, y + 10.5, { size: 12, weight: 650 });
  return w;
}

/** Bläschen aus Fettsäuren: Köpfe außen und innen, je ein Schwanz zur Mitte der Schicht */
export function vesicle(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const c = bioColors(v.th);
  const head = Math.max(2.2, r * 0.052);
  const thick = Math.max(12, r * 0.24);
  const fill = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  fill.addColorStop(0, mixColor(c.water, paper(v), 0.9));
  fill.addColorStop(1, mixColor(c.water, paper(v), 0.62));
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  for (const [rad, dir] of [[r, -1], [r - thick, 1]] as const) {
    const n = Math.max(10, Math.floor((TAU * rad) / (head * 2.1)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      g.strokeStyle = mixColor(c.membrane, paper(v), 0.35);
      g.lineWidth = Math.max(1, head * 0.5);
      g.beginPath();
      g.moveTo(x + ux * rad, y + uy * rad);
      const mid = rad + dir * thick * 0.45;
      g.quadraticCurveTo(x + ux * (rad + dir * thick * 0.2) - uy * head * 0.8, y + uy * (rad + dir * thick * 0.2) + ux * head * 0.8, x + ux * mid, y + uy * mid);
      g.stroke();
      ball(v, x + ux * rad, y + uy * rad, head, c.membrane);
    }
  }
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.16 : 0.75);
  g.lineWidth = Math.max(2, r * 0.05);
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x, y, r - thick - head * 2.5, Math.PI * 1.08, Math.PI * 1.38);
  g.stroke();
}

/** ringförmige DNA */
export function dnaRing(v: PanelView, x: number, y: number, rx: number, ry: number, width = 2.4): void {
  const g = v.g;
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = width;
  g.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * TAU;
    const wob = 1 + 0.14 * Math.sin(a * 5);
    const px = x + Math.cos(a) * rx * wob;
    const py = y + Math.sin(a) * ry * wob;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.closePath();
  g.stroke();
}

/** Ribosom aus zwei Untereinheiten; `big` für 80S */
export function ribosome(v: PanelView, x: number, y: number, r: number, big = false): void {
  const c = big ? v.th.series[3]! : bioColors(v.th).ribosome;
  ball(v, x, y + r * 0.3, r, c);
  ball(v, x, y - r * 0.62, r * 0.68, mixColor(c, '#ffffff', 0.15));
}

/** Kapselform (Zellkörper eines Stäbchens), Mitte (x, y), Länge l, Höhe h; `pinch` 0 bis 1 schnürt ein */
export function capsule(g: CanvasRenderingContext2D, x: number, y: number, l: number, h: number, pinch = 0): void {
  const r = h / 2;
  const a = x - l / 2 + r;
  const b = x + l / 2 - r;
  const waist = r * (1 - pinch);
  g.beginPath();
  g.arc(a, y, r, Math.PI / 2, (3 * Math.PI) / 2);
  g.quadraticCurveTo((a + x) / 2, y - r, x, y - waist);
  g.quadraticCurveTo((b + x) / 2, y - r, b, y - r);
  g.arc(b, y, r, -Math.PI / 2, Math.PI / 2);
  g.quadraticCurveTo((b + x) / 2, y + r, x, y + waist);
  g.quadraticCurveTo((a + x) / 2, y + r, a, y + r);
  g.closePath();
}

export function gradient(v: PanelView, x: number, y: number, r: number, color: string, light = 0.75): CanvasGradient {
  const gr = v.g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r * 1.15);
  gr.addColorStop(0, mixColor(color, paper(v), light));
  gr.addColorStop(1, mixColor(color, paper(v), v.th.dark ? 0.45 : 0.25));
  return gr;
}

/** Bakterium im Schnitt: Membran(en), Ring-DNA, 70S-Ribosomen */
export function bacterium(v: PanelView, x: number, y: number, l: number, h: number, kind: Organelle, o: { outer?: boolean; inside?: boolean; pinch?: number } = {}): void {
  const g = v.g;
  const c = kind === 'mito' ? bioColors(v.th).mitochondrion : v.th.series[5]!;
  const line = Math.max(1.5, h * 0.045);
  if (o.outer) {
    capsule(g, x, y, l + line * 5, h + line * 5, o.pinch);
    g.strokeStyle = mixColor(c, '#000000', 0.2);
    g.lineWidth = line;
    g.stroke();
  }
  capsule(g, x, y, l, h, o.pinch);
  g.fillStyle = gradient(v, x, y, l / 2, c);
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.35);
  g.lineWidth = line * 1.5;
  g.stroke();
  if (o.inside === false) return;
  if (kind === 'plastid') {
    g.strokeStyle = mixColor(v.th.series[2]!, '#000000', 0.25);
    g.lineWidth = line;
    for (const k of [0.34, 0.23]) {
      capsule(g, x, y, l * (0.6 + k), h * (0.35 + k * 1.1), (o.pinch ?? 0) * 0.8);
      g.stroke();
    }
  }
  const split = (o.pinch ?? 0) > 0.4;
  for (const s of split ? [-1, 1] : [0]) dnaRing(v, x + s * l * 0.24, y, l * (split ? 0.12 : 0.18), h * 0.17, Math.max(1.4, line));
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    ribosome(v, x + side * l * (0.23 + 0.16 * rnd(i)), y + h * (rnd(i + 20) - 0.5) * 0.5, Math.max(1.4, h * 0.045));
  }
}

/** Heutiges Organell im Anschnitt: zwei Hüllmembranen, Einfaltungen bzw. Membranstapel, Ring-DNA, 70S */
export function organelle(v: PanelView, x: number, y: number, l: number, h: number, kind: Organelle, detail = true): void {
  const g = v.g;
  const c = kind === 'mito' ? bioColors(v.th).mitochondrion : bioColors(v.th).chloroplast;
  const line = Math.max(1.4, h * 0.032);
  capsule(g, x, y, l, h);
  g.fillStyle = gradient(v, x, y, l / 2, c, 0.65);
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.35);
  g.lineWidth = line * 1.4;
  g.stroke();
  const il = l - h * 0.17;
  const ih = h * 0.82;
  capsule(g, x, y, il, ih);
  g.fillStyle = mixColor(c, paper(v), v.th.dark ? 0.68 : 0.72);
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.2);
  g.lineWidth = line;
  g.stroke();
  if (kind === 'mito') {
    g.save();
    capsule(g, x, y, il, ih);
    g.clip();
    g.lineCap = 'round';
    const n = 6;
    for (let i = 0; i < n; i++) {
      const fx = x - il * 0.36 + (i * il * 0.72) / (n - 1);
      const top = i % 2 === 0;
      const y0 = y + (top ? -ih / 2 : ih / 2);
      const y1 = y + (top ? ih * 0.12 : -ih * 0.12);
      for (const [w, col] of [[h * 0.09 + line * 2, mixColor(c, '#000000', 0.2)], [h * 0.09, mixColor(c, paper(v), 0.4)]] as const) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(fx, y0);
        g.lineTo(fx + h * 0.03, y1);
        g.stroke();
      }
    }
    g.restore();
  } else {
    const dark = mixColor(c, '#000000', v.th.dark ? 0.15 : 0.3);
    g.strokeStyle = dark;
    g.lineWidth = line;
    g.beginPath();
    g.moveTo(x - il * 0.38, y);
    g.lineTo(x + il * 0.38, y);
    g.stroke();
    for (const [fx, n] of [[-0.3, 3], [-0.1, 5], [0.12, 4], [0.31, 3]] as const)
      for (let k = 0; k < n; k++) {
        roundRect(g, x + fx * il - il * 0.07, y + (k - (n - 1) / 2) * h * 0.1 - h * 0.035, il * 0.14, h * 0.07, h * 0.035);
        g.fillStyle = dark;
        g.fill();
      }
  }
  if (!detail) return;
  dnaRing(v, x + il * 0.22, y + ih * (kind === 'mito' ? 0.24 : 0.3), il * 0.07, ih * 0.1, line);
  dnaRing(v, x - il * 0.24, y - ih * (kind === 'mito' ? 0.24 : 0.3), il * 0.06, ih * 0.09, line);
  for (let i = 0; i < 9; i++) ribosome(v, x - il * 0.32 + il * 0.64 * rnd(i + 3), y + ih * (rnd(i + 40) - 0.5) * 0.55, Math.max(1.3, h * 0.028));
}

/** mehrzeiliger Text, mittig um (cx, cy) */
export function centered(v: PanelView, text: string, cx: number, cy: number, w: number, size = 13, o: { color?: string; weight?: number } = {}): void {
  let s = size;
  let lines = wrap(v, text, w, s, o.weight);
  while (lines.length > 3 && s > 11) lines = wrap(v, text, w, (s -= 0.5), o.weight);
  lines.forEach((l, i) => label(v, l, cx, cy + (i - (lines.length - 1) / 2) * s * 1.25, { size: s, align: 'center', color: o.color, weight: o.weight }));
}
