/** Ansicht „Flüssiges Mosaik“: Schnitt durch die Membran mit ihren Bauteilen. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, chipRow, drawChannel, frame, label, loc, paragraph, T, type PanelView } from '../../../sim-core/bio';
import { badge, blob, cholesterol, lipid, liquid, sugar } from './draw';
import { PART, PART_TEXT, PARTS, type Part } from './names';

export function drawMosaik(v: PanelView, r: Rect, sel: Part): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const sh = f.narrow ? Math.round(H * 0.55) : Math.round(H * 0.68);
  const scene: Rect = { x, y, w: W, h: sh };
  const info: Rect = { x, y: y + sh + f.gap, w: W, h: H - sh - f.gap };
  liquid(v, scene, false, () => membrane(v, scene, sel, f.narrow));

  card(v, info);
  const color = v.th.series[0]!;
  const items = PARTS.map((p, i) => ({ id: `teil-${p}`, name: { de: v.hide ? `${i + 1}` : `${i + 1} ${PART[p].de}`, en: v.hide ? `${i + 1}` : `${i + 1} ${PART[p].en}` }, on: p === sel, color }));
  const cols = f.narrow ? 2 : 3;
  const ch = chipRow(v, info.x + 10, info.y + 10, info.w - 20, items, cols);
  const ty = info.y + 10 + ch + 10;
  const text = v.hide ? T(v, 'Benenne das markierte Teil und erkläre seine Aufgabe.', 'Name the marked part and explain its job.') : `${loc(v, PART[sel])}: ${loc(v, PART_TEXT[sel])}`;
  paragraph(v, text, info.x + 14, ty, info.w - 28, { size: 13.5, maxH: info.y + info.h - ty - 6 });
}

function membrane(v: PanelView, c: Rect, sel: Part, narrow: boolean): void {
  const g = v.g;
  const col = bioColors(v.th);
  const R = Math.min(narrow ? 9 : 12.5, c.h / (narrow ? 32 : 26));
  const len = R * 4.5;
  const T2 = 2 * (R * 0.6 + len) + R * 2 + 2;
  const mid = c.y + c.h * 0.545;
  const top = mid - T2 / 2 + R;
  const bot = mid + T2 / 2 - R;
  const at = (fx: number) => c.x + c.w * fx;
  const idx = (p: Part) => PARTS.indexOf(p) + 1;
  // Proteine
  const xChan = at(0.33);
  const xRec = at(0.62);
  const xGly = at(0.8);
  const xPer = at(0.9);
  const xChol = at(0.18);
  const wChan = R * (narrow ? 5.8 : 7);
  const wRec = R * (narrow ? 4.8 : 5.6);
  const gaps = [
    { x: xChan, w: wChan },
    { x: xRec, w: wRec },
    { x: xChol, w: R * 1.7 },
  ];
  const free = (x: number) => gaps.every((q) => Math.abs(x - q.x) > q.w / 2 + R * 0.25);
  const step = R * 2.05;
  const wob = (i: number) => (v.still ? 0 : Math.sin(v.time * 2.4 + i * 1.9) * 0.16);

  // hintere Lage: verkürzt und blass, gibt Tiefe
  for (let x = c.x + step * 0.9, i = 0; x < c.x + c.w; x += step, i++) lipid(v, x, top - R * 1.5, Math.PI / 2, R * 0.8, { len: len * 0.5, alpha: 0.35 });
  let n = 0;
  for (let x = c.x + R + 2; x < c.x + c.w - R; x += step, n++) {
    if (!free(x)) continue;
    lipid(v, x, top, Math.PI / 2, R, { len, kink: n % 3 === 1, wob: wob(n) });
    lipid(v, x + step * 0.35 > c.x + c.w - R ? x : x, bot, -Math.PI / 2, R, { len, kink: n % 4 === 2, wob: wob(n + 7) });
  }
  cholesterol(v, xChol, top + R * 0.4, 1, R * 0.76);
  cholesterol(v, xChol, bot - R * 0.4, -1, R * 0.76);

  // Kanal
  drawChannel(g, v.th, xChan, mid, { width: wChan, height: T2 * 1.16, open: 1, color: col.protein });
  // Rezeptor mit Bindetasche
  const recColor = mixColor(col.protein, v.th.series[0]!, 0.5);
  blob(v, xRec, mid, wRec, T2 * 1.14, recColor);
  blob(v, xRec, mid - T2 * 0.62, wRec * 0.95, T2 * 0.26, recColor);
  g.fillStyle = v.th.dark ? '#0d1420' : '#eef4ff';
  g.beginPath();
  g.arc(xRec - wRec * 0.06, mid - T2 * 0.76, wRec * 0.17, 0, Math.PI * 2);
  g.fill();
  // Botenstoff über der Tasche
  const bob = v.still ? 0 : Math.sin(v.time * 1.5) * 3;
  blob(v, xRec - wRec * 0.06, mid - T2 * 0.93 + bob, wRec * 0.24, wRec * 0.22, v.th.series[3]!);
  // Zuckerketten außen: an Lipid (Glykolipid) und am Rezeptor (Glykoprotein)
  const sr = R * 0.6;
  sugar(v, xGly, top - R * 0.6, sr);
  sugar(v, xRec + wRec * 0.32, mid - T2 * 0.68, sr);
  // angelagertes Protein innen
  blob(v, xPer, bot + R * 2.3, R * 5.4, R * 3, mixColor(col.protein, v.th.series[4]!, 0.55));

  const inkColor = v.th.series[0]!;
  const spots: Record<Part, { bx: number; by: number; tx: number; ty: number }> = {
    lipid: { bx: at(0.07), by: top - R - 30, tx: at(0.07), ty: top - R },
    chol: { bx: xChol, by: top - R - 30, tx: xChol, ty: top + R },
    kanal: { bx: xChan, by: mid - T2 * 0.58 - 20, tx: xChan - wChan * 0.25, ty: mid - T2 * 0.54 },
    rezeptor: { bx: xRec, by: Math.min(c.y + c.h - 16, bot + R + 30), tx: xRec, ty: mid + T2 * 0.5 },
    zucker: { bx: Math.min(c.x + c.w - 18, xGly + sr * 5), by: top - R * 0.6 - sr * 3, tx: xGly + sr * 2, ty: top - R * 0.6 - sr * 3 },
    peripher: { bx: xPer, by: Math.min(c.y + c.h - (narrow ? 38 : 20), bot + R * 2.3 + R * 3.6), tx: xPer, ty: bot + R * 3.2 },
  };
  for (const p of PARTS) {
    const s = spots[p];
    const on = p === sel;
    g.save();
    g.strokeStyle = on ? inkColor : withAlpha(v.th.text, 0.45);
    g.lineWidth = on ? 2 : 1;
    g.beginPath();
    g.moveTo(s.bx, s.by);
    g.lineTo(s.tx, s.ty);
    g.stroke();
    g.restore();
    badge(v, s.bx, s.by, idx(p), on, inkColor);
    v.hit(`teil-${p}`, { x: s.bx - 16, y: s.by - 16, w: 32, h: 32 }, v.hide ? `${idx(p)}` : loc(v, PART[p]));
  }
  label(v, T(v, 'außen (Zellumgebung)', 'outside (surroundings)'), c.x + 12, c.y + 18, { size: 13, weight: 650 });
  label(v, T(v, 'innen (Zellplasma)', 'inside (cytoplasm)'), c.x + 12, c.y + c.h - 16, { size: 13, weight: 650 });
  if (!narrow) label(v, T(v, 'Dicke etwa 7 bis 8 nm', 'about 7 to 8 nm thick'), c.x + c.w - 12, c.y + 18, { size: 12, align: 'right', color: v.th.muted });
  else label(v, T(v, 'etwa 7–8 nm dick', 'about 7–8 nm thick'), c.x + c.w - 10, c.y + c.h - 16, { size: 11, align: 'right', color: v.th.muted });
}
