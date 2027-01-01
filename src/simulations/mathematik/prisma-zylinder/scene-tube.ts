/** Hohlzylinder: liegendes Rohr, Querschnitt als Kreisring und die Rechnung bis zur Masse. */
import type { Rect } from '../../../sim-core';
import type { Card } from '../../../sim-core/math';
import type { MaterialId, tube } from './model';
import { dim, ellipse, glue, label, line, lyingTube, tone, type View } from './ui';

export type Tube = ReturnType<typeof tube>;

export const materialColor = (v: View, m: MaterialId): string =>
  m === 'stahl' ? v.th.series[5]! : m === 'kupfer' ? v.th.series[1]! : m === 'beton' ? v.th.muted : v.th.series[0]!;

export const MATERIAL_NAMES: Record<MaterialId, { de: string; en: string }> = {
  stahl: { de: 'Stahl', en: 'steel' },
  kupfer: { de: 'Kupfer', en: 'copper' },
  beton: { de: 'Beton', en: 'concrete' },
  kunststoff: { de: 'Kunststoff', en: 'plastic' },
};

export function drawTube(v: View, r: Rect, t: Tube, material: MaterialId): void {
  const g = v.g;
  const color = materialColor(v, material);
  const wide = r.w > r.h * 1.35;
  const a: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.6, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.52 };
  const b: Rect = wide ? { x: r.x + a.w, y: r.y, w: r.w - a.w, h: r.h } : { x: r.x, y: r.y + a.h, w: r.w, h: r.h - a.h };
  // Rohr: Durchmesser groß, die Länge so, wie sie zum Radius passt (bei langen Rohren gekürzt)
  const ratio = Math.max(1.2, Math.min(3.4, t.h / (2 * t.ra)));
  const R = Math.max(0, Math.min((a.w - 50) / (2 * ratio + 0.7), (a.h - 80) / 2));
  const len = 2 * R * ratio;
  const x0 = a.x + (a.w - len) / 2;
  const cy = a.y + a.h / 2;
  const inner = (R * t.ri) / t.ra;
  label(v, `${v.say('Rohr aus', 'Tube made of')} ${MATERIAL_NAMES[material][v.lang]}`, a.x + a.w / 2, a.y + 16, { size: 14, weight: 700, maxW: a.w - 8 });
  lyingTube(v, x0, x0 + len, cy, R, inner, color);
  dim(v, [x0, cy + R], [x0 + len, cy + R], `h = ${v.fmt.num(t.h, 0)} cm`, [0, 14], { size: 13.5 });
  // Querschnitt
  const rb = Math.max(0, Math.min(b.w / 2 - 66, b.h / 2 - 34));
  const cx = b.x + b.w / 2;
  const by = b.y + b.h / 2 + 8;
  const ri = (rb * t.ri) / t.ra;
  label(v, v.say('Querschnitt: Kreisring', 'Cross-section: ring'), cx, by - rb - 18, { size: 14, weight: 700, maxW: b.w - 8 });
  g.save();
  g.beginPath();
  ellipse(g, cx, by, rb, rb);
  ellipse(g, cx, by, ri, ri, Math.PI * 2, 0, true);
  g.fillStyle = tone(color, v.th.dark ? -0.15 : 0.35);
  g.fill('evenodd');
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  g.beginPath();
  ellipse(g, cx, by, rb, rb);
  g.stroke();
  g.beginPath();
  ellipse(g, cx, by, ri, ri);
  g.stroke();
  g.restore();
  // Radien als Pfeile aus der Mitte, Beschriftung außerhalb des Rings
  const ray = (angle: number, len: number, text: string, color: string) => {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    line(v, [cx, by], [cx + dx * len, by + dy * len], color, 2.4);
    line(v, [cx + dx * len, by + dy * len], [cx + dx * (rb + 10), by + dy * (rb + 10)], color, 1, [3, 3]);
    label(v, text, cx + dx * (rb + 16), by + dy * (rb + 16), { size: 13.5, align: dx > 0 ? 'left' : 'right', color });
  };
  ray(-0.55, rb, `R = ${v.fmt.num(t.ra, 1)} cm`, v.th.text);
  ray(Math.PI - 0.55, ri, `r = ${v.fmt.num(t.ri, 1)} cm`, v.th.text);
  g.fillStyle = v.th.text;
  g.beginPath();
  ellipse(g, cx, by, 2.5, 2.5);
  g.fill();
}

export function tubeCards(v: View, t: Tube, material: MaterialId, wide: boolean): Card[] {
  const num = (x: number, d = 2) => v.fmt.num(x, d);
  const q = (head: string, value: number, unit: string, d = 1) => (v.veiled ? `${head} = ?` : glue(`${head} ${v.fmt.rel(value, d)} ${num(value, d)} ${unit}`));
  const ring = Math.PI * (t.ra * t.ra - t.ri * t.ri);
  const kg = t.mass / 1000;
  const ringRows = [
    { text: glue(`G = π · (R² − r²) = π · (${num(t.ra)}² − ${num(t.ri)}²)`) },
    { text: q('G', ring, 'cm²', 2), big: true },
  ];
  const massRows = [
    { text: q('V = G · h', t.volume, 'cm³'), dot: v.th.series[0]! },
    { text: glue(`m = V · ${num(t.density, 1)} g/cm³`) },
    { text: q('m', kg, 'kg', 2), big: true },
  ];
  if (!wide) return [{ title: v.say('Hohlzylinder', 'Hollow cylinder'), color: v.th.series[0]!, rows: [ringRows[0]!, massRows[0]!, massRows[2]!] }];
  return [
    { title: v.say('Außen minus Loch', 'Outside minus hole'), color: v.th.series[0]!, rows: ringRows },
    { title: `${v.say('Masse', 'Mass')}: ${MATERIAL_NAMES[material][v.lang]}`, color: v.th.series[3]!, rows: massRows },
    {
      title: v.say('Vergleich', 'Comparison'),
      color: v.th.series[1]!,
      optional: true,
      rows: [{ text: q(v.say('Voller Stab', 'Solid rod'), (t.outer * t.density) / 1000, 'kg', 2) }, { text: q(v.say('Ersparnis durch das Loch', 'Saved by the hole'), (100 * t.hole) / t.outer, '%', 0) }],
    },
  ];
}
