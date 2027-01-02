/** Ansicht „Gleiche DNA“: eine Zelle groß, ihr DNA-Stück mit vier Genen, daneben alle vier Zellen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { ball, COL, helix, ink, mrna, shade, shadow, tag, type Pt } from './draw';
import { CELLS, GENES, isRead, type CellType } from './model';
import { CELL, GENE } from './names';

const TAU = Math.PI * 2;
export const geneColor = (v: PanelView, i: number): string => v.th.series[[3, 5, 4, 1][i]!]!;

/** Zellform in `r`; gezeichnet, ein Zellkern je Zelle (Muskelfaser mehrere) */
export function cellShape(v: PanelView, type: CellType, r: Rect, small = false): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.w / 2.2, r.h / 1.5) / 100;
  const fill = (color: string, path: () => void) => {
    const gr = g.createRadialGradient(cx - 40 * s, cy - 35 * s, 5 * s, cx, cy, 130 * s);
    gr.addColorStop(0, v.th.dark ? shade(color, 0.35) : '#ffffff');
    gr.addColorStop(1, v.th.dark ? shade(color, 0.6) : color);
    g.beginPath();
    path();
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = v.th.dark ? color : shade(color, 0.35);
    g.lineWidth = small ? 1.2 : 2;
    g.lineJoin = 'round';
    g.stroke();
  };
  const P = (x: number, y: number): Pt => [cx + x * s, cy + y * s];
  const blob = (pts: readonly Pt[]) => () => {
    const n = pts.length;
    const mid = (i: number): Pt => [(pts[i % n]![0] + pts[(i + 1) % n]![0]) / 2, (pts[i % n]![1] + pts[(i + 1) % n]![1]) / 2];
    g.moveTo(...(mid(n - 1) as [number, number]));
    for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i]![0], pts[i]![1], ...(mid(i) as [number, number]));
    g.closePath();
  };
  const nucleus = (x: number, y: number, rx: number, ry: number) => {
    ball(g, cx + x * s, cy + y * s, rx * s, '#8d6cc4', ry * s);
    ball(g, cx + (x + rx * 0.25) * s, cy + (y + ry * 0.15) * s, rx * 0.25 * s, '#6a4aa3', ry * 0.25 * s);
  };
  shadow(g, cx, cy + { haut: 56, nerv: 70, leber: 70, muskel: 46 }[type] * s, 105 * s, 14 * s);
  if (type === 'haut') {
    const skin = '#f0c3a2';
    fill(skin, blob([P(-110, -8), P(-70, -46), P(0, -52), P(80, -40), P(112, 4), P(70, 44), P(-10, 52), P(-82, 38)]));
    nucleus(8, -2, 30, 22);
    // Keratinfäden
    g.strokeStyle = withAlpha('#a9673f', 0.7);
    g.lineWidth = Math.max(1, 2 * s);
    for (const [a, b, c] of [
      [-85, 10, -20],
      [-70, -25, -30],
      [40, 30, 20],
      [55, -20, 30],
    ] as const) {
      g.beginPath();
      g.moveTo(...(P(a, b) as [number, number]));
      g.quadraticCurveTo(cx + (a + 22) * s, cy + c * s * 0.5, ...(P(a + 44, b + 6) as [number, number]));
      g.stroke();
    }
  } else if (type === 'nerv') {
    const nerve = '#f2d27a';
    g.strokeStyle = v.th.dark ? nerve : shade(nerve, 0.28);
    g.lineCap = 'round';
    for (const [a, b, c, d] of [
      [-70, -30, -104, -62],
      [-70, -30, -116, -22],
      [-62, 20, -110, 30],
      [-62, 20, -92, 64],
      [-40, -30, -30, -68],
      [-30, 24, -20, 66],
      [80, 8, 112, -22],
      [80, 8, 115, 16],
      [80, 8, 104, 44],
    ] as const) {
      g.lineWidth = (c > 60 ? 4 : 7) * s;
      g.beginPath();
      g.moveTo(...(P(a === 80 ? 82 : -48, a === 80 ? 10 : 0) as [number, number]));
      g.quadraticCurveTo(...(P(a, b) as [number, number]), ...(P(c, d) as [number, number]));
      g.stroke();
    }
    g.lineWidth = 11 * s;
    g.beginPath();
    g.moveTo(...(P(-30, 2) as [number, number]));
    g.quadraticCurveTo(...(P(30, 20) as [number, number]), ...(P(82, 10) as [number, number]));
    g.stroke();
    fill(nerve, blob([P(-82, -22), P(-48, -38), P(-18, -20), P(-14, 10), P(-40, 34), P(-70, 24), P(-86, 2)]));
    nucleus(-50, -2, 19, 19);
  } else if (type === 'leber') {
    const liver = '#d89a86';
    fill(liver, blob([P(-58, -58), P(12, -68), P(68, -38), P(74, 22), P(28, 62), P(-46, 58), P(-82, 8)]));
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      ball(g, cx + Math.cos(a) * (46 + (i % 3) * 7) * s, cy + Math.sin(a) * (38 + (i % 2) * 9) * s, 4 * s, '#b96a55');
    }
    nucleus(-4, -4, 28, 27);
  } else {
    const muscle = '#d9767a';
    fill(muscle, () => roundRect(g, cx - 114 * s, cy - 36 * s, 228 * s, 72 * s, 30 * s));
    g.strokeStyle = withAlpha('#7c2a30', 0.45);
    g.lineWidth = Math.max(1, 4 * s);
    for (let x = -94; x <= 96; x += 14) {
      g.beginPath();
      g.moveTo(cx + x * s, cy - 33 * s);
      g.lineTo(cx + x * s, cy + 33 * s);
      g.stroke();
    }
    nucleus(-62, -22, 18, 10);
    nucleus(8, 23, 18, 10);
    nucleus(70, -22, 18, 10);
  }
}

/** DNA-Stück mit vier Genen; abgelesen wird das Gen der gewählten Zelle */
function genes(v: PanelView, r: Rect, cell: CellType): void {
  const g = v.g;
  const y = r.y + r.h - 40;
  const x0 = r.x + 4;
  const w = r.w - 8;
  const gw = w / 4;
  GENES.forEach((gene, i) => {
    const read = !v.hide && isRead(cell, gene);
    const x = x0 + i * gw;
    const c = geneColor(v, i);
    roundRect(g, x + 4, y - 13, gw - 8, 26, 8);
    g.fillStyle = withAlpha(c, read ? 0.5 : 0.16);
    g.fill();
    g.strokeStyle = read ? c : withAlpha(c, 0.55);
    g.lineWidth = read ? 2 : 1;
    g.stroke();
  });
  const path: Pt[] = [];
  for (let x = x0; x <= x0 + w; x += 6) path.push([x, y]);
  helix(v, path, { amp: 7, turn: 34, color: COL.dna(v) });
  GENES.forEach((gene, i) => {
    const read = !v.hide && isRead(cell, gene);
    const x = x0 + i * gw + gw / 2;
    const name = GENE[gene][v.lang];
    label(v, name, x, y + 23, { size: fit(v, name, 12.5, gw - 4, read ? 700 : 400), align: 'center', weight: read ? 700 : 400, color: read ? v.th.text : v.th.muted });
    if (!read) return;
    ball(g, x - gw * 0.22, y - 6, 15, '#6f86a8', 12);
    for (let k = 0; k < 3; k++) {
      const lift = 24 + k * 13;
      if (y - lift - 5 < r.y) break;
      mrna(v, x - gw * 0.28 + k * 5, y - lift, gw * 0.55, 3.5, 1 - k * 0.22);
    }
    tag(v, 'mRNA', x + gw * 0.18, Math.max(r.y + 12, y - 66), r, 11.5);
  });
}

export function drawCells(v: PanelView, r: Rect, cell: CellType): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.57);
  card(v, a, v.th.series[4]);
  const top = cardTitle(v, a, CELL[cell][v.lang], v.th.series[4]);
  const stripH = f.narrow ? 112 : 150;
  const inner: Rect = { x: a.x + f.inner, y: top, w: a.w - 2 * f.inner, h: a.y + a.h - top - 8 };
  cellShape(v, cell, { x: inner.x, y: inner.y, w: inner.w, h: inner.h - stripH });
  genes(v, { x: inner.x, y: inner.y + inner.h - stripH, w: inner.w, h: stripH }, cell);

  card(v, b, v.th.series[0]);
  const y = cardTitle(v, b, T(v, 'Vier Zellen, dieselben Gene', 'Four cells, the same genes'), v.th.series[0], T(v, 'Dieselben Gene', 'Same genes'));
  const note = f.narrow ? 20 : 66;
  const rowH = Math.min(70, (b.y + b.h - y - note - 8) / 4);
  CELLS.forEach((c, i) => {
    const row: Rect = { x: b.x + 8, y: y + i * rowH, w: b.w - 16, h: rowH - 4 };
    const on = c === cell;
    roundRect(v.g, row.x, row.y, row.w, row.h, 9);
    v.g.fillStyle = withAlpha(v.th.text, on ? 0.09 : 0.03);
    v.g.fill();
    v.g.strokeStyle = on ? v.th.series[0]! : withAlpha(v.th.text, 0.12);
    v.g.lineWidth = on ? 2 : 1;
    v.g.stroke();
    const iw = Math.min(56, row.w * 0.2);
    cellShape(v, c, { x: row.x + 4, y: row.y + 2, w: iw, h: row.h - 4 }, true);
    const nameX = row.x + iw + 10;
    const nameW = row.w - iw - 12 - 4 * 24;
    const name = CELL[c][v.lang];
    label(v, name, nameX, row.y + row.h / 2, { size: fit(v, name, 13, nameW, on ? 700 : 400), weight: on ? 700 : 400 });
    GENES.forEach((gene, k) => {
      const x = row.x + row.w - (4 - k) * 24 + 2;
      const yy = row.y + row.h / 2 - 9;
      const col = geneColor(v, k);
      const read = !v.hide && isRead(c, gene);
      roundRect(v.g, x, yy, 18, 18, 5);
      v.g.fillStyle = read ? col : ink(v);
      v.g.fill();
      v.g.strokeStyle = col;
      v.g.lineWidth = 2;
      v.g.stroke();
      if (v.hide) label(v, '?', x + 9, yy + 10, { size: 12, align: 'center', color: v.th.muted });
    });
    v.hit(`zelle-${c}`, row, CELL[c][v.lang]);
  });
  const ny = y + 4 * rowH + 4;
  const text = T(v, 'Gefülltes Kästchen: Gen wird stark abgelesen. Leeres: Gen ist da, aber stumm.', 'Filled box: the gene is strongly read. Empty: the gene is there but silent.');
  paragraph(v, f.narrow ? T(v, 'Gefüllt: abgelesen. Leer: da, aber stumm.', 'Filled: read. Empty: there but silent.') : text, b.x + 12, ny, b.w - 24, { size: 12, color: v.th.muted, maxH: b.y + b.h - ny - 4 });
  if (v.hide) tag(v, T(v, 'Welches Gen wird abgelesen?', 'Which gene is read?'), a.x + a.w / 2, a.y + a.h - stripH + 22, a, 14);
}
