/**
 * Ansicht „Größen“: logarithmischer Maßstab von 0,1 nm bis 1 mm mit
 * ziehbarem Zeiger; Bereiche für Auge, Licht- und Elektronenmikroskop.
 */
import { mixColor, roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, drawOrganelle, drawStraightMembrane, label, loc, measure, paragraph, T, type BioView } from '../../../sim-core/bio';
import { drawCell } from './cells';
import { RESOLUTION_M, SCALE_STEPS, SIZES, instrumentFor, nearestSize, sizeAt, sizeUnit, stepOf, twoDigits, type Instrument } from './model';

export interface SizeState {
  step: number;
  hidden: boolean;
}

export interface ScaleGeom {
  vertical: boolean;
  from: number;
  to: number;
  /** Querlage der Achse */
  at: number;
  /** Bereich, der auf Ziehen reagiert */
  area: Rect;
}

export function sizeText(v: BioView, m: number): string {
  const u = sizeUnit(m);
  const d = twoDigits(u.value);
  return `${v.fmt.num(d.value, d.decimals)} ${u.unit}`;
}

const TICKS: [number, string, string][] = [[0, '0,1 nm', '0.1 nm'], [10, '1 nm', '1 nm'], [20, '10 nm', '10 nm'], [30, '100 nm', '100 nm'], [40, '1 µm', '1 µm'], [50, '10 µm', '10 µm'], [60, '100 µm', '100 µm'], [70, '1 mm', '1 mm']];

/** plastisches Bild zu einem Eintrag der Leiter */
export function sizeIcon(v: BioView, id: string, cx: number, cy: number, R: number): void {
  const g = v.g;
  const c = bioColors(v.th);
  const ball = (x: number, y: number, r: number, color: string) => {
    const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    grad.addColorStop(0, mixColor(color, '#ffffff', 0.65));
    grad.addColorStop(1, mixColor(color, '#000000', 0.15));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (id === 'atom') {
    const cloud = g.createRadialGradient(cx, cy, 2, cx, cy, R);
    cloud.addColorStop(0, withAlpha(v.th.series[0]!, 0.65));
    cloud.addColorStop(1, withAlpha(v.th.series[0]!, 0));
    g.fillStyle = cloud;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fill();
    ball(cx, cy, R * 0.09, v.th.series[1]!);
  } else if (id === 'glucose') {
    // Sechserring mit Anhängen
    const pts = Array.from({ length: 6 }, (_, i) => [cx + Math.cos((i * Math.PI) / 3) * R * 0.5, cy + Math.sin((i * Math.PI) / 3) * R * 0.36] as const);
    g.strokeStyle = v.th.muted;
    g.lineWidth = R * 0.07;
    g.beginPath();
    pts.forEach(([x, y], i) => {
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.closePath();
    pts.forEach(([x, y], i) => {
      g.moveTo(x, y);
      g.lineTo(x + (x - cx) * 0.6, y + (y - cy) * 0.6 + (i % 2 ? R * 0.12 : -R * 0.12));
    });
    g.stroke();
    pts.forEach(([x, y], i) => {
      ball(x, y, R * 0.14, i === 5 ? v.th.series[1]! : '#6b7280');
      ball(x + (x - cx) * 0.6, y + (y - cy) * 0.6 + (i % 2 ? R * 0.12 : -R * 0.12), R * 0.11, i % 3 ? v.th.series[1]! : '#aeb6c2');
    });
  } else if (id === 'dna') {
    for (let i = -10; i <= 10; i++) {
      const x = cx + (i / 10) * R;
      const y = Math.sin(i * 0.55) * R * 0.45;
      g.strokeStyle = i % 2 ? v.th.series[2]! : v.th.series[3]!;
      g.lineWidth = R * 0.04;
      g.beginPath();
      g.moveTo(x, cy + y);
      g.lineTo(x, cy - y);
      g.stroke();
    }
    for (const side of [1, -1]) {
      g.strokeStyle = side > 0 ? c.nucleus : v.th.series[0]!;
      g.lineWidth = R * 0.11;
      g.beginPath();
      for (let i = -40; i <= 40; i++) {
        const x = cx + (i / 40) * R;
        const y = cy + side * Math.sin((i / 4) * 0.55) * R * 0.45;
        if (i > -40) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    }
  } else if (id === 'membran') drawStraightMembrane(g, v.th, cx - R, cy, cx + R, cy, { thickness: R * 0.7 });
  else if (id === 'ribosom') drawOrganelle(g, v.th, 'ribosome', cx, cy, R * 0.75);
  else if (id === 'virus') {
    g.strokeStyle = mixColor(c.mitochondrion, '#000000', 0.2);
    g.lineWidth = R * 0.07;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * R * 0.6, cy + Math.sin(a) * R * 0.6);
      g.lineTo(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86);
      g.stroke();
      ball(cx + Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88, R * 0.1, c.mitochondrion);
    }
    ball(cx, cy, R * 0.66, v.th.series[4]!);
  } else if (id === 'mito') drawOrganelle(g, v.th, 'mitochondrion', cx, cy, R, { angle: -0.3 });
  else if (id === 'bakterium') drawCell(g, v.th, 'bakterium', { x: cx - R * 1.15, y: cy - R, w: R * 2.3, h: R * 2 }, { deep: true });
  else if (id === 'chloro') drawOrganelle(g, v.th, 'chloroplast', cx, cy, R, { angle: -0.2 });
  else if (id === 'blut') {
    const red = c.mitochondrion;
    ball(cx, cy, R * 0.82, red);
    const dent = g.createRadialGradient(cx, cy, 1, cx, cy, R * 0.45);
    dent.addColorStop(0, withAlpha(mixColor(red, '#000000', 0.35), 0.85));
    dent.addColorStop(1, withAlpha(red, 0));
    g.fillStyle = dent;
    g.beginPath();
    g.arc(cx, cy, R * 0.45, 0, Math.PI * 2);
    g.fill();
  } else if (id === 'mund') {
    g.fillStyle = withAlpha(v.th.series[0]!, 0.22);
    g.strokeStyle = v.th.series[0]!;
    g.lineWidth = 2;
    g.beginPath();
    const pts = [[-0.9, -0.2], [-0.35, -0.8], [0.45, -0.7], [0.92, -0.05], [0.55, 0.7], [-0.3, 0.78]];
    pts.forEach(([x, y], i) => (i ? g.lineTo(cx + x! * R, cy + y! * R) : g.moveTo(cx + x! * R, cy + y! * R)));
    g.closePath();
    g.fill();
    g.stroke();
    ball(cx + R * 0.05, cy, R * 0.18, v.th.series[0]!);
    g.fillStyle = withAlpha(v.th.series[4]!, 0.6);
    for (let i = 0; i < 40; i++) g.fillRect(cx + Math.cos(i * 2.4) * R * 0.6 * ((i % 7) / 7 + 0.2), cy + Math.sin(i * 2.4) * R * 0.55 * ((i % 5) / 5 + 0.2), 2, 2);
  } else if (id === 'eizelle') {
    ball(cx, cy, R * 0.95, mixColor(v.th.series[3]!, '#ffffff', 0.45));
    g.strokeStyle = withAlpha(v.th.series[3]!, 0.9);
    g.lineWidth = R * 0.08;
    g.beginPath();
    g.arc(cx, cy, R * 0.83, 0, Math.PI * 2);
    g.stroke();
    ball(cx + R * 0.2, cy - R * 0.15, R * 0.24, c.nucleus);
  } else {
    // Zwiebelzelle
    g.fillStyle = withAlpha(v.th.series[3]!, 0.2);
    g.strokeStyle = mixColor(v.th.series[3]!, '#000000', 0.3);
    g.lineWidth = R * 0.08;
    roundRect(g, cx - R, cy - R * 0.32, 2 * R, R * 0.64, R * 0.14);
    g.fill();
    g.stroke();
    ball(cx - R * 0.35, cy, R * 0.14, v.th.series[3]!);
  }
  g.restore();
}

const BANDS: { id: Instrument; de: string; en: string; si: number }[] = [
  { id: 'em', de: 'Elektronenmikroskop', en: 'electron microscope', si: 4 },
  { id: 'lm', de: 'Lichtmikroskop', en: 'light microscope', si: 0 },
  { id: 'auge', de: 'bloßes Auge', en: 'naked eye', si: 2 },
];

const INSTRUMENT_TEXT: Record<Instrument, [string, string]> = {
  auge: ['Schon mit bloßem Auge zu sehen.', 'Visible to the naked eye.'],
  lm: ['Zu klein für das Auge, aber mit dem Lichtmikroskop zu sehen.', 'Too small for the eye, but visible with a light microscope.'],
  em: ['Nur mit dem Elektronenmikroskop (oder noch feineren Verfahren) darstellbar.', 'Only an electron microscope (or finer methods) can show it.'],
};

function picture(v: BioView, r: Rect, s: SizeState): void {
  const m = sizeAt(s.step);
  const item = nearestSize(m);
  const inst = instrumentFor(m);
  const accent = v.th.series[BANDS.find((b) => b.id === inst)?.si ?? 4]!;
  card(v, r, accent);
  const tall = r.w < 460;
  const R = tall ? Math.min(r.w * 0.2, r.h * 0.22) : Math.min(r.w * 0.16, r.h * 0.36);
  const cx = tall ? r.x + r.w / 2 : r.x + r.w * 0.24;
  const cy = tall ? r.y + 18 + R : r.y + r.h / 2;
  sizeIcon(v, item.id, cx, cy, R);
  const x = tall ? r.x + 14 : r.x + r.w * 0.46;
  const w = r.x + r.w - x - 14;
  let y = tall ? cy + R + 14 : r.y + Math.max(14, r.h / 2 - 90);
  const bottom = r.y + r.h - 8;
  y += paragraph(v, T(v, `Zeiger: ${sizeText(v, m)}`, `Pointer: ${sizeText(v, m)}`), x, y, w, { size: tall ? 18 : 24, weight: 750, maxH: bottom - y }) + 6;
  y += paragraph(v, s.hidden ? T(v, 'Am nächsten: ?', 'Closest: ?') : T(v, `Am nächsten: ${item.name.de}, ${item.size.de}`, `Closest: ${item.name.en}, ${item.size.en}`), x, y, w, { size: 15, weight: 600, maxH: Math.max(14, bottom - y) }) + 8;
  if (bottom - y > 14) paragraph(v, s.hidden ? '?' : inst ? T(v, ...INSTRUMENT_TEXT[inst]) : '', x, y, w, { size: 14, maxH: bottom - y });
}

export function drawSizes(v: BioView, r: Rect, s: SizeState): ScaleGeom {
  const pad = 10;
  const m = sizeAt(s.step);
  if (r.w >= 620) {
    const axisH = Math.max(250, Math.min(320, r.h * 0.56));
    picture(v, { x: pad, y: pad, w: r.w - 2 * pad, h: r.h - axisH - 2 * pad }, s);
    const x0 = 40;
    const x1 = r.w - 40;
    const top = r.h - axisH;
    const axis = r.h - 92;
    const X = (step: number) => x0 + ((x1 - x0) * step) / SCALE_STEPS;
    // Bereiche der Werkzeuge: Balken mit Namen darin
    for (const b of BANDS) {
      const from = X(stepOf(RESOLUTION_M[b.id]));
      const col = v.th.series[b.si]!;
      const row = b.id === 'em' ? 0 : b.id === 'lm' ? 1 : 2;
      const y = axis + 32 + row * 18;
      v.g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.16);
      roundRect(v.g, from, y, x1 - from, 15, 7.5);
      v.g.fill();
      v.g.fillStyle = col;
      roundRect(v.g, from, y, 5, 15, 2.5);
      v.g.fill();
      label(v, T(v, b.de, b.en), from + 10, y + 8, { size: 11.5, color: v.th.text, weight: 700 });
    }
    // Einträge in Reihen über der Achse, ohne Überlappung
    const rows: number[] = [];
    const rowH = 20;
    const maxRows = Math.floor((axis - top - 34) / rowH);
    for (const item of SIZES) {
      const x = X(stepOf(item.m));
      const text = s.hidden ? '?' : loc(v, item.name).replace(/ \(.*\)/, '');
      const w = measure(v, text, 12, 600) + 10;
      const left = Math.max(4, Math.min(r.w - 4 - w, x - w / 2));
      let row = 0;
      while (row < maxRows - 1 && (rows[row] ?? -1e9) > left) row++;
      rows[row] = left + w + 4;
      const y = axis - 26 - row * rowH;
      v.g.strokeStyle = withAlpha(v.th.text, 0.22);
      v.g.lineWidth = 1;
      v.g.beginPath();
      v.g.moveTo(x, y + 8);
      v.g.lineTo(x, axis);
      v.g.stroke();
      const active = nearestSize(m).id === item.id;
      roundRect(v.g, left, y - 9, w, 18, 9);
      v.g.fillStyle = active ? mixColor(v.th.bg, v.th.series[3]!, 0.3) : v.th.bg;
      v.g.fill();
      v.g.strokeStyle = active ? v.th.series[3]! : withAlpha(v.th.text, 0.22);
      v.g.stroke();
      label(v, text, left + w / 2, y + 0.5, { size: 12, align: 'center', weight: active ? 700 : 500 });
      v.hit(`sz:${item.id}`, { x: left, y: y - 10, w, h: 20 }, `${loc(v, item.name)}, ${loc(v, item.size)}`);
    }
    v.g.strokeStyle = v.th.axis;
    v.g.lineWidth = 2;
    v.g.beginPath();
    v.g.moveTo(x0, axis);
    v.g.lineTo(x1, axis);
    for (const [step] of TICKS) {
      v.g.moveTo(X(step), axis - 5);
      v.g.lineTo(X(step), axis + 6);
    }
    v.g.stroke();
    for (const [step, de, en] of TICKS) label(v, T(v, de, en), X(step), axis + 18, { size: 12.5, align: 'center' });
    const px = X(s.step);
    pointer(v, px, axis, false);
    return { vertical: false, from: x0, to: x1, at: axis, area: { x: 0, y: axis - 22, w: r.w, h: 90 } };
  }
  // flaches Fenster: Bild links, Leiter rechts; sonst untereinander
  const flat = r.w > r.h;
  const ph = flat ? r.h - 2 * pad : Math.min(300, r.h * 0.36);
  const pw = flat ? r.w * 0.4 : r.w - 2 * pad;
  picture(v, { x: pad, y: pad, w: pw, h: ph }, s);
  const left = flat ? pw + pad : 0;
  const y0 = flat ? 36 : ph + pad + 52;
  const y1 = r.h - 18;
  const axis = left + 62;
  const Y = (step: number) => y1 - ((y1 - y0) * step) / SCALE_STEPS;
  BANDS.forEach((b, i) => {
    const x = r.w - 92 + i * 34;
    const from = Y(stepOf(RESOLUTION_M[b.id]));
    const col = v.th.series[b.si]!;
    v.g.fillStyle = withAlpha(col, 0.75);
    roundRect(v.g, x, y0, 8, Math.max(8, from - y0), 4);
    v.g.fill();
    label(v, T(v, b.id === 'em' ? 'EM' : b.id === 'lm' ? 'LM' : 'Auge', b.id === 'em' ? 'EM' : b.id === 'lm' ? 'LM' : 'eye'), x + 4, y0 - 12, { size: 11.5, align: 'center', weight: 700, color: col });
  });
  // Beschriftungen auseinanderschieben
  const items = SIZES.map((item) => ({ item, y: Y(stepOf(item.m)), ly: Y(stepOf(item.m)) })).sort((a, b) => a.ly - b.ly);
  const gap = Math.min(21, (y1 - y0) / items.length);
  for (let i = 1; i < items.length; i++) items[i]!.ly = Math.max(items[i]!.ly, items[i - 1]!.ly + gap);
  for (let i = items.length - 1; i >= 0; i--) items[i]!.ly = Math.min(items[i]!.ly, i === items.length - 1 ? y1 : items[i + 1]!.ly - gap);
  for (const { item, y, ly } of items) {
    const active = nearestSize(m).id === item.id;
    v.g.strokeStyle = withAlpha(v.th.text, 0.25);
    v.g.lineWidth = 1;
    v.g.beginPath();
    v.g.moveTo(axis, y);
    v.g.lineTo(axis + 18, ly);
    v.g.lineTo(axis + 24, ly);
    v.g.stroke();
    const text = s.hidden ? '?' : loc(v, item.name).replace(/ \(.*\)/, '');
    label(v, text, axis + 28, ly, { size: 12.5, weight: active ? 750 : 500, color: active ? v.th.series[3] : v.th.text });
    v.hit(`sz:${item.id}`, { x: axis + 20, y: ly - gap / 2, w: r.w - axis - 120, h: gap }, `${loc(v, item.name)}, ${loc(v, item.size)}`);
  }
  v.g.strokeStyle = v.th.axis;
  v.g.lineWidth = 2;
  v.g.beginPath();
  v.g.moveTo(axis, y0);
  v.g.lineTo(axis, y1);
  for (const [step] of TICKS) {
    v.g.moveTo(axis - 6, Y(step));
    v.g.lineTo(axis + 5, Y(step));
  }
  v.g.stroke();
  for (const [step, de, en] of TICKS) label(v, T(v, de, en), axis - 10, Y(step), { size: 11.5, align: 'right' });
  pointer(v, axis, Y(s.step), true);
  return { vertical: true, from: y1, to: y0, at: axis, area: { x: left, y: y0 - 12, w: axis - left + 24, h: y1 - y0 + 24 } };
}

function pointer(v: BioView, x: number, y: number, vertical: boolean): void {
  const g = v.g;
  g.save();
  softShadow(g, v.th.dark, 8, 2);
  g.fillStyle = v.th.series[3]!;
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y, 10, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.stroke();
  g.fillStyle = v.th.bg;
  g.fillRect(x - (vertical ? 4 : 1), y - (vertical ? 1 : 4), vertical ? 8 : 2, vertical ? 2 : 8);
}
