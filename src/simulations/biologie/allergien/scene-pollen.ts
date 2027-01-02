/** Ansicht „Pollenkalender“: Richtwerte als Balken, die Luft im gewählten Monat und ein Beschwerdetagebuch. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, cardTitle, chip, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { DIARIES, grains, level, match, PLANTS, SEASONS, type Plant } from './model';
import { ball, framed, inside, palette, pollen, sketch } from './draw';
import { MONTH, PLANT, SEASON_TEXT } from './names';

export interface PollenState {
  m: number;
  rain: boolean;
  fall: number;
  tip: string;
  setMonth: (m: number) => void;
}

export function plantColor(v: PanelView, p: Plant): string {
  return { hasel: v.th.series[3]!, birke: v.th.series[2]!, graeser: v.th.series[5]!, beifuss: v.th.series[4]! }[p];
}

const PICTURE: Record<Plant, { key: string; draw: (v: PanelView, r: Rect) => void }> = {
  hasel: { key: 'hazel', draw: sketch.catkin },
  birke: { key: 'birch', draw: sketch.catkin },
  graeser: { key: '', draw: sketch.grass },
  beifuss: { key: '', draw: sketch.herb },
};

export function plantPicture(v: PanelView, plant: Plant, r: Rect): void {
  framed(v, PICTURE[plant].key, r, (q) => PICTURE[plant].draw(v, q));
}

function calendar(v: PanelView, r: Rect, s: PollenState): void {
  const g = v.g;
  let y = cardTitle(v, r, T(v, 'Pollenkalender (Richtwerte)', 'Pollen calendar (guide values)'), v.th.series[3]!, T(v, 'Pollenkalender', 'Pollen calendar'));
  const narrow = r.w < 520;
  const rowH = Math.min(narrow ? 46 : 62, (r.y + r.h - y - 46) / 4);
  const pic = Math.min(rowH - 5, narrow ? 34 : 54);
  const nameW = narrow ? 66 : 108;
  const x0 = r.x + 10 + pic + 6 + nameW;
  const cw = (r.x + r.w - 10 - x0) / 12;
  const head = y + 6;
  y += 16;
  const bottom = y + rowH * 4;
  // gewählter Monat
  roundRect(g, x0 + (s.m - 1) * cw, head - 10, cw, bottom - head + 12, 6);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.13);
  g.fill();
  for (let m = 0; m < 12; m++) {
    const name = MONTH[m]![v.lang];
    label(v, cw >= 34 ? name.slice(0, 3) : name[0]!, x0 + (m + 0.5) * cw, head, { size: 12, align: 'center', weight: m + 1 === s.m ? 750 : 400, color: m + 1 === s.m ? v.th.text : v.th.muted });
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0 + m * cw, y);
    g.lineTo(x0 + m * cw, bottom);
    g.stroke();
  }
  PLANTS.forEach((plant, i) => {
    const ry = y + i * rowH;
    const c = plantColor(v, plant);
    plantPicture(v, plant, { x: r.x + 10, y: ry + (rowH - pic) / 2, w: pic, h: pic });
    const name = (narrow ? PLANT[plant].short : PLANT[plant].name)[v.lang];
    label(v, name, r.x + 16 + pic, ry + rowH / 2, { size: fit(v, name, 13, nameW - 8, 650), weight: 650 });
    const h = Math.min(24, rowH * 0.52);
    for (const span of SEASONS[plant]) {
      const sx = x0 + span.from * cw;
      const sw = (span.to - span.from) * cw;
      roundRect(g, sx, ry + (rowH - h) / 2, sw, h, 4);
      if (span.main) {
        const gr = g.createLinearGradient(0, ry, 0, ry + rowH);
        gr.addColorStop(0.2, withAlpha(c, 0.75));
        gr.addColorStop(0.8, c);
        g.fillStyle = gr;
        g.fill();
      } else {
        g.fillStyle = withAlpha(c, 0.3);
        g.fill();
        g.strokeStyle = c;
        g.lineWidth = 1.2;
        g.setLineDash([3, 3]);
        g.stroke();
        g.setLineDash([]);
      }
    }
  });
  const note = narrow
    ? T(v, 'Richtwerte, je nach Wetter und Ort.', 'Guide values; weather and place matter.')
    : T(v, 'Kräftig: Hauptzeit, gestrichelt: möglich. Richtwerte, je nach Wetter und Ort.', 'Solid: peak, dashed: possible. Guide values, depending on weather and place.');
  label(v, note, r.x + 12, bottom + 14, { size: fit(v, note, 12, r.w - 24), color: v.th.muted });
  v.grab('monat', { x: x0, y: head - 10, w: cw * 12, h: bottom - head + 10 }, (px) => s.setMonth(Math.max(1, Math.min(12, Math.floor((px - x0) / cw) + 1))));
  for (let m = 1; m <= 12; m++) v.hit(`m-${m}`, { x: x0 + (m - 1) * cw, y: head - 10, w: cw, h: 22 }, MONTH[m - 1]![v.lang]);
}

function halton(i: number, base: number): number {
  let f = 1;
  let x = 0;
  for (let n = i; n > 0; n = Math.floor(n / base)) {
    f /= base;
    x += f * (n % base);
  }
  return x;
}

function air(v: PanelView, r: Rect, s: PollenState): void {
  const g = v.g;
  const p = palette(v);
  const t = v.still ? 0 : v.time;
  let y = cardTitle(v, r, T(v, `Luft im ${MONTH[s.m - 1]!.de}`, `Air in ${MONTH[s.m - 1]!.en}`), v.th.series[0]!);
  const x = r.x + 10;
  const w = r.w - 20;
  const bw = (w - 7) / 2;
  (
    [
      ['trocken', T(v, 'trocken', 'dry')],
      ['regen', T(v, 'Regen', 'rain')],
    ] as const
  ).forEach(([k, name], i) => {
    const q = { x: x + i * (bw + 7), y, w: bw, h: 28 };
    chip(v, q, name, s.rain === (k === 'regen'), v.th.series[0]!);
    v.hit(`w-${k}`, q, name);
  });
  y += 34;
  const box = { x, y, w, h: Math.max(24, r.y + r.h - y - (r.h < 200 ? 26 : 44)) };
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 10);
  g.clip();
  g.fillStyle = s.rain ? (v.th.dark ? '#27303d' : '#d9dfe8') : p.air;
  g.fillRect(box.x, box.y, box.w, box.h);
  if (s.rain) {
    g.strokeStyle = withAlpha(v.th.series[0]!, 0.65);
    g.lineWidth = 1.6;
    for (let i = 0; i < 44; i++) {
      // Halton-Folge (Basis 2 und 3): verteilt die Striche über die ganze Fläche
      const rx = box.x + halton(i + 1, 2) * box.w;
      const ry = box.y + (((halton(i + 1, 3) + t * 0.9) % 1) * (box.h + 20) - 10);
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - 3, ry + 11);
      g.stroke();
    }
  }
  const rad = Math.max(4.5, Math.min(8, box.w / 42));
  // Körner auf ein lockeres Raster verteilt, damit sie nicht klumpen
  const cloud = PLANTS.flatMap((plant) => Array.from({ length: grains(plant, s.m, s.rain) }, () => plant));
  const total = cloud.length;
  const cols = Math.max(1, Math.ceil(Math.sqrt((total * box.w) / box.h)));
  const rows = Math.max(1, Math.ceil(total / cols));
  const random = seededRandom(s.m * 97 + 5);
  const cells = Array.from({ length: cols * rows }, (_, i) => i)
    .map((i) => [random(), i] as const)
    .sort((a, b) => a[0] - b[0]);
  cloud.forEach((plant, i) => {
    const cell = cells[i]![1];
    const cw = (box.w - rad * 2) / cols;
    const ch = (box.h - rad * 2) / rows;
    const px = box.x + rad + ((cell % cols) + 0.15 + random() * 0.7) * cw + Math.sin(t * 0.7 + i) * 2;
    const py = box.y + rad + (Math.floor(cell / cols) + 0.15 + random() * 0.7) * ch + Math.cos(t * 0.9 + i) * 2;
    pollen(v, px, py, rad, plantColor(v, plant), 9);
  });
  if (!total) {
    const none = T(v, 'Kaum Pollen dieser Pflanzen', 'Hardly any pollen of these plants');
    label(v, none, box.x + box.w / 2, box.y + box.h / 2, { size: fit(v, none, 13, box.w - 12), align: 'center', halo: true });
  }
  g.restore();
  const names = PLANTS.filter((pl) => level(pl, s.m) > 0).map((pl) => PLANT[pl].short[v.lang]);
  const line = names.length ? `${T(v, 'Unterwegs', 'Flying')}: ${names.join(', ')}` : T(v, 'Keine der vier Gruppen', 'None of the four groups');
  paragraph(v, s.rain && names.length ? `${line}. ${T(v, 'Regen wäscht viel aus.', 'Rain washes much out.')}` : line, x, box.y + box.h + 5, w, { size: r.h < 200 ? 11.5 : 12.5, maxH: r.y + r.h - box.y - box.h - 7 });
}

function diary(v: PanelView, r: Rect, s: PollenState): void {
  const g = v.g;
  const col = v.th.series[1]!;
  const d = DIARIES[s.fall - 1]!;
  let y = cardTitle(v, r, T(v, 'Beschwerdetagebuch', 'Symptom diary'), col);
  const x = r.x + 10;
  const w = r.w - 20;
  const bw = (w - 18) / 4;
  for (let i = 1; i <= 4; i++) {
    const q = { x: x + (i - 1) * (bw + 6), y, w: bw, h: 28 };
    const name = bw > 66 ? T(v, `Person ${i}`, `Person ${i}`) : String(i);
    chip(v, q, name, s.fall === i, col);
    v.hit(`f-${i}`, q, T(v, `Person ${i}`, `Person ${i}`));
  }
  y += 34;
  const cw = w / 12;
  const cellH = Math.min(30, Math.max(22, r.h * 0.11));
  for (let m = 1; m <= 12; m++) {
    const cx = x + (m - 1) * cw;
    const ill = d.months.includes(m);
    roundRect(g, cx + 1, y, cw - 2, cellH, 5);
    g.fillStyle = ill ? withAlpha(col, v.th.dark ? 0.55 : 0.35) : withAlpha(v.th.text, 0.06);
    g.fill();
    if (ill) for (const [dx, dy, k] of [[-0.18, -0.16, 1], [0.16, 0.02, 0.8], [-0.04, 0.2, 0.6]] as const) ball(v, cx + cw / 2 + dx * cw, y + cellH / 2 + dy * cellH, Math.max(1.6, cw * 0.11 * k), col);
    label(v, MONTH[m - 1]![v.lang][0]!, cx + cw / 2, y + cellH + 9, { size: 11, align: 'center', color: v.th.muted });
  }
  y += cellH + 20;
  label(v, T(v, 'Welcher Auslöser passt?', 'Which trigger fits?'), x, y + 6, { size: 13, weight: 650 });
  y += 17;
  const gw = (w - 6) / 2;
  PLANTS.forEach((plant, i) => {
    const q = { x: x + (i % 2) * (gw + 6), y: y + Math.floor(i / 2) * 32, w: gw, h: 27 };
    const name = PLANT[plant].short[v.lang];
    chip(v, q, name, s.tip === plant, plantColor(v, plant));
    v.hit(`tip-${plant}`, q, name);
  });
  y += 64;
  const rest = r.y + r.h - y - 8;
  if (rest < 16) return;
  const right = s.tip === d.plant;
  const guess = PLANTS.find((pl) => pl === s.tip);
  const text = !guess
    ? T(v, 'Vergleiche die Monate mit dem Kalender.', 'Compare the months with the calendar.')
    : v.hide
      ? T(v, 'Notiere, warum dein Tipp passt.', 'Note why your guess fits.')
      : right
        ? T(v, `Passt: ${PLANT[d.plant].short.de}. Sicher klärt das die Arztpraxis.`, `Fits: ${PLANT[d.plant].short.en}. A doctor can confirm it.`)
        : match(guess, d.months) > 0
          ? T(v, 'Passt nur zum Teil. Schau auf alle Monate.', 'Fits only partly. Look at all the months.')
          : T(v, 'Passt nicht: keine Hauptzeit in diesen Monaten.', 'Does not fit: no peak in these months.');
  y += paragraph(v, text, x, y, w, { size: 13, maxH: rest, color: guess && !v.hide && right ? v.th.series[2] : undefined, weight: guess ? 650 : 400 });
  // bleibt Platz, zeigt ein Bild die vermutete Pflanze mit ihrer Flugzeit
  const room = r.y + r.h - y - 48;
  if (room < 60) return;
  const h = Math.min(room, w * 0.72);
  const box = { x, y: r.y + r.h - 34 - h, w, h };
  if (guess) plantPicture(v, guess, box);
  else
    framed(v, 'pollen', box, (q) => pollen(v, q.x + q.w / 2, q.y + q.h / 2, q.h * 0.3, '#a8a8a8'), 'cover');
  const caption = guess ? SEASON_TEXT[guess][v.lang] : T(v, 'Pollen im Elektronenmikroskop', 'Pollen, electron microscope');
  paragraph(v, caption, x, r.y + r.h - 30, w, { size: 11.5, color: v.th.muted, maxH: 28 });
}

export function drawCalendar(v: PanelView, r: Rect, s: PollenState): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  let a: Rect;
  let b: Rect;
  let c: Rect;
  if (f.narrow) {
    const ah = Math.round(H * 0.29);
    const ch = Math.round(H * 0.41);
    a = { x, y, w: W, h: ah };
    b = { x, y: y + ah + f.gap, w: W, h: H - ah - ch - 2 * f.gap };
    c = { x, y: y + H - ch, w: W, h: ch };
  } else {
    const ah = Math.round(H * 0.52);
    const aw = Math.round((W - f.gap) * 0.62);
    a = { x, y, w: aw, h: ah };
    b = { x, y: y + ah + f.gap, w: aw, h: H - ah - f.gap };
    c = { x: x + aw + f.gap, y, w: W - aw - f.gap, h: H };
  }
  inside(v, a, () => calendar(v, a, s), v.th.series[3]);
  inside(v, b, () => air(v, b, s), v.th.series[0]);
  inside(v, c, () => diary(v, c, s), v.th.series[1]);
}
