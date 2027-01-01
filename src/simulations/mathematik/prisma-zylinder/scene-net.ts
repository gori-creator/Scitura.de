/** Netz: Die Flächen eines Prismas bzw. Zylinders klappen in 3D auf und zu. */
import { foldNet, type NetFace3D, type Vec3, type View3D } from '../../../sim-core';
import type { Card } from '../../../sim-core/math';
import { netFaces, type NetId, type Pt } from './model';
import { glue, tone, type View } from './ui';

export interface NetState {
  id: NetId;
  base: { pts: Pt[]; area: number; perimeter: number };
  H: number;
  /** 0 = geschlossen, 1 = flach */
  open: number;
}

/** Welt: x₁ zeigt zum Betrachter, x₂ nach rechts; die Netzebene liegt auf dem Boden. */
const world = ([x, y, z]: Vec3): Vec3 => [-y, x, z];

export function netShape(s: NetState): { faces: Vec3[][]; spec: ReturnType<typeof netFaces>; target: Vec3; radius: number } {
  const spec = netFaces(s.base.pts, s.H);
  const faces = foldNet(spec as NetFace3D[], 1 - s.open).map((f) => f.map(world));
  const all = faces.flat();
  const lo = [0, 1, 2].map((i) => Math.min(...all.map((p) => p[i]!)));
  const hi = [0, 1, 2].map((i) => Math.max(...all.map((p) => p[i]!)));
  const target: Vec3 = [(lo[0]! + hi[0]!) / 2, (lo[1]! + hi[1]!) / 2, (lo[2]! + hi[2]!) / 2];
  const radius = 0.5 * Math.hypot(hi[0]! - lo[0]!, hi[1]! - lo[1]!, hi[2]! - lo[2]!);
  return { faces, spec, target, radius };
}

export function drawNet3D(v: View, view: View3D, s: NetState, shape: ReturnType<typeof netShape>): void {
  const th = v.th;
  const { faces, spec } = shape;
  const xs = spec.filter((f) => f.kind === 'mantle').flatMap((f) => f.points.map((p) => p[0]));
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const cylinder = s.id === 'kreis';
  const mantle = tone(th.series[0]!, th.dark ? 0 : 0.2);
  const baseColor = tone(th.series[3]!, th.dark ? 0 : 0.15);
  let mi = 0;
  faces.forEach((points, i) => {
    const f = spec[i]!;
    const isBase = f.kind === 'base';
    const color = isBase ? baseColor : cylinder ? mantle : tone(mantle, mi++ % 2 ? 0.18 : 0);
    const x0 = Math.min(...f.points.map((p) => p[0]));
    const x1 = Math.max(...f.points.map((p) => p[0]));
    view.face(points, {
      color,
      stroke: tone(color, th.dark ? 0.45 : -0.45),
      width: 1.4,
      gloss: 0.1,
      // Beim Zylinder keine Linien zwischen den schmalen Streifen
      strokeEdges: cylinder && !isBase ? [true, x1 > right - 1e-6, true, x0 < left + 1e-6] : undefined,
    });
  });
  if (s.open < 0.97) return;
  const tag = (p: Pt, text: string, size = 14) => view.label(world([p[0], p[1], 0]), text, { color: th.text, size, weight: '700', align: 'center', baseline: 'middle', background: th.dark ? 'rgba(15,20,30,0.8)' : 'rgba(255,255,255,0.88)' });
  for (const f of spec.filter((x) => x.kind === 'base')) {
    const c = f.points.reduce((m, p) => [m[0] + p[0] / f.points.length, m[1] + p[1] / f.points.length] as Pt, [0, 0] as Pt);
    tag(c, 'G');
  }
  tag([(left + right) / 2, s.H / 2], 'M = u · h');
  // Maße: Umfang u über dem Netz, Höhe h links
  const ys = faces.length ? spec.flatMap((f) => f.points.map((p) => p[1])) : [0];
  const top = Math.max(...ys) + 0.5;
  view.segment(world([left, top, 0]), world([right, top, 0]), { color: th.series[1], width: 2.4, layer: 'front' });
  view.label(world([(left + right) / 2, top, 0]), v.veiled ? 'u = ?' : `u ${v.fmt.rel(s.base.perimeter, 1)} ${v.fmt.num(s.base.perimeter, 1)} cm`, { color: th.series[1], size: 14, weight: '700', align: 'center', baseline: 'bottom', offset: [0, -5] });
  view.segment(world([left - 0.5, 0, 0]), world([left - 0.5, s.H, 0]), { color: th.text, width: 2, layer: 'front' });
  view.label(world([left - 0.5, s.H / 2, 0]), `h = ${v.fmt.num(s.H, 1)} cm`, { color: th.text, size: 13, weight: '700', align: 'right', baseline: 'middle', offset: [-6, 0] });
}

export function netCards(v: View, s: NetState, wide: boolean): Card[] {
  const th = v.th;
  const { area, perimeter } = s.base;
  const num = (x: number, d = 2) => v.fmt.num(x, d);
  const q = (head: string, value: number, unit: string) => (v.veiled ? `${head} = ?` : glue(`${head} ${v.fmt.rel(value, 2)} ${num(value)} ${unit}`));
  const mantle = perimeter * s.H;
  const rows = [
    { text: q('G', area, 'cm²'), dot: th.series[3]! },
    { text: q('M = u · h', mantle, 'cm²'), dot: th.series[0]! },
    { text: q('O = 2 · G + M', 2 * area + mantle, 'cm²'), big: true },
  ];
  const volume = [{ text: q('V = G · h', area * s.H, 'cm³') }];
  const title = s.open >= 0.97 ? v.say('Netz', 'Net') : s.open <= 0.03 ? v.say('Körper', 'Solid') : v.say('Netz klappt', 'Net folding');
  if (!wide) return [{ title, color: th.series[0]!, rows: [...rows, ...volume] }];
  const names: Record<NetId, string> = { dreieck: v.say('Dreiecksprisma', 'Triangular prism'), rechteck: v.say('Quader', 'Cuboid'), trapez: v.say('Trapezprisma', 'Trapezium prism'), neck: v.say('n-Eck-Prisma', 'n-gon prism'), kreis: v.say('Zylinder', 'Cylinder') };
  return [
    { title: `${title}: ${names[s.id]}`, color: th.series[0]!, rows },
    { title: v.say('Volumen', 'Volume'), color: th.series[5] ?? th.series[0]!, rows: volume },
    { title: v.say('Merke', 'Remember'), color: th.series[1]!, optional: true, rows: [{ text: v.say('Der Mantel ist ein Rechteck: so lang wie der Umfang u der Grundfläche, so breit wie die Höhe h.', 'The lateral surface is a rectangle: as long as the perimeter u of the base, as wide as the height h.'), muted: true }] },
  ];
}

