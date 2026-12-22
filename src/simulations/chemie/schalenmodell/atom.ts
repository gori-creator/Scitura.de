/**
 * Gemeinsame Zeichenbausteine: Atom im Schalenmodell (Kern, Schalen als Bänder,
 * Elektronen an vier Plätzen je Schale wie bei den Lewis-Punkten), Lewis-Schreibweise,
 * Knöpfe mit Plus und Minus und eine kleine Leiste mit der Verteilung.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, labelColorOn } from '../../../sim-core/chem';
import { chargeSup, lewisDots, SHELL_NAMES } from './model';
import { roleColors, type Box, type Theme } from './util';

export interface ShellAtomOptions {
  cx: number;
  cy: number;
  /** Radius der äußersten gezeichneten Schale */
  R: number;
  theme: Theme;
  /** Kernladung (Protonen) */
  z: number;
  symbol: string;
  shells: readonly number[];
  /** wie viele Schalen mindestens gezeichnet werden */
  minShells?: number;
  /** äußerste besetzte Schale hervorheben */
  highlightOuter?: boolean;
  /** Schale (Index), die betont werden soll, z. B. als Ziel beim Antippen */
  target?: number | null;
  /** Schalen mit Fehler (überfüllt) */
  bad?: readonly number[];
  /** Beschriftung K, L, M, N */
  labels?: boolean;
  /** Elektron, das gerade das Atom verlässt: Schale und Fortschritt 0 … 1 */
  leaving?: { shell: number; f: number } | null;
  /** Elektron, das gerade dazukommt */
  arriving?: { shell: number; f: number } | null;
  /** Zeit für leichtes Pulsieren der Aufenthaltsbereiche */
  time?: number;
  /** blasser zeichnen (Vergleichsatom) */
  faint?: boolean;
  /** Ladung des Teilchens am Kern anzeigen */
  charge?: number;
}

export interface ShellGeometry {
  radii: number[];
  nucleus: number;
}

/** Radien der Schalen: gleichmäßig zwischen Kern und Außenradius. */
export function shellRadii(R: number, count: number): { radii: number[]; nucleus: number } {
  const n = Math.max(1, count);
  const nucleus = Math.max(9, R * (n <= 2 ? 0.2 : 0.16));
  const inner = nucleus + (R - nucleus) * (n === 1 ? 0.62 : 0.28);
  const radii: number[] = [];
  for (let i = 0; i < n; i++) radii.push(n === 1 ? inner : inner + ((R - inner) * i) / (n - 1));
  return { radii, nucleus };
}

/**
 * Plätze der Elektronen auf einer Schale (Winkel in rad). Bis 8: vier Plätze
 * (oben, rechts, unten, links), erst einzeln, dann paarweise – wie die Lewis-Punkte.
 * Mehr als 8 (überfüllt): gleichmäßig verteilt. K: zwei Elektronen nebeneinander oben.
 */
export function electronAngles(count: number, shellIndex: number): number[] {
  const out: number[] = [];
  if (count <= 0) return out;
  if (count > 8 || (shellIndex === 0 && count > 2)) {
    for (let i = 0; i < count; i++) out.push(-Math.PI / 2 + (2 * Math.PI * i) / count);
    return out;
  }
  if (shellIndex === 0) {
    // K-Schale: ein Paar oben (He), H: ein Elektron oben
    if (count === 1) return [-Math.PI / 2];
    return [-Math.PI / 2 - 0.22, -Math.PI / 2 + 0.22];
  }
  const base = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const sides = lewisDots(count);
  sides.forEach((k, s) => {
    if (k === 1) out.push(base[s]!);
    if (k === 2) out.push(base[s]! - 0.17, base[s]! + 0.17);
  });
  return out;
}

export function drawShellAtom(g: CanvasRenderingContext2D, o: ShellAtomOptions): ShellGeometry {
  const t = o.theme;
  const rc = roleColors(t);
  const lastOccupied = o.shells.reduce((acc, v, i) => (v > 0 ? i : acc), -1);
  const count = Math.max(o.minShells ?? 1, lastOccupied + 1, o.target != null ? o.target + 1 : 0, o.leaving ? o.leaving.shell + 1 : 0, o.arriving ? o.arriving.shell + 1 : 0);
  const { radii, nucleus } = shellRadii(o.R, count);
  const alpha = o.faint ? 0.45 : 1;
  const time = o.time ?? 0;

  g.save();
  g.globalAlpha = alpha;
  // Schalen als Bänder (Aufenthaltsbereich, keine Bahn)
  radii.forEach((r, i) => {
    const outer = i === lastOccupied && o.highlightOuter;
    const bad = o.bad?.includes(i);
    const target = o.target === i;
    const band = Math.max(6, Math.min(18, (radii[1] ?? r * 2) - (radii[0] ?? 0)) * 0.42);
    const col = bad ? rc.warn : outer ? rc.accent : target ? rc.ok : rc.electron;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2 + i);
    g.beginPath();
    g.arc(o.cx, o.cy, r, 0, Math.PI * 2);
    g.strokeStyle = withAlpha(col, (t.dark ? 0.16 : 0.1) + (target ? 0.12 * pulse : 0));
    g.lineWidth = band;
    g.stroke();
    g.beginPath();
    g.arc(o.cx, o.cy, r, 0, Math.PI * 2);
    g.strokeStyle = withAlpha(col, outer || bad || target ? 0.85 : 0.4);
    g.lineWidth = outer || bad || target ? 2 : 1.2;
    if (!outer && !bad && !target) g.setLineDash([4, 5]);
    g.stroke();
    g.setLineDash([]);
    if (o.labels !== false) {
      const lx = o.cx + r * Math.cos(-Math.PI / 4.2);
      const ly = o.cy + r * Math.sin(-Math.PI / 4.2);
      g.fillStyle = withAlpha(t.bg, 0.85);
      g.beginPath();
      g.arc(lx, ly, 9, 0, Math.PI * 2);
      g.fill();
      subText(g, SHELL_NAMES[i] ?? '', lx, ly + 4, { size: 11.5, family: t.font, weight: 700, color: bad ? rc.warn : outer ? rc.accent : t.muted });
    }
  });

  // Kern
  drawSphere(g, o.cx, o.cy, nucleus, rc.proton, { dark: t.dark });
  const label = `${o.symbol}${o.charge ? chargeSup(o.charge) : ''}`;
  const fs = Math.max(9, Math.min(nucleus * 0.9, 20)) * (label.length > 3 ? 0.8 : 1);
  subText(g, label, o.cx, o.cy + fs * 0.04, { size: fs, family: t.font, weight: 800, color: labelColorOn(rc.proton, t) });

  // Elektronen
  const er = Math.max(4, Math.min(8, o.R * 0.045));
  o.shells.forEach((n, i) => {
    const r = radii[i];
    if (r === undefined) return;
    const angles = electronAngles(n, i);
    angles.forEach((a, k) => {
      // das Elektron, das gerade geht, nicht doppelt zeichnen
      if (o.leaving && o.leaving.shell === i && k === angles.length - 1) return;
      drawSphere(g, o.cx + r * Math.cos(a), o.cy + r * Math.sin(a), er, rc.electron, { dark: t.dark });
    });
  });
  if (o.leaving) {
    const r = radii[o.leaving.shell] ?? o.R;
    const angles = electronAngles(o.shells[o.leaving.shell] ?? 1, o.leaving.shell);
    const a = angles[angles.length - 1] ?? -Math.PI / 4;
    const d = r + (o.R * 1.6 - r) * o.leaving.f;
    g.globalAlpha = alpha * (1 - o.leaving.f * 0.8);
    drawSphere(g, o.cx + d * Math.cos(a), o.cy + d * Math.sin(a), er, rc.electron, { dark: t.dark });
    g.globalAlpha = alpha;
  }
  if (o.arriving) {
    const r = radii[o.arriving.shell] ?? o.R;
    const a = Math.PI * 0.25;
    const d = o.R * 1.6 - (o.R * 1.6 - r) * o.arriving.f;
    g.globalAlpha = alpha * (0.2 + 0.8 * o.arriving.f);
    drawSphere(g, o.cx + d * Math.cos(a), o.cy + d * Math.sin(a), er, rc.electron, { dark: t.dark });
    g.globalAlpha = alpha;
  }
  g.restore();
  return { radii, nucleus };
}

/** Schale, die an (x, y) liegt (Abstand zum Band), oder null. */
export function shellAt(geo: ShellGeometry, cx: number, cy: number, x: number, y: number): number | null {
  const d = Math.hypot(x - cx, y - cy);
  if (d < geo.nucleus) return null;
  let best: number | null = null;
  let bestD = Infinity;
  geo.radii.forEach((r, i) => {
    const dd = Math.abs(d - r);
    if (dd < bestD) {
      bestD = dd;
      best = i;
    }
  });
  const gap = geo.radii.length > 1 ? (geo.radii[1]! - geo.radii[0]!) * 0.55 : 24;
  return bestD <= Math.max(14, gap) ? best : null;
}

/** Lewis-Schreibweise eines Atoms oder Ions: Symbol mit Punkten (Paare als Doppelpunkte). */
export function drawLewis(
  g: CanvasRenderingContext2D,
  t: Theme,
  x: number,
  y: number,
  symbol: string,
  valence: number,
  o: { size?: number; helium?: boolean; charge?: number; bracket?: boolean } = {},
): void {
  const rc = roleColors(t);
  const size = o.size ?? 30;
  subText(g, symbol, x, y + size * 0.04, { size, family: t.font, weight: 700, color: t.text });
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const w = Math.max(size * 0.7, g.measureText(symbol).width);
  g.restore();
  const dx = w / 2 + size * 0.36;
  const dy = size * 0.66;
  const gap = size * 0.16;
  const dot = Math.max(2.2, size * 0.085);
  const sides = lewisDots(valence, o.helium);
  const pos = [
    { x, y: y - dy, ox: gap, oy: 0 },
    { x: x + dx, y, ox: 0, oy: gap },
    { x, y: y + dy, ox: gap, oy: 0 },
    { x: x - dx, y, ox: 0, oy: gap },
  ];
  g.save();
  g.fillStyle = rc.electron;
  sides.forEach((k, s) => {
    const p = pos[s]!;
    const pts =
      k === 1
        ? [[p.x, p.y]]
        : k === 2
          ? [
              [p.x - p.ox, p.y - p.oy],
              [p.x + p.ox, p.y + p.oy],
            ]
          : [];
    for (const [px, py] of pts) {
      g.beginPath();
      g.arc(px!, py!, dot, 0, Math.PI * 2);
      g.fill();
    }
  });
  g.restore();
  if (o.bracket) {
    const bx = dx + size * 0.32;
    const by = dy + size * 0.32;
    g.save();
    g.strokeStyle = t.text;
    g.lineWidth = Math.max(1.4, size * 0.05);
    for (const sgn of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + sgn * (bx - 5), y - by);
      g.lineTo(x + sgn * bx, y - by);
      g.lineTo(x + sgn * bx, y + by);
      g.lineTo(x + sgn * (bx - 5), y + by);
      g.stroke();
    }
    g.restore();
    if (o.charge) subText(g, chargeSup(o.charge), x + bx + 4, y - by + size * 0.3, { size: size * 0.6, family: t.font, weight: 700, color: t.text, align: 'left' });
  }
}

/** Runder Knopf mit Zeichen (+ / −) oder kurzem Text; gibt die Box zurück. */
export function drawButton(g: CanvasRenderingContext2D, t: Theme, b: Box, label: string, color: string, enabled = true): Box {
  g.save();
  g.globalAlpha = enabled ? 1 : 0.4;
  g.fillStyle = withAlpha(color, t.dark ? 0.26 : 0.14);
  roundRect(g, b.x, b.y, b.w, b.h, Math.min(10, b.h / 2));
  g.fill();
  g.strokeStyle = withAlpha(color, 0.7);
  g.lineWidth = 1.4;
  g.stroke();
  const size = label.length > 2 ? Math.min(14, b.h * 0.4) : Math.min(20, b.h * 0.55);
  subText(g, label, b.x + b.w / 2, b.y + b.h / 2 + size * 0.04, { size, family: t.font, weight: label.length > 2 ? 700 : 800, color: t.text });
  g.restore();
  return b;
}

/** Verteilung als Kästchenreihe „K L M N“ mit Zahlen; volle Schalen grün umrandet. */
export function drawShellRow(g: CanvasRenderingContext2D, t: Theme, b: Box, shells: readonly number[], caps: readonly number[], hide = false): void {
  const rc = roleColors(t);
  const n = 4;
  const w = Math.min(64, (b.w - (n - 1) * 6) / n);
  const x0 = b.x + (b.w - (w * n + (n - 1) * 6)) / 2;
  for (let i = 0; i < n; i++) {
    const v = shells[i] ?? 0;
    const full = v > 0 && v === caps[i];
    const over = v > (caps[i] ?? 99);
    const x = x0 + i * (w + 6);
    g.save();
    g.fillStyle = withAlpha(over ? rc.warn : full ? rc.ok : t.text, t.dark ? 0.12 : 0.06);
    roundRect(g, x, b.y, w, b.h, 8);
    g.fill();
    g.strokeStyle = withAlpha(over ? rc.warn : full ? rc.ok : t.muted, over || full ? 0.85 : 0.35);
    g.lineWidth = over || full ? 1.8 : 1;
    g.stroke();
    g.restore();
    subText(g, SHELL_NAMES[i]!, x + w / 2, b.y + 14, { size: 11, family: t.font, weight: 700, color: t.muted });
    subText(g, hide ? '?' : String(v), x + w / 2, b.y + b.h - 9, { size: Math.min(20, b.h * 0.42), family: t.font, weight: 800, color: v ? t.text : t.muted });
  }
}
