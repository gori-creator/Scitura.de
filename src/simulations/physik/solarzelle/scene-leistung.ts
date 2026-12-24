/** Ansicht „Größte Leistung“: P-U-Kurve, Füllfaktor, Temperatur und Licht. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, axes, badColor, card, chips, dot, label, mainColor, okColor, say, table, title, type Message, type Tv, type View } from './common';
import { curve, decimals, legend, shown } from './draw';
import { page, tail, type Shot } from './layout';
import { efficiency, fillFactor, maxPowerPoint, moduleCurrent, moduleOf, openVoltage, photoCurrent, G_STC, T_STC, type Conditions, type ModuleId } from './model';

export type PowerChart = 'pu' | 'ff' | 'temp' | 'licht';
export interface PowerState {
  type: ModuleId;
  G: number;
  celsius: number;
  chart: PowerChart;
  hidden: boolean;
}

export const conditionsOf = (s: PowerState): Conditions => ({ module: moduleOf(s.type), G: s.G, celsius: s.celsius });

export function powerRows(t: Pick<Tv, 'lang' | 'fmt'>, s: PowerState): string[][] {
  const c = conditionsOf(s);
  const dach = s.type === 'dach';
  const d = decimals(dach);
  const m = maxPowerPoint(c);
  const w = shown(t, m, dach);
  const hide = (x: string): string => (s.hidden ? '?' : x);
  return [
    [say(t, 'Leerlaufspannung U_L', 'Open-circuit voltage U_oc'), hide(`${t.fmt.fixed(openVoltage(c), d.U)} V`)],
    [say(t, 'Kurzschlussstrom I_K', 'Short-circuit current I_sc'), hide(`${t.fmt.fixed(photoCurrent(c.module, s.G), d.I)} A`)],
    [say(t, 'Spannung U_{MPP}', 'Voltage U_{MPP}'), hide(`${w.U} V`)],
    [say(t, 'Strom I_{MPP}', 'Current I_{MPP}'), hide(`${w.I} A`)],
    [say(t, 'Größte Leistung P_{MPP}', 'Maximum power P_{MPP}'), hide(`${w.P} W`)],
    [say(t, 'Widerstand U/I im MPP', 'Resistance U/I at MPP'), hide(m.I > 0 ? `${t.fmt.fixed(m.U / m.I, 2)} Ω` : '–')],
    [say(t, 'Füllfaktor', 'Fill factor'), hide(s.G > 0 ? t.fmt.fixed(fillFactor(c), 2) : '–')],
    [say(t, 'Wirkungsgrad der Zellen', 'Cell efficiency'), hide(s.G > 0 ? `${t.fmt.fixed(efficiency(c) * 100, 1)} %` : '–')],
  ];
}

/** Änderung der größten Leistung gegenüber 25 °C bei gleicher Bestrahlung, in Prozent. */
export function temperatureChange(s: PowerState): number {
  const c = conditionsOf(s);
  const ref = maxPowerPoint({ ...c, celsius: T_STC }).P;
  return ref > 0 ? (maxPowerPoint(c).P / ref - 1) * 100 : 0;
}

export function powerMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: PowerState): Message {
  if (s.G <= 0) return { tone: 'no', text: say(t, 'Ohne Licht gibt es keine Leistung.', 'Without light there is no power.') };
  if (s.hidden) return { tone: 'info', text: say(t, 'Vermute: Wo liegt das Maximum der Leistung, und was ändern Wärme und Licht?', 'Predict: where is the power maximum, and what do heat and light change?') };
  if (s.chart === 'ff') return { tone: 'info', text: say(t, 'Füllfaktor: Fläche U_{MPP} · I_{MPP} geteilt durch die Fläche U_L · I_K. Ein Rechteck unter der Kennlinie füllt nie alles.', 'Fill factor: area U_{MPP} · I_{MPP} divided by the area U_oc · I_sc. A rectangle under the curve never fills everything.') };
  if (s.chart === 'licht') return { tone: 'info', text: say(t, 'Der Kurzschlussstrom wächst proportional zum Licht, die Leerlaufspannung nur wenig (logarithmisch).', 'The short-circuit current grows in proportion to the light, the open-circuit voltage only slightly (logarithmically).') };
  if (s.chart === 'temp' || s.celsius !== T_STC) {
    const q = temperatureChange(s);
    const txt = say(t, `Bei ${t.fmt.num(s.celsius, 0)} °C ändert sich P_{MPP} gegenüber 25 °C um ${q > 0 ? '+' : ''}${t.fmt.fixed(q, 1)} %. Wärmer heißt weniger Leistung.`, `At ${t.fmt.num(s.celsius, 0)} °C, P_{MPP} changes by ${q > 0 ? '+' : ''}${t.fmt.fixed(q, 1)} % compared with 25 °C. Warmer means less power.`);
    return { tone: q < -0.05 ? 'no' : 'info', text: txt };
  }
  return { tone: 'info', text: say(t, 'Weder Kurzschluss noch Leerlauf liefern Leistung. Dazwischen liegt der Punkt größter Leistung (MPP).', 'Neither short circuit nor open circuit delivers power. In between lies the maximum power point (MPP).') };
}

export function powerShots(v: Pick<View, 'lang'>): Shot[] {
  return [
    { key: 'panel', caption: say(v, 'Solarpark: Regler suchen den MPP', 'solar park: trackers find the MPP') },
    { key: 'wechselrichter', caption: say(v, 'Wechselrichter mit MPP-Regler', 'inverter with MPP tracker') },
    { key: 'thermometer', caption: say(v, 'Zellen werden in der Sonne warm', 'cells get warm in the sun') },
    { key: 'sonne', caption: say(v, 'Normbedingung: 1000 W/m²', 'standard condition: 1000 W/m²') },
    { key: 'ladegeraet', caption: say(v, 'Laderegler', 'charge controller') },
  ];
}

function ranges(s: PowerState): { u: number; i: number; p: number } {
  const module = moduleOf(s.type);
  const cold = { module, G: G_STC, celsius: -20 };
  return { u: openVoltage(cold) * 1.04, i: photoCurrent(module, G_STC) * 1.16, p: maxPowerPoint(cold).P * 1.12 };
}

const pu = (c: Conditions): [number, number][] => {
  const voc = openVoltage(c);
  return Array.from({ length: 121 }, (_, k) => {
    const U = voc * (1 - (1 - k / 120) ** 2);
    return [U, Math.max(0, U * moduleCurrent(U, c))] as [number, number];
  });
};

export function drawPowerChart(v: View, r: Rect, s: PowerState): void {
  card(v, r);
  const c = conditionsOf(s);
  const max = ranges(s);
  const veil = (area: Rect): void => label(v, '?', area.x + area.w / 2, area.y + area.h / 2, { size: 26, align: 'center', color: v.th.muted });
  if (s.chart === 'temp') {
    const ax = axes(v, r, { xMin: -20, xMax: 75, yMax: max.p, xLabel: say(v, 'Zelltemperatur in °C', 'cell temperature in °C'), yLabel: say(v, 'P_{MPP} in W', 'P_{MPP} in W'), xTicks: [-20, 0, 25, 50, 75] });
    if (s.hidden) return veil(ax.area);
    const pts = Array.from({ length: 39 }, (_, k) => [-20 + k * 2.5, maxPowerPoint({ ...c, celsius: -20 + k * 2.5 }).P] as [number, number]);
    curve(v, ax, pts, mainColor(v));
    dot(v, ax.x(T_STC), ax.y(maxPowerPoint({ ...c, celsius: T_STC }).P), 4, okColor(v));
    dot(v, ax.x(s.celsius), ax.y(maxPowerPoint(c).P), 6, badColor(v));
    return;
  }
  if (s.chart === 'licht') {
    const ax = axes(v, r, { xMax: 1000, yMax: 120, xLabel: say(v, 'Bestrahlungsstärke E in W/m²', 'irradiance E in W/m²'), yLabel: say(v, '% des Wertes bei 1000 W/m²', '% of value at 1000 W/m²') });
    if (s.hidden) return veil(ax.area);
    const module = c.module;
    const ref = { ...c, G: G_STC };
    const xs = Array.from({ length: 101 }, (_, k) => k * 10);
    curve(v, ax, xs.map((G) => [G, (photoCurrent(module, G) / photoCurrent(module, G_STC)) * 100]), mainColor(v));
    curve(v, ax, xs.map((G) => [G, (openVoltage({ ...c, G }) / openVoltage(ref)) * 100]), altColor(v));
    dot(v, ax.x(s.G), ax.y((photoCurrent(module, s.G) / photoCurrent(module, G_STC)) * 100), 5, mainColor(v));
    dot(v, ax.x(s.G), ax.y((openVoltage(c) / openVoltage(ref)) * 100), 5, altColor(v));
    legend(v, r, [{ text: say(v, 'I_K', 'I_sc'), color: mainColor(v) }, { text: say(v, 'U_L', 'U_oc'), color: altColor(v) }]);
    return;
  }
  if (s.chart === 'ff') {
    const ax = axes(v, r, { xMax: max.u, yMax: max.i, xLabel: say(v, 'Spannung U in V', 'voltage U in V'), yLabel: say(v, 'Stromstärke I in A', 'current I in A') });
    if (s.hidden) return veil(ax.area);
    const m = maxPowerPoint(c);
    const voc = openVoltage(c);
    const isc = photoCurrent(c.module, s.G);
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(okColor(v), v.th.dark ? 0.3 : 0.18);
    g.fillRect(ax.x(0), ax.y(m.I), ax.x(m.U) - ax.x(0), ax.y(0) - ax.y(m.I));
    g.strokeStyle = altColor(v);
    g.lineWidth = 2;
    g.setLineDash([6, 4]);
    g.strokeRect(ax.x(0), ax.y(isc), ax.x(voc) - ax.x(0), ax.y(0) - ax.y(isc));
    g.restore();
    curve(v, ax, Array.from({ length: 121 }, (_, k) => {
      const U = voc * (1 - (1 - k / 120) ** 2);
      return [U, moduleCurrent(U, c)] as [number, number];
    }), mainColor(v));
    dot(v, ax.x(m.U), ax.y(m.I), 6, badColor(v));
    if (s.G > 0) {
      label(v, 'MPP', ax.x(m.U) - 8, ax.y(m.I) + 16, { align: 'right' });
      label(v, say(v, 'U_L · I_K', 'U_oc · I_sc'), ax.x(voc) - 4, Math.max(ax.area.y + 8, ax.y(isc) - 10), { align: 'right', color: altColor(v) });
    }
    return;
  }
  const ax = axes(v, r, { xMax: max.u, yMax: max.p, xLabel: say(v, 'Spannung U in V', 'voltage U in V'), yLabel: say(v, 'Leistung P in W', 'power P in W') });
  if (s.hidden) return veil(ax.area);
  const ref = { ...c, G: G_STC, celsius: T_STC };
  const differs = s.G !== G_STC || s.celsius !== T_STC;
  if (differs) curve(v, ax, pu(ref), v.th.muted, 1.6, [5, 4]);
  if (s.G > 0) curve(v, ax, pu(c), mainColor(v));
  const m = maxPowerPoint(c);
  if (s.G > 0) {
    dot(v, ax.x(m.U), ax.y(m.P), 6, badColor(v));
    label(v, 'MPP', ax.x(m.U), ax.y(m.P) - 14, { align: 'center', color: badColor(v) });
  }
  if (differs) legend(v, r, [{ text: say(v, 'jetzt', 'now'), color: mainColor(v) }, { text: say(v, 'Norm', 'standard'), color: v.th.muted, dash: true }]);
}

export function drawPowerView(v: View, r: Rect, s: PowerState): void {
  title(v, say(v, 'Größte Leistung (MPP)', 'Maximum power (MPP)'), r.w, `${v.fmt.num(s.G, 0)} W/m², ${v.fmt.num(s.celsius, 0)} °C`);
  let y = r.y + 30;
  const list = [
    { id: 'gr-pu', label: say(v, 'P über U', 'P against U'), active: s.chart === 'pu' },
    { id: 'gr-ff', label: say(v, 'Füllfaktor', 'fill factor'), active: s.chart === 'ff' },
    { id: 'gr-temp', label: say(v, 'Temperatur', 'temperature'), active: s.chart === 'temp' },
    { id: 'gr-licht', label: say(v, 'Licht', 'light'), active: s.chart === 'licht' },
  ];
  y += chips(v, r.x + 8, y, r.w - 16, list, v.compact ? 4 : 4, 28) + 8;
  const p = page(v, r, y);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  const rows = powerRows(v, s);
  if (p.wide) {
    drawPowerChart(v, { x: p.left.x, y, w: p.left.w, h: p.bottom - y }, s);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.6, 1], rowH: 24, mark: 4 });
    tail(v, p, y + h + 8, powerMessage(v, s), powerShots(v));
  } else {
    const avail = p.limit - y;
    const ch = Math.max(128, Math.min(300, avail - 9 * 19 - 8 - 90));
    drawPowerChart(v, { x: p.left.x, y, w: p.left.w, h: ch }, s);
    let yy = y + ch + 8;
    yy += table(v, p.left.x, yy, p.left.w, head, rows, { widths: [1.6, 1], rowH: 19, mark: 4 }) + 8;
    tail(v, p, yy, powerMessage(v, s), powerShots(v));
  }
}
