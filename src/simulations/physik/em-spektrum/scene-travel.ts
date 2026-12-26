/** Ansicht „Laufzeit“: ein Signal von der Erde zum Ziel, Zeiten im Vergleich. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawBody, drawEarth, drawRoom, drawSpace } from './art';
import { banner, bannerHeight, box, layout, loc, mythMessage, paragraph, say, segment, text, values, type View } from './common';
import { lengthText, timeText } from './fmt';
import { hbars } from './graph';
import { C_LIGHT, MARS_RANGE, TARGETS, travelTime, type TargetId } from './model';
import { photos, picture, type ImageKey } from './tiles';

export interface TravelState {
  ziel: TargetId;
  /** Fortschritt des Signals 0…1 */
  travel: number;
  phase: number;
}

const TARGET_PHOTO: Partial<Record<TargetId, ImageKey>> = { raum: 'router', gps: 'gpssat', geo: 'dish', mond: 'moon', sonne: 'sun' };
export const TARGET_ORDER: readonly TargetId[] = ['raum', 'gps', 'geo', 'mond', 'sonne', 'mars'];

/** Strecken ab 1 Mio. km in Millionen Kilometern. */
const distanceText = (v: View, d: number): string => (d >= 1e9 ? `${v.fmt.num(d / 1e9, 1)}\u00a0${say(v, 'Mio.\u00a0km', 'million km')}` : lengthText(v.fmt, d));

function scene(v: View, r: Rect, s: TravelState): void {
  const g = v.g;
  const th = v.th;
  const tg = TARGETS[s.ziel];
  const room = s.ziel === 'raum';
  const cy = r.y + r.h * 0.5;
  const floorY = r.y + r.h * 0.78;
  if (room) drawRoom(g, th, r.x, r.y, r.w, r.h, floorY);
  else drawSpace(g, r.x, r.y, r.w, r.h, v.image('stars'));
  const sr = Math.max(16, Math.min(r.h * 0.18, v.compact ? 30 : 42));
  const ex = r.x + 16 + sr;
  const tx = r.x + r.w - 16 - sr * 1.2;
  const labelCol = room ? th.text : '#e8edf6';
  let srcR = sr;
  if (room) {
    picture(v, { x: ex - sr, y: floorY - sr * 3, w: sr * 2, h: sr * 3 }, 'phone');
    srcR = sr * 0.8;
  } else drawEarth(g, ex, cy, sr, v.image('earth'));
  let tgtR = sr;
  if (s.ziel === 'raum' || s.ziel === 'gps' || s.ziel === 'geo') {
    const w = sr * (s.ziel === 'raum' ? 2.4 : 3);
    const top = room ? floorY - sr * 2 : cy - sr;
    picture(v, { x: tx - w / 2, y: top, w, h: sr * 2 }, TARGET_PHOTO[s.ziel]!);
    tgtR = w / 2;
  } else {
    const rr = s.ziel === 'sonne' ? sr * 1.1 : sr * 0.75;
    drawBody(g, s.ziel, tx, cy, rr, s.ziel === 'mond' ? v.image('moon') : s.ziel === 'sonne' ? v.image('sun') : null);
    tgtR = rr;
  }
  text(v, room ? say(v, 'Handy', 'phone') : say(v, 'Erde', 'Earth'), r.x + 12, r.y + r.h - 10, { size: 12, weight: 700, color: labelCol });
  text(v, loc(v, [tg.name.de, tg.name.en]), r.x + r.w - 12, r.y + r.h - 10, { size: 12, weight: 700, color: labelCol, align: 'right' });
  const ax = ex + srcR + 6;
  const bx = tx - tgtR - 8;
  segment(v, ax, cy, bx, cy, room ? withAlpha(th.muted, 0.6) : 'rgba(220,230,255,0.45)', 1, [4, 6]);
  const sx = ax + (bx - ax) * s.travel;
  const sig = room ? th.series[2]! : '#7dffb0';
  g.save();
  g.strokeStyle = sig;
  g.shadowColor = sig;
  g.shadowBlur = 8;
  g.lineWidth = 2.5;
  g.beginPath();
  for (let k = -36; k <= 0; k++) {
    const x = sx + k;
    const y = cy + Math.sin(k * 0.8 + s.phase * 4) * 9 * Math.exp(-(k * k) / 340);
    if (k === -36) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.restore();
}

function compare(v: View, r: Rect, s: TravelState): void {
  const th = v.th;
  box(v, r);
  text(v, say(v, 'Laufzeit t = s : c (Balken logarithmisch)', 'travel time t = s / c (log bars)'), r.x + 10, r.y + 16, { size: 12, weight: 700, color: th.muted });
  const lo = -8;
  const hi = 3;
  hbars(
    v,
    { x: r.x + 10, y: r.y + 22, w: r.w - 20, h: r.h - 26 },
    TARGET_ORDER.map((id) => {
      const t = travelTime(TARGETS[id].d);
      const full = loc(v, [TARGETS[id].name.de, TARGETS[id].name.en]);
      return { label: full.replace(/ \(.*\)$/, ''), value: v.hidden && id === s.ziel ? 0 : t, text: v.hidden && id === s.ziel ? '?' : timeText(v.fmt, t), color: id === s.ziel ? th.series[0]! : withAlpha(th.series[0]!, 0.4) };
    }),
    (t) => (Math.log10(t) - lo) / (hi - lo),
  );
}

function table(v: View, r: Rect, s: TravelState): void {
  const d = TARGETS[s.ziel].d;
  const t = travelTime(d);
  const factor = t / 3;
  const rows = [
    { label: say(v, 'Strecke s', 'distance s'), value: distanceText(v, d) },
    { label: say(v, 'Zeit hin', 'time there'), value: v.hidden ? '?' : timeText(v.fmt, t), strong: true },
    { label: say(v, 'Zeit hin und zurück', 'there and back'), value: v.hidden ? '?' : timeText(v.fmt, 2 * t) },
    { label: say(v, 'schon unterwegs', 'on the way'), value: v.hidden ? '?' : timeText(v.fmt, t * s.travel) },
  ];
  const h = values(v, r, rows);
  const note =
    s.ziel === 'mars'
      ? say(v, `Der Mars ist zwischen ${distanceText(v, MARS_RANGE[0])} und ${distanceText(v, MARS_RANGE[1])} entfernt: ${timeText(v.fmt, travelTime(MARS_RANGE[0]))} bis ${timeText(v.fmt, travelTime(MARS_RANGE[1]))}.`, `Mars is between ${distanceText(v, MARS_RANGE[0])} and ${distanceText(v, MARS_RANGE[1])} away: ${timeText(v.fmt, travelTime(MARS_RANGE[0]))} to ${timeText(v.fmt, travelTime(MARS_RANGE[1]))}.`)
      : s.ziel === 'gps'
        ? say(v, 'Ein Uhrfehler von 1 µs wäre schon rund 300 m Ortungsfehler.', 'A clock error of 1 µs would already be about 300 m of position error.')
        : factor < 1
          ? say(v, `Im Bild: ${v.fmt.num(1 / factor, 0)}-mal langsamer`, `In the picture: ${v.fmt.num(1 / factor, 0)} times slower`)
          : say(v, `Im Bild: ${v.fmt.num(factor, 0)}-mal schneller`, `In the picture: ${v.fmt.num(factor, 0)} times faster`);
  if (r.h - h > 18) paragraph(v, note, r.x + 4, r.y + h + 3, r.w - 8, { size: 12.5, color: v.th.muted });
}

export function drawTravelView(v: View, r: Rect, s: TravelState): void {
  const L = layout(v, r, 0, v.compact ? { a: 0.18, b: 0.29, t: 0.15 } : { body: 0.7, wide: 0.55 });
  scene(v, L.a, s);
  compare(v, L.b, s);
  table(v, L.t, s);
  text(v, `c = ${v.fmt.num(C_LIGHT / 1000, 0)}\u00a0km/s`, L.a.x + L.a.w - 8, L.a.y + 18, { size: 12, weight: 700, align: 'right', color: s.ziel === 'raum' ? v.th.text : '#e8edf6' });
  const msg = mythMessage(v, ['„Licht und Gammastrahlung sind schneller als Funk.“', '“Light and gamma rays are faster than radio.”'], [
    'Im Vakuum läuft jede elektromagnetische Welle mit c. Die Wellenlänge ändert an der Geschwindigkeit nichts.',
    'In a vacuum every electromagnetic wave travels at c. The wavelength does not change the speed.',
  ]);
  const bh = bannerHeight(v, msg, L.foot.w);
  banner(v, L.foot.x, L.foot.y, L.foot.w, msg);
  const list = TARGET_ORDER.filter((id) => TARGET_PHOTO[id]);
  photos(
    v,
    { x: L.foot.x, y: L.foot.y + bh + 5, w: L.foot.w, h: L.foot.h - bh - 5 },
    list.map((id) => TARGET_PHOTO[id]!),
    { ids: list.map((id) => `ziel-${id}`), active: `ziel-${s.ziel}` },
  );
}
