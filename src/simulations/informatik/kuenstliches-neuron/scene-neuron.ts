/** Ansicht „Ein Neuron“: Alltagsfall mit drei Eingaben, Gewichte an den Verbindungen, Vergleich mit dem Schwellenwert, alle acht Fälle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { neuronMistakes, neuronOutput, weightedSum, type Neuron } from '../../../sim-core/info';
import { heading, paragraph, text, type View } from './common';
import { casesOf, type Scene } from './data';
import { compareText, sumText } from './model';
import { badColor, banner, link, mainColor, marker, neuronCircle, okColor, outColor, panel, titleRow, valueBox, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface NeuronState {
  scene: Scene;
  n: Neuron;
  /** Eingaben, je 0 oder 1. */
  x: readonly number[];
  hidden: boolean;
}

export function neuronMessage(v: Tv, s: NeuronState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const out = neuronOutput(s.n, s.x);
  const want = s.scene.want(s.x[0]!, s.x[1]!, s.x[2]!) ? 1 : 0;
  const wrong = neuronMistakes(s.n, casesOf(s.scene));
  const now = v.tr('nNow', { c: compareText(weightedSum(s.n, s.x), s.n.s, v.fmt), o: out, r: (out ? s.scene.on : s.scene.off)[v.lang] });
  if (!wrong) return { text: `${now} ${v.tr('nAll')}`, tone: 'ok' };
  return { text: `${now} ${v.tr(out === want ? 'nFits' : 'nMisfit', { k: 8 - wrong })}`, tone: out === want ? 'info' : 'no' };
}

export function drawNeuron(v: View, r: Rect, s: NeuronState): void {
  titleRow(v, v.tr('nTitle', { s: s.scene.label[v.lang] }), r.w);
  const m = neuronMessage(v, s);
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    paragraph(v, s.scene.goal[v.lang], 8, 30, 470, { size: 13.5, color: v.th.muted, maxLines: 3 });
    const area: Rect = { x: 8, y: 92, w: 470, h: r.h - bh - 92 - 78 };
    drawSketch(v, area, s);
    drawSums(v, { x: 8, y: r.h - bh - 74, w: 470, h: 58 }, s);
    drawCases(v, { x: 492, y: 34, w: r.w - 500, h: r.h - bh - 50 }, s);
    return;
  }
  const bh = banner(v, 8, r.h - 78, r.w - 16, m, 70);
  const goalH = paragraph(v, s.scene.goal[v.lang], 8, 28, r.w - 16, { size: 13, color: v.th.muted, maxLines: 4 });
  const casesH = 128;
  const casesY = r.h - bh - 14 - casesH;
  const sumY = casesY - 50;
  drawSketch(v, { x: 8, y: 36 + goalH, w: r.w - 16, h: sumY - goalH - 42 }, s);
  drawSums(v, { x: 8, y: sumY, w: r.w - 16, h: 46 }, s);
  drawCasesCompact(v, { x: 8, y: casesY, w: r.w - 16, h: casesH }, s);
}

/** Eingaben links, Rechenkreis in der Mitte, Ergebnis rechts. */
function drawSketch(v: View, r: Rect, s: NeuronState): void {
  const { n, x, scene } = s;
  const wide = !v.compact;
  const boxW = wide ? 152 : 122;
  const outW = wide ? 116 : 88;
  const boxH = Math.min(wide ? 58 : 60, (r.h - 24) / 3);
  const gap = Math.min(26, (r.h - 3 * boxH) / 2);
  const top = r.y + (r.h - 3 * boxH - 2 * gap) / 2;
  const cy = r.y + r.h / 2;
  const rad = wide ? 46 : 33;
  const cx = wide ? r.x + 292 : r.x + 206;
  const out = neuronOutput(n, x);
  const ox = r.x + r.w - outW;
  // Weg zur Ausgabe
  {
    const g = v.g;
    g.save();
    g.strokeStyle = !s.hidden && out ? outColor(v, 1) : withAlpha(v.th.text, 0.35);
    g.lineWidth = !s.hidden && out ? 4 : 1.5;
    g.beginPath();
    g.moveTo(cx + rad, cy);
    g.lineTo(ox, cy);
    g.stroke();
    g.restore();
  }
  scene.inputs.forEach((label, i) => {
    const y = top + i * (boxH + gap) + boxH / 2;
    link(v, r.x + boxW, y, cx - rad * 0.8, cy + (i - 1) * rad * 0.5, n.w[i]!, x[i] === 1, wide ? 0.42 : 0.5);
    valueBox(v, { x: r.x, y: y - boxH / 2, w: boxW, h: boxH }, label[v.lang], x[i]!, { id: `in-${i}`, aria: `${label[v.lang]}: ${x[i]}` });
  });
  neuronCircle(v, cx, cy, rad, s.hidden ? '?' : v.fmt.num(weightedSum(n, x), 2), v.fmt.num(n.s, 2), s.hidden ? null : out);
  const tileH = Math.min(r.h, wide ? 150 : 130);
  const key = s.hidden ? null : out ? scene.image.on : scene.image.off;
  const t: Rect = { x: ox, y: cy - tileH / 2, w: outW, h: tileH };
  if (key) drawTile(v, t, key, `${out}: ${(out ? scene.on : scene.off)[v.lang]}`);
  else {
    const g = v.g;
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 8);
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fill();
    g.restore();
    text(v, '?', t.x + t.w / 2, cy, { size: 30, weight: 700, align: 'center', base: 'middle' });
  }
}

function drawSums(v: View, r: Rect, s: NeuronState): void {
  const size = v.compact ? 13 : 15;
  if (s.hidden) {
    text(v, `${v.tr('sum')}: ?`, r.x, r.y + 16, { size, weight: 600 });
    return;
  }
  const sum = weightedSum(s.n, s.x);
  paragraph(v, `${v.tr('sum')}: ${sumText(s.n, s.x, v.fmt)}`, r.x, r.y, r.w, { size, weight: 600, maxLines: 1 });
  paragraph(v, `${v.tr('compare')}: ${compareText(sum, s.n.s, v.fmt)} → ${v.tr('outputIs', { o: neuronOutput(s.n, s.x) })}`, r.x, r.y + (v.compact ? 21 : 26), r.w, { size, maxLines: 1 });
}

/** Tabelle aller acht Fälle: gewünschte und wirkliche Ausgabe. */
function drawCases(v: View, r: Rect, s: NeuronState): void {
  panel(v, r);
  const rows = casesOf(s.scene);
  const right = 8 - neuronMistakes(s.n, rows);
  heading(v, v.tr('nCases', { k: s.hidden ? '?' : right }), r.x + 10, r.y + 18);
  const colW = 34;
  const xOf = (i: number) => r.x + 26 + i * colW;
  const wantX = r.x + r.w - 92;
  const outX = r.x + r.w - 34;
  const y0 = r.y + 40;
  for (let i = 0; i < 3; i++) text(v, `x${['₁', '₂', '₃'][i]}`, xOf(i), y0, { size: 12.5, weight: 700, align: 'center', color: v.th.muted });
  text(v, v.tr('want'), wantX, y0, { size: 12.5, weight: 700, align: 'center', color: v.th.muted });
  text(v, v.tr('out'), outX, y0, { size: 12.5, weight: 700, align: 'center', color: v.th.muted });
  const rowH = Math.min(40, (r.h - 58) / 8);
  const now = s.x.join('');
  rows.forEach((c, k) => {
    const y = y0 + 8 + k * rowH;
    const out = neuronOutput(s.n, c.x);
    const bad = !s.hidden && out !== c.t;
    drawRow(v, { x: r.x + 6, y, w: r.w - 12, h: rowH - 3 }, c.id === now, bad);
    const mid = y + (rowH - 3) / 2 + 0.5;
    c.x.forEach((q, i) => text(v, String(q), xOf(i), mid, { size: 14, weight: q ? 700 : 400, align: 'center', base: 'middle', color: q ? v.th.text : v.th.muted }));
    marker(v, c.t, wantX - 9, mid, 5);
    text(v, String(c.t), wantX + 7, mid, { size: 14, weight: 700, align: 'center', base: 'middle' });
    text(v, s.hidden ? '?' : `${out} ${bad ? '✗' : '✓'}`, outX, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: s.hidden ? v.th.muted : bad ? badColor(v) : okColor(v) });
    v.hit(`case-${c.id}`, { x: r.x + 6, y, w: r.w - 12, h: rowH - 3 }, v.tr('nCase', { x: c.x.join(' '), w: c.t }));
  });
}
/** Schmal: acht Felder in zwei Reihen. */
function drawCasesCompact(v: View, r: Rect, s: NeuronState): void {
  const rows = casesOf(s.scene);
  heading(v, v.tr('nCasesShort', { k: s.hidden ? '?' : 8 - neuronMistakes(s.n, rows) }), r.x, r.y + 12);
  const w = (r.w - 3 * 6) / 4;
  const h = (r.h - 20 - 6) / 2;
  rows.forEach((c, k) => {
    const b: Rect = { x: r.x + (k % 4) * (w + 6), y: r.y + 20 + Math.floor(k / 4) * (h + 6), w, h };
    const out = neuronOutput(s.n, c.x);
    const bad = !s.hidden && out !== c.t;
    drawRow(v, b, c.id === s.x.join(''), bad);
    text(v, c.x.join(' '), b.x + w / 2, b.y + 17, { size: 14, weight: 700, align: 'center' });
    text(v, `${v.tr('want')} ${c.t} ${s.hidden ? '' : bad ? '✗' : '✓'}`, b.x + w / 2, b.y + 36, { size: 12.5, weight: 600, align: 'center', color: s.hidden ? v.th.muted : bad ? badColor(v) : okColor(v) });
    v.hit(`case-${c.id}`, b, v.tr('nCase', { x: c.x.join(' '), w: c.t }));
  });
}
function drawRow(v: View, r: Rect, active: boolean, bad: boolean): void {
  const g = v.g;
  const col = bad ? badColor(v) : mainColor(v);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = withAlpha(active || bad ? col : v.th.text, active ? 0.16 : bad ? 0.1 : 0.04);
  g.fill();
  if (active) {
    g.strokeStyle = mainColor(v);
    g.lineWidth = 2;
    g.stroke();
  }
  g.restore();
}
