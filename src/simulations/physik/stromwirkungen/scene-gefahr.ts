/** Ansicht „Gefahr für den Menschen“: Stromweg durch den Körper, Skala, Diagramm und Tabelle. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, coldColor, foot, hotColor, layout, legend, nf, segment, table, tag, text, warnColor, okColor, type Chart, type Params, type View } from './common';
import { bodyCurrent, bodyResistance, danger, RCD_LIMIT, type Danger } from './model';
import { flow, ground, person, wire, type Pt } from './parts';

export const SOURCES: Record<string, number> = { bat: 1.5, block: 9, auto: 12, trafo: 24, netz: 230, stark: 400 };
export const SOURCE_IDS = ['bat', 'block', 'auto', 'trafo', 'netz', 'stark'] as const;

export function dangerColors(v: View): Record<Danger, string> {
  return { none: okColor(v), tingle: coldColor(v), cramp: warnColor(v), deadly: hotColor(v) };
}

export function dangerState(p: Params): { U: number; mA: number; effect: Danger; tripped: boolean } {
  const U = SOURCES[p.quelle] ?? 230;
  const mA = bodyCurrent(U, p.nass);
  return { U, mA, effect: danger(mA), tripped: p.fi && mA >= RCD_LIMIT };
}

/** Logarithmische Skala 0,1 … 1000 mA mit den vier Bereichen. */
function scale(v: View, r: Rect, mA: number): void {
  const g = v.g;
  const colors = dangerColors(v);
  const x0 = r.x + 14;
  const x1 = r.x + r.w - 22;
  const y = r.y + 46;
  const X = (a: number) => x0 + ((Math.log10(Math.min(1000, Math.max(0.1, a))) + 1) / 4) * (x1 - x0);
  const zones: [number, number, Danger][] = [
    [0.1, 1, 'none'],
    [1, 10, 'tingle'],
    [10, 50, 'cramp'],
    [50, 1000, 'deadly'],
  ];
  g.save();
  for (const [a, b, z] of zones) {
    g.fillStyle = withAlpha(colors[z], z === 'deadly' ? 0.55 : 0.32);
    g.fillRect(X(a), y - 12, X(b) - X(a), 24);
  }
  g.strokeStyle = v.th.text;
  g.lineWidth = 1;
  g.strokeRect(x0, y - 12, x1 - x0, 24);
  g.restore();
  for (const a of [0.1, 1, 10, 100, 1000]) {
    segment(v, X(a), y + 12, X(a), y + 17, v.th.text, 1);
    text(v, nf(v, a, a < 1 ? 1 : 0), X(a), y + 30, { size: 12, color: v.th.muted, align: 'center' });
  }
  text(v, v.tr('scale'), (x0 + x1) / 2, y + 46, { size: 12, color: v.th.muted, align: 'center', weight: 600 });
  if (!v.veiled) {
    const m = X(mA);
    g.save();
    g.fillStyle = v.th.text;
    g.beginPath();
    g.moveTo(m, y - 12);
    g.lineTo(m - 6, y - 23);
    g.lineTo(m + 6, y - 23);
    g.closePath();
    g.fill();
    g.restore();
    tag(v, `${nf(v, mA, mA < 10 ? 1 : 0)}\u00a0mA`, m, r.y + 10, v.th.text, r);
  }
}

function scene(v: View, r: Rect, p: Params): void {
  const s = dangerState(p);
  const colors = dangerColors(v);
  const wide = r.w > 520;
  const fig: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.5, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h - 96 };
  const sc: Rect = wide ? { x: r.x + r.w * 0.52, y: r.y + r.h * 0.12, w: r.w * 0.48, h: 100 } : { x: r.x, y: r.y + r.h - 92, w: r.w, h: 92 };
  const gy = fig.y + fig.h - 14;
  ground(v, fig.x + 4, fig.x + fig.w - 4, gy);
  text(v, v.tr('ground'), fig.x + fig.w - 6, gy - 5, { size: 12, color: v.th.muted, align: 'right' });
  const H = Math.min(gy - fig.y - 6, fig.w * 0.9, 250);
  const handX = fig.x + fig.w * 0.55 - H * 0.3;
  const who = person(v, 'grip', handX, gy, H, v.tr('bodyR', { R: nf(v, bodyResistance(p.nass)) }));
  const hand: Pt = who.hand;
  wire(
    v,
    [
      [fig.x + 4, hand[1]],
      [hand[0] + 3, hand[1]],
    ],
    hotColor(v),
    5,
  );
  tag(v, `${nf(v, s.U, s.U < 10 ? 1 : 0)}\u00a0V`, fig.x + 8, hand[1] - 16, hotColor(v), r, 'left');
  if (!s.tripped && s.effect !== 'none' && !v.veiled) {
    const path: Pt[] = [hand, who.shoulder, who.hip, who.foot];
    wire(v, path, withAlpha(colors[s.effect], 0.85), 2.5, [6, 5]);
    flow(v, path, 40, colors[s.effect], 30, 3.5);
  }
  if (s.tripped && !v.veiled) tag(v, `FI: ${v.tr('off')}`, fig.x + 8, fig.y + 14, okColor(v), r, 'left');
  if (p.nass) tag(v, v.tr('wet'), fig.x + fig.w - 6, fig.y + 14, coldColor(v), r, 'right');
  scale(v, sc, s.mA);
  if (wide) {
    const label = v.veiled ? v.tr('guess') : v.tr(s.effect);
    banner(v, sc.x, sc.y + sc.h + 14, sc.w, label, v.veiled ? v.th.muted : colors[s.effect]);
  }
}

export function drawGefahr(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.34 : 0.45, t: 175 });
  scene(v, lay.a, p);
  const s = dangerState(p);
  const lh = legend(v, lay.b.x + 4, lay.b.y, lay.b.w - 8, [
    { label: v.tr('dry'), color: warnColor(v) },
    { label: v.tr('wet'), color: coldColor(v) },
    { label: v.tr('lim50'), color: hotColor(v), dash: true },
    { label: v.tr('lim10'), color: okColor(v), dash: true },
  ]);
  chart({ x: lay.b.x, y: lay.b.y + lh, w: lay.b.w, h: lay.b.h - lh }, { x: [0, 250], y: [0, 250], xLabel: 'U (V)', yLabel: 'I (mA)' }, (plot) => {
    plot.hline(50, { color: hotColor(v), width: 1.2, dash: [5, 4] });
    plot.hline(10, { color: okColor(v), width: 1.2, dash: [2, 3] });
    // Die Geraden würden in Aufgaben die gesuchte Stromstärke verraten
    if (v.veiled) return;
    plot.segment([0, 0], [250, 250 / 3], { color: warnColor(v), width: p.nass ? 1.8 : 3.5 });
    plot.segment([0, 0], [250, 250], { color: coldColor(v), width: p.nass ? 3.5 : 1.8 });
    if (s.U <= 250) plot.point(s.U, s.mA, { color: v.th.text, radius: 5 });
  });
  table(v, lay.t, {
    head: [v.tr('col_source'), v.tr('dry'), v.tr('wet')],
    rows: SOURCE_IDS.map((id) => {
      const U = SOURCES[id]!;
      const f = (wet: boolean) => {
        const mA = bodyCurrent(U, wet);
        return `${v.veiled ? '?' : nf(v, mA, mA < 10 ? 1 : 0)}\u00a0mA`;
      };
      return { cells: [v.tr(`src_${id}`), f(false), f(true)], active: id === p.quelle, color: dangerColors(v)[s.effect] };
    }),
  });
  const msg = v.veiled ? v.tr('msg_dangerTask') : s.tripped ? v.tr('msg_dangerFi') : `${v.tr('msg_danger', { mA: nf(v, s.mA, s.mA < 10 ? 1 : 0), e: v.tr(s.effect) })}${s.U <= 24 ? ` ${v.tr('msg_lowU')}` : ''}`;
  foot(v, lay.foot, msg, s.U >= 230 ? ['socket', 'earthplug', 'rcd'] : s.U === 12 ? ['carbattery', 'battery'] : ['battery', 'supply', 'mast'], v.veiled ? coldColor(v) : dangerColors(v)[s.effect]);
}
