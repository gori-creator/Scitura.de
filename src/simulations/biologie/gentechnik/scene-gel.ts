/** Ansicht „Gel laufen lassen“: Gelkammer mit Puffer, Elektroden, Netzgerät und Leuchttisch. */
import { mixColor, roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { chip, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { panel } from './common';
import { drawSupply, material } from './devices';
import { drawGel, gelGeometry, type Band, type Lane } from './gel-draw';
import { DYES, ENZYMES, fragmentsOf, GEL_MM, MARKER, offGel, PCR_BP, runDistance, RUN_MINUTES, AGAROSE_PERCENT, DNA_LENGTH, type Agarose, type EnzymeId } from './model';

export interface GelState {
  volt: number;
  /** Zeit 0 … 100 */
  z: number;
  agarose: Agarose;
  light: boolean;
  enzyme: EnzymeId;
  running: boolean;
}

/** Spur mit dem Größenmarker; `mm` gibt die Strecke je Länge */
export function markerLane(v: PanelView, mm: (bp: number) => number): Lane {
  return {
    name: 'M',
    bands: MARKER.map((bp) => ({ mm: mm(bp), amount: bp === 1000 || bp === 3000 ? 0.75 : 0.4, text: v.fmt.num(bp, 0) })),
  };
}

function lanesOf(v: PanelView, s: GelState): Lane[] {
  const mm = (bp: number) => runDistance(bp, s.agarose, s.volt, s.z);
  const dyes = DYES.map((d, i) => ({ mm: mm(d.bp), color: i === 0 ? v.th.series[4]! : v.th.series[5]! }));
  const sample = (name: string, bands: Band[]): Lane => ({ name, bands, dyes });
  return [
    { ...markerLane(v, mm), dyes },
    sample('1', [{ mm: mm(PCR_BP), amount: 0.95 }]),
    sample('2', [{ mm: mm(DNA_LENGTH), amount: 0.95 }]),
    sample('3', fragmentsOf(s.enzyme).map((bp) => ({ mm: mm(bp), amount: 0.2 + (0.8 * bp) / DNA_LENGTH }))),
  ];
}

/** Wanne mit Puffer, Elektroden und Gel; gibt die Anschlusspunkte zurück. */
function chamber(v: PanelView, r: Rect, s: GelState, lanes: Lane[]): { minus: { x: number; y: number }; plus: { x: number; y: number } } {
  const g = v.g;
  const m = material(v);
  const c = v.th.series[0]!;
  // Wanne
  g.save();
  softShadow(g, v.th.dark, 18, 8);
  roundRect(g, r.x, r.y, r.w, r.h, 18);
  g.fillStyle = mixColor(m.bodyShade, m.body, 0.5);
  g.fill();
  g.restore();
  const rim = 8;
  roundRect(g, r.x + rim, r.y + rim, r.w - 2 * rim, r.h - 2 * rim, 12);
  const gr = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  gr.addColorStop(0, withAlpha(c, v.th.dark ? 0.3 : 0.2));
  gr.addColorStop(1, withAlpha(c, v.th.dark ? 0.16 : 0.09));
  g.fillStyle = v.th.dark ? '#0f1826' : '#f4f9ff';
  g.fill();
  g.fillStyle = gr;
  g.fill();
  // Gel
  const inner: Rect = { x: r.x + rim + 4, y: r.y + 34, w: r.w - 2 * rim - 8, h: r.h - 34 - 34 };
  drawGel(v, inner, lanes, { light: false, ghost: true }, gelGeometry(inner, 4, { left: 50, right: 14 }));
  // Elektroden: dünne Platindrähte
  const ey = [r.y + 20, r.y + r.h - 18] as const;
  for (const y of ey) {
    g.strokeStyle = m.metalShade;
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(r.x + rim + 10, y);
    g.lineTo(r.x + r.w - rim - 10, y);
    g.stroke();
    g.strokeStyle = m.metal;
    g.lineWidth = 1.2;
    g.stroke();
  }
  // Gasblasen, wenn Spannung anliegt (am Minuspol doppelt so viele)
  if (s.running) {
    const span = r.w - 2 * rim - 30;
    for (const [y, count] of [
      [ey[0], 18],
      [ey[1], 9],
    ] as const)
      for (let i = 0; i < count; i++) {
        const f = (v.time * (0.5 + (i % 3) * 0.2) + i * 0.37) % 1;
        g.beginPath();
        g.arc(r.x + rim + 15 + ((i * 0.618) % 1) * span, y - f * 11, 1.4 + 1.6 * f, 0, Math.PI * 2);
        g.strokeStyle = withAlpha(v.th.dark ? '#dbeafe' : '#4b6f9e', 1 - f);
        g.lineWidth = 1;
        g.stroke();
      }
  }
  // Pole
  const pole = (sign: string, y: number, fill: string) => {
    g.beginPath();
    g.arc(r.x + 20, y, 11, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    label(v, sign, r.x + 20, y + 0.5, { size: 16, weight: 800, align: 'center', color: '#ffffff' });
  };
  pole('−', ey[0], v.th.dark ? '#3c4658' : '#2b3342');
  pole('+', ey[1], v.th.dark ? '#c0453c' : '#c8362c');
  return { minus: { x: r.x + r.w - rim - 10, y: ey[0] }, plus: { x: r.x + r.w - rim - 10, y: ey[1] } };
}

/** Kabel entlang der Punkte, an den Ecken abgerundet */
function cable(v: PanelView, pts: readonly (readonly [number, number])[], color: string): void {
  const g = v.g;
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [w, c] of [
    [6, mixColor(color, '#000000', 0.4)],
    [4, color],
    [1.2, withAlpha('#ffffff', 0.4)],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i < pts.length - 1; i++) g.arcTo(pts[i]![0], pts[i]![1], pts[i + 1]![0], pts[i + 1]![1], 9);
    g.lineTo(pts[pts.length - 1]![0], pts[pts.length - 1]![1]);
    g.stroke();
  }
  g.restore();
}

export function drawGelView(v: PanelView, r: Rect, s: GelState): void {
  const { pad, gap, narrow } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const lanes = lanesOf(v, s);
  const main: Rect = narrow ? { x: pad, y: pad, w: W, h: Math.round(H * 0.72) } : { x: pad, y: pad, w: Math.round(W * 0.62), h: H };
  const side: Rect = narrow ? { x: pad, y: main.y + main.h + gap, w: W, h: H - main.h - gap } : { x: main.x + main.w + gap, y: pad, w: W - main.w - gap, h: H };
  const a = panel(v, main, v.tr(s.light ? 'gTable' : 'gChamber'), v.th.series[0]!);
  const button: Rect = { x: a.x + (a.w - Math.min(a.w, 250)) / 2, y: a.y + a.h - 30, w: Math.min(a.w, 250), h: 30 };
  const area: Rect = { x: a.x, y: a.y, w: a.w, h: a.h - 38 };
  let ends: { minus: { x: number; y: number }; plus: { x: number; y: number } } | null = null;
  if (s.light) {
    const box: Rect = { x: area.x, y: area.y + 4, w: area.w, h: area.h - 6 };
    drawGel(v, box, lanes.map((l) => ({ ...l, dyes: [] })), { light: true, ruler: false }, gelGeometry(box, 4, { left: 52, right: 14 }));
  } else {
    const sh = narrow ? 92 : 0;
    const tank: Rect = { x: area.x, y: area.y + sh, w: area.w - (narrow ? 14 : 20), h: area.h - sh };
    ends = chamber(v, tank, s, lanes);
    if (narrow) {
      const sup = drawSupply(v, { x: area.x + area.w * 0.2, y: area.y, w: area.w * 0.5, h: sh - 14 }, s.volt);
      const low = area.y + sh - 10;
      const right = area.x + area.w - 3;
      cable(v, [[sup.minus.x, sup.minus.y], [sup.minus.x, low], [ends.minus.x - 14, low], [ends.minus.x - 14, ends.minus.y], [ends.minus.x, ends.minus.y]], '#232a38');
      cable(v, [[sup.plus.x, sup.plus.y], [sup.plus.x, low + 6], [right, low + 6], [right, ends.plus.y], [ends.plus.x, ends.plus.y]], '#c8362c');
    }
  }
  chip(v, button, v.tr(s.light ? 'gBack' : 'gToTable'), false, v.th.series[0]!);
  v.hit('licht', button, v.tr(s.light ? 'gBack' : 'gToTable'));

  const b = panel(v, side, v.tr('gSamples'), v.th.series[2]!);
  let y = b.y;
  const info = v.tr('gInfo', { t: v.fmt.num((s.z / 100) * RUN_MINUTES, 0), u: v.fmt.num(s.volt, 0), a: v.fmt.num(AGAROSE_PERCENT[s.agarose], 1) });
  label(v, info, b.x, y + 8, { size: fit(v, info, 13.5, b.w, 700), weight: 700 });
  y += 22;
  const rows = [
    v.tr('g1', { n: v.fmt.num(PCR_BP, 0) }),
    v.tr('g2', { n: v.fmt.num(DNA_LENGTH, 0) }),
    v.tr('g3', { e: ENZYMES[s.enzyme].name }),
  ];
  const rowH = narrow ? 17 : 22;
  const supplyH = narrow ? 0 : Math.min(150, b.h * 0.34);
  const textEnd = b.y + b.h - (narrow ? 0 : supplyH + 36);
  rows.forEach((t, i) => label(v, t, b.x, y + rowH * (i + 0.5), { size: fit(v, t, 12.5, b.w) }));
  y += rowH * 3 + 8;
  const gone = MARKER.some((bp) => offGel(bp, s.agarose, s.volt, s.z)) || fragmentsOf(s.enzyme).some((bp) => offGel(bp, s.agarose, s.volt, s.z));
  const note = gone ? v.tr('gGone', { n: GEL_MM }) : v.tr(s.light ? 'gNoteLight' : s.z === 0 ? 'gNoteStart' : 'gNoteRun');
  if (textEnd - y > 16) paragraph(v, note, b.x, y, b.w, { size: 13, maxH: textEnd - y, color: gone ? v.th.series[1]! : v.th.text });
  if (narrow) return;
  // Netzgerät unten, die Kabel laufen zwischen den Karten und unter dem Gerät
  const bottom = b.y + b.h;
  const sup = drawSupply(v, { x: b.x + 14, y: bottom - supplyH - 24, w: b.w - 18, h: supplyH }, s.volt);
  if (!ends) return;
  const gx = main.x + main.w - 8;
  cable(v, [[ends.minus.x, ends.minus.y], [gx, ends.minus.y], [gx, bottom - 16], [sup.minus.x, bottom - 16], [sup.minus.x, sup.minus.y]], '#232a38');
  cable(v, [[ends.plus.x, ends.plus.y], [gx + 8, ends.plus.y], [gx + 8, bottom - 6], [sup.plus.x, bottom - 6], [sup.plus.x, sup.plus.y]], '#c8362c');
}
