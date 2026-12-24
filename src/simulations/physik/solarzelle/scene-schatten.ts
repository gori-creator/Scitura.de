/** Ansicht „Schatten“: Ein Strang Dachmodule, ein Teil abgedeckt, mit oder ohne Bypassdioden. */
import type { Rect } from '../../../sim-core';
import { axes, badColor, card, chips, dot, label, mainColor, say, table, title, type Message, type Tv, type View } from './common';
import { curve, diode, legend, moduleArt, shown, wire } from './draw';
import { page, tail, type Shot } from './layout';
import { bypassActive, GROUPS_PER_MODULE, MODULES, powerMaxima, shadedString, stringCurve, G_STC, type Point, type StringSetup } from './model';

export interface ShadeState {
  modules: number;
  /** Zahl abgedeckter Gruppen. */
  shaded: number;
  /** Anteil des weggenommenen Lichts (0 … 1). */
  strength: number;
  bypass: boolean;
  G: number;
  celsius: number;
  hidden: boolean;
}

export const shadeSetup = (s: ShadeState): StringSetup => shadedString(MODULES.dach, s.modules, Math.min(s.shaded, s.modules * GROUPS_PER_MODULE), s.strength, s.G, s.celsius, s.bypass);

export interface ShadeResult {
  curve: Point[];
  best: Point;
  local: Point[];
  /** Größte Leistung ohne Schatten. */
  free: number;
  freeCurve: Point[];
  active: boolean[];
}

export function shadeResult(s: ShadeState): ShadeResult {
  const setup = shadeSetup(s);
  const c = stringCurve(setup, 500);
  const m = powerMaxima(c);
  const freeCurve = stringCurve(shadeSetup({ ...s, shaded: 0 }), 300);
  return { curve: c, best: m.best, local: m.local, free: powerMaxima(freeCurve).best.P, freeCurve, active: bypassActive(m.best.I, setup) };
}

export function shadeRows(t: Pick<Tv, 'lang' | 'fmt'>, s: ShadeState, res = shadeResult(s)): string[][] {
  const hide = (v: string): string => (s.hidden ? '?' : v);
  const w = shown(t, res.best, true);
  const loss = res.free > 0 ? (1 - res.best.P / res.free) * 100 : 0;
  const maxima = res.local.map((p) => `${t.fmt.fixed(p.P, 0)} W`).join(' · ');
  return [
    [say(t, 'ohne Schatten', 'without shade'), hide(`${t.fmt.fixed(res.free, 1)} W`)],
    [say(t, 'mit Schatten, MPP', 'with shade, MPP'), hide(`${w.P} W`)],
    [say(t, 'Verlust', 'loss'), hide(`${t.fmt.fixed(loss, 0)} %`)],
    [say(t, 'U im MPP', 'U at MPP'), hide(`${w.U} V`)],
    [say(t, 'I im MPP', 'I at MPP'), hide(`${w.I} A`)],
    [say(t, 'Maxima der Kurve', 'maxima of the curve'), hide(maxima || '–')],
    [say(t, 'leitende Bypassdioden', 'conducting bypass diodes'), hide(s.bypass ? String(res.active.filter(Boolean).length) : say(t, 'keine', 'none'))],
  ];
}

export function shadeMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: ShadeState, res = shadeResult(s)): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Vermute: Wie viel Leistung kostet ein kleiner Schatten im Strang?', 'Predict: how much power does a small shadow in the string cost?') };
  if (s.shaded === 0 || s.strength === 0) return { tone: 'ok', text: say(t, 'Kein Schatten: Alle Zellen liefern denselben Strom.', 'No shade: all cells deliver the same current.') };
  if (!s.bypass)
    return { tone: 'no', text: say(t, 'Ohne Bypassdioden bestimmt die dunkelste Gruppe den Strom des ganzen Strangs. In echten Anlagen kann die verschattete Stelle dabei heiß werden.', 'Without bypass diodes the darkest group sets the current of the whole string. In real systems the shaded spot can get hot.') };
  const n = res.active.filter(Boolean).length;
  if (res.local.length > 1) return { tone: 'info', text: say(t, 'Zwei Maxima: Der Regler muss das höhere finden, sonst verschenkt er Leistung.', 'Two maxima: the controller must find the higher one, or it wastes power.') };
  return { tone: 'info', text: say(t, `${n} Bypassdiode${n === 1 ? '' : 'n'} leitet: Die Gruppe wird überbrückt und kostet etwa 0,5 V.`, `${n} bypass diode${n === 1 ? '' : 's'} conducting: the group is bypassed and costs about 0.5 V.`) };
}

export function shadeShots(v: Pick<View, 'lang'>): Shot[] {
  return [
    { key: 'laub', caption: say(v, 'ein Blatt auf dem Modul', 'a leaf on the module') },
    { key: 'schornstein', caption: say(v, 'Schornstein wirft Schatten', 'a chimney casts shade') },
    { key: 'dose', caption: say(v, 'Anschlussdose mit Bypassdioden', 'junction box with bypass diodes') },
    { key: 'winter', caption: say(v, 'auch Schnee deckt ab', 'snow covers too') },
    { key: 'wolken', caption: say(v, 'Wolkenschatten', 'cloud shadows') },
  ];
}

/** Module mit drei Gruppen, Schatten und je einer Bypassdiode. */
export function drawString(v: View, r: Rect, s: ShadeState, res: ShadeResult): void {
  card(v, r);
  const gap = 12;
  const mw = Math.min(150, (r.w - 20 - gap * (s.modules - 1)) / s.modules);
  const top = r.y + 24;
  const mh = Math.min(mw * 1.1, r.h - 24 - 40);
  const x0 = r.x + (r.w - (s.modules * mw + (s.modules - 1) * gap)) / 2;
  const total = Math.min(s.shaded, s.modules * GROUPS_PER_MODULE);
  for (let m = 0; m < s.modules; m++) {
    const x = x0 + m * (mw + gap);
    moduleArt(v, { x, y: top, w: mw, h: mh }, { cols: 6, rows: 10, light: Math.min(1, s.G / G_STC), shade: (c) => (m * GROUPS_PER_MODULE + Math.floor(c / 2) < total ? s.strength : 0) });
    const gw = mw / GROUPS_PER_MODULE;
    for (let k = 0; k < GROUPS_PER_MODULE; k++) {
      const cx = x + gw * (k + 0.5);
      const y = top + mh + 16;
      wire(v, [[cx - gw / 2 + 2, top + mh], [cx - gw / 2 + 2, y], [cx + gw / 2 - 2, y], [cx + gw / 2 - 2, top + mh]]);
      if (s.bypass) diode(v, cx, y, !s.hidden && res.active[m * GROUPS_PER_MODULE + k]!);
    }
    if (m) wire(v, [[x - gap, top + mh + 16], [x, top + mh + 16]]);
  }
  label(v, say(v, `Strang: ${s.modules} Dachmodul${s.modules > 1 ? 'e' : ''}, ${total} von ${s.modules * GROUPS_PER_MODULE} Gruppen im Schatten`, `String: ${s.modules} roof module${s.modules > 1 ? 's' : ''}, ${total} of ${s.modules * GROUPS_PER_MODULE} groups shaded`), r.x + 10, r.y + 13, { color: v.th.muted });
  if (s.bypass && r.h - mh - 24 >= 44) label(v, say(v, 'rot: Diode leitet', 'red: diode conducting'), r.x + 10, r.y + r.h - 10, { color: v.th.muted });
}

export function drawShadeChart(v: View, r: Rect, s: ShadeState, res: ShadeResult): void {
  card(v, r);
  const uMax = (res.freeCurve.reduce((a, p) => Math.max(a, p.U), 0) || 40 * s.modules) * 1.05;
  const pMax = Math.max(res.free * 1.18, 50);
  const ax = axes(v, r, { xMax: uMax, yMax: pMax, xLabel: say(v, 'Spannung U in V', 'voltage U in V'), yLabel: say(v, 'Leistung P in W', 'power P in W') });
  if (s.hidden) {
    label(v, '?', ax.area.x + ax.area.w / 2, ax.area.y + ax.area.h / 2, { size: 26, align: 'center', color: v.th.muted });
    return;
  }
  const pts = (c: Point[]): [number, number][] => c.map((p) => [p.U, p.P]);
  const shadow = s.shaded > 0 && s.strength > 0;
  if (shadow) curve(v, ax, pts(res.freeCurve), v.th.muted, 1.6, [5, 4]);
  curve(v, ax, pts(res.curve), mainColor(v));
  res.local.forEach((p) => {
    const top = p.P === res.best.P;
    dot(v, ax.x(p.U), ax.y(p.P), top ? 6 : 5, top ? badColor(v) : mainColor(v));
    label(v, top ? 'MPP' : say(v, 'Nebenmaximum', 'local maximum'), ax.x(p.U) - 8, ax.y(p.P) + (top ? -12 : ax.area.h > 150 ? 30 : 14), { align: 'right', color: top ? badColor(v) : mainColor(v) });
  });
  if (shadow) legend(v, r, [{ text: say(v, 'mit Schatten', 'shaded'), color: mainColor(v) }, { text: say(v, 'ohne', 'free'), color: v.th.muted, dash: true }]);
}

export function drawShadeView(v: View, r: Rect, s: ShadeState): void {
  title(v, say(v, 'Schatten und Bypassdiode', 'Shade and bypass diode'), r.w, `${v.fmt.num(s.G, 0)} W/m²`);
  let y = r.y + 30;
  const list = [
    { id: 'by-1', label: say(v, 'mit Bypass', 'with bypass'), active: s.bypass },
    { id: 'by-0', label: say(v, 'ohne Bypass', 'without bypass'), active: !s.bypass },
    { id: 'sg-less', label: say(v, 'Schatten −', 'shade −'), aria: say(v, 'eine Gruppe weniger im Schatten', 'one shaded group less') },
    { id: 'sg-more', label: say(v, 'Schatten +', 'shade +'), aria: say(v, 'eine Gruppe mehr im Schatten', 'one more shaded group') },
  ];
  y += chips(v, r.x + 8, y, r.w - 16, list, 4, 28) + 8;
  const p = page(v, r, y);
  const res = shadeResult(s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  const rows = shadeRows(v, s, res);
  const msg = shadeMessage(v, s, res);
  if (p.wide) {
    const sh = Math.min(230, (p.bottom - y) * 0.44);
    drawString(v, { x: p.left.x, y, w: p.left.w, h: sh }, s, res);
    drawShadeChart(v, { x: p.left.x, y: y + sh + 8, w: p.left.w, h: p.bottom - y - sh - 8 }, s, res);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.3, 1], rowH: 24, mark: 1 });
    tail(v, p, y + h + 8, msg, shadeShots(v));
  } else {
    const avail = p.limit - y;
    const sh = Math.min(170, avail * 0.24);
    drawString(v, { x: p.left.x, y, w: p.left.w, h: sh }, s, res);
    let yy = y + sh + 8;
    const ch = Math.max(120, Math.min(240, avail - sh - 8 - 8 * 19 - 8 - 72));
    drawShadeChart(v, { x: p.left.x, y: yy, w: p.left.w, h: ch }, s, res);
    yy += ch + 8;
    yy += table(v, p.left.x, yy, p.left.w, head, rows, { widths: [1.3, 1], rowH: 19, mark: 1 }) + 8;
    tail(v, p, yy, msg, shadeShots(v));
  }
}
