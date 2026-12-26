/**
 * Zeichnen für „Molekülgeometrie“: 3D-Kugel-Stab-Modell mit Elektronenwolken,
 * Bindungswinkel als Bogen im Raum, Keilstrichformel aus der aktuellen Drehung und
 * Valenzstrichformel (flach).
 */
import { withAlpha } from '../../../sim-core';
import { atomColor, drawSphere, drawSphereShadow, labelColorOn, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { anglePair, atoms3, COV_RADIUS, domainDirections, rotate, scale, unit, type Species, type Vec } from './model';

/** Projizierter Punkt (px) mit Tiefe */
export interface P2 {
  x: number;
  y: number;
  z: number;
}

export interface View3 {
  cx: number;
  cy: number;
  /** px je Modelleinheit */
  u: number;
  yaw: number;
  pitch: number;
}

/** Leichte Perspektive: Nahes wird etwas größer */
export function project(v: Vec, o: View3): P2 {
  const r = rotate(v, o.yaw, o.pitch);
  const f = 1 / (1 - r[2] * 0.12);
  return { x: o.cx + r[0] * o.u * f, y: o.cy - r[1] * o.u * f, z: r[2] };
}

/** Kugelradius im Modell (Modelleinheiten) */
export function ballRadius(el: string): number {
  return el === 'H' ? 0.2 : 0.16 + ((COV_RADIUS[el] ?? 80) / 110) * 0.17;
}

export interface ModelOptions extends View3 {
  colors: AtomColors;
  theme: ChemTheme;
  /** freie Elektronenpaare als Wolken */
  lonePairs: boolean;
  /** Bindungswinkel als Bogen */
  angle: boolean;
  /** Beschriftung des Winkels */
  angleText?: string;
  /** Farbe der Elektronenwolken */
  cloud: string;
  /** Farbe des Winkelbogens */
  arc: string;
  font: string;
  /** Kugeln beschriften */
  labels?: boolean;
  /** Kalottenmodell: große, sich überlappende Kugeln ohne Stäbe */
  spacefill?: boolean;
  /** Kanten des Polyeders zwischen den Liganden (Tetraeder, Dreieck …) */
  polyhedron?: boolean;
  /** Farbe der Polyederkanten */
  edge?: string;
}

/** Kugelradius im Kalottenmodell (Modelleinheiten), etwa nach den Van-der-Waals-Radien */
export function spaceRadius(el: string): number {
  const VDW: Record<string, number> = { H: 120, Be: 153, B: 192, C: 170, N: 155, O: 152, F: 147, S: 180, Cl: 175 };
  return ((VDW[el] ?? 160) / 110) * 0.5;
}

/**
 * Kanten zwischen Liganden für das Polyeder: alle Paare, deren Abstand höchstens
 * 25 % über dem kleinsten Ligand-Ligand-Abstand liegt (Tetraeder: alle sechs Kanten).
 */
export function polyEdges(pos: Vec[]): [number, number][] {
  if (pos.length < 3) return [];
  const d = (i: number, j: number) => Math.hypot(pos[i]![0] - pos[j]![0], pos[i]![1] - pos[j]![1], pos[i]![2] - pos[j]![2]);
  let min = Infinity;
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) min = Math.min(min, d(i, j));
  const out: [number, number][] = [];
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) if (d(i, j) <= min * 1.25) out.push([i, j]);
  return out;
}

type Item = { z: number; draw: () => void };

/** Kugel-Stab-Modell eines Teilchens; gibt die projizierten Atompositionen zurück */
export function drawModel(g: CanvasRenderingContext2D, s: Species, o: ModelOptions): P2[] {
  const t = o.theme;
  const atoms = atoms3(s);
  const pts = atoms.map((a) => project(a.pos, o));
  const items: Item[] = [];
  const c = pts[0]!;
  // Bindungen (zwei Hälften in Atomfarben)
  atoms.forEach((a, i) => {
    if (i === 0 || o.spacefill) return;
    const p = pts[i]!;
    const order = s.ligands[a.ligand]!.order;
    const col0 = atomColor(o.colors, s.center);
    const col1 = atomColor(o.colors, a.el);
    const w = Math.max(2, o.u * 0.075);
    items.push({
      z: Math.min(c.z, p.z) - 0.01,
      draw: () => {
        const dx = p.x - c.x;
        const dy = p.y - c.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const gap = w * 1.25;
        const offs = order === 1 ? [0] : order === 2 ? [-gap / 2, gap / 2] : [-gap, 0, gap];
        g.save();
        g.lineCap = 'round';
        for (const off of offs) {
          const ox = nx * off;
          const oy = ny * off;
          const mx = (c.x + p.x) / 2 + ox;
          const my = (c.y + p.y) / 2 + oy;
          for (const [x0, y0, x1, y1, col] of [
            [c.x + ox, c.y + oy, mx, my, col0],
            [mx, my, p.x + ox, p.y + oy, col1],
          ] as [number, number, number, number, string][]) {
            g.strokeStyle = withAlpha('#000000', t.dark ? 0.5 : 0.35);
            g.lineWidth = (order === 1 ? w : w * 0.7) + 1.6;
            g.beginPath();
            g.moveTo(x0, y0);
            g.lineTo(x1, y1);
            g.stroke();
            g.strokeStyle = col;
            g.lineWidth = order === 1 ? w : w * 0.7;
            g.beginPath();
            g.moveTo(x0, y0);
            g.lineTo(x1, y1);
            g.stroke();
          }
        }
        g.restore();
      },
    });
  });
  // Atome
  atoms.forEach((a, i) => {
    const p = pts[i]!;
    const r = (o.spacefill ? spaceRadius(a.el) : ballRadius(a.el)) * o.u * (1 / (1 - p.z * 0.12));
    items.push({
      z: p.z,
      draw: () => {
        const col = atomColor(o.colors, a.el);
        if (i === 0) drawSphereShadow(g, p.x, p.y, r, t.dark);
        drawSphere(g, p.x, p.y, r, col, { dark: t.dark });
        // Beschriftung nur, wenn kein näheres Atom die Kugel verdeckt
        const covered = atoms.some(
          (_, j) =>
            j !== i &&
            pts[j]!.z > p.z &&
            Math.hypot(pts[j]!.x - p.x, pts[j]!.y - p.y) < (o.spacefill ? spaceRadius(atoms[j]!.el) * 0.75 : ballRadius(atoms[j]!.el)) * o.u + r * (o.spacefill ? 0.2 : 0.55),
        );
        if (o.labels !== false && r >= 8 && !covered) {
          const size = Math.max(11, Math.min(r * 0.85, 22));
          g.save();
          g.font = `700 ${size}px ${o.font}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillStyle = labelColorOn(col, t);
          g.fillText(a.el, p.x, p.y + size * 0.04);
          g.restore();
        }
      },
    });
  });
  // Elektronenwolken der freien Paare
  if (o.lonePairs && !o.spacefill) {
    for (const d of domainDirections(s)) {
      if (d.ligand >= 0) continue;
      const tip = project(scale(d.dir, 0.95), o);
      const mid = project(scale(d.dir, 0.55), o);
      items.push({ z: mid.z, draw: () => drawLobe(g, c, tip, mid, o) });
    }
  }
  // Polyeder zwischen den Liganden
  if (o.polyhedron && !o.spacefill) {
    const lig = atoms.map((a, i) => ({ a, i })).filter((x) => x.i > 0);
    for (const [i, j] of polyEdges(lig.map((x) => x.a.pos))) {
      const P = pts[lig[i]!.i]!;
      const Q = pts[lig[j]!.i]!;
      items.push({
        z: Math.min(P.z, Q.z) - 0.02,
        draw: () => {
          g.save();
          g.strokeStyle = o.edge ?? withAlpha(t.text, 0.5);
          g.lineWidth = 1.6;
          g.setLineDash([6, 4]);
          g.beginPath();
          g.moveTo(P.x, P.y);
          g.lineTo(Q.x, Q.y);
          g.stroke();
          g.restore();
        },
      });
    }
  }
  items.sort((a, b) => a.z - b.z);
  for (const it of items) it.draw();
  if (o.angle && !o.spacefill) drawAngleArc(g, s, o);
  return pts;
}

/** Elektronenwolke: Tropfen vom Zentralatom zur Spitze, Breite nach Blickrichtung */
function drawLobe(g: CanvasRenderingContext2D, c: P2, tip: P2, mid: P2, o: ModelOptions): void {
  const dx = tip.x - c.x;
  const dy = tip.y - c.y;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  const w = o.u * 0.3;
  const L = Math.max(len, w * 0.9);
  g.save();
  g.translate(c.x, c.y);
  g.rotate(ang);
  const grad = g.createRadialGradient(L * 0.55, 0, 1, L * 0.55, 0, Math.max(L, w) * 0.75);
  grad.addColorStop(0, withAlpha(o.cloud, 0.55));
  grad.addColorStop(1, withAlpha(o.cloud, 0.12));
  g.fillStyle = grad;
  g.strokeStyle = withAlpha(o.cloud, 0.8);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(L * 0.25, -w, L * 1.05, -w * 0.95, L * 1.05, 0);
  g.bezierCurveTo(L * 1.05, w * 0.95, L * 0.25, w, 0, 0);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  // zwei Elektronen
  const nx = -dy / (len || 1);
  const ny = dx / (len || 1);
  const r = Math.max(2.2, o.u * 0.035);
  g.save();
  g.fillStyle = o.cloud;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.arc(mid.x + nx * r * 1.8 * s, mid.y + ny * r * 1.8 * s, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Bogen des Bindungswinkels im Raum zwischen zwei gleichen Liganden */
export function drawAngleArc(g: CanvasRenderingContext2D, s: Species, o: ModelOptions): void {
  const pair = anglePair(s);
  if (!pair) return;
  const ds = domainDirections(s);
  const a = ds.find((d) => d.ligand === pair[0])!.dir;
  const b = ds.find((d) => d.ligand === pair[1])!.dir;
  const R = 0.42;
  const pts: P2[] = [];
  const cos = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(cos);
  // Bei 180° ist die Ebene beliebig: senkrecht zur Blickrichtung wählen
  let mid: Vec;
  if (om > Math.PI - 1e-3) {
    const perp = unit([-a[1], a[0], 0.0001]);
    mid = perp;
  } else mid = unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
  const N = 28;
  for (let k = 0; k <= N; k++) {
    const tt = k / N;
    let v: Vec;
    if (om > Math.PI - 1e-3) {
      // Halbkreis über `mid`
      const ang = tt * Math.PI;
      v = [a[0] * Math.cos(ang) + mid[0] * Math.sin(ang), a[1] * Math.cos(ang) + mid[1] * Math.sin(ang), a[2] * Math.cos(ang) + mid[2] * Math.sin(ang)];
    } else {
      const s1 = Math.sin((1 - tt) * om) / Math.sin(om);
      const s2 = Math.sin(tt * om) / Math.sin(om);
      v = [a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2];
    }
    pts.push(project(scale(v, R), o));
  }
  g.save();
  g.strokeStyle = o.arc;
  g.lineWidth = 2.2;
  g.setLineDash([]);
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.stroke();
  if (o.angleText) {
    const m = project(scale(mid, R + 0.32), o);
    g.font = `700 13px ${o.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const w = g.measureText(o.angleText).width + 8;
    g.fillStyle = withAlpha(o.theme.bg, 0.85);
    g.fillRect(m.x - w / 2, m.y - 9, w, 18);
    g.fillStyle = o.arc;
    g.fillText(o.angleText, m.x, m.y);
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Keilstrichformel                                                    */
/* ------------------------------------------------------------------ */

export type BondStyle = 'plane' | 'wedge' | 'hash';

/** Art der Bindung in der Keilstrichformel aus der Tiefe des Liganden */
export function bondStyle(zRel: number): BondStyle {
  return zRel > 0.28 ? 'wedge' : zRel < -0.28 ? 'hash' : 'plane';
}

/** Keilstrichformel aus der aktuellen Drehung; Symbole statt Kugeln */
export function drawWedgeFormula(
  g: CanvasRenderingContext2D,
  s: Species,
  o: { cx: number; cy: number; u: number; yaw: number; pitch: number; theme: ChemTheme; colors: AtomColors; font: string; lonePairs: boolean; colored: boolean },
): BondStyle[] {
  const t = o.theme;
  const atoms = atoms3(s);
  const styles: BondStyle[] = [];
  const P = atoms.map((a) => {
    const r = rotate(a.pos, o.yaw, o.pitch);
    const len = Math.hypot(...a.pos) || 1;
    return { x: o.cx + r[0] * o.u, y: o.cy - r[1] * o.u, zr: r[2] / len };
  });
  const c = P[0]!;
  const fs = Math.max(13, o.u * 0.3);
  const clear = fs * 0.62;
  g.save();
  atoms.forEach((a, i) => {
    if (i === 0) return;
    const p = P[i]!;
    const order = s.ligands[a.ligand]!.order;
    const st = order === 1 ? bondStyle(p.zr) : 'plane';
    styles.push(st);
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const x0 = c.x + ux * clear;
    const y0 = c.y + uy * clear;
    const x1 = p.x - ux * clear;
    const y1 = p.y - uy * clear;
    const nx = -uy;
    const ny = ux;
    g.strokeStyle = t.text;
    g.fillStyle = t.text;
    g.lineWidth = 2;
    if (st === 'wedge') {
      const w = fs * 0.28;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1 + nx * w, y1 + ny * w);
      g.lineTo(x1 - nx * w, y1 - ny * w);
      g.closePath();
      g.fill();
    } else if (st === 'hash') {
      const w = fs * 0.28;
      const n = 7;
      g.lineWidth = 1.6;
      for (let k = 1; k <= n; k++) {
        const tt = k / n;
        const x = x0 + (x1 - x0) * tt;
        const y = y0 + (y1 - y0) * tt;
        g.beginPath();
        g.moveTo(x + nx * w * tt, y + ny * w * tt);
        g.lineTo(x - nx * w * tt, y - ny * w * tt);
        g.stroke();
      }
    } else {
      const gap = 4;
      const offs = order === 1 ? [0] : order === 2 ? [-gap / 2, gap / 2] : [-gap, 0, gap];
      for (const off of offs) {
        g.beginPath();
        g.moveTo(x0 + nx * off, y0 + ny * off);
        g.lineTo(x1 + nx * off, y1 + ny * off);
        g.stroke();
      }
    }
  });
  // freie Paare am Zentralatom als Striche
  if (o.lonePairs) {
    for (const d of domainDirections(s)) {
      if (d.ligand >= 0) continue;
      const r = rotate(d.dir, o.yaw, o.pitch);
      const L2 = Math.hypot(r[0], r[1]);
      if (L2 < 0.25) continue;
      const ux = r[0] / L2;
      const uy = -r[1] / L2;
      const mx = c.x + ux * fs * 0.85;
      const my = c.y + uy * fs * 0.85;
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(mx - uy * fs * 0.32, my + ux * fs * 0.32);
      g.lineTo(mx + uy * fs * 0.32, my - ux * fs * 0.32);
      g.stroke();
    }
  }
  // Symbole
  g.font = `700 ${fs}px ${o.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  atoms.forEach((a, i) => {
    const p = P[i]!;
    g.fillStyle = o.colored ? atomColor(o.colors, a.el) : t.text;
    if (o.colored && (a.el === 'H' || a.el === 'C')) g.fillStyle = t.text;
    g.fillText(a.el, p.x, p.y);
  });
  g.restore();
  return styles;
}

/* ------------------------------------------------------------------ */
/* Valenzstrichformel (flach)                                          */
/* ------------------------------------------------------------------ */

/** Winkel (Grad, 0 = rechts, 90 = unten) der Bereiche in der flachen Schreibweise */
export function lewisSlots(n: number): number[] {
  if (n <= 1) return [180];
  if (n === 2) return [180, 0];
  if (n === 3) return [180, 0, 90];
  return [180, 0, 90, 270];
}

/** Valenzstrichformel mit freien Paaren als Striche; gibt die Breite zurück */
export function drawLewis(g: CanvasRenderingContext2D, s: Species, o: { cx: number; cy: number; bond: number; theme: ChemTheme; font: string; lpColor?: string; centerLpColor?: string }): void {
  const t = o.theme;
  const n = s.ligands.length + s.lp;
  const slots = lewisSlots(n);
  const fs = Math.max(14, o.bond * 0.36);
  const clear = fs * 0.62;
  const rad = (d: number) => (d * Math.PI) / 180;
  const bar = (x: number, y: number, dirDeg: number, color: string) => {
    const ux = Math.cos(rad(dirDeg));
    const uy = Math.sin(rad(dirDeg));
    const mx = x + ux * fs * 0.78;
    const my = y + uy * fs * 0.78;
    g.strokeStyle = color;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(mx - uy * fs * 0.3, my + ux * fs * 0.3);
    g.lineTo(mx + uy * fs * 0.3, my - ux * fs * 0.3);
    g.stroke();
  };
  g.save();
  g.font = `700 ${fs}px ${o.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = t.text;
  g.fillText(s.center, o.cx, o.cy);
  s.ligands.forEach((l, i) => {
    const a = slots[i]!;
    const ux = Math.cos(rad(a));
    const uy = Math.sin(rad(a));
    const x = o.cx + ux * o.bond;
    const y = o.cy + uy * o.bond;
    const nx = -uy;
    const ny = ux;
    const gap = 5;
    const offs = l.order === 1 ? [0] : l.order === 2 ? [-gap / 2, gap / 2] : [-gap, 0, gap];
    g.strokeStyle = t.text;
    g.lineWidth = 2.2;
    for (const off of offs) {
      g.beginPath();
      g.moveTo(o.cx + ux * clear + nx * off, o.cy + uy * clear + ny * off);
      g.lineTo(x - ux * clear + nx * off, y - uy * clear + ny * off);
      g.stroke();
    }
    g.fillStyle = t.text;
    g.fillText(l.el, x, y);
    // freie Paare am Liganden: weg vom Zentralatom
    const dirs = l.lp === 3 ? [a - 90, a, a + 90] : l.lp === 2 ? [a - 60, a + 60] : l.lp === 1 ? [a] : [];
    for (const d of dirs) bar(x, y, d, o.lpColor ?? t.text);
  });
  for (let k = 0; k < s.lp; k++) bar(o.cx, o.cy, slots[s.ligands.length + k]!, o.centerLpColor ?? t.text);
  // Ladung
  if (s.charge) {
    const span = o.bond + fs * 0.9;
    g.strokeStyle = t.text;
    g.lineWidth = 2;
    for (const sgn of [-1, 1]) {
      const x = o.cx + sgn * span;
      g.beginPath();
      g.moveTo(x - sgn * 6, o.cy - span);
      g.lineTo(x, o.cy - span);
      g.lineTo(x, o.cy + span);
      g.lineTo(x - sgn * 6, o.cy + span);
      g.stroke();
    }
    g.font = `700 ${fs * 0.8}px ${o.font}`;
    g.fillStyle = t.text;
    g.fillText(s.charge > 0 ? '+' : '−', o.cx + span + 10, o.cy - span + 4);
  }
  g.restore();
}

/** Punkt auf der Kugel (Abstoßung) als Kugel oder Wolke */
export function drawDomainPoint(g: CanvasRenderingContext2D, c: P2, p: P2, lone: boolean, o: ModelOptions, bondColor: string, hole = 0): void {
  g.save();
  if (hole > 0) {
    // Bindung und Wolke enden am Zentralatom, damit sein Buchstabe frei bleibt
    g.beginPath();
    g.rect(-1e4, -1e4, 2e4, 2e4);
    g.arc(c.x, c.y, hole, 0, Math.PI * 2);
    g.clip('evenodd');
  }
  if (lone) {
    drawLobe(g, c, p, { x: (c.x + p.x) / 2, y: (c.y + p.y) / 2, z: p.z }, o);
    g.restore();
    return;
  }
  g.strokeStyle = withAlpha(o.theme.text, 0.5);
  g.lineWidth = Math.max(2, o.u * 0.05);
  g.beginPath();
  g.moveTo(c.x, c.y);
  g.lineTo(p.x, p.y);
  g.stroke();
  g.restore();
  drawSphere(g, p.x, p.y, o.u * 0.14 * (1 / (1 - p.z * 0.12)), bondColor, { dark: o.theme.dark });
}
