/** Teilchen der Simulation: je eigene Form und Farbe, in allen Ansichten gleich. */
import { roundRect, withAlpha } from '../../../sim-core';
import { legend, measure, wrap, type LegendItem, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';

export type ParticleId = 'glucose' | 'insulin' | 'glukagon' | 'adrenalin' | 'thyroxin';

export const particleColor = (v: PanelView, id: ParticleId): string =>
  v.th.series[{ glucose: 3, insulin: 0, glukagon: 2, adrenalin: 4, thyroxin: 5 }[id]]!;

/** Glucose Sechseck, Insulin Raute, Glucagon Dreieck, Adrenalin Kugel mit Ring, Thyroxin Stäbchen */
export function drawParticle(v: PanelView, id: ParticleId, x: number, y: number, r: number, alpha = 1): void {
  const g = v.g;
  const c = particleColor(v, id);
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  if (id === 'glucose') {
    for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos((i * Math.PI) / 3 + Math.PI / 6) * r, y + Math.sin((i * Math.PI) / 3 + Math.PI / 6) * r);
    g.closePath();
  } else if (id === 'insulin') {
    g.moveTo(x, y - r * 1.25);
    g.lineTo(x + r * 1.1, y);
    g.lineTo(x, y + r * 1.25);
    g.lineTo(x - r * 1.1, y);
    g.closePath();
  } else if (id === 'glukagon') {
    g.moveTo(x, y - r * 1.2);
    g.lineTo(x + r * 1.15, y + r * 0.85);
    g.lineTo(x - r * 1.15, y + r * 0.85);
    g.closePath();
  } else if (id === 'adrenalin') g.arc(x, y, r, 0, Math.PI * 2);
  else roundRect(g, x - r * 1.3, y - r * 0.6, r * 2.6, r * 1.2, r * 0.6);
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = mixColor(c, v.th.dark ? '#ffffff' : '#000000', 0.4);
  g.lineWidth = 1;
  g.stroke();
  if (id === 'adrenalin') {
    g.beginPath();
    g.arc(x, y, r * 0.45, 0, Math.PI * 2);
    g.strokeStyle = withAlpha('#ffffff', 0.9);
    g.lineWidth = Math.max(1, r * 0.25);
    g.stroke();
  }
  g.restore();
}

export const particleName = (v: PanelView, id: ParticleId): string => v.tr(`p_${id}`);

export const particleItems = (v: PanelView, ids: readonly ParticleId[]): LegendItem[] =>
  ids.map((id) => ({ text: particleName(v, id), icon: (x: number, y: number) => drawParticle(v, id, x, y, 5.5) }));

export function particleLegend(v: PanelView, ids: readonly ParticleId[], x: number, y: number, w: number, draw = true): number {
  return legend(v, particleItems(v, ids), x, y, w, draw);
}

/** Name mit Trennstellen (weiches Trennzeichen): nur trennen, wenn er nicht in die Breite passt. */
export function nameLines(v: PanelView, name: string, w: number, size: number): string[] {
  const plain = name.split('\u00ad').join('');
  if (measure(v, plain, size, 700) <= w || !name.includes('\u00ad')) return wrap(v, plain, w, size, 700);
  const lines: string[] = [];
  let cur = '';
  const parts = name.split('\u00ad');
  parts.forEach((part, i) => {
    const next = cur + part;
    if (cur && measure(v, `${next}${i < parts.length - 1 ? '-' : ''}`, size, 700) > w) {
      lines.push(`${cur}-`);
      cur = part;
    } else cur = next;
  });
  lines.push(cur);
  return lines;
}
