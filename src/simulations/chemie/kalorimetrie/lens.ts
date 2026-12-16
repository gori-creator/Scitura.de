/**
 * Teilchen-Lupe: Ausschnitt aus der Lösung im Kalorimeter. Wassermoleküle
 * bewegen sich schneller, wenn die Temperatur steigt, und langsamer, wenn sie
 * sinkt (Geschwindigkeit übertrieben dargestellt). Die Teilchen der Reaktion
 * wandeln sich mit dem Umsatz um: H⁺ und OH⁻ werden zu H₂O, ein Ionengitter
 * löst sich auf, Cu²⁺ wird zu Cu, H⁺ wird zu H₂.
 */
import { subText, withAlpha } from '../../../sim-core';
import { atomColorsFor, drawSpecies, drawSphere, drawSphereShadow, drawWaterMolecule, labelColorOn, metalSurfaceColor, mixColor, parseSpecies, type ChemTheme } from '../../../sim-core/chem';
import type { Reaction } from './model';
import type { Box, Lang } from './util';

export interface LensOptions {
  theme: ChemTheme;
  lang: Lang;
  reaction: Reaction;
  /** Umsatz 0 … 1. */
  progress: number;
  /** Aktuelle und Anfangstemperatur (°C). */
  T: number;
  T0: number;
  time: number;
}

/** Sichtbare Geschwindigkeit relativ zum Anfang (übertrieben, damit 5 K auffallen). */
export function speedFactor(T: number, T0: number): number {
  return Math.max(0.3, Math.min(2.6, 1 + (T - T0) * 0.16));
}

/** Pseudozufall aus einer Zahl (gleiches Bild bei jedem Zeichnen). */
function hash(i: number): number {
  const x = Math.sin(i * 91.17 + 3.3) * 10000;
  return x - Math.floor(x);
}

/** Phase einer Bewegung, die sich mit der Geschwindigkeit fortsetzt (ohne Sprünge bei Temperaturwechsel nicht exakt, reicht für die Anschauung). */
function wander(i: number, time: number, speed: number, r: number): { x: number; y: number } {
  const a = hash(i) * Math.PI * 2;
  const f1 = 0.6 + hash(i + 50) * 0.8;
  const f2 = 0.5 + hash(i + 90) * 0.9;
  const s = time * speed;
  return {
    x: Math.cos(a) * r * 0.55 + Math.sin(s * f1 + a) * r * 0.32,
    y: Math.sin(a * 1.3) * r * 0.5 + Math.cos(s * f2 + a * 2) * r * 0.3,
  };
}

/** Farbe für ein Teilchen nach seiner Ladung bzw. Art. */
export function particleColor(t: ChemTheme, label: string): string {
  if (label === 'H₂O') return t.series[5]!;
  if (label === 'Cu') return mixColor(t.series[3]!, '#8a3b12', 0.4);
  if (label === 'Cu²⁺') return t.series[0]!;
  if (label === 'Zn' || label === 'Mg') return mixColor(t.muted, '#ffffff', 0.3);
  if (label === 'H₂') return mixColor(t.bg, t.muted, 0.35);
  if (/[⁺]$/.test(label)) return t.series[1]!;
  if (/[⁻]$/.test(label)) return t.series[4]!;
  return t.series[2]!;
}

function ball(g: CanvasRenderingContext2D, t: ChemTheme, x: number, y: number, r: number, label: string): void {
  const sp = parseSpecies(label);
  if (sp && sp.kind === 'atom') {
    // Metallatome (Cu, Zn, Mg) in ihrer Metallfarbe
    const c = metalSurfaceColor(sp.symbol, t);
    drawSphereShadow(g, x, y, r, t.dark);
    drawSphere(g, x, y, r, c, { dark: t.dark });
    subText(g, label, x, y + 0.5, { size: Math.max(7.5, r * 0.75), family: t.font, weight: 700, color: labelColorOn(c, t), baseline: 'middle' });
    return;
  }
  if (drawSpecies(g, { label, x, y, radius: r, colors: atomColorsFor(t), theme: t, showLabel: r >= 8 })) return;
  const c = particleColor(t, label);
  drawSphere(g, x, y, r, c, { dark: t.dark });
  subText(g, label, x, y + 0.5, { size: Math.max(7.5, r * 0.75), family: t.font, weight: 700, color: labelColorOn(c, t), baseline: 'middle' });
}

/** Lupe zeichnen (Kreis in der Box) mit Beschriftung darunter. */
export function drawParticleLens(g: CanvasRenderingContext2D, box: Box, o: LensOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const R = Math.min(box.w, box.h - 30) / 2;
  if (R < 30) return;
  const cx = box.x + box.w / 2;
  const cy = box.y + R + 2;
  const speed = speedFactor(o.T, o.T0);
  const p = Math.max(0, Math.min(1, o.progress));
  g.save();
  // Glas und Wasser
  g.beginPath();
  g.arc(cx, cy, Math.max(0, R), 0, Math.PI * 2);
  g.fillStyle = mixColor(t.bg, t.series[5]!, t.dark ? 0.16 : 0.1);
  g.fill();
  g.save();
  g.clip();
  // Wassermoleküle als kleine V-Formen (Hintergrund)
  const nW = 18;
  for (let i = 0; i < nW; i++) {
    const q = wander(i, o.time, speed * 1.4, R);
    const x = cx + q.x;
    const y = cy + q.y;
    const a = o.time * speed * (hash(i + 7) - 0.5) * 3 + i;
    drawWaterMolecule(g, { x, y, radius: Math.max(4.5, R * 0.06), angle: a, colors: atomColorsFor(t), theme: t, alpha: 0.8 });
  }
  // Reaktionsteilchen
  const r = Math.max(8, R * 0.13);
  const from = o.reaction.particles.from;
  const to = o.reaction.particles.to;
  const kind = o.reaction.kind;
  if (kind === 'solid') {
    // Gitter unten, löst sich mit dem Umsatz auf; gelöste Ionen schwimmen
    const ions = to;
    const n = 12;
    const left = Math.round(n * (1 - p));
    const gx = cx - r * 2.2;
    const gy = cy + R * 0.45;
    for (let i = 0; i < left; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      ball(g, t, gx + col * r * 1.5, gy - row * r * 1.5, r * 0.8, ions[(i + row) % ions.length]!);
    }
    for (let i = 0; i < n - left; i++) {
      const q = wander(i + 30, o.time, speed, R * 0.85);
      ball(g, t, cx + q.x, cy + q.y - R * 0.1, r * 0.8, ions[i % ions.length]!);
    }
  } else {
    // Paare: Edukte wandeln sich mit dem Umsatz in Produkte um
    const n = 6;
    const done = Math.round(n * p);
    for (let i = 0; i < n; i++) {
      const q = wander(i + 60, o.time, speed, R * 0.8);
      const x = cx + q.x;
      const y = cy + q.y;
      if (i < done) {
        to.forEach((lab, j) => ball(g, t, x + (j - (to.length - 1) / 2) * r * 2.1, y, r * (lab === 'H₂O' ? 1 : 0.85), lab));
      } else {
        from.forEach((lab, j) => ball(g, t, x + (j - (from.length - 1) / 2) * r * 2.6, y + (j % 2 ? r * 0.6 : -r * 0.4), r * 0.85, lab));
      }
    }
  }
  g.restore();
  // Rand der Lupe
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  const trend = speed > 1.05 ? (de ? 'schneller' : 'faster') : speed < 0.95 ? (de ? 'langsamer' : 'slower') : de ? 'wie am Anfang' : 'as at the start';
  subText(g, de ? `Teilchen ${trend} (übertrieben)` : `Particles ${trend} (exaggerated)`, box.x + 2, cy + R + 13, { size: 10.5, family: t.font, weight: 600, color: t.muted, align: 'left', halo: t.bg, haloWidth: 3 });
}
