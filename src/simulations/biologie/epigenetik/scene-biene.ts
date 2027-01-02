/** Ansicht „Königin oder Arbeiterin?“: Futter und Methyltransferase Dnmt3 bei Honigbienen-Larven. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, frame, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { animal, ball, shade, shadow, tag } from './draw';
import { BEE_MM, fate } from './model';

/** Wabenzelle mit Futter und Larve */
function comb(v: PanelView, cx: number, cy: number, r: number, jelly: boolean): void {
  const g = v.g;
  shadow(g, cx, cy + r * 1.02, r, r * 0.22);
  const hex = (k: number) => {
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k);
    }
    g.closePath();
  };
  hex(1.08);
  g.fillStyle = '#b9811f';
  g.fill();
  hex(0.94);
  const wax = g.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
  wax.addColorStop(0, '#8a5c12');
  wax.addColorStop(1, '#e8b445');
  g.fillStyle = wax;
  g.fill();
  const food = jelly ? '#f7f4ea' : '#e8a21c';
  ball(g, cx, cy + r * 0.3, r * 0.68, food, r * 0.42);
  if (!jelly) for (let i = 0; i < 9; i++) ball(g, cx + Math.cos(i * 2.4) * r * 0.4, cy + r * 0.3 + Math.sin(i * 2.4) * r * 0.22, r * 0.08, '#f2c81f');
  // Larve: eingerollte, geringelte Made
  const wob = v.still ? 0 : Math.sin(v.time * 2) * 0.08;
  for (let i = 0; i < 12; i++) {
    const a = 0.7 + (i / 12) * 4.6 + wob;
    const s = r * (0.12 + 0.07 * Math.sin((i / 11) * Math.PI));
    ball(g, cx + Math.cos(a) * r * 0.36, cy + Math.sin(a) * r * 0.32 + r * 0.02, s, '#f3ead2');
  }
  g.strokeStyle = shade('#b9811f', 0.3);
  g.lineWidth = 2;
  hex(1.08);
  g.stroke();
}

export function drawBees(v: PanelView, r: Rect, jelly: boolean, dnmt: boolean): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.68, 0.68);
  card(v, a, v.th.series[3]);
  const top = cardTitle(v, a, T(v, 'Eine weibliche Larve', 'A female larva'), v.th.series[3]);
  const chipsH = 76;
  const area: Rect = { x: a.x + 10, y: top, w: a.w - 20, h: a.y + a.h - top - chipsH - 8 };
  const R = Math.min(area.w * 0.15, area.h * 0.33);
  const lx = area.x + R * 1.15;
  const ly = area.y + area.h * 0.46;
  comb(v, lx, ly, R, jelly);
  tag(v, jelly ? T(v, 'Gelée royale', 'royal jelly') : T(v, 'Pollen und Honig', 'pollen and honey'), lx, ly + R * 1.4, area, 12.5);
  const ax = lx + R * 1.25;
  const g = v.g;
  g.strokeStyle = v.th.muted;
  g.fillStyle = v.th.muted;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(ax, ly);
  g.lineTo(ax + 18, ly);
  g.stroke();
  g.beginPath();
  g.moveTo(ax + 28, ly);
  g.lineTo(ax + 17, ly - 7);
  g.lineTo(ax + 17, ly + 7);
  g.closePath();
  g.fill();
  const res: Rect = { x: ax + 34, y: area.y, w: area.x + area.w - ax - 34, h: area.h };
  if (v.hide) veil(v, res, T(v, 'Was wird aus ihr?', 'What will she become?'));
  else {
    const out = fate(jelly, dnmt);
    const ratio = BEE_MM.arbeiterin / BEE_MM.koenigin;
    if (out === 'viele') {
      const W = Math.min(res.w, res.h * 0.95);
      animal(v, 'bienenkoenigin', { x: res.x + (res.w - W) / 2, y: res.y, w: W, h: res.h * 0.5 - 22 });
      tag(v, T(v, 'viele: Königin', 'many: queen'), res.x + res.w / 2, res.y + res.h * 0.5 - 10, res, 13);
      animal(v, 'honigbiene', { x: res.x + (res.w - W * ratio) / 2, y: res.y + res.h * 0.5 + 2, w: W * ratio, h: res.h * 0.5 - 26 });
      tag(v, T(v, 'ein Teil: Arbeiterin', 'some: worker'), res.x + res.w / 2, res.y + res.h - 12, res, 13);
    } else {
      const queen = out === 'koenigin';
      const W = Math.min(res.w, res.h * 1.6) * (queen ? 1 : ratio);
      animal(v, queen ? 'bienenkoenigin' : 'honigbiene', { x: res.x + (res.w - W) / 2, y: res.y, w: W, h: res.h * 0.72 });
      tag(v, queen ? T(v, `Königin, etwa ${BEE_MM.koenigin} mm`, `queen, about ${BEE_MM.koenigin} mm`) : T(v, `Arbeiterin, etwa ${BEE_MM.arbeiterin} mm`, `worker, about ${BEE_MM.arbeiterin} mm`), res.x + res.w / 2, res.y + res.h * 0.72 + 16, res, 13);
    }
  }
  const y = a.y + a.h - chipsH;
  const x = a.x + 12;
  const w = a.w - 24;
  const c1: Rect = { x, y, w, h: 30 };
  const t1 = jelly ? T(v, 'Futter: dauerhaft Gelée royale', 'Food: royal jelly all the time') : T(v, 'Futter: ab Tag 4 Pollen und Honig', 'Food: pollen and honey from day 4');
  chip(v, c1, t1, jelly, v.th.series[3]!);
  v.hit('futter', c1, t1);
  const c2: Rect = { x, y: y + 36, w, h: 30 };
  const t2 = dnmt ? T(v, 'Enzym Dnmt3: aktiv', 'Enzyme Dnmt3: active') : T(v, 'Enzym Dnmt3: ausgeschaltet', 'Enzyme Dnmt3: switched off');
  chip(v, c2, t2, dnmt, v.th.series[1]!);
  v.hit('dnmt', c2, t2);

  card(v, b, v.th.series[1]);
  const by = cardTitle(v, b, T(v, 'Was weiß man?', 'What is known?'), v.th.series[1]);
  const facts = f.narrow
    ? T(v, 'Dnmt3 setzt Methylgruppen an die DNA. Versuch 2008: Ohne Dnmt3 wurden viele Larven Königinnen. Königin und Arbeiterin unterscheiden sich bei rund 550 Genen in der Methylierung. Bienen-DNA trägt viel weniger Methyl als menschliche.', 'Dnmt3 adds methyl groups to DNA. 2008 experiment: without Dnmt3 many larvae became queens. Queen and worker differ in the methylation of about 550 genes. Bee DNA carries far less methyl than human DNA.')
    : T(v, 'Das Enzym Dnmt3 setzt Methylgruppen an die DNA.\nVersuch 2008: Forschende schalteten es in jungen Larven aus. Viele wurden Königinnen, ähnlich wie nach Gelée royale.\nKönigin und Arbeiterin unterscheiden sich bei rund 550 Genen in der Methylierung.', 'The enzyme Dnmt3 adds methyl groups to DNA.\n2008 experiment: researchers switched it off in young larvae. Many became queens, much like after royal jelly.\nQueen and worker differ in the methylation of about 550 genes.');
  if (v.hide) {
    paragraph(v, T(v, 'Überlege: Was bestimmt, ob eine Königin oder eine Arbeiterin entsteht?', 'Think: what decides whether a queen or a worker develops?'), b.x + 12, by, b.w - 24, { size: 13, maxH: b.y + b.h - by - 8 });
    return;
  }
  let yy = by;
  const maxY = b.y + b.h - (f.narrow ? 6 : 78);
  for (const part of facts.split('\n')) yy += paragraph(v, part, b.x + 12, yy, b.w - 24, { size: 12.5, maxH: maxY - yy }) + 8;
  if (!f.narrow) {
    const box: Rect = { x: b.x + 8, y: b.y + b.h - 72, w: b.w - 16, h: 64 };
    roundRect(g, box.x, box.y, box.w, box.h, 9);
    g.fillStyle = withAlpha(v.th.series[3]!, 0.14);
    g.fill();
    const warn = T(v, 'Bienen-DNA trägt viel weniger Methyl als menschliche. Auf uns übertragen darf man das nicht.', 'Bee DNA carries far less methyl than human DNA. This cannot be applied to us.');
    paragraph(v, warn, box.x + 8, box.y + 6, box.w - 16, { size: 12, maxH: box.h - 10 });
  }
}
