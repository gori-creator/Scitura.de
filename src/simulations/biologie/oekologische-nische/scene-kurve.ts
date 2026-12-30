/** Ansicht „Toleranzkurve“: Fisch im Becken, Aktivität über der Wassertemperatur, Punkt ziehbar. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, curve, frame, handle, label, legend, lineIcon, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawCarp, drawTrout } from './art-fish';
import { badge, chipRow, photoOr, scene, tone, vGrad } from './common';
import { activity, FISH, FISH_IDS, pessimumEdges, zoneAt, type FishId } from './model';

export interface CurveState {
  fish: FishId;
  temp: number;
  both: boolean;
  move: (temp: number) => void;
  /** zurückgelegte Schwimmstrecke (für die Lage im Becken) und Flossenschlag */
  swim: number;
  beat: number;
}

const DRAW = { forelle: drawTrout, karpfen: drawCarp } as const;
const colorOf = (v: PanelView, f: FishId): string => v.th.series[f === 'forelle' ? 0 : 3]!;

function thermometer(v: PanelView, x: number, y: number, h: number, temp: number): void {
  const g = v.g;
  const bulb = 9;
  g.save();
  roundRect(g, x - 5, y, 10, h, 5);
  g.fillStyle = tone(v, '#f6f9fc', '#202a38');
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  g.stroke();
  const fy = y + h - 6 - (Math.max(0, Math.min(40, temp)) / 40) * (h - 16);
  const red = v.th.series[1]!;
  g.fillStyle = red;
  g.fillRect(x - 2, fy, 4, y + h - fy);
  g.beginPath();
  g.arc(x, y + h + bulb - 4, bulb, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
}

function tank(v: PanelView, r: Rect, s: CurveState): void {
  const t = FISH[s.fish];
  const act = activity(t, s.temp);
  const g = v.g;
  scene(v, r, () => {
    // kalt bläulich, warm grünlich
    const warm = Math.max(0, Math.min(1, s.temp / 36));
    g.fillStyle = vGrad(v, r.y, r.y + r.h, v.th.dark ? ['#123049', '#0d2230', '#0b1a24'] : ['#d3eefc', '#9fd0ea', '#6fb0d2']);
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = withAlpha(warm > 0.5 ? '#8fae4a' : '#5f9fe0', Math.abs(warm - 0.5) * (v.th.dark ? 0.3 : 0.34));
    g.fillRect(r.x, r.y, r.w, r.h);
    // Wasseroberfläche und Lichtbahnen
    for (let i = 0; i < 4; i++) {
      g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.035 : 0.14);
      g.beginPath();
      const x = r.x + r.w * (0.1 + i * 0.25);
      g.moveTo(x, r.y);
      g.lineTo(x + 22, r.y);
      g.lineTo(x - 18, r.y + r.h);
      g.lineTo(x - 60, r.y + r.h);
      g.fill();
    }
    const floor = r.y + r.h - 26;
    // Wasserpflanzen
    for (const [fx, high, k] of [[0.84, 0.46, 0], [0.9, 0.32, 1], [0.77, 0.26, 2], [0.16, 0.2, 3]] as const) {
      const bx = r.x + r.w * fx;
      for (let j = -1; j <= 1; j++) {
        const sway = Math.sin(v.time * 1.1 + k + j) * (v.still ? 0 : 5);
        g.strokeStyle = tone(v, j ? '#4f8a3c' : '#6ba64a', j ? '#2f5a2c' : '#41713a');
        g.lineWidth = 3.5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(bx + j * 6, floor + 6);
        g.quadraticCurveTo(bx + j * 14, floor - r.h * high * 0.5, bx + j * 10 + sway, floor - r.h * high * (1 - Math.abs(j) * 0.25));
        g.stroke();
      }
    }
    // Kies
    g.fillStyle = tone(v, '#b79a72', '#4c4236');
    g.beginPath();
    g.moveTo(r.x, r.y + r.h);
    g.lineTo(r.x, floor + 6);
    g.quadraticCurveTo(r.x + r.w * 0.35, floor - 6, r.x + r.w * 0.6, floor + 5);
    g.quadraticCurveTo(r.x + r.w * 0.82, floor + 12, r.x + r.w, floor);
    g.lineTo(r.x + r.w, r.y + r.h);
    g.fill();
    for (let i = 0; i < 70; i++) {
      const px = r.x + ((i * 61.7) % r.w);
      const py = floor + 8 + ((i * 7.3) % 16);
      g.fillStyle = tone(v, ['#a88b63', '#cbb391', '#8f7654'][i % 3]!, ['#5b4f40', '#6a5d4a', '#3d352c'][i % 3]!);
      g.beginPath();
      g.ellipse(px, py, 5 + (i % 4), 3.5 + (i % 3), 0, 0, Math.PI * 2);
      g.fill();
    }
    // Fisch: schwimmt je nach Aktivität, ruht sonst nahe am Boden
    const fw = Math.min(r.w * 0.56, (r.h - 70) * 1.9, 250);
    const fh = fw * 0.52;
    const span = Math.max(0, r.w - fw - 44);
    const phase = s.swim % 2;
    const x = r.x + 34 + span * (phase < 1 ? phase : 2 - phase);
    const rest = floor - fh * 0.62;
    const mid = r.y + r.h * 0.46 - fh / 2;
    const y = rest + (mid - rest) * Math.min(1, act * 1.6) + (v.still ? 0 : Math.sin(v.time * 1.6) * 3 * act);
    g.save();
    if (zoneAt(t, s.temp) === 'ausserhalb') {
      g.globalAlpha = 0.45;
    }
    photoOr(v, s.fish, { x, y, w: fw, h: fh }, (c) => DRAW[s.fish](c, Math.sin(s.beat)), { w: 100, h: 50, flip: phase >= 1 });
    g.restore();
    thermometer(v, r.x + 17, r.y + 40, r.h - 92, s.temp);
    badge(v, `${v.fmt.num(s.temp, 1)} °C`, r.x + 44, r.y + 22, r, { size: 15 });
    badge(v, v.tr(`sp_${s.fish}`), r.x + r.w - 60, r.y + 22, r, { size: 13, color: colorOf(v, s.fish) });
  });
}

function graph(v: PanelView, r: Rect, s: CurveState): void {
  const t = FISH[s.fish];
  const col = colorOf(v, s.fish);
  const pref = v.th.series[2]!;
  const pess = v.th.series[1]!;
  const items = [
    ...(v.hide
      ? []
      : [
          { text: v.tr('kPref'), icon: (x: number, y: number) => swatch(v, x, y, pref) },
          { text: v.tr('kPess'), icon: (x: number, y: number) => swatch(v, x, y, pess) },
        ]),
    ...(s.both ? FISH_IDS.map((f) => ({ text: v.tr(`sp_${f}`), icon: lineIcon(v, colorOf(v, f), f === s.fish ? [] : [5, 4]) })) : []),
  ];
  const lw = r.w - 28;
  const lh = items.length ? legend(v, items, 0, 0, lw, false) : 0;
  const a = chart(v, r, {
    title: v.tr('kChart'),
    short: v.tr('kChartShort'),
    accent: col,
    x1: 40,
    y1: 100,
    xTicks: [0, 5, 10, 15, 20, 25, 30, 35, 40],
    yTicks: [0, 20, 40, 60, 80, 100],
    xLabel: v.tr('kX'),
    yLabel: v.tr('kY'),
    extraTop: lh,
  });
  if (items.length) legend(v, items, r.x + 14, a.top - 24 - lh - 4, lw);
  const g = v.g;
  if (!v.hide) {
    g.save();
    g.fillStyle = withAlpha(pref, v.th.dark ? 0.2 : 0.13);
    g.fillRect(a.X(t.pref[0]), a.top, a.X(t.pref[1]) - a.X(t.pref[0]), a.bottom - a.top);
    const [lo, hi] = pessimumEdges(t);
    g.fillStyle = withAlpha(pess, v.th.dark ? 0.22 : 0.14);
    g.fillRect(a.X(t.min), a.top, a.X(lo) - a.X(t.min), a.bottom - a.top);
    g.fillRect(a.X(hi), a.top, a.X(t.max) - a.X(hi), a.bottom - a.top);
    g.restore();
  }
  if (s.both)
    for (const f of FISH_IDS) if (f !== s.fish) curve(v, a, 40, (x) => 100 * activity(FISH[f], x), colorOf(v, f), { dash: [6, 5], width: 2 });
  curve(v, a, 40, (x) => 100 * activity(t, x), col, { fill: !s.both, width: 3 });
  if (!v.hide) {
    const dot = (x: number, y: number) => {
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fillStyle = v.th.text;
      g.fill();
    };
    for (const [x, key] of [[t.min, 'kMin'], [t.max, 'kMax']] as const) {
      dot(a.X(x), a.bottom);
      const text = `${v.tr(key)} ${v.fmt.num(x, 0)} °C`;
      badge(v, text, a.X(x) + (key === 'kMin' ? 22 : 8), a.bottom - 34, { x: a.left, y: a.top, w: a.right - a.left + 14, h: a.bottom - a.top }, { size: 12 });
    }
    dot(a.X(t.opt), a.Y(100));
    const left = a.X(t.opt) > (a.left + a.right) / 2;
    badge(v, `${v.tr('kOpt')} ${v.fmt.num(t.opt, 0)} °C`, a.X(t.opt) + (left ? -64 : 64), a.Y(100) + 2, { x: a.left, y: a.top - 8, w: a.right - a.left + 14, h: a.bottom - a.top }, { size: 12 });
  }
  handle(v, a, s.temp, 100 * activity(t, s.temp), col);
  const plot: Rect = { x: a.left - 8, y: a.top - 10, w: a.right - a.left + 18, h: a.bottom - a.top + 22 };
  v.grab('temp', plot, (x) => s.move(a.invX(x)));
}

function swatch(v: PanelView, x: number, y: number, c: string): void {
  v.g.fillStyle = withAlpha(c, 0.4);
  roundRect(v.g, x - 8, y - 6, 16, 12, 3);
  v.g.fill();
}

function zoneText(v: PanelView, r: Rect, s: CurveState, inner: number): void {
  const t = FISH[s.fish];
  const zone = zoneAt(t, s.temp);
  const act = activity(t, s.temp);
  const col = v.th.series[zone === 'ausserhalb' || zone === 'pessimum' ? 1 : zone === 'toleranz' ? 3 : 2]!;
  card(v, r, v.hide ? v.th.series[4]! : col);
  if (v.hide) {
    paragraph(v, v.tr('x_hidden'), r.x + inner, r.y + 12, r.w - 2 * inner, { size: 14, maxH: r.h - 16 });
    return;
  }
  const head = `${v.tr(`z_${zone}`)} · ${v.fmt.num(100 * act, 0)} %`;
  label(v, head.charAt(0).toUpperCase() + head.slice(1), r.x + inner, r.y + 18, { size: 14.5, weight: 700 });
  paragraph(v, v.tr(`x_${zone}`), r.x + inner, r.y + 30, r.w - 2 * inner, { size: 13.5, maxH: r.h - 34 });
}

export function drawCurve(v: PanelView, r: Rect, s: CurveState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const picks = [
    ...FISH_IDS.map((f) => ({ id: `tier_${f}`, text: v.tr(`sp_${f}`), on: s.fish === f, draw: (q: Rect) => photoOr(v, f, q, (c) => DRAW[f](c), { w: 100, h: 50 }) })),
    { id: 'zwei', text: v.tr('kBoth'), on: s.both },
  ];
  const chips: Rect = { x: pad, y: pad, w: full, h: narrow ? 56 : 46 };
  chipRow(v, chips, picks, v.th.series[0]!);
  const top = chips.y + chips.h + gap;
  if (narrow) {
    const tankH = Math.round((r.h - top) * 0.3);
    tank(v, { x: pad, y: top, w: full, h: tankH }, s);
    const textH = 82;
    const gy = top + tankH + gap;
    graph(v, { x: pad, y: gy, w: full, h: r.h - gy - textH - gap - pad }, s);
    zoneText(v, { x: pad, y: r.h - pad - textH, w: full, h: textH }, s, inner);
  } else {
    const lw = Math.round(full * 0.4);
    const h = r.h - top - pad;
    const textH = 92;
    tank(v, { x: pad, y: top, w: lw, h: h - textH - gap }, s);
    zoneText(v, { x: pad, y: top + h - textH, w: lw, h: textH }, s, inner);
    graph(v, { x: pad + lw + gap, y: top, w: full - lw - gap, h }, s);
  }
}
