/** Plastische Bausteine: DNA-Doppelstrang entlang eines Wegs, Nukleosomen, Anhänge, Proteine, Tiere (Ersatzgrafik). */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, measure, type PanelView } from '../../../sim-core/bio';

export type Pt = readonly [number, number];
const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;

export const ink = (v: PanelView): string => (v.th.dark ? '#10161f' : '#ffffff');
export const shade = (c: string, k: number): string => mixColor(c, '#000000', k);
export const light = (c: string, k: number): string => mixColor(c, '#ffffff', k);

/** Farbe der DNA-Stränge, Methyl- und Acetylgruppen, mRNA */
export const COL = {
  dna: (v: PanelView): string => v.th.series[0]!,
  methyl: (v: PanelView): string => v.th.series[1]!,
  acetyl: (v: PanelView): string => v.th.series[2]!,
  mrna: (v: PanelView): string => v.th.series[3]!,
  histone: (v: PanelView): string => mixColor(v.th.series[4]!, v.th.dark ? '#8c99ad' : '#dde3ee', 0.45),
};

/** Kugel mit Glanzlicht */
export function ball(g: G, x: number, y: number, r: number, color: string, ry = r): void {
  const gr = g.createRadialGradient(x - r * 0.35, y - ry * 0.4, r * 0.08, x, y, Math.max(r, ry) * 1.15);
  gr.addColorStop(0, light(color, 0.6));
  gr.addColorStop(0.55, color);
  gr.addColorStop(1, shade(color, 0.28));
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(x, y, r, ry, 0, 0, TAU);
  g.fill();
}

/** weicher Schatten unter einem Gegenstand */
export function shadow(g: G, x: number, y: number, rx: number, ry: number, a = 0.18): void {
  const gr = g.createRadialGradient(x, y, 0, x, y, rx);
  gr.addColorStop(0, withAlpha('#000000', a));
  gr.addColorStop(1, withAlpha('#000000', 0));
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  g.translate(-x, -y);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, rx, 0, TAU);
  g.fill();
  g.restore();
}

/** Punkte gleichmäßig entlang eines Streckenzugs, mit Normalen */
function sample(path: readonly Pt[], step: number): { x: number; y: number; nx: number; ny: number; s: number }[] {
  const out: { x: number; y: number; nx: number; ny: number; s: number }[] = [];
  let s = 0;
  let next = 0;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1]!;
    const [bx, by] = path[i]!;
    const len = Math.hypot(bx - ax, by - ay);
    if (len === 0) continue;
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    while (next <= s + len) {
      const t = (next - s) / len;
      out.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, nx, ny, s: next });
      next += step;
    }
    s += len;
  }
  return out;
}

export interface HelixOptions {
  /** halbe Breite des Doppelstrangs */
  amp: number;
  /** Länge einer Windung */
  turn: number;
  /** Farben der zwei Stränge (gleich, wenn nur eine angegeben) */
  color: string;
  color2?: string;
  width?: number;
  phase?: number;
}

/** DNA-Doppelhelix entlang eines Wegs: hintere Stücke, Basenpaare, vordere Stücke (Tiefe). */
export function helix(v: PanelView, path: readonly Pt[], o: HelixOptions): void {
  const g = v.g;
  const pts = sample(path, Math.max(1.5, o.turn / 16));
  if (pts.length < 2) return;
  const w = o.width ?? Math.max(1.6, o.amp * 0.55);
  const k = TAU / o.turn;
  const ph = o.phase ?? 0;
  const colors = [o.color, o.color2 ?? o.color];
  const at = (i: number, strand: number) => {
    const p = pts[i]!;
    const a = p.s * k + ph + strand * Math.PI * 0.78;
    const off = Math.sin(a) * o.amp;
    return { x: p.x + p.nx * off, y: p.y + p.ny * off, z: Math.cos(a) };
  };
  const seg = (front: boolean) => {
    for (let strand = 0; strand < 2; strand++) {
      const c = front ? colors[strand]! : mixColor(colors[strand]!, ink(v), 0.35);
      g.strokeStyle = c;
      g.lineWidth = front ? w : w * 0.75;
      g.lineCap = 'round';
      g.beginPath();
      for (let i = 1; i < pts.length; i++) {
        const a = at(i - 1, strand);
        const b = at(i, strand);
        if (a.z + b.z >= 0 !== front) continue;
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
      }
      g.stroke();
    }
  };
  g.save();
  seg(false);
  g.strokeStyle = withAlpha(v.th.muted, 0.75);
  g.lineWidth = Math.max(1, w * 0.4);
  g.beginPath();
  const every = Math.max(1, Math.round(o.turn / 6 / Math.max(1.5, o.turn / 16)));
  for (let i = 0; i < pts.length; i += every) {
    const a = at(i, 0);
    const b = at(i, 1);
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
  }
  g.stroke();
  seg(true);
  g.restore();
}

/** Methylgruppe: rotes Sechseck am Stiel, Spitze bei (x, y) */
export function methyl(v: PanelView, x: number, y: number, r: number, dir: -1 | 1 = -1, alpha = 1): void {
  const g = v.g;
  const c = COL.methyl(v);
  const cy = y + dir * r * 2;
  g.save();
  g.globalAlpha *= alpha;
  g.strokeStyle = shade(c, 0.2);
  g.lineWidth = Math.max(1.2, r * 0.28);
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, cy);
  g.stroke();
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + TAU / 12;
    const px = x + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.closePath();
  const gr = g.createRadialGradient(x - r * 0.35, cy - r * 0.35, r * 0.1, x, cy, r * 1.2);
  gr.addColorStop(0, light(c, 0.55));
  gr.addColorStop(1, c);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = shade(c, 0.3);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

/** Acetylgruppe: grünes Dreieck an einem geschwungenen Histonschwanz */
export function acetylTail(v: PanelView, x: number, y: number, dx: number, dy: number, r: number, marked: boolean): void {
  const g = v.g;
  g.save();
  g.strokeStyle = shade(COL.histone(v), 0.2);
  g.lineWidth = Math.max(1.4, r * 0.38);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + dx * 0.3 - dy * 0.35, y + dy * 0.3 + dx * 0.35, x + dx, y + dy);
  g.stroke();
  if (marked) {
    const c = COL.acetyl(v);
    const cx = x + dx;
    const cy = y + dy;
    g.beginPath();
    g.moveTo(cx, cy - r * 1.25);
    g.lineTo(cx + r * 1.15, cy + r * 0.8);
    g.lineTo(cx - r * 1.15, cy + r * 0.8);
    g.closePath();
    const gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.5, r * 0.1, cx, cy, r * 1.3);
    gr.addColorStop(0, light(c, 0.55));
    gr.addColorStop(1, c);
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = shade(c, 0.3);
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
}

/**
 * Nukleosom: Histon-Kern aus acht Kugeln (vorne vier sichtbar), 1,7 Windungen DNA darum.
 * `r` ist der Radius des Kerns; die DNA ist etwa ein Fünftel so dick (11 nm zu 2 nm).
 */
export function nucleosome(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const h = COL.histone(v);
  const dna = COL.dna(v);
  shadow(g, x, y + r * 1.05, r * 1.15, r * 0.35);
  for (const [dx, dy] of [
    [-0.42, -0.34],
    [0.42, -0.34],
    [-0.42, 0.34],
    [0.42, 0.34],
  ] as const)
    ball(g, x + dx * r, y + dy * r, r * 0.62, h);
  // Windungen der DNA: vorn liegende Bögen, schräg um den Kern
  g.save();
  g.lineCap = 'round';
  for (const off of [-0.38, 0.4]) {
    const arc = () => {
      g.beginPath();
      g.moveTo(x - r * 1.02, y + off * r - r * 0.14);
      g.quadraticCurveTo(x, y + off * r + r * 0.5, x + r * 1.02, y + off * r - r * 0.06);
    };
    g.strokeStyle = shade(dna, 0.3);
    g.lineWidth = r * 0.34;
    arc();
    g.stroke();
    g.strokeStyle = dna;
    g.lineWidth = r * 0.22;
    arc();
    g.stroke();
    g.strokeStyle = withAlpha(light(dna, 0.75), 0.9);
    g.lineWidth = r * 0.07;
    g.setLineDash([r * 0.07, r * 0.15]);
    arc();
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();
}

/** Protein als gewölbter Körper mit Namen */
export function protein(v: PanelView, x: number, y: number, rx: number, ry: number, color: string, name: string, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  ball(g, x, y, rx, color, ry);
  g.restore();
  if (name) tag(v, name, x, y, undefined, 12);
}

/** Text auf hellem Schild, Mitte bei (x, y), bleibt in `m` */
export function tag(v: PanelView, t: string, x: number, y: number, m?: Rect, size = 13): void {
  const k = m ? fit(v, t, size, m.w - 14, 600) : size;
  const w = measure(v, t, k, 600) + 10;
  const cx = m ? Math.max(m.x + w / 2 + 3, Math.min(m.x + m.w - w / 2 - 3, x)) : x;
  roundRect(v.g, cx - w / 2, y - 10, w, 20, 7);
  v.g.fillStyle = withAlpha(ink(v), 0.86);
  v.g.fill();
  label(v, t, cx, y + 0.5, { size: k, weight: 600, align: 'center' });
}

/** mRNA als Wellenlinie, `len` lang; wandert mit der Zeit */
export function mrna(v: PanelView, x: number, y: number, len: number, amp: number, alpha = 1): void {
  const g = v.g;
  const t = v.still ? 0 : v.time * 3;
  g.save();
  g.globalAlpha *= alpha;
  g.strokeStyle = COL.mrna(v);
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const px = x + (len * i) / 24;
    const py = y + Math.sin(i * 0.9 - t) * amp;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.stroke();
  g.restore();
}

/* ---------- Tiere (Foto, sonst gezeichnet) ---------- */

export type Animal = 'schildpattkatze' | 'bienenkoenigin' | 'honigbiene' | 'maus-gelb' | 'maus-braun';

/** sichtbarer Teil je Foto (Anteile links, oben, rechts, unten), damit das Tier am Boden steht */
const CROP: Record<Animal, readonly [number, number, number, number]> = {
  schildpattkatze: [0.041, 0.116, 0.961, 0.886],
  bienenkoenigin: [0.042, 0.286, 0.961, 0.716],
  honigbiene: [0.072, 0.041, 0.928, 0.961],
  'maus-gelb': [0.042, 0.227, 0.961, 0.773],
  'maus-braun': [0.042, 0.276, 0.961, 0.727],
};

/** Foto in `r` (unten mittig, ganz sichtbar); solange es fehlt, die Zeichnung an derselben Stelle */
export function animal(v: PanelView, key: Animal, r: Rect): void {
  const img = v.image(key);
  if (img) {
    const [x0, y0, x1, y1] = CROP[key];
    const sw = (x1 - x0) * img.width;
    const sh = (y1 - y0) * img.height;
    const k = Math.min(r.w / sw, r.h / sh);
    v.g.drawImage(img, x0 * img.width, y0 * img.height, sw, sh, r.x + (r.w - sw * k) / 2, r.y + r.h - sh * k, sw * k, sh * k);
    return;
  }
  if (key === 'schildpattkatze') {
    cat(v, r, (x, y) => catColor(Math.sin(x * 9) + Math.sin(y * 7 + x * 4) > 0 ? 'orange' : 'schwarz'));
  } else if (key === 'bienenkoenigin' || key === 'honigbiene') bee(v, r, key === 'bienenkoenigin');
  else mouse(v, r, key === 'maus-gelb' ? '#e9c53c' : '#8a6a45');
}

export const catColor = (a: 'orange' | 'schwarz'): string => (a === 'orange' ? '#e0882f' : '#33302f');

/** Katze von der Seite (Blick nach rechts); `fur(x, y)` liefert die Fellfarbe je Punkt (0…1) */
export function cat(v: PanelView, r: Rect, fur: (x: number, y: number) => string): void {
  const g = v.g;
  // Seitenverhältnis 1,3 : 1
  const w = Math.min(r.w, r.h * 1.3);
  const h = w / 1.3;
  const x = r.x + (r.w - w) / 2;
  const y = r.y + r.h - h;
  const X = (a: number) => x + a * w;
  const Y = (b: number) => y + b * h;
  shadow(g, X(0.52), Y(0.98), w * 0.4, h * 0.06);
  const body = new Path2D();
  // Schwanz
  body.moveTo(X(0.22), Y(0.48));
  body.bezierCurveTo(X(0.06), Y(0.48), X(0.08), Y(0.78), X(0.0), Y(0.83));
  body.bezierCurveTo(X(0.04), Y(0.95), X(0.16), Y(0.74), X(0.18), Y(0.62));
  body.lineTo(X(0.22), Y(0.6));
  // Hinterbein, Bauch, Vorderbein
  body.lineTo(X(0.22), Y(0.9));
  body.quadraticCurveTo(X(0.22), Y(0.98), X(0.34), Y(0.96));
  body.lineTo(X(0.34), Y(0.74));
  body.quadraticCurveTo(X(0.5), Y(0.72), X(0.64), Y(0.72));
  body.lineTo(X(0.66), Y(0.96));
  body.quadraticCurveTo(X(0.78), Y(0.98), X(0.78), Y(0.9));
  body.lineTo(X(0.77), Y(0.62));
  // Brust, Kopf mit Ohren, Rücken
  body.quadraticCurveTo(X(0.86), Y(0.52), X(0.88), Y(0.38));
  body.quadraticCurveTo(X(0.99), Y(0.34), X(0.97), Y(0.24));
  body.quadraticCurveTo(X(0.94), Y(0.17), X(0.9), Y(0.17));
  body.lineTo(X(0.89), Y(0.0));
  body.lineTo(X(0.83), Y(0.12));
  body.lineTo(X(0.76), Y(0.03));
  body.quadraticCurveTo(X(0.72), Y(0.18), X(0.72), Y(0.28));
  body.quadraticCurveTo(X(0.66), Y(0.36), X(0.55), Y(0.36));
  body.bezierCurveTo(X(0.4), Y(0.32), X(0.24), Y(0.32), X(0.22), Y(0.48));
  body.closePath();
  g.save();
  g.clip(body);
  const nx = 96;
  const ny = 74;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      g.fillStyle = fur((i + 0.5) / nx, (j + 0.5) / ny);
      g.fillRect(X(i / nx), Y(j / ny), w / nx + 1, h / ny + 1);
    }
  const gr = g.createLinearGradient(0, Y(0.2), 0, Y(1));
  gr.addColorStop(0, withAlpha('#ffffff', 0.25));
  gr.addColorStop(0.5, withAlpha('#ffffff', 0));
  gr.addColorStop(1, withAlpha('#000000', 0.35));
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.restore();
  g.strokeStyle = withAlpha(v.th.dark ? '#e8edf5' : '#221d1a', 0.55);
  g.lineWidth = 1.4;
  g.stroke(body);
  // Auge und Nase
  ball(g, X(0.875), Y(0.23), w * 0.018, '#a9c046');
  ball(g, X(0.875), Y(0.23), w * 0.006, '#101010', w * 0.014);
  ball(g, X(0.965), Y(0.27), w * 0.011, '#d98a8a');
}

/** Biene von der Seite (Blick nach rechts); die Königin hat einen langen Hinterleib */
export function bee(v: PanelView, r: Rect, queen: boolean): void {
  const g = v.g;
  const w = Math.min(r.w, r.h * 1.8);
  const h = w / 1.8;
  const x = r.x + (r.w - w) / 2;
  const y = r.y + r.h - h;
  const X = (a: number) => x + a * w;
  const Y = (b: number) => y + b * h;
  shadow(g, X(0.5), Y(0.98), w * 0.4, h * 0.06);
  g.save();
  g.strokeStyle = '#3a2a18';
  g.lineWidth = Math.max(1.5, w * 0.018);
  g.lineCap = 'round';
  g.beginPath();
  for (const [a, b] of [
    [0.52, 0.42],
    [0.62, 0.6],
    [0.68, 0.76],
  ] as const) {
    g.moveTo(X(a), Y(0.65));
    g.lineTo(X((a + b) / 2), Y(0.8));
    g.lineTo(X(b), Y(0.97));
  }
  // Fühler
  g.moveTo(X(0.84), Y(0.42));
  g.quadraticCurveTo(X(0.94), Y(0.32), X(0.99), Y(0.55));
  g.stroke();
  g.restore();
  const len = queen ? 0.52 : 0.4;
  const ax = 0.56 - len / 2;
  ball(g, X(ax), Y(0.62), (w * len) / 2, queen ? '#b8651f' : '#d99a2b', h * (queen ? 0.17 : 0.22));
  g.save();
  g.beginPath();
  g.ellipse(X(ax), Y(0.62), (w * len) / 2, h * (queen ? 0.17 : 0.22), 0, 0, TAU);
  g.clip();
  g.fillStyle = withAlpha('#231708', queen ? 0.4 : 0.85);
  for (let i = 0; i < 4; i++) g.fillRect(X(ax - len / 2 + 0.04 + i * len * 0.24), Y(0.35), w * 0.032, h * 0.55);
  g.restore();
  ball(g, X(0.62), Y(0.52), w * 0.12, '#9a7327', h * 0.21);
  ball(g, X(0.79), Y(0.55), w * 0.08, '#6e5626', h * 0.18);
  ball(g, X(0.81), Y(0.52), w * 0.035, '#1c1410', h * 0.11);
  for (const [cx, cy, rot] of [
    [0.46, 0.3, 0.16],
    [0.5, 0.24, 0.3],
  ] as const) {
    g.beginPath();
    g.ellipse(X(cx), Y(cy), w * 0.17, h * 0.085, rot, 0, TAU);
    g.fillStyle = withAlpha('#cfe0f2', 0.6);
    g.fill();
    g.strokeStyle = withAlpha('#6b7c94', 0.8);
    g.lineWidth = 1;
    g.stroke();
  }
}

/** Maus von der Seite (Blick nach rechts) */
export function mouse(v: PanelView, r: Rect, color: string): void {
  const g = v.g;
  const w = Math.min(r.w, r.h * 1.9);
  const h = w / 1.9;
  const x = r.x + (r.w - w) / 2;
  const y = r.y + r.h - h;
  const X = (a: number) => x + a * w;
  const Y = (b: number) => y + b * h;
  shadow(g, X(0.55), Y(0.97), w * 0.38, h * 0.06);
  g.save();
  g.strokeStyle = '#d9a19a';
  g.lineWidth = Math.max(2, w * 0.022);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(X(0.3), Y(0.75));
  g.bezierCurveTo(X(0.02), Y(0.62), X(-0.01), Y(0.92), X(0.28), Y(0.96));
  g.stroke();
  g.restore();
  ball(g, X(0.48), Y(0.65), w * 0.25, color, h * 0.3);
  ball(g, X(0.72), Y(0.55), w * 0.15, color, h * 0.24);
  ball(g, X(0.86), Y(0.62), w * 0.08, color, h * 0.13);
  ball(g, X(0.7), Y(0.28), w * 0.07, color, h * 0.15);
  ball(g, X(0.7), Y(0.29), w * 0.045, '#e3aaa4', h * 0.1);
  ball(g, X(0.79), Y(0.5), w * 0.02, '#15110e');
  ball(g, X(0.94), Y(0.64), w * 0.015, '#d98a8a');
  for (const a of [0.4, 0.66]) ball(g, X(a), Y(0.93), w * 0.05, '#dcaaa3', h * 0.05);
}
