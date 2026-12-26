/**
 * Ansicht „Versuch“ (Stoff-Ebene): Heptan mit wenig Brom in zwei
 * Reagenzgläsern im Abzug – eines im Licht, eines unter Alufolie. Im Licht
 * entfärbt sich das Gemisch, feuchtes Indikatorpapier über dem Glas wird
 * durch Bromwasserstoff rot. Eine Lupe zeigt die Teilchen dazu.
 */
import { drawImageFit, drawLabStand, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawLabLamp, drawLightCone, drawMolecule, drawGasTestTube, fitMolecule, glassColors, labLampGeometry, lightColor, mixColor, moleculeById, type Molecule } from '../../../sim-core/chem';
import { card, cardTitle, formulaSub, label, measure, paragraph, plate, wrap, type View } from './common';
import { bromineLeft } from './model';

export interface ExperimentState {
  /** Zeit seit Versuchsbeginn in s */
  t: number;
  /** Lichtstärke 0…1 auf das linke Glas */
  light: number;
  /** Zeit, die das linke Glas schon belichtet wurde (gewichtet mit der Lichtstärke) */
  dose: number;
  numbers: boolean;
}

/** Farbe von Brom in Heptan bei Anteil `left` (1 = Anfang, 0 = entfärbt). */
export function bromineColor(v: View, left: number): string {
  const brown = mixColor(v.th.series[1]!, v.th.series[3]!, 0.6);
  const clear = glassColors(v.th).tint;
  return mixColor(clear, brown, Math.max(0, Math.min(1, left)) * 0.9);
}

/** Indikatorfarbe: grün (neutral) → rot (sauer) mit dem Anteil HBr. */
function paperColor(v: View, acid: number): string {
  return mixColor(mixColor(v.th.series[2]!, '#ffffff', 0.35), v.th.series[1]!, Math.max(0, Math.min(1, acid)));
}

function drawBackground(v: View, r: Rect): number {
  const g = v.g;
  const img = v.image('abzug');
  const tableY = r.y + r.h * 0.86;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  if (img) {
    drawImageFit(g, img, r, 'cover');
    // leicht abdunkeln/aufhellen, damit Zeichnungen davor gut lesbar bleiben
    g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.35 : 0.18);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else {
    // gezeichneter Abzug: Rückwand, Frontscheibe oben, Arbeitsplatte
    const wall = g.createLinearGradient(0, r.y, 0, tableY);
    wall.addColorStop(0, v.th.dark ? '#1b2230' : '#e9edf2');
    wall.addColorStop(1, v.th.dark ? '#151b26' : '#dde3ea');
    g.fillStyle = wall;
    g.fillRect(r.x, r.y, r.w, tableY - r.y);
    g.fillStyle = withAlpha(v.th.text, 0.06);
    g.fillRect(r.x, r.y, r.w, r.h * 0.07);
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(r.x, r.y + r.h * 0.07);
    g.lineTo(r.x + r.w, r.y + r.h * 0.07);
    g.stroke();
    // Lüftungsschlitze
    for (let i = 0; i < 6; i++) {
      g.fillStyle = withAlpha(v.th.text, 0.07);
      roundRect(g, r.x + r.w * 0.2 + i * r.w * 0.1, r.y + r.h * 0.12, r.w * 0.06, 5, 2);
      g.fill();
    }
    const top = g.createLinearGradient(0, tableY, 0, r.y + r.h);
    top.addColorStop(0, v.th.dark ? '#2a3241' : '#c9d0d9');
    top.addColorStop(1, v.th.dark ? '#202734' : '#b8c0cb');
    g.fillStyle = top;
    g.fillRect(r.x, tableY, r.w, r.y + r.h - tableY);
  }
  g.restore();
  return tableY;
}

/** Gezeichnetes Stativ als Ersatz (Fuß, Stange, Klemme). */
function drawStandFallback(v: View, rodX: number, armY: number, armTo: number, floorY: number): void {
  const g = v.g;
  const metal = g.createLinearGradient(rodX - 4, 0, rodX + 4, 0);
  metal.addColorStop(0, '#5d6570');
  metal.addColorStop(0.45, '#d5dae1');
  metal.addColorStop(1, '#5d6570');
  g.save();
  g.fillStyle = v.th.dark ? '#2b3340' : '#3c4552';
  roundRect(g, rodX - 36, floorY - 8, 72, 9, 3);
  g.fill();
  g.fillStyle = metal;
  g.fillRect(rodX - 3, armY - 20, 6, floorY - armY + 14);
  g.fillRect(Math.min(rodX, armTo), armY - 3, Math.abs(armTo - rodX), 6);
  g.fillStyle = v.th.dark ? '#59616d' : '#6b7480';
  roundRect(g, armTo - 7, armY - 9, 14, 18, 3);
  g.fill();
  g.restore();
}

/** Alufolien-Hülle (Foto oder gezeichnet). */
function drawFoil(v: View, x: number, bottom: number, h: number, w: number): void {
  const img = v.image('alufolie');
  const r = { x: x - w * 0.85, y: bottom - h * 1.02, w: w * 1.7, h: h * 1.06 };
  if (img) {
    drawImageFit(v.g, img, r, 'cover');
    return;
  }
  const g = v.g;
  const grad = g.createLinearGradient(r.x, 0, r.x + r.w, 0);
  grad.addColorStop(0, '#8d949c');
  grad.addColorStop(0.3, '#e7eaee');
  grad.addColorStop(0.55, '#a9b0b8');
  grad.addColorStop(0.8, '#dfe3e8');
  grad.addColorStop(1, '#80878f');
  g.save();
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(r.x + 4, r.y + 6);
  for (let i = 0; i <= 8; i++) g.lineTo(r.x + (i / 8) * r.w, r.y + (i % 2 ? 0 : 8));
  g.lineTo(r.x + r.w - 2, r.y + r.h - 10);
  g.quadraticCurveTo(r.x + r.w / 2, r.y + r.h + 6, r.x + 2, r.y + r.h - 10);
  g.closePath();
  g.fill();
  // Knitterfalten
  g.strokeStyle = 'rgba(255,255,255,0.45)';
  g.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(r.x + r.w * (0.15 + i * 0.17), r.y + 14);
    g.lineTo(r.x + r.w * (0.1 + i * 0.18), r.y + r.h - 16);
    g.stroke();
  }
  g.restore();
}

/** Lupe: Teilchen im Reagenzglas (Heptan-Ausschnitt, Br₂, Br·, HBr). */
function drawZoom(v: View, cx: number, cy: number, rad: number, left: number, light: number, seed: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(cx, cy, Math.max(0, rad), 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#0d131c' : '#ffffff';
  g.fill();
  g.clip();
  const mols: [Molecule, number][] = [
    [moleculeById('bromine')!, Math.round(5 * left)],
    [moleculeById('bromine-atom')!, light > 0 && left > 0.02 ? 1 : 0],
    [moleculeById('hydrogen-bromide')!, Math.round(5 * (1 - left))],
    [moleculeById('propane')!, 3],
  ];
  let k = 0;
  for (const [m, n] of mols) {
    for (let i = 0; i < n; i++) {
      const a = (k * 2.399 + seed * 0.1) % (Math.PI * 2);
      const d = rad * (0.25 + ((k * 0.37) % 0.6));
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d;
      const bond = fitMolecule(m, 'ballstick', rad * 0.5, rad * 0.4, rad * 0.22);
      drawMolecule(g, m, { style: 'ballstick', cx: x, cy: y, bond, colors: v.colors, theme: v.th, rotation: a, radicalColor: v.th.series[1] });
      if (m.id === 'bromine-atom') {
        g.strokeStyle = v.th.series[1]!;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y, bond * 0.55, 0, Math.PI * 2);
        g.stroke();
      }
      k++;
    }
  }
  g.restore();
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, Math.max(0, rad), 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

export function drawExperiment(v: View, r: Rect, s: ExperimentState): void {
  const pad = 12;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const scene: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.64 - pad, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h * 0.4 };
  const tableY = drawBackground(v, scene);
  const g = v.g;
  const leftBr = bromineLeft(s.dose, 1);
  const h = Math.min(scene.h * 0.5, scene.w * 0.42);
  const tubeW = h * 0.17;
  const bottomY = tableY - h * 0.28;
  const x1 = scene.x + scene.w * 0.3;
  const x2 = scene.x + scene.w * 0.6;
  // Stative
  const stand = v.image('stativ');
  for (const tx of [x1, x2]) {
    const rodX = tx - h * 0.32;
    const armY = bottomY - h * 0.72;
    if (!(stand && drawLabStand(g, stand, { rodX, armY, armTo: tx, floorY: tableY + 4, scale: Math.max(0.3, h / 900), dpr: v.dpr, dark: v.th.dark }))) {
      drawStandFallback(v, rodX, armY, tx, tableY + 4);
    }
  }
  // Licht von rechts auf das linke Glas (über das rechte hinweg, das ja in Folie steckt)
  const lampY = tableY + 2;
  const lampH = h * 0.9;
  // das Foto der Lampe bleibt ganz in der Szene
  const photoW = labLampGeometry({ x: 0, y: lampY, h: lampH }).size * 3.2;
  const lampX = Math.min(scene.x + scene.w * 0.88, scene.x + scene.w - photoW * 0.7 - 2);
  const geo = labLampGeometry({ x: lampX, y: lampY, h: lampH });
  if (s.light > 0) {
    drawLightCone(g, { x: geo.mouthX, y: geo.mouthY, angle: Math.PI + 0.06, length: geo.mouthX - x1 + tubeW * 2, spread: 0.18, width: geo.size, intensity: s.light, theme: v.th });
  }
  // Reagenzgläser
  const liquid1 = bromineColor(v, leftBr);
  const liquid2 = bromineColor(v, 1);
  const gasBr = mixColor(v.th.series[1]!, v.th.series[3]!, 0.6);
  drawGasTestTube(g, { x: x1, y: bottomY, h, w: tubeW, theme: v.th, level: 0.45, liquid: liquid1, gas: gasBr, gasAlpha: 0.18 * leftBr });
  drawGasTestTube(g, { x: x2, y: bottomY, h, w: tubeW, theme: v.th, level: 0.45, liquid: liquid2, gas: gasBr, gasAlpha: 0.18 });
  drawFoil(v, x2, bottomY + tubeW * 0.2, h * 0.75, tubeW);
  // Indikatorpapier über dem linken Glas
  const acid = 1 - leftBr;
  const paper = { x: x1 - tubeW * 0.9, y: bottomY - h - tubeW * 1.3, w: tubeW * 1.8, h: tubeW * 0.9 };
  g.save();
  g.fillStyle = paperColor(v, Math.min(1, acid * 1.6));
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  roundRect(g, paper.x, paper.y, paper.w, paper.h, 2);
  g.fill();
  g.stroke();
  g.restore();
  const paper2 = { x: x2 - tubeW * 0.9, y: bottomY - h - tubeW * 1.3, w: tubeW * 1.8, h: tubeW * 0.9 };
  g.save();
  g.fillStyle = paperColor(v, 0);
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  roundRect(g, paper2.x, paper2.y, paper2.w, paper2.h, 2);
  g.fill();
  g.stroke();
  g.restore();
  // Lampe
  const img = v.image('lampe');
  if (img) {
    const ih = geo.size * 3.2;
    g.drawImage(img, lampX - ih * 0.3, lampY - ih, ih, ih);
    if (s.light > 0) {
      g.fillStyle = withAlpha(lightColor(v.th), 0.7 * s.light);
      g.beginPath();
      g.ellipse(geo.mouthX, geo.mouthY, Math.max(0, geo.size * 0.16), Math.max(0, geo.size * 0.42), 0, 0, Math.PI * 2);
      g.fill();
    }
  } else drawLabLamp(g, { x: lampX, y: lampY, h: lampH, theme: v.th, on: s.light });
  v.hit('lamp', { x: lampX - geo.size, y: geo.headY - geo.size, w: geo.size * 2, h: lampY - geo.headY + geo.size }, v.tr('lampTap'));
  // Beschriftungen auf deckenden Plaketten
  const tag = (text: string, cx: number, cy: number, size: number, muted = false) => {
    const w = measure(v, text, size, muted ? 400 : 650) + 14;
    const x = Math.max(scene.x + 4, Math.min(scene.x + scene.w - w - 4, cx - w / 2));
    plate(v, { x, y: cy - size, w, h: size * 2 - 2 });
    label(v, text, x + w / 2, cy, { size, align: 'center', weight: muted ? 400 : 650, color: muted ? v.th.muted : v.th.text });
  };
  tag(v.tr('tubeLight'), x1, bottomY + tubeW * 0.9, 12.5);
  tag(v.tr('tubeDark'), x2, bottomY + tubeW * 0.9, 12.5);
  tag(v.tr('paper'), paper.x + paper.w / 2, paper.y - 13, 12, true);
  const time = v.tr('time', { t: v.fmt.num(s.t, 0) });
  const timeW = measure(v, time, 13, 650) + 14;
  tag(time, wide ? scene.x + 8 + timeW / 2 : scene.x + scene.w - 8 - timeW / 2, scene.y + 18, 13);
  // Lupe und Erklärung
  const info: Rect = wide ? { x: scene.x + scene.w + pad, y: r.y + pad, w: r.w - scene.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: scene.y + scene.h + pad, w: r.w - 2 * pad, h: r.h - scene.h - 3 * pad };
  card(v, info, v.th.series[3]);
  let y = cardTitle(v, info, v.tr('zoomTitle'), v.th.series[3]);
  const txt = s.light <= 0 && s.dose < 0.5 ? v.tr('expStart') : leftBr > 0.15 ? v.tr('expRun') : v.tr('expDone');
  // Die Lupe gibt Höhe ab, damit der Erklärtext ganz passt (Text mindestens in 11 px)
  const txtNeed = wrap(v, txt, info.w - 28, 11).length * 15 + 8;
  const fixedNeed = 14 + (s.numbers ? 20 : 0) + 24 + txtNeed;
  const zr = Math.max(22, Math.min(info.w * 0.32, (info.h - (y - info.y)) * 0.26, (info.y + info.h - y - 4 - fixedNeed) / 2));
  drawZoom(v, info.x + info.w / 2, y + zr + 4, zr, leftBr, s.light, Math.floor(s.t * 0.5));
  // Linie von der Lupe zum Glas (nur breit)
  if (wide) {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(info.x, y + zr);
    g.lineTo(x1 + tubeW, bottomY - h * 0.2);
    g.stroke();
    g.restore();
  }
  y += 2 * zr + 14;
  if (s.numbers) {
    label(v, v.tr('brLeft', { p: v.fmt.num(leftBr * 100, 0) }), info.x + 14, y + 4, { size: 12.5, weight: 600 });
    y += 20;
  }
  label(v, `${formulaSub('C7H16')} + ${formulaSub('Br2')}  →  ${formulaSub('C7H15Br')} + ${formulaSub('HBr')}`, info.x + 14, y + 6, { size: 13 });
  y += 24;
  paragraph(v, txt, info.x + 14, y, info.w - 28, { size: 12.5, maxLines: Math.max(2, Math.floor((info.y + info.h - y - 8) / 17)) });
}
