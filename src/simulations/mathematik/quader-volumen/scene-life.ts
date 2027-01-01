/** „Im Alltag“: Aquarium und Schwimmbecken füllen, Paket packen, Sandkasten füllen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { Card, Row } from '../../../sim-core/math';
import { CARTONS, fillTime, litres, packing, POOL, SANDBOX, SMALL, TANKS } from './model';
import { dimMargins, dims, DX, DY, facePts, fitSolid, label, path, project, solid, tone, type Proj, type View } from './ui';

export type LifeKind = 'aqua' | 'paket' | 'sand' | 'becken';
export type Size = '1' | '2' | '3';

export interface LifeState {
  kind: LifeKind;
  tank: Size;
  /** Füllhöhe Aquarium, Sandhöhe bzw. Wassertiefe in cm */
  height: number;
  carton: Size;
  small: Size;
  turned: boolean;
  /** Liter pro Minute */
  rate: number;
  /** 0 … 1: Fortschritt der Animation */
  t: number;
  running: boolean;
}

/** Maße des Gefäßes in cm: Länge, Breite, Höhe und Füllhöhe. */
export function lifeBox(s: LifeState): { w: number; d: number; h: number; level: number } {
  if (s.kind === 'aqua') {
    const [w, d, h] = TANKS[s.tank];
    return { w, d, h, level: Math.min(s.height, h) };
  }
  if (s.kind === 'sand') return { w: SANDBOX[0] * 100, d: SANDBOX[1] * 100, h: 40, level: Math.max(10, Math.min(40, s.height)) };
  return { w: POOL[0] * 100, d: POOL[1] * 100, h: 200, level: Math.max(50, Math.min(200, s.height)) };
}

/** Offener Kasten: hintere Wände, Inhalt, vordere Wände. */
function container(v: View, p: Proj, s: LifeState): void {
  const g = v.g;
  const { w, d, h, level } = lifeBox(s);
  const L = level * s.t;
  const water = v.th.series[0]!;
  const wood = mixColor(v.th.series[3]!, v.th.dark ? '#000000' : '#ffffff', 0.2);
  const tile = v.th.series[5]!;
  const wall = s.kind === 'sand' ? wood : s.kind === 'becken' ? tile : water;
  const pts = (q: [number, number, number][]) => q.map(([x, y, z]) => project(p, x, y, z));
  const quad = (q: [number, number, number][], fill: string, stroke: string, lw = 1.6) => {
    path(g, pts(q));
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = lw;
    g.strokeStyle = stroke;
    g.stroke();
  };
  g.save();
  g.lineJoin = 'round';
  const edge = tone(wall, v.th.dark ? 0.2 : -0.35);
  const glass = s.kind === 'aqua' ? withAlpha(water, 0.12) : tone(wall, v.th.dark ? -0.45 : 0.55);
  // Boden, hintere und linke Wand
  quad([[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]], s.kind === 'aqua' ? withAlpha(water, 0.16) : tone(wall, v.th.dark ? -0.55 : 0.4), edge);
  quad([[0, d, 0], [w, d, 0], [w, d, h], [0, d, h]], glass, edge);
  quad([[0, 0, 0], [0, d, 0], [0, d, h], [0, 0, h]], glass, edge);
  if (L > 0) {
    if (s.kind === 'sand') {
      const sand = v.th.dark ? '#b89a62' : '#e6cc93';
      solid(v, p, sand, 0, 0, 0, w, d, L);
      // Sandkörner
      g.fillStyle = tone(sand, -0.25);
      for (let i = 0; i < 90; i++) {
        const [x, y] = project(p, ((i * 73) % 97) / 97 * w, ((i * 41) % 89) / 89 * d, L);
        g.fillRect(x, y, 1.6, 1.6);
      }
    } else {
      const alpha = 0.55;
      for (const face of ['front', 'side', 'top'] as const) {
        path(g, facePts(p, face, 0, 0, 0, w, d, L));
        g.fillStyle = withAlpha(face === 'top' ? tone(water, 0.4) : face === 'side' ? tone(water, -0.2) : water, face === 'top' ? 0.8 : alpha);
        g.fill();
        g.lineWidth = 1.2;
        g.strokeStyle = tone(water, -0.25);
        g.stroke();
      }
    }
  }
  // vordere und rechte Wand
  if (s.kind === 'sand') {
    const img = v.images.get('wood');
    for (const face of ['front', 'side'] as const) {
      const f = facePts(p, face, 0, 0, 0, w, d, h);
      path(g, f);
      g.fillStyle = withAlpha(face === 'side' ? tone(wood, -0.2) : wood, L >= h ? 1 : 0.55);
      g.fill();
      if (img) {
        g.save();
        g.clip();
        g.globalAlpha = 0.45;
        g.globalCompositeOperation = 'multiply';
        const xs = f.map((q) => q[0]);
        const ys = f.map((q) => q[1]);
        const size = Math.max(40, 100 * p.s);
        for (let x = Math.min(...xs); x < Math.max(...xs); x += size) for (let y = Math.min(...ys); y < Math.max(...ys); y += size) g.drawImage(img, x, y, size, size);
        g.restore();
      }
      path(g, f);
      g.lineWidth = 2;
      g.strokeStyle = tone(wood, -0.4);
      g.stroke();
    }
  } else {
    for (const face of ['front', 'side'] as const) {
      path(g, facePts(p, face, 0, 0, 0, w, d, h));
      g.fillStyle = withAlpha(wall, s.kind === 'becken' ? 0.1 : 0.06);
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = edge;
      g.stroke();
    }
    if (s.kind === 'becken') {
      // Fliesenraster auf den vorderen Wänden
      g.lineWidth = 0.8;
      g.strokeStyle = withAlpha(tile, 0.45);
      g.beginPath();
      for (let x = 100; x < w; x += 100) {
        const [a, b] = pts([[x, 0, 0], [x, 0, h]]);
        g.moveTo(a![0], a![1]);
        g.lineTo(b![0], b![1]);
      }
      for (let z = 50; z < h; z += 50) {
        const [a, b, c] = pts([[0, 0, z], [w, 0, z], [w, d, z]]);
        g.moveTo(a![0], a![1]);
        g.lineTo(b![0], b![1]);
        g.lineTo(c![0], c![1]);
      }
      g.stroke();
    }
  }
  g.restore();
}

function tap(v: View, p: Proj, s: LifeState): void {
  const g = v.g;
  const { w, d, h, level } = lifeBox(s);
  const [x, top] = project(p, w * 0.22, d * 0.5, h);
  const u = Math.max(8, Math.min(16, w * p.s * 0.045));
  const y = top - u * 3.4;
  const metal = v.th.dark ? '#9aa7b8' : '#8a97a8';
  g.save();
  if (s.running) {
    const [, surf] = project(p, w * 0.22, d * 0.5, level * s.t);
    g.fillStyle = withAlpha(v.th.series[0]!, 0.75);
    roundRect(g, x - u * 0.28, y + u * 0.6, u * 0.56, Math.max(0, surf - y - u * 0.6), u * 0.28);
    g.fill();
  }
  g.fillStyle = metal;
  roundRect(g, x - u * 2.6, y - u * 0.5, u * 3.1, u, u * 0.3);
  g.fill();
  roundRect(g, x - u * 0.5, y - u * 0.5, u, u * 1.3, u * 0.25);
  g.fill();
  roundRect(g, x - u * 1.7, y - u * 1.35, u * 0.5, u, u * 0.2);
  g.fill();
  g.fillStyle = v.th.series[1]!;
  roundRect(g, x - u * 2.3, y - u * 1.7, u * 1.7, u * 0.55, u * 0.27);
  g.fill();
  g.restore();
}

const cmLabel = (v: View, x: number) => (x >= 100 ? `${v.fmt.num(x / 100)} m` : `${x} cm`);

function drawPacking(v: View, r: Rect, s: LifeState): void {
  const carton = CARTONS[s.carton];
  const pk = packing(carton, SMALL[s.small], s.turned);
  const [W, H, Z] = [carton[0], carton[1], carton[2]];
  const texts = { x: `${W} cm`, d: `${H} cm`, z: `${Z} cm` };
  const small = { x: `${pk.size[0]} cm`, d: `${pk.size[1]} cm`, z: `${pk.size[2]} cm` };
  const m = dimMargins(v, texts);
  const ms = dimMargins(v, small, 12);
  const smallW = pk.size[0] + DX * pk.size[1];
  const wide = r.w > r.h * 1.2;
  const main: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.7, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.66 };
  const side: Rect = wide ? { x: main.x + main.w, y: r.y, w: r.w - main.w, h: r.h } : { x: r.x, y: main.y + main.h, w: r.w, h: r.h - main.h };
  const p = fitSolid({ x: main.x + m.l + 6, y: main.y + 26, w: main.w - m.l - m.r - 12, h: main.h - m.b - 32 }, W, H, Z, 14);
  label(v, v.say('Der Karton', 'The carton'), main.x + main.w / 2, main.y + 12, { size: 13, color: v.th.muted });
  const g = v.g;
  const card = mixColor(v.th.series[3]!, v.th.dark ? '#000000' : '#ffffff', 0.45);
  const quad = (q: [number, number, number][], fill: string) => {
    path(g, q.map(([x, y, z]) => project(p, x, y, z)));
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = tone(card, -0.4);
    g.lineWidth = 1.8;
    g.stroke();
  };
  g.save();
  g.lineJoin = 'round';
  quad([[0, 0, 0], [W, 0, 0], [W, H, 0], [0, H, 0]], tone(card, -0.12));
  quad([[0, H, 0], [W, H, 0], [W, H, Z], [0, H, Z]], tone(card, 0.12));
  quad([[0, 0, 0], [0, H, 0], [0, H, Z], [0, 0, Z]], tone(card, 0.02));
  g.restore();
  const shown = Math.round(pk.count * s.t);
  const [nx, ny, nz] = pk.n;
  const cells: [number, number, number][] = [];
  for (let z = 0; z < nz; z++) for (let d = ny - 1; d >= 0; d--) for (let x = 0; x < nx; x++) cells.push([x, d, z]);
  const list = cells.slice(0, shown).sort((a, b) => b[1] - a[1] || a[2] - b[2] || a[0] - b[0]);
  for (const [x, d, z] of list) solid(v, p, v.th.series[(z % 2) ? 5 : 0]!, x * pk.size[0], d * pk.size[1], z * pk.size[2], pk.size[0], pk.size[1], pk.size[2]);
  // Vorderkanten des Kartons über den Schachteln
  g.save();
  g.lineWidth = 2.4;
  g.strokeStyle = tone(card, -0.3);
  for (const face of ['front', 'side', 'top'] as const) {
    path(g, facePts(p, face, 0, 0, 0, W, H, Z));
    g.stroke();
  }
  g.restore();
  dims(v, p, W, H, Z, texts);

  label(v, v.say('Eine Schachtel', 'One small box'), side.x + side.w / 2, side.y + 12, { size: 12.5, color: v.th.muted });
  const sw = Math.min(p.s, (side.w - ms.l - ms.r - 8) / smallW, (side.h - ms.b - 30) / (pk.size[2] + DY * pk.size[1]));
  if (sw > 0) {
    const q = fitSolid({ x: side.x + ms.l, y: side.y + 24, w: side.w - ms.l - ms.r, h: side.h - ms.b - 28 }, pk.size[0], pk.size[1], pk.size[2], sw);
    solid(v, q, v.th.series[0]!, 0, 0, 0, pk.size[0], pk.size[1], pk.size[2]);
    dims(v, q, pk.size[0], pk.size[1], pk.size[2], small, 12);
  }
}

export function drawLife(v: View, r: Rect, s: LifeState): void {
  if (r.w < 80 || r.h < 80) return;
  if (s.kind === 'paket') {
    drawPacking(v, r, s);
    return;
  }
  const { w, d, h, level } = lifeBox(s);
  const texts = { x: cmLabel(v, w), d: cmLabel(v, d), z: s.kind === 'sand' ? '' : cmLabel(v, h) };
  const m = dimMargins(v, texts);
  const head = s.kind === 'aqua' || s.kind === 'becken' ? Math.min(84, r.h * 0.2) : 16;
  // während des Füllens zeigt das Schild den Stand im Bild
  const level0 = cmLabel(v, Math.round(level * s.t));
  const water = s.kind === 'sand' ? v.say('Sand', 'Sand') : v.say('Wasser', 'Water');
  const p = fitSolid({ x: r.x + Math.max(m.l, 8) + 8, y: r.y + head, w: r.w - Math.max(m.l, 8) - m.r - 16, h: r.h - head - m.b - 30 }, w, d, h, 12);
  container(v, p, s);
  if (s.kind !== 'sand') tap(v, p, s);
  dims(v, p, w, d, h, texts);
  // Füllhöhe: Schild unter dem Gefäß
  const [x0, y0] = project(p, 0, 0, 0);
  const [x1] = project(p, w, 0, 0);
  label(v, `${water}: ${level0} ${s.kind === 'becken' ? v.say('tief', 'deep') : v.say('hoch', 'high')}`, (x0 + x1) / 2, y0 + 36, { size: 13.5, weight: 800, color: s.kind === 'sand' ? v.th.text : tone(v.th.series[0]!, v.th.dark ? 0.25 : -0.2) });
}

const clock = (v: View, l: number, rate: number): string => {
  const t = fillTime(l, rate);
  const parts: string[] = [];
  if (t.h) parts.push(`${t.h} h`);
  if (t.min) parts.push(`${t.min} min`);
  if (t.s || !parts.length) parts.push(`${t.s} s`);
  return parts.join(' ');
};

export function lifeCards(v: View, s: LifeState, wide: boolean, photo: (r: Rect) => void): Card[] {
  const th = v.th;
  const n = (x: number, d = 2) => v.fmt.num(x, d);
  const q = (x: string) => (v.veiled ? '?' : x);
  const div = v.say(':', '÷');
  if (s.kind === 'paket') {
    const carton = CARTONS[s.carton];
    const pk = packing(carton, SMALL[s.small], s.turned);
    const names = [v.say('Länge', 'length'), v.say('Breite', 'width'), v.say('Höhe', 'height')];
    const rows: Row[] = v.veiled
      ? [{ text: v.say('Wie viele Schachteln passen in den Karton?', 'How many boxes fit into the carton?') }]
      : [0, 1, 2].map((i) => ({ text: `${names[i]}: ${carton[i]} ${div} ${pk.size[i]} → ${pk.n[i]}${pk.rest[i] ? v.say(`, Rest ${pk.rest[i]} cm`, `, ${pk.rest[i]} cm left`) : ''}` }));
    rows.push({ text: v.veiled ? v.say('? Schachteln', '? boxes') : `${pk.n.join(' · ')} = ${pk.count} ${v.say('Schachteln', 'boxes')}`, bold: true, gap: 4 });
    const cards: Card[] = [{ title: v.say('Paket packen', 'Packing'), color: th.series[3]!, rows }];
    cards.push({ title: v.say('Tipp', 'Tip'), color: th.series[5]!, optional: true, rows: [{ text: v.say('Drehe die Schachteln. Vielleicht passen dann mehr hinein.', 'Turn the boxes. Maybe more of them fit.') }] });
    if (wide) cards.push({ title: v.say('Im Alltag', 'In real life'), color: th.series[1]!, optional: true, figure: { height: (w) => Math.min(130, Math.round(w * 0.5)), paint: photo } });
    return cards;
  }
  const { w, d, h, level } = lifeBox(s);
  if (s.kind === 'sand') {
    const [a, b, c] = [w / 100, d / 100, level / 100];
    const V = a * b * c;
    return [
      {
        title: v.say('Wie viel Sand?', 'How much sand?'),
        color: th.series[3]!,
        rows: [
          { text: `${n(level)} cm = ${n(c)} m` },
          { text: `V = ${n(a)} m · ${n(b)} m · ${n(c)} m` },
          { text: `V = ${q(n(V))} m³ = ${q(n(V * 1000))} l`, big: true },
        ],
      },
      { title: v.say('Säcke', 'Bags'), color: th.series[5]!, optional: true, rows: [{ text: v.say(`Ein Sack hat 25 l: ${q(n(V * 1000))} ${div} 25 = ${q(n((V * 1000) / 25, 1))} Säcke`, `One bag holds 25 l: ${q(n(V * 1000))} ${div} 25 = ${q(n((V * 1000) / 25, 1))} bags`) }] },
    ];
  }
  const l = litres(w, d, level);
  const inDm = s.kind === 'aqua';
  const unit = inDm ? 'dm' : 'm';
  const f = inDm ? 10 : 100;
  const rows: Row[] = [
    { text: `V = ${n(w / f)} ${unit} · ${n(d / f)} ${unit} · ${n(level / f)} ${unit}` },
    { text: `V = ${q(n(inDm ? l : l / 1000))} ${unit}³ = ${q(n(l))} l`, big: true },
  ];
  const t = fillTime(l, s.rate);
  const minutes = l / s.rate;
  const time: Row[] = [
    { text: v.say(`Der Hahn liefert ${s.rate} l pro Minute.`, `The tap gives ${s.rate} l per minute.`) },
    { text: `${q(n(l))} ${div} ${s.rate} = ${q(n(minutes, 1))} min`, bold: true },
  ];
  if (!v.veiled && (t.h || t.s)) time.push({ text: v.say(`Das sind ${clock(v, l, s.rate)}.`, `That is ${clock(v, l, s.rate)}.`) });
  void h;
  return [
    { title: s.kind === 'aqua' ? v.say('Wasser im Aquarium', 'Water in the tank') : v.say('Wasser im Becken', 'Water in the pool'), color: th.series[0]!, rows },
    { title: v.say('Wie lange dauert das?', 'How long does it take?'), color: th.series[5]!, rows: time, optional: true },
  ];
}
