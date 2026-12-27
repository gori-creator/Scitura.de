/**
 * Ansicht „Verzerrung“: lückenhafte Trainingsdaten, Genauigkeit je Gruppe und
 * das Ergänzen fehlender Beispiele. Gezeigt mit Dingen, nicht mit Personen.
 */
import type { Rect } from '../../../sim-core';
import { bottomBanner, card, heading, paragraph, paragraphHeight, table, text, type Message, type View, type Words } from './common';
import { BIAS, biasReport, MAX_ADD, boundary, classify, distance, type BiasId, type Item } from './model';
import { axes, diamond, frameOf, legend, line, mark, shapeOf, type LegendItem } from './plot';
import { drawTile, type ImageKey } from './tiles';

export interface BiasState {
  id: BiasId;
  added: number;
  /** Nummer des ausgewählten Testbeispiels, 0 = das erste falsch eingeordnete. */
  sel: number;
  hidden: boolean;
}

/** Reihenfarbe je Gruppe. */
const COLORS: Record<BiasId, number[]> = { obst: [2, 1, 3], tiere: [0, 3, 4], licht: [3, 1, 4, 0] };
const PHOTOS: Record<BiasId, ImageKey[]> = {
  obst: ['apfelGruen', 'apfelRot', 'birne'],
  tiere: ['katze', 'hund', 'hundKlein'],
  licht: ['schraube', 'schraube', 'mutter', 'mutter'],
};

export function biasMessage(v: Words, s: BiasState): Message {
  const c = BIAS[s.id];
  const rep = biasReport(s.id, s.added);
  if (s.hidden) return { text: v.tr('biasHidden'), tone: 'info' };
  const worst = [...rep.groups].sort((a, b) => a.right / a.total - b.right / b.total)[0]!;
  const vars = { g: capital(worst.group.label[v.lang]), k: worst.right, n: worst.total, gap: c.gap[v.lang] };
  if (s.added === 0) return { text: v.tr('biasSkewed', vars), tone: 'no' };
  if (worst.right / worst.total >= 0.8) return { text: v.tr('biasFixed', { a: rep.overall.right, b: rep.overall.total }), tone: 'ok' };
  return { text: v.tr(s.added >= MAX_ADD ? 'biasLimit' : 'biasPartly', vars), tone: 'info' };
}

/** Grad ohne, andere Einheiten mit Leerzeichen. */
const unitSuffix = (u: string, lang: string): string => (u === '°' || (u === '%' && lang === 'en') ? u : ` ${u}`);

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function groupRows(v: Words, s: BiasState): string[][] {
  const rep = biasReport(s.id, s.added);
  const rows: string[][] = [[v.tr('biasGroupHead'), v.tr('biasTrainHead'), v.tr('biasTestHead')]];
  for (const g of rep.groups) rows.push([capital(g.group.label[v.lang]), String(g.trained), s.hidden ? '?' : `${g.right}/${g.total}`]);
  rows.push([v.tr('biasKnown'), '', s.hidden ? '?' : `${rep.known.right}/${rep.known.total}`]);
  rows.push([v.tr('biasAll'), '', s.hidden ? '?' : `${rep.overall.right}/${rep.overall.total}`]);
  return rows;
}

/** Testbeispiel für die Erklärkarte: gewählt oder das erste falsche. */
export function biasSelected(s: BiasState): Item {
  const rep = biasReport(s.id, s.added);
  // Verdeckt nie das erste falsche: Es würde die gesuchte Gruppe verraten
  if (s.hidden) return rep.test.find((t) => t.id === s.sel) ?? rep.test[0]!;
  return rep.test.find((t) => t.id === s.sel) ?? rep.test.find((t) => classify(rep.model, t) !== t.cls) ?? rep.test[0]!;
}

function plot(v: View, area: Rect, s: BiasState): void {
  const c = BIAS[s.id];
  const rep = biasReport(s.id, s.added);
  const sc = axes(v, area, frameOf(c.features, v.lang));
  const ends = boundary(rep.model);
  if (ends) line(v, sc, ends, v.th.text, true);
  const color = (id: string) => v.th.series[COLORS[s.id][c.groups.findIndex((g) => g.id === id)]!]!;
  const size = v.compact ? 4 : 5;
  for (const t of rep.training) mark(v, sc.px(t.x), sc.py(t.y), { shape: shapeOf(t.cls), color: color(t.group), size });
  const sel = biasSelected(s);
  for (const t of rep.test) {
    const wrong = !s.hidden && classify(rep.model, t) !== t.cls;
    const x = sc.px(t.x);
    const y = sc.py(t.y);
    mark(v, x, y, { shape: shapeOf(t.cls), color: color(t.group), size, hollow: true, wrong, selected: t.id === sel.id });
    v.hit(`test${t.id}`, { x: x - 9, y: y - 9, w: 18, h: 18 });
  }
  rep.model.means.forEach((m, cls) => {
    if (m) diamond(v, sc.px(m.x), sc.py(m.y), v.th.muted, shapeOf(cls));
  });
}

function legendItems(v: View, s: BiasState): LegendItem[] {
  const c = BIAS[s.id];
  const items: LegendItem[] = c.groups.map((g, i) => ({ label: g.label[v.lang], draw: (w, x, y) => mark(w, x, y, { shape: shapeOf(g.cls), color: w.th.series[COLORS[s.id][i]!]! }) }));
  items.push({ label: v.tr('legendTest'), draw: (w, x, y) => mark(w, x, y, { shape: 'circle', color: w.th.muted, hollow: true }) });
  items.push({ label: v.tr('legendCentroid'), draw: (w, x, y) => diamond(w, x, y, w.th.muted, 'circle', 6) });
  if (!s.hidden) items.push({ label: v.tr('legendWrong'), draw: (w, x, y) => mark(w, x, y, { shape: 'circle', color: w.th.muted, hollow: true, wrong: true }) });
  return items;
}

/** Karte „Was das Modell sieht“ zum gewählten Testbeispiel. */
function seen(v: View, r: Rect, s: BiasState, draw: boolean): number {
  const c = BIAS[s.id];
  const rep = biasReport(s.id, s.added);
  const t = biasSelected(s);
  const [ma, mb] = rep.model.means;
  const f = c.features;
  const lines = [
    v.tr('seenNr', { n: t.id, x: `${f.ax.name[v.lang]} ${t.x}${unitSuffix(f.ax.unit[v.lang], v.lang)}`, y: `${f.ay.name[v.lang]} ${t.y}${unitSuffix(f.ay.unit[v.lang], v.lang)}` }),
    ...(!s.hidden && ma && mb ? [v.tr('seenDist', { a: c.names[0][v.lang], da: v.fmt.fixed(distance(t, ma, f), 2), b: c.names[1][v.lang], db: v.fmt.fixed(distance(t, mb, f), 2) })] : []),
    v.tr('seenSays', { c: s.hidden ? '?' : c.names[classify(rep.model, t)][v.lang], r: c.names[t.cls][v.lang] }),
  ];
  const gi = c.groups.findIndex((g) => g.id === t.group);
  const photo = Math.min(v.compact ? 80 : 96, r.w * 0.28);
  const tw = r.w - photo - 10;
  let y = r.y;
  if (draw) heading(v, v.tr('seen'), r.x, y + 12, { max: tw });
  y += 18;
  for (const l of lines) y += draw ? paragraph(v, l, r.x, y, tw, { size: 12.5 }) : paragraphHeight(v, l, tw, 12.5);
  if (draw) drawTile(v, { x: r.x + r.w - photo, y: r.y, w: photo, h: Math.max(70, Math.min(photo, y - r.y)) }, PHOTOS[s.id][gi]!);
  return y - r.y;
}

export function drawBias(v: View, r: Rect, s: BiasState): void {
  const c = BIAS[s.id];
  const rep = biasReport(s.id, s.added);
  text(v, v.tr('biasTitle', { s: c.label[v.lang] }), 8, 19, { size: v.compact ? 13.5 : 16, weight: 700, max: r.w - 16 });
  const msg = biasMessage(v, s);
  const bottom = bottomBanner(v, r, msg) - 6;
  const items = legendItems(v, s);
  const rows = groupRows(v, s);
  const info = `${v.tr('biasTrained', { n: rep.training.length })} · ${s.added > 0 ? `+${s.added} ${c.add[v.lang]}` : v.tr('invented')}`;
  if (!v.compact) {
    const lw = Math.round(r.w * 0.56);
    const lh = legend(v, 8, 28, lw, items);
    plot(v, { x: 6, y: 30 + lh, w: lw, h: bottom - 30 - lh }, s);
    const x = 8 + lw + 10;
    const w = r.w - x - 8;
    let y = 28;
    heading(v, info, x, y + 12, { max: w });
    y += 18;
    y += table(v, { x, y, w, h: 0 }, rows, { widths: [2, 0.9, 0.9] }) + 10;
    const need = seen(v, { x: x + 8, y: 0, w: w - 16, h: 0 }, s, false) + 16;
    const h = Math.min(bottom - y, need);
    card(v, { x, y, w, h });
    seen(v, { x: x + 8, y: y + 8, w: w - 16, h }, s, true);
    y += h + 6;
    if (bottom - y > 70) {
      const keys = [...new Set(PHOTOS[s.id])];
      const tw = (w - 8 * (keys.length - 1)) / keys.length;
      keys.forEach((k, i) => drawTile(v, { x: x + i * (tw + 8), y, w: tw, h: Math.min(120, bottom - y) }, k));
    }
    return;
  }
  const lh = legend(v, 8, 26, r.w - 16, items);
  const tableH = rows.length * 21;
  const seenH = seen(v, { x: 16, y: 0, w: r.w - 32, h: 0 }, s, false) + 12;
  const plotY = 28 + lh;
  const plotH = Math.max(170, bottom - plotY - tableH - 22 - seenH);
  plot(v, { x: 2, y: plotY, w: r.w - 4, h: plotH }, s);
  let y = plotY + plotH + 2;
  heading(v, info, 10, y + 12, { max: r.w - 20 });
  y += 18;
  table(v, { x: 10, y, w: r.w - 20, h: 0 }, rows, { widths: [2, 0.9, 0.9], size: 12.5 });
  y += tableH + 4;
  if (bottom - y >= seenH - 8) {
    card(v, { x: 8, y, w: r.w - 16, h: Math.min(seenH, bottom - y) });
    seen(v, { x: 16, y: y + 6, w: r.w - 32, h: bottom - y }, s, true);
  }
}
