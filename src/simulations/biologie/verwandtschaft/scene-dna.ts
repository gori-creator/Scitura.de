/** Ansicht „DNA vergleichen“: ausgerichtete Sequenzen, markierte Unterschiede, Tabelle. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { baseColor, card, cardTitle, fit, frame, label, type PanelView } from '../../../sim-core/bio';
import { diffPositions, distance, pairKey, SEQ_IDS, SEQ_LENGTH, SEQUENCES, type SeqId } from './model';
import { say } from './ui';

export interface DnaState {
  x: SeqId;
  y: SeqId;
  /** Zählfortschritt 0 … 1 */
  z: number;
  /** bereits verglichene Paare */
  seen: ReadonlySet<string>;
}

export function drawDna(v: PanelView, r: Rect, s: DnaState): void {
  const f = frame(r);
  const g = v.g;
  const same = s.x === s.y;
  let seqR: Rect;
  let tabR: Rect;
  let infoR: Rect | null = null;
  if (f.narrow) {
    const h = Math.round(r.h * 0.62);
    seqR = { x: f.pad, y: f.pad, w: r.w - 2 * f.pad, h: h - f.pad };
    tabR = { x: f.pad, y: h + f.gap, w: seqR.w, h: r.h - h - f.gap - f.pad };
  } else {
    const h = Math.round(r.h * 0.56);
    seqR = { x: f.pad, y: f.pad, w: r.w - 2 * f.pad, h: h - f.pad };
    const tw = Math.round((seqR.w - f.gap) * 0.5);
    tabR = { x: f.pad, y: h + f.gap, w: tw, h: r.h - h - f.gap - f.pad };
    infoR = { x: f.pad + tw + f.gap, y: tabR.y, w: seqR.w - tw - f.gap, h: tabR.h };
  }
  card(v, seqR, v.th.series[0]);
  card(v, tabR);

  /* ---------- Sequenzen ---------- */
  const y = cardTitle(v, seqR, v.tr('dnaTitle'), v.th.series[0], v.tr('dnaShort')) + 6;
  const diff = same ? [] : diffPositions(SEQUENCES[s.x], SEQUENCES[s.y]);
  const counted = diff.filter((i) => (i + 1) / SEQ_LENGTH <= s.z + 1e-9);
  const n = counted.length;
  const status = same
    ? v.tr('lcaSame')
    : v.hide
      ? v.tr('dnaHidden', { a: s.x, b: s.y })
      : v.tr(s.z < 1 ? 'dnaCounting' : 'dnaCount', { a: v.tr('seqName', { s: s.x }), b: v.tr('seqName', { s: s.y }), n });
  const statusH = f.narrow ? 36 : 26;
  const blocks = seqR.w < 620 ? 2 : 1;
  const per = SEQ_LENGTH / blocks;
  const nameW = seqR.w < 420 ? 46 : 76;
  const cell = Math.min(f.narrow ? 30 : 31, (seqR.w - nameW - 24) / per);
  const rowsAvail = seqR.y + seqR.h - y - statusH - 8 - (blocks - 1) * 12;
  const rowH = Math.min(38, rowsAvail / (4 * blocks));
  const tileH = Math.min(rowH - 5, cell * 1.3);
  const x0 = seqR.x + 10 + nameW + Math.max(0, (seqR.w - nameW - 24 - cell * per) / 2);
  const scan = !same && !v.still && s.z < 1 ? Math.floor(s.z * SEQ_LENGTH) : -1;
  for (let block = 0; block < blocks; block++) {
    const by = y + block * (4 * rowH + 12);
    SEQ_IDS.forEach((id, row) => {
      const ry = by + row * rowH;
      const sel = id === s.x || id === s.y;
      const nx = seqR.x + 10;
      roundRect(g, nx, ry + 1, seqR.w - 20, rowH - 2, 8);
      g.fillStyle = sel ? withAlpha(v.th.series[0]!, v.th.dark ? 0.2 : 0.09) : 'transparent';
      g.fill();
      const name = nameW < 60 ? id : v.tr('seqName', { s: id });
      label(v, name, nx + 8, ry + rowH / 2, { size: fit(v, name, 14, nameW - 12, 700), weight: sel ? 750 : 500 });
      for (let k = 0; k < per; k++) {
        const i = block * per + k;
        const base = SEQUENCES[id][i]! as 'A' | 'C' | 'G' | 'T';
        const col = baseColor(v.th, base);
        const bx = x0 + k * cell;
        const marked = sel && counted.includes(i);
        g.save();
        g.globalAlpha = sel ? 1 : 0.55;
        roundRect(g, bx + 1.5, ry + (rowH - tileH) / 2, cell - 3, tileH, Math.min(6, cell / 4));
        g.fillStyle = col;
        g.fill();
        g.restore();
        label(v, base, bx + cell / 2, ry + rowH / 2 + 0.5, { size: Math.max(11.5, Math.min(16, cell * 0.6)), weight: 750, align: 'center', color: textOn(col, v.th) });
        if (marked) {
          roundRect(g, bx + 0.5, ry + (rowH - tileH) / 2 - 2, cell - 1, tileH + 4, Math.min(7, cell / 3.5));
          g.strokeStyle = v.th.text;
          g.lineWidth = 2.4;
          g.stroke();
        }
      }
      v.hit(`row_${id}`, { x: nx, y: ry, w: seqR.w - 20, h: rowH }, v.tr('pickRow', { s: id }));
    });
    // Spalten mit Unterschied über beide Zeilen markieren
    for (let k = 0; k < per; k++) {
      const i = block * per + k;
      const cx = x0 + k * cell + cell / 2;
      if (counted.includes(i)) {
        g.beginPath();
        g.moveTo(cx - 4, by - 7);
        g.lineTo(cx + 4, by - 7);
        g.lineTo(cx, by - 1);
        g.closePath();
        g.fillStyle = v.th.series[1]!;
        g.fill();
      }
      if (i === scan) {
        roundRect(g, x0 + k * cell, by - 2, cell, 4 * rowH + 4, 6);
        g.strokeStyle = v.th.series[3]!;
        g.lineWidth = 2;
        g.stroke();
      }
    }
  }
  const sy = y + blocks * 4 * rowH + (blocks - 1) * 12 + 6;
  say(v, status, seqR.x + f.inner, sy, seqR.w - 2 * f.inner, { size: f.narrow ? 14 : 15.5, weight: 700, gap: 0, maxH: seqR.y + seqR.h - sy - 2 });

  /* ---------- Tabelle ---------- */
  let ty = cardTitle(v, tabR, v.tr('tableTitle'));
  const note = f.narrow || tabR.h > 190;
  const cw = Math.min(62, (tabR.w - 24) / 5);
  const chA = tabR.y + tabR.h - ty - (note && f.narrow ? 40 : 8);
  const ch = Math.min(34, chA / 5);
  const tx = tabR.x + (tabR.w - cw * 5) / 2;
  SEQ_IDS.forEach((id, i) => {
    label(v, id, tx + cw * (i + 1.5), ty + ch / 2, { size: 14, weight: 750, align: 'center' });
    label(v, id, tx + cw / 2, ty + ch * (i + 1.5), { size: 14, weight: 750, align: 'center' });
  });
  SEQ_IDS.forEach((a, i) => {
    SEQ_IDS.forEach((b, j) => {
      const cx = tx + cw * (j + 1);
      const cy = ty + ch * (i + 1);
      const cur = !same && pairKey(a, b) === pairKey(s.x, s.y);
      roundRect(g, cx + 2, cy + 2, cw - 4, ch - 4, 6);
      g.fillStyle = cur ? withAlpha(v.th.series[3]!, v.th.dark ? 0.35 : 0.22) : withAlpha(v.th.text, i === j ? 0.1 : 0.045);
      g.fill();
      if (i === j) {
        label(v, '0', cx + cw / 2, cy + ch / 2, { size: 13, align: 'center', color: v.th.muted });
        return;
      }
      const known = s.seen.has(pairKey(a, b)) || (cur && s.z >= 1);
      const text = known && !v.hide ? v.fmt.num(distance(a, b), 0) : '?';
      label(v, text, cx + cw / 2, cy + ch / 2 + 0.5, { size: 15, weight: known ? 750 : 500, align: 'center', color: known ? v.th.text : v.th.muted });
      v.hit(`pair_${a}${b}`, { x: cx, y: cy, w: cw, h: ch }, v.tr('pickPair', { a, b }));
    });
  });
  ty += ch * 5 + 6;
  if (infoR) {
    card(v, infoR);
    const x = infoR.x + f.inner;
    const w = infoR.w - 2 * f.inner;
    let iy = infoR.y + 14;
    iy = say(v, v.tr('tableNote'), x, iy, w, { size: 14, maxH: infoR.y + infoR.h - iy - 8, gap: 10 });
    say(v, v.tr('tableNote2'), x, iy, w, { size: 14, weight: 650, maxH: infoR.y + infoR.h - iy - 8 });
  } else say(v, v.tr('tableNote2'), tabR.x + f.inner, ty, tabR.w - 2 * f.inner, { size: 12.5, color: v.th.muted, maxH: tabR.y + tabR.h - ty - 4 });
}
