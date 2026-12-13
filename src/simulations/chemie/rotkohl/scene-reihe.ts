/**
 * Ansicht „Ordnen“: sechs Reagenzgläser mit Rotkohlsaft. Zwei Gläser
 * nacheinander antippen tauscht sie. Ziel: von sauer (links) nach
 * alkalisch (rechts). „Prüfen“ zeigt richtig und falsch.
 */
import { roundRect, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, paragraph, T, type View } from './common';
import { cabbageColor, drawColorScale, drawTube, kindColor, kindWord } from './devices';
import { cabbageHue, HUE_NAME, ROW, rowCorrect, SAMPLE, sampleKind, stripNumber } from './model';

export interface RowState {
  order: number[];
  /** gewählter Platz oder −1 */
  sel: number;
  checked: boolean;
  simple: boolean;
  warn: boolean;
}

export function rowInfo(v: View, s: RowState): { head: string; text: string; color?: string } {
  if (!s.checked) {
    return {
      head: T(v, 'Von sauer nach alkalisch', 'From acidic to alkaline'),
      text: T(
        v,
        'In allen Gläsern ist Rotkohlsaft. Bringe sie in die richtige Reihe: links das sauerste, rechts das am stärksten alkalische. Tippe ein Glas an, dann ein zweites – die beiden tauschen den Platz. Die Farbskala unten hilft. Zum Schluss „Prüfen“.',
        'All tubes contain red cabbage juice. Put them in the right order: the most acidic on the left, the most alkaline on the right. Tap a tube, then a second one – the two swap places. The colour scale below helps. Finally “Check”.',
      ),
    };
  }
  const ok = rowCorrect(s.order);
  const n = ok.filter(Boolean).length;
  if (n === ok.length) {
    return {
      head: T(v, 'Alle sechs stehen richtig!', 'All six are in the right place!'),
      text: T(
        v,
        'Rot und pink: sauer (Zitronensaft, Sprudelwasser). Violett: neutral (Leitungswasser). Blau, grün und gelb: alkalisch (Natron, Seife, Kalkwasser). Je weiter rechts, desto stärker alkalisch.',
        'Red and pink: acidic (lemon juice, sparkling water). Violet: neutral (tap water). Blue, green and yellow: alkaline (baking soda, soap, limewater). The further right, the more strongly alkaline.',
      ),
      color: v.th.series[2],
    };
  }
  return {
    head: T(v, `${n} von 6 stehen richtig`, `${n} of 6 are in the right place`),
    text: T(
      v,
      'Vergleiche jede Farbe mit der Farbskala: rot ganz links, dann pink, violett, blau, grün und gelb ganz rechts. Tausche die Gläser mit ✗ und prüfe noch einmal.',
      'Compare each colour with the colour scale: red on the far left, then pink, violet, blue, green and yellow on the far right. Swap the tubes marked ✗ and check again.',
    ),
    color: v.th.series[1],
  };
}

export function drawRowView(v: View, r: Rect, s: RowState): void {
  const pad = 10;
  const narrow = r.w < 560;
  if (!narrow) {
    const lw = Math.round((r.w - 3 * pad) * 0.64);
    drawRack(v, { x: pad, y: pad, w: lw, h: r.h - 2 * pad }, s, false);
    drawInfo(v, { x: 2 * pad + lw, y: pad, w: r.w - 3 * pad - lw, h: r.h - 2 * pad }, s);
  } else {
    const th = Math.round((r.h - 3 * pad) * 0.6);
    drawRack(v, { x: pad, y: pad, w: r.w - 2 * pad, h: th }, s, true);
    drawInfo(v, { x: pad, y: 2 * pad + th, w: r.w - 2 * pad, h: r.h - 3 * pad - th }, s);
  }
}

function drawRack(v: View, r: Rect, s: RowState, narrow: boolean): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Sechs Gläser mit Rotkohlsaft', 'Six tubes with red cabbage juice'), accent, T(v, 'Sechs Gläser', 'Six tubes'));
  const scaleH = r.h > 260 ? (s.simple ? 46 : 60) : 0;
  const rows = narrow ? 2 : 1;
  const per = 6 / rows;
  const ok = s.checked ? rowCorrect(s.order) : null;
  const areaH = r.y + r.h - y0 - scaleH - 16;
  const rowH = areaH / rows;
  const colW = (r.w - 28) / per;
  const tubeH = Math.max(50, Math.min(140, rowH - 58, colW * 1.9));
  // Pfeil sauer → alkalisch
  label(v, T(v, '← sauer', '← acidic'), r.x + 16, y0 + 6, { size: 12, weight: 650, color: v.th.series[3] });
  label(v, T(v, 'alkalisch →', 'alkaline →'), r.x + r.w - 16, y0 + 6, { size: 12, weight: 650, align: 'right', color: v.th.series[0] });
  s.order.forEach((idx, pos) => {
    const id = ROW[idx]!;
    const sm = SAMPLE[id];
    const row = Math.floor(pos / per);
    const col = pos % per;
    const cx = r.x + 14 + colW * (col + 0.5);
    const base = y0 + 18 + row * rowH + tubeH + 8;
    const sel = s.sel === pos;
    const ring = sel ? v.th.series[4] : ok ? (ok[pos] ? v.th.series[2] : v.th.series[1]) : undefined;
    drawTube(v, cx, base, tubeH, cabbageColor(v, sm.pH), { level: 0.55, cloudy: sm.cloudy, ring });
    // Platznummer
    label(v, String(pos + 1), cx - tubeH * 0.2 - 10, base - tubeH + 8, { size: 11, color: v.th.muted, align: 'center' });
    const name = loc(v, sm.short);
    let size = 12.5;
    while (size > 10 && measure(v, name, size, 600) > colW - 4) size -= 0.5;
    label(v, name, cx, base + 20, { size, align: 'center', weight: 600 });
    if (ok) {
      const txt = ok[pos] ? '✓' : '✗';
      const extra = !s.simple ? `  ${stripNumber(sm.pH)}` : '';
      label(v, txt + extra, cx, base + 37, { size: 13, align: 'center', weight: 700, color: ok[pos] ? v.th.series[2] : v.th.series[1] });
    } else if (sel) label(v, T(v, 'gewählt', 'selected'), cx, base + 37, { size: 11.5, align: 'center', color: v.th.series[4] });
    v.hit(`pos:${pos}`, { x: cx - colW / 2 + 2, y: base - tubeH - 6, w: colW - 4, h: tubeH + 48 }, `${pos + 1}: ${loc(v, sm.name)}, ${loc(v, HUE_NAME[cabbageHue(sm.pH)])}`);
  });
  if (scaleH) drawColorScale(v, { x: r.x + 18, y: r.y + r.h - scaleH - 4, w: r.w - 36, h: scaleH - 6 }, { pH: null, numbers: !s.simple });
}

function drawInfo(v: View, r: Rect, s: RowState): void {
  const info = rowInfo(v, s);
  const accent = info.color ?? v.th.series[4]!;
  card(v, r, accent);
  let y = cardTitle(v, r, s.checked ? T(v, 'Ergebnis', 'Result') : T(v, 'Aufgabe', 'Task'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  y += paragraph(v, info.head, x0, y, w, { size: 16, weight: 700, color: info.color, maxH: 44 }) + 8;
  y += paragraph(v, info.text, x0, y, w, { size: 13.5, maxH: Math.max(20, bottom - y - (s.checked ? 70 : 0)) }) + 8;
  if (s.checked && bottom - y > 60) {
    // kleine Legende: Einordnung je Glas
    const g = v.g;
    const items = ROW.map((id) => id).sort((a, b) => SAMPLE[a].pH - SAMPLE[b].pH);
    const cw = w / items.length;
    items.forEach((id, i) => {
      const x = x0 + i * cw;
      g.save();
      roundRect(g, x + 2, y, cw - 4, 16, 4);
      g.fillStyle = cabbageColor(v, SAMPLE[id].pH);
      g.fill();
      g.restore();
    });
    // Wort je Gruppe (gleiche Einordnung nebeneinander) unter die Felder
    let i0 = 0;
    for (let i = 1; i <= items.length; i++) {
      const k = sampleKind(items[i0]!);
      if (i < items.length && sampleKind(items[i]!) === k) continue;
      const cx = x0 + ((i0 + i) / 2) * cw;
      const word = kindWord(v, k);
      let size = 11.5;
      while (size > 8.5 && measure(v, word, size) > (i - i0) * cw - 2) size -= 0.5;
      label(v, word, cx, y + 28, { size, align: 'center', weight: 600, color: kindColor(v, k) });
      i0 = i;
    }
  }
}
