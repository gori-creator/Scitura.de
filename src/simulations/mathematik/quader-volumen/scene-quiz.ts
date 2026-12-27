/** Skizzen der Übungsaufgaben: maßstäblich, Gesuchtes steht als „?“ darin. */
import type { Rect } from '../../../sim-core';
import type { BoxSketch, DimTxt, Sketch } from './tasks';
import { cubes, dimMargins, dims, DX, DY, facePts, label, path, project, solid, tone, type Dims, type Proj, type View } from './ui';

const NOTE = 20;

const texts = (v: View, t: DimTxt): Dims => ({ x: t.x?.[v.lang], d: t.d?.[v.lang], z: t.z?.[v.lang] });

/**
 * Zwei oder mehr Körper im selben Maßstab: nebeneinander oder untereinander,
 * je nachdem, was größer wird. `gap` in Pixeln.
 */
function row(v: View, r: Rect, items: { w: number; t: number; h: number; dims: Dims }[], gap: number, size: number): Proj[] {
  const margins = items.map((it) => dimMargins(v, it.dims, size));
  const wide = items.map((it) => it.w + DX * it.t);
  const tall = items.map((it) => it.h + DY * it.t);
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const rest = gap * (items.length - 1) + 6;
  // nebeneinander
  const fixedW = sum(margins.map((m) => m.l + m.r)) + gap * (items.length - 1);
  const bottom = Math.max(...margins.map((m) => m.b));
  const side = Math.min((r.w - fixedW) / sum(wide), (r.h - bottom - 6) / Math.max(...tall));
  // untereinander
  const left = Math.max(...margins.map((m) => m.l));
  const right = Math.max(...margins.map((m) => m.r));
  const stack = Math.min((r.w - left - right) / Math.max(...wide), (r.h - sum(margins.map((m) => m.b)) - rest) / sum(tall));
  if (items.length > 1 && stack > side) {
    const s = Math.max(0, Math.min(stack, 70));
    let y = r.y + (r.h - sum(margins.map((m) => m.b)) - rest - sum(tall) * s) / 2;
    return items.map((_, i) => {
      y += tall[i]! * s;
      const p = { s, ox: r.x + left + (r.w - left - right - wide[i]! * s) / 2, oy: y };
      y += margins[i]!.b + gap;
      return p;
    });
  }
  const s = Math.max(0, Math.min(side, 70));
  let x = r.x + (r.w - fixedW - sum(wide) * s) / 2;
  const floor = r.y + (r.h - bottom + Math.max(...tall) * s) / 2;
  return items.map((_, i) => {
    x += margins[i]!.l;
    const p = { s, ox: x, oy: floor };
    x += wide[i]! * s + margins[i]!.r + gap;
    return p;
  });
}

/** Offener Kasten bzw. Quader mit Wasser, Raster oder Schichtlinien. */
function drawBox(v: View, p: Proj, box: BoxSketch, o: { water?: number; layers?: boolean; grid?: boolean; open?: boolean }): void {
  const [a, b, c] = box.dims;
  const g = v.g;
  const blue = v.th.series[0]!;
  if (o.water !== undefined || o.open) {
    // Rückwand und Boden
    g.save();
    g.lineJoin = 'round';
    g.lineWidth = 1.6;
    g.strokeStyle = tone(blue, v.th.dark ? 0.2 : -0.35);
    g.fillStyle = tone(blue, v.th.dark ? -0.5 : 0.78);
    for (const q of [
      [[0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0]],
      [[0, b, 0], [a, b, 0], [a, b, c], [0, b, c]],
      [[0, 0, 0], [0, b, 0], [0, b, c], [0, 0, c]],
    ] as const) {
      path(g, q.map(([x, d, z]) => project(p, x, d, z)));
      g.fill();
      g.stroke();
    }
    g.restore();
    if (o.water) solid(v, p, blue, 0, 0, 0, a, b, o.water, { alpha: 0.75 });
    g.save();
    g.lineJoin = 'round';
    g.lineWidth = 1.8;
    g.strokeStyle = tone(blue, v.th.dark ? 0.3 : -0.4);
    for (const face of ['front', 'side', 'top'] as const) {
      path(g, facePts(p, face, 0, 0, 0, a, b, c));
      g.stroke();
    }
    g.restore();
    return;
  }
  solid(v, p, blue, 0, 0, 0, a, b, c, { grid: o.grid });
  if (o.layers) {
    g.save();
    g.strokeStyle = tone(blue, -0.45);
    g.lineWidth = 1.4;
    g.beginPath();
    for (let k = 1; k < c; k++) {
      const pts = [project(p, 0, 0, k), project(p, a, 0, k), project(p, a, b, k)];
      g.moveTo(pts[0]![0], pts[0]![1]);
      g.lineTo(pts[1]![0], pts[1]![1]);
      g.lineTo(pts[2]![0], pts[2]![1]);
    }
    g.stroke();
    g.restore();
  }
}

export function drawSketch(v: View, full: Rect, s: Sketch): void {
  if (full.w < 80 || full.h < 60) return;
  const size = full.h < 170 ? 12 : 14;
  const note = (text: string, color = v.th.series[0]!) => label(v, text, full.x + full.w / 2, full.y + full.h - 9, { size: size + 1, weight: 800, color: tone(color, v.th.dark ? 0.3 : -0.25), maxW: full.w });
  const hasNote = 'note' in s && !!s.note;
  const r: Rect = { x: full.x, y: full.y, w: full.w, h: full.h - (hasNote ? NOTE : 0) };
  const blue = v.th.series[0]!;
  if (s.kind === 'box') {
    const [a, b, c] = s.dims;
    const t = texts(v, s.labels);
    const [p] = row(v, r, [{ w: a, t: b, h: c, dims: t }], 0, size);
    drawBox(v, p!, s, s);
    dims(v, p!, a, b, c, t, size);
    if (s.note) note(s.note[v.lang]);
  } else if (s.kind === 'cubes') {
    const [W, D, H] = s.size;
    const t = s.labels ? texts(v, s.labels) : {};
    const [p] = row(v, r, [{ w: W, t: D, h: H, dims: t }], 0, size);
    cubes(v, p!, s.size, (x, d, z) => z < s.heights[x]![d]!, () => blue);
    if (s.ghost) solid(v, p!, v.th.series[1]!, 0, 0, 0, W, D, H, { ghost: true });
    dims(v, p!, W, D, H, t, size);
    if (s.note) note(s.note[v.lang]);
  } else if (s.kind === 'stack') {
    const [a, b, h1] = s.lower.dims;
    const [w, , h2] = s.upper.dims;
    const t1 = texts(v, s.lower.labels);
    const t2 = texts(v, s.upper.labels);
    const m = dimMargins(v, t1, size);
    const left = Math.max(m.l, dimMargins(v, t2, size).l);
    // auseinandergezogen, damit die Maße des oberen Teils dazwischen passen
    const gapPx = size + 30;
    const k = Math.max(0, Math.min((r.w - left - m.r - 12) / (a + DX * b), (r.h - m.b - gapPx - 6) / (h1 + h2 + DY * b), 60));
    const oy = r.y + (r.h - m.b + gapPx + (h1 + h2 + DY * b) * k) / 2;
    const p: Proj = { s: k, ox: r.x + left + (r.w - left - m.r - (a + DX * b) * k) / 2, oy };
    const top: Proj = { s: k, ox: p.ox, oy: oy - h1 * k - gapPx };
    solid(v, p, blue, 0, 0, 0, a, b, h1);
    dims(v, p, a, b, h1, t1, size);
    solid(v, top, v.th.series[3]!, 0, 0, 0, w, b, h2);
    dims(v, top, w, b, h2, t2, size);
  } else if (s.kind === 'cut') {
    const [a, b, c] = s.full;
    const [x, y, z] = s.cut;
    const t = texts(v, s.labels);
    const tc = texts(v, s.cutLabels);
    const [p, q] = row(v, r, [{ w: a, t: b, h: c, dims: t }, { w: x, t: y, h: z, dims: tc }], 18, size);
    // Rest: unten, hinten oben, vorn links oben; die Lücke vorn rechts oben
    solid(v, p!, blue, 0, 0, 0, a, b, c - z);
    solid(v, p!, blue, 0, y, c - z, a, b - y, z);
    solid(v, p!, blue, 0, 0, c - z, a - x, y, z);
    solid(v, p!, v.th.series[1]!, a - x, 0, c - z, x, y, z, { ghost: true });
    dims(v, p!, a, b, c, t, size);
    solid(v, q!, v.th.series[1]!, 0, 0, 0, x, y, z, { alpha: 0.75 });
    dims(v, q!, x, y, z, tc, size);
    label(v, v.say('fehlt', 'missing'), q!.ox + ((x + DX * y) * q!.s) / 2, q!.oy - (z + DY * y) * q!.s - 9, { size: 12, color: v.th.muted });
  } else if (s.kind === 'pair') {
    const items = [s.left, s.right].map((box) => ({ w: box.dims[0], t: box.dims[1], h: box.dims[2], dims: texts(v, box.labels) }));
    const extra = s.left.note || s.right.note ? NOTE : 0;
    const ps = row(v, { ...r, h: r.h - extra }, items, 14 + extra, Math.min(size, 12.5));
    [s.left, s.right].forEach((box, i) => {
      const p = ps[i]!;
      const [a, b, c] = box.dims;
      solid(v, p, i ? v.th.series[5]! : blue, 0, 0, 0, a, b, c);
      dims(v, p, a, b, c, items[i]!.dims, Math.min(size, 12.5));
      if (box.note) label(v, box.note[v.lang], p.ox + ((a + DX * b) * p.s) / 2, p.oy + Math.min(size, 12.5) + 24, { size: size, weight: 800 });
    });
  } else if (s.kind === 'units') {
    const E = 10;
    const t: Dims = { x: s.big[v.lang] };
    const small = s.small[v.lang];
    const area = { ...r, h: r.h - NOTE };
    const [p] = row(v, { x: area.x + 40, y: area.y, w: area.w - 80, h: area.h }, [{ w: E, t: E, h: E, dims: t }], 0, size);
    solid(v, p!, blue, 0, 0, 0, E, E, E, { alpha: 0.28 });
    solid(v, p!, v.th.series[1]!, 0, 0, 0, 1, 1, 1);
    dims(v, p!, E, E, E, t, size);
    const [sx, sy] = project(p!, 0, 0, 0.5);
    label(v, small, sx - 8, sy, { size, align: 'right', color: tone(v.th.series[1]!, v.th.dark ? 0.3 : -0.2) });
    note(s.note[v.lang]);
  } else {
    const [a, b, c] = s.carton;
    const [x, y, z] = s.box;
    const t = texts(v, s.labels);
    const tb = texts(v, s.boxLabels);
    const [p, q] = row(v, r, [{ w: a, t: b, h: c, dims: t }, { w: x, t: y, h: z, dims: tb }], 14, Math.min(size, 12.5));
    drawBox(v, p!, { dims: s.carton, labels: s.labels }, { open: true });
    solid(v, p!, v.th.series[3]!, 0, 0, 0, x, y, z);
    dims(v, p!, a, b, c, t, Math.min(size, 12.5));
    solid(v, q!, v.th.series[3]!, 0, 0, 0, x, y, z);
    dims(v, q!, x, y, z, tb, Math.min(size, 12.5));
  }
}
