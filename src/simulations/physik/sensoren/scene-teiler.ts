/** Ansicht „Spannungsteiler“: Schaltung mit Schaltzeichen, Spannungen, Vertauschen und Belastung. */
import type { Rect } from '../../../sim-core';
import { axes, columns, banner, chips, dot, formula, line, mainColor, okColor, polyline, say, table, text, title, warnColor, type Message, type View } from './common';
import { BODY, instrument, node, resistor, voltageArrow, wire, type Symbol } from './circuit';
import { dividerOutput, LOADS, sensorResistance, shownVoltages, solve, type Circuit, type LoadKey, type Position, type SensorKind } from './model';
import { photoGrid } from './tiles';

export interface DividerState {
  kind: SensorKind;
  T: number;
  lg: number;
  /** Festwiderstand in Ω. */
  rFixed: number;
  position: Position;
  U: number;
  load: LoadKey;
  hidden: boolean;
}

export const circuitOf = (s: DividerState): Circuit => ({ U: s.U, rSensor: sensorResistance(s.kind, s.T, s.lg), rFixed: s.rFixed, position: s.position, load: LOADS[s.load] });

const kohm = (v: Pick<View, 'fmt'>, r: number): string => `${v.fmt.fixed(r / 1000, 2)} kΩ`;
export const loadName = (v: Pick<View, 'lang' | 'fmt'>, k: LoadKey): string =>
  k === 'none' ? say(v, 'keine Last', 'no load') : k === 'm10' ? say(v, 'Messgerät 10 MΩ', 'meter 10 MΩ') : `${v.fmt.num(LOADS[k] / 1000, 0)} kΩ`;

/** Zeilen der Tabelle: Bauteil, Widerstand, Spannung. */
export function dividerRows(v: Pick<View, 'lang' | 'fmt'>, s: DividerState): string[][] {
  const c = circuitOf(s);
  const d = solve(c);
  const u = shownVoltages(s.U, d.u2);
  const q = (x: string): string => (s.hidden ? '?' : x);
  const sensorTop = s.position === 'oben';
  const rows = [
    [say(v, sensorTop ? 'oben: Sensor' : 'oben: fest', sensorTop ? 'top: sensor' : 'top: fixed'), kohm(v, sensorTop ? c.rSensor : s.rFixed), q(`${v.fmt.fixed(u.u1, 2)} V`)],
    [say(v, sensorTop ? 'unten: fest' : 'unten: Sensor', sensorTop ? 'bottom: fixed' : 'bottom: sensor'), kohm(v, sensorTop ? s.rFixed : c.rSensor), q(`${v.fmt.fixed(u.u2, 2)} V`)],
  ];
  if (s.load !== 'none') rows.push([say(v, 'unten mit Last', 'bottom with load'), kohm(v, d.r2eff), q(`${v.fmt.fixed(u.u2, 2)} V`)]);
  rows.push([say(v, 'zusammen', 'total'), '', `${v.fmt.fixed(s.U, 2)} V`]);
  return rows;
}

export function dividerMessage(v: Pick<View, 'lang' | 'fmt'>, s: DividerState): Message {
  const c = circuitOf(s);
  const d = solve(c);
  if (s.hidden) return { tone: 'info', text: say(v, 'Überlege zuerst: Welcher Widerstand bekommt den größeren Anteil der Spannung?', 'Think first: which resistor gets the larger share of the voltage?') };
  if (s.load !== 'none') {
    const free = dividerOutput(c.U, s.position === 'oben' ? c.rSensor : c.rFixed, s.position === 'oben' ? c.rFixed : c.rSensor);
    const lost = free - d.u2;
    const small = lost < 0.005;
    return {
      tone: small ? 'ok' : 'no',
      text: small
        ? say(v, `Die Last ist viel größer als der Widerstand: Die Spannung bleibt bei ${v.fmt.fixed(d.u2, 2)} V.`, `The load is much larger than the resistor: the voltage stays at ${v.fmt.fixed(d.u2, 2)} V.`)
        : say(v, `Belastet: unten nur noch ${v.fmt.fixed(d.u2, 2)} V statt ${v.fmt.fixed(free, 2)} V, weil die Last parallel liegt.`, `Loaded: only ${v.fmt.fixed(d.u2, 2)} V instead of ${v.fmt.fixed(free, 2)} V at the bottom, because the load is in parallel.`),
    };
  }
  const up = s.position === 'oben';
  const warmer = s.kind === 'ntc' ? say(v, 'Wärmer', 'warmer') : say(v, 'Heller', 'brighter');
  return {
    tone: 'info',
    text: say(v, `${warmer}: Der Sensorwiderstand sinkt, die Spannung unten ${up ? 'steigt' : 'fällt'}. Vertauschen kehrt die Richtung um.`, `${warmer}: the sensor resistance drops, the bottom voltage ${up ? 'rises' : 'falls'}. Swapping reverses the direction.`),
  };
}

/** Schaltung in der Fläche r; `flow` (0…1) bewegt Punkte als Strom. */
function drawCircuit(v: View, r: Rect, s: DividerState, flow: number): void {
  const c = circuitOf(s);
  const d = solve(c);
  const u = shownVoltages(s.U, d.u2);
  const top = r.y + 22;
  const bottom = r.y + r.h - 20;
  const x = r.x + Math.min(96, r.w * 0.3);
  const mid = (top + bottom) / 2;
  const y1 = (top + mid) / 2;
  const y2 = (mid + bottom) / 2;
  const left = r.x + 12;
  const loadX = x + Math.min(100, r.w * 0.27);
  wire(v, [[left, top], [x, top], [x, y1 - BODY.h]]);
  wire(v, [[x, y1 + BODY.h], [x, y2 - BODY.h]]);
  wire(v, [[x, y2 + BODY.h], [x, bottom], [left, bottom]]);
  text(v, `+${v.fmt.num(s.U, 1)} V`, left, top - 8, { size: 13, weight: 700 });
  text(v, '0 V', left, bottom + 16, { size: 13, weight: 700 });
  const sensorSym: Symbol = s.kind;
  const topSym: Symbol = s.position === 'oben' ? sensorSym : 'fest';
  const botSym: Symbol = s.position === 'oben' ? 'fest' : sensorSym;
  resistor(v, x, y1, topSym);
  resistor(v, x, y2, botSym);
  node(v, x, mid);
  // Ausgang
  const hasLoad = s.load !== 'none';
  wire(v, hasLoad ? [[x, mid], [loadX, mid], [loadX, y2 - BODY.h]] : [[x, mid], [loadX, mid]]);
  if (hasLoad) {
    node(v, loadX, mid);
    node(v, x, bottom);
    wire(v, [[loadX, y2 + BODY.h], [loadX, bottom], [x, bottom]]);
    resistor(v, loadX, y2, 'fest');
    text(v, say(v, 'Last', 'load'), loadX + BODY.w + 4, y2 + BODY.h + 2, { size: 12, color: v.th.muted });
  } else instrument(v, loadX + 13, mid, 'V');
  // Spannungspfeile rechts neben den Widerständen
  const ux = x + BODY.w + 12;
  const show = (val: number): string => (s.hidden ? '?' : `${v.fmt.fixed(val, 2)} V`);
  voltageArrow(v, ux, y1 - BODY.h, y1 + BODY.h, `U₁ = ${show(u.u1)}`, warnColor(v));
  if (hasLoad) voltageArrow(v, loadX + BODY.w + 8, y2 - BODY.h, y2 + BODY.h - 14, show(u.u2), okColor(v));
  else voltageArrow(v, ux, y2 - BODY.h, y2 + BODY.h, `U₂ = ${show(u.u2)}`, okColor(v));
  // Strom
  const col = mainColor(v);
  for (let k = 0; k < 5; k++) {
    const t = (flow + k / 5) % 1;
    const yy = top + t * (bottom - top);
    if (Math.abs(yy - y1) > BODY.h + 3 && Math.abs(yy - y2) > BODY.h + 3 && Math.abs(yy - mid) > 6) dot(v, x, yy, 2.8, col);
  }
}

function drawChart(v: View, r: Rect, s: DividerState): void {
  const ntc = s.kind === 'ntc';
  const a = axes(
    v,
    r,
    ntc ? { min: -20, max: 100, label: say(v, 'ϑ in °C', 'ϑ in °C') } : { min: 0.1, max: 10000, log: true, label: say(v, 'E in lx', 'E in lx') },
    { min: 0, max: s.U, label: say(v, 'U₂ in V', 'U₂ in V') },
  );
  const at = (q: number, load: number): number => {
    const rs = sensorResistance(s.kind, q, Math.log10(q));
    return s.position === 'oben' ? dividerOutput(s.U, rs, s.rFixed, load) : dividerOutput(s.U, s.rFixed, rs, load);
  };
  const xs = Array.from({ length: 101 }, (_, i) => (ntc ? -20 + i * 1.2 : 10 ** (-1 + (i / 100) * 5)));
  if (s.load !== 'none') polyline(v, xs.map((q) => [a.x(q), a.y(at(q, Infinity))] as const), v.th.muted, 1.6, [6, 4]);
  if (!s.hidden) {
    polyline(v, xs.map((q) => [a.x(q), a.y(at(q, LOADS[s.load]))] as const), okColor(v), 2.6);
    const q = ntc ? s.T : 10 ** s.lg;
    dot(v, a.x(q), a.y(at(q, LOADS[s.load])), 6, warnColor(v));
  }
}

export function drawDivider(v: View, r: Rect, s: DividerState, flow: number): void {
  title(v, say(v, 'Spannungsteiler: aus Widerstand wird Spannung', 'Voltage divider: resistance becomes voltage'), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: 'pos-oben', label: say(v, 'Sensor oben', 'sensor on top'), active: s.position === 'oben' },
      { id: 'pos-unten', label: say(v, 'Sensor unten', 'sensor at bottom'), active: s.position === 'unten' },
    ],
    2,
    30,
  ) + 8;
  const col = columns(v, r, y, 0.48);
  const circuitH = col.wide ? 300 : 210;
  drawCircuit(v, { x: col.left.x, y, w: col.left.w, h: circuitH }, s, flow);
  let cy = y + circuitH + 6;
  const rect = col.wide ? col.right : col.left;
  let ry = col.wide ? y : cy;
  const head = [say(v, 'Widerstand', 'resistor'), 'R', 'U'];
  ry += table(v, rect.x, ry, rect.w, head, dividerRows(v, s), { widths: [1.3, 1, 1], rowH: v.compact ? 19 : 22 }) + 8;
  const message = dividerMessage(v, s);
  if (col.wide) {
    // Formel unter der Schaltung
    const parts = ['U₂ = U ·', ['R₂', 'R₁ + R₂'] as const];
    cy += formula(v, col.left.x + 6, cy, parts, { size: 14 }) + 4;
    if (s.load !== 'none') {
      line(v, say(v, 'mit Last: R₂ ersetzt durch R₂ parallel zur Last', 'with load: R₂ replaced by R₂ in parallel with the load'), col.left.x + 6, cy + 12, col.left.w - 12, { size: 12, color: v.th.muted });
      cy += 20;
    }
    photoGrid(v, col.left.x, cy + 4, col.left.w, r.y + r.h - 6, shots(v, s), 170);
    ry += banner(v, rect.x, ry, rect.w, message) + 8;
    drawChart(v, { x: rect.x, y: ry, w: rect.w, h: r.y + r.h - 8 - ry }, s);
    return;
  }
  ry += banner(v, rect.x, ry, rect.w, message) + 6;
  const room = r.y + r.h - 6 - ry - 126;
  if (room >= 150) {
    drawChart(v, { x: rect.x, y: ry, w: rect.w, h: Math.min(190, room) }, s);
    ry += Math.min(190, room) + 6;
  }
  photoGrid(v, rect.x, ry, rect.w, r.y + r.h - 6, shots(v, s).slice(0, 3), 150);
}

function shots(v: Pick<View, 'lang'>, s: DividerState) {
  return [
    s.kind === 'ntc' ? { key: 'ntc' as const, caption: say(v, 'Heißleiter', 'thermistor') } : { key: 'ldr' as const, caption: say(v, 'Fotowiderstand', 'photoresistor') },
    { key: 'widerstand' as const, caption: say(v, 'Festwiderstand', 'fixed resistor') },
    { key: 'steckbrett' as const, caption: say(v, 'Aufbau auf dem Steckbrett', 'breadboard set-up') },
    { key: 'messgeraet' as const, caption: say(v, 'Messgerät', 'meter') },
  ];
}
