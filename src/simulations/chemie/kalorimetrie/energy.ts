/**
 * Energie-Darstellungen: Enthalpiediagramm mit System und Umgebung (Wärmepfeil),
 * waagerechte Balken für ΔrH aller Vorgänge (je mol oder je g, antippbar) und
 * Wärmebilanz des Mischversuchs (abgegeben gegen aufgenommen).
 */
import { drawArrowHead, drawCard, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawEnergyDiagram, mixColor, type ChemTheme, type EnergyStage } from '../../../sim-core/chem';
import type { EnergyEntry, MixingResult } from './model';
import type { Box, Hit, Lang } from './util';

/**
 * Stufen für das Diagramm: Edukte, Übergangszustand (nur angedeutet), Produkte.
 * Die Höhe des Übergangszustands ist schematisch (kein Messwert).
 */
export function enthalpyStages(dH: number, lang: Lang): EnergyStage[] {
  const de = lang === 'de';
  const top = Math.max(0, dH) + Math.max(20, Math.abs(dH) * 0.35);
  return [
    { kind: 'state', energy: 0, label: { de: 'Edukte', en: 'Reactants' } },
    { kind: 'ts', energy: top },
    { kind: 'state', energy: dH, label: { de: de ? 'Produkte' : 'Products', en: 'Products' } },
  ];
}

/**
 * Enthalpiediagramm mit Kasten „System“ und Pfeil zur bzw. von der „Umgebung“.
 * `hide` verdeckt den Zahlenwert.
 */
export function drawEnthalpyPanel(g: CanvasRenderingContext2D, t: ChemTheme, lang: Lang, box: Box, o: { dH: number; title: string; hide: boolean }): void {
  const de = lang === 'de';
  drawCard(g, box, t);
  subText(g, o.title, box.x + 13, box.y + 17, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const side = Math.min(150, box.w * 0.3);
  const diag = { x: box.x + 8, y: box.y + 32, w: box.w - side - 34, h: box.h - 40 };
  if (diag.w > 120 && diag.h > 90) drawEnergyDiagram(g, diag, { stages: enthalpyStages(o.dH, lang), theme: t, lang, showEa: false, showDeltaH: true, unit: o.hide ? undefined : 'kJ/mol' });
  // System und Umgebung
  const sx = box.x + box.w - side - 6;
  const sy = box.y + 40;
  const sh = Math.min(box.h - 60, 150);
  const exo = o.dH < 0;
  const warm = t.series[1]!;
  const cold = t.series[0]!;
  g.save();
  g.fillStyle = withAlpha(exo ? warm : cold, t.dark ? 0.16 : 0.1);
  roundRect(g, sx, sy, side, sh, 10);
  g.fill();
  g.strokeStyle = withAlpha(exo ? warm : cold, 0.7);
  g.lineWidth = 1.2;
  g.stroke();
  const envLong = de ? 'Umgebung (Wasser)' : 'Surroundings (water)';
  g.font = `600 11px ${t.font}`;
  subText(g, g.measureText(envLong).width <= side - 8 ? envLong : de ? 'Umgebung' : 'Surroundings', sx + side / 2, sy + 14, { size: 11, family: t.font, weight: 600, color: t.muted });
  // Wirkung in einer oder zwei Zeilen; der Kasten „System“ liegt darüber
  const effect = exo ? (de ? 'Wasser wird warm' : 'water warms up') : de ? 'Wasser kühlt ab' : 'water cools down';
  g.font = `600 11px ${t.font}`;
  const two = g.measureText(effect).width > side - 6;
  const textTop = sy + sh - (two ? 38 : 25);
  const bx = sx + side * 0.22;
  const bw = side * 0.56;
  const bh = Math.max(32, Math.min(sh * 0.36, textTop - sy - 48));
  const by = Math.min(sy + sh * 0.38, textTop - 10 - bh);
  g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.08) : '#ffffff';
  roundRect(g, bx, by, bw, bh, 8);
  g.fill();
  g.strokeStyle = withAlpha(t.text, 0.6);
  g.stroke();
  subText(g, de ? 'System' : 'System', bx + bw / 2, by + bh / 2 - 7, { size: 11.5, family: t.font, weight: 700, color: t.text, baseline: 'middle' });
  subText(g, de ? '(Stoffe)' : '(substances)', bx + bw / 2, by + bh / 2 + 8, { size: 11, family: t.font, color: t.muted, baseline: 'middle' });
  // Wärmepfeile: exotherm nach außen, endotherm nach innen
  const col = exo ? warm : cold;
  g.strokeStyle = col;
  g.lineWidth = 2.5;
  for (const dir of [-1, 1]) {
    const x0 = dir < 0 ? bx : bx + bw;
    const x1 = dir < 0 ? sx + 6 : sx + side - 6;
    const y = by + bh / 2;
    const [a, b] = exo ? [x0, x1] : [x1, x0];
    g.beginPath();
    g.moveTo(a, y);
    g.lineTo(b - Math.sign(b - a) * 6, y);
    g.stroke();
    drawArrowHead(g, b, y, b > a ? 0 : Math.PI, 8, col);
  }
  subText(g, de ? 'Wärme' : 'heat', bx + bw / 2, by - 10, { size: 11, family: t.font, weight: 700, color: col });
  subText(g, exo ? (de ? 'exotherm:' : 'exothermic:') : de ? 'endotherm:' : 'endothermic:', sx + side / 2, textTop, { size: 11, family: t.font, weight: 700, color: col });
  const words = effect.split(' ');
  const lines = two ? [words[0]!, words.slice(1).join(' ')] : [effect];
  lines.forEach((ln, i) => subText(g, ln, sx + side / 2, textTop + 13 * (i + 1), { size: 11, family: t.font, weight: 600, color: col }));
  g.restore();
}

/**
 * Balken für ΔrH aller Vorgänge (links negativ, rechts positiv). `perGram`
 * schaltet auf kJ/g (Vorgänge ohne einzelnen Stoff fehlen dann). Gibt die
 * antippbaren Zeilen zurück.
 */
export function drawEnthalpyBars(g: CanvasRenderingContext2D, t: ChemTheme, lang: Lang, box: Box, o: { entries: readonly EnergyEntry[]; perGram: boolean; selected: string; hide: boolean; title: string }): Hit[] {
  drawCard(g, box, t);
  subText(g, o.title, box.x + 13, box.y + 17, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const rows = o.entries.filter((e) => !o.perGram || e.perGram !== null);
  const value = (e: EnergyEntry) => (o.perGram ? e.perGram! : e.perMol);
  const max = Math.max(1, ...rows.map((e) => Math.abs(value(e))));
  const nameW = Math.min(150, box.w * 0.3);
  const left = box.x + 12 + nameW;
  const right = box.x + box.w - 14;
  const top = box.y + 34;
  const rowH = Math.min(26, (box.y + box.h - 10 - top) / Math.max(1, rows.length));
  const hasPos = rows.some((e) => value(e) > 0);
  const zero = hasPos ? left + (right - left) * 0.72 : right - 40;
  const scale = (zero - left - 4) / max;
  const posScale = hasPos ? Math.min(scale, (right - zero - 50) / Math.max(1e-9, Math.max(...rows.map((e) => Math.max(0, value(e)))))) : scale;
  const hits: Hit[] = [];
  const size = Math.max(9.5, Math.min(11.5, rowH * 0.48));
  g.save();
  g.strokeStyle = withAlpha(t.axis, 0.6);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(zero, top - 4);
  g.lineTo(zero, top + rows.length * rowH);
  g.stroke();
  rows.forEach((e, i) => {
    const y = top + i * rowH;
    const v = value(e);
    const sel = e.key === o.selected;
    if (sel) {
      g.fillStyle = withAlpha(t.series[3]!, t.dark ? 0.16 : 0.1);
      roundRect(g, box.x + 6, y + 1, box.w - 12, rowH - 2, 6);
      g.fill();
    }
    subText(g, e.name[lang], box.x + 14, y + rowH / 2, { size, family: t.font, weight: sel ? 700 : 600, color: t.text, align: 'left', baseline: 'middle' });
    const w = v < 0 ? -v * scale : v * posScale;
    const x = v < 0 ? zero - w : zero;
    const color = v < 0 ? t.series[1]! : t.series[0]!;
    g.fillStyle = withAlpha(color, sel ? 0.95 : 0.7);
    roundRect(g, x, y + rowH * 0.22, Math.max(2, w), rowH * 0.56, 3);
    g.fill();
    if (!o.hide) {
      const label = formatNumber(v, lang, { decimals: o.perGram ? 2 : Math.abs(v) >= 100 ? 0 : 1, signed: true });
      subText(g, label, v < 0 ? x - 4 : x + w + 4, y + rowH / 2, { size: size - 0.5, family: t.font, weight: 600, color: t.muted, align: v < 0 ? 'right' : 'left', baseline: 'middle', halo: t.bg, haloWidth: 2 });
    }
    hits.push({ id: `ex:${e.key}`, label: e.name[lang], rect: { x: box.x + 6, y, w: box.w - 12, h: rowH } });
  });
  subText(g, o.perGram ? 'kJ/g' : 'kJ/mol', right, top - 12, { size: 10.5, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
  g.restore();
  return hits;
}

/** Wärmebilanz des Mischversuchs: abgegebene Wärme gegen Aufnahme durch kaltes Wasser und Kalorimeter. */
export function drawHeatBalance(g: CanvasRenderingContext2D, t: ChemTheme, lang: Lang, box: Box, o: { result: MixingResult; hide: boolean; preview?: boolean; title: string }): void {
  const de = lang === 'de';
  drawCard(g, box, t);
  subText(g, o.title, box.x + 13, box.y + 17, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const r = o.result;
  const calo = Math.max(0, r.released - r.absorbed);
  const max = Math.max(1, r.released);
  const left = box.x + 16;
  const right = box.x + box.w - 16;
  const barH = Math.min(48, (box.h - 70 - (o.preview ? 16 : 0)) / 2.6);
  const y1 = box.y + 40;
  const y2 = y1 + barH + 28;
  if (y2 + barH > box.y + box.h) return;
  const W = (v: number) => (v / max) * (right - left);
  const k = o.preview ? 0.35 : 1;
  g.save();
  g.fillStyle = withAlpha(t.series[1]!, 0.8 * k);
  roundRect(g, left, y1, W(r.released), barH, 4);
  g.fill();
  // Vor dem Versuch ungeteilt: Die Aufteilung ist das Ergebnis
  g.fillStyle = o.preview ? withAlpha(t.muted, 0.18) : withAlpha(t.series[0]!, 0.8);
  roundRect(g, left, y2, W(o.preview ? r.released : r.absorbed), barH, 4);
  g.fill();
  if (!o.preview) {
    g.fillStyle = withAlpha(t.series[3]!, 0.85);
    roundRect(g, left + W(r.absorbed), y2, Math.max(2, W(calo)), barH, 4);
    g.fill();
  }
  const fmt = (v: number) => (o.hide ? '?' : `${formatNumber(v, lang, { decimals: 0 })} J`);
  subText(g, `${de ? 'abgegeben (warmes Wasser)' : 'released (warm water)'}: ${fmt(r.released)}`, left + 4, y1 - 9, { size: 11, family: t.font, weight: 600, color: t.series[1]!, align: 'left', baseline: 'middle' });
  subText(g, `${de ? 'kaltes Wasser' : 'cold water'}: ${fmt(r.absorbed)}  ·  ${de ? 'Kalorimeter' : 'calorimeter'}: ${fmt(calo)}`, left + 4, y2 - 9, { size: 11, family: t.font, weight: 600, color: t.text, align: 'left', baseline: 'middle' });
  if (o.preview && y2 + barH + 16 < box.y + box.h) previewNote(g, t, lang, left, y2 + barH + 13);
  g.restore();
}

/**
 * Wärmebilanz der Verbrennung: frei werdende Wärme (Tabellenwert) gegen die
 * Wärme im Wasser bzw. in der Bombe; der Rest geht an Luft, Dose und Stativ.
 */
export function drawBurnBalance(g: CanvasRenderingContext2D, t: ChemTheme, lang: Lang, box: Box, o: { released: number; absorbed: number; bomb: boolean; hide: boolean; preview?: boolean; title: string }): void {
  const de = lang === 'de';
  if (box.h < 90) return;
  drawCard(g, box, t);
  subText(g, o.title, box.x + 13, box.y + 17, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const left = box.x + 16;
  const right = box.x + box.w - 16;
  const barH = Math.min(48, (box.h - 76 - (o.preview ? 18 : 0)) / 2.4);
  const y1 = box.y + 46;
  const y2 = y1 + barH + 30;
  if (y2 + barH > box.y + box.h - 4) return;
  const max = Math.max(1e-9, o.released);
  const W = (v: number) => (Math.max(0, v) / max) * (right - left);
  const lost = Math.max(0, o.released - o.absorbed);
  const k = o.preview ? 0.35 : 1;
  g.save();
  g.fillStyle = withAlpha(t.series[1]!, 0.8 * k);
  roundRect(g, left, y1, W(o.released), barH, 4);
  g.fill();
  // Vor dem Versuch ungeteilt: Die Aufteilung ist das Ergebnis
  g.fillStyle = o.preview ? withAlpha(t.muted, 0.18) : withAlpha(t.series[0]!, 0.8);
  roundRect(g, left, y2, W(o.preview ? o.released : o.absorbed), barH, 4);
  g.fill();
  if (!o.preview && lost > 0.001 * o.released) {
    g.fillStyle = withAlpha(t.muted, 0.35);
    roundRect(g, left + W(o.absorbed), y2, W(lost), barH, 4);
    g.fill();
  }
  const kj = (v: number) => (o.hide ? '?' : `${formatNumber(v, lang, { decimals: 2, fixed: true })} kJ`);
  subText(g, `${de ? 'frei bei der Verbrennung (Tabellenwert)' : 'released by combustion (table value)'}: ${kj(o.released)}`, left + 2, y1 - 10, { size: 11, family: t.font, weight: 600, color: t.series[1]!, align: 'left', baseline: 'middle' });
  const second = o.bomb ? `${de ? 'in der Bombe gemessen' : 'measured in the bomb'}: ${kj(o.absorbed)}` : `${de ? 'im Wasser' : 'in the water'}: ${kj(o.absorbed)}  ·  ${de ? 'an Luft, Dose, Stativ' : 'to air, can, stand'}: ${kj(lost)}`;
  // zu lange Zeile (Handy) in zwei Zeilen teilen
  g.font = `600 11px ${t.font}`;
  const parts = g.measureText(second).width > box.w - 28 ? second.split('  ·  ') : [second];
  parts.forEach((part, i) => subText(g, part, left + 2, y2 - 10 - (parts.length - 1 - i) * 13, { size: 11, family: t.font, weight: 600, color: t.text, align: 'left', baseline: 'middle' }));
  if (o.preview && y2 + barH + 18 < box.y + box.h) previewNote(g, t, lang, left, y2 + barH + 14);
  g.restore();
}

/** Hinweis unter blassen Balken. */
function previewNote(g: CanvasRenderingContext2D, t: ChemTheme, lang: Lang, x: number, y: number): void {
  subText(g, lang === 'de' ? 'blass: Vorschau vor dem Versuch' : 'faint: preview before the experiment', x, y, { size: 11, family: t.font, weight: 500, color: t.muted, align: 'left', baseline: 'middle' });
}
