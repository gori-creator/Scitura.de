/**
 * Geräte der Simulation „Luft“: Holzspan mit Glut oder Flamme, Kerze,
 * Strohhalm, Luftpumpe (Foto aus `images` oder gezeichnete Ersatzgrafik),
 * Kacheln der Gase, Anzeige „Sauerstoff im Glas“ und Kalkwasser-Glas.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawFlame, drawGasJar, drawTestTube, mixColor } from '../../../sim-core/chem';
import { label, loc, measure, T, type View } from './common';
import { GAS, hash, PARTS, type GasId } from './model';
import { drawMol, partColor } from './particles';

/* ------------------------------------------------------------------ */
/* Holzspan                                                              */
/* ------------------------------------------------------------------ */

/**
 * Holzspan von (x1, y1) zur Spitze (x2, y2). `glow` 0 … 1 Glut, `flame`
 * Flammenhöhe in px (0 = keine Flamme), `out` = erloschen (Rauchfaden).
 */
export function drawSplint(v: View, x1: number, y1: number, x2: number, y2: number, o: { glow: number; flame: number; out: boolean }): void {
  const g = v.g;
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 4) return;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const th = Math.max(4, Math.min(9, len * 0.045));
  const img = v.image('holzspan');
  g.save();
  g.translate(x1, y1);
  g.rotate(ang);
  if (img) {
    // Foto der Länge nach auf den ganzen Span strecken (sonst Lücke zur Glut)
    const hh = Math.max(th * 1.5, Math.min(th * 3.2, (len * img.height) / Math.max(1, img.width)));
    g.drawImage(img, 0, -hh / 2, len, hh);
  } else {
    // Ersatz: Holzleiste mit Maserung, Spitze verkohlt
    roundRect(g, 0, -th / 2, len, th, th * 0.3);
    const lg = g.createLinearGradient(0, -th / 2, 0, th / 2);
    lg.addColorStop(0, '#e2bf86');
    lg.addColorStop(1, '#b98a4c');
    g.fillStyle = lg;
    g.fill();
    g.strokeStyle = withAlpha('#5b3b17', 0.5);
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = withAlpha('#7a5226', 0.35);
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(len * 0.05, -th * 0.25 + i * th * 0.25);
      g.lineTo(len * 0.8, -th * 0.2 + i * th * 0.22);
      g.stroke();
    }
  }
  // verkohltes Ende
  const charL = Math.min(len * 0.12, 16);
  g.fillStyle = '#2b211a';
  roundRect(g, len - charL, -th / 2, charL, th, th * 0.3);
  g.fill();
  g.restore();
  // Glut
  if (o.glow > 0 && !o.out) {
    const gr = th * (1.2 + o.glow * 1.6);
    const rg = g.createRadialGradient(x2, y2, 0, x2, y2, gr);
    rg.addColorStop(0, withAlpha('#fff3b0', 0.95));
    rg.addColorStop(0.35, withAlpha('#ff8a1f', 0.85 * (0.4 + 0.6 * o.glow)));
    rg.addColorStop(1, withAlpha('#ff5a00', 0));
    g.save();
    g.fillStyle = rg;
    g.beginPath();
    g.arc(x2, y2, gr, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  if (o.flame > 0 && !o.out) {
    drawFlame(g, { x: x2, y: y2 + o.flame * 0.15, h: o.flame, theme: v.th, time: v.still ? 0 : v.time, sooty: 0.15 });
  }
  if (o.out) {
    // dünner Rauchfaden
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.55);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x2, y2);
    const t = v.still ? 0 : v.time;
    for (let i = 1; i <= 8; i++) g.lineTo(x2 + Math.sin(i * 0.9 + t * 2) * 4, y2 - i * 5);
    g.stroke();
    g.restore();
  }
}

/* ------------------------------------------------------------------ */
/* Kerze                                                                 */
/* ------------------------------------------------------------------ */

/** Kerze mit Mitte unten (x, y) und Höhe h; gibt die Spitze des Dochts zurück. */
export function drawCandle(v: View, x: number, y: number, h: number, flame: number, out: boolean): { wickX: number; wickY: number } {
  const g = v.g;
  const w = h * 0.4;
  const img = v.image('kerze');
  const wickY = y - h * 0.97;
  if (img) {
    drawImageFit(g, img, { x: x - w * 0.8, y: y - h, w: w * 1.6, h: h });
  } else {
    g.save();
    // Wachs
    const lg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    lg.addColorStop(0, v.th.dark ? '#d7d2c4' : '#efe9da');
    lg.addColorStop(0.5, '#fffaf0');
    lg.addColorStop(1, v.th.dark ? '#bdb6a4' : '#ddd5c0');
    roundRect(g, x - w / 2, y - h * 0.88, w, h * 0.88, 3);
    g.fillStyle = lg;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1.2;
    g.stroke();
    // Wachsrand oben
    g.beginPath();
    g.ellipse(x, y - h * 0.88, w / 2, w * 0.12, 0, 0, Math.PI * 2);
    g.fillStyle = v.th.dark ? '#e9e3d3' : '#fbf6ea';
    g.fill();
    g.stroke();
    // Docht
    g.strokeStyle = '#2f2a24';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y - h * 0.88);
    g.quadraticCurveTo(x + 1.5, y - h * 0.93, x + 0.5, wickY);
    g.stroke();
    g.restore();
  }
  if (flame > 0 && !out) drawFlame(g, { x: x + 0.5, y: wickY + 2, h: h * 0.42 * flame, theme: v.th, time: v.still ? 0 : v.time, sooty: 0.35 });
  if (out) {
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.5);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, wickY);
    const t = v.still ? 0 : v.time;
    for (let i = 1; i <= 10; i++) g.lineTo(x + Math.sin(i * 0.8 + t * 2) * Math.min(5, h * 0.06), wickY - i * Math.min(5, h * 0.045));
    g.stroke();
    g.restore();
  }
  return { wickX: x, wickY };
}

/* ------------------------------------------------------------------ */
/* Strohhalm und Luftpumpe                                               */
/* ------------------------------------------------------------------ */

/** Strohhalm von oben (x, top) bis unten (x, bottom) */
export function drawStraw(v: View, x: number, top: number, bottom: number): void {
  const g = v.g;
  const w = Math.max(5, Math.min(9, (bottom - top) * 0.05));
  const img = v.image('strohhalm');
  if (img) {
    drawImageFit(g, img, { x: x - w * 1.5, y: top, w: w * 3, h: bottom - top });
    return;
  }
  g.save();
  roundRect(g, x - w / 2, top, w, bottom - top, w / 2);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.25);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.85);
  g.lineWidth = 1.4;
  g.stroke();
  // Streifen
  g.clip();
  g.strokeStyle = withAlpha(v.th.series[1]!, 0.55);
  g.lineWidth = 2;
  for (let y = top - w; y < bottom; y += 10) {
    g.beginPath();
    g.moveTo(x - w, y);
    g.lineTo(x + w, y + 6);
    g.stroke();
  }
  g.restore();
}

/**
 * Luftpumpe (Mitte unten x, y, Höhe h) mit Schlauch zum Punkt (tx, ty).
 * `stroke` 0 … 1: Stellung des Kolbens.
 */
export function drawPump(v: View, x: number, y: number, h: number, tx: number, ty: number, stroke: number): void {
  const g = v.g;
  const w = h * 0.32;
  const img = v.image('luftpumpe');
  // Schlauch
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + w * 0.4, y - h * 0.12);
  g.bezierCurveTo(x + w * 1.5, y - h * 0.05, tx - 20, ty - h * 0.9, tx, ty);
  g.stroke();
  g.restore();
  if (img) {
    drawImageFit(g, img, { x: x - w, y: y - h, w: w * 2, h: h });
    return;
  }
  g.save();
  // Zylinder
  roundRect(g, x - w / 2, y - h * 0.78, w, h * 0.78, 5);
  g.fillStyle = v.th.dark ? '#33465f' : '#5b7fb3';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1.2;
  g.stroke();
  // Fuß
  roundRect(g, x - w * 0.9, y - h * 0.06, w * 1.8, h * 0.06, 3);
  g.fillStyle = v.th.dark ? '#273445' : '#3c5476';
  g.fill();
  // Kolbenstange und Griff
  const top = y - h * 0.78 - h * 0.2 * (1 - stroke);
  g.fillStyle = v.th.dark ? '#a7b3c2' : '#7c8796';
  g.fillRect(x - 2, top, 4, y - h * 0.78 - top + 4);
  roundRect(g, x - w * 0.75, top - 8, w * 1.5, 9, 4);
  g.fillStyle = v.th.dark ? '#1c2633' : '#26303d';
  g.fill();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Gase als Kacheln                                                       */
/* ------------------------------------------------------------------ */

/** Kleines Gefäß mit einer Teilchenprobe des Gases (Symbolbild einer Kachel) */
export function gasIcon(v: View, gas: GasId, cx: number, cy: number, s: number): void {
  const g = v.g;
  const mix = GAS[gas].mix;
  const w = s * 0.62;
  const h = s * 0.86;
  g.save();
  roundRect(g, cx - w / 2, cy - h / 2, w, h, w * 0.18);
  g.fillStyle = v.th.dark ? withAlpha('#9fc4ff', 0.08) : withAlpha('#d8e8ff', 0.5);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  // 6 Teilchen nach Anteil
  const kinds: ('n2' | 'o2' | 'ar' | 'co2' | 'h2o')[] = [];
  const order = [...PARTS].sort((a, b) => mix[b] - mix[a]);
  for (const p of order) {
    const k = Math.round((mix[p] / 100) * 6);
    for (let i = 0; i < k && kinds.length < 6; i++) kinds.push(p);
  }
  // Ausatemluft und Kerzenluft: ein CO₂ sichtbar machen
  if ((gas === 'ausatem' || gas === 'kerzenluft') && !kinds.includes('co2')) kinds[kinds.length - 1] = 'co2';
  if (gas === 'ausatem') kinds[0] = 'h2o';
  while (kinds.length < 6) kinds.push(order[0]!);
  const r = s * 0.06;
  kinds.forEach((k, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = cx + (col - 0.5) * w * 0.48 + (hash(i + 3) - 0.5) * w * 0.12;
    const y = cy - h * 0.3 + row * h * 0.3 + (hash(i * 2 + 1) - 0.5) * h * 0.06;
    drawMol(v, x, y, k, k === 'co2' ? r * 0.8 : r, hash(i * 7) * Math.PI);
  });
}

/** Kachelleiste der Gase (eine oder zwei Reihen) */
/** Trennstelle für lange Gasnamen: an Wortfugen, sonst in der Mitte. */
export function splitPoint(name: string): number {
  if (name.length <= 12) return name.length;
  const parts = ['Kohlenstoff', 'Sauerstoff', 'Stickstoff', 'Ausatem', 'Kerzen', 'carbon '];
  for (const p of parts) {
    const i = name.indexOf(p);
    if (i === 0 && name.length > p.length + 2) return p.length;
  }
  return Math.ceil(name.length / 2);
}

export function drawGasTiles(v: View, r: Rect, ids: readonly GasId[], selected: readonly string[], o: { rows?: number; prefix?: string; marks?: Record<string, string> } = {}): void {
  const g = v.g;
  const rows = o.rows ?? 1;
  const perRow = Math.ceil(ids.length / rows);
  const gap = 6;
  const tw = (r.w - (perRow - 1) * gap) / perRow;
  const th = (r.h - (rows - 1) * gap) / rows;
  ids.forEach((id, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const t: Rect = { x: r.x + col * (tw + gap), y: r.y + row * (th + gap), w: tw, h: th };
    const sel = selected.includes(id);
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = sel ? withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = sel ? v.th.series[0]! : withAlpha(v.th.text, 0.16);
    g.lineWidth = sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    const name = loc(v, GAS[id].short);
    let size = 12.5;
    while (size > 11 && measure(v, name, size, 600) > t.w - 6) size -= 0.5;
    const fits = measure(v, name, size, 600) <= t.w - 4;
    const labelH = 16;
    const icon = Math.min(t.w - 10, t.h - labelH - 8);
    if (icon > 12) gasIcon(v, id, t.x + t.w / 2, t.y + 4 + icon / 2, icon);
    if (fits) label(v, name, t.x + t.w / 2, t.y + t.h - 10, { size, align: 'center', weight: sel ? 700 : 500 });
    else {
      // zu lang: auf zwei kurze Zeilen kürzen (z. B. „Kohlenstoff-“ / „dioxid“)
      const cut = splitPoint(name);
      const a = name.slice(0, cut);
      const b = name.slice(cut);
      label(v, b ? (a.endsWith(' ') ? a.trimEnd() : `${a}-`) : a, t.x + t.w / 2, t.y + t.h - 20, { size: 11, align: 'center', weight: sel ? 700 : 500 });
      if (b) label(v, b, t.x + t.w / 2, t.y + t.h - 8, { size: 11, align: 'center', weight: sel ? 700 : 500 });
    }
    const mark = o.marks?.[id];
    if (mark) {
      g.save();
      g.beginPath();
      g.arc(t.x + t.w - 11, t.y + 11, 9, 0, Math.PI * 2);
      g.fillStyle = v.th.series[3]!;
      g.fill();
      g.restore();
      label(v, mark, t.x + t.w - 11, t.y + 11.5, { size: 11, align: 'center', weight: 700, color: '#ffffff' });
    }
    v.hit(`${o.prefix ?? 'gas'}:${id}`, t, loc(v, GAS[id].name));
  });
}

/* ------------------------------------------------------------------ */
/* Standzylinder mit Gas                                                  */
/* ------------------------------------------------------------------ */

/** Standzylinder (Mitte unten x, y, Höhe h) mit zartem Gas-Schimmer; gibt den Innenraum zurück. */
export function gasJar(v: View, gas: GasId, x: number, y: number, h: number, cover = true): { top: number; left: number; right: number; bottom: number } {
  const mix = GAS[gas].mix;
  const tint = mix.co2 > 50 ? partColor(v, 'co2') : mix.o2 > 50 ? partColor(v, 'o2') : mix.n2 > 90 ? partColor(v, 'n2') : undefined;
  const geo = drawGasJar(v.g, { x, y, h, w: h * 0.42, theme: v.th, gas: tint, gasAlpha: 0.1, cover });
  return { top: geo.top, left: geo.inner.left, right: geo.inner.right, bottom: geo.inner.bottom };
}

/* ------------------------------------------------------------------ */
/* Kalkwasser                                                             */
/* ------------------------------------------------------------------ */

/** Farbe des Kalkwassers bei Trübung m (0 klar … 1 milchig) */
export function limeColor(v: View, m: number): string {
  const clear = v.th.dark ? '#4f7fa8' : '#b9dcf3';
  const milk = v.th.dark ? '#e4e9ef' : '#fbfbf8';
  return mixColor(clear, milk, Math.max(0, Math.min(1, m)));
}

/** Reagenzglas mit Kalkwasser; Trübung als weißer Schleier. Gibt die Oberfläche zurück. */
export function limeTube(v: View, x: number, y: number, h: number, m: number): { surface: number; halfWidth: number } {
  const geo = drawTestTube(v.g, { x, y, h, w: h * 0.22, theme: v.th, level: 0.55, liquid: limeColor(v, m) });
  if (m > 0.02) {
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(v.th.dark ? '#f2f5f8' : '#ffffff', 0.75 * m);
    g.beginPath();
    g.moveTo(x - geo.halfWidth, geo.surface + 1);
    g.lineTo(x + geo.halfWidth, geo.surface + 1);
    g.lineTo(x + geo.halfWidth, y - geo.halfWidth);
    g.arc(x, y - geo.halfWidth - 1.6, geo.halfWidth, 0, Math.PI);
    g.closePath();
    g.fill();
    // Körnchen als feine Punkte (Trübung auch ohne Farbe erkennbar)
    g.fillStyle = withAlpha(v.th.text, 0.22 * m);
    const n = Math.round(40 * m);
    for (let i = 0; i < n; i++) {
      const px = x + (hash(i * 3.1) - 0.5) * geo.halfWidth * 1.7;
      const py = geo.surface + 4 + hash(i * 5.7 + 2) * (y - geo.surface - geo.halfWidth - 6);
      g.beginPath();
      g.arc(px, py, 0.9, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  return { surface: geo.surface, halfWidth: geo.halfWidth };
}

/** Blasen im Kalkwasser (aus einem Rohr bei x, unten y0, bis zur Oberfläche y1) */
export function bubbles(v: View, x: number, y0: number, y1: number, hw: number, n: number, speed: number): void {
  if (n <= 0 || y0 <= y1) return;
  const g = v.g;
  const t = v.still ? 0.5 : v.time * speed;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.6);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const f = (t * 0.8 + i / n) % 1;
    const y = y0 - f * (y0 - y1);
    const xx = x + Math.sin(i * 2.1 + f * 6) * hw * 0.35;
    const r = 2 + hash(i) * 2.5;
    g.beginPath();
    g.arc(xx, y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Anzeige „Sauerstoff im Glas“                                          */
/* ------------------------------------------------------------------ */

/**
 * Halbkreis-Anzeige 0 … 25 % Sauerstoff mit roter Zone unter 16 %
 * (Kerze erlischt) und Marke bei 21 % (Luft).
 */
export function oxygenGauge(v: View, cx: number, cy: number, rad: number, o2: number, limit: number, simple: boolean): void {
  const g = v.g;
  const max = 25;
  const a = (x: number) => Math.PI + (Math.max(0, Math.min(max, x)) / max) * Math.PI;
  g.save();
  g.lineCap = 'butt';
  g.lineWidth = rad * 0.22;
  g.strokeStyle = withAlpha(v.th.text, 0.1);
  g.beginPath();
  g.arc(cx, cy, rad, Math.PI, 2 * Math.PI);
  g.stroke();
  g.strokeStyle = withAlpha(v.th.series[1]!, 0.55);
  g.beginPath();
  g.arc(cx, cy, rad, Math.PI, a(limit));
  g.stroke();
  g.strokeStyle = withAlpha(v.th.series[2]!, 0.55);
  g.beginPath();
  g.arc(cx, cy, rad, a(limit), 2 * Math.PI);
  g.stroke();
  // Striche
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 1.2;
  for (const x of [0, 5, 10, 15, 20, 25]) {
    const ang = a(x);
    g.beginPath();
    g.moveTo(cx + Math.cos(ang) * rad * 0.86, cy + Math.sin(ang) * rad * 0.86);
    g.lineTo(cx + Math.cos(ang) * rad * 1.13, cy + Math.sin(ang) * rad * 1.13);
    g.stroke();
  }
  // Zeiger
  const ang = a(o2);
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(ang) * rad * 0.95, cy + Math.sin(ang) * rad * 0.95);
  g.stroke();
  g.fillStyle = v.th.text;
  g.beginPath();
  g.arc(cx, cy, 4, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Beschriftung
  for (const x of [0, 25]) {
    const angx = a(x);
    label(v, `${x} %`, cx + Math.cos(angx) * Math.max(rad * 1.35, rad + 17), cy + Math.sin(angx) * rad * 1.35 + 8, { size: 11, align: 'center', color: v.th.muted });
  }
  const lAng = a(limit);
  const markX = cx + Math.cos(lAng) * (rad + 4);
  const markY = cy + Math.sin(lAng) * (rad + 4);
  const limitX = markX + 16;
  const limitY = markY - 5;
  g.save();
  g.strokeStyle = withAlpha(v.th.series[1]!, 0.75);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(markX, markY);
  g.lineTo(limitX - 4, limitY);
  g.stroke();
  g.restore();
  label(v, `${v.fmt.num(limit, 0)} %`, limitX, limitY, { size: 11, color: v.th.series[1], weight: 700 });
  const val = simple ? v.fmt.num(Math.round(o2), 0) : v.fmt.num(o2, 1);
  label(v, `${val} %`, cx, cy + 16, { size: 16, align: 'center', weight: 700 });
  label(v, T(v, 'Sauerstoff', 'oxygen'), cx, cy + 33, { size: 11.5, align: 'center', color: v.th.muted });
}
