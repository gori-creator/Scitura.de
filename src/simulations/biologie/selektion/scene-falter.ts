/** Ansichten „Räuber spielen“ und „Generationen“: Birkenspanner auf hellem und dunklem Stamm. */
import { drawImageFit, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, clipTo, curve, frame, label, legend, lineIcon, paragraph, slider, type PanelView } from '../../../sim-core/bio';
import { darkColor, drawBark, drawMoth, lightColor, type Photo } from './draw';
import { at, darkShare, GENS, HUNT_EAT, isDark, type Moth } from './model';

const mothPhoto = (v: PanelView, dark: boolean): Photo | null => v.image(dark ? 'mothDark' : 'mothLight');

/** Bild in einer runden Karte */
export function picture(v: PanelView, r: Rect, draw: () => void): void {
  const g = v.g;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  draw();
  g.restore();
}

export interface HuntState {
  moths: readonly Moth[];
  dark: boolean;
  gen: number;
  /** Anteil dunkler Falter am Anfang jeder Generation */
  history: readonly number[];
  /** gerade gefressener Falter: Nummer und Zeit seitdem */
  last: { i: number; t: number } | null;
}

export function drawHunt(v: PanelView, r: Rect, s: HuntState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const tw = narrow ? W : Math.round((W - gap) * 0.6);
  const th = narrow ? Math.round((H - gap) * 0.6) : H;
  const tree: Rect = { x: pad, y: pad, w: tw, h: th };
  const full = s.moths.filter((m) => m.eaten).length >= HUNT_EAT;
  const size = Math.min(tree.w / 5, tree.h / 6) * 0.47;
  picture(v, tree, () => {
    drawBark(v, tree, s.dark ? 1 : 0);
    s.moths.forEach((m, i) => {
      const x = tree.x + 10 + m.x * (tree.w - 20);
      const y = tree.y + 9 + m.y * (tree.h - 18);
      const fly = s.last && s.last.i === i ? Math.min(1, s.last.t / 0.45) : 1;
      if (!m.eaten) drawMoth(g, x, y, size, isDark(m), m.rot, 1, mothPhoto(v, isDark(m)));
      else if (fly < 1) drawMoth(g, x, y, size * (1 - 0.7 * fly), isDark(m), m.rot + fly, 1 - fly, mothPhoto(v, isDark(m)));
      if (!m.eaten && !full) v.hit(`m_${i}`, { x: x - size, y: y - size * 0.72, w: size * 2, h: size * 1.44 }, v.tr(isDark(m) ? 'mothD' : 'mothL'));
    });
    if (full) {
      const text = v.tr('full', { n: HUNT_EAT });
      const w = Math.min(tree.w - 24, 300);
      const b: Rect = { x: tree.x + (tree.w - w) / 2, y: tree.y + tree.h - 54, w, h: 40 };
      roundRect(g, b.x, b.y, b.w, b.h, 12);
      g.fillStyle = v.th.dark ? 'rgba(18,26,38,0.93)' : 'rgba(255,255,255,0.94)';
      g.fill();
      label(v, text, b.x + b.w / 2, b.y + b.h / 2, { size: narrow ? 13 : 14, weight: 700, align: 'center' });
      v.hit('next', b, text);
    }
  });
  const info: Rect = narrow ? { x: pad, y: pad + th + gap, w: W, h: H - th - gap } : { x: pad + tw + gap, y: pad, w: W - tw - gap, h: H };
  card(v, info, darkColor(v));
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, v.tr('genN', { n: s.gen + 1 }), darkColor(v));
    const left = (dark: boolean) => s.moths.filter((m) => !m.eaten && isDark(m) === dark).length;
    const eaten = s.moths.filter((m) => m.eaten).length;
    // die Kohlmeise jagt mit: neben der Anleitung, schmal neben der Zahl der Gefressenen
    const tit = v.image('tit');
    const bird = (bx: number, by: number, s: number) => tit && drawImageFit(g, tit, { x: bx, y: by, w: s, h: s });
    if (!narrow) {
      const s = tit ? 66 : 0;
      bird(x + w - s, y - 2, s);
      y += Math.max(s ? s - 8 : 0, paragraph(v, v.tr('huntHow', { n: HUNT_EAT }), x, y, w - (s ? s + 6 : 0), { size: 13.5, maxH: 80 })) + 8;
    }
    // Zählung
    const cw = (w - 8) / 2;
    [false, true].forEach((dark, i) => {
      const bx = x + i * (cw + 8);
      const bh = narrow ? 34 : 46;
      roundRect(g, bx, y, cw, bh, 10);
      g.fillStyle = withAlpha(dark ? darkColor(v) : lightColor(v), v.th.dark ? 0.22 : 0.13);
      g.fill();
      // auf mittlerem Grund sind beide Farben gut zu sehen
      roundRect(g, bx + 5, y + 5, 42, bh - 10, 7);
      g.fillStyle = '#8d8374';
      g.fill();
      drawMoth(g, bx + 26, y + bh / 2, narrow ? 15 : 18, dark, 0, 1, mothPhoto(v, dark));
      label(v, v.hide ? '?' : String(left(dark)), bx + cw - 12, y + bh / 2, { size: 19, weight: 750, align: 'right' });
    });
    y += narrow ? 42 : 58;
    if (narrow) bird(x + w - 40, y - 2, 40);
    label(v, `${v.tr('eaten')}: ${eaten} / ${HUNT_EAT}`, x, y + 6, { size: 13, weight: 650 });
    y += 20;
    // Verlauf über die Generationen
    const bottom = info.y + info.h - 12;
    if (bottom - y < 46) return;
    label(v, v.tr('histDark'), x, y + 6, { size: 12.5, color: v.th.muted });
    y += 18;
    const n = 8;
    const from = Math.max(0, s.history.length - n);
    const bw = w / n;
    const bh = Math.min(210, bottom - y - 14);
    for (let k = 0; k < n; k++) {
      const val = s.history[from + k];
      const bx = x + k * bw + 2;
      roundRect(g, bx, y, bw - 4, bh, 4);
      g.fillStyle = withAlpha(v.th.text, 0.06);
      g.fill();
      label(v, String(from + k + 1), bx + bw / 2 - 2, y + bh + 9, { size: 12, align: 'center', color: v.th.muted });
      if (val === undefined || v.hide) continue;
      const h = bh * val;
      roundRect(g, bx, y, bw - 4, bh, 4);
      g.save();
      g.clip();
      g.fillStyle = withAlpha(lightColor(v), 0.42);
      g.fillRect(bx, y, bw - 4, bh);
      g.fillStyle = darkColor(v);
      g.fillRect(bx, y + bh - h, bw - 4, h);
      g.restore();
      if (bh > 44) label(v, v.fmt.num(val * 100, 0), bx + bw / 2 - 2, y + bh - 10, { size: 12, weight: 700, align: 'center', color: h > 18 ? (v.th.dark ? '#0f1620' : '#ffffff') : v.th.text });
    }
  });
}

export interface CourseState {
  p: readonly number[];
  pos: number;
  wL: number;
  wD: number;
  change: number;
  set: (key: 'wh' | 'wd', x: number) => void;
  setPos: (x: number) => void;
}

/** zwölf Falter, davon der Anteil `share` dunkel */
export function mothGroup(v: PanelView, r: Rect, share: number, size: number, cols = 3, rows = 4): void {
  const rnd = seededRandom(21);
  const n = cols * rows;
  const order = Array.from({ length: n }, (_, i) => (i * 5 + 2) % n);
  const nd = Math.round(share * n);
  order.forEach((slot, i) => {
    const x = r.x + r.w * (((slot % cols) + 0.5 + (rnd() - 0.5) * 0.14) / cols);
    const y = r.y + r.h * ((Math.floor(slot / cols) + 0.5 + (rnd() - 0.5) * 0.2) / rows);
    drawMoth(v.g, x, y, size, i < nd, (rnd() - 0.5) * 1.1, 1, mothPhoto(v, i < nd));
  });
}

export function drawCourse(v: PanelView, r: Rect, s: CourseState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const lowH = narrow ? Math.round(H * 0.31) : 124;
  const w1 = narrow ? W : Math.round((W - gap) * 0.32);
  const h1 = narrow ? Math.round((H - lowH - 2 * gap) * 0.36) : H - lowH - gap;
  const tree: Rect = { x: pad, y: pad, w: w1, h: h1 };
  const pos = v.hide ? 0 : s.pos;
  const swapped = s.change > 0 && pos >= s.change;
  const [wl, wd] = swapped ? [s.wD, s.wL] : [s.wL, s.wD];
  const soot = wd > wl ? 1 : wd < wl ? 0 : 0.5;
  const share = darkShare(at(s.p, pos));
  picture(v, tree, () => {
    drawBark(v, tree, soot);
    mothGroup(v, { x: tree.x, y: tree.y + 22, w: tree.w, h: tree.h - 24 }, share, narrow ? Math.min(22, tree.h / 6.4) : tree.w / 7.6, narrow ? 6 : 3, narrow ? 2 : 4);
    roundRect(g, tree.x + 8, tree.y + 7, 124, 23, 11);
    g.fillStyle = v.th.dark ? 'rgba(18,26,38,0.9)' : 'rgba(255,255,255,0.92)';
    g.fill();
    label(v, v.tr('gen', { n: Math.floor(pos) }), tree.x + 70, tree.y + 19, { size: 13, weight: 700, align: 'center' });
  });
  const cr: Rect = narrow ? { x: pad, y: pad + h1 + gap, w: W, h: H - h1 - lowH - 2 * gap } : { x: pad + w1 + gap, y: pad, w: W - w1 - gap, h: h1 };
  const cD = darkColor(v);
  const cA = v.th.series[0]!;
  const a = chart(v, cr, { title: v.tr('courseTitle'), short: v.tr('courseShort'), accent: cD, x1: GENS, y1: 100, xTicks: [0, 10, 20, 30, 40], yTicks: [0, 25, 50, 75, 100], xLabel: v.tr('axGen'), yLabel: '%', extraTop: narrow ? 0 : 22 });
  if (s.change > 0) {
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.setLineDash([5, 4]);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(a.X(s.change), a.top - 4);
    g.lineTo(a.X(s.change), a.bottom);
    g.stroke();
    g.restore();
    label(v, v.tr('change'), a.X(s.change) + (s.change > 25 ? -5 : 5), a.bottom - 11, { size: 12, align: s.change > 25 ? 'right' : 'left', color: v.th.series[1], halo: true });
  }
  if (v.hide) label(v, '?', (a.left + a.right) / 2, (a.top + a.bottom) / 2, { size: 42, weight: 750, align: 'center', color: cD });
  else {
    const f = (x: number) => 100 * darkShare(at(s.p, x));
    const q = (x: number) => 100 * at(s.p, x);
    curve(v, a, GENS, f, withAlpha(cD, 0.25), { width: 1.6 });
    if (pos > 0) {
      curve(v, a, pos, q, cA, { width: 2.2, dash: [6, 4] });
      curve(v, a, pos, f, cD, { width: 3.2, fill: true });
    }
    g.fillStyle = cD;
    g.beginPath();
    g.arc(a.X(pos), a.Y(f(pos)), 6, 0, Math.PI * 2);
    g.fill();
  }
  const items = [
    { text: v.tr('lgDark'), icon: lineIcon(v, cD) },
    { text: v.tr('lgAllele'), icon: lineIcon(v, cA, [5, 3]) },
  ];
  if (!narrow) legend(v, items, cr.x + 42, a.top - 28, cr.w - 60);
  else if (!v.hide) label(v, v.tr('lgShort'), cr.x + cr.w - 12, a.top - 17, { size: 12, align: 'right', color: v.th.muted });
  v.grab('gen', { x: a.left - 8, y: a.top - 6, w: a.right - a.left + 16, h: a.bottom - a.top + 12 }, (x) => s.setPos(Math.max(0, Math.min(GENS, a.invX(x)))));
  // Regler und Ergebnis
  const low: Rect = { x: pad, y: r.h - pad - lowH, w: W, h: lowH };
  card(v, low);
  clipTo(v, low, () => {
    const sw = narrow ? (W - 3 * inner) / 2 : W * 0.4 - 2 * inner;
    const x = low.x + inner;
    const y = low.y + 12;
    const sl = (key: 'wh' | 'wd', val: number, color: string, b: Rect) => slider(v, b, { id: `sl_${key}`, text: v.tr(narrow ? `${key}S` : key), value: `${v.fmt.num(val * 100, 0)} %`, min: 10, max: 100, x: val * 100, color, set: (q) => s.set(key, q) });
    sl('wh', s.wL, lightColor(v), { x, y, w: sw, h: 40 });
    sl('wd', s.wD, cD, narrow ? { x: x + sw + inner, y, w: sw, h: 40 } : { x, y: y + 52, w: sw, h: 40 });
    const tx = narrow ? x : low.x + W * 0.4 + 6;
    const tw = narrow ? W - 2 * inner : W * 0.6 - inner - 6;
    let ty = narrow ? y + 50 : y + 2;
    const p0 = s.p[0]!;
    const key = p0 <= 0 ? 'cNone' : p0 >= 1 ? 'cAll' : wl === wd ? 'cSame' : `${wd > wl ? 'cDark' : 'cLight'}${swapped ? 'Now' : ''}`;
    if (!v.hide) {
      label(v, v.tr('nowDark', { n: v.fmt.num(100 * share, 0) }), tx, ty + 7, { size: 15, weight: 700, color: cD });
      ty += 22;
    }
    paragraph(v, v.tr(v.hide ? 'courseAsk' : key), tx, ty, tw, { size: 13.5, maxH: low.y + low.h - ty - 6 });
  });
}

/** Bild einer Aufgabe: Stamm mit hellen und dunklen Faltern */
export function drawTree(v: PanelView, r: Rect, dark: boolean): void {
  picture(v, r, () => {
    drawBark(v, r, dark ? 1 : 0);
    const cols = r.w > r.h * 1.3 ? 4 : 3;
    const rows = cols === 4 ? 2 : 4;
    mothGroup(v, r, 0.5, Math.min(r.w / cols, r.h / rows) * 0.4, cols, rows);
  });
}

