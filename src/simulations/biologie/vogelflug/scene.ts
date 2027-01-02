/** Ansichten: Federn, Flügel im Wind, Gleiten und Segeln, Flugarten, Knochen. Flügelformen: `drawSorter`. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chipRow, curve, frame, handle, label, loc, meter, num, paragraph, photo, plate, row, slider, split, T, type PanelView } from '../../../sim-core/bio';
import { AREAS, BEATS, CEILING, flight, GAPS, GLIDE, GLIDERS, lift, outerRadius, reach, sink, STALL, stiffness, STYLES, T_MAX, THERMAL, WEIGHT, type Area, type Glider, type Style } from './model';
import { FEATHER_NAMES, GLIDER_NAMES, GLIDER_PICS, STYLE_NAMES, STYLE_PICS, STYLE_TEXT, type Feather } from './names';

const int = (v: PanelView, x: number): string => num(x, v.lang, 0);
const clampTo = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
/** Foto in der Mitte der Fläche */
function centred(v: PanelView, key: string, r: Rect): void {
  const img = v.image(key);
  if (!img) return;
  const k = Math.min(r.w / img.width, r.h / img.height);
  v.g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
}
/** genau auf die Fläche beschnitten, Ecken rund */
function clipBox(v: PanelView, r: Rect, draw: () => void): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 10);
  v.g.clip();
  draw();
  v.g.restore();
}
function arrow(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, w = 3): void {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const s = 5 + w * 1.6;
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.moveTo(x1 - s * Math.cos(a - 0.55), y1 - s * Math.sin(a - 0.55));
  g.lineTo(x1, y1);
  g.lineTo(x1 - s * Math.cos(a + 0.55), y1 - s * Math.sin(a + 0.55));
  g.stroke();
}

/* ---------- Federn ---------- */
const BROWN = '#6b4f37';
const QUILL = '#d9c7a4';
const DOWN = '#eef1f4';
export function drawFeather(v: PanelView, r: Rect, kind: Feather, open: number, set: (open: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.4, 0.45);
  const green = v.th.series[2]!;
  const wing = kind === 'schwung';
  card(v, a, v.th.series[3]!);
  let y = cardTitle(v, a, loc(v, FEATHER_NAMES[kind]), v.th.series[3]!);
  y += chipRow(v, a.x + 12, y, a.w - 24, (['schwung', 'daune'] as const).map((k) => ({ id: `feder-${k}`, name: FEATHER_NAMES[k], on: k === kind, color: v.th.series[3]! })), 2) + 8;
  const th = f.narrow ? 62 : 84;
  const p: Rect = { x: a.x + 14, y, w: a.w - 28, h: a.y + a.h - th - y - 4 };
  if (!v.th.dark) {
    // heller Flaum auf hellem Grund: Himmel dahinter
    roundRect(g, p.x, p.y, p.w, p.h, 12);
    g.fillStyle = withAlpha(v.th.series[0]!, 0.16);
    g.fill();
  }
  centred(v, wing ? 'schwungfeder' : 'daunenfeder', { x: p.x, y: p.y + 4, w: p.w, h: p.h - 8 });
  const about = v.hide
    ? T(v, 'Welche Aufgabe hat diese Feder? Achte auf die Fahne.', 'What is the job of this feather? Look at the vane.')
    : wing
      ? T(v, 'Feste, glatte Fahne. Viele davon bilden die Fläche des Flügels.', 'Firm, smooth vane. Many of them form the surface of the wing.')
      : T(v, 'Weich und locker. Zwischen den Ästen steht Luft, das hält warm.', 'Soft and loose. Air stays between the barbs and keeps the bird warm.');
  paragraph(v, about, a.x + 14, a.y + a.h - th + 4, a.w - 28, { size: 15, maxH: th - 10 });

  card(v, b, green);
  const title = !wing ? T(v, 'Unter der Lupe: keine Haken', 'Magnified: no hooks') : open === 0 ? T(v, 'Unter der Lupe: geschlossene Fahne', 'Magnified: closed vane') : T(v, 'Aufgerissen: streiche nach oben glatt', 'Torn open: stroke upwards to close');
  const y0 = cardTitle(v, b, v.hide ? T(v, 'Unter der Lupe', 'Magnified') : title, green);
  const bt = f.narrow ? 46 : 52;
  const z: Rect = { x: b.x + 12, y: y0, w: b.w - 24, h: b.y + b.h - bt - y0 };
  clipBox(v, z, () => {
    g.fillStyle = v.th.dark ? '#22405c' : wing ? '#cfe4f5' : '#7ea6c8';
    g.fillRect(z.x, z.y, z.w, z.h);
    const sx = z.x + 34;
    const n = GAPS + 1;
    const len = z.w - 46;
    const rise = Math.min(z.h * 0.26, len * 0.34);
    const pitch = (z.h - 22 - rise) / (n - 0.6);
    g.lineCap = 'round';
    if (!wing) {
      // Daune: weiche Äste mit feinen, losen Strahlen
      const t = v.still ? 0 : v.time;
      for (let i = 0; i < 7; i++) {
        const by = z.y + z.h * (1.04 - i * 0.14);
        const wob = Math.sin(t * 0.8 + i * 1.7) * 5;
        const at = (q: number) => ({ x: sx + len * q, y: by - rise * Math.sin(q * 1.9) * (0.75 + (i % 3) * 0.1) + Math.sin(q * 7 + i * 2) * 7 * q + wob * q });
        for (let k = 3; k < 90; k++) {
          const c = at(k / 90);
          const d = (k % 2 ? 1 : -1) * (17 + ((k * 7 + i * 5) % 13));
          g.strokeStyle = withAlpha(DOWN, 0.75);
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(c.x, c.y);
          g.quadraticCurveTo(c.x + 9, c.y + d * 0.5, c.x + 6 + ((k * 3) % 9), c.y + d);
          g.stroke();
        }
        g.strokeStyle = '#ffffff';
        g.lineWidth = 3;
        g.beginPath();
        for (let k = 0; k <= 30; k++) {
          const c = at(k / 30);
          if (k) g.lineTo(c.x, c.y);
          else g.moveTo(c.x, c.y);
        }
        g.stroke();
      }
    } else {
      const isOpen = (i: number) => i >= GAPS - open && i >= 0 && i < GAPS;
      // Ende der Äste: an offenen Lücken weggebogen
      const bend = (i: number) => (isOpen(i) ? 0.2 : 0) * pitch - (isOpen(i - 1) ? 0.2 : 0) * pitch + (isOpen(i) || isOpen(i - 1) ? Math.sin(i * 2.4) * pitch * 0.42 : 0);
      const at = (i: number, q: number) => ({ x: sx + len * q, y: z.y + z.h - 8 - pitch * (i + 0.1) - rise * q * (0.75 + 0.25 * (1 - q)) + bend(i) * q * q });
      for (let i = 0; i < GAPS; i++) {
        const torn = isOpen(i);
        const N = Math.max(18, Math.round(len / 9));
        for (let k = 1; k < N; k++) {
          const q = k / N;
          const c = at(i, q);
          const u = at(i + 1, Math.min(1, q + 0.03));
          const share = torn ? 0.27 : 0.8;
          // Hakenstrahl vom unteren Ast nach oben, Bogenstrahl vom oberen Ast nach unten
          const ex = c.x + (u.x - c.x) * share;
          const ey = c.y + (u.y - c.y) * share;
          g.strokeStyle = '#8f6c4c';
          g.lineWidth = 1.7;
          g.beginPath();
          g.moveTo(c.x, c.y);
          g.lineTo(ex, ey);
          g.stroke();
          g.strokeStyle = '#c69a6d';
          g.beginPath();
          g.moveTo(u.x + 3, u.y);
          g.lineTo(u.x - (u.x - c.x) * (torn ? 0.24 : 0.75) + 3, u.y - (u.y - c.y) * (torn ? 0.24 : 0.75));
          g.stroke();
          g.strokeStyle = torn ? '#f0b35c' : '#f7d08a';
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(ex + 2, ey, 2.3, Math.PI, Math.PI * 2.3);
          g.stroke();
        }
      }
      for (let i = 0; i <= GAPS; i++) {
        g.strokeStyle = BROWN;
        g.lineWidth = Math.min(7, pitch * 0.2);
        g.beginPath();
        for (let k = 0; k <= 16; k++) {
          const c = at(i, k / 16);
          if (k) g.lineTo(c.x, c.y);
          else g.moveTo(c.x, c.y);
        }
        g.stroke();
      }
    }
    // Schaft
    g.strokeStyle = wing ? QUILL : '#ffffff';
    g.lineWidth = wing ? 18 : 10;
    g.beginPath();
    g.lineCap = 'butt';
    g.moveTo(sx - 6, z.y + z.h);
    g.lineTo(sx - 2, z.y);
    g.stroke();
  });
  if (!v.hide || open > 0) plate(v, { x: z.x + 46, y: z.y + 8, w: 64, h: 25 }, T(v, 'Schaft', 'shaft'), v.th.series[3]!, 13);
  if (!v.hide) {
    const q = wing ? (open === 0 ? T(v, 'Haken greifen ein', 'hooks hold on') : T(v, 'Haken lose', 'hooks loose')) : T(v, 'lose Strahlen, viel Luft', 'loose barbules, much air');
    plate(v, { x: z.x + z.w - 178, y: z.y + z.h - 33, w: 170, h: 25 }, q, wing && open > 0 ? v.th.series[1]! : green, 13);
  }
  if (wing) v.grab('fahne', z, (_, py) => set(Math.min(open, Math.round(clampTo(((py - z.y) / z.h) * GAPS, 0, GAPS)))));
  const tip = v.hide
    ? T(v, 'Was geschieht beim Putzen mit dem Schnabel?', 'What happens when a bird preens with its beak?')
    : wing
      ? open > 0
        ? T(v, `${open} von ${GAPS} Lücken offen. So putzt auch ein Vogel: mit dem Schnabel glattziehen.`, `${open} of ${GAPS} gaps open. Birds preen like this too, pulling the vane smooth.`)
        : T(v, 'Feine Haken halten die Äste zusammen. Kaum Luft kommt hindurch.', 'Fine hooks hold the barbs together. Hardly any air gets through.')
      : T(v, 'Ohne Haken entsteht keine feste Fläche.', 'Without hooks no firm surface forms.');
  paragraph(v, tip, b.x + 14, b.y + b.h - bt + 6, b.w - 28, { size: 14.5, maxH: bt - 10 });
}

/* ---------- Flügel im Wind ---------- */
export function drawWind(v: PanelView, r: Rect, speed: number, deg: number, area: Area, set: (x: { v?: number; w?: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.5);
  const blue = v.th.series[0]!;
  const green = v.th.series[2]!;
  const red = v.th.series[1]!;
  const F = lift(speed, deg, AREAS[area]);
  const flies = F >= WEIGHT;
  const stalled = deg > STALL && speed > 0;
  card(v, a, blue);
  const y0 = cardTitle(v, a, v.hide || !stalled ? T(v, 'Flügel von der Seite', 'Wing from the side') : T(v, 'Zu steil: Die Strömung reißt ab', 'Too steep: the flow breaks away'), stalled && !v.hide ? red : blue);
  const sh = f.narrow ? 92 : 96;
  const z: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - sh - y0 - 4 };
  const cx = z.x + z.w * 0.46;
  const cy = z.y + z.h * 0.46;
  const c = Math.min(z.w * 0.42, z.h * 0.9);
  const al = (deg * Math.PI) / 180;
  const t = v.still ? 0 : v.time;
  clipBox(v, z, () => {
    g.fillStyle = v.th.dark ? '#173049' : '#dcecf9';
    g.fillRect(z.x, z.y, z.w, z.h);
    // Strömungslinien: vor dem Flügel waagerecht, dahinter nach unten gelenkt
    const N = 9;
    for (let i = 0; i < N; i++) {
      const s0 = (i - (N - 1) / 2) * (z.h / N);
      const near = Math.exp(-((s0 / (z.h * 0.3)) ** 2));
      const above = s0 < 0;
      const path = (x: number): number => {
        const u = (x - cx) / c;
        const hump = (above ? -1 : 0.35) * near * c * (0.1 + al * 0.35) * Math.exp(-((u / 0.5) ** 2));
        const down = near * al * c * 0.62 * Math.max(0, u + 0.35) * (stalled && above ? 0.25 : 1);
        const swirl = stalled && above && u > -0.1 ? near * Math.sin(u * 15 - t * 7 + i) * c * 0.07 * Math.min(1, u + 0.1) : 0;
        return cy + s0 + hump + down + swirl;
      };
      g.strokeStyle = withAlpha(blue, 0.55);
      g.lineWidth = 2;
      g.beginPath();
      for (let x = z.x; x <= z.x + z.w; x += 5) {
        if (x > z.x) g.lineTo(x, path(x));
        else g.moveTo(x, path(x));
      }
      g.stroke();
      if (speed > 0)
        for (let k = 0; k < 3; k++) {
          const x = z.x + (((k / 3 + i * 0.13 + t * speed * 0.03) % 1) + 1) % 1 * z.w;
          g.beginPath();
          g.arc(x, path(x), 3.2, 0, Math.PI * 2);
          g.fillStyle = blue;
          g.fill();
        }
    }
    // Flügelschnitt mit Feder am Ende
    g.save();
    g.translate(cx, cy);
    g.rotate(al);
    g.beginPath();
    g.moveTo(-c / 2, 0);
    g.bezierCurveTo(-c / 2, -c * 0.13, -c * 0.12, -c * 0.13, c / 2, 0);
    g.bezierCurveTo(c * 0.05, -c * 0.03, -c * 0.25, -c * 0.02, -c * 0.38, c * 0.03);
    g.bezierCurveTo(-c * 0.47, c * 0.045, -c * 0.51, c * 0.03, -c / 2, 0);
    g.fillStyle = BROWN;
    g.fill();
    g.strokeStyle = '#c69a6d';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.arc(-c * 0.37, -c * 0.025, c * 0.035, 0, Math.PI * 2);
    g.fillStyle = '#f2e6cf';
    g.fill();
    g.restore();
  });
  const len = Math.min(z.h * 0.36, (F / WEIGHT) * z.h * 0.24);
  if (len > 4 && !v.hide) arrow(g, cx - c * 0.12, cy - c * 0.1, cx - c * 0.12, cy - c * 0.1 - len, green, 5);
  label(v, T(v, 'Wind →', 'wind →'), z.x + 10, z.y + 14, { size: 14, weight: 650, color: blue });
  slider(v, { x: a.x + 14, y: a.y + a.h - sh + 4, w: a.w - 28, h: 40 }, { id: 'v', text: T(v, 'Wind', 'Wind'), value: `${speed} m/s`, min: 0, max: 20, x: speed, color: blue, set: (x) => set({ v: Math.round(x) }) });
  slider(v, { x: a.x + 14, y: a.y + a.h - sh + 46, w: a.w - 28, h: 40 }, { id: 'w', text: T(v, 'Anstellwinkel', 'Angle of the wing'), value: `${deg}°`, min: 0, max: 20, x: deg, color: v.th.series[3]!, set: (x) => set({ w: Math.round(x) }) });

  card(v, b, flies && !v.hide ? green : v.th.series[3]!);
  let y = cardTitle(v, b, v.hide ? T(v, 'Hebt der Bussard ab?', 'Does the buzzard lift off?') : flies ? T(v, 'Der Auftrieb trägt den Bussard', 'The lift carries the buzzard') : T(v, 'Der Bussard bleibt am Boden', 'The buzzard stays on the ground'), flies && !v.hide ? green : v.th.series[3]!);
  const low = b.y + b.h - (f.narrow ? 84 : 130);
  const q: Rect = { x: b.x + 12, y, w: b.w - 24, h: low - y - 6 };
  y = low;
  clipBox(v, q, () => {
    const s = g.createLinearGradient(0, q.y, 0, q.y + q.h);
    s.addColorStop(0, v.th.dark ? '#17324d' : '#bfdff6');
    s.addColorStop(1, v.th.dark ? '#24475f' : '#eef7fd');
    g.fillStyle = s;
    g.fillRect(q.x, q.y, q.w, q.h);
    g.fillStyle = v.th.dark ? '#3c5b37' : '#9cc283';
    g.fillRect(q.x, q.y + q.h - 14, q.w, 14);
    const w = Math.min(q.w * 0.6, (q.h - 20) * 0.95) * (area === 'klein' ? 0.86 : area === 'gross' ? 1.1 : 1);
    const hh = w * 0.6;
    const up = v.hide || !flies ? 0 : Math.min(q.h - 30 - hh, 14 + (F / WEIGHT - 1) * 60) + (v.still ? 0 : Math.sin(v.time * 1.6) * 3);
    const by = q.y + q.h - 8 - hh - Math.max(0, up);
    photo(v, 'bussard-segelnd', { x: q.x + (q.w - w) / 2, y: by, w, h: hh });
  });
  if (!v.hide) {
    // Kräfte rechts neben dem Vogel
    const unit = Math.min((q.h - 50) / 2, 62);
    const mx = q.x + q.w - 22;
    const my = q.y + q.h * 0.5;
    const l1 = Math.min(unit * 1.25, (F / WEIGHT) * unit * 0.8);
    if (l1 > 4) arrow(g, mx, my - 3, mx, my - 3 - l1, green, 5);
    arrow(g, mx, my + 3, mx, my + 3 + unit * 0.8, red, 5);
  }
  const scale = Math.max(WEIGHT * 1.5, F);
  const N = (x: number) => `${(Math.round(x * 10) / 10).toFixed(1).replace('.', v.lang === 'de' ? ',' : '.')} N`;
  meter(v, b.x + 14, y, b.w - 28, T(v, 'Auftrieb', 'Lift'), N(F), v.hide ? null : F / scale, green);
  meter(v, b.x + 14, y + 36, b.w - 28, T(v, 'Gewicht (900 g)', 'Weight (900 g)'), N(WEIGHT), WEIGHT / scale, red);
  if (!f.narrow) paragraph(v, T(v, 'Der Flügel lenkt Luft nach unten. Die Luft drückt ihn dabei nach oben.', 'The wing pushes air downwards. In return the air pushes it upwards.'), b.x + 14, y + 76, b.w - 28, { size: 14, maxH: 46 });
}

/* ---------- Gleiten und Segeln ---------- */
export function drawGlide(v: PanelView, r: Rect, b: Glider, h: number, up: number, t: number, set: (x: { t?: number; auf?: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const blue = v.th.series[0]!;
  const warm = v.th.series[3]!;
  const a: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  const now = flight(b, h, up, t);
  const s = sink(b);
  const d1 = (x: number) => (Math.round(x * 10) / 10).toFixed(1).replace('.', v.lang === 'de' ? ',' : '.');
  card(v, a, blue);
  const title = v.hide ? T(v, 'Sinkt oder steigt der Vogel?', 'Does the bird sink or climb?') : now.landed ? T(v, `Gelandet nach ${int(v, Math.round(now.x))} m`, `Landed after ${int(v, Math.round(now.x))} m`) : now.circling && up > s ? T(v, 'Segeln: Der Aufwind trägt ihn höher', 'Soaring: rising air carries it up') : T(v, 'Gleiten: vorwärts und langsam abwärts', 'Gliding: forwards and slowly down');
  let y = cardTitle(v, a, title, now.circling && up > s && !v.hide ? v.th.series[2]! : blue, v.hide ? undefined : now.circling && up > s ? T(v, 'Segeln: er steigt', 'Soaring: it climbs') : undefined);
  y += chipRow(v, a.x + 12, y, a.w - 24, GLIDERS.map((k) => ({ id: `vogel-${k}`, name: GLIDER_NAMES[k], on: k === b, color: blue })), 3) + 8;
  const sh = f.narrow ? 176 : 98;
  const z: Rect = { x: a.x + 12, y, w: a.w - 24, h: a.y + a.h - sh - y };
  const XM = 2200;
  const YM = 290;
  const gy = z.y + z.h - 30;
  const X = (x: number) => z.x + 34 + (x / XM) * (z.w - 62);
  const Y = (m: number) => gy - (m / YM) * (gy - z.y - 8);
  const time = v.still ? 0 : v.time;
  clipBox(v, z, () => {
    const sky = g.createLinearGradient(0, z.y, 0, gy);
    sky.addColorStop(0, v.th.dark ? '#14304d' : '#a9d4f5');
    sky.addColorStop(1, v.th.dark ? '#2b4a5e' : '#eaf6fd');
    g.fillStyle = sky;
    g.fillRect(z.x, z.y, z.w, z.h);
    g.fillStyle = v.th.dark ? '#2f4a3a' : '#b9d6a6';
    g.beginPath();
    g.moveTo(z.x, gy);
    for (let i = 0; i <= 20; i++) g.lineTo(z.x + (i / 20) * z.w, gy - 12 - 10 * Math.sin(i * 0.9) - 7 * Math.sin(i * 2.1));
    g.lineTo(z.x + z.w, gy);
    g.fill();
    g.fillStyle = v.th.dark ? '#3c5b37' : '#8fb873';
    g.fillRect(z.x, gy, z.w, z.h);
    // Felsen am Start
    g.fillStyle = v.th.dark ? '#6c6459' : '#a59a88';
    g.beginPath();
    g.moveTo(z.x, gy + 2);
    g.lineTo(z.x, Y(h) + 9);
    g.lineTo(X(0) - 6, Y(h) + 9);
    g.lineTo(X(0) + 2, Y(h * 0.55));
    g.lineTo(X(0) + 11, gy + 2);
    g.fill();
    // Aufwind
    if (up > 0) {
      const x0 = X(THERMAL) - (f.narrow ? 32 : 42);
      const w = f.narrow ? 64 : 84;
      const col = g.createLinearGradient(0, Y(CEILING), 0, gy);
      col.addColorStop(0, withAlpha(warm, 0.05));
      col.addColorStop(1, withAlpha(warm, 0.4));
      g.fillStyle = col;
      g.fillRect(x0, Y(CEILING) - 6, w, gy - Y(CEILING) + 6);
      for (let i = 0; i < 6; i++) {
        const q = (((i / 6 + time * up * 0.07) % 1) + 1) % 1;
        const py = gy - 10 - q * (gy - Y(CEILING) - 18);
        arrow(g, x0 + w * (i % 2 ? 0.25 : 0.75), py, x0 + w * (i % 2 ? 0.25 : 0.75), py - 9 - up * 4, withAlpha(warm, 0.85), 2.5);
      }
      // Wolke an der Oberkante
      g.fillStyle = v.th.dark ? '#8fa3b5' : '#ffffff';
      for (const [dx, dy, q] of [[0.1, 0, 12], [0.35, -7, 16], [0.62, -5, 15], [0.9, 1, 11]] as const) {
        g.beginPath();
        g.arc(x0 + w * dx, Y(CEILING) - 12 + dy, q, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Weg bis jetzt
    if (!v.hide || up === 0) {
      g.strokeStyle = withAlpha(v.th.text, 0.6);
      g.lineWidth = 2;
      g.setLineDash([5, 5]);
      g.beginPath();
      g.moveTo(X(0), Y(h));
      for (let i = 1; i <= 160; i++) {
        const p = flight(b, h, up, (t * i) / 160);
        g.lineTo(X(p.x) + (p.circling ? Math.sin(((t * i) / 160) * 0.35) * (f.narrow ? 22 : 30) : 0), Y(p.y));
      }
      g.stroke();
      g.setLineDash([]);
    }
  });
  for (const m of f.narrow ? [1000, 2000] : [500, 1000, 1500, 2000]) label(v, `${int(v, m)} m`, X(m), gy + 15, { size: 12.5, align: 'center', weight: 600 });
  for (const m of [100, 200]) label(v, `${m} m`, z.x + z.w - 6, Y(m), { size: 12.5, align: 'right', color: v.th.muted });
  const bw = f.narrow ? 64 : 88;
  const bx = X(now.x) + (now.circling ? Math.sin(t * 0.35) * (f.narrow ? 22 : 30) : 0);
  const by = Y(now.y);
  const img = v.image(GLIDER_PICS[b]);
  if (img) {
    const k = bw / img.width;
    const ih = img.height * k;
    g.drawImage(img, clampTo(bx - bw / 2, z.x + 2, z.x + z.w - bw - 2), clampTo(by - ih * 0.5, z.y, gy - ih * 0.72), bw, ih);
  }
  // Regler und Werte
  const wide = f.narrow ? a.w - 28 : (a.w - 44) * 0.42;
  const sy = a.y + a.h - sh + 8;
  slider(v, { x: a.x + 14, y: sy, w: wide, h: 40 }, { id: 'auf', text: T(v, 'Aufwind', 'Rising air'), value: `${d1(up)} m/s`, min: 0, max: 3, x: up, color: warm, set: (x) => set({ auf: Math.round(x * 2) / 2 }) });
  slider(v, { x: a.x + 14, y: sy + 44, w: wide, h: 40 }, { id: 't', text: T(v, 'Zeit', 'Time'), value: `${Math.round(t)} s`, min: 0, max: T_MAX, x: t, color: blue, set: (x) => set({ t: Math.round(x) }) });
  const rx = f.narrow ? a.x + 14 : a.x + 30 + wide;
  const rw = f.narrow ? a.w - 28 : a.x + a.w - 14 - rx;
  const ry = f.narrow ? sy + 98 : sy + 10;
  const net = now.circling || now.landed ? up - s : -s;
  row(v, rx, ry, rw, blue, T(v, 'sinkt in der Luft', 'sinks through the air'), `${d1(s)} m ${T(v, 'je Sekunde', 'per second')}`);
  row(v, rx, ry + 25, rw, warm, now.circling ? T(v, 'mit Aufwind', 'with rising air') : T(v, 'Gleitweite ohne Aufwind', 'glide without rising air'), v.hide ? '?' : now.circling ? `${net >= 0 ? T(v, 'steigt', 'climbs') : T(v, 'sinkt', 'sinks')} ${d1(Math.abs(net))} m ${T(v, 'je Sekunde', 'per second')}` : `${int(v, Math.round(reach(b, h)))} m`);
  row(v, rx, ry + 50, rw, v.th.muted, T(v, 'je 1 m Höhe kommt er weit', 'distance for each 1 m of height'), v.hide ? '?' : `${d1(GLIDE[b].ratio)} m`);
}

/* ---------- Flugarten ---------- */
export function drawStyles(v: PanelView, r: Rect, s: Style): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.48, 0.55);
  const c = v.th.series[STYLES.indexOf(s) === 1 ? 3 : STYLES.indexOf(s) === 2 ? 2 : STYLES.indexOf(s) === 3 ? 4 : 0]!;
  card(v, a, c);
  let y = cardTitle(v, a, loc(v, STYLE_NAMES[s]), c);
  y += chipRow(v, a.x + 12, y, a.w - 24, STYLES.map((k) => ({ id: `art-${k}`, name: STYLE_NAMES[k], on: k === s, color: c })), 2) + 8;
  const th = f.narrow ? 64 : 88;
  const t = v.still ? 0 : v.time;
  const p: Rect = { x: a.x + 16, y, w: a.w - 32, h: a.y + a.h - th - y - 6 };
  const dy = s === 'schlagen' ? Math.sin(t * 5) * 4 : s === 'schwirren' ? Math.sin(t * 2) * 2 : Math.sin(t * 0.9) * 5;
  const dx = s === 'segeln' ? Math.cos(t * 0.5) * 8 : 0;
  centred(v, STYLE_PICS[s], { x: p.x + 10 + dx, y: p.y + 8 + dy, w: p.w - 20, h: p.h - 16 });
  paragraph(v, v.hide ? T(v, 'Woran erkennst du diese Flugart?', 'How do you recognise this way of flying?') : loc(v, STYLE_TEXT[s]), a.x + 14, a.y + a.h - th + 2, a.w - 28, { size: 15, maxH: th - 8 });

  const n = BEATS[s];
  const title = v.hide ? T(v, 'Flügelschläge in 1 Sekunde', 'Wingbeats in 1 second') : n === 0 ? T(v, 'Kein Flügelschlag', 'No wingbeat') : T(v, `${n} Schläge in 1 Sekunde`, `${n} beats in 1 second`);
  const ex = 50;
  const ax = chart(v, b, { title, accent: c, x1: 1, y0: -1.2, y1: 1.2, xTicks: [0, 0.5, 1], yTicks: [], xLabel: '', yLabel: T(v, 'Flügel oben', 'wings up'), extraBottom: ex });
  const wave = (x: number) => (n ? Math.cos(x * n * Math.PI * 2) : 0.25);
  if (n === 50) {
    // dicht liegende Kurve selbst zeichnen, sonst fehlen Spitzen
    const g = v.g;
    g.strokeStyle = c;
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i <= 100; i++) {
      const X = ax.X(i / 100);
      if (i) g.lineTo(X, ax.Y(i % 2 ? -1 : 1));
      else g.moveTo(X, ax.Y(1));
    }
    g.stroke();
  } else curve(v, ax, 1, wave, c, { width: 3 });
  const q = n === 50 ? (t * 0.02) % 1 : (t * 0.1) % 1;
  if (!v.still) handle(v, ax, q, wave(q), c);
  label(v, T(v, 'Flügel unten', 'wings down'), ax.left, ax.bottom + 32, { size: 12, color: v.th.muted });
  label(v, T(v, 'Sekunden', 'seconds'), ax.right, ax.bottom + 32, { size: 12, color: v.th.muted, align: 'right' });
  paragraph(v, v.hide && !n ? T(v, 'Wie oft schlägt der Vogel?', 'How often does the bird flap?') : n ? T(v, `Der Punkt läuft ${n === 50 ? 50 : 10}-mal langsamer als in Wirklichkeit.`, `The dot runs ${n === 50 ? 50 : 10} times slower than in reality.`) : T(v, 'Die Flügel bleiben ausgebreitet. Das spart Kraft.', 'The wings stay spread out. This saves energy.'), b.x + 14, b.y + b.h - ex + 8, b.w - 28, { size: 14, color: v.th.muted, maxH: ex - 12 });
}

/* ---------- Knochen ---------- */
export function drawBones(v: PanelView, r: Rect, pic: 'skelett' | 'knochen', q: number, load: number, set: (x: { q?: number; last?: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.4, 0.42);
  const bone = v.th.dark ? '#e6d9bd' : '#dccba6';
  const edge = '#a38f66';
  const red = v.th.series[1]!;
  const green = v.th.series[2]!;
  card(v, a, v.th.series[3]!);
  let y = cardTitle(v, a, pic === 'skelett' ? T(v, 'Skelett eines Vogels', 'Skeleton of a bird') : T(v, 'Vogelknochen, links aufgeschnitten', 'Bird bones, left one cut open'), v.th.series[3]!, pic === 'skelett' ? undefined : T(v, 'Knochen, links offen', 'Bones, left one open'));
  y += chipRow(v, a.x + 12, y, a.w - 24, [{ id: 'bild-skelett', name: { de: 'Skelett', en: 'Skeleton' }, on: pic === 'skelett', color: v.th.series[3]! }, { id: 'bild-knochen', name: { de: 'Knochen innen', en: 'Inside a bone' }, on: pic === 'knochen', color: v.th.series[3]! }], 2) + 6;
  const th = f.narrow ? 48 : 70;
  const p: Rect = { x: a.x + 12, y, w: a.w - 24, h: a.y + a.h - th - y - 4 };
  const key = pic === 'skelett' ? 'vogelskelett' : 'vogelknochen';
  const img = v.image(key);
  if (img) {
    const k = Math.min(p.w / img.width, p.h / img.height);
    const o = { x: p.x + (p.w - img.width * k) / 2, y: p.y + (p.h - img.height * k) / 2 };
    g.drawImage(img, o.x, o.y, img.width * k, img.height * k);
    if (pic === 'skelett' && !v.hide) {
      const at = { x: o.x + img.width * k * 0.6, y: o.y + img.height * k * 0.54 };
      const w = f.narrow ? 120 : 126;
      const s: Rect = { x: Math.min(a.x + a.w - w - 10, at.x + 22), y: at.y + (f.narrow ? 24 : 34), w, h: 26 };
      g.strokeStyle = red;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(at.x, at.y);
      g.lineTo(s.x + 30, s.y);
      g.stroke();
      g.beginPath();
      g.arc(at.x, at.y, 4.5, 0, Math.PI * 2);
      g.fillStyle = red;
      g.fill();
      plate(v, s, T(v, 'Brustbeinkamm', 'keel'), red, 13.5, true);
    }
  }
  const text = v.hide ? T(v, 'Was fällt dir am Bau auf?', 'What do you notice about the structure?') : pic === 'skelett' ? T(v, 'Am Brustbeinkamm setzen die großen Flugmuskeln an.', 'The large flight muscles are attached to the keel.') : T(v, 'Viele Knochen sind hohl und innen mit feinen Streben gestützt.', 'Many bones are hollow and supported by fine struts inside.');
  paragraph(v, text, a.x + 14, a.y + a.h - th + 2, a.w - 28, { size: 15, maxH: th - 6 });

  card(v, b, green);
  const k = stiffness(q);
  const d1 = (x: number) => (Math.round(x * 10) / 10).toFixed(1).replace('.', v.lang === 'de' ? ',' : '.');
  const y0 = cardTitle(v, b, v.hide ? T(v, 'Gleich schwer: Was biegt sich mehr?', 'Equally heavy: which bends more?') : q === 0 ? T(v, 'Beide Stäbe sind voll', 'Both rods are solid') : T(v, `Das Rohr ist ${d1(k)}-mal so steif`, `The tube is ${d1(k)} times as stiff`), green);
  const sh = 92;
  const z: Rect = { x: b.x + 12, y: y0, w: b.w - 24, h: b.y + b.h - sh - y0 };
  const R = Math.min(z.h * 0.055, 13);
  const row1 = z.h / 2;
  const L0 = z.x + 74;
  const len = z.w - 74 - 34;
  const beam = (i: number, rad: number, hole: number, sag: number, name: string, color: string): void => {
    const cy = z.y + i * row1 + row1 * 0.34;
    label(v, name, L0 + 10, cy - rad - 15, { size: 14, weight: 650, color });
    // Wand mit Querschnitt
    roundRect(g, z.x + 52, cy - row1 * 0.27, 18, row1 * 0.54, 4);
    g.fillStyle = v.th.dark ? '#5d6b7c' : '#aab6c3';
    g.fill();
    g.beginPath();
    g.arc(z.x + 24, cy, rad, 0, Math.PI * 2);
    if (hole > 0) g.arc(z.x + 24, cy, hole, 0, Math.PI * 2, true);
    g.fillStyle = bone;
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = 1.5;
    g.stroke();
    const at = (u: number) => cy + sag * (u * u * (3 - u)) * 0.5;
    const line = (off: number, w: number, c: string): void => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'butt';
      g.beginPath();
      for (let n = 0; n <= 24; n++) {
        const u = n / 24;
        if (n) g.lineTo(L0 - 4 + u * (len + 4), at(u) + off);
        else g.moveTo(L0 - 4, at(0) + off);
      }
      g.stroke();
    };
    line(0, rad * 2 + 2, edge);
    line(0, rad * 2 - 1, bone);
    if (hole > 1) line(0, hole * 2, withAlpha(edge, 0.55));
    // Gewicht
    const wx = L0 + len - 8;
    const wy = at(0.97) + rad;
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(wx, wy);
    g.lineTo(wx, wy + 11);
    g.stroke();
    const s = 11 + load * 2.6;
    roundRect(g, wx - s / 2, wy + 11, s, s * 0.95, 4);
    g.fillStyle = v.th.series[0]!;
    g.fill();
    // Lage ohne Gewicht
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1.5;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(L0, cy);
    g.lineTo(L0 + len + 16, cy);
    g.stroke();
    g.setLineDash([]);
  };
  const sag = (load / 5) * row1 * 0.34;
  beam(0, R, 0, v.hide ? 0 : sag, T(v, 'voller Stab', 'solid rod'), v.th.text);
  const ro = R * outerRadius(q);
  beam(1, ro, ro * q, v.hide ? 0 : sag / k, T(v, 'Rohr, genauso schwer', 'tube, equally heavy'), green);
  const sy = b.y + b.h - sh + 4;
  slider(v, { x: b.x + 14, y: sy, w: b.w - 28, h: 40 }, { id: 'q', text: T(v, 'Hohlraum (Anteil am Durchmesser)', 'Hollow part (share of the diameter)'), value: `${Math.round(q * 100)} %`, min: 0, max: 0.8, x: q, color: green, set: (x) => set({ q: Math.round(x * 20) / 20 }) });
  slider(v, { x: b.x + 14, y: sy + 43, w: b.w - 28, h: 40 }, { id: 'last', text: T(v, 'Gewicht', 'Weight'), value: `${load}`, min: 0, max: 5, x: load, color: v.th.series[0]!, set: (x) => set({ last: Math.round(x) }) });
}

/* ---------- Aufgaben ---------- */
export function drawTaskPic(v: PanelView, r: Rect, pics: readonly string[]): void {
  const n = pics.length;
  const tall = n > 1 && r.h > r.w * 1.1;
  pics.forEach((p, i) => {
    const w = tall ? r.w - 24 : (r.w - 24) / n;
    const h = tall ? (r.h - 24) / n : r.h - 24;
    centred(v, p, { x: r.x + 12 + (tall ? 0 : i * w) + 5, y: r.y + 12 + (tall ? i * h : 0) + 5, w: w - 10, h: h - 10 });
  });
}
