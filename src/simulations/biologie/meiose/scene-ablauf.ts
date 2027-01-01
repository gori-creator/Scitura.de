/** Ansicht „Ablauf“: die große Zelle mit Zeitleiste und Zählwerten. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, paragraph, T, type BioView } from '../../../sim-core/bio';
import { drawCell, originColor } from './cell';
import { chip, inset, legend } from './common';
import { counts, phaseAt, SEGMENTS, type Kind } from './model';
import { PHASE_NAME, phaseText, SHORT } from './texts';

export interface FlowState {
  t: number;
  kind: Kind;
  co: boolean;
  hidden: boolean;
  labels: boolean;
}

export function drawFlowView(v: BioView, r: Rect, s: FlowState): void {
  const inner = inset(r, 12);
  const gap = 10;
  if (r.w >= 640) {
    const tl = 54;
    const side = Math.max(250, Math.min(320, inner.w * 0.3));
    const h = inner.h - tl - gap;
    cellCard(v, { x: inner.x, y: inner.y, w: inner.w - side - gap, h }, s);
    infoCard(v, { x: inner.x + inner.w - side, y: inner.y, w: side, h }, s);
    timeline(v, { x: inner.x, y: inner.y + inner.h - tl, w: inner.w, h: tl }, s);
  } else {
    const cellH = Math.round(Math.min(inner.h * 0.5, inner.w * 1.0));
    const tl = 86;
    cellCard(v, { x: inner.x, y: inner.y, w: inner.w, h: cellH }, s);
    timeline(v, { x: inner.x, y: inner.y + cellH + gap, w: inner.w, h: tl }, s);
    infoCard(v, { x: inner.x, y: inner.y + cellH + tl + 2 * gap, w: inner.w, h: inner.h - cellH - tl - 2 * gap }, s);
  }
}

function cellCard(v: BioView, r: Rect, s: FlowState): void {
  card(v, r, v.th.series[4]!);
  const title = s.kind === 'sp' ? T(v, 'Bildung von Spermienzellen', 'Formation of sperm cells') : T(v, 'Bildung einer Eizelle', 'Formation of an egg cell');
  label(v, title, r.x + 16, r.y + 22, { size: 15, weight: 700 });
  if (r.w > 470) label(v, T(v, 'Modell mit 2n = 4', 'model with 2n = 4'), r.x + r.w - 14, r.y + 22, { size: 12, align: 'right', color: v.th.muted });
  drawCell(v, { x: r.x + 8, y: r.y + 36, w: r.w - 16, h: r.h - 44 }, { t: s.t, kind: s.kind, co: s.co, labels: s.labels && !s.hidden });
}

/** Zeitleiste mit antippbaren Phasen */
function timeline(v: BioView, r: Rect, s: FlowState): void {
  const cols = r.w < 600 ? 5 : 10;
  const rows = 10 / cols;
  const gap = 5;
  const h = (r.h - 12 - (rows - 1) * gap) / rows;
  const w = (r.w - (cols - 1) * gap) / cols;
  SEGMENTS.forEach((seg, i) => {
    const rect: Rect = { x: r.x + (i % cols) * (w + gap), y: r.y + Math.floor(i / cols) * (h + gap), w, h };
    chip(v, rect, loc(v, SHORT[seg.id]), `t:${seg.at}`, { active: !s.hidden && phaseAt(s.t) === seg.id, color: v.th.series[4]!, size: 13, aria: loc(v, PHASE_NAME[seg.id]) });
  });
  const y = r.y + r.h - 4;
  const g = v.g;
  g.fillStyle = withAlpha(v.th.text, 0.12);
  roundRect(g, r.x, y - 2, r.w, 5, 2.5);
  g.fill();
  if (s.hidden) return;
  g.fillStyle = v.th.series[4]!;
  roundRect(g, r.x, y - 2, Math.max(5, (r.w * s.t) / 100), 5, 2.5);
  g.fill();
}

/** Lilienblüte mit Staubbeuteln; ohne Foto oder Platz entfällt sie */
function lilyPhoto(v: BioView, r: Rect): void {
  const img = v.image('lily');
  // Bild links, Erklärung rechts daneben
  const h = img && img.width > 0 ? Math.min(r.h, ((r.w - 128) * img.height) / img.width, 110) : 0;
  if (!img || h < 52) return;
  const g = v.g;
  const w = (h * img.width) / img.height;
  g.save();
  roundRect(g, r.x, r.y, w, h, 10);
  g.clip();
  g.drawImage(img, r.x, r.y, w, h);
  if (v.th.dark) {
    g.fillStyle = withAlpha(v.th.bg, 0.22);
    g.fillRect(r.x, r.y, w, h);
  }
  g.restore();
  const text = T(v, 'Auch in den Staubbeuteln der Lilie läuft Meiose ab: Daraus entstehen Pollenkörner.', 'Meiosis also takes place in the anthers of a lily: it leads to pollen grains.');
  paragraph(v, text, r.x + w + 10, r.y + 2, r.w - w - 10, { size: 12, color: v.th.muted, maxH: Math.max(h, 64), lineHeight: 15 });
}

function infoCard(v: BioView, r: Rect, s: FlowState): void {
  const id = phaseAt(s.t);
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const x = r.x + 16;
  const w = r.w - 32;
  let y = cardTitle(v, r, s.hidden ? T(v, 'Welche Phase ist das?', 'Which phase is this?') : loc(v, PHASE_NAME[id]), accent);
  const bottom = r.y + r.h - 10;
  const text = s.hidden
    ? T(v, 'Sieh dir die Chromosomen an: Was liegt sich gegenüber, was wird getrennt, aus wie vielen Chromatiden bestehen sie?', 'Look at the chromosomes: what lies opposite what, what is being separated, how many chromatids do they consist of?')
    : loc(v, phaseText(id, s.kind, s.co));
  const reserve = 138;
  y += paragraph(v, text, x, y, w, { size: 14.5, maxH: Math.max(48, bottom - y - reserve) }) + 10;
  const c = counts(s.t);
  const rows: [string, number][] = [
    [T(v, 'Zellen', 'Cells'), c.cells],
    [T(v, 'Chromosomen je Zelle', 'Chromosomes per cell'), c.chromosomes],
    [T(v, 'Chromatiden je Zelle', 'Chromatids per cell'), c.chromatids],
  ];
  const step = Math.min(27, Math.max(19, (bottom - y - 40) / 3));
  for (const [name, n] of rows) {
    if (y + step > bottom + 2) return;
    label(v, name, x, y + step / 2, { size: 13, color: v.th.muted });
    label(v, s.hidden ? '?' : String(n), r.x + r.w - 16, y + step / 2, { size: 18, weight: 750, align: 'right' });
    y += step;
  }
  if (y + 36 <= bottom) legend(v, x, y + 14, w, [originColor(v, 'p'), originColor(v, 'm')], [T(v, 'vom Vater', 'from the father'), T(v, 'von der Mutter', 'from the mother')]);
  // am Anfang, wenn Platz ist: ein klassisches Präparat für die Meiose
  if (!s.hidden && id === SEGMENTS[0]!.id) lilyPhoto(v, { x, y: y + 28, w, h: bottom - y - 28 });
}
