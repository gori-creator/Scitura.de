/** Ansicht „Netz knüpfen“: Pfeile von der Nahrung zum Fresser ziehen. */
import type { Rect } from '../../../sim-core';
import { card, cardTitle, frame, paragraph, type PanelView } from '../../../sim-core/bio';
import { arrow, levelColor, speciesName, tabs, type Pt } from './common';
import { complete, HABITATS, judge, level, rightArrows, WEBS, type Arrow, type Habitat, type SpeciesId } from './model';
import { scenery } from './bg';
import { notEaten } from './strings';
import { decomposers, drawNodes, layoutWeb, linkArrow, nodeRect } from './web';

export interface NetState {
  ort: Habitat;
  arrows: readonly Arrow[];
  /** zuerst angetippte Art */
  sel: SpeciesId | null;
  /** Zug mit dem Zeiger */
  drag: { from: SpeciesId; at: Pt } | null;
}

export const habitatTabs = (v: PanelView, r: Rect, ort: Habitat): void =>
  tabs(
    v,
    r,
    HABITATS.map((h) => ({ id: `ort_${h}`, text: v.tr(h) })),
    `ort_${ort}`,
    v.th.series[2]!,
  );

/** Meldung zum letzten Pfeil */
export function arrowMessage(v: PanelView, h: Habitat, a: Arrow): string {
  const [from, to] = a;
  const names = { a: speciesName(v, from), b: speciesName(v, to) };
  const what = judge(h, from, to);
  if (what === 'richtig') return v.tr(WEBS[h].links.some((l) => l.from === from && l.to === to && l.rare) ? 'nRare' : 'nOk', names);
  if (what === 'falschherum') return v.tr('nTurn');
  return notEaten(from, to, v.lang);
}

export function drawNet(v: PanelView, r: Rect, s: NetState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const side = narrow ? 0 : Math.min(268, r.w * 0.34);
  const panelH = narrow ? 128 : 0;
  const tabH = 34;
  const decoH = narrow ? 46 : 0;
  const webBox: Rect = narrow
    ? { x: pad, y: pad + tabH + gap, w: r.w - 2 * pad, h: r.h - 2 * pad - tabH - panelH - decoH - 3 * gap }
    : { x: pad, y: pad, w: r.w - 2 * pad - side - gap, h: r.h - 2 * pad };
  const tabBox: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: tabH } : { x: webBox.x + webBox.w + gap, y: pad, w: side, h: tabH };
  habitatTabs(v, tabBox, s.ort);
  scenery(v, webBox, s.ort);
  const w = layoutWeb(webBox, s.ort);
  const verdictColor = (a: Arrow) => (v.hide ? v.th.muted : judge(s.ort, a[0], a[1]) === 'richtig' ? v.th.series[2]! : v.th.series[1]!);
  for (const a of s.arrows) {
    const what = judge(s.ort, a[0], a[1]);
    const rare = WEBS[s.ort].links.some((l) => l.from === a[0] && l.to === a[1] && l.rare);
    const dash = v.hide ? undefined : what !== 'richtig' ? [7, 6] : rare ? [3, 5] : undefined;
    linkArrow(v, w, a[0], a[1], { color: verdictColor(a), dash, flow: !v.hide && what === 'richtig', width: 2.8 });
  }
  drawNodes(v, w, s.ort, (id) => {
    const done = !v.hide && complete(s.ort, id, s.arrows);
    return { color: s.sel === id || s.drag?.from === id ? v.th.series[0]! : done ? levelColor(v, level(s.ort, id)) : undefined, strong: done };
  });
  for (const n of w.nodes.values()) {
    const q = nodeRect(n);
    v.hit(`n_${n.id}`, q, speciesName(v, n.id));
    if (s.sel === n.id) {
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(n.x, n.y, n.s * 0.58, n.s * 0.52, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }
  if (s.drag) {
    const n = w.nodes.get(s.drag.from)!;
    arrow(v, { x: n.x, y: n.y }, s.drag.at, { color: v.th.series[0]!, vertical: true, width: 3 });
  }
  if (narrow) decomposers(v, { x: pad, y: webBox.y + webBox.h + gap, w: r.w - 2 * pad, h: decoH }, s.ort);

  // Tafel mit Aufgabe, Rückmeldung und Zählung
  const panel: Rect = narrow
    ? { x: pad, y: r.h - pad - panelH, w: r.w - 2 * pad, h: panelH }
    : { x: tabBox.x, y: tabBox.y + tabH + gap, w: side, h: r.h - 2 * pad - tabH - gap - 108 - gap };
  if (!narrow) decomposers(v, { x: panel.x, y: panel.y + panel.h + gap, w: side, h: 108 }, s.ort);
  card(v, panel, v.th.series[2]!);
  let y = cardTitle(v, panel, v.tr('nTitle'), v.th.series[2]!);
  const tw = panel.w - 2 * inner;
  const bottom = panel.y + panel.h - 8;
  const total = WEBS[s.ort].links.length;
  const right = rightArrows(s.ort, s.arrows);
  const last = s.arrows[s.arrows.length - 1];
  if (s.sel) y += paragraph(v, v.tr('nPick', { a: speciesName(v, s.sel) }), panel.x + inner, y, tw, { size: 13.5, weight: 650, maxH: bottom - y }) + 6;
  else if (last && !v.hide) {
    const what = judge(s.ort, last[0], last[1]);
    const text = arrowMessage(v, s.ort, last);
    y += paragraph(v, text, panel.x + inner, y, tw, { size: 13.5, weight: 650, color: what === 'richtig' ? v.th.text : v.th.series[1]!, maxH: bottom - y - 22 }) + 6;
  } else y += paragraph(v, v.tr('nHelp'), panel.x + inner, y, tw, { size: 13.5, maxH: bottom - y - 22 }) + 6;
  if (!v.hide) {
    const count = right === total ? v.tr('nAll', { n: total }) : v.tr('nCount', { r: right, n: total });
    y += paragraph(v, count, panel.x + inner, y, tw, { size: 13.5, weight: 750, maxH: bottom - y }) + 6;
  }
  const notes = narrow ? v.tr('eatenBy') : `${v.tr('eatenBy')} ${v.hide ? '' : v.tr('nLegend')}`;
  if (bottom - y > 18) paragraph(v, notes, panel.x + inner, y, tw, { size: 12.5, color: v.th.muted, maxH: bottom - y });
}
