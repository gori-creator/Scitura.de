/**
 * Selbst gezeichnete Zahlzeichen (ägyptisch, babylonisch, Maya). Keine
 * Sonderschriften: Hieroglyphen und Keilschrift fehlen auf vielen Geräten.
 * Jede Gruppe wird in eine Fläche eingepasst und meldet ihre Größe.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fontOf, type View } from './common';
import { egyptCounts, type BabylonDigit, type MayaDigit } from './model';

/** Ein ägyptisches Zeichen in einem Quadrat mit Kantenlänge s (Mitte cx, cy). */
export function egyptSign(v: View, index: number, cx: number, cy: number, s: number, color: string): void {
  const g = v.g;
  const u = s / 10;
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = Math.max(1.4, u * 0.9);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  if (index === 0) {
    // 1: senkrechter Strich
    g.moveTo(0, -4 * u);
    g.lineTo(0, 4 * u);
    g.stroke();
  } else if (index === 1) {
    // 10: Bügel (umgekehrtes U)
    g.moveTo(-3.4 * u, 4 * u);
    g.lineTo(-3.4 * u, -0.5 * u);
    g.arc(0, -0.5 * u, 3.4 * u, Math.PI, 0);
    g.lineTo(3.4 * u, 4 * u);
    g.stroke();
  } else if (index === 2) {
    // 100: aufgerolltes Seil (Spirale)
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * Math.PI * 3.5;
      const r = (0.5 + (3.1 * i) / 60) * u;
      const x = Math.cos(t) * r;
      const y = Math.sin(t) * r - 0.8 * u;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.quadraticCurveTo(-4 * u, 2 * u, -2 * u, 4.3 * u);
    g.stroke();
  } else if (index === 3) {
    // 1000: Lotosblüte mit Stängel
    g.moveTo(0, 4.5 * u);
    g.lineTo(0, 0);
    g.stroke();
    g.beginPath();
    g.moveTo(0, 0.6 * u);
    g.quadraticCurveTo(-4.2 * u, -0.5 * u, -3.8 * u, -3.6 * u);
    g.quadraticCurveTo(-1.6 * u, -2.6 * u, 0, -4.6 * u);
    g.quadraticCurveTo(1.6 * u, -2.6 * u, 3.8 * u, -3.6 * u);
    g.quadraticCurveTo(4.2 * u, -0.5 * u, 0, 0.6 * u);
    g.stroke();
    g.beginPath();
    g.moveTo(0, 4.5 * u);
    g.quadraticCurveTo(2.6 * u, 3.6 * u, 2.8 * u, 1.4 * u);
    g.stroke();
  } else if (index === 4) {
    // 10 000: gebogener Finger
    g.moveTo(-2 * u, 4.5 * u);
    g.lineTo(-2 * u, -1.5 * u);
    g.quadraticCurveTo(-1.8 * u, -5 * u, 1.4 * u, -4.4 * u);
    g.quadraticCurveTo(4 * u, -3.6 * u, 2.6 * u, -1.6 * u);
    g.quadraticCurveTo(1.6 * u, -2.6 * u, 0.9 * u, -1.6 * u);
    g.lineTo(0.9 * u, 4.5 * u);
    g.closePath();
    g.stroke();
  } else {
    // 100 000: Kaulquappe
    g.ellipse(-0.5 * u, -2 * u, 3 * u, 2.4 * u, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(1.8 * u, -0.8 * u);
    g.quadraticCurveTo(4.6 * u, 1.6 * u, 1 * u, 2.4 * u);
    g.quadraticCurveTo(-2 * u, 3 * u, -0.4 * u, 4.6 * u);
    g.stroke();
    g.beginPath();
    g.fillStyle = v.th.bg;
    g.arc(-1.6 * u, -2.6 * u, 0.6 * u, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Zeichen-Positionen innerhalb einer Gruppe: bis zu 3 (ab 5 Zeichen) je Reihe. */
export const clusterRows = (count: number): number => (count <= 3 ? 1 : count <= 6 ? 2 : 3);
const clusterCols = (count: number): number => (count <= 3 ? count : count <= 6 ? Math.ceil(count / 2) : Math.ceil(count / 3));

/**
 * Ägyptische Zahl in die Fläche zeichnen. `order` gibt die Reihenfolge der
 * Gruppen an (für „die Reihenfolge ändert den Wert nicht“).
 */
export function egyptNumber(v: View, r: Rect, n: number, color: string, order?: readonly number[], maxSign = 44): void {
  const counts = egyptCounts(n);
  const groups = (order ?? [5, 4, 3, 2, 1, 0]).filter((i) => (counts[i] ?? 0) > 0);
  if (!groups.length) return;
  const cols = groups.map((i) => clusterCols(counts[i]!));
  const gap = 0.6;
  const total = cols.reduce((a, b) => a + b, 0) + gap * (groups.length - 1);
  const rows = Math.max(...groups.map((i) => clusterRows(counts[i]!)));
  // bei Platzmangel in zwei Zeilen umbrechen
  const one = Math.min(maxSign, r.w / total, r.h / rows);
  const twoLines: number[][] = [groups.slice(0, Math.ceil(groups.length / 2)), groups.slice(Math.ceil(groups.length / 2))];
  const widthOf = (line: number[]) => line.reduce((a, i) => a + clusterCols(counts[i]!), 0) + gap * Math.max(0, line.length - 1);
  const two = groups.length > 1 ? Math.min(maxSign, r.w / Math.max(...twoLines.map(widthOf)), r.h / (rows * 2 + 0.4)) : 0;
  const lines = two > one * 1.15 ? twoLines : [groups];
  const s = lines.length === 2 ? two : one;
  const blockH = lines.length * rows * s + (lines.length - 1) * 0.4 * s;
  lines.forEach((line, li) => {
    let x = r.x + (r.w - widthOf(line) * s) / 2;
    const top = r.y + (r.h - blockH) / 2 + li * (rows + 0.4) * s;
    for (const i of line) {
      const c = counts[i]!;
      const nc = clusterCols(c);
      const nr = clusterRows(c);
      for (let k = 0; k < c; k++) {
        const row = Math.floor(k / nc);
        const inRow = Math.min(nc, c - row * nc);
        const col = k - row * nc;
        egyptSign(v, i, x + ((nc - inRow) * s) / 2 + col * s + s / 2, top + ((rows - nr) * s) / 2 + row * s + s / 2, s * 0.88, color);
      }
      x += (nc + gap) * s;
    }
  });
}

/** Senkrechter Keil (1): Dreieck oben, Stiel nach unten. */
export function wedgeOne(v: View, cx: number, cy: number, s: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.strokeStyle = color;
  g.lineWidth = Math.max(1.2, s * 0.12);
  g.beginPath();
  g.moveTo(cx - s * 0.32, cy - s * 0.5);
  g.lineTo(cx + s * 0.32, cy - s * 0.5);
  g.lineTo(cx, cy - s * 0.08);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(cx, cy - s * 0.2);
  g.lineTo(cx, cy + s * 0.5);
  g.stroke();
  g.restore();
}

/** Winkelkeil (10): liegender Haken mit Spitze nach links. */
export function wedgeTen(v: View, cx: number, cy: number, s: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(cx - s * 0.42, cy);
  g.lineTo(cx + s * 0.38, cy - s * 0.5);
  g.lineTo(cx + s * 0.04, cy);
  g.lineTo(cx + s * 0.38, cy + s * 0.5);
  g.closePath();
  g.fill();
  g.restore();
}

/** Späteres Lückenzeichen: zwei schräge Keile. */
function wedgeGap(v: View, cx: number, cy: number, s: number, color: string): void {
  const g = v.g;
  for (const dy of [-0.3, 0.3]) {
    g.save();
    g.translate(cx, cy + dy * s);
    g.rotate(-Math.PI / 4);
    wedgeOne(v, 0, 0, s * 0.75, color);
    g.restore();
  }
}

/** Eine Sechzigerstelle in die Fläche zeichnen. `gap` = späteres Lückenzeichen. */
export function babylonPlace(v: View, r: Rect, d: BabylonDigit, color: string, gap: boolean): void {
  const g = v.g;
  if (d.value === 0) {
    const s = Math.min(r.w * 0.5, r.h * 0.5, 30);
    if (gap) wedgeGap(v, r.x + r.w / 2, r.y + r.h / 2, s, color);
    else {
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = withAlpha(v.th.text, 0.45);
      g.lineWidth = 1.2;
      roundRect(g, r.x + r.w * 0.22, r.y + r.h * 0.28, r.w * 0.56, r.h * 0.44, 4);
      g.stroke();
      g.restore();
    }
    return;
  }
  const tenCols = Math.min(d.tens, 3);
  const oneCols = Math.min(d.ones, 3);
  const rows = Math.max(d.tens > 3 ? 2 : 1, Math.ceil(d.ones / 3));
  const units = tenCols * 0.8 + oneCols * 0.72 + (d.tens && d.ones ? 0.25 : 0);
  const s = Math.min(30, r.w / Math.max(units, 1.6), r.h / (Math.max(rows, 2) * 1.05));
  let x = r.x + (r.w - units * s) / 2;
  const mid = r.y + r.h / 2;
  const tenRows = Math.ceil(d.tens / 3);
  for (let i = 0; i < d.tens; i++) wedgeTen(v, x + (i % 3) * 0.8 * s + 0.4 * s, mid + (Math.floor(i / 3) - (tenRows - 1) / 2) * s * 1.05, s * 0.9, color);
  x += tenCols * 0.8 * s + (d.tens && d.ones ? 0.25 * s : 0);
  const oneRows = Math.ceil(d.ones / 3);
  for (let i = 0; i < d.ones; i++) wedgeOne(v, x + (i % 3) * 0.72 * s + 0.36 * s, mid + (Math.floor(i / 3) - (oneRows - 1) / 2) * s * 1.05, s * 0.95, color);
}

/** Maya-Stelle: Punkte über Strichen, leere Stelle als Muschel. */
export function mayaPlace(v: View, r: Rect, d: MayaDigit, color: string): void {
  const g = v.g;
  const u = Math.min(r.w / 6.4, r.h / 5.6, 14);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  g.save();
  g.fillStyle = color;
  g.strokeStyle = color;
  g.lineWidth = Math.max(1.3, u * 0.22);
  if (d.value === 0) {
    g.beginPath();
    g.ellipse(cx, cy, u * 2.4, u * 1.25, 0, 0, Math.PI * 2);
    g.stroke();
    for (const k of [-1, 0, 1]) {
      g.beginPath();
      g.moveTo(cx + k * u * 0.9, cy - u * 0.9);
      g.quadraticCurveTo(cx + k * u * 0.5, cy, cx + k * u * 0.9, cy + u * 0.9);
      g.stroke();
    }
  } else {
    const rows = (d.dots ? 1 : 0) + d.bars;
    let y = cy - (rows * u * 1.3) / 2 + u * 0.65;
    if (d.dots) {
      for (let j = 0; j < d.dots; j++) {
        g.beginPath();
        g.arc(cx + (j - (d.dots - 1) / 2) * u * 1.3, y, u * 0.48, 0, Math.PI * 2);
        g.fill();
      }
      y += u * 1.3;
    }
    for (let j = 0; j < d.bars; j++) {
      roundRect(g, cx - u * 2.6, y - u * 0.38, u * 5.2, u * 0.76, u * 0.3);
      g.fill();
      y += u * 1.3;
    }
  }
  g.restore();
}

/** Römische Zahl in Serifenschrift, so groß wie möglich (mindestens 11 px). */
export function romanText(v: View, r: Rect, s: string, color: string, maxSize = 44): void {
  const g = v.g;
  g.save();
  let size = Math.min(maxSize, r.h * 0.8);
  g.font = `700 ${size}px Georgia, 'Times New Roman', serif`;
  const w = g.measureText(s).width;
  if (w > r.w) size = Math.max(11, (size * r.w) / w);
  g.font = `700 ${size}px Georgia, 'Times New Roman', serif`;
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(s, r.x + r.w / 2, r.y + r.h / 2);
  g.restore();
  g.font = fontOf(v, 13);
}
