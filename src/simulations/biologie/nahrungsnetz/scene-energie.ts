/** Ansicht „Energiefluss“: Von Stufe zu Stufe gelangt nur ein kleiner Teil. */
import { roundRect, withAlpha, drawArrowHead, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawOrganism, levelColor, plate, speciesName, type Pt } from './common';
import { energy, lost, WEBS, type Habitat } from './model';
import { scenery } from './bg';
import { habitatTabs } from './scene-netz';

export interface EnergyState {
  ort: Habitat;
  eta: number;
  start: number;
}

export const kj = (v: PanelView, e: number): string => `${v.fmt.num(e, e >= 100 ? 0 : e >= 10 ? 1 : 2)} kJ`;

export function drawEnergy(v: PanelView, r: Rect, s: EnergyState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const side = narrow ? 0 : Math.min(230, r.w * 0.3);
  const tabH = 34;
  const panelH = narrow ? 108 : 0;
  const box: Rect = narrow
    ? { x: pad, y: pad + tabH + gap, w: r.w - 2 * pad, h: r.h - 2 * pad - tabH - panelH - 2 * gap }
    : { x: pad, y: pad, w: r.w - 2 * pad - side - gap, h: r.h - 2 * pad };
  const tabBox: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: tabH } : { x: box.x + box.w + gap, y: pad, w: side, h: tabH };
  habitatTabs(v, tabBox, s.ort);
  scenery(v, box, s.ort);
  const chain = WEBS[s.ort].chain;
  const e = energy(s.start, s.eta);
  const n = chain.length; // Wiese: nur drei Stufen
  const sunH = 40;
  const rowH = (box.h - sunH - 14) / n;
  const colW = narrow ? 112 : 150;
  const x0 = box.x + colW;
  const wmax = Math.min((box.w - colW) * (narrow ? 0.62 : 0.52), 300);
  const bh = 26;
  // im Aufgabenmodus verraten die Breiten nichts
  const width = (i: number) => (v.hide ? wmax * 0.3 : Math.max(1.5, (wmax * e[i]!) / e[0]!));
  const top = (i: number) => box.y + box.h - sunH - 6 - i * rowH - bh - 4;
  const lossColor = v.th.series[1]!;
  for (let i = 0; i < n; i++) {
    const y = top(i);
    const w = width(i);
    const col = levelColor(v, i + 1);
    const pass = i + 1 < n ? width(i + 1) : 0;
    const rise = rowH - bh;
    // Verlust: dünner Pfeil nach rechts (die Zahl nennt die Menge)
    const sx = x0 + pass + Math.max(3, w - pass) / 2;
    const endX = box.x + box.w - 12;
    const a: Pt = { x: Math.min(sx, endX - 90), y };
    const b: Pt = { x: a.x, y: y - rise * 0.5 };
    const c: Pt = { x: a.x + (endX - a.x) * 0.3, y: y - rise * 0.55 };
    const d: Pt = { x: Math.max(a.x + 24, endX - 10), y: y - rise * 0.55 };
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.bezierCurveTo(b.x, b.y, c.x, c.y, d.x, d.y);
    g.strokeStyle = withAlpha(lossColor, 0.7);
    g.lineWidth = 4.5;
    g.setLineDash([9, 5]);
    g.lineDashOffset = v.still ? 0 : -v.time * 22;
    g.stroke();
    g.setLineDash([]);
    drawArrowHead(g, d.x + 12, d.y, 0, 14, lossColor);
    // Weiterfluss nach oben
    if (pass) {
      const up = levelColor(v, i + 2);
      g.fillStyle = withAlpha(up, 0.55);
      g.fillRect(x0, y - rise, Math.max(1.5, pass), rise);
      if (!v.still) {
        for (let k = 0; k < 3; k++) {
          const t = (v.time * 0.5 + k / 3) % 1;
          g.beginPath();
          g.arc(x0 + Math.max(1.5, pass) / 2, y - rise * t, 3, 0, Math.PI * 2);
          g.fillStyle = v.th.bg;
          g.fill();
          g.strokeStyle = up;
          g.lineWidth = 1.5;
          g.stroke();
        }
      }
    }
    // Block der Stufe
    roundRect(g, x0, y, w, bh, Math.min(6, w / 2));
    g.fillStyle = col;
    g.fill();
    // Verlustzahl rechts über dem Abzweig
    const lt = v.hide ? '?' : `−${kj(v, i + 1 < n ? lost(e[i]!, s.eta) : e[i]!)}`;
    const ly = y - rise * 0.55 - 14;
    label(v, lt, endX, Math.max(box.y + 12, ly), { size: 13, weight: 750, align: 'right', halo: true });
    // Art und Wert links
    const cx = box.x + colW / 2 - 2;
    const pic = Math.min(rowH - 46, colW - 30, 66);
    if (pic > 22) drawOrganism(v, chain[i]!, cx, y - pic / 2 + bh - 40, pic, { bob: i });
    plate(v, speciesName(v, chain[i]!), cx, y + bh - 31, colW - 6, { size: 12 });
    const val = v.hide ? '? kJ' : kj(v, e[i]!);
    plate(v, val, cx, y + bh - 9, colW - 6, { color: col, strong: true, size: 14 });
    const tl = v.tr(`tl${i + 1}`);
    const ty = y + bh / 2;
    const tx = x0 + w + 8;
    const room = box.x + box.w - tx - 8;
    if (room > 90) label(v, tl, tx, ty, { size: fit(v, tl, 12.5, room, 650), weight: 650, halo: true });
  }
  // Sonnenlicht
  const sy = box.y + box.h - sunH / 2 - 4;
  const sun = v.th.series[3]!;
  g.beginPath();
  g.arc(x0 - 24, sy, 11, 0, Math.PI * 2);
  g.fillStyle = '#f2b91f';
  g.fill();
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 + (v.still ? 0 : v.time * 0.3);
    g.beginPath();
    g.moveTo(x0 - 24 + Math.cos(a) * 14, sy + Math.sin(a) * 14);
    g.lineTo(x0 - 24 + Math.cos(a) * 19, sy + Math.sin(a) * 19);
    g.strokeStyle = '#f2b91f';
    g.lineWidth = 2;
    g.stroke();
  }
  g.fillStyle = withAlpha(sun, 0.4);
  g.fillRect(x0, top(0) + bh, wmax * 0.5, sy - top(0) - bh);
  drawArrowHead(g, x0 + wmax * 0.25, top(0) + bh + 1, -Math.PI / 2, 11, sun);
  label(v, v.tr('eSun'), x0 + wmax * 0.5 + 10, sy - 2, { size: 13, weight: 700, halo: true });

  const panel: Rect = narrow
    ? { x: pad, y: r.h - pad - panelH, w: r.w - 2 * pad, h: panelH }
    : { x: tabBox.x, y: tabBox.y + tabH + gap, w: side, h: r.h - 2 * pad - tabH - gap };
  card(v, panel, v.th.series[3]!);
  let y = cardTitle(v, panel, v.tr('eTitle'), v.th.series[3]!);
  const tw = panel.w - 2 * inner;
  const bottom = panel.y + panel.h - 8;
  y += paragraph(v, `${v.tr('eShare', { p: v.hide ? '?' : `${v.fmt.num(s.eta, 0)} %` })}.`, panel.x + inner, y, tw, { size: 13.5, weight: 750, maxH: bottom - y }) + 6;
  // Legende zum roten Strom
  if (bottom - y > 30) {
    g.fillStyle = withAlpha(lossColor, 0.7);
    roundRect(g, panel.x + inner, y + 4, 16, 8, 3);
    g.fill();
    y += paragraph(v, `${v.tr('eLost')}: ${v.tr('eWaste')}`, panel.x + inner + 22, y, tw - 22, { size: 12.5, maxH: bottom - y }) + 6;
  }
  if (bottom - y > 18) paragraph(v, v.tr('eNote'), panel.x + inner, y, tw, { size: 13, color: v.th.muted, maxH: bottom - y });
}
