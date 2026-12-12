/**
 * Einfache Teilchenbilder ohne Formeln: Zuckerbausteine als Ringe
 * (Traubenzucker ein Sechseck, Haushaltszucker Sechseck + Fünfeck,
 * Milchzucker zwei Sechsecke), Stärke als gewundene Kette aus Ringen mit
 * eingelagerten Iod-Teilchen, Papierfasern mit Luftlücken, Fett als
 * „Kamm“, Wasserteilchen und das „Schloss“ des Teststreifens.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawSphere } from '../../../sim-core/chem';
import { type View } from './common';
import { hash, IODINE } from './model';

/** Farbe der Zuckerringe (Kohlenstoff-Ton des Themas, aufgehellt) */
export function sugarColor(v: View): string {
  return v.th.series[3]!;
}

/** Regelmäßiges n-Eck als Ring */
export function ring(v: View, x: number, y: number, r: number, color: string, o: { n?: number; rot?: number; fill?: boolean; width?: number } = {}): void {
  const g = v.g;
  const n = o.n ?? 6;
  const rot = o.rot ?? Math.PI / 6;
  g.save();
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  if (o.fill !== false) {
    g.fillStyle = withAlpha(color, v.th.dark ? 0.32 : 0.2);
    g.fill();
  }
  g.strokeStyle = color;
  g.lineWidth = o.width ?? Math.max(1.4, r * 0.22);
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
}

export type SugarKind = 'glucose' | 'saccharose' | 'lactose' | 'fructose';

/** Ein Zuckerteilchen: einzelner Ring oder Doppelring */
export function sugar(v: View, kind: SugarKind, x: number, y: number, r: number, angle = 0): void {
  const g = v.g;
  const c = sugarColor(v);
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  if (kind === 'glucose') ring(v, 0, 0, r, c);
  else if (kind === 'fructose') ring(v, 0, 0, r * 0.95, v.th.series[4]!, { n: 5, rot: -Math.PI / 2 });
  else {
    const other = kind === 'saccharose' ? 5 : 6;
    ring(v, -r * 1.05, 0, r, c);
    ring(v, r * 1.15, 0, r * (other === 5 ? 0.95 : 1), other === 5 ? v.th.series[4]! : c, { n: other, rot: other === 5 ? Math.PI / 2 : Math.PI / 6 });
    g.strokeStyle = c;
    g.lineWidth = Math.max(1.2, r * 0.2);
    g.beginPath();
    g.moveTo(-r * 0.15, 0);
    g.lineTo(r * 0.3, 0);
    g.stroke();
  }
  g.restore();
}

/** Iod-Teilchen (zwei kleine Kugeln) */
export function iodine(v: View, x: number, y: number, r: number, angle = 0, inStarch = false): void {
  const col = inStarch ? mixToBlue(v) : IODINE.brown;
  const dx = Math.cos(angle) * r * 0.75;
  const dy = Math.sin(angle) * r * 0.75;
  drawSphere(v.g, x - dx, y - dy, r, col, { dark: v.th.dark });
  drawSphere(v.g, x + dx, y + dy, r, col, { dark: v.th.dark });
}

function mixToBlue(v: View): string {
  return v.th.dark ? '#5b63c9' : IODINE.blue;
}

/** Wasserteilchen (O mit zwei H) */
export function water(v: View, x: number, y: number, r: number, angle = 0): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  drawSphere(g, -r * 0.75, r * 0.55, r * 0.6, v.colors.h, { dark: v.th.dark });
  drawSphere(g, r * 0.75, r * 0.55, r * 0.6, v.colors.h, { dark: v.th.dark });
  drawSphere(g, 0, 0, r, v.colors.o, { dark: v.th.dark });
  g.restore();
}

/** Fettteilchen als Kamm: Rücken und drei lange Ketten */
export function fat(v: View, x: number, y: number, s: number, angle = 0): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  const col = v.th.series[3]!;
  g.strokeStyle = col;
  g.lineCap = 'round';
  g.lineWidth = Math.max(2, s * 0.16);
  g.beginPath();
  g.moveTo(0, -s * 0.6);
  g.lineTo(0, s * 0.6);
  g.stroke();
  g.lineWidth = Math.max(1.4, s * 0.1);
  for (let i = -1; i <= 1; i++) {
    g.beginPath();
    g.moveTo(0, i * s * 0.55);
    for (let k = 1; k <= 6; k++) g.lineTo(k * s * 0.32, i * s * 0.55 + (k % 2 ? -1 : 1) * s * 0.1);
    g.stroke();
  }
  g.restore();
}

/**
 * Stärke als gewundene Kette aus Ringen (Schraube von der Seite);
 * `iod`: Anteil der eingelagerten Iod-Teilchen (0 … 1).
 */
export function starchHelix(v: View, box: Rect, o: { turns?: number; iod: number; time: number; length?: number }): void {
  const g = v.g;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const len = box.w * (o.length ?? 0.86);
  const amp = box.h * 0.17;
  const turns = o.turns ?? 3;
  const n = Math.round(turns * 7);
  const rr = Math.max(4, Math.min(box.w, box.h) * 0.05);
  const x0 = cx - len / 2;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const a = t * turns * Math.PI * 2;
    return { x: x0 + t * len, y: cy + Math.sin(a) * amp, z: Math.cos(a) };
  });
  // hintere Ringe zuerst
  const back = pts.filter((p) => p.z < 0);
  const front = pts.filter((p) => p.z >= 0);
  const c = sugarColor(v);
  g.save();
  g.strokeStyle = withAlpha(c, 0.45);
  g.lineWidth = 1.6;
  g.beginPath();
  pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
  g.stroke();
  g.restore();
  for (const p of back) ring(v, p.x, p.y, rr * 0.85, withAlpha(c, 0.55));
  // Iod-Teilchen in der Mitte der Schraube
  const k = Math.round(o.iod * (turns * 2.2));
  for (let i = 0; i < k; i++) {
    const t = (i + 0.5) / (turns * 2.2);
    iodine(v, x0 + t * len, cy, rr * 0.55, 0, true);
  }
  for (const p of front) ring(v, p.x, p.y, rr, c);
}

/** frei schwimmende Iod-Teilchen (braun), z. B. ohne Stärke */
export function freeIodine(v: View, box: Rect, count: number, time: number, still: boolean): void {
  for (let i = 0; i < count; i++) {
    const t = still ? 0 : time;
    const x = box.x + box.w * (0.15 + 0.7 * hash(i * 3 + 1)) + Math.sin(t * 1.3 + i) * box.w * 0.04;
    const y = box.y + box.h * (0.2 + 0.6 * hash(i * 7 + 2)) + Math.cos(t * 1.1 + i * 2) * box.h * 0.04;
    iodine(v, x, y, Math.max(3, box.w * 0.028), hash(i) * Math.PI + t * 0.4);
  }
}

/** Wasser als Hintergrund-Teilchen im Zoom */
export function waterBackground(v: View, box: Rect, count: number, time: number, still: boolean, alpha = 0.55): void {
  v.g.save();
  v.g.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const t = still ? 0 : time;
    const x = box.x + box.w * hash(i * 11 + 5) + Math.sin(t * 0.9 + i) * 4;
    const y = box.y + box.h * hash(i * 13 + 7) + Math.cos(t * 0.8 + i) * 4;
    water(v, x, y, Math.max(2.5, box.w * 0.022), hash(i * 5) * 6);
  }
  v.g.restore();
}

/**
 * Papier im Querschnitt: Fasern mit Luftlücken. Licht wird an den Lücken
 * gestreut (weiß, undurchsichtig). Fett (fat) füllt die Lücken, Wasser (wet)
 * auch – aber es verdunstet.
 */
export function paperFibers(v: View, box: Rect, o: { fat: number; wet: number; time: number; still: boolean; light: boolean }): void {
  const g = v.g;
  const fiber = v.th.dark ? '#c9c2b0' : '#cfc6ad';
  // Füllung der Lücken
  if (o.fat > 0.02) {
    g.fillStyle = withAlpha(v.th.series[3]!, 0.18 + 0.35 * o.fat);
    g.fillRect(box.x, box.y + box.h * 0.22, box.w, box.h * 0.56);
  }
  if (o.wet > 0.02) {
    g.fillStyle = withAlpha(v.th.series[0]!, 0.25 * o.wet);
    g.fillRect(box.x, box.y + box.h * 0.22, box.w, box.h * 0.56);
  }
  g.save();
  g.strokeStyle = fiber;
  g.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const y = box.y + box.h * (0.25 + 0.5 * hash(i * 3 + 1));
    const a = (hash(i * 5 + 2) - 0.5) * 0.7;
    const cx = box.x + box.w * hash(i * 7 + 3);
    const len = box.w * (0.45 + 0.4 * hash(i * 11));
    g.lineWidth = Math.max(3, box.h * 0.045);
    g.beginPath();
    g.moveTo(cx - Math.cos(a) * len / 2, y - Math.sin(a) * len / 2);
    g.lineTo(cx + Math.cos(a) * len / 2, y + Math.sin(a) * len / 2);
    g.stroke();
  }
  g.restore();
  // Fettteilchen in den Lücken
  const nf = Math.round(o.fat * 7);
  for (let i = 0; i < nf; i++) fat(v, box.x + box.w * (0.15 + 0.7 * hash(i * 17 + 4)), box.y + box.h * (0.35 + 0.3 * hash(i * 19 + 6)), Math.max(6, box.w * 0.06), hash(i) * 3);
  // Wasserteilchen: steigen beim Trocknen auf
  const nw = Math.round(o.wet * 9);
  for (let i = 0; i < nw; i++) {
    const rise = o.still ? 0 : ((o.time * 0.25 + hash(i * 23)) % 1) * box.h * 0.25;
    water(v, box.x + box.w * (0.1 + 0.8 * hash(i * 29 + 8)), box.y + box.h * (0.4 + 0.3 * hash(i * 31)) - rise, Math.max(2.5, box.w * 0.024), hash(i) * 6);
  }
  // Lichtstrahlen von unten
  if (o.light) {
    const pass = Math.min(1, o.fat * 1.4);
    g.save();
    g.strokeStyle = withAlpha(v.th.series[3]!, 0.85);
    g.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const x = box.x + box.w * (0.18 + i * 0.16);
      const through = hash(i * 37) < pass;
      g.beginPath();
      g.moveTo(x, box.y + box.h);
      g.lineTo(x, box.y + box.h * (through ? 0.05 : 0.72));
      g.stroke();
      if (!through) {
        // gestreut
        for (const d of [-1, 1]) {
          g.beginPath();
          g.moveTo(x, box.y + box.h * 0.72);
          g.lineTo(x + d * box.w * 0.06, box.y + box.h * 0.82);
          g.stroke();
        }
      } else {
        g.beginPath();
        g.moveTo(x - 4, box.y + box.h * 0.05 + 6);
        g.lineTo(x, box.y + box.h * 0.05);
        g.lineTo(x + 4, box.y + box.h * 0.05 + 6);
        g.stroke();
      }
    }
    g.restore();
  }
}

/**
 * „Schloss“ des Teststreifens (Enzym, vereinfacht): ein Halbkreis mit
 * sechseckiger Kerbe. Passt Traubenzucker hinein, entsteht Farbe.
 */
export function lock(v: View, x: number, y: number, r: number, filled: boolean): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.beginPath();
  g.moveTo(-r * 1.4, 0);
  g.arc(0, 0, r * 1.4, Math.PI, 0, true);
  g.lineTo(r * 0.75, 0);
  for (let i = 0; i <= 3; i++) {
    const a = (i / 3) * Math.PI;
    g.lineTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75);
  }
  g.closePath();
  g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.5 : 0.35);
  g.fill();
  g.strokeStyle = v.th.series[5]!;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  if (filled) ring(v, x, y + r * 0.02, r * 0.72, sugarColor(v), { rot: 0 });
}
