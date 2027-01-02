/** Plastische Zellen und das Deckgewebe im Schnitt. Alles schematisch, nicht maßstäblich. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, label, measure, T, type PanelView } from '../../../sim-core/bio';

/** Farbe veränderter Zellen (Himbeerrot) und gesunder Zellen */
export const odd = (v: PanelView): string => mixColor(v.th.series[1]!, v.th.series[4]!, 0.3);
export const healthy = (v: PanelView): string => mixColor(v.th.series[0]!, v.th.dark ? '#1c2737' : '#ffffff', 0.42);
const nucleusOf = (v: PanelView, changed: boolean): string => (changed ? mixColor(odd(v), '#000000', 0.38) : bioColors(v.th).nucleus);

function body(v: PanelView, color: string, x: number, y: number, rx: number, ry: number): CanvasGradient {
  const gr = v.g.createRadialGradient(x - rx * 0.35, y - ry * 0.4, Math.min(rx, ry) * 0.08, x, y, Math.max(rx, ry) * 1.15);
  gr.addColorStop(0, mixColor(color, '#ffffff', v.th.dark ? 0.35 : 0.6));
  gr.addColorStop(0.55, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.25));
  return gr;
}

/** Kugeliges Objekt mit Schatten und Glanz */
export function blob(v: PanelView, x: number, y: number, rx: number, ry: number, color: string, shadow = true, wobble = 0, seed = 1): void {
  const g = v.g;
  g.save();
  if (shadow) {
    g.shadowColor = 'rgba(0,0,0,0.3)';
    g.shadowBlur = Math.max(3, rx * 0.25);
    g.shadowOffsetY = Math.max(1, ry * 0.12);
  }
  g.beginPath();
  if (wobble > 0) {
    const r = seededRandom(seed);
    const n = 11;
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const f = 1 + (r() - 0.5) * wobble * 2;
      return [x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f] as const;
    });
    const mid = (i: number) => [(pts[i]![0] + pts[(i + 1) % n]![0]) / 2, (pts[i]![1] + pts[(i + 1) % n]![1]) / 2] as const;
    g.moveTo(...mid(n - 1));
    for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i]![0], pts[i]![1], ...mid(i));
    g.closePath();
  } else g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = body(v, color, x, y, rx, ry);
  g.fill();
  g.restore();
}

/** Zelle mit Zellkern */
export function cell(v: PanelView, x: number, y: number, rx: number, ry: number, changed = false, o: { wobble?: number; seed?: number; nucleus?: boolean; color?: string } = {}): void {
  blob(v, x, y, rx, ry, o.color ?? (changed ? odd(v) : healthy(v)), true, o.wobble ?? (changed ? 0.09 : 0), o.seed ?? 3);
  if (o.nucleus === false) return;
  const k = changed ? 0.55 : 0.45;
  blob(v, x + rx * 0.05, y + ry * 0.12, rx * k, Math.min(ry * k, rx * k * 1.2), nucleusOf(v, changed), false, changed ? 0.12 : 0, (o.seed ?? 3) + 7);
}

/** Zickzack für einen DNA-Schaden */
export function zigzag(v: PanelView, x: number, y: number, s: number, color: string): void {
  const g = v.g;
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - s * 0.15, y - s);
  g.lineTo(x + s * 0.4, y - s * 0.15);
  g.lineTo(x - s * 0.05, y - s * 0.05);
  g.lineTo(x + s * 0.2, y + s);
  g.strokeStyle = '#ffffff';
  g.lineWidth = s * 0.5;
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = s * 0.27;
  g.stroke();
  g.restore();
}

/** Text mit deckendem Schild; bleibt innerhalb von `box` */
export function tag(v: PanelView, box: Rect, text: string, x: number, y: number, align: 'left' | 'right' | 'center' = 'left', color?: string, size = 12): void {
  const w = measure(v, text, size, 650) + 12;
  let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  left = Math.max(box.x + 4, Math.min(box.x + box.w - w - 4, left));
  roundRect(v.g, left, y - 10, w, 20, 7);
  v.g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.88);
  v.g.fill();
  label(v, text, left + 6, y + 0.5, { size, weight: 650, color });
}

export function arrow(v: PanelView, x0: number, y0: number, x1: number, y1: number, color: string, width = 3): void {
  const g = v.g;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = width * 3;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1 - Math.cos(a) * head * 0.6, y1 - Math.sin(a) * head * 0.6);
  g.stroke();
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - Math.cos(a - 0.45) * head, y1 - Math.sin(a - 0.45) * head);
  g.lineTo(x1 - Math.cos(a + 0.45) * head, y1 - Math.sin(a + 0.45) * head);
  g.closePath();
  g.fill();
  g.restore();
}

export interface TissueGeo {
  /** Mitte der Veränderung */
  cx: number;
  /** Basalmembran */
  base: number;
  cw: number;
  ch: number;
  /** Blutgefäß: Mittellinie und halbe Höhe */
  vy: number;
  vr: number;
  /** Ränder der Tumorzellen */
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Schnitt durch ein Deckgewebe. `n` = Zahl der Veränderungen (0 bis 5), `t` = Wachstum 0 bis 10 (Modell).
 * `labels`: Beschriftungen der Schichten.
 */
export function tissue(v: PanelView, r: Rect, n: number, t: number, labels = true): TissueGeo {
  const g = v.g;
  const dark = v.th.dark;
  // ungerade, damit der Haufen mittig sitzt; bei flachen Bildern kleinere Zellen, damit er ganz hineinpasst
  const cols = Math.max(9, Math.min(17, Math.ceil(Math.max(r.w / 42, r.w / (r.h * 0.125))))) | 1;
  const cw = r.w / cols;
  const ch = Math.min(r.h * 0.17, cw * 1.7);
  const base = r.y + r.h * 0.5;
  const vr = Math.max(12, Math.min(26, r.h * 0.065));
  const vy = r.y + r.h - vr - Math.max(24, r.h * 0.08);
  const cx = r.x + r.w * 0.5;
  const grow = t / 10;

  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  // Hohlraum über dem Gewebe und Bindegewebe darunter
  g.fillStyle = mixColor(v.th.series[0]!, dark ? '#0d141f' : '#ffffff', 0.9);
  g.fillRect(r.x, r.y, r.w, base - r.y);
  const under = g.createLinearGradient(0, base, 0, r.y + r.h);
  const skin = dark ? '#2a2122' : '#fbe9df';
  under.addColorStop(0, skin);
  under.addColorStop(1, mixColor(v.th.series[3]!, skin, 0.8));
  g.fillStyle = under;
  g.fillRect(r.x, base, r.w, r.y + r.h - base);
  const rnd = seededRandom(91);
  g.strokeStyle = withAlpha(v.th.series[3]!, dark ? 0.25 : 0.35);
  g.lineWidth = 1.6;
  for (let i = 0; i < 38; i++) {
    const x = r.x + rnd() * r.w;
    const y = base + 10 + rnd() * (r.y + r.h - base - 14);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 14, y - 5 + rnd() * 10, x + 22 + rnd() * 14, y + rnd() * 4);
    g.stroke();
  }

  // Blutgefäß
  const tube = g.createLinearGradient(0, vy - vr, 0, vy + vr);
  const red = v.th.series[1]!;
  tube.addColorStop(0, mixColor(red, '#000000', 0.1));
  tube.addColorStop(0.18, mixColor(red, dark ? '#3a1416' : '#ffd9d6', 0.75));
  tube.addColorStop(0.82, mixColor(red, dark ? '#3a1416' : '#ffd9d6', 0.75));
  tube.addColorStop(1, mixColor(red, '#000000', 0.15));
  g.fillStyle = tube;
  g.fillRect(r.x, vy - vr, r.w, 2 * vr);
  const blood = seededRandom(17);
  for (let x = r.x + 16; x < r.x + r.w; x += vr * 2.1) {
    const y = vy + (blood() - 0.5) * vr * 0.7;
    blob(v, x + blood() * 8, y, vr * 0.5, vr * 0.38, red, false);
    g.beginPath();
    g.ellipse(x + 4, y, vr * 0.18, vr * 0.12, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha('#000000', 0.18);
    g.fill();
  }

  // neue Gefäßäste zum Tumor
  if (n >= 4) {
    g.save();
    g.lineCap = 'round';
    const tip = base + ch * 0.9;
    const sprouts: [number, number][] = [
      [cx - cw * 3, cx - cw * 1.3],
      [cx + cw * 3.1, cx + cw * 1.4],
    ];
    for (const [from, to] of sprouts) {
      g.beginPath();
      g.moveTo(from, vy - vr + 2);
      g.bezierCurveTo(from, vy - vr - (vy - tip) * 0.6, to, tip + (vy - tip) * 0.5, to, tip - ch * 0.35);
      g.strokeStyle = mixColor(red, '#000000', 0.12);
      g.lineWidth = Math.max(7, cw * 0.28);
      g.stroke();
      g.strokeStyle = mixColor(red, '#ffffff', 0.45);
      g.lineWidth = Math.max(3, cw * 0.11);
      g.stroke();
    }
    g.restore();
  }

  // Deckzellen (eine Reihe); die Mitte wird je nach Stufe verändert
  const mid = Math.floor(cols / 2);
  const changed = (i: number): boolean => {
    if (n <= 0) return false;
    const reach = n === 1 ? (t >= 6 ? 1 : 0) : 2;
    return i >= mid - reach && i <= mid + (n === 1 && t >= 3 ? Math.max(reach, 1) : reach);
  };
  const broken = n >= 3;
  for (let i = 0; i < cols; i++) {
    const odd1 = changed(i);
    if (broken && Math.abs(i - mid) <= 1) continue;
    const x = r.x + i * cw + cw / 2;
    const h = ch * (odd1 ? 1.06 : 1);
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = 4;
    g.shadowOffsetY = 1;
    roundRect(g, x - cw / 2 + 1, base - h - 2, cw - 2, h, Math.min(cw * 0.38, 12));
    g.fillStyle = body(v, odd1 ? odd(v) : healthy(v), x, base - h / 2 - 2, cw / 2, h / 2);
    g.fill();
    g.restore();
    blob(v, x, base - h * 0.4, cw * (odd1 ? 0.3 : 0.24), h * (odd1 ? 0.23 : 0.19), nucleusOf(v, odd1), false, odd1 ? 0.14 : 0, i + 5);
  }

  // Basalmembran
  g.strokeStyle = mixColor(v.th.series[3]!, v.th.series[4]!, 0.5);
  g.lineWidth = 4.5;
  g.lineCap = 'round';
  g.beginPath();
  if (broken) {
    g.moveTo(r.x, base);
    g.lineTo(cx - cw * 1.35, base);
    g.moveTo(cx + cw * 1.35, base);
    g.lineTo(r.x + r.w, base);
  } else {
    g.moveTo(r.x, base);
    g.lineTo(r.x + r.w, base);
  }
  g.stroke();

  let left = cx - cw * 2.5;
  let right = cx + cw * 2.5;
  let top = base - ch;
  let bottom = base;
  // Haufen veränderter Zellen
  if (n >= 2) {
    const rad = cw * 0.52;
    const pile = seededRandom(57);
    const spots: [number, number][] = [];
    // Hügel nach oben (Reihen von unten nach oben)
    const rows = n === 2 ? 1 + Math.round(grow * 2) : 2 + Math.round(grow);
    for (let row = 0; row < rows; row++) {
      const count = Math.max(2, 5 - row - (n === 2 && grow < 0.3 ? 1 : 0));
      for (let k = 0; k < count; k++) spots.push([cx + (k - (count - 1) / 2) * rad * 1.6, base - ch - rad * 0.35 - row * rad * 1.3]);
    }
    if (broken) {
      spots.push([cx - rad * 1.7, base - ch * 0.45], [cx, base - ch * 0.4], [cx + rad * 1.7, base - ch * 0.45]);
      // Zapfen ins Bindegewebe
      spots.push([cx - rad * 1.2, base + rad * 0.5], [cx + rad * 0.5, base + rad * 0.4], [cx - rad * 0.2, base + rad * 1.6], [cx + rad * 2, base + rad * 0.9]);
      if (grow > 0.5) spots.push([cx - rad * 2.4, base + rad * 1.5], [cx + rad * 1.2, base + rad * 2]);
    }
    for (const [x, y] of spots) {
      const s = 0.9 + pile() * 0.3;
      const px = x + (pile() - 0.5) * rad * 0.35;
      const py = y + (pile() - 0.5) * rad * 0.35;
      cell(v, px, py, rad * s, rad * s * 0.9, true, { wobble: 0.14, seed: Math.round(pile() * 900) + 1 });
      left = Math.min(left, px - rad * s);
      right = Math.max(right, px + rad * s);
      top = Math.min(top, py - rad * s);
      bottom = Math.max(bottom, py + rad * s);
    }
  }

  // Zellen im Blut
  if (n >= 5) {
    cell(v, cx + cw * 0.4, vy - vr - cw * 0.05, cw * 0.4, cw * 0.36, true, { seed: 5 });
    cell(v, cx + cw * 1.7, vy, vr * 0.7, vr * 0.62, true, { seed: 8 });
    cell(v, cx + cw * 2.8, vy + vr * 0.1, vr * 0.62, vr * 0.56, true, { seed: 12 });
    arrow(v, cx + cw * 0.95, vy - vr - cw * 0.35, cx + cw * 0.95, vy - vr * 0.1, odd(v), 2.5);
  }
  g.restore();

  if (labels) {
    const lx = r.x + 6;
    tag(v, r, T(v, 'Deckzellen', 'covering cells'), lx, base - ch - 18);
    tag(v, r, T(v, 'Basalmembran', 'basement membrane'), lx, base + 14);
    tag(v, r, T(v, 'Bindegewebe', 'connective tissue'), lx, base + Math.max(40, (vy - vr - base) * 0.62));
    tag(v, r, T(v, 'Blutgefäß', 'blood vessel'), lx, vy + vr + 14);
  }
  return { cx, base, cw, ch, vy, vr, left, right, top, bottom };
}
