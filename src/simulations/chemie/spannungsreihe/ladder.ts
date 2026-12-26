/**
 * Die Spannungsreihe als senkrechte Leiter: E°-Achse links, je Redoxpaar
 * eine Zeile „oxidierte Form + z e⁻ ⇌ reduzierte Form“ mit Wert. Eng
 * liegende Paare werden entzerrt und mit einer Hilfslinie an ihren Wert
 * angebunden. Zwei markierte Paare bekommen den Pfeil der freiwilligen
 * Reaktion (oxidierte Form oben links → reduzierte Form unten rechts).
 */
import { drawArrowHead, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawCard, mixColor } from '../../../sim-core';
import { redoxRoleColors, type ChemTheme, type HalfCell } from '../../../sim-core/chem';
import { pairForms, predict, spreadPositions } from './model';
import type { Box } from './util';



export interface LadderRow {
  id: string;
  /** Trefferfläche der Zeile */
  rect: Box;
}

export interface LadderOptions {
  theme: ChemTheme;
  lang: 'de' | 'en';
  pairs: readonly HalfCell[];
  /** Markierte Paare (höchstens zwei werden verbunden). */
  selected: readonly string[];
  /** Oxidations-/Reduktionsmittel einfärben und Stärke-Pfeile zeigen. */
  showRoles: boolean;
  /** Werte zeigen (sonst „?“). */
  showValues: boolean;
  /** Wert formatieren (z. B. „+0,34 V“). */
  fmtE: (v: number) => string;
  /** Bezugslinie bei E = 0 beschriften. */
  zeroLabel?: string;
  /** Titel über der Leiter (leer: keiner). */
  title?: string;
  /** Kleine Fassung für Seitenfelder (nur markierte Paare kräftig). */
  compact?: boolean;
}

/** Schöne Schrittweite der Achse in V. */
function axisStep(span: number): number {
  return span > 4 ? 1 : span > 1.6 ? 0.5 : span > 0.7 ? 0.2 : 0.1;
}

export function drawLadder(g: CanvasRenderingContext2D, r: Box, o: LadderOptions): LadderRow[] {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = redoxRoleColors(t);
  drawCard(g, r, t);
  const rows: LadderRow[] = [];
  if (o.pairs.length === 0) return rows;

  const titleH = o.title ? 26 : 8;
  const top = r.y + titleH + 14;
  const bottom = r.y + r.h - 16;
  if (o.title) subText(g, o.title, r.x + 12, r.y + 17, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });

  const values = o.pairs.map((p) => p.E0);
  let lo = Math.min(...values, 0);
  let hi = Math.max(...values, 0);
  const pad = Math.max(0.1, (hi - lo) * 0.04);
  lo -= pad;
  hi += pad;
  const Y = (e: number) => bottom - ((bottom - top) * (e - lo)) / (hi - lo);

  // Spalten
  // Schmale Leiter (Handy): engere Spalten, statt „+ z e⁻ ⇌“ nur „⇌“
  const tight = o.compact || r.w < 420;
  // Zeilenabstand: so viel wie möglich, aber alle Paare müssen in die Karte passen
  const fit = (bottom - top) / Math.max(1, o.pairs.length - 1);
  const size = Math.max(11, Math.min(tight ? 11.5 : Math.max(11, Math.min(14, (bottom - top) / Math.max(8, o.pairs.length * 1.55))), fit / 1.3));
  const gap = Math.min(size * 1.45, fit);
  const axisX = r.x + (tight ? 42 : 50);
  const valueX = axisX + (tight ? 62 : 76);
  const oxRight = valueX + (tight ? 64 : 92);
  const midX = oxRight + 8;
  const redLeft = midX + (tight ? 26 : 84);

  // Achse mit Zahlen
  g.save();
  g.strokeStyle = withAlpha(t.grid, 0.9);
  g.fillStyle = t.muted;
  g.font = `500 ${Math.max(11, size - 1.5)}px ${t.font}`;
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  const step = axisStep(hi - lo);
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) {
    const y = Y(v);
    g.beginPath();
    g.moveTo(axisX - 4, y);
    g.lineTo(axisX, y);
    g.stroke();
    g.fillText(o.fmtE(Math.abs(v) < 1e-9 ? 0 : v).replace(' V', ''), axisX - 7, y);
  }
  g.strokeStyle = t.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(axisX, top - 8);
  g.lineTo(axisX, bottom);
  g.stroke();
  drawArrowHead(g, axisX, top - 10, -Math.PI / 2, 8, t.axis);
  g.restore();
  subText(g, 'E° in V', axisX + 6, top - 10, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' });

  // Bezugslinie E = 0
  const y0 = Y(0);
  g.save();
  g.setLineDash([4, 4]);
  g.strokeStyle = withAlpha(t.muted, 0.6);
  g.beginPath();
  g.moveTo(axisX, y0);
  g.lineTo(valueX - 50, y0);
  g.moveTo(redLeft + 34, y0);
  g.lineTo(r.x + r.w - 10, y0);
  g.stroke();
  g.restore();
  if (o.zeroLabel) subText(g, o.zeroLabel, r.x + r.w - 12, y0 - 9, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });

  // Zeilen entzerren
  const trueY = o.pairs.map((p) => Y(p.E0));
  const asc = trueY.map((y, i) => ({ y: -y, i })).sort((a, b) => a.y - b.y);
  const spread = spreadPositions(
    asc.map((a) => a.y),
    gap,
    -bottom,
    -top,
  );
  const rowY: number[] = new Array(o.pairs.length);
  asc.forEach((a, k) => (rowY[a.i] = -spread[k]!));

  const sel = new Set(o.selected);
  const n = o.pairs.length;
  o.pairs.forEach((p, i) => {
    const y = rowY[i]!;
    const ty = trueY[i]!;
    const isSel = sel.has(p.id);
    const dim = sel.size > 0 && !isSel;
    const alpha = dim ? (o.compact ? 0.35 : 0.55) : 1;
    // Stärke: Rang von unten (0) nach oben (1)
    const rank = n > 1 ? i / (n - 1) : 0.5;
    const oxCol = o.showRoles ? mixColor(t.muted, rc.ox, 0.25 + 0.75 * rank) : t.text;
    const redCol = o.showRoles ? mixColor(t.muted, rc.red, 0.25 + 0.75 * (1 - rank)) : t.text;
    // Hilfslinie zum wahren Wert
    g.save();
    g.globalAlpha = alpha;
    g.strokeStyle = withAlpha(t.muted, 0.55);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(axisX, ty);
    g.lineTo(axisX + 10, ty);
    g.lineTo(valueX - 52, y);
    g.stroke();
    g.fillStyle = t.text;
    g.beginPath();
    g.arc(axisX, ty, isSel ? 3.5 : 2.4, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Markierung
    if (isSel) {
      g.save();
      g.fillStyle = withAlpha(t.series[3]!, t.dark ? 0.22 : 0.14);
      roundRect(g, valueX - 42, y - size * 0.8, r.x + r.w - (valueX - 42) - 10, size * 1.6, 6);
      g.fill();
      g.restore();
    }
    const forms = pairForms(p);
    const weight = isSel ? 800 : 600;
    g.save();
    g.globalAlpha = alpha;
    subText(g, o.showValues ? o.fmtE(p.E0) : '?', valueX, y, { size: size - 0.5, family: t.font, weight, color: t.muted, align: 'right', baseline: 'middle' });
    subText(g, forms.ox, oxRight, y, { size, family: t.font, weight, color: oxCol, align: 'right', baseline: 'middle' });
    subText(g, tight ? '⇌' : `+ ${p.z} e⁻ ⇌`, midX, y, { size: Math.max(11, size - 1.5), family: t.font, weight: 500, color: t.muted, align: 'left', baseline: 'middle' });
    subText(g, forms.red, redLeft, y, { size, family: t.font, weight, color: redCol, align: 'left', baseline: 'middle' });
    g.restore();
    rows.push({ id: p.id, rect: { x: valueX - 44, y: y - size * 0.85, w: r.x + r.w - (valueX - 44) - 8, h: size * 1.7 } });
  });

  // Stärke-Pfeile am Rand
  if (o.showRoles && !tight) {
    const ax = r.x + r.w - 16;
    const redRight = redLeft + 70;
    if (ax - redRight > 24) {
      g.save();
      g.strokeStyle = rc.ox;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(ax, bottom - 10);
      g.lineTo(ax, top + 6);
      g.stroke();
      drawArrowHead(g, ax, top + 2, -Math.PI / 2, 9, rc.ox);
      g.strokeStyle = rc.red;
      g.beginPath();
      g.moveTo(ax - 14, top + 6);
      g.lineTo(ax - 14, bottom - 10);
      g.stroke();
      drawArrowHead(g, ax - 14, bottom - 6, Math.PI / 2, 9, rc.red);
      g.restore();
      verticalLabel(g, t, de ? 'Oxidationsmittel stärker' : 'stronger oxidising agent', ax + 1, (top + bottom) / 2, rc.ox);
      verticalLabel(g, t, de ? 'Reduktionsmittel stärker' : 'stronger reducing agent', ax - 25, (top + bottom) / 2, rc.red);
    }
  }

  // Pfeil der freiwilligen Reaktion zwischen zwei markierten Paaren
  const chosen = o.selected.map((id) => o.pairs.findIndex((p) => p.id === id)).filter((i) => i >= 0);
  if (chosen.length >= 2) {
    const [a, b] = chosen as [number, number];
    const hiI = o.pairs[a]!.E0 >= o.pairs[b]!.E0 ? a : b;
    const loI = hiI === a ? b : a;
    const pHi = o.pairs[hiI]!;
    const pLo = o.pairs[loI]!;
    if (pHi.E0 - pLo.E0 > 1e-9) {
      const g1 = { x: oxRight - 4, y: rowY[hiI]! + size * 0.6 };
      const g2 = { x: redLeft + 4, y: rowY[loI]! - size * 0.6 };
      const col = t.series[3]!;
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(g1.x, g1.y);
      g.lineTo(g2.x, g2.y);
      g.stroke();
      drawArrowHead(g, g2.x, g2.y, Math.atan2(g2.y - g1.y, g2.x - g1.x), 10, col);
      g.restore();
      const dE = pHi.E0 - pLo.E0;
      const label = o.showValues ? `ΔE° = ${o.fmtE(dE).replace('+', '')}` : 'ΔE° = ?';
      const lx = (g1.x + g2.x) / 2;
      const ly = (g1.y + g2.y) / 2;
      // Plakette neben der Pfeilmitte, deckt die Zeilen darunter ab
      g.save();
      g.font = `800 12px ${t.font}`;
      const tw = g.measureText(label).width + 10;
      g.fillStyle = t.dark ? '#141b26' : '#ffffff';
      g.strokeStyle = col;
      g.lineWidth = 1.5;
      // Rechts neben der Spalte der reduzierten Form, wenn dort Platz ist (dann bleiben die Symbole lesbar)
      g.font = `700 ${size}px ${t.font}`;
      const symW = Math.max(...o.pairs.map((p) => g.measureText(pairForms(p).red).width));
      // Platz für die Plakette suchen, ohne Zeilen oder die Pfeile am Rand zu verdecken:
      // 1. rechts neben den Symbolen (vor den Rollen-Pfeilen), 2. in der Lücke unter der unteren bzw. über der oberen Zeile,
      // 3. rechts neben den Symbolen, auch über den Rollen-Pfeilen, 4. neben der Pfeilmitte
      const arrowsLeft = o.showRoles && !tight ? r.x + r.w - 16 - 25 - 8 : r.x + r.w - 3;
      const freeAt = (cy: number) => cy - 11 > top - 4 && cy + 11 < bottom + 4 && rowY.every((yy) => Math.abs(yy - cy) > 17);
      const pillMid = (oxRight + redLeft) / 2 - tw / 2;
      let px = lx + 8;
      let pyc = ly;
      const rightX = redLeft + symW + 6;
      if (rightX + tw <= arrowsLeft) px = rightX;
      else if (freeAt(rowY[loI]! + size * 0.85 + 14)) {
        px = pillMid;
        pyc = rowY[loI]! + size * 0.85 + 14;
      } else if (freeAt(rowY[hiI]! - size * 0.85 - 14)) {
        px = pillMid;
        pyc = rowY[hiI]! - size * 0.85 - 14;
      } else if (rightX + tw <= r.x + r.w - 3) px = rightX;
      roundRect(g, px, pyc - 11, tw, 22, 11);
      g.fill();
      g.stroke();
      g.restore();
      subText(g, label, px + tw / 2, pyc + 0.5, { size: 12, family: t.font, weight: 800, color: col, baseline: 'middle' });
    }
  }
  return rows;
}

function verticalLabel(g: CanvasRenderingContext2D, t: ChemTheme, text: string, x: number, y: number, color: string): void {
  g.save();
  g.translate(x, y);
  g.rotate(-Math.PI / 2);
  subText(g, text, 0, 0, { size: 11, family: t.font, weight: 700, color, baseline: 'middle', halo: t.bg, haloWidth: 3 });
  g.restore();
}

/** Text zur Vorhersage zweier Paare (für Seitenfeld und Ausgaben). */
export function selectionSummary(a: HalfCell, b: HalfCell, lang: 'de' | 'en'): { reactsText: string; dE0: number } {
  const de = lang === 'de';
  const hi = a.E0 >= b.E0 ? a : b;
  const lo = hi === a ? b : a;
  const p = predict(hi, lo);
  const fh = pairForms(hi);
  const fl = pairForms(lo);
  if (!p.spontaneous)
    return { reactsText: de ? 'Gleiches Potenzial: keine Reaktion.' : 'Same potential: no reaction.', dE0: 0 };
  return {
    reactsText: de ? `${fh.ox} reagiert mit ${fl.red} (nicht ${fl.ox} mit ${fh.red}).` : `${fh.ox} reacts with ${fl.red} (not ${fl.ox} with ${fh.red}).`,
    dE0: p.dE0,
  };
}
