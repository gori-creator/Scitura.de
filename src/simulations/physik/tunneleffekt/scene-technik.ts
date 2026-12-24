/** Ansicht „Technik und Natur“: Flash-Speicher, Tunneldiode und Kernfusion in der Sonne. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { altColor, arrow, axes, badColor, card, chips, curve, dot, legend, mainColor, okColor, polyline, prob, say, sci, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail } from './layout';
import {
  boltzmannWeight,
  diodeCurrent,
  diodeExtrema,
  diodeNormal,
  diodeRegion,
  diodeTunnel,
  DIODE,
  GAMOW_E,
  gamowFactor,
  gamowPeak,
  lnFlash,
  OXIDE_PHI,
  PROTON_WALL,
  thermalEnergy,
  tunnelLength,
} from './model';
import { shot, type Shot } from './tiles';

export type TechKind = 'flash' | 'diode' | 'sonne';
export const techOf = (x: unknown): TechKind => (x === 'diode' || x === 'sonne' ? x : 'flash');

export interface TechState {
  kind: TechKind;
  /** Spannung an der Oxidschicht in V. */
  U: number;
  /** Dicke der Oxidschicht in nm. */
  ox: number;
  /** Spannung an der Diode in V. */
  ud: number;
  /** Temperatur in Millionen Kelvin. */
  TM: number;
  hidden: boolean;
}

export function techRows(t: Pick<Tv, 'lang' | 'fmt'>, s: TechState): string[][] {
  const q = (v: string): string => (s.hidden ? '?' : v);
  if (s.kind === 'flash') {
    return [
      [say(t, 'Feldstärke U/d', 'field U/d'), `${t.fmt.fixed(s.U / s.ox, 2)} V/nm`],
      [say(t, 'durchtunnelte Länge', 'tunnelled length'), q(`${t.fmt.fixed(tunnelLength(s.U, s.ox), 1)} nm`)],
      [say(t, 'Wahrscheinlichkeit je Stoß', 'probability per attempt'), q(prob(t, lnFlash(s.U, s.ox), 1))],
      [say(t, 'gegenüber U = 0', 'compared with U = 0'), q(s.U <= 0 ? '1' : sci(t, Math.exp(lnFlash(s.U, s.ox) - lnFlash(0, s.ox)), 1))],
    ];
  }
  if (s.kind === 'diode') {
    // gerundete Anteile addieren sich zum gerundeten Gesamtwert
    const a = Math.round(diodeTunnel(s.ud) * 100);
    const b = Math.round(diodeNormal(s.ud) * 100);
    return [
      [say(t, 'Spannung U', 'voltage U'), `${t.fmt.fixed(s.ud, 3)} V`],
      [say(t, 'Tunnelstrom', 'tunnelling current'), q(`${t.fmt.fixed(a / 100, 2)} mA`)],
      [say(t, 'gewöhnlicher Strom', 'ordinary current'), q(`${t.fmt.fixed(b / 100, 2)} mA`)],
      [say(t, 'zusammen', 'total'), q(`${t.fmt.fixed((a + b) / 100, 2)} mA`)],
    ];
  }
  const kT = thermalEnergy(s.TM);
  const peak = gamowPeak(kT);
  return [
    [say(t, 'Wärmeenergie kT', 'thermal energy kT'), `${t.fmt.fixed(kT, 2)} keV`],
    [say(t, 'Coulombwall', 'Coulomb wall'), `≈ ${t.fmt.fixed(PROTON_WALL, 0)} keV`],
    [say(t, 'Tunneln bei E = kT', 'tunnelling at E = kT'), q(prob(t, -Math.sqrt(GAMOW_E / kT), 1))],
    [say(t, 'günstigste Energie', 'most favourable energy'), q(`${t.fmt.fixed(peak, 1)} keV`)],
    [say(t, 'Tunneln dort', 'tunnelling there'), q(prob(t, -Math.sqrt(GAMOW_E / peak), 1))],
  ];
}

export function techMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: TechState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus, was geschieht.', 'Predict what happens.') };
  if (s.kind === 'flash')
    return {
      tone: 'info',
      text:
        s.U <= OXIDE_PHI
          ? say(t, `Ohne oder mit kleiner Spannung bleibt die Ladung gefangen: Die Barriere ist ${t.fmt.fixed(s.ox, 1)} nm dick. So hält ein Flash-Speicher Daten jahrelang.`, `Without voltage or with a small one the charge stays trapped: the barrier is ${t.fmt.fixed(s.ox, 1)} nm thick. This is how flash memory keeps data for years.`)
          : say(t, 'Die angelegte Spannung neigt die Barriere. Die Elektronen müssen nur noch durch das schmale Dreieck tunneln: So wird geschrieben und gelöscht.', 'The applied voltage tilts the barrier. Electrons only tunnel through the narrow triangle: this is how data is written and erased.'),
    };
  if (s.kind === 'diode') {
    const reg = diodeRegion(s.ud);
    return {
      tone: 'info',
      text:
        reg === 'rise'
          ? say(t, 'Kleine Spannung: Volle und leere Zustände stehen sich gegenüber, der Tunnelstrom wächst.', 'Small voltage: filled and empty states face each other, the tunnelling current grows.')
          : reg === 'fall'
            ? say(t, 'Mehr Spannung, weniger Strom: Die Bereiche rutschen auseinander (negativer differentieller Widerstand).', 'More voltage, less current: the ranges slide apart (negative differential resistance).')
            : say(t, 'Der Tunnelstrom ist fast weg; jetzt fließt der gewöhnliche Diodenstrom über die Barriere.', 'The tunnelling current has almost gone; now the ordinary diode current flows over the barrier.'),
    };
  }
  return {
    tone: 'info',
    text: say(
      t,
      'Die meisten Protonen sind zu langsam, die schnellen selten. Dazwischen liegt das Gamow-Fenster. Ohne Tunneln würde die Sonne nicht leuchten; nach dem Tunneln ist die Verschmelzung selbst noch ein sehr seltener Schritt.',
      'Most protons are too slow, fast ones are rare. In between lies the Gamow window. Without tunnelling the Sun would not shine; after tunnelling the actual fusion is still a very rare step.',
    ),
  };
}

export function techShots(kind: TechKind): Shot[] {
  if (kind === 'flash') return [shot('usbstick'), shot('ssd'), shot('sdkarte'), shot('laptop'), shot('handy'), shot('kamera')];
  if (kind === 'diode') return [shot('diode'), shot('oszi'), shot('germanium'), shot('steckbrett'), shot('batterie'), shot('chip')];
  return [shot('sonne'), shot('tokamak'), shot('zaehlrohr'), shot('salz'), shot('wolfram'), shot('lupe')];
}

/* ---------------- Flash ---------------- */

function transistor(v: View, r: Rect, s: TechState, phase: number): void {
  card(v, r);
  const x = r.x + 14;
  const w = r.w - 28;
  const h = r.h - 16;
  const y = r.y + 8;
  const layer = (top: number, height: number, color: string, label: string): void => {
    const g = v.g;
    g.save();
    roundRect(g, x, y + top * h, w, height * h - 2, 3);
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.stroke();
    g.restore();
    text(v, label, x + 8, y + top * h + Math.min(height * h / 2 + 4, 15), { size: 12, weight: 600 });
  };
  layer(0, 0.17, withAlpha(mainColor(v), 0.35), say(v, 'Steuergate', 'control gate'));
  layer(0.17, 0.17, withAlpha(v.th.text, 0.08), say(v, 'Isolierschicht', 'insulator'));
  layer(0.34, 0.24, withAlpha(warnColor(v), 0.3), say(v, 'schwebendes Gate (Speicher)', 'floating gate (storage)'));
  layer(0.58, 0.14, withAlpha(altColor(v), 0.3), say(v, `dünnes Oxid ${v.fmt.fixed(s.ox, 1)} nm`, `thin oxide ${v.fmt.fixed(s.ox, 1)} nm`));
  layer(0.72, 0.28, withAlpha(okColor(v), 0.25), say(v, 'Silicium (Kanal)', 'silicon (channel)'));
  const moving = !s.hidden && s.U > OXIDE_PHI;
  for (let i = 0; i < 7; i++) {
    const cx = x + w * (0.35 + 0.09 * i);
    const u = moving ? (phase * 2 + i / 7) % 1 : 0;
    const cy = moving ? y + h * (0.84 - 0.34 * u) : y + h * 0.5;
    dot(v, cx, cy, 4.5, mainColor(v));
    text(v, '−', cx, cy, { size: 12, weight: 700, align: 'center', base: 'middle', color: v.th.bg });
  }
}

/** Bandschema: Barriere (rechteckig oder durch die Spannung geneigt). */
function bandScheme(v: View, r: Rect, s: TechState): void {
  card(v, r);
  const left = r.x + 36;
  const right = r.x + r.w - 16;
  const base = r.y + r.h - 34;
  const lowest = s.hidden ? 0 : Math.min(8.5, s.U);
  const scale = (r.h - 76) / (lowest + OXIDE_PHI + 1.2);
  const Y = (E: number): number => base - (E + lowest) * scale;
  const x0 = left + (right - left) * 0.25;
  const x1 = left + (right - left) * 0.75;
  const drop = s.hidden ? 0 : s.U;
  const top0 = OXIDE_PHI;
  const top1 = OXIDE_PHI - drop;
  const bottom = -drop;
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(x0, Y(0));
  g.lineTo(x0, Y(top0));
  g.lineTo(x1, Y(Math.max(-8, top1)));
  g.lineTo(x1, Y(Math.max(-8.5, bottom)));
  g.closePath();
  g.fillStyle = withAlpha(altColor(v), v.th.dark ? 0.35 : 0.22);
  g.fill();
  g.restore();
  polyline(v, [[left, Y(0)], [x0, Y(0)], [x0, Y(top0)], [x1, Y(Math.max(-8, top1))], [x1, Y(Math.max(-8.5, bottom))], [right, Y(Math.max(-8.5, bottom))]], v.th.text, 2);
  polyline(v, [[left, Y(0)], [right, Y(0)]], badColor(v), 1.4, [6, 4]);
  text(v, 'Si', left, Y(0) + 17, { size: 12, color: v.th.muted });
  text(v, 'SiO_{2}', (x0 + x1) / 2, r.y + r.h - 10, { size: 12, color: v.th.muted, align: 'center' });
  text(v, say(v, 'Energie', 'energy'), r.x + 8, r.y + 16, { size: 12, color: v.th.muted });
  text(v, 'E', r.x + 16, Y(0) + 4, { size: 13, weight: 700, color: badColor(v) });
  arrow(v, x0 - 12, Y(0) - 1, x0 - 12, Y(top0), v.th.text, 1.2, 6);
  text(v, `${v.fmt.fixed(OXIDE_PHI, 1)} eV`, x0 - 18, Y(top0 / 2) + 4, { size: 12, align: 'right', halo: true });
  if (!s.hidden && s.U > OXIDE_PHI) {
    const xEnd = x0 + (x1 - x0) * (OXIDE_PHI / s.U);
    arrow(v, x0 + 3, Y(0) + 8, xEnd, Y(0) + 8, okColor(v), 1.8, 7);
  }
}

/* ---------------- Tunneldiode ---------------- */

function diodeChart(v: View, r: Rect, s: TechState, phase: number): void {
  card(v, r);
  const ax = axes(v, { x: r.x + 2, y: r.y, w: r.w - 6, h: r.h - 2 }, {
    xMin: 0,
    xMax: DIODE.maxU,
    yMin: 0,
    yMax: 6,
    xLabel: say(v, 'Spannung U in V', 'voltage U in V'),
    yLabel: say(v, 'Strom I in mA (Modellkurve)', 'current I in mA (model curve)'),
    left: 34,
    xFormat: (t) => v.fmt.fixed(t, 1),
  });
  if (s.hidden) return;
  curve(v, ax, diodeTunnel, 0, DIODE.maxU, badColor(v), { width: 1.4, dash: [5, 3] });
  curve(v, ax, diodeNormal, 0, DIODE.maxU, okColor(v), { width: 1.4, dash: [2, 3] });
  curve(v, ax, diodeCurrent, 0, DIODE.maxU, mainColor(v), { width: 2.6 });
  const { peak, valley } = diodeExtrema();
  text(v, say(v, 'Gipfel', 'peak'), ax.x(peak[0]) + 8, ax.y(peak[1]) - 4, { size: 12, color: v.th.muted, halo: true });
  text(v, say(v, 'Tal', 'valley'), ax.x(valley[0]), ax.y(valley[1]) - 12, { size: 12, color: v.th.muted, align: 'center', halo: true });
  dot(v, ax.x(s.ud), ax.y(diodeCurrent(s.ud)), 6.5, warnColor(v));
  if (phase > 0) {
    const u = phase * DIODE.maxU;
    dot(v, ax.x(u), ax.y(Math.min(6, diodeCurrent(u))), 4.5, mainColor(v));
  }
}

/** Zwei Energiebereiche (gefüllt links, frei rechts), die durch die Spannung verschoben werden. */
function bands(v: View, r: Rect, s: TechState): void {
  card(v, r);
  const mid = r.x + r.w / 2;
  const w = Math.min(110, r.w * 0.3);
  const gapW = Math.min(40, r.w * 0.12);
  const h = r.h - 56;
  const y0 = r.y + 26;
  const shift = s.hidden ? 0 : Math.min(1, s.ud / 0.3);
  const g = v.g;
  const block = (x: number, top: number, height: number, color: string): void => {
    g.save();
    roundRect(g, x, top, w, height, 4);
    g.fillStyle = color;
    g.fill();
    g.restore();
  };
  // links: gefülltes Band (steigt mit der Spannung), rechts: freies Band
  const lTop = y0 + h * (0.46 - 0.3 * shift);
  block(mid - gapW / 2 - w, lTop, h * 0.3, withAlpha(mainColor(v), 0.55));
  block(mid + gapW / 2, y0 + h * 0.46, h * 0.3, withAlpha(okColor(v), 0.3));
  polyline(v, [[mid - gapW / 2, y0], [mid - gapW / 2, y0 + h]], v.th.text, 2);
  polyline(v, [[mid + gapW / 2, y0], [mid + gapW / 2, y0 + h]], v.th.text, 2);
  const overlap = Math.max(0, Math.min(lTop + h * 0.3, y0 + h * 0.76) - Math.max(lTop, y0 + h * 0.46));
  if (!s.hidden && overlap > 6 && s.ud > 0.005) {
    const y = Math.max(lTop, y0 + h * 0.46) + overlap / 2;
    arrow(v, mid - gapW / 2 - 14, y, mid + gapW / 2 + 14, y, badColor(v), 2, 7);
  }
  text(v, say(v, 'besetzt', 'filled'), mid - gapW / 2 - w / 2, r.y + r.h - 14, { size: 12, align: 'center', color: v.th.muted });
  text(v, say(v, 'frei', 'empty'), mid + gapW / 2 + w / 2, r.y + r.h - 14, { size: 12, align: 'center', color: v.th.muted });
  text(v, say(v, 'Energiebänder', 'energy bands'), r.x + 8, r.y + 17, { size: 12, color: v.th.muted });
}

/* ---------------- Sonne ---------------- */

function sunChart(v: View, r: Rect, s: TechState, phase: number): void {
  card(v, r);
  const kT = thermalEnergy(s.TM);
  const peak = gamowPeak(kT);
  const E_MAX = 30;
  const product = (E: number): number => gamowFactor(E) * boltzmannWeight(E, kT);
  const top = product(peak);
  const ax = axes(v, { x: r.x + 2, y: r.y, w: r.w - 6, h: r.h - 2 - 36 }, {
    xMin: 0,
    xMax: E_MAX,
    yMin: 0,
    yMax: 1.1,
    xLabel: say(v, 'Energie eines Stoßes in keV', 'energy of a collision in keV'),
    yLabel: say(v, 'je auf 1 bezogen', 'each scaled to 1'),
    left: 34,
  });
  if (!s.hidden) {
    const scaleG = gamowFactor(E_MAX);
    curve(v, ax, (E) => boltzmannWeight(E, kT), 0.01, E_MAX, badColor(v), { width: 2 });
    curve(v, ax, (E) => gamowFactor(E) / scaleG, 0.3, E_MAX, okColor(v), { width: 2, dash: [6, 4] });
    curve(v, ax, (E) => product(E) / top, 0.3, E_MAX, mainColor(v), { width: 2.8 });
    dot(v, ax.x(peak), ax.y(1), 5, mainColor(v));
    text(v, say(v, 'Gamow-Fenster', 'Gamow window'), ax.x(peak) + 8, ax.y(1) - 2, { size: 12, halo: true });
    if (phase > 0) {
      const E = phase * E_MAX;
      polyline(v, [[ax.x(E), ax.area.y], [ax.x(E), ax.area.y + ax.area.h]], withAlpha(mainColor(v), 0.5), 1);
      dot(v, ax.x(E), ax.y(Math.min(1.1, product(E) / top)), 4, mainColor(v));
    }
  }
  legend(v, r.x + 8, r.y + r.h - 38, r.w - 14, [
    { label: say(v, 'wie viele so schnell (Boltzmann)', 'how many that fast (Boltzmann)'), color: badColor(v) },
    { label: say(v, 'Tunnelchance', 'tunnelling chance'), color: okColor(v), dash: true },
    { label: say(v, 'Produkt', 'product'), color: mainColor(v) },
  ]);
}

export function drawTech(v: View, r: Rect, s: TechState, phase: number): void {
  const names: Record<TechKind, string> = {
    flash: say(v, 'Flash-Speicher', 'Flash memory'),
    diode: say(v, 'Tunneldiode', 'Tunnel diode'),
    sonne: say(v, 'Fusion in der Sonne', 'Fusion in the Sun'),
  };
  const right = s.kind === 'flash' ? `U = ${v.fmt.fixed(s.U, 1)} V · d = ${v.fmt.fixed(s.ox, 1)} nm` : s.kind === 'diode' ? `U = ${v.fmt.fixed(s.ud, 3)} V` : `T = ${v.fmt.fixed(s.TM, 1)} · 10^{6} K`;
  const head0 = title(v, names[s.kind], r.w, right);
  let y = r.y + head0;
  y += chips(v, r.x + 8, y, r.w - 16, (['flash', 'diode', 'sonne'] as const).map((k) => ({ id: `tk-${k}`, label: names[k], active: s.kind === k })), 3, 34) + 8;
  const p = page(v, r, y);
  const rows = techRows(v, s);
  const head = [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')];
  const rowH = p.wide ? 24 : 19;
  const th = rowH * (rows.length + 1);
  const free = (p.wide ? p.bottom : p.limit) - y - th - 8;
  if (s.kind === 'flash') {
    const a = p.wide ? Math.min(190, free * 0.42) : Math.max(110, free * 0.45);
    transistor(v, { x: p.left.x, y, w: p.left.w, h: a }, s, phase);
    bandScheme(v, { x: p.left.x, y: y + a + 8, w: p.left.w, h: p.wide ? Math.min(280, free - a - 8) : Math.max(120, free - a - 8) }, s);
  } else if (s.kind === 'diode') {
    const a = p.wide ? Math.min(330, free * 0.6) : Math.max(140, free * 0.6);
    diodeChart(v, { x: p.left.x, y, w: p.left.w, h: a }, s, phase);
    bands(v, { x: p.left.x, y: y + a + 8, w: p.left.w, h: p.wide ? Math.min(200, free - a - 8) : Math.max(100, free - a - 8) }, s);
  } else {
    sunChart(v, { x: p.left.x, y, w: p.left.w, h: p.wide ? Math.min(420, free) : Math.max(230, free) }, s, phase);
  }
  if (p.wide) {
    const t = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.5, 1], rowH });
    tail(v, p, y + t + 8, techMessage(v, s), techShots(s.kind));
  } else {
    const top = (p.wide ? p.bottom : p.limit) - th;
    table(v, p.left.x, top, p.left.w, head, rows, { widths: [1.5, 1], rowH });
    tail(v, p, top + th + 6, techMessage(v, s), techShots(s.kind));
  }
}
