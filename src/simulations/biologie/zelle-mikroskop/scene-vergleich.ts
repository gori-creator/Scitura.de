/** Ansicht „Zellen vergleichen“: drei Zellen, Bestandteile antippen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, T, type BioView } from '../../../sim-core/bio';
import { drawCell } from './cells';
import { blocks, chips } from './common';
import { CELL_NAMES, CELL_TYPES, occurs, part, partsFor, type CellType } from './model';

export interface CompareState {
  sel: string;
  deep: boolean;
  hidden: boolean;
  time: number;
}

const REAL: Record<CellType, [string, string]> = {
  tier: ['meist 10–30 µm', 'mostly 10–30 µm'],
  pflanze: ['meist 20–300 µm', 'mostly 20–300 µm'],
  bakterium: ['meist 1–5 µm', 'mostly 1–5 µm'],
};

function cellPanel(v: BioView, r: Rect, type: CellType, s: CompareState): void {
  const sp = part(s.sel);
  const has = !sp || occurs(sp.id, type);
  card(v, r, sp ? (has ? v.th.series[3] : undefined) : v.th.series[0]);
  label(v, loc(v, CELL_NAMES[type]), r.x + 14, r.y + 20, { size: 15, weight: 700 });
  const size = T(v, ...REAL[type]);
  const beside = measure(v, size, 12) + measure(v, loc(v, CELL_NAMES[type]), 15, 700) + 40 < r.w;
  if (beside) label(v, size, r.x + r.w - 12, r.y + 20, { size: 12, align: 'right', color: v.th.muted });
  else label(v, size, r.x + 14, r.y + 38, { size: 12, color: v.th.muted });
  const top = beside ? 34 : 48;
  const bottom = sp && !s.hidden ? 24 : 8;
  drawCell(v.g, v.th, type, { x: r.x + 8, y: r.y + top, w: r.w - 16, h: r.h - top - bottom }, {
    selected: s.sel,
    deep: s.deep,
    time: s.time,
    hit: (id, box) => v.hit(`sel:${id}`, box),
  });
  if (sp && !s.hidden) {
    label(v, has ? T(v, '✓ vorhanden', '✓ present') : T(v, '– nicht vorhanden', '– not present'), r.x + r.w / 2, r.y + r.h - 13, { size: 12.5, align: 'center', weight: has ? 700 : 500, color: has ? v.th.series[2] : v.th.muted });
  }
}

function table(v: BioView, r: Rect, y: number, s: CompareState): void {
  const list = partsFor(s.deep);
  const x = r.x + 14;
  const w = r.w - 28;
  const col = Math.min(74, w * 0.19);
  const nameW = w - 3 * col;
  const short: [string, string][] = [['Tier', 'animal'], ['Pflanze', 'plant'], ['Bakt.', 'bact.']];
  const rh = Math.min(22, (r.y + r.h - 8 - y - 18) / list.length);
  if (rh < 12) return;
  short.forEach((h, i) => label(v, T(v, ...h), x + nameW + col * (i + 0.5), y + 8, { size: 12, weight: 700, align: 'center' }));
  y += 18;
  for (const p of list) {
    const row = { x: r.x + 6, y, w: r.w - 12, h: rh };
    let name = loc(v, p.name).replace(/ \(.*\)/, '');
    if (p.id === 'er' && measure(v, name, 12.5) > nameW) name = 'ER';
    while (measure(v, name, 12.5) > nameW && name.length > 4) name = `${name.slice(0, -2)}…`;
    v.g.strokeStyle = withAlpha(v.th.text, 0.08);
    v.g.lineWidth = 1;
    v.g.beginPath();
    v.g.moveTo(x, y);
    v.g.lineTo(x + w, y);
    v.g.stroke();
    label(v, name, x, y + rh / 2, { size: 12.5 });
    CELL_TYPES.forEach((t, i) => {
      const yes = p.cells.includes(t);
      label(v, s.hidden ? '?' : yes ? '✓' : '–', x + nameW + col * (i + 0.5), y + rh / 2, { size: 13, align: 'center', weight: 700, color: yes && !s.hidden ? v.th.series[2] : v.th.muted });
    });
    v.hit(`sel:${p.id}`, row);
    y += rh;
  }
}

function infoCard(v: BioView, r: Rect, s: CompareState): void {
  const sp = part(s.sel);
  const accent = v.th.series[sp ? 3 : 4]!;
  card(v, r, accent);
  const x = r.x + 14;
  const w = r.w - 28;
  let y = cardTitle(v, r, sp ? (s.hidden ? T(v, 'Bestandteil ?', 'part ?') : loc(v, sp.name)) : T(v, 'Wer hat was?', 'Who has what?'), accent);
  if (!sp) {
    table(v, r, y - 6, s);
    return;
  }
  const list = [{ text: loc(v, sp.task), size: 14.5 }] as { text: string; size?: number; color?: string; weight?: number | string }[];
  if (!s.hidden) {
    const inCells = sp.cells.map((c) => loc(v, CELL_NAMES[c])).join(', ');
    list.push({ text: T(v, `Vorkommen: ${inCells}`, `Found in: ${inCells}`), size: 14, weight: 650 });
    if (sp.note) list.push({ text: loc(v, sp.note), size: 13.5 });
  }
  list.push({ text: T(v, 'Schnittbild mit Modellfarben, nicht maßstäblich.', 'Sectional model with model colours, not to scale.'), size: 12, color: v.th.muted });
  y = blocks(v, list, x, y, w, r.y + r.h - 8);
}

export function drawCompare(v: BioView, r: Rect, s: CompareState): void {
  const pad = 10;
  const list = partsFor(s.deep).map((p) => ({ id: `sel:${p.id}`, text: s.hidden ? '?' : loc(v, p.name).replace(/ \(.*\)/, ''), active: s.sel === p.id, aria: loc(v, p.name) }));
  if (!s.hidden) list.push({ id: 'sel:none', text: T(v, 'Übersicht', 'overview'), active: !part(s.sel), aria: T(v, 'Übersicht', 'overview') });
  if (r.w >= 620 || r.w > r.h) {
    // Die Übersichtstabelle braucht mehr Höhe als die Zellen
    const bottomH = Math.max(150, Math.min(340, r.h * (part(s.sel) ? 0.4 : 0.5)));
    const cellsH = r.h - 3 * pad - bottomH;
    const cw = (r.w - 4 * pad) / 3;
    CELL_TYPES.forEach((t, i) => cellPanel(v, { x: pad + i * (cw + pad), y: pad, w: cw, h: cellsH }, t, s));
    const y = cellsH + 2 * pad;
    const chipW = Math.min(r.w * 0.42, 400);
    const need = chips(v, list, pad, y, chipW, { draw: false });
    if (need <= bottomH) {
      chips(v, list, pad, y + (bottomH - need) / 2, chipW, { center: true });
      infoCard(v, { x: chipW + 2 * pad, y, w: r.w - chipW - 3 * pad, h: bottomH }, s);
    } else {
      // flaches Fenster: Tabelle und Zellen sind selbst antippbar
      let top = y;
      if (part(s.sel)) top += chips(v, [{ id: 'sel:none', text: T(v, 'Zur Übersicht', 'back to overview'), active: false }], pad, y, r.w - 2 * pad, { center: true, h: 26 }) + 6;
      infoCard(v, { x: pad, y: top, w: r.w - 2 * pad, h: r.h - top - pad }, s);
    }
    return;
  }
  // Handy: Tier und Pflanze nebeneinander, Bakterium darunter, darunter die Karte
  const half = (r.w - 2 * pad - 6) / 2;
  const h1 = Math.min(170, r.h * 0.23);
  const h2 = Math.min(120, r.h * 0.17);
  cellPanel(v, { x: pad, y: pad, w: half, h: h1 }, 'tier', s);
  cellPanel(v, { x: pad + half + 6, y: pad, w: half, h: h1 }, 'pflanze', s);
  cellPanel(v, { x: pad, y: pad + h1 + 6, w: r.w - 2 * pad, h: h2 }, 'bakterium', s);
  let y = pad + h1 + h2 + 14;
  if (part(s.sel)) y += chips(v, [{ id: 'sel:none', text: T(v, 'Zur Übersicht', 'back to overview'), active: false }], pad, y, r.w - 2 * pad, { center: true, h: 28 }) + 8;
  infoCard(v, { x: pad, y, w: r.w - 2 * pad, h: r.h - y - pad }, s);
}
