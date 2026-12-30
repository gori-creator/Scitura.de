/** Moleküle als plastische Formen: Zucker, Tryptophan, Repressor, Polymerase, CAP, Ribosom, Enzyme, Permease, mRNA. */
import { roundRect, textOn, withAlpha } from '../../../sim-core';
import { bioColors, label, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';

export function palette(v: PanelView) {
  const s = v.th.series as string[];
  const bio = bioColors(v.th);
  return {
    lacI: s[1]!,
    promoter: s[2]!,
    operator: mixColor(s[3]!, '#c98a00', 0.3),
    lacZ: s[0]!,
    lacY: s[5]!,
    lacA: s[4]!,
    repressor: s[1]!,
    polymerase: mixColor(s[0]!, v.th.dark ? '#9aa6ba' : '#6b7689', 0.62),
    cap: mixColor(s[3]!, '#8a5120', 0.5),
    camp: v.th.dark ? '#ffd83d' : '#e3b100',
    mrna: mixColor(s[4]!, s[1]!, 0.5),
    ribosome: mixColor(bio.golgi, v.th.dark ? '#3a4560' : '#efe3cd', 0.5),
    glucose: v.th.dark ? '#f0b43c' : '#d99400',
    galactose: mixColor(s[1]!, s[4]!, 0.35),
    trp: s[4]!,
    lactose: mixColor(s[3]!, '#ffd21f', 0.35),
    wall: bio.wall,
    membrane: bio.membrane,
    cytoplasm: bio.cytoplasm,
    dna: v.th.dark ? '#7d8aa3' : '#8a94a8',
  };
}

/** weicher Verlauf mit Glanzlicht */
export function glossy(v: PanelView, color: string, x: number, y: number, r: number): CanvasGradient {
  const g = v.g.createRadialGradient(x - r * 0.4, y - r * 0.55, r * 0.05, x, y, r * 1.2);
  g.addColorStop(0, mixColor(color, '#ffffff', v.th.dark ? 0.35 : 0.55));
  g.addColorStop(0.6, color);
  g.addColorStop(1, mixColor(color, '#000000', 0.32));
  return g;
}

/** Füllt den aktuellen Pfad plastisch mit Schatten und feinem Rand */
export function solid(v: PanelView, color: string, x: number, y: number, r: number, shadow = true): void {
  const g = v.g;
  g.save();
  if (shadow) {
    g.shadowColor = 'rgba(0,0,0,0.28)';
    g.shadowBlur = Math.min(10, r * 0.4);
    g.shadowOffsetY = Math.min(4, r * 0.15);
  }
  g.fillStyle = glossy(v, color, x, y, r);
  g.fill();
  g.restore();
  g.strokeStyle = mixColor(color, '#000000', 0.45);
  g.lineWidth = 1;
  g.stroke();
}

/** Sechsring (Zucker) um (x, y) */
export function ring(v: PanelView, x: number, y: number, r: number, color: string, rot = 0): void {
  const g = v.g;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = rot + (k / 6) * Math.PI * 2;
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
  solid(v, color, x, y, r, false);
  // Sauerstoffatom im Ring
  g.beginPath();
  g.arc(x + Math.cos(rot - Math.PI / 3) * r * 0.62, y + Math.sin(rot - Math.PI / 3) * r * 0.62, r * 0.17, 0, Math.PI * 2);
  g.fillStyle = withAlpha('#ffffff', 0.85);
  g.fill();
}

/** Zwei verbundene Sechsringe; bei Allolactose sitzt die Verbindung anders (schräg) */
export function disaccharide(v: PanelView, x: number, y: number, r: number, allo: boolean, rot = 0): void {
  const p = palette(v);
  const g = v.g;
  const dx = Math.cos(rot) * r * 1.05;
  const dy = Math.sin(rot) * r * 1.05;
  const lift = allo ? r * 0.55 : 0;
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.lineWidth = Math.max(1.5, r * 0.22);
  g.beginPath();
  g.moveTo(x - dx, y - dy - lift / 2);
  g.lineTo(x + dx, y + dy + lift / 2);
  g.stroke();
  ring(v, x - dx, y - dy - lift / 2, r, p.galactose, rot);
  ring(v, x + dx, y + dy + lift / 2, r, p.glucose, rot);
}

/** Tryptophan: Sechsring und Fünfring verschmolzen (Indol) mit kurzer Seitenkette */
export function tryptophan(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const c = palette(v).trp;
  g.strokeStyle = mixColor(c, '#000000', 0.3);
  g.lineWidth = Math.max(1.5, r * 0.25);
  g.beginPath();
  g.moveTo(x + r * 0.7, y - r * 0.5);
  g.lineTo(x + r * 1.15, y - r * 1.05);
  g.stroke();
  ring(v, x - r * 0.45, y, r * 0.8, c);
  g.beginPath();
  const bx = x + r * 0.6;
  for (let k = 0; k < 5; k++) {
    const a = Math.PI + (k / 5) * Math.PI * 2;
    g.lineTo(bx + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7);
  }
  g.closePath();
  solid(v, mixColor(c, '#ffffff', 0.18), bx, y, r * 0.7, false);
  g.beginPath();
  g.arc(x + r * 1.2, y - r * 1.1, r * 0.3, 0, Math.PI * 2);
  solid(v, '#4f8fe0', x + r * 1.2, y - r * 1.1, r * 0.3, false);
}

export interface RepressorOptions {
  /** Breite beider Untereinheiten zusammen */
  w: number;
  kind: 'lac' | 'trp';
  /** 1 = Füße passen auf den Operator */
  active: number;
  /** 0 … 1: kleines Molekül in den Taschen */
  ligand: number;
  /** Taschen verschlossen (lacIˢ) */
  plugged?: boolean;
  /** unwirksam (lacI⁻) */
  broken?: boolean;
  alpha?: number;
}

export const repressorHeight = (w: number): number => w * 0.62;

/**
 * Repressor als Paar: unten zwei Füße (passen in die Kerben des Operators), oben je eine Tasche
 * für Allolactose bzw. Tryptophan. Beim Binden kippen die Hälften (Formänderung).
 * (x, y) ist die Mitte zwischen den Fußspitzen.
 */
export function repressor(v: PanelView, x: number, y: number, o: RepressorOptions): void {
  const g = v.g;
  const W = o.w;
  const H = repressorHeight(W);
  const cy = y - H * 0.55;
  const base = o.broken ? mixColor(palette(v).repressor, v.th.dark ? '#596273' : '#b4bac6', 0.72) : mixColor(palette(v).repressor, v.th.dark ? '#000000' : '#ffffff', (1 - o.active) * 0.2);
  const tilt = (1 - o.active) * 0.34;
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  for (const side of [-1, 1]) {
    g.save();
    g.translate(x, cy - H * 0.2);
    g.rotate(-side * tilt);
    g.translate(side * (1 - o.active) * W * 0.02, H * 0.2);
    g.scale(side, 1);
    g.beginPath();
    g.moveTo(0.5, -H * 0.42);
    g.quadraticCurveTo(W * 0.04, -H * 0.56, W * 0.1, -H * 0.5);
    // Tasche
    g.lineTo(W * 0.13, -H * 0.2);
    g.quadraticCurveTo(W * 0.21, -H * 0.1, W * 0.29, -H * 0.2);
    g.lineTo(W * 0.32, -H * 0.5);
    g.bezierCurveTo(W * 0.52, -H * 0.56, W * 0.56, H * 0.14, W * 0.42, H * 0.34);
    // Fuß
    g.lineTo(W * 0.3, H * 0.4);
    g.lineTo(W * 0.27, H * 0.55);
    g.lineTo(W * 0.17, H * 0.55);
    g.lineTo(W * 0.14, H * 0.38);
    g.quadraticCurveTo(W * 0.04, H * 0.44, 0.5, H * 0.3);
    g.closePath();
    solid(v, base, W * 0.22, -H * 0.1, W * 0.42);
    if (o.broken) {
      g.strokeStyle = withAlpha(v.th.text, 0.75);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(W * 0.4, -H * 0.3);
      g.lineTo(W * 0.24, -H * 0.02);
      g.lineTo(W * 0.34, H * 0.06);
      g.lineTo(W * 0.2, H * 0.34);
      g.stroke();
    }
    const px = W * 0.21;
    if (o.plugged) {
      roundRect(g, px - W * 0.1, -H * 0.42, W * 0.2, H * 0.28, 4);
      solid(v, v.th.dark ? '#9aa4b5' : '#596274', px, -H * 0.28, W * 0.12, false);
    } else if (o.ligand > 0.01) {
      // das Molekül gleitet von oben in die Tasche
      const fly = 1 - o.ligand;
      g.globalAlpha *= Math.min(1, o.ligand * 1.5);
      const lx = px + fly * W * 0.3;
      const ly = -H * 0.33 - fly * H * 1.1;
      if (o.kind === 'lac') disaccharide(v, lx, ly, W * 0.062, true);
      else tryptophan(v, lx, ly, W * 0.085);
    }
    g.restore();
  }
  g.restore();
}

/** RNA-Polymerase: große Zange, die von oben auf der DNA sitzt; (x, y) Unterkante Mitte */
export function polymerase(v: PanelView, x: number, y: number, w: number, alpha = 1): void {
  const g = v.g;
  const h = w * 0.74;
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  g.moveTo(x - w * 0.42, y);
  g.bezierCurveTo(x - w * 0.62, y - h * 0.34, x - w * 0.46, y - h * 0.94, x - w * 0.08, y - h * 0.9);
  g.bezierCurveTo(x + w * 0.04, y - h * 1.1, x + w * 0.5, y - h * 1.02, x + w * 0.48, y - h * 0.6);
  g.bezierCurveTo(x + w * 0.62, y - h * 0.34, x + w * 0.52, y - h * 0.04, x + w * 0.4, y);
  g.lineTo(x + w * 0.22, y);
  g.bezierCurveTo(x + w * 0.18, y - h * 0.36, x - w * 0.18, y - h * 0.36, x - w * 0.22, y);
  g.closePath();
  solid(v, palette(v).polymerase, x, y - h * 0.55, w * 0.6);
  g.strokeStyle = withAlpha('#ffffff', 0.35);
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x - w * 0.04, y - h * 0.5, w * 0.24, Math.PI * 1.05, Math.PI * 1.55);
  g.stroke();
  g.restore();
}

/** CAP (Paar) auf der DNA; mit cAMP sitzt je ein kleines Molekül in den Mulden */
export function cap(v: PanelView, x: number, y: number, w: number, camp: boolean, alpha = 1): void {
  const g = v.g;
  const p = palette(v);
  g.save();
  g.globalAlpha *= alpha;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(x, y - w * 0.12);
    g.bezierCurveTo(x + s * w * 0.14, y + w * 0.04, x + s * w * 0.52, y - w * 0.02, x + s * w * 0.5, y - w * 0.36);
    g.bezierCurveTo(x + s * w * 0.48, y - w * 0.66, x + s * w * 0.3, y - w * 0.66, x + s * w * 0.24, y - w * 0.5);
    g.quadraticCurveTo(x + s * w * 0.12, y - w * 0.4, x + s * w * 0.14, y - w * 0.66);
    g.quadraticCurveTo(x, y - w * 0.74, x, y - w * 0.56);
    g.closePath();
    solid(v, camp ? p.cap : mixColor(p.cap, v.th.bg, 0.35), x + s * w * 0.25, y - w * 0.35, w * 0.38);
    if (camp) cyclicAmp(v, x + s * w * 0.19, y - w * 0.55, w * 0.12);
  }
  g.restore();
}

export function cyclicAmp(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  g.beginPath();
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k / 5) * Math.PI * 2;
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
  solid(v, palette(v).camp, x, y, r, false);
}

/** Ribosom aus großer und kleiner Untereinheit, die mRNA läuft dazwischen durch (bei y) */
export function ribosome(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const c = palette(v).ribosome;
  g.beginPath();
  g.ellipse(x, y - r * 0.55, r, r * 0.78, 0, 0, Math.PI * 2);
  solid(v, c, x, y - r * 0.55, r);
  g.beginPath();
  g.ellipse(x + r * 0.08, y + r * 0.42, r * 0.82, r * 0.42, 0, 0, Math.PI * 2);
  solid(v, mixColor(c, '#000000', 0.12), x, y + r * 0.42, r * 0.8, false);
}

export type EnzymeShape = 'bgal' | 'trans' | 'trp';

/** Drei Enzyme mit eigener Form: β-Galactosidase vierteilig, Transacetylase dreiteilig, Trp-Enzym zweiteilig */
export function enzyme(v: PanelView, x: number, y: number, r: number, shape: EnzymeShape, o: { broken?: boolean; alpha?: number } = {}): void {
  const g = v.g;
  const p = palette(v);
  let c = shape === 'bgal' ? p.lacZ : shape === 'trans' ? p.lacA : p.promoter;
  if (o.broken) c = mixColor(c, v.th.dark ? '#596273' : '#b4bac6', 0.8);
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  const n = shape === 'bgal' ? 4 : shape === 'trans' ? 3 : 2;
  const rot = shape === 'bgal' ? Math.PI / 4 : shape === 'trans' ? -Math.PI / 2 : 0;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    const cx = x + Math.cos(a) * r * 0.45;
    const cy = y + Math.sin(a) * r * 0.45;
    g.beginPath();
    g.ellipse(cx, cy, r * 0.62, r * (shape === 'trp' ? 0.72 : 0.5), a, 0, Math.PI * 2);
    solid(v, i % 2 && !o.broken ? mixColor(c, '#ffffff', 0.14) : c, cx, cy, r * 0.62, i === 0);
  }
  // aktives Zentrum als dunkle Mulde
  g.beginPath();
  g.arc(x, y, r * 0.2, 0, Math.PI * 2);
  g.fillStyle = withAlpha('#000000', 0.35);
  g.fill();
  if (o.broken) {
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = Math.max(2.5, r * 0.18);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - r * 0.45, y - r * 0.45);
    g.lineTo(x + r * 0.45, y + r * 0.45);
    g.moveTo(x + r * 0.45, y - r * 0.45);
    g.lineTo(x - r * 0.45, y + r * 0.45);
    g.stroke();
  }
  g.restore();
}

/** Permease: Fass aus zwei Hälften quer durch die Membran, Mitte bei (x, y) */
export function permease(v: PanelView, x: number, y: number, w: number, alpha = 1): void {
  const g = v.g;
  const c = palette(v).lacY;
  g.save();
  g.globalAlpha *= alpha;
  for (const s of [-1, 1]) {
    g.beginPath();
    const x0 = x + s * w * 0.1;
    g.moveTo(x0, y - w * 0.62);
    g.bezierCurveTo(x0 + s * w * 0.55, y - w * 0.8, x0 + s * w * 0.4, y + w * 0.8, x0, y + w * 0.62);
    g.quadraticCurveTo(x0 + s * w * 0.18, y, x0, y - w * 0.62);
    g.closePath();
    solid(v, c, x + s * w * 0.3, y, w * 0.6);
  }
  g.restore();
}

/** mRNA als gewelltes Band durch Stützpunkte; gibt Punkte entlang des Bandes zurück */
export function mrnaStrand(v: PanelView, from: { x: number; y: number }, to: { x: number; y: number }, width: number, alpha = 1): (t: number) => { x: number; y: number } {
  const g = v.g;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const waves = Math.max(1, len / 34);
  const at = (t: number) => {
    const off = Math.sin(t * waves * Math.PI * 2 + (v.still ? 0 : v.time * 1.6)) * 5 * Math.min(1, t * 4);
    return { x: from.x + dx * t - (dy / len) * off, y: from.y + dy * t + (dx / len) * off };
  };
  const c = palette(v).mrna;
  g.save();
  g.globalAlpha *= alpha;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const steps = Math.max(8, Math.round(len / 3));
  for (const [lw, col] of [
    [width + 2, mixColor(c, '#000000', 0.4)],
    [width, c],
  ] as const) {
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const q = at(i / steps);
      g.lineTo(q.x, q.y);
    }
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.stroke();
  }
  // Basen als kurze Zähne
  g.strokeStyle = c;
  g.lineWidth = 1.6;
  for (let i = 1; i < len / 7; i++) {
    const t = (i * 7) / len;
    const q = at(t);
    g.beginPath();
    g.moveTo(q.x, q.y);
    g.lineTo(q.x + (dy / len) * (width + 3), q.y - (dx / len) * (width + 3));
    g.stroke();
  }
  g.restore();
  return at;
}

/** Rote Marke „Defekt“: Stern mit Kreuz */
export function burst(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const c = v.th.series[1]!;
  g.beginPath();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const rr = i % 2 ? r * 0.72 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fillStyle = c;
  g.fill();
  label(v, '✕', x, y + 0.5, { size: r * 1.1, weight: 800, align: 'center', color: textOn(c, v.th) });
}
