/**
 * Ansicht „Versuch“: vier Reagenzgläser im Ständer – Hexan, Cyclohexen und
 * Benzol mit Bromwasser (zwei Phasen), Benzol mit Brom und Eisen(III)-bromid.
 * Farben beider Phasen, Schütteln, Indikatorpapier für Bromwasserstoff,
 * Beobachtungstabelle, Gleichung und Teilchen im gewählten Glas.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawSphere, drawWaterMolecule, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, loc, measure, paragraph, wrap, type View } from './common';
import { equationBalanced, EXP_EQUATIONS, hasWater, indicatorRed, observation, phaseStrength, TUBE_KINDS, TUBE_NAMES, type Bench, type Tube } from './model';
import { drawRing } from './ring';

export interface ExperimentState {
  bench: Bench;
  selected: number;
  numbers: boolean;
  time: number;
}

/** Farbe von Brom in Wasser (gelborange) bzw. in organischer Lösung (orangerot), feste Stofffarben. */
export function bromineColor(v: View, strength: number, organic: boolean): string {
  const clear = v.th.dark ? '#93a7b8' : '#e4edf3';
  const clearOrg = v.th.dark ? '#a9b6c4' : '#e3eaf0';
  const full = organic ? '#c2521f' : '#d9902f';
  return mixColor(organic ? clearOrg : clear, full, Math.max(0, Math.min(1, strength)));
}

function drawBench(v: View, r: Rect): void {
  const g = v.g;
  const img = v.image('abzug');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  if (img) {
    drawImageFit(g, img, r, 'cover');
    g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.35 : 0.15);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else {
    const wall = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    wall.addColorStop(0, v.th.dark ? '#1b2330' : '#eef2f6');
    wall.addColorStop(1, v.th.dark ? '#141a24' : '#dfe5ec');
    g.fillStyle = wall;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = v.th.dark ? '#2a313c' : '#c9cfd6';
    g.fillRect(r.x, r.y + r.h * 0.84, r.w, r.h * 0.16);
  }
  g.restore();
}

/** Reagenzglasständer: Foto oder gezeichnet. Gibt die Lage der vier Löcher zurück. */
function drawRack(v: View, x: number, bench: number, w: number, h: number, front: boolean): number[] {
  const g = v.g;
  const img = v.image('staender');
  if (img) {
    // Foto 1400 × 600 mit sechs Löchern (Mitten bei 18/31/44/56/69/82 % der Breite): Gläser in die vier mittleren Löcher
    const ih = (w * img.height) / img.width;
    if (front) g.drawImage(img, x, bench - ih, w, ih);
    return [0.309, 0.437, 0.564, 0.691].map((f) => x + w * f);
  }
  const holes = Array.from({ length: 4 }, (_, i) => x + w * (0.17 + i * 0.22));
  const wood = v.th.dark ? '#8a6a48' : '#c79f6e';
  const woodDark = v.th.dark ? '#6e5236' : '#a9814f';
  g.save();
  if (!front) {
    // hintere Leiste und Füße
    g.fillStyle = woodDark;
    g.fillRect(x + w * 0.03, bench - h, w * 0.04, h);
    g.fillRect(x + w * 0.93, bench - h, w * 0.04, h);
  } else {
    g.fillStyle = wood;
    roundRect(g, x, bench - h * 0.78, w, h * 0.12, 3);
    g.fill();
    g.fillStyle = woodDark;
    roundRect(g, x, bench - h * 0.12, w, h * 0.12, 3);
    g.fill();
  }
  g.restore();
  return holes;
}

/** Tropfflasche: Foto oder gezeichnet. */
function drawDropper(v: View, x: number, bench: number, h: number): void {
  const g = v.g;
  const img = v.image('tropfflasche');
  const w = h * 0.5;
  if (img) {
    drawImageFit(g, img, { x: x - w / 2, y: bench - h, w, h }, 'contain');
    return;
  }
  g.save();
  g.fillStyle = v.th.dark ? '#7a4a22' : '#8a5426';
  roundRect(g, x - w * 0.36, bench - h * 0.62, w * 0.72, h * 0.62, 8);
  g.fill();
  g.fillStyle = v.th.dark ? '#262a30' : '#2c3036';
  roundRect(g, x - w * 0.14, bench - h * 0.95, w * 0.28, h * 0.34, 5);
  g.fill();
  g.restore();
}

/** Ein Reagenzglas mit Phasen. */
function drawTube(v: View, t: Tube, cx: number, top: number, h: number, w: number, o: { selected: boolean; time: number; warm: boolean }): void {
  const g = v.g;
  const shaking = t.shake > 0 && !v.still;
  const angle = shaking ? Math.sin(o.time * 18) * 0.18 : 0;
  g.save();
  g.translate(cx, top + h * 0.6);
  g.rotate(angle);
  g.translate(-cx, -(top + h * 0.6));
  const x = cx - w / 2;
  const bottom = top + h;
  const path = () => {
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x, bottom - w / 2);
    g.arc(cx, bottom - w / 2, w / 2, Math.PI, 0, true);
    g.lineTo(x + w, top);
  };
  // Füllung
  const st = phaseStrength(t);
  const water = hasWater(t.kind);
  const liquidTop = top + h * 0.3;
  const orgH = h * (water ? 0.2 : 0.3);
  g.save();
  path();
  g.closePath();
  g.clip();
  if (water && t.added) {
    g.fillStyle = withAlpha(bromineColor(v, st.aq, false), 0.9);
    g.fillRect(x, liquidTop + orgH, w, bottom - liquidTop - orgH);
  } else if (water) {
    // nur die organische Flüssigkeit (noch kein Bromwasser): weniger Füllung
    g.fillStyle = withAlpha(v.th.dark ? '#a7b1bd' : '#f2f4f6', 0.55);
    g.fillRect(x, liquidTop + orgH, w, bottom - liquidTop - orgH);
  }
  const orgTop = water ? (t.added ? liquidTop : liquidTop + orgH) : liquidTop;
  const orgBottom = water ? (t.added ? liquidTop + orgH : bottom) : bottom;
  g.fillStyle = withAlpha(bromineColor(v, t.added ? st.org : 0, true), t.added ? 0.88 : 0.7);
  g.fillRect(x, orgTop, w, orgBottom - orgTop);
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x, orgTop + 2);
  g.quadraticCurveTo(cx, orgTop + 5, x + w, orgTop + 2);
  g.stroke();
  if (shaking && water) {
    // Tröpfchen beim Schütteln (Emulsion)
    for (let i = 0; i < 14; i++) {
      const px = x + w * (0.15 + 0.7 * ((i * 37) % 13) / 13);
      const py = liquidTop + (bottom - liquidTop) * (((i * 53 + Math.floor(o.time * 20)) % 17) / 17);
      g.fillStyle = withAlpha(bromineColor(v, st.org, true), 0.7);
      g.beginPath();
      g.arc(px, py, w * 0.07, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Phasengrenze
  if (water && t.added) {
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, liquidTop + orgH);
    g.lineTo(x + w, liquidTop + orgH);
    g.stroke();
  }
  g.restore();
  // Glas
  path();
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.lineWidth = 1.6;
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.6);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x + w * 0.22, top + 6);
  g.lineTo(x + w * 0.22, bottom - w * 0.7);
  g.stroke();
  g.restore();
  if (o.selected) {
    g.save();
    g.strokeStyle = v.th.series[0]!;
    g.setLineDash([4, 3]);
    g.lineWidth = 1.5;
    roundRect(g, x - 7, top - 10, w + 14, h + 18, 8);
    g.stroke();
    g.restore();
  }
  // Glas 4: Indikatorpapier, Nebel, Wärme
  if (t.kind === 'kat') {
    const red = indicatorRed(t);
    const paper = mixColor(v.th.dark ? '#7ba35a' : '#9cc46c', '#d3393a', red);
    g.save();
    g.fillStyle = paper;
    roundRect(g, cx - w * 0.12, top - h * 0.3, w * 0.24, h * 0.3, 2);
    g.fill();
    g.restore();
    if (t.hbr > 0.02 && t.org > 0.02) {
      for (let i = 0; i < 6; i++) {
        const ph = (o.time * 0.6 + i / 6) % 1;
        g.fillStyle = withAlpha(v.th.dark ? '#d9dde3' : '#ffffff', 0.5 * (1 - ph));
        g.beginPath();
        g.arc(cx + Math.sin(i * 2.1 + o.time) * w * 0.3, top - ph * h * 0.25, w * (0.12 + ph * 0.2), 0, Math.PI * 2);
        g.fill();
      }
    }
    if (o.warm && t.added) {
      g.save();
      g.strokeStyle = withAlpha(v.th.series[1]!, 0.8);
      g.lineWidth = 1.6;
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        const bx = cx + i * w * 0.45;
        for (let k = 0; k <= 5; k++) {
          const yy = bottom + 4 + k * 2;
          const xx = bx + Math.sin(k * 0.9 + o.time * 4) * 2.5;
          if (k === 0) g.moveTo(xx, yy);
          else g.lineTo(xx, yy);
        }
        g.stroke();
      }
      g.restore();
    }
  }
}

export function drawExperiment(v: View, r: Rect, s: ExperimentState): void {
  if (r.w <= 24 || r.h <= 36) return;
  const pad = 12;
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const left: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.56 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(r.h * 0.52, 440) };
  const right: Rect = wide ? { x: left.x + left.w + pad, y: r.y + pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  drawSetup(v, left, s);
  drawTable(v, right, s);
}

/** Deckende Plakette hinter Text auf dem Foto. */
function plaque(v: View, x: number, y: number, w: number, h: number): void {
  v.g.save();
  v.g.fillStyle = withAlpha(v.th.bg, 0.94);
  roundRect(v.g, x, y, w, h, Math.min(9, h / 2));
  v.g.fill();
  v.g.restore();
}

/** Beschriftung auf einer Plakette, mittig um cx. */
function tag(v: View, s: string, cx: number, cy: number, size: number, weight = 400): void {
  const w = measure(v, s, size, weight) + 10;
  plaque(v, cx - w / 2, cy - size * 0.75, w, size * 1.5);
  label(v, s, cx, cy, { size, weight, align: 'center' });
}

function drawSetup(v: View, c: Rect, s: ExperimentState): void {
  drawBench(v, c);
  const g = v.g;
  // Einleitung und Hinweis zu Benzol auf deckenden Plaketten; die Gläser stehen dazwischen
  const textW = c.w - 32;
  const introH = wrap(v, v.tr('xIntro'), textW, 12.5).length * 12.5 * 1.38 + 12;
  const introBottom = c.y + 8 + introH;
  const noteH = wrap(v, v.tr('xBenzeneNote'), textW, 11.5, 600).length * 11.5 * 1.38 + 12;
  const noteTop = c.y + c.h - 8 - noteH;
  plaque(v, c.x + 8, c.y + 8, c.w - 16, introH);
  paragraph(v, v.tr('xIntro'), c.x + 16, c.y + 14, textW, { size: 12.5, color: v.th.text });
  plaque(v, c.x + 8, noteTop, c.w - 16, noteH);
  paragraph(v, v.tr('xBenzeneNote'), c.x + 16, noteTop + 6, textW, { size: 11.5, color: v.th.series[1], weight: 600 });
  const stagger = !!v.image('staender') && c.w >= 430;
  // Platz unter dem Gestell für die Namen (ein oder zwei Zeilen) bzw. die Wärmeschlangen
  const bench = Math.min(c.y + c.h * 0.84, noteTop - (c.w >= 430 ? (stagger ? 46 : 28) : 14));
  // mit Foto: Löcher liegen dichter: Gläser stehen in den vier mittleren Löchern, Namen versetzt
  const rackW = v.image('staender') ? Math.min(c.w * 0.85, 440) : Math.min(c.w * 0.72, 470);
  const rackH = rackW * 0.27;
  const rackX = c.x + (c.w - rackW) / 2 - c.w * 0.06;
  const holes = drawRack(v, rackX, bench, rackW, rackH, false);
  const tubeW = Math.min(34, rackW * 0.085);
  // Nummer und Indikatorpapier brauchen über dem Glas 0,36 · Höhe + 13 px, ohne den Text zu berühren
  const tubeH = Math.max(50, Math.min(c.h * 0.5, tubeW * 6.2, (bench - rackH * 0.1 - introBottom - 18) / 1.36));
  const tubeTop = bench - rackH * 0.1 - tubeH;
  s.bench.tubes.forEach((t, i) => {
    drawTube(v, t, holes[i]!, tubeTop, tubeH, tubeW, { selected: s.selected === i, time: s.time, warm: s.bench.warm });
    v.hit(`tube-${i}`, { x: holes[i]! - tubeW, y: tubeTop - 20, w: tubeW * 2, h: tubeH + 30 }, `${i + 1}: ${loc(v, TUBE_NAMES[t.kind])}`);
  });
  drawRack(v, rackX, bench, rackW, rackH, true);
  // Nummern und Namen
  s.bench.tubes.forEach((t, i) => {
    // alle Nummern auf einer Höhe, über dem Indikatorpapier von Glas 4
    tag(v, String(i + 1), holes[i]!, tubeTop - tubeH * 0.36, 13, 700);
    if (c.w >= 430) tag(v, loc(v, TUBE_NAMES[t.kind]), holes[i]!, bench + 15 + (stagger && i % 2 ? 19 : 0), 11);
  });
  drawDropper(v, Math.min(c.x + c.w - 34, rackX + rackW + 40), bench, Math.min(110, c.h * 0.24));
}

/** Beobachtungstext eines Glases. */
export function observationText(v: View, t: Tube): string {
  return v.tr(`obs_${observation(t)}`);
}

function drawTable(v: View, c: Rect, s: ExperimentState): void {
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, v.tr('xTable'), accent);
  const colName = c.x + 16;
  const narrow = c.w < 420;
  const colSw = c.x + (narrow ? 134 : Math.min(150, c.w * 0.36));
  const colObs = colSw + (narrow ? 40 : 46);
  label(v, v.tr('xGlass'), colName, y + 6, { size: 11.5, color: v.th.muted });
  label(v, v.tr('xPhases'), colSw - (narrow ? 8 : 0), y + 6, { size: 11.5, color: v.th.muted });
  label(v, v.tr('xObs'), colObs, y + 6, { size: 11.5, color: v.th.muted });
  y += 18;
  s.bench.tubes.forEach((t, i) => {
    const obs = observationText(v, t);
    const obsW = c.x + c.w - 12 - colObs;
    const lines = Math.min(4, wrap(v, obs, obsW, 11.5).length);
    const rowH = Math.max(44, lines * 13.5 + 4);
    const sel = s.selected === i;
    if (sel) {
      v.g.save();
      v.g.fillStyle = withAlpha(accent, v.th.dark ? 0.16 : 0.08);
      roundRect(v.g, c.x + 8, y - 2, c.w - 16, rowH, 6);
      v.g.fill();
      v.g.restore();
    }
    label(v, `${i + 1} ${loc(v, TUBE_NAMES[t.kind])}`, colName, y + rowH / 2 - 1, { size: narrow ? 12 : 12.5, weight: sel ? 650 : 500 });
    const st = phaseStrength(t);
    const sw = (yy: number, col: string) => {
      v.g.save();
      v.g.fillStyle = col;
      roundRect(v.g, colSw, yy, narrow ? 26 : 30, 14, 3);
      v.g.fill();
      v.g.strokeStyle = withAlpha(v.th.text, 0.3);
      v.g.stroke();
      v.g.restore();
    };
    if (t.added) {
      const swTop = y + rowH / 2 - (hasWater(t.kind) ? 18 : 8);
      sw(swTop, bromineColor(v, st.org, true));
      if (hasWater(t.kind)) sw(swTop + 18, bromineColor(v, st.aq, false));
    }
    // Textblock mittig: eine Zeile steht genau auf der Höhe des Glasnamens
    paragraph(v, obs, colObs, y + rowH / 2 - 9 - ((lines - 1) * 13.5) / 2, obsW, { size: 11.5, maxLines: 4, lineHeight: 13.5 });
    v.hit(`row-${i}`, { x: c.x + 8, y: y - 2, w: c.w - 16, h: rowH }, `${i + 1}: ${observationText(v, t)}`);
    y += rowH + 2;
  });
  y += 6;
  const t = s.bench.tubes[s.selected] ?? s.bench.tubes[0]!;
  const eq = EXP_EQUATIONS[t.kind];
  if (eq) {
    const ok = equationBalanced(eq);
    const eqT = equationText(eq);
    const balT = v.tr(ok ? 'balanced' : 'unbalanced');
    let eqS = 13.5;
    while (eqS > 11 && measure(v, eqT, eqS, 600) > c.w - 32) eqS -= 0.5;
    label(v, eqT, c.x + 16, y + 8, { size: eqS, weight: 600 });
    // „Bilanz ausgeglichen“ rückt in die nächste Zeile, wenn es neben der Gleichung keinen Platz hat
    const balSplit = measure(v, eqT, eqS, 600) + measure(v, balT, 11.5) + 16 > c.w - 32;
    if (balSplit) y += 17;
    if (!balSplit || y + 14 < c.y + c.h) label(v, balT, c.x + c.w - 16, y + 8, { size: 11.5, align: 'right', color: ok ? v.th.series[2] : v.th.series[1] });
    y += 20;
    label(v, v.tr(t.kind === 'kat' ? 'xSubst' : 'xAdd'), c.x + 16, y + 6, { size: 11.5, color: v.th.muted });
    y += 18;
  } else {
    paragraph(v, v.tr(t.kind === 'benzol' ? 'xNoReactBenzene' : 'xNoReactHexane'), c.x + 16, y, c.w - 32, { size: 12, color: v.th.muted, maxLines: 2, whole: true });
    y += 36;
  }
  if (s.numbers && t.added) {
    label(v, v.tr('xAmounts', { o: v.fmt.num(t.org * 100, 0), a: v.fmt.num(t.aq * 100, 0), r: v.fmt.num(t.reacted * 100, 0) }), c.x + 16, y + 6, { size: 11.5, color: v.th.muted });
    y += 18;
  }
  const zoom: Rect = { x: c.x + 12, y: y + 4, w: c.w - 24, h: c.y + c.h - y - 16 };
  if (zoom.h > 90) drawParticles(v, zoom, t);
}

/** Teilchen im Glas: obere Phase (organisch) und untere Phase (Wasser). */
function drawParticles(v: View, r: Rect, t: Tube): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.15);
  g.stroke();
  g.restore();
  label(v, v.tr('xZoom', { n: TUBE_KINDS.indexOf(t.kind) + 1 }), r.x + 10, r.y + 12, { size: 12, weight: 600 });
  const water = hasWater(t.kind);
  const top: Rect = { x: r.x + 6, y: r.y + 26, w: r.w - 12, h: (r.h - 30) * (water ? 0.6 : 1) };
  const bottom: Rect = { x: r.x + 6, y: top.y + top.h, w: r.w - 12, h: r.h - 30 - top.h };
  if (water) {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(bottom.x, bottom.y);
    g.lineTo(bottom.x + bottom.w, bottom.y);
    g.stroke();
    g.restore();
  }
  const cols = Math.max(4, Math.floor(top.w / 46));
  const slots = (box: Rect, n: number, i: number) => {
    const rows = Math.max(1, Math.ceil(n / cols));
    const cw = box.w / cols;
    const rh = box.h / rows;
    return { x: box.x + cw * ((i % cols) + 0.5), y: box.y + rh * (Math.floor(i / cols) + 0.5), s: Math.min(cw, rh) };
  };
  // Br₂ als zwei Kern-Kugeln (Stil A) in der Atomfarbe von Brom
  const brCol = atomColor(v.colors, 'Br');
  const br2 = (x: number, y: number, s: number) => {
    for (const d of [-1, 1]) drawSphere(g, x + d * s * 0.13, y, s * 0.15, brCol, { dark: v.th.dark });
  };
  // Moleküle der organischen Phase: Lösemittel/Substrat und Brom/Produkte
  const organicItems: string[] = [];
  const nBr = Math.round(t.org * 6);
  const nProd = Math.round(t.reacted * 6);
  const nSolvent = Math.max(2, cols * 2 - nBr - nProd);
  for (let i = 0; i < nSolvent; i++) organicItems.push('solvent');
  for (let i = 0; i < nProd; i++) organicItems.push('product');
  for (let i = 0; i < nBr; i++) organicItems.push('br2');
  // gleichmäßig mischen (fest, ohne Zufall)
  const mixed = organicItems.map((it, i) => ({ it, k: (i * 7919) % 101 })).sort((a, b) => a.k - b.k).map((o) => o.it);
  mixed.forEach((it, i) => {
    const p = slots(top, mixed.length, i);
    const s = p.s * 0.8;
    if (it === 'br2') br2(p.x, p.y, s);
    else if (it === 'solvent') {
      if (t.kind === 'hexan') {
        g.save();
        g.strokeStyle = v.th.text;
        g.lineWidth = 1.4;
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const xx = p.x - s * 0.36 + k * s * 0.144;
          const yy = p.y + (k % 2 ? -1 : 1) * s * 0.08;
          if (k === 0) g.moveTo(xx, yy);
          else g.lineTo(xx, yy);
        }
        g.stroke();
        g.restore();
      } else drawRing(v, p.x, p.y, s * 0.28, { doubles: t.kind === 'cyclohexen' ? [0] : [], circle: t.kind !== 'cyclohexen', lineWidth: 1.2 });
    } else {
      // Produkt: 1,2-Dibromcyclohexan bzw. Brombenzol (+ HBr)
      const subs = t.kind === 'cyclohexen' ? ['Br', 'Br', null, null, null, null] : ['Br', null, null, null, null, null];
      drawRing(v, p.x, p.y + s * 0.06, s * 0.22, { circle: t.kind === 'kat', subs, subSize: Math.max(8, s * 0.2), lineWidth: 1.2 });
    }
  });
  if (water) {
    const nAq = Math.round(t.aq * 6);
    const items = nAq + cols;
    for (let i = 0; i < items; i++) {
      const p = slots(bottom, items, i);
      if (i % 2 === 1 && nAq > Math.floor(i / 2)) br2(p.x, p.y, p.s * 0.8);
      else {
        drawWaterMolecule(g, { x: p.x, y: p.y, radius: Math.max(3.5, p.s * 0.1), angle: (i * 1.3) % (Math.PI * 2), colors: v.colors, theme: v.th, alpha: 0.85 });
      }
    }
    label(v, v.tr('xWaterPhase'), bottom.x + bottom.w - 4, bottom.y + 8, { size: 10.5, align: 'right', color: v.th.muted, halo: true });
  }
  label(v, v.tr('xOrgPhase'), r.x + r.w - 10, r.y + 12, { size: 10.5, align: 'right', color: v.th.muted });
  if (t.kind === 'kat' && t.hbr > 0.05) label(v, v.tr('xHbr', { n: Math.round(t.hbr * 6) }), top.x + 4, top.y + top.h - 8, { size: 11, color: v.th.series[1], weight: 600 });
}
