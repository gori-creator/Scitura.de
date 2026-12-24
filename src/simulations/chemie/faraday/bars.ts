/**
 * Zusatzgrafiken der Faraday-Gesetze: Messtabelle des Coulometers, Balken
 * für das zweite Gesetz (n und n·z), Rechenkette I·t → Q → n(e⁻) → n → m/V
 * und Balken für den Energiebedarf großtechnischer Elektrolysen.
 */
import { drawCard, roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor, type ChemTheme } from '../../../sim-core/chem';
import type { SeriesResult } from './model';
import type { Box, Lang } from './util';

/* ------------------------------------------------------------------ */
/* Messtabelle                                                         */
/* ------------------------------------------------------------------ */

/**
 * Tabelle mit Kopfzeile und Zeilen (Texte schon formatiert). Die letzte
 * Spalte ist hervorgehoben (Ergebnis); `hideLast` verdeckt sie.
 * Gibt die genutzte Höhe zurück.
 */
export function drawTable(
  g: CanvasRenderingContext2D,
  r: Box,
  o: { theme: ChemTheme; title: string; head: readonly string[]; rows: readonly (readonly string[])[]; empty: string; hideLast: boolean; accent: string; mean?: string },
): number {
  const t = o.theme;
  const size = Math.max(11, Math.min(13.5, r.w / 34));
  const lh = size * 1.75;
  const maxRows = Math.max(1, Math.floor((r.h - 44 - lh - (o.mean ? lh : 0)) / lh));
  const shown = o.rows.slice(-maxRows);
  const h = Math.min(r.h, 44 + lh * (1 + Math.max(1, shown.length)) + (o.mean ? lh : 0));
  drawCard(g, { x: r.x, y: r.y, w: r.w, h }, t, o.accent);
  subText(g, o.title, r.x + 14, r.y + 18, { size: size + 1, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const cols = o.head.length;
  const x0 = r.x + 12;
  const cw = (r.w - 24) / cols;
  let y = r.y + 40;
  // Kopfzeile
  g.save();
  g.fillStyle = withAlpha(o.accent, t.dark ? 0.18 : 0.1);
  g.fillRect(x0, y - lh / 2, r.w - 24, lh);
  g.restore();
  o.head.forEach((hd, i) => subText(g, hd, x0 + cw * (i + 0.5), y, { size: size - 0.5, family: t.font, weight: 700, color: t.text, baseline: 'middle' }));
  y += lh;
  if (!shown.length) {
    subText(g, o.empty, r.x + r.w / 2, y, { size: size - 0.5, family: t.font, weight: 500, color: t.muted, baseline: 'middle' });
    return h;
  }
  if (o.rows.length > shown.length) subText(g, `… +${o.rows.length - shown.length}`, r.x + r.w - 14, r.y + 18, { size: size - 1.5, family: t.font, weight: 500, color: t.muted, align: 'right', baseline: 'middle' });
  for (const row of shown) {
    row.forEach((cell, i) => {
      const last = i === cols - 1;
      subText(g, last && o.hideLast ? '?' : cell, x0 + cw * (i + 0.5), y, { size, family: t.font, weight: last ? 700 : 600, color: last ? o.accent : t.text, baseline: 'middle' });
    });
    g.save();
    g.strokeStyle = withAlpha(t.muted, 0.25);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0, y + lh / 2);
    g.lineTo(r.x + r.w - 12, y + lh / 2);
    g.stroke();
    g.restore();
    y += lh;
  }
  if (o.mean) subText(g, o.hideLast ? '?' : o.mean, r.x + r.w - 14, y, { size, family: t.font, weight: 700, color: o.accent, align: 'right', baseline: 'middle' });
  return h;
}

/* ------------------------------------------------------------------ */
/* Zweites Gesetz: Balken                                              */
/* ------------------------------------------------------------------ */

/**
 * Drei Balkengruppen je Zelle: Masse (bzw. Volumen, eigene Skala), Stoffmenge n
 * und n·z (Stoffmenge Elektronen). n·z ist überall gleich hoch.
 */
export function drawSeriesBars(
  g: CanvasRenderingContext2D,
  r: Box,
  o: { theme: ChemTheme; lang: Lang; results: readonly SeriesResult[]; progress: number; hide: boolean; colors: readonly string[]; fmt: (v: number, d: number) => string },
): void {
  const t = o.theme;
  const de = o.lang === 'de';
  drawCard(g, r, t, t.series[2]);
  const groups: { key: 'amount' | 'n' | 'nz'; title: string; unit: (i: number) => string; value: (s: SeriesResult) => number }[] = [
    { key: 'amount', title: de ? (fits(g, 'Masse bzw. Volumen', r) ? 'Masse bzw. Volumen' : 'm bzw. V') : fits(g, 'Mass or volume', r) ? 'Mass or volume' : 'm or V', unit: (i) => (o.results[i]!.p.gas ? 'mL' : 'mg'), value: (s) => (s.p.gas ? s.amount : s.amount * 1000) },
    { key: 'n', title: de ? 'Stoffmenge n' : 'Amount n', unit: () => 'mmol', value: (s) => s.n * 1000 },
    { key: 'nz', title: de ? 'n · z = n(e⁻)' : 'n · z = n(e⁻)', unit: () => 'mmol', value: (s) => s.nz * 1000 },
  ];
  const size = Math.max(10, Math.min(12.5, r.w / 40));
  const top = r.y + 30;
  const bottom = r.y + r.h - 30;
  const gw = (r.w - 24) / groups.length;
  groups.forEach((grp, gi) => {
    const gx = r.x + 12 + gi * gw;
    subText(g, grp.title, gx + gw / 2, r.y + 16, { size, family: t.font, weight: 700, color: t.text, baseline: 'middle' });
    // Massen und Volumen haben verschiedene Einheiten: jede Gruppe eigene Skala
    const values = o.results.map(grp.value);
    const max = Math.max(1e-9, ...values);
    const n = o.results.length;
    const bw = Math.min(30, (gw - 16) / n - 6);
    o.results.forEach((res, i) => {
      const x = gx + gw / 2 + (i - (n - 1) / 2) * (bw + 6) - bw / 2;
      const v = values[i]! * o.progress;
      const h = ((bottom - top - 14) * v) / max;
      const col = o.colors[i % o.colors.length]!;
      g.save();
      g.fillStyle = withAlpha(col, t.dark ? 0.75 : 0.65);
      g.strokeStyle = col;
      g.lineWidth = 1.2;
      if (!o.hide) {
        roundRect(g, x, bottom - h, bw, h, 3);
        g.fill();
        g.stroke();
      } else {
        g.setLineDash([3, 3]);
        roundRect(g, x, bottom - 20, bw, 20, 3);
        g.stroke();
      }
      g.restore();
      subText(g, res.p.formula, x + bw / 2, bottom + 10, { size: size - 0.5, family: t.font, weight: 700, color: t.text, baseline: 'middle' });
      if (!o.hide && o.progress > 0.02) {
        const val = v >= 100 ? o.fmt(v, 0) : v >= 10 ? o.fmt(v, 1) : o.fmt(v, 2);
        subText(g, val, x + bw / 2, bottom - h - 8, { size: size - 1.5, family: t.font, weight: 600, color: t.text, baseline: 'middle', halo: t.bg, haloWidth: 3 });
      } else if (o.hide) subText(g, '?', x + bw / 2, bottom - 10, { size, family: t.font, weight: 700, color: t.muted, baseline: 'middle' });
    });
    const units = [...new Set(o.results.map((_, i) => grp.unit(i)))].join(' / ');
    subText(g, units, gx + gw / 2, bottom + 23, { size: size - 1.5, family: t.font, weight: 500, color: t.muted, baseline: 'middle' });
    if (gi > 0) {
      g.save();
      g.strokeStyle = withAlpha(t.muted, 0.25);
      g.beginPath();
      g.moveTo(gx, r.y + 8);
      g.lineTo(gx, r.y + r.h - 8);
      g.stroke();
      g.restore();
    }
  });
}

/** Passt ein Gruppentitel (fett, 12 px) in ein Drittel der Karte? */
function fits(g: CanvasRenderingContext2D, text: string, r: Box): boolean {
  g.save();
  g.font = '700 12px sans-serif';
  const w = g.measureText(text).width;
  g.restore();
  return w <= (r.w - 24) / 3 - 8;
}

/* ------------------------------------------------------------------ */
/* Rechenkette                                                         */
/* ------------------------------------------------------------------ */

export interface ChainStep {
  /** Größe, z. B. „Q“. */
  name: string;
  /** Wert mit Einheit oder „?“. */
  value: string;
  /** Gegeben (gefüllt), gesucht (Rand in Akzentfarbe) oder Zwischenschritt. */
  role: 'given' | 'wanted' | 'step';
}

/**
 * Kette aus Kästchen mit Pfeilen; `ops` steht über den Pfeilen (z. B. „· t“).
 * `backward` dreht die Pfeile (Rechnung von der Menge zur Zeit).
 */
export function drawChain(g: CanvasRenderingContext2D, r: Box, o: { theme: ChemTheme; steps: readonly ChainStep[]; ops: readonly string[]; backward: boolean; accent: string }): void {
  const t = o.theme;
  const n = o.steps.length;
  const narrow = r.w < 430;
  const gap = narrow ? 14 : Math.min(52, r.w * 0.07);
  const bw = (r.w - gap * (n - 1)) / n;
  // Schmal Platz über den Kästen für den Rechenschritt lassen
  const bh = Math.min(narrow ? r.h - 16 : r.h, 58);
  const y = r.y + (r.h - bh) / 2 + (narrow ? 6 : 0);
  const size = Math.max(11, Math.min(13.5, bw / 7.5));
  o.steps.forEach((s0, i) => {
    // Schmal: Zusatz in Klammern weglassen
    const s = narrow ? { ...s0, name: s0.name.replace(/\s+\(.*\)/, '') } : s0;
    const x = r.x + i * (bw + gap);
    g.save();
    g.fillStyle = s.role === 'given' ? withAlpha(t.series[0]!, t.dark ? 0.22 : 0.12) : s.role === 'wanted' ? withAlpha(o.accent, t.dark ? 0.22 : 0.12) : mixColor(t.bg, t.muted, 0.08);
    g.strokeStyle = s.role === 'wanted' ? o.accent : s.role === 'given' ? t.series[0]! : withAlpha(t.muted, 0.6);
    g.lineWidth = s.role === 'step' ? 1 : 2;
    roundRect(g, x, y, bw, bh, 8);
    g.fill();
    g.stroke();
    g.restore();
    const vSize = fitText(g, s.value, bw - 8, size, t.font);
    const vStyle = { family: t.font, weight: 700, color: s.role === 'wanted' ? o.accent : t.text, baseline: 'middle' as const };
    const parts = s.value.split(', ');
    if (vSize < 11 && parts.length === 2) {
      // Zu breit für die Mindestschrift: Wert auf zwei Zeilen (z. B. „2,00 A“ / „20,0 min“)
      const ps = Math.min(...parts.map((p) => fitText(g, p, bw - 8, size, t.font)));
      subText(g, parts[0]!, x + bw / 2, y + bh * 0.58, { ...vStyle, size: ps });
      subText(g, parts[1]!, x + bw / 2, y + bh * 0.82, { ...vStyle, size: ps });
    } else subText(g, s.value, x + bw / 2, y + bh * 0.68, { ...vStyle, size: vSize });
    subText(g, s.name, x + bw / 2, y + bh * (parts.length === 2 && vSize < 11 ? 0.26 : 0.3), { size: fitText(g, s.name, bw - 8, size - 0.5, t.font), family: t.font, weight: 700, color: t.muted, baseline: 'middle' });
    if (i < n - 1) {
      const ax = x + bw + 3;
      const bx = x + bw + gap - 3;
      const ay = y + bh / 2;
      const [from, to] = o.backward ? [bx, ax] : [ax, bx];
      g.save();
      g.strokeStyle = t.text;
      g.fillStyle = t.text;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(from, ay);
      g.lineTo(to, ay);
      g.stroke();
      const d = o.backward ? 1 : -1;
      g.beginPath();
      g.moveTo(to, ay);
      g.lineTo(to + d * 6, ay - 4);
      g.lineTo(to + d * 6, ay + 4);
      g.closePath();
      g.fill();
      g.restore();
      const op = o.ops[i];
      // Schmal steht der Rechenschritt über dem Pfeil oberhalb der Kästen
      if (op && narrow && y - r.y >= 10) subText(g, op, (ax + bx) / 2, y - 7, { size: 11, family: t.font, weight: 600, color: t.muted, baseline: 'middle' });
      if (op && !narrow) subText(g, op, (ax + bx) / 2, ay - 12, { size: fitText(g, op, gap - 2, size - 2, t.font), family: t.font, weight: 600, color: t.muted, baseline: 'middle', halo: t.bg, haloWidth: 3 });
    }
  });
}

/** Schriftgröße so, dass der Text in die Breite passt (höchstens `size`). */
export function fitText(g: CanvasRenderingContext2D, text: string, maxW: number, size: number, font: string): number {
  let s = size;
  g.save();
  for (; s > 8; s -= 0.5) {
    g.font = `700 ${s}px ${font}`;
    if (g.measureText(text).width <= maxW) break;
  }
  g.restore();
  return s;
}

/* ------------------------------------------------------------------ */
/* Technik: Energie je Kilogramm                                       */
/* ------------------------------------------------------------------ */

export interface EnergyBar {
  key: string;
  label: string;
  /** Energie je kg (kWh) und davon der Anteil bei Mindestspannung. */
  value: number;
  minimum: number | null;
  active: boolean;
}

/** Waagerechte Balken (logarithmische Achse, weil die Werte von 0,3 bis 50 kWh/kg reichen). */
export function drawEnergyBars(
  g: CanvasRenderingContext2D,
  r: Box,
  o: { theme: ChemTheme; lang: Lang; bars: readonly EnergyBar[]; hide: boolean; accent: string; fmt: (v: number) => string },
): { key: string; rect: Box }[] {
  const t = o.theme;
  const de = o.lang === 'de';
  drawCard(g, r, t, o.accent);
  const size = Math.max(10.5, Math.min(13, r.w / 40));
  // Schmal: kürzerer Titel, damit er in der Karte bleibt
  g.save();
  g.font = `700 ${size + 0.5}px ${t.font}`;
  let title = de ? 'Elektrische Energie je kg Produkt (kWh/kg, logarithmisch)' : 'Electrical energy per kg of product (kWh/kg, logarithmic)';
  if (g.measureText(title).width > r.w - 28) title = de ? 'Energie je kg (kWh/kg, logarithmisch)' : 'Energy per kg (kWh/kg, logarithmic)';
  g.restore();
  subText(g, title, r.x + 14, r.y + 18, { size: size + 0.5, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const labelW = Math.min(r.w * 0.36, 210);
  const x0 = r.x + 14 + labelW;
  const x1 = r.x + r.w - 56;
  const lo = Math.log10(0.1);
  const hi = Math.log10(100);
  const X = (v: number) => x0 + ((Math.log10(Math.max(0.1, Math.min(100, v))) - lo) / (hi - lo)) * (x1 - x0);
  const top = r.y + 38;
  const bottom = r.y + r.h - 40;
  const rowH = (bottom - top) / o.bars.length;
  // Gitter
  for (const v of [0.1, 1, 10, 100]) {
    g.save();
    g.strokeStyle = withAlpha(t.muted, 0.3);
    g.setLineDash([2, 3]);
    g.beginPath();
    g.moveTo(X(v), top - 4);
    g.lineTo(X(v), bottom);
    g.stroke();
    g.restore();
    subText(g, o.fmt(v), X(v), bottom + 11, { size: size - 1.5, family: t.font, weight: 500, color: t.muted, baseline: 'middle' });
  }
  const hits: { key: string; rect: Box }[] = [];
  o.bars.forEach((b, i) => {
    const y = top + i * rowH + rowH / 2;
    const bh = Math.min(22, rowH * 0.55);
    subText(g, b.label, x0 - 10, y, { size: fitText(g, b.label, labelW - 8, size, t.font), family: t.font, weight: b.active ? 700 : 600, color: b.active ? t.text : t.muted, align: 'right', baseline: 'middle' });
    hits.push({ key: b.key, rect: { x: r.x + 6, y: y - rowH / 2, w: r.w - 12, h: rowH } });
    if (o.hide && b.active) {
      g.save();
      g.strokeStyle = o.accent;
      g.setLineDash([3, 3]);
      roundRect(g, x0, y - bh / 2, (x1 - x0) * 0.4, bh, 4);
      g.stroke();
      g.restore();
      subText(g, '?', x0 + (x1 - x0) * 0.4 + 10, y, { size, family: t.font, weight: 700, color: o.accent, align: 'left', baseline: 'middle' });
      return;
    }
    const col = b.active ? o.accent : withAlpha(t.muted, 0.55);
    g.save();
    g.fillStyle = b.active ? withAlpha(o.accent, t.dark ? 0.7 : 0.55) : withAlpha(t.muted, 0.25);
    g.strokeStyle = col;
    g.lineWidth = b.active ? 2 : 1;
    roundRect(g, x0, y - bh / 2, Math.max(2, X(b.value) - x0), bh, 4);
    g.fill();
    g.stroke();
    // Anteil bei Mindestspannung (der Rest ist Wärme)
    if (b.minimum !== null && b.minimum > 0) {
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(X(b.minimum), y - bh / 2 - 3);
      g.lineTo(X(b.minimum), y + bh / 2 + 3);
      g.stroke();
    }
    g.restore();
    subText(g, o.fmt(b.value), X(b.value) + 6, y, { size: size - 0.5, family: t.font, weight: 700, color: b.active ? t.text : t.muted, align: 'left', baseline: 'middle' });
  });
  return hits;
}
