/** Ansicht „Kartoffel-Versuch“: sechs Becher, Wiegen vorher und nachher, Diagramm mit Ausgleichsgerade. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, measure, T, type BioView } from '../../../sim-core/bio';
import { dots, liquid, textCard } from './common';
import { fitLine, potatoRun, type Stick } from './model';

export interface PotatoState {
  trial: number;
  minutes: number;
  line: boolean;
  hide: boolean;
}

function beaker(v: BioView, r: Rect, stick: Stick, minutes: number): void {
  const g = v.g;
  const th = v.th;
  const b: Rect = { x: r.x + r.w * 0.04, y: r.y + 22, w: r.w * 0.92, h: r.h - 22 - 40 };
  const level = b.y + b.h * 0.2;
  // Lösung
  g.save();
  roundRect(g, b.x + b.w * 0.07, level, b.w * 0.86, b.y + b.h - level - 4, 5);
  g.fillStyle = liquid(v, 1.1);
  g.fill();
  g.clip();
  dots(v, { x: b.x + b.w * 0.07, y: level, w: b.w * 0.86, h: b.y + b.h - level - 4 }, Math.round(stick.c * b.w * 0.75), 3 + Math.round(stick.c * 10), 2.2);
  g.restore();
  // Stäbchen: Größe folgt der Masse (deutlich übertrieben dargestellt)
  const f = stick.change / 100;
  const sh = Math.min(b.h * 0.74, b.h * 0.58 * (1 + f * 0.8));
  const sw = Math.max(8, b.w * 0.2 * (1 + f * 1.4));
  const sx = b.x + b.w / 2 - sw / 2;
  const sy = b.y + b.h - 8 - sh;
  const flesh = mixColor(th.series[3]!, '#ffec8a', 0.78);
  const grad = g.createLinearGradient(sx, 0, sx + sw, 0);
  grad.addColorStop(0, mixColor(flesh, '#000000', 0.16));
  grad.addColorStop(0.35, mixColor(flesh, '#ffffff', 0.35));
  grad.addColorStop(1, mixColor(flesh, '#000000', 0.22));
  g.fillStyle = grad;
  // schlaffe Stäbchen biegen sich
  const bend = Math.max(0, -f) * sw * 2.2;
  g.beginPath();
  g.moveTo(sx, sy + 3);
  g.quadraticCurveTo(sx + sw / 2, sy - 2, sx + sw, sy + 3);
  g.quadraticCurveTo(sx + sw + bend, sy + sh / 2, sx + sw, sy + sh);
  g.lineTo(sx, sy + sh);
  g.quadraticCurveTo(sx + bend, sy + sh / 2, sx, sy + 3);
  g.closePath();
  g.fill();
  g.strokeStyle = mixColor(flesh, '#000000', 0.4);
  g.lineWidth = 1.2;
  g.stroke();
  const img = v.image('beaker');
  if (img) g.drawImage(img, b.x, b.y, b.w, b.h);
  else {
    g.strokeStyle = withAlpha(th.text, 0.55);
    g.lineWidth = 2;
    roundRect(g, b.x + 2, b.y, b.w - 4, b.h, 8);
    g.stroke();
  }
  const cx = r.x + r.w / 2;
  label(v, `${v.fmt.num(stick.c, 1)} mol/L`, cx, r.y + 9, { size: 13, weight: 700, align: 'center' });
  label(v, `${v.fmt.num(stick.before, 2)} g → ${minutes > 0 ? `${v.fmt.num(stick.after, 2)} g` : '?'}`, cx, r.y + r.h - 29, { size: r.w < 120 ? 11 : 12, align: 'center' });
  if (minutes > 0) {
    const up = stick.change >= 0;
    label(v, `${up ? '+' : ''}${v.fmt.num(stick.change, 1)} %`, cx, r.y + r.h - 11, { size: 14, weight: 750, align: 'center', color: up ? th.series[2] : th.series[1] });
  }
}

function chart(v: BioView, r: Rect, sticks: Stick[], s: PotatoState): void {
  const g = v.g;
  const th = v.th;
  card(v, r, th.series[0]);
  const top = cardTitle(v, r, T(v, 'Massenänderung in %', 'Mass change in %'), th.series[0]);
  const p: Rect = { x: r.x + 46, y: top + 2, w: r.w - 62, h: r.y + r.h - top - 36 };
  if (p.h < 40) return;
  const X = (c: number) => p.x + (c / 0.55) * p.w;
  const Y = (y: number) => p.y + p.h / 2 - (y / 28) * (p.h / 2);
  for (const t of [-20, -10, 0, 10, 20]) {
    g.strokeStyle = withAlpha(th.text, t === 0 ? 0.75 : 0.13);
    g.lineWidth = t === 0 ? 1.6 : 1;
    g.beginPath();
    g.moveTo(p.x, Y(t));
    g.lineTo(p.x + p.w, Y(t));
    g.stroke();
    label(v, `${t > 0 ? '+' : ''}${v.fmt.num(t, 0)}`, p.x - 6, Y(t), { size: 11, align: 'right', color: th.muted });
  }
  for (const st of sticks) label(v, v.fmt.num(st.c, 1), X(st.c), p.y + p.h + 10, { size: 11, align: 'center', color: th.muted });
  label(v, T(v, 'Saccharose in mol/L', 'sucrose in mol/L'), p.x + p.w / 2, p.y + p.h + 25, { size: 11.5, align: 'center', color: th.muted });
  if (s.minutes <= 0) {
    label(v, T(v, 'Lege zuerst die Stäbchen ein.', 'Put the sticks in first.'), p.x + p.w / 2, Y(14), { size: 13, align: 'center', color: th.muted, halo: true });
    return;
  }
  const fit = fitLine(sticks);
  if (s.line) {
    g.strokeStyle = th.series[4]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(X(0), Y(fit.n));
    g.lineTo(X(0.52), Y(fit.n + fit.m * 0.52));
    g.stroke();
  }
  for (const st of sticks) {
    g.fillStyle = st.change >= 0 ? th.series[2]! : th.series[1]!;
    g.strokeStyle = th.bg;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X(st.c), Y(st.change), 6, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  if (s.line && !s.hide && fit.zero !== null) {
    g.fillStyle = th.series[4]!;
    g.beginPath();
    g.arc(X(fit.zero), Y(0), 5, 0, Math.PI * 2);
    g.fill();
    const name = T(v, `isotonisch ≈ ${v.fmt.num(fit.zero, 2)} mol/L`, `isotonic ≈ ${v.fmt.num(fit.zero, 2)} mol/L`);
    label(v, name, Math.min(X(fit.zero) + 8, p.x + p.w - 14 - measure(v, name, 12.5, 700)), Y(9), { size: 12.5, weight: 700, color: th.series[4], halo: true });
  }
}

export function drawPotatoView(v: BioView, r: Rect, s: PotatoState): void {
  const th = v.th;
  const sticks = potatoRun(s.trial, s.minutes);
  const narrow = r.w < 620;
  const cols = narrow ? 3 : 6;
  const rowH = narrow ? Math.min(165, r.h * 0.22) : Math.min(260, r.h * 0.46);
  const cw = (r.w - 20) / cols;
  sticks.forEach((st, i) => beaker(v, { x: r.x + 10 + (i % cols) * cw + 2, y: r.y + 8 + Math.floor(i / cols) * (rowH + 8), w: cw - 4, h: rowH }, st, s.minutes));
  const y = r.y + 8 + Math.ceil(6 / cols) * (rowH + 8);
  const bottom = r.y + r.h - 10;
  const sideW = narrow ? r.w - 20 : Math.min(290, r.w * 0.32);
  const chartR: Rect = narrow ? { x: r.x + 10, y, w: r.w - 20, h: Math.min(280, (bottom - y) * 0.68) } : { x: r.x + 10, y, w: r.w - sideW - 30, h: bottom - y };
  chart(v, chartR, sticks, s);
  const tr: Rect = narrow ? { x: r.x + 10, y: chartR.y + chartR.h + 10, w: sideW, h: bottom - chartR.y - chartR.h - 10 } : { x: chartR.x + chartR.w + 10, y, w: sideW, h: bottom - y };
  if (tr.h > 45) {
    const body = s.hide
      ? [T(v, 'Bei welcher Konzentration ändert sich die Masse nicht? Lies sie aus dem Diagramm ab.', 'At which concentration does the mass not change? Read it from the chart.')]
      : [
          T(v, 'Mehr Masse: Wasser ging netto in die Zellen. Weniger Masse: Wasser ging netto hinaus.', 'More mass: water moved into the cells on balance. Less mass: water moved out.'),
          T(v, 'Wo die Gerade die Null schneidet, ist die Lösung isotonisch zum Zellsaft.', 'Where the line crosses zero the solution is isotonic with the cell sap.'),
          T(v, 'Modellwerte: Echte Kartoffeln streuen.', 'Model values: real potatoes vary.'),
        ];
    textCard(v, tr, T(v, `Nach ${v.fmt.num(s.minutes, 0)} Minuten`, `After ${v.fmt.num(s.minutes, 0)} minutes`), body, th.series[5]!);
  }
}
