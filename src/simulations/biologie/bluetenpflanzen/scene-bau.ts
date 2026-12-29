/** Ansicht „Bau der Blüte“: Kirschblüte im Längsschnitt, Teile antippen; dazu das Blütendiagramm. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { ANCHORS, at, colors, drawFlowerSection, fitFlower, oval, petal, sepal, shade } from './art';
import { PARTS, type PartId } from './model';

export interface BauState {
  part: PartId | null;
  diagram: boolean;
}

/** Beschriftungen: Teil, Höhe im Entwurfsmaß, Seite (−1 links) */
const LABELS: readonly { id: PartId; y: number; side: -1 | 1 }[] = [
  { id: 'krone', y: 56, side: -1 },
  { id: 'faden', y: 112, side: -1 },
  { id: 'kelch', y: 158, side: -1 },
  { id: 'becher', y: 196, side: -1 },
  { id: 'beutel', y: 40, side: 1 },
  { id: 'narbe', y: 80, side: 1 },
  { id: 'griffel', y: 116, side: 1 },
  { id: 'knoten', y: 150, side: 1 },
  { id: 'anlage', y: 192, side: 1 },
];

/** Blüte mit Beschriftungen am Rand; `mark` hebt ein Teil hervor */
export function flowerWithLabels(v: PanelView, r: Rect, mark: PartId | null): void {
  const g = v.g;
  const narrow = r.w < 460;
  const side = narrow ? Math.max(66, r.w * 0.2) : Math.max(92, r.w * 0.2);
  const inner: Rect = { x: r.x + side * 0.82, y: r.y + 8, w: r.w - side * 1.64, h: r.h - 26 };
  const p = fitFlower(inner);
  drawFlowerSection(v, p, { mark });
  const size = narrow ? 12 : 14;
  const lh = size + 2;
  for (const l of LABELS) {
    const on = !v.hide && mark === l.id;
    const lines = v.hide ? ['?'] : v.tr(`pa_${l.id}`).split('|');
    const q = at(p, ...ANCHORS[l.id]);
    const y = at(p, 0, l.y).y;
    const left = l.side < 0;
    const x = left ? r.x + 8 : r.x + r.w - 8;
    g.font = `700 ${size}px ${v.th.font}`;
    const w = Math.min(side - 6, Math.max(...lines.map((t) => g.measureText(t).width)));
    const end = left ? x + w + 5 : x - w - 5;
    g.save();
    g.strokeStyle = on ? v.th.series[0]! : v.th.muted;
    g.lineWidth = on ? 2 : 1;
    g.beginPath();
    g.moveTo(end, y);
    g.lineTo(q.x, q.y);
    g.stroke();
    g.fillStyle = on ? v.th.series[0]! : v.th.muted;
    g.beginPath();
    g.arc(q.x, q.y, on ? 3.6 : 2.4, 0, Math.PI * 2);
    g.fill();
    g.restore();
    lines.forEach((t, i) => label(v, t, x, y - ((lines.length - 1) * lh) / 2 + i * lh, { size: fit(v, t, size, side - 6, 700), align: left ? 'left' : 'right', weight: on ? 700 : 500, color: on ? v.th.series[0] : v.th.text, halo: true }));
    const h = Math.max(26, lines.length * lh + 6);
    v.hit(`part_${l.id}`, { x: left ? x - 4 : x - w - 4, y: y - h / 2, w: w + 8, h }, v.hide ? undefined : v.tr('goPart', { p: v.tr(`pn_${l.id}`) }));
  }
  // die Teile selbst sind auch antippbar (Rechtecke im Entwurfsmaß)
  const spots: [PartId, number, number, number, number][] = [
    ['narbe', 88, 46, 24, 22],
    ['griffel', 94, 68, 12, 60],
    ['anlage', 92, 150, 18, 26],
    ['knoten', 81, 130, 38, 54],
    ['becher', 66, 140, 68, 56],
    ['beutel', 28, 36, 40, 34],
    ['faden', 40, 74, 34, 36],
    ['krone', 6, 40, 50, 66],
    ['kelch', 26, 152, 36, 22],
  ];
  for (const [id, x, y, w, h] of spots) {
    const q = at(p, x, y);
    v.hit(`part_${id}`, { x: q.x, y: q.y, w: w * p.s, h: h * p.s });
  }
}

/** Blütendiagramm: Ringe von außen nach innen */
export function drawDiagram(v: PanelView, cx: number, cy: number, R: number): void {
  const g = v.g;
  const c = colors(v);
  g.save();
  for (const k of [0.99, 0.72, 0.5]) {
    g.beginPath();
    g.arc(cx, cy, R * k, 0, Math.PI * 2);
    g.strokeStyle = withAlpha(v.th.muted, 0.35);
    g.setLineDash([3, 4]);
    g.lineWidth = 1;
    g.stroke();
  }
  g.setLineDash([]);
  // Kelch (außen) und Krone in den Lücken
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5 + Math.PI / 5;
    const arc = (rad: number, spread: number, w: number, color: string) => {
      g.beginPath();
      g.arc(cx, cy, rad, a - spread, a + spread);
      g.quadraticCurveTo(cx + Math.cos(a) * (rad + w), cy + Math.sin(a) * (rad + w), cx + Math.cos(a - spread) * rad, cy + Math.sin(a - spread) * rad);
      g.fillStyle = color;
      g.fill();
    };
    arc(R * 0.94, 0.42, R * 0.13, c.sepal);
  }
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    g.beginPath();
    g.arc(cx, cy, R * 0.7, a - 0.5, a + 0.5);
    g.strokeStyle = c.petalEdge;
    g.lineWidth = R * 0.13;
    g.lineCap = 'round';
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, R * 0.7, a - 0.5, a + 0.5);
    g.strokeStyle = c.petal;
    g.lineWidth = R * 0.1;
    g.stroke();
  }
  // Staubblätter: 25 kleine Beutel in zwei Ringen
  for (let i = 0; i < 25; i++) {
    const inner = i < 10;
    const a = inner ? (i * Math.PI * 2) / 10 + 0.3 : ((i - 10) * Math.PI * 2) / 15;
    const rad = R * (inner ? 0.39 : 0.53);
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    for (const s of [-1, 1]) oval(g, x - Math.sin(a) * s * R * 0.028, y + Math.cos(a) * s * R * 0.028, R * 0.05, R * 0.028, c.anther, c.antherEdge, 0.7, a);
  }
  // Fruchtblatt im Querschnitt
  oval(g, cx, cy, R * 0.23, R * 0.23, shade(g, cx - R * 0.2, cy - R * 0.2, cx + R * 0.2, cy + R * 0.2, c.flesh, c.ovary), c.cupDark, 1.4);
  oval(g, cx, cy, R * 0.12, R * 0.14, c.cupIn, c.cupDark, 1);
  oval(g, cx, cy + R * 0.02, R * 0.06, R * 0.08, c.ovule, c.ovuleEdge, 1);
  g.restore();
}

export function drawBau(v: PanelView, r: Rect, s: BauState): void {
  const g = v.g;
  const c = colors(v);
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.58) } : { x: pad, y: pad, w: Math.round(full * 0.6), h: H };
  const info: Rect = f.narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: H - left.h - gap } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: H };
  card(v, left);
  g.save();
  roundRect(g, left.x + 1, left.y + 1, left.w - 2, left.h - 2, 11);
  g.clip();
  // Himmel als Hintergrund, damit die weißen Blätter hervortreten
  g.fillStyle = shade(g, 0, left.y, 0, left.y + left.h, v.th.dark ? '#15273f' : '#cfe4fb', v.th.dark ? '#111a26' : '#f2f8ff');
  g.fillRect(left.x, left.y, left.w, left.h);
  g.restore();
  flowerWithLabels(v, { x: left.x, y: left.y, w: left.w, h: left.h - 16 }, v.hide ? s.part : s.part);
  label(v, v.tr('bauNote'), left.x + left.w / 2, left.y + left.h - 11, { size: fit(v, v.tr('bauNote'), 11.5, left.w - 20), align: 'center', color: v.th.muted });

  card(v, info, v.th.series[0]!);
  clipTo(v, info, () => {
    const title = s.diagram ? v.tr('dg_title') : v.hide ? '?' : s.part ? v.tr(`pn_${s.part}`) : v.tr('bauAll');
    const y = cardTitle(v, info, title, v.th.series[0]!);
    const chipH = 30;
    const w = info.w - 2 * inner;
    const bottom = info.y + info.h - chipH - 12;
    const bx: Rect = { x: info.x + inner, y: info.y + info.h - chipH - 8, w, h: chipH };
    if (s.diagram) {
      const sideBySide = f.narrow;
      const R = sideBySide ? Math.min((bottom - y) / 2 - 4, w * 0.24) : Math.min(w * 0.36, (bottom - y) * 0.3);
      if (sideBySide) {
        drawDiagram(v, info.x + inner + R, y + R + 2, R);
        const tx = info.x + inner + 2 * R + 10;
        const tw = info.x + info.w - inner - tx;
        const h = paragraph(v, v.tr('dg_formula'), tx, y, tw, { size: 13, weight: 700, color: v.th.series[0], maxH: (bottom - y) * 0.5 });
        paragraph(v, v.tr('dg_text'), tx, y + h + 4, tw, { size: 13, maxH: bottom - y - h - 4 });
      } else {
        drawDiagram(v, info.x + info.w / 2, y + R + 4, R);
        let yy = y + 2 * R + 18;
        yy += paragraph(v, v.tr('dg_formula'), info.x + inner, yy, w, { size: 14, weight: 700, color: v.th.series[0] }) + 6;
        paragraph(v, v.tr('dg_text'), info.x + inner, yy, w, { size: 13.5, maxH: bottom - yy });
      }
    } else if (v.hide) {
      paragraph(v, v.tr('bauHidden'), info.x + inner, y, w, { size: 14 });
    } else {
      let yy = y;
      yy += paragraph(v, s.part ? v.tr(`pd_${s.part}`) : v.tr('bauAllText'), info.x + inner, yy, w, { size: f.narrow ? 14 : 15, maxH: bottom - yy }) + 10;
      if (!f.narrow) partPicture(v, { x: info.x + inner, y: yy, w, h: bottom - yy - 4 }, s.part, c);
    }
    const n = 1;
    const cw = Math.min(170, bx.w / n);
    const q: Rect = { x: bx.x + (bx.w - cw) / 2, y: bx.y, w: cw, h: bx.h };
    chip(v, q, v.tr('dg_button'), s.diagram, v.th.series[0]!);
    v.hit('diag', q, v.tr('dg_button'));
  });
}

/** kleines Schaubild zum gewählten Teil unter dem Text (nur im breiten Aufbau) */
function partPicture(v: PanelView, r: Rect, part: PartId | null, c: ReturnType<typeof colors>): void {
  if (r.h < 70) return;
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.min(r.w, r.h) * 0.45;
  if (part === 'krone' || part === 'kelch' || part === null) {
    g.save();
    if (part === 'kelch') for (let i = 0; i < 5; i++) sepal(v, c, cx, cy, cx + Math.cos(i * 1.2566 - 1.5708) * R, cy + Math.sin(i * 1.2566 - 1.5708) * R, { width: R * 0.22 });
    else for (let i = 0; i < 5; i++) petal(v, c, cx, cy, i * 1.2566 - 1.5708, R, R * 0.92);
    oval(g, cx, cy, R * 0.16, R * 0.16, c.cup, c.cupDark, 1.2);
    g.restore();
    label(v, part === 'kelch' ? '5' : '5', cx, cy, { size: 13, weight: 700, align: 'center' });
    return;
  }
  const s = R / 62;
  const p = { x: cx - 100 * s, y: cy - 118 * s, s };
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  // Ausschnitt um das Teil, vergrößert
  const [ax, ay] = ANCHORS[part];
  const k = part === 'becher' || part === 'knoten' || part === 'anlage' ? 2.2 : 1.7;
  p.s = s * k;
  p.x = cx - ax * p.s;
  p.y = cy - ay * p.s;
  drawFlowerSection(v, p, { mark: part });
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.strokeStyle = withAlpha(v.th.muted, 0.4);
  g.stroke();
  g.restore();
}

export { PARTS };
