/** Ansicht „Im Zeitverlauf“: Lactose zugeben und wegnehmen, mRNA und Enzyme. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, chart, curve, frame, label, legend, lineIcon, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { removal, T_MAX, timeCourse } from './model';
import { drawScene, sceneWithLegend } from './operon';
import { lacScene, type Motion } from './scene-lac';

export interface ZeitState {
  zu: number;
  weg: number;
  /** angezeigter Zeitpunkt in min */
  t: number;
}

export function drawTime(v: PanelView, r: Rect, s: ZeitState, m: Motion, pick: (t: number) => void): void {
  const g = v.g;
  const { pad, gap, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const sh = Math.round(H * (narrow ? 0.34 : 0.4));
  const scene: Rect = { x: pad, y: pad, w: full, h: sh };
  const now = timeCourse(s.t, s.zu, s.weg);
  card(v, scene);
  const st = lacScene(now.lactose, false, m);
  // Die Menge der Moleküle folgt der Lactose, die Kurven zeigen die Verzögerung
  // schmal: eigene Zeile für die Zeitangabe über der Zelle
  if (narrow) drawScene(v, { x: scene.x + 8, y: scene.y + 26, w: scene.w - 16, h: scene.h - 32 }, st);
  else sceneWithLegend(v, scene, st);
  label(v, `${v.tr('zeitNoGlu')} · t = ${v.fmt.num(Math.round(s.t), 0)} min`, scene.x + scene.w - 14, scene.y + (narrow ? 16 : 18), { size: 12.5, weight: 700, align: 'right', halo: true });

  const box: Rect = { x: pad, y: scene.y + sh + gap, w: full, h: H - sh - gap };
  const col = v.th.series[4]!;
  const textH = narrow ? 56 : 36;
  const a = chart(v, box, {
    title: v.tr('cZeit'),
    accent: col,
    x1: T_MAX,
    y1: 100,
    xTicks: narrow ? [0, 100, 200, 300] : [0, 50, 100, 150, 200, 250, 300],
    yTicks: [0, 25, 50, 75, 100],
    xLabel: v.tr('cZeitX'),
    yLabel: v.tr('cZeitY'),
    extraTop: narrow ? 40 : 20,
    extraBottom: textH,
  });
  const w = removal(s.zu, s.weg);
  const c = v.th.series[3]!;
  g.fillStyle = withAlpha(c, v.th.dark ? 0.17 : 0.13);
  g.fillRect(a.X(s.zu), a.top, a.X(Math.min(w, T_MAX)) - a.X(s.zu), a.bottom - a.top);
  if (a.X(Math.min(w, T_MAX)) - a.X(s.zu) > 76) label(v, v.tr('lactoseIn'), (a.X(s.zu) + a.X(Math.min(w, T_MAX))) / 2, a.bottom - 11, { size: 12, weight: 700, align: 'center', halo: true });
  legend(
    v,
    [
      { text: v.tr('lg_mrna'), icon: lineIcon(v, col) },
      { text: v.tr('lg_enz'), icon: lineIcon(v, v.th.series[0]!) },
    ],
    narrow ? box.x + 14 : a.right - 210,
    box.y + (narrow ? 34 : 8),
    narrow ? box.w - 20 : 220,
  );
  const ty = box.y + box.h - textH - 2;
  if (v.hide) {
    veil(v, { x: a.left + 4, y: a.top + 4, w: a.right - a.left - 8, h: a.bottom - a.top - 8 }, v.tr('qSpot'));
    paragraph(v, v.tr('zeitHidden'), box.x + 14, ty, box.w - 28, { size: 13.5, maxH: textH });
  } else {
    curve(v, a, T_MAX, (x) => timeCourse(x, s.zu, s.weg).m, col);
    curve(v, a, T_MAX, (x) => timeCourse(x, s.zu, s.weg).e, v.th.series[0]!);
    const px = a.X(s.t);
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.4;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(px, a.top);
    g.lineTo(px, a.bottom);
    g.stroke();
    g.setLineDash([]);
    for (const [val, color] of [
      [now.m, col],
      [now.e, v.th.series[0]!],
    ] as const) {
      g.beginPath();
      g.arc(px, a.Y(val), 5.5, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
      g.strokeStyle = v.th.bg;
      g.lineWidth = 2;
      g.stroke();
    }
    const text = v.tr('zeitNow', { t: v.fmt.num(Math.round(s.t), 0), m: v.fmt.num(now.m, now.m < 10 ? 1 : 0), e: v.fmt.num(now.e, now.e < 10 ? 1 : 0) });
    const used = paragraph(v, text, box.x + 14, ty, box.w - 28, { size: 13.5, weight: 700, maxH: textH });
    if (textH - used > 17 || !narrow) paragraph(v, v.tr('zeitNote'), box.x + 14, ty + used + 1, box.w - 28, { size: 12, color: v.th.muted, maxH: textH - used });
  }
  const area: Rect = { x: a.left, y: a.top, w: a.right - a.left, h: a.bottom - a.top };
  v.grab('zeit', area, (x) => pick(Math.round(Math.max(0, Math.min(T_MAX, a.invX(x))))));
}
