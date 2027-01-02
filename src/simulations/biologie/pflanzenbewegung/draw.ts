/** Gemeinsame Zeichenteile: Pflanzenachsen, Blätter, Töpfe, Pfeile, Textkästen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, ink, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';


export interface Pt {
  x: number;
  y: number;
  /** Richtung in Grad, 0 = nach oben, im Uhrzeigersinn positiv */
  a: number;
}

const RAD = Math.PI / 180;

export const colors = (v: PanelView) => {
  const [blue, red, green, orange] = v.th.series as [string, string, string, string];
  return {
    green,
    leaf: mixColor(green, '#000000', v.th.dark ? 0.05 : 0.14),
    pale: mixColor(green, '#fff6c8', v.th.dark ? 0.35 : 0.48),
    root: v.th.dark ? '#d8cfb6' : '#cdbd93',
    soil: mixColor(orange, '#1c0f08', 0.68),
    clay: mixColor(orange, red, 0.35),
    wood: mixColor(orange, '#3a2410', 0.4),
    water: blue,
    light: mixColor(orange, '#ffe45c', 0.72),
    red,
    orange,
  };
};

/**
 * Mittellinie eines Organs: beginnt in Richtung `a0`, biegt zwischen den Anteilen `from` und `to`
 * der Länge um insgesamt `bend` Grad.
 */
export function spine(x: number, y: number, a0: number, len: number, bend: number, from = 0.25, to = 0.95, n = 40): Pt[] {
  const out: Pt[] = [{ x, y, a: a0 }];
  const ds = len / n;
  let px = x;
  let py = y;
  for (let i = 1; i <= n; i++) {
    const s = (i - 0.5) / n;
    const k = Math.max(0, Math.min(1, (s - from) / (to - from)));
    const a = a0 + bend * k;
    px += Math.sin(a * RAD) * ds;
    py -= Math.cos(a * RAD) * ds;
    out.push({ x: px, y: py, a: a0 + bend * Math.max(0, Math.min(1, (i / n - from) / (to - from))) });
  }
  return out;
}

/** runder Stängel mit Licht- und Schattenkante */
export function tube(v: PanelView, pts: readonly Pt[], w0: number, w1: number, color: string): void {
  const g = v.g;
  const side = (k: number, f: number): [number, number] => {
    const p = pts[k]!;
    const w = (w0 + ((w1 - w0) * k) / (pts.length - 1)) / 2;
    return [p.x + Math.cos(p.a * RAD) * w * f, p.y + Math.sin(p.a * RAD) * w * f];
  };
  const band = (f0: number, f1: number, fill: string) => {
    g.beginPath();
    pts.forEach((_, i) => (i ? g.lineTo(...side(i, f0)) : g.moveTo(...side(i, f0))));
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(...side(i, f1));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  const end = pts[pts.length - 1]!;
  g.beginPath();
  g.arc(end.x, end.y, w1 / 2, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  band(-1, 1, color);
  band(-0.62, -0.18, withAlpha('#ffffff', 0.32));
  band(0.5, 1, withAlpha('#000000', 0.18));
}

/** Blatt von (x, y) in Richtung `a` (Grad wie bei `Pt`) */
export function leaf(v: PanelView, x: number, y: number, a: number, len: number, wid: number, color: string): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(a * RAD);
  const gr = g.createLinearGradient(-wid / 2, 0, wid / 2, 0);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.22));
  gr.addColorStop(1, mixColor(color, '#000000', 0.18));
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-wid * 0.75, -len * 0.25, -wid * 0.55, -len * 0.85, 0, -len);
  g.bezierCurveTo(wid * 0.55, -len * 0.85, wid * 0.75, -len * 0.25, 0, 0);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = withAlpha('#ffffff', 0.45);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, -len * 0.06);
  g.lineTo(0, -len * 0.84);
  g.stroke();
  g.restore();
}

/** Tontopf mit Erde; (x, y) ist die Mitte der Erdoberfläche */
export function pot(v: PanelView, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const c = colors(v);
  g.save();
  g.beginPath();
  g.ellipse(x, y + h + 4, w * 0.5, 7, 0, 0, Math.PI * 2);
  g.fillStyle = withAlpha('#000000', 0.16);
  g.fill();
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, mixColor(c.clay, '#ffffff', 0.25));
  gr.addColorStop(0.45, c.clay);
  gr.addColorStop(1, mixColor(c.clay, '#000000', 0.35));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(x - w * 0.46, y);
  g.lineTo(x - w * 0.34, y + h);
  g.quadraticCurveTo(x, y + h + 7, x + w * 0.34, y + h);
  g.lineTo(x + w * 0.46, y);
  g.closePath();
  g.fill();
  roundRect(g, x - w / 2, y - 4, w, h * 0.22, 4);
  g.fill();
  g.beginPath();
  g.ellipse(x, y - 3, w * 0.45, 7, 0, 0, Math.PI * 2);
  g.fillStyle = c.soil;
  g.fill();
  g.restore();
}

/** gerader Pfeil, Spitze am Ende in Laufrichtung */
export function arrow(v: PanelView, x0: number, y0: number, x1: number, y1: number, color: string, width = 2.5): void {
  const g = v.g;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = width * 3.4;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1 - Math.cos(a) * head * 0.8, y1 - Math.sin(a) * head * 0.8);
  g.stroke();
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - Math.cos(a - 0.45) * head, y1 - Math.sin(a - 0.45) * head);
  g.lineTo(x1 - Math.cos(a + 0.45) * head, y1 - Math.sin(a + 0.45) * head);
  g.closePath();
  g.fill();
  g.restore();
}

/** Zeilen untereinander (jede eigener Absatz) in den Platz bis `bottom`; gibt das neue y zurück */
export function lines(v: PanelView, texts: readonly (string | { s: string; strong?: boolean; color?: string })[], x: number, y: number, w: number, bottom: number, size = 13.5): number {
  let cy = y;
  let k = size;
  const height = (s: number) =>
    texts.reduce((h, t) => {
      const o = typeof t === 'string' ? { s: t } : t;
      return h + paragraph(v, o.s, x, 0, w, { size: s, weight: o.strong ? 700 : 400, draw: false }) + 7;
    }, -7);
  while (k > 11 && height(k) > bottom - y) k -= 0.5;
  for (const t of texts) {
    const o = typeof t === 'string' ? { s: t } : t;
    if (bottom - cy < 13) break;
    cy += paragraph(v, o.s, x, cy, w, { size: k, weight: o.strong ? 700 : 400, color: o.color, maxH: bottom - cy }) + 7;
  }
  return cy;
}

/** Schild mit deckendem Grund, mittig um (x, y); bleibt in `box` */
export function tag(v: PanelView, box: Rect, x: number, y: number, s: string, color: string, size = 13): void {
  const k = fit(v, s, size, box.w - 24, 650);
  const w = measure(v, s, k, 650) + 16;
  const cx = Math.max(box.x + w / 2 + 4, Math.min(box.x + box.w - w / 2 - 4, x));
  roundRect(v.g, cx - w / 2, y - 12, w, 24, 8);
  v.g.fillStyle = withAlpha(ink(v), 0.9);
  v.g.fill();
  v.g.strokeStyle = color;
  v.g.lineWidth = 1.4;
  v.g.stroke();
  label(v, s, cx, y + 0.5, { size: k, weight: 650, align: 'center' });
}
