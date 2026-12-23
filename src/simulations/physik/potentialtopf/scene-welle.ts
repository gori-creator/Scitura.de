/** Ansicht „Stehende Wellen“: nur ganze halbe Wellenlängen passen; daraus folgen λ, p und E. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, chips, dot, energyText, frame, line, mainColor, segment, sup, table, text, type Message, type Tv, type View } from './common';
import { energyEV, energyScale, fits, momentum, PARTICLES, scaled, sigDigits, toSig, wavelengthOf, type Particle } from './model';
import { wall } from './parts';
import { photos } from './tiles';

export interface WelleState {
  /** Zahl der halben Wellen im Topf (darf krumm sein). */
  k: number;
  /** Breite in der Einheit des Teilchens (nm bzw. fm). */
  width: number;
  particle: Particle;
  hidden: boolean;
}

/** λ in nm. */
const lambdaNm = (s: WelleState, k: number): number => wavelengthOf(k, s.width * PARTICLES[s.particle].factor) * 1e9;

/** Wellenlänge in der Einheit der Topfbreite (nm bzw. fm) mit drei gültigen Ziffern. */
export function welleLength(t: Pick<Tv, 'fmt'>, s: WelleState, k: number): string {
  const unit = PARTICLES[s.particle].unit;
  const value = toSig(wavelengthOf(k, s.width));
  return `${t.fmt.fixed(value, sigDigits(value))} ${unit}`;
}

/** Werte einer Zeile: Wellenlänge, Impuls in 10^exp kg·m/s und Energie. */
export function welleRow(s: WelleState, k: number): { lambda: number; p: number; energy: number } {
  const info = PARTICLES[s.particle];
  const L = s.width * info.factor;
  return { lambda: lambdaNm(s, k), p: momentum(wavelengthOf(k, L)), energy: energyEV(k, L, info.mass) };
}

export function welleMessage(t: Tv, s: WelleState): Message {
  if (s.k <= 0) return { tone: 'no', text: t.tr('wZero') };
  const l = welleLength(t, s, s.k);
  if (!fits(s.k)) return { tone: 'no', text: t.tr('wBad', { k: t.fmt.num(s.k, 2), l }) };
  const scale = energyScale(welleRow(s, 1).energy);
  return {
    tone: 'ok',
    text: s.hidden ? t.tr('wGoodHidden', { n: s.k, l }) : t.tr(s.k === 1 ? 'wGoodOne' : 'wGood', { n: s.k, l, e: energyText(t, scaled(welleRow(s, s.k).energy, scale), scale) }),
  };
}

export function drawWelle(v: View, r: Rect, s: WelleState): void {
  const msg = welleMessage(v, s);
  const a = frame(v, r, v.tr('tWelle'), msg);
  const tableH = 21 * 6 + 3;
  const chipH = 30;
  const stringH = Math.max(96, a.bottom - a.y - tableH - chipH - 16);
  drawString(v, { x: a.x, y: a.y, w: a.w, h: stringH }, s);
  let y = a.y + stringH + 4;
  const list = [0, 1, 2, 2.5, 3, 4].map((k) => ({ id: `k-${k}`, label: v.fmt.num(k, 1), aria: v.tr('wChip', { k: v.fmt.num(k, 1) }), active: s.k === k }));
  y += chips(v, a.x, y, a.w, list, 6, chipH) + 6;

  const exp = Math.floor(Math.log10(welleRow(s, 1).p));
  const scale = energyScale(welleRow(s, 1).energy);
  const ks = [1, 2, 3, 4];
  if (!ks.includes(s.k)) ks.push(s.k);
  const rows = ks.map((k) => {
    if (k <= 0) return [v.fmt.num(k, 2), '–', '–', v.tr('wNo')];
    const row = welleRow(s, k);
    const p = row.p / 10 ** exp;
    return [
      v.fmt.num(k, 2),
      welleLength(v, s, k),
      v.fmt.num(p, p >= 100 ? 0 : p >= 10 ? 1 : 2),
      !fits(k) ? v.tr('wNo') : s.hidden ? '?' : energyText(v, scaled(row.energy, scale), scale),
    ];
  });
  table(v, a.x, y, a.w, [v.tr(v.compact ? 'wColKShort' : 'wColK'), 'λ = 2L/k', `p in 10${sup(exp)} ${v.compact ? 'N·s' : 'kg·m/s'}`, v.tr('wColE')], rows.slice(0, 5), {
    widths: [0.8, 1.1, 0.9, 1.2],
    mark: ks.indexOf(s.k),
  });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['gitarre', 'monochord', 'seil', 'erreger', 'gabel', 'rolle', 'roehre']);
}

function drawString(v: View, r: Rect, s: WelleState): void {
  const margin = v.compact ? 44 : 70;
  const x0 = r.x + margin;
  const x1 = r.x + r.w - margin;
  const top = r.y + 4;
  const bottom = r.y + r.h - 20;
  const mid = (top + bottom) / 2;
  const amp = (bottom - top) * 0.36;
  wall(v, x0 - 12, top, bottom);
  wall(v, x1, top, bottom);
  segment(v, x0, mid, x1, mid, withAlpha(v.th.text, 0.3), 1, [4, 4]);
  // Momentaufnahme: schwingt nur, wenn die Welle passt
  const phase = Math.cos(v.time * 2.4);
  const f = (u: number) => (s.k <= 0 ? 0 : Math.sin(s.k * Math.PI * u));
  const good = fits(s.k);
  const g = v.g;
  const draw = (factor: number, color: string, width: number, dash: number[] = []) => {
    g.save();
    g.beginPath();
    for (let i = 0; i <= 200; i++) {
      const u = i / 200;
      const x = x0 + (x1 - x0) * u;
      const y = mid - amp * factor * f(u);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.stroke();
    g.restore();
  };
  if (s.k > 0) {
    draw(1, withAlpha(mainColor(v), 0.3), 1.4, [3, 4]);
    draw(-1, withAlpha(mainColor(v), 0.3), 1.4, [3, 4]);
  }
  draw(phase, good ? mainColor(v) : badColor(v), 3);
  if (good) for (let i = 1; i < s.k; i++) dot(v, x0 + ((x1 - x0) * i) / s.k, mid, 4.5, v.th.text);
  text(v, 'x = 0', x0 - 6, r.y + r.h - 4, { size: 12, align: 'center', color: v.th.muted });
  text(v, 'x = L', x1 + 6, r.y + r.h - 4, { size: 12, align: 'center', color: v.th.muted });
  const info = PARTICLES[s.particle];
  line(v, `L = ${v.fmt.num(s.width, 2)} ${info.unit}`, (x0 + x1) / 2, r.y + r.h - 4, x1 - x0 - 90, { size: 13, weight: 700, align: 'center' });
  if (!good && s.k > 0) {
    const yEnd = mid - amp * phase * f(1);
    dot(v, x1, yEnd, 6, badColor(v));
    text(v, 'ψ ≠ 0', x1 + 16, mid - amp - 2 < top + 12 ? top + 14 : mid - amp, { size: 12.5, weight: 700, color: badColor(v) });
  } else if (good) {
    text(v, 'ψ = 0', x0 - 16, mid + 4, { size: 12, align: 'right', color: v.th.muted });
    text(v, 'ψ = 0', x1 + 16, mid + 4, { size: 12, color: v.th.muted });
  }
}
