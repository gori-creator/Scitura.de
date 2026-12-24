/** Ansicht „Kennlinien“: Heißleiter, Platinfühler und Fotowiderstand. */
import type { Rect } from '../../../sim-core';
import { axes, box, chips, dot, mainColor, okColor, polyline, say, table, title, warnColor, type Message, type View } from './common';
import { resistor, wire, BODY, type Symbol } from './circuit';
import { page, tail } from './layout';
import { ldrResistance, ntcResistance, ntcSlope, ptResistance, ptSlope } from './model';

export type Curve = 'ntc' | 'pt' | 'ldr';
export const curveOf = (v: unknown): Curve => (v === 'pt' || v === 'ldr' ? v : 'ntc');

export interface CurveState {
  s: Curve;
  T: number;
  lg: number;
  /** Zum Vergleich eine Gerade (falsche Vorstellung „linear“) einzeichnen. */
  lin: boolean;
  hidden: boolean;
}

/** Temperaturen bzw. Beleuchtungsstärken der Tabelle. */
export const TABLE_T = [0, 25, 50, 75, 100] as const;
export const TABLE_E = [1, 10, 100, 1000, 10000] as const;

/** Vergleichsgerade des Heißleiters durch die Werte bei 0 °C und 100 °C in kΩ. */
export const straightLine = (t: number): number => {
  const a = ntcResistance(0) / 1000;
  const b = ntcResistance(100) / 1000;
  return a + ((b - a) * t) / 100;
};

/** Widerstand der gewählten Kennlinie an der aktuellen Stelle: kΩ (NTC, LDR) bzw. Ω (PT100). */
export const currentResistance = (s: CurveState): number => (s.s === 'ntc' ? ntcResistance(s.T) / 1000 : s.s === 'pt' ? ptResistance(s.T) : ldrResistance(10 ** s.lg) / 1000);

export function curveTable(v: Pick<View, 'lang' | 'fmt'>, s: CurveState): { head: string[]; rows: string[][] } {
  const f = v.fmt;
  const q = (x: string): string => (s.hidden ? '?' : x);
  if (s.s === 'ldr')
    return {
      head: [say(v, 'E in lx', 'E in lx'), 'R in kΩ'],
      rows: TABLE_E.map((e) => [f.num(e, 0), q(f.fixed(ldrResistance(e) / 1000, 2))]),
    };
  if (s.s === 'pt')
    return { head: [say(v, 'ϑ in °C', 'ϑ in °C'), 'R in Ω'], rows: TABLE_T.map((t) => [f.num(t, 0), q(f.fixed(ptResistance(t), 2))]) };
  const head = ['ϑ in °C', 'R in kΩ'];
  if (s.lin) head.push(say(v, 'Gerade in kΩ', 'line in kΩ'));
  return {
    head,
    rows: TABLE_T.map((t) => [f.num(t, 0), q(f.fixed(ntcResistance(t) / 1000, 2)), ...(s.lin ? [q(f.fixed(straightLine(t), 2))] : [])]),
  };
}

export function curveMessage(v: Pick<View, 'lang' | 'fmt'>, s: CurveState): Message {
  const f = v.fmt;
  const R = s.hidden ? '?' : f.fixed(currentResistance(s), 2);
  if (s.s === 'ntc') {
    const rel = s.hidden ? '?' : f.fixed((ntcSlope(s.T) / ntcResistance(s.T)) * 100, 1);
    if (s.lin)
      return {
        tone: 'no',
        text: say(v, `Die Gerade ist falsch: Bei 50 °C läge sie bei ${f.fixed(straightLine(50), 1)} kΩ, der Heißleiter hat aber ${f.fixed(ntcResistance(50) / 1000, 1)} kΩ.`, `The straight line is wrong: at 50 °C it gives ${f.fixed(straightLine(50), 1)} kΩ, but the thermistor has ${f.fixed(ntcResistance(50) / 1000, 1)} kΩ.`),
      };
    return {
      tone: 'info',
      text: say(v, `Heißleiter: wärmer heißt kleinerer Widerstand. Bei ${f.num(s.T, 0)} °C: ${R} kΩ, Änderung ${rel} % je Grad.`, `Thermistor: warmer means less resistance. At ${f.num(s.T, 0)} °C: ${R} kΩ, change ${rel} % per degree.`),
    };
  }
  if (s.s === 'pt') {
    const slope = s.hidden ? '?' : f.fixed(ptSlope(s.T), 2);
    return {
      tone: 'info',
      text: say(v, `Platinfühler PT100: wärmer heißt größerer Widerstand, fast gleichmäßig. Bei ${f.num(s.T, 0)} °C: ${R} Ω, je Grad +${slope} Ω.`, `Platinum probe PT100: warmer means more resistance, almost uniformly. At ${f.num(s.T, 0)} °C: ${R} Ω, +${slope} Ω per degree.`),
    };
  }
  const e = f.num(10 ** s.lg, s.lg < 1 ? 2 : 0);
  return {
    tone: 'info',
    text: say(v, `Fotowiderstand: heller heißt kleinerer Widerstand. Bei ${e} lx: etwa ${R} kΩ. Die Werte sind Richtwerte mit großer Streuung.`, `Photoresistor: brighter means less resistance. At ${e} lx: about ${R} kΩ. These are rough values with large scatter.`),
  };
}

export const SYMBOL_OF: Record<Curve, Symbol> = { ntc: 'ntc', pt: 'pt', ldr: 'ldr' };

/** Schaltzeichen mit zwei Anschlüssen in einer kleinen Fläche. */
export function symbolBox(v: View, r: Rect, kind: Symbol): void {
  box(v, r);
  const cx = r.x + r.w / 2 + 8;
  const cy = r.y + r.h / 2 - 5;
  wire(v, [[cx, r.y + 4], [cx, cy - BODY.h]]);
  wire(v, [[cx, cy + BODY.h], [cx, r.y + r.h - 4]]);
  resistor(v, cx, cy, kind);
}

function drawChart(v: View, r: Rect, s: CurveState): void {
  const col = mainColor(v);
  if (s.s === 'ldr') {
    const a = axes(v, r, { min: 0.1, max: 10000, log: true, label: say(v, 'Beleuchtungsstärke E in lx', 'illuminance E in lx') }, { min: 0.01, max: 1000, log: true, label: 'R in kΩ' });
    const pts = Array.from({ length: 101 }, (_, i) => {
      const e = 10 ** (-1 + (i / 100) * 5);
      return [a.x(e), a.y(ldrResistance(e) / 1000)] as const;
    });
    polyline(v, pts, col, 2.6);
    if (!s.hidden) dot(v, a.x(10 ** s.lg), a.y(ldrResistance(10 ** s.lg) / 1000), 6, warnColor(v));
    return;
  }
  const pt = s.s === 'pt';
  const fn = (t: number): number => (pt ? ptResistance(t) : ntcResistance(t) / 1000);
  const a = axes(v, r, { min: -20, max: 100, label: say(v, 'Temperatur ϑ in °C', 'temperature ϑ in °C') }, pt ? { min: 90, max: 140, label: 'R in Ω' } : { min: 0, max: 110, label: 'R in kΩ' });
  if (s.lin && !pt) {
    polyline(v, [[a.x(0), a.y(straightLine(0))], [a.x(100), a.y(straightLine(100))]], okColor(v), 2, [7, 5]);
  }
  polyline(v, Array.from({ length: 121 }, (_, i) => [a.x(-20 + i), a.y(fn(-20 + i))] as const), col, 2.6);
  if (!s.hidden) dot(v, a.x(s.T), a.y(fn(s.T)), 6, warnColor(v));
}

export function drawCurve(v: View, r: Rect, s: CurveState): void {
  title(v, say(v, 'Kennlinien: Widerstand hängt von der Umgebung ab', 'Characteristics: resistance and surroundings'), r.w);
  let y = r.y + 30;
  const list = [
    { id: 's-ntc', label: say(v, 'Heißleiter', 'thermistor'), active: s.s === 'ntc' },
    { id: 's-pt', label: 'PT100', active: s.s === 'pt' },
    { id: 's-ldr', label: say(v, 'Fotowiderstand', 'photoresistor'), active: s.s === 'ldr' },
  ];
  const symW = 70;
  // Am Handy stehen die drei Knöpfe über die ganze Breite, das Schaltzeichen darunter.
  const listW = v.compact ? r.w - 16 : r.w - 28 - symW;
  chips(v, r.x + 8, v.compact ? y : y + 12, listW, list, 3, v.compact ? 34 : 40);
  const symY = v.compact ? y + 40 : y;
  symbolBox(v, { x: r.x + r.w - 8 - symW, y: symY, w: symW, h: 82 }, SYMBOL_OF[s.s]);
  if (s.s === 'ntc')
    chips(v, r.x + 8, v.compact ? symY + 26 : y + 58, r.w - 28 - symW, [{ id: `lin-${s.lin ? 0 : 1}`, label: say(v, s.lin ? 'Gerade ausblenden' : 'Ist sie eine Gerade?', s.lin ? 'hide the line' : 'is it a straight line?'), active: s.lin }], 1, 30);
  y = symY + 90;
  const p = page(v, r, y);
  const h = p.wide ? p.limit - y - 4 : 230;
  drawChart(v, { x: p.left.x, y, w: p.left.w, h }, s);
  let ty = p.wide ? y : y + h + 8;
  const t = curveTable(v, s);
  const rect = p.wide ? p.right : p.left;
  ty += table(v, rect.x, ty, rect.w, t.head, t.rows, { rowH: v.compact ? 19 : 22 }) + 8;
  const shots =
    s.s === 'ntc'
      ? [
          { key: 'ntc' as const, caption: say(v, 'Heißleiter', 'thermistor') },
          { key: 'fieber' as const, caption: say(v, 'Fieberthermometer', 'fever thermometer') },
          { key: 'wasserkocher' as const, caption: say(v, 'Wasserkocher', 'kettle') },
          { key: 'heizluefter' as const, caption: say(v, 'Heizlüfter', 'fan heater') },
        ]
      : s.s === 'pt'
        ? [
            { key: 'pt100' as const, caption: say(v, 'Platinfühler', 'platinum probe') },
            { key: 'thermometer' as const, caption: say(v, 'Thermometer', 'thermometer') },
            { key: 'buegeleisen' as const, caption: say(v, 'Bügeleisen', 'iron') },
            { key: 'kuehlschrank' as const, caption: say(v, 'Kühlschrank', 'fridge') },
          ]
        : [
            { key: 'ldr' as const, caption: say(v, 'Fotowiderstand', 'photoresistor') },
            { key: 'sonne' as const, caption: say(v, 'Sonnenlicht: über 10 000 lx', 'sunlight: above 10 000 lx') },
            { key: 'mond' as const, caption: say(v, 'Vollmond: unter 1 lx', 'full moon: below 1 lx') },
            { key: 'gartenleuchte' as const, caption: say(v, 'Gartenleuchte', 'garden light') },
          ];
  tail(v, p, ty, curveMessage(v, s), shots);
}
