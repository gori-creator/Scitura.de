/** Ansicht „Vergleich“: Mitose und Meiose nebeneinander im gleichen Takt. */
import { type Rect } from '../../../sim-core';
import { card, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { drawCell, originColor } from './cell';
import { inset, legend } from './common';
import { counts, mitosisCounts, type Counts } from './model';

export interface CompareState {
  t: number;
  co: boolean;
  hidden: boolean;
}

function side(v: BioView, r: Rect, s: CompareState, mitosis: boolean): void {
  const accent = v.th.series[mitosis ? 5 : 4]!;
  card(v, r, accent);
  label(v, mitosis ? T(v, 'Mitose', 'Mitosis') : T(v, 'Meiose', 'Meiosis'), r.x + 16, r.y + 22, { size: 16, weight: 700 });
  if (r.w > 300) label(v, mitosis ? T(v, 'Körperzellen', 'body cells') : T(v, 'Keimzellen', 'gametes'), r.x + r.w - 14, r.y + 22, { size: 12, align: 'right', color: v.th.muted });
  const c: Counts = mitosis ? mitosisCounts(s.t) : counts(s.t);
  const stats = 92;
  drawCell(v, { x: r.x + 8, y: r.y + 36, w: r.w - 16, h: r.h - stats - 44 }, { t: s.t, kind: 'sp', co: s.co, mitosis, labels: !s.hidden });
  const items: [string, number][] = [
    [T(v, 'Zellen', 'cells'), c.cells],
    [T(v, 'Chromosomen', 'chromosomes'), c.chromosomes],
    [T(v, 'Chromatiden', 'chromatids'), c.chromatids],
  ];
  const w = (r.w - 16) / 3;
  const y = r.y + r.h - stats;
  items.forEach(([name, n], i) => {
    const cx = r.x + 8 + w * (i + 0.5);
    label(v, s.hidden ? '?' : String(n), cx, y + 20, { size: 26, weight: 750, align: 'center' });
    label(v, name, cx, y + 43, { size: w < 90 ? 11 : 12.5, align: 'center', color: v.th.muted });
  });
  const done = s.t >= (mitosis ? 54 : 90);
  const text = s.hidden
    ? T(v, 'Was wird hier getrennt?', 'What is being separated here?')
    : mitosis
      ? done
        ? T(v, 'Fertig: 2 erbgleiche Zellen mit 2n.', 'Done: 2 identical cells with 2n.')
        : T(v, '1 Teilung: Chromatiden werden getrennt.', '1 division: chromatids are separated.')
      : done
        ? T(v, 'Fertig: 4 verschiedene Zellen mit n.', 'Done: 4 different cells with n.')
        : s.t >= 58
          ? T(v, '2. Teilung: Chromatiden werden getrennt.', '2nd division: chromatids are separated.')
          : T(v, '1. Teilung: homologe Chromosomen werden getrennt.', '1st division: homologous chromosomes are separated.');
  paragraph(v, text, r.x + 14, y + 58, r.w - 28, { size: 12.5, maxH: 34, color: v.th.text });
}

export function drawCompareView(v: BioView, r: Rect, s: CompareState): void {
  const inner = inset(r, 12);
  const gap = 10;
  const foot = 26;
  const h = inner.h - foot;
  if (r.w >= 640) {
    const w = (inner.w - gap) / 2;
    side(v, { x: inner.x, y: inner.y, w, h }, s, true);
    side(v, { x: inner.x + w + gap, y: inner.y, w, h }, s, false);
  } else {
    const hh = (h - gap) / 2;
    side(v, { x: inner.x, y: inner.y, w: inner.w, h: hh }, s, true);
    side(v, { x: inner.x, y: inner.y + hh + gap, w: inner.w, h: hh }, s, false);
  }
  legend(v, inner.x + 4, inner.y + inner.h - 9, inner.w, [originColor(v, 'p'), originColor(v, 'm')], [T(v, 'vom Vater', 'from the father'), T(v, 'von der Mutter', 'from the mother')]);
}
