/**
 * Ansicht „Energie“: Energieprofil der Addition mit Zwischenstufe, Rechnung
 * Δ_rH = Σ(gebrochene Bindungen) − Σ(gebildete Bindungen) aus mittleren
 * Bindungsenthalpien, Vergleich mit dem Weg über Bildungsenthalpien (Hess)
 * und alle Additionen an Ethen im Vergleich.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, equationText, label, loc, paragraph, pill, type View } from './common';
import { ADDEND_EQUATION, ADDEND_LABEL, ADDEND_PRODUCT, ADDENDS, additionProfile, bondEnergetics, BONDS, hessEnthalpy, meanBond, type Addend } from './model';
import { drawProfile, stageExplanation } from './profile';

export interface EnergyView {
  addend: Addend;
  hess: boolean;
  simple: boolean;
  selected: number | null;
}

/** Bindungsschlüssel lesbar: „C=C“ bleibt, „Br-Br“ → „Br–Br“, „C#C“ → „C≡C“. */
export function bondText(key: string): string {
  return key.replace('#', '≡').replace('-', '–');
}

/** Gleiche Bindungen zusammenfassen: [C–Br, C–Br] → „2 · C–Br“. */
function grouped(keys: readonly string[]): { key: string; n: number }[] {
  const out: { key: string; n: number }[] = [];
  for (const k of keys) {
    const hit = out.find((o) => o.key === k);
    if (hit) hit.n++;
    else out.push({ key: k, n: 1 });
  }
  return out;
}

export function drawEnergy(v: View, r: Rect, s: EnergyView): void {
  const g = v.g;
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const e = bondEnergetics(s.addend);
  const hess = hessEnthalpy(s.addend);
  const stages = additionProfile(s.addend);

  // Auswahl
  const list = s.simple ? ADDENDS.filter((a) => a !== 'c2h2-hcl' && a !== 'h2') : ADDENDS;
  const chipW = Math.min(118, (r.w - 8 * (list.length - 1)) / list.length);
  const rowsChips = narrow && list.length * (chipW + 6) > r.w ? 2 : 1;
  const perRow = Math.ceil(list.length / rowsChips);
  const cw = Math.min(118, (r.w - 6 * (perRow - 1)) / perRow);
  list.forEach((a, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    pill(v, `add-${a}`, { x: r.x + col * (cw + 6), y: r.y + 4 + row * 34, w: cw, h: 28 }, a === 'c2h2-hcl' ? (narrow ? 'Ethin' : 'C_{2}H_{2} + HCl') : `+ ${ADDEND_LABEL[a]}`, { active: a === s.addend, size: 12 });
  });
  const top = r.y + 4 + rowsChips * 34 + 6;
  const sideW = narrow ? r.w : Math.max(280, r.w * 0.38);
  const mainR: Rect = narrow ? { x: r.x, y: top, w: r.w, h: (r.y + r.h - top) * 0.55 } : { x: r.x, y: top, w: r.w - sideW - 12, h: r.y + r.h - top };
  const sideR: Rect = narrow ? { x: r.x, y: mainR.y + mainR.h + 10, w: r.w, h: r.y + r.h - mainR.y - mainR.h - 10 } : { x: r.x + r.w - sideW, y: top, w: sideW, h: r.y + r.h - top };

  card(v, mainR);
  let y = cardTitle(v, mainR, equationText(ADDEND_EQUATION[s.addend]), v.th.series[0]);
  label(v, loc(v, ADDEND_PRODUCT[s.addend]), mainR.x + mainR.w - 14, mainR.y + 21, { size: 12, align: 'right', color: v.th.muted });
  const ph = Math.min(narrow ? 200 : 250, mainR.h * 0.55);
  drawProfile(v, { x: mainR.x + 10, y, w: mainR.w - 20, h: ph }, { stages, dH: e.dH, hitPrefix: 'pe', selected: s.selected });
  y += ph + 4;
  const explain = s.selected !== null ? stageExplanation(v, stages, s.selected) : v.tr('energyHint');
  y += paragraph(v, explain, mainR.x + 14, y, mainR.w - 28, { size: 12.5, maxLines: 3 }) + 4;
  if (y + 30 < mainR.y + mainR.h) paragraph(v, v.tr('schematic'), mainR.x + 14, y, mainR.w - 28, { size: 11, color: v.th.muted, maxLines: 2 });

  // Seitenkarte: Rechnung
  card(v, sideR);
  let sy = cardTitle(v, sideR, v.tr('calcTitle'), v.th.series[3]);
  const b = BONDS[s.addend];
  const col = (title: string, keys: readonly string[], sum: number, color: string) => {
    label(v, title, sideR.x + 14, sy + 8, { size: 12, weight: 650, color });
    sy += 20;
    for (const { key, n } of grouped(keys)) {
      label(v, `${n > 1 ? `${n} · ` : ''}${bondText(key)}`, sideR.x + 24, sy + 7, { size: 12.5 });
      label(v, `${n > 1 ? `${n} · ` : ''}${v.fmt.num(meanBond(key), 0)} kJ/mol`, sideR.x + sideR.w - 14, sy + 7, { size: 12.5, align: 'right' });
      sy += 18;
    }
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.beginPath();
    g.moveTo(sideR.x + sideR.w * 0.5, sy + 1);
    g.lineTo(sideR.x + sideR.w - 14, sy + 1);
    g.stroke();
    g.restore();
    label(v, `Σ = ${v.fmt.num(sum, 0)} kJ/mol`, sideR.x + sideR.w - 14, sy + 11, { size: 12.5, align: 'right', weight: 650 });
    sy += 24;
  };
  col(v.tr('broken'), b.broken, e.broken, v.th.series[1]!);
  col(v.tr('formed'), b.formed, e.formed, v.th.series[2]!);
  label(v, `Δ_{r}H = ${v.fmt.num(e.broken, 0)} − ${v.fmt.num(e.formed, 0)} = ${v.fmt.signed(e.dH, 0)} kJ/mol`, sideR.x + 14, sy + 10, { size: narrow ? 12.5 : 13.5, weight: 700 });
  sy += 28;
  if (!s.simple && s.hess) {
    if (hess !== null) {
      const diff = e.dH - hess;
      sy += paragraph(v, v.tr('hessLine', { h: v.fmt.signed(hess, 1), d: v.fmt.num(Math.abs(diff), 1) }), sideR.x + 14, sy, sideR.w - 28, { size: 12.5, maxLines: 3 }) + 6;
    } else {
      sy += paragraph(v, v.tr('hessMissing'), sideR.x + 14, sy, sideR.w - 28, { size: 11.5, color: v.th.muted, maxLines: 3 }) + 6;
    }
  }
  // Vergleich aller Additionen
  if (sy + 60 < sideR.y + sideR.h) {
    label(v, v.tr('compareAll'), sideR.x + 14, sy + 8, { size: 12.5, weight: 650 });
    sy += 20;
    const maxAbs = 180;
    const zeroX = sideR.x + sideR.w - 20;
    const barW = sideR.w - 120;
    // Passen nicht alle Zeilen, bleibt die gewählte Addition immer in der Liste
    const fit = Math.max(1, Math.floor((sideR.y + sideR.h - 4 - sy + 1) / 17));
    const sel = list.indexOf(s.addend);
    const rows = fit >= list.length || sel < fit ? list.slice(0, fit) : [...list.slice(0, fit - 1), s.addend];
    for (const a of rows) {
      const d = bondEnergetics(a).dH;
      const w = (Math.abs(d) / maxAbs) * barW;
      label(v, a === 'c2h2-hcl' ? 'C_{2}H_{2}+HCl' : `+ ${ADDEND_LABEL[a]}`, sideR.x + 14, sy + 6, { size: 11.5, weight: a === s.addend ? 700 : 400 });
      g.save();
      g.fillStyle = a === s.addend ? v.th.series[1]! : withAlpha(v.th.series[1]!, 0.45);
      g.fillRect(zeroX - w, sy, w, 12);
      const h = hessEnthalpy(a);
      let leftEdge = zeroX - w;
      if (!s.simple && h !== null) {
        leftEdge = Math.min(leftEdge, zeroX - (Math.abs(h) / maxAbs) * barW);
        const hx = zeroX - (Math.abs(h) / maxAbs) * barW;
        g.strokeStyle = v.th.text;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(hx, sy - 2);
        g.lineTo(hx, sy + 14);
        g.stroke();
      }
      g.restore();
      label(v, v.fmt.signed(d, 0), leftEdge - 5, sy + 6, { size: 11, align: 'right', color: v.th.muted });
      v.hit(`add-${a}`, { x: sideR.x + 10, y: sy - 2, w: sideR.w - 20, h: 16 });
      sy += 17;
    }
    if (!s.simple && sy + 14 < sideR.y + sideR.h) label(v, v.tr('hessMarker'), sideR.x + 14, sy + 8, { size: 11, color: v.th.muted });
  }
}
