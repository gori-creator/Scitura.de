/**
 * Gemeinsame Zeichnungen der Simulation „Nanomaterialien“: Auswahlkacheln
 * (mit Foto, wenn vorhanden), Warnhinweis, Balken, Ampel, kleine Knöpfe im
 * Bild und eine einfache 3D-Projektion für Strukturmodelle.
 *
 * Feste Farben: Weiß/Schwarz für Glanzlichter und Schatten sowie Stoff- und Gerätefarben
 * (Gold, Salzgelb, Spektrum) sind bewusst nicht aus dem Theme, sie stellen Material dar.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { label, measure, type View } from './common';
import type { Vec3 } from './model';

/* ------------------------------------------------------------------ */
/* Farben (aus dem Thema gemischt)                                     */
/* ------------------------------------------------------------------ */

/** Gold als Metall (Barren): Orange des Themas, aufgehellt */
export const goldMetal = (v: View): string => mixColor(v.th.series[3]!, '#ffe27a', 0.55);
/** Wasser im Tropfen */
export const dropColor = (v: View): string => mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.45 : 0.6);
/** Blattgrün */
export const leafColor = (v: View): string => mixColor(v.th.series[2]!, v.th.bg, v.th.dark ? 0.25 : 0.2);
/** Wachs, Glas: helles Grau */
export const paleColor = (v: View): string => mixColor(v.th.muted, v.th.bg, 0.55);
/** Schmutz */
export const dirtColor = (v: View): string => mixColor(v.th.series[3]!, v.th.text, 0.55);

/* ------------------------------------------------------------------ */
/* Auswahlkacheln                                                      */
/* ------------------------------------------------------------------ */

export interface TileItem {
  id: string;
  text: string;
  sel: boolean;
  /** Foto-Schlüssel */
  image?: string;
  /** gezeichnetes Symbol in das Rechteck */
  icon?: (box: Rect) => void;
  /** gesperrt (blass) */
  dim?: boolean;
}

/** Kachelreihe (bei vielen Kacheln und wenig Breite zweizeilig). */
export function drawTiles(v: View, r: Rect, items: TileItem[], accent?: string): void {
  const g = v.g;
  const n = items.length;
  const gap = 8;
  const rows = n > 4 && r.w / n < 72 ? 2 : 1;
  const perRow = Math.ceil(n / rows);
  const tw = (r.w - gap * (perRow - 1)) / perRow;
  const th = (r.h - gap * (rows - 1)) / rows;
  const acc = accent ?? v.th.series[0]!;
  items.forEach((it, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const t: Rect = { x: r.x + col * (tw + gap), y: r.y + row * (th + gap), w: tw, h: th };
    g.save();
    if (it.dim) g.globalAlpha = 0.5;
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = it.sel ? withAlpha(acc, v.th.dark ? 0.26 : 0.12) : v.th.bg;
    g.fill();
    g.strokeStyle = it.sel ? acc : withAlpha(v.th.text, 0.16);
    g.lineWidth = it.sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    // weiches Trennzeichen (\u00AD) erlaubt bei langen Einzelwörtern eine Trennung
    const plain = it.text.replace(/\u00AD/g, '');
    let size = 13;
    while (size > 10 && measure(v, plain, size, 700) > t.w - 8) size -= 0.5;
    const twoLines = measure(v, plain, size, 700) > t.w - 8 && (plain.includes(' ') || it.text.includes('\u00AD'));
    const textH = twoLines ? 28 : 18;
    const iconBox: Rect = { x: t.x + 6, y: t.y + 5, w: t.w - 12, h: t.h - textH - 8 };
    let drawn = false;
    if (iconBox.h > 16) {
      const img = it.image ? v.image(it.image) : null;
      if (img && img.width > 0) {
        const s = Math.min(iconBox.w / img.width, iconBox.h / img.height);
        const w = img.width * s;
        const h = img.height * s;
        g.drawImage(img, iconBox.x + (iconBox.w - w) / 2, iconBox.y + (iconBox.h - h) / 2, w, h);
        drawn = true;
      } else if (it.icon) {
        it.icon(iconBox);
        drawn = true;
      }
    }
    const weight = it.sel ? 700 : 500;
    if (twoLines) {
      let a: string;
      let b: string;
      if (plain.includes(' ')) {
        const words = plain.split(' ');
        const half = Math.ceil(words.length / 2);
        a = words.slice(0, half).join(' ');
        b = words.slice(half).join(' ');
      } else {
        const k = it.text.indexOf('\u00AD');
        a = it.text.slice(0, k) + '-';
        b = it.text.slice(k + 1).replace(/\u00AD/g, '');
      }
      let s2 = size;
      while (s2 > 9.5 && Math.max(measure(v, a, s2, 700), measure(v, b, s2, 700)) > t.w - 8) s2 -= 0.5;
      const y0 = drawn ? t.y + t.h - 23 : t.y + t.h / 2 - 7;
      label(v, a, t.x + t.w / 2, y0, { size: s2, align: 'center', weight });
      label(v, b, t.x + t.w / 2, y0 + 14, { size: s2, align: 'center', weight });
    } else label(v, plain, t.x + t.w / 2, drawn ? t.y + t.h - 11 : t.y + t.h / 2, { size, align: 'center', weight });
    v.hit(it.id, t, plain);
  });
}

/* ------------------------------------------------------------------ */
/* Steine, Pulver, Schalen                                             */
/* ------------------------------------------------------------------ */


/* ------------------------------------------------------------------ */
/* Hinweise, Balken, Ampel                                             */
/* ------------------------------------------------------------------ */

/** Warnhinweis mit Dreieck; gibt die Höhe zurück */
export function safetyNote(v: View, x: number, y: number, w: number, text: string): number {
  const g = v.g;
  const h = 24;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.12);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.6);
  g.lineWidth = 1;
  g.stroke();
  const cx = x + 13;
  const cy = y + h / 2;
  g.beginPath();
  g.moveTo(cx, cy - 7);
  g.lineTo(cx + 7, cy + 5);
  g.lineTo(cx - 7, cy + 5);
  g.closePath();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  label(v, '!', cx, cy + 0.5, { size: 11, align: 'center', weight: 800, color: v.th.series[3] });
  let s = 12;
  while (s > 9.5 && measure(v, text, s, 600) > w - 30) s -= 0.5;
  label(v, text, x + 25, cy, { size: s, weight: 600 });
  return h;
}

/** waagrechter Balken mit Beschriftung; frac 0…1 */
export function bar(v: View, r: Rect, frac: number, color: string, text: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 4);
  g.fillStyle = withAlpha(v.th.text, 0.06);
  g.fill();
  const w = Math.max(0, Math.min(1, frac)) * r.w;
  if (w > 1) {
    roundRect(g, r.x, r.y, w, r.h, 4);
    g.fillStyle = withAlpha(color, v.th.dark ? 0.55 : 0.4);
    g.fill();
  }
  g.restore();
  label(v, text, r.x + 6, r.y + r.h / 2, { size: 12, weight: 650 });
}

/** Farben der Ampel: gering grün, prüfen orange, hoch rot */
export const ampelColors = (v: View): [string, string, string] => [v.th.series[2]!, v.th.series[3]!, v.th.series[1]!];

/** Ampel (senkrecht) mit drei Lichtern; on = 0, 1, 2 oder null */
export function drawAmpel(v: View, cx: number, top: number, h: number, on: number | null): void {
  const g = v.g;
  const w = h * 0.38;
  const cols = ampelColors(v);
  g.save();
  roundRect(g, cx - w / 2, top, w, h, w * 0.3);
  g.fillStyle = v.th.dark ? v.th.bg : mixColor(v.th.bg, v.th.text, 0.85);
  g.fill();
  const r = w * 0.32;
  for (let i = 0; i < 3; i++) {
    const cy = top + h * (0.2 + 0.3 * i);
    const k = 2 - i;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    const c = cols[k]!;
    g.fillStyle = on === k ? c : withAlpha(c, 0.22);
    g.fill();
    if (on === k) {
      g.strokeStyle = withAlpha('#ffffff', 0.7);
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  g.restore();
}

/** kleine Knopfreihe im Bild (z. B. Teilchengröße); gibt die Höhe zurück */
export function chipRow(v: View, r: Rect, items: { id: string; text: string; sel: boolean }[], accent: string): number {
  const g = v.g;
  const gap = 6;
  const n = items.length;
  const w = (r.w - gap * (n - 1)) / n;
  items.forEach((it, i) => {
    const b: Rect = { x: r.x + i * (w + gap), y: r.y, w, h: r.h };
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 8);
    g.fillStyle = it.sel ? withAlpha(accent, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
    g.fill();
    g.strokeStyle = it.sel ? accent : withAlpha(v.th.text, 0.2);
    g.lineWidth = it.sel ? 2 : 1;
    g.stroke();
    g.restore();
    let s = 12.5;
    while (s > 9.5 && measure(v, it.text, s, 650) > w - 6) s -= 0.5;
    label(v, it.text, b.x + b.w / 2, b.y + b.h / 2, { size: s, align: 'center', weight: it.sel ? 750 : 550 });
    v.hit(it.id, b, it.text);
  });
  return r.h;
}

/* ------------------------------------------------------------------ */
/* 3D-Projektion für Strukturmodelle                                   */
/* ------------------------------------------------------------------ */

export interface Projected {
  x: number;
  y: number;
  z: number;
}

/** Drehen um die senkrechte Achse (yaw, Grad), dann Neigen (pitch, Grad); senkrecht projiziert */
export function project(p: Vec3, yaw: number, pitch: number, scale: number, cx: number, cy: number): Projected {
  const a = (yaw * Math.PI) / 180;
  const b = (pitch * Math.PI) / 180;
  const x1 = p[0] * Math.cos(a) + p[2] * Math.sin(a);
  const z1 = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
  const y2 = p[1] * Math.cos(b) - z1 * Math.sin(b);
  const z2 = p[1] * Math.sin(b) + z1 * Math.cos(b);
  return { x: cx + x1 * scale, y: cy - y2 * scale, z: z2 };
}

/** Kugel-Stab-Modell zeichnen (hinten zuerst); gibt die Ausdehnung zurück */
export function drawBallStick(
  v: View,
  atoms: Vec3[],
  bonds: [number, number][],
  weak: [number, number][],
  o: { yaw: number; pitch: number; scale: number; cx: number; cy: number; color: string; atomR: number; highlight?: (i: number) => string | null },
): void {
  const g = v.g;
  const pts = atoms.map((a) => project(a, o.yaw, o.pitch, o.scale, o.cx, o.cy));
  const zs = pts.map((p) => p.z);
  const zmin = Math.min(...zs);
  const zmax = Math.max(...zs);
  const depth = (z: number) => (zmax - zmin < 1e-6 ? 0.5 : (z - zmin) / (zmax - zmin));
  type Item = { z: number; draw: () => void };
  const items: Item[] = [];
  const bondCol = mixColor(v.th.text, v.th.bg, 0.45);
  for (const [i, j] of bonds) {
    const a = pts[i]!;
    const b = pts[j]!;
    items.push({
      z: (a.z + b.z) / 2 - 0.01,
      draw: () => {
        g.strokeStyle = withAlpha(bondCol, 0.45 + 0.5 * depth((a.z + b.z) / 2));
        g.lineWidth = Math.max(1.5, o.atomR * 0.42);
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      },
    });
  }
  for (const [i, j] of weak) {
    const a = pts[i]!;
    const b = pts[j]!;
    items.push({
      z: Math.min(a.z, b.z) - 0.02,
      draw: () => {
        g.save();
        g.setLineDash([3, 4]);
        g.strokeStyle = withAlpha(v.th.muted, 0.6);
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        g.restore();
      },
    });
  }
  pts.forEach((p, i) => {
    items.push({
      z: p.z,
      draw: () => {
        const d = depth(p.z);
        const col = o.highlight?.(i) ?? o.color;
        drawSphere(g, p.x, p.y, o.atomR * (0.8 + 0.3 * d), col, { dark: v.th.dark, alpha: 0.55 + 0.45 * d });
      },
    });
  });
  items.sort((a, b) => a.z - b.z);
  g.save();
  g.lineCap = 'round';
  for (const it of items) it.draw();
  g.restore();
}

/** größter Abstand eines Atoms vom Mittelpunkt (für den Maßstab) */
export function extent(atoms: Vec3[]): number {
  return Math.max(1, ...atoms.map((a) => Math.hypot(a[0], a[1], a[2])));
}
