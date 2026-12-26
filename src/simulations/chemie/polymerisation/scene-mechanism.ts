/**
 * Ansicht „Mechanismus“: radikalische Polymerisation Schritt für Schritt.
 * Oben die Edukte mit Halbpfeilen, darunter das Produkt mit neu gebildeten
 * Bindungen; rechts die Liste der Schritte (antippbar), Legende und Gleichung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawProcessThread, mechTiming } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, font, label, loc, paragraph, wrap, type View } from './common';
import { productOf, type MechStep } from './model';
import { drawStructure, fitStructure, formulaText, type StructureStyle, type StructureModel } from './structure';

export interface MechView {
  steps: MechStep[];
  index: number;
  /** 0…1: Pfeile einblenden, dann Produkt zeigen */
  phase: number;
  numbers: boolean;
  simple: boolean;
  /** laufende Zeit in s (Pulsieren) */
  time?: number;
  /** Darstellung der Strukturen */
  model?: StructureModel;
}

export function drawMechanism(v: View, r: Rect, s: MechView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const sideW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.3);
  const main: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: Math.round(r.h * 0.62) } : { x: pad, y: pad, w: r.w - sideW - 3 * pad, h: r.h - 2 * pad };
  const side: Rect = narrow ? { x: pad, y: main.y + main.h + pad, w: sideW, h: r.h - main.h - 3 * pad } : { x: main.x + main.w + pad, y: pad, w: sideW, h: r.h - 2 * pad };
  clipTo(v, main, () => drawStep(v, main, s));
  clipTo(v, side, () => drawList(v, side, s, narrow));
}

function style(v: View, size: number, arrows: boolean, model?: StructureModel): StructureStyle {
  return { size, accent: v.th.series[1]!, fresh: v.th.series[2]!, initiator: v.th.series[3]!, arrows, model };
}

function drawStep(v: View, r: Rect, s: MechView): void {
  const g = v.g;
  const st = s.steps[s.index]!;
  card(v, r, v.th.series[1]);
  let y = cardTitle(v, r, `${s.index + 1}. ${loc(v, st.title)}`, v.th.series[1]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  // Platz für Erklärung (und Gleichung) nach der Zeilenzahl, höchstens 5 Zeilen
  const textLines = Math.min(5, wrap(v, loc(v, st.text), w, 12.5).length);
  const eqLine = !s.simple && s.numbers ? 17 : 0;
  const textH = Math.max(s.simple ? 56 : 74, textLines * 12.5 * 1.38 + eqLine + 10);
  const avail = r.y + r.h - y - textH - 8;
  const rowH = avail / 2;
  // Schrift wächst mit der Bindungslänge; Edukte und Produkt gleich groß
  const bond = Math.min(fitStructure(st.atoms, x0, y, w, rowH - 14, 72).s, fitStructure(productOf(st).atoms, x0, y, w, rowH - 14, 72).s);
  const size = Math.max(11, Math.min(21, bond * 0.42));
  // Edukte mit Halbpfeilen
  label(v, v.tr('educts'), x0, y + 4, { size: 11.5, color: v.th.muted });
  const tm = mechTiming(s.phase);
  const playing = s.phase < 1;
  const pe = fitStructure(st.atoms, x0, y + 10, w, rowH - 14, 72);
  // Übergang: Das Produkt des vorigen Schritts rückt von unten nach oben und wird zum Edukt
  g.save();
  if (playing && s.index > 0) {
    g.globalAlpha = 0.3 + 0.7 * tm.enter;
    g.translate(0, (1 - tm.enter) * rowH);
  }
  drawStructure(v, st.atoms, st.bonds, st.arrows, pe, { ...style(v, size, true, s.model), grow: playing ? tm.grow : 1, flow: playing ? tm.flow : undefined, time: s.time });
  g.restore();
  y += rowH;
  // Reaktionspfeil
  g.save();
  g.strokeStyle = v.th.text;
  g.fillStyle = v.th.text;
  g.lineWidth = 2;
  const cx = r.x + r.w / 2;
  g.beginPath();
  g.moveTo(cx, y - 8);
  g.lineTo(cx, y + 6);
  g.stroke();
  g.beginPath();
  g.moveTo(cx, y + 10);
  g.lineTo(cx - 5, y + 2);
  g.lineTo(cx + 5, y + 2);
  g.closePath();
  g.fill();
  g.restore();
  // Produkt
  if (tm.move > 0) {
    const pr = productOf(st);
    label(v, v.tr('product'), x0, y + 4, { size: 11.5, color: v.th.muted });
    const pp = fitStructure(pr.atoms, x0, y + 10, w, rowH - 14, 72);
    g.save();
    g.globalAlpha = tm.move;
    g.translate(0, -(1 - tm.move) * 22);
    drawStructure(v, pr.atoms, pr.bonds, [], pp, style(v, size, false, s.model));
    g.restore();
  } else if (!playing) label(v, v.tr('pressNext'), cx, y + rowH / 2, { size: 12, color: v.th.muted, align: 'center' });
  y += rowH;
  // Erklärung und Gleichung
  let ty = y + 4;
  ty += paragraph(v, loc(v, st.text), x0, ty, w, { size: 12.5, maxLines: textLines }) + 2;
  if (!s.simple && s.numbers) paragraph(v, `${v.tr('formulaLine')} ${formulaText(st.equation)}`, x0, ty, w, { size: 11.5, color: v.th.muted, maxLines: 1 });
}

function drawList(v: View, r: Rect, s: MechView, narrow: boolean): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  let y = cardTitle(v, r, v.tr('stepsTitle'), v.th.series[0]);
  const x0 = r.x + 12;
  const w = r.w - 24;
  const groups = ['start', 'start', 'grow', 'grow', 'stop'];
  if (narrow) {
    // Schritte als Reihe von Knöpfen; darunter je Phase eine gemeinsame Beschriftung
    // (der Kern zeichnet keine Schrift unter 11 px, „Wachstum“ passt nicht in einen Knopf)
    const gap = 4;
    const n = s.steps.length;
    const stopW = Math.max((w - (n - 1) * gap) / n, measureWidth(v, v.tr('grp_stop'), 11) + 8);
    const bw = (w - (n - 1) * gap - stopW) / (n - 1);
    const xs: number[] = [];
    let bx = x0;
    s.steps.forEach((st, i) => {
      const bwi = i === n - 1 ? stopW : bw;
      xs.push(bx);
      const on = i === s.index;
      g.save();
      g.fillStyle = on ? withAlpha(v.th.series[1]!, 0.25) : withAlpha(v.th.muted, 0.1);
      roundRect(g, bx, y, bwi, 26, 6);
      g.fill();
      g.restore();
      label(v, `${i + 1}`, bx + bwi / 2, y + 13, { size: 13, weight: 700, align: 'center' });
      v.hit(`step${i}`, { x: bx, y, w: bwi, h: 26 }, `${i + 1}. ${loc(v, st.title)}`);
      bx += bwi + gap;
    });
    // Phasen: Klammerlinie unter den Knöpfen und Name
    const spans: [number, number, string][] = [];
    groups.forEach((grp, i) => {
      const last = spans[spans.length - 1];
      if (last && last[2] === grp) last[1] = i;
      else spans.push([i, i, grp]);
    });
    for (const [a, b, grp] of spans) {
      const left = xs[a]! + 2;
      const right = xs[b]! + (b === n - 1 ? stopW : bw) - 2;
      g.save();
      g.strokeStyle = withAlpha(v.th.muted, 0.6);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(left, y + 30);
      g.lineTo(right, y + 30);
      g.stroke();
      g.restore();
      const on = s.index >= a && s.index <= b;
      label(v, fitText(v, v.tr(`grp_${grp}`), right - left, 11), (left + right) / 2, y + 39, { size: 11, color: on ? v.th.text : v.th.muted, weight: on ? 650 : 400, align: 'center' });
    }
    y += 60;
  } else {
    // Schritt-Titel nie kürzen: bei Bedarf mehrzeilig, alle Kacheln gleich hoch (Faden bleibt gleichmäßig)
    const titleLines = Math.max(...s.steps.map((st, i) => wrap(v, `${i + 1}. ${loc(v, st.title)}`, w - 16, 11.5, 650).length));
    const stepH = 44 + (titleLines - 1) * 15;
    drawProcessThread(g, r.x + 6, y - 3, stepH, s.steps.length, s.index, s.phase, v.th.series[1]!, withAlpha(v.th.text, 0.12));
    s.steps.forEach((st, i) => {
      const on = i === s.index;
      const h = stepH;
      g.save();
      g.fillStyle = on ? withAlpha(v.th.series[1]!, 0.2) : withAlpha(v.th.muted, i < s.index ? 0.1 : 0.04);
      roundRect(g, x0, y, w, h - 6, 7);
      g.fill();
      if (on && s.phase < 1) {
        // Fortschritt im aktuellen Schritt
        g.fillStyle = v.th.series[1]!;
        roundRect(g, x0 + 6, y + h - 10, (w - 12) * Math.max(0, Math.min(1, s.phase)), 2.5, 1.25);
        g.fill();
      }
      g.restore();
      label(v, v.tr(`grp_${groups[i]}`), x0 + 8, y + 10, { size: 10.5, color: v.th.muted, weight: 650 });
      paragraph(v, `${i + 1}. ${loc(v, st.title)}`, x0 + 8, y + 16, w - 16, { size: 11.5, weight: on ? 650 : 400 });
      v.hit(`step${i}`, { x: x0, y, w, h: h - 6 }, `${i + 1}. ${loc(v, st.title)}`);
      y += h;
    });
    y += 6;
  }
  // Legende
  const items: [string, () => void][] = [
    [v.tr('legHalf'), () => halfArrowIcon(v, x0, y)],
    [v.tr('legRadical'), () => dotIcon(v, x0, y)],
    [v.tr('legBreak'), () => lineIcon(v, x0, y, v.th.text, [4, 3])],
    [v.tr('legNew'), () => lineIcon(v, x0, y, v.th.series[2]!, [])],
    [v.tr('legInit'), () => boxIcon(v, x0, y)],
  ];
  for (const [text, icon] of items) {
    // lange Einträge brechen um (statt rechts aus der Karte zu laufen)
    const tw = r.x + r.w - 10 - (x0 + 30);
    const n = wrap(v, text, tw, 11.5).length;
    if (y + 18 + (n - 1) * 15 > r.y + r.h - 4) break;
    icon();
    paragraph(v, text, x0 + 30, y - 8, tw, { size: 11.5, color: v.th.muted, lineHeight: 15 });
    y += 19 + (n - 1) * 15;
  }
}

function halfArrowIcon(v: View, x: number, y: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.series[1]!;
  g.fillStyle = v.th.series[1]!;
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(x + 2, y + 4);
  g.quadraticCurveTo(x + 11, y - 8, x + 20, y + 2);
  g.stroke();
  g.beginPath();
  g.moveTo(x + 22, y + 4);
  g.lineTo(x + 14, y + 1);
  g.lineTo(x + 16, y - 3);
  g.closePath();
  g.fill();
  g.restore();
}
function dotIcon(v: View, x: number, y: number): void {
  const g = v.g;
  label(v, 'C', x + 8, y, { size: 13, weight: 650, align: 'center' });
  g.save();
  g.fillStyle = v.th.series[1]!;
  g.beginPath();
  g.arc(x + 17, y - 6, 2.8, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
function lineIcon(v: View, x: number, y: number, color: string, dash: number[]): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = dash.length ? 1.8 : 2.6;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x + 2, y);
  g.lineTo(x + 22, y);
  g.stroke();
  g.restore();
}
function boxIcon(v: View, x: number, y: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.3 : 0.2);
  roundRect(g, x + 1, y - 7, 22, 14, 4);
  g.fill();
  g.restore();
  label(v, 'R', x + 12, y, { size: 11, weight: 650, align: 'center' });
}

/** Text auf Breite kürzen (mit Punkt am Ende), damit schmale Kästchen nicht überlaufen */
function fitText(v: View, text: string, width: number, size: number): string {
  if (measureWidth(v, text, size) <= width) return text;
  let t = text;
  while (t.length > 2 && measureWidth(v, `${t}.`, size) > width) t = t.slice(0, -1);
  return `${t}.`;
}

function measureWidth(v: View, text: string, size: number): number {
  v.g.save();
  v.g.font = font(v, size);
  const w = v.g.measureText(text).width;
  v.g.restore();
  return w;
}
