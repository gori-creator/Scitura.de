/** Ansicht „Reihe und parallel“: Module zusammenschalten und am Widerstand betreiben. */
import type { Rect } from '../../../sim-core';
import { altColor, axes, badColor, card, chips, dot, label, mainColor, say, table, text, title, type Message, type Tv, type View } from './common';
import { curve, decimals, legend, moduleArt, shown, wire } from './draw';
import { page, tail, type Shot } from './layout';
import { arrayCurrent, arrayData, moduleOf, openVoltage, operatingPoint, photoCurrent, G_STC, type ArraySetup, type Load, type ModuleId } from './model';

export interface CircuitState {
  type: ModuleId;
  series: number;
  parallel: number;
  G: number;
  celsius: number;
  R: number;
  load: Load;
  hidden: boolean;
}

/** Ab dieser Gleichspannung gilt die Berührung als gefährlich (Grenzwert für Kleinspannung: 60 V DC, Richtwert). */
export const DANGER_VOLT = 60;

export const arraySetup = (s: CircuitState): ArraySetup => ({ c: { module: moduleOf(s.type), G: s.G, celsius: s.celsius }, series: s.series, parallel: s.parallel });

export function circuitRows(t: Pick<Tv, 'lang' | 'fmt'>, s: CircuitState): string[][] {
  const a = arraySetup(s);
  const one: ArraySetup = { ...a, series: 1, parallel: 1 };
  const d = decimals(s.type === 'dach');
  const x = arrayData(one);
  const y = arrayData(a);
  const hide = (v: string): string => (s.hidden ? '?' : v);
  const op = operatingPoint(a, s.R, s.load);
  const w = shown(t, op, s.type === 'dach');
  return [
    [say(t, 'Leerlaufspannung', 'open-circuit voltage'), hide(`${t.fmt.fixed(x.voc, d.U)} V`), hide(`${t.fmt.fixed(y.voc, d.U)} V`)],
    [say(t, 'Kurzschlussstrom', 'short-circuit current'), hide(`${t.fmt.fixed(x.isc, d.I)} A`), hide(`${t.fmt.fixed(y.isc, d.I)} A`)],
    [say(t, 'Größte Leistung', 'maximum power'), hide(`${t.fmt.fixed(x.mpp.P, d.P)} W`), hide(`${t.fmt.fixed(y.mpp.P, d.P)} W`)],
    [say(t, 'Widerstand im MPP', 'resistance at MPP'), hide(x.mpp.I > 0 ? `${t.fmt.fixed(x.mpp.U / x.mpp.I, 1)} Ω` : '–'), hide(y.mpp.I > 0 ? `${t.fmt.fixed(y.mpp.U / y.mpp.I, 1)} Ω` : '–')],
    [say(t, 'Jetzt an R', 'now at R'), '', hide(`${w.P} W`)],
  ];
}

export function circuitMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: CircuitState): Message {
  const a = arraySetup(s);
  const voc = arrayData(a).voc;
  if (s.hidden) return { tone: 'info', text: say(t, 'Vermute: Was addiert sich in Reihe, was parallel?', 'Predict: what adds up in series, what in parallel?') };
  if (voc > DANGER_VOLT)
    return { tone: 'no', text: say(t, `Achtung: ${t.fmt.fixed(voc, 0)} V Gleichspannung können lebensgefährlich sein. Solche Anlagen baut nur die Elektrofachkraft.`, `Caution: ${t.fmt.fixed(voc, 0)} V DC can be lethal. Such systems are installed only by qualified electricians.`) };
  if (s.series > 1 && s.parallel > 1) return { tone: 'info', text: say(t, 'Gemischt: Die Reihe erhöht die Spannung, parallele Stränge erhöhen den Strom.', 'Mixed: series raises the voltage, parallel strings raise the current.') };
  if (s.series > 1) return { tone: 'info', text: say(t, 'In Reihe addieren sich die Spannungen, der Strom bleibt wie bei einem Modul.', 'In series the voltages add, the current stays that of one module.') };
  if (s.parallel > 1) return { tone: 'info', text: say(t, 'Parallel addieren sich die Ströme, die Spannung bleibt wie bei einem Modul.', 'In parallel the currents add, the voltage stays that of one module.') };
  return { tone: 'info', text: say(t, 'Ein einzelnes Modul. Schalte weitere dazu.', 'A single module. Add more.') };
}

export function circuitShots(v: Pick<View, 'lang'>): Shot[] {
  return [
    { key: 'panel', caption: say(v, 'viele Module in Reihen', 'many modules in rows') },
    { key: 'dose', caption: say(v, 'Anschlussdose auf der Rückseite', 'junction box on the back') },
    { key: 'batterie', caption: say(v, 'wie Batterien: Reihe oder parallel', 'like batteries: series or parallel') },
    { key: 'autobatterie', caption: say(v, '12-V-Batterie', '12 V battery') },
    { key: 'dach', caption: say(v, 'Dachanlage', 'roof system') },
  ];
}

/** Module als Bilder mit Leitungen: Reihen waagerecht, Stränge untereinander. */
export function drawArray(v: View, r: Rect, s: CircuitState): void {
  card(v, r);
  const top = r.y + 24;
  const bottom = r.y + r.h - 8;
  const gap = 14;
  const mw = Math.min(74, (r.w - 60 - gap * (s.series - 1)) / s.series);
  const mh = Math.min(mw * 0.68, (bottom - top - 8 * (s.parallel - 1)) / s.parallel);
  const width = s.series * mw + (s.series - 1) * gap;
  const x0 = r.x + (r.w - width) / 2;
  const height = s.parallel * mh + (s.parallel - 1) * 8;
  const y0 = top + (bottom - top - height) / 2;
  const light = Math.min(1, s.G / G_STC);
  const xl = x0 - 14;
  const xr = x0 + width + 14;
  for (let k = 0; k < s.parallel; k++) {
    const y = y0 + k * (mh + 8);
    const cy = y + mh / 2;
    wire(v, [[xl, cy], [x0, cy]]);
    wire(v, [[x0 + width, cy], [xr, cy]]);
    for (let i = 0; i < s.series; i++) {
      const x = x0 + i * (mw + gap);
      if (i) wire(v, [[x - gap, cy], [x, cy]]);
      moduleArt(v, { x, y, w: mw, h: mh }, { cols: s.type === 'dach' ? 5 : 3, rows: s.type === 'dach' ? 4 : 2, light });
    }
  }
  const cy0 = y0 + mh / 2;
  const cy1 = y0 + (s.parallel - 1) * (mh + 8) + mh / 2;
  if (s.parallel > 1) {
    wire(v, [[xl, cy0], [xl, cy1]]);
    wire(v, [[xr, cy0], [xr, cy1]]);
    for (let k = 0; k < s.parallel; k++) {
      dot(v, xl, y0 + k * (mh + 8) + mh / 2, 3, v.th.text);
      dot(v, xr, y0 + k * (mh + 8) + mh / 2, 3, v.th.text);
    }
  }
  text(v, '+', xr + 6, cy0 + 4, { size: 14, weight: 700 });
  text(v, '−', xl - 12, cy0 + 4, { size: 14, weight: 700 });
  label(v, say(v, `${s.series} in Reihe, ${s.parallel} parallel`, `${s.series} in series, ${s.parallel} parallel`), r.x + 10, r.y + 13, { color: v.th.muted });
}

export function drawCircuitChart(v: View, r: Rect, s: CircuitState): void {
  card(v, r);
  const a = arraySetup(s);
  const module = a.c.module;
  const xMax = openVoltage({ module, G: G_STC, celsius: s.celsius }) * s.series * 1.05;
  const yMax = photoCurrent(module, G_STC) * s.parallel * 1.16;
  const ax = axes(v, r, { xMax, yMax, xLabel: say(v, 'Spannung U in V', 'voltage U in V'), yLabel: say(v, 'Stromstärke I in A', 'current I in A') });
  if (s.hidden) {
    label(v, '?', ax.area.x + ax.area.w / 2, ax.area.y + ax.area.h / 2, { size: 26, align: 'center', color: v.th.muted });
    return;
  }
  const sample = (x: ArraySetup): [number, number][] => {
    const voc = openVoltage(x.c) * x.series;
    return Array.from({ length: 121 }, (_, k) => {
      const U = voc * (1 - (1 - k / 120) ** 2);
      return [U, arrayCurrent(U, x)] as [number, number];
    });
  };
  const many = s.series > 1 || s.parallel > 1;
  if (s.G > 0) {
    if (many) curve(v, ax, sample({ ...a, series: 1, parallel: 1 }), altColor(v), 1.8, [6, 4]);
    curve(v, ax, sample(a), mainColor(v));
  }
  if (s.load === 'r') curve(v, ax, [[0, 0], [xMax, xMax / Math.max(0.05, s.R)]], badColor(v), 1.4, [3, 3]);
  if (s.G > 0) {
    const op = operatingPoint(a, s.R, s.load);
    dot(v, ax.x(op.U), ax.y(op.I), 6, badColor(v));
  }
  legend(v, r, many ? [{ text: say(v, 'alle', 'all'), color: mainColor(v) }, { text: say(v, '1 Modul', '1 module'), color: altColor(v), dash: true }] : [{ text: say(v, '1 Modul', '1 module'), color: mainColor(v) }]);
}

export function drawCircuitView(v: View, r: Rect, s: CircuitState): void {
  title(v, say(v, 'Reihe und parallel', 'Series and parallel'), r.w, `${v.fmt.num(s.G, 0)} W/m²`);
  let y = r.y + 30;
  const list = [
    { id: 'typ-klein', label: say(v, 'Schulmodul', 'school module'), active: s.type === 'klein' },
    { id: 'typ-dach', label: say(v, 'Dachmodul', 'roof module'), active: s.type === 'dach' },
    { id: 'ns-less', label: say(v, 'Reihe −', 'series −'), aria: say(v, 'ein Modul weniger in Reihe', 'one module less in series') },
    { id: 'ns-more', label: say(v, 'Reihe +', 'series +'), aria: say(v, 'ein Modul mehr in Reihe', 'one more module in series') },
    { id: 'np-less', label: say(v, 'parallel −', 'parallel −'), aria: say(v, 'ein Strang weniger', 'one string less') },
    { id: 'np-more', label: say(v, 'parallel +', 'parallel +'), aria: say(v, 'ein Strang mehr', 'one more string') },
  ];
  y += chips(v, r.x + 8, y, r.w - 16, list, v.compact ? 3 : 6, 28) + 8;
  const p = page(v, r, y);
  const head = [say(v, 'Größe', 'Quantity'), say(v, '1 Modul', '1 module'), say(v, 'Anlage', 'array')];
  const rows = circuitRows(v, s);
  const opt = { widths: [1.6, 1, 1] as const };
  if (p.wide) {
    const sh = Math.min(200, (p.bottom - y) * 0.38);
    drawArray(v, { x: p.left.x, y, w: p.left.w, h: sh }, s);
    drawCircuitChart(v, { x: p.left.x, y: y + sh + 8, w: p.left.w, h: p.bottom - y - sh - 8 }, s);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { ...opt, rowH: 24 });
    tail(v, p, y + h + 8, circuitMessage(v, s), circuitShots(v));
  } else {
    const avail = p.limit - y;
    const sh = Math.min(120, avail * 0.2);
    drawArray(v, { x: p.left.x, y, w: p.left.w, h: sh }, s);
    let yy = y + sh + 8;
    const ch = Math.max(150, Math.min(250, avail - sh - 8 - 6 * 19 - 8 - 70));
    drawCircuitChart(v, { x: p.left.x, y: yy, w: p.left.w, h: ch }, s);
    yy += ch + 8;
    yy += table(v, p.left.x, yy, p.left.w, head, rows, { ...opt, rowH: 19 }) + 8;
    tail(v, p, yy, circuitMessage(v, s), circuitShots(v));
  }
}
