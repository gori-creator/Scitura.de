/**
 * Ansicht „Dosis und Zeit“: Konzentrations-Zeit-Kurve eines Modellwirkstoffs
 * mit therapeutischem Fenster (grün) und Giftbereich (rot), Tablettenmarken
 * auf der Zeitachse, Kennwerte und Bewertung. Erst vermuten, dann einnehmen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bigButton, card, cardTitle, clipTo, label, measure, noteBox, paragraph, split, T, type View } from './common';
import { beakerProfile, drawVessel } from '../../../sim-core/chem';
import { drawPill } from './devices';
import { accumulation, concentration, curveStats, ka, ke, MEC, MTC, VOLUME, BIOAVAILABILITY, type CurveStats, type Dosing, type Verdict } from './model';

export const T_END = 24;

export interface KinState {
  dose: Dosing;
  /** Kurve gezeichnet (eingenommen) */
  taken: boolean;
  /** Fortschritt des Zeichnens 0…1 oder null */
  anim: number | null;
  guess: string;
  ask: boolean;
  simple: boolean;
  hide: boolean;
  warn: boolean;
}

export const BASE_DOSE: Dosing = { dose: 500, interval: 6, count: 1, halfLife: 2, retard: false };

const cache = new Map<string, CurveStats>();
/** Kennwerte mit Zwischenspeicher (das Zeichnen läuft jede Bildfolge) */
export function statsOf(d: Dosing): CurveStats {
  const key = `${d.dose}|${d.interval}|${d.count}|${d.halfLife}|${d.retard}`;
  let s = cache.get(key);
  if (!s) {
    if (cache.size > 200) cache.clear();
    s = curveStats(d, T_END);
    cache.set(key, s);
  }
  return s;
}

export function verdictOf(d: Dosing): Verdict {
  const s = statsOf(d);
  return s.toxic > 0 ? 'toxic' : s.effective === 0 ? 'tooLow' : 'ok';
}

/** Antworten der Vermutung */
export const KIN_GUESS: { id: string; de: string; en: string; verdict: Verdict }[] = [
  { id: 'ok', de: 'im Fenster (wirksam)', en: 'in the window (effective)', verdict: 'ok' },
  { id: 'toxic', de: 'über der Giftgrenze', en: 'above the toxic limit', verdict: 'toxic' },
  { id: 'low', de: 'unter dem Fenster', en: 'below the window', verdict: 'tooLow' },
];

export function drawKineticView(v: View, r: Rect, s: KinState): void {
  const L = split(r, 0, 0.62, 0.56);
  const accent = v.th.series[0]!;
  drawDiagram(v, L.a, accent, s);
  drawSide(v, L.b, accent, s);
}

/** Obergrenze der y-Achse (mg/L) */
function yMax(d: Dosing): number {
  const c = statsOf(d).cmax;
  return Math.max(20, Math.ceil((c * 1.1) / 5) * 5);
}

function drawDiagram(v: View, r: Rect, accent: string, s: KinState): void {
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Konzentration im Blut', 'Concentration in the blood'), accent, T(v, 'Konzentration', 'Concentration'));
  const x0 = r.x + 12;
  const w = r.w - 24;
  y += noteBox(v, { x: x0, y: y - 2, w, h: 0 }, T(v, 'Modellwirkstoff mit erfundenen Werten – keine Dosierungshilfe. Medikamente immer nach Packungsbeilage oder Arzt.', 'Model drug with made-up values – not a dosing aid. Always follow the leaflet or a doctor.'), v.th.series[3]!, 11.5) + 4;
  const narrow = r.w < 400;
  const plot: Rect = { x: r.x + (narrow ? 40 : 48), y: y + 22, w: r.w - (narrow ? 40 : 48) - 14, h: r.y + r.h - y - 22 - 44 };
  if (plot.h < 60 || plot.w < 80) return;
  const top = s.taken || s.anim !== null ? yMax(s.dose) : 20;
  const X = (t: number) => plot.x + (t / T_END) * plot.w;
  const Y = (c: number) => plot.y + plot.h - (c / top) * plot.h;
  const g = v.g;
  // Bereiche: rot oben, grün im Fenster
  g.save();
  g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.2 : 0.1);
  g.fillRect(plot.x, plot.y, plot.w, Y(MTC) - plot.y);
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.26 : 0.16);
  g.fillRect(plot.x, Y(MTC), plot.w, Y(MEC) - Y(MTC));
  g.restore();
  // Gitter und Achsen
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  // Zahlen an der Achse mit mindestens 16 px Abstand
  const step = [5, 10, 20, 25, 50, 100].find((q) => (plot.h * q) / top >= 16) ?? 100;
  for (let c = 0; c <= top + 1e-9; c += step) {
    g.beginPath();
    g.moveTo(plot.x, Y(c));
    g.lineTo(plot.x + plot.w, Y(c));
    g.stroke();
    label(v, v.fmt.num(c, 0), plot.x - 6, Y(c), { size: 11.5, color: v.th.muted, align: 'right' });
  }
  const xs = narrow ? 6 : 4;
  for (let t = 0; t <= T_END + 1e-9; t += xs) {
    g.beginPath();
    g.moveTo(X(t), plot.y + plot.h);
    g.lineTo(X(t), plot.y + plot.h + 4);
    g.strokeStyle = v.th.axis;
    g.stroke();
    label(v, v.fmt.num(t, 0), X(t), plot.y + plot.h + 14, { size: 11.5, color: v.th.muted, align: 'center' });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.4;
  g.strokeRect(plot.x, plot.y, plot.w, plot.h);
  g.restore();
  label(v, T(v, 'Zeit in h', 'time in h'), plot.x + plot.w / 2, plot.y + plot.h + 32, { size: 12, align: 'center', color: v.th.muted });
  label(v, T(v, 'Konzentration in mg/L', 'concentration in mg/L'), plot.x - 36, plot.y - 10, { size: 11.5, align: 'left', color: v.th.muted });
  // Beschriftung der Bereiche
  label(v, T(v, 'giftig ab 15 mg/L', 'toxic from 15 mg/L'), plot.x + plot.w - 6, plot.y + 12, { size: 11.5, color: v.th.series[1], align: 'right', weight: 650 });
  // schmales Fenster (hohe Achse): Beschriftung darüber, damit keine Kurve hindurchläuft
  label(v, T(v, 'Fenster: wirksam ab 4 mg/L', 'window: effective from 4 mg/L'), plot.x + plot.w - 6, Y(MEC) - Y(MTC) < 30 ? Math.min(Y(MTC) - 10, plot.y + plot.h - 48) : Y(MTC) + 12, { size: 11.5, color: v.th.series[2], align: 'right', weight: 650 });
  // Vergleichskurve: eine Tablette 500 mg
  const showRef = s.taken && (s.dose.dose !== BASE_DOSE.dose || s.dose.count !== 1);
  const curve = (d: Dosing, upTo: number) => {
    g.beginPath();
    const n = 240;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.min(T_END, upTo);
      const c = Math.min(top, concentration(t, d));
      if (i === 0) g.moveTo(X(t), Y(c));
      else g.lineTo(X(t), Y(c));
    }
  };
  clipTo(v, plot, () => {
    if (showRef) {
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = withAlpha(v.th.muted, 0.9);
      g.lineWidth = 1.8;
      curve({ ...s.dose, dose: BASE_DOSE.dose, count: 1, interval: 6 }, T_END);
      g.stroke();
      g.restore();
    }
    const upTo = s.anim !== null ? s.anim * T_END : s.taken ? T_END : 0;
    if (upTo > 0) {
      g.save();
      g.lineJoin = 'round';
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 3;
      curve(s.dose, upTo);
      g.stroke();
      g.restore();
    }
  });
  // Höchstwert
  if (s.taken && s.anim === null && !s.hide) {
    const st = statsOf(s.dose);
    const px = X(st.tmax);
    const py = Y(Math.min(top, st.cmax));
    g.save();
    g.beginPath();
    g.arc(px, py, 5, 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
    g.strokeStyle = v.th.series[0]!;
    g.lineWidth = 2.4;
    g.stroke();
    g.restore();
    const txt = T(v, 'Höchstwert', 'peak');
    const tx = px + 8 + measure(v, txt, 12, 650) > plot.x + plot.w ? px - 8 : px + 8;
    // nahe am oberen Rand unter dem Punkt, sonst läge er auf „giftig ab …“
    label(v, txt, tx, py < plot.y + 32 ? py + 14 : py - 10, { size: 12, weight: 650, align: tx > px ? 'left' : 'right', halo: true });
  }
  if (s.anim !== null) {
    const cx = X(s.anim * T_END);
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1.2;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(cx, plot.y);
    g.lineTo(cx, plot.y + plot.h);
    g.stroke();
    g.restore();
  }
  // vor dem Einnehmen: Tablette und Wasserglas groß (keine Kurve, sie würde die Vermutung verraten)
  if (!s.taken && s.anim === null) {
    const h = Math.min(Y(MEC) - (Y(MTC) + Y(MEC)) / 2 - 30 + plot.h * 0.1, plot.h * 0.3, 90);
    if (h >= 30) {
      const gy = (Y(MTC) + Y(MEC)) / 2 + 30;
      const gw = h * 0.62;
      const cx = plot.x + plot.w / 2;
      drawVessel(g, beakerProfile(h, gw), { x: cx + gw * 0.7, y: gy + h, theme: v.th, fillHeight: h * 0.65, liquid: withAlpha(v.th.series[0]!, 0.3) });
      drawPill(v, { x: cx - h * 1.05, y: gy + h * 0.35, w: h * 0.95, h: h * 0.65 });
    }
  }
  if (!s.taken && s.anim === null) label(v, s.warn ? T(v, 'Erst vermuten, dann „Einnehmen“.', 'Predict first, then “Take”.') : T(v, 'Tippe auf „Einnehmen“.', 'Press “Take”.'), plot.x + plot.w / 2, (Y(MTC) + Y(MEC)) / 2 + 6, { size: 14, weight: 650, align: 'center', color: s.warn ? v.th.series[1] : v.th.muted, halo: true });
  // Tablettenmarken auf der Zeitachse
  for (let i = 0; i < s.dose.count; i++) {
    const t = i * s.dose.interval;
    if (t > T_END) break;
    const px = X(t);
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.setLineDash([2, 3]);
    g.beginPath();
    g.moveTo(px, plot.y + plot.h);
    g.lineTo(px, plot.y + plot.h - 20);
    g.stroke();
    g.restore();
    drawPill(v, { x: px - 10, y: plot.y + plot.h - 34, w: 20, h: 14 });
  }
  // „Tablette“ weglassen, wenn dort schon der Höchstwert beschriftet ist
  const peakThere = s.taken && !s.hide && X(statsOf(s.dose).tmax) < plot.x + 70 && Y(statsOf(s.dose).cmax) > plot.y + plot.h - 80;
  if (s.dose.count > 0 && !peakThere) label(v, T(v, 'Tablette', 'tablet'), plot.x + 6, plot.y + plot.h - (narrow ? 50 : 44), { size: 11.5, color: v.th.muted, halo: true });
  if (showRef) {
    g.save();
    g.setLineDash([5, 4]);
    g.strokeStyle = withAlpha(v.th.muted, 0.9);
    g.lineWidth = 1.8;
    g.beginPath();
    // Legende über dem Diagramm, rechts (neben der Achsenbeschriftung)
    const narrowPlot = plot.w < 420;
    const cmpText = narrowPlot ? T(v, 'Vergleich: 1 Tablette', 'compare: 1 tablet') : T(v, 'zum Vergleich: 1 Tablette, 500 mg', 'for comparison: 1 tablet, 500 mg');
    const cmpW = measure(v, cmpText, 11.5);
    const lx = plot.x + plot.w - cmpW - 28;
    const ly = plot.y - 10;
    g.moveTo(lx, ly);
    g.lineTo(lx + 22, ly);
    g.stroke();
    g.restore();
    label(v, cmpText, lx + 28, ly, { size: 11.5, color: v.th.muted });
  }
}

function drawSide(v: View, r: Rect, accent: string, s: KinState): void {
  card(v, r, accent);
  const waiting = !s.taken && s.anim === null;
  let y = cardTitle(v, r, waiting && s.ask ? T(v, 'Deine Vermutung', 'Your prediction') : T(v, 'Kennwerte', 'Key values'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  const d = s.dose;
  if (waiting) {
    const sum = T(v, `${v.fmt.num(d.dose, 0)} mg, ${d.count === 1 ? '1 Tablette' : `${d.count} Tabletten alle ${v.fmt.num(d.interval, 0)} h`}, t½ = ${v.fmt.num(d.halfLife, 0)} h${d.retard ? ', verzögert' : ''}`, `${v.fmt.num(d.dose, 0)} mg, ${d.count === 1 ? '1 tablet' : `${d.count} tablets every ${v.fmt.num(d.interval, 0)} h`}, t½ = ${v.fmt.num(d.halfLife, 0)} h${d.retard ? ', slow release' : ''}`);
    y += paragraph(v, sum, x0, y, w, { size: 13, weight: 650, maxH: 40 }) + 6;
    if (s.ask) {
      y += paragraph(v, T(v, 'Wo liegt die Kurve gleich?', 'Where will the curve be?'), x0, y, w, { size: 13.5, color: s.warn ? v.th.series[1] : v.th.text, weight: s.warn ? 700 : 400, maxH: 36 }) + 6;
      const n = KIN_GUESS.length;
      const room = bottom - y - 30;
      const bh = Math.max(34, Math.min(44, (room - (n - 1) * 6) / n));
      KIN_GUESS.forEach((o, i) => {
        const yy = y + i * (bh + 6);
        if (yy + bh > bottom) return;
        bigButton(v, { x: x0, y: yy, w, h: bh }, v.lang === 'de' ? o.de : o.en, `guess:${o.id}`, s.guess === o.id ? 1 : 0, accent);
      });
      y += n * (bh + 6);
    }
    if (bottom - y > 20) paragraph(v, s.ask && s.guess === 'offen' ? T(v, 'Tippe erst deine Vermutung an.', 'Tap your prediction first.') : T(v, 'Dann auf „Einnehmen“ tippen.', 'Then press “Take”.'), x0, y, w, { size: 13, color: s.warn ? v.th.series[1] : v.th.muted, weight: s.warn ? 700 : 400, maxH: bottom - y });
    return;
  }
  const done = s.anim === null;
  const st = statsOf(d);
  const f = v.fmt;
  const val = (text: string) => (s.hide || !done ? '?' : text);
  const rows: [string, string, string?][] = [
    [T(v, 'Höchstwert', 'Peak'), val(`${f.fixed(st.cmax, 1)} mg/L`)],
    [T(v, 'Zeit bis zum Höchstwert', 'Time to peak'), val(`${f.num(st.tmax, 1)} h`)],
    [T(v, 'Zeit im Fenster', 'Time in window'), val(`${f.num(st.inWindow, 1)} h`)],
    [T(v, 'Zeit über der Giftgrenze', 'Time above toxic limit'), val(`${f.num(st.toxic, 1)} h`), !s.hide && done && st.toxic > 0 ? v.th.series[1]! : undefined],
  ];
  for (const [name, value, col] of rows) {
    const vw = measure(v, value, 14, 700);
    const lines = measure(v, name, 13) > w - vw - 10 ? 2 : 1;
    if (lines === 1) label(v, name, x0, y + 9, { size: 13 });
    else paragraph(v, name, x0, y, w - vw - 10, { size: 12.5, lineHeight: 15, maxH: 32 });
    label(v, value, x0 + w, y + 9, { size: 14, weight: 700, align: 'right', color: col });
    y += lines === 1 ? 24 : 32;
  }
  y += 2;
  // Bewertung
  const vd = verdictOf(d);
  const vcol = vd === 'ok' ? v.th.series[2]! : vd === 'toxic' ? v.th.series[1]! : v.th.series[3]!;
  const vtext = vd === 'ok' ? T(v, 'Im Fenster: wirksam, nicht giftig.', 'In the window: effective, not toxic.') : vd === 'toxic' ? T(v, 'Zu viel: über der Giftgrenze.', 'Too much: above the toxic limit.') : T(v, 'Zu wenig: das Fenster wird nicht erreicht.', 'Too little: the window is not reached.');
  if (done && !s.hide) {
    if (s.ask && s.guess !== 'offen') {
      const right = KIN_GUESS.find((o) => o.id === s.guess)?.verdict === vd;
      label(v, right ? T(v, '✓ Vermutung stimmt.', '✓ Prediction right.') : T(v, '✗ Vermutung stimmt nicht.', '✗ Prediction wrong.'), x0, y + 8, { size: 13, weight: 700, color: right ? v.th.series[2] : v.th.series[1] });
      y += 20;
    }
    y += noteBox(v, { x: x0, y, w, h: 0 }, vtext, vcol, 12.5) + 6;
  }
  if (!s.simple && bottom - y > 40) {
    const kA = ka(d.retard);
    const kE = ke(d.halfLife);
    const lines = [
      'c(t) = (F·D/V) · kₐ/(kₐ − kₑ) · (e^(−kₑ·t) − e^(−kₐ·t))',
      T(v, `F·D/V = ${f.num((BIOAVAILABILITY * d.dose) / VOLUME, 1)} mg/L, kₐ = ${f.num(kA, 1)} h⁻¹, kₑ = ln 2 / t½ = ${f.num(kE, 3)} h⁻¹`, `F·D/V = ${f.num((BIOAVAILABILITY * d.dose) / VOLUME, 1)} mg/L, kₐ = ${f.num(kA, 1)} h⁻¹, kₑ = ln 2 / t½ = ${f.num(kE, 3)} h⁻¹`),
    ];
    if (d.count > 1) lines.push(T(v, `Anreicherung 1 / (1 − e^(−kₑ·τ)) = ${s.hide ? '?' : f.num(accumulation(d.halfLife, d.interval), 2)}`, `Accumulation 1 / (1 − e^(−kₑ·τ)) = ${s.hide ? '?' : f.num(accumulation(d.halfLife, d.interval), 2)}`));
    let size = 12.5;
    while (size > 11 && Math.max(...lines.map((ln) => measure(v, ln, size))) > w) size -= 0.5;
    for (const ln of lines) {
      if (y + 16 > bottom) break;
      y += paragraph(v, ln, x0, y, w, { size, lineHeight: Math.round(size * 1.3), maxH: bottom - y }) + 4;
    }
  }
}
