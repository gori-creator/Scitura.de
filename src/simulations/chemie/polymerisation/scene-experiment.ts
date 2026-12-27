/**
 * Ansicht „Versuch“: Styrol mit Dibenzoylperoxid im Reagenzglas im Wasserbad.
 * Links das Labor mit Heizplatte, Thermometer, Stoppuhr und Kugelfallprobe
 * (die Stahlkugel sinkt immer langsamer, bis die Masse fest ist); rechts die
 * Umsatz-Zeit-Kurve mit Vergleichsansatz und den Kennzahlen der Kinetik.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, drawMagneticStirrer, drawSphere, drawTestTube, drawThermometer, mixColor } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, dot, label, paragraph, polyline, ticks, wrap, type View } from './common';
import { sciText } from './format';
import {
  K0,
  STYRENE,
  conversionAt,
  deadEndConversion,
  hash,
  initialConc,
  initialDegree,
  kineticChainLength,
  monomerMass,
  polymerizationRate,
  ratesAt,
  relativeViscosity,
  sampleState,
  timeToConversion,
} from './model';

/** Länge der Zeitachse (h) */
export const EXP_HOURS = 8;

export interface ExpView {
  /** Wasserbad (°C) */
  T: number;
  /** Initiator in Massenprozent */
  w: number;
  /** Vergleichsansatz (Massenprozent) oder 0 */
  cmp: number;
  /** angezeigte Zeit (h) */
  t: number;
  numbers: boolean;
  simple: boolean;
}

/** Zustand der Probe zur Zeit t (h): Umsatz, Zähigkeit, Zustand */
export function probeAt(T: number, w: number, hours: number): { x: number; eta: number; state: 'fluessig' | 'zaeh' | 'fest' } {
  const TK = T + K0;
  const x = conversionAt(TK, w, hours * 3600);
  const eta = relativeViscosity(x, initialDegree(TK, w));
  return { x, eta, state: sampleState(eta) };
}

export function drawExperiment(v: View, r: Rect, s: ExpView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const labW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.45);
  const labH = narrow ? Math.round(r.h * 0.45) : r.h - 2 * pad;
  const lab: Rect = { x: pad, y: pad, w: labW, h: labH };
  const right: Rect = narrow ? { x: pad, y: lab.y + lab.h + pad, w: r.w - 2 * pad, h: r.h - lab.h - 3 * pad } : { x: lab.x + lab.w + pad, y: pad, w: r.w - labW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, lab, () => drawLab(v, lab, s));
  clipTo(v, right, () => drawData(v, right, s));
}

/* ---------------- Labor ---------------- */

function drawLab(v: View, r: Rect, s: ExpView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, v.tr('labTitle'), v.th.series[2]);
  const p = probeAt(s.T, s.w, s.t);
  const inner: Rect = { x: r.x + 12, y: y0 + 4, w: r.w - 24, h: r.y + r.h - y0 - 34 };
  const floor = inner.y + inner.h;
  g.save();
  g.strokeStyle = withAlpha(v.th.axis, 0.6);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(inner.x, floor);
  g.lineTo(inner.x + inner.w, floor);
  g.stroke();
  g.restore();
  // Heizplatte mit Wasserbad
  const bh = Math.min(inner.h * 0.6, inner.w * 0.5, 250);
  const plateH = Math.max(26, bh * 0.2);
  const bx = inner.x + bh * 0.48 + 8;
  const { plateY } = drawMagneticStirrer(g, { x: bx, y: floor - 1, w: bh * 0.95, h: plateH, theme: v.th, on: true, image: v.image('heizruehrer') });
  const water = mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.55 : 0.75);
  drawBeaker(g, { x: bx, y: plateY, h: bh, theme: v.th, level: 0.72, liquid: water, marks: false });
  // Reagenzglas mit der Probe (taucht ins Wasser, ragt oben heraus)
  const th = bh * 1.02;
  const tx = bx - bh * 0.1;
  const ty = plateY - bh * 0.08;
  const sampleColor = mixColor(mixColor(v.th.bg, v.th.series[3]!, 0.18), mixColor(v.th.bg, v.th.series[3]!, 0.52), Math.min(1, p.x * 1.1));
  const geo = drawTestTube(g, { x: tx, y: ty, h: th, theme: v.th, level: 0.42, liquid: sampleColor });
  drawBall(v, tx, geo, ty, p.eta, p.state);
  // Thermometer im Bad
  const thx = bx + bh * 0.22;
  drawThermometer(g, { x: thx, top: plateY - bh * 1.18, bottom: plateY - 10, theme: v.th, lang: v.lang, value: s.T, min: 0, max: 120, labelStep: 40, step: 10, scale: !s.simple });
  // Wärme: kleine aufsteigende Schlieren über der Platte
  if (!v.still) {
    g.save();
    g.strokeStyle = withAlpha(v.th.series[1]!, 0.35);
    g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const ph = (v.time * 0.5 + hash(i + 9)) % 1;
      const sx = bx - bh * 0.3 + i * bh * 0.2;
      const sy = plateY - 6 - ph * bh * 0.25;
      g.globalAlpha = 1 - ph;
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + 4, sy - 6, sx, sy - 12);
      g.stroke();
    }
    g.restore();
  }
  // rechte Spalte: Zeitanzeige, Zustand der Probe, Teilchen-Zoom
  const cx = bx + bh * 0.55 + 14;
  const cw = inner.x + inner.w - cx;
  let cy = inner.y + 6;
  if (cw > 90) {
    timer(v, cx, cy, Math.min(150, cw), s.t);
    cy += 46;
  }
  const stateCol = p.state === 'fest' ? v.th.series[3]! : p.state === 'zaeh' ? v.th.series[1]! : v.th.series[0]!;
  label(v, v.tr(`state_${p.state}`), cx, cy + 6, { size: 13.5, weight: 700, color: stateCol });
  cy += 20;
  if (cw > 90) cy += paragraph(v, v.tr(`ball_${p.state}`), cx, cy - 4, cw, { size: 11, color: v.th.muted, maxLines: 3, whole: true }) + 6;
  const zR = Math.min(62, cw / 2 - 4, (floor - cy - 28) / 2);
  if (zR >= 26) {
    const zx = cx + Math.min(cw / 2, zR + 10);
    const zy = cy + zR + 4;
    drawZoom(v, zx, zy, zR, p.x);
    if (cw > 180) label(v, v.tr('zoomCap'), zx, zy + zR + 12, { size: 10.5, color: v.th.muted, align: 'center' });
  }
  // Bildunterschrift
  label(v, v.tr('labCaption', { T: v.fmt.num(s.T, 0), m: v.fmt.num(initiatorGrams(s.w), 2) }), r.x + 14, r.y + r.h - 14, { size: 11.5, color: v.th.muted });
}

/** Zeitanzeige wie ein Labortimer: Stunden und Minuten seit dem Start */
function timer(v: View, x: number, y: number, w: number, hours: number): void {
  const g = v.g;
  const h = 36;
  g.save();
  g.fillStyle = mixColor(v.th.text, v.th.bg, v.th.dark ? 0.75 : 0.12);
  roundRect(g, x, y, w, h, 8);
  g.fill();
  g.fillStyle = mixColor(v.th.bg, v.th.series[2]!, 0.18);
  roundRect(g, x + 5, y + 5, w - 10, h - 10, 5);
  g.fill();
  g.restore();
  const min = Math.round(hours * 60);
  const text = `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
  label(v, text, x + w / 2, y + h / 2, { size: 15, weight: 700, align: 'center', color: v.th.text });
}

/** Teilchen-Zoom in die Probe: freie Styrol-Moleküle werden zu verknäuelten Ketten */
function drawZoom(v: View, x: number, y: number, R: number, conversion: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.clip();
  const r = Math.max(2, R * 0.05);
  const mono = v.th.muted;
  const chain = v.th.series[4]!;
  // Ketten: je mehr Umsatz, desto mehr und längere Knäuel
  const chains = 5;
  for (let c = 0; c < chains; c++) {
    const n = Math.round(conversion * 26 * (0.6 + hash(c * 7 + 1) * 0.8));
    let px = x + (hash(c * 3 + 2) - 0.5) * R * 1.3;
    let py = y + (hash(c * 5 + 4) - 0.5) * R * 1.3;
    let a = hash(c * 11) * Math.PI * 2;
    g.save();
    g.strokeStyle = withAlpha(chain, 0.55);
    g.lineWidth = r * 0.8;
    g.beginPath();
    g.moveTo(px, py);
    const pts: [number, number][] = [[px, py]];
    for (let k = 1; k < n; k++) {
      a += (hash(c * 97 + k) - 0.5) * 1.8;
      px += Math.cos(a) * r * 2;
      py += Math.sin(a) * r * 2;
      // am Rand zurücklenken
      if (Math.hypot(px - x, py - y) > R * 0.85) a += Math.PI * 0.8;
      g.lineTo(px, py);
      pts.push([px, py]);
    }
    g.stroke();
    g.restore();
    for (const [qx, qy] of pts) drawSphere(g, qx, qy, r, chain, { dark: v.th.dark });
  }
  // freie Monomere
  const free = Math.round((1 - conversion) * 40);
  for (let i = 0; i < free; i++) {
    const wob = v.still ? 0 : Math.sin(v.time * 2 + i) * r * 0.6;
    drawSphere(g, x + (hash(i * 13 + 5) - 0.5) * R * 1.8 + wob, y + (hash(i * 17 + 3) - 0.5) * R * 1.8, r, mono, { dark: v.th.dark });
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

/** Stahlkugel der Kugelfallprobe: fällt in der Probe umso langsamer, je zäher sie ist */
function drawBall(v: View, x: number, geo: { halfWidth: number; surface: number }, bottom: number, eta: number, state: 'fluessig' | 'zaeh' | 'fest'): void {
  const rB = Math.max(2.5, geo.halfWidth * 0.55);
  const top = geo.surface + rB + 1;
  const low = bottom - rB - 3;
  // Fallzeit in Sekunden Bildschirmzeit: 0,8 s bei Wasserzähigkeit, wächst mit lg η
  const fall = 0.8 * Math.pow(Math.max(1, eta), 0.35);
  let ph: number;
  if (state === 'fest') ph = 0.08;
  else if (v.still) ph = 0.5;
  else ph = (v.time / (fall + 0.6)) % 1;
  const f = state === 'fest' ? ph : Math.min(1, (ph * (fall + 0.6)) / fall);
  const y = top + (low - top) * f;
  drawSphere(v.g, x, y, rB, v.th.muted, { dark: v.th.dark });
}

/* ---------------- Kurve und Kennzahlen ---------------- */

function drawData(v: View, r: Rect, s: ExpView): void {
  card(v, r, v.th.series[0]);
  const y = cardTitle(v, r, v.tr('curveTitle'), v.th.series[0]);
  const narrow = r.w < 460;
  const TK = s.T + K0;
  // Texte unter dem Diagramm vorab, damit ihr Platz nach der Zeilenzahl reserviert wird
  const xw = r.w - 32;
  const rates = ratesAt(TK);
  const c = initialConc(s.w);
  const t50 = timeToConversion(TK, s.w, 0.5);
  const tHalf = Math.LN2 / rates.kd / 3600;
  const nu = kineticChainLength(rates, c.M, c.I);
  const mn = initialDegree(TK, s.w) * monomerMass('styrol');
  const l1 = v.tr('kinLine1', { kd: sciText(v, rates.kd, 1), th: v.fmt.num(tHalf, tHalf < 10 ? 1 : 0), kp: v.fmt.num(rates.kp, 0), kt: sciText(v, rates.kt, 1) });
  const l2 = v.tr('kinLine2', { rp: sciText(v, polymerizationRate(rates, c.M, c.I), 1), nu: v.fmt.num(nu, 0), p: v.fmt.num(2 * nu, 0), m: sciText(v, mn, 1) });
  const t50txt = t50 === null ? v.tr('t50none') : v.tr('t50', { t: v.fmt.num(t50 / 3600, 1) });
  const rule = `${t50txt} ${v.tr('expRule')}`;
  const nLines = (txt: string, max: number) => Math.min(max, wrap(v, txt, xw, 11.5).length);
  const lh = 11.5 * 1.38;
  const needH = s.simple ? 0 : 36 + (s.numbers ? (nLines(l1, 3) + nLines(l2, 3)) * lh + 4 : 0) + nLines(rule, 4) * lh;
  const infoH = (s.simple ? 66 : Math.max(s.numbers ? (narrow ? 132 : 116) : 84, needH)) + (s.numbers && deadEndConversion(TK, s.w) < 0.985 ? 16 : 0);
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - infoH }, {
    x1: EXP_HOURS,
    y1: 100,
    xTicks: ticks(EXP_HOURS, 8),
    yTicks: ticks(100, 5),
    xLabel: v.tr('axisTime'),
    yLabel: v.tr('axisConv'),
    xFmt: (x) => v.fmt.num(x, 0),
    yFmt: (n) => v.fmt.num(n, 0),
    padLeft: 34,
  });
  const curve = (w: number, upTo: number): [number, number][] => {
    const pts: [number, number][] = [];
    const n = 160;
    for (let i = 0; i <= n; i++) {
      const t = (Math.min(upTo, EXP_HOURS) * i) / n;
      pts.push([t, 100 * conversionAt(TK, w, t * 3600)]);
    }
    return pts;
  };
  const g = v.g;
  // Grenzumsatz (Initiator verbraucht) als Linie
  const dead = deadEndConversion(TK, s.w);
  if (dead < 0.985) {
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.7);
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(ax.left, ax.Y(dead * 100));
    g.lineTo(ax.right, ax.Y(dead * 100));
    g.stroke();
    g.restore();
  }
  // vor dem Start: blasse Vorschau des Verlaufs (nicht, wenn die Zahlenwerte ausgeblendet sind)
  if (s.t <= 0 && s.numbers) {
    if (s.cmp > 0) polyline(v, ax, curve(s.cmp, EXP_HOURS), withAlpha(v.th.series[1]!, 0.3), { width: 2, dash: [7, 5] });
    polyline(v, ax, curve(s.w, EXP_HOURS), withAlpha(v.th.series[0]!, 0.3), { width: 2.2 });
    label(v, v.lang === 'de' ? 'Vorschau' : 'Preview', (ax.left + ax.right) / 2, ax.top + 14, { size: 11.5, color: v.th.muted, align: 'center', halo: true });
  }
  if (s.cmp > 0) polyline(v, ax, curve(s.cmp, s.t), v.th.series[1]!, { width: 2.2, dash: [7, 5] });
  polyline(v, ax, curve(s.w, s.t), v.th.series[0]!, { width: 2.6 });
  const xNow = conversionAt(TK, s.w, s.t * 3600);
  dot(v, ax.X(Math.min(EXP_HOURS, s.t)), ax.Y(xNow * 100), v.th.series[0]!, 4, true);
  // Legende
  const lx = ax.right - 4;
  let ly = ax.bottom - 12;
  if (s.cmp > 0) {
    label(v, v.tr('legB', { w: v.fmt.num(s.cmp, 1) }), lx, ly, { size: 11.5, color: v.th.series[1], weight: 650, align: 'right', halo: true });
    ly -= 16;
  }
  label(v, v.tr('legA', { w: v.fmt.num(s.w, 1) }), lx, ly, { size: 11.5, color: v.th.series[0], weight: 650, align: 'right', halo: true });
  // Kennzahlen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 10;
  if (s.numbers && dead < 0.985) {
    label(v, v.tr('deadLine', { x: v.fmt.num(dead * 100, 0) }), x0, ty + 2, { size: 11, color: v.th.muted });
    ty += 16;
  }
  const p = probeAt(s.T, s.w, s.t);
  label(v, v.tr('nowExp', { t: v.fmt.num(s.t, 1), x: v.fmt.num(xNow * 100, 0), s: v.tr(`state_${p.state}`) }), x0, ty + 4, { size: 13, weight: 650 });
  ty += 22;
  if (s.simple) {
    paragraph(v, v.tr('expSimple'), x0, ty - 4, w, { size: 11.5, color: v.th.muted, maxLines: 2, whole: true });
    return;
  }
  if (s.numbers) {
    ty += paragraph(v, l1, x0, ty - 4, w, { size: 11.5, maxLines: nLines(l1, 3) }) + 2;
    ty += paragraph(v, l2, x0, ty - 4, w, { size: 11.5, maxLines: nLines(l2, 3) }) + 2;
  }
  paragraph(v, rule, x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: nLines(rule, 4) });
}

/** Für Tests: Kennzahlen des Ansatzes am Anfang */
export function experimentNumbers(T: number, w: number): { rp: number; nu: number; degree: number; mn: number; halfLife: number } {
  const TK = T + K0;
  const r = ratesAt(TK);
  const c = initialConc(w);
  const nu = kineticChainLength(r, c.M, c.I);
  return { rp: polymerizationRate(r, c.M, c.I), nu, degree: 2 * nu, mn: 2 * nu * monomerMass('styrol'), halfLife: Math.LN2 / r.kd / 3600 };
}

/** Initiatormenge in g für 10 mL Styrol bei w % (zum Anzeigen in der Anleitung) */
export function initiatorGrams(w: number): number {
  return (10 * STYRENE.rho * w) / 100;
}
