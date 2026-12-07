/**
 * Potenzialleitern: senkrechte E-Achse mit allen möglichen Reaktionen an
 * Kathode und Anode (Ansicht „Abscheidung“) und mit den Metallen der
 * Raffination zwischen Anoden- und Kathodenpotenzial.
 *
 * Kathode links: Reduktion; das Abscheidungspotenzial liegt um die
 * Überspannung tiefer (Pfeil nach unten). Anode rechts: Oxidation; das
 * Abscheidungspotenzial liegt um die Überspannung höher (Pfeil nach oben).
 * Es läuft an der Kathode die Reaktion mit dem höchsten, an der Anode die mit
 * dem tiefsten Abscheidungspotenzial ab; der Abstand ist die Zersetzungsspannung.
 */
import { drawArrowHead, drawCard, formatNumber, subText, withAlpha } from '../../../sim-core';
import { mixColor, redoxRoleColors, type ChemTheme } from '../../../sim-core/chem';
import type { ElectrodeReaction, ElectrolysisResult, RefineMetalData } from './model';
import type { Box, Lang } from './util';

const volt = (v: number, lang: Lang, d = 2) => `${formatNumber(v, lang, { decimals: d, fixed: true, signed: true })} V`;

/** Achsenbereich, der alle Abscheidungspotenziale über −1,8 V zeigt; tiefere stehen gestaucht am Rand. */
export function ladderRange(res: ElectrolysisResult): { lo: number; hi: number; floor: number } {
  const vals = [...res.cathode, ...res.anode].flatMap((r) => [r.Erev, r.Edep]);
  const floor = -1.8;
  const shown = vals.filter((v) => v >= floor);
  const lo = Math.min(...shown, res.atCathode.Edep) - 0.25;
  const hi = Math.max(...shown) + 0.25;
  return { lo: Math.max(floor - 0.3, lo), hi, floor };
}

export interface LadderOptions {
  theme: ChemTheme;
  lang: Lang;
  res: ElectrolysisResult;
  /** Zahlenwerte verdecken (Aufgabenmodus). */
  hideValues: boolean;
  /** Gewinner nicht hervorheben (Aufgabe). */
  hideWinner: boolean;
  /** Überspannung eingerechnet (sonst nur Nernst-Potenziale). */
  withEta: boolean;
}

/** Zwei Leitern (Kathode, Anode) mit Zersetzungsspannung dazwischen. */
export function drawCompetitionLadder(g: CanvasRenderingContext2D, box: Box, o: LadderOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const roles = redoxRoleColors(t);
  drawCard(g, box, t);
  const title = de ? 'Abscheidungspotenziale (gegen Standard-Wasserstoff)' : 'Deposition potentials (vs standard hydrogen)';
  subText(g, title, box.x + 14, box.y + 18, { size: fitSize(g, title, 13.5, box.w - 28, t.font), family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const { lo, hi, floor } = ladderRange(o.res);
  const top = box.y + 46;
  const bottom = box.y + box.h - 22;
  const Y = (e: number) => top + ((hi - Math.max(e, lo)) / (hi - lo)) * (bottom - top);
  const axisX = box.x + 46;
  const colW = (box.x + box.w - axisX - 16) / 2;
  const catX = axisX + 10;
  const anX = axisX + colW + 18;
  // Achse mit Teilstrichen
  g.save();
  g.strokeStyle = withAlpha(t.axis, 0.7);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(axisX, top);
  g.lineTo(axisX, bottom);
  g.stroke();
  const step = hi - lo > 3 ? 1 : 0.5;
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) {
    const y = Y(v);
    g.beginPath();
    g.moveTo(axisX - 4, y);
    g.lineTo(axisX, y);
    g.stroke();
    subText(g, formatNumber(v, o.lang, { decimals: 1, fixed: true, signed: v !== 0 }), axisX - 7, y, { size: 10, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
    g.strokeStyle = withAlpha(t.grid, 0.5);
    g.beginPath();
    g.moveTo(axisX + 1, y);
    g.lineTo(box.x + box.w - 10, y);
    g.stroke();
    g.strokeStyle = withAlpha(t.axis, 0.7);
  }
  subText(g, 'E in V', axisX, top - 12, { size: 10.5, family: t.font, weight: 700, color: t.muted, baseline: 'middle' });
  g.restore();
  // Spaltenköpfe
  subText(g, de ? 'Kathode (−): Reduktion' : 'Cathode (−): reduction', catX + colW / 2, box.y + 36, { size: 11.5, family: t.font, weight: 700, color: roles.red, baseline: 'middle' });
  subText(g, de ? 'Anode (+): Oxidation' : 'Anode (+): oxidation', anX + colW / 2, box.y + 36, { size: 11.5, family: t.font, weight: 700, color: roles.ox, baseline: 'middle' });

  const drawColumn = (list: readonly ElectrodeReaction[], x0: number, color: string, winner: ElectrodeReaction, also: ElectrodeReaction | null) => {
    // Beschriftungen nicht übereinander: nach y sortieren und verschieben
    const items = list.map((r) => ({ r, y: Y(o.withEta ? r.Edep : r.Erev) }));
    items.sort((a, b) => a.y - b.y);
    const labelY: number[] = [];
    for (const it of items) {
      const prev = labelY[labelY.length - 1];
      labelY.push(prev !== undefined && it.y - prev < 30 ? prev + 30 : it.y);
    }
    items.forEach((it, i) => {
      const r = it.r;
      const isWin = !o.hideWinner && r === winner;
      const isAlso = !o.hideWinner && r === also;
      const col = isWin ? color : isAlso ? mixColor(color, t.muted, 0.4) : t.muted;
      const yRev = Y(r.Erev);
      const yDep = Y(o.withEta ? r.Edep : r.Erev);
      const xm = x0 + 16;
      const below = r.Edep < floor || r.Erev < floor;
      g.save();
      // Nernst-Potenzial: offener Strich
      g.strokeStyle = withAlpha(col, 0.7);
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(xm - 12, yRev);
      g.lineTo(xm + 12, yRev);
      g.stroke();
      g.setLineDash([]);
      // Überspannung als Pfeil
      if (o.withEta && Math.abs(yDep - yRev) > 3) {
        g.strokeStyle = col;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(xm, yRev);
        g.lineTo(xm, yDep);
        g.stroke();
        drawArrowHead(g, xm, yDep, yDep > yRev ? Math.PI / 2 : -Math.PI / 2, 7, col);
      }
      // Abscheidungspotenzial: kräftiger Strich
      g.strokeStyle = col;
      g.lineWidth = isWin ? 4 : 2.5;
      g.beginPath();
      g.moveTo(xm - 14, yDep);
      g.lineTo(xm + 14, yDep);
      g.stroke();
      if (below) subText(g, '↓', xm + 20, yDep - 2, { size: 12, family: t.font, weight: 700, color: col, baseline: 'middle' });
      // Text
      const ly = labelY[i]!;
      const lx = xm + 30;
      const valueText = o.hideValues ? '?' : volt(o.withEta ? r.Edep : r.Erev, o.lang);
      const etaText = o.withEta && !o.hideValues && r.eta !== null && r.eta > 0.0005 ? ` (η = ${formatNumber(r.eta, o.lang, { decimals: 2, fixed: true })} V)` : o.withEta && r.eta === null ? (de ? ' (η unbekannt)' : ' (η unknown)') : '';
      const maxW = x0 + colW - lx - 4;
      subText(g, r.equation, lx, ly - 7, { size: Math.min(11.5, Math.max(9, maxW / 14)), family: t.font, weight: isWin ? 700 : 600, color: isWin || isAlso ? t.text : t.muted, align: 'left', baseline: 'middle' });
      const eText = `E = ${valueText}${etaText}${isAlso ? (de ? ' · auch' : ' · also') : ''}`;
      subText(g, eText, lx, ly + 7, { size: fitSize(g, eText, Math.min(10.5, Math.max(8.5, maxW / 16)), maxW, t.font), family: t.font, weight: 600, color: col, align: 'left', baseline: 'middle' });
      if (Math.abs(ly - yDep) > 4) {
        g.strokeStyle = withAlpha(col, 0.4);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(xm + 15, yDep);
        g.lineTo(lx - 3, ly);
        g.stroke();
      }
      g.restore();
    });
  };
  drawColumn(o.res.cathode, catX, roles.red, o.res.atCathode, o.res.alsoCathode);
  drawColumn(o.res.anode, anX, roles.ox, o.res.atAnode, o.res.alsoAnode);

  // Zersetzungsspannung als Klammer zwischen den Spalten
  if (!o.hideWinner) {
    const yA = Y(o.withEta ? o.res.atAnode.Edep : o.res.atAnode.Erev);
    const yC = Y(o.withEta ? o.res.atCathode.Edep : o.res.atCathode.Erev);
    const xb = anX - 6;
    const col = t.series[3]!;
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(catX + 30, yC);
    g.lineTo(xb, yC);
    g.moveTo(xb, yA);
    g.lineTo(anX + 30, yA);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(xb, yA);
    g.lineTo(xb, yC);
    g.stroke();
    drawArrowHead(g, xb, yA, -Math.PI / 2, 7, col);
    drawArrowHead(g, xb, yC, Math.PI / 2, 7, col);
    const U = o.withEta ? o.res.Uz : o.res.Urev;
    const txt = o.hideValues ? 'U_Z = ?' : `U_Z = ${formatNumber(U, o.lang, { decimals: 2, fixed: true })} V`;
    subText(g, txt, xb - 6, (yA + yC) / 2, { size: 12, family: t.font, weight: 800, color: col, align: 'right', baseline: 'middle', halo: t.bg, haloWidth: 4 });
    g.restore();
  }
}

/* ------------------------------------------------------------------ */
/* Raffination                                                         */
/* ------------------------------------------------------------------ */

/**
 * Leiter der Metalle mit Anoden- und Kathodenpotenzial: Unedle Metalle
 * (unter dem Anodenpotenzial) gehen in Lösung, edle bleiben als Schlamm;
 * an der Kathode scheidet sich nur ab, was edler als das Kathodenpotenzial ist.
 */
export function drawRefineLadder(
  g: CanvasRenderingContext2D,
  box: Box,
  o: { theme: ChemTheme; lang: Lang; metals: readonly RefineMetalData[]; Eanode: number; Ecathode: number; hide: boolean },
): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const roles = redoxRoleColors(t);
  drawCard(g, box, t);
  const refTitle = de ? 'Welche Metalle gehen in Lösung, welche scheiden sich ab?' : 'Which metals dissolve, which are deposited?';
  subText(g, refTitle, box.x + 14, box.y + 18, { size: fitSize(g, refTitle, 13, box.w - 28, t.font), family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const lo = -0.9;
  const hi = 1.6;
  const top = box.y + 40;
  const bottom = box.y + box.h - 16;
  const Y = (e: number) => top + ((hi - e) / (hi - lo)) * (bottom - top);
  const axisX = box.x + 44;
  g.save();
  g.strokeStyle = withAlpha(t.axis, 0.7);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(axisX, top);
  g.lineTo(axisX, bottom);
  g.stroke();
  for (let v = -0.5; v <= 1.5 + 1e-9; v += 0.5) {
    const y = Y(v);
    g.beginPath();
    g.moveTo(axisX - 4, y);
    g.lineTo(axisX, y);
    g.stroke();
    subText(g, formatNumber(v, o.lang, { decimals: 1, fixed: true, signed: v !== 0 }), axisX - 7, y, { size: 10, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
  }
  subText(g, 'E° in V', axisX, top - 10, { size: 10, family: t.font, weight: 700, color: t.muted, baseline: 'middle' });
  // Linien für Anoden- und Kathodenpotenzial
  const lineAt = (e: number, color: string, text: string) => {
    const y = Y(e);
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(axisX, y);
    g.lineTo(box.x + box.w - 12, y);
    g.stroke();
    g.setLineDash([]);
    subText(g, text, box.x + box.w - 14, y + (color === roles.ox ? -9 : 10), { size: 10.5, family: t.font, weight: 700, color, align: 'right', baseline: 'middle', halo: t.bg, haloWidth: 3 });
  };
  if (!o.hide) {
    lineAt(o.Eanode, roles.ox, de ? `Anode ${volt(o.Eanode, o.lang)}` : `Anode ${volt(o.Eanode, o.lang)}`);
    lineAt(o.Ecathode, roles.red, de ? `Kathode ${volt(o.Ecathode, o.lang)}` : `Cathode ${volt(o.Ecathode, o.lang)}`);
  }
  // Metalle
  const x = axisX + 14;
  for (const m of o.metals) {
    const y = Y(m.E0);
    const dissolves = m.E0 < o.Eanode;
    const deposits = m.E0 > o.Ecathode;
    const fate = m.key === 'cu'
      ? de
        ? 'Anode → Lösung → Kathode'
        : 'anode → solution → cathode'
      : dissolves
        ? de
          ? 'geht in Lösung, bleibt dort'
          : 'dissolves, stays in solution'
        : de
          ? 'löst sich nicht: Anodenschlamm'
          : 'does not dissolve: anode slime';
    const col = m.key === 'cu' ? t.series[0]! : dissolves ? roles.ox : t.series[3]!;
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, 4.5, 0, Math.PI * 2);
    g.fill();
    subText(g, `${m.ion}/${m.symbol}`, x + 10, y, { size: 11.5, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
    const fateText = `${volt(m.E0, o.lang)} · ${fate}`;
    if (!o.hide) subText(g, fateText, x + 86, y, { size: fitSize(g, fateText, 10.5, box.x + box.w - 14 - x - 86, t.font), family: t.font, weight: 600, color: col, align: 'left', baseline: 'middle' });
    void deposits;
  }
  g.restore();
}

/** Schriftgröße, bei der der Text (Gewicht 600) in die Breite passt; nicht unter 8 px. */
function fitSize(g: CanvasRenderingContext2D, text: string, size: number, maxW: number, font: string): number {
  let s = size;
  for (; s > 8; s -= 0.5) {
    g.font = `600 ${s}px ${font}`;
    if (g.measureText(text).width <= maxW) break;
  }
  return s;
}
