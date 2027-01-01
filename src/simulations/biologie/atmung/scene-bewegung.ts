/** Ansicht „Atembewegung“: Brustkorb im Schnitt, Glockenmodell, Druck- und Volumenkurve. */
import { drawImageFit, drawArrowHead, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, curve, fit, frame, label, paragraph, veil, wrap, type Axes, type PanelView } from '../../../sim-core/bio';
import { breathAt, MUSCLES, toggle, type ArtId } from './model';
import { at, badge, CHEST, colors, dome, drawChest, drawJar, fitBox, JAR, jarSpots, wallPoint, type ChestState, type Place } from './shapes';

export interface MoveState {
  art: ArtId;
  /** Stelle im Atemzug 0…1 */
  x: number;
  setArt: (a: ArtId) => void;
  setX: (x: number) => void;
}

export function chestState(art: ArtId, x: number): ChestState {
  const b = breathAt(x, art);
  return { diaphragm: b.diaphragm, ribs: b.ribs, fill: b.fill, zf: MUSCLES[art].diaphragm > 0, zr: MUSCLES[art].ribs > 0 };
}

/** Luftstrom über der Luftröhre */
function airArrow(v: PanelView, x: number, y: number, dir: 1 | -1, strength: number): void {
  if (strength < 0.08) return;
  const g = v.g;
  const c = colors(v).tubeDark;
  const len = 8 + 16 * strength;
  g.save();
  g.strokeStyle = c;
  g.fillStyle = c;
  g.lineWidth = 3.5;
  g.lineCap = 'round';
  for (const dx of [-17, 17]) {
    g.beginPath();
    g.moveTo(x + dx, y - (dir * len) / 2);
    g.lineTo(x + dx, y + (dir * len) / 2);
    g.stroke();
    drawArrowHead(g, x + dx, y + (dir * len) / 2 + dir * 5, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 9);
  }
  g.restore();
}

interface Tag {
  key: string;
  /** Ankerpunkt in Brustkorb-Koordinaten */
  p: [number, number];
  side: -1 | 1;
  y: number;
  muscle?: 'diaphragm' | 'ribs';
}

function chestCard(v: PanelView, r: Rect, s: MoveState): void {
  const g = v.g;
  card(v, r, v.th.series[1]);
  const top = cardTitle(v, r, v.tr('bTitle'), v.th.series[1]!);
  const st = chestState(s.art, s.x);
  const b = breathAt(s.x, s.art);
  const narrow = r.w < 440;
  const side = narrow ? 68 : Math.min(108, r.w * 0.2);
  const textH = narrow ? 62 : 56;
  const box: Rect = { x: r.x + side * 0.72, y: top + 2, w: r.w - 1.44 * side, h: r.y + r.h - textH - top - 4 };
  const p: Place = fitBox(box, CHEST.w, CHEST.h);
  drawChest(v, p, st);
  const flow = -b.pressure;
  const head = at(p, 150, 22);
  airArrow(v, head.x, head.y, flow > 0 ? 1 : -1, Math.abs(flow));

  const h = dome(st.diaphragm);
  const rib = wallPoint(-1, 122, st.ribs, -11);
  const zr = wallPoint(-1, 170, st.ribs, -11);
  const ribR = wallPoint(1, 250, st.ribs, -11);
  const tags: Tag[] = [
    { key: 'lLungeR', p: [88, 118], side: -1, y: 78 },
    { key: 'lZr', p: [zr.x, zr.y], side: -1, y: 160, muscle: 'ribs' },
    { key: 'lZf', p: [62, h.right + 10], side: -1, y: narrow ? 262 : 286, muscle: 'diaphragm' },
    { key: 'lRippe', p: [rib.x + 2, rib.y], side: -1, y: 34 },
    { key: 'lTrachea', p: [155, 50], side: 1, y: 34 },
    { key: 'lLungeL', p: [222, 118], side: 1, y: 92 },
    { key: 'lHerz', p: [176, 190 + 26 * st.diaphragm], side: 1, y: 182 },
    { key: 'lRippe', p: [ribR.x, ribR.y], side: 1, y: 270 },
  ];
  const size = narrow ? 11.5 : 13;
  const lh = size + 2;
  tags.forEach((t, i) => {
    if (i === tags.length - 1) return;
    const q = at(p, t.p[0], t.p[1]);
    const left = t.side < 0;
    const y = at(p, 0, t.y).y;
    const x = left ? r.x + 8 : r.x + r.w - 8;
    const off = t.muscle ? (t.muscle === 'diaphragm' ? !st.zf : !st.zr) : false;
    const lines = v.hide ? ['?'] : [...v.tr(t.key).split('|'), ...(off ? [`(${v.tr('offMuscle')})`] : [])];
    const w = Math.max(...lines.map((l) => (g.font = `600 ${size}px ${v.th.font}`, g.measureText(l).width)));
    g.save();
    g.strokeStyle = t.muscle ? colors(v).muscleDark : v.th.muted;
    g.lineWidth = t.muscle ? 1.6 : 1;
    g.beginPath();
    g.moveTo(left ? x + w + 3 : x - w - 3, y);
    g.lineTo(q.x, q.y);
    g.stroke();
    g.fillStyle = g.strokeStyle;
    g.beginPath();
    g.arc(q.x, q.y, 2.6, 0, Math.PI * 2);
    g.fill();
    g.restore();
    lines.forEach((l, k) => label(v, l, x, y - ((lines.length - 1) * lh) / 2 + k * lh, { size, align: left ? 'left' : 'right', weight: t.muscle ? 700 : 500, halo: true }));
    if (t.muscle) {
      const m = t.muscle;
      const hh = Math.max(34, lines.length * lh + 6);
      v.hit(`m_${m}`, { x: left ? x - 3 : x - w - 3, y: y - hh / 2, w: w + 6, h: hh }, v.tr(m === 'diaphragm' ? 'toggleZf' : 'toggleZr'));
    }
  });
  // Muskeln auch direkt im Bild antippbar
  const zfA = at(p, 40, h.right - 14);
  v.hit('m_diaphragm', { x: zfA.x, y: zfA.y, w: 220 * p.s, h: 60 * p.s });
  for (const sx of [-6, 262]) {
    const q = at(p, sx, 60);
    v.hit('m_ribs', { x: q.x, y: q.y, w: 44 * p.s, h: 180 * p.s });
  }

  const y = r.y + r.h - textH;
  label(v, v.tr('sideR'), r.x + 8, y - 6, { size: 11, color: v.th.muted });
  label(v, v.tr('sideL'), r.x + r.w - 8, y - 6, { size: 11, color: v.th.muted, align: 'right' });
  const phase = v.hide ? v.tr('pHidden') : v.tr(`ph_${b.phase}`);
  label(v, phase, r.x + r.w / 2, y + 12, { size: fit(v, phase, 15, r.w - 24, 750), weight: 750, align: 'center', color: v.th.series[1] });
  if (!v.hide) {
    const key = b.phase === 'still' ? 't_still' : b.phase === 'aus' ? 't_aus' : `t_${s.art}_ein`;
    const text = v.tr(key);
    const lines = wrap(v, text, r.w - 28, 13);
    if (lines.length <= 2) lines.forEach((l, i) => label(v, l, r.x + r.w / 2, y + 32 + i * 16, { size: 13, align: 'center' }));
    else paragraph(v, text, r.x + 12, y + 23, r.w - 24, { size: 12, maxH: textH - 24 });
  }
}

function jarCard(v: PanelView, r: Rect, s: MoveState): void {
  card(v, r, v.th.series[3]);
  const top = cardTitle(v, r, v.tr('gTitle'), v.th.series[3]!);
  // das echte Modell klein zum Vergleich; die bewegte Zeichnung bleibt
  const real = v.image('bellJar');
  if (real && r.w >= 240) drawImageFit(v.g, real, { x: r.x + r.w - 54, y: r.y + 5, w: 48, h: 60 });
  const st = chestState(s.art, s.x);
  const d = st.zf ? st.fill : 0;
  // hohe Karte: Liste unter der Glocke; flache Karte: Liste daneben
  const tall = r.h > r.w * 1.15 || r.w < 200;
  // schmale flache Karte: je Eintrag zwei Zeilen (Teil und Bedeutung)
  const two = !tall && r.w < 300;
  const size = r.w < 200 ? 11 : 12;
  const rigid = !v.hide && !st.zf && st.zr;
  const note = rigid ? wrap(v, v.tr('gRigid'), r.w - 16, 11) : [];
  const noteH = note.length * 13 + (note.length ? 4 : 0);
  const lh = two ? 13 : size + 4;
  const listH = 4 * lh + 8;
  const bottom = r.y + r.h - noteH;
  const jarW = r.w * (two ? 0.54 : 0.5);
  const box: Rect = tall ? { x: r.x + 6, y: top, w: r.w - 12, h: bottom - top - listH - 4 } : { x: r.x + 6, y: top, w: jarW - 6, h: bottom - top - 8 };
  const p = fitBox(box, JAR.w, JAR.h + 10);
  drawJar(v, p, d, d);
  jarSpots(d).forEach((q, i) => {
    const a = at(p, q.x, q.y);
    badge(v, a.x, a.y, String(i + 1), v.th.series[3]!, tall || two ? 8 : 10);
  });
  const x = tall ? r.x + 8 : r.x + jarW + 2;
  const w = tall ? r.w - 16 : r.w - jarW - 8;
  const rows = two ? 8 : 4;
  let y = tall ? bottom - listH + 8 : top + Math.max(8, (bottom - top - rows * lh) / 2);
  for (let i = 0; i < 4; i++) {
    const full = v.hide ? '?' : v.tr(`g${i + 1}`);
    const parts = two && !v.hide ? full.split(': ') : [full];
    const first = `${i + 1}  ${parts[0]}${parts.length > 1 ? ':' : ''}`;
    label(v, first, x, y, { size: fit(v, first, size, w) });
    if (two) label(v, parts[1] ?? '', x + 12, y + lh, { size: fit(v, parts[1] ?? '', size, w - 12, 700), weight: 700 });
    y += two ? 2 * lh : lh;
  }
  note.forEach((l, i) => label(v, l, r.x + 8, bottom + 4 + i * 13, { size: 11, color: v.th.muted }));
}

function graph(v: PanelView, r: Rect, s: MoveState, kind: 'pressure' | 'vol'): void {
  const g = v.g;
  const b = breathAt(s.x, s.art);
  const color = kind === 'pressure' ? v.th.series[4]! : v.th.series[0]!;
  const value = kind === 'pressure' ? b.pressure : b.vol;
  const text = v.tr(kind === 'pressure' ? 'pPressure' : 'pVolume', kind === 'pressure' ? { p: `${value > 0.049 ? '+' : ''}${v.fmt.num(Math.abs(value) < 0.05 ? 0 : value, 1)}` } : { v: v.fmt.num(value, 2) });
  label(v, text, r.x, r.y + 8, { size: fit(v, text, 13, r.w, 700), weight: 700, color });
  const left = r.x + 26;
  const right = r.x + r.w - 6;
  const top = r.y + 22;
  const bottom = r.y + r.h - 6;
  const [lo, hi] = kind === 'pressure' ? [-1.2, 1.2] : [0, 0.55];
  const X = (t: number) => left + t * (right - left);
  const Y = (val: number) => bottom - ((val - lo) / (hi - lo)) * (bottom - top);
  const a: Axes = { left, right, top, bottom, X, Y, invX: (px) => (px - left) / (right - left) };
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.moveTo(left, Y(0));
  g.lineTo(right, Y(0));
  g.stroke();
  g.restore();
  for (const t of kind === 'pressure' ? [-1, 0, 1] : [0, 0.5]) label(v, v.fmt.num(t, 1), left - 4, Y(t), { size: 11, align: 'right', color: v.th.muted });
  curve(v, a, 1, (t) => (kind === 'pressure' ? breathAt(t, s.art).pressure : breathAt(t, s.art).vol), color, { width: 2.6, fill: kind === 'vol' });
  const u = ((s.x % 1) + 1) % 1;
  g.save();
  g.beginPath();
  g.arc(X(u), Y(value), 6, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  v.grab(`g_${kind}`, { x: left - 6, y: top - 6, w: right - left + 12, h: bottom - top + 12 }, (px) => s.setX(Math.max(0, Math.min(0.999, a.invX(px)))));
}

function graphCard(v: PanelView, r: Rect, s: MoveState): void {
  card(v, r, v.th.series[4]);
  const top = cardTitle(v, r, v.tr('pTitle'), v.th.series[4]!);
  if (v.hide) {
    veil(v, { x: r.x + 10, y: top, w: r.w - 20, h: r.y + r.h - top - 10 }, v.tr('pHidden'));
    return;
  }
  const noteH = 18;
  const h = (r.y + r.h - top - noteH) / 2;
  graph(v, { x: r.x + 10, y: top, w: r.w - 18, h: h - 4 }, s, 'pressure');
  graph(v, { x: r.x + 10, y: top + h, w: r.w - 18, h: h - 4 }, s, 'vol');
  const note = v.tr('bNote');
  label(v, note, r.x + r.w / 2, r.y + r.h - 10, { size: fit(v, note, 11.5, r.w - 12), align: 'center', color: v.th.muted });
}

export function drawBreathing(v: PanelView, r: Rect, s: MoveState): void {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  let chest: Rect, jar: Rect, graphs: Rect;
  if (f.narrow) {
    chest = { x: pad, y: pad, w: full, h: Math.round(H * 0.58) };
    const y = chest.y + chest.h + gap;
    const w = Math.round((full - gap) * 0.5);
    jar = { x: pad, y, w, h: H - chest.h - gap };
    graphs = { x: pad + w + gap, y, w: full - w - gap, h: jar.h };
  } else {
    chest = { x: pad, y: pad, w: Math.round(full * 0.58), h: H };
    const x = chest.x + chest.w + gap;
    const w = full - chest.w - gap;
    jar = { x, y: pad, w, h: Math.round((H - gap) * 0.53) };
    graphs = { x, y: jar.y + jar.h + gap, w, h: H - jar.h - gap };
  }
  clipTo(v, chest, () => chestCard(v, chest, s));
  clipTo(v, jar, () => jarCard(v, jar, s));
  clipTo(v, graphs, () => graphCard(v, graphs, s));
}

export function tapMuscle(s: MoveState, muscle: 'diaphragm' | 'ribs'): void {
  s.setArt(toggle(s.art, muscle));
}
