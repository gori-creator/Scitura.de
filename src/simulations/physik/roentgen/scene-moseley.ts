/** Ansicht „Moseley“: Kα-Energie über der Ordnungszahl, unbekannte Proben bestimmen. */
import { subText, type Rect } from '../../../sim-core';
import { axes, card, chips, dot, mainColor, polyline, say, table, title, badColor, okColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { ELEMENTS, elementByZ, moseleyError, moseleyKa, moseleyZ, probeElement, type Element } from './model';
import type { ImageKey } from './tiles';

export interface MoseleyState {
  /** Gewählte Ordnungszahl (nur tabellierte Elemente). */
  Z: number;
  /** y-Achse: √E statt E. */
  root: boolean;
  /** Unbekannte Probe bestimmen. */
  probe: boolean;
  probeNr: number;
  hidden: boolean;
}

export const chosen = (s: Pick<MoseleyState, 'Z'>): Element => elementByZ(s.Z) ?? elementByZ(29)!;

export const solved = (s: MoseleyState): boolean => s.probe && chosen(s).Z === probeElement(s.probeNr).Z;

export const elementName = (t: Pick<Tv, 'lang'>, e: Element): string => (t.lang === 'de' ? e.de : e.en);

export function moseleyRows(t: Pick<Tv, 'lang' | 'fmt'>, s: MoseleyState): string[][] {
  const hide = (x: string): string => (s.hidden ? '?' : x);
  const e = chosen(s);
  if (s.probe) {
    const u = probeElement(s.probeNr);
    const ok = solved(s);
    return [
      [say(t, 'Messwert der Probe', 'Measured for the sample'), `${t.fmt.fixed(u.Ka, 3)} keV`],
      [say(t, 'dein Element', 'your element'), `${elementName(t, e)}, Z = ${e.Z}`],
      [say(t, 'dessen Kα (Messwert)', 'its Kα (measured)'), hide(`${t.fmt.fixed(e.Ka, 3)} keV`)],
      [say(t, 'Moseley: Z ≈', 'Moseley: Z ≈'), ok ? t.fmt.fixed(moseleyZ(u.Ka), 1) : '?'],
      [say(t, 'Ergebnis', 'Result'), ok ? say(t, `passt: ${u.de}`, `match: ${u.en}`) : say(t, 'noch nicht', 'not yet')],
    ];
  }
  return [
    [say(t, 'Element', 'Element'), `${elementName(t, e)}, Z = ${e.Z}`],
    [say(t, 'Kα gemessen', 'Kα measured'), `${t.fmt.fixed(e.Ka, 3)} keV`],
    [say(t, 'Kα nach Moseley', 'Kα from Moseley'), hide(`${t.fmt.fixed(moseleyKa(e.Z), 3)} keV`)],
    [say(t, 'Abweichung', 'Deviation'), hide(`${t.fmt.signed(moseleyError(e), 1)} %`)],
    [say(t, '√(E / keV)', '√(E / keV)'), t.fmt.fixed(Math.sqrt(e.Ka), 3)],
  ];
}

export function moseleyMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: MoseleyState): Message {
  if (s.probe)
    return solved(s)
      ? { tone: 'ok', text: say(t, 'Richtig bestimmt: Die Lage der Linie verrät das Element, ohne die Probe zu zerstören.', 'Correct: the position of the line reveals the element without destroying the sample.') }
      : { tone: 'info', text: say(t, 'Die waagerechte Linie zeigt die gemessene Energie. Wähle das Element, dessen Punkt darauf liegt.', 'The horizontal line shows the measured energy. Pick the element whose point lies on it.') };
  if (s.hidden) return { tone: 'info', text: say(t, 'Schätze die Energie, bevor du sie ansiehst.', 'Estimate the energy before you look.') };
  const e = chosen(s);
  return {
    tone: Math.abs(moseleyError(e)) > 3 ? 'no' : 'info',
    text: say(
      t,
      `E ≈ 13,6 eV · 3/4 · (Z − 1)² ist eine Näherung: bei ${e.de} ${t.fmt.num(Math.abs(moseleyError(e)), 1)} % daneben. Bei schweren Atomen wird sie schlechter.`,
      `E ≈ 13.6 eV · 3/4 · (Z − 1)² is an approximation: ${t.fmt.num(Math.abs(moseleyError(e)), 1)} % off for ${e.en}. It gets worse for heavy atoms.`,
    ),
  };
}

const PHOTO_OF: Partial<Record<number, ImageKey>> = { 26: 'eisen', 29: 'kupfer', 42: 'molybdaen', 47: 'silber', 74: 'wolfram', 79: 'goldfolie', 82: 'blei' };

export function moseleyShots(v: Pick<View, 'lang'>, s: MoseleyState): Shot[] {
  const e = chosen(s);
  const key = PHOTO_OF[e.Z];
  const own: Shot[] = key && !s.probe ? [{ key, caption: say(v, `${e.de} (Z = ${e.Z})`, `${e.en} (Z = ${e.Z})`) }] : [];
  const rest: Shot[] = [
    { key: 'rfa', caption: say(v, 'Handgerät misst Elemente', 'handheld element analyser') },
    { key: 'kupferdraht', caption: say(v, 'Kupfer: Z = 29', 'copper: Z = 29') },
    { key: 'nagel', caption: say(v, 'Eisen: Z = 26', 'iron: Z = 26') },
    { key: 'goldfolie', caption: say(v, 'Gold: Z = 79', 'gold: Z = 79') },
    { key: 'lupe', caption: say(v, 'Material prüfen', 'examine a material') },
  ];
  return [...own, ...rest.filter((r) => r.key !== key)];
}

function chart(v: View, rr: Rect, s: MoseleyState): void {
  card(v, rr);
  const f = (E: number): number => (s.root ? Math.sqrt(E) : E);
  const yMax = s.root ? 10 : 90;
  const a = axes(v, rr, {
    xMin: 15,
    xMax: 85,
    yMax,
    xTicks: [20, 30, 40, 50, 60, 70, 80],
    xLabel: say(v, 'Ordnungszahl Z', 'atomic number Z'),
    yLabel: s.root ? say(v, '√(E / keV)', '√(E / keV)') : say(v, 'Kα-Energie in keV', 'Kα energy in keV'),
  });
  const e = chosen(s);
  if (!s.hidden) {
    const curve: [number, number][] = [];
    for (let Z = 15; Z <= 85; Z += 1) curve.push([a.x(Z), a.y(f(moseleyKa(Z)))]);
    polyline(v, curve, v.th.muted, 1.6, [6, 4]);
  }
  for (const el of ELEMENTS) {
    // Bei der Probe verrät die Lage der Punkte nichts: alle Elemente sind sichtbar.
    dot(v, a.x(el.Z), a.y(f(el.Ka)), 3.2, mainColor(v));
    const r = { x: a.x(el.Z) - 6, y: a.y(f(el.Ka)) - 9, w: 12, h: 18 };
    v.hit(`z-${el.Z}`, r);
  }
  if (s.probe) {
    const u = probeElement(s.probeNr);
    polyline(v, [[a.area.x, a.y(f(u.Ka))], [a.area.x + a.area.w, a.y(f(u.Ka))]], badColor(v), 1.6, [4, 3]);
  }
  const ex = a.x(e.Z);
  const ey = a.y(f(e.Ka));
  dot(v, ex, ey, 6, solved(s) ? okColor(v) : badColor(v));
  // Beschriftung oberhalb links der Punktreihe (die Punkte steigen nach rechts)
  subText(v.g, e.symbol, ex - 8, ey - 8, { size: 13, family: v.th.font, weight: 700, color: v.th.text, align: 'right', halo: v.th.bg });
  if (!s.hidden) subText(v.g, say(v, 'gestrichelt: Moseley', 'dashed: Moseley'), a.area.x + 6, a.area.y + 10, { size: 12, family: v.th.font, weight: 500, color: v.th.muted, align: 'left', halo: v.th.bg });
}

export function drawMoseley(v: View, r: Rect, s: MoseleyState): void {
  title(v, say(v, 'Moseley-Gesetz', 'Moseley’s law'), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: `rt-${s.root ? '0' : '1'}`, label: say(v, '√E-Achse', '√E axis'), active: s.root },
      { id: `pr-${s.probe ? '0' : '1'}`, label: say(v, 'Unbekannte Probe', 'Unknown sample'), active: s.probe },
    ],
    2,
    30,
  ) + 8;
  const p = page(v, r, y);
  const chartH = p.wide ? Math.min(420, p.bottom - y) : Math.min(220, (p.limit - y) * 0.52);
  chart(v, { x: p.left.x, y, w: p.left.w, h: chartH }, s);
  const rows = moseleyRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  if (p.wide) {
    const th = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1, 1.1], rowH: 24 });
    tail(v, p, y + th + 8, moseleyMessage(v, s), moseleyShots(v, s));
  } else {
    const th = table(v, p.left.x, y + chartH + 8, p.left.w, head, rows, { widths: [1, 1.1], rowH: 19 });
    tail(v, p, y + chartH + th + 16, moseleyMessage(v, s), moseleyShots(v, s));
  }
}
