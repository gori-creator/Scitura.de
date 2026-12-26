/**
 * Ansicht „Teilchen“: zwei Teilchenkästen nebeneinander, links die
 * Ausgangslage, rechts ein geänderter Faktor (Konzentration, Temperatur,
 * Zerteilungsgrad). Zähler für Stöße und wirksame Stöße, dazu die Zahl der
 * Produktteilchen über der Zeit.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, label, measure, paragraph, polyline, table, ticks, wrap, type View } from './common';
import { BOX_H, BOX_W, collisionRatio, effectiveFraction, RADIUS, T_BASE, T_HOT, type Reactor, type Scenario } from './particles';

export interface PartView {
  sc: Scenario;
  left: Reactor;
  right: Reactor;
  /** Länge der Zeitachse (s) */
  tMax: number;
  numbers: boolean;
  simple: boolean;
}

export function drawParticles(v: View, r: Rect, s: PartView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  // gestapelt: die Statistikkarte bekommt, was Tabelle und Erklärung brauchen (Kästen mindestens 32 % der Höhe)
  // schmale Fläche (Handy): beide Kästen nebeneinander, sonst wären sie nur fingerhoch
  const phone = narrow && r.w < 520;
  const topH = phone ? Math.max(190, Math.min(Math.round(r.h * 0.4), r.h - 3 * pad - 4 - statsNeed(v, r.w - 2 * pad, s))) : narrow ? Math.min(560, Math.max(Math.round(r.h * 0.32), Math.min(Math.round(r.h * 0.6), r.h - 3 * pad - 4 - statsNeed(v, r.w - 2 * pad, s)))) : Math.round(r.h * 0.47);
  const boxes: Rect[] = narrow && !phone
    ? [
        { x: pad, y: pad, w: r.w - 2 * pad, h: (topH - pad) / 2 },
        { x: pad, y: pad + (topH - pad) / 2 + pad, w: r.w - 2 * pad, h: (topH - pad) / 2 },
      ]
    : [
        { x: pad, y: pad, w: (r.w - 3 * pad) / 2, h: topH },
        { x: pad + (r.w - 3 * pad) / 2 + pad, y: pad, w: (r.w - 3 * pad) / 2, h: topH },
      ];
  const titles = [v.tr('boxBase'), v.tr(`box_${s.sc}`)];
  [s.left, s.right].forEach((rx, i) => clipTo(v, boxes[i]!, () => drawBox(v, boxes[i]!, rx, titles[i]!, i === 0 ? v.th.muted : v.th.series[3]!)));
  const bottom: Rect = { x: pad, y: pad + topH + pad + (narrow ? 4 : 0), w: r.w - 2 * pad, h: r.h - topH - 3 * pad - (narrow ? 4 : 0) };
  clipTo(v, bottom, () => drawStats(v, bottom, s, narrow));
}

/** Texte unter der Tabelle: Erwartung im Modell (nur vertieft) und Erklärung */
function statsTexts(v: View, s: PartView): { exp: string; explain: string } {
  let exp = '';
  if (s.numbers && !s.simple) {
    if (s.sc === 'temp') exp = v.tr('expTemp', { c: v.fmt.num(collisionRatio(T_BASE, T_HOT), 2), f1: v.fmt.num(effectiveFraction(T_BASE) * 100, 1), f2: v.fmt.num(effectiveFraction(T_HOT) * 100, 1), r: v.fmt.num(collisionRatio(T_BASE, T_HOT) * (effectiveFraction(T_HOT) / effectiveFraction(T_BASE)), 1) });
    else if (s.sc === 'konz') exp = v.tr('expConc');
    else exp = v.tr('expSurf');
  }
  return { exp, explain: v.tr(`explain_${s.sc}`) };
}

/** Höhe der Statistikkarte am Handy: Titel, kleines Diagramm, Tabelle, Texte in 11 px */
function statsNeed(v: View, cardW: number, s: PartView): number {
  const w = cardW - 32;
  const t = statsTexts(v, s);
  return 40 + 110 + 8 + 3 * 20 + 8 + (t.exp ? wrap(v, t.exp, w, 11, 600).length * 15 + 6 : 0) + wrap(v, t.explain, w, 11).length * 15 + 12;
}

function drawBox(v: View, r: Rect, rx: Reactor, title: string, accent: string): void {
  const g = v.g;
  card(v, r, accent);
  let size = 14;
  while (size > 11 && measure(v, title, size, 650) > r.w - 28) size -= 0.5;
  const y = cardTitle(v, r, size === 14 ? title : '', accent);
  if (size < 14) label(v, title, r.x + 22, r.y + 21, { size, weight: 650 });
  // Zähler: passt er nicht in eine Zeile, steht jede Angabe für sich
  const eff = rx.collisions ? (100 * rx.effective) / rx.collisions : 0;
  const text = v.tr('boxCount', { n: rx.collisions, e: rx.effective, p: v.fmt.num(eff, 0), c: rx.count(2) });
  const lines = measure(v, text, 12, 600) <= r.w - 16 ? [text] : text.split(' · ');
  const area: Rect = { x: r.x + 8, y, w: r.w - 16, h: r.y + r.h - y - 16 - lines.length * 14 };
  const k = Math.min(area.w / BOX_W, area.h / BOX_H);
  const bw = BOX_W * k;
  const bh = BOX_H * k;
  const bx = area.x + (area.w - bw) / 2;
  const by = area.y + (area.h - bh) / 2;
  g.save();
  roundRect(g, bx, by, bw, bh, 6);
  g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.08 : 0.06);
  g.fill();
  g.strokeStyle = withAlpha(v.th.axis, 0.7);
  g.lineWidth = 1.5;
  g.stroke();
  g.clip();
  const colors = [v.th.series[1]!, v.th.series[0]!, v.th.series[2]!];
  for (const p of rx.particles) {
    const x = bx + p.x * k;
    const yy = by + p.y * k;
    const rr = RADIUS * k * (p.kind === 2 ? 1.25 : 1);
    if (p.hit === 2 && p.flash < 0.45) {
      g.beginPath();
      g.arc(x, yy, rr * (1.6 + p.flash * 2), 0, Math.PI * 2);
      g.fillStyle = withAlpha(v.th.series[4]!, 0.45 * (1 - p.flash / 0.45));
      g.fill();
    } else if (p.hit === 1 && p.flash < 0.2) {
      g.beginPath();
      g.arc(x, yy, rr * 1.45, 0, Math.PI * 2);
      g.strokeStyle = withAlpha(v.th.text, 0.5 * (1 - p.flash / 0.2));
      g.lineWidth = 1.5;
      g.stroke();
    }
    if (p.fixed) {
      g.fillStyle = colors[1]!;
      g.fillRect(x - rr, yy - rr, rr * 2, rr * 2);
      g.strokeStyle = withAlpha(v.th.bg, 0.8);
      g.lineWidth = 1;
      g.strokeRect(x - rr, yy - rr, rr * 2, rr * 2);
    } else drawSphere(g, x, yy, rr, colors[p.kind]!, { dark: v.th.dark });
  }
  g.restore();
  // Zähler unter dem Kasten
  lines.forEach((ln, i) => label(v, ln, r.x + r.w / 2, r.y + r.h - 15 - (lines.length - 1 - i) * 14, { size: lines.length > 1 ? 11 : 12, align: 'center', weight: 600 }));
}

function drawStats(v: View, r: Rect, s: PartView, narrow: boolean): void {
  card(v, r, v.th.series[2]);
  let y = cardTitle(v, r, v.tr('partStats'), v.th.series[2]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const plotW = narrow ? w : Math.min(w * 0.46, 420);
  const tt = statsTexts(v, s);
  const textH = (tt.exp ? wrap(v, tt.exp, w, 11, 600).length * 15 + 6 : 0) + wrap(v, tt.explain, w, 11).length * 15;
  const plotH = narrow ? Math.max(110, Math.min(170, r.y + r.h - y - 10 - (3 * 20 + 8 + 8 + textH))) : r.y + r.h - y - 10;
  const nMax = Math.max(4, s.left.count(0) + s.left.count(2), s.right.count(0) + s.right.count(2), s.left.o.nB, s.right.o.nB);
  const ax = axes(v, { x: x0 - 6, y, w: plotW, h: plotH }, { x1: s.tMax, y1: nMax, xTicks: ticks(s.tMax, 4), yTicks: ticks(nMax, 4), xLabel: 't in s', yLabel: v.tr('productAxis'), yFmt: (n) => v.fmt.num(n, 0) });
  polyline(v, ax, s.left.history, v.th.muted, { width: 2.2 });
  polyline(v, ax, s.right.history, v.th.series[3]!, { width: 2.8 });
  const tx = narrow ? x0 : x0 + plotW + 14;
  let ty = narrow ? y + plotH + 8 : y;
  const tw = narrow ? w : w - plotW - 14;
  const rows = [s.left, s.right].map((rx, i) => [i === 0 ? v.tr('boxBaseShort') : v.tr('boxChangedShort'), String(rx.collisions), String(rx.effective), String(rx.count(2))]);
  ty += table(v, tx, ty, tw, [0, 0.4, 0.62, 0.82], ['', v.tr('colColl'), v.tr('colEff'), v.tr('colProd')], rows, { size: 12, rowH: 20, align: ['left', 'right', 'right', 'right'] }) + 8;
  // Erwartung im Modell
  if (tt.exp) ty += paragraph(v, tt.exp, tx, ty, tw, { size: 12, color: v.th.series[2], weight: 600, lineHeight: 15, maxLines: wrap(v, tt.exp, tw, 11, 600).length }) + 6;
  const maxLines = Math.max(1, Math.floor((r.y + r.h - ty - 8) / 15));
  paragraph(v, tt.explain, tx, ty, tw, { size: 11.5, lineHeight: 15, color: v.th.muted, maxLines, whole: true });
}
