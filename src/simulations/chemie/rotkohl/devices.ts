/**
 * Gezeichnete Gegenstände: Flaschen der Haushaltsstoffe (Foto aus Runde 18
 * oder gezeichneter Ersatz), Reagenzglas mit Farbe, Tropfpipette, Rotkohl,
 * Teststreifen und Farbskala sauer – neutral – alkalisch. Alle Farben kommen
 * aus dem Theme bzw. den Indikatorfarben (`--indicator-*`).
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, drawTestTube, indicatorFormColor, liquidColor, mixColor } from '../../../sim-core/chem';
import { label, loc, measure, T, type View } from './common';
import {
  CABBAGE_STOPS,
  hueMix,
  KIND_NAME,
  NEUTRAL_HIGH,
  NEUTRAL_LOW,
  SAMPLE,
  STRIP_STOPS,
  stripNumber,
  type Hue,
  type Kind,
  type SampleId,
} from './model';

/* ------------------------------------------------------------------ */
/* Farben                                                              */
/* ------------------------------------------------------------------ */

/** Farbe von klarem Wasser: heller als `liquidColor`, damit es nicht wie „blau“ aussieht */
export function waterColor(v: View): string {
  return mixColor(liquidColor(v.th), v.th.bg, 0.62);
}

/** Farbe eines Farbnamens in Lösung */
export function hueColor(v: View, h: Hue, strength = 0.85): string {
  return h === 'colorless' ? waterColor(v) : indicatorFormColor(v.pal, h, v.th, strength);
}

function stopsColor(v: View, stops: readonly [number, Hue][], pH: number, strength: number): string {
  const m = hueMix(stops, pH);
  return mixColor(hueColor(v, m.a, strength), hueColor(v, m.b, strength), m.t);
}

/** Farbe von Rotkohlsaft bei einer Zahl (pH) */
export function cabbageColor(v: View, pH: number, strength = 0.85): string {
  return stopsColor(v, CABBAGE_STOPS, pH, strength);
}

/** Farbe des Teststreifens bei einer Zahl (pH) */
export function stripColor(v: View, pH: number): string {
  return stopsColor(v, STRIP_STOPS, pH, 0.95);
}

/** eigene Farbe der Probe (ohne Rotkohlsaft) */
export function ownColor(v: View, id: SampleId): string {
  const s = SAMPLE[id];
  const water = waterColor(v);
  return s.tint === 'colorless' ? water : mixColor(water, hueColor(v, s.tint), s.tintAlpha);
}

/** Probe mit Rotkohlsaft: Mischung aus eigener Farbe und Anzeigerfarbe (Kräftigkeit 0 … 1) */
export function testColor(v: View, id: SampleId, pH: number, strength: number): string {
  if (strength <= 0) return ownColor(v, id);
  return mixColor(ownColor(v, id), cabbageColor(v, pH), Math.min(1, strength));
}

/** Textfarbe zu einem Farbnamen (gut lesbar: zur Schrift hin gemischt) */
export function hueColorText(v: View, h: Hue): string {
  return h === 'colorless' ? v.th.text : mixColor(v.pal[h], v.th.text, v.th.dark ? 0.15 : 0.3);
}

/** Farbe für eine Einordnung (Text, Rahmen) */
export function kindColor(v: View, k: Kind): string {
  return k === 'sauer' ? v.th.series[3]! : k === 'alkalisch' ? v.th.series[0]! : v.th.series[2]!;
}

/* ------------------------------------------------------------------ */
/* Flaschen                                                            */
/* ------------------------------------------------------------------ */

/** Flasche der Probe in das Rechteck (Foto oder gezeichnet) */
export function drawBottle(v: View, id: SampleId, r: Rect): void {
  const s = SAMPLE[id];
  const img = s.image ? v.image(s.image) : null;
  if (img) {
    drawImageFit(v.g, img, r);
    // Warnzeichen auch auf dem Foto (rechts oben am Flaschenkörper)
    if (s.teacher || s.hazard) {
      const fh = Math.min(r.h, (r.w * img.height) / img.width);
      const fw = (fh * img.width) / img.height;
      hazardMark(v, r.x + r.w / 2 + fw * 0.3, r.y + r.h / 2 + fh * 0.1, Math.max(8, fw * 0.16), s.teacher);
    }
    return;
  }
  const g = v.g;
  const h = Math.min(r.h, r.w * 1.9);
  const w = h * 0.46;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  const neck = w * 0.36;
  const shoulder = base - h * 0.62;
  g.save();
  g.beginPath();
  g.moveTo(cx - w / 2 + 4, base);
  g.lineTo(cx - w / 2, base - 6);
  g.lineTo(cx - w / 2, shoulder);
  g.quadraticCurveTo(cx - w / 2, shoulder - h * 0.14, cx - neck / 2, shoulder - h * 0.2);
  g.lineTo(cx - neck / 2, base - h + h * 0.08);
  g.lineTo(cx + neck / 2, base - h + h * 0.08);
  g.lineTo(cx + neck / 2, shoulder - h * 0.2);
  g.quadraticCurveTo(cx + w / 2, shoulder - h * 0.14, cx + w / 2, shoulder);
  g.lineTo(cx + w / 2, base - 6);
  g.lineTo(cx + w / 2 - 4, base);
  g.closePath();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
  g.fill();
  // Flüssigkeit bis zur Schulter
  g.save();
  g.clip();
  const liq = ownColor(v, id);
  g.fillStyle = s.cloudy ? mixColor(liq, v.th.dark ? '#c9d2dc' : '#ffffff', 0.45) : liq;
  g.fillRect(cx - w / 2, shoulder - h * 0.05, w, base - shoulder + h * 0.05);
  g.restore();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.4;
  g.stroke();
  // Deckel
  roundRect(g, cx - neck / 2 - 2, base - h, neck + 4, h * 0.09, 2);
  g.fillStyle = s.teacher ? v.th.series[1]! : s.hazard ? v.th.series[3]! : withAlpha(v.th.text, 0.55);
  g.fill();
  // Glanz
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.18 : 0.6);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - w / 2 + 6, base - 10);
  g.lineTo(cx - w / 2 + 6, shoulder + 4);
  g.stroke();
  g.restore();
  if (s.teacher || s.hazard) hazardMark(v, cx + w / 2 - 2, shoulder + h * 0.18, Math.max(8, w * 0.22), s.teacher);
}

/** kleines Warnzeichen (Raute mit Ausrufezeichen) */
export function hazardMark(v: View, cx: number, cy: number, s: number, strong: boolean): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(cx, cy - s);
  g.lineTo(cx + s, cy);
  g.lineTo(cx, cy + s);
  g.lineTo(cx - s, cy);
  g.closePath();
  g.fillStyle = v.th.dark ? '#141b26' : '#ffffff';
  g.fill();
  g.strokeStyle = strong ? v.th.series[1]! : v.th.series[3]!;
  g.lineWidth = Math.max(1.5, s * 0.18);
  g.stroke();
  g.restore();
  label(v, '!', cx, cy + 0.5, { size: Math.max(9, s * 1.05), align: 'center', weight: 800, color: strong ? v.th.series[1] : v.th.series[3] });
}

/** Kachelleiste der Stoffe (Treffer `<prefix>:<id>`) */
export function drawSampleTiles(
  v: View,
  r: Rect,
  ids: readonly SampleId[],
  selected: string,
  o: { rows?: number; prefix?: string; marks?: Partial<Record<SampleId, string>> } = {},
): void {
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
    const name = loc(v, SAMPLE[id].short);
    let size = 12.5;
    while (size > 10 && measure(v, name, size, 600) > t.w - 6) size -= 0.5;
    // passt der Name auch klein nicht, kommt er auf zwei Zeilen
    const words = name.split(' ');
    const two = words.length > 1 && measure(v, name, size, 600) > t.w - 6;
    const ih = t.h - (two ? 36 : 26);
    if (ih > 14) drawBottle(v, id, { x: t.x + 4, y: t.y + 5, w: t.w - 8, h: ih });
    if (two) {
      const half = Math.ceil(words.length / 2);
      label(v, words.slice(0, half).join(' '), t.x + t.w / 2, t.y + t.h - 20, { size, align: 'center', weight: sel ? 700 : 500 });
      label(v, words.slice(half).join(' '), t.x + t.w / 2, t.y + t.h - 9, { size, align: 'center', weight: sel ? 700 : 500 });
    } else {
      label(v, name, t.x + t.w / 2, t.y + t.h - 10, { size, align: 'center', weight: sel ? 700 : 500 });
    }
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
    v.hit(`${prefix}:${id}`, t, loc(v, SAMPLE[id].name));
  });
}

/* ------------------------------------------------------------------ */
/* Reagenzglas, Pipette, Becherglas                                    */
/* ------------------------------------------------------------------ */

/** Reagenzglas in einem kleinen Ständer; gibt die Oberkante der Flüssigkeit zurück */
export function drawTube(v: View, cx: number, base: number, h: number, color: string, o: { level?: number; cloudy?: boolean; rack?: boolean; label?: string; ring?: string } = {}): number {
  const g = v.g;
  const w = Math.max(14, h * 0.2);
  const level = o.level ?? 0.45;
  const col = o.cloudy ? mixColor(color, v.th.dark ? '#c9d2dc' : '#ffffff', 0.25) : color;
  if (o.rack !== false) {
    g.save();
    roundRect(g, cx - w * 1.1, base - h * 0.34, w * 2.2, 6, 2);
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.22 : 0.14);
    g.fill();
    roundRect(g, cx - w * 1.2, base + 2, w * 2.4, 6, 2);
    g.fill();
    g.restore();
  }
  drawTestTube(g, { x: cx, y: base, h, w, theme: v.th, level, liquid: col });
  if (o.ring) {
    g.save();
    roundRect(g, cx - w / 2 - 4, base - h - 4, w + 8, h + 8, w / 2 + 4);
    g.strokeStyle = o.ring;
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();
  }
  if (o.label) label(v, o.label, cx, base + 18, { size: 13, align: 'center', weight: 700 });
  return base - h * level;
}

/** Tropfpipette mit Gummihütchen; `drop` 0 … 1 zeigt einen fallenden Tropfen */
export function drawDropper(v: View, cx: number, tip: number, len: number, color: string, drop: number | null): void {
  const g = v.g;
  const w = Math.max(6, len * 0.12);
  g.save();
  // Glasröhrchen
  g.beginPath();
  g.moveTo(cx - w / 2, tip - len * 0.75);
  g.lineTo(cx - w / 2, tip - len * 0.18);
  g.lineTo(cx - 1.5, tip);
  g.lineTo(cx + 1.5, tip);
  g.lineTo(cx + w / 2, tip - len * 0.18);
  g.lineTo(cx + w / 2, tip - len * 0.75);
  g.closePath();
  g.fillStyle = withAlpha(color, 0.75);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  g.stroke();
  // Hütchen
  roundRect(g, cx - w * 0.8, tip - len, w * 1.6, len * 0.27, w * 0.7);
  g.fillStyle = v.th.dark ? '#5a6577' : '#6b7280';
  g.fill();
  g.restore();
  if (drop !== null && drop > 0 && drop < 1) {
    const y = tip + 4 + drop * len * 0.9;
    g.save();
    g.beginPath();
    g.arc(cx, y, 3.4, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
    g.restore();
  }
}

/** Becherglas mit Flüssigkeit; gibt die Oberkante der Flüssigkeit zurück */
export function drawGlass(v: View, cx: number, base: number, h: number, color: string, level: number): number {
  drawBeaker(v.g, { x: cx, y: base, h, theme: v.th, level, liquid: color, marks: false });
  return base - h * 0.8 * level;
}

/** Bläschen in einer Flüssigkeit (Sprudeln) */
export function bubbles(v: View, r: Rect, n: number, time: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.6);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const seed = Math.sin(i * 91.7) * 1000;
    const fx = seed - Math.floor(seed);
    const sp = 0.4 + ((i * 37) % 10) / 14;
    const fy = (time * sp + fx * 3) % 1;
    const x = r.x + 6 + fx * (r.w - 12) + Math.sin(time * 3 + i) * 2;
    const y = r.y + r.h - fy * r.h;
    const rr = 1.6 + (i % 3) * 0.9;
    g.beginPath();
    g.arc(x, y, rr, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Rotkohl                                                             */
/* ------------------------------------------------------------------ */

/** Rotkohl (Foto oder gezeichnet); `cut` 0 … 1: in Stücke geschnitten */
export function drawCabbage(v: View, cx: number, cy: number, s: number, cut: number): void {
  const g = v.g;
  const purple = mixColor(v.pal.violet, v.th.dark ? '#2b1838' : '#3d1f52', 0.35);
  const leaf = mixColor(v.pal.violet, '#ffffff', v.th.dark ? 0.25 : 0.45);
  if (cut <= 0) {
    const img = v.image('rotkohl');
    if (img) {
      drawImageFit(g, img, { x: cx - s / 2, y: cy - s / 2, w: s, h: s });
      return;
    }
    g.save();
    g.beginPath();
    g.ellipse(cx, cy, s * 0.46, s * 0.42, 0, 0, Math.PI * 2);
    g.fillStyle = purple;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1.2;
    g.stroke();
    // Blattadern
    g.strokeStyle = leaf;
    g.lineWidth = Math.max(1.2, s * 0.02);
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(cx + i * s * 0.03, cy + s * 0.38);
      g.quadraticCurveTo(cx + i * s * 0.16, cy, cx + i * s * 0.12, cy - s * 0.36);
      g.stroke();
    }
    g.restore();
    return;
  }
  // Stücke auf einem Brett
  g.save();
  roundRect(g, cx - s * 0.55, cy + s * 0.12, s * 1.1, s * 0.16, 4);
  g.fillStyle = v.th.dark ? '#6b5236' : '#c9a273';
  g.fill();
  const n = Math.round(6 + cut * 14);
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453;
    const fx = a - Math.floor(a);
    const b = Math.sin(i * 78.233) * 12345.678;
    const fy = b - Math.floor(b);
    const x = cx - s * 0.45 + fx * s * 0.9;
    const y = cy + s * 0.08 - fy * s * 0.22;
    const w = s * (0.12 - cut * 0.05);
    g.beginPath();
    g.ellipse(x, y, w, w * 0.6, fx * 3, 0, Math.PI * 2);
    g.fillStyle = i % 3 === 0 ? leaf : purple;
    g.fill();
  }
  g.restore();
}

/** Sieb über einem Glas (gezeichnet) */
export function drawSieve(v: View, cx: number, y: number, w: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(cx - w / 2, y);
  g.quadraticCurveTo(cx, y + w * 0.55, cx + w / 2, y);
  g.closePath();
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.6;
  g.stroke();
  g.lineWidth = 0.6;
  for (let i = 1; i < 8; i++) {
    const x = cx - w / 2 + (i * w) / 8;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + w * 0.25 * Math.sin((Math.PI * i) / 8));
    g.stroke();
  }
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx + w / 2, y);
  g.lineTo(cx + w / 2 + w * 0.4, y - w * 0.08);
  g.stroke();
  g.restore();
}

/** Messer (gezeichnet) */
export function drawKnife(v: View, x: number, y: number, len: number, angle: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  roundRect(g, 0, -len * 0.05, len * 0.38, len * 0.1, len * 0.04);
  g.fillStyle = v.th.dark ? '#3b4250' : '#333a46';
  g.fill();
  g.beginPath();
  g.moveTo(len * 0.38, -len * 0.06);
  g.lineTo(len, -len * 0.02);
  g.lineTo(len * 0.38, len * 0.06);
  g.closePath();
  g.fillStyle = v.th.dark ? '#c4ccd8' : '#d5dbe3';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

/** Wasserkocher (gezeichnet) */
export function drawKettle(v: View, cx: number, base: number, h: number, tilt: number): void {
  const g = v.g;
  const w = h * 0.8;
  g.save();
  g.translate(cx, base);
  g.rotate(-tilt);
  g.beginPath();
  g.moveTo(-w / 2, 0);
  g.lineTo(-w * 0.42, -h);
  g.lineTo(w * 0.42, -h);
  g.lineTo(w / 2, 0);
  g.closePath();
  g.fillStyle = v.th.dark ? '#c4ccd8' : '#e4e8ee';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  g.stroke();
  // Ausguss links
  g.beginPath();
  g.moveTo(-w * 0.44, -h * 0.8);
  g.lineTo(-w * 0.72, -h * 0.98);
  g.lineTo(-w * 0.44, -h * 0.62);
  g.fill();
  g.stroke();
  // Griff rechts
  g.lineWidth = 4;
  g.strokeStyle = v.th.dark ? '#5a6577' : '#4b5563';
  g.beginPath();
  g.moveTo(w * 0.44, -h * 0.85);
  g.quadraticCurveTo(w * 0.85, -h * 0.55, w * 0.47, -h * 0.2);
  g.stroke();
  g.restore();
}

/** Dampf über einer Stelle */
export function steam(v: View, cx: number, y: number, s: number, time: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.6);
  g.lineWidth = 1.6;
  for (let i = -1; i <= 1; i++) {
    g.beginPath();
    for (let k = 0; k <= 10; k++) {
      const yy = y - (k / 10) * s;
      const xx = cx + i * s * 0.25 + Math.sin(time * 2 + k * 0.7 + i) * s * 0.06;
      if (k === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Teststreifen und Farbskala                                          */
/* ------------------------------------------------------------------ */

/** Teststreifen (senkrecht) mit Farbfeld; vertieft mit Zahl daneben */
export function drawStrip(v: View, cx: number, top: number, h: number, pH: number | null, showNumber: boolean): void {
  const g = v.g;
  const w = Math.max(12, h * 0.16);
  g.save();
  roundRect(g, cx - w / 2, top, w, h, 2);
  g.fillStyle = v.th.dark ? '#e9e4d6' : '#f6f2e7';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  const fy = top + h * 0.62;
  roundRect(g, cx - w / 2 + 2, fy, w - 4, h * 0.3, 2);
  g.fillStyle = pH === null ? (v.th.dark ? '#d8cfa8' : '#e9d98c') : stripColor(v, pH);
  g.fill();
  g.restore();
  if (pH !== null && showNumber) label(v, String(stripNumber(pH)), cx + w / 2 + 8, fy + h * 0.15, { size: 15, weight: 700 });
}

/**
 * Farbskala als Band: Rotkohlsaft (oder Teststreifen) von 0 bis 14 mit
 * Wörtern sauer – neutral – alkalisch; Marke bei `pH`. Vertieft mit Zahlen.
 * Gibt die benutzte Höhe zurück.
 */
export function drawColorScale(v: View, r: Rect, o: { pH: number | null; numbers: boolean; kind?: 'cabbage' | 'strip'; compact?: boolean; words?: boolean }): number {
  const g = v.g;
  const bandH = Math.max(12, Math.min(22, r.h * 0.4));
  const y = r.y + (o.compact ? 2 : 4);
  const n = 56;
  const col = (p: number) => (o.kind === 'strip' ? stripColor(v, p) : cabbageColor(v, p, 0.9));
  g.save();
  roundRect(g, r.x, y, r.w, bandH, 5);
  g.clip();
  for (let i = 0; i < n; i++) {
    g.fillStyle = col((14 * (i + 0.5)) / n);
    g.fillRect(r.x + (r.w * i) / n, y, r.w / n + 1, bandH);
  }
  g.restore();
  g.save();
  roundRect(g, r.x, y, r.w, bandH, 5);
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  const xAt = (p: number) => r.x + (r.w * p) / 14;
  // neutraler Bereich
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.setLineDash([3, 3]);
  g.lineWidth = 1;
  for (const p of [NEUTRAL_LOW, NEUTRAL_HIGH]) {
    g.beginPath();
    g.moveTo(xAt(p), y - 2);
    g.lineTo(xAt(p), y + bandH + 2);
    g.stroke();
  }
  g.restore();
  let yy = y + bandH + 11;
  if (o.numbers) {
    for (let p = 0; p <= 14; p += r.w > 360 ? 1 : 2) label(v, String(p), xAt(p), yy, { size: 10.5, align: 'center', color: v.th.muted });
    yy += 14;
  }
  const words: [Kind, number][] = [
    ['sauer', 3.2],
    ['neutral', 7],
    ['alkalisch', 10.8],
  ];
  if (o.words !== false) for (const [k, p] of words) label(v, loc(v, KIND_NAME[k]), xAt(p), yy, { size: 12, align: 'center', weight: 650, color: kindColor(v, k) });
  if (o.pH !== null) {
    const x = xAt(Math.max(0, Math.min(14, o.pH)));
    g.save();
    g.beginPath();
    g.moveTo(x, y - 1);
    g.lineTo(x - 6, y - 9);
    g.lineTo(x + 6, y - 9);
    g.closePath();
    g.fillStyle = v.th.text;
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + bandH);
    g.stroke();
    g.restore();
  }
  return (o.words !== false ? yy + 10 : yy - 4) - r.y;
}

/** Wort mit Farbe: „sauer“, „neutral“, „alkalisch“ */
export function kindWord(v: View, k: Kind): string {
  return loc(v, KIND_NAME[k]);
}

/** Hinweis-Zeile zur Sicherheit (gelb umrandet) */
export function safetyNote(v: View, r: Rect, text: string, strong = false): void {
  const g = v.g;
  const col = strong ? v.th.series[1]! : v.th.series[3]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.16 : 0.08);
  g.fill();
  g.strokeStyle = withAlpha(col, 0.6);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  hazardMark(v, r.x + 16, r.y + r.h / 2, 8, strong);
  label(v, text, r.x + 32, r.y + r.h / 2, { size: 12.5, weight: 600 });
}

/** Text „Sicherheit:“ in der Sprache */
export const safetyWord = (v: View): string => T(v, 'Sicherheit', 'Safety');
