/** Ansicht „Blinder Fleck“: Versuch mit Kreuz und Punkt, dazu Erklärbild. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { at, drawEye, fitEye, palette } from './eye';
import { markAngle, vanishes } from './model';

export interface FleckState {
  /** Abstand der Zeichen in cm (5 … 14) */
  marks: number;
  /** Abstand zum Auge im Erklärbild in cm */
  eye: number;
}

const NODE = -6;
const RETINA = 9.9;

function cross(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.strokeStyle = color;
  g.lineWidth = Math.max(2.5, r * 0.32);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - r, y);
  g.lineTo(x + r, y);
  g.moveTo(x, y - r);
  g.lineTo(x, y + r);
  g.stroke();
}
function spot(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * Math.PI);
  g.fill();
}

/** Zeichen mit Abstand passend zu `marks` cm auf weißem Blatt */
export function drawMarks(v: PanelView, r: Rect, marks: number, dot = true): void {
  const g = v.g;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = v.th.dark ? '#e6e8ec' : '#ffffff';
  g.fill();
  g.strokeStyle = withAlpha(v.th.muted, 0.6);
  g.lineWidth = 1;
  g.stroke();
  // 14 cm füllen die Breite; höchstens die CSS-Zentimeter des Bildschirms
  const unit = Math.min(37.8, (r.w - 50) / 14);
  const gap = marks * unit;
  const cy = r.y + r.h / 2;
  const x0 = r.x + (r.w - gap) / 2;
  const size = Math.min(14, r.h * 0.2);
  cross(g, x0, cy, size, '#141820');
  if (dot) spot(g, x0 + gap, cy, size * 0.8, '#141820');
}

function testCard(v: PanelView, r: Rect, s: FleckState, narrow: boolean): void {
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, v.tr('testTitle'), v.th.series[0]!);
    const w = r.w - 28;
    for (const k of ['test1', 'test2', 'test3']) y += paragraph(v, v.tr(k), r.x + 14, y, w, { size: narrow ? 13 : 13.5, maxH: 60 }) + 1;
    y += 6;
    const noteH = narrow ? 52 : 44;
    const h = Math.max(56, Math.min(130, r.y + r.h - y - noteH - 6));
    drawMarks(v, { x: r.x + 10, y, w: r.w - 20, h }, s.marks);
    y += h + 6;
    paragraph(v, v.tr('testScale'), r.x + 14, y, w, { size: 12, color: v.th.muted, maxH: r.y + r.h - y - 4 });
  });
}

function explain(v: PanelView, r: Rect, s: FleckState, narrow: boolean): void {
  const g = v.g;
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('explainTitle'), v.th.series[2]!);
    const textH = 40;
    const inner: Rect = { x: r.x + 6, y, w: r.w - 12, h: r.y + r.h - y - textH };
    const p = fitEye(inner, 18, 4.5, 27);
    drawEye(v, p, {});
    const c = palette(v);
    const phi = (markAngle(s.marks, s.eye) * Math.PI) / 180;
    const mx = -27;
    const my = -(NODE - mx) * Math.tan(phi);
    const crossAt = at(p, mx, 0);
    const dotAt = at(p, mx, my);
    // Strahlen: Kreuz auf den gelben Fleck, Punkt durch den Knotenpunkt auf die Netzhaut
    const k = Math.tan(phi);
    // Schnitt der Geraden y = k (x − NODE) mit dem Netzhautkreis
    const xr = (NODE * k * k + Math.sqrt(RETINA ** 2 * (1 + k * k) - (NODE * k) ** 2)) / (1 + k * k);
    const yr = k * (xr - NODE);
    const gone = vanishes(s.marks, s.eye);
    const line = (pts: [number, number][], color: string) => {
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      pts.forEach((q, i) => {
        const a = at(p, ...q);
        if (i) g.lineTo(a.x, a.y);
        else g.moveTo(a.x, a.y);
      });
      g.stroke();
    };
    line(
      [
        [mx, 0],
        [RETINA, 0],
      ],
      c.ray,
    );
    if (!v.hide)
      line(
        [
          [mx, my],
          [NODE, 0],
          [xr, yr],
        ],
        v.th.series[1]!,
      );
    cross(g, crossAt.x, crossAt.y, Math.max(6, p.s * 0.9), v.th.text);
    spot(g, dotAt.x, dotAt.y, Math.max(5, p.s * 0.75), v.th.text);
    label(v, v.tr('crossWord'), crossAt.x, crossAt.y + Math.max(6, p.s * 0.9) + 11, { size: 11.5, align: 'center', color: v.th.muted, halo: true });
    label(v, v.tr('dotWord'), dotAt.x, dotAt.y - Math.max(5, p.s * 0.75) - 9, { size: 11.5, align: 'center', color: v.th.muted, halo: true });
    if (!v.hide) {
      const hit = at(p, xr, yr);
      g.strokeStyle = gone ? v.th.series[1]! : v.th.series[2]!;
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(hit.x, hit.y, 7, 0, 2 * Math.PI);
      g.stroke();
    }
    const temple = at(p, -2, -13.6);
    const nose = at(p, -2, 13.6);
    label(v, v.tr('temple'), temple.x, temple.y, { size: 11, align: 'center', color: v.th.muted });
    label(v, v.tr('nose'), nose.x, nose.y, { size: 11, align: 'center', color: v.th.muted });
    const t = v.hide ? v.tr('fleckHidden') : `${v.tr('eyeDist', { d: `${v.fmt.num(s.eye, 0)} cm` })} · ${v.tr(gone ? 'fleckBlind' : 'fleckRetina')}`;
    paragraph(v, t, r.x + 14, r.y + r.h - textH + 2, r.w - 28, { size: narrow ? 12.5 : 13, weight: 700, color: gone && !v.hide ? v.th.series[1] : v.th.text, maxH: textH - 4 });
  });
}

function seeCard(v: PanelView, r: Rect, s: FleckState): void {
  card(v, r, v.th.series[1]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('seeTitle'), v.th.series[1]!);
    const gone = vanishes(s.marks, s.eye) && !v.hide;
    const textH = 40;
    const h = Math.max(36, Math.min(100, r.y + r.h - y - textH - 4));
    drawMarks(v, { x: r.x + 10, y, w: r.w - 20, h }, s.marks, !gone);
    const t = v.hide ? v.tr('fleckHidden') : v.tr(gone ? 'seeGone' : 'seeThere');
    paragraph(v, t, r.x + 14, y + h + 6, r.w - 28, { size: fit(v, t, 13, (r.w - 28) * 2), maxH: r.y + r.h - y - h - 8 });
  });
}

export function drawFleck(v: PanelView, r: Rect, s: FleckState): void {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const a = Math.round(H * 0.39);
    const c = Math.round(H * 0.2);
    testCard(v, { x: pad, y: pad, w: full, h: a }, s, true);
    explain(v, { x: pad, y: pad + a + gap, w: full, h: H - a - c - 2 * gap }, s, true);
    seeCard(v, { x: pad, y: pad + H - c, w: full, h: c }, s);
    return;
  }
  const lw = Math.round(full * 0.4);
  const a = Math.round(H * 0.67);
  testCard(v, { x: pad, y: pad, w: lw, h: a }, s, false);
  seeCard(v, { x: pad, y: pad + a + gap, w: lw, h: H - a - gap }, s);
  explain(v, { x: pad + lw + gap, y: pad, w: full - lw - gap, h: H }, s, false);
}
