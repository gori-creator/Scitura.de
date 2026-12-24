/** Ansicht „Neigung und Sonnenstand“: Sonnenbahn, Einfallswinkel und Bestrahlung über den Tag. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, arrow, axes, badColor, card, chips, dot, label, mainColor, polyline, say, table, title, warnColor, type Message, type Tv, type View } from './common';
import { curve, legend } from './draw';
import { page, tail, type Shot } from './layout';
import { DAY_21, dayIrradiation, bestDayTilt, sunPosition, tiltedIrradiance, type Sky } from './model';

export interface TiltState {
  lat: number;
  /** Monat 1 … 12 (jeweils der 21.). */
  month: number;
  hour: number;
  tilt: number;
  azimuth: number;
  sky: Sky;
  hidden: boolean;
}

export const MONTH_NAMES = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
} as const;

export const dayOf = (s: Pick<TiltState, 'month'>): number => DAY_21[s.month - 1]!;

export const clock = (hour: number): string => {
  const h = Math.floor(hour + 1e-9);
  return `${h}:${String(Math.round((hour - h) * 60)).padStart(2, '0')}`;
};

export function dateText(t: Pick<Tv, 'lang'>, month: number): string {
  return t.lang === 'de' ? `21. ${MONTH_NAMES.de[month - 1]}` : `21 ${MONTH_NAMES.en[month - 1]}`;
}

const COMPASS = {
  de: ['Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten', 'Osten', 'Südosten'],
  en: ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'],
} as const;

/** Name der Himmelsrichtung (0° = Süden, 90° = Westen, −90° = Osten). */
export function compassName(t: Pick<Tv, 'lang'>, azimuth: number): string {
  const k = ((Math.round(azimuth / 45) % 8) + 8) % 8;
  return COMPASS[t.lang][k]!;
}

/**
 * Lage der Sonne im Schnitt durch das Modul (Kreis mit Radius 1): rechts ist die Richtung,
 * in die das Modul zeigt. Steht die Sonne seitlich, liegt sie im Bild näher an der Mitte.
 */
export function sunInSection(elevation: number, sunAzimuth: number, azimuth: number): { x: number; y: number } {
  const e = (elevation * Math.PI) / 180;
  return { x: Math.cos(e) * Math.cos(((sunAzimuth - azimuth) * Math.PI) / 180), y: Math.sin(e) };
}

export function sunState(s: TiltState) {
  const sun = sunPosition(s.lat, dayOf(s), s.hour);
  return { sun, irr: tiltedIrradiance(sun, s.tilt, s.azimuth, s.sky) };
}

export function tiltRows(t: Pick<Tv, 'lang' | 'fmt'>, s: TiltState): string[][] {
  const { sun, irr } = sunState(s);
  const hide = (v: string): string => (s.hidden ? '?' : v);
  const up = sun.elevation > 0;
  const direct = Math.round(irr.direct);
  const diffuse = Math.round(irr.diffuse);
  return [
    [say(t, 'Sonnenhöhe', 'sun elevation'), hide(`${t.fmt.fixed(sun.elevation, 1)}°`)],
    [say(t, 'Sonne im', 'sun in the'), hide(up ? compassName(t, sun.azimuth) : '–')],
    [say(t, 'Einfallswinkel', 'angle of incidence'), hide(up ? `${t.fmt.fixed(irr.incidence, 1)}°` : '–')],
    [say(t, 'direktes Licht', 'direct light'), hide(`${direct} W/m²`)],
    [say(t, 'diffuses Licht', 'diffuse light'), hide(`${diffuse} W/m²`)],
    [say(t, 'zusammen', 'total'), hide(`${direct + diffuse} W/m²`)],
    [say(t, 'Summe des Tages', 'sum of the day'), hide(`${t.fmt.fixed(dayIrradiation(s.lat, dayOf(s), s.tilt, s.azimuth, s.sky), 2)} kWh/m²`)],
    [say(t, 'beste Neigung (Süd)', 'best tilt (south)'), hide(`${bestDayTilt(s.lat, dayOf(s), s.sky)}°`)],
  ];
}

export function tiltMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: TiltState): Message {
  const { sun, irr } = sunState(s);
  if (s.hidden) return { tone: 'info', text: say(t, 'Vermute: Wie muss die Fläche stehen, damit sie viel Licht bekommt?', 'Predict: how must the surface face to receive much light?') };
  if (sun.elevation <= 0) return { tone: 'no', text: say(t, 'Die Sonne steht unter dem Horizont.', 'The sun is below the horizon.') };
  if (s.sky === 'bedeckt') return { tone: 'info', text: say(t, 'Bedeckt: Nur diffuses Licht. Die Richtung der Sonne spielt kaum eine Rolle, eine flache Fläche sieht den ganzen Himmel.', 'Overcast: only diffuse light. The direction of the sun hardly matters; a flat surface sees the whole sky.') };
  if (irr.incidence >= 90) return { tone: 'no', text: say(t, 'Die Sonne steht hinter der Fläche: Sie bekommt nur diffuses Licht.', 'The sun is behind the surface: it gets only diffuse light.') };
  return { tone: 'info', text: say(t, 'Das direkte Licht zählt mit dem Faktor cos θ (θ: Winkel zwischen Sonnenstrahl und Modulsenkrechter). Diffuses Licht kommt dazu.', 'Direct light counts with the factor cos θ (θ: angle between sun ray and module normal). Diffuse light adds to it.') };
}

export function tiltShots(v: Pick<View, 'lang'>): Shot[] {
  return [
    { key: 'neigung', caption: say(v, 'Neigungsmesser', 'inclinometer') },
    { key: 'dach', caption: say(v, 'Dach bestimmt die Neigung', 'the roof sets the tilt') },
    { key: 'sonne', caption: say(v, 'nie direkt hineinsehen', 'never look straight at it') },
    { key: 'wolken', caption: say(v, 'Wolken streuen das Licht', 'clouds scatter light') },
    { key: 'satellit', caption: say(v, 'Satelliten drehen die Flügel zur Sonne', 'satellites turn wings to the sun') },
  ];
}

/** Seitenansicht (Höhe) und Blick von oben (Himmelsrichtung). */
export function drawSky(v: View, r: Rect, s: TiltState): void {
  card(v, r);
  const { sun, irr } = sunState(s);
  const half = r.w * 0.58;
  const gx = r.x + half / 2 + 8;
  const gy = r.y + r.h - 26;
  const R = Math.min(half * 0.44, r.h - 62);
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.arc(gx, gy, R, Math.PI, 2 * Math.PI);
  g.stroke();
  g.restore();
  polyline(v, [[r.x + 10, gy], [r.x + half, gy]], v.th.text, 2);
  // Modul im Schnitt: Es zeigt immer nach rechts, die Himmelsrichtung steht darüber
  const b = (s.tilt * Math.PI) / 180;
  const L = R * 0.55;
  const ex = Math.cos(b) * L * 0.5;
  const ey = Math.sin(b) * L * 0.5;
  const my = gy - 4 - ey;
  polyline(v, [[gx - ex, my - ey], [gx + ex, my + ey]], mainColor(v), 6);
  const nx = Math.sin(b);
  const ny = -Math.cos(b);
  arrow(v, gx, my, gx + nx * R * 0.5, my + ny * R * 0.5, mainColor(v), 1.6);
  if (sun.elevation > 0 && !s.hidden) {
    const at = sunInSection(sun.elevation, sun.azimuth, s.azimuth);
    const sx = gx + at.x * R;
    const sy = gy - at.y * R;
    arrow(v, sx, sy, gx + (sx - gx) * 0.2, my + (sy - my) * 0.2, warnColor(v), 2.2);
    dot(v, sx, sy, 9, warnColor(v));
  }
  label(v, say(v, `rechts: ${compassName(v, s.azimuth)}`, `right: ${compassName(v, s.azimuth)}`), r.x + 10, r.y + 13, { color: v.th.muted });
  label(v, say(v, `Neigung ${v.fmt.num(s.tilt, 0)}°`, `tilt ${v.fmt.num(s.tilt, 0)}°`), r.x + 10, gy + 14);
  // Kompass
  const cx = r.x + half + (r.w - half) / 2;
  const cy = r.y + r.h / 2 + 4;
  const C = Math.min((r.w - half) / 2 - 28, r.h / 2 - 34);
  if (C > 14) {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.beginPath();
    g.arc(cx, cy, C, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    const at = (az: number, rad: number): [number, number] => [cx - Math.sin((az * Math.PI) / 180) * rad, cy + Math.cos((az * Math.PI) / 180) * rad];
    // Blick von oben: Süden unten, Westen links, Osten rechts
    label(v, 'S', cx, cy + C + 16, { align: 'center' });
    label(v, 'N', cx, cy - C - 14, { align: 'center' });
    label(v, say(v, 'O', 'E'), cx + C + 8, cy, { align: 'left' });
    label(v, 'W', cx - C - 8, cy, { align: 'right' });
    const [ax, ay] = at(s.azimuth, C * 0.9);
    arrow(v, cx, cy, ax, ay, mainColor(v), 3);
    if (sun.elevation > 0 && !s.hidden) {
      const [px, py] = at(sun.azimuth, C);
      dot(v, px, py, 7, warnColor(v));
    }
  }
  if (!s.hidden && sun.elevation > 0 && s.sky === 'klar' && irr.incidence < 90) label(v, `θ = ${v.fmt.fixed(irr.incidence, 0)}°`, r.x + half - 4, r.y + 13, { align: 'right' });
}

export function drawDayChart(v: View, r: Rect, s: TiltState): void {
  card(v, r);
  const ax = axes(v, r, { xMin: 0, xMax: 24, yMax: 1100, xLabel: say(v, 'wahre Ortszeit in h', 'solar time in h'), yLabel: say(v, 'Bestrahlung in W/m²', 'irradiance in W/m²'), xTicks: [0, 6, 12, 18, 24] });
  if (s.hidden) {
    label(v, '?', ax.area.x + ax.area.w / 2, ax.area.y + ax.area.h / 2, { size: 26, align: 'center', color: v.th.muted });
    return;
  }
  const day = dayOf(s);
  const line = (tilt: number): [number, number][] => Array.from({ length: 97 }, (_, k) => [k / 4, tiltedIrradiance(sunPosition(s.lat, day, k / 4), tilt, s.azimuth, s.sky).total] as [number, number]);
  curve(v, ax, line(0), altColor(v), 1.8, [6, 4]);
  curve(v, ax, line(s.tilt), mainColor(v));
  const { irr } = sunState(s);
  dot(v, ax.x(s.hour), ax.y(irr.total), 6, badColor(v));
  legend(v, r, [{ text: say(v, 'Modul', 'module'), color: mainColor(v) }, { text: say(v, 'waagerecht', 'flat'), color: altColor(v), dash: true }]);
}

export function drawTiltView(v: View, r: Rect, s: TiltState): void {
  title(v, say(v, 'Neigung und Sonnenstand', 'Tilt and sun position'), r.w, `${dateText(v, s.month)}, ${clock(s.hour)}`);
  let y = r.y + 30;
  const list = [
    { id: 'sky-klar', label: say(v, 'klar', 'clear'), active: s.sky === 'klar' },
    { id: 'sky-bedeckt', label: say(v, 'bedeckt', 'overcast'), active: s.sky === 'bedeckt' },
    { id: 'mon-12', label: say(v, '21. Dezember', '21 December'), active: s.month === 12 },
    { id: 'mon-3', label: say(v, '21. März', '21 March'), active: s.month === 3 },
    { id: 'mon-6', label: say(v, '21. Juni', '21 June'), active: s.month === 6 },
  ];
  y += chips(v, r.x + 8, y, r.w - 16, list, v.compact ? 3 : 5, 28) + 8;
  const p = page(v, r, y);
  const head = [say(v, `Ort: ${v.fmt.num(s.lat, 0)}° Nord`, `site: ${v.fmt.num(s.lat, 0)}° N`), say(v, 'Wert', 'Value')];
  const rows = tiltRows(v, s);
  if (p.wide) {
    const sh = Math.min(200, (p.bottom - y) * 0.4);
    drawSky(v, { x: p.left.x, y, w: p.left.w, h: sh }, s);
    drawDayChart(v, { x: p.left.x, y: y + sh + 8, w: p.left.w, h: p.bottom - y - sh - 8 }, s);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.3, 1], rowH: 24, mark: 5 });
    tail(v, p, y + h + 8, tiltMessage(v, s), tiltShots(v));
  } else {
    const avail = p.limit - y;
    const sh = Math.max(112, Math.min(150, avail * 0.2));
    drawSky(v, { x: p.left.x, y, w: p.left.w, h: sh }, s);
    let yy = y + sh + 8;
    const ch = Math.max(96, Math.min(230, avail - sh - 8 - 9 * 17 - 8 - 90));
    drawDayChart(v, { x: p.left.x, y: yy, w: p.left.w, h: ch }, s);
    yy += ch + 8;
    yy += table(v, p.left.x, yy, p.left.w, head, rows, { widths: [1.3, 1], rowH: 17, mark: 5 }) + 8;
    tail(v, p, yy, tiltMessage(v, s), tiltShots(v));
  }
}
