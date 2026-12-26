/**
 * Ansicht „Geschwindigkeit“: c-t-Diagramm aller Stoffe einer Reaktion.
 * Mittlere Geschwindigkeit als Sekante zwischen t₁ und t₂, momentane
 * Geschwindigkeit als Tangente bei t₁, jeweils mit Steigungsdreieck.
 * Rechts: Geschwindigkeit bezogen auf jeden Stoff, Abschnittstabelle und
 * Teilchenbild zum Zeitpunkt t₁.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { axes, card, cardTitle, clipTo, dot, equationText, hbar, label, loc, measure, paragraph, polyline, table, ticks, wrap, type Axes, type View } from './common';
import { instantRate, intervalRates, meanRate, sampleAt, type LawReaction, type LawSample } from './model';

export interface RateView {
  rx: LawReaction;
  curve: LawSample[];
  window: number;
  t1: number;
  t2: number;
  how: 'mittel' | 'moment';
  ref: number;
  numbers: boolean;
  simple: boolean;
  /** gerade gezogener Punkt */
  drag: 't1' | 't2' | null;
}

/** Farbe je Stoff */
export function speciesColor(v: View, i: number): string {
  return [v.th.series[1]!, v.th.series[0]!, v.th.series[2]!, v.th.series[4]!][i % 4]!;
}

/** Zahl mit sinnvollen Stellen für Geschwindigkeiten */
export function rateText(fmt: View['fmt'], x: number): string {
  const a = Math.abs(x);
  const d = a >= 1 ? 2 : a >= 0.1 ? 3 : a >= 0.01 ? 4 : a >= 0.001 ? 5 : 6;
  return fmt.num(x, d);
}

export function drawRate(v: View, r: Rect, s: RateView): Axes {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const plotW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.58);
  const plotCard: Rect = { x: pad, y: pad, w: plotW, h: narrow ? Math.min(380, Math.round(r.h * 0.5)) : r.h - 2 * pad };
  const side: Rect = narrow ? { x: pad, y: plotCard.y + plotCard.h + pad, w: r.w - 2 * pad, h: r.h - plotCard.h - 3 * pad } : { x: plotCard.x + plotCard.w + pad, y: pad, w: r.w - plotW - 3 * pad, h: r.h - 2 * pad };
  const ax = clipTo(v, plotCard, () => drawPlot(v, plotCard, s));
  clipTo(v, side, () => drawSide(v, side, s));
  return ax;
}

function drawPlot(v: View, r: Rect, s: RateView): Axes {
  const g = v.g;
  card(v, r, v.th.series[1]);
  let y = cardTitle(v, r, loc(v, s.rx.name), v.th.series[1]);
  const eq = equationText(s.rx.equation);
  let sz = 13.5;
  while (sz > 10 && measure(v, eq, sz, 600) > r.w - 32) sz -= 0.5;
  label(v, eq, r.x + 16, y + 6, { size: sz, weight: 600 });
  y += 20;
  const c0 = Math.max(...s.curve[0]!.c);
  const cMax = Math.max(c0, ...s.curve[s.curve.length - 1]!.c);
  const yMax = niceY(cMax * 1.08);
  const legendH = 22;
  const plotR: Rect = { x: r.x + 6, y, w: r.w - 12, h: r.y + r.h - y - legendH - 10 };
  const ax = axes(v, plotR, {
    x1: s.window,
    y1: yMax,
    xTicks: ticks(s.window, 6),
    yTicks: ticks(yMax, 4),
    xLabel: 't in min',
    yLabel: 'c in mol/L',
    yFmt: (val) => v.fmt.num(val, yMax < 0.1 ? 3 : 2),
    padLeft: 50,
  });
  s.rx.species.forEach((sp, i) => {
    polyline(v, ax, s.curve.map((p) => [p.t, p.c[i]!] as [number, number]), speciesColor(v, i), { width: i === s.ref ? 3.4 : 2, dash: i === s.ref ? undefined : [6, 4] });
  });
  // Sekante oder Tangente am Bezugsstoff
  const i = s.ref;
  const cAt = (t: number) => sampleAt(s.curve, t, (p) => p.c[i]!);
  const t1 = s.t1;
  const c1 = cAt(t1);
  const accent = v.th.text;
  if (s.how === 'mittel') {
    const t2 = s.t2;
    const c2 = cAt(t2);
    const slope = meanRate(s.curve, i, t1, t2);
    const ext = s.window * 0.06;
    const ta = Math.max(0, Math.min(t1, t2) - ext);
    const tb = Math.min(s.window, Math.max(t1, t2) + ext);
    polyline(v, ax, [[ta, c1 + slope * (ta - t1)], [tb, c1 + slope * (tb - t1)]], accent, { width: 1.8 });
    triangle(v, ax, t1, c1, t2, c2, s.numbers);
    // steigende Kurve: Namen oben, fallende: unten; liegen die Punkte dicht, gehen sie auseinander
    const rising = slope > 0;
    const close = Math.abs(ax.X(t2) - ax.X(t1)) < 36;
    const first = t1 <= t2;
    if (Math.abs(ax.X(t2) - ax.X(t1)) < 2) {
      handle(v, ax, ax.X(t1), ax.Y(c1), 't₁ = t₂', s.drag !== null, rising);
    } else {
      handle(v, ax, ax.X(t1), ax.Y(c1), 't₁', s.drag === 't1', rising, close && !first ? 1 : -1);
      handle(v, ax, ax.X(t2), ax.Y(c2), 't₂', s.drag === 't2', rising, close && first ? 1 : -1);
    }
  } else {
    const slope = instantRate(s.rx, s.curve, i, t1);
    const dt = s.window * 0.2;
    const ta = Math.max(0, t1 - dt * 0.8);
    const tb = Math.min(s.window, t1 + dt * 1.2);
    polyline(v, ax, [[ta, c1 + slope * (ta - t1)], [tb, c1 + slope * (tb - t1)]], accent, { width: 1.8 });
    const t2 = Math.min(s.window, t1 + dt);
    triangle(v, ax, t1, c1, t2, c1 + slope * (t2 - t1), s.numbers);
    handle(v, ax, ax.X(t1), ax.Y(c1), 't₁', s.drag === 't1', slope > 0);
  }
  // Legende
  let lx = r.x + 16;
  const ly = r.y + r.h - 16;
  s.rx.species.forEach((sp, k) => {
    const text = equationText(sp.f);
    const w = measure(v, text, 12, 600) + 34;
    if (lx + w > r.x + r.w - 10) return;
    g.save();
    g.strokeStyle = speciesColor(v, k);
    g.lineWidth = k === s.ref ? 3.4 : 2;
    if (k !== s.ref) g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(lx + 18, ly);
    g.stroke();
    g.restore();
    label(v, text, lx + 22, ly, { size: 12, weight: k === s.ref ? 700 : 500 });
    v.hit(`ref-${k}`, { x: lx - 4, y: ly - 10, w: w - 4, h: 20 }, v.tr('refPick', { f: text }));
    lx += w;
  });
  return ax;
}

/** „Schöne“ Obergrenze für Konzentrationen */
function niceY(x: number): number {
  const e = Math.pow(10, Math.floor(Math.log10(x)));
  for (const s of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (s * e >= x) return s * e;
  return 10 * e;
}

/** Steigungsdreieck mit Δt und Δc */
function triangle(v: View, ax: Axes, t1: number, c1: number, t2: number, c2: number, numbers: boolean): void {
  const g = v.g;
  const x1 = ax.X(t1);
  const y1 = ax.Y(c1);
  const x2 = ax.X(t2);
  const y2 = ax.Y(c2);
  g.save();
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.16 : 0.1);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y1);
  g.lineTo(x2, y2);
  g.closePath();
  g.fill();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 1.6;
  g.setLineDash([4, 3]);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.restore();
  const dt = t2 - t1;
  const dc = c2 - c1;
  const dtText = numbers ? `Δt = ${v.fmt.num(dt, 1)} min` : 'Δt';
  const dcText = numbers ? `Δc = ${v.fmt.num(dc, Math.abs(dc) < 0.1 ? 4 : 3)} mol/L` : 'Δc';
  // bei Δt = 0 gibt es kein Dreieck und keine Beschriftung
  if (Math.abs(x2 - x1) < 2) return;
  const half = measure(v, dtText, 11.5, 600) / 2;
  const lx = Math.max(ax.left + half + 6, Math.min(ax.right - half, (x1 + x2) / 2));
  // liegt das Dreieck dicht über der Zeitachse, stehen beide Angaben darüber
  if (Math.max(y1, y2) > ax.bottom - 30) {
    const wc = measure(v, dcText, 11.5, 600) / 2;
    const cx = Math.max(ax.left + wc + 6, Math.min(ax.right - wc, (x1 + x2) / 2));
    const top = Math.min(y1, y2);
    label(v, dtText, lx, top - 45, { size: 11.5, align: 'center', weight: 600, color: v.th.series[3], halo: true });
    label(v, dcText, cx, top - 30, { size: 11.5, align: 'center', weight: 600, color: v.th.series[3], halo: true });
    return;
  }
  label(v, dtText, lx, y2 > y1 ? y1 - 17 : y1 + 19, { size: 11.5, align: 'center', weight: 600, color: v.th.series[3], halo: true });
  const right = x2 + 11 + measure(v, dcText, 11.5, 600) < ax.right;
  label(v, dcText, right ? x2 + 11 : x2 - 11, (y1 + y2) / 2, { size: 11.5, align: right ? 'left' : 'right', weight: 600, color: v.th.series[3], halo: true });
}

function handle(v: View, ax: Axes, x: number, y: number, text: string, active: boolean, rising: boolean, side: -1 | 1 = -1): void {
  const g = v.g;
  // Lot auf die Zeitachse mit Beschriftung t₁ bzw. t₂
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.setLineDash([3, 3]);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x, y + 8);
  g.lineTo(x, ax.bottom);
  g.stroke();
  g.restore();
  g.save();
  g.beginPath();
  g.arc(x, y, active ? 9 : 7, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.2;
  g.stroke();
  g.restore();
  dot(v, x, y, v.th.text, 3);
  // Name neben dem Punkt, auf der Seite ohne Kurve und Dreieck
  // am rechten Rand links vom Punkt, dicht über der Zeitachse darüber
  const left = (side < 0 || x + 32 > ax.right) && x - 24 > ax.left;
  const up = rising || y > ax.bottom - 30;
  label(v, text, left ? x - 7 : x + 7, up ? y - 13 : y + 15, { size: 12, weight: 700, align: left ? 'right' : 'left', halo: true });
}

function drawSide(v: View, r: Rect, s: RateView): void {
  card(v, r, v.th.series[3]);
  let y = cardTitle(v, r, v.tr(s.how === 'mittel' ? 'meanTitle' : 'instTitle'), v.th.series[3]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const i = s.ref;
  const sp = s.rx.species[i]!;
  const f = equationText(sp.f);
  const t2 = s.how === 'mittel' ? s.t2 : s.t1;
  const rateI = s.how === 'mittel' ? meanRate(s.curve, i, s.t1, t2) : instantRate(s.rx, s.curve, i, s.t1);
  const reactant = sp.nu < 0;
  // Formel mit Zahlen
  if (s.how === 'mittel') {
    const c1 = sampleAt(s.curve, s.t1, (p) => p.c[i]!);
    const c2 = sampleAt(s.curve, t2, (p) => p.c[i]!);
    const lhs = `v(${f}) = ${reactant ? '−' : ''}Δc(${f})/Δt`;
    label(v, lhs, x0, y + 8, { size: 14, weight: 650 });
    y += 22;
    if (s.numbers) {
      const sub = `= ${reactant ? '−' : ''}(${v.fmt.num(c2, 4)} − ${v.fmt.num(c1, 4)}) mol/L / (${v.fmt.num(t2, 1)} − ${v.fmt.num(s.t1, 1)}) min`;
      y += paragraph(v, sub, x0, y, w, { size: 12.5, maxLines: 2 }) + 2;
    }
  } else {
    label(v, `v(${f}) = ${reactant ? '−' : ''}dc(${f})/dt`, x0, y + 8, { size: 14, weight: 650 });
    y += 20;
    label(v, `(${v.tr('tangentSlope')} ${v.tr('atTime', { t: v.fmt.num(s.t1, 1) })})`, x0, y + 6, { size: 12, color: v.th.muted });
    y += 18;
  }
  const vAbs = Math.abs(rateI);
  label(v, s.numbers ? `= ${rateText(v.fmt, vAbs)} mol/(L·min)` : v.tr('slopeWords'), x0, y + 8, { size: 14, weight: 700, color: v.th.series[3] });
  y += 26;
  // Bezogen auf alle Stoffe
  if (!s.simple) {
    label(v, v.tr('perSpecies'), x0, y + 6, { size: 12.5, weight: 650 });
    y += 14;
    const rows = s.rx.species.map((spk, k) => {
      const rk = s.how === 'mittel' ? meanRate(s.curve, k, s.t1, t2) : instantRate(s.rx, s.curve, k, s.t1);
      return [equationText(spk.f), s.numbers ? rateText(v.fmt, rk) : '…', String(spk.nu).replace('-', '−'), s.numbers ? rateText(v.fmt, rk / spk.nu) : '…'];
    });
    y += table(v, x0, y, w, [0, 0.3, 0.6, 0.72], ['', 'Δc/Δt', 'ν', '(1/ν)·Δc/Δt'], rows, { size: 12, rowH: 19, highlight: i, align: ['left', 'right', 'right', 'right'] }) + 4;
    // der Satz nur, wenn er ganz auf die Karte passt
    const need = wrap(v, v.tr('sameRate'), w, 11.5).length;
    if (y + need * 15 <= r.y + r.h - 6) y += paragraph(v, v.tr('sameRate'), x0, y, w, { size: 11.5, color: v.th.muted, lineHeight: 15, maxLines: need }) + 6;
  }
  // Abschnitte gleicher Länge
  const parts = 5;
  const iv = intervalRates(s.curve, s.window, parts);
  const vmax = Math.max(...iv.map((x) => x.v), 1e-12);
  // Abschnittsvergleich nur, wenn Überschrift und mindestens ein Balken ganz passen
  if (y + 2 * 17.25 + 20 > r.y + r.h - 8) return;
  y += paragraph(v, v.tr('intervalsTitle', { f: equationText(s.rx.species[0]!.f) }), x0, y - 2, w, { size: 12.5, weight: 650, maxLines: 2 }) + 2;
  const barH = 13;
  for (const seg of iv) {
    if (y + barH > r.y + r.h - 96) break;
    hbar(v, x0, y, w, barH, seg.v / vmax, withAlpha(speciesColor(v, 0), 0.85), { name: `${v.fmt.num(seg.t1, 0)}–${v.fmt.num(seg.t2, 0)} min`, nameW: 92, value: s.numbers ? rateText(v.fmt, seg.v) : '' });
    y += barH + 5;
  }
  y += 6;
  // Teilchenbild bei t₁
  const boxH = Math.min(86, r.y + r.h - y - 12);
  if (boxH > 50) drawParticleSnapshot(v, { x: x0, y, w, h: boxH }, s);
}

/** Teilchenbild: Anzahl je Stoff ∝ Konzentration bei t₁ (24 Teilchen ≙ größte Startkonzentration) */
function drawParticleSnapshot(v: View, r: Rect, s: RateView): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = v.th.grid;
  g.stroke();
  g.restore();
  label(v, v.tr('snapTitle', { t: v.fmt.num(s.t1, 1) }), r.x + 8, r.y + 10, { size: 11.5, color: v.th.muted });
  const c0 = Math.max(...s.curve[0]!.c);
  const per = 24 / c0;
  let k = 0;
  const inner = { x: r.x + 8, y: r.y + 20, w: r.w - 16, h: r.h - 26 };
  s.rx.species.forEach((sp, i) => {
    const n = Math.round(sampleAt(s.curve, s.t1, (p) => p.c[i]!) * per);
    for (let j = 0; j < n; j++, k++) {
      const hx = (Math.sin((k + 1) * 12.9898) * 43758.5453) % 1;
      const hy = (Math.sin((k + 1) * 78.233) * 12345.678) % 1;
      const x = inner.x + Math.abs(hx) * inner.w;
      const y = inner.y + Math.abs(hy) * inner.h;
      g.beginPath();
      g.arc(x, y, 3.6, 0, Math.PI * 2);
      g.fillStyle = speciesColor(v, i);
      g.fill();
    }
  });
}
