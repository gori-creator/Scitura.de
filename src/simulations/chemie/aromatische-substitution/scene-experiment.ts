/**
 * Ansicht „Versuch“: vier Reagenzgläser im Abzug – Toluol mit Brom im
 * Dunkeln, mit Eisen (Kern), im Licht und in der Wärme (Seitenkette) sowie
 * Phenol-Lösung mit Bromwasser (Niederschlag). Farbe, Nebel, feuchtes
 * Indikatorpapier, Beobachtungstabelle, Gleichung mit Bilanz und Teilchen
 * im gewählten Glas.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawSphere, mixColor, substanceColor } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, loc, measure, paragraph, wrap, type View } from './common';
import {
  bromineAtoms,
  bromineStrength,
  equationBalanced,
  EXP_PRODUCT,
  EXP_TYPE,
  indicatorRed,
  observation,
  TUBE_KINDS,
  TUBE_NAMES,
  tubeEquation,
  tubeMechanism,
  tubeRate,
  type Bench,
  type Tube,
} from './model';
import { drawRing } from './ring';

export interface ExperimentState {
  bench: Bench;
  selected: number;
  numbers: boolean;
  time: number;
}

/** Farbe von Brom in Toluol (orangerot) bzw. in Wasser (gelborange), Stofffarben aus der Kern-Palette. */
export function bromineColor(v: View, strength: number, water: boolean): string {
  const clear = mixColor(v.th.text, v.th.bg, v.th.dark ? 0.32 : 0.88);
  return mixColor(clear, water ? substanceColor('bromineWater', v.th) : mixColor(substanceColor('bromineWater', v.th), atomColor(v.colors, 'Br'), 0.55), Math.max(0, Math.min(1, strength)));
}

function drawBackground(v: View, r: Rect): void {
  const g = v.g;
  const img = v.image('abzug');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  if (img) {
    drawImageFit(g, img, r, 'cover');
    g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.58 : 0.15);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else {
    const wall = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    wall.addColorStop(0, mixColor(v.th.bg, v.th.grid, 0.35));
    wall.addColorStop(1, mixColor(v.th.bg, v.th.grid, 0.7));
    g.fillStyle = wall;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = mixColor(v.th.bg, v.th.axis, 0.25);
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

/** Lampe (Foto oder gezeichnet) mit Lichtkegel auf ein Glas. */
function drawLamp(v: View, x: number, y: number, h: number, target: { x: number; y: number }, on: boolean): void {
  const g = v.g;
  if (on) {
    g.save();
    const grad = g.createLinearGradient(x, y, target.x, target.y);
    grad.addColorStop(0, withAlpha('#ffe27a', 0.6));
    grad.addColorStop(1, withAlpha('#ffe27a', 0.05));
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(x - h * 0.1, y + h * 0.08);
    g.lineTo(target.x - h * 0.35, target.y + h * 0.45);
    g.lineTo(target.x + h * 0.25, target.y - h * 0.25);
    g.lineTo(x + h * 0.08, y - h * 0.08);
    g.closePath();
    g.fill();
    g.restore();
  }
  const img = v.image('lampe');
  if (img) {
    drawImageFit(g, img, { x: x - h * 0.4, y: y - h * 0.5, w: h * 0.8, h: h * 1.05 }, 'contain');
    return;
  }
  g.save();
  g.fillStyle = v.th.dark ? '#5d6672' : '#4a525c';
  g.fillRect(x + h * 0.1, y - h * 0.05, h * 0.06, h * 0.6);
  g.beginPath();
  g.moveTo(x - h * 0.22, y - h * 0.18);
  g.lineTo(x + h * 0.2, y - h * 0.3);
  g.lineTo(x + h * 0.12, y + h * 0.12);
  g.closePath();
  g.fill();
  g.fillStyle = on ? '#ffe27a' : v.th.dark ? '#8f969e' : '#c9cdd2';
  g.beginPath();
  g.arc(x - h * 0.06, y - h * 0.02, h * 0.1, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Ein Reagenzglas mit Füllung. */
function drawTube(v: View, b: Bench, t: Tube, cx: number, top: number, h: number, w: number, o: { selected: boolean; time: number }): void {
  const g = v.g;
  const x = cx - w / 2;
  const bottom = top + h;
  const path = () => {
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x, bottom - w / 2);
    g.arc(cx, bottom - w / 2, w / 2, Math.PI, 0, true);
    g.lineTo(x + w, top);
  };
  const water = t.kind === 'phenol';
  const liquidTop = top + h * (0.42 - Math.min(0.12, t.added * 0.03));
  const strength = bromineStrength(t);
  g.save();
  path();
  g.closePath();
  g.clip();
  g.fillStyle = withAlpha(bromineColor(v, t.added > 0 ? strength : 0, water), t.added > 0 ? 0.88 : 0.6);
  g.fillRect(x, liquidTop, w, bottom - liquidTop);
  // Niederschlag (Tribromphenol): weiße Trübung und Bodensatz
  if (water && t.product > 0.01) {
    const amount = Math.min(1, t.product);
    g.fillStyle = withAlpha('#ffffff', 0.25 + 0.35 * amount);
    g.fillRect(x, liquidTop, w, bottom - liquidTop);
    g.fillStyle = v.th.dark ? '#d8d2bf' : '#e6dfc6';
    g.fillRect(x, bottom - w * 0.5 - h * 0.12 * amount, w, h);
  }
  // Eisenspäne
  if (t.kind === 'eisen' && b.iron) {
    for (let i = 0; i < 9; i++) {
      g.fillStyle = v.th.dark ? '#5a5f66' : '#4d5258';
      g.beginPath();
      g.arc(x + w * (0.2 + ((i * 37) % 11) / 18), bottom - w * (0.25 + ((i * 17) % 5) / 14), w * 0.07, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Oberfläche
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(x, liquidTop + 2);
  g.quadraticCurveTo(cx, liquidTop + 5, x + w, liquidTop + 2);
  g.stroke();
  // Gasbläschen bei laufender Reaktion
  const running = tubeRate(b, t) > 0 && t.br > 0.03 && !v.still;
  if (running) {
    for (let i = 0; i < 7; i++) {
      const ph = (o.time * 0.8 + i / 7) % 1;
      g.fillStyle = withAlpha('#ffffff', 0.7 * (1 - ph));
      g.beginPath();
      g.arc(x + w * (0.25 + ((i * 29) % 10) / 20), bottom - w * 0.4 - ph * (bottom - liquidTop - w * 0.5), w * 0.06, 0, Math.PI * 2);
      g.fill();
    }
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
  if (o.selected) {
    g.save();
    g.strokeStyle = v.th.series[0]!;
    g.setLineDash([4, 3]);
    g.lineWidth = 1.5;
    roundRect(g, x - 7, top - h * 0.36, w + 14, h * 1.36 + 8, 8);
    g.stroke();
    g.restore();
  }
  // feuchtes Indikatorpapier an der Öffnung
  const red = indicatorRed(t);
  const paper = mixColor(v.th.dark ? '#7ba35a' : '#9cc46c', '#d3393a', red);
  g.save();
  g.fillStyle = paper;
  roundRect(g, cx - w * 0.12, top - h * 0.3, w * 0.24, h * 0.3, 2);
  g.fill();
  g.restore();
  // HBr-Nebel
  if (t.hbr > 0.02 && t.br > 0.02 && !v.still) {
    for (let i = 0; i < 6; i++) {
      const ph = (o.time * 0.6 + i / 6) % 1;
      g.fillStyle = withAlpha(v.th.dark ? '#d9dde3' : '#ffffff', 0.5 * (1 - ph));
      g.beginPath();
      g.arc(cx + Math.sin(i * 2.1 + o.time) * w * 0.3, top - ph * h * 0.22, w * (0.12 + ph * 0.2), 0, Math.PI * 2);
      g.fill();
    }
  }
  // Wärme unter Glas 3
  if (t.kind === 'licht' && b.light) {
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

export function drawExperiment(v: View, r: Rect, s: ExperimentState): void {
  if (r.w <= 24 || r.h <= 36) return;
  const pad = 12;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const left: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.55 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(r.h * 0.47, 440) };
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
  drawBackground(v, c);
  // Einleitung und Sicherheitshinweis auf deckenden Plaketten; die Gläser stehen dazwischen
  const textW = c.w - 32;
  const introH = wrap(v, v.tr('xIntro'), textW, 12.5).length * 12.5 * 1.38 + 12;
  const introBottom = c.y + 8 + introH;
  const noteH = wrap(v, v.tr('xSafety'), textW, 11.5, 600).length * 11.5 * 1.38 + 12;
  const noteTop = c.y + c.h - 8 - noteH;
  plaque(v, c.x + 8, c.y + 8, c.w - 16, introH);
  paragraph(v, v.tr('xIntro'), c.x + 16, c.y + 14, textW, { size: 12.5, color: v.th.text });
  plaque(v, c.x + 8, noteTop, c.w - 16, noteH);
  paragraph(v, v.tr('xSafety'), c.x + 16, noteTop + 6, textW, { size: 11.5, color: v.th.series[1], weight: 600 });
  const stagger = !!v.image('staender') && c.w >= 430;
  // Platz unter dem Gestell für die Namen (ein oder zwei Zeilen) bzw. die Wärmeschlangen
  const bench = Math.min(c.y + c.h * 0.84, noteTop - (c.w >= 430 ? (stagger ? 46 : 28) : 14));
  // mit Foto: Löcher liegen dichter: Gläser stehen in den vier mittleren Löchern, Namen versetzt
  const rackW = v.image('staender') ? Math.min(c.w * 0.85, 440) : Math.min(c.w * 0.7, 470);
  const rackH = rackW * 0.27;
  const rackX = c.x + (c.w - rackW) / 2 - c.w * 0.05;
  const holes = drawRack(v, rackX, bench, rackW, rackH, false);
  const tubeW = Math.min(34, rackW * 0.085);
  // Papier und Nummer brauchen über dem Glas 0,36 · Höhe + 18 px
  const tubeH = Math.max(50, Math.min(c.h * 0.46, tubeW * 6, (bench - rackH * 0.1 - introBottom - 20) / 1.36));
  const tubeTop = bench - rackH * 0.1 - tubeH;
  // Lampe links oben vor Glas 3 (Licht von schräg oben)
  const lampH = Math.min(90, c.h * 0.2);
  drawLamp(v, holes[3]! + (holes[3]! - holes[2]!) * 1.15, Math.max(introBottom + lampH * 0.55, tubeTop - tubeH * 0.45 - lampH * 0.35), lampH, { x: holes[2]!, y: tubeTop + tubeH * 0.6 }, s.bench.light);
  s.bench.tubes.forEach((t, i) => {
    drawTube(v, s.bench, t, holes[i]!, tubeTop, tubeH, tubeW, { selected: s.selected === i, time: s.time });
    v.hit(`tube-${i}`, { x: holes[i]! - Math.min(tubeW, (holes[1]! - holes[0]!) / 2), y: tubeTop - tubeH * 0.35, w: Math.min(tubeW * 2, holes[1]! - holes[0]!), h: tubeH * 1.4 }, `${i + 1}: ${loc(v, TUBE_NAMES[t.kind])}`);
  });
  drawRack(v, rackX, bench, rackW, rackH, true);
  s.bench.tubes.forEach((t, i) => {
    tag(v, String(i + 1), holes[i]!, tubeTop - tubeH * 0.36 - 9, 13, 700);
    if (c.w >= 430) tag(v, loc(v, TUBE_NAMES[t.kind]), holes[i]!, bench + 15 + (stagger && i % 2 ? 19 : 0), 11);
  });
  drawDropper(v, Math.min(c.x + c.w - 30, rackX + rackW + 36), bench, Math.min(100, c.h * 0.22));
}

function drawTable(v: View, c: Rect, s: ExperimentState): void {
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, v.tr('xTable'), accent);
  const colName = c.x + 16;
  const narrow = c.w < 420;
  const colSw = c.x + (narrow ? 130 : Math.min(150, c.w * 0.36));
  const colObs = colSw + (narrow ? 28 : 40);
  label(v, v.tr('xGlass'), colName, y + 6, { size: 11.5, color: v.th.muted });
  label(v, v.tr('xObs'), colObs, y + 6, { size: 11.5, color: v.th.muted });
  y += 18;
  const obsW = c.x + c.w - 12 - colObs;
  s.bench.tubes.forEach((t, i) => {
    const obs = v.tr(`obs_${observation(s.bench, t)}`);
    const lines = Math.min(3, wrap(v, obs, obsW, 11.5).length);
    const rowH = Math.max(c.h < 420 ? 30 : 42, lines * 13.5 + 6);
    const sel = s.selected === i;
    if (sel) {
      v.g.save();
      v.g.fillStyle = withAlpha(accent, v.th.dark ? 0.16 : 0.08);
      roundRect(v.g, c.x + 8, y - 2, c.w - 16, rowH, 6);
      v.g.fill();
      v.g.restore();
    }
    label(v, `${i + 1} ${loc(v, TUBE_NAMES[t.kind])}`, colName, y + rowH / 2 - 1, { size: 12, weight: sel ? 650 : 500 });
    if (t.added > 0) {
      v.g.save();
      v.g.fillStyle = bromineColor(v, bromineStrength(t), t.kind === 'phenol');
      roundRect(v.g, colSw, y + rowH / 2 - 8, narrow ? 22 : 28, 14, 3);
      v.g.fill();
      v.g.strokeStyle = withAlpha(v.th.text, 0.3);
      v.g.stroke();
      v.g.restore();
    }
    // Textblock mittig: eine Zeile steht genau auf der Höhe des Glasnamens
    paragraph(v, obs, colObs, y + rowH / 2 - 9 - ((lines - 1) * 13.5) / 2, obsW, { size: 11.5, maxLines: 3, lineHeight: 13.5 });
    v.hit(`row-${i}`, { x: c.x + 8, y: y - 2, w: c.w - 16, h: rowH }, `${i + 1}: ${obs}`);
    y += rowH + 2;
  });
  y += 6;
  const t = s.bench.tubes[s.selected] ?? s.bench.tubes[0]!;
  const mech = tubeMechanism(s.bench, t);
  const eq = tubeEquation(s.bench, t);
  if (eq && mech !== 'none') {
    label(v, equationText(eq), c.x + 16, y + 8, { size: 13, weight: 600 });
    const ok = equationBalanced(eq);
    y += 19;
    label(v, v.tr(ok ? 'balanced' : 'unbalanced'), c.x + 16, y + 6, { size: 11.5, color: ok ? v.th.series[2] : v.th.series[1] });
    y += 17;
    label(v, loc(v, EXP_PRODUCT[mech]), c.x + 16, y + 6, { size: 12, weight: 600 });
    y += 17;
    y += paragraph(v, loc(v, EXP_TYPE[mech]), c.x + 16, y, c.w - 32, { size: 11.5, color: v.th.muted, maxLines: 2 }) + 4;
  } else {
    y += paragraph(v, v.tr(t.kind === 'eisen' ? 'xNoIron' : t.kind === 'licht' ? 'xNoLight' : 'xNoReact'), c.x + 16, y, c.w - 32, { size: 12, color: v.th.muted, maxLines: 3 }) + 6;
  }
  if (s.numbers && t.added > 0) {
    const bal = bromineAtoms(t);
    y += paragraph(v, v.tr('xAmounts', { b: v.fmt.num(t.br, 2), p: v.fmt.num(t.product, 2), h: v.fmt.num(t.hbr, 2), a: v.fmt.num(bal.added, 1), f: v.fmt.num(bal.found, 1) }), c.x + 16, y, c.w - 32, { size: 11, color: v.th.muted, maxLines: 2 }) + 4;
  }
  const zoom: Rect = { x: c.x + 12, y: y + 4, w: c.w - 24, h: c.y + c.h - y - 16 };
  if (zoom.h > 80) drawParticles(v, zoom, s.bench, t);
}

/** Teilchen im gewählten Glas. */
function drawParticles(v: View, r: Rect, b: Bench, t: Tube): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.15);
  g.stroke();
  g.restore();
  label(v, v.tr('xZoom', { n: TUBE_KINDS.indexOf(t.kind) + 1 }), r.x + 10, r.y + 12, { size: 12, weight: 600 });
  const box: Rect = { x: r.x + 6, y: r.y + 24, w: r.w - 12, h: r.h - 28 };
  const cols = Math.max(4, Math.floor(box.w / 50));
  const mech = tubeMechanism(b, t);
  const items: string[] = [];
  const nBr = Math.round(t.br * 3);
  const nProd = Math.round(t.product * 3);
  const nHbr = Math.min(4, Math.round(t.hbr * 2));
  const nSolvent = Math.max(2, cols * 2 - nBr - nProd - nHbr);
  for (let i = 0; i < nSolvent; i++) items.push('solvent');
  for (let i = 0; i < nProd; i++) items.push('product');
  for (let i = 0; i < nBr; i++) items.push(mech === 'kern' ? 'brfe' : mech === 'kette' && i % 2 === 0 ? 'rad' : 'br2');
  for (let i = 0; i < nHbr; i++) items.push('hbr');
  const mixed = items.map((it, i) => ({ it, k: (i * 7919) % 101 })).sort((a, c) => a.k - c.k).map((o) => o.it);
  const rows = Math.max(1, Math.ceil(mixed.length / cols));
  const cw = box.w / cols;
  const rh = box.h / rows;
  const brDot = (x: number, y: number, rr: number) => drawSphere(g, x, y, rr, atomColor(v.colors, 'Br'), { dark: v.th.dark });
  mixed.forEach((it, i) => {
    const x = box.x + cw * ((i % cols) + 0.5);
    const y = box.y + rh * (Math.floor(i / cols) + 0.5);
    const sz = Math.min(cw, rh) * 0.8;
    if (it === 'br2') {
      brDot(x - sz * 0.13, y, sz * 0.15);
      brDot(x + sz * 0.13, y, sz * 0.15);
    } else if (it === 'rad') {
      brDot(x, y, sz * 0.15);
      label(v, '•', x + sz * 0.2, y - sz * 0.2, { size: sz * 0.4, color: v.th.text });
    } else if (it === 'brfe') {
      brDot(x - sz * 0.2, y, sz * 0.14);
      label(v, 'δ+', x - sz * 0.2, y - sz * 0.28, { size: Math.max(8, sz * 0.2), align: 'center', color: v.th.muted });
      g.fillStyle = v.th.dark ? '#8a9099' : '#5d636b';
      g.beginPath();
      g.arc(x + sz * 0.2, y, sz * 0.16, 0, Math.PI * 2);
      g.fill();
    } else if (it === 'hbr') {
      g.fillStyle = v.th.dark ? '#e6e8eb' : '#9aa3ad';
      g.beginPath();
      g.arc(x - sz * 0.14, y, sz * 0.08, 0, Math.PI * 2);
      g.fill();
      brDot(x + sz * 0.06, y, sz * 0.15);
    } else if (it === 'solvent') {
      if (t.kind === 'phenol') {
        if (i % 3 === 0 && t.phenol > 0.05) drawRing(v, x, y, sz * 0.24, { circle: true, subs: ['OH', null, null, null, null, null], subSize: Math.max(7, sz * 0.18), lineWidth: 1.1 });
        else {
          g.fillStyle = withAlpha(v.th.series[0]!, 0.55);
          g.beginPath();
          g.arc(x, y, Math.max(2.5, sz * 0.08), 0, Math.PI * 2);
          g.fill();
        }
      } else drawRing(v, x, y + sz * 0.05, sz * 0.24, { circle: true, subs: ['CH₃', null, null, null, null, null], subSize: Math.max(7, sz * 0.17), lineWidth: 1.1 });
    } else {
      const subs: (string | null)[] =
        mech === 'kette' ? ['CH₂Br', null, null, null, null, null] : mech === 'phenol' ? ['OH', 'Br', null, 'Br', null, 'Br'] : i % 2 ? ['CH₃', 'Br', null, null, null, null] : ['CH₃', null, null, 'Br', null, null];
      drawRing(v, x, y + sz * 0.05, sz * 0.22, { circle: true, subs, subSize: Math.max(7, sz * 0.15), lineWidth: 1.1 });
    }
  });
  if (mech === 'none' && t.br > 0) label(v, v.tr('xZoomNone'), box.x + box.w - 4, box.y + box.h - 6, { size: 10.5, align: 'right', color: v.th.muted, halo: true });
}
