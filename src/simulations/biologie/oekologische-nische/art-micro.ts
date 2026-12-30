/** Pantoffeltierchen unter dem Mikroskop, Vorderende rechts, Feld 100 × 50; Modellfarben. */
import { ell, fill, line, rad, rnd, type G } from './art-util';
import type { SpeciesId } from './model';

const SHAPES: Record<SpeciesId, { d: string; fill: readonly string[]; edge: string }> = {
  aurelia: { d: 'M90 24C92 14 80 10 66 12C50 14 46 18 32 19C18 20 10 22 10 27C11 34 28 38 46 37C66 37 88 34 90 24Z', fill: ['#d7ecff', '#8fc0ee', '#5a93cc'], edge: '#3f73a8' },
  caudatum: { d: 'M96 23C96 14 82 9 68 11C52 13 46 19 30 20C16 21 4 25 4 27C6 31 20 36 40 37C64 39 94 35 96 23Z', fill: ['#ffe6cf', '#f4b27a', '#d9823f'], edge: '#a85a22' },
  bursaria: { d: 'M88 22C86 10 70 6 52 8C32 10 14 18 14 28C16 40 36 44 56 42C76 40 90 34 88 22Z', fill: ['#e2f6d6', '#9ed481', '#62a845'], edge: '#3f7a2a' },
};

export function drawParamecium(g: G, id: SpeciesId, phase = 0): void {
  const s = SHAPES[id];
  const path = new Path2D(s.d);
  // Wimpern rund um den Körper
  g.save();
  g.strokeStyle = s.edge;
  g.lineWidth = 1;
  g.setLineDash([1.2, 2.4]);
  g.lineDashOffset = phase * 4;
  g.save();
  g.translate(50, 25);
  g.scale(1.09, 1.2);
  g.translate(-50, -25);
  g.lineWidth = 3.4;
  g.stroke(path);
  g.restore();
  g.restore();
  fill(g, s.d, rad(g, 52, 24, 46, s.fill));
  line(g, s.d, s.edge, 1.4);
  // Mundbucht, Zellkern und Bläschen
  line(g, 'M70 17Q56 24 50 32', s.edge, 1.6);
  ell(g, 45, 24, 8, 5.5, 'rgba(70,40,90,0.45)', -0.2);
  for (const [x, y] of [[26, 27], [74, 25]] as const) {
    ell(g, x, y, 3.4, 3.4, 'rgba(255,255,255,0.75)');
    ell(g, x, y, 1.4, 1.4, s.fill[1]!);
  }
  if (id === 'bursaria') {
    // grün: Algen leben in der Zelle
    for (let i = 0; i < 26; i++) ell(g, 22 + rnd(i, 5) * 58, 13 + rnd(i, 6) * 25, 1.9, 1.7, '#2f7d22');
  } else for (let i = 0; i < 12; i++) ell(g, 18 + rnd(i, 7) * 62, 18 + rnd(i, 8) * 16, 1.2, 1.1, 'rgba(255,255,255,0.55)');
}
