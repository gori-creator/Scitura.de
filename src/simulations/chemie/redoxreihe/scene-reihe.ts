/**
 * Ansicht „Redoxreihe“: Versuchsmatrix 6 Metalle × 6 Salzlösungen (Tüpfelplatte),
 * Zahl der Reaktionen je Metall, daraus die Redoxreihe als Leiter; der
 * ausgewählte Versuch als kleines Bild mit Beobachtung und Gleichung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { aqueousColor, drawTestTube, redoxRoleColors } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, paragraph, type View } from './common';
import { cellIndex, METAL, METALS, reacts, rowCounts, saltEquations, type MetalId } from './model';
import { atom, atomCol, cap, equations, ion, ladder, nameOf, tx } from './parts';

export interface ReiheView {
  cells: boolean[];
  /** ausgewählte Zelle oder -1 */
  sel: number;
  simple: boolean;
}

export function drawReihe(v: View, r: Rect, s: ReiheView): void {
  const pad = 12;
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.56);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.min(Math.round(r.h * 0.52), leftW + 78) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawMatrix(v, left, s));
  clipTo(v, right, () => drawLadder(v, right, s));
}

function drawMatrix(v: View, r: Rect, s: ReiheView): void {
  const g = v.g;
  const rc = redoxRoleColors(v.th);
  card(v, r, v.th.series[0]);
  const y0 = cardTitle(v, r, tx(v, 'Versuchsmatrix: Metall in Salzlösung', 'Test matrix: metal in salt solution'), v.th.series[0]);
  const n = METALS.length;
  const hw = Math.min(58, r.w * 0.14);
  const cs = Math.max(30, Math.min((r.w - 28 - hw) / (n + 1), (r.h - (y0 - r.y) - 72) / (n + 0.8)));
  const gx = r.x + 14 + hw;
  const gy = y0 + 8 + cs * 0.8;
  const counts = rowCounts(s.cells);
  // Kopfzeile: Ionen der Salzlösungen
  if (hw >= 56) label(v, tx(v, 'Lösung →', 'solution →'), gx - 6, y0 + 8 + cs * 0.4, { size: 10.5, align: 'right', color: v.th.muted });
  METALS.forEach((m, j) => label(v, METAL[m].ion, gx + cs * (j + 0.5), y0 + 8 + cs * 0.4, { size: Math.min(13, cs * 0.34), weight: 700, align: 'center' }));
  label(v, 'Σ', gx + cs * (n + 0.5), y0 + 8 + cs * 0.4, { size: 13, weight: 700, align: 'center', color: v.th.muted });
  METALS.forEach((m, i) => {
    const cy = gy + cs * (i + 0.5);
    atom(v, r.x + 14 + Math.min(10, hw * 0.2), cy, Math.min(8, cs * 0.2), m);
    label(v, METAL[m].symbol, r.x + 14 + Math.min(24, hw * 0.45), cy, { size: Math.min(14, cs * 0.38), weight: 700 });
    for (let j = 0; j < n; j++) {
      const k = cellIndex(i, j);
      const x = gx + cs * j;
      const y = gy + cs * i;
      const diag = i === j;
      const open = s.cells[k] && !diag;
      const yes = open && reacts(m, METALS[j]!);
      g.save();
      // Vertiefung der Tüpfelplatte
      g.fillStyle = diag ? withAlpha(v.th.text, 0.12) : open ? (yes ? withAlpha(rc.ox, v.th.dark ? 0.35 : 0.22) : withAlpha(v.th.text, 0.05)) : withAlpha(v.th.series[5]!, v.th.dark ? 0.14 : 0.1);
      g.strokeStyle = k === s.sel ? v.th.text : withAlpha(v.th.text, 0.25);
      g.lineWidth = k === s.sel ? 2.4 : 1;
      g.beginPath();
      g.arc(x + cs / 2, y + cs / 2, cs * 0.42, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
      if (diag) label(v, '·', x + cs / 2, y + cs / 2, { size: 13, align: 'center', color: v.th.muted });
      else if (open) label(v, yes ? '✓' : '–', x + cs / 2, y + cs / 2, { size: Math.min(18, cs * 0.45), weight: 700, align: 'center', color: yes ? rc.ox : v.th.muted });
      else label(v, '?', x + cs / 2, y + cs / 2, { size: Math.min(14, cs * 0.36), align: 'center', color: withAlpha(v.th.muted, 0.7) });
      if (!diag) v.hit(`c${k}`, { x, y, w: cs, h: cs }, tx(v, `${METAL[m].symbol} in ${loc(v, METAL[METALS[j]!].solution)}`, `${METAL[m].symbol} in ${loc(v, METAL[METALS[j]!].solution)}`));
    }
    const c = counts[i];
    label(v, c === null ? '?' : String(c), gx + cs * (n + 0.5), gy + cs * (i + 0.5), { size: 14, weight: 700, align: 'center', color: c === null ? v.th.muted : v.th.text });
  });
  const open = s.cells.filter((c, k) => c && Math.floor(k / n) !== k % n).length;
  paragraph(v, tx(v, `Feld antippen = Versuch machen (${open} von 30). ✓ Reaktion: Belag auf dem Metall · – keine Veränderung`, `Tap a cell to do the test (${open} of 30). ✓ reaction: coating on the metal · – no change`), r.x + 14, gy + cs * n + 8, r.w - 28, { size: 11.5, color: v.th.muted, maxLines: 3 });
}

function drawLadder(v: View, r: Rect, s: ReiheView): void {
  const rc = redoxRoleColors(v.th);
  card(v, r, v.th.series[4]);
  const y0 = cardTitle(v, r, tx(v, 'Redoxreihe aus den Versuchen', 'Redox series from the tests'), v.th.series[4]);
  const x0 = r.x + 14;
  const w = r.w - 28;
  let y = y0 + 2;
  // Schmale Karte (Handy): enger setzen, damit der letzte Satz nicht abgeschnitten wird
  const tight = r.h < 260;
  const counts = rowCounts(s.cells);
  const known = METALS.filter((_, i) => counts[i] !== null).sort((a, b) => counts[METALS.indexOf(b)]! - counts[METALS.indexOf(a)]!);
  if (known.length < 2) {
    y += paragraph(v, tx(v, 'Decke alle Felder einer Zeile auf: Das Metall, das mit den meisten Salzlösungen reagiert, ist am unedelsten.', 'Uncover all cells of a row: the metal that reacts with the most salt solutions is the least noble.'), x0, y, w, { size: tight ? 12 : 13 }) + (tight ? 2 : 10);
  } else {
    const sel = s.sel >= 0 ? { m: METALS[Math.floor(s.sel / METALS.length)]!, n: METALS[s.sel % METALS.length]! } : null;
    const mark: Partial<Record<MetalId, string>> = {};
    if (sel) {
      mark[sel.m] = rc.ox;
      mark[sel.n] = rc.red;
    }
    y += ladder(v, x0, y + 2, w, { order: known, mark, arrows: known.length === METALS.length }) + 8;
    if (known.length < METALS.length) y += paragraph(v, tx(v, `${known.length} von 6 Metallen eingeordnet.`, `${known.length} of 6 metals placed.`), x0, y, w, { size: 12, color: v.th.muted }) + 4;
  }
  if (s.sel < 0) {
    y += tight ? 4 : 8;
    const rule = tx(v, 'Regel: Ein Metall reagiert nur mit den Ionen der Metalle, die rechts von ihm stehen. Das unedlere Metall gibt Elektronen ab (Oxidation, Elektronendonator), die Ionen des edleren Metalls nehmen sie auf (Reduktion, Elektronenakzeptor).', 'Rule: a metal only reacts with the ions of the metals to its right. The less noble metal gives up electrons (oxidation, electron donor); the ions of the nobler metal take them up (reduction, electron acceptor).');
    y += paragraph(v, rule, x0, y, w, { size: tight ? 12 : 13 }) + (tight ? 5 : 10);
    paragraph(v, tx(v, 'Tippe ein Feld der Tüpfelplatte an, um den Versuch hier genauer zu sehen.', 'Tap a cell of the spotting tile to see the test here in more detail.'), x0, y, w, { size: tight ? 11.5 : 12.5, color: v.th.muted });
    return;
  }
  const i = Math.floor(s.sel / METALS.length);
  const j = s.sel % METALS.length;
  const m = METALS[i]!;
  const n = METALS[j]!;
  const yes = reacts(m, n);
  y += 6;
  label(v, tx(v, 'Ausgewählter Versuch', 'Selected test'), x0, y + 8, { size: 12.5, weight: 650, color: v.th.muted });
  y += 20;
  // kleines Reagenzglas mit Metallstreifen
  const th = Math.min(120, r.y + r.h - y - 16);
  if (th > 50) {
    const tx0 = x0 + 22;
    const liquid = yes && METAL[n].tint !== 'none' ? aqueousColor(METAL[n].tint, 0.3, v.th) : yes && METAL[m].tint !== 'none' ? aqueousColor(METAL[m].tint, 0.6, v.th) : aqueousColor(METAL[n].tint, 0.8, v.th);
    const geo = drawTestTube(v.g, { x: tx0, y: y + th, h: th, theme: v.th, level: 0.55, liquid });
    const g = v.g;
    g.save();
    g.fillStyle = atomCol(v, m);
    roundRect(g, tx0 - geo.halfWidth * 0.35, y - 6, geo.halfWidth * 0.7, th * 0.92, 2);
    g.fill();
    if (yes) {
      g.fillStyle = withAlpha(atomCol(v, n), 0.9);
      roundRect(g, tx0 - geo.halfWidth * 0.35 - 1.5, geo.surface + 2, geo.halfWidth * 0.7 + 3, y + th * 0.86 - geo.surface - 2, 2);
      g.fill();
    }
    g.restore();
    const tw = w - 60;
    let ty = y;
    ty += paragraph(v, `${cap(nameOf(v, m))} ${tx(v, 'in', 'in')} ${loc(v, METAL[n].solution)}`, x0 + 52, ty, tw, { size: 13, weight: 650 }) + 4;
    ty +=
      paragraph(
        v,
        yes
          ? tx(v, `${cap(loc(v, METAL[n].coating))} auf dem ${nameOf(v, m)}: ${METAL[m].symbol} ist unedler als ${METAL[n].symbol}.`, `${cap(loc(v, METAL[n].coating))} on the ${nameOf(v, m)}: ${METAL[m].symbol} is less noble than ${METAL[n].symbol}.`)
          : tx(v, `Keine Veränderung: ${METAL[m].symbol} ist edler als ${METAL[n].symbol}.`, `No change: ${METAL[m].symbol} is nobler than ${METAL[n].symbol}.`),
        x0 + 52,
        ty,
        tw,
        { size: 12.5, color: v.th.muted },
      ) + 6;
    if (yes && ty + 30 < r.y + r.h) {
      const eq = saltEquations(m, n, !s.simple);
      equations(v, x0 + 52, ty, tw, [{ tag: tx(v, 'Redox', 'Redox'), text: eq.redox, color: v.th.series[4]! }], 13);
      if (ty + 64 < r.y + r.h && tw > 200) {
        // Teilchen: Atom → Ion, Ion → Atom
        const ar = 9;
        const py = ty + 48;
        atom(v, x0 + 62, py, ar, m);
        label(v, '→', x0 + 80, py, { size: 13, color: v.th.muted });
        ion(v, x0 + 98, py, ar, m);
        ion(v, x0 + 150, py, ar, n);
        label(v, '→', x0 + 168, py, { size: 13, color: v.th.muted });
        atom(v, x0 + 186, py, ar, n);
      }
    }
  }
}
