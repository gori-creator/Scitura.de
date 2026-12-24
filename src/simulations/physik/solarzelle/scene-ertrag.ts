/** Ansicht „Ertrag“: Balkonkraftwerk und Dachanlage, Tagesgang, Jahr und Bilanz. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, axes, badColor, card, chips, dot, label, mainColor, okColor, say, table, title, warnColor, type Axes, type Message, type Tv, type View } from './common';
import { curve, legend } from './draw';
import { page, tail, type Shot } from './layout';
import { dayFlow, roundedBalance, saving, specificYield, yearEnergy, type Balance, type Plant, type YearEnergy } from './model';
import { MONTH_NAMES } from './scene-neigung';

export type Installation = 'balkon' | 'dach';
export type YieldChart = 'tag' | 'jahr' | 'winkel';

export interface YieldState {
  inst: Installation;
  plant: Plant;
  month: number;
  chart: YieldChart;
  /** Angenommene Preise in ct/kWh. */
  buy: number;
  feedIn: number;
  hidden: boolean;
}

const cache = new Map<string, YearEnergy>();
export function yearOf(p: Plant): YearEnergy {
  const key = [p.kwp, p.tilt, p.azimuth, p.limit, p.consumption, p.battery].join('/');
  let y = cache.get(key);
  if (!y) {
    if (cache.size > 60) cache.clear();
    y = yearEnergy(p);
    cache.set(key, y);
  }
  return y;
}

export const balanceOf = (s: YieldState): Balance => roundedBalance(yearOf(s.plant));

export function yieldRows(t: Pick<Tv, 'lang' | 'fmt'>, s: YieldState): string[][] {
  const b = balanceOf(s);
  const hide = (v: string): string => (s.hidden ? '?' : v);
  const kwh = (x: number): string => hide(`${t.fmt.num(x, 0)} kWh`);
  const pct = (part: number, whole: number): string => hide(whole > 0 ? `${t.fmt.fixed((part / whole) * 100, 0)} %` : '–');
  return [
    [say(t, 'Erzeugung im Jahr', 'yearly generation'), kwh(b.production)],
    [say(t, 'im Haus genutzt', 'used in the home'), kwh(b.used)],
    [say(t, 'ins Netz eingespeist', 'fed into the grid'), kwh(b.feed)],
    [say(t, 'Speicherverlust', 'storage loss'), kwh(b.loss)],
    [say(t, 'Netzbezug', 'drawn from the grid'), kwh(b.grid)],
    [say(t, 'Verbrauch', 'consumption'), kwh(b.consumption)],
    [say(t, 'Eigenverbrauchsquote', 'self-consumption share'), pct(b.used, b.production)],
    [say(t, 'Autarkiegrad', 'self-sufficiency'), pct(b.used, b.consumption)],
    [say(t, 'Ersparnis pro Jahr (Richtwert)', 'yearly saving (guide value)'), hide(`${t.fmt.num(Math.round(saving(b, s.buy, s.feedIn)), 0)} €`)],
  ];
}

export function yieldMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: YieldState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Vermute: Wie viel vom Strom verbraucht der Haushalt selbst?', 'Predict: how much of the electricity does the household use itself?') };
  const b = balanceOf(s);
  const kwpText = t.fmt.num(s.plant.kwp, 1);
  if (s.plant.limit > 0 && s.plant.kwp > s.plant.limit)
    return { tone: 'info', text: say(t, `${kwpText} kWp an ${t.fmt.num(s.plant.limit * 1000, 0)} W Wechselrichter: Mittagsspitzen werden abgeschnitten.`, `${kwpText} kWp on a ${t.fmt.num(s.plant.limit * 1000, 0)} W inverter: midday peaks are clipped.`) };
  if (b.production > b.consumption) return { tone: 'info', text: say(t, 'Die Anlage erzeugt im Jahr mehr als der Haushalt braucht. Trotzdem kommt im Winter Strom aus dem Netz.', 'Over the year the system produces more than the household needs. Still, in winter power comes from the grid.') };
  return { tone: 'info', text: say(t, 'kWp ist die Spitzenleistung bei Normbedingungen, kWh die Energie. Alle Zahlen sind Richtwerte eines Modelljahres.', 'kWp is the peak power under standard conditions, kWh the energy. All figures are guide values from a model year.') };
}

export function yieldShots(v: Pick<View, 'lang'>): Shot[] {
  return [
    { key: 'balkon', caption: say(v, 'Balkonkraftwerk', 'balcony solar system') },
    { key: 'dach', caption: say(v, 'Dachanlage', 'roof system') },
    { key: 'wechselrichter', caption: say(v, 'Wechselrichter', 'inverter') },
    { key: 'zaehler', caption: say(v, 'Stromzähler', 'electricity meter') },
    { key: 'speicher', caption: say(v, 'Batteriespeicher', 'battery storage') },
    { key: 'eauto', caption: say(v, 'E-Auto als Verbraucher', 'electric car as consumer') },
  ];
}

const niceMax = (x: number): number => {
  if (x <= 0) return 1;
  const m = 10 ** Math.floor(Math.log10(x));
  return Math.ceil((x * 1.2) / m) * m;
};

function bars(v: View, ax: Axes, values: readonly number[], color: string, offset: number, width: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  values.forEach((val, i) => {
    const x = ax.x(i + offset);
    const y = ax.y(val);
    g.fillRect(x, y, ax.x(width) - ax.x(0), ax.y(0) - y);
  });
  g.restore();
}

export function drawYieldChart(v: View, r: Rect, s: YieldState): void {
  card(v, r);
  const veil = (ax: Axes): void => label(v, '?', ax.area.x + ax.area.w / 2, ax.area.y + ax.area.h / 2, { size: 26, align: 'center', color: v.th.muted });
  if (s.chart === 'jahr') {
    const y = yearOf(s.plant);
    const max = niceMax(Math.max(...y.months.map((m) => Math.max(m.production, m.used + m.grid))));
    const ax = axes(v, r, { xMin: 0, xMax: 12, yMax: max, xLabel: say(v, 'Monat', 'month'), yLabel: say(v, 'Energie in kWh', 'energy in kWh'), xTicks: [0.5, 2.5, 4.5, 6.5, 8.5, 10.5] });
    // Achsenbeschriftung durch Monatsnamen ersetzen
    const g = v.g;
    g.save();
    g.fillStyle = v.th.bg;
    g.fillRect(ax.area.x - 8, ax.area.y + ax.area.h + 3, ax.area.w + 14, 18);
    g.restore();
    [1, 3, 5, 7, 9, 11].forEach((m) => label(v, String(m), ax.x(m - 0.5), ax.area.y + ax.area.h + 13, { align: 'center', color: v.th.muted, weight: 400 }));
    if (s.hidden) return veil(ax);
    bars(v, ax, y.months.map((m) => m.production), warnColor(v), 0.08, 0.42);
    bars(v, ax, y.months.map((m) => m.used + m.grid), withAlpha(mainColor(v), 0.8), 0.5, 0.42);
    legend(v, r, [{ text: say(v, 'erzeugt', 'generated'), color: warnColor(v) }, { text: say(v, 'verbraucht', 'consumed'), color: mainColor(v) }]);
    return;
  }
  if (s.chart === 'winkel') {
    const ax = axes(v, r, { xMin: 0, xMax: 90, yMax: 1200, xLabel: say(v, 'Neigung in °', 'tilt in °'), yLabel: say(v, 'kWh je kWp und Jahr', 'kWh per kWp and year'), xTicks: [0, 30, 60, 90] });
    if (s.hidden) return veil(ax);
    const make = (az: number): [number, number][] => Array.from({ length: 19 }, (_, k) => [k * 5, specificYield(k * 5, az)] as [number, number]);
    curve(v, ax, make(0), mainColor(v));
    curve(v, ax, make(90), altColor(v), 1.8, [6, 4]);
    curve(v, ax, make(180), badColor(v), 1.8, [2, 3]);
    dot(v, ax.x(s.plant.tilt), ax.y(specificYield(s.plant.tilt, s.plant.azimuth)), 6, badColor(v));
    legend(v, r, [{ text: say(v, 'Süd', 'south'), color: mainColor(v) }, { text: say(v, 'West', 'west'), color: altColor(v), dash: true }, { text: say(v, 'Nord', 'north'), color: badColor(v), dash: true }]);
    return;
  }
  // Tagesgang an einem klaren Tag (erster Tagestyp des Modells); mit Speicher darunter der Ladestand
  const flow = dayFlow(s.plant, s.month - 1, 1.7);
  const store = s.plant.battery > 0;
  const soc: Rect = { x: r.x, y: r.y + r.h - 96, w: r.w, h: 96 };
  const main: Rect = store ? { ...r, h: r.h - 100 } : r;
  const max = niceMax(Math.max(...flow.production, ...flow.load));
  const ax = axes(v, main, { xMin: 0, xMax: 24, yMax: max, xLabel: say(v, `Uhrzeit, klarer Tag im ${MONTH_NAMES.de[s.month - 1]}`, `hour, clear day in ${MONTH_NAMES.en[s.month - 1]}`), yLabel: say(v, 'Leistung in kW', 'power in kW'), xTicks: [0, 6, 12, 18, 24] });
  if (s.hidden) return veil(ax);
  const stair = (a: readonly number[]): [number, number][] => a.flatMap((val, h) => [[h, val], [h + 1, val]] as [number, number][]);
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(okColor(v), v.th.dark ? 0.35 : 0.22);
  flow.production.forEach((p, h) => {
    const u = Math.min(p, flow.load[h]!);
    g.fillRect(ax.x(h), ax.y(u), ax.x(1) - ax.x(0), ax.y(0) - ax.y(u));
  });
  g.restore();
  curve(v, ax, stair(flow.production), warnColor(v), 2.4);
  curve(v, ax, stair(flow.load), mainColor(v), 2);
  legend(v, main, [{ text: say(v, 'erzeugt', 'generated'), color: warnColor(v) }, { text: say(v, 'Verbrauch', 'load'), color: mainColor(v) }]);
  if (store) {
    const bx = axes(v, { x: soc.x, y: soc.y - 2, w: soc.w, h: soc.h + 14 }, { xMin: 0, xMax: 24, yMax: s.plant.battery, xLabel: '', yLabel: say(v, 'Ladestand des Speichers in kWh', 'battery charge in kWh'), xTicks: [0, 6, 12, 18, 24] });
    curve(v, bx, flow.soc.map((c, h) => [h + 1, c] as [number, number]), altColor(v), 2.2);
  }
}

export function drawYieldView(v: View, r: Rect, s: YieldState): void {
  title(v, say(v, 'Ertrag einer Anlage', 'Yield of a system'), r.w, `${v.fmt.num(s.plant.kwp, 1)} kWp`);
  let y = r.y + 30;
  const list = [
    { id: 'anl-balkon', label: say(v, 'Balkon', 'balcony'), active: s.inst === 'balkon' },
    { id: 'anl-dach', label: say(v, 'Dach', 'roof'), active: s.inst === 'dach' },
    { id: 'gr2-tag', label: say(v, 'Tag', 'day'), active: s.chart === 'tag' },
    { id: 'gr2-jahr', label: say(v, 'Jahr', 'year'), active: s.chart === 'jahr' },
    { id: 'gr2-winkel', label: say(v, 'Neigung', 'tilt'), active: s.chart === 'winkel' },
  ];
  y += chips(v, r.x + 8, y, r.w - 16, list, v.compact ? 5 : 5, 28) + 8;
  const p = page(v, r, y);
  const head = [say(v, 'Jahresbilanz', 'yearly balance'), say(v, 'Wert', 'Value')];
  const rows = yieldRows(v, s);
  if (p.wide) {
    drawYieldChart(v, { x: p.left.x, y, w: p.left.w, h: p.bottom - y }, s);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.7, 1], rowH: 24 });
    tail(v, p, y + h + 8, yieldMessage(v, s), yieldShots(v));
  } else {
    const avail = p.limit - y;
    const ch = Math.max(150, Math.min(280, avail - 10 * 18 - 8 - 80));
    drawYieldChart(v, { x: p.left.x, y, w: p.left.w, h: ch }, s);
    let yy = y + ch + 8;
    yy += table(v, p.left.x, yy, p.left.w, head, rows, { widths: [1.7, 1], rowH: 18 }) + 8;
    tail(v, p, yy, yieldMessage(v, s), yieldShots(v));
  }
}
