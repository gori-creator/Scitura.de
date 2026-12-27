/**
 * Ansicht „Zellzyklus“: Uhr mit G₁, S, G₂ und M (Richtwerte für menschliche
 * Zellen in Kultur), Kontrollpunkte und was ohne sie passiert.
 */
import { mixColor, seededRandom, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, loc, paragraph, T, type BioView } from '../../../sim-core/bio';
import { drawCell } from './cell';
import { CYCLE_HOURS, CYCLE_TOTAL, hoursAt, phaseAt } from './model';
import { PHASE_NAME } from './texts';

export interface CycleState {
  t: number;
  plant: boolean;
  hidden: boolean;
  /** Kontrolle fehlt */
  missing: boolean;
}

const angle = (h: number): number => -Math.PI / 2 + (h / CYCLE_TOTAL) * Math.PI * 2;

/** Kontrollpunkte: Stunde im Zyklus */
export const CHECKPOINTS: readonly { h: number; de: string; en: string }[] = [
  { h: CYCLE_HOURS.g1, de: 'vor der S-Phase: Ist die Zelle groß genug und die DNA unbeschädigt?', en: 'before S phase: is the cell big enough and the DNA undamaged?' },
  { h: CYCLE_HOURS.g1 + CYCLE_HOURS.s + CYCLE_HOURS.g2, de: 'vor der Mitose: Ist die DNA vollständig und fehlerfrei verdoppelt?', en: 'before mitosis: has the DNA been copied completely and without errors?' },
  { h: 23.55, de: 'in der Metaphase: Hängen alle Chromosomen an der Spindel?', en: 'in metaphase: are all chromosomes attached to the spindle?' },
];

function badge(v: BioView, x: number, y: number, n: number, missing: boolean): void {
  const g = v.g;
  const col = missing ? v.th.series[1]! : v.th.series[2]!;
  g.beginPath();
  g.arc(x, y, 9.5, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 2.5;
  g.stroke();
  label(v, String(n), x, y + 0.5, { size: 11.5, weight: 700, align: 'center', color: col });
  if (missing) {
    g.beginPath();
    g.moveTo(x - 9, y + 9);
    g.lineTo(x + 9, y - 9);
    g.stroke();
  }
}

function clock(v: BioView, r: Rect, s: CycleState): void {
  card(v, r, v.th.series[4]!);
  const top = cardTitle(v, r, T(v, 'Uhr des Zellzyklus', 'Clock of the cell cycle'), v.th.series[4]!);
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = top + (r.y + r.h - top) / 2 - 2;
  const R = Math.max(50, Math.min(r.w / 2 - 50, (r.y + r.h - top) / 2 - 30));
  const th = Math.max(20, R * 0.24);
  const colors = [v.th.series[0]!, v.th.series[2]!, v.th.series[3]!, v.th.series[1]!];
  const parts: [string, number][] = [
    ['G₁', CYCLE_HOURS.g1],
    ['S', CYCLE_HOURS.s],
    ['G₂', CYCLE_HOURS.g2],
    ['M', CYCLE_HOURS.m],
  ];
  const now = hoursAt(s.t) % CYCLE_TOTAL;
  let from = 0;
  parts.forEach(([name, hours], i) => {
    const active = !s.hidden && now >= from && now < from + hours;
    g.beginPath();
    g.arc(cx, cy, R + (active ? 3 : 0), angle(from), angle(from + hours));
    g.arc(cx, cy, R - th - (active ? 3 : 0), angle(from + hours), angle(from), true);
    g.closePath();
    g.fillStyle = mixColor(colors[i]!, v.th.bg, active ? 0 : 0.45);
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.stroke();
    const mid = angle(from + hours / 2);
    const text = `${name} ${v.fmt.num(hours, 0)} h`;
    if (name === 'M') {
      label(v, text, cx + Math.cos(mid) * (R + 16) - 8, cy + Math.sin(mid) * (R + 16), { size: 13, weight: 700, align: 'right' });
    } else {
      const rr = R - th / 2;
      label(v, text, cx + Math.cos(mid) * rr, cy + Math.sin(mid) * rr, { size: Math.min(14, th * 0.56), weight: 700, align: 'center', halo: true });
    }
    from += hours;
  });
  // Zelle in der Mitte
  const inner = R - th - 8;
  if (inner > 24) drawCell(v, { x: cx - inner * 1.04, y: cy - inner * 0.8, w: inner * 2.08, h: inner * 1.6 }, { t: s.t, plant: s.plant, mini: true });
  // Zeiger: Keil von innen an den Ring, damit er keine Beschriftung durchstreicht
  if (!s.hidden) {
    const a = angle(now);
    const tip = R - th + 4;
    const base = R - th - 14;
    g.fillStyle = v.th.text;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * tip, cy + Math.sin(a) * tip);
    g.lineTo(cx + Math.cos(a - 7 / base) * base, cy + Math.sin(a - 7 / base) * base);
    g.lineTo(cx + Math.cos(a + 7 / base) * base, cy + Math.sin(a + 7 / base) * base);
    g.closePath();
    g.fill();
  }
  CHECKPOINTS.forEach((c, i) => {
    const a = angle(c.h);
    // die beiden Punkte bei der Mitose liegen dicht beieinander: einer außen, einer innen
    const rad = i === 2 ? R - th - 4 : R + 5;
    badge(v, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, i + 1, s.missing);
  });
}

/** Unregelmäßiger Zellhaufen: Teilung ohne Kontrolle (Schema) */
function cluster(v: BioView, r: Rect): void {
  const g = v.g;
  const rand = seededRandom(77);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const size = Math.min(r.w / 15.5, r.h / 8);
  const c = bioColors(v.th);
  for (let i = 30; i >= 0; i--) {
    const a = i * 2.39996;
    const d = Math.sqrt(i + 0.4) * size * 0.82;
    const x = cx + Math.cos(a) * d * 1.45 + (rand() - 0.5) * size * 0.5;
    const y = cy + Math.sin(a) * d * 0.72 + (rand() - 0.5) * size * 0.4;
    const rx = size * (0.6 + rand() * 0.45);
    g.save();
    softShadow(g, v.th.dark, 6, 2);
    g.beginPath();
    g.ellipse(x, y, rx, rx * (0.6 + rand() * 0.3), rand() * 3, 0, Math.PI * 2);
    g.fillStyle = mixColor(c.cytoplasm, c.mitochondrion, 0.12);
    g.fill();
    g.restore();
    g.strokeStyle = c.membrane;
    g.lineWidth = 1.5;
    g.stroke();
    g.beginPath();
    g.ellipse(x + rand() * 2 - 1, y, rx * (0.3 + rand() * 0.2), rx * 0.32, rand() * 3, 0, Math.PI * 2);
    g.fillStyle = withAlpha(c.nucleus, 0.85);
    g.fill();
  }
}

function side(v: BioView, r: Rect, s: CycleState): void {
  const accent = s.missing ? v.th.series[1]! : v.th.series[2]!;
  card(v, r, accent);
  const x = r.x + 16;
  const w = r.w - 32;
  const bottom = r.y + r.h - 10;
  let y = cardTitle(v, r, s.missing ? T(v, 'Wenn die Kontrolle ausfällt', 'When the checks fail') : T(v, 'Kontrollpunkte', 'Checkpoints'), accent);
  const now = hoursAt(s.t) % CYCLE_TOTAL;
  const phase = phaseAt(s.t);
  const where = s.hidden ? '?' : loc(v, PHASE_NAME[phase]);
  y += paragraph(v, `${T(v, 'Jetzt', 'Now')}: ${where}${s.hidden ? '' : ` (${v.fmt.num(now, 1)} h)`}`, x, y, w, { size: 14, weight: 650, maxH: 44 }) + 8;
  CHECKPOINTS.forEach((c, i) => {
    badge(v, x + 9, y + 9, i + 1, s.missing);
    const text = loc(v, { de: c.de, en: c.en });
    y += Math.max(22, paragraph(v, text, x + 28, y + 1, w - 28, { size: 13, maxH: 56 })) + 8;
  });
  if (s.missing) {
    y += paragraph(
      v,
      T(v, 'Geschädigte Zellen teilen sich dann weiter. Häufen sich solche Veränderungen in bestimmten Genen, kann eine Geschwulst (Tumor) entstehen.', 'Damaged cells then keep dividing. If such changes in certain genes pile up, a growth (tumour) can develop.'),
      x,
      y,
      w,
      { size: 13, maxH: Math.max(30, bottom - y - 60) },
    ) + 6;
    if (bottom - y > 48) {
      cluster(v, { x, y, w, h: bottom - y - 14 });
      label(v, T(v, 'Schema: ungebremste Teilung', 'Sketch: unchecked division'), r.x + r.w / 2, bottom - 4, { size: 11.5, align: 'center', color: v.th.muted });
    }
  } else if (bottom - y > 40) {
    paragraph(v, T(v, 'Fällt eine Prüfung negativ aus, hält der Zyklus an: Der Schaden wird repariert, oder die Zelle stirbt. Die Zeiten sind Richtwerte für menschliche Zellen in Kultur.', 'If a check fails, the cycle stops: the damage is repaired or the cell dies. The times are typical values for human cells in culture.'), x, y + 4, w, { size: 13, color: v.th.muted, maxH: bottom - y - 6 });
  }
}

export function drawCycleView(v: BioView, r: Rect, s: CycleState): void {
  const pad = 12;
  const gap = 10;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (r.w >= 640) {
    const left = Math.round(inner.w * 0.58);
    clock(v, { x: inner.x, y: inner.y, w: left, h: inner.h }, s);
    side(v, { x: inner.x + left + gap, y: inner.y, w: inner.w - left - gap, h: inner.h }, s);
  } else {
    const h = Math.round(Math.min(inner.h * 0.44, inner.w * 0.98));
    clock(v, { x: inner.x, y: inner.y, w: inner.w, h }, s);
    side(v, { x: inner.x, y: inner.y + h + gap, w: inner.w, h: inner.h - h - gap }, s);
  }
}
