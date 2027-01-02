/** Ansicht „Aufbau“: großer Schnitt durch das Ohr mit antippbaren Teilen und Erklärung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, measure, paragraph, photo, T, type PanelView } from '../../../sim-core/bio';
import { ANCHOR, at, drawEar, fitEar, type EarPos } from './ear';
import { PART_IDS, REGION, type PartId, type Region } from './model';
import { PART, PART_TEXT, REGION_NAME } from './names';

const name = (v: PanelView, id: PartId): string => (v.hide ? '?' : PART[id][v.lang]);
const keyName = (v: PanelView, id: PartId): string => (v.hide ? String(PART_IDS.indexOf(id) + 1) : PART[id][v.lang]);

/** Mitten so verschieben, dass sich die Wörter nicht überlappen und in [lo, hi] bleiben */
export function spread(items: readonly { x: number; w: number }[], lo: number, hi: number, gap = 8): number[] {
  const xs = items.map((i) => Math.max(lo + i.w / 2, Math.min(hi - i.w / 2, i.x)));
  for (let k = 1; k < xs.length; k++) xs[k] = Math.max(xs[k]!, xs[k - 1]! + (items[k - 1]!.w + items[k]!.w) / 2 + gap);
  for (let k = xs.length - 1; k >= 0; k--) {
    const max = k === xs.length - 1 ? hi - items[k]!.w / 2 : xs[k + 1]! - (items[k]!.w + items[k + 1]!.w) / 2 - gap;
    xs[k] = Math.min(xs[k]!, max);
  }
  return xs;
}

function labels(v: PanelView, r: Rect, p: EarPos, part: PartId): void {
  const g = v.g;
  for (const top of [true, false]) {
    const list = PART_IDS.filter((id) => ANCHOR[id].top === top)
      .map((id) => ({ id, q: at(p, ...ANCHOR[id].a) }))
      .sort((a, b) => a.q.x - b.q.x);
    let size = 13;
    const width = () => list.reduce((s, it) => s + measure(v, name(v, it.id), size, 700) + 8, 0);
    while (size > 11 && width() > r.w - 16) size -= 0.5;
    const items = list.map((it) => ({ x: it.q.x, w: Math.max(18, measure(v, name(v, it.id), size, 700)) }));
    const twoRows = width() > r.w - 16;
    const xs = twoRows ? items.map((i) => Math.max(r.x + 8 + i.w / 2, Math.min(r.x + r.w - 8 - i.w / 2, i.x))) : spread(items, r.x + 8, r.x + r.w - 8);
    list.forEach((it, i) => {
      const row = twoRows ? i % 2 : 0;
      const y = top ? r.y + 42 + row * 16 : r.y + r.h - 18 - row * 16;
      const x = xs[i]!;
      const on = it.id === part;
      g.strokeStyle = on ? v.th.series[1]! : withAlpha(v.th.text, 0.4);
      g.lineWidth = on ? 2.2 : 1;
      g.beginPath();
      g.moveTo(x, y + (top ? 9 : -9));
      g.lineTo(it.q.x, it.q.y);
      g.stroke();
      g.fillStyle = on ? v.th.series[1]! : v.th.text;
      g.beginPath();
      g.arc(it.q.x, it.q.y, on ? 3.8 : 2.4, 0, 2 * Math.PI);
      g.fill();
      label(v, name(v, it.id), x, y, { size, align: 'center', weight: on ? 700 : 500, halo: true });
      const w = items[i]!.w;
      v.hit(`teil-${it.id}`, { x: x - w / 2 - 4, y: y - 12, w: w + 8, h: 24 }, keyName(v, it.id));
      v.hit(`teil-${it.id}`, { x: it.q.x - 11, y: it.q.y - 11, w: 22, h: 22 });
    });
  }
}

function dot(v: PanelView, x: number, y: number, n: number, on: boolean): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, 8.5, 0, 2 * Math.PI);
  g.fillStyle = on ? v.th.series[1]! : v.th.dark ? '#1a2331' : '#ffffff';
  g.fill();
  g.strokeStyle = on ? v.th.text : v.th.muted;
  g.lineWidth = 1.4;
  g.stroke();
  label(v, String(n), x, y + 0.5, { size: 11, weight: 700, align: 'center', color: on ? (v.th.dark ? '#101722' : '#ffffff') : v.th.text });
}

function drawing(v: PanelView, r: Rect, part: PartId, narrow: boolean): void {
  card(v, r);
  label(v, T(v, 'Rechtes Ohr, Schnitt von vorn', 'Right ear, section from the front'), r.x + r.w / 2, r.y + 16, { size: 12.5, weight: 600, align: 'center', color: v.th.muted });
  const note = T(v, 'nicht maßstäblich: innen vergrößert', 'not to scale: inner parts enlarged');
  if (narrow) {
    const p = fitEar({ x: r.x + 4, y: r.y + 28, w: r.w - 8, h: r.h - 48 });
    drawEar(v, p, { mark: part });
    PART_IDS.forEach((id, i) => {
      const a = at(p, ...ANCHOR[id].a);
      const q = at(p, ...ANCHOR[id].dot);
      if (Math.hypot(q.x - a.x, q.y - a.y) > 4) {
        v.g.strokeStyle = v.th.text;
        v.g.lineWidth = 1;
        v.g.beginPath();
        v.g.moveTo(q.x, q.y);
        v.g.lineTo(a.x, a.y);
        v.g.stroke();
      }
      dot(v, q.x, q.y, i + 1, id === part);
      v.hit(`teil-${id}`, { x: q.x - 11, y: q.y - 11, w: 22, h: 22 }, keyName(v, id));
    });
    label(v, note, r.x + r.w / 2, r.y + r.h - 11, { size: 11, align: 'center', color: v.th.muted });
    return;
  }
  const p = fitEar({ x: r.x + 8, y: r.y + 68, w: r.w - 16, h: r.h - 124 });
  drawEar(v, p, { mark: part });
  labels(v, { x: r.x, y: r.y, w: r.w, h: r.h - 14 }, p, part);
  label(v, note, r.x + r.w / 2, r.y + r.h - 9, { size: 11, align: 'center', color: v.th.muted });
}

/** Namensliste am Handy, nach Abschnitten des Ohrs in drei Spalten */
function list(v: PanelView, r: Rect, part: PartId): void {
  const cols: Region[] = ['aussen', 'mittel', 'innen'];
  const share = [0.27, 0.35, 0.38];
  let x0 = r.x;
  cols.forEach((reg, c) => {
    const x = x0;
    const w = r.w * share[c]!;
    x0 += w;
    label(v, REGION_NAME[reg][v.lang], x + 4, r.y + 8, { size: 11.5, weight: 700, color: v.th.muted });
    const ids = PART_IDS.filter((id) => REGION[id] === reg);
    const h = Math.min(25, (r.h - 18) / 5);
    ids.forEach((id, i) => {
      const q = { x, y: r.y + 18 + i * h, w: w - 3, h: h - 2 };
      const on = id === part;
      if (on) {
        v.g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.3 : 0.15);
        v.g.fillRect(q.x, q.y, q.w, q.h);
      }
      const text = `${PART_IDS.indexOf(id) + 1} ${name(v, id)}`;
      label(v, text, q.x + 4, q.y + q.h / 2 + 0.5, { size: fit(v, text, 12, q.w - 5, on ? 700 : 500), weight: on ? 700 : 500 });
      v.hit(`teil-${id}`, q, keyName(v, id));
    });
  });
}

function info(v: PanelView, r: Rect, part: PartId): void {
  card(v, r, v.th.series[1]!);
  clipTo(v, r, () => {
    const w = r.w - 28;
    let y = cardTitle(v, r, v.hide ? T(v, 'Welcher Teil?', 'Which part?') : PART[part][v.lang], v.th.series[1]!);
    if (v.hide) {
      paragraph(v, T(v, 'Benenne den markierten Teil und sage, wozu er da ist.', 'Name the marked part and say what it is for.'), r.x + 14, y, w, { maxH: r.y + r.h - y - 6 });
      return;
    }
    label(v, REGION_NAME[REGION[part]][v.lang], r.x + 14, y + 6, { size: 12.5, weight: 700, color: v.th.muted });
    y += 18;
    const photoRoom = r.h > 330;
    y += paragraph(v, PART_TEXT[part][v.lang], r.x + 14, y, w, { size: 14, maxH: r.y + r.h - y - (photoRoom ? 150 : 6) });
    if (!photoRoom) return;
    const h = Math.min(r.y + r.h - y - 30, w * 0.8);
    if (h < 70) return;
    const box = { x: r.x + 14, y: r.y + r.h - h - 24, w, h };
    const aid = part === 'ohrmuschel' || part === 'gehoergang';
    const caption = aid ? T(v, 'Hörgerät: hilft bei Hörschwäche', 'Hearing aid: helps with hearing loss') : T(v, 'Modell aus dem Unterricht', 'A classroom model');
    if (photo(v, aid ? 'hoergeraet' : 'modell', box)) label(v, caption, r.x + r.w / 2, r.y + r.h - 12, { size: fit(v, caption, 11.5, r.w - 12), align: 'center', color: v.th.muted });
  });
}

export function drawBau(v: PanelView, r: Rect, part: PartId): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  if (f.narrow) {
    const earH = Math.round(Math.min(W * 0.72 + 52, H * 0.5));
    drawing(v, { x: f.pad, y: f.pad, w: W, h: earH }, part, true);
    const listH = v.hide ? 0 : 148;
    if (!v.hide) list(v, { x: f.pad, y: f.pad + earH + f.gap, w: W, h: listH }, part);
    const top = f.pad + earH + f.gap + (listH ? listH + f.gap : 0);
    info(v, { x: f.pad, y: top, w: W, h: f.pad + H - top }, part);
    return;
  }
  const lw = Math.round((W - f.gap) * 0.72);
  drawing(v, { x: f.pad, y: f.pad, w: lw, h: H }, part, false);
  info(v, { x: f.pad + lw + f.gap, y: f.pad, w: W - lw - f.gap, h: H }, part);
}
