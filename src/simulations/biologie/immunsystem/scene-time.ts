/** Ansichten „Erst- und Zweitkontakt“ und „Impfung“: Antikörpermengen über der Zeit. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chip, clipTo, fit, frame, label, legend, lineIcon, measure, paragraph, veil, type Axes, type PanelView } from '../../../sim-core/bio';
import { cellColor, drawAntibody, drawAntigen, drawCell, drawVirus } from './cells';
import { activePct, antigen, hasMemory, IMPF_DAYS, MEASURABLE, passivePct, PRIMARY, response, SECONDARY, T2_MAX, T2_MIN, T_END, type Response } from './model';

function split(r: Rect, phone: number, wide: number): { pic: Rect; info: Rect; narrow: boolean; inner: number } {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (narrow) {
    const h = Math.round((H - gap) * phone);
    return { pic: { x: pad, y: pad, w: full, h }, info: { x: pad, y: pad + h + gap, w: full, h: H - h - gap }, narrow, inner };
  }
  const w = Math.round((full - gap) * wide);
  return { pic: { x: pad, y: pad, w, h: H }, info: { x: pad + w + gap, y: pad, w: full - w - gap, h: H }, narrow, inner };
}

/** Kurve aus Punkten von 0 bis `end` */
function path(v: PanelView, a: Axes, end: number, f: (x: number) => number | null, color: string, width: number, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.beginPath();
  let open = false;
  const n = 400;
  for (let i = 0; i <= n; i++) {
    const x = Math.min(end, (i / n) * end);
    const y = f(x);
    if (y === null) {
      open = false;
      continue;
    }
    if (open) g.lineTo(a.X(x), a.Y(y));
    else g.moveTo(a.X(x), a.Y(y));
    open = true;
  }
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.stroke();
  g.restore();
}

function knob(v: PanelView, x: number, y: number, color: string, r = 6): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2;
  g.stroke();
}

/* ---------- Erst- und Zweitkontakt ---------- */

export interface CurveState {
  t2: number;
  neu: boolean;
  /** Tag, bis zu dem die Kurve schon gelaufen ist */
  now: number;
  setT2: (day: number) => void;
}

const FLOOR = -1.5;
const TOP = 2.35;

/** Höhe im Diagramm (Zehnerpotenz); unter der Messgrenze nur ein kurzer Anstieg vom Boden */
export function height(t: number, contacts: readonly [number, Response][]): number {
  let sum = 0;
  let low = FLOOR;
  for (const [at, r] of contacts) {
    const d = t - at;
    sum += response(d, r);
    const before = d - (r.onset - 1.6);
    if (before > 0 && d < r.onset) low = Math.max(low, FLOOR + (before / 1.6) * (Math.log10(MEASURABLE) - FLOOR));
  }
  return Math.max(low, sum > 0 ? Math.log10(sum) : FLOOR);
}

export function drawCurve(v: PanelView, r: Rect, s: CurveState): void {
  const { pic, info, narrow, inner } = split(r, 0.56, 0.64);
  const g = v.g;
  const colA = cellColor(v, 'antikoerper');
  const colB = cellColor(v, 'memory');
  const a = chart(v, pic, {
    title: v.tr('curveTitle'),
    accent: colA,
    x1: T_END,
    y0: FLOOR,
    y1: TOP,
    xTicks: narrow ? [0, 20, 40, 60, 80, 100] : [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    yTicks: [],
    xLabel: v.tr('axDays'),
    yLabel: v.tr(narrow ? 'axAmountShort' : 'axAmount'),
  });
  for (const e of [-1, 0, 1, 2]) {
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(a.left, a.Y(e));
    g.lineTo(a.right, a.Y(e));
    g.stroke();
    label(v, v.fmt.num(10 ** e, 1), a.left - 7, a.Y(e), { size: 12, align: 'right', color: v.th.muted });
  }
  // unter der Messgrenze
  g.fillStyle = withAlpha(v.th.text, 0.05);
  g.fillRect(a.left, a.Y(Math.log10(MEASURABLE)), a.right - a.left, a.bottom - a.Y(Math.log10(MEASURABLE)));
  label(v, v.tr('measurable'), a.right - 4, a.Y(Math.log10(MEASURABLE)) + 11, { size: 11.5, align: 'right', color: v.th.muted });
  // Kontakte
  const marks: [number, string, string][] = [
    [0, v.tr('contact1'), 'A'],
    [s.t2, v.tr('contact2'), s.neu ? 'B' : 'A'],
  ];
  marks.forEach(([day, text, who], i) => {
    const x = a.X(day);
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.setLineDash([4, 4]);
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(x, a.top + 12);
    g.lineTo(x, a.bottom);
    g.stroke();
    g.setLineDash([]);
    drawVirus(v, x, a.top + 4, 6, antigen(who === 'A' ? 1 : 2), {});
    const tw = measure(v, text, 12, 650);
    const tx = i === 0 ? x + 14 : x + 14 + tw > a.right ? x - 14 - tw : x + 14;
    label(v, text, tx, a.top + 4, { size: 12, weight: 650, halo: true });
  });
  const f1 = (t: number) => height(t, s.neu ? [[0, PRIMARY]] : [[0, PRIMARY], [s.t2, SECONDARY]]);
  const f2 = (t: number): number | null => (t < s.t2 + PRIMARY.onset - 1.6 ? null : height(t, [[s.t2, PRIMARY]]));
  const end = v.hide ? s.t2 : Math.max(0, Math.min(T_END, s.now));
  path(v, a, v.hide ? s.t2 : T_END, f1, withAlpha(colA, 0.22), 2);
  if (s.neu && !v.hide) path(v, a, T_END, f2, withAlpha(colB, 0.25), 2, [7, 4]);
  path(v, a, end, f1, colA, 3);
  if (s.neu && !v.hide) path(v, a, end, f2, colB, 3, [7, 4]);
  if (end < T_END && !v.hide) {
    knob(v, a.X(end), a.Y(f1(end)), colA);
    const b = s.neu ? f2(end) : null;
    if (b !== null) knob(v, a.X(end), a.Y(b), colB);
  }
  if (v.hide) veil(v, { x: a.X(s.t2) + 3, y: a.top + 22, w: a.right - a.X(s.t2) - 3, h: a.bottom - a.top - 24 }, '');
  // Griff für den zweiten Kontakt
  knob(v, a.X(s.t2), a.bottom, v.th.series[1]!, 8);
  v.grab('t2', { x: a.X(s.t2) - 18, y: a.top, w: 36, h: a.bottom - a.top + 16 }, (px) => s.setT2(Math.round(Math.max(T2_MIN, Math.min(T2_MAX, a.invX(px))))));

  card(v, info, colA);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, `${v.tr('contact2')}: ${v.tr('dayN', { d: s.t2 })}`, colA);
    const bw = (w - 6) / 2;
    (['same', 'other'] as const).forEach((key, i) => {
      const b: Rect = { x: x + i * (bw + 6), y, w: bw, h: 30 };
      chip(v, b, v.tr(key), s.neu === (i === 1), i ? colB : colA);
      v.hit(`n_${i}`, b, v.tr(key));
    });
    y += 38;
    const bottom = info.y + info.h - 8;
    y += legend(v, s.neu ? [{ text: v.tr('agA'), icon: lineIcon(v, colA) }, { text: v.tr('agB'), icon: lineIcon(v, colB, [5, 3]) }] : [{ text: v.tr('agA'), icon: lineIcon(v, colA) }], x, y, w) + 6;
    if (v.hide) {
      paragraph(v, v.tr('curveAsk'), x, y, w, { size: 14, maxH: bottom - y });
      return;
    }
    const facts: [string, string, string][] = [
      [v.tr('first'), v.tr('firstInfo'), colA],
      [v.tr('second'), s.neu ? v.tr('secondNew') : v.tr('secondInfo'), s.neu ? colB : v.th.series[1]!],
    ];
    for (const [head, text, col] of facts) {
      if (bottom - y < 46) return;
      const h = paragraph(v, text, x + 12, y + 19, w - 16, { size: 13, maxH: 54 });
      roundRect(g, x, y + 1, 4, h + 18, 2);
      g.fillStyle = col;
      g.fill();
      label(v, head, x + 12, y + 9, { size: 13.5, weight: 700 });
      y += h + 28;
    }
    if (bottom - y > 34) y += paragraph(v, v.tr(s.neu ? 'whyNew' : 'whySame'), x, y, w, { size: 13.5, maxH: bottom - y - (narrow ? 0 : 76) }) + 8;
    // Gedächtniszellen als Bild
    if (!narrow && bottom - y > 56) {
      const rc = Math.min(20, (bottom - y - 16) / 3, w / 13);
      const cy = bottom - rc * 1.6;
      for (let i = 0; i < 3; i++) drawCell(v, 'memory', x + rc * 1.8 + i * rc * 3.4, cy, rc, { receptor: antigen(1), phase: i });
      drawVirus(v, x + rc * 1.8 + 3 * rc * 3.4, cy, rc * 0.62, antigen(s.neu ? 2 : 1));
    }
  });
}

/* ---------- Impfung ---------- */

export interface VaccineState {
  art: 'aktiv' | 'passiv';
  day: number;
  setDay: (day: number) => void;
}

/** Fläschchen mit dem, was gegeben wird */
function vial(v: PanelView, x: number, y: number, h: number, art: 'aktiv' | 'passiv'): void {
  const g = v.g;
  const w = h * 0.56;
  g.save();
  roundRect(g, x + w * 0.24, y, w * 0.52, h * 0.16, 3);
  g.fillStyle = art === 'aktiv' ? cellColor(v, 'virus') : cellColor(v, 'antikoerper');
  g.fill();
  g.fillStyle = withAlpha(v.th.text, 0.3);
  g.fillRect(x + w * 0.32, y + h * 0.15, w * 0.36, h * 0.08);
  roundRect(g, x, y + h * 0.22, w, h * 0.78, w * 0.2);
  g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.16 : 0.1);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.4;
  g.stroke();
  roundRect(g, x + 2, y + h * 0.46, w - 4, h * 0.52, w * 0.16);
  g.fillStyle = withAlpha(v.th.series[5]!, 0.2);
  g.fill();
  const spots = [
    [0.33, 0.6],
    [0.68, 0.7],
    [0.38, 0.84],
  ] as const;
  spots.forEach(([px, py], i) => {
    if (art === 'aktiv') drawAntigen(v, x + w * px - w * 0.14, y + h * py, i * 0.7 - 0.4, w * 0.12, antigen(1));
    else drawAntibody(v, x + w * px, y + h * py, w * 0.5, i * 1.9, antigen(1));
  });
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.14 : 0.6);
  g.fillRect(x + w * 0.12, y + h * 0.3, w * 0.09, h * 0.55);
  g.restore();
}

/** Ausschnitt eines Blutgefäßes: Antikörper und Gedächtniszellen am gewählten Tag */
function blood(v: PanelView, r: Rect, art: 'aktiv' | 'passiv', day: number): void {
  const g = v.g;
  const t = v.still ? 0 : v.time;
  const red = cellColor(v, 'virus');
  roundRect(g, r.x, r.y, r.w, r.h, 14);
  g.fillStyle = withAlpha(red, v.th.dark ? 0.14 : 0.08);
  g.fill();
  g.strokeStyle = withAlpha(red, 0.55);
  g.lineWidth = 2.5;
  g.stroke();
  g.save();
  g.clip();
  const pct = art === 'aktiv' ? activePct(day) : passivePct(day);
  const count = Math.round((pct / 100) * 14);
  const mem = art === 'aktiv' && hasMemory(day);
  const s = Math.min(30, r.h * 0.34);
  const room = mem ? r.w * 0.72 : r.w;
  for (let i = 0; i < count; i++) {
    const px = ((i * 0.618034 + 0.07 + t * 0.012) % 1) * (room - s) + s / 2;
    const py = (((i * 0.3819 + 0.13) * 1.7) % 1) * (r.h - s - 4) + s / 2 + 2 + (v.still ? 0 : Math.sin(t * 1.4 + i) * 3);
    drawAntibody(v, r.x + px, r.y + py, s, i * 1.3 + t * 0.2, antigen(1), { color: art === 'aktiv' ? cellColor(v, 'antikoerper') : cellColor(v, 'plasma') });
  }
  if (mem) {
    const rc = Math.min(17, r.h * 0.2);
    drawCell(v, 'memory', r.x + r.w - rc * 2, r.y + r.h * 0.3, rc, { receptor: antigen(1) });
    drawCell(v, 'memory', r.x + r.w - rc * 3, r.y + r.h * 0.72, rc, { receptor: antigen(1), phase: 2 });
  }
  g.restore();
  if (!count) label(v, v.tr('noAb'), r.x + r.w / 2, r.y + r.h / 2, { size: fit(v, v.tr('noAb'), 13, r.w - 16), align: 'center', color: v.th.muted, halo: true });
}

export function drawVaccine(v: PanelView, r: Rect, s: VaccineState): void {
  const { pic, info, narrow, inner } = split(r, 0.45, 0.56);
  const g = v.g;
  const col = { aktiv: cellColor(v, 'antikoerper'), passiv: cellColor(v, 'plasma') };
  const other = s.art === 'aktiv' ? 'passiv' : 'aktiv';
  // der Anstieg unter der Messgrenze wird nur angedeutet
  const soft = (d: number): number => (d > PRIMARY.onset - 1.6 && d < PRIMARY.onset ? ((d - PRIMARY.onset + 1.6) / 1.6) * activePct(PRIMARY.onset) : activePct(d));
  const f = { aktiv: soft, passiv: passivePct };
  const a = chart(v, pic, {
    title: v.tr('impfTitle'),
    accent: col[s.art],
    x1: IMPF_DAYS,
    y1: 110,
    xTicks: [0, 14, 28, 42, 56, 70, 84],
    yTicks: [0, 25, 50, 75, 100],
    xLabel: v.tr('axDays'),
    yLabel: v.tr('impfAxis'),
    extraTop: 24,
  });
  legend(
    v,
    [
      { text: v.tr('aktiv'), icon: lineIcon(v, col.aktiv) },
      { text: v.tr('passiv'), icon: lineIcon(v, cellColor(v, 'memory'), [7, 4]) },
    ],
    pic.x + 14,
    pic.y + 34,
    pic.w - 28,
  );
  col.passiv = cellColor(v, 'memory');
  // Foto vom Impfbesteck rechts neben Überschrift und Legende, wenn dort Platz ist
  const tray = v.image('vaccineTray');
  if (tray && pic.w >= 340) g.drawImage(tray, pic.x + pic.w - 74, pic.y + 5, 68, 51);
  if (v.hide) veil(v, { x: a.left + 4, y: a.top, w: a.right - a.left - 4, h: a.bottom - a.top - 2 }, '');
  else {
    const dash = (k: 'aktiv' | 'passiv') => (k === 'passiv' ? [7, 4] : []);
    path(v, a, IMPF_DAYS, f[other], withAlpha(col[other], 0.4), 2, dash(other));
    path(v, a, IMPF_DAYS, f[s.art], col[s.art], 3.4, dash(s.art));
    const x = a.X(s.day);
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.setLineDash([4, 4]);
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(x, a.top);
    g.lineTo(x, a.bottom);
    g.stroke();
    g.setLineDash([]);
    knob(v, x, a.Y(f[s.art](s.day)), col[s.art], 7);
    const text = `${v.fmt.num(f[s.art](s.day), Math.round(f[s.art](s.day) * 10) % 10 ? 1 : 0)} %`;
    const tw = measure(v, text, 13, 700);
    label(v, text, x + 10 + tw > a.right ? x - 10 - tw : x + 10, Math.min(a.bottom - 10, Math.max(a.top + 10, a.Y(f[s.art](s.day)) - 12)), { size: 13, weight: 700, halo: true });
  }
  knob(v, a.X(s.day), a.bottom, col[s.art], 8);
  if (!narrow) label(v, v.tr('halfNote'), pic.x + 14, a.bottom + 30, { size: fit(v, v.tr('halfNote'), 11.5, pic.w - 130), color: v.th.muted });
  v.grab('day', { x: a.left - 8, y: a.top, w: a.right - a.left + 16, h: a.bottom - a.top + 16 }, (px) => s.setDay(Math.round(Math.max(0, Math.min(IMPF_DAYS, a.invX(px))))));

  card(v, info, col[s.art]);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    const P = s.art === 'aktiv' ? 'A' : 'P';
    let y = cardTitle(v, info, v.tr(`${s.art}Long`), col[s.art]);
    const bw = (w - 6) / 2;
    (['aktiv', 'passiv'] as const).forEach((id, i) => {
      const b: Rect = { x: x + i * (bw + 6), y, w: bw, h: 28 };
      chip(v, b, v.tr(id), s.art === id, col[id]);
      v.hit(`m_${id}`, b, v.tr(`${id}Long`));
    });
    y += 36;
    const bottom = info.y + info.h - 8;
    const vh = narrow ? 46 : 72;
    vial(v, x, y, vh, s.art);
    const vx = x + vh * 0.56 + 12;
    const gh = paragraph(v, v.tr(`given${P}`), vx, y + 2, x + w - vx, { size: narrow ? 13 : 13.5, maxH: vh + 8 });
    y += Math.max(vh, gh) + 8;
    if (v.hide) {
      paragraph(v, v.tr('impfAsk'), x, y, w, { size: 14, maxH: bottom - y });
      return;
    }
    const bh = narrow ? 62 : 112;
    for (const key of narrow ? ([`start${P}`, `last${P}`] as const) : ([`start${P}`, `last${P}`, `use${P}`] as const)) {
      if (bottom - y - bh - 24 < 16) break;
      g.beginPath();
      g.arc(x + 4, y + 9, 3.2, 0, Math.PI * 2);
      g.fillStyle = col[s.art];
      g.fill();
      y += paragraph(v, v.tr(key as 'startA'), x + 14, y, w - 14, { size: narrow ? 13 : 13.5, maxH: bottom - y - bh - 24 }) + 4;
    }
    const by = Math.max(y + 2, bottom - bh - 20);
    if (bottom - by < 50) return;
    const head = v.tr('inBlood', { d: s.day });
    label(v, head, x, by + 8, { size: fit(v, head, 13, w * 0.5, 700), weight: 700 });
    const mem = v.tr(s.art === 'aktiv' && hasMemory(s.day) ? 'memYes' : 'memNo');
    // passt beides nicht in eine Zeile, steht der Hinweis darunter
    const below = measure(v, head, 13, 700) + measure(v, mem, 12.5) + 8 > w;
    label(v, mem, below ? x : x + w, by + (below ? 23 : 8), { size: fit(v, mem, 12.5, below ? w : w * 0.48), align: below ? 'left' : 'right', color: v.th.muted });
    const dy = below ? 33 : 18;
    blood(v, { x, y: by + dy, w, h: bottom - by - dy }, s.art, s.day);
  });
}
