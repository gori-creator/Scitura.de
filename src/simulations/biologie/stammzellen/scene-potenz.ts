/** Ansicht „Potenz“: eine Kugelbahn mit Abzweigungen von der Zygote zu den Zelltypen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chipRow, fit, frame, label, loc, measure, photo, split, wrap, type PanelView } from '../../../sim-core/bio';
import { blob, icon, palette, shadow, TAU } from './draw';
import { GOALS, POTENCY, reaches, STARTS, type Goal, type Start } from './model';
import { GOAL, POT, POT_TEXT, START } from './names';
import { badge, block } from './ui';

type Node = 'zygote' | 'es' | 'blut' | 'hautsz' | Goal;
const EDGES: readonly (readonly [Node, Node])[] = [
  ['zygote', 'mutterkuchen'],
  ['zygote', 'es'],
  ['es', 'nerv'],
  ['es', 'muskel'],
  ['es', 'darm'],
  ['es', 'blut'],
  ['es', 'hautsz'],
  ['blut', 'rot'],
  ['blut', 'weiss'],
  ['blut', 'platt'],
  ['hautsz', 'haut'],
];
const startNode = (z: Start): Node => (z === 'koerper' ? 'nerv' : z);

/** Weg von `from` zu `to` als Kantenliste; leer, wenn beide gleich sind; null ohne Weg */
function way(from: Node, to: Node): (readonly [Node, Node])[] | null {
  if (from === to) return [];
  for (const e of EDGES)
    if (e[0] === from) {
      const rest = way(e[1], to);
      if (rest) return [e, ...rest];
    }
  return null;
}

export interface PotenzState {
  z: Start;
  ziel: Goal;
  /** Fortschritt der Kugel 0 bis 1 */
  roll: number;
}

function landscape(v: PanelView, r: Rect, s: PotenzState): void {
  const g = v.g;
  const p = palette(v);
  const col = r.w / GOALS.length;
  const X = (i: number) => r.x + (i + 0.5) * col;
  const leafR = Math.min(col * 0.4, 24);
  const y0 = r.y + 26;
  const y3 = r.y + r.h - (col < 50 ? 78 : 70);
  const y1 = y0 + (y3 - y0) * 0.3;
  const y2 = y0 + (y3 - y0) * 0.63;
  const pos = {} as Record<Node, [number, number]>;
  GOALS.forEach((k, i) => (pos[k] = [X(i), y3]));
  pos.es = [X(3), y1];
  pos.zygote = [(X(0) + X(3)) / 2, y0];
  pos.blut = [X(5), y2];
  pos.hautsz = [X(7), y2];
  const width = Math.max(9, Math.min(20, r.w / 30));
  const path = (a: Node, b: Node) => {
    const [x1, ya] = pos[a];
    const [x2, yb] = pos[b];
    const m = (ya + yb) / 2;
    return { x1, ya, x2, yb, m };
  };
  const stroke = (a: Node, b: Node, w: number, style: string) => {
    const q = path(a, b);
    g.beginPath();
    g.moveTo(q.x1, q.ya);
    g.bezierCurveTo(q.x1, q.m, q.x2, q.m, q.x2, q.yb);
    g.strokeStyle = style;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.stroke();
  };
  const from = startNode(s.z);
  const open = new Set<string>();
  if (!v.hide && s.z !== 'koerper') for (const k of GOALS) way(from, k)?.forEach(([a, b]) => open.add(`${a}-${b}`));
  const wood = v.th.dark ? '#4a566b' : '#c8d0de';
  for (const [a, b] of EDGES) stroke(a, b, width + 5, withAlpha('#000000', v.th.dark ? 0.45 : 0.18));
  for (const [a, b] of EDGES) stroke(a, b, width + 1, wood);
  for (const [a, b] of EDGES) stroke(a, b, width * 0.5, open.has(`${a}-${b}`) ? mixColor(v.th.series[3]!, '#ffffff', 0.15) : mixColor(wood, '#000000', 0.18));

  // Zellen an den Enden und Abzweigungen
  const lit = (k: Node) => !v.hide && (k === from || (way(from, k) !== null && s.z !== 'koerper'));
  const node = (k: Node, rad: number) => {
    const [x, y] = pos[k];
    if (lit(k)) {
      g.beginPath();
      g.arc(x, y, rad + 5, 0, TAU);
      g.fillStyle = withAlpha(v.th.series[3]!, 0.3);
      g.fill();
    }
    g.beginPath();
    g.arc(x, y, rad + 1, 0, TAU);
    g.fillStyle = p.base;
    g.fill();
    g.strokeStyle = lit(k) ? v.th.series[3]! : wood;
    g.lineWidth = 2;
    g.stroke();
    icon(v, k === 'nerv' && s.z === 'koerper' ? 'koerper' : k, x, y, rad * 0.82);
  };
  const nodeR = Math.min(26, Math.max(17, r.w / 20));
  (['zygote', 'es', 'blut', 'hautsz'] as const).forEach((k) => node(k, nodeR));
  GOALS.forEach((k, i) => {
    node(k, leafR);
    const yy = y3 + leafR + (i % 2 ? 36 : 6);
    const size = col < 50 ? 11 : 11.5;
    const lines = col < 50 && k === 'mutterkuchen' && v.lang === 'de' ? ['Mutter-', 'kuchen'] : wrap(v, loc(v, GOAL[k]), col * 2 + 2, size);
    if (i % 2) {
      g.strokeStyle = withAlpha(v.th.muted, 0.5);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(X(i), y3 + leafR + 2);
      g.lineTo(X(i), yy - 2);
      g.stroke();
    }
    lines.forEach((ln, j) => {
      const weight = s.ziel === k ? 750 : 400;
      // Namen bleiben innerhalb der Karte
      const half = measure(v, ln, size, weight) / 2;
      label(v, ln, Math.max(r.x - 4 + half, Math.min(r.x + r.w + 4 - half, X(i))), yy + 7 + j * 12.5, { size, align: 'center', weight });
    });
    v.hit(`ziel-${k}`, { x: X(i) - col / 2, y: y3 - leafR - 4, w: col, h: 2 * leafR + 40 }, T(v, `Ziel ${GOAL[k].de}`, `goal ${GOAL[k].en}`));
  });
  // Ziel: gestrichelter Ring
  const [tx, ty] = pos[s.ziel];
  g.beginPath();
  g.arc(tx, ty, leafR + 5, 0, TAU);
  g.setLineDash([4, 4]);
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.stroke();
  g.setLineDash([]);

  // Namen der Abzweigungen mit Potenzstufe
  const tag = (k: 'zygote' | 'es' | 'blut' | 'hautsz', x: number, y: number, align: 'left' | 'right', room: number) => {
    const name = wrap(v, k === 'hautsz' ? T(v, 'Stammzelle der Haut', 'Stem cell of the skin') : loc(v, START[k]), room, 12, 700);
    name.forEach((ln, j) => label(v, ln, x, y + j * 14, { size: 12, weight: 700, align, halo: true }));
    if (!v.hide) label(v, loc(v, POT[POTENCY[k]]), x, y + name.length * 14, { size: 11.5, align, color: v.th.muted, halo: true });
  };
  tag('zygote', pos.zygote[0] - nodeR - 8, y0 - 6, 'right', pos.zygote[0] - nodeR - 8 - r.x);
  tag('es', pos.es[0] + nodeR + 9, y1 - 20, 'left', r.x + r.w - pos.es[0] - nodeR - 9);
  tag('blut', pos.blut[0] - nodeR - 7, y2 - 8, 'right', Math.max(90, col * 2.6));
  tag('hautsz', r.x + r.w, y2 + nodeR + 10, 'right', 82);
  (['zygote', 'es', 'blut', 'hautsz'] as const).forEach((k) => v.hit(`z-${k}`, { x: pos[k][0] - nodeR, y: pos[k][1] - nodeR, w: 2 * nodeR, h: 2 * nodeR }, T(v, `Start ${START[k].de}`, `start ${START[k].en}`)));

  // Kugel
  const route = s.z === 'koerper' ? (s.ziel === 'nerv' ? [] : null) : way(from, s.ziel);
  let [bx, by] = pos[from];
  if (!v.hide && route && route.length) {
    const u = s.roll * route.length;
    const i = Math.min(route.length - 1, Math.floor(u));
    const t = Math.min(1, u - i);
    const q = path(route[i]![0], route[i]![1]);
    const B = (a: number, b: number, c: number, d: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
    bx = B(q.x1, q.x1, q.x2, q.x2);
    by = B(q.ya, q.m, q.m, q.yb);
  }
  const ball = width * 0.55;
  shadow(v, bx + 3, by + ball, ball, ball * 0.45, 0.3);
  blob(v, bx, by - 2, ball, ball, v.th.series[4]!);
  if (!v.hide && !route) {
    const [x, y] = pos[from];
    const t = T(v, 'kein Weg dorthin', 'no way there');
    const w = 128;
    const bxx = Math.max(r.x, Math.min(r.x + r.w - w, x - w / 2));
    const byy = y - (from === 'nerv' ? 62 : nodeR + 32);
    roundRect(g, bxx, byy, w, 24, 12);
    g.fillStyle = p.base;
    g.fill();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 1.5;
    g.stroke();
    label(v, `✕ ${t}`, bxx + w / 2, byy + 12.5, { size: fit(v, `✕ ${t}`, 12.5, w - 8), align: 'center', weight: 700 });
  }
}

const BUTTON: Record<Start, ReturnType<typeof L>> = {
  zygote: L('Zygote', 'Zygote'),
  es: L('Embryonal', 'Embryonic'),
  blut: L('Blut', 'Blood'),
  hautsz: L('Haut', 'Skin'),
  koerper: L('Nerven­zelle', 'Nerve cell'),
};

export function drawPotency(v: PanelView, r: Rect, s: PotenzState): void {
  const f = frame(r);
  const [main, side] = split(r, f, 0.66, 0.62);
  card(v, main, v.th.series[3]);
  const top = cardTitle(v, main, T(v, 'Potenz: Was kann aus der Zelle werden?', 'Potency: what can the cell become?'), v.th.series[3], T(v, 'Potenz', 'Potency'));
  landscape(v, { x: main.x + 10, y: top, w: main.w - 20, h: main.y + main.h - top - 8 }, s);

  card(v, side);
  const x = side.x + f.inner;
  const w = side.w - 2 * f.inner;
  const end = side.y + side.h - 10;
  label(v, T(v, 'Startzelle', 'Starting cell'), x, side.y + 18, { size: 13, color: v.th.muted });
  let y = side.y + 30;
  y += chipRow(v, x, y, w, STARTS.map((z) => ({ id: `z-${z}`, name: BUTTON[z], on: s.z === z, color: v.th.series[3]! })), f.narrow ? 3 : 2) + 12;
  if (v.hide) {
    block(v, T(v, 'Wie vielseitig ist diese Zelle? Welche Ziele kann sie erreichen?', 'How versatile is this cell? Which goals can it reach?'), x, y, w, end, { size: 15, weight: 650 });
    return;
  }
  const pot = POTENCY[s.z];
  y = block(v, loc(v, START[s.z]), x, y, w, end, { size: 15, weight: 700, gap: 4 });
  badge(v, x, y, loc(v, POT[pot]), v.th.series[4]!);
  y += 32;
  y = block(v, loc(v, POT_TEXT[pot]), x, y, w, end);
  const ok = reaches(s.z, s.ziel);
  y = block(v, `${T(v, 'Ziel', 'Goal')}: ${loc(v, GOAL[s.ziel])} – ${ok ? T(v, 'erreichbar', 'reachable') : T(v, 'nicht erreichbar', 'not reachable')}`, x, y, w, end, { weight: 700 });
  if (s.z === 'blut') {
    const h = Math.min(140, end - y - 4);
    const textW = w - h * 0.65 - 8;
    if (h >= 60) {
      const pic: Rect = { x, y: end - h, w: h * 0.65, h };
      if (!photo(v, 'nabel', pic)) {
        roundRect(v.g, pic.x + 6, pic.y + 10, pic.w - 12, pic.h - 10, 8);
        v.g.fillStyle = mixColor(v.th.series[1]!, '#000000', 0.35);
        v.g.fill();
        v.g.fillStyle = withAlpha('#ffffff', 0.5);
        v.g.fillRect(pic.x + pic.w / 2 - 4, pic.y, 8, 12);
      }
      block(v, T(v, 'Blutstammzellen sitzen im Knochenmark. Auch das Blut der Nabelschnur enthält sie (Foto: Beutel mit Nabelschnurblut).', 'Blood stem cells live in the bone marrow. Umbilical cord blood contains them too (photo: bag of cord blood).'), pic.x + pic.w + 8, end - h + 4, textW, end, { size: 12, color: v.th.muted });
    }
  } else if (s.z === 'hautsz') block(v, T(v, 'Auch Erwachsene haben Stammzellen: in der Haut, im Darm und im Knochenmark.', 'Adults have stem cells too: in the skin, gut and bone marrow.'), x, y, w, end, { size: 12.5, color: v.th.muted });
  else if (s.z === 'es') block(v, T(v, 'Gewonnen aus der inneren Zellmasse der Blastozyste. Zwischenstufen sind hier weggelassen.', 'Obtained from the inner cell mass of the blastocyst. Intermediate steps are left out here.'), x, y, w, end, { size: 12.5, color: v.th.muted });
  else block(v, T(v, 'Die Bahn zeigt eine Auswahl von Zelltypen.', 'The track shows a selection of cell types.'), x, y, w, end, { size: 12.5, color: v.th.muted });
}
