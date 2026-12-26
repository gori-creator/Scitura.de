/** Ansicht „Massenspektrometer“: Wien-Filter, Halbkreise im Magnetfeld, Spektrum. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes } from './chart';
import { arrow, fieldColor, fieldMarks, foot, layout, magColor, minusColor, num, particle, path, plate, plusColor, q, tag, text, title, values, type Message, type Tv, type View } from './common';
import { SAMPLES, spectrometerRadius, wienSpeed, type SampleId } from './model';
import type { ImageKey } from './tiles';

/** Flussdichte im Geschwindigkeitsfilter (T). */
export const B_FILTER = 0.2;

export interface SpectroState {
  probe: SampleId;
  /** Ablenkfeld in T */
  B: number;
  /** elektrische Feldstärke im Filter in kV/m */
  Ef: number;
  t: number;
  hidden: boolean;
}

export const ionSpeed = (s: Pick<SpectroState, 'Ef'>): number => wienSpeed(s.Ef * 1000, B_FILTER);

export const PROBE_IMAGE: Record<SampleId, ImageKey> = { kohlenstoff: 'graphit', chlor: 'chlor', neon: 'neon', uran: 'uran' };

const radii = (s: SpectroState) => SAMPLES[s.probe].isotopes.map((i) => spectrometerRadius(i.A, ionSpeed(s), s.B));

export function spectroMessage(tv: Tv, s: SpectroState): Message {
  return { tone: 'info', text: tv.tr(s.probe === 'uran' ? 'sUran' : 'sInfo') };
}

export function spectroSummary(tv: Tv, s: SpectroState): string {
  const list = SAMPLES[s.probe].isotopes.map((i, k) => `${i.A}: ${s.hidden ? '?' : num(tv, 200 * radii(s)[k]!, 3)}\u00A0cm`).join('; ');
  return tv.tr('sSum', { list });
}

const colorsOf = (v: View) => [minusColor(v), plusColor(v), v.th.series[2]!];

function scene(v: View, r: Rect, s: SpectroState): void {
  const smp = SAMPLES[s.probe];
  const rs = radii(s);
  const maxR = Math.max(...rs);
  const cols = colorsOf(v);
  const xIn = r.x + (v.compact ? 56 : 120);
  const yDet = r.y + Math.round(r.h * 0.42);
  const scale = Math.min((r.x + r.w - xIn - 14) / (2 * maxR), (r.y + r.h - yDet - 10) / maxR);
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(magColor(v), 0.08);
  g.fillRect(xIn - 26, yDet, r.x + r.w - (xIn - 26), r.y + r.h - yDet);
  g.restore();
  fieldMarks(v, { x: xIn - 26, y: yDet + 4, w: r.x + r.w - xIn + 26, h: r.y + r.h - yDet - 6 }, true, 34, 0.35);
  tag(v, `B = ${num(v, s.B, 3)} T, ⊗`, r.x + r.w - 2, r.y + r.h - 12, magColor(v), 'right');
  // Geschwindigkeitsfilter senkrecht über dem Eintrittsspalt: Ionen fliegen nach unten
  const top = r.y + 4;
  const fy0 = top + 16;
  const fy1 = yDet - 10;
  // E zeigt nach links (Kraft auf positive Ionen), die Lorentzkraft (B₁ in die Ebene) nach rechts
  plate(v, { x: xIn + 18, y: fy0, w: 7, h: fy1 - fy0 }, plusColor(v));
  plate(v, { x: xIn - 25, y: fy0, w: 7, h: fy1 - fy0 }, minusColor(v));
  text(v, '+', xIn + 34, fy0 + 14, { size: 15, weight: 800, color: plusColor(v), align: 'center' });
  text(v, '−', xIn - 34, fy0 + 14, { size: 15, weight: 800, color: minusColor(v), align: 'center' });
  arrow(v, xIn + 16, fy1 - 8, xIn - 16, fy1 - 8, fieldColor(v), 1.8);
  text(v, 'E', xIn - 10, fy1 - 13, { size: 13, weight: 800, color: fieldColor(v), align: 'center' });
  const fx = xIn + (v.compact ? 44 : 54);
  text(v, v.tr('sFilter'), fx, top + 14, { size: 12, weight: 700 });
  text(v, `E = ${num(v, s.Ef, 3)} kV/m, B₁ = ${num(v, B_FILTER, 2)} T`, fx, top + 31, { size: 12, color: v.th.muted });
  text(v, `v = E/B₁ = ${s.hidden ? '?' : num(v, ionSpeed(s) / 1000, 3)} km/s`, fx, top + 48, { size: 12, weight: 700 });
  // Abgelenkte Ionen: zu schnell nach rechts, zu langsam nach links
  const fh = fy1 - fy0;
  const bend = (d: number): [number, number][] => Array.from({ length: 16 }, (_, i) => [xIn + d * 15 * (i / 15) ** 2, fy0 + (fh * 0.8 * i) / 15]);
  path(v, bend(1), withAlpha(v.th.text, 0.45), 1.4, false, [3, 3]);
  path(v, bend(-1), withAlpha(v.th.text, 0.45), 1.4, false, [3, 3]);
  path(v, [[xIn, top], [xIn, yDet]], cols[0]!, 2, true);
  for (let k = 0; k < 3; k++) particle(v, xIn, top + ((k / 3 + s.t * 0.5) % 1) * (yDet - top), 6, fieldColor(v), '+');
  // Detektorplatte rechts vom Spalt
  path(v, [[xIn + 9, yDet], [r.x + r.w, yDet]], v.th.text, 3);
  path(v, [[xIn - 26, yDet], [xIn - 9, yDet]], v.th.text, 3);
  smp.isotopes.forEach((iso, k) => {
    const rr = rs[k]! * scale;
    const cx = xIn + rr;
    const col = cols[k % cols.length]!;
    const pts: [number, number][] = Array.from({ length: 49 }, (_, i) => {
      const a = Math.PI - (i / 48) * Math.PI;
      return [cx + rr * Math.cos(a), yDet + rr * Math.sin(a)];
    });
    path(v, pts, withAlpha(col, 0.45 + 0.55 * Math.min(1, iso.share * 3)), 1.2 + 3 * Math.min(1, iso.share * 1.5));
    const u = (s.t * 0.3 + k * 0.17) % 1;
    const a = Math.PI - u * Math.PI;
    particle(v, cx + rr * Math.cos(a), yDet + rr * Math.sin(a), 6, col, '+');
    particle(v, xIn + 2 * rr, yDet, 4.5, col);
    text(v, `${iso.A}`, xIn + 2 * rr, yDet - 8 - (k % 2) * 16, { size: 13, weight: 800, color: col, align: 'center' });
  });
  tag(v, v.tr('sDet'), xIn + Math.min(...rs) * scale, yDet + 16, v.th.muted);
}

/** Spektrum: Höhe der Balken = Häufigkeit, Lage = Auftreffort. */
function spectrum(v: View, r: Rect, s: SpectroState): void {
  const smp = SAMPLES[s.probe];
  const xs = radii(s).map((x) => 200 * x);
  const cols = colorsOf(v);
  const span = Math.max(...xs) - Math.min(...xs);
  const lo = s.hidden ? 0 : Math.min(...xs) - Math.max(0.4, span * 0.3);
  const hi = s.hidden ? 60 : Math.max(...xs) + Math.max(0.4, span * 0.3);
  const a = axes(v, r, { min: lo, max: hi, label: v.tr('axisX'), format: (x) => v.fmt.fixed(x, 1), ticks: s.hidden ? [] : undefined }, { min: 0, max: 118, label: v.tr('axisShare'), ticks: [0, 50, 100] });
  if (s.hidden) return;
  smp.isotopes.forEach((iso, k) => {
    const x = a.X(xs[k]!);
    const y = a.Y(Math.max(1.5, iso.share * 100));
    v.g.fillStyle = cols[k % cols.length]!;
    v.g.fillRect(x - 3, y, 6, a.plot.y + a.plot.h - y);
    text(v, `${iso.A}`, x, Math.max(a.plot.y + 12, y - 5), { size: 12, weight: 700, color: cols[k % cols.length]!, align: 'center' });
  });
}

export function drawSpectro(v: View, r: Rect, s: SpectroState): void {
  title(v, v.tr('sTitle'), r.w);
  const L = layout(v, r, 0, { a: 0.34, b: 0.24 });
  scene(v, L.a, s);
  spectrum(v, L.b, s);
  const smp = SAMPLES[s.probe];
  const rs = radii(s);
  const cols = colorsOf(v);
  values(
    v,
    L.t,
    [
      { label: v.tr('sample'), value: smp.name[v.lang], strong: true },
      ...smp.isotopes.map((iso, k) => ({ label: `${iso.A} (${num(v, iso.share * 100, iso.share < 0.01 ? 1 : 3)} %)`, value: `r = ${q(v, rs[k]! * 100, 'cm', s.hidden)}`, color: cols[k % cols.length]! })),
      { label: v.tr('sGap'), value: q(v, 200 * (Math.max(...rs) - Math.min(...rs)), 'cm', s.hidden) },
    ],
  );
  foot(v, L.foot, spectroMessage(v, s), [PROBE_IMAGE[s.probe], 'spektrometer']);
}
