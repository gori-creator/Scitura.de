/** „Einheiten“: Würfel im Würfel mit Vergleichsgegenständen im selben Maßstab. */
import { mixColor, roundRect, type Rect } from '../../../sim-core';
import type { Card, Row } from '../../../sim-core/math';
import { cubeCell } from './model';
import { cubes, DX, DY, facePts, label, path, project, solid, tone, type Proj, type View } from './ui';

export interface UnitsState {
  /** 'cm': 1 cm³ in 1 dm³; 'dm': 1 dm³ in 1 m³ */
  step: 'cm' | 'dm';
  /** eingefüllte kleine Würfel */
  count: number;
}

export const UNIT_STAGES = { eins: 1, reihe: 10, schicht: 100, voll: 1000 } as const;

function milk(v: View, p: Proj, x: number): void {
  // Milchpackung: 7 cm × 7 cm, etwa 20 cm hoch (bzw. dieselbe Form in dm)
  const k = 1;
  const w = 0.7 * 10 * k;
  const g = v.g;
  const scale = p.s;
  const white = v.th.dark ? '#d6dde8' : '#f4f6fa';
  const q = { s: scale, ox: p.ox + x * scale, oy: p.oy };
  solid(v, q, white, 0, 0, 0, w, w, 18);
  // Giebel
  const g1 = [project(q, 0, 0, 18), project(q, w, 0, 18), project(q, w, w / 2, 21), project(q, 0, w / 2, 21)];
  const g2 = [project(q, w, 0, 18), project(q, w, w, 18), project(q, w, w / 2, 21)];
  g.save();
  g.lineWidth = 1.2;
  g.strokeStyle = tone(white, -0.4);
  for (const [pts, shade] of [[g1, 0.0], [g2, -0.15]] as const) {
    path(g, pts);
    g.fillStyle = tone(v.th.series[0]!, shade);
    g.fill();
    g.stroke();
  }
  path(g, facePts(q, 'front', 0, 0, 3, w, w, 9));
  g.fillStyle = v.th.series[0]!;
  g.fill();
  g.restore();
  const [cx, cy] = project(q, w / 2, 0, 7.5);
  label(v, v.say('Milch', 'Milk'), cx, cy, { size: Math.max(10, Math.min(14, scale * 1.6)), color: v.th.text });
}

function die(v: View, p: Proj, x: number): void {
  const e = 1.6;
  const q = { s: p.s, ox: p.ox + x * p.s, oy: p.oy };
  solid(v, q, v.th.dark ? '#d6dde8' : '#f4f6fa', 0, 0, 0, e, e, e);
  const g = v.g;
  g.save();
  g.fillStyle = v.th.series[1]!;
  for (const [a, b] of [[0.25, 0.75], [0.5, 0.5], [0.75, 0.25]] as const) {
    const [px, py] = project(q, e * a, 0, e * b);
    g.beginPath();
    g.arc(px, py, Math.max(1, p.s * 0.14), 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function table(v: View, p: Proj, x: number): void {
  // Tisch: 12 dm breit, 6 dm tief, 7,5 dm hoch
  const q = { s: p.s, ox: p.ox + x * p.s, oy: p.oy };
  const wood = mixColor(v.th.series[3]!, v.th.dark ? '#000000' : '#ffffff', 0.25);
  for (const [lx, ld] of [[0.4, 5.1], [10.9, 5.1], [0.4, 0.2], [10.9, 0.2]] as const) solid(v, q, tone(wood, -0.2), lx, ld, 0, 0.7, 0.7, 7);
  solid(v, q, wood, 0, 0, 7, 12, 6, 0.6);
}

export function drawUnits(v: View, r: Rect, st: UnitsState): void {
  if (r.w < 80 || r.h < 80) return;
  const cm = st.step === 'cm';
  const E = 10;
  const big = E * (1 + DX);
  const bigH = E * (1 + DY);
  // Breite (in kleinen Einheiten) der Nachbarn links und rechts
  const leftW = cm ? 7 * (1 + DX) : 12 + DX * 6;
  const rightW = cm ? 4 : 0.7 * (1 + DX) + 2.6;
  const gap = 2.6;
  const total = leftW + gap + big + gap + rightW;
  const height = cm ? 21 + DY * 3.5 : bigH;
  const s = Math.max(0, Math.min((r.w - 16) / total, (r.h - 66) / Math.max(height, bigH + 2)));
  const x0 = r.x + (r.w - total * s) / 2;
  const floor = r.y + (r.h + height * s) / 2 - 2;
  const g = v.g;
  g.save();
  g.fillStyle = v.th.dark ? 'rgba(148,163,184,0.16)' : 'rgba(100,116,139,0.13)';
  roundRect(g, r.x + 4, floor - 2, r.w - 8, 7, 3);
  g.fill();
  g.restore();
  const base: Proj = { s, ox: x0, oy: floor };
  if (cm) milk(v, base, 0);
  else table(v, base, 0);

  const p: Proj = { s, ox: x0 + (leftW + gap) * s, oy: floor };
  const accent = v.th.series[3]!;
  const color = (k: number) => (k === 0 ? v.th.series[1]! : k < E ? accent : k < E * E ? v.th.series[0]! : Math.floor(k / 100) % 2 ? v.th.series[5]! : v.th.series[0]!);
  const index = (x: number, d: number, z: number) => z * 100 + d * 10 + x;
  solid(v, p, v.th.muted, 0, 0, 0, E, E, E, { ghost: true });
  // Bodenraster, damit man die leeren Plätze sieht
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i <= E; i++) {
    const a = project(p, i, 0, 0);
    const b = project(p, i, E, 0);
    const c = project(p, 0, i, 0);
    const d = project(p, E, i, 0);
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.moveTo(c[0], c[1]);
    g.lineTo(d[0], d[1]);
  }
  g.stroke();
  g.restore();
  cubes(v, p, [E, E, E], (x, d, z) => index(x, d, z) < st.count, (x, d, z) => color(index(x, d, z)));
  // Kantenmaß der großen Box
  label(v, cm ? '10 cm = 1 dm' : '10 dm = 1 m', p.ox + (E * s) / 2, floor + 16, { size: 13, weight: 750 });
  label(v, cm ? '1 dm³' : '1 m³', p.ox + (big * s) / 2, floor - bigH * s - 13, { size: 15, weight: 800 });
  // roter Einheitswürfel mit Schild
  if (st.count > 0) {
    const c = cubeCell(st.count - 1, E, E);
    void c;
  }
  const right: Proj = { s, ox: p.ox + (big + gap) * s, oy: floor };
  if (cm) {
    die(v, right, 0.8);
    label(v, v.say('Spielwürfel', 'Die'), right.ox + 2 * s, floor - 3.4 * s - 16, { size: 12, maxW: Math.max(60, rightW * s + 20) });
    label(v, `${v.fmt.num(1.6)} cm`, right.ox + 2 * s, floor + 16, { size: 12, color: v.th.muted });
    label(v, v.say('1 Liter', '1 litre'), base.ox + (leftW * s) / 2, floor + 16, { size: 12, color: v.th.muted });
  } else {
    // eine Milchpackung in diesem Maßstab: 0,7 dm breit, 2 dm hoch
    const q = { s, ox: right.ox + 0.8 * s, oy: floor };
    solid(v, q, v.th.dark ? '#d6dde8' : '#f4f6fa', 0, 0, 0, 0.7, 0.7, 1.8);
    solid(v, q, v.th.series[0]!, 0, 0, 1.8, 0.7, 0.7, 0.25);
    label(v, v.say('Milch 1 l', 'Milk 1 l'), q.ox + 0.5 * s, floor - 2.6 * s - 14, { size: 12, maxW: Math.max(62, rightW * s + 16) });
    label(v, v.say('Tisch', 'Table'), base.ox + (leftW * s) / 2, floor + 16, { size: 12, color: v.th.muted });
  }
}

export function unitsCards(v: View, st: UnitsState, wide: boolean): Card[] {
  const th = v.th;
  const cm = st.step === 'cm';
  const small = cm ? 'cm³' : 'dm³';
  const bigU = cm ? 'dm³' : 'm³';
  const q = (s: string) => (v.veiled ? '?' : s);
  const n = st.count;
  const thousand = v.fmt.num(1000);
  const rows: Row[] = [];
  if (v.veiled) rows.push({ text: v.say(`Wie viele ${small}-Würfel passen in 1 ${bigU}?`, `How many ${small} cubes fit into 1 ${bigU}?`) });
  else {
    rows.push({ text: v.say(`1 Würfel: 1 ${small}`, `1 cube: 1 ${small}`), dot: th.series[1]! });
    if (n >= 10) rows.push({ text: v.say(`1 Reihe: 10 ${small}`, `1 row: 10 ${small}`), dot: th.series[3]! });
    if (n >= 100) rows.push({ text: v.say(`1 Schicht: 10 · 10 = 100 ${small}`, `1 layer: 10 · 10 = 100 ${small}`), dot: th.series[0]! });
    if (n >= 1000) rows.push({ text: v.say(`10 Schichten: 10 · 100 = ${thousand} ${small}`, `10 layers: 10 · 100 = ${thousand} ${small}`), dot: th.series[5]! });
  }
  rows.push({ text: `1 ${bigU} = ${q(thousand)} ${small}`, big: true, gap: 4 });
  const cards: Card[] = [{ title: v.say('Warum 1000?', 'Why 1000?'), color: th.series[0]!, rows }];
  const litre: Row[] = cm
    ? [{ text: `1 dm³ = 1 ${v.say('Liter', 'litre')}`, bold: true }, { text: `1 cm³ = 1 ml` }, { text: `1 l = ${q(thousand)} ml` }]
    : [{ text: `1 m³ = ${q(thousand)} ${v.say('Liter', 'litres')}`, bold: true }, { text: `1 dm³ = 1 ${v.say('Liter', 'litre')}` }, { text: v.say('Das sind etwa 6 volle Badewannen.', 'That is about 6 full bathtubs.') }];
  if (!(v.veiled && !cm)) cards.push({ title: v.say('Liter', 'Litres'), color: th.series[5]!, rows: litre, optional: true });
  if (wide) {
    cards.push({
      title: v.say('Immer mal 1000', 'Always times 1000'),
      color: th.series[3]!,
      optional: true,
      rows: [{ text: `1 m³ = ${q(thousand)} dm³ = ${q(v.fmt.num(1000000))} cm³` }],
    });
  }
  return cards;
}
