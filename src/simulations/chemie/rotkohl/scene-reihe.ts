/**
 * Ansicht „Ordnen“: sechs Reagenzgläser mit Rotkohlsaft. Zwei Gläser
 * nacheinander antippen tauscht sie. Ziel: von sauer (links) nach
 * alkalisch (rechts). „Prüfen“ zeigt richtig und falsch.
 */
import { roundRect, type Rect } from '../../../sim-core';
import { drawTestTube, drawTubeRack, mixColor } from '../../../sim-core/chem';
import { bench, card, cardTitle, label, loc, measure, paragraph, plate, T, type View } from './common';
import { cabbageColor, drawColorScale, kindColor, kindWord } from './devices';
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
    const th = Math.round((r.h - 3 * pad) * 0.7);
    drawRack(v, { x: pad, y: pad, w: r.w - 2 * pad, h: th }, s, true);
    drawInfo(v, { x: pad, y: 2 * pad + th, w: r.w - 2 * pad, h: r.h - 3 * pad - th }, s);
  }
}

function drawRack(v: View, r: Rect, s: RowState, narrow: boolean): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Sechs Gläser mit Rotkohlsaft', 'Six tubes with red cabbage juice'), accent, T(v, 'Sechs Gläser', 'Six tubes'));
  const scaleH = r.h > 260 ? (s.simple ? 46 : 60) : 0;
  const ok = s.checked ? rowCorrect(s.order) : null;
  // zwei Ständer mit je drei Gläsern: breit nebeneinander, schmal übereinander
  const area: Rect = { x: r.x + 8, y: y0, w: r.w - 16, h: r.y + r.h - y0 - scaleH - 10 };
  const rows = narrow ? 2 : 1;
  const cols = narrow ? 1 : 2;
  const head = 26;
  const cellW = area.w / cols;
  const cellH = (area.h - head) / rows;
  const lines = ok || s.sel >= 0 ? 2 : 1;
  const nameH = lines * 16 + 8;
  const names = s.order.map((idx) => loc(v, SAMPLE[ROW[idx]!].short));
  // Höhe je Ständer: Gläser (545/640 der Breite), Platznummer darüber, Namen darunter (ggf. versetzt)
  const fit = (below: number): number => Math.max(60, Math.min(cellW - 10, ((cellH - 22 - below) * 640) / 545));
  let w = fit(nameH);
  const stagger = Math.max(...names.map((n) => measure(v, n, 12, 600))) + 12 > (w * 142.7) / 640;
  if (stagger) w = fit(nameH * 2 - 4);
  const below = stagger ? nameH * 2 - 4 : nameH;
  for (let row = 0; row < rows; row++) {
    const top = row === 0 ? area.y : area.y + head + cellH * row;
    const bottom = area.y + head + cellH * (row + 1);
    bench(v, { x: area.x, y: top, w: area.w, h: bottom - top - (row < rows - 1 ? 4 : 0) }, bottom - below - 8);
  }
  // Pfeil sauer → alkalisch
  plate(v, T(v, '← sauer', '← acidic'), area.x + 10, area.y + 14, { size: 12, weight: 650, align: 'left', color: v.th.series[3] });
  plate(v, T(v, 'alkalisch →', 'alkaline →'), area.x + area.w - 10, area.y + 14, { size: 12, weight: 650, align: 'right', color: v.th.series[0] });
  for (let part = 0; part < 2; part++) {
    const col = part % cols;
    const row = narrow ? part : 0;
    const floor = area.y + head + cellH * (row + 1) - below - 4;
    const spots = drawTubeRack(v.g, {
      x: area.x + cellW * (col + 0.5) - w / 2,
      bottom: floor,
      w,
      theme: v.th,
      image: v.image('rack'),
      tube: (i, sp) => {
        const sm = SAMPLE[ROW[s.order[part * 3 + i]!]!];
        const color = cabbageColor(v, sm.pH);
        const liquid = sm.cloudy ? mixColor(color, v.th.dark ? '#c9d2dc' : '#ffffff', 0.25) : color;
        drawTestTube(v.g, { x: sp.x, y: sp.bottom, h: sp.h, w: sp.w, theme: v.th, level: 0.6, liquid });
      },
    });
    spots.forEach((sp, i) => {
      const pos = part * 3 + i;
      const sm = SAMPLE[ROW[s.order[pos]!]!];
      const sel = s.sel === pos;
      const ring = sel ? v.th.series[4] : ok ? (ok[pos] ? v.th.series[2] : v.th.series[1]) : undefined;
      const top = sp.bottom - sp.h;
      if (ring) {
        const g = v.g;
        g.save();
        roundRect(g, sp.x - sp.w / 2 - 4, top - 4, sp.w + 8, sp.h + 8, sp.w / 2 + 4);
        g.strokeStyle = ring;
        g.lineWidth = 2.5;
        g.stroke();
        g.restore();
      }
      // Platznummer
      plate(v, String(pos + 1), sp.x, top - 12, { size: 11.5, color: v.th.muted });
      const box: Parameters<typeof plate>[1] = [{ s: names[pos]!, size: 12 }];
      if (ok) box.push({ s: (ok[pos] ? '✓' : '✗') + (!s.simple ? ` ${stripNumber(sm.pH)}` : ''), color: ok[pos] ? v.th.series[2] : v.th.series[1], weight: 700, size: 13 });
      else if (sel) box.push({ s: T(v, 'gewählt', 'selected'), color: v.th.series[4], size: 11.5 });
      const down = stagger && i === 1 ? nameH - 4 : 0;
      plate(v, box, sp.x, floor + 12 + down, { border: ring });
      const half = (w * 142.7) / 640 / 2;
      v.hit(`pos:${pos}`, { x: sp.x - half + 1, y: top - 6, w: 2 * half - 2, h: floor - top + below }, `${pos + 1}: ${loc(v, sm.name)}, ${loc(v, HUE_NAME[cabbageHue(sm.pH)])}`);
    });
  }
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
