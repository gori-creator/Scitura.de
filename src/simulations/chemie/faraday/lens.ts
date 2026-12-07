/**
 * Teilchen-Lupe am Minuspol des Coulometers: Cu²⁺-Ionen wandern zur
 * Kathode, nehmen dort je zwei Elektronen auf und werden zu Kupferatomen.
 * Die Zahl der Atomlagen wächst mit der abgeschiedenen Masse.
 */
import { subText, withAlpha } from '../../../sim-core';
import { metalSurfaceColor, mixColor, type ChemTheme } from '../../../sim-core/chem';
import { hash01 } from './apparatus';
import type { Box, Lang } from './util';

export interface LensOptions {
  theme: ChemTheme;
  lang: Lang;
  /** Elektronen je Ion (Wertigkeit). */
  z: number;
  /** Ion und Atom als Text, z. B. „Cu²⁺“, „Cu“. */
  ion: string;
  atom: string;
  /** Abgeschiedener Anteil 0–1 (Zahl der neuen Atomlagen). */
  coat: number;
  /** Strom fließt. */
  flowing: boolean;
  time: number;
}

/** Neue Atomlagen auf der Kathode (0–3) aus dem Anteil. */
export function lensLayers(coat: number): number {
  return Math.max(0, Math.min(3, Math.floor(Math.max(0, coat) * 3 + 1e-9)));
}

/**
 * Lage eines wandernden Ions (0 = weit in der Lösung, 1 = an der Oberfläche).
 * Wiederholbar aus Zeit und Nummer.
 */
export function ionPhase(time: number, i: number, rate: number): number {
  const v = time * rate + hash01(i * 7 + 3);
  return v - Math.floor(v);
}

export function drawDepositLens(g: CanvasRenderingContext2D, box: Box, o: LensOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const R = Math.min(box.w, box.h) / 2 - 4;
  if (R < 30) return;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const a = Math.max(5, R * 0.11);
  const metal = metalSurfaceColor(o.atom, t);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = mixColor(t.bg, '#3d7cc9', t.dark ? 0.22 : 0.14);
  g.fill();
  g.clip();
  // Kathode links: Metallgitter
  const wall = cx - R * 0.45;
  g.fillStyle = withAlpha(metal, 0.35);
  g.fillRect(cx - R, cy - R, wall - (cx - R), 2 * R);
  const rows = Math.ceil((2 * R) / (2 * a)) + 1;
  for (let col = 0; col * 2 * a < wall - (cx - R) + a; col++) {
    for (let r = 0; r < rows; r++) {
      const x = wall - a - col * 2 * a;
      const y = cy - R + r * 2 * a + (col % 2) * a;
      atomDisc(g, x, y, a * 0.95, metal, t);
    }
  }
  // Neue Lagen (abgeschieden) mit Rand
  const layers = lensLayers(o.coat);
  for (let l = 0; l < layers; l++) {
    for (let r = 0; r < rows; r++) {
      const x = wall + a + l * 2 * a;
      const y = cy - R + r * 2 * a + ((l + 1) % 2) * a;
      atomDisc(g, x, y, a * 0.95, metal, t, true);
    }
  }
  const surface = wall + layers * 2 * a;
  // Elektronen in der Kathode (kommen vom Minuspol)
  if (o.flowing) {
    for (let i = 0; i < 6; i++) {
      const ph = ionPhase(o.time * 0.6, i + 20, 0.5);
      const y = cy - R * 0.8 + ph * R * 1.6;
      const x = wall - a * (1 + 2 * (i % 2));
      electron(g, x, y, Math.max(3, a * 0.45), t);
    }
  }
  // Ionen in der Lösung wandern zur Oberfläche
  const n = 7;
  for (let i = 0; i < n; i++) {
    const y = cy - R * 0.75 + (i + 0.5) * ((R * 1.5) / n);
    const ph = o.flowing ? ionPhase(o.time, i, 0.18) : hash01(i * 7 + 3) * 0.7;
    const x = cx + R * 0.95 - ph * (cx + R * 0.95 - surface - a);
    const r = a * 1.05;
    g.fillStyle = withAlpha(t.series[0]!, 0.85);
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    subText(g, `${o.z}+`, x, y, { size: Math.max(7, r * 0.9), family: t.font, weight: 800, color: '#ffffff', baseline: 'middle' });
    // Kurz vor der Oberfläche: z Elektronen springen herüber
    if (o.flowing && ph > 0.82) for (let k = 0; k < o.z; k++) electron(g, x - r - 3 - k * 6, y + (k - (o.z - 1) / 2) * 6, Math.max(2.5, a * 0.38), t);
  }
  g.restore();
  // Rand und Beschriftung
  g.save();
  g.strokeStyle = t.text;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  subText(g, de ? `Lupe: ${o.ion} + ${o.z} e⁻ → ${o.atom}` : `Lens: ${o.ion} + ${o.z} e⁻ → ${o.atom}`, cx, box.y + box.h + 2, { size: 11, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 3 });
  subText(g, de ? 'Kathode' : 'Cathode', cx - R * 0.72, cy - R * 0.6, { size: 10, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 3 });
}

function atomDisc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, t: ChemTheme, fresh = false): void {
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.45));
  grad.addColorStop(1, mixColor(color, '#000000', 0.2));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  if (fresh) {
    g.strokeStyle = t.series[3]!;
    g.lineWidth = 1.2;
    g.stroke();
  }
}

function electron(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: ChemTheme): void {
  g.fillStyle = t.series[4] ?? t.series[0]!;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  subText(g, '−', x, y - 0.5, { size: Math.max(6, r * 1.6), family: t.font, weight: 800, color: t.bg, baseline: 'middle' });
}
