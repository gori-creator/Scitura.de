/**
 * Zeichnen für „Elektronegativität und Polarität“: Atome mit Elektronenwolke der
 * Bindung, Partialladungen, Dipolpfeile (Kreuz am positiven Ende), ΔEN-Skala,
 * EN-Balken, Molekülmodell mit Pfeilen und Ladungsschwerpunkten, Strahlversuch und
 * Teilchen für die Lupe.
 */
import { drawArrowHead, roundRect, withAlpha } from '../../../sim-core';
import { atomColor, drawSphere, drawSphereShadow, labelColorOn, mixColor, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { LIMIT_IONIC, LIMIT_POLAR, rotate, scaleFrac, type Glyph, type Vec } from './model';

export interface P2 {
  x: number;
  y: number;
  z: number;
}

export interface View {
  cx: number;
  cy: number;
  u: number;
  yaw: number;
  pitch: number;
}

/** Projektion mit leichter Perspektive */
export function project(v: Vec, o: View): P2 {
  const r = rotate(v, o.yaw, o.pitch);
  const f = 1 / (1 - r[2] * 0.1);
  return { x: o.cx + r[0] * o.u * f, y: o.cy - r[1] * o.u * f, z: r[2] };
}

/** Atomradius (px) für das Kugelbild aus dem Kovalenzradius (pm) */
export function atomRadius(radiusPm: number, u: number): number {
  return Math.max(9, u * (0.18 + radiusPm / 520));
}

/** Kugel mit Symbol */
export function drawAtomBall(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  el: string,
  o: { colors: AtomColors; theme: ChemTheme; font: string; shadow?: boolean; alpha?: number; label?: boolean },
): void {
  const col = atomColor(o.colors, el);
  if (o.shadow) drawSphereShadow(g, x, y, r, o.theme.dark);
  drawSphere(g, x, y, r, col, { dark: o.theme.dark, alpha: o.alpha });
  if (o.label === false) return;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.fillStyle = labelColorOn(col, o.theme);
  g.font = `700 ${Math.max(11, Math.min(22, r * 0.8))}px ${o.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(el, x, y + 1);
  g.restore();
}

/**
 * Elektronenwolke einer Bindung zwischen A und B: länglicher Verlauf, dessen
 * dichtester Teil bei `t` (0 = A, 1 = B) liegt.
 */
export function drawBondCloud(g: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, t: number, color: string, width: number): void {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const ang = Math.atan2(dy, dx);
  g.save();
  g.translate(ax, ay);
  g.rotate(ang);
  const cx = t * len;
  const rx = len * (0.62 - Math.abs(t - 0.5) * 0.5);
  const grad = g.createRadialGradient(cx, 0, 0, cx, 0, rx);
  grad.addColorStop(0, withAlpha(color, 0.75));
  grad.addColorStop(0.55, withAlpha(color, 0.35));
  grad.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.ellipse(cx, 0, rx, width, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Zwei Elektronen (Punkte) des bindenden Paars bei `t` */
export function drawPairDots(g: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, t: number, color: string, size = 3.6): void {
  const x = ax + (bx - ax) * t;
  const y = ay + (by - ay) * t;
  const ang = Math.atan2(by - ay, bx - ax) + Math.PI / 2;
  g.save();
  g.fillStyle = color;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.arc(x + Math.cos(ang) * s * size * 1.4, y + Math.sin(ang) * s * size * 1.4, size, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** δ+ / δ− (oder volle Ladung) in einem kleinen Schild */
export function drawPartial(g: CanvasRenderingContext2D, x: number, y: number, sign: 1 | -1, o: { theme: ChemTheme; font: string; plus: string; minus: string; full?: boolean; size?: number }): void {
  const text = o.full ? (sign > 0 ? '+' : '−') : sign > 0 ? 'δ+' : 'δ−';
  const size = o.size ?? 15;
  const col = sign > 0 ? o.plus : o.minus;
  g.save();
  g.font = `800 ${size}px ${o.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const w = g.measureText(text).width + 10;
  g.fillStyle = withAlpha(o.theme.bg, 0.85);
  roundRect(g, x - w / 2, y - size * 0.7, w, size * 1.4, 6);
  g.fill();
  g.strokeStyle = withAlpha(col, 0.6);
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = col;
  g.fillText(text, x, y + 1);
  g.restore();
}

/**
 * Dipolpfeil von (x1, y1) (positives Ende, mit Querstrich: „+“) nach (x2, y2)
 * (negatives Ende, Spitze).
 */
export function drawDipoleArrow(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, w = 3, cross = true): void {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = Math.min(14, Math.max(8, len * 0.3));
  g.save();
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(ang) * head * 0.7, y2 - Math.sin(ang) * head * 0.7);
  g.stroke();
  if (cross) {
    // Querstrich nahe am Anfang: zusammen mit dem Schaft ein „+“
    const cx = x1 + Math.cos(ang) * Math.min(9, len * 0.18);
    const cy = y1 + Math.sin(ang) * Math.min(9, len * 0.18);
    const s = 6;
    g.beginPath();
    g.moveTo(cx - Math.sin(ang) * s, cy + Math.cos(ang) * s);
    g.lineTo(cx + Math.sin(ang) * s, cy - Math.cos(ang) * s);
    g.stroke();
  }
  g.restore();
  drawArrowHead(g, x2, y2, ang, head, color);
}

/** ΔEN-Skala mit drei Bereichen, fließendem Übergang und Marke */
export function drawENScale(
  g: CanvasRenderingContext2D,
  r: { x: number; y: number; w: number; h: number },
  d: number | null,
  o: { theme: ChemTheme; font: string; colors: [string, string, string]; labels: [string, string, string]; fmt: (x: number) => string },
): void {
  const t = o.theme;
  const x = (v: number) => r.x + scaleFrac(v) * r.w;
  const barY = r.y + 18;
  const barH = 14;
  const grad = g.createLinearGradient(r.x, 0, r.x + r.w, 0);
  const f1 = scaleFrac(LIMIT_POLAR);
  const f2 = scaleFrac(LIMIT_IONIC);
  grad.addColorStop(0, o.colors[0]);
  grad.addColorStop(Math.max(0, f1 - 0.04), o.colors[0]);
  grad.addColorStop(Math.min(1, f1 + 0.06), o.colors[1]);
  grad.addColorStop(Math.max(0, f2 - 0.06), o.colors[1]);
  grad.addColorStop(Math.min(1, f2 + 0.08), o.colors[2]);
  grad.addColorStop(1, o.colors[2]);
  g.save();
  g.fillStyle = grad;
  g.globalAlpha = t.dark ? 0.7 : 0.55;
  roundRect(g, r.x, barY, r.w, barH, 7);
  g.fill();
  g.globalAlpha = 1;
  // Grenzen gestrichelt (Faustregel)
  g.setLineDash([3, 3]);
  g.strokeStyle = t.axis;
  g.lineWidth = 1.2;
  for (const v of [LIMIT_POLAR, LIMIT_IONIC]) {
    g.beginPath();
    g.moveTo(x(v), barY - 6);
    g.lineTo(x(v), barY + barH + 6);
    g.stroke();
  }
  g.setLineDash([]);
  // Bereichsnamen
  g.font = `700 12px ${o.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  const mids = [LIMIT_POLAR / 2, (LIMIT_POLAR + LIMIT_IONIC) / 2, (LIMIT_IONIC + 3.3) / 2];
  mids.forEach((m, i) => {
    g.fillStyle = mixColor(o.colors[i]!, t.text, 0.35);
    const lab = o.labels[i]!;
    const w = g.measureText(lab).width;
    const cx = Math.max(r.x + w / 2, Math.min(r.x + r.w - w / 2, x(m)));
    g.fillText(lab, cx, barY - 6);
  });
  // Achse
  g.font = `500 11px ${o.font}`;
  g.fillStyle = t.muted;
  for (const v of [0, 0.4, 1, 1.7, 2, 3]) g.fillText(o.fmt(v), x(v), barY + barH + 24);
  // Marke
  if (d !== null) {
    const mx = x(d);
    g.fillStyle = t.text;
    g.beginPath();
    g.moveTo(mx, barY + barH + 2);
    g.lineTo(mx - 7, barY + barH + 12);
    g.lineTo(mx + 7, barY + barH + 12);
    g.closePath();
    g.fill();
    g.strokeStyle = t.text;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(mx, barY - 3);
    g.lineTo(mx, barY + barH + 3);
    g.stroke();
  }
  g.restore();
}

/** Zwei Balken für die EN der beiden Atome (wer zieht stärker?) */
export function drawENBars(
  g: CanvasRenderingContext2D,
  r: { x: number; y: number; w: number; h: number },
  items: { el: string; en: number; color: string }[],
  o: { theme: ChemTheme; font: string; fmt: (x: number) => string; max?: number },
): void {
  const t = o.theme;
  const max = o.max ?? 4;
  const n = items.length;
  const gap = 10;
  const bw = Math.min(46, (r.w - gap * (n - 1)) / n);
  const total = n * bw + (n - 1) * gap;
  const x0 = r.x + (r.w - total) / 2;
  const base = r.y + r.h - 18;
  const top = r.y + 18;
  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(r.x, base + 0.5);
  g.lineTo(r.x + r.w, base + 0.5);
  g.stroke();
  items.forEach((it, i) => {
    const x = x0 + i * (bw + gap);
    const h = ((base - top) * it.en) / max;
    g.fillStyle = withAlpha(it.color, 0.85);
    roundRect(g, x, base - h, bw, h, 4);
    g.fill();
    g.fillStyle = t.text;
    g.font = `700 12px ${o.font}`;
    g.textAlign = 'center';
    g.fillText(o.fmt(it.en), x + bw / 2, base - h - 5);
    g.fillText(it.el, x + bw / 2, base + 14);
  });
  g.restore();
}

/** Freies Elektronenpaar als Keule in Richtung (dx, dy) */
export function drawLoneLobe(g: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, len: number, color: string): void {
  const ang = Math.atan2(dy, dx);
  const l = Math.max(6, len * Math.min(1, Math.hypot(dx, dy) + 0.25));
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.fillStyle = withAlpha(color, 0.22);
  g.strokeStyle = withAlpha(color, 0.6);
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(l * 0.55, 0, l * 0.55, l * 0.28, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = withAlpha(color, 0.9);
  for (const s of [-1, 1]) {
    g.beginPath();
    g.arc(l * 0.62, s * l * 0.09, 2.2, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Ladungsschwerpunkt (Kreis mit + oder −) */
export function drawChargeCenter(g: CanvasRenderingContext2D, x: number, y: number, sign: 1 | -1, color: string, font: string): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.5;
  g.fillStyle = withAlpha(color, 0.18);
  g.beginPath();
  g.arc(x, y, 10, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = color;
  g.font = `800 15px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(sign > 0 ? '+' : '−', x, y + 1);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Strahlversuch                                                       */
/* ------------------------------------------------------------------ */

/** Geladener Stab (waagerecht), Ladungszeichen auf der Oberfläche */
export function drawRod(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  charge: 'plus' | 'minus' | 'aus',
  o: { theme: ChemTheme; font: string; plus: string; minus: string; material: string; image?: (CanvasImageSource & { width: number; height: number }) | null },
): void {
  const t = o.theme;
  g.save();
  const img = o.image;
  if (img && img.width > 0) {
    // Foto (Kunststoffstab): Stab liegt im Bild bei x 30–737, y 23–104 von 768 × 128 px; Kappen unverzerrt, Mitte gedehnt
    const k = h / 81;
    const cap = 40;
    const capW = cap * k;
    const sy = 23;
    const sh = 81;
    const mid = Math.max(0, w - 2 * capW);
    g.drawImage(img, 30, sy, cap, sh, x, y, capW, h);
    g.drawImage(img, 30 + cap, sy, 707 - 2 * cap, sh, x + capW, y, mid, h);
    g.drawImage(img, 737 - cap, sy, cap, sh, x + capW + mid, y, capW, h);
  } else {
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, mixColor(o.material, t.dark ? t.text : t.bg, t.dark ? 0.25 : 0.55));
    grad.addColorStop(0.5, o.material);
    grad.addColorStop(1, mixColor(o.material, t.dark ? t.bg : t.axis, 0.3));
    g.fillStyle = grad;
    roundRect(g, x, y, w, h, h / 2);
    g.fill();
    g.strokeStyle = withAlpha(t.text, 0.35);
    g.lineWidth = 1;
    g.stroke();
  }
  if (charge !== 'aus') {
    const col = charge === 'plus' ? o.plus : o.minus;
    g.fillStyle = col;
    g.font = `800 ${Math.round(h * 0.9)}px ${o.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const n = Math.max(3, Math.floor(w / 26));
    for (let i = 0; i < n; i++) g.fillText(charge === 'plus' ? '+' : '−', x + 14 + (i * (w - 28)) / Math.max(1, n - 1), y + h / 2 + 1);
  }
  g.restore();
}

/** Strahl als Linie mit Tropfen, Pfad als Punktliste */
export function drawJet(g: CanvasRenderingContext2D, pts: { x: number; y: number }[], color: string, width: number, phase: number, theme: ChemTheme): void {
  if (pts.length < 2) return;
  g.save();
  g.strokeStyle = withAlpha(color, 0.85);
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(pts[0]!.x, pts[0]!.y);
  for (const p of pts.slice(1)) g.lineTo(p.x, p.y);
  g.stroke();
  // Glanzlinie und laufende Verdickungen (Fließen sichtbar)
  g.strokeStyle = withAlpha(theme.dark ? theme.text : theme.bg, 0.45);
  g.lineWidth = Math.max(1, width * 0.3);
  g.setLineDash([6, 14]);
  g.lineDashOffset = -phase * 60;
  g.beginPath();
  g.moveTo(pts[0]!.x - width * 0.2, pts[0]!.y);
  for (const p of pts.slice(1)) g.lineTo(p.x - width * 0.2, p.y);
  g.stroke();
  g.restore();
}

/** Ein Molekül der Flüssigkeit für die Lupe; `angle` = Richtung des negativen Endes */
export function drawGlyph(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  glyph: Glyph,
  angle: number,
  o: { colors: AtomColors; theme: ChemTheme; plus: string; minus: string; partials: boolean; font: string },
): void {
  const t = o.theme;
  const ball = (bx: number, by: number, r: number, el: string) => drawSphere(g, bx, by, r, atomColor(o.colors, el), { dark: t.dark, outline: true });
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  if (glyph === 'water') {
    // O vorn (negatives Ende zeigt in +x), zwei H dahinter
    ball(-s * 0.32, -s * 0.36, s * 0.24, 'H');
    ball(-s * 0.32, s * 0.36, s * 0.24, 'H');
    ball(s * 0.1, 0, s * 0.38, 'O');
  } else if (glyph === 'acetone' || glyph === 'ethanol') {
    // Kohlenstoffgerüst hinten, O vorn
    const cs = glyph === 'acetone' ? [[-s * 0.5, -s * 0.35] as const, [-s * 0.5, s * 0.35] as const, [-s * 0.15, 0] as const] : [[-s * 0.6, -s * 0.2] as const, [-s * 0.25, s * 0.15] as const];
    g.strokeStyle = withAlpha(t.text, 0.4);
    g.lineWidth = 2;
    g.beginPath();
    cs.forEach(([cx, cy], i) => (i === 0 ? g.moveTo(cx, cy) : g.lineTo(cx, cy)));
    g.lineTo(s * 0.3, 0);
    g.stroke();
    for (const [cx, cy] of cs) ball(cx, cy, s * 0.22, 'C');
    ball(s * 0.32, 0, s * 0.28, 'O');
    if (glyph === 'ethanol') ball(s * 0.58, -s * 0.2, s * 0.15, 'H');
  } else if (glyph === 'zigzag') {
    g.strokeStyle = withAlpha(t.text, 0.4);
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const px = -s * 0.7 + i * s * 0.35;
      const py = i % 2 ? s * 0.12 : -s * 0.12;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
    for (let i = 0; i < 5; i++) ball(-s * 0.7 + i * s * 0.35, i % 2 ? s * 0.12 : -s * 0.12, s * 0.17, 'C');
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ball(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42, s * 0.17, 'C');
    }
  }
  g.restore();
  if (o.partials) drawGlyphPartials(g, x, y, s, glyph, angle, o);
}

/** δ+ und δ− an den Enden eines Dipolmoleküls der Lupe */
export function drawGlyphPartials(g: CanvasRenderingContext2D, x: number, y: number, s: number, glyph: Glyph, angle: number, o: { theme: ChemTheme; plus: string; minus: string; font: string }): void {
  if (glyph === 'water' || glyph === 'acetone' || glyph === 'ethanol') {
    // Beschriftung nicht mitdrehen, damit sie lesbar bleibt
    g.save();
    g.font = `800 ${Math.max(11, s * 0.36)}px ${o.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const c = Math.cos(angle);
    const si = Math.sin(angle);
    g.fillStyle = o.minus;
    // Hof in Hintergrundfarbe, damit die Zeichen auf Kugeln lesbar bleiben
    g.lineJoin = 'round';
    g.lineWidth = 3;
    g.strokeStyle = o.theme.bg;
    for (const [text, color, px, py] of [
      ['δ−', o.minus, x + c * s * 0.95, y + si * s * 0.95],
      ['δ+', o.plus, x - c * s * 1.0, y - si * s * 1.0],
    ] as const) {
      g.strokeText(text, px, py);
      g.fillStyle = color;
      g.fillText(text, px, py);
    }
    g.restore();
  }
}
