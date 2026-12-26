/**
 * Massenspektrometrie – Zeichnungen: Sektorfeld-Gerät, Strichspektrum,
 * Strukturzeile mit Bruchstück und Teilchenbild der Isotope.
 */
import { roundRect, subText, withAlpha, type Rect } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';

/* ------------------------------------------------------------------ */
/* Gerät                                                               */
/* ------------------------------------------------------------------ */

export interface DeviceGeom {
  /** Eintritt ins Magnetfeld */
  ex: number;
  ey: number;
  /** Pixel je Meter */
  k: number;
  /** Ausgang der Ionenquelle (Beginn der Beschleunigung) */
  sx: number;
  /** Ende der Beschleunigungsstrecke */
  ax: number;
  /** Feldraum (rechts von ex, oberhalb von ey) */
  field: Rect;
  /** Spalt vor dem Detektor (y) */
  slitY: number;
  /** Detektor-Kasten */
  det: Rect;
  /** Ionenquelle */
  src: Rect;
}

/** Geometrie des Geräts in der Fläche r; r0 ist der Sollradius in m */
export function deviceGeom(r: Rect, r0: number): DeviceGeom {
  const ey = r.y + r.h - 58;
  const fieldH = ey - r.y - 10;
  const k = fieldH / (3 * r0);
  const fieldW = Math.min(1.5 * r0 * k, r.w * 0.55);
  const ex = r.x + r.w - fieldW - 8;
  const srcW = Math.min(76, (ex - r.x) * 0.36);
  const src: Rect = { x: r.x + 6, y: ey - 30, w: srcW, h: 60 };
  const sx = src.x + src.w;
  const ax = sx + Math.min(70, (ex - sx) * 0.45);
  const slitY = ey - 2 * r0 * k;
  const detW = Math.min(90, (ex - r.x) * 0.5);
  const det: Rect = { x: ex - detW - 4, y: slitY - 24, w: detW, h: 48 };
  return { ex, ey, k, sx, ax, field: { x: ex, y: ey - fieldH, w: fieldW, h: fieldH }, slitY, det, src };
}

/**
 * Endwinkel der Kreisbahn (0…π) mit Radius rp in Pixeln: π, wenn das Ion die
 * Detektorebene erreicht, sonst der Winkel, bei dem es die Kammerwand trifft.
 */
export function arcEnd(geo: DeviceGeom, rp: number): { theta: number; wall: boolean } {
  const W = geo.field.w;
  const H = geo.field.h;
  let theta = Math.PI;
  let wall = false;
  if (rp > W) {
    theta = Math.asin(W / rp);
    wall = true;
  }
  if (2 * rp > H) {
    const t2 = Math.acos(Math.max(-1, 1 - H / rp));
    if (t2 < theta) {
      theta = t2;
      wall = true;
    }
  }
  return { theta, wall };
}

/** Punkt auf der Kreisbahn beim Winkel θ */
export function arcPoint(geo: DeviceGeom, rp: number, theta: number): { x: number; y: number } {
  return { x: geo.ex + rp * Math.sin(theta), y: geo.ey - rp * (1 - Math.cos(theta)) };
}

export interface DeviceOptions {
  U: number;
  B: number;
  /** Detektorsignal 0–100+ */
  signal: number;
  /** Elektronenstrahl blinkt */
  time: number;
  dark: boolean;
  labels: { source: string; accel: string; field: string; detector: string; plate: string; sample: string };
  /** Magnetfeldstärke als Text */
  bText: string;
  uText: string;
}

/** Gerät ohne Ionen zeichnen */
export function drawDevice(g: CanvasRenderingContext2D, geo: DeviceGeom, o: DeviceOptions, t: ChemTheme): void {
  const steel = withAlpha(t.text, t.dark ? 0.35 : 0.45);
  const fill = withAlpha(t.text, t.dark ? 0.06 : 0.04);
  g.save();
  g.lineJoin = 'round';

  // Vakuumrohr: Quelle → Feld
  g.fillStyle = fill;
  g.strokeStyle = steel;
  g.lineWidth = 1.5;
  const tubeH = 22;
  roundRect(g, geo.sx - 2, geo.ey - tubeH / 2, geo.ex - geo.sx + 4, tubeH, 4);
  g.fill();
  g.stroke();

  // Feldraum (Magnet)
  const f = geo.field;
  const mag = t.series[4]!;
  g.fillStyle = withAlpha(mag, t.dark ? 0.12 : 0.08);
  g.strokeStyle = withAlpha(mag, 0.7);
  g.lineWidth = 2;
  roundRect(g, f.x, f.y, f.w, f.h, 6);
  g.fill();
  g.stroke();
  // Feldsymbole ⊗ (B zeigt in die Zeichenebene)
  // schmales Feld: Beschriftung über dem Feld
  const above = f.w < 150;
  const strength = Math.min(1, o.B / 0.8);
  const step = Math.max(30, Math.min(48, f.w / 4));
  g.strokeStyle = withAlpha(mag, 0.25 + 0.45 * strength);
  g.lineWidth = 1.2;
  for (let y = f.y + (above ? 4 : 44) + step * 0.4; y < f.y + f.h - 8; y += step) {
    for (let x = f.x + step * 0.6; x < f.x + f.w - 8; x += step) {
      g.beginPath();
      g.arc(x, y, 5, 0, Math.PI * 2);
      g.moveTo(x - 3.5, y - 3.5);
      g.lineTo(x + 3.5, y + 3.5);
      g.moveTo(x + 3.5, y - 3.5);
      g.lineTo(x - 3.5, y + 3.5);
      g.stroke();
    }
  }
  label(g, t, o.labels.field, f.x + f.w - (above ? 0 : 8), above ? f.y - 20 : f.y + 16, { align: 'right', color: mag, size: 12, weight: 700 });
  label(g, t, o.bText, f.x + f.w - (above ? 0 : 8), above ? f.y - 5 : f.y + 32, { align: 'right', color: mag, size: 12 });

  // Detektorebene mit Spalt
  g.strokeStyle = steel;
  g.lineWidth = 3;
  const gap = 6;
  g.beginPath();
  g.moveTo(f.x, geo.ey - tubeH / 2);
  g.lineTo(f.x, geo.slitY + gap);
  g.moveTo(f.x, geo.slitY - gap);
  g.lineTo(f.x, f.y);
  g.stroke();
  label(g, t, o.labels.plate, f.x - 6, (geo.slitY + geo.ey) / 2 + 4, { align: 'right', size: 11 });

  // Detektor (Auffänger) mit Anzeige
  const d = geo.det;
  g.fillStyle = withAlpha(t.series[2]!, t.dark ? 0.16 : 0.1);
  g.strokeStyle = withAlpha(t.series[2]!, 0.8);
  g.lineWidth = 1.5;
  roundRect(g, d.x, d.y, d.w, d.h, 6);
  g.fill();
  g.stroke();
  label(g, t, o.labels.detector, d.x + d.w / 2, d.y - 6, { align: 'center', size: 11, weight: 700, color: t.series[2] });
  // Zeigerinstrument
  const cx = d.x + d.w / 2;
  const cy = d.y + d.h - 8;
  const rr = Math.min(d.h - 14, d.w / 2 - 8);
  g.strokeStyle = withAlpha(t.text, 0.4);
  g.lineWidth = 1;
  g.beginPath();
  g.arc(cx, cy, rr, Math.PI, 2 * Math.PI);
  g.stroke();
  const a = Math.PI + Math.PI * Math.min(1, o.signal / 100);
  g.strokeStyle = o.signal > 0.5 ? t.series[2]! : t.muted;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(a) * rr * 0.92, cy + Math.sin(a) * rr * 0.92);
  g.stroke();
  // Leitung vom Spalt zum Detektor
  g.strokeStyle = steel;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(d.x + d.w, geo.slitY - 8);
  g.lineTo(f.x, geo.slitY - 8);
  g.moveTo(d.x + d.w, geo.slitY + 8);
  g.lineTo(f.x, geo.slitY + 8);
  g.stroke();

  // Ionenquelle mit Glühdraht und Elektronenstrahl
  const s = geo.src;
  g.fillStyle = withAlpha(t.series[3]!, t.dark ? 0.14 : 0.08);
  g.strokeStyle = withAlpha(t.series[3]!, 0.8);
  roundRect(g, s.x, s.y, s.w, s.h, 6);
  g.fill();
  g.stroke();
  label(g, t, o.labels.source, s.x + s.w / 2, s.y - 6, { align: 'center', size: 11, weight: 700, color: t.series[3] });
  // Probe strömt von unten ein
  g.strokeStyle = steel;
  g.beginPath();
  g.moveTo(s.x + s.w * 0.5 - 5, s.y + s.h);
  g.lineTo(s.x + s.w * 0.5 - 5, s.y + s.h + 14);
  g.moveTo(s.x + s.w * 0.5 + 5, s.y + s.h);
  g.lineTo(s.x + s.w * 0.5 + 5, s.y + s.h + 14);
  g.stroke();
  // unter den Rohrstutzen: daneben liefe das Wort am Handy aus der Zeichenfläche
  label(g, t, o.labels.sample, s.x + s.w * 0.5, s.y + s.h + 23, { size: 11, align: 'center' });
  // Glühdraht oben, Strahl nach unten
  const fx = s.x + s.w * 0.5;
  g.strokeStyle = t.series[3]!;
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 6; i++) g.lineTo(fx - 9 + i * 3, s.y + 8 + (i % 2 ? 3 : -1));
  g.stroke();
  const pulse = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(o.time * 9));
  g.strokeStyle = withAlpha(t.series[3]!, pulse);
  g.setLineDash([3, 4]);
  g.beginPath();
  g.moveTo(fx, s.y + 12);
  g.lineTo(fx, s.y + s.h - 6);
  g.stroke();
  g.setLineDash([]);
  label(g, t, 'e⁻', fx + 6, s.y + 22, { size: 10, color: t.series[3] });

  // Beschleunigungsplatten
  const p1 = geo.sx + 6;
  const p2 = geo.ax;
  g.lineWidth = 3;
  g.strokeStyle = t.series[1]!;
  g.beginPath();
  g.moveTo(p1, geo.ey - 22);
  g.lineTo(p1, geo.ey - 5);
  g.moveTo(p1, geo.ey + 5);
  g.lineTo(p1, geo.ey + 22);
  g.stroke();
  g.strokeStyle = t.series[0]!;
  g.beginPath();
  g.moveTo(p2, geo.ey - 22);
  g.lineTo(p2, geo.ey - 5);
  g.moveTo(p2, geo.ey + 5);
  g.lineTo(p2, geo.ey + 22);
  g.stroke();
  label(g, t, '+', p1, geo.ey - 26, { align: 'center', size: 13, weight: 800, color: t.series[1] });
  label(g, t, '−', p2, geo.ey - 26, { align: 'center', size: 13, weight: 800, color: t.series[0] });
  label(g, t, o.labels.accel, (p1 + p2) / 2, geo.ey + 38, { align: 'center', size: 11 });
  label(g, t, o.uText, (p1 + p2) / 2, geo.ey + 52, { align: 'center', size: 11, color: t.text });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Strichspektrum                                                      */
/* ------------------------------------------------------------------ */

export interface Stick {
  mz: number;
  rel: number;
  color?: string;
  label?: string;
  /** hervorgehoben (ausgewählt) */
  sel?: boolean;
  /** gestrichelt (z. B. ¹³C-Peak) */
  faint?: boolean;
}

export interface SpectrumOptions {
  xMin: number;
  xMax: number;
  /** nach unten gespiegelt (Vergleich) */
  mirror?: boolean;
  /** Achsenbeschriftung */
  xLabel: string;
  yLabel: string;
  /** Beschriftung an den Strichen ab dieser Höhe (in %) */
  labelMin?: number;
  /** Messkurve (Scan), Punkte m/z → Signal */
  trace?: { mz: number; s: number }[];
  /** senkrechte Markierung (aktuelles m/z am Detektor) */
  cursor?: number | null;
  tickStep?: number;
  /** keine x-Achsenbeschriftung (bei gespiegeltem Spektrum unten) */
  noXLabels?: boolean;
  grid?: boolean;
}

/** Zeichnet ein Strichspektrum; gibt die Abbildung m/z → x zurück und die Trefferflächen der Striche */
export function drawSpectrum(
  g: CanvasRenderingContext2D,
  r: Rect,
  sticks: Stick[],
  o: SpectrumOptions,
  t: ChemTheme,
): { xOf: (mz: number) => number; hits: { mz: number; rect: Rect }[] } {
  const left = r.x + 36;
  const right = r.x + r.w - 10;
  const top = r.y + 8;
  const bottom = r.y + r.h - (o.noXLabels ? 6 : 30);
  const xOf = (mz: number) => left + ((mz - o.xMin) / (o.xMax - o.xMin)) * (right - left);
  const yOf = (rel: number) => (o.mirror ? top + (rel / 100) * (bottom - top) : bottom - (rel / 100) * (bottom - top));
  const base = o.mirror ? top : bottom;
  g.save();
  // Gitter
  g.strokeStyle = t.grid;
  g.lineWidth = 1;
  g.font = `500 10px ${t.font}`;
  g.fillStyle = t.muted;
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  for (const v of bottom - top < 90 ? [0, 50, 100] : [0, 25, 50, 75, 100]) {
    const y = yOf(v);
    if (o.grid !== false) {
      g.beginPath();
      g.moveTo(left, y);
      g.lineTo(right, y);
      g.stroke();
    }
    g.fillText(String(v), left - 5, y);
  }
  // Achsen
  g.strokeStyle = t.axis;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(left, top);
  g.lineTo(left, bottom);
  g.moveTo(left, base);
  g.lineTo(right, base);
  g.stroke();
  // x-Teilung
  const span = o.xMax - o.xMin;
  const step = o.tickStep ?? (span > 150 ? 20 : span > 70 ? 10 : span > 30 ? 5 : 2);
  g.textAlign = 'center';
  g.textBaseline = 'top';
  for (let v = Math.ceil(o.xMin / step) * step; v <= o.xMax + 1e-9; v += step) {
    const x = xOf(v);
    g.beginPath();
    g.moveTo(x, base);
    g.lineTo(x, base + (o.mirror ? -4 : 4));
    g.stroke();
    if (!o.noXLabels) g.fillText(String(v), x, bottom + 5);
  }
  if (!o.noXLabels) {
    g.font = `600 11px ${t.font}`;
    g.textAlign = 'right';
    g.fillStyle = t.text;
    g.fillText(o.xLabel, right, bottom + 17);
  }
  g.save();
  g.translate(r.x + 10, (top + bottom) / 2);
  g.rotate(-Math.PI / 2);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 11px ${t.font}`;
  g.fillStyle = t.muted;
  g.fillText(o.yLabel, 0, 0);
  g.restore();
  // Messkurve
  if (o.trace && o.trace.length > 1) {
    g.strokeStyle = withAlpha(t.series[2]!, 0.9);
    g.lineWidth = 1.6;
    g.beginPath();
    o.trace.forEach((p, i) => {
      const x = xOf(p.mz);
      const y = yOf(Math.min(100, p.s));
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    g.stroke();
  }
  // Striche (Beschriftungen ohne Überlappung: höhere Peaks zuerst)
  const hits: { mz: number; rect: Rect }[] = [];
  const placed: Rect[] = [];
  const labelOk = new Set<Stick>();
  g.font = `600 10.5px ${t.font}`;
  const bw = Math.max(2.5, Math.min(7, ((right - left) / span) * 0.45));
  const bars = sticks
    .filter((s) => s.mz >= o.xMin && s.mz <= o.xMax)
    .map((s) => {
      const y = yOf(Math.min(100, s.rel));
      return { s, r: { x: xOf(s.mz) - bw / 2 - 1, y: Math.min(y, base), w: bw + 2, h: Math.abs(y - base) } as Rect };
    });
  for (const s of [...sticks].sort((a, b) => Number(!!b.sel) - Number(!!a.sel) || b.rel - a.rel)) {
    if (!s.label || s.rel < (o.labelMin ?? 4) || s.mz < o.xMin || s.mz > o.xMax) continue;
    const w = g.measureText(s.label).width + 4;
    const yl = yOf(Math.min(100, s.rel));
    const r: Rect = { x: xOf(s.mz) - w / 2, y: o.mirror ? yl + 2 : yl - 15, w, h: 13 };
    const hit = (q: Rect) => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h;
    if (placed.some(hit) || bars.some((b) => b.s !== s && hit(b.r))) continue;
    placed.push(r);
    labelOk.add(s);
  }
  const barW = Math.max(2.5, Math.min(7, ((right - left) / span) * 0.45));
  for (const s of sticks) {
    if (s.mz < o.xMin || s.mz > o.xMax) continue;
    const x = xOf(s.mz);
    const y = yOf(Math.min(100, s.rel));
    const col = s.color ?? t.series[0]!;
    g.fillStyle = s.faint ? withAlpha(col, 0.55) : col;
    const h = Math.max(1.5, Math.abs(y - base));
    g.fillRect(x - barW / 2, o.mirror ? base : base - h, barW, h);
    if (s.sel) {
      g.strokeStyle = t.text;
      g.lineWidth = 1.6;
      g.strokeRect(x - barW / 2 - 2.5, o.mirror ? base : base - h - 2.5, barW + 5, h + 2.5);
    }
    if (labelOk.has(s)) {
      g.font = `${s.sel ? 800 : 600} 10.5px ${t.font}`;
      g.fillStyle = s.sel ? t.text : t.muted;
      // gespiegelt und fast 100 %: neben den Strich, sonst stößt die Zahl an die Achse
      const side = !!o.mirror && s.rel > 85;
      g.textAlign = side ? 'left' : 'center';
      g.textBaseline = o.mirror ? (side ? 'bottom' : 'top') : 'bottom';
      g.fillText(s.label ?? String(s.mz), side ? x + barW / 2 + 3 : x, o.mirror ? (side ? y : y + 3) : y - 3);
    }
    const hw = Math.max(14, barW + 8);
    hits.push({ mz: s.mz, rect: { x: x - hw / 2, y: Math.min(y, base) - 16, w: hw, h: Math.abs(y - base) + 18 } });
  }
  // Cursor
  if (o.cursor !== undefined && o.cursor !== null && o.cursor >= o.xMin && o.cursor <= o.xMax) {
    const x = xOf(o.cursor);
    g.strokeStyle = withAlpha(t.series[2]!, 0.8);
    g.setLineDash([4, 4]);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x, bottom);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();
  return { xOf, hits };
}

/* ------------------------------------------------------------------ */
/* Strukturzeile                                                       */
/* ------------------------------------------------------------------ */

/** Breite einer Strukturzeile */
export function chainWidth(g: CanvasRenderingContext2D, groups: string[], size: number, font: string): number {
  const bond = size * 1.3;
  return groups.reduce((s, gr) => s + measure(g, gr, size, font) + 14, 0) + bond * (groups.length - 1);
}

/**
 * Kettenglieder als Kästchen mit Bindungsstrichen. keep: im Ion verbleibende Glieder
 * (farbig), gebrochene Bindungen gestrichelt mit Schnittmarke.
 */
export function drawChain(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  groups: string[],
  keep: [number, number] | null,
  t: ChemTheme,
  o: { size?: number; color?: string; all?: boolean } = {},
): number {
  const size = o.size ?? 15;
  const bond = size * 1.3;
  const col = o.color ?? t.series[0]!;
  const h = size + 12;
  let cx = x;
  const boxes: Rect[] = [];
  groups.forEach((gr, i) => {
    const w = measure(g, gr, size, t.font) + 14;
    const inIon = o.all || (keep !== null && i >= keep[0] && i <= keep[1]);
    g.save();
    g.fillStyle = inIon ? withAlpha(col, t.dark ? 0.28 : 0.16) : withAlpha(t.text, 0.04);
    g.strokeStyle = inIon ? col : withAlpha(t.text, 0.25);
    g.lineWidth = inIon ? 1.8 : 1;
    if (!inIon) g.setLineDash([3, 3]);
    roundRect(g, cx, y - h / 2, w, h, 6);
    g.fill();
    g.stroke();
    g.restore();
    subText(g, gr.replace(/_(\d+)/g, '_{$1}'), cx + w / 2, y, { size, family: t.font, color: inIon ? t.text : t.muted, align: 'center', weight: 700 });
    boxes.push({ x: cx, y: y - h / 2, w, h });
    cx += w;
    if (i < groups.length - 1) {
      const next = i + 1;
      const inA = o.all || (keep !== null && i >= keep[0] && i <= keep[1]);
      const inB = o.all || (keep !== null && next >= keep[0] && next <= keep[1]);
      const broken = keep !== null && !o.all && inA !== inB;
      g.save();
      g.strokeStyle = broken ? t.series[1]! : inA && inB ? col : withAlpha(t.text, 0.35);
      g.lineWidth = 2;
      if (broken) g.setLineDash([3, 3]);
      g.beginPath();
      g.moveTo(cx, y);
      g.lineTo(cx + bond, y);
      g.stroke();
      g.setLineDash([]);
      if (broken) {
        // Schnittmarke
        const mx = cx + bond / 2;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(mx - 5, y - 10);
        g.lineTo(mx + 5, y + 10);
        g.stroke();
      }
      g.restore();
      cx += bond;
    }
  });
  return cx - x;
}

/* ------------------------------------------------------------------ */
/* Teilchenbild                                                        */
/* ------------------------------------------------------------------ */

/** 100 Atome als Raster, gefärbt nach Isotop; sel hebt ein Isotop hervor */
export function drawAtomGrid(g: CanvasRenderingContext2D, r: Rect, counts: number[], colors: string[], sel: number | null, t: ChemTheme): void {
  const n = counts.reduce((s, c) => s + c, 0);
  const cols = 10;
  const rows = Math.ceil(n / cols);
  const cell = Math.min(r.w / cols, r.h / rows);
  const rad = cell * 0.38;
  const x0 = r.x + (r.w - cell * cols) / 2;
  const y0 = r.y + (r.h - cell * rows) / 2;
  // Atome gleichmäßig verteilt statt in Blöcken (feste Reihenfolge)
  const order: number[] = [];
  counts.forEach((c, i) => {
    for (let k = 0; k < c; k++) order.push(i);
  });
  const shuffled = spread(order);
  g.save();
  shuffled.forEach((iso, i) => {
    const cx = x0 + (i % cols) * cell + cell / 2;
    const cy = y0 + Math.floor(i / cols) * cell + cell / 2;
    const dim = sel !== null && sel !== iso;
    g.fillStyle = withAlpha(colors[iso % colors.length]!, dim ? 0.18 : 0.9);
    g.beginPath();
    g.arc(cx, cy, rad * (iso === sel ? 1.12 : 1), 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = withAlpha(t.text, dim ? 0.1 : 0.3);
    g.lineWidth = 0.8;
    g.stroke();
  });
  g.restore();
}

/** Seltene Isotope über das Raster streuen (deterministisch) */
function spread(order: number[]): number[] {
  const n = order.length;
  const out: number[] = new Array(n).fill(-1);
  const counts = new Map<number, number>();
  order.forEach((i) => counts.set(i, (counts.get(i) ?? 0) + 1));
  const sorted = [...counts.entries()].sort((a, b) => a[1] - b[1]);
  const main = sorted.pop();
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (const [iso, c] of sorted) {
    for (let k = 0; k < c; k++) {
      let pos = Math.floor(((k + rand() * 0.8) / c) * n) % n;
      while (out[pos] !== -1) pos = (pos + 1) % n;
      out[pos] = iso;
    }
  }
  return out.map((v) => (v === -1 ? main![0] : v));
}

/* ------------------------------------------------------------------ */
/* Kleinkram                                                           */
/* ------------------------------------------------------------------ */

function measure(g: CanvasRenderingContext2D, text: string, size: number, font: string): number {
  g.save();
  g.font = `700 ${size}px ${font}`;
  // Tiefzahlen sind kleiner
  const plainText = text.replace(/_(\d+)/g, '$1');
  const digits = (text.match(/_(\d+)/g) ?? []).reduce((s, m) => s + m.length - 1, 0);
  const w = g.measureText(plainText).width - digits * size * 0.18;
  g.restore();
  return w;
}

export function label(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  text: string,
  x: number,
  y: number,
  o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign } = {},
): void {
  g.save();
  g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${t.font}`;
  g.fillStyle = o.color ?? t.muted;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = 'alphabetic';
  g.fillText(text, x, y);
  g.restore();
}
