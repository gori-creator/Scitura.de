/**
 * Zeichnungen der acht Vorgänge (Kerze, Eisenwolle, Brausetablette, Zucker
 * im Löffel, Eiswürfel, Salz im Wasser, Sand und Salz, Wachs im Löffel),
 * jeweils mit Fortschritt 0 … 1. Fotos aus `images` liegen darunter, wo es
 * passt; alles, was sich verändert (Flamme, Farbe, Blasen, Pfütze), bleibt
 * gezeichnet. Dazu kleine Bildzeichen für Kacheln und Karten.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, drawFlame, mixColor } from '../../../sim-core/chem';
import { label, loc, measure, type View } from './common';
import { hash, PROC, reactedAt, sugarShade, type ProcId, type SortCard } from './model';

/* ------------------------------------------------------------------ */
/* Stofffarben (aus dem Thema abgeleitet)                              */
/* ------------------------------------------------------------------ */

export function waxColor(v: View): string {
  return v.th.dark ? '#ece6d6' : '#f7f1e2';
}
export function ironColor(v: View): string {
  return mixColor(v.th.muted, v.th.text, 0.25);
}
export function rustColor(v: View): string {
  return v.th.dark ? '#c0643a' : '#a4522c';
}
export function waterColor(v: View): string {
  return withAlpha(v.th.series[0]!, v.th.dark ? 0.32 : 0.18);
}
export function sandColor(v: View): string {
  return v.th.dark ? '#cfb27a' : '#d6b676';
}
export function saltColor(v: View): string {
  return v.th.dark ? '#f2f4f7' : '#ffffff';
}
/** Zucker: weiß → hellgold → braun → schwarz */
export function sugarColor(v: View, shade: number): string {
  const stops = [v.th.dark ? '#f4f1ea' : '#fbfaf6', '#e9c46a', '#8a4b1e', '#1f1a17'];
  const i = Math.max(0, Math.min(2, Math.floor(shade)));
  return mixColor(stops[i]!, stops[i + 1]!, Math.max(0, Math.min(1, shade - i)));
}

function metal(v: View): string {
  return mixColor(v.th.muted, v.th.bg, 0.35);
}

/* ------------------------------------------------------------------ */
/* Grundteile                                                          */
/* ------------------------------------------------------------------ */

/** Kleine Schale (Uhrglas/Teller) mit Mitte unten */
function dish(v: View, cx: number, y: number, w: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.ellipse(cx, y - 4, w / 2, 7, 0, 0, Math.PI);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.12 : 0.07);
  g.fill();
  g.beginPath();
  g.ellipse(cx, y - 6, w / 2, 6, 0, 0, Math.PI * 2);
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
}

/** Teelicht mit Flamme, Mitte unten */
function tealight(v: View, cx: number, y: number, w: number, lit: boolean): number {
  const g = v.g;
  const h = w * 0.36;
  g.save();
  roundRect(g, cx - w / 2, y - h, w, h, 3);
  g.fillStyle = mixColor(v.th.muted, v.th.bg, 0.25);
  g.fill();
  g.beginPath();
  g.ellipse(cx, y - h, w / 2 - 2, 3, 0, 0, Math.PI * 2);
  g.fillStyle = waxColor(v);
  g.fill();
  g.strokeStyle = '#2f2a24';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(cx, y - h);
  g.lineTo(cx, y - h - 5);
  g.stroke();
  g.restore();
  if (lit) drawFlame(g, { x: cx, y: y - h - 3, h: w * 0.75, theme: v.th, time: v.still ? 0 : v.time, sooty: 0.2 });
  return y - h - 5 - w * 0.75;
}

/** Metalllöffel mit Griff nach rechts; gibt die Mitte der Mulde zurück */
function spoon(v: View, cx: number, cy: number, w: number): { x: number; y: number; rx: number; ry: number } {
  const g = v.g;
  const rx = w * 0.26;
  const ry = rx * 0.42;
  g.save();
  g.strokeStyle = metal(v);
  g.lineWidth = Math.max(3, w * 0.035);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx + rx * 0.9, cy - 1);
  g.lineTo(cx + w * 0.62, cy - w * 0.12);
  g.stroke();
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = mixColor(v.th.muted, v.th.bg, 0.55);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
  return { x: cx, y: cy, rx, ry };
}

/** Aufsteigende Dampf- oder Gasfäden */
function vapour(v: View, x: number, y: number, h: number, n: number, color: string): void {
  const g = v.g;
  const t = v.still ? 0 : v.time;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const ox = (k - (n - 1) / 2) * 9;
    g.beginPath();
    for (let i = 0; i <= 12; i++) {
      const yy = y - (i / 12) * h;
      const xx = x + ox + Math.sin(i * 0.9 + t * 2.4 + k) * 4;
      if (i === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  g.restore();
}

/** Blasen in einem Bereich */
function bubblesIn(v: View, r: Rect, n: number, seed: number, size = 3): void {
  const g = v.g;
  const t = v.still ? 0.37 : v.time;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.65);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const sp = 0.35 + hash(seed + i) * 0.6;
    const f = (hash(seed + i * 3.1) + t * sp) % 1;
    const x = r.x + 4 + hash(seed + i * 7.7) * (r.w - 8) + Math.sin(t * 3 + i) * 2;
    const y = r.y + r.h - f * r.h;
    const rad = size * (0.6 + hash(i + seed * 0.3) * 0.8);
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Die acht Vorgänge                                                   */
/* ------------------------------------------------------------------ */

export interface SceneOptions {
  /** Fortschritt 0 … 1 */
  p: number;
  /** läuft gerade (Bewegung) */
  running: boolean;
  /** Gefäß geschlossen (Waage) */
  closed?: boolean;
}

/** Zeichnet den Vorgang in das Rechteck; Boden ist die Unterkante. Gibt die Oberkante des Bilds zurück. */
export function drawProcScene(v: View, id: ProcId, r: Rect, o: SceneOptions): number {
  switch (id) {
    case 'kerze':
      return sceneCandle(v, r, o);
    case 'rosten':
      return sceneRust(v, r, o);
    case 'brause':
      return sceneFizz(v, r, o);
    case 'zucker':
      return sceneSugar(v, r, o);
    case 'eis':
      return sceneIce(v, r, o);
    case 'salz':
      return sceneSalt(v, r, o);
    case 'mischen':
      return sceneMix(v, r, o);
    default:
      return sceneWax(v, r, o);
  }
}

/** Kerze: wird kürzer, Flamme, aufsteigende (unsichtbare) Gase angedeutet */
function sceneCandle(v: View, r: Rect, o: SceneOptions): number {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  const fullH = Math.min(r.h * 0.62, r.w * 0.9);
  const burnt = reactedAt('kerze', o.p);
  const h = fullH * (1 - 0.55 * burnt);
  const w = Math.max(18, fullH * 0.36);
  dish(v, cx, base, w * 2.4);
  const top = base - 6 - h;
  const img = v.image('kerze');
  if (img) {
    // Foto: unten abschneiden, damit die Kerze kürzer wird
    g.save();
    g.beginPath();
    g.rect(cx - w, top, w * 2, h + 2);
    g.clip();
    drawImageFit(g, img, { x: cx - w * 1.1, y: top - fullH * 0.08, w: w * 2.2, h: fullH * 1.08 });
    g.restore();
  } else {
    g.save();
    const lg = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    lg.addColorStop(0, mixColor(waxColor(v), v.th.muted, 0.15));
    lg.addColorStop(0.5, waxColor(v));
    lg.addColorStop(1, mixColor(waxColor(v), v.th.muted, 0.25));
    roundRect(g, cx - w / 2, top, w, h, 3);
    g.fillStyle = lg;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1.2;
    g.stroke();
    g.beginPath();
    g.ellipse(cx, top, w / 2, w * 0.12, 0, 0, Math.PI * 2);
    g.fillStyle = waxColor(v);
    g.fill();
    g.stroke();
    g.restore();
  }
  // Docht und Flamme
  g.save();
  g.strokeStyle = '#2f2a24';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx, top);
  g.lineTo(cx + 1, top - 8);
  g.stroke();
  g.restore();
  const lit = o.p > 0.01 && o.p < 1;
  if (lit || o.p >= 1) drawFlame(g, { x: cx + 1, y: top - 6, h: Math.min(60, fullH * 0.42), theme: v.th, time: v.still ? 0 : v.time, sooty: 0.3 });
  if (lit || o.p >= 1) vapour(v, cx, top - fullH * 0.45, Math.min(r.h * 0.3, top - fullH * 0.45 - r.y - 4), 2, withAlpha(v.th.muted, 0.35));
  return top - fullH * 0.45;
}

/** Eisenwolle auf einem Teller: grau → rotbraun, Wassertröpfchen */
function sceneRust(v: View, r: Rect, o: SceneOptions): number {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  const s = Math.min(r.w * 0.62, r.h * 0.7);
  const rust = reactedAt('rosten', o.p);
  dish(v, cx, base, s * 1.35);
  const cy = base - 8 - s * 0.32;
  const img = v.image('eisenwolle');
  if (img) {
    drawImageFit(g, img, { x: cx - s / 2, y: cy - s * 0.38, w: s, h: s * 0.7 });
    if (rust > 0) {
      g.save();
      g.globalAlpha = 0.85 * rust;
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = rustColor(v);
      g.fillRect(cx - s / 2, cy - s * 0.4, s, s * 0.75);
      g.restore();
    }
  } else {
    // Knäuel aus vielen feinen Schlingen
    g.save();
    g.lineWidth = 1.1;
    for (let i = 0; i < 70; i++) {
      const a = hash(i * 1.7) * Math.PI * 2;
      const rr = s * (0.12 + hash(i * 2.3) * 0.22);
      const x = cx + Math.cos(a) * rr * 1.25;
      const y = cy + Math.sin(a) * rr * 0.6;
      const local = rust > hash(i * 5.3) * 0.9 ? 1 : 0;
      g.strokeStyle = withAlpha(local ? rustColor(v) : ironColor(v), 0.85);
      g.beginPath();
      g.ellipse(x, y, s * (0.06 + hash(i) * 0.09), s * (0.03 + hash(i * 3) * 0.05), hash(i * 9) * 3, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
  // feuchte Tröpfchen und Krümel
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.35);
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.arc(cx - s * 0.55 + hash(i * 4.1) * s * 1.1, base - 8 - hash(i * 2.9) * 6, 2 + hash(i) * 1.5, 0, Math.PI * 2);
    g.fill();
  }
  if (rust > 0.5) {
    g.fillStyle = rustColor(v);
    for (let i = 0; i < Math.round((rust - 0.5) * 30); i++) {
      g.beginPath();
      g.arc(cx - s * 0.4 + hash(i * 6.1) * s * 0.8, base - 7 - hash(i * 3.3) * 3, 1.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  return cy - s * 0.4;
}

/** Brausetablette fällt ins Wasserglas, sprudelt, wird kleiner */
function sceneFizz(v: View, r: Rect, o: SceneOptions): number {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  const bh = Math.min(r.h * 0.72, r.w * 0.95);
  const bw = bh * 0.78;
  const level = 0.72;
  const surface = base - bh * 0.8 * level;
  drawBeaker(g, { x: cx, y: base, h: bh, theme: v.th, level, liquid: waterColor(v), marks: false });
  const used = reactedAt('brause', o.p);
  const tabW = bw * 0.42 * Math.max(0.12, 1 - used);
  const started = o.p > 0;
  const ty = started ? base - 8 - tabW * 0.12 : base - bh - 22;
  if (used < 1) {
    const img = v.image('brausetablette');
    if (img && !started) drawImageFit(g, img, { x: cx - bw * 0.25, y: ty - bw * 0.25, w: bw * 0.5, h: bw * 0.5 });
    else {
      g.save();
      g.beginPath();
      g.ellipse(cx, ty, tabW / 2, Math.max(2, tabW * 0.14), 0, 0, Math.PI * 2);
      g.fillStyle = saltColor(v);
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.4);
      g.lineWidth = 1;
      g.stroke();
      g.restore();
    }
  }
  if (started && used < 1) {
    const n = Math.round(10 + 40 * (1 - used));
    bubblesIn(v, { x: cx - bw / 2 + 6, y: surface + 2, w: bw - 12, h: base - surface - 10 }, n, 3, 2.6);
    // Schaum oben
    g.save();
    g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.7);
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      g.arc(cx - bw / 2 + 8 + hash(i * 3.7) * (bw - 16), surface - 1 - hash(i) * 3, 2.5 + hash(i * 2) * 2, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    vapour(v, cx, surface - 6, Math.min(40, surface - r.y - 6), 3, withAlpha(v.th.muted, 0.28));
  }
  return started ? surface - 46 : ty - bw * 0.25;
}

/** Zucker im Löffel über dem Teelicht: weiß → geschmolzen → braun → schwarz */
function sceneSugar(v: View, r: Rect, o: SceneOptions): number {
  return spoonScene(v, r, o, 'zucker');
}

/** Wachs im Löffel: undurchsichtig → klar flüssig */
function sceneWax(v: View, r: Rect, o: SceneOptions): number {
  return spoonScene(v, r, o, 'wachs');
}

function spoonScene(v: View, r: Rect, o: SceneOptions, id: 'zucker' | 'wachs'): number {
  const g = v.g;
  const w = Math.min(r.w * 0.8, r.h * 1.1);
  const cx = r.x + r.w / 2 - w * 0.12;
  const base = r.y + r.h;
  const lit = o.p > 0.01;
  const flameTop = tealight(v, cx, base, Math.max(28, w * 0.24), lit && o.p < 1);
  const sy = Math.min(flameTop + 6, base - w * 0.42);
  const sp = spoon(v, cx, sy, w);
  const p = o.p;
  g.save();
  if (id === 'zucker') {
    const shade = sugarShade(p);
    const melt = Math.min(1, p / 0.3);
    const col = sugarColor(v, shade);
    // Häufchen → flache Schmelze
    const hh = sp.ry * (2.2 - 1.7 * melt);
    g.beginPath();
    g.ellipse(sp.x, sp.y - hh * 0.35, sp.rx * (0.7 + 0.22 * melt), hh, 0, Math.PI, 0);
    g.ellipse(sp.x, sp.y - hh * 0.35, sp.rx * (0.7 + 0.22 * melt), sp.ry * 0.5, 0, 0, Math.PI);
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.lineWidth = 1;
    g.stroke();
    if (melt < 1) {
      // Kristalle
      g.fillStyle = withAlpha(v.th.text, 0.18 * (1 - melt));
      for (let i = 0; i < 14; i++) g.fillRect(sp.x - sp.rx * 0.6 + hash(i * 2.2) * sp.rx * 1.2, sp.y - hh * 0.9 + hash(i * 1.3) * hh * 0.8, 2, 2);
    }
    if (shade > 1.6) {
      // Blasen in der Schmelze
      g.fillStyle = withAlpha('#000000', 0.25);
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.arc(sp.x - sp.rx * 0.5 + hash(i * 3 + Math.floor((v.still ? 0 : v.time) * 2)) * sp.rx, sp.y - hh * 0.4, 1.6, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
    if (shade > 2) vapour(v, sp.x, sp.y - sp.ry * 2, Math.min(70, sp.y - r.y - 20), 3, withAlpha(v.th.muted, 0.45));
    return sp.y - sp.ry * 2 - 70;
  }
  // Wachs: Stückchen werden klar und fließen zusammen
  const melt = reactedAt('wachs', p);
  const solid = waxColor(v);
  const liquid = mixColor(withAlpha(waxColor(v), 0.55), '#f2e3a6', 0.25);
  g.beginPath();
  g.ellipse(sp.x, sp.y, sp.rx * 0.82 * melt, sp.ry * 0.72 * melt, 0, 0, Math.PI * 2);
  g.fillStyle = liquid;
  g.fill();
  for (let i = 0; i < 5; i++) {
    const k = 1 - melt * (0.9 + hash(i) * 0.3);
    if (k <= 0.05) continue;
    const x = sp.x - sp.rx * 0.5 + hash(i * 2.7) * sp.rx;
    const y = sp.y - sp.ry * 0.6 - hash(i * 1.9) * sp.ry * 0.6;
    roundRect(g, x - 7 * k, y - 5 * k, 14 * k, 10 * k, 2);
    g.fillStyle = solid;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
  return sp.y - sp.ry * 3;
}

/** Eiswürfel auf dem Teller schmilzt zur Pfütze */
function sceneIce(v: View, r: Rect, o: SceneOptions): number {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  const s0 = Math.min(r.w * 0.42, r.h * 0.5);
  const m = reactedAt('eis', o.p);
  dish(v, cx, base, Math.min(r.w * 0.9, s0 * 3));
  // Pfütze
  if (m > 0) {
    g.save();
    g.beginPath();
    g.ellipse(cx, base - 7, s0 * (0.5 + 0.9 * Math.sqrt(m)), 5 + 3 * m, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.4 : 0.28);
    g.fill();
    g.restore();
  }
  const s = s0 * Math.cbrt(Math.max(0, 1 - m));
  if (s > 2) {
    const img = v.image('eiswuerfel');
    const top = base - 8 - s;
    if (img) drawImageFit(g, img, { x: cx - s * 0.6, y: top - s * 0.1, w: s * 1.2, h: s * 1.15 });
    else {
      g.save();
      roundRect(g, cx - s / 2, top, s, s, Math.max(2, s * 0.14));
      g.fillStyle = withAlpha(mixColor(v.th.series[0]!, '#ffffff', 0.7), v.th.dark ? 0.55 : 0.75);
      g.fill();
      g.strokeStyle = withAlpha(v.th.series[0]!, 0.7);
      g.lineWidth = 1.4;
      g.stroke();
      g.strokeStyle = withAlpha('#ffffff', 0.8);
      g.beginPath();
      g.moveTo(cx - s * 0.3, top + s * 0.2);
      g.lineTo(cx - s * 0.3, top + s * 0.55);
      g.stroke();
      g.restore();
    }
    return top;
  }
  return base - 30;
}

/** Salz rieselt ins Wasser und löst sich */
function sceneSalt(v: View, r: Rect, o: SceneOptions): number {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  const bh = Math.min(r.h * 0.72, r.w * 0.95);
  const bw = bh * 0.78;
  const level = 0.7;
  const surface = base - bh * 0.8 * level;
  const d = reactedAt('salz', o.p);
  drawBeaker(g, { x: cx, y: base, h: bh, theme: v.th, level, liquid: waterColor(v), marks: false });
  const started = o.p > 0;
  if (!started) {
    // Löffel mit Salz über dem Glas
    const img = v.image('salz');
    const top = base - bh - 30;
    if (img) drawImageFit(g, img, { x: cx - bw * 0.3, y: top - bw * 0.2, w: bw * 0.6, h: bw * 0.45 });
    else {
      const sp = spoon(v, cx, base - bh - 14, bw * 0.9);
      g.save();
      g.fillStyle = saltColor(v);
      g.strokeStyle = withAlpha(v.th.text, 0.35);
      g.beginPath();
      g.ellipse(sp.x, sp.y - sp.ry * 0.4, sp.rx * 0.75, sp.ry * 1.2, 0, Math.PI, 0);
      g.fill();
      g.stroke();
      g.restore();
    }
    return top - bw * 0.2;
  }
  // Körner am Boden werden kleiner und weniger
  g.save();
  const n = 26;
  for (let i = 0; i < n; i++) {
    const k = 1 - d * (0.7 + hash(i * 1.3) * 0.6);
    if (k <= 0.05) continue;
    const x = cx - bw * 0.38 + hash(i * 2.1) * bw * 0.76;
    const y = base - 6 - hash(i * 3.7) * 8;
    const s = 3.4 * k;
    g.fillStyle = saltColor(v);
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 0.8;
    g.fillRect(x - s / 2, y - s / 2, s, s);
    g.strokeRect(x - s / 2, y - s / 2, s, s);
  }
  // Schlieren beim Lösen
  if (d > 0 && d < 1) {
    g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.18 : 0.5);
    g.lineWidth = 1.2;
    const t = v.still ? 0 : v.time;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      for (let i = 0; i <= 10; i++) {
        const yy = base - 10 - (i / 10) * (base - surface - 20);
        const xx = cx - bw * 0.25 + k * bw * 0.17 + Math.sin(i * 0.8 + t * 1.6 + k) * 5;
        if (i === 0) g.moveTo(xx, yy);
        else g.lineTo(xx, yy);
      }
      g.stroke();
    }
  }
  g.restore();
  return base - bh - 10;
}

/** Zwei Häufchen werden zu einem Gemisch verrührt */
function sceneMix(v: View, r: Rect, o: SceneOptions): number {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  const w = Math.min(r.w * 0.85, r.h * 1.5);
  const m = reactedAt('mischen', o.p);
  dish(v, cx, base, w);
  g.save();
  const n = 90;
  for (let i = 0; i < n; i++) {
    const sand = i % 2 === 0;
    // Startplatz: linkes bzw. rechtes Häufchen; Ziel: gleichmäßig verteilt
    const dx = (hash(i * 1.9) - 0.5) * w * 0.22;
    const hx0 = cx + (sand ? -1 : 1) * w * 0.2 + dx;
    const hy0 = base - 10 - hash(i * 3.1) * w * 0.1 * Math.max(0, 1 - Math.abs(dx) / (w * 0.11));
    const hx1 = cx + (hash(i * 4.3) - 0.5) * w * 0.7;
    const hy1 = base - 10 - hash(i * 5.9) * w * 0.07;
    const x = hx0 + (hx1 - hx0) * m;
    const y = hy0 + (hy1 - hy0) * m;
    g.fillStyle = sand ? sandColor(v) : saltColor(v);
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 0.7;
    g.beginPath();
    if (sand) g.arc(x, y, 2.6, 0, Math.PI * 2);
    else g.rect(x - 2.2, y - 2.2, 4.4, 4.4);
    g.fill();
    g.stroke();
  }
  // Rührstab
  if (o.p > 0 && o.p < 1) {
    const t = v.still ? 0 : v.time;
    const sx = cx + Math.sin(t * 4) * w * 0.2;
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(sx, base - 12);
    g.lineTo(sx + w * 0.12, base - 12 - w * 0.4);
    g.stroke();
  }
  g.restore();
  return base - 12 - w * 0.4;
}

/* ------------------------------------------------------------------ */
/* Bildzeichen                                                         */
/* ------------------------------------------------------------------ */

/** Kleines Bildzeichen eines Vorgangs (Mitte cx, cy, Größe s) */
export function procIcon(v: View, id: ProcId, cx: number, cy: number, s: number): void {
  const g = v.g;
  // Foto statt Zeichen, wo es eines gibt (Flamme der Kerze bleibt gezeichnet)
  const photoKey = ({ kerze: 'kerze', rosten: 'eisenwolle', brause: 'brausetablette', salz: 'salz', eis: 'eiswuerfel', zucker: 'zucker', wachs: 'wachs', mischen: 'sandsalz' } as Partial<Record<ProcId, string>>)[id];
  const photo = photoKey ? v.image(photoKey) : null;
  if (photo) {
    if (id === 'kerze') {
      drawImageFit(g, photo, { x: cx - s * 0.3, y: cy - s * 0.18, w: s * 0.6, h: s * 0.8 });
      drawFlame(g, { x: cx, y: cy - s * 0.17, h: s * 0.32, theme: v.th, time: 0, sooty: 0.2 });
    } else drawImageFit(g, photo, { x: cx - s * 0.5, y: cy - s * 0.42, w: s, h: s * 0.9 });
    return;
  }
  g.save();
  const line = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.2;
  g.strokeStyle = line;
  switch (id) {
    case 'kerze': {
      roundRect(g, cx - s * 0.13, cy - s * 0.15, s * 0.26, s * 0.55, 2);
      g.fillStyle = waxColor(v);
      g.fill();
      g.stroke();
      drawFlame(g, { x: cx, y: cy - s * 0.17, h: s * 0.32, theme: v.th, time: 0, sooty: 0.2 });
      break;
    }
    case 'rosten': {
      for (let i = 0; i < 16; i++) {
        g.strokeStyle = i % 3 ? withAlpha(rustColor(v), 0.9) : ironColor(v);
        g.beginPath();
        g.ellipse(cx + (hash(i) - 0.5) * s * 0.5, cy + (hash(i * 2) - 0.5) * s * 0.25, s * 0.14, s * 0.07, hash(i * 3) * 3, 0, Math.PI * 2);
        g.stroke();
      }
      break;
    }
    case 'brause':
    case 'salz': {
      roundRect(g, cx - s * 0.26, cy - s * 0.3, s * 0.52, s * 0.66, 3);
      g.fillStyle = waterColor(v);
      g.fill();
      g.stroke();
      if (id === 'brause') {
        g.fillStyle = withAlpha('#ffffff', 0.8);
        for (let i = 0; i < 6; i++) {
          g.beginPath();
          g.arc(cx - s * 0.15 + hash(i * 2) * s * 0.3, cy - s * 0.2 + hash(i * 5) * s * 0.4, 2, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
      } else {
        g.fillStyle = saltColor(v);
        for (let i = 0; i < 6; i++) {
          g.fillRect(cx - s * 0.16 + hash(i * 3) * s * 0.32, cy + s * 0.22 + hash(i) * 4, 3, 3);
          g.strokeRect(cx - s * 0.16 + hash(i * 3) * s * 0.32, cy + s * 0.22 + hash(i) * 4, 3, 3);
        }
      }
      break;
    }
    case 'zucker': {
      g.beginPath();
      g.ellipse(cx, cy + s * 0.05, s * 0.3, s * 0.13, 0, 0, Math.PI * 2);
      g.fillStyle = sugarColor(v, 2.2);
      g.fill();
      g.stroke();
      g.strokeStyle = metal(v);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx + s * 0.28, cy + s * 0.02);
      g.lineTo(cx + s * 0.48, cy - s * 0.1);
      g.stroke();
      break;
    }
    case 'eis': {
      roundRect(g, cx - s * 0.2, cy - s * 0.22, s * 0.4, s * 0.4, 4);
      g.fillStyle = withAlpha(mixColor(v.th.series[0]!, '#ffffff', 0.7), 0.85);
      g.fill();
      g.stroke();
      g.beginPath();
      g.ellipse(cx, cy + s * 0.24, s * 0.36, s * 0.06, 0, 0, Math.PI * 2);
      g.fillStyle = waterColor(v);
      g.fill();
      break;
    }
    case 'mischen': {
      for (let i = 0; i < 18; i++) {
        g.fillStyle = i % 2 ? sandColor(v) : saltColor(v);
        g.beginPath();
        g.arc(cx + (hash(i * 1.7) - 0.5) * s * 0.6, cy + (hash(i * 2.9) - 0.5) * s * 0.3, 2.4, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      break;
    }
    default: {
      g.beginPath();
      g.ellipse(cx, cy + s * 0.05, s * 0.3, s * 0.13, 0, 0, Math.PI * 2);
      g.fillStyle = mixColor(waxColor(v), '#f2e3a6', 0.3);
      g.fill();
      g.stroke();
      roundRect(g, cx - s * 0.12, cy - s * 0.12, s * 0.14, s * 0.1, 2);
      g.fillStyle = waxColor(v);
      g.fill();
      g.stroke();
      g.strokeStyle = metal(v);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx + s * 0.28, cy + s * 0.02);
      g.lineTo(cx + s * 0.48, cy - s * 0.1);
      g.stroke();
    }
  }
  g.restore();
}

/** Kacheln für die Vorgänge (Tippfläche `prefix:<id>`) */
export function drawProcTiles(v: View, r: Rect, ids: readonly ProcId[], selected: string, o: { rows?: number; prefix?: string; marks?: Partial<Record<ProcId, string>> } = {}): void {
  const g = v.g;
  const rows = o.rows ?? 1;
  const perRow = Math.ceil(ids.length / rows);
  const gap = 6;
  const tw = (r.w - (perRow - 1) * gap) / perRow;
  const th = (r.h - (rows - 1) * gap) / rows;
  const prefix = o.prefix ?? 'vg';
  ids.forEach((id, i) => {
    const t: Rect = { x: r.x + (i % perRow) * (tw + gap), y: r.y + Math.floor(i / perRow) * (th + gap), w: tw, h: th };
    const sel = selected === id;
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = sel ? withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = sel ? v.th.series[0]! : withAlpha(v.th.text, 0.16);
    g.lineWidth = sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    const name = loc(v, PROC[id].short);
    let size = 12.5;
    while (size > 10.5 && measure(v, name, size, 600) > t.w - 6) size -= 0.5;
    const icon = Math.min(t.w - 10, t.h - 24);
    if (icon > 14) procIcon(v, id, t.x + t.w / 2, t.y + 6 + icon / 2, icon);
    label(v, name, t.x + t.w / 2, t.y + t.h - 10, { size, align: 'center', weight: sel ? 700 : 500 });
    const mark = o.marks?.[id];
    if (mark) {
      g.save();
      g.beginPath();
      g.arc(t.x + t.w - 11, t.y + 11, 9, 0, Math.PI * 2);
      g.fillStyle = mark === '✓' ? v.th.series[2]! : v.th.series[3]!;
      g.fill();
      g.restore();
      label(v, mark, t.x + t.w - 11, t.y + 11.5, { size: 11, align: 'center', weight: 700, color: '#ffffff' });
    }
    v.hit(`${prefix}:${id}`, t, name);
  });
}

/** Bildzeichen einer Sortierkarte */
export function cardIcon(v: View, c: SortCard, cx: number, cy: number, s: number): void {
  const g = v.g;
  // Foto vorhanden: dieses statt des Bildzeichens (Holz: Flamme bleibt gezeichnet)
  const photo = v.image(c.icon);
  if (photo) {
    drawImageFit(g, photo, { x: cx - s / 2, y: cy - s / 2, w: s, h: s });
    if (c.icon === 'holz') drawFlame(g, { x: cx + s * 0.34, y: cy + s * 0.02, h: s * 0.4, theme: v.th, time: 0, sooty: 0.2 });
    return;
  }
  g.save();
  g.lineWidth = 1.2;
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  const fill = (col: string) => {
    g.fillStyle = col;
    g.fill();
    g.stroke();
  };
  switch (c.icon) {
    case 'toast':
      roundRect(g, cx - s * 0.3, cy - s * 0.3, s * 0.6, s * 0.6, s * 0.14);
      fill(v.th.dark ? '#b7793c' : '#c98a4b');
      roundRect(g, cx - s * 0.22, cy - s * 0.2, s * 0.44, s * 0.44, s * 0.08);
      fill(v.th.dark ? '#d9a868' : '#e8c48c');
      break;
    case 'butter':
      roundRect(g, cx - s * 0.32, cy - s * 0.12, s * 0.64, s * 0.3, 3);
      fill('#f3dc7a');
      g.beginPath();
      g.ellipse(cx + s * 0.05, cy + s * 0.22, s * 0.36, s * 0.07, 0, 0, Math.PI * 2);
      fill(withAlpha('#f3dc7a', 0.6));
      break;
    case 'milch':
      roundRect(g, cx - s * 0.18, cy - s * 0.32, s * 0.36, s * 0.64, 3);
      fill('#ffffff');
      g.fillStyle = withAlpha(v.th.text, 0.25);
      for (let i = 0; i < 4; i++) g.fillRect(cx - s * 0.1 + hash(i) * s * 0.2, cy + hash(i * 2) * s * 0.2, 3, 2);
      break;
    case 'tee':
      roundRect(g, cx - s * 0.26, cy - s * 0.2, s * 0.46, s * 0.46, 4);
      fill(v.th.dark ? '#a8632b' : '#c27a3a');
      g.beginPath();
      g.arc(cx + s * 0.24, cy + s * 0.02, s * 0.1, -Math.PI / 2, Math.PI / 2);
      g.stroke();
      break;
    case 'nagel':
      g.lineWidth = 3;
      g.strokeStyle = rustColor(v);
      g.beginPath();
      g.moveTo(cx - s * 0.3, cy + s * 0.25);
      g.lineTo(cx + s * 0.25, cy - s * 0.25);
      g.stroke();
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(cx + s * 0.18, cy - s * 0.32);
      g.lineTo(cx + s * 0.32, cy - s * 0.18);
      g.stroke();
      break;
    case 'kochen':
      roundRect(g, cx - s * 0.32, cy - s * 0.1, s * 0.64, s * 0.36, 4);
      fill(mixColor(v.th.muted, v.th.bg, 0.3));
      g.fillStyle = withAlpha('#ffffff', 0.9);
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.arc(cx - s * 0.2 + i * s * 0.1, cy - s * 0.14 - hash(i) * 6, 2.4, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      break;
    case 'apfel':
      g.beginPath();
      g.arc(cx, cy + s * 0.04, s * 0.28, 0, Math.PI * 2);
      fill(v.th.dark ? '#e6d4a0' : '#f1e2b0');
      g.beginPath();
      g.arc(cx + s * 0.05, cy + s * 0.04, s * 0.15, 0, Math.PI * 2);
      g.fillStyle = withAlpha(rustColor(v), 0.6);
      g.fill();
      break;
    case 'papier':
      g.beginPath();
      g.moveTo(cx - s * 0.3, cy - s * 0.3);
      g.lineTo(cx - s * 0.02, cy - s * 0.3);
      g.lineTo(cx + s * 0.04, cy - s * 0.1);
      g.lineTo(cx - s * 0.03, cy + s * 0.1);
      g.lineTo(cx + s * 0.02, cy + s * 0.3);
      g.lineTo(cx - s * 0.3, cy + s * 0.3);
      g.closePath();
      fill('#ffffff');
      g.beginPath();
      g.moveTo(cx + s * 0.1, cy - s * 0.3);
      g.lineTo(cx + s * 0.32, cy - s * 0.3);
      g.lineTo(cx + s * 0.32, cy + s * 0.3);
      g.lineTo(cx + s * 0.12, cy + s * 0.3);
      g.lineTo(cx + s * 0.06, cy + s * 0.1);
      g.lineTo(cx + s * 0.14, cy - s * 0.1);
      g.closePath();
      fill('#ffffff');
      break;
    case 'ei':
      g.beginPath();
      g.ellipse(cx, cy, s * 0.32, s * 0.24, 0, 0, Math.PI * 2);
      fill('#ffffff');
      g.beginPath();
      g.arc(cx, cy, s * 0.12, 0, Math.PI * 2);
      fill('#f2b632');
      break;
    case 'saft':
      roundRect(g, cx - s * 0.2, cy - s * 0.28, s * 0.4, s * 0.58, 4);
      fill(withAlpha('#f0a23a', 0.55));
      break;
    case 'holz':
      roundRect(g, cx - s * 0.32, cy + s * 0.08, s * 0.64, s * 0.16, 4);
      fill(v.th.dark ? '#8a5a35' : '#9c6a40');
      drawFlame(g, { x: cx, y: cy + s * 0.08, h: s * 0.4, theme: v.th, time: 0, sooty: 0.2 });
      break;
    default:
      roundRect(g, cx - s * 0.3, cy - s * 0.3, s * 0.6, s * 0.6, 3);
      fill(withAlpha(v.th.series[0]!, 0.15));
      g.fillStyle = withAlpha(v.th.series[0]!, 0.5);
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.arc(cx - s * 0.2 + hash(i * 1.1) * s * 0.4, cy - s * 0.2 + hash(i * 2.3) * s * 0.4, 1.8, 0, Math.PI * 2);
        g.fill();
      }
  }
  g.restore();
}
