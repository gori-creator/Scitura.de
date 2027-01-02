/** Ansicht „Tastpunkte“: zwei stumpfe Spitzen auf der Haut, Lupe mit Tastfeldern, Schwellen im Vergleich. */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, loc, meter, paragraph, split, T, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { distance, felt2, SITES, THRESHOLD, type Site } from './model';
import { SITE } from './names';
import { hand, skin, smooth, type Pt } from './shapes';

const TAU = Math.PI * 2;

/** Die Körperstelle und der Maßstab (Pixel je Millimeter) an der Messstelle */
function bodyPart(v: PanelView, site: Site, r: Rect): { x: number; y: number; k: number } {
  const g = v.g;
  const c = skin(v);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const fill = (x0: number, x1: number) => {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, c.shade);
    gr.addColorStop(0.3, c.light);
    gr.addColorStop(0.65, c.base);
    gr.addColorStop(1, c.shade);
    return gr;
  };
  const shape = (p: Pt[], x0: number, x1: number) => {
    g.save();
    softShadow(g, v.th.dark, 16, 5);
    smooth(g, p, true);
    g.fillStyle = c.base;
    g.fill();
    g.restore();
    smooth(g, p, true);
    g.fillStyle = fill(x0, x1);
    g.fill();
    g.strokeStyle = c.line;
    g.lineWidth = 1.6;
    g.stroke();
  };
  if (site === 'finger') {
    // Kuppe von unten: 20 mm breit
    const k = Math.min(r.w / 30, r.h / 38);
    const P = (x: number, y: number): Pt => [cx + x * k, cy + y * k];
    shape([P(-10, -8), P(-9, -15), P(-5, -19), P(0, -20), P(5, -19), P(9, -15), P(10, -8), P(10.5, 6), P(10.5, 20), P(-10.5, 20), P(-10.5, 6)], cx - 11 * k, cx + 11 * k);
    g.strokeStyle = withAlpha(c.line, 0.5);
    g.lineWidth = 1.2;
    for (let i = 1; i <= 7; i++) {
      g.beginPath();
      g.ellipse(cx, cy - 7 * k, i * 1.15 * k, i * 1.35 * k, 0, 0, TAU);
      g.stroke();
    }
    g.lineWidth = 2;
    smooth(g, [P(-9.5, 9), P(0, 10.5), P(9.5, 9)]);
    g.stroke();
    return { x: cx, y: cy - 7 * k, k };
  }
  if (site === 'hand') {
    const k = Math.min(r.w / 130, r.h / 250);
    hand(v, cx, cy - 122 * k, 100 * k, false, true);
    return { x: cx, y: cy - 122 * k + 125 * k, k };
  }
  if (site === 'arm') {
    // liegender Unterarm mit Hand als eine Form, Finger nach rechts
    const k = Math.min(r.w / 360, r.h / 120);
    const x0 = cx - 170 * k;
    g.save();
    g.translate(x0 + 140 * k, cy);
    g.rotate(-Math.PI / 2);
    hand(v, 0, 0, 82 * k, true, false, 140 * k);
    g.restore();
    return { x: x0 + 75 * k, y: cy, k };
  }
  // Rücken von hinten, Schultern etwa 380 mm
  const k = Math.min(r.w / 420, r.h / 420);
  const P = (x: number, y: number): Pt => [cx + x * k, cy + y * k];
  shape([P(-38, -205), P(38, -205), P(46, -150), P(150, -128), P(192, -80), P(176, 10), P(150, -40), P(132, 40), P(112, 130), P(130, 205), P(-130, 205), P(-112, 130), P(-132, 40), P(-150, -40), P(-176, 10), P(-192, -80), P(-150, -128), P(-46, -150)], cx - 190 * k, cx + 190 * k);
  g.strokeStyle = withAlpha(c.line, 0.55);
  g.lineCap = 'round';
  g.lineWidth = 2.5;
  smooth(g, [P(0, -150), P(-3, -40), P(0, 70), P(0, 190)]);
  g.stroke();
  g.lineWidth = 2;
  for (const s of [-1, 1]) {
    smooth(g, [P(s * 30, -105), P(s * 96, -85), P(s * 92, -20), P(s * 55, 5)]);
    g.stroke();
  }
  return { x: cx, y: cy + 60 * k, k };
}

/** Stechzirkel mit zwei abgerundeten Spitzen */
function calipers(v: PanelView, x: number, y: number, half: number, len: number): void {
  const g = v.g;
  const steel = v.th.dark ? '#c4ccd8' : '#6a7486';
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = steel;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x - half, y - 5);
  g.lineTo(x, y - len);
  g.lineTo(x + half, y - 5);
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', 0.7);
  g.lineWidth = 1.2;
  g.stroke();
  g.fillStyle = steel;
  g.beginPath();
  g.arc(x, y - len, 7, 0, TAU);
  g.fill();
  for (const s of [-1, 1]) {
    g.fillStyle = v.th.series[3]!;
    g.beginPath();
    g.arc(x + s * half, y - 2, 3.5, 0, TAU);
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.2;
    g.stroke();
  }
  g.restore();
}

/** Lupe: Tastfelder, dichter bei kleiner Schwelle; `mm` Breite des Ausschnitts */
function magnifier(v: PanelView, b: Rect, site: Site, d: number, mm: number): void {
  const g = v.g;
  const c = skin(v);
  const k = b.w / mm;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const T2 = THRESHOLD[site];
  g.fillStyle = c.light;
  g.fillRect(b.x, b.y, b.w, b.h);
  const two = felt2(site, d) === 2;
  const centres = [cx - (d / 2) * k, cx + (d / 2) * k];
  // Bereiche, die sich im Modell zu einer Meldung vereinen, wenn sie sich überlappen
  if (!v.hide) {
    g.fillStyle = withAlpha(v.th.series[2]!, 0.28);
    g.beginPath();
    for (const x of two ? [centres[0]!] : centres) {
      g.moveTo(x + (T2 / 2) * k, cy);
      g.arc(x, cy, (T2 / 2) * k, 0, TAU);
    }
    g.fill();
    if (two) {
      g.fillStyle = withAlpha(v.th.series[4]!, 0.28);
      g.beginPath();
      g.arc(centres[1]!, cy, (T2 / 2) * k, 0, TAU);
      g.fill();
    }
  }
  const step = Math.max(T2 / 3, mm / 24) * k;
  const rows = Math.ceil(b.h / step / 2) + 1;
  for (let j = -rows; j <= rows; j++)
    for (let i = -rows; i <= rows; i++) {
      const x = cx + (i + (j & 1) * 0.5) * step;
      const y = cy + j * step * 0.87;
      if (Math.hypot(x - cx, y - cy) > b.w / 2) continue;
      const hit = !v.hide && centres.some((q) => Math.hypot(x - q, y - cy) <= (T2 / 2) * k);
      const rad = Math.max(1.6, Math.min(6, step * 0.2));
      g.fillStyle = hit ? '#a2456b' : withAlpha('#8a5a7a', 0.45);
      g.beginPath();
      g.ellipse(x, y, rad * 0.75, rad * 1.15, 0, 0, TAU);
      g.fill();
    }
  for (const x of centres) {
    g.fillStyle = v.th.series[3]!;
    g.beginPath();
    g.arc(x, cy, 5, 0, TAU);
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.5;
    g.stroke();
  }
}

export function drawTast(v: PanelView, r: Rect, site: Site, dRaw: number): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.52, 0.5);
  const acc = v.th.series[4]!;
  const d = distance(site, dRaw);
  card(v, p, acc);
  const y = cardTitle(v, p, `${T(v, 'Tastpunkte', 'Touch points')}: ${loc(v, SITE[site])}`, acc, loc(v, SITE[site]));
  const lens = Math.min(p.w * 0.25, (p.h - (y - p.y)) * 0.24, 80);
  const area: Rect = { x: p.x + 10, y: y + 6, w: p.w - 20 - (f.narrow ? lens * 2 + 8 : 0), h: p.y + p.h - y - 14 - (f.narrow ? 0 : lens * 2 + 22) };
  const pos = bodyPart(v, site, area);
  calipers(v, pos.x, pos.y, Math.max(0.5, (d / 2) * pos.k), Math.min(62, area.h * 0.3));
  const mm = Math.max(THRESHOLD[site] * 2.4, d * 1.5);
  const lx = p.x + p.w - lens - 14;
  const ly = p.y + p.h - lens - 24;
  zoomCircle(v, lx, ly, lens, (b) => magnifier(v, b, site, d, mm), { x: pos.x, y: pos.y });
  // Maßstab der Lupe
  const unit = [1, 2, 5, 10, 20, 50].reverse().find((u) => (u / mm) * 2 * lens < lens) ?? 1;
  const len = (unit / mm) * 2 * lens;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(lx - len / 2, ly + lens + 7);
  g.lineTo(lx + len / 2, ly + lens + 7);
  g.stroke();
  label(v, `${v.fmt.num(unit)} mm`, lx, ly + lens + 17, { size: 11.5, align: 'center', color: v.th.muted });

  card(v, q);
  const x = q.x + 12;
  const w = q.w - 24;
  let cy = q.y + 10;
  const cols = 2;
  SITES.forEach((s, i) => {
    const bw = (w - 7) / cols;
    const rr: Rect = { x: x + (i % cols) * (bw + 7), y: cy + Math.floor(i / cols) * 37, w: bw, h: 31 };
    chip(v, rr, loc(v, SITE[s]), s === site, acc);
    v.hit(`ort-${s}`, rr, loc(v, SITE[s]));
  });
  cy += 80;
  label(v, `${T(v, 'Abstand der Spitzen', 'Distance of the tips')}: ${v.fmt.num(d)} mm`, x, cy + 4, { size: fit(v, `${T(v, 'Abstand der Spitzen', 'Distance of the tips')}: ${v.fmt.num(d)} mm`, 14, w, 650), weight: 650 });
  cy += 20;
  const box: Rect = { x, y: cy, w, h: 38 };
  roundRect(g, box.x, box.y, box.w, box.h, 9);
  g.fillStyle = withAlpha(acc, 0.14);
  g.fill();
  const msg = v.hide ? T(v, 'Gefühlt: ?', 'Felt: ?') : felt2(site, d) === 2 ? T(v, 'Gefühlt: zwei Spitzen', 'Felt: two tips') : T(v, 'Gefühlt: eine Spitze', 'Felt: one tip');
  label(v, msg, box.x + box.w / 2, box.y + box.h / 2 + 1, { size: fit(v, msg, 17, w - 16, 700), weight: 700, align: 'center' });
  cy += 48;
  const restH = q.y + q.h - cy - 6;
  const barH = 32;
  label(v, T(v, 'Kleinster Abstand für „zwei“ (Richtwerte)', 'Smallest distance for “two” (guide values)'), x, cy + 6, { size: fit(v, T(v, 'Kleinster Abstand für „zwei“ (Richtwerte)', 'Smallest distance for “two” (guide values)'), 12.5, w), color: v.th.muted });
  cy += 18;
  const showNote = restH - 18 - 4 * barH > 30;
  const rowH = Math.min(barH, (restH - 18 - (showNote ? 30 : 0)) / 4);
  SITES.forEach((s, i) => meter(v, x, cy + i * rowH, w, loc(v, SITE[s]), `${v.fmt.num(THRESHOLD[s])} mm`, v.hide ? null : THRESHOLD[s] / 45, s === site ? acc : v.th.series[0]!));
  if (showNote) paragraph(v, T(v, 'Wo viele Tastkörperchen dicht liegen, ist die Schwelle klein.', 'Where many touch receptors lie close together, the threshold is small.'), x, cy + 4 * rowH + 4, w, { size: 12.5, maxH: q.y + q.h - cy - 4 * rowH - 8 });
}
