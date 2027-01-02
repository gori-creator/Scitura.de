/** Ansicht „Ausbreitung“: eine angesteckte Person und ihre Kontakte, Neuangesteckte je Runde (Mittelwerte, Modell). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, fit, label, paragraph, veil, frame, type PanelView } from '../../../sim-core/bio';
import { effective, rounds, threshold } from './model';
import { big } from './scene-kurve';
import { ball, inside, palette, rod, thumbPhoto, TAU } from './draw';

/** Mittelwert mit höchstens zwei Nachkommastellen */
const mean = (v: PanelView, x: number): string => (x >= 100 ? big(v, x) : v.fmt.num(Math.round(x * 100) / 100, Number.isInteger(Math.round(x * 100) / 100) ? 0 : Number.isInteger(Math.round(x * 100) / 10) ? 1 : 2));

function contacts(v: PanelView, r: Rect, r0: number, immune: number, setImmune: (p: number) => void): void {
  const g = v.g;
  const p = palette(v);
  card(v, r, v.th.series[1]);
  let top = cardTitle(v, r, T(v, 'Eine Person und ihre Kontakte', 'One person and their contacts'), v.th.series[1], T(v, 'Kontakte', 'Contacts'));
  // verdeckt: kein Punkt verrät, wie viele sich anstecken
  const R = v.hide ? 0 : effective(r0, immune);
  const sliderH = r.w < 360 ? 66 : 78;
  // Legende
  const items = [
    [p.bad, T(v, 'steckt sich an', 'gets infected')],
    [p.good, T(v, 'immun', 'immune')],
  ] as const;
  (v.hide ? [] : items).forEach(([col, text], i) => {
    const lx = r.x + 20 + i * Math.min(130, r.w / 2 - 10);
    ball(v, lx, top + 6, 6, col);
    label(v, text, lx + 11, top + 6, { size: 12, color: v.th.muted });
  });
  top += 18;
  const h = r.y + r.h - top - sliderH;
  const rad = Math.min(h / 2 - 22, r.w / 2 - 30);
  const cx = r.x + r.w / 2;
  const cy = top + h / 2;
  const dot = Math.max(5, Math.min(13, (rad * Math.PI) / Math.max(8, r0) * 0.62));
  for (let i = 0; i < r0; i++) {
    const a = (i / r0) * TAU - TAU / 4;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    // Anteil dieses Punktes, der sich ansteckt; der Rest ist geschützt
    const part = Math.max(0, Math.min(1, R - i));
    if (part > 0) {
      g.strokeStyle = withAlpha(p.bad, 0.55);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(x, y);
      g.stroke();
    }
    ball(v, x, y, dot, v.hide ? v.th.muted : part >= 1 ? p.bad : p.good);
    if (part > 0 && part < 1) {
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, dot, -TAU / 4, -TAU / 4 + TAU * part);
      g.closePath();
      g.fillStyle = p.bad;
      g.fill();
    }
    if (part === 0 && !v.hide) {
      g.strokeStyle = p.good;
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, y, dot + 3.5, 0, TAU);
      g.stroke();
    }
  }
  if (!v.still)
    for (let i = 0; i < r0; i++) {
      if (R - i < 1) continue;
      const a = (i / r0) * TAU - TAU / 4;
      const u = (v.time * 0.5) % 1;
      ball(v, cx + Math.cos(a) * rad * u, cy + Math.sin(a) * rad * u, 3, p.bad);
    }
  ball(v, cx, cy, dot * 1.6, p.bad);
  if (rad > dot * 2.6 + 22) label(v, T(v, 'angesteckt', 'infected'), cx, cy + dot * 1.6 + 11, { size: 11.5, align: 'center', color: v.th.muted, halo: true });
  const line = v.hide
    ? `R₀ = ${r0} · ${T(v, 'immun', 'immune')} ${immune} %`
    : T(v, `${r0} ${r0 === 1 ? 'Kontakt' : 'Kontakte'}, ${immune} % immun: im Mittel ${mean(v, R)} Neue`, `${r0} ${r0 === 1 ? 'contact' : 'contacts'}, ${immune} % immune: ${mean(v, R)} new on average`);
  label(v, line, cx, r.y + r.h - sliderH + 8, { size: fit(v, line, 13, r.w - 20, 650), weight: 650, align: 'center' });
  // Schieber: Anteil der Immunen mit Schwelle
  const x0 = r.x + 22;
  const w = r.w - 44;
  const sy = r.y + r.h - 40;
  roundRect(g, x0, sy - 5, w, 10, 5);
  g.fillStyle = withAlpha(v.th.text, 0.1);
  g.fill();
  roundRect(g, x0, sy - 5, Math.max(6, (w * immune) / 100), 10, 5);
  g.fillStyle = p.good;
  g.fill();
  if (!v.hide && r0 > 1) {
    const tx = x0 + w * threshold(r0);
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(tx, sy - 12);
    g.lineTo(tx, sy + 12);
    g.stroke();
    const s = T(v, `Schwelle ${v.fmt.num(threshold(r0) * 100, 1)} %`, `threshold ${v.fmt.num(threshold(r0) * 100, 1)} %`);
    label(v, s, Math.min(r.x + r.w - 10, Math.max(r.x + 10, tx)), sy + 22, { size: 11.5, align: tx < r.x + 70 ? 'left' : tx > r.x + r.w - 70 ? 'right' : 'center', weight: 650 });
  } else label(v, T(v, 'Anteil der Immunen (ziehen)', 'Share immune (drag)'), cx, sy + 22, { size: 11.5, align: 'center', color: v.th.muted });
  ball(v, x0 + (w * immune) / 100, sy, 10, p.good);
  v.grab('immun', { x: x0 - 12, y: sy - 18, w: w + 24, h: 36 }, (px) => setImmune(Math.round(Math.min(1, Math.max(0, (px - x0) / w)) * 100)));
}

function bars(v: PanelView, r: Rect, r0: number, immune: number, n: number): void {
  const g = v.g;
  const c = v.th.series[4]!;
  card(v, r, c);
  const top = cardTitle(v, r, T(v, 'Neu angesteckt je Runde (Mittelwert)', 'New infections per round (mean)'), c, T(v, 'Je Runde neu', 'New per round'));
  const values = rounds(r0, immune, n);
  const R = effective(r0, immune);
  const max = Math.max(...values, 1);
  const footH = 44;
  const rowH = Math.min(30, (r.y + r.h - top - footH) / values.length);
  const left = r.x + 74;
  const room = r.w - 74 - 86;
  if (v.hide) veil(v, { x: r.x + 12, y: top, w: r.w - 24, h: r.h - (top - r.y) - footH }, T(v, 'Wie viele werden es?', 'How many will there be?'));
  else {
    values.forEach((val, i) => {
      const y = top + i * rowH;
      label(v, `${T(v, 'Runde', 'Round')} ${i}`, r.x + 12, y + rowH / 2, { size: 12, color: v.th.muted });
      const w = Math.max(2, (val / max) * room);
      roundRect(g, left, y + 3, w, rowH - 7, Math.min(5, w / 2));
      g.fillStyle = withAlpha(palette(v).bad, 0.55 + 0.4 * (i / Math.max(1, n)));
      g.fill();
      label(v, mean(v, val), left + w + 6, y + rowH / 2, { size: 12.5, weight: 700 });
    });
  }
  const text = v.hide
    ? T(v, 'Wird jede Runde größer oder kleiner? Überlege mit R = R₀ · (1 − Anteil immun).', 'Does each round get bigger or smaller? Think with R = R₀ · (1 − share immune).')
    : `R = ${r0} · ${v.fmt.num(1 - immune / 100, 2)} = ${mean(v, R)}: ${R > 1.0001 ? T(v, 'Die Welle wächst.', 'The wave grows.') : R < 0.9999 ? T(v, 'Die Welle läuft aus.', 'The wave dies out.') : T(v, 'Jede Runde bleibt gleich groß.', 'Each round stays the same size.')}`;
  paragraph(v, text, r.x + 12, r.y + r.h - footH + 4, r.w - 24, { size: 13, weight: 650, maxH: footH - 8 });
}

const WAYS: readonly [string, string, string, string, string][] = [
  ['mask', 'Luft', 'Air', 'Tröpfchen', 'droplets'],
  ['soap', 'Hände', 'Hands', 'Waschen hilft', 'washing helps'],
  ['tick', 'Zecke', 'Tick', 'Borrelien, FSME', 'Borrelia, TBE'],
  ['mosq', 'Stechmücke', 'Mosquito', 'Dengue-Virus', 'dengue virus'],
];

function ways(v: PanelView, r: Rect): void {
  card(v, r);
  label(v, T(v, 'Wege, auf denen Erreger übertragen werden', 'Ways in which pathogens are passed on'), r.x + 12, r.y + 15, { size: fit(v, T(v, 'Wege, auf denen Erreger übertragen werden', 'Ways in which pathogens are passed on'), 13.5, r.w - 24, 650), weight: 650 });
  const cols = 4;
  // kurze Zweitzeilen auf schmalen Bildschirmen
  const short = [
    ['Tröpfchen', 'droplets'],
    ['Kontakt', 'contact'],
    ['FSME', 'TBE'],
    ['Dengue', 'dengue'],
  ] as const;
  const w = (r.w - 16 - (cols - 1) * 8) / cols;
  const h = r.h - 66;
  WAYS.forEach(([key, de, en, subDe, subEn], i) => {
    const x = r.x + 8 + i * (w + 8);
    thumbPhoto(v, key, { x, y: r.y + 28, w, h }, '', (q) => {
      const cx = q.x + q.w / 2;
      const cy = q.y + q.h / 2;
      if (key === 'tick' || key === 'mosq') ball(v, cx, cy, Math.min(q.w, q.h) * 0.2, '#7a5238');
      else if (key === 'mask') rod(v, cx, cy, q.w * 0.6, q.h * 0.35, 0, '#8fc6e8');
      else rod(v, cx, cy, q.h * 0.7, q.w * 0.22, TAU / 4, '#d7dce4');
    }, 'contain');
    const name = T(v, de, en);
    const sub = w < 100 ? T(v, short[i]![0], short[i]![1]) : T(v, subDe, subEn);
    label(v, name, x + w / 2, r.y + 28 + h + 11, { size: fit(v, name, 12.5, w, 650), weight: 650, align: 'center' });
    label(v, sub, x + w / 2, r.y + 28 + h + 26, { size: fit(v, sub, 11.5, w + 6), align: 'center', color: v.th.muted });
  });
}

export function drawSpread(v: PanelView, r: Rect, r0: number, immune: number, n: number, setImmune: (p: number) => void): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  let a: Rect;
  let b: Rect;
  let c: Rect;
  if (f.narrow) {
    const ch = Math.max(122, Math.round(H * 0.19));
    const ah = Math.round((H - ch) * 0.57);
    a = { x, y, w: W, h: ah };
    b = { x, y: y + ah + f.gap, w: W, h: H - ah - ch - 2 * f.gap };
    c = { x, y: y + H - ch, w: W, h: ch };
  } else {
    const ch = 132;
    const aw = Math.round((W - f.gap) * 0.5);
    a = { x, y, w: aw, h: H - ch - f.gap };
    b = { x: x + aw + f.gap, y, w: W - aw - f.gap, h: H - ch - f.gap };
    c = { x, y: y + H - ch, w: W, h: ch };
  }
  inside(v, a, () => contacts(v, a, r0, immune, setImmune));
  inside(v, b, () => bars(v, b, r0, immune, n));
  inside(v, c, () => ways(v, c));
}
