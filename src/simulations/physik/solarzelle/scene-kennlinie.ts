/** Ansicht „Kennlinie“: Stromkreis mit Lastwiderstand, U-I-Diagramm und Arbeitspunkt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, badColor, card, chips, dot, label, mainColor, say, table, title, type Message, type Tv, type View } from './common';
import { curve, decimals, flowDots, meter, resistor, shown, solarSymbol, wire } from './draw';
import { page, tail, type Shot } from './layout';
import { moduleCurrent, moduleOf, openVoltage, operatingPoint, photoCurrent, G_STC, type ArraySetup, type Load, type ModuleId } from './model';

export interface CurveState {
  type: ModuleId;
  G: number;
  celsius: number;
  R: number;
  load: Load;
  hidden: boolean;
}

export const setupOf = (s: CurveState): ArraySetup => ({ c: { module: moduleOf(s.type), G: s.G, celsius: s.celsius }, series: 1, parallel: 1 });

export function curveRows(t: Pick<Tv, 'lang' | 'fmt'>, s: CurveState): string[][] {
  const a = setupOf(s);
  const dach = s.type === 'dach';
  const d = decimals(dach);
  const op = operatingPoint(a, s.R, s.load);
  const w = shown(t, op, dach);
  const hide = (x: string): string => (s.hidden ? '?' : x);
  const R = s.load === 'offen' ? say(t, 'unendlich', 'infinite') : s.load === 'kurz' ? '0 Ω' : `${t.fmt.fixed(s.R, 1)} Ω`;
  return [
    [say(t, 'Widerstand R', 'Resistance R'), R],
    [say(t, 'Spannung U', 'Voltage U'), hide(`${w.U} V`)],
    [say(t, 'Stromstärke I', 'Current I'), hide(`${w.I} A`)],
    [say(t, 'Leistung P = U · I', 'Power P = U · I'), hide(`${w.P} W`)],
    [say(t, 'Leerlaufspannung U_L', 'Open-circuit voltage U_oc'), hide(`${t.fmt.fixed(openVoltage(a.c), d.U)} V`)],
    [say(t, 'Kurzschlussstrom I_K', 'Short-circuit current I_sc'), hide(`${t.fmt.fixed(photoCurrent(a.c.module, s.G), d.I)} A`)],
  ];
}

export function curveMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: CurveState): Message {
  if (s.G <= 0) return { tone: 'no', text: say(t, 'Ohne Licht entsteht keine Spannung und kein Strom.', 'Without light there is no voltage and no current.') };
  if (s.hidden) return { tone: 'info', text: say(t, 'Überlege zuerst: Bei welchem Widerstand wird die Leistung groß?', 'Think first: at which resistance does the power become large?') };
  if (s.load === 'kurz') return { tone: 'no', text: say(t, 'Kurzschluss: Der Strom ist am größten, die Spannung ist null. Es wird keine Leistung abgegeben.', 'Short circuit: the current is largest, the voltage is zero. No power is delivered.') };
  if (s.load === 'offen') return { tone: 'no', text: say(t, 'Leerlauf: Die Spannung ist am größten, es fließt kein Strom. Es wird keine Leistung abgegeben.', 'Open circuit: the voltage is largest, no current flows. No power is delivered.') };
  return { tone: 'info', text: say(t, 'Der Arbeitspunkt ist der Schnitt der Kennlinie mit der Geraden I = U/R. Die Fläche des Rechtecks ist die Leistung.', 'The operating point is where the characteristic meets the line I = U/R. The area of the rectangle is the power.') };
}

export function curveShots(v: Pick<View, 'lang'>): Shot[] {
  return [
    { key: 'schulmodul', caption: say(v, 'Schulmodul mit Messleitungen', 'school module with leads') },
    { key: 'schieber', caption: say(v, 'Schiebewiderstand als Last', 'rheostat as load') },
    { key: 'netzgeraet', caption: say(v, 'Netzgerät im Labor', 'lab power supply') },
    { key: 'zelle', caption: say(v, 'einzelne Zelle', 'single cell') },
    { key: 'gartenleuchte', caption: say(v, 'Zelle im Alltag', 'a cell in everyday use') },
  ];
}

/** Stromkreis: Quelle links, Amperemeter oben, Voltmeter parallel zum Widerstand. */
export function drawCircuit(v: View, r: Rect, s: CurveState, phase: number): void {
  card(v, r);
  const left = r.x + 40;
  const right = r.x + r.w - 40;
  const top = r.y + 38;
  const bottom = r.y + r.h - 20;
  const mid = (top + bottom) / 2;
  const rx = right - 36;
  const loop: [number, number][] = [[left, mid], [left, top], [rx, top], [rx, bottom], [left, bottom], [left, mid]];
  wire(v, loop);
  const a = setupOf(s);
  const op = operatingPoint(a, s.R, s.load);
  const isc = photoCurrent(a.c.module, G_STC);
  if (s.load !== 'offen' && !s.hidden) flowDots(v, loop, phase, op.I / isc);
  solarSymbol(v, left, mid);
  meter(v, left + (rx - left) * 0.5, top, 'A');
  if (s.load === 'r') resistor(v, rx, mid, true);
  if (s.load === 'kurz') wire(v, [[rx, top], [rx, bottom]]);
  if (s.load === 'offen') {
    const g = v.g;
    g.save();
    g.fillStyle = v.th.bg;
    g.fillRect(rx - 4, mid - 16, 8, 32);
    g.restore();
    dot(v, rx, mid - 16, 3, v.th.text);
    dot(v, rx, mid + 16, 3, v.th.text);
  }
  const vx = rx + 26;
  wire(v, [[rx, mid - 26], [vx, mid - 26], [vx, mid + 26], [rx, mid + 26]]);
  meter(v, vx, mid, 'V');
  dot(v, rx, mid - 26, 3, v.th.text);
  dot(v, rx, mid + 26, 3, v.th.text);
  if (r.w >= 340) label(v, say(v, 'Zelle im Licht', 'cell in light'), left + 18, mid + 6, { color: v.th.muted });
  label(v, s.load === 'r' ? 'R' : s.load === 'kurz' ? say(v, 'kurz', 'short') : say(v, 'offen', 'open'), rx - 30, mid, { align: 'right' });
  if (!s.hidden) {
    const w = shown(v, op, s.type === 'dach');
    label(v, `I = ${w.I} A`, left + (rx - left) * 0.5, top - 22, { align: 'center' });
    label(v, `U = ${w.U} V`, (left + rx) / 2, bottom - 14, { align: 'center' });
  }
}

export function drawCurveChart(v: View, r: Rect, s: CurveState): void {
  card(v, r);
  const a = setupOf(s);
  const m = a.c.module;
  const xMax = openVoltage({ module: m, G: G_STC, celsius: -20 }) * 1.04;
  const yMax = photoCurrent(m, G_STC) * 1.16;
  const ax = axes(v, r, { xMax, yMax, xLabel: say(v, 'Spannung U in V', 'voltage U in V'), yLabel: say(v, 'Stromstärke I in A', 'current I in A') });
  if (s.hidden) {
    label(v, '?', ax.area.x + ax.area.w / 2, ax.area.y + ax.area.h / 2, { size: 26, align: 'center', color: v.th.muted });
    return;
  }
  const voc = openVoltage(a.c);
  const op = operatingPoint(a, s.R, s.load);
  if (op.P > 0) {
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.14);
    g.fillRect(ax.x(0), ax.y(op.I), ax.x(op.U) - ax.x(0), ax.y(0) - ax.y(op.I));
    g.restore();
  }
  const pts: [number, number][] = [];
  for (let k = 0; k <= 120; k++) {
    const U = (voc * (1 - (1 - k / 120) ** 2));
    pts.push([U, moduleCurrent(U, a.c)]);
  }
  if (s.G > 0) curve(v, ax, pts, mainColor(v));
  if (s.load === 'r') {
    curve(v, ax, [[0, 0], [xMax, xMax / Math.max(0.05, s.R)]], badColor(v), 1.6, [6, 4]);
    const lx = Math.min(xMax * 0.96, yMax * 0.93 * s.R);
    label(v, 'I = U/R', ax.x(lx) + (lx < xMax * 0.6 ? 6 : -4), ax.y(lx / Math.max(0.05, s.R)) + (lx < xMax * 0.6 ? 4 : -10), { color: badColor(v), align: lx < xMax * 0.6 ? 'left' : 'right' });
  }
  if (s.G > 0) {
    dot(v, ax.x(op.U), ax.y(op.I), 6, badColor(v));
    dot(v, ax.x(0), ax.y(photoCurrent(m, s.G)), 4, mainColor(v));
    dot(v, ax.x(voc), ax.y(0), 4, mainColor(v));
    label(v, say(v, 'I_K', 'I_sc'), ax.x(0) + 8, ax.y(photoCurrent(m, s.G)) - 10, { color: mainColor(v) });
    label(v, say(v, 'U_L', 'U_oc'), ax.x(voc) + 6, ax.y(0) - 11, { color: mainColor(v) });
  }
}

export function drawCurveView(v: View, r: Rect, s: CurveState, phase: number): void {
  title(v, say(v, 'Kennlinie und Arbeitspunkt', 'Characteristic and operating point'), r.w, `${v.fmt.num(s.G, 0)} W/m², ${v.fmt.num(s.celsius, 0)} °C`);
  let y = r.y + 30;
  const list = [
    { id: 'typ-klein', label: say(v, 'Schulmodul', 'school module'), active: s.type === 'klein' },
    { id: 'typ-dach', label: say(v, 'Dachmodul', 'roof module'), active: s.type === 'dach' },
    { id: 'last-r', label: say(v, 'Widerstand', 'resistor'), active: s.load === 'r' },
    { id: 'last-kurz', label: say(v, 'Kurzschluss', 'short circuit'), active: s.load === 'kurz' },
    { id: 'last-offen', label: say(v, 'Leerlauf', 'open circuit'), active: s.load === 'offen' },
  ];
  y += chips(v, r.x + 8, y, r.w - 16, list, v.compact ? 3 : 5, 28) + 8;
  const p = page(v, r, y);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  const rows = curveRows(v, s);
  const msg = curveMessage(v, s);
  if (p.wide) {
    const sh = Math.min(180, (p.bottom - y) * 0.34);
    drawCircuit(v, { x: p.left.x, y, w: p.left.w, h: sh }, s, phase);
    drawCurveChart(v, { x: p.left.x, y: y + sh + 8, w: p.left.w, h: p.bottom - y - sh - 8 }, s);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.5, 1], rowH: 24, mark: 3 });
    tail(v, p, y + h + 8, msg, curveShots(v));
  } else {
    const avail = p.limit - y;
    const sh = Math.min(130, avail * 0.22);
    drawCircuit(v, { x: p.left.x, y, w: p.left.w, h: sh }, s, phase);
    let yy = y + sh + 8;
    const ch = Math.max(128, Math.min(260, avail - sh - 8 - 7 * 19 - 8 - 90));
    drawCurveChart(v, { x: p.left.x, y: yy, w: p.left.w, h: ch }, s);
    yy += ch + 8;
    yy += table(v, p.left.x, yy, p.left.w, head, rows, { widths: [1.5, 1], rowH: 19, mark: 3 }) + 8;
    tail(v, p, yy, msg, curveShots(v));
  }
}

