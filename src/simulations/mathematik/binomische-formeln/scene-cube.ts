/** (a + b)³: Ein Holzwürfel zerfällt in acht Quader. */
import { withAlpha, type Rect } from '../../../sim-core';
import { num } from '../../../sim-core/math';
import { cards, split, tag, type Card, type View } from '../../../sim-core/math-view';
import { blocks } from './views';

type P3 = [number, number, number];

/** Farben nach Anzahl der Kanten b. */
export const blockColors = (v: View) => [v.th.series[0]!, v.th.series[3]!, v.th.series[2]!, v.th.series[1]!];

/** Würfel in Schrägsicht: `open` zieht die Quader auseinander, `turn` dreht um die senkrechte Achse (Grad). */
export function paintCube(v: View, r: Rect, a: number, b: number, open: number, turn: number, wood?: HTMLImageElement): void {
  const { g, th } = v;
  const colors = blockColors(v);
  const s = a + b;
  const gap = open * s * 0.42;
  const all = s + gap;
  const ry = (turn * Math.PI) / 180;
  const tilt = 0.5;
  // Größter Platzbedarf über alle Drehwinkel: bei offenem Würfel, damit beim Öffnen nichts springt
  const reach = s * 1.42;
  const unit = Math.min(r.w / (reach * 1.46), r.h / (reach * (1.46 * Math.sin(tilt) + Math.cos(tilt))));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const view = ([x, y, z]: P3): [number, number, number] => {
    const px = x - all / 2;
    const pz = z - all / 2;
    const X = px * Math.cos(ry) - pz * Math.sin(ry);
    const Z = px * Math.sin(ry) + pz * Math.cos(ry);
    const Y = y - all / 2;
    return [cx + X * unit, cy - (Y * Math.cos(tilt) - Z * Math.sin(tilt)) * unit, Z * Math.cos(tilt) + Y * Math.sin(tilt)];
  };
  const face = (pts: P3[], color: string, shade: number) => {
    const q = pts.map(view);
    g.save();
    g.beginPath();
    q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = th.dark ? '#a97c50' : '#e6b27c';
    g.fill();
    if (wood) {
      g.save();
      g.clip();
      const [p0, p1, , p3] = q as [P3, P3, P3, P3];
      const n = wood.naturalWidth;
      g.transform((p1[0] - p0[0]) / n, (p1[1] - p0[1]) / n, (p3[0] - p0[0]) / n, (p3[1] - p0[1]) / n, p0[0], p0[1]);
      g.drawImage(wood, 0, 0, n, n);
      g.restore();
    }
    g.fillStyle = withAlpha(color, 0.58);
    g.fill();
    g.fillStyle = `rgba(0,0,0,${shade})`;
    g.fill();
    g.strokeStyle = 'rgba(20,24,32,0.55)';
    g.lineWidth = 1.2;
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
  };
  const boxes = blocks(a, b).map((q) => {
    const lo = q.i.map((t) => (t ? a + gap : 0)) as P3;
    const len = q.i.map((t) => (t ? b : a)) as P3;
    return { q, lo, hi: lo.map((c, i) => c + len[i]!) as P3, depth: 0 };
  });
  // Reihenfolge von hinten nach vorn: entlang jeder Achse zuerst der fernere Quader
  const front: P3 = [Math.sin(ry) > 0 ? 1 : 0, 1, Math.cos(ry) > 0 ? 1 : 0];
  const order = (i: P3) => i.reduce((n, t, k) => n + (t === front[k] ? 1 : 0), 0);
  boxes.sort((p, q) => order(p.q.i) - order(q.q.i));
  for (const { q, lo, hi } of boxes) {
    const c = colors[q.n]!;
    const [x0, y0, z0] = lo;
    const [x1, y1, z1] = hi;
    const fz = Math.cos(ry) > 0 ? z1 : z0;
    const fx = Math.sin(ry) > 0 ? x1 : x0;
    if (Math.abs(Math.cos(ry)) > 0.01) face([[x0, y1, fz], [x1, y1, fz], [x1, y0, fz], [x0, y0, fz]], c, 0.06);
    if (Math.abs(Math.sin(ry)) > 0.01) face([[fx, y1, z0], [fx, y1, z1], [fx, y0, z1], [fx, y0, z0]], c, 0.2);
    face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c, 0);
  }
}

export const BLOCK_TERMS = ['a³', 'a²b', 'ab²', 'b³'];
export const BLOCK_COUNT = [1, 3, 3, 1];

export function drawCube(v: View, W: number, H: number, s: { a: number; b: number; open: number; turn: number; secret: boolean; wood?: HTMLImageElement }): void {
  const { th, say, lang } = v;
  const { scene, side } = split(W, H, 0.56, 0.54);
  const r = { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 };
  paintCube(v, { ...r, y: r.y + 20, h: r.h - 20 }, s.a, s.b, s.open, s.turn, s.wood);
  const n = (x: number) => num(x, lang);
  tag(v, `a = ${n(s.a)} cm, b = ${n(s.b)} cm`, r.x + 6, r.y + 12, r, { align: 'left', size: 15 });
  const colors = blockColors(v);
  const vol = [s.a ** 3, s.a ** 2 * s.b, s.a * s.b ** 2, s.b ** 3];
  const dot = lang === 'en' ? '×' : '·';
  const list: Card[] = [
    {
      title: say('Acht Quader', 'Eight blocks'),
      accent: th.series[0]!,
      rows: BLOCK_TERMS.map((t, i) => ({ text: `${BLOCK_COUNT[i] === 1 ? '' : `${BLOCK_COUNT[i]} ${dot} `}${t}${s.secret ? '' : ` = ${BLOCK_COUNT[i]! > 1 ? `3 ${dot} ${n(vol[i]!)} = ` : ''}${n(BLOCK_COUNT[i]! * vol[i]!)} cm³`}`, color: colors[i], bold: true })),
    },
    {
      title: say('Dritte Potenz', 'Third power'),
      accent: th.series[2]!,
      rows: [{ text: '(a + b)³ = a³ + 3a²b + 3ab² + b³', bold: true }, { text: `${n(s.a + s.b)}³ = ${s.secret ? '?' : n((s.a + s.b) ** 3)}`, big: true }],
    },
  ];
  // Am Handy reicht der Platz nicht für die Begründung
  if (!v.compact)
    list.push({
      title: say('Warum 3?', 'Why 3?'),
      accent: th.muted,
      rows: [{ text: say('Die Kante b kann in drei Richtungen liegen: nach rechts, nach oben oder nach hinten.', 'The edge b can point in three directions: right, up or back.') }],
    });
  cards(v, side, list);
}
