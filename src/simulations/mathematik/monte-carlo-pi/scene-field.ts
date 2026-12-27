/**
 * Spielfeld der drei Ansichten „Punkte im Kreis“, „Buffon“ und „Parabel“:
 * Holzdielen oder liniertes Papier, Streichhölzer bzw. Nadeln, fallende Tropfen.
 */
import { drawImageFit, ease, roundRect, seededRandom, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { needleCrosses, underParabola, insideQuarterCircle } from './model';
import { badge, label, marker, tone, type View } from './ui';

/** So viele Nadeln bzw. Hölzer werden höchstens gezeichnet. */
export const MAX_NEEDLES = 1200;
/** Linienabstand im Einheitsquadrat (vier Streifen). */
export const SPACING = 0.25;
/** Dauer des Fallens samt Aufschlag in ms. */
export const RING_MS = 900;

export interface Ring {
  x: number;
  y: number;
  a: number;
  inside: boolean;
  t: number;
}

export interface FieldState {
  mode: 'circle' | 'needle' | 'area';
  shape: 'quarter' | 'full';
  len: number;
  floor: 'wood' | 'paper';
  xs: Float32Array;
  ys: Float32Array;
  as: Float32Array;
  stored: number;
  n: number;
  k: number;
  rings: Ring[];
}

export function isHit(s: Pick<FieldState, 'mode' | 'shape' | 'len'>, x: number, y: number, a: number): boolean {
  if (s.mode === 'needle') return needleCrosses(y / SPACING, a, s.len);
  if (s.mode === 'area') return underParabola(x, y);
  return s.shape === 'full' ? insideQuarterCircle(2 * x - 1, 2 * y - 1) : insideQuarterCircle(x, y);
}

/** Halbe Nadel als Vektor in Pixeln (Feldbreite w). */
function half(len: number, a: number, w: number): [number, number] {
  const h = Math.max(0, (len * SPACING * w) / 2);
  return [Math.cos(a) * h, -Math.sin(a) * h];
}

/** Ein Streichholz bzw. eine Nadel mit Schatten; kreuzende leuchten auf. */
function stick(v: View, g: CanvasRenderingContext2D, floor: 'wood' | 'paper', cx: number, cy: number, hx: number, hy: number, w: number, crossing: boolean, plain: boolean): void {
  const th = v.th;
  const len = Math.hypot(hx, hy) * 2;
  if (len < 0.5) return;
  const thick = Math.max(1.4, Math.min(floor === 'wood' ? 5.5 : 3, w / (floor === 'wood' ? 80 : 150))) * (plain ? 0.55 : 1);
  const ux = (hx * 2) / len;
  const uy = (hy * 2) / len;
  const line = (ox: number, oy: number, color: string, width: number) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - hx + ox, cy - hy + oy);
    g.lineTo(cx + hx + ox, cy + hy + oy);
    g.stroke();
  };
  if (plain) {
    line(0, 0, crossing ? withAlpha(th.series[0]!, 0.75) : withAlpha(tone(th.series[3]!, -0.55), 0.65), thick * (crossing ? 1.2 : 1));
    return;
  }
  if (crossing) line(0, 0, withAlpha(th.series[0]!, 0.45), thick * 3);
  line(thick * 0.7, thick, 'rgba(0,0,0,0.25)', thick);
  if (floor === 'wood') {
    const base = tone(th.series[3]!, 0.62);
    line(0, 0, crossing ? tone(th.series[0]!, 0.05) : tone(th.series[3]!, -0.3), thick + 1.4);
    line(0, 0, base, thick);
    line(-uy * thick * 0.22, ux * thick * 0.22, tone(th.series[3]!, 0.85), thick * 0.3);
    // Zündkopf
    const ex = cx + hx;
    const ey = cy + hy;
    g.save();
    g.translate(ex, ey);
    g.rotate(Math.atan2(uy, ux));
    g.fillStyle = th.series[1]!;
    g.beginPath();
    g.ellipse(0, 0, thick * 1.35, thick * 0.95, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath();
    g.ellipse(-thick * 0.2, -thick * 0.3, thick * 0.45, thick * 0.25, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  } else {
    line(0, 0, crossing ? th.series[0]! : tone(th.muted, -0.15), thick);
    line(-uy * thick * 0.2, ux * thick * 0.2, crossing ? tone(th.series[0]!, 0.6) : tone(th.muted, 0.65), thick * 0.35);
    // Öhr am anderen Ende
    g.strokeStyle = crossing ? th.series[0]! : tone(th.muted, -0.15);
    g.lineWidth = thick * 0.55;
    g.beginPath();
    g.ellipse(cx - hx, cy - hy, thick * 1.1, thick * 0.75, Math.atan2(uy, ux), 0, Math.PI * 2);
    g.stroke();
  }
}

function floorBackground(v: View, field: Rect, floor: 'wood' | 'paper', photo: HTMLImageElement | null): void {
  const g = v.g;
  const th = v.th;
  const { x, y, w, h } = field;
  const ph = SPACING * h;
  const planks = Math.round(1 / SPACING);
  if (floor === 'wood') {
    const wood = tone(th.series[3]!, th.dark ? -0.45 : 0.45);
    const rnd = seededRandom(11);
    for (let j = 0; j < planks; j++) {
      const top = y + h - (j + 1) * ph;
      const shadeJ = (j % 2 ? -0.07 : 0.03) + (rnd() - 0.5) * 0.04;
      const grad = g.createLinearGradient(0, top, 0, top + ph);
      grad.addColorStop(0, tone(wood, shadeJ + 0.06));
      grad.addColorStop(1, tone(wood, shadeJ - 0.08));
      g.fillStyle = grad;
      g.fillRect(x, top, w, ph);
      g.strokeStyle = withAlpha(tone(th.series[3]!, -0.55), th.dark ? 0.35 : 0.2);
      g.lineWidth = 1;
      for (let k = 0; k < 5; k++) {
        const gy = top + ph * (0.12 + 0.19 * k + (rnd() - 0.5) * 0.08);
        g.beginPath();
        g.moveTo(x, gy);
        for (let i = 1; i <= 8; i++) g.lineTo(x + (w * i) / 8, gy + Math.sin(i * 0.9 + k + j * 2) * ph * 0.035);
        g.stroke();
      }
      const kx = x + w * (0.12 + rnd() * 0.76);
      const ky = top + ph * (0.3 + rnd() * 0.4);
      g.fillStyle = withAlpha(tone(th.series[3]!, -0.6), 0.3);
      g.beginPath();
      g.ellipse(kx, ky, w * 0.018, ph * 0.05, 0, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    if (photo) {
      g.save();
      g.globalAlpha = th.dark ? 0.18 : 0.9;
      drawImageFit(g, photo, field, 'cover');
      g.restore();
    }
  }
  // Fugen bzw. Linien im Abstand d
  for (let j = 0; j <= planks; j++) {
    const ly = y + h - j * ph;
    g.strokeStyle = floor === 'wood' ? tone(th.series[3]!, th.dark ? -0.85 : -0.6) : withAlpha(th.series[0]!, 0.75);
    g.lineWidth = floor === 'wood' ? 3 : 2;
    g.beginPath();
    g.moveTo(x, ly);
    g.lineTo(x + w, ly);
    g.stroke();
    if (floor === 'wood') {
      g.strokeStyle = 'rgba(255,255,255,0.25)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, ly + 2);
      g.lineTo(x + w, ly + 2);
      g.stroke();
    }
  }
}

export class FieldRenderer {
  private layer = document.createElement('canvas');
  private lg = this.layer.getContext('2d')!;
  private key = '';
  private count = 0;

  clear(): void {
    this.key = '';
    this.count = 0;
  }

  /** Bereits gelandete Punkte auf die eigene Ebene zeichnen. */
  private sync(v: View, s: FieldState, field: Rect, dpr: number): void {
    const lg = this.lg;
    const key = `${Math.round(field.w)}|${dpr}|${v.th.dark}|${v.th.series[0]}|${s.shape}|${s.mode}|${s.len}|${s.floor}`;
    if (key !== this.key) {
      this.layer.width = Math.max(1, Math.round(field.w * dpr));
      this.layer.height = Math.max(1, Math.round(field.h * dpr));
      this.key = key;
      this.count = 0;
    }
    const falling = s.rings.length;
    let upTo = s.stored - falling;
    if (s.mode === 'needle') upTo = Math.min(upTo, MAX_NEEDLES);
    if (upTo <= this.count) return;
    lg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = field.w;
    if (s.mode === 'needle') {
      const plain = upTo > 500;
      for (let i = this.count; i < upTo; i++) {
        const [hx, hy] = half(s.len, s.as[i]!, w);
        stick(v, lg, s.floor, s.xs[i]! * w, (1 - s.ys[i]!) * field.h, hx, hy, w, isHit(s, s.xs[i]!, s.ys[i]!, s.as[i]!), plain);
      }
    } else {
      const r = Math.max(1.1, w / 140);
      const colors = [v.th.series[0]!, v.th.series[1]!];
      for (let pass = 0; pass < 2; pass++) {
        lg.fillStyle = colors[pass]!;
        lg.beginPath();
        for (let i = this.count; i < upTo; i++) {
          if (isHit(s, s.xs[i]!, s.ys[i]!, s.as[i]!) !== (pass === 0)) continue;
          marker(lg, s.xs[i]! * w, (1 - s.ys[i]!) * field.h, r, pass === 0);
        }
        lg.fill();
      }
    }
    this.count = upTo;
  }

  /** Tropfen bzw. Hölzer, die gerade fallen. */
  private falling(v: View, s: FieldState, field: Rect, now: number): void {
    const g = v.g;
    const { x, y, w, h } = field;
    const r = Math.max(1.1, w / 140);
    for (const ring of s.rings) {
      const age = (now - ring.t) / RING_MS;
      if (age < 0) continue;
      const color = ring.inside ? v.th.series[0]! : v.th.series[1]!;
      const px = x + ring.x * w;
      const py = y + (1 - ring.y) * h;
      const fall = Math.min(1, age / 0.45);
      const drop = (1 - fall * fall) * Math.min(70, h * 0.2);
      if (s.mode === 'needle') {
        const [hx, hy] = half(s.len, ring.a + (1 - ease.outCubic(Math.min(1, age))) * 1.2, w);
        const big = 1 + 0.4 * (1 - fall);
        stick(v, g, s.floor, px, py - drop, hx * big, hy * big, w, ring.inside && age > 0.45, false);
        continue;
      }
      g.fillStyle = color;
      if (fall < 1) {
        // Tropfenform: runder Bauch unten, Spitze oben
        const rr = r * 1.8;
        const cy = py - drop;
        g.beginPath();
        g.moveTo(px, cy - rr * 2.4);
        g.quadraticCurveTo(px + rr * 1.1, cy - rr * 0.6, px + rr, cy);
        g.arc(px, cy, rr, 0, Math.PI);
        g.quadraticCurveTo(px - rr * 1.1, cy - rr * 0.6, px, cy - rr * 2.4);
        g.fill();
        continue;
      }
      const a = Math.min(1, (age - 0.45) / 0.55);
      g.save();
      g.globalAlpha = 1 - a;
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(px, py, r + 18 * ease.outCubic(a), (r + 18 * ease.outCubic(a)) * 0.65, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      g.beginPath();
      marker(g, px, py, r * (1 + 1.4 * (1 - a)), ring.inside);
      g.fill();
    }
  }

  /** Blasse Beispiele vor dem ersten Versuch (zählen nicht mit). */
  private preview(v: View, s: FieldState, field: Rect): void {
    const g = v.g;
    const { x, y, w, h } = field;
    const rnd = seededRandom(23);
    const needle = s.mode === 'needle';
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.globalAlpha = needle ? 0.5 : 0.3;
    const r = Math.max(1.1, w / 140);
    for (let i = 0; i < (needle ? 28 : 260); i++) {
      const px = rnd();
      const py = rnd();
      const a = rnd() * Math.PI;
      const inside = isHit(s, px, py, a);
      const sx = x + px * w;
      const sy = y + (1 - py) * h;
      if (needle) {
        const [hx, hy] = half(s.len, a, w);
        stick(v, g, s.floor, sx, sy, hx, hy, w, inside, false);
      } else {
        g.fillStyle = inside ? v.th.series[0]! : v.th.series[1]!;
        g.beginPath();
        marker(g, sx, sy, r, inside);
        g.fill();
      }
    }
    g.restore();
  }

  draw(v: View, s: FieldState, field: Rect, o: { dpr: number; photo: HTMLImageElement | null; now: number; t: (key: string) => string }): void {
    const g = v.g;
    const th = v.th;
    const { x, y, w, h } = field;
    if (w < 20 || h < 20) return;
    g.save();
    softShadow(g, th.dark, 20, 6);
    g.fillStyle = th.bg;
    g.fillRect(x, y, w, h);
    g.restore();
    if (s.mode === 'needle') floorBackground(v, field, s.floor, o.photo);
    else if (o.photo) {
      g.save();
      g.globalAlpha = th.dark ? 0.18 : 0.9;
      drawImageFit(g, o.photo, field, 'cover');
      g.restore();
    }
    const cx = s.shape === 'full' ? x + w / 2 : x;
    const cy = s.shape === 'full' ? y + h / 2 : y + h;
    const radius = s.shape === 'full' ? w / 2 : w;
    const curve = (area: boolean) => {
      g.beginPath();
      if (area) g.moveTo(x, y + h);
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        if (i || area) g.lineTo(x + u * w, y + h - u * u * h);
        else g.moveTo(x, y + h);
      }
      if (area) g.lineTo(x + w, y + h);
    };
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    if (s.mode === 'circle') {
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, radius, 0, Math.PI * 2);
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.12 : 0.08);
      g.fill();
    } else if (s.mode === 'area') {
      curve(true);
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.14 : 0.09);
      g.fill();
    }
    g.restore();
    // gelandete Stücke zuerst abräumen, damit sie auf die Ebene kommen
    while (s.rings.length && o.now > s.rings[0]!.t + RING_MS) s.rings.shift();
    this.sync(v, s, field, o.dpr);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.drawImage(this.layer, x, y, w, h);
    this.falling(v, s, field, o.now);
    if (s.mode === 'circle') {
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 3;
      g.beginPath();
      if (s.shape === 'full') g.arc(cx, cy, radius, 0, Math.PI * 2);
      else g.arc(cx, cy, radius, -Math.PI / 2, 0);
      g.stroke();
    } else if (s.mode === 'area') {
      curve(false);
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 3;
      g.stroke();
    }
    g.restore();
    g.strokeStyle = th.axis;
    g.lineWidth = 2;
    g.strokeRect(x, y, w, h);
    if (!s.n) this.preview(v, s, field);
    this.labels(v, s, field, o.t);
  }

  private labels(v: View, s: FieldState, field: Rect, t: (key: string) => string): void {
    const g = v.g;
    const th = v.th;
    const { x, y, w, h } = field;
    const corner = (text: string, px: number, py: number) => label(v, text, px, py + 4, 40, { size: 13, weight: 600, color: th.muted, align: 'center' });
    label(v, t(s.mode === 'needle' ? 'ratioNeedle' : s.mode === 'area' ? 'ratioArea' : 'ratio'), x + w / 2, y - 9, w + 30, { size: 14, weight: 700, color: th.muted, align: 'center' });
    if (s.mode === 'circle') {
      const cx = s.shape === 'full' ? x + w / 2 : x;
      const cy = s.shape === 'full' ? y + h / 2 : y + h;
      const radius = s.shape === 'full' ? w / 2 : w;
      const angle = s.shape === 'full' ? 0 : -Math.PI / 4;
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 2;
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
      g.stroke();
      g.setLineDash([]);
      const f = s.shape === 'full' ? 0.5 : 0.36 * Math.SQRT2;
      badge(v, 'r = 1', cx + radius * f * Math.cos(angle), cy + radius * f * Math.sin(angle) - (s.shape === 'full' ? 14 : 0), th.series[2]!, 13);
      if (s.shape === 'quarter') {
        corner('0', x - 8, y + h + 10);
        corner('1', x + w, y + h + 10);
        corner('1', x - 10, y);
      } else corner('2', x + w / 2, y + h + 10);
    } else if (s.mode === 'area') {
      corner('0', x - 8, y + h + 10);
      corner('1', x + w, y + h + 10);
      corner('1', x - 10, y);
      badge(v, 'y = x²', x + w * 0.73, y + h * 0.27, th.series[0]!, 14);
    } else {
      // Maßstab d am rechten Rand und l als Beispiel oben
      const mx = x + w + 11;
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(mx, y + h);
      g.lineTo(mx, y + h - SPACING * h);
      g.stroke();
      label(v, 'd', mx + 8, y + h - (SPACING * h) / 2 + 4, 14, { size: 15, weight: 700, color: th.series[2]!, align: 'center' });
      const L = s.len * SPACING * w;
      const lx = x + w - 16 - L;
      const ly = y + 18;
      g.fillStyle = withAlpha(th.bg, 0.92);
      roundRect(g, lx - 30, ly - 13, L + 40, 26, 9);
      g.fill();
      stick(v, g, s.floor, lx + L / 2, ly, L / 2, 0, w, false, false);
      label(v, 'l', lx - 16, ly + 5, 14, { size: 15, weight: 700, align: 'center' });
    }
    const chipAt = (text: string, color: string, round: boolean, left: number, top: number): number => {
      g.font = `700 13px ${th.font}`;
      const tw = g.measureText(text).width + 28;
      g.fillStyle = withAlpha(th.bg, 0.93);
      roundRect(g, left, top, tw, 24, 12);
      g.fill();
      g.fillStyle = color;
      g.beginPath();
      marker(g, left + 12, top + 12, 4.5, round);
      g.fill();
      label(v, text, left + 20, top + 16.5, tw - 22, { size: 13, weight: 700 });
      return tw;
    };
    const widthOf = (text: string) => {
      g.font = `700 13px ${th.font}`;
      return g.measureText(text).width + 28;
    };
    if (s.n > 0) {
      const [a, b] = s.mode === 'circle' ? ['inside', 'outside'] : s.mode === 'needle' ? ['cross', 'noCross'] : ['below', 'above'];
      const inText = `${v.fmt.num(s.k, 0)} ${t(a!)}`;
      const outText = `${v.fmt.num(s.n - s.k, 0)} ${t(b!)}`;
      if (s.mode === 'area') {
        chipAt(inText, th.series[0]!, true, x + w - 8 - widthOf(inText), y + h - 34);
        chipAt(outText, th.series[1]!, false, x + 8, y + 10);
      } else {
        const color2 = s.mode === 'needle' ? th.muted : th.series[1]!;
        const side = widthOf(inText) + widthOf(outText) + 24 <= w;
        chipAt(inText, th.series[0]!, true, x + 8, y + h - 34);
        chipAt(outText, color2, false, side ? x + w - 8 - widthOf(outText) : x + 8, side ? y + h - 34 : y + h - 62);
      }
    } else badge(v, t('preview'), x + w / 2, y + h - 24, th.muted, 13, w - 8);
    const small = (text: string) => label(v, text, x + w / 2, y + h + 27, w, { size: 11.5, color: th.muted, align: 'center' });
    if (s.mode === 'needle' && s.n > MAX_NEEDLES) small(t('drawnNeedles').replace('{n}', v.fmt.num(MAX_NEEDLES, 0)));
    else if (s.mode !== 'needle' && s.stored < s.n) small(t('drawn').replace('{n}', v.fmt.num(s.stored, 0)));
  }
}
