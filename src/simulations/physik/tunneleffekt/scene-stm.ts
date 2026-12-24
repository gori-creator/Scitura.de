/** Ansicht „Rastertunnelmikroskop“: Spitze, Abtastlinie, Messwerte und Bild von oben. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { altColor, arrow, axes, badColor, card, chips, curve, dot, mainColor, okColor, polyline, say, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail } from './layout';
import {
  ADATOM_X,
  AREA_H,
  AREA_W,
  areaHeight,
  FOREIGN_X,
  lattice,
  SCAN_L,
  scanLine,
  SPACING,
  stmCurrent,
  stmFactor,
  surfaceHeight,
  tipHeight,
  VACANCY_X,
  type StmMode,
} from './model';
import { shot, type Shot } from './tiles';

export interface StmState {
  mode: StmMode;
  /** Abstand der Spitze über der glatten Atomreihe in nm. */
  gap: number;
  phi: number;
  /** Ort der Spitze in nm (ohne Animation). */
  x: number;
  hidden: boolean;
}

export interface StmPoint {
  h: number;
  z: number;
  s: number;
  I: number;
}

export function stmPoint(s: StmState, x: number): StmPoint {
  const h = surfaceHeight(x);
  const z = tipHeight(s.mode, x, s.gap, s.phi);
  return { h, z, s: z - h, I: stmCurrent(x, z, s.phi) };
}

/** Alle Höhen in pm, gerundet; der angezeigte Abstand ist die Differenz der gerundeten Werte. */
export function stmRows(t: Pick<Tv, 'lang' | 'fmt'>, s: StmState, x: number): string[][] {
  const p = stmPoint(s, x);
  const z = Math.round(p.z * 1000);
  const h = Math.round(p.h * 1000);
  const q = (v: string): string => (s.hidden ? '?' : v);
  const I = p.I >= 10 ? t.fmt.fixed(p.I, 1) : t.fmt.fixed(p.I, p.I >= 1 ? 2 : 3);
  return [
    [say(t, 'Ort x', 'position x'), `${t.fmt.fixed(x, 2)} nm`],
    [say(t, 'Höhe der Spitze z', 'tip height z'), q(`${z} pm`)],
    [say(t, 'Profilhöhe h', 'profile height h'), q(`${t.fmt.num(h, 0)} pm`)],
    [say(t, 'Lücke s = z − h', 'gap s = z − h'), q(`${z - h} pm`)],
    [say(t, 'Strom I', 'current I'), q(`${I} nA`)],
  ];
}

export function stmMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: StmState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Wo fließt mehr Strom?', 'Predict: where does more current flow?') };
  const f = stmFactor(s.phi);
  const lead = say(t, `0,1 nm näher: etwa ${t.fmt.num(f, 1)}-facher Strom.`, `0.1 nm closer: about ${t.fmt.num(f, 1)} times the current.`);
  return {
    tone: 'info',
    text:
      s.mode === 'h'
        ? `${lead} ${say(t, 'Bei konstanter Höhe zeichnet man den Strom auf. Schnell, aber nur für sehr flache Proben, sonst stößt die Spitze an.', 'At constant height the current is recorded. Fast, but only for very flat samples, otherwise the tip crashes.')}`
        : `${lead} ${say(t, 'Bei konstantem Strom regelt ein Piezokristall die Höhe nach; aufgezeichnet wird z. Das Fremdatom sitzt genauso hoch und erscheint trotzdem tiefer.', 'At constant current a piezo crystal adjusts the height; z is recorded. The foreign atom sits just as high yet appears lower.')}`,
  };
}

export const stmShots = (): Shot[] => [shot('rtm'), shot('spitze'), shot('vakuum'), shot('piezo'), shot('graphit'), shot('wolfram')];

/* ---------------- Seitenansicht ---------------- */

const Z_MAX = 0.92;
const Z_MIN = -0.34;

function sideView(v: View, r: Rect, s: StmState, x: number): void {
  card(v, r);
  const g = v.g;
  const left = r.x + 14;
  const right = r.x + r.w - 14;
  const X = (a: number): number => left + (a / SCAN_L) * (right - left);
  const Z = (z: number): number => r.y + 26 + ((Z_MAX - z) / (Z_MAX - Z_MIN)) * (r.h - 34);
  g.save();
  g.beginPath();
  g.rect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
  g.clip();
  // Atome als Kugeln
  const pxPerNm = (right - left) / SCAN_L;
  const R = Math.min(0.14 * pxPerNm, (Z(-0.15) - Z(0.02)) * 1.1);
  const ball = (cx: number, cy: number, color: string): void => {
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1;
    g.stroke();
    g.beginPath();
    g.arc(cx - R * 0.3, cy - R * 0.3, R * 0.25, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.bg, 0.55);
    g.fill();
  };
  for (let j = 0; j <= 10; j++) {
    const a = j * SPACING;
    if (Math.abs(a - VACANCY_X) < 1e-9) continue;
    const foreign = Math.abs(a - FOREIGN_X) < 1e-9;
    ball(X(a), Z(-0.14), foreign ? warnColor(v) : withAlpha(mainColor(v), 0.75));
  }
  ball(X(ADATOM_X), Z(0.0), okColor(v));
  // Elektronendichte als glattes Höhenprofil
  const surf = Array.from({ length: 241 }, (_, i): [number, number] => {
    const a = (i / 240) * SCAN_L;
    return [X(a), Z(surfaceHeight(a))];
  });
  polyline(v, surf, altColor(v), 2, [5, 3]);
  // Spitze
  const p = stmPoint(s, x);
  const tx = X(x);
  const ty = Z(p.z);
  const half = Math.min(26, pxPerNm * 0.28);
  g.beginPath();
  g.moveTo(tx, ty);
  g.lineTo(tx - half, r.y + 6);
  g.lineTo(tx + half, r.y + 6);
  g.closePath();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.3 : 0.22);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.stroke();
  // Tunnelstrom
  if (!s.hidden) {
    const sy = Z(p.h);
    const n = Math.max(1, Math.min(14, Math.round(3 + 4 * Math.log10(1 + p.I * 3))));
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      dot(v, tx + (k % 3 - 1) * 2.5, ty + 3 + (sy - ty - 6) * u, 1.8, badColor(v));
    }
  }
  g.restore();
  // Lücke als Maßpfeil, seitlich der Spitze
  const side = tx > r.x + r.w * 0.6 ? -1 : 1;
  const ax = tx + side * (half + 8);
  const y1 = Z(p.z);
  const y2 = Z(p.h);
  if (!s.hidden && y2 - y1 > 12) {
    polyline(v, [[tx, y1], [ax + side * 5, y1]], withAlpha(v.th.text, 0.4), 1, [2, 2]);
    arrow(v, ax, (y1 + y2) / 2, ax, y1, v.th.text, 1.2, 6);
    arrow(v, ax, (y1 + y2) / 2, ax, y2, v.th.text, 1.2, 6);
    text(v, 's', ax + side * 7, (y1 + y2) / 2 + 4, { size: 13, weight: 700, align: side > 0 ? 'left' : 'right', halo: true });
  }
}

/* ---------------- Messkurve ---------------- */

function signalChart(v: View, r: Rect, s: StmState, x: number, upTo: number): void {
  card(v, r);
  const line = scanLine(s.mode, s.gap, s.phi);
  const current = s.mode === 'h';
  const values = line.map(([, y]) => (current ? y : y * 1000));
  const max = Math.max(...values);
  const min = Math.min(...values);
  const yMax = current ? Math.max(0.1, max * 1.15) : Math.ceil((max + 20) / 50) * 50;
  const yMin = current ? 0 : Math.floor((min - 20) / 50) * 50;
  const ax = axes(v, { x: r.x + 2, y: r.y, w: r.w - 6, h: r.h - 2 }, {
    xMin: 0,
    xMax: SCAN_L,
    yMin,
    yMax,
    xLabel: 'x in nm',
    yLabel: current ? say(v, 'Strom I in nA', 'current I in nA') : say(v, 'Höhe z in pm', 'height z in pm'),
    left: 46,
  });
  if (s.hidden) return;
  const at = (a: number): number => {
    const i = Math.min(line.length - 1, Math.max(0, Math.round((a / SCAN_L) * (line.length - 1))));
    return values[i]!;
  };
  curve(v, ax, at, 0, upTo, mainColor(v), { width: 2.4, samples: Math.max(20, Math.round((upTo / SCAN_L) * 240)) });
  dot(v, ax.x(x), ax.y(at(x)), 5, badColor(v));
}

/* ---------------- Bild von oben ---------------- */

/** Scheinbare Höhe (nm), die am dunkelsten gezeichnet wird. */
const CONTRAST = 0.05;
const NX = 90;
const NY = 60;
const sites = lattice();
let cache: { phi: number; values: number[]; min: number; max: number } | null = null;

export function areaImage(phi: number): { values: number[]; min: number; max: number } {
  if (cache && cache.phi === phi) return cache;
  const values: number[] = [];
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) values.push(areaHeight(((i + 0.5) / NX) * AREA_W, ((j + 0.5) / NY) * AREA_H, phi, sites));
  cache = { phi, values, min: Math.min(...values), max: Math.max(...values) };
  return cache;
}

function topImage(v: View, r: Rect, s: StmState, progress: number): void {
  card(v, r);
  text(v, say(v, 'Bild von oben', 'image from above'), r.x + 8, r.y + 17, { size: 12.5, weight: 700 });
  const pic: Rect = { x: r.x + 8, y: r.y + 24, w: r.w - 16, h: r.h - 32 };
  const w = Math.min(pic.w, pic.h * (AREA_W / AREA_H));
  const h = w * (AREA_H / AREA_W);
  const x0 = pic.x + (pic.w - w) / 2;
  const y0 = pic.y + (pic.h - h) / 2;
  const g = v.g;
  g.save();
  roundRect(g, x0, y0, w, h, 4);
  g.clip();
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fillRect(x0, y0, w, h);
  if (!s.hidden) {
    const img = areaImage(s.phi);
    const rows = Math.ceil(NY * progress);
    const color = mainColor(v);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < NX; i++) {
        // Kontrast auf die Atomlage abgestimmt; das Atom obenauf sättigt
        const u = Math.min(1, Math.max(0, (img.values[j * NX + i]! - img.min) / (CONTRAST - img.min)));
        g.fillStyle = withAlpha(color, 0.04 + 0.96 * u * u);
        g.fillRect(x0 + (i * w) / NX, y0 + (j * h) / NY, w / NX + 0.6, h / NY + 0.6);
      }
  }
  g.restore();
  // Linie der Seitenansicht (Höhe 4. Reihe des Gitters)
  const yl = y0 + ((4 * SPACING * Math.sqrt(3)) / 2 / AREA_H) * h;
  polyline(v, [[x0, yl], [x0 + w, yl]], badColor(v), 1.2, [4, 4]);
}

export function drawStm(v: View, r: Rect, s: StmState, x: number, progress: number): void {
  const head0 = title(v, say(v, 'Rastertunnelmikroskop', 'Scanning tunnelling microscope'), r.w, `φ = ${v.fmt.fixed(s.phi, 1)} eV`);
  let y = r.y + head0;
  y += chips(v, r.x + 8, y, r.w - 16, [
    { id: 'sm-h', label: say(v, 'konstante Höhe', 'constant height'), active: s.mode === 'h' },
    { id: 'sm-i', label: say(v, 'konstanter Strom', 'constant current'), active: s.mode === 'i' },
  ], 2, 32) + 8;
  const p = page(v, r, y, 0.6);
  const upTo = progress < 1 ? x : SCAN_L;
  const rows = stmRows(v, s, x);
  const head = [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')];
  if (p.wide) {
    const h = p.bottom - y;
    const sideH = Math.min(230, h * 0.4);
    sideView(v, { x: p.left.x, y, w: p.left.w, h: sideH }, s, x);
    const chartH = Math.min(300, h - sideH - 8);
    signalChart(v, { x: p.left.x, y: y + sideH + 8, w: p.left.w, h: chartH }, s, x, upTo);
    const imgH = Math.min(190, h * 0.34);
    topImage(v, { x: p.right.x, y, w: p.right.w, h: imgH }, s, progress);
    const th = table(v, p.right.x, y + imgH + 8, p.right.w, head, rows, { widths: [1.6, 1], rowH: 21 });
    tail(v, p, y + imgH + th + 16, stmMessage(v, s), stmShots());
  } else {
    const free = p.limit - y;
    const sideH = Math.max(130, free * 0.3);
    sideView(v, { x: p.left.x, y, w: p.left.w, h: sideH }, s, x);
    const chartH = Math.max(120, free * 0.28);
    signalChart(v, { x: p.left.x, y: y + sideH + 6, w: p.left.w, h: chartH }, s, x, upTo);
    const top = y + sideH + chartH + 12;
    const imgW = p.left.w * 0.42;
    topImage(v, { x: p.left.x, y: top, w: imgW, h: 20 * 6 }, s, progress);
    table(v, p.left.x + imgW + 6, top, p.left.w - imgW - 6, head, rows, { widths: [1.45, 1], rowH: 20 });
    tail(v, p, top + 126, stmMessage(v, s), stmShots());
  }
}