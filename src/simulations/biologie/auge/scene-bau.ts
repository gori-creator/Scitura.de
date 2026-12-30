/** Ansicht „Aufbau“: Schnitt durch das Auge mit antippbaren Teilen und Erklärung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { anchor, at, drawEye, drawRay, fitEye, imagePoint, palette, rayPath, type EyePos } from './eye';
import { PART_IDS, type PartId } from './model';

export interface BauState {
  part: PartId;
  light: boolean;
}

/** Beschriftungen links (vorne) und rechts (hinten) */
const LEFT: readonly PartId[] = ['hornhaut', 'kammer', 'pupille', 'iris', 'muskel', 'zonula', 'linse'];
const RIGHT: readonly PartId[] = ['lederhaut', 'aderhaut', 'netzhaut', 'glaskoerper', 'gelb', 'blind', 'nerv'];

function light(v: PanelView, p: EyePos): void {
  const c = palette(v);
  const obj = { x: -19.5, y: -2.3 };
  const img = imagePoint(obj, 9.9);
  for (const h of [-2, 0, 2]) drawRay(v, p, rayPath({ from: obj, h }, img), withAlpha(c.ray, 0.95), 1.6, v.still ? null : v.time);
  // Gegenstand als Pfeil und sein umgekehrtes Bild
  const arrow = (a: [number, number], b: [number, number], w: number) => {
    const g = v.g;
    const s = at(p, ...a);
    const e = at(p, ...b);
    const ang = Math.atan2(e.y - s.y, e.x - s.x);
    g.strokeStyle = v.th.series[2]!;
    g.fillStyle = v.th.series[2]!;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(s.x, s.y);
    g.lineTo(e.x, e.y);
    g.stroke();
    g.beginPath();
    g.moveTo(e.x + Math.cos(ang) * 4, e.y + Math.sin(ang) * 4);
    g.lineTo(e.x - Math.cos(ang - 0.5) * 8, e.y - Math.sin(ang - 0.5) * 8);
    g.lineTo(e.x - Math.cos(ang + 0.5) * 8, e.y - Math.sin(ang + 0.5) * 8);
    g.fill();
  };
  arrow([obj.x, 0], [obj.x, obj.y], 3);
  arrow([img.x - 0.1, 0], [img.x - 0.1, img.y], 2.5);
}

/** Zahl im Kreis an einem Punkt */
function dot(v: PanelView, x: number, y: number, n: number, on: boolean, hide: boolean): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, 9, 0, 2 * Math.PI);
  g.fillStyle = on ? v.th.series[1]! : v.th.dark ? '#1a2331' : '#ffffff';
  g.fill();
  g.strokeStyle = on ? (v.th.dark ? '#ffffff' : '#1b2430') : v.th.muted;
  g.lineWidth = 1.5;
  g.stroke();
  label(v, hide && on ? '?' : String(n), x, y + 0.5, { size: 11, weight: 700, align: 'center', color: on ? (v.th.dark ? '#101722' : '#ffffff') : v.th.text });
}

function wideEye(v: PanelView, r: Rect, s: BauState): void {
  card(v, r);
  const side = Math.min(128, r.w * 0.22);
  const inner: Rect = { x: r.x + side, y: r.y + 26, w: r.w - 2 * side, h: r.h - 46 };
  const p = fitEye(inner, s.light ? 7 : 0.8, 3.8);
  drawEye(v, p, { mark: s.part });
  if (s.light) light(v, p);
  const g = v.g;
  const place = (ids: readonly PartId[], left: boolean) => {
    const list = ids.map((id) => ({ id, q: at(p, ...anchor(id, 0)) })).sort((a, b) => a.q.y - b.q.y);
    const gap = Math.min(52, (r.h - 70) / list.length);
    const top = p.cy - (gap * (list.length - 1)) / 2;
    list.forEach((it, i) => {
      const y = top + i * gap;
      const on = it.id === s.part;
      const x = left ? r.x + 10 : r.x + r.w - 10;
      const text = v.hide ? '?' : v.tr(`p_${it.id}`);
      const room = side - 18;
      const words = text.split(' ');
      const lines = fit(v, text, 13, room, 700) > 11.4 || words.length < 2 ? [text] : [words.slice(0, -1).join(' '), words[words.length - 1]!];
      const size = Math.min(...lines.map((t) => fit(v, t, 13, room, on ? 700 : 500)));
      const w = Math.max(...lines.map((t) => ((g.font = `${on ? 700 : 500} ${size}px ${v.th.font}`), g.measureText(t).width)));
      const ex = left ? x + w + 5 : x - w - 5;
      g.strokeStyle = on ? v.th.series[1]! : withAlpha(v.th.muted, 0.7);
      g.lineWidth = on ? 2 : 1;
      g.beginPath();
      g.moveTo(ex, y);
      g.lineTo(left ? Math.max(ex, r.x + side - 6) : Math.min(ex, r.x + r.w - side + 6), y);
      g.lineTo(it.q.x, it.q.y);
      g.stroke();
      g.fillStyle = on ? v.th.series[1]! : v.th.muted;
      g.beginPath();
      g.arc(it.q.x, it.q.y, on ? 3.5 : 2.4, 0, 2 * Math.PI);
      g.fill();
      lines.forEach((t, k) => label(v, t, x, y + (k - (lines.length - 1) / 2) * (size + 2), { size, align: left ? 'left' : 'right', weight: on ? 700 : 500, halo: true }));
      const tap = { x: left ? x - 6 : x - w - 6, y: y - gap / 2 + 2, w: w + 12, h: gap - 4 };
      v.hit(`teil_${it.id}`, tap, v.hide ? String(PART_IDS.indexOf(it.id) + 1) : v.tr(`p_${it.id}`));
      v.hit(`teil_${it.id}`, { x: it.q.x - 11, y: it.q.y - 11, w: 22, h: 22 });
    });
  };
  place(LEFT, true);
  place(RIGHT, false);
  label(v, v.tr('bauCaption'), r.x + r.w / 2, r.y + 16, { size: 12.5, weight: 600, align: 'center', color: v.th.muted });
  label(v, v.tr('temple'), p.cx - 3 * p.s, p.cy - 13.6 * p.s, { size: 11.5, align: 'center', color: v.th.muted });
  label(v, v.tr('nose'), p.cx - 3 * p.s, p.cy + 13.6 * p.s, { size: 11.5, align: 'center', color: v.th.muted });
}

function narrowEye(v: PanelView, r: Rect, s: BauState): void {
  card(v, r);
  const inner: Rect = { x: r.x + 8, y: r.y + 30, w: r.w - 16, h: r.h - 48 };
  const p = fitEye(inner, s.light ? 7 : 0.8, 4.6, 26);
  drawEye(v, p, { mark: s.part });
  if (s.light) light(v, p);
  PART_IDS.forEach((id, i) => {
    const q = at(p, ...anchor(id, 0));
    dot(v, q.x, q.y, i + 1, id === s.part, v.hide);
    v.hit(`teil_${id}`, { x: q.x - 12, y: q.y - 12, w: 24, h: 24 }, v.hide ? String(i + 1) : v.tr(`p_${id}`));
  });
  label(v, v.tr('bauCaption'), r.x + r.w / 2, r.y + 15, { size: 12, weight: 600, align: 'center', color: v.th.muted });
  label(v, v.tr('temple'), r.x + r.w - 8, r.y + 34, { size: 11, align: 'right', color: v.th.muted });
  label(v, v.tr('nose'), r.x + 10, r.y + r.h - 10, { size: 11, color: v.th.muted });
}

function list(v: PanelView, r: Rect, s: BauState): void {
  const rows = Math.ceil(PART_IDS.length / 2);
  const h = r.h / rows;
  const w = r.w / 2;
  PART_IDS.forEach((id, i) => {
    const col = i < rows ? 0 : 1;
    const q = { x: r.x + col * w, y: r.y + (i % rows) * h, w: w - 4, h: h - 2 };
    const on = id === s.part;
    if (on) {
      v.g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.3 : 0.14);
      v.g.fillRect(q.x, q.y, q.w, q.h);
    }
    const text = v.hide ? '?' : v.tr(`p_${id}`);
    label(v, `${i + 1}  ${text}`, q.x + 6, q.y + q.h / 2 + 0.5, { size: fit(v, `${i + 1}  ${text}`, 12.5, q.w - 8, on ? 700 : 500), weight: on ? 700 : 500 });
    v.hit(`teil_${id}`, q, v.hide ? String(i + 1) : v.tr(`p_${id}`));
  });
}

function info(v: PanelView, r: Rect, s: BauState): void {
  const narrow = r.h < 200;
  card(v, r, v.th.series[1]!);
  clipTo(v, r, () => {
    const w = r.w - 28;
    let y = cardTitle(v, r, v.hide ? v.tr('askPartTitle') : v.tr(`p_${s.part}`), v.th.series[1]!);
    if (v.hide) paragraph(v, v.tr('askPart'), r.x + 14, y, w, { size: 14, maxH: r.y + r.h - y - 6 });
    if (!v.hide) y += paragraph(v, v.tr(`w_${s.part}`), r.x + 14, y, w, { size: narrow ? 13 : 14, maxH: r.y + r.h - y - 6 });
    if (s.light && !narrow && !v.hide && r.y + r.h - y > 90) {
      y += 14;
      label(v, v.tr('lightTitle'), r.x + 14, y + 8, { size: 14, weight: 700 });
      paragraph(v, v.tr('lightText'), r.x + 14, y + 22, w, { size: 13.5, maxH: r.y + r.h - y - 30 });
    } else if (s.light && narrow && !v.hide) paragraph(v, v.tr('lightText'), r.x + 14, y + 6, w, { size: 12, maxH: r.y + r.h - y - 10 });
  });
}

export function drawBau(v: PanelView, r: Rect, s: BauState): void {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const eyeH = Math.round(v.hide ? Math.min(H * 0.66, full * 1.2) : Math.min(H * 0.42, full * 0.86));
    narrowEye(v, { x: pad, y: pad, w: full, h: eyeH }, s);
    // im Aufgabenmodus keine Namensliste
    const listH = v.hide ? 0 : Math.min(196, H * 0.29);
    if (!v.hide) list(v, { x: pad, y: pad + eyeH + gap, w: full, h: listH }, s);
    info(v, { x: pad, y: pad + eyeH + listH + 2 * gap, w: full, h: H - eyeH - listH - 2 * gap }, s);
    return;
  }
  const lw = Math.round(full * 0.73);
  wideEye(v, { x: pad, y: pad, w: lw, h: H }, s);
  info(v, { x: pad + lw + gap, y: pad, w: full - lw - gap, h: H }, s);
}
