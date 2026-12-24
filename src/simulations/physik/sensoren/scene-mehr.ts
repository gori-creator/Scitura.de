/** Ansicht „Weitere Sensoren“: Ultraschall-Abstand, Dehnungsmessstreifen und Impulsgeber am Fahrrad. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, axes, box, chips, dot, formula, line, mainColor, okColor, polyline, say, table, text, title, warnColor, type Message, type View } from './common';
import { page, tail, type Page } from './layout';
import { echoTime, GAUGE_K, GAUGE_R, gaugeDelta, gaugeVoltageChange, pulsePeriod, shownDistance, soundSpeed } from './model';
import { drawTile, photoGrid, type ImageKey } from './tiles';

export type More = 'us' | 'dms' | 'reed';
export const moreOf = (v: unknown): More => (v === 'dms' || v === 'reed' ? v : 'us');

export interface MoreState {
  w: More;
  /** Abstand in m und Lufttemperatur in °C. */
  d: number;
  air: number;
  komp: boolean;
  eps: number;
  /** Geschwindigkeit in km/h und Radumfang in m. */
  kmh: number;
  um: number;
  hidden: boolean;
}

/** Temperatur, mit der das Gerät ohne Fühler rechnet. */
export const ASSUMED = 20;

export function moreRows(v: Pick<View, 'lang' | 'fmt'>, s: MoreState): { head: string[]; rows: string[][] } {
  const f = v.fmt;
  const q = (x: string): string => (s.hidden ? '?' : x);
  if (s.w === 'us') {
    const assumed = s.komp ? s.air : ASSUMED;
    return {
      head: [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')],
      rows: [
        [say(v, 'Schallgeschwindigkeit', 'speed of sound'), `${f.fixed(soundSpeed(s.air), 1)} m/s`],
        [say(v, 'Laufzeit hin und zurück', 'time there and back'), `${f.fixed(echoTime(s.d, s.air) * 1000, 2)} ms`],
        [say(v, 'Gerät rechnet mit', 'device assumes'), `${f.num(assumed, 0)} °C`],
        [say(v, 'Anzeige', 'display'), q(`${f.fixed(shownDistance(s.d, s.air, assumed), 3)} m`)],
        [say(v, 'wirklich', 'real'), q(`${f.fixed(s.d, 3)} m`)],
      ],
    };
  }
  if (s.w === 'dms')
    return {
      head: [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')],
      rows: [
        [say(v, 'Dehnung ε', 'strain ε'), `${f.num(s.eps, 0)} µm/m`],
        [say(v, 'Widerstand ungedehnt', 'resistance unstretched'), `${f.num(GAUGE_R, 0)} Ω`],
        [say(v, 'Änderung ΔR', 'change ΔR'), q(`${f.fixed(gaugeDelta(s.eps), 3)} Ω`)],
        [say(v, 'Änderung der Spannung', 'change of voltage'), q(`${f.fixed(gaugeVoltageChange(s.eps) * 1000, 2)} mV`)],
      ],
    };
  const T = pulsePeriod(s.kmh, s.um);
  return {
    head: [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')],
    rows: [
      [say(v, 'Radumfang u', 'circumference u'), `${f.fixed(s.um, 2)} m`],
      [say(v, 'Zeit zwischen Impulsen T', 'time between pulses T'), `${f.num(Math.round(T * 1000), 0)} ms`],
      [say(v, 'Geschwindigkeit v', 'speed v'), q(`${f.fixed(s.kmh, 1)} km/h`)],
    ],
  };
}

export function moreMessage(v: Pick<View, 'lang' | 'fmt'>, s: MoreState): Message {
  const f = v.fmt;
  if (s.w === 'us') {
    const assumed = s.komp ? s.air : ASSUMED;
    const err = (shownDistance(s.d, s.air, assumed) - s.d) * 1000;
    if (s.hidden) return { tone: 'info', text: say(v, 'Der Ton läuft hin und zurück. Wie weit ist das Hindernis?', 'The sound travels there and back. How far is the obstacle?') };
    return Math.abs(err) < 1
      ? { tone: 'ok', text: say(v, `Anzeige und Wirklichkeit passen: Der Weg ist nur die Hälfte des Schallwegs.`, `Display and reality agree: the distance is only half of the sound path.`) }
      : { tone: 'no', text: say(v, `Die Luft hat ${f.num(s.air, 0)} °C, das Gerät rechnet mit ${f.num(assumed, 0)} °C: Fehler ${f.num(Math.round(err), 0)} mm.`, `The air is ${f.num(s.air, 0)} °C, the device assumes ${f.num(assumed, 0)} °C: error ${f.num(Math.round(err), 0)} mm.`) };
  }
  if (s.w === 'dms')
    return {
      tone: 'info',
      text: say(v, `Gedehnt wird der Draht länger und dünner, sein Widerstand steigt (k ≈ ${f.num(GAUGE_K, 0)}). Die Änderung ist winzig, deshalb braucht man eine Brücke und einen Verstärker.`, `When stretched the wire gets longer and thinner, so its resistance rises (k ≈ ${f.num(GAUGE_K, 0)}). The change is tiny, so a bridge and an amplifier are needed.`),
    };
  return {
    tone: 'info',
    text: say(v, 'Jedes Mal, wenn der Magnet vorbeikommt, schließt der Kontakt. Aus Radumfang und Zeit folgt die Geschwindigkeit.', 'Each time the magnet passes, the contact closes. Circumference and time give the speed.'),
  };
}

/** Ultraschall: Modul links, Wand rechts, ein Puls läuft hin (erste Hälfte) und zurück. */
function drawUltrasound(v: View, r: Rect, s: MoreState, phase: number): void {
  box(v, r);
  const x0 = r.x + 100;
  const max = r.x + r.w - 18;
  const wall = x0 + 26 + (s.d / 4) * (max - x0 - 26);
  const cy = r.y + r.h * 0.52;
  drawTile(v, { x: r.x + 8, y: cy - 36, w: 84, h: 72 }, 'ultraschall');
  polyline(v, [[wall, cy - 56], [wall, cy + 56]], v.th.text, 6);
  const t = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
  const px = x0 + t * (wall - x0 - 6);
  const col = phase < 0.5 ? warnColor(v) : okColor(v);
  const g = v.g;
  g.save();
  g.strokeStyle = col;
  g.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    g.arc(px - (phase < 0.5 ? k * 7 : -k * 7), cy, 16, phase < 0.5 ? -0.7 : Math.PI - 0.7, phase < 0.5 ? 0.7 : Math.PI + 0.7);
    g.stroke();
  }
  g.restore();
  text(v, phase < 0.5 ? say(v, 'Puls läuft hin', 'pulse going out') : say(v, 'Echo läuft zurück', 'echo coming back'), r.x + r.w / 2, r.y + 20, { size: 13, color: col, align: 'center', weight: 600 });
  const by = r.y + r.h - 22;
  arrow(v, (x0 + wall) / 2, by, x0, by, v.th.text, 1.6);
  arrow(v, (x0 + wall) / 2, by, wall, by, v.th.text, 1.6);
  text(v, s.hidden ? 'd = ?' : `d = ${v.fmt.fixed(s.d, 2)} m`, (x0 + wall) / 2, by - 8, { size: 13, align: 'center', weight: 700 });
}

/** Biegebalken mit aufgeklebtem Messstreifen nahe der Einspannung. */
function drawGauge(v: View, r: Rect, s: MoreState, phase: number): void {
  box(v, r);
  const x0 = r.x + 34;
  const x1 = r.x + r.w - 56;
  const y0 = r.y + r.h * 0.4;
  const sag = (s.eps / 2000) * Math.min(46, r.h * 0.24) * (1 + 0.04 * Math.sin(phase * 2 * Math.PI));
  const at = (t: number): [number, number] => [x0 + t * (x1 - x0), y0 + sag * t * t * (3 - t) * 0.5];
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.35);
  g.fillRect(r.x + 12, y0 - 34, 22, 68);
  g.restore();
  const pts = Array.from({ length: 31 }, (_, i) => at(i / 30));
  polyline(v, pts.map(([x, y]) => [x, y - 6] as const), v.th.text, 2);
  polyline(v, pts.map(([x, y]) => [x, y + 6] as const), v.th.text, 2);
  polyline(v, [at(1).map((c, i) => c + (i ? -6 : 0)) as [number, number], at(1).map((c, i) => c + (i ? 6 : 0)) as [number, number]], v.th.text, 2);
  // Messstreifen als Mäander auf der Oberseite
  const zig: (readonly [number, number])[] = [];
  for (let k = 0; k < 9; k++) {
    const [x, y] = at(0.08 + k * 0.025);
    zig.push([x, y - (k % 2 ? 17 : 9)], [x + (x1 - x0) * 0.025, y - (k % 2 ? 17 : 9)]);
  }
  polyline(v, zig, warnColor(v), 2);
  text(v, say(v, 'Messstreifen', 'strain gauge'), at(0.19)[0], y0 - 30, { size: 12, color: warnColor(v), align: 'center', weight: 600 });
  const [ex, ey] = at(1);
  polyline(v, [[ex, ey + 8], [ex, ey + 22]], v.th.text, 2);
  drawTile(v, { x: ex - 24, y: ey + 22, w: 48, h: 52 }, 'gewicht');
  text(v, say(v, 'Biegung stark übertrieben', 'bending strongly exaggerated'), r.x + 12, r.y + r.h - 10, { size: 12, color: v.th.muted });
}

/** Rad mit Magnet an einer Speiche und Kontakt an der Gabel, dazu die Impulse (Zeitlupe). */
function drawWheel(v: View, r: Rect, s: MoreState, phase: number): void {
  box(v, r);
  const rad = Math.min(r.h * 0.4, r.w * 0.2);
  const cx = r.x + rad + 26;
  const cy = r.y + r.h / 2 + 6;
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6 + phase * 2 * Math.PI;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * (rad - 3), cy + Math.sin(a) * (rad - 3));
    g.stroke();
  }
  g.restore();
  // Gabel, an der der Kontakt befestigt ist
  polyline(v, [[cx, cy], [cx + 14, cy - rad - 12]], v.th.muted, 4);
  dot(v, cx, cy, 5, v.th.text);
  const a = -Math.PI / 2 + phase * 2 * Math.PI;
  const mx = cx + Math.cos(a) * rad * 0.62;
  const my = cy + Math.sin(a) * rad * 0.62;
  dot(v, mx, my, 7, warnColor(v));
  const near = phase < 0.06 || phase > 0.94;
  const sensorY = cy - rad * 0.62;
  box(v, { x: cx + 12, y: sensorY - 8, w: 30, h: 16 }, { fill: near ? withAlpha(okColor(v), 0.8) : v.th.bg, stroke: v.th.text, width: 1.5 });
  polyline(v, [[cx + 42, sensorY], [cx + rad + 14, r.y + 24]], v.th.muted, 1);
  text(v, say(v, 'Kontakt', 'contact'), cx + rad + 18, r.y + 22, { size: 12, color: v.th.muted });
  text(v, say(v, 'Magnet (orange)', 'magnet (orange)'), r.x + 10, r.y + r.h - 8, { size: 12, color: warnColor(v) });
  // Impulsfolge
  const dx = cx + rad + 20;
  const dw = r.x + r.w - dx - 10;
  if (dw < 90) return;
  const T = pulsePeriod(s.kmh, s.um);
  const span = 2;
  const ax = axes(v, { x: dx - 10, y: cy - 70, w: dw + 20, h: 140 }, { min: 0, max: span, at: [0, 1, 2], label: say(v, 'Zeit in s', 'time in s') }, { min: 0, max: 1.3, label: say(v, 'Signal', 'signal'), numbers: false }, 14);
  const pts: [number, number][] = [[ax.x(0), ax.y(0)]];
  for (let k = 0; k * T < span; k++) {
    const t0 = k * T;
    pts.push([ax.x(t0), ax.y(0)], [ax.x(t0), ax.y(1)], [ax.x(Math.min(span, t0 + 0.03)), ax.y(1)], [ax.x(Math.min(span, t0 + 0.03)), ax.y(0)]);
  }
  pts.push([ax.x(span), ax.y(0)]);
  polyline(v, pts, mainColor(v), 2);
}

function lowerPart(v: View, p: Page, y: number, s: MoreState): void {
  const rect = p.wide ? p.right : p.left;
  let ty = p.wide ? y : y + 0;
  const t = moreRows(v, s);
  ty += table(v, rect.x, ty, rect.w, t.head, t.rows, { widths: [1.5, 1], rowH: v.compact ? 19 : 22 }) + 8;
  const shots =
    s.w === 'us'
      ? [
          { key: 'parksensor' as const, caption: say(v, 'Parksensoren', 'parking sensors') },
          { key: 'fledermaus' as const, caption: say(v, 'Fledermaus: Echo', 'bat: echo') },
          { key: 'delfin' as const, caption: say(v, 'Delfin: Echo', 'dolphin: echo') },
          { key: 'auto' as const, caption: say(v, 'Auto', 'car') },
        ]
      : s.w === 'dms'
        ? [
            { key: 'dms' as const, caption: say(v, 'Messstreifen', 'strain gauge') },
            { key: 'kuechenwaage' as const, caption: say(v, 'Küchenwaage', 'kitchen scale') },
            { key: 'bruecke' as const, caption: say(v, 'Brücken überwachen', 'monitoring bridges') },
            { key: 'personenwaage' as const, caption: say(v, 'Personenwaage', 'bathroom scale') },
          ]
        : [
            { key: 'reed' as const, caption: say(v, 'Reedkontakt', 'reed switch') },
            { key: 'hall' as const, caption: say(v, 'Hall-Sensor', 'Hall sensor') },
            { key: 'tacho' as const, caption: say(v, 'Fahrradtacho', 'bike computer') },
            { key: 'haustuer' as const, caption: say(v, 'Tür offen? auch Reedkontakt', 'door open? reed switch too') },
          ];
  tail(v, p, ty, moreMessage(v, s), shots);
}

export function drawMore(v: View, r: Rect, s: MoreState, phase: number): void {
  title(v, say(v, 'Weitere Sensoren', 'More sensors'), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: 'w-us', label: say(v, 'Ultraschall', 'ultrasound'), active: s.w === 'us' },
      { id: 'w-dms', label: say(v, 'Dehnung', 'strain'), active: s.w === 'dms' },
      { id: 'w-reed', label: say(v, 'Impulsgeber', 'pulse sensor'), active: s.w === 'reed' },
    ],
    3,
    30,
  ) + 8;
  const p = page(v, r, y);
  const h = p.wide ? 270 : 180;
  const scene: Rect = { x: p.left.x, y, w: p.left.w, h };
  if (s.w === 'us') drawUltrasound(v, scene, s, phase);
  else if (s.w === 'dms') drawGauge(v, scene, s, phase);
  else drawWheel(v, scene, s, phase);
  let below = y + h + 8;
  const parts: (string | readonly [string, string])[] = s.w === 'us' ? ['d =', ['c · t', '2']] : s.w === 'dms' ? ['ΔR = k · ε · R'] : ['v =', ['u', 'T']];
  if (p.wide) {
    below += formula(v, p.left.x + 6, below, parts, { size: 15 }) + 4;
    line(v, say(v, s.w === 'us' ? 't: Laufzeit hin und zurück' : s.w === 'dms' ? 'ε: relative Längenänderung' : 'T: Zeit zwischen zwei Impulsen', s.w === 'us' ? 't: time there and back' : s.w === 'dms' ? 'ε: relative change in length' : 'T: time between two pulses'), p.left.x + 6, below + 12, p.left.w - 12, { size: 12, color: v.th.muted });
  }
  if (p.wide) {
    const extra: [ImageKey, string, string][] =
      s.w === 'us'
        ? [['ultraschall', 'Ultraschallmodul', 'ultrasonic module'], ['parkhaus', 'Parkhaus', 'car park'], ['lautsprecher', 'Schall erzeugen', 'making sound']]
        : s.w === 'dms'
          ? [['digitalwaage', 'Digitalwaage', 'digital scale'], ['kraftmesser', 'Federkraftmesser', 'spring balance'], ['gewicht', 'Wägestück', 'weight']]
          : [['fahrradrad', 'Vorderrad', 'front wheel'], ['stabmagnet', 'Magnet', 'magnet'], ['klingel', 'Klingel', 'bell']];
    photoGrid(v, p.left.x, below + 26, p.left.w, p.bottom, extra.map(([key, de, en]) => ({ key, caption: say(v, de, en) })), 180);
  }
  lowerPart(v, p, p.wide ? y : below, s);
}
