/** Ansicht „Anwendungen“: Entfernung messen, Mond, Strichcode, Schneiden. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, badColor, card, chips, dot, mainColor, nice, okColor, polyline, say, sci, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { BARS, echoTime, MOON_M, powerDensity, reflectance, SUN_W_M2, type Use } from './model';
import { drawTile } from './tiles';

export interface UseState {
  use: Use;
  /** Entfernung in m (Entfernungsmesser). */
  d: number;
  /** Leistung in W und Fleckdurchmesser in m (Schneiden). */
  P: number;
  spot: number;
  hidden: boolean;
}

export const useName = (t: Pick<Tv, 'lang'>, u: Use): string =>
  u === 'dist' ? say(t, 'Entfernung', 'distance') : u === 'moon' ? say(t, 'Mond', 'Moon') : u === 'scan' ? say(t, 'Strichcode', 'barcode') : say(t, 'Schneiden', 'cutting');

export function useRows(t: Pick<Tv, 'lang' | 'fmt'>, s: UseState): string[][] {
  const hide = (x: string): string => (s.hidden ? '?' : x);
  if (s.use === 'dist' || s.use === 'moon') {
    const d = s.use === 'moon' ? MOON_M : s.d;
    const time = echoTime(d);
    return [
      [say(t, 'Entfernung d', 'Distance d'), s.use === 'moon' ? `${t.fmt.num(MOON_M / 1000, 0)} km` : `${t.fmt.fixed(s.d, 1)} m`],
      [say(t, 'Weg des Pulses 2d', 'Path of the pulse 2d'), hide(s.use === 'moon' ? `${t.fmt.num((2 * d) / 1000, 0)} km` : `${t.fmt.fixed(2 * s.d, 1)} m`)],
      [say(t, 'Laufzeit t = 2d/c', 'Travel time t = 2d/c'), hide(s.use === 'moon' ? `${t.fmt.fixed(time, 2)} s` : `${t.fmt.fixed(time * 1e9, 1)} ns`)],
    ];
  }
  if (s.use === 'scan') {
    const dark = BARS.filter(Boolean).length;
    return [
      [say(t, 'Streifen im Beispiel', 'Stripes in the example'), t.fmt.num(BARS.length, 0)],
      [say(t, 'davon schwarz', 'of which black'), t.fmt.num(dark, 0)],
      [say(t, 'Signal bei weiß : schwarz', 'Signal white : black'), hide(`${t.fmt.num(80, 0)} % : ${t.fmt.num(5, 0)} %`)],
    ];
  }
  const I = powerDensity(s.P, s.spot);
  return [
    [say(t, 'Laserleistung P', 'Laser power P'), `${t.fmt.num(s.P, 0)} W`],
    [say(t, 'Fleckdurchmesser d', 'Spot diameter d'), `${t.fmt.num(s.spot * 1e6, 0)} µm`],
    [say(t, 'Leistungsdichte P/(π·r²)', 'Power density P/(π·r²)'), hide(`${sci(t, I)} W/m²`)],
    [say(t, 'Vergleich: Sonne', 'Compare: the Sun'), `${sci(t, SUN_W_M2)} W/m²`],
    [say(t, 'Verhältnis Laser : Sonne', 'Ratio laser : Sun'), hide(`${sci(t, I / SUN_W_M2)}`)],
  ];
}

export function useMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: UseState): Message {
  if (s.hidden) return { tone: 'info', text: s.use === 'dist' || s.use === 'moon' ? say(t, 'Sage voraus, wie lange der Puls unterwegs ist.', 'Predict how long the pulse is under way.') : say(t, 'Sage voraus, was passiert.', 'Predict what happens.') };
  if (s.use === 'dist') return { tone: 'info', text: say(t, 'Das Gerät misst nicht die Entfernung, sondern die Laufzeit: d = c·t/2. Für 1 mm Genauigkeit müssten Zeiten auf etwa 7 ps stimmen, daher messen viele Geräte die Phase einer modulierten Welle.', 'The device measures time, not distance: d = c·t/2. For 1 mm accuracy times must be right to about 7 ps, so many devices measure the phase of a modulated wave instead.') };
  if (s.use === 'moon') return { tone: 'ok', text: say(t, 'Astronauten ließen Spiegel (Retroreflektoren) auf dem Mond. Trotz Bündelung wird der Fleck dort mehrere Kilometer groß, nur sehr wenige Photonen kommen zurück.', 'Astronauts left mirrors (retroreflectors) on the Moon. Even a focused beam grows to kilometres there; only very few photons come back.') };
  if (s.use === 'scan') return { tone: 'info', text: say(t, 'Der Laserfleck wandert über den Code. Weiße Streifen werfen viel Licht zurück, schwarze wenig. Ein Fotosensor macht daraus ein Signal.', 'The laser spot moves across the code. White stripes reflect much light, black ones little. A photo sensor turns this into a signal.') };
  return { tone: 'no', text: say(t, 'Gebündelt auf einen winzigen Fleck reicht die Leistung, um Metall zu schmelzen. Schneidanlagen arbeiten nur geschlossen und geschützt.', 'Focused on a tiny spot, the power is enough to melt metal. Cutting machines run only enclosed and guarded.') };
}

export function useShots(v: Pick<View, 'lang'>, s: UseState): Shot[] {
  if (s.use === 'dist')
    return [
      { key: 'messer', caption: say(v, 'Entfernungsmesser', 'distance meter') },
      { key: 'lineal', caption: say(v, 'zum Vergleich: Lineal', 'for comparison: ruler') },
      { key: 'wand', caption: say(v, 'Wand als Ziel', 'a wall as target') },
      { key: 'oszilloskop', caption: say(v, 'Zeiten messen', 'measuring time') },
    ];
  if (s.use === 'moon')
    return [
      { key: 'mond', caption: say(v, 'Mond', 'Moon') },
      { key: 'spiegel', caption: say(v, 'Spiegel werfen zurück', 'mirrors send it back') },
      { key: 'sonne', caption: say(v, 'Sonnenlicht stört', 'sunlight interferes') },
      { key: 'oszilloskop', caption: say(v, 'genaue Zeitmessung', 'precise timing') },
    ];
  if (s.use === 'scan')
    return [
      { key: 'scanner', caption: say(v, 'Kassenscanner', 'checkout scanner') },
      { key: 'cd', caption: say(v, 'CD: Laser liest Spuren', 'CD: a laser reads tracks') },
      { key: 'diode', caption: say(v, 'Laserdiode', 'laser diode') },
      { key: 'drucker', caption: say(v, 'Laserdrucker', 'laser printer') },
    ];
  return [
    { key: 'schneider', caption: say(v, 'geschlossene Schneidanlage', 'enclosed laser cutter') },
    { key: 'blech', caption: say(v, 'Stahlblech', 'sheet steel') },
    { key: 'brille', caption: say(v, 'Schutzbrille', 'safety goggles') },
    { key: 'lupe', caption: say(v, 'Lupe bündelt auch Sonne', 'a magnifier focuses sunlight') },
  ];
}

/** Zeichnung je Anwendung; `phase` bewegt den Puls bzw. den Fleck. */
function scene(v: View, rr: Rect, s: UseState, phase: number): void {
  card(v, rr);
  const g = v.g;
  const cy = rr.y + rr.h * 0.55;
  if (s.use === 'scan') {
    const x0 = rr.x + 14;
    const w = rr.w - 28;
    const top = rr.y + 12;
    const bh = Math.max(30, rr.h * 0.34);
    g.save();
    g.fillStyle = v.th.dark ? v.th.text : v.th.bg; // Papier bleibt in beiden Farbschemata hell
    g.fillRect(x0, top, w, bh);
    g.fillStyle = v.th.dark ? v.th.bg : v.th.text;
    BARS.forEach((black, i) => {
      if (black) g.fillRect(x0 + (i * w) / BARS.length, top, w / BARS.length, bh);
    });
    g.restore();
    const u = phase;
    dot(v, x0 + u * w, top + bh / 2, 5, badColor(v));
    const base = rr.y + rr.h - 14;
    const amp = Math.max(20, base - top - bh - 32);
    const pts: [number, number][] = [];
    const upto = s.hidden ? 0 : Math.floor(u * 200);
    for (let i = 0; i <= upto; i++) pts.push([x0 + (i / 200) * w, base - reflectance(i / 200) * amp]);
    polyline(v, pts, mainColor(v), 2);
    text(v, say(v, 'Signal des Sensors', 'sensor signal'), x0, top + bh + 20, { size: 12, color: v.th.muted });
    return;
  }
  if (s.use === 'cut') {
    const x = rr.x + rr.w * (0.25 + 0.5 * phase);
    const base = rr.y + rr.h - 26;
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.35);
    g.fillRect(rr.x + 14, base - 8, rr.w - 28, 14);
    g.fillStyle = v.th.bg;
    g.fillRect(rr.x + rr.w * 0.25, base - 8, x - rr.x - rr.w * 0.25, 14); // Schnittfuge
    g.fillStyle = withAlpha(v.th.text, 0.75);
    g.fillRect(x - 16, rr.y + 22, 32, rr.h * 0.3);
    g.strokeStyle = badColor(v);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, rr.y + 22 + rr.h * 0.3);
    g.lineTo(x, base - 8);
    g.stroke();
    g.restore();
    dot(v, x, base - 6, 7, warnColor(v));
    text(v, say(v, 'Schneidkopf', 'cutting head'), rr.x + 12, rr.y + 18, { size: 12, color: v.th.muted });
    return;
  }
  const moon = s.use === 'moon';
  const x0 = rr.x + 34;
  const x1 = rr.x + rr.w - 34;
  const u = phase < 0.5 ? phase * 2 : 2 - phase * 2;
  if (moon) {
    dot(v, x0, cy, 18, mainColor(v));
    dot(v, x1, cy, 11, withAlpha(v.th.text, 0.45));
    text(v, say(v, 'Erde', 'Earth'), x0, cy + 34, { align: 'center', size: 12, color: v.th.muted });
    text(v, say(v, 'Mond', 'Moon'), x1, cy + 34, { align: 'center', size: 12, color: v.th.muted });
  } else {
    drawTile(v, { x: rr.x + 8, y: cy - 30, w: 56, h: 60 }, 'messer');
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.3);
    g.fillRect(x1 + 6, rr.y + 28, 12, rr.h - 48);
    g.restore();
    text(v, say(v, 'Wand', 'wall'), x1 + 14, rr.y + rr.h - 8, { align: 'right', size: 12, color: v.th.muted });
  }
  const from = x0 + (moon ? 24 : 34);
  polyline(v, [[from, cy], [x1 - (moon ? 16 : 0), cy]], withAlpha(badColor(v), 0.35), 1.5, [6, 5]);
  const px = from + u * (x1 - (moon ? 16 : 4) - from);
  dot(v, px, cy, 6, badColor(v));
  arrow(v, px - (phase < 0.5 ? 24 : -24), cy - 16, px - (phase < 0.5 ? 6 : -6), cy - 16, okColor(v), 2);
  text(v, s.hidden ? say(v, 'gesucht: Laufzeit', 'sought: travel time') : say(v, 'Puls hin und zurück', 'pulse there and back'), rr.x + 12, rr.y + 18, { size: 12, color: v.th.muted });
}

export function drawUse(v: View, r: Rect, s: UseState, phase: number): void {
  title(v, say(v, 'Anwendungen', 'Applications'), r.w);
  let y = r.y + 30;
  y += chips(v, r.x + 8, y, r.w - 16, (['dist', 'moon', 'scan', 'cut'] as const).map((id) => ({ id: `use-${id}`, label: useName(v, id), active: s.use === id })), 4, 30) + 8;
  const p = page(v, r, y);
  const rows = useRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  // Breit füllt die Zeichnung den Platz, den die Tabelle (und beim Schneiden der Hinweis) übrig lässt.
  const sh = p.wide ? Math.min(400, p.bottom - y - 26 * (rows.length + 1) - (s.use === 'cut' ? 40 : 14)) : Math.min(170, (p.limit - y) * 0.4);
  scene(v, { x: p.left.x, y, w: p.left.w, h: sh }, s, phase);
  const yt = y + sh + 8;
  if (p.wide) {
    const h = table(v, p.left.x, yt, p.left.w, head, rows, { widths: [1.3, 1], rowH: 26 });
    if (s.use === 'cut' && p.bottom - yt - h > 70) text(v, say(v, `Fleck ${nice(v, s.spot * 1e6)} µm: etwa so dünn wie ein Haar`, `spot ${nice(v, s.spot * 1e6)} µm: about as thin as a hair`), p.left.x, yt + h + 22, { size: 12, color: v.th.muted });
    tail(v, p, y, useMessage(v, s), useShots(v, s));
  } else {
    const h = table(v, p.left.x, yt, p.left.w, head, rows, { widths: [1.45, 1], rowH: 20 });
    tail(v, p, yt + h + 8, useMessage(v, s), useShots(v, s));
  }
}
