/** Ansichten „additive Mischung“ und „subtraktive Mischung“: Kreise, Ergebnis, Spektrum, Tabelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeam, drawSpotlight } from './art';
import { chart } from './chart';
import { areas, banner, bannerHeight, box, rgbCss, say, table, text, type Message, type View } from './common';
import { additiveMix, colorName, filterStack, mixSpectrum, subtractiveMix, type ColorName, type Rgb } from './model';
import { photos } from './tiles';

const DEG = Math.PI / 180;

export const colorLabel = (v: View, c: ColorName): string =>
  ({
    black: say(v, 'Schwarz', 'black'),
    white: say(v, 'Weiß', 'white'),
    grey: say(v, 'Grau', 'grey'),
    red: say(v, 'Rot', 'red'),
    orange: say(v, 'Orange', 'orange'),
    yellow: say(v, 'Gelb', 'yellow'),
    green: say(v, 'Grün', 'green'),
    cyan: 'Cyan',
    blue: say(v, 'Blau', 'blue'),
    magenta: 'Magenta',
  })[c];

/** Kombinationen (an/aus) in der Tabellenreihenfolge. */
export const COMBOS: readonly (readonly [number, number, number])[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
  [1, 1, 0],
  [0, 1, 1],
  [1, 0, 1],
  [1, 1, 1],
  [0, 0, 0],
];

export interface MixState {
  sub: boolean;
  /** Anteile 0…1 der drei Lampen (R, G, B) bzw. Filter (C, M, Y). */
  k: readonly [number, number, number];
}

function circles(v: View, r: Rect, s: MixState): void {
  const g = v.g;
  const { sub } = s;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  if (sub) g.fillStyle = '#f4f5f7';
  else g.fillStyle = '#05070b';
  g.fill();
  g.clip();
  const spotH = sub ? 0 : Math.min(34, r.h * 0.14);
  const cx = r.x + r.w / 2;
  const rad = Math.min(r.w * 0.22, (r.h - spotH - 16) * 0.33);
  const d = v.hidden ? rad * 1.45 : rad * 0.62;
  // Verdeckt liegen die Kreise ohne Überschneidung nebeneinander und werden verkleinert
  const k = v.hidden ? Math.min(1, (r.w / 2 - 10) / (d * Math.cos(30 * DEG) + rad), (r.h - 16) / (1.5 * d + 2 * rad)) : 1;
  const cy = v.hidden ? r.y + 8 + (rad + d) * k : r.y + 8 + (r.h - spotH - 16) / 2 + d * 0.22;
  const R = rad * k;
  const D = d * k;
  const pos: [number, number][] = [
    [cx - D * Math.cos(30 * DEG), cy + D * 0.5],
    [cx + D * Math.cos(30 * DEG), cy + D * 0.5],
    [cx, cy - D],
  ];
  const base: Rgb[] = sub
    ? [
        [0, 1, 1],
        [1, 0, 1],
        [1, 1, 0],
      ]
    : [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ];
  const spots: [number, number][] = pos.map(([x]) => [cx + (x - cx) * 1.6, r.y + r.h - 8]);
  if (!sub && !v.hidden) base.forEach((col, i) => drawBeam(g, spots[i]![0], spots[i]![1] - spotH * 0.5, pos[i]![0], pos[i]![1], R, col, s.k[i]!));
  g.save();
  g.globalCompositeOperation = sub ? 'multiply' : 'lighter';
  base.forEach((col, i) => {
    const q = s.k[i]!;
    const c: Rgb = sub ? [1 - (1 - col[0]) * q, 1 - (1 - col[1]) * q, 1 - (1 - col[2]) * q] : [col[0] * q, col[1] * q, col[2] * q];
    g.fillStyle = rgbCss(c);
    g.beginPath();
    g.arc(pos[i]![0], pos[i]![1], R, 0, Math.PI * 2);
    g.fill();
  });
  g.restore();
  g.strokeStyle = sub ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.35)';
  g.lineWidth = 1.5;
  g.setLineDash([6, 5]);
  for (const [x, y] of pos) {
    g.beginPath();
    g.arc(x, y, R, 0, Math.PI * 2);
    g.stroke();
  }
  g.setLineDash([]);
  if (!sub && !v.hidden)
    base.forEach((col, i) => drawSpotlight(g, spots[i]![0], spots[i]![1], spotH, Math.atan2(pos[i]![1] - spots[i]![1], pos[i]![0] - spots[i]![0]), col, s.k[i]!));
  const names = sub ? ['Cyan', 'Magenta', say(v, 'Gelb', 'yellow')] : [say(v, 'Rot', 'red'), say(v, 'Grün', 'green'), say(v, 'Blau', 'blue')];
  pos.forEach(([x, y], i) => {
    const dx = x - cx;
    const dy = y - cy;
    const len = Math.hypot(dx, dy) || 1;
    text(v, names[i]!, x + (dx / len) * R * 0.45, y + (dy / len) * R * 0.45 + 4, { size: 13, weight: 700, color: sub ? '#111827' : '#f9fafb', align: 'center' });
  });
  g.restore();
}

/** Ergebnisfeld: Farbe und Name; im Aufgabenmodus verdeckt. */
function swatch(v: View, r: Rect, mix: Rgb): void {
  const g = v.g;
  box(v, r);
  roundRect(g, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 8);
  g.fillStyle = v.hidden ? v.th.grid : rgbCss(mix);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.stroke();
  const lum = 0.3 * mix[0] + 0.59 * mix[1] + 0.11 * mix[2];
  const label = v.hidden ? '?' : `${say(v, 'Ergebnis', 'result')}: ${colorLabel(v, colorName(mix))}`;
  text(v, label, r.x + r.w / 2, r.y + r.h / 2 + 5, { size: v.compact ? 15 : 17, weight: 700, color: v.hidden ? v.th.text : lum > 0.55 ? '#111827' : '#f9fafb', align: 'center' });
}

export function drawMix(v: View, r: Rect, s: MixState): void {
  const { sub, k } = s;
  const mix = sub ? subtractiveMix(k[0], k[1], k[2]) : additiveMix(k[0], k[1], k[2]);
  const names = sub ? ['Cyan', 'Magenta', say(v, 'Gelb', 'Yellow')] : [say(v, 'Rot', 'Red'), say(v, 'Grün', 'Green'), say(v, 'Blau', 'Blue')];
  const onOff = k.every((x) => x === 0 || x === 1);
  const active = onOff ? COMBOS.findIndex((c) => c.every((x, i) => x === k[i])) : -1;
  const A = areas(v, r, 0, 'split', v.compact ? { a: 0.25, b: 0.27, t: 0.25 } : { a: 0.6, b: 0.66, aw: 0.54 });
  circles(v, A.a, s);
  const swH = v.compact ? 34 : 76;
  swatch(v, { x: A.b.x, y: A.b.y, w: A.b.w, h: swH }, mix);
  const c = chart(v, { x: A.b.x, y: A.b.y + swH + 6, w: A.b.w, h: A.b.h - swH - 6 }, {
    title: sub ? say(v, 'Was kommt durch? (ideale Filter)', 'What gets through? (ideal filters)') : say(v, 'Spektrum des Mischlichts (vereinfacht)', 'Spectrum of the mixed light (simplified)'),
    x: [400, 700],
    y: [0, 110],
    xTicks: [400, 500, 600, 700],
    yTicks: [0, 50, 100],
    yUnit: ' %',
    xLabel: say(v, 'Wellenlänge λ in nm', 'wavelength λ in nm'),
      xShort: ' nm',
    spectrum: true,
  });
  if (!v.hidden) {
    if (sub) c.curve((l) => 100 * filterStack(l, k[0], k[1], k[2]), v.th.text, 3);
    else c.curve((l) => 100 * Math.min(1, mixSpectrum(l, k[0], k[1], k[2])), v.th.text, 2.6);
  }
  const word = (combo: readonly [number, number, number]) => {
    const m = sub ? subtractiveMix(...combo) : additiveMix(...combo);
    return colorLabel(v, colorName(m));
  };
  const comboName = (combo: readonly [number, number, number]) => {
    const list = names.filter((_, i) => combo[i]);
    return list.length === 3 ? say(v, 'alle drei', 'all three') : list.length ? list.join(' + ') : say(v, 'keine', 'none');
  };
  const rows = COMBOS.map((combo) => [comboName(combo), v.hidden ? '?' : word(combo)]);
  const rowH = 26;
  const t = { x: A.t.x, y: A.t.y, w: A.t.w, h: A.t.h };
  table(v, t, {
    head: [sub ? say(v, 'Filter hintereinander', 'filters in a row') : say(v, 'Lampen an', 'lamps on'), say(v, 'Farbe', 'colour')],
    rows,
    colors: v.hidden ? undefined : COMBOS.map((combo) => rgbCss(sub ? subtractiveMix(...combo) : additiveMix(...combo))),
    widths: [2, 1],
    active: v.hidden ? -1 : active,
  });
  // Zeilen antippbar
  const h = Math.max(17, Math.min(28, (t.h - 26) / COMBOS.length));
  const fit = Math.max(1, Math.min(8, Math.floor((t.h - 24) / h + 0.001)));
  const first = active >= fit ? Math.min(8 - fit, active - fit + 1) : 0;
  for (let i = 0; i < fit; i++) v.hit(`combo-${first + i}`, { x: t.x, y: t.y + 23 + i * h, w: t.w, h: Math.min(h, rowH) }, comboName(COMBOS[first + i]!));
  const msg: Message = v.hidden
    ? { tone: 'info', text: say(v, 'Überlege zuerst: Kommt hier Licht dazu, oder wird Licht weggenommen?', 'Think first: is light added here, or is light removed?') }
    : sub
    ? {
        tone: 'info',
        short: say(v, 'Filter nehmen Licht weg: alle drei geben Schwarz, nicht Weiß.', 'Filters remove light: all three give black, not white.'),
        text: say(
          v,
          'Filter und Farbstoffe nehmen Licht weg: alle drei zusammen geben Schwarz. „Alle Farben mischen“ ergibt also nicht immer Weiß. Echte Farben sind nicht ideal, darum oft nur Dunkelbraun.',
          'Filters and dyes remove light: all three together give black. So “mixing all colours” does not always give white. Real dyes are not ideal, so it is often just dark brown.',
        ),
      }
    : {
        tone: 'info',
        short: say(v, 'Lampen addieren Licht: Rot + Grün = Gelb, ganz ohne gelbe Lampe.', 'Lamps add light: red + green = yellow, with no yellow lamp.'),
        text: say(
          v,
          'Lampen addieren ihr Licht: Jede macht die Stelle heller. Rot + Grün wird Gelb, obwohl keine gelbe Lampe leuchtet.',
          'Lamps add their light: each makes the spot brighter. Red + green becomes yellow although no yellow lamp is on.',
        ),
      };
  const bh = bannerHeight(v, msg, A.foot.w);
  banner(v, A.foot.x, A.foot.y, A.foot.w, msg);
  photos(v, { x: A.foot.x, y: A.foot.y + bh + 6, w: A.foot.w, h: A.foot.h - bh - 6 }, v.hidden ? ['torch'] : sub ? ['paints', 'fan', 'inks', 'glass'] : ['spots', 'stage', 'phone'], 150);
}

