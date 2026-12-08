/**
 * Zeichnen für „Zwischenmolekulare Kräfte“: Moleküle in 2D (Kugeln mit Bindungen),
 * Elektronenwolke mit kurzzeitiger Verschiebung, Teilladungen, Linien für
 * Wasserstoffbrücken und Dipol-Anziehung, Stärke-Balken (logarithmisch), Kraft-
 * Kennzeichen und das Gefäß für Verdunsten und Sieden.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { atomColor, drawSphere, labelColorOn, mixColor, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { atomAt, type Force, type Layout, type Placed } from './model';

export interface MolOptions {
  colors: AtomColors;
  theme: ChemTheme;
  font: string;
  /** px je Einheit (100 pm) */
  u: number;
  /** Elektronenwolke zeigen; `shift` verschiebt sie (Einheiten) */
  cloud?: { color: string; shift: number; alpha?: number };
  /** Teilladungen; `flicker` = kurzzeitig (blasser) */
  partials?: { plus: string; minus: string; flicker?: number };
  labels?: boolean;
  alpha?: number;
}

/** Kugelradius (px) eines Atoms */
export function ballR(el: string, u: number, radiusPm: number): number {
  return Math.max(4, u * (0.22 + radiusPm / 420) * (el === 'H' ? 0.8 : 1));
}

/** Molekül zeichnen; gibt die Atompositionen (px) zurück */
export function drawMolecule(g: CanvasRenderingContext2D, l: Layout, p: Placed, ox: number, oy: number, o: MolOptions, radius: (el: string) => number): { x: number; y: number }[] {
  const t = o.theme;
  const P = l.atoms.map((_, i) => {
    const q = atomAt(l, i, p);
    return { x: ox + q.x * o.u, y: oy + q.y * o.u };
  });
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  // Wolke: um jedes Atom ein weicher Fleck, gemeinsam verschoben
  if (o.cloud) {
    const dir = { x: Math.cos(p.a), y: Math.sin(p.a) };
    for (let i = 0; i < P.length; i++) {
      const a = l.atoms[i]!;
      const r = ballR(a.el, o.u, radius(a.el)) * 2.1 + o.u * 0.25;
      const cx = P[i]!.x + dir.x * o.cloud.shift * o.u;
      const cy = P[i]!.y + dir.y * o.cloud.shift * o.u;
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, withAlpha(o.cloud.color, o.cloud.alpha ?? 0.28));
      grad.addColorStop(1, withAlpha(o.cloud.color, 0));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Bindungen
  for (const [i, j, n] of l.bonds) {
    const A = P[i]!;
    const B = P[j]!;
    const ang = Math.atan2(B.y - A.y, B.x - A.x) + Math.PI / 2;
    g.strokeStyle = withAlpha(t.text, 0.38);
    g.lineWidth = Math.max(2, o.u * (n > 1 ? 0.09 : 0.14));
    g.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      const off = n > 1 ? (k - (n - 1) / 2) * o.u * 0.16 : 0;
      g.beginPath();
      g.moveTo(A.x + Math.cos(ang) * off, A.y + Math.sin(ang) * off);
      g.lineTo(B.x + Math.cos(ang) * off, B.y + Math.sin(ang) * off);
      g.stroke();
    }
  }
  // Atome
  l.atoms.forEach((a, i) => {
    const r = ballR(a.el, o.u, radius(a.el));
    const col = atomColor(o.colors, a.el);
    drawSphere(g, P[i]!.x, P[i]!.y, r, col, { dark: t.dark });
    if (o.labels !== false && r >= 9) {
      g.fillStyle = labelColorOn(col, t);
      g.font = `700 ${Math.max(11, Math.min(16, r * 0.85))}px ${o.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(a.el, P[i]!.x, P[i]!.y + 1);
    }
  });
  // Teilladungen
  if (o.partials && l.minus >= 0) {
    const f = o.partials.flicker ?? 1;
    g.globalAlpha *= Math.max(0, Math.min(1, f));
    g.font = `800 ${Math.max(11, o.u * 0.34)}px ${o.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const m = P[l.minus]!;
    const rm = ballR(l.atoms[l.minus]!.el, o.u, radius(l.atoms[l.minus]!.el));
    g.fillStyle = o.partials.minus;
    g.fillText('δ−', m.x, m.y - rm - 9);
    for (const i of l.plus) {
      const q = P[i]!;
      const rp = ballR(l.atoms[i]!.el, o.u, radius(l.atoms[i]!.el));
      g.fillStyle = o.partials.plus;
      g.fillText('δ+', q.x, q.y + rp + 10);
    }
  }
  g.restore();
  return P;
}

/** Kurzzeitige Teilladungen an den Enden eines unpolaren Moleküls */
export function drawTempPartials(g: CanvasRenderingContext2D, P: { x: number; y: number }[], a: number, shift: number, o: { plus: string; minus: string; font: string; size: number }): void {
  if (Math.abs(shift) < 0.08 || P.length === 0) return;
  const dir = { x: Math.cos(a), y: Math.sin(a) };
  // Enden entlang der Molekülachse
  let lo = P[0]!;
  let hi = P[0]!;
  for (const q of P) {
    const d = q.x * dir.x + q.y * dir.y;
    if (d < lo.x * dir.x + lo.y * dir.y) lo = q;
    if (d > hi.x * dir.x + hi.y * dir.y) hi = q;
  }
  const neg = shift > 0 ? hi : lo;
  const pos = shift > 0 ? lo : hi;
  // einzelnes Atom: weiter auseinander, damit sich δ+ und δ− nicht berühren
  const off = o.size * (P.length === 1 ? 2.2 : 1.4);
  g.save();
  g.globalAlpha *= Math.min(1, Math.abs(shift) * 3);
  g.font = `800 ${o.size}px ${o.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = o.minus;
  g.fillText('δ−', neg.x + dir.x * off, neg.y + dir.y * off - o.size);
  g.fillStyle = o.plus;
  g.fillText('δ+', pos.x - dir.x * off, pos.y - dir.y * off - o.size);
  g.restore();
}

/** Gepunktete Linie (Wasserstoffbrücke) */
export function drawHBond(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, w = 3): void {
  const d = Math.hypot(x2 - x1, y2 - y1);
  if (d < 1) return;
  const n = Math.max(3, Math.floor(d / 7));
  g.save();
  g.fillStyle = color;
  for (let k = 1; k < n; k++) {
    const t = k / n;
    g.beginPath();
    g.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, w / 2 + 0.6, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Gestrichelte Linie (Dipol-Anziehung, kurzzeitige Anziehung) */
export function drawAttraction(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, w = 2): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = w;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.restore();
}

/** Rundes Kennzeichen für eine Kraft (V, D, H) */
export function drawForceChip(g: CanvasRenderingContext2D, x: number, y: number, letter: string, color: string, font: string, on = true): void {
  g.save();
  g.fillStyle = on ? color : withAlpha(color, 0.15);
  g.beginPath();
  g.arc(x, y, 10, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = on ? '#ffffff' : withAlpha(color, 0.6);
  g.font = `800 12px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(letter, x, y + 1);
  g.restore();
}

/** Logarithmische Lage eines Werts (0,3 … 1000 kJ/mol) */
export function logFrac(v: number, lo = 0.3, hi = 1000): number {
  return Math.max(0, Math.min(1, Math.log(v / lo) / Math.log(hi / lo)));
}

/** Balken für Stärke-Bereiche auf logarithmischer Skala */
export function drawStrengthBars(
  g: CanvasRenderingContext2D,
  r: { x: number; y: number; w: number; h: number },
  rows: { name: string; range: [number, number]; color: string; active: boolean }[],
  o: { theme: ChemTheme; font: string; fmt: (v: number) => string; unit: string },
): void {
  const t = o.theme;
  const labelW = Math.min(150, r.w * 0.42);
  const x0 = r.x + labelW;
  const w = r.w - labelW - 6;
  const rowH = (r.h - 20) / rows.length;
  g.save();
  rows.forEach((row, i) => {
    const y = r.y + i * rowH;
    g.fillStyle = row.active ? t.text : t.muted;
    g.font = `${row.active ? 700 : 500} 12px ${o.font}`;
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.fillText(row.name, x0 - 8, y + rowH / 2);
    const a = x0 + logFrac(row.range[0]) * w;
    const b = x0 + logFrac(row.range[1]) * w;
    g.fillStyle = withAlpha(row.color, row.active ? 0.85 : 0.35);
    roundRect(g, a, y + rowH * 0.22, Math.max(4, b - a), rowH * 0.56, 5);
    g.fill();
  });
  // Achse
  const ay = r.y + rows.length * rowH + 2;
  g.strokeStyle = t.axis;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x0, ay);
  g.lineTo(x0 + w, ay);
  g.stroke();
  g.fillStyle = t.muted;
  g.font = `500 11px ${o.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'top';
  for (const v of [1, 10, 100, 1000]) {
    const x = x0 + logFrac(v) * w;
    g.beginPath();
    g.moveTo(x, ay - 3);
    g.lineTo(x, ay + 3);
    g.stroke();
    g.fillText(o.fmt(v), x, ay + 5);
  }
  g.textAlign = 'right';
  g.fillText(o.unit, x0 + w, ay + 5 + 12);
  g.restore();
}

/** Becherglas für die Verdampfen-Ansicht (Innenmaße), mit Heizplatte */
export function drawPot(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: ChemTheme, heat: number): void {
  g.save();
  // Heizplatte
  const hpH = Math.max(10, h * 0.08);
  const glow = Math.max(0, Math.min(1, heat));
  g.fillStyle = mixColor(t.text, t.bg, 0.7);
  roundRect(g, x - 10, y + h + 4, w + 20, hpH, 4);
  g.fill();
  g.fillStyle = withAlpha(t.series[1]!, 0.15 + 0.6 * glow);
  roundRect(g, x - 4, y + h + 4, w + 8, 4, 2);
  g.fill();
  // Glas
  g.strokeStyle = withAlpha(t.text, 0.45);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + h - 8);
  g.quadraticCurveTo(x, y + h, x + 8, y + h);
  g.lineTo(x + w - 8, y + h);
  g.quadraticCurveTo(x + w, y + h, x + w, y + h - 8);
  g.lineTo(x + w, y);
  g.stroke();
  g.restore();
}

/** Kurze Bezeichnung der Kraft als Buchstabe in der passenden Farbe */
export const forceColorIndex: Readonly<Record<Force, number>> = { vdw: 5, dipole: 3, hbond: 2 };
