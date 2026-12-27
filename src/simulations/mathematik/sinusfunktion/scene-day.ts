/** „Tageslänge“: Sonnenbogen eines Tages und die Tageslänge über das Jahr mit Sinuskurve. */
import { roundRect, type Rect } from '../../../sim-core';
import { dateOfDay, dayDeviation, dayFit, dayLength, declination, evaluate, MONTH_DAYS, sunAltitude, YEAR } from './model';
import { badge, chart, dot, infoCard, label, line, measure, ticks, type Row, type View } from './ui';

export interface DayState {
  lat: number;
  day: number;
  /** Sinuskurve einzeichnen? */
  fit: boolean;
  secret: boolean;
}

export const MONTHS = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

export function dateText(lang: 'de' | 'en', n: number): string {
  const { month, day } = dateOfDay(n);
  return lang === 'de' ? `${day}. ${MONTHS.de[month]}` : `${day} ${MONTHS.en[month]}`;
}

const PLACE: Record<string, [string, string]> = {
  '0': ['Äquator', 'equator'],
  '35': ['wie Kreta', 'like Crete'],
  '48': ['wie München', 'like Munich'],
  '54': ['wie Kiel', 'like Kiel'],
  '65': ['wie Nordisland', 'like northern Iceland'],
};
export const latText = (v: Pick<View, 'say'>, lat: number): string => v.say(`${lat}° Nord, ${PLACE[String(lat)]?.[0] ?? ''}`, `${lat}° north, ${PLACE[String(lat)]?.[1] ?? ''}`);

const hm = (v: View, hours: number) => {
  const min = Math.round(hours * 60);
  return v.say(`${Math.floor(min / 60)} h ${min % 60} min`, `${Math.floor(min / 60)} h ${min % 60} min`);
};
const clock = (h: number) => {
  const min = Math.round(h * 60);
  return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
};

/** Himmel mit dem Weg der Sonne von 0 bis 24 Uhr (wahre Ortszeit). */
function drawSky(v: View, R: Rect, s: DayState): void {
  const g = v.g;
  const th = v.th;
  const len = dayLength(s.lat, s.day);
  g.save();
  roundRect(g, R.x, R.y, R.w, R.h, 14);
  g.clip();
  const lo = -62;
  const hi = 108;
  const X = (hour: number) => R.x + 8 + ((R.w - 16) * hour) / 24;
  const Y = (alt: number) => R.y + R.h - 20 - ((alt - lo) / (hi - lo)) * (R.h - 26);
  const horizon = Y(0);
  const sky = g.createLinearGradient(0, R.y, 0, horizon);
  sky.addColorStop(0, th.dark ? '#14284d' : '#8cc4f5');
  sky.addColorStop(1, th.dark ? '#3c4f74' : '#e4f3ff');
  g.fillStyle = sky;
  g.fillRect(R.x, R.y, R.w, horizon - R.y);
  // Boden: unter dem Horizont ist Nacht
  const soil = g.createLinearGradient(0, horizon, 0, R.y + R.h);
  soil.addColorStop(0, th.dark ? '#1c3a30' : '#79b26c');
  soil.addColorStop(1, th.dark ? '#0c1620' : '#3f6b47');
  g.fillStyle = soil;
  g.fillRect(R.x, horizon, R.w, R.y + R.h - horizon);
  g.fillStyle = th.dark ? '#2a5040' : '#8fc47c';
  g.beginPath();
  g.moveTo(R.x, horizon);
  g.quadraticCurveTo(R.x + R.w * 0.2, horizon - 20, R.x + R.w * 0.45, horizon);
  g.quadraticCurveTo(R.x + R.w * 0.72, horizon - 27, R.x + R.w, horizon);
  g.closePath();
  g.fill();
  // Weg der Sonne
  const path = (from: number, to: number, color: string, width: number, dash: number[]) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const h = from + ((to - from) * i) / 80;
      if (i) g.lineTo(X(h), Y(sunAltitude(s.lat, s.day, h)));
      else g.moveTo(X(h), Y(sunAltitude(s.lat, s.day, h)));
    }
    g.stroke();
    g.setLineDash([]);
  };
  const rise = 12 - len / 2;
  const set = 12 + len / 2;
  const night = 'rgba(255,255,255,0.45)';
  path(0, rise, night, 1.6, [4, 5]);
  path(set, 24, night, 1.6, [4, 5]);
  path(rise, set, th.dark ? '#ffd257' : '#f08c00', 4, []);
  // Sonne am höchsten Punkt
  const noon = sunAltitude(s.lat, s.day, 12);
  const sr = Math.max(9, Math.min(20, R.w * 0.045));
  const glow = g.createRadialGradient(X(12), Y(noon), 1, X(12), Y(noon), sr * 2.6);
  glow.addColorStop(0, 'rgba(255,214,80,0.95)');
  glow.addColorStop(1, 'rgba(255,214,80,0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(X(12), Y(noon), sr * 2.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffc928';
  g.beginPath();
  g.arc(X(12), Y(noon), sr, 0, Math.PI * 2);
  g.fill();
  // Stundenmarken
  for (const h of [0, 6, 12, 18, 24]) {
    line(v, X(h), R.y + R.h - 18, X(h), R.y + R.h - 14, 'rgba(255,255,255,0.7)', 1.5);
    label(v, `${h}`, Math.max(R.x + 12, Math.min(R.x + R.w - 12, X(h))), R.y + R.h - 7, 40, { size: 11.5, color: '#ffffff', align: 'center', weight: 700 });
  }
  const times = [
    [rise, 'Aufgang', 'sunrise'],
    [set, 'Untergang', 'sunset'],
  ] as const;
  times.forEach(([h, de, en], i) => {
    dot(v, X(h), horizon, 5, th.series[3]!);
    const text = s.secret ? v.say(de, en) : `${v.say(de, en)} ${clock(h)}`;
    // An kurzen Tagen rücken die beiden Schilder auseinander
    const half = measure(v, text, 11.5, 700) / 2 + 12;
    const x = i ? Math.max(X(h), X(12) + half) : Math.min(X(h), X(12) - half);
    badge(v, text, x, horizon + 17, th.series[0]!, { lo: R.x + 4, hi: R.x + R.w - 4, size: 11.5 });
  });
  g.restore();
  label(v, dateText(v.lang, s.day), R.x + 12, R.y + 17, R.w * 0.6, { size: 15, weight: 800 });
  label(v, latText(v, s.lat), R.x + 12, R.y + 35, R.w * 0.7, { size: 12.5 });
}

function drawYear(v: View, R: Rect, s: DayState): void {
  const fit = dayFit(s.lat);
  const starts: [number, string][] = [];
  let n = 1;
  for (let m = 0; m < 12; m++) {
    starts.push([n + MONTH_DAYS[m]! / 2, MONTHS[v.lang][m]!.slice(0, 1)]);
    n += MONTH_DAYS[m]!;
  }
  const c = chart(v, R, {
    x: [1, YEAR],
    y: [0, 24],
    xTicks: starts,
    yTicks: ticks(0, 24, 4, (h) => v.fmt.num(h, 0)),
    yName: v.say('Tageslänge in Stunden', 'day length in hours'),
  });
  line(v, c.r.x, c.Y(12), c.r.x + c.r.w, c.Y(12), v.th.muted, 1, [3, 4]);
  c.curve((t) => dayLength(s.lat, t), v.th.series[0]!, 4);
  if (s.fit && !s.secret) c.curve((t) => evaluate(fit, t), v.th.series[1]!, 2, 1, YEAR, [7, 5]);
  const len = dayLength(s.lat, s.day);
  line(v, c.X(s.day), c.r.y, c.X(s.day), c.r.y + c.r.h, v.th.series[3]!, 1.6, [4, 4]);
  dot(v, c.X(s.day), c.Y(len), 7, v.th.series[3]!);
  if (!s.secret) badge(v, `${v.fmt.fixed(len, 1)} h`, c.X(s.day), c.Y(len) + (len > 19 ? 18 : -18), v.th.series[3]!, { lo: c.r.x, hi: c.r.x + c.r.w });
  // Legende oben links: dort verläuft keine Kurve
  const ly = c.Y(22.8);
  line(v, c.r.x + 8, ly, c.r.x + 24, ly, v.th.series[0]!, 4);
  label(v, v.say('Modell', 'model'), c.r.x + 29, ly, 60, { size: 11.5 });
  if (s.fit && !s.secret) {
    const x = c.r.x + 37 + measure(v, v.say('Modell', 'model'), 11.5);
    line(v, x, ly, x + 18, ly, v.th.series[1]!, 2, [6, 4]);
    label(v, v.say('Sinus', 'sine'), x + 23, ly, 60, { size: 11.5 });
  }
}

export function fitTerm(v: Pick<View, 'fmt'>, lat: number): string {
  const f = dayFit(lat);
  return `L(t) ≈ ${v.fmt.num(f.a, 2)} · sin(2π/365 · (t − 81)) + ${v.fmt.num(f.d, 1)}`;
}

function rows(v: View, s: DayState): Row[] {
  const note = v.say('Modell: cos H = −tan φ · tan δ (ohne Lichtbrechung), δ ist die Deklination der Sonne.', 'Model: cos H = −tan φ · tan δ (without refraction), δ is the sun’s declination.');
  if (s.secret)
    return [
      { text: v.say('Wie lang ist dieser Tag? Lies am Diagramm ab.', 'How long is this day? Read it off the chart.'), bold: true },
      { text: v.say('Welche Sinuskurve passt: a, b, c, d?', 'Which sine curve fits: a, b, c, d?') },
      { text: note, muted: true },
    ];
  const dev = dayDeviation(s.lat);
  const fitting: Row =
    s.lat === 0
      ? { text: v.say('Am Äquator dauert jeder Tag 12 Stunden: a = 0.', 'At the equator every day lasts 12 hours: a = 0.'), bold: true }
      : { text: `${v.say('größte Abweichung der Sinuskurve', 'largest error of the sine curve')}: ${v.fmt.num(Math.round(dev * 60), 0)} min${dev < 0.25 ? v.say(' – passt gut', ' – fits well') : dev > 0.6 ? v.say(' – passt schlecht', ' – fits poorly') : ''}`, color: v.th.series[1]!, bold: true };
  return [
    { text: `${v.say('Tageslänge', 'day length')}: ${hm(v, dayLength(s.lat, s.day))}`, big: true },
    { text: v.say(`Sonne mittags ${v.fmt.num(sunAltitude(s.lat, s.day, 12), 0)}° hoch, δ ≈ ${v.fmt.num(declination(s.day), 1)}°`, `noon sun ${v.fmt.num(sunAltitude(s.lat, s.day, 12), 0)}° high, δ ≈ ${v.fmt.num(declination(s.day), 1)}°`) },
    ...(s.fit ? [{ text: fitTerm(v, s.lat), bold: true } as Row, fitting] : []),
    { text: note, muted: true },
  ];
}

export function drawDayView(v: View, W: number, H: number, s: DayState): void {
  const gap = 8;
  let sky: Rect;
  let year: Rect;
  let info: Rect;
  if (!v.compact) {
    const sw = Math.round(W * 0.45);
    const sh = Math.round(H * 0.56);
    sky = { x: gap, y: gap, w: sw - gap, h: sh - gap };
    info = { x: gap, y: sh + gap, w: sw - gap, h: H - sh - 2 * gap };
    year = { x: sw + gap, y: gap, w: W - sw - 2 * gap, h: H - 2 * gap };
  } else {
    const sh = Math.round(H * 0.34);
    const ih = Math.round(Math.min(200, H * 0.3));
    sky = { x: 4, y: 4, w: W - 8, h: sh };
    year = { x: 4, y: sh + 10, w: W - 8, h: H - sh - ih - 20 };
    info = { x: 4, y: H - ih - 4, w: W - 8, h: ih };
  }
  drawSky(v, sky, s);
  drawYear(v, year, s);
  infoCard(v, info, v.say('Dieser Tag', 'This day'), rows(v, s), v.th.series[3]!);
}
