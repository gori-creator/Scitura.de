/** Ansicht „Schildpattkatze“: frühe Zellen wählen zufällig ein X, die Nachkommen behalten die Wahl. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { animal, ball, cat, catColor, tag, type Pt } from './draw';
import { CHOICE_STAGE, founders, STAGES, type Active } from './model';

const STAGE_TEXT = [
  ['Befruchtete Eizelle: zwei X-Chromosomen', 'Fertilised egg: two X chromosomes'],
  ['Wenige Zellen: beide X sind aktiv', 'A few cells: both X are active'],
  ['Jede Zelle legt zufällig ein X still', 'Each cell silences one X at random'],
  ['Teilung: Tochterzellen behalten die Wahl', 'Division: daughter cells keep the choice'],
  ['Aus jeder Zelle wird ein Bereich', 'Each cell grows into a patch'],
  ['Dieselben Bereiche zeigt später das Fell', 'The coat later shows the same patches'],
] as const;

/** Lage der wählenden Zellen auf einem Blatt (0…1) */
function places(seed: number): Pt[] {
  const r = seededRandom(seed * 31 + 5);
  return Array.from({ length: 24 }, (_, i) => [((i % 6) + 0.15 + r() * 0.7) / 6, (Math.floor(i / 6) + 0.15 + r() * 0.7) / 4] as Pt);
}

function nearest(ps: readonly Pt[], list: readonly Active[], x: number, y: number): Active {
  let best = 0;
  let d = Infinity;
  ps.forEach(([px, py], i) => {
    const dd = (px - x) ** 2 + ((py - y) * 0.75) ** 2;
    if (dd < d) {
      d = dd;
      best = i;
    }
  });
  return list[best]!;
}

/** X-Chromosom mit dem Allel für orange oder schwarz */
function xChrom(v: PanelView, x: number, y: number, h: number, a: Active): void {
  const g = v.g;
  g.save();
  g.lineCap = 'round';
  for (const [color, width] of [
    ['#f6f7fa', h * 0.34],
    [catColor(a), h * 0.22],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x - h * 0.28, y - h * 0.5);
    g.quadraticCurveTo(x, y, x - h * 0.28, y + h * 0.5);
    g.moveTo(x + h * 0.28, y - h * 0.5);
    g.quadraticCurveTo(x, y, x + h * 0.28, y + h * 0.5);
    g.stroke();
  }
  g.restore();
}

/** Zelle mit Kern; `active` = null: beide X aktiv, sonst eines als Barr-Körperchen */
function cell(v: PanelView, r: Rect, active: Active | null, hide: boolean): void {
  const g = v.g;
  const tint = active && !hide ? catColor(active) : v.th.dark ? '#5c6a82' : '#c9d6ea';
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, Math.min(r.w, r.h) * 0.32);
  g.fillStyle = withAlpha(tint, active && !hide ? 0.75 : 0.5);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  const m = Math.min(r.w, r.h);
  if (m < 16) return;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  ball(g, cx, cy, m * 0.34, v.th.dark ? '#7d6aa8' : '#cdbfe8');
  if (active === null) {
    xChrom(v, cx - m * 0.13, cy, m * 0.3, 'orange');
    xChrom(v, cx + m * 0.13, cy, m * 0.3, 'schwarz');
  } else if (hide) label(v, '?', cx, cy + 1, { size: Math.max(11, m * 0.34), align: 'center', weight: 700 });
  else {
    xChrom(v, cx - m * 0.08, cy, m * 0.32, active);
    ball(g, cx + m * 0.19, cy + m * 0.1, m * 0.09, '#3d2f5e');
  }
}

export function drawCat(v: PanelView, r: Rect, zeit: number, seed: number): void {
  const f = frame(r);
  const chipsH = 76;
  const [a, b] = split({ x: r.x, y: r.y, w: r.w, h: r.h - chipsH }, f, 0.5, 0.52);
  const list = founders(seed);
  const ps = places(seed);
  card(v, a, v.th.series[4]);
  const top = cardTitle(v, a, T(v, 'Zellen und ihre Wahl', 'Cells and their choice'), v.th.series[4]);
  const area: Rect = { x: a.x + 10, y: top, w: a.w - 20, h: a.y + a.h - top - 30 };
  if (zeit === 0) {
    const s = Math.min(area.w, area.h) * 0.8;
    cell(v, { x: area.x + (area.w - s) / 2, y: area.y + (area.h - s) / 2, w: s, h: s }, null, v.hide);
  } else {
    const [nx, ny] = ([[4, 2], [6, 4], [8, 6], [12, 8], [12, 8]] as const)[zeit - 1]!;
    const s = Math.min(area.w / nx, area.h / ny);
    const x0 = area.x + (area.w - s * nx) / 2;
    const y0 = area.y + (area.h - s * ny) / 2;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        cell(v, { x: x0 + i * s, y: y0 + j * s, w: s, h: s }, zeit < CHOICE_STAGE ? null : zeit === 2 ? list[j * 6 + i]! : nearest(ps, list, (i + 0.5) / nx, (j + 0.5) / ny), v.hide);
  }
  const st = STAGE_TEXT[zeit]![v.lang === 'de' ? 0 : 1];
  paragraph(v, st, a.x + 12, a.y + a.h - 24, a.w - 24, { size: 12.5, maxH: 20 });

  card(v, b, v.th.series[3]);
  const bt = cardTitle(v, b, T(v, 'Das Fell', 'The coat'), v.th.series[3]);
  const inner: Rect = { x: b.x + 10, y: bt, w: b.w - 20, h: b.y + b.h - bt - 8 };
  if (zeit < STAGES) {
    cat(v, { x: inner.x, y: inner.y, w: inner.w, h: inner.h - 28 }, () => (v.th.dark ? '#303a4a' : '#d9dee7'));
    tag(v, T(v, 'Das Fell wächst erst später', 'The coat grows later'), inner.x + inner.w / 2, inner.y + inner.h - 14, b, 12.5);
  } else {
    // Modellkatze und Foto nebeneinander oder untereinander, je nachdem, was größer wird
    if (v.hide) {
      veil(v, inner, T(v, 'Welches Muster?', 'Which pattern?'));
    } else {
      // Modellkatze und Foto nebeneinander oder untereinander, je nachdem, was größer wird
      const side = inner.w / inner.h > 1.9;
      const m: Rect = side ? { x: inner.x, y: inner.y, w: inner.w / 2 - 4, h: inner.h - 20 } : { x: inner.x, y: inner.y, w: inner.w, h: inner.h / 2 - 20 };
      const p: Rect = side ? { x: inner.x + inner.w / 2 + 4, y: inner.y, w: m.w, h: m.h } : { x: inner.x, y: inner.y + inner.h / 2, w: inner.w, h: m.h };
      cat(v, m, (x, y) => catColor(nearest(ps, list, x + 0.025 * Math.sin(y * 31), y + 0.03 * Math.sin(x * 27))));
      animal(v, 'schildpattkatze', p);
      const note = T(v, 'Foto (Weiß: anderes Gen)', 'photo (white: another gene)');
      label(v, T(v, 'Modell', 'model'), m.x + m.w / 2, m.y + m.h + 11, { size: 11.5, align: 'center', color: v.th.muted });
      label(v, note, p.x + p.w / 2, p.y + p.h + 11, { size: fit(v, note, 11.5, p.w), align: 'center', color: v.th.muted });
    }
  }

  const cy = r.y + r.h - chipsH + 2;
  const x0 = r.x + f.pad;
  const w = r.w - 2 * f.pad;
  const cw = (w - 5 * 6) / 6;
  for (let i = 0; i <= STAGES; i++) {
    const box: Rect = { x: x0 + i * (cw + 6), y: cy, w: cw, h: 30 };
    chip(v, box, String(i + 1), i === zeit, v.th.series[4]!);
    v.hit(`zeit-${i}`, box, `${T(v, 'Stufe', 'Stage')} ${i + 1}: ${STAGE_TEXT[i]![v.lang === 'de' ? 0 : 1]}`);
  }
  const dice: Rect = { x: x0 + w / 2 - Math.min(140, w / 2), y: cy + 36, w: Math.min(280, w), h: 30 };
  chip(v, dice, T(v, 'Neue Katze auswürfeln', 'Roll a new cat'), false, v.th.series[3]!);
  v.hit('wurf', dice, T(v, 'Neue Katze auswürfeln', 'Roll a new cat'));
}
