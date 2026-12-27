/** Räumliche Doppelhelix: Teile nach Tiefe sortiert von hinten nach vorn gezeichnet. */
import { mixColor, textOn } from '../../../sim-core';
import { baseColor, complementDna, type BioView, type DnaBase } from '../../../sim-core/bio';
import { ball, rod } from './common';
import { helixPoint, project, strandAngle, type Orientation, type Strand } from './model';

export type Part = 'aus' | 'phosphat' | 'zucker' | 'base';

export interface HelixSpec {
  orient: Orientation;
  /** Basen von Strang a, 5′→3′ in Achsenrichtung */
  seq: string;
  /** Bildpunkt der Mitte der Helix */
  cx: number;
  cy: number;
  /** Bildpunkte je Basenpaar entlang der Achse und Radius des Rückgrats */
  rise: number;
  radius: number;
  rot: number;
  windung: number;
  colors: readonly [string, string];
  phosphate?: string;
  letters?: boolean;
  /** hervorgehobener Baustein eines Nukleotids */
  part?: Part;
  /** eigene Lage der Rückgrate (z. B. an der Replikationsgabel) */
  at?: (strand: Strand, bp: number) => HelixPointPx;
  /** ab diesem Platz zeichnen (auch zwischen zwei Basenpaaren) */
  from?: number;
}

export interface HelixPointPx {
  x: number;
  y: number;
  d: number;
}

/** Bildpunkt eines Rückgrats am Platz `bp` (0 … seq.length − 1); `frac` = Anteil des Radius */
export function helixAt(s: HelixSpec, strand: Strand, bp: number, frac = 1): HelixPointPx {
  const mid = (s.seq.length - 1) / 2;
  const theta = strandAngle(strand, bp - mid, s.rot, s.windung);
  const q = project(helixPoint(theta, (bp - mid) * s.rise, s.radius * frac), s.orient);
  return { x: s.cx + q.x, y: s.cy - q.y, d: s.radius ? q.d / s.radius : 0 };
}

export function drawHelix(v: BioView, s: HelixSpec): void {
  const g = v.g;
  const n = s.seq.length;
  if (!n || !(s.radius > 0)) return;
  const partner = complementDna(s.seq);
  const part = s.part ?? 'aus';
  const items: { d: number; draw: () => void }[] = [];
  /** hintere Teile blasser, damit die Tiefe sichtbar wird */
  const shade = (c: string, d: number, focus: boolean) => mixColor(c, v.th.bg, Math.min(0.75, (1 - d) * 0.2 + (focus ? 0 : 0.6)));
  const thick = Math.max(2.5, s.radius * 0.17);
  const point = s.at ?? ((strand: Strand, bp: number) => helixAt(s, strand, bp));
  const start = s.from ?? -0.4;
  const STEP = 0.2;
  (['a', 'b'] as const).forEach((strand, k) => {
    for (let b = start; b < n - 0.6 - 1e-6; b += STEP) {
      const p = point(strand, b);
      const q = point(strand, b + STEP * 1.25);
      const d = (p.d + q.d) / 2;
      const color = shade(s.colors[k]!, d, part === 'aus' || part === 'zucker');
      items.push({ d, draw: () => rod(g, [p, q], thick * (1 + d * 0.16), color) });
    }
    if (s.phosphate) {
      const size = part === 'phosphat' ? 0.95 : 0.66;
      for (let i = 0; i < n; i++) {
        const at = i - 0.45 + (strand === 'b' ? 0.9 : 0);
        if (at < start) continue;
        const p = point(strand, at);
        const color = shade(s.phosphate, p.d, part === 'aus' || part === 'phosphat');
        items.push({ d: p.d + 0.04, draw: () => ball(g, p.x, p.y, thick * size * (1 + p.d * 0.16), color) });
      }
    }
  });
  const bar = Math.max(2, s.radius * 0.14);
  for (let i = Math.max(0, Math.ceil(start)); i < n; i++) {
    const bases = [s.seq[i] as DnaBase, partner[i] as DnaBase] as const;
    (['a', 'b'] as const).forEach((strand, k) => {
      const base = bases[k]!;
      const from = point(strand, i);
      // Mitte zwischen beiden Rückgraten
      const o = point(k ? 'a' : 'b', i);
      const mid = { x: (from.x + o.x) / 2, y: (from.y + o.y) / 2, d: (from.d + o.d) / 2 };
      const at = (t: number) => ({ x: from.x + (mid.x - from.x) * t, y: from.y + (mid.y - from.y) * t, d: from.d + (mid.d - from.d) * t });
      const focus = part === 'aus' || part === 'base';
      for (let j = 0; j < 2; j++) {
        // kleine Lücke zum Partner: dort liegen die Wasserstoffbrücken
        const p = at(j / 2);
        const q = at(j ? 0.95 : 0.54);
        const d = (p.d + q.d) / 2;
        const color = shade(baseColor(v.th, base), d, focus);
        items.push({ d, draw: () => rod(g, [p, q], bar * (1 + d * 0.16), color, j ? 'round' : 'butt') });
      }
      const m = at(0.52);
      if (s.letters && focus && Math.hypot(mid.x - from.x, mid.y - from.y) > 22) {
        items.push({
          d: m.d + 0.1,
          draw: () => {
            const c = baseColor(v.th, base);
            const r = Math.max(7, bar * 0.62);
            ball(g, m.x, m.y, r, c);
            g.save();
            g.fillStyle = textOn(c, v.th);
            g.font = `700 ${Math.round(r * 1.35)}px ${v.th.font}`;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText(base, m.x, m.y + 0.5);
            g.restore();
          },
        });
      }
    });
  }
  items.sort((a, b) => a.d - b.d);
  for (const it of items) it.draw();
}
