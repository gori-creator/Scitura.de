/**
 * Ansicht „Versuch“: Zersetzung von Wasserstoffperoxid im Erlenmeyerkolben,
 * Sauerstoff im Kolbenprober. Links das Labor mit Katalysator im Kolben,
 * Gasbläschen, Glimmspan, Waage für den Braunstein und Teilchen-Zoom; rechts
 * die V-t-Kurve mit Vergleich und zweiter Portion, Kennzahlen und Gleichungen.
 */
import { drawSplintPhoto } from './splint-photo';
import { drawSyringePhoto } from './syringe-photo';
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawDigitalBalance, drawErlenmeyer, drawSphere, mixColor } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, equationText, label, loc, measure, paragraph, polyline, ticks, type View } from './common';
import { CATALYST, H2O2_EQUATION, hash, oxygenAt, oxygenFinal, oxygenRate, peroxideHalfLife, type PeroxideSetup } from './model';

export interface ExpView {
  a: PeroxideSetup;
  /** Vergleichsansatz oder null */
  b: PeroxideSetup | null;
  /** zweite Portion H₂O₂ auf denselben Katalysator */
  second: boolean;
  /** angezeigte Zeit (s) */
  t: number;
  /** Länge der Zeitachse (s) */
  window: number;
  numbers: boolean;
  simple: boolean;
  /** Aufgabenmodus: Lösungen (Zahlen, Einordnung) noch nicht zeigen */
  hide: boolean;
}

export function drawExperiment(v: View, r: Rect, s: ExpView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const labW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.47);
  const labH = narrow ? Math.round(r.h * 0.46) : r.h - 2 * pad;
  const lab: Rect = { x: pad, y: pad, w: labW, h: labH };
  const right: Rect = narrow ? { x: pad, y: lab.y + lab.h + pad, w: r.w - 2 * pad, h: r.h - lab.h - 3 * pad } : { x: lab.x + lab.w + pad, y: pad, w: r.w - labW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, lab, () => drawLab(v, lab, s));
  clipTo(v, right, () => drawData(v, right, s));
}

/* ---------------- Labor ---------------- */

function drawLab(v: View, r: Rect, s: ExpView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, loc(v, CATALYST[s.a.cat].name), v.th.series[2]);
  const vol = oxygenAt(s.a, s.t);
  const final = oxygenFinal(s.a.vol);
  const rate = oxygenRate(s.a, s.t) / Math.max(1e-9, final);
  const inner: Rect = { x: r.x + 12, y: y0 + 4, w: r.w - 24, h: r.y + r.h - y0 - 14 };
  const floor = inner.y + inner.h;
  // Tisch
  g.save();
  g.strokeStyle = withAlpha(v.th.axis, 0.6);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(inner.x, floor);
  g.lineTo(inner.x + inner.w, floor);
  g.stroke();
  g.restore();
  // Erlenmeyerkolben
  const fh = Math.min(inner.h * 0.5, inner.w * 0.42, 200);
  const fx = inner.x + fh * 0.5 + 6;
  const fy = floor - 2;
  const liquid = mixColor(s.a.cat === 'ki' ? '#e6c35a' : v.th.series[5]!, v.th.bg, v.th.dark ? 0.4 : 0.62);
  drawErlenmeyer(g, { x: fx, y: fy, h: fh, theme: v.th, level: 0.42, liquid, marks: false });
  drawCatalyst(v, fx, fy - 5, fh, s);
  // Gasbläschen nach Geschwindigkeit (1/s bezogen auf das Endvolumen)
  bubbles(v, fx, fy - 8, fh * 0.42, fy - fh * 0.42 * 0.62, Math.min(1.2, rate * 25), 5);
  // Stopfen, Schlauch, Kolbenprober
  const neckTop = fy - fh;
  g.save();
  g.fillStyle = mixColor(v.th.series[3]!, v.th.bg, v.th.dark ? 0.35 : 0.1);
  roundRect(g, fx - fh * 0.12, neckTop - 6, fh * 0.24, 14, 3);
  g.fill();
  g.restore();
  const syX = fx + fh * 0.3;
  const syW = Math.max(90, inner.x + inner.w - syX - 2);
  const syH = Math.max(16, Math.min(26, fh * 0.16));
  const syY = Math.max(inner.y + syH + 12, neckTop - 34);
  g.save();
  g.strokeStyle = mixColor(v.th.text, v.th.bg, 0.45);
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(fx, neckTop - 6);
  g.lineTo(fx, syY);
  g.lineTo(syX, syY);
  g.stroke();
  g.restore();
  drawSyringe(v, syX, syY, syW, syH, vol);
  // Teilchen-Zoom über dem Kolbenprober; ist dort kein Platz (Handy), rechts unten statt Glimmspan
  const c = CATALYST[s.a.cat];
  const roomAbove = (syY - syH - inner.y - 44) / 2;
  const compact = roomAbove < 40;
  const zoomR = compact ? Math.max(24, Math.min(48, (floor - syY - syH - 30) / 2)) : Math.min(inner.w * 0.2, roomAbove, 72);
  const zx = compact ? inner.x + inner.w - zoomR - 4 : inner.x + inner.w * 0.5;
  const zy = compact ? floor - zoomR - 18 : inner.y + zoomR + 4;
  drawZoom(v, zx, zy, zoomR, s, vol / final);
  label(v, v.tr(`zoom_${c.kind}`), compact ? zx + zoomR : zx, zy + zoomR + 12, { size: 10.5, color: v.th.muted, align: compact ? 'right' : 'center' });
  // Glimmspan unter dem Kolbenprober: glüht auf, solange viel Sauerstoff entsteht
  if (!compact) {
    splint(v, syX + syW * 0.62, syY + syH * 0.5 + 22, Math.min(1, rate * 40));
    // Beschriftung bleibt innerhalb der Fläche
    const sx = Math.min(syX + syW * 0.62 + 42, inner.x + inner.w - 4 - measure(v, v.tr('splint'), 10.5));
    label(v, v.tr('splint'), sx, syY + syH * 0.5 + 44, { size: 11, color: v.th.muted, halo: true });
  }
  // Waage für den Braunstein (vorher/nachher gleich)
  if (c.mass !== undefined) {
    const bx = fx + fh * 0.62;
    const bw = Math.min(130, (compact ? zx - zoomR - 10 : inner.x + inner.w - 4) - bx);
    if (bw > 80) {
      const by = floor - bw * 0.5;
      drawDigitalBalance(g, { x: bx, y: by, w: bw, h: bw * 0.5, theme: v.th, image: (v.image('balance') as HTMLImageElement | null) ?? undefined, value: `${v.fmt.fixed(c.mass * s.a.amount, 2)} g` });
      if (!s.hide) label(v, v.tr('massSame'), bx + bw / 2, by - 10, { size: 10.5, color: v.th.muted, align: 'center' });
    }
  }
}

/** Katalysator im Kolben */
function drawCatalyst(v: View, x: number, bottom: number, fh: number, s: ExpView): void {
  const g = v.g;
  const n = s.a.amount;
  g.save();
  if (s.a.cat === 'mno2') {
    g.fillStyle = v.th.dark ? '#5a4c42' : '#3d3028';
    for (let i = 0; i < 26 * n; i++) {
      g.beginPath();
      g.arc(x + (hash(i + 3) - 0.5) * fh * 0.5, bottom - hash(i + 17) * 4 * Math.sqrt(n), 1.4 + hash(i) * 1.4, 0, Math.PI * 2);
      g.fill();
    }
  } else if (s.a.cat === 'katalase') {
    g.fillStyle = '#e9dcae';
    g.strokeStyle = '#b89d5a';
    g.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      const px = x + (i - (n - 1) / 2) * fh * 0.17;
      roundRect(g, px - fh * 0.07, bottom - fh * 0.06, fh * 0.14, fh * 0.055, 3);
      g.fill();
      g.stroke();
    }
  }
  g.restore();
}

function bubbles(v: View, x: number, y: number, w: number, top: number, rate: number, seed: number): void {
  const g = v.g;
  const n = Math.round(Math.min(16, rate * 14));
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.6);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const ph = (hash(seed + i) + v.time * (0.6 + hash(seed + i * 3) * 0.6)) % 1;
    const bx = x + (hash(seed + i * 7) - 0.5) * w + Math.sin(v.time * 3 + i) * 2;
    const by = y - ph * (y - top);
    const br = 1.5 + hash(seed + i * 11) * 2.5;
    g.beginPath();
    g.arc(bx, by, br, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Kolbenprober (100 mL) waagerecht, Gasfüllung bis zur Kolbenstellung */
function drawSyringe(v: View, x: number, cy: number, w: number, h0: number, vol: number): void {
  const g = v.g;
  const cylW = w * 0.74;
  const frac = Math.max(0, Math.min(1, vol / 100));
  const img = v.image('syringe');
  // Mit Foto bestimmt dessen Seitenverhältnis die Höhe des Glaskörpers
  const h = img ? drawSyringePhoto(g, img, x, cy, cylW) : h0;
  const top = cy - h / 2;
  if (!img) {
    g.save();
    g.fillStyle = withAlpha(mixColor(v.th.series[5]!, v.th.bg, 0.6), v.th.dark ? 0.25 : 0.35);
    roundRect(g, x, top, cylW, h, h * 0.3);
    g.fill();
    g.strokeStyle = withAlpha(v.th.axis, 0.8);
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
  }
  g.save();
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.3 : 0.22);
  g.fillRect(x + 3, top + 3, (cylW - 6) * frac, h - 6);
  const px = x + 3 + (cylW - 6) * frac;
  g.fillStyle = mixColor(v.th.text, v.th.bg, 0.35);
  g.fillRect(px, top + 2, 5, h - 4);
  g.strokeStyle = mixColor(v.th.text, v.th.bg, 0.35);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(px + 5, cy);
  g.lineTo(Math.min(x + w, px + cylW * 0.55), cy);
  g.stroke();
  g.fillRect(Math.min(x + w, px + cylW * 0.55) - 3, cy - h * 0.35, 6, h * 0.7);
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1;
  for (let k = 0; k <= 10; k++) {
    const tx = x + 3 + ((cylW - 6) * k) / 10;
    g.beginPath();
    g.moveTo(tx, top);
    g.lineTo(tx, top + (k % 2 === 0 ? 7 : 4));
    g.stroke();
  }
  g.restore();
  for (let k = 0; k <= 100; k += 20) label(v, String(k), x + 3 + ((cylW - 6) * k) / 100, top - 8, { size: 11, align: 'center', color: v.th.muted });
  label(v, 'mL', x + cylW + 4, top - 8, { size: 11, color: v.th.muted });
}

/** Glimmspan: Glut wird heller, je mehr Sauerstoff strömt */
function splint(v: View, x: number, y: number, glow: number): void {
  const g = v.g;
  g.save();
  const img = v.image('splint');
  if (img) drawSplintPhoto(g, img, x, y, 34, 18, 84);
  else {
    g.strokeStyle = '#a77b47';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + 34, y + 18);
    g.lineTo(x, y);
    g.stroke();
  }
  const flick = v.still ? 0 : Math.sin(v.time * 13) * 0.1;
  const a = 0.35 + 0.65 * Math.max(0, Math.min(1, glow + flick * glow));
  g.fillStyle = withAlpha('#ff7a2a', a);
  g.beginPath();
  g.arc(x, y, 3.5 + glow * 3, 0, Math.PI * 2);
  g.fill();
  if (glow > 0.4) {
    g.fillStyle = withAlpha('#ffd25a', (glow - 0.4) * 0.8);
    g.beginPath();
    g.ellipse(x - 2, y - 6 - glow * 4, 3 + glow * 2, 6 + glow * 6, -0.4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Teilchen-Zoom: H₂O₂ zerfällt, O₂ entsteht; Katalysator je nach Art */
function drawZoom(v: View, x: number, y: number, R: number, s: ExpView, done: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.clip();
  const cO = atomColor(v.colors, 'O');
  const cH = atomColor(v.colors, 'H');
  const r = R * 0.075;
  const kind = CATALYST[s.a.cat].kind;
  // Katalysator
  if (kind === 'hetero') {
    g.fillStyle = v.th.dark ? '#5a4c42' : '#3d3028';
    g.fillRect(x - R, y + R * 0.55, 2 * R, R);
  } else if (kind === 'enzyme') {
    g.fillStyle = withAlpha(v.th.series[4]!, 0.35);
    g.beginPath();
    g.ellipse(x, y + R * 0.62, R * 0.55, R * 0.32, 0, Math.PI, 0);
    g.fill();
  }
  const N = 12;
  for (let i = 0; i < N; i++) {
    const px = x + (hash(i * 5 + 1) - 0.5) * R * 1.45 + (v.still ? 0 : Math.sin(v.time * 1.4 + i) * 2);
    const py = y + (hash(i * 9 + 2) - 0.5) * R * 1.2 + (v.still ? 0 : Math.cos(v.time * 1.2 + i * 2) * 2);
    const gone = hash(i * 13 + 7) < done;
    if (!gone) {
      // H–O–O–H
      drawSphere(g, px - r * 1.7, py - r * 0.6, r * 0.65, cH, { dark: v.th.dark });
      drawSphere(g, px - r * 0.7, py, r, cO, { dark: v.th.dark });
      drawSphere(g, px + r * 0.7, py, r, cO, { dark: v.th.dark });
      drawSphere(g, px + r * 1.7, py + r * 0.6, r * 0.65, cH, { dark: v.th.dark });
    } else if (i % 2 === 0) {
      // O₂ steigt auf
      const rise = v.still ? 0 : ((v.time * 0.25 + hash(i)) % 1) * R * 0.6;
      drawSphere(g, px - r * 0.7, py - rise, r, cO, { dark: v.th.dark });
      drawSphere(g, px + r * 0.7, py - rise, r, cO, { dark: v.th.dark });
    } else {
      // H₂O
      drawSphere(g, px - r * 0.9, py + r * 0.5, r * 0.65, cH, { dark: v.th.dark });
      drawSphere(g, px, py, r, cO, { dark: v.th.dark });
      drawSphere(g, px + r * 0.9, py + r * 0.5, r * 0.65, cH, { dark: v.th.dark });
    }
  }
  if (kind === 'homo') {
    // Iodid-Ionen (I⁻) und einzelne IO⁻ als Zwischenstufe
    const cI = atomColor(v.colors, 'I');
    for (let i = 0; i < 4; i++) {
      const px = x + (hash(i * 31 + 4) - 0.5) * R * 1.3;
      const py = y + (hash(i * 37 + 8) - 0.5) * R * 1.3;
      drawSphere(g, px, py, r * 1.25, cI, { dark: v.th.dark });
      if (i % 2 === 1 && done < 0.98) drawSphere(g, px + r * 1.6, py - r * 0.4, r, cO, { dark: v.th.dark });
    }
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.axis, 0.8);
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/* ---------------- Messkurve und Kennzahlen ---------------- */

function drawData(v: View, r: Rect, s: ExpView): void {
  card(v, r, v.th.series[0]);
  const y = cardTitle(v, r, v.tr('curveTitle'), v.th.series[0]);
  const narrow = r.w < 460;
  const infoH = s.simple ? 64 : narrow ? 84 : 92;
  const yMax = 100;
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - infoH }, {
    x1: s.window,
    y1: yMax,
    xTicks: ticks(s.window, 6),
    yTicks: ticks(yMax, 5),
    xLabel: v.tr('axisT'),
    yLabel: v.tr('axisV'),
    xFmt: (x) => v.fmt.num(x, 0),
    yFmt: (n) => v.fmt.num(n, 0),
    padLeft: 34,
  });
  const curve = (setup: PeroxideSetup, upTo: number) => {
    const pts: [number, number][] = [];
    const n = 200;
    for (let i = 0; i <= n; i++) {
      const t = (Math.min(upTo, s.window) * i) / n;
      pts.push([t, oxygenAt(setup, t)]);
    }
    return pts;
  };
  // Endvolumen als Linie
  const final = oxygenFinal(s.a.vol);
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.7);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(ax.left, ax.Y(final));
  g.lineTo(ax.right, ax.Y(final));
  g.stroke();
  g.restore();
  if (s.numbers) label(v, `V_end = ${v.fmt.num(final, 1)} mL`, ax.left + 6, ax.Y(final) - 8, { size: 11, color: v.th.muted, halo: true });
  if (s.b) polyline(v, ax, curve(s.b, s.t), v.th.series[1]!, { width: 2.2, dash: [7, 5] });
  if (s.second) polyline(v, ax, curve(s.a, s.window), withAlpha(v.th.series[3]!, 0.8), { width: 5 });
  polyline(v, ax, curve(s.a, s.t), v.th.series[0]!, { width: 2.6 });
  // Legende
  let ly = ax.top + 8;
  const lx = ax.right - 4;
  label(v, `A: ${loc(v, CATALYST[s.a.cat].name)}`, lx, ly, { size: 11.5, color: v.th.series[0], weight: 650, align: 'right', halo: true });
  if (s.b) {
    ly += 16;
    label(v, `B: ${loc(v, CATALYST[s.b.cat].name)}`, lx, ly, { size: 11.5, color: v.th.series[1], weight: 650, align: 'right', halo: true });
  }
  if (s.second) {
    ly += 16;
    label(v, v.tr('legSecond'), lx, ly, { size: 11.5, color: v.th.series[3], weight: 650, align: 'right', halo: true });
  }
  // Kennzahlen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 10;
  const vol = oxygenAt(s.a, s.t);
  label(v, v.tr('nowLine', { t: v.fmt.num(s.t, 0), v: s.hide ? '?' : v.fmt.num(vol, 1) }), x0, ty + 4, { size: 13, weight: 650 });
  ty += 20;
  if (s.numbers && s.a.cat !== 'none') {
    const th = peroxideHalfLife(s.a);
    const txt = v.tr('halfLine', { h: v.fmt.num(th, th < 100 ? 1 : 0) }) + (s.b && s.b.cat !== 'none' ? ' · ' + v.tr('halfB', { h: v.fmt.num(peroxideHalfLife(s.b), 1) }) : '');
    ty += paragraph(v, txt, x0, ty - 4, w, { size: 12, maxLines: 2 }) + 2;
  } else if (s.a.cat === 'none') {
    ty += paragraph(v, v.tr('noneLine'), x0, ty - 4, w, { size: 12, maxLines: 2 }) + 2;
  }
  if (!s.simple) paragraph(v, equationText(H2O2_EQUATION.replace(/\((l|g)\)/g, '')) + (s.hide ? '' : ' · ' + v.tr(`catRole_${CATALYST[s.a.cat].kind}`)), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 2 });
}
