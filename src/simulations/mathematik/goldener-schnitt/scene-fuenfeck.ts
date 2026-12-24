/** Ansicht „Fünfeck“: Diagonale und Seite, Teilung der Diagonalen, goldene Dreiecke. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, chip, dot, footer, len, line, polygon, table, text, titleRow, veilCard, type Base, type Message, type Txt, type View, L } from './common';
import { angleAt, dist, goldenTriangles, lerp, pentagon, PHI, type Pt } from './model';
import { drawTiles } from './tiles';

export type PentagonView = 'diagonale' | 'teilung' | 'dreieck' | 'stern';

export interface PentaState {
  view: PentagonView;
  /** Seitenlänge in cm */
  side: number;
  /** Stufe bei Dreiecken und Sternen */
  level: number;
}

export const PENTA_NAMES: Record<PentagonView, Txt> = {
  diagonale: L('Diagonale und Seite', 'Diagonal and side'),
  teilung: L('Die Diagonalen teilen sich golden', 'The diagonals divide each other'),
  dreieck: L('Goldenes Dreieck (36°, 72°, 72°)', 'Golden triangle (36°, 72°, 72°)'),
  stern: L('Stern im Stern', 'Star inside a star'),
};

export interface PentaValue {
  name: Txt;
  value: number;
  unit: 'cm' | '°' | '';
}

/** Werte zu den Ansichten, alle aus Koordinaten gemessen. */
export function pentaData(s: PentaState): PentaValue[] {
  const p = pentagon(1);
  const k = s.side / p.side;
  const d = p.diagonal * k;
  if (s.view === 'diagonale') {
    return [
      { name: L('Seite a', 'side a'), value: s.side, unit: 'cm' },
      { name: L('Diagonale d', 'diagonal d'), value: d, unit: 'cm' },
      { name: L('d : a', 'd : a'), value: d / s.side, unit: '' },
      { name: L('Innenwinkel', 'interior angle'), value: angleAt(p.v[4]!, p.v[0]!, p.v[1]!), unit: '°' },
      { name: L('Sternspitze', 'star tip'), value: angleAt(p.v[2]!, p.v[0]!, p.v[3]!), unit: '°' },
    ];
  }
  if (s.view === 'teilung') {
    // Diagonale 1–3 wird von Ecke 1 aus in den inneren Punkten geteilt
    const long = dist(p.v[1]!, p.inner[4]!);
    const rest = dist(p.inner[4]!, p.v[3]!);
    const big = Math.max(long, rest) * k;
    const small = Math.min(long, rest) * k;
    return [
      { name: L('Diagonale d', 'diagonal d'), value: d, unit: 'cm' },
      { name: L('großer Teil', 'larger part'), value: big, unit: 'cm' },
      { name: L('kleiner Teil', 'smaller part'), value: small, unit: 'cm' },
      { name: L('groß : klein', 'large : small'), value: big / small, unit: '' },
      { name: L('d : groß', 'd : large'), value: d / big, unit: '' },
    ];
  }
  if (s.view === 'dreieck') {
    const t = goldenTriangles(s.level, s.side)[s.level - 1]!;
    const [top, l, rr] = t.tri;
    return [
      { name: L('Basis', 'base'), value: dist(l, rr), unit: 'cm' },
      { name: L('Schenkel', 'leg'), value: dist(top, l), unit: 'cm' },
      { name: L('Schenkel : Basis', 'leg : base'), value: dist(top, l) / dist(l, rr), unit: '' },
      { name: L('Spitzenwinkel', 'apex angle'), value: angleAt(l, top, rr), unit: '°' },
      { name: L('Basiswinkel', 'base angle'), value: angleAt(top, l, rr), unit: '°' },
    ];
  }
  const shrink = 1 / PHI ** 2;
  const out: PentaValue[] = [];
  for (let i = 0; i < s.level; i++) {
    out.push({ name: L(`Diagonale ${i + 1}`, `diagonal ${i + 1}`), value: d * shrink ** i, unit: 'cm' });
  }
  return out;
}

export function pentaMessage(b: Base, s: PentaState): Message {
  if (b.veiled) return { text: b.say('Miss und vergleiche die farbigen Strecken.', 'Measure and compare the coloured segments.'), tone: 'info' };
  switch (s.view) {
    case 'diagonale':
      return { text: b.say('Im regelmäßigen Fünfeck gilt Diagonale : Seite = φ.', 'In a regular pentagon diagonal : side = φ.'), tone: 'ok' };
    case 'teilung':
      return { text: b.say('Jede Diagonale wird von zwei anderen im goldenen Schnitt geteilt.', 'Each diagonal is divided by two others in the golden ratio.'), tone: 'ok' };
    case 'dreieck':
      return { text: b.say('Die Winkelhalbierende schneidet ein kleineres goldenes Dreieck ab. Das geht immer weiter.', 'The angle bisector cuts off a smaller golden triangle. This goes on forever.'), tone: 'info' };
    default:
      return { text: b.say('Im inneren Fünfeck entsteht wieder ein Stern. Jede Stufe ist um den Faktor φ² kleiner.', 'The inner pentagon holds another star. Each level is smaller by the factor φ².'), tone: 'info' };
  }
}

export function pentaResult(b: Base, s: PentaState): string {
  const d = pentaData(s);
  return d.map((x) => `${x.name[b.lang]}: ${b.fmt.fixed(x.value, x.unit === '°' ? 0 : 3)}${x.unit === '°' ? '°' : x.unit ? ' ' + x.unit : ''}`).join('; ');
}

export function drawPentagon(v: View, r: Rect, s: PentaState): void {
  const bottom = footer(v, r, pentaMessage(v, s));
  titleRow(v, PENTA_NAMES[s.view][v.lang], r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, s.view === 'dreieck' ? ['zirkel', 'lineal'] : ['apfelquer', 'seestern']);
  const m = a.main;
  const tableH = v.compact ? 122 : 118;
  const fig: Rect = { x: m.x, y: m.y + 4, w: m.w, h: m.h - tableH - 8 };
  if (s.view === 'dreieck') triangles(v, fig, s);
  else figure(v, fig, s);
  values(v, { x: m.x, y: m.y + m.h - tableH, w: m.w, h: tableH }, s);
}

function values(v: View, r: Rect, s: PentaState): void {
  if (v.veiled) {
    veilCard(v, r);
    return;
  }
  const data = pentaData(s);
  table(v, r, [
    { head: v.say('Größe', 'quantity'), cells: data.map((x) => x.name[v.lang]) },
    { head: v.say('Wert', 'value'), cells: data.map((x) => (x.unit === '°' ? `${v.fmt.fixed(x.value, 0)}°` : x.unit ? len(v, x.value, x.unit) : v.fmt.fixed(x.value, 3))) },
  ], -1, 19);
}

function figure(v: View, r: Rect, s: PentaState): void {
  const th = v.th;
  const R = Math.min((r.w - 40) / 1.91, (r.h - 30) / 1.81);
  if (R < 30) return;
  const p = pentagon(R);
  const cx = r.x + r.w / 2;
  const cy = r.y + 18 + R;
  const P = ([x, y]: Pt): [number, number] => [cx + x, cy + y];
  polygon(v, p.v.map(P), { stroke: th.text, width: 2.5, fill: withAlpha(th.series[0]!, 0.07) });
  const star = (pts: Pt[], color: string, width: number) => pts.forEach((q, i) => line(v, P(q), P(pts[(i + 2) % 5]!), color, width));
  star(p.v, withAlpha(th.series[3]!, 0.8), 1.6);
  if (s.view === 'diagonale') {
    line(v, P(p.v[0]!), P(p.v[1]!), th.series[1]!, 6);
    line(v, P(p.v[1]!), P(p.v[3]!), th.series[2]!, 4);
    const mid = lerp(p.v[0]!, p.v[1]!, 0.5);
    chip(v, 'a', cx + mid[0] * 1.17, cy + mid[1] * 1.17, { color: th.series[1]!, size: 15 });
    const dm = lerp(p.v[1]!, p.v[3]!, 0.5);
    chip(v, 'd', cx + dm[0] * 1.32 + 6, cy + dm[1] * 1.32 + 4, { color: th.series[2]!, size: 15 });
  } else if (s.view === 'teilung') {
    const a = p.v[1]!;
    const b = p.v[3]!;
    const x = p.inner[4]!;
    line(v, P(a), P(x), th.series[2]!, 6);
    line(v, P(x), P(b), th.series[1]!, 6);
    dot(v, ...P(x), 6, th.text, true);
    const big = dist(a, x) > dist(x, b);
    const m1 = lerp(a, x, 0.5);
    const m2 = lerp(x, b, 0.5);
    chip(v, big ? v.say('groß', 'large') : v.say('klein', 'small'), cx + m1[0] * 1.3 + 8, cy + m1[1] * 1.3, { color: th.series[2]!, size: 13 });
    chip(v, big ? v.say('klein', 'small') : v.say('groß', 'large'), cx + m2[0] * 1.3 + 8, cy + m2[1] * 1.3, { color: th.series[1]!, size: 13 });
  } else {
    let pts = p.v;
    for (let i = 1; i < s.level; i++) {
      pts = innerOf(pts);
      polygon(v, pts.map(P), { stroke: th.series[i % 5]!, width: 1.8 });
      star(pts, withAlpha(th.series[i % 5]!, 0.85), 1.3);
    }
  }
}

/** Inneres Fünfeck (Schnittpunkte der Diagonalen) zu beliebigen Ecken. */
export function innerOf(v: readonly Pt[]): Pt[] {
  const unit = pentagon(1);
  const r = dist(v[0]!, [0, 0]);
  const rot = Math.atan2(v[0]![1], v[0]![0]) - Math.atan2(unit.v[0]![1], unit.v[0]![0]);
  return unit.inner.map(([x, y]) => [r * (x * Math.cos(rot) - y * Math.sin(rot)), r * (x * Math.sin(rot) + y * Math.cos(rot))] as Pt);
}

function triangles(v: View, r: Rect, s: PentaState): void {
  const th = v.th;
  const all = goldenTriangles(s.level, 1);
  const first = all[0]!.tri;
  const hUnit = -first[0][1];
  const scale = Math.min((r.w - 60) / 1, (r.h - 36) / hUnit);
  if (scale < 30) return;
  const cx = r.x + r.w / 2;
  const by = r.y + r.h - 18;
  const P = ([x, y]: Pt): [number, number] => [cx + x * scale, by + y * scale];
  all.forEach((t, i) => {
    polygon(v, t.tri.map(P), { stroke: th.series[i % 5]!, width: i === s.level - 1 ? 3.2 : 1.6, fill: withAlpha(th.series[i % 5]!, i === s.level - 1 ? 0.22 : 0.06) });
    const [, l] = t.tri;
    line(v, P(l), P(t.d), withAlpha(th.text, 0.6), 1.2, [5, 4]);
  });
  const [top, l, rr] = first;
  const t0 = P(top);
  chip(v, '36°', t0[0], t0[1] - 12, { size: 13 });
  chip(v, '72°', P(l)[0] - 22, P(l)[1] - 8, { size: 13 });
  chip(v, '72°', P(rr)[0] + 22, P(rr)[1] - 8, { size: 13 });
  text(v, v.say(`Stufe ${s.level}`, `level ${s.level}`), r.x + 6, r.y + 14, { size: 13, weight: 700, color: th.muted });
}
