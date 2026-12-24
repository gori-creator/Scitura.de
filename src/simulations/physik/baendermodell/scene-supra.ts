/** Ansicht „Supraleitung“: Sprungtemperatur, Verdrängung des Magnetfelds und Schwebeversuch. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, chips, dot, frame, hotColor, line, mainColor, okColor, segment, table, text, type Message, type Tv, type View } from './common';
import { coolant, isSuper, resistanceRel, SUPER_IDS, SUPERS, superOf, superScale, type SuperId } from './model';
import { chart, plotLine } from './parts';
import { photos, type ImageKey } from './tiles';

export type SupraView = 'kurve' | 'feld' | 'schweben';

export interface SupraState {
  view: SupraView;
  id: SuperId;
  T: number;
  /** Vergleich mit einem gedachten idealen Leiter. */
  compare: boolean;
  hidden: boolean;
}

export function supraMessage(t: Tv, s: SupraState): Message {
  const m = superOf(s.id);
  if (s.hidden) return { tone: 'info', text: t.tr('uHidden', { m: m.name[t.lang] }) };
  if (m.tc === 0) return { tone: 'no', text: t.tr('uCu') };
  const sc = isSuper(m.tc, s.T);
  const vars = { m: m.name[t.lang], t: t.fmt.num(s.T, 1), c: t.fmt.num(m.tc, 2) };
  if (s.view === 'schweben') return { tone: sc ? 'ok' : 'info', text: `${t.tr(sc ? 'uFloat' : 'uRest', vars)} ${t.tr('uSafety')}` };
  if (s.view === 'feld') return { tone: sc ? 'ok' : 'info', text: t.tr(sc ? 'uExpel' : 'uThrough', vars) };
  return { tone: sc ? 'ok' : 'info', text: t.tr(sc ? 'uZero' : 'uNormal', vars) };
}

function curve(v: View, r: Rect, s: SupraState): void {
  const m = superOf(s.id);
  const max = superScale(m);
  const step = max >= 100 ? 30 : max >= 20 ? 5 : max >= 8 ? 2 : 1;
  const ticks: number[] = [];
  for (let t = 0; t <= max + 1e-9; t += step) ticks.push(t);
  const ax = chart(v, r, { x: [0, max], y: [-0.05, 1.05], xTicks: ticks, yTicks: [0, 0.5, 1], xLabel: v.tr('tAxis'), yLabel: v.tr('rRel'), yFormat: (t) => v.fmt.num(t, 1) });
  const col = mainColor(v);
  if (m.tc > 0 && !s.hidden) {
    segment(v, ax.x(0), ax.y(0), ax.x(m.tc), ax.y(0), col, 4);
    segment(v, ax.x(m.tc), ax.y(0), ax.x(m.tc), ax.y(resistanceRel(m, m.tc)), col, 1.6, [4, 3]);
    plotLine(v, ax, m.tc, max, (t) => resistanceRel(m, Math.max(t, m.tc)), col, 3);
    segment(v, ax.x(m.tc), ax.area.y, ax.x(m.tc), ax.area.y + ax.area.h, hotColor(v), 1.2, [5, 4]);
    text(v, `T_c = ${v.fmt.num(m.tc, 2)} K`, Math.min(ax.x(m.tc) + 6, ax.area.x + ax.area.w - 92), ax.area.y + 12, { size: 12.5, weight: 700, color: hotColor(v) });
  } else if (!s.hidden) plotLine(v, ax, 0, max, (t) => resistanceRel(m, t), col, 3);
  const T = Math.min(s.T, max);
  segment(v, ax.x(T), ax.area.y + 20, ax.x(T), ax.area.y + ax.area.h, v.th.text, 1, [2, 4]);
  if (!s.hidden) dot(v, ax.x(T), ax.y(resistanceRel(m, T)), 6, v.th.text);
}

/** Feldlinien um eine Kugel (Strömung um einen Zylinder) oder gerade hindurch. */
function fieldBall(v: View, r: Rect, expel: boolean, caption: string, label: string): void {
  box(v, r);
  line(v, caption, r.x + r.w / 2, r.y + 16, r.w - 8, { size: 13, weight: 700, align: 'center' });
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 2;
  const a = Math.max(18, Math.min(r.w, r.h - 50) * 0.22);
  const half = r.w / 2 - 6;
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x + 4, r.y + 24, r.w - 8, r.h - 46);
  g.clip();
  g.strokeStyle = mainColor(v);
  g.lineWidth = 1.5;
  const lines = 9;
  const spread = Math.min(r.h - 52, a * 4.2) / 2;
  for (let i = 0; i < lines; i++) {
    const y0 = ((i - (lines - 1) / 2) / ((lines - 1) / 2)) * spread;
    g.beginPath();
    if (!expel) {
      g.moveTo(cx - half, cy + y0);
      g.lineTo(cx + half, cy + y0);
    } else {
      let x = -half / a;
      let y = y0 / a;
      if (Math.abs(y) < 0.03) y = y < 0 ? -0.03 : 0.03;
      g.moveTo(cx + x * a, cy + y * a);
      for (let k = 0; k < 1200 && x < half / a; k++) {
        const r2 = x * x + y * y;
        const r4 = r2 * r2;
        const u = 1 - (x * x - y * y) / r4;
        const w = (-2 * x * y) / r4;
        const n = Math.hypot(u, w) || 1;
        x += (0.03 * u) / n;
        y += (0.03 * w) / n;
        g.lineTo(cx + x * a, cy + y * a);
      }
    }
    g.stroke();
  }
  g.restore();
  g.save();
  g.beginPath();
  g.arc(cx, cy, a * 0.96, 0, Math.PI * 2);
  g.fillStyle = withAlpha(expel ? okColor(v) : v.th.text, expel ? 0.3 : 0.1);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  g.stroke();
  g.restore();
  arrow(v, r.x + r.w - 34, r.y + r.h - 28, r.x + r.w - 8, r.y + r.h - 28, mainColor(v), 2);
  text(v, 'B', r.x + r.w - 40, r.y + r.h - 24, { size: 13, weight: 700, align: 'right', color: mainColor(v) });
  line(v, label, r.x + 8, r.y + r.h - 7, r.w - 60, { size: 12, color: v.th.muted });
}

/** Magnet über einer Scheibe in einer Schale mit Kühlmittel. */
function levitation(v: View, r: Rect, s: SupraState): void {
  const m = superOf(s.id);
  const sc = !s.hidden && isSuper(m.tc, s.T);
  const g = v.g;
  const cx = r.x + r.w * 0.42;
  const base = r.y + r.h - 26;
  const dw = Math.min(r.w * 0.6, 220);
  // Schale mit Kühlmittel
  g.save();
  roundRect(g, cx - dw / 2, base - 30, dw, 30, 8);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.22);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  const disc = { x: cx - dw * 0.3, y: base - 46, w: dw * 0.6, h: 18 };
  g.save();
  roundRect(g, disc.x, disc.y, disc.w, disc.h, 5);
  g.fillStyle = withAlpha(v.th.text, 0.75);
  g.fill();
  g.restore();
  if (s.T < 120) {
    for (let i = 0; i < 9; i++) {
      const u = (i * 0.37 + v.time * 0.15) % 1;
      dot(v, cx - dw / 2 + u * dw, base - 34 - Math.sin(u * 8 + i) * 4, 6 + (i % 3) * 2, withAlpha(v.th.text, 0.08));
    }
  }
  const mw = Math.min(70, dw * 0.34);
  const rise = sc ? Math.min(52, r.h * 0.28) : 2;
  const bob = sc && v.time ? Math.sin(v.time * 3) * 2.5 : 0;
  const my = disc.y - 18 - rise + bob;
  g.save();
  g.fillStyle = v.th.series[1]!;
  roundRect(g, cx - mw / 2, my, mw / 2, 16, 3);
  g.fill();
  g.fillStyle = v.th.series[2]!;
  roundRect(g, cx, my, mw / 2, 16, 3);
  g.fill();
  g.restore();
  text(v, 'N', cx - mw / 4, my + 12, { size: 12, weight: 700, align: 'center', color: v.th.bg });
  text(v, 'S', cx + mw / 4, my + 12, { size: 12, weight: 700, align: 'center', color: v.th.bg });
  if (sc) {
    arrow(v, cx - mw / 2 - 14, disc.y, cx - mw / 2 - 14, my + 8, hotColor(v), 2);
    for (const k of [-1, 0, 1]) segment(v, cx + k * mw * 0.3, my + 18, cx + k * mw * 0.3, disc.y - 2, withAlpha(mainColor(v), 0.6), 1.2, [3, 4]);
  }
  line(v, v.tr('uDisc'), cx, base + 16, r.w * 0.8, { size: 12.5, color: v.th.muted, align: 'center' });
  thermometer(v, { x: r.x + r.w - 62, y: r.y + 4, w: 56, h: r.h - 12 }, s, m.tc);
}

function thermometer(v: View, r: Rect, s: SupraState, tc: number): void {
  const max = 300;
  const x = r.x + 8;
  const top = r.y + 14;
  const bottom = r.y + r.h - 18;
  const Y = (t: number) => bottom - (Math.min(t, max) / max) * (bottom - top);
  segment(v, x, top, x, bottom, withAlpha(v.th.text, 0.25), 8);
  segment(v, x, Y(s.T), x, bottom, mainColor(v), 6);
  const marks: [number, string][] = [
    [300, '300 K'],
    [77, '77 K'],
    [4.2, `${v.fmt.num(4.2, 1)} K`],
  ];
  for (const [t, label] of marks) {
    segment(v, x + 5, Y(t), x + 10, Y(t), v.th.muted, 1);
    text(v, label, x + 13, Y(t) + 4, { size: 12, color: v.th.muted });
  }
  if (tc > 0 && !s.hidden && Math.abs(Y(tc) - Y(77)) > 12 && Math.abs(Y(tc) - Y(4.2)) > 12) text(v, 'T_c', x + 13, Y(tc) + 4, { size: 12.5, weight: 700, color: hotColor(v) });
  if (tc > 0 && !s.hidden) segment(v, x - 6, Y(tc), x + 6, Y(tc), hotColor(v), 2);
}

export function drawSupra(v: View, r: Rect, s: SupraState): void {
  const a = frame(v, r, v.tr('tSupra'), supraMessage(v, s));
  let y = a.y + chips(v, a.x, a.y, a.w, (['kurve', 'feld', 'schweben'] as const).map((w) => ({ id: `sv-${w}`, label: v.tr(`sv_${w}`), active: s.view === w })), 3, 28) + 6;
  y += chips(v, a.x, y, a.w, SUPER_IDS.map((id) => ({ id: `sl-${id}`, label: SUPERS[id].name[v.lang], active: s.id === id })), v.compact ? 3 : 6, 26) + 6;
  const m = superOf(s.id);
  const wide = !v.compact;
  const h = a.bottom - y;
  const sc = isSuper(m.tc, s.T);
  const q = s.hidden;
  const rows: string[][] = [
    [v.tr('rT'), `${v.fmt.num(s.T, 1)} K`],
    [v.tr('uTc'), q ? '?' : m.tc ? `${v.fmt.num(m.tc, 2)} K` : v.tr('none')],
    [v.tr('uState'), q ? '?' : v.tr(sc ? 'uStateSuper' : 'uStateNormal')],
    [v.tr('uR'), q ? '?' : sc ? v.tr('uRzero') : v.tr('uRpos')],
    [v.tr('uCool'), q ? '?' : v.tr(`cool_${coolant(m.tc)}`)],
  ];
  const rowH = wide ? 20 : 19;
  const tableH = rowH * (rows.length + 1) + 3 + (wide ? 0 : 14);
  const mainW = wide ? a.w * 0.6 : a.w;
  const mainH = wide ? h : h - tableH - 6;
  const mr: Rect = { x: a.x, y, w: mainW, h: mainH };
  if (s.view === 'kurve') curve(v, mr, s);
  else if (s.view === 'feld') {
    const expel = !q && sc;
    if (s.compare) {
      const half = (mr.w - 6) / 2;
      fieldBall(v, { x: mr.x, y: mr.y, w: half, h: mr.h }, expel, v.tr('uSc'), v.tr('uCooledSc'));
      fieldBall(v, { x: mr.x + half + 6, y: mr.y, w: half, h: mr.h }, false, v.tr('uIdeal'), v.tr('uCooledIdeal'));
    } else fieldBall(v, mr, expel, v.tr('uSc'), v.tr('uCooledSc'));
  } else levitation(v, mr, s);
  const tx = wide ? a.x + mainW + 8 : a.x;
  const tw = wide ? a.w - mainW - 8 : a.w;
  const ty = wide ? y : y + mainH + 6;
  const th = table(v, tx, ty, tw, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [1, 1.4], rowH });
  if (wide) {
    let yy = ty + th + 20;
    for (const ln of v.tr(`uNote_${s.view}`).split(' | ')) {
      if (yy > a.bottom) break;
      line(v, ln, tx, yy, tw, { size: 12.5, color: v.th.muted });
      yy += 18;
    }
  }
  const list: ImageKey[] = s.view === 'schweben' ? ['schwebeversuch', 'stickstoff', 'maglev'] : s.view === 'feld' ? ['stabmagnet', 'mrt', 'maglev'] : ['beschleuniger', 'supraleiterkabel', 'stickstoff', 'mrt'];
  photos(v, a.x, a.photoY, a.w, a.photoBottom, [...list, 'stabmagnet', 'mrt'].filter((k, i, all) => all.indexOf(k) === i) as ImageKey[]);
}
