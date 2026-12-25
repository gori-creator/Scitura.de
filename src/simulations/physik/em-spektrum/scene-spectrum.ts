/** Ansicht „Spektrum“: Band vom Gamma- bis zum Radiobereich, Welle, Steckbrief und Vergleich. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, banner, bannerHeight, box, chips, layout, line, loc, mythMessage, paragraph, say, segment, text, type View } from './common';
import { REGION_INFO, REGION_ORDER, sizeFor } from './data';
import { energyText, freqText, lengthText, pow10 } from './fmt';
import { C_LIGHT, frequencyOf, ION_RANGE_EV, isIonizing, lambdaOfEv, photonEnergyEv, regionOf, REGIONS, wavelengthToRgb, type RegionId } from './model';
import { photos } from './tiles';

/** Darstellungsbereich des Bandes: 10⁻¹⁴ m bis 10⁴ m (log₁₀ λ). */
export const LG_MIN = -14;
export const LG_MAX = 4;

export interface SpectrumState {
  lg: number;
  phase: number;
}

/** Farbe eines Bereichs (nur das sichtbare Licht hat echte Spektralfarben). */
export function regionColor(v: View, id: RegionId): string {
  const s = v.th.series;
  const map: Record<RegionId, string> = { radio: s[0]!, micro: s[4]!, ir: s[1]!, visible: s[2]!, uv: s[5]!, xray: s[3]!, gamma: s[1]! };
  return map[id];
}

/** Zeichnet das Band. Rückgabe: Umrechnung von der x-Position in log₁₀ λ (zum Antippen). */
export function band(v: View, r: Rect, lg: number, showLabels = true): (px: number) => number {
  const g = v.g;
  const th = v.th;
  const x0 = r.x + 10;
  const x1 = r.x + r.w - 10;
  const X = (e: number) => x0 + ((e - LG_MIN) / (LG_MAX - LG_MIN)) * (x1 - x0);
  const by = r.y + 34;
  const bh = Math.max(22, Math.min(42, r.h - 34 - 54));
  for (const reg of REGIONS) {
    const a = X(Math.max(LG_MIN, Math.log10(reg.min)));
    const b = X(Math.min(LG_MAX, Math.log10(reg.max)));
    if (reg.id === 'visible') {
      const grad = g.createLinearGradient(a, 0, b, 0);
      for (let k = 0; k <= 10; k++) {
        const [cr, cg, cb] = wavelengthToRgb(380 + 40 * k);
        grad.addColorStop(k / 10, `rgb(${cr},${cg},${cb})`);
      }
      g.fillStyle = grad;
    } else g.fillStyle = withAlpha(regionColor(v, reg.id), 0.3);
    g.fillRect(a, by, b - a, bh);
    if (showLabels) {
      const full = loc(v, REGION_INFO[reg.id].name).replace(/ \(.*\)$/, '');
      g.save();
      g.font = `600 12px ${th.font}`;
      const fits = g.measureText(full).width < b - a - 4;
      g.restore();
      const label = fits ? full : loc(v, REGION_INFO[reg.id].short);
      // Das schmale sichtbare Band steht eine Zeile höher
      text(v, label, (a + b) / 2, by - (reg.id === 'visible' ? 19 : 6), { size: 12, weight: 600, align: 'center' });
    }
  }
  // Ionisationsgrenze als Bereich (8 bis 12 eV): schraffiert
  const za = X(Math.log10(lambdaOfEv(ION_RANGE_EV[1])));
  const zb = X(Math.log10(lambdaOfEv(ION_RANGE_EV[0])));
  // In Aufgaben-Links bleibt offen, was ionisiert
  g.save();
  g.beginPath();
  g.rect(za, by, v.hidden ? 0 : zb - za, bh);
  g.clip();
  g.strokeStyle = th.text;
  g.lineWidth = 1.2;
  for (let x = za - bh; x < zb; x += 5) {
    g.beginPath();
    g.moveTo(x, by + bh);
    g.lineTo(x + bh, by);
    g.stroke();
  }
  g.restore();
  g.save();
  g.strokeStyle = th.text;
  g.lineWidth = 1.2;
  g.strokeRect(x0, by, x1 - x0, bh);
  g.restore();
  const step = r.w < 520 ? 3 : 2;
  for (let e = LG_MIN; e <= LG_MAX; e++) {
    segment(v, X(e), by + bh, X(e), by + bh + 4, th.muted, 1);
    if ((e - LG_MIN) % step === 0) {
      const x = Math.max(r.x + 14, Math.min(r.x + r.w - 14, X(e)));
      text(v, pow10(e), x, by + bh + 16, { size: 12, color: th.muted, align: 'center' });
    }
  }
  const under = by + bh + 34;
  text(v, say(v, 'λ in m →', 'λ in m →'), x1, under, { size: 12, color: th.muted, align: 'right', weight: 700 });
  // „ionisierend“ links von der Grenze
  if (!v.hidden) arrow(v, za - 4, under - 4, x0, under - 4, th.series[1]!, 2);
  if (v.hidden) {
    // nichts verraten
  } else if (r.w < 520) text(v, say(v, 'ionisiert', 'ionising'), za + 4, under, { size: 12, weight: 700, color: th.series[1]! });
  else text(v, say(v, 'ionisiert', 'ionising'), (x0 + za) / 2, under + 13, { size: 12, weight: 700, color: th.series[1]!, align: 'center' });
  // Markierung
  const mx = X(lg);
  segment(v, mx, by, mx, by + bh + 4, th.text, 3);
  g.save();
  g.fillStyle = th.text;
  g.beginPath();
  g.moveTo(mx - 7, by);
  g.lineTo(mx + 7, by);
  g.lineTo(mx, by + 9);
  g.closePath();
  g.fill();
  g.restore();
  return (px) => LG_MIN + ((px - x0) / (x1 - x0)) * (LG_MAX - LG_MIN);
}

function wave(v: View, r: Rect, s: SpectrumState): void {
  const th = v.th;
  const g = v.g;
  box(v, r);
  const lam = 10 ** s.lg;
  const id = regionOf(lam);
  let color = regionColor(v, id);
  if (id === 'visible' && !v.hidden) {
    const [cr, cg, cb] = wavelengthToRgb(lam * 1e9);
    color = `rgb(${cr},${cg},${cb})`;
  }
  const x0 = r.x + 14;
  const x1 = r.x + r.w - 14;
  const amp = v.compact ? 9 : Math.max(8, Math.min(40, r.h / 2 - 34));
  const cy = r.y + (v.compact ? 6 : 10) + amp;
  const lpx = (x1 - x0) / 3;
  segment(v, x0, cy, x1, cy, withAlpha(th.muted, 0.5), 1);
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 3.5;
  g.beginPath();
  for (let k = 0; k <= 300; k++) {
    const x = x0 + ((x1 - x0) * k) / 300;
    const y = cy - amp * Math.sin((2 * Math.PI * (x - x0)) / lpx - s.phase);
    if (k) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  g.restore();
  const ya = cy + amp + (v.compact ? 6 : 12);
  const xa = x0 + lpx * ((((s.phase / (2 * Math.PI)) % 1) + 1) % 1) + lpx / 4;
  segment(v, xa, ya, xa + lpx, ya, th.text, 1.5);
  segment(v, xa, ya - 5, xa, ya + 5, th.text, 1.5);
  segment(v, xa + lpx, ya - 5, xa + lpx, ya + 5, th.text, 1.5);
  text(v, `λ ≈ ${lengthText(v.fmt, lam)}`, xa + lpx / 2, ya + (v.compact ? 14 : 16), { size: 13, weight: 700, align: 'center' });
}

function facts(v: View, r: Rect, s: SpectrumState): void {
  const lam = 10 ** s.lg;
  const id = regionOf(lam);
  const info = REGION_INFO[id];
  const th = v.th;
  const col = regionColor(v, id);
  box(v, r, v.hidden ? {} : { stroke: withAlpha(col, 0.7), width: 1.5 });
  const x = r.x + 10;
  const w = r.w - 20;
  let y = r.y + 6;
  y += paragraph(v, v.hidden ? say(v, 'Welcher Bereich?', 'Which region?') : loc(v, info.name), x, y, w, { size: 14.5, weight: 700 }) + 2;
  const size = sizeFor(lam);
  const rows = [
    `f = c / λ ≈ ${v.hidden ? '?' : freqText(v.fmt, frequencyOf(lam))}`,
    `E = h · f ≈ ${v.hidden ? '?' : energyText(v.fmt, photonEnergyEv(lam))}`,
    `${say(v, 'λ etwa so groß wie', 'λ about the size of')} ${v.lang === 'de' ? size[1] : size[2]}`,
  ];
  for (const row of v.compact ? rows.slice(0, 2) : rows) y += paragraph(v, row, x, y, w, { size: 13, weight: 600 });
  if (v.hidden) return;
  const ion = isIonizing(lam) ? say(v, 'ionisierend', 'ionising') : say(v, 'nicht ionisierend', 'non-ionising');
  y += paragraph(v, ion, x, y, w, { size: 13, weight: 700, color: isIonizing(lam) ? th.series[1]! : th.series[2]! }) + 2;
  for (const row of [`${say(v, 'Quellen', 'Sources')}: ${loc(v, info.src)}`, `${say(v, 'Nutzung', 'Uses')}: ${loc(v, info.use)}`]) {
    if (y + 34 > r.y + r.h) break;
    y += paragraph(v, row, x, y, w, { size: 12.5, color: th.muted });
  }
}

/** Grenzen der Bereiche als kurzer Text. */
export function rangeText(v: View, id: RegionId): string {
  const reg = REGIONS.find((r) => r.id === id)!;
  if (id === 'radio') return `> ${lengthText(v.fmt, reg.min)}`;
  if (id === 'gamma') return `< ${lengthText(v.fmt, reg.max)}`;
  return `${lengthText(v.fmt, reg.min)} – ${lengthText(v.fmt, reg.max)}`;
}

function table(v: View, r: Rect, s: SpectrumState): void {
  const th = v.th;
  const sel = v.hidden ? null : regionOf(10 ** s.lg);
  const rows = REGION_ORDER;
  const head = 20;
  const rowH = Math.max(16, Math.min(30, (r.h - head - 8) / rows.length));
  box(v, { x: r.x, y: r.y, w: r.w, h: head + rowH * rows.length + 6 });
  const c2 = r.x + r.w * 0.34;
  const c3 = r.x + r.w - 8;
  text(v, say(v, 'Bereich', 'Region'), r.x + 20, r.y + 15, { size: 12, weight: 700, color: th.muted });
  text(v, say(v, 'Wellenlänge', 'Wavelength'), c2, r.y + 15, { size: 12, weight: 700, color: th.muted });
  text(v, say(v, 'ionisiert?', 'ionising?'), c3, r.y + 15, { size: 12, weight: 700, color: th.muted, align: 'right' });
  rows.forEach((id, i) => {
    const y = r.y + head + i * rowH;
    if (id === sel) {
      v.g.fillStyle = withAlpha(regionColor(v, id), 0.22);
      v.g.fillRect(r.x + 2, y, r.w - 4, rowH);
    }
    const mid = y + rowH / 2 + 4.5;
    v.g.fillStyle = regionColor(v, id);
    v.g.fillRect(r.x + 8, mid - 9, 8, 8);
    line(v, loc(v, REGION_INFO[id].short), r.x + 20, mid, c2 - r.x - 24, { size: 12.5, weight: id === sel ? 700 : 400 });
    text(v, rangeText(v, id), c2, mid, { size: 12, color: id === sel ? th.text : th.muted });
    const ion = v.hidden ? '?' : id === 'xray' || id === 'gamma' ? say(v, 'ja', 'yes') : id === 'uv' ? say(v, 'teils', 'partly') : say(v, 'nein', 'no');
    text(v, ion, c3, mid, { size: 12.5, weight: 700, align: 'right' });
    v.hit(`reg-${id}`, { x: r.x, y, w: r.w, h: rowH }, `${loc(v, REGION_INFO[id].name)}, ${rangeText(v, id)}`);
  });
}

export function drawSpectrumView(v: View, r: Rect, s: SpectrumState, onBand: (map: (px: number) => number, rect: Rect) => void): void {
  const lam = 10 ** s.lg;
  const id = regionOf(lam);
  const info = REGION_INFO[id];
  const list = REGION_ORDER.map((k) => ({ id: `reg-${k}`, label: loc(v, REGION_INFO[k].short), active: !v.hidden && k === id }));
  let head = 0;
  // Am Handy wählt man über das Band oder die Zeilen der Tabelle
  if (!v.compact) head += chips(v, r.x + 8, r.y + 6, r.w - 16, list, 30) + 4;
  const bandH = v.compact ? 94 : 128;
  const br: Rect = { x: r.x + 8, y: r.y + 6 + head, w: r.w - 16, h: bandH };
  onBand(band(v, br, s.lg, !v.hidden), br);
  const L = layout(v, r, head + bandH + 4, v.compact ? { a: 0.1, b: 0.18, t: 0.32 } : { body: 0.68, wide: 0.42 });
  wave(v, L.a, s);
  if (v.compact) {
    facts(v, L.b, s);
    table(v, L.t, s);
  } else {
    facts(v, L.t, s);
    table(v, L.b, s);
  }
  const msg = v.hidden
    ? { tone: 'info' as const, text: say(v, `Im Vakuum sind alle gleich schnell: c ≈ ${v.fmt.num(C_LIGHT / 1000, 0)} km/s.`, `In a vacuum all are equally fast: c ≈ ${v.fmt.num(C_LIGHT / 1000, 0)} km/s.`) }
    : mythMessage(v, info.myth.wrong, info.myth.right);
  const bh = bannerHeight(v, msg, L.foot.w);
  banner(v, L.foot.x, L.foot.y, L.foot.w, msg);
  if (!v.hidden) photos(v, { x: L.foot.x, y: L.foot.y + bh + 5, w: L.foot.w, h: L.foot.h - bh - 5 }, info.photos);
}
