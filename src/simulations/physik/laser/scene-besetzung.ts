/** Ansicht „Besetzung“: Wärme, Zwei-, Drei- und Vier-Niveau-System und die Inversion. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, axes, badColor, card, chips, dot, mainColor, okColor, polyline, say, sci, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { boltzmannRatio, inversionPump, percentShares, populations, type PumpState, type System } from './model';

export interface BandState extends PumpState {
  hidden: boolean;
}

export const systemName = (t: Pick<Tv, 'lang'>, s: System): string =>
  s === 'therm' ? say(t, 'Wärme', 'heat') : say(t, `${s} Niveaus`, `${s} levels`);

/** Verhältnis lesbar: ab 0,01 als Dezimalzahl, darunter mit Zehnerpotenz. */
const ratioText = (t: Parameters<typeof sci>[0], x: number): string => (x >= 0.01 ? t.fmt.fixed(x, 2) : sci(t, x));

/** Prozente der Niveaus (unten nach oben), die zusammen 100 ergeben. */
export function levelPercents(s: PumpState): { ground: number; lower: number; upper: number; inversion: number } {
  const p = populations(s);
  const [g, l, u] = percentShares([p.ground, p.lower, p.upper]);
  return { ground: g!, lower: l!, upper: u!, inversion: Math.round((u! - l!) * 10) / 10 };
}

export function bandRows(t: Pick<Tv, 'lang' | 'fmt'>, s: BandState): string[][] {
  const q = levelPercents(s);
  const pc = (x: number): string => (s.hidden ? '?' : `${t.fmt.fixed(x, 1)} %`);
  const rows: string[][] = [];
  if (s.sys === '4') rows.push([say(t, 'Grundzustand E₀', 'ground state E₀'), pc(q.ground)]);
  rows.push([s.sys === '3' ? say(t, 'unten = Grundzustand E₁', 'lower = ground state E₁') : say(t, 'unteres Niveau E₁', 'lower level E₁'), pc(q.lower)]);
  rows.push([say(t, 'oberes Niveau E₂', 'upper level E₂'), pc(q.upper)]);
  rows.push([say(t, 'Überschuss oben − unten', 'excess upper − lower'), pc(q.inversion)]);
  if (s.sys === 'therm') rows.push([say(t, 'Verhältnis N₂/N₁', 'ratio N₂/N₁'), s.hidden ? '?' : ratioText(t, boltzmannRatio(s.gap, s.T))]);
  return rows;
}

export function bandMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: BandState): Message {
  const q = populations(s);
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Sind oben mehr Atome als unten?', 'Predict: are there more atoms up than down?') };
  const inverted = q.inversion > 0;
  if (s.sys === 'therm')
    return { tone: 'no', text: say(t, `Im Wärmegleichgewicht ist oben nie mehr als unten: N₂/N₁ = exp(−ΔE/kT) ist immer kleiner als 1. Heizen erzeugt keine Inversion.`, `In thermal equilibrium there are never more atoms up than down: N₂/N₁ = exp(−ΔE/kT) is always below 1. Heating gives no inversion.`) };
  if (s.sys === '2')
    return { tone: 'no', text: say(t, 'Derselbe Übergang pumpt und räumt ab: Je mehr oben sind, desto mehr Photonen holen Atome wieder herunter. Höchstens 50 %, nie Inversion.', 'The same transition pumps and empties: the more atoms are up, the more photons knock them down again. At most 50 %, never inversion.') };
  if (inverted)
    return { tone: 'ok', text: say(t, 'Besetzungsinversion: Oben sind mehr Atome als unten. Jetzt kann Licht verstärkt werden.', 'Population inversion: more atoms up than down. Now light can be amplified.') };
  return {
    tone: 'info',
    text:
      s.sys === '3'
        ? say(t, 'Noch keine Inversion: Beim Dreiniveau-Laser muss mehr als die Hälfte angehoben werden (Pumprate über der spontanen Emissionsrate).', 'No inversion yet: a three-level laser needs more than half of the atoms lifted (pump rate above the spontaneous rate).')
        : say(t, 'Keine Inversion: Das untere Niveau leert sich zu langsam, dort stauen sich die Atome.', 'No inversion: the lower level empties too slowly and atoms pile up there.'),
  };
}

export function bandShots(v: Pick<View, 'lang'>, s: BandState): Shot[] {
  if (s.sys === 'therm')
    return [
      { key: 'sonne', caption: say(v, 'auch die Sonne ist „nur“ heiß', 'even the Sun is only hot') },
      { key: 'halogen', caption: say(v, 'heißer Glühdraht', 'hot filament') },
      { key: 'gluehlampe', caption: say(v, 'Glühlampe', 'light bulb') },
      { key: 'blech', caption: say(v, 'erhitztes Metall', 'heated metal') },
    ];
  if (s.sys === '2')
    return [
      { key: 'natrium', caption: say(v, 'Natriumlampe: zwei Niveaus', 'sodium lamp: two levels') },
      { key: 'leuchte', caption: say(v, 'starkes Pumplicht', 'strong pump light') },
      { key: 'blitz', caption: say(v, 'Blitzlampe', 'flash lamp') },
      { key: 'sonne', caption: say(v, 'Licht von außen', 'light from outside') },
    ];
  if (s.sys === '3')
    return [
      { key: 'rubin', caption: say(v, 'Rubin: drei Niveaus', 'ruby: three levels') },
      { key: 'blitz', caption: say(v, 'Blitzlampe pumpt', 'flash lamp pumps') },
      { key: 'spiegel', caption: say(v, 'Spiegel des Resonators', 'resonator mirror') },
      { key: 'leuchte', caption: say(v, 'Pumplicht', 'pump light') },
    ];
  return [
    { key: 'ndyag', caption: say(v, 'Nd:YAG: vier Niveaus', 'Nd:YAG: four levels') },
    { key: 'diode', caption: say(v, 'Laserdiode als Pumpe', 'laser diode as pump') },
    { key: 'hene', caption: say(v, 'He-Ne: vier Niveaus', 'He–Ne: four levels') },
    { key: 'spiegel', caption: say(v, 'Spiegel', 'mirror') },
  ];
}

interface Lv {
  y: number;
  share: number;
  label: string;
  pct: number;
}

/** Niveauschema mit Atomen (24 Punkte) und Pfeilen für Pumpen, schnellen Übergang und Laser. */
function levels(v: View, rr: Rect, s: BandState, flow: number): void {
  card(v, rr);
  const q = levelPercents(s);
  const labelW = v.compact ? 68 : 82;
  const x0 = rr.x + 12;
  const x1 = rr.x + rr.w - labelW - 8;
  const top = rr.y + 30;
  const bot = rr.y + rr.h - 26;
  const Y = (e: number): number => bot - e * (bot - top);
  const list: Lv[] = [];
  if (s.sys === '4') list.push({ y: Y(0), share: q.ground / 100, label: 'E₀', pct: q.ground });
  list.push({ y: Y(s.sys === '4' ? 0.24 : 0), share: q.lower / 100, label: 'E₁', pct: q.lower });
  list.push({ y: Y(s.sys === 'therm' || s.sys === '2' ? 0.85 : 0.66), share: q.upper / 100, label: 'E₂', pct: q.upper });
  const pumpY = Y(1);
  if (s.sys === '3' || s.sys === '4') list.push({ y: pumpY, share: 0, label: s.sys === '4' ? 'E₃' : 'E₃', pct: 0 });
  const dots = 24;
  const counts = percentShares(list.map((l) => l.share), 0).map((x) => Math.round((x / 100) * dots));
  const span = (x1 - x0) * (v.compact ? 0.36 : 0.52);
  list.forEach((l, i) => {
    polyline(v, [[x0, l.y], [x1, l.y]], v.th.text, 2);
    text(v, `${l.label} ${s.hidden ? '?' : `${v.fmt.fixed(l.pct, 1)} %`}`, x1 + 8, l.y + 4, { size: 12, weight: 600 });
    if (s.hidden) return;
    const n = l.label === 'E₃' ? 0 : counts[i]!;
    const step = Math.min(10, span / Math.max(1, n));
    for (let k = 0; k < n; k++) dot(v, x0 + 5 + k * step, l.y - 6, 3.8, l.label === 'E₂' ? warnColor(v) : mainColor(v));
  });
  const up = list.find((l) => l.label === 'E₂')!.y;
  const low = list.find((l) => l.label === 'E₁')!.y;
  const ground = list[0]!.y;
  const ax = x0 + (x1 - x0) * 0.62;
  const bx = x0 + (x1 - x0) * 0.76;
  const cx = x0 + (x1 - x0) * 0.9;
  const move = (x: number, from: number, to: number, color: string): void => {
    for (let k = 0; k < 2; k++) {
      const u = (flow + k / 2) % 1;
      dot(v, x, from + (to - from) * u, 3, color);
    }
  };
  if (s.sys === 'therm') {
    arrow(v, ax, ground, ax, up, badColor(v), 2);
    arrow(v, bx, up, bx, ground, badColor(v), 2);
    text(v, say(v, 'Stöße ↑↓', 'collisions ↑↓'), ax - 6, (ground + up) / 2 - 8, { align: 'right', color: badColor(v), size: 12 });
  } else if (s.sys === '2') {
    arrow(v, ax, ground, ax, up, okColor(v), 2.5);
    arrow(v, bx, up, bx, ground, badColor(v), 2.5);
    if (s.w > 0) {
      move(ax, ground, up, okColor(v));
      move(bx, up, ground, badColor(v));
    }
    text(v, say(v, 'Pumpen', 'pumping'), ax - 6, (ground + up) / 2, { align: 'right', color: okColor(v), size: 12 });
    text(v, say(v, 'und zurück', 'and back'), bx + 7, (ground + up) / 2 + 18, { color: badColor(v), size: 12 });
  } else {
    arrow(v, ax, ground, ax, pumpY, okColor(v), 2.5);
    arrow(v, bx, pumpY, bx, up, v.th.muted, 1.8);
    arrow(v, cx, up, cx, low, badColor(v), 2.5);
    if (s.w > 0) move(ax, ground, pumpY, okColor(v));
    text(v, say(v, 'pumpen', 'pump'), ax - 6, s.sys === '4' ? (up + low) / 2 + 4 : (ground + up) / 2 + 8, { align: 'right', color: okColor(v), size: 12 });
    text(v, say(v, 'schnell', 'fast'), bx + 6, (pumpY + up) / 2 + 4, { color: v.th.muted, size: 12 });
    text(v, say(v, 'Laser', 'laser'), cx - 6, (up + low) / 2 + 4, { align: 'right', color: badColor(v), size: 12, weight: 700 });
    if (s.sys === '4') arrow(v, cx, low, cx, list[0]!.y, v.th.muted, 1.8);
  }
}

function chart(v: View, rr: Rect, s: BandState): void {
  card(v, rr);
  if (s.sys === 'therm') {
    const a = axes(v, rr, { xMin: 0, xMax: 20000, yMax: 60, xTicks: [0, 5000, 10000, 15000, 20000], xLabel: say(v, 'Temperatur T in K', 'temperature T in K'), yLabel: say(v, 'Anteil oben in %', 'share up in %') });
    polyline(v, [[a.x(0), a.y(50)], [a.x(20000), a.y(50)]], v.th.muted, 1.4, [5, 4]);
    text(v, say(v, '50 %', '50 %'), a.x(20000), a.y(50) - 6, { align: 'right', color: v.th.muted, size: 12 });
    if (s.hidden) return;
    polyline(
      v,
      Array.from({ length: 81 }, (_, i) => {
        const T = 100 + (i * 19900) / 80;
        const ratio = boltzmannRatio(s.gap, T);
        return [a.x(T), a.y((100 * ratio) / (1 + ratio))] as const;
      }),
      badColor(v),
      2.4,
    );
    const r = boltzmannRatio(s.gap, s.T);
    dot(v, a.x(s.T), a.y((100 * r) / (1 + r)), 5.5, mainColor(v));
    return;
  }
  const a = axes(v, rr, { xMin: -0.0001, xMax: 10, yMax: 1.05, xTicks: [0, 2, 4, 6, 8, 10], xLabel: say(v, 'Pumprate (in spontanen Raten)', 'pump rate (in spontaneous rates)'), yLabel: say(v, 'oben − unten (Anteil); grau: andere Systeme', 'upper − lower (share); grey: other systems'), yNumbers: false });
  // Eigene Achse von −1 bis 1: Nulllinie in der Mitte
  const yOf = (inv: number): number => a.area.y + a.area.h * (0.5 - inv / 2.1);
  polyline(v, [[a.area.x, yOf(0)], [a.area.x + a.area.w, yOf(0)]], v.th.muted, 1.4, [5, 4]);
  text(v, '0', a.area.x - 4, yOf(0) + 4, { size: 12, color: v.th.muted, align: 'right' });
  text(v, say(v, 'Inversion', 'inversion'), a.area.x + 6, yOf(0.9), { size: 12, color: okColor(v) });
  text(v, say(v, 'keine Inversion', 'no inversion'), a.area.x + a.area.w, yOf(-0.85), { size: 12, color: badColor(v), align: 'right' });
  if (s.hidden) return;
  const curve = (sys: System, color: string, width: number, dash: number[] = []): void =>
    polyline(
      v,
      Array.from({ length: 101 }, (_, i) => [a.x(i / 10), yOf(populations({ ...s, sys, w: i / 10 }).inversion)] as const),
      color,
      width,
      dash,
    );
  for (const sys of ['2', '3', '4'] as const) curve(sys, sys === s.sys ? mainColor(v) : withAlpha(v.th.text, 0.3), sys === s.sys ? 2.8 : 1.3, sys === s.sys ? [] : sys === '2' ? [2, 3] : sys === '3' ? [8, 4] : []);
  dot(v, a.x(s.w), yOf(populations(s).inversion), 5.5, warnColor(v));
}

export function drawBand(v: View, r: Rect, s: BandState, flow: number): void {
  title(v, say(v, 'Besetzung der Niveaus', 'Population of the levels'), r.w);
  let y = r.y + 30;
  y += chips(v, r.x + 8, y, r.w - 16, (['therm', '2', '3', '4'] as const).map((id) => ({ id: `sys-${id}`, label: systemName(v, id), active: s.sys === id })), 4, 30) + 8;
  const p = page(v, r, y);
  const rows = bandRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  const invPump = inversionPump(s.sys, s.g1);
  if (p.wide) {
    const lh = Math.min(300, (p.bottom - y) * 0.55);
    levels(v, { x: p.left.x, y, w: p.left.w, h: lh }, s, flow);
    chart(v, { x: p.left.x, y: y + lh + 8, w: p.left.w, h: Math.min(240, p.bottom - y - lh - 8) }, s);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.6, 1], rowH: 24 });
    let yy = y + h + 8;
    if (invPump !== null && !s.hidden && s.sys !== '4') {
      text(v, say(v, `Inversion ab Pumprate ${v.fmt.num(invPump, 1)}.`, `Inversion above pump rate ${v.fmt.num(invPump, 1)}.`), p.right.x, yy + 12, { size: 12, color: v.th.muted });
      yy += 20;
    }
    tail(v, p, yy, bandMessage(v, s), bandShots(v, s));
  } else {
    const avail = p.limit - y;
    const lh = Math.min(170, avail * 0.36);
    levels(v, { x: p.left.x, y, w: p.left.w, h: lh }, s, flow);
    let yy = y + lh + 8;
    const h = table(v, p.left.x, yy, p.left.w, head, rows, { widths: [1.6, 1], rowH: 19 });
    yy += h + 8;
    // Das Diagramm trägt die Widerlegung; die Meldung steht notfalls nur unter dem Bild.
    if (p.limit - yy >= 100) {
      const ch = Math.min(150, p.limit - yy);
      chart(v, { x: p.left.x, y: yy, w: p.left.w, h: ch }, s);
      yy += ch + 8;
      if (p.limit - yy < 90) yy = p.limit;
    }
    tail(v, p, yy, bandMessage(v, s), bandShots(v, s));
  }
}
