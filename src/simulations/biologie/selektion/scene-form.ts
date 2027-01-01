/** Ansichten „Formen der Selektion“ (Schnabelhöhe) und „Zufall“ (Gendrift auf sechs Inseln). */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chip, clipTo, curve, frame, label, legend, lineIcon, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { darkColor, drawFinch, lightColor } from './draw';
import { at, distribution, fitness, FORM_GENS, FORMS, GENS, stats, Z0, Z1, ZN, type Form } from './model';

const dens = (d: readonly number[]) => (z: number) => at(d, ((z - Z0) / (Z1 - Z0)) * ZN);

/** Kurven vorher (grau) und nachher (farbig) */
function curves(v: PanelView, r: Rect, s: { f: Form; st: number; gen: number }, o: { title: string; short: string; fit: boolean; legend: boolean }): void {
  const c = v.th.series[2]!;
  const before = distribution(s.f, s.st, 0);
  const after = distribution(s.f, s.st, s.gen);
  const a = chart(v, r, { title: o.title, short: o.short, accent: c, x0: 6, x1: 14, y1: 0.66, xTicks: [6, 8, 10, 12, 14], yTicks: [], xLabel: v.tr('axBeak'), yLabel: v.tr('axShare'), extraTop: o.legend ? 22 : 0 });
  curve(v, a, 14, dens(before), withAlpha(v.th.text, 0.45), { x0: 6, width: 2, dash: [5, 4] });
  if (!v.hide || !o.fit) curve(v, a, 14, dens(after), c, { x0: 6, width: 3.2, fill: true });
  else label(v, '?', a.X(12.4), a.Y(0.4), { size: 40, weight: 750, align: 'center', color: c });
  if (o.fit) {
    const top = Math.max(...[6, 8, 10, 12, 14].map((z) => fitness(s.f, s.st, z)));
    curve(v, a, 14, (z) => (0.6 * fitness(s.f, s.st, z)) / top, v.th.series[3]!, { x0: 6, width: 2 });
  }
  if (o.legend)
    legend(
      v,
      [
        { text: v.tr('lgBefore'), icon: lineIcon(v, withAlpha(v.th.text, 0.45), [5, 4]) },
        { text: v.tr('lgAfter'), icon: lineIcon(v, c) },
        { text: v.tr('lgFit'), icon: lineIcon(v, v.th.series[3]!) },
      ],
      r.x + 14,
      a.top - 50,
      r.w - 20,
    );
}

export interface FormState {
  f: Form;
  st: number;
  gen: number;
}

export function drawForms(v: PanelView, r: Rect, s: FormState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const c = v.th.series[2]!;
  const w1 = narrow ? W : Math.round((W - gap) * 0.6);
  const h1 = narrow ? Math.round((H - 2 * gap) * 0.4) : Math.round((H - gap) * 0.6);
  curves(v, { x: pad, y: pad, w: w1, h: h1 }, s, { title: v.tr('formTitle'), short: v.tr('formShort'), fit: true, legend: true });
  const info: Rect = narrow ? { x: pad, y: pad + h1 + gap, w: W, h: Math.round((H - 2 * gap) * 0.33) } : { x: pad + w1 + gap, y: pad, w: W - w1 - gap, h: h1 };
  card(v, info, c);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, v.tr(`f_${s.f}`), c, v.tr(`fs_${s.f}`));
    if (narrow) {
      const cw = (w - 12) / 3;
      FORMS.forEach((f, i) => {
        const b: Rect = { x: x + i * (cw + 6), y, w: cw, h: 28 };
        chip(v, b, v.tr(`fs_${f}`), f === s.f, c, 12);
        v.hit(`f_${f}`, b, v.tr(`f_${f}`));
      });
      y += 36;
    } else {
      FORMS.forEach((f, i) => {
        const b: Rect = { x, y: y + i * 32, w, h: 27 };
        chip(v, b, v.tr(`fs_${f}`), f === s.f, c, 13);
        v.hit(`f_${f}`, b, v.tr(`f_${f}`));
      });
      y += 102;
    }
    paragraph(v, v.tr(v.hide ? 'formAsk' : `ft_${s.f}`), x, y, w, { size: 13.5, maxH: info.y + info.h - y - 6 });
  });
  const y3 = narrow ? info.y + info.h + gap : pad + h1 + gap;
  const row: Rect = { x: pad, y: y3, w: W, h: r.h - pad - y3 };
  card(v, row, c);
  const st = stats(distribution(s.f, s.st, v.hide ? 0 : s.gen));
  clipTo(v, row, () => {
    const title = `${v.tr('gen', { n: v.hide ? 0 : Math.floor(s.gen) })}: ${v.tr('beakMean', { n: v.fmt.num(st.mean, 1) })}`;
    const yt = cardTitle(v, row, title, c, v.tr('gen', { n: v.hide ? 0 : Math.floor(s.gen) }));
    // Foto eines Grundfinken rechts neben der Überschrift, wenn dort Platz ist
    const finch = v.image('finch');
    if (finch && !narrow && row.w >= 520) drawImageFit(v.g, finch, { x: row.x + row.w - 100, y: row.y + 4, w: 88, h: 66 });
    const cw = row.w / 3;
    ([['small', 0.05], ['mid', 0.45], ['big', 0.95]] as const).forEach(([k, beak], i) => {
      const share = st[k];
      const cx = row.x + cw * (i + 0.5);
      const room = row.y + row.h - yt - 24;
      // Größe des Bildes nach dem Anteil (Fläche)
      const rad = Math.min(room / 2, cw * 0.36) * Math.sqrt(Math.max(0.08, Math.min(1, share / 0.62)));
      drawFinch(v.g, cx - rad * 0.05, row.y + row.h - 24 - rad, rad, beak);
      label(v, `${v.tr(`b_${k}`)}: ${v.fmt.num(share * 100, 0)} %`, cx, row.y + row.h - 13, { size: narrow ? 12 : 13, weight: 650, align: 'center' });
    });
  });
}

/** Bild einer Aufgabe: Verteilung vorher und nachher */
export function drawFormFigure(v: PanelView, r: Rect, f: Form): void {
  curves({ ...v, hide: false }, r, { f, st: 2, gen: f === 'richt' ? 8 : 5 }, { title: v.tr('figForm'), short: v.tr('figForm'), fit: false, legend: false });
}

/* ---------- Gendrift ---------- */

export interface DriftState {
  lines: readonly (readonly number[])[];
  pos: number;
  N: number;
  setPos: (x: number) => void;
}

const islandColor = (v: PanelView, i: number): string => v.th.series[[0, 1, 2, 3, 4, 5][i]!]!;

function island(v: PanelView, r: Rect, i: number, p: number): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.45;
  const rx = r.w * 0.45;
  const ry = Math.min(r.h * 0.34, rx * 0.72);
  g.save();
  // Strand und Wiese
  for (const [k, c] of [
    [1, v.th.dark ? '#a08b5f' : '#ecd9a8'],
    [0.86, v.th.dark ? '#4c6b45' : '#a9cf8f'],
  ] as const) {
    g.fillStyle = c;
    g.beginPath();
    for (let q = 0; q <= 40; q++) {
      const a = (q / 40) * Math.PI * 2;
      const w = 1 + 0.05 * Math.sin(3 * a + i * 2) + 0.03 * Math.sin(5 * a + i);
      g.lineTo(cx + Math.cos(a) * rx * k * w, cy + Math.sin(a) * ry * k * w);
    }
    g.fill();
  }
  // zehn Käfer: Farbe nach dem Anteil des Allels
  const n = Math.round(p * 10);
  const size = Math.min(rx * 0.17, ry * 0.24);
  for (let k = 0; k < 10; k++) {
    const slot = (k * 7 + i * 3) % 10;
    const x = cx + rx * 0.62 * ((slot % 5) / 2 - 1) * (slot < 5 ? 0.86 : 1);
    const y = cy + ry * (slot < 5 ? -0.3 : 0.32) + (slot % 2) * ry * 0.1;
    beetle(g, x, y, size, k < n ? darkColor(v) : lightColor(v), (slot * 1.3) % 1.2 - 0.6);
  }
  g.restore();
  const lost = p <= 0 || p >= 1;
  label(v, `${v.fmt.num(p * 100, 0)} %`, cx, r.y + r.h - 9, { size: 13, weight: lost ? 800 : 650, align: 'center', color: islandColor(v, i) });
}

/** kleiner Käfer von oben */
function beetle(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, rot: number): void {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(r, r);
  g.strokeStyle = '#2a221c';
  g.lineWidth = 0.14;
  for (const s of [-1, 1])
    for (const q of [-0.35, 0.05, 0.45]) {
      g.beginPath();
      g.moveTo(s * 0.4, q);
      g.lineTo(s * 0.92, q + 0.12);
      g.stroke();
    }
  g.fillStyle = '#2a221c';
  g.beginPath();
  g.arc(0, -0.72, 0.3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = color;
  g.strokeStyle = mixColor(color, '#000000', 0.45);
  g.lineWidth = 0.12;
  g.beginPath();
  g.ellipse(0, 0.1, 0.6, 0.8, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(0, -0.6);
  g.lineTo(0, 0.88);
  g.stroke();
  g.restore();
}

export function drawDrift(v: PanelView, r: Rect, s: DriftState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const accent = v.th.series[5]!;
  const w1 = narrow ? W : Math.round((W - gap) * 0.56);
  const h1 = narrow ? Math.round((H - 2 * gap) * 0.37) : Math.round((H - gap) * 0.75);
  const a = chart(v, { x: pad, y: pad, w: w1, h: h1 }, { title: v.tr('driftTitle'), short: v.tr('driftShort'), accent, x1: GENS, y1: 100, xTicks: [0, 10, 20, 30, 40], yTicks: [0, 25, 50, 75, 100], xLabel: v.tr('axGen'), yLabel: '%' });
  s.lines.forEach((l, i) => {
    curve(v, a, GENS, (x) => 100 * at(l, x), withAlpha(islandColor(v, i), 0.16), { width: 1.4 });
    if (s.pos > 0) curve(v, a, s.pos, (x) => 100 * at(l, x), islandColor(v, i), { width: 2.6 });
    v.g.fillStyle = islandColor(v, i);
    v.g.beginPath();
    v.g.arc(a.X(s.pos), a.Y(100 * at(l, s.pos)), 4.5, 0, Math.PI * 2);
    v.g.fill();
  });
  v.grab('gen', { x: a.left - 8, y: a.top - 6, w: a.right - a.left + 16, h: a.bottom - a.top + 12 }, (x) => s.setPos(Math.max(0, Math.min(GENS, a.invX(x)))));
  // sechs Inseln
  const sea: Rect = narrow ? { x: pad, y: pad + h1 + gap, w: W, h: Math.round((H - 2 * gap) * 0.36) } : { x: pad + w1 + gap, y: pad, w: W - w1 - gap, h: h1 };
  card(v, sea);
  v.g.save();
  roundRect(v.g, sea.x + 1, sea.y + 1, sea.w - 2, sea.h - 2, 11);
  v.g.clip();
  v.g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.28 : 0.17);
  v.g.fillRect(sea.x, sea.y, sea.w, sea.h);
  label(v, v.tr('gen', { n: Math.floor(s.pos) }), sea.x + 12, sea.y + 15, { size: 13, weight: 700 });
  const cols = narrow ? 3 : 2;
  const rows = 6 / cols;
  s.lines.forEach((l, i) => {
    const cw = sea.w / cols;
    const ch = (sea.h - 24) / rows;
    island(v, { x: sea.x + (i % cols) * cw + 4, y: sea.y + 24 + Math.floor(i / cols) * ch, w: cw - 8, h: ch }, i, at(l, s.pos));
  });
  v.g.restore();
  const y3 = narrow ? sea.y + sea.h + gap : pad + h1 + gap;
  const low: Rect = { x: pad, y: y3, w: W, h: r.h - pad - y3 };
  card(v, low, accent);
  clipTo(v, low, () => {
    const x = low.x + inner;
    const w = low.w - 2 * inner;
    let y = cardTitle(v, low, v.tr('perIsland'), accent);
    const cw = narrow ? (w - 12) / 3 : 84;
    [10, 50, 500].forEach((n, i) => {
      const b: Rect = { x: x + i * (cw + 6), y, w: cw, h: 28 };
      chip(v, b, v.tr('nAnimals', { n }), n === s.N, accent, 12.5);
      v.hit(`n_${n}`, b, v.tr('nAnimals', { n }));
    });
    const lost = s.lines.filter((l) => at(l, s.pos) <= 0 || at(l, s.pos) >= 1).length;
    const tx = narrow ? x : x + 3 * (cw + 6) + 14;
    if (narrow) y += 36;
    else y = low.y + 16;
    const tw = narrow ? w : low.x + low.w - inner - tx;
    if (!v.hide) {
      label(v, v.tr('lost', { n: lost }), tx, y + 6, { size: 14.5, weight: 700, color: accent });
      y += 20;
    }
    paragraph(v, v.tr(v.hide ? 'driftAsk' : s.N <= 10 ? 'dr_10' : s.N <= 50 ? 'dr_50' : 'dr_500'), tx, y, tw, { size: 13.5, maxH: low.y + low.h - y - 6 });
  });
}
