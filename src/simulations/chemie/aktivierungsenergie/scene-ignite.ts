/**
 * Ansicht „Zünden“: Reagenzglas über dem Brenner (bzw. Knallgasprobe an der
 * Flamme), Teilchen-Zoom, Temperatur- und Umsatzkurve, Energiediagramm und
 * Zustand („läuft von selbst weiter“, „steht still“).
 */
import { drawLabStand, mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawSphere, drawTestTube } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, equationText, label, loc, measure, paragraph, polyline, ticks, wrap, type View } from './common';
import { igniteState, IGNITE_T, K0, type IgniteSample, type Mixture } from './model';
import { drawProfile } from './scene-energy';

export interface IgniteView {
  mix: Mixture;
  run: IgniteSample[];
  now: IgniteSample;
  numbers: boolean;
  simple: boolean;
}

export function drawIgnite(v: View, r: Rect, s: IgniteView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const labW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.44);
  const labH = narrow ? Math.min(330, Math.round(r.h * 0.38)) : r.h - 2 * pad;
  const lab: Rect = { x: pad, y: pad, w: labW, h: labH };
  const rx = narrow ? pad : lab.x + lab.w + pad;
  const ry = narrow ? lab.y + lab.h + pad : pad;
  const rw = narrow ? r.w - 2 * pad : r.w - labW - 3 * pad;
  const rh = r.h - ry - pad;
  const plotH = Math.round(rh * 0.44);
  const plot: Rect = { x: rx, y: ry, w: rw, h: plotH };
  const energy: Rect = { x: rx, y: ry + plotH + pad, w: rw, h: rh - plotH - pad };
  clipTo(v, lab, () => drawLab(v, lab, s));
  clipTo(v, plot, () => drawCurves(v, plot, s));
  clipTo(v, energy, () => drawEnergy(v, energy, s));
}

/* ---------------- Labor ---------------- */

function drawLab(v: View, r: Rect, s: IgniteView): void {
  const g = v.g;
  card(v, r, v.th.series[3]);
  const y0 = cardTitle(v, r, loc(v, s.mix.name), v.th.series[3]);
  const now = s.now;
  // Temperaturanzeige oben rechts
  const tC = now.T - K0;
  const tText = `ϑ = ${v.fmt.num(tC, 0)} °C`;
  // neben dem Titel, sonst links darunter
  const besideTitle = measureW(v, loc(v, s.mix.name)) * 1.3 + 40 + 116 < r.w;
  const bx = besideTitle ? r.x + r.w - 116 : r.x + 12;
  const by = besideTitle ? r.y + 9 : y0 + 2;
  roundRect(g, bx, by, 104, 26, 6);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.16 : 0.06);
  g.fill();
  label(v, tText, bx + 52, by + 13, { size: 13.5, weight: 700, align: 'center', color: tC > 300 ? v.th.series[3] : v.th.text });
  // Steht die Anzeige unter dem Titel, beginnt der Aufbau erst darunter
  const top = besideTitle ? y0 + 2 : by + 32;
  const inner: Rect = { x: r.x + 10, y: top, w: r.w - 20, h: r.y + r.h - top - 12 };
  const zoomR = Math.min(inner.w * 0.2, inner.h * 0.24, 70);
  const floor = inner.y + inner.h - 4;
  const appW = inner.w - zoomR * 2 - 16;
  const cx = inner.x + appW * 0.5;
  // Tisch
  g.save();
  g.strokeStyle = withAlpha(v.th.axis, 0.6);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(inner.x, floor);
  g.lineTo(inner.x + inner.w, floor);
  g.stroke();
  g.restore();
  const tubeH = Math.min(inner.h * 0.52, 190);
  if (s.mix.ignition === 'heat') {
    const burnerH = Math.min(inner.h * 0.34, 130);
    drawBurner(v, cx, floor, burnerH, now.on);
    const tubeBottom = floor - burnerH - Math.max(14, burnerH * 0.3);
    drawStandAndClamp(v, cx, tubeBottom - tubeH * 0.78, floor, inner.x + 14);
    drawSampleTube(v, cx, tubeBottom, tubeH, s);
  } else {
    drawPopTest(v, cx, floor, Math.min(inner.h * 0.62, 200), s);
  }
  // Teilchen-Zoom
  const zx = inner.x + inner.w - zoomR - 4;
  const zy = inner.y + zoomR + 6;
  drawZoom(v, zx, zy, zoomR, s);
}

function drawBurner(v: View, x: number, floor: number, h: number, on: boolean): void {
  const g = v.g;
  const img = v.image('burner');
  const top = floor - h;
  if (img) g.drawImage(img, x - h * 0.25, top, h * 0.5, h);
  else {
    g.save();
    const metal = mixColor(v.th.muted, v.th.bg, 0.35);
    g.fillStyle = metal;
    g.fillRect(x - h * 0.06, top, h * 0.12, h * 0.86);
    g.beginPath();
    g.ellipse(x, floor - h * 0.05, h * 0.24, h * 0.06, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = mixColor(v.th.muted, v.th.bg, 0.15);
    g.fillRect(x - h * 0.09, top + h * 0.58, h * 0.18, h * 0.08);
    g.restore();
  }
  if (on) flame(v, x, top, h * 0.42, '#5b84e6', 0.7);
}

/** Flamme als Tropfenform, flackernd */
function flame(v: View, x: number, y: number, h: number, color: string, alpha: number): void {
  const g = v.g;
  const flick = v.still ? 0 : Math.sin(v.time * 17) * 0.06 + Math.sin(v.time * 29) * 0.04;
  const w = h * 0.32;
  g.save();
  g.globalAlpha = alpha;
  const grad = g.createLinearGradient(x, y, x, y - h);
  grad.addColorStop(0, withAlpha(color, 0.95));
  grad.addColorStop(0.7, withAlpha(color, 0.55));
  grad.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.quadraticCurveTo(x - w * 0.7, y - h * 0.45, x + flick * w * 4, y - h * (1 + flick));
  g.quadraticCurveTo(x + w * 0.7, y - h * 0.45, x + w / 2, y);
  g.closePath();
  g.fill();
  g.fillStyle = withAlpha('#a9d4ff', 0.8);
  g.beginPath();
  g.ellipse(x, y - h * 0.18, w * 0.22, h * 0.16, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawStandAndClamp(v: View, x: number, clampY: number, floor: number, rodX0: number): void {
  const g = v.g;
  const photo = v.image('stand');
  // Foto: Fuß des Stativs (≈ 80 px breit) braucht links etwas mehr Platz als die Zeichnung
  const rodX = photo ? rodX0 + 30 : rodX0;
  if (photo && drawLabStand(g, photo, { rodX, armY: clampY, armTo: x - 12, floorY: floor, scale: 0.45, dpr: v.dpr, dark: v.th.dark })) {
    // Klemmbacken am Reagenzglas
    const c = mixColor(v.th.muted, v.th.bg, 0.25);
    g.save();
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x - 12, clampY - 6);
    g.lineTo(x - 12, clampY + 6);
    g.moveTo(x + 12, clampY - 6);
    g.lineTo(x + 12, clampY + 6);
    g.stroke();
    g.restore();
    return;
  }
  const c = mixColor(v.th.muted, v.th.bg, 0.25);
  g.save();
  g.strokeStyle = c;
  g.fillStyle = c;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(rodX, floor - 4);
  g.lineTo(rodX, clampY - 40);
  g.stroke();
  g.fillRect(rodX - 26, floor - 7, 60, 7);
  g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(rodX, clampY);
  g.lineTo(x - 10, clampY);
  g.stroke();
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x - 12, clampY - 6);
  g.lineTo(x - 12, clampY + 6);
  g.moveTo(x + 12, clampY - 6);
  g.lineTo(x + 12, clampY + 6);
  g.stroke();
  g.restore();
}

/** Reagenzglas mit Feststoff: unten umgesetzt, darüber der Rest; Glut an der Front */
function drawSampleTube(v: View, x: number, bottom: number, h: number, s: IgniteView): void {
  const g = v.g;
  const w = Math.max(22, h * 0.18);
  const geo = drawTestTube(g, { x, y: bottom, h, w, theme: v.th, level: 0 });
  const hw = geo.halfWidth;
  const fillH = h * 0.34;
  const front = bottom - fillH * s.now.x;
  const [before, after] = s.mix.colors;
  const hot = Math.max(0, Math.min(1, (s.now.T - 750) / 600));
  g.save();
  // Innenraum (Rechteck + runder Boden) als Beschnitt
  g.beginPath();
  g.moveTo(x - hw, bottom - fillH);
  g.lineTo(x - hw, bottom - hw);
  g.arc(x, bottom - hw, Math.max(0, hw), Math.PI, 0, true);
  g.lineTo(x + hw, bottom - fillH);
  g.closePath();
  g.clip();
  g.fillStyle = before;
  g.fillRect(x - hw, bottom - fillH, hw * 2, fillH);
  g.fillStyle = mixColor(after, '#ff6a1a', hot * 0.85);
  g.fillRect(x - hw, front, hw * 2, bottom - front + 1);
  // Körnung
  for (let i = 0; i < 46; i++) {
    const px = x - hw + ((i * 37) % 100) / 100 * hw * 2;
    const py = bottom - ((i * 53) % 97) / 97 * fillH;
    g.fillStyle = withAlpha(py > front ? '#000000' : '#ffffff', 0.18);
    g.fillRect(px, py, 2, 2);
  }
  // Glut an der Front
  if (s.now.r > 0.005 && s.now.x < 0.99) {
    const glow = g.createLinearGradient(0, front - 12, 0, front + 12);
    glow.addColorStop(0, withAlpha('#ffb03a', 0));
    glow.addColorStop(0.5, withAlpha('#ffb03a', 0.95));
    glow.addColorStop(1, withAlpha('#ff5a1a', 0));
    g.fillStyle = glow;
    g.fillRect(x - hw, front - 12, hw * 2, 24);
  }
  g.restore();
  // Kondenswasser beim Kupfersulfat
  if (s.mix.id === 'cuso4' && s.now.x > 0.02) {
    const n = Math.round(4 + 14 * Math.min(1, s.now.x * 2));
    for (let i = 0; i < n; i++) {
      const py = geo.top + 10 + ((i * 29) % 60) / 60 * h * 0.35;
      const px = x + (i % 2 ? hw - 2 : -hw + 2);
      g.fillStyle = withAlpha(v.th.series[5]!, 0.6);
      g.beginPath();
      g.arc(px, py, 1.8, 0, Math.PI * 2);
      g.fill();
    }
  }
}

/** Knallgasprobe: Reagenzglas mit der Öffnung nach unten, Flamme an die Öffnung */
function drawPopTest(v: View, cx: number, floor: number, h: number, s: IgniteView): void {
  const g = v.g;
  const w = Math.max(24, h * 0.17);
  const mouthY = floor - h * 0.42;
  // Glas um 180° gedreht: Kuppe oben
  g.save();
  g.translate(cx, mouthY - h);
  g.scale(1, -1);
  g.translate(-cx, -(mouthY - h));
  drawTestTube(g, { x: cx, y: mouthY - h, h, w, theme: v.th, level: 0 });
  g.restore();
  // Blitz beim Zünden
  const flash = Math.max(0, Math.min(1, (s.now.T - 1000) / 1500));
  if (flash > 0) {
    g.save();
    const grad = g.createRadialGradient(cx, mouthY - h * 0.4, 2, cx, mouthY - h * 0.4, h * 0.7);
    grad.addColorStop(0, withAlpha('#fff3b0', 0.95 * flash));
    grad.addColorStop(1, withAlpha('#ff9b3a', 0));
    g.fillStyle = grad;
    g.fillRect(cx - h * 0.7, mouthY - h * 1.1, h * 1.4, h * 1.4);
    g.restore();
    label(v, v.tr('pop'), cx + w, mouthY - h * 0.75, { size: 16, weight: 800, color: v.th.series[3] });
  }
  // Wassertröpfchen nach der Reaktion
  if (s.now.x > 0.5) {
    for (let i = 0; i < 10; i++) {
      g.fillStyle = withAlpha(v.th.series[5]!, 0.55);
      g.beginPath();
      g.arc(cx + (i % 2 ? w / 2 - 4 : -w / 2 + 4), mouthY - h * 0.2 - ((i * 23) % 50) / 50 * h * 0.6, 1.8, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Kerze mit Flamme bzw. Hand weg
  const candleX = cx;
  const candleTop = floor - h * 0.28;
  const candleImg = v.image('candle');
  if (candleImg) {
    // Foto: Dochtspitze am oberen Bildrand, Seitenverhältnis bleibt
    const ih = floor - candleTop + 6;
    const iw = (ih * candleImg.width) / candleImg.height;
    g.drawImage(candleImg, candleX - iw / 2, candleTop - 6, iw, ih);
  } else {
    g.save();
    g.fillStyle = mixColor('#f3ead2', v.th.bg, v.th.dark ? 0.3 : 0);
    g.fillRect(candleX - 8, candleTop, 16, floor - candleTop);
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(candleX, candleTop);
    g.lineTo(candleX, candleTop - 5);
    g.stroke();
    g.restore();
  }
  flame(v, candleX, candleTop - 4, h * 0.12, '#ffb84a', 0.9);
  if (s.now.on) {
    label(v, v.tr('flameAt'), cx + w * 0.9, mouthY + 4, { size: 11.5, color: v.th.muted });
  }
}

/* ---------------- Teilchen-Zoom ---------------- */

function drawZoom(v: View, x: number, y: number, R: number, s: IgniteView): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, Math.max(0, R), 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = withAlpha(v.th.axis, 0.7);
  g.lineWidth = 1.5;
  g.stroke();
  g.clip();
  const n = 16;
  const done = Math.round(s.now.x * n);
  const jiggle = v.still ? 0 : Math.sqrt(s.now.T / 293) * 1.6;
  const pr = R * 0.1;
  // Blitzen proportional zur Geschwindigkeit (wirksame Stöße)
  const flashRate = Math.min(1, s.now.r * 4);
  for (let i = 0; i < n; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const bx = x - R * 0.56 + col * R * 0.37;
    const by = y - R * 0.56 + row * R * 0.37;
    const jx = Math.sin(v.time * 9 + i * 2.1) * jiggle;
    const jy = Math.cos(v.time * 11 + i * 1.3) * jiggle;
    const product = i < done;
    drawUnit(v, s.mix.id, bx + jx, by + jy, pr, product);
    const blink = (Math.sin(v.time * 6 + i * 2.7) + 1) / 2;
    if (!product && i === done && flashRate > 0.02 && blink < flashRate) {
      g.strokeStyle = '#ffcf3a';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(bx + jx, by + jy, Math.max(0, pr * 2.1), 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.restore();
  wrap(v, v.tr(`zoom_${s.mix.id}`), R * 2 + 16, 11).forEach((ln, n) => label(v, ln, x + R, y + R + 12 + n * 14, { size: 11, color: v.th.muted, align: 'right' }));
}

/** Ein Baustein im Zoom: Edukte bzw. Produkt */
function drawUnit(v: View, mix: string, x: number, y: number, r: number, product: boolean): void {
  const g = v.g;
  const c = v.colors;
  const sphere = (dx: number, dy: number, rr: number, el: string) => drawSphere(g, x + dx, y + dy, rr, atomColor(c, el), { dark: v.th.dark });
  if (mix === 'fes') {
    if (product) {
      sphere(-r * 0.45, 0, r * 0.85, 'Fe');
      sphere(r * 0.5, 0, r * 0.8, 'S');
    } else {
      sphere(-r * 0.6, -r * 0.4, r * 0.8, 'Fe');
      sphere(r * 0.7, r * 0.5, r * 0.75, 'S');
    }
  } else if (mix === 'cuso4') {
    g.fillStyle = product ? mixColor('#eeeeea', v.th.bg, 0.2) : '#2f7fd0';
    g.fillRect(x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4);
    if (!product) {
      sphere(r * 0.95, -r * 0.6, r * 0.45, 'O');
      sphere(-r * 0.95, r * 0.6, r * 0.45, 'O');
    }
  } else {
    if (product) {
      sphere(0, 0, r * 0.75, 'O');
      sphere(-r * 0.7, r * 0.45, r * 0.45, 'H');
      sphere(r * 0.7, r * 0.45, r * 0.45, 'H');
    } else {
      sphere(-r * 0.35, -r * 0.3, r * 0.5, 'H');
      sphere(r * 0.25, -r * 0.3, r * 0.5, 'H');
      sphere(0, r * 0.6, r * 0.6, 'O');
    }
  }
}

/* ---------------- Kurven ---------------- */

function drawCurves(v: View, r: Rect, s: IgniteView): void {
  card(v, r, v.th.series[0]);
  const y = cardTitle(v, r, v.tr('curveTitle'), v.th.series[0]);
  const peak = Math.max(...s.run.map((p) => p.T)) - K0;
  const yMax = peak > 1500 ? Math.ceil(peak / 1000) * 1000 : peak > 600 ? Math.ceil(peak / 200) * 200 : Math.max(200, Math.ceil(peak / 50) * 50);
  // Legende neben dem Titel, wenn Platz ist; sonst in eigener Zeile darunter
  const inTitle = measureW(v, v.tr('curveTitle')) * 1.25 + measureW(v, v.tr('legendX')) + measureW(v, v.tr('legendT')) + 70 < r.w;
  const top = inTitle ? y : y + 16;
  const ax = axes(v, { x: r.x + 6, y: top, w: r.w - 40, h: r.y + r.h - top - 4 }, {
    x1: IGNITE_T,
    y1: yMax,
    xTicks: ticks(IGNITE_T, 6),
    yTicks: ticks(yMax, 4),
    xLabel: 't in s',
    yLabel: 'ϑ in °C',
    yFmt: (n) => v.fmt.num(n, 0),
    padLeft: 48,
  });
  // Wärmequelle an: Band über der Zeitachse
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.series[3]!, 0.14);
  let start: number | null = null;
  for (const p of s.run) {
    if (p.on && start === null) start = p.t;
    if (!p.on && start !== null) {
      g.fillRect(ax.X(start), ax.top, ax.X(p.t) - ax.X(start), ax.bottom - ax.top);
      start = null;
    }
  }
  if (start !== null) g.fillRect(ax.X(start), ax.top, ax.X(IGNITE_T) - ax.X(start), ax.bottom - ax.top);
  g.restore();
  const shown = s.run.filter((p) => p.t <= s.now.t + 1e-9);
  polyline(v, ax, shown.map((p) => [p.t, p.T - K0]), v.th.series[3]!, { width: 2.6 });
  // Umsatz auf eigener Skala (rechts, 0–100 %)
  polyline(v, ax, shown.map((p) => [p.t, p.x * yMax]), v.th.series[0]!, { width: 2, dash: [6, 4] });
  label(v, '100 %', ax.right + 4, ax.Y(yMax), { size: 10.5, color: v.th.series[0] });
  label(v, '0 %', ax.right + 4, ax.Y(0), { size: 10.5, color: v.th.series[0] });
  // Legende
  const ly = inTitle ? r.y + 22 : y + 4;
  const lx = inTitle ? r.x + r.w - 16 : r.x + r.w - 14;
  label(v, v.tr('legendX'), lx, ly, { size: 11, color: v.th.series[0], align: 'right', weight: 600 });
  label(v, v.tr('legendT'), lx - 18 - measureW(v, v.tr('legendX')), ly, { size: 11, color: v.th.series[3], align: 'right', weight: 600 });
  // Erklärung des getönten Bands: oberhalb der Zeichenfläche, nicht auf der Kurve
  const hb = v.tr('heaterBand');
  if (ax.left + 66 + measureW(v, hb) < ax.right) {
    g.save();
    g.fillStyle = withAlpha(v.th.series[3]!, 0.3);
    g.fillRect(ax.left + 52, ax.top - 12, 9, 9);
    g.restore();
    label(v, hb, ax.left + 65, ax.top - 8, { size: 11, color: v.th.series[3] });
  }
}

function measureW(v: View, s: string): number {
  v.g.save();
  v.g.font = `600 11px ${v.th.font}`;
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

/* ---------------- Energie und Zustand ---------------- */

function drawEnergy(v: View, r: Rect, s: IgniteView): void {
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('energyTitle'), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  // Text unter dem Diagramm, solange daneben zu wenig Breite für die Beschriftungen bliebe
  const narrow = r.w < 600;
  const basis = s.mix.basis ? ` (${loc(v, s.mix.basis)})` : '';
  const eqText = `${equationText(s.mix.equation.replace(/\((s|g|l)\)/g, ''))}${basis}`;
  // lange Gleichungen verkleinern, bis sie in die Karte passen
  let eqSize = 13;
  while (eqSize > 11 && measure(v, eqText, eqSize, 600) > w) eqSize -= 0.5;
  label(v, eqText, x0, y + 6, { size: eqSize, weight: 600 });
  y += 20;
  const textW = narrow ? w : Math.min(240, w * 0.4);
  const diagW = narrow ? w : w - textW - 12;
  // unter dem Diagramm Platz für Zustand und (in hohen Karten) Quellen
  const sources = !s.simple && s.numbers && (!narrow || r.h >= 236);
  const st = igniteState(s.now, s.mix);
  const stKey = st === 'running' && s.mix.dH > 0 ? 'st_running_endo' : `st_${st}`;
  const srcText = `${v.tr('dHis', { h: v.fmt.num(s.mix.dH, 1) })} (${s.mix.dHSource === 'lit' ? v.tr('srcLit') : v.tr('srcTable')})`;
  const eaModelText = v.tr(s.mix.dH > 0 ? 'eaModelEndo' : 'eaModel', { e: v.fmt.num(s.mix.ea, 0) });
  // Höhe, die die Texte unter dem Diagramm wirklich brauchen
  let textH = wrap(v, v.tr(stKey), w, 12.5, 650).length * 18 + 8;
  if (sources) textH += (wrap(v, srcText, w, 11.5).length + wrap(v, eaModelText, w, 11.5).length) * 16 + 6;
  const diagH = narrow ? Math.max(70, r.y + r.h - y - textH) : r.y + r.h - y - 8;
  drawProfile(v, { x: x0 - 6, y, w: diagW, h: diagH }, { ea: s.mix.ea, dH: s.mix.dH, numbers: s.numbers });
  const tx = narrow ? x0 : x0 + diagW + 12;
  let ty = narrow ? y + diagH + 4 : y;
  const color = st === 'self' ? v.th.series[3] : st === 'stopped' ? v.th.series[4] : st === 'done' ? v.th.series[2] : v.th.text;
  ty += paragraph(v, v.tr(stKey), tx, ty, textW, { size: 12.5, weight: 650, color, maxLines: 4 }) + 4;
  if (sources) {
    ty += paragraph(v, srcText, tx, ty, textW, { size: 11.5, color: v.th.muted, maxLines: 2, whole: true }) + 2;
    paragraph(v, eaModelText, tx, ty, textW, { size: 11.5, color: v.th.muted, maxLines: 5, whole: true });
  }
}
