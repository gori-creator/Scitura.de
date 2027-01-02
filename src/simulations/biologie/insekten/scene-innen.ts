/** Ansichten: Innenbau, Sauerstoff auf dem Weg, Facettenauge, Arbeit der Biene, drei Bienenformen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, cover, curve, fit, frame, handle, label, loc, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { beeTop, clip, dot, line, pointer, section } from './draw';
import { AGE_MAX, CASTES, D_AIR, D_WATER, diffusionTime, EYE, EYES, GROW, growDays, job, JOBS, pixels, SYSTEMS, viewAngle, WAY_MAX, type Eye, type System } from './model';
import { ANIMAL_NAMES, CASTE_NAMES, CASTE_TEXT, JOB_NAMES, JOB_TEXT, SYSTEM_NAMES, SYSTEM_TEXT } from './names';
import { chipRow } from './scene-aussen';

/* ---------- Innenbau ---------- */
export function drawInside(v: PanelView, r: Rect, s: System): void {
  const f = frame(r);
  const a: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  const t = SYSTEM_TEXT[s];
  const acc = v.th.series[[0, 2, 3, 1][SYSTEMS.indexOf(s)]!]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, v.hide ? T(v, 'Blick ins Innere', 'A look inside') : loc(v, t.title), acc);
  const chips = SYSTEMS.map((x) => ({ id: `system-${x}`, name: SYSTEM_NAMES[x], on: x === s, color: acc }));
  const cols = f.narrow ? 2 : 4;
  const ch = chipRow(v, 0, 0, 0, chips, cols, false);
  const cy = a.y + a.h - 12 - ch;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, cols);
  const th = f.narrow ? 138 : 76;
  const box: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: cy - th - 12 - y0 };
  const top = s === 'nerven' || s === 'darm' || s === 'kreislauf';
  const m: Rect = { x: box.x, y: box.y + (top ? 30 : 4), w: box.w, h: box.h - 62 };
  const [p, q] = section(v, m, s);
  const low = box.y + box.h - 14;
  const A = v.hide ? '1' : loc(v, t.a);
  const B = v.hide ? '2' : loc(v, t.b);
  if (s === 'tracheen') {
    pointer(v, box, A, box.x + box.w * 0.3, low, p[0], p[1]);
    pointer(v, box, B, box.x + box.w * 0.72, low, q[0], q[1]);
  } else {
    pointer(v, box, A, p[0], box.y + 15, p[0], p[1]);
    pointer(v, box, B, q[0], low, q[0], q[1]);
  }
  const ty = cy - th;
  const text = v.hide ? T(v, 'Beobachte die Bewegung. Beschreibe den Weg. Was ist anders als beim Menschen?', 'Watch the movement. Describe the path. What is different from humans?') : loc(v, t.text);
  const h = paragraph(v, text, a.x + 14, ty, a.w - 28, { size: f.narrow ? 14 : 15, maxH: th - 28 });
  if (!v.hide) {
    const us = `${T(v, 'Beim Menschen', 'In humans')}: ${loc(v, t.us)}.`;
    paragraph(v, us, a.x + 14, ty + h + 2, a.w - 28, { size: 14, weight: 650, color: v.th.muted, maxH: 42 });
  }
}

/* ---------- Sauerstoff auf dem Weg ---------- */
function duration(v: PanelView, s: number): string {
  const n = (x: number, d: number) => v.fmt.num(x, d);
  if (s < 10) return `${n(s, s < 0.1 ? 3 : s < 1 ? 2 : 1)} s`;
  if (s < 90) return `${n(s, 0)} s`;
  if (s < 5400) return `${n(s / 60, 0)} min`;
  return `${n(s / 3600, s < 36000 ? 1 : 0)} h`;
}
const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export function drawWay(v: PanelView, r: Rect, x: number, set: (x: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.52);
  const air = diffusionTime(x, D_AIR);
  const water = diffusionTime(x, D_WATER);
  const X = v.fmt.num(x, 1);
  card(v, a, v.th.series[0]!);
  const y0 = cardTitle(v, a, T(v, `Sauerstoff wandert ${X} mm weit`, `Oxygen travels ${X} mm`), v.th.series[0]!);
  const th = f.narrow ? 74 : 104;
  const h = (a.y + a.h - y0 - th - 18) / 2;
  const t = v.still ? 1.6 : v.time % 4;
  for (const [i, name, col, time, share] of [
    [0, T(v, 'durch Luft (Trachee)', 'through air (trachea)'), '#dbeafc', air, Math.min(1, t / 2.6)],
    [1, T(v, 'durch Wasser (Gewebe)', 'through water (tissue)'), '#8fc2ea', water, 0.002],
  ] as const) {
    const y = y0 + i * h;
    label(v, name, a.x + 14, y + 10, { size: 14.5, weight: 650 });
    const tt = v.hide ? '?' : duration(v, time);
    label(v, tt, a.x + a.w - 14, y + 10, { size: 17, weight: 750, align: 'right', color: v.th.series[i ? 1 : 2]! });
    const q: Rect = { x: a.x + 14, y: y + 24, w: a.w - 28, h: Math.min(78, h - 36) };
    clip(g, q, 10, () => {
      g.fillStyle = col;
      g.fillRect(q.x, q.y, q.w, q.h);
      if (i === 0) {
        // Ringe der Trachee
        for (let k = 0; k < q.w / 13; k++) line(g, [[q.x + k * 13, q.y], [q.x + k * 13 - 4, q.y + q.h]], 'rgba(70,100,130,0.22)', 2);
      }
      for (let k = 0; k < 60; k++) {
        const s = Math.abs(rnd(k) + rnd(k + 90) + rnd(k + 200) - 1.5) / 1.1;
        const px = q.x + 6 + s * Math.sqrt(share) * q.w * 0.95;
        dot(g, px, q.y + 8 + rnd(k + 400) * (q.h - 16) + (v.still ? 0 : Math.sin(t * 9 + k) * 2), 3.6, '#1f6fd0');
      }
    });
    roundRect(g, q.x, q.y, q.w, q.h, 10);
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1.5;
    g.stroke();
  }
  const text = v.hide
    ? T(v, 'In welchem Rohr kommt Sauerstoff schneller an? Was bedeutet das für sehr große Insekten?', 'In which tube does oxygen arrive faster? What does this mean for very large insects?')
    : T(v, 'In Luft wandert Sauerstoff rund 10 000-mal schneller. Darum reichen luftgefüllte Röhren. Doppelter Weg dauert aber viermal so lang. Das ist ein Grund, warum Insekten klein sind.', 'Oxygen travels about 10,000 times faster in air. That is why air-filled tubes are enough. But twice the distance takes four times as long. This is one reason why insects are small.');
  paragraph(v, text, a.x + 14, a.y + a.h - th - 4, a.w - 28, { size: f.narrow ? 13.5 : 15, maxH: th });

  const ax = chart(v, b, {
    title: v.hide ? T(v, `Weg ${X} mm`, `Distance ${X} mm`) : T(v, `${X} mm in Luft: ${duration(v, air)}`, `${X} mm in air: ${duration(v, air)}`),
    accent: v.th.series[2]!,
    x1: WAY_MAX,
    y1: 10,
    xTicks: [0, 5, 10, 15, 20],
    yTicks: [0, 2, 4, 6, 8, 10],
    xLabel: T(v, 'Weg in mm', 'distance in mm'),
    yLabel: T(v, 'mittlere Zeit in Luft in s', 'mean time in air in s'),
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Gerade oder Kurve?', 'Straight line or curve?'));
  else curve(v, ax, WAY_MAX, (q) => diffusionTime(q, D_AIR), v.th.series[2]!, { width: 3, fill: true });
  handle(v, ax, x, v.hide ? null : air, v.th.series[2]!);
  v.grab('weg', { x: ax.left - 10, y: ax.top, w: ax.right - ax.left + 20, h: ax.bottom - ax.top + 20 }, (px) => set(Math.round(Math.max(0.5, Math.min(WAY_MAX, ax.invX(px))) * 2) / 2));
}

/* ---------- Facettenauge ---------- */
const N = 128;
let probe: { src: unknown; data: Uint8ClampedArray } | null = null;
/** Blüte als kleines Farbfeld; ohne Foto eine gezeichnete Blüte */
function flower(v: PanelView): Uint8ClampedArray | null {
  const img = v.image('sonnenblume');
  if (probe && probe.src === img) return probe.data;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  g.fillStyle = '#8fb56b';
  g.fillRect(0, 0, N, N);
  if (img) {
    // Ausschnitt mit dem Blütenkopf
    const s = img.width * 0.6;
    g.drawImage(img, img.width * 0.66 - s / 2, img.height * 0.32 - s / 2, s, s, 0, 0, N, N);
  } else {
    g.fillStyle = '#f5b91c';
    for (let i = 0; i < 18; i++) {
      g.beginPath();
      g.ellipse(N / 2 + Math.cos((i / 9) * Math.PI) * 38, N / 2 + Math.sin((i / 9) * Math.PI) * 38, 22, 8, (i / 9) * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    dot(g, N / 2, N / 2, 26, '#5b3413');
  }
  probe = { src: img, data: g.getImageData(0, 0, N, N).data };
  return probe.data;
}
export function drawEye(v: PanelView, r: Rect, eye: Eye, d: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.44, 0.42);
  const e = EYE[eye];
  const acc = v.th.series[1]!;
  const n = pixels(eye, d);
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, 'Facettenauge (Foto: Fliege)', 'Compound eye (photo: fly)'), acc);
  const chips = EYES.map((x) => ({ id: `auge-${x}`, name: ANIMAL_NAMES[x], on: x === eye, color: acc }));
  const cy = a.y + a.h - 45;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, 3);
  const th = f.narrow ? 76 : 126;
  const ty = cy - th - 2;
  if (f.narrow) {
    const w = a.w * 0.36;
    cover(v, 'facettenauge', { x: a.x + 12, y: y0, w, h: cy - y0 - 12 });
  } else cover(v, 'facettenauge', { x: a.x + 14, y: y0, w: a.w - 28, h: ty - y0 - 12 });
  const count = v.fmt.num(e.facets, 0);
  const text = v.hide
    ? T(v, 'Wie ändert sich das Bild, wenn das Tier näher kommt? Was hängt von der Zahl der Facetten ab?', 'How does the picture change when the animal comes closer? What depends on the number of facets?')
    : T(v, `Jedes Auge hat etwa ${count} Facetten. Jede liefert nur einen Bildpunkt. Aus der Nähe trifft die Blüte mehr Facetten, das Bild wird feiner. Bewegungen sehen Insekten sehr schnell.`, `Each eye has about ${count} facets. Each supplies only one picture point. From close up the flower covers more facets and the picture gets finer. Insects see movement very quickly.`);
  if (f.narrow) paragraph(v, text, a.x + a.w * 0.36 + 22, y0, a.w * 0.64 - 34, { size: 13.5, maxH: cy - y0 - 8 });
  else paragraph(v, text, a.x + 14, ty, a.w - 28, { size: 15, maxH: th });

  card(v, b);
  const D = v.fmt.num(d, 0);
  const y1 = cardTitle(v, b, T(v, `Sonnenblume aus ${D} cm Abstand`, `Sunflower from ${D} cm away`));
  const box: Rect = { x: b.x + 14, y: y1, w: b.w - 28, h: b.y + b.h - y1 - 40 };
  const s = Math.min(box.w, box.h);
  const q: Rect = { x: box.x + (box.w - s) / 2, y: box.y + (box.h - s) / 2, w: s, h: s };
  const data = flower(v);
  clip(g, q, 12, () => {
    g.fillStyle = '#2a3320';
    g.fillRect(q.x, q.y, s, s);
    if (!data) return;
    // Sechsecke: n Stück quer über die Blüte, Blüte füllt das Bild
    const w = s / n;
    const rh = w * 0.866;
    const hex = w > 5;
    for (let j = -1; j * rh < s + rh; j++)
      for (let i = -1; i <= n; i++) {
        const cx = (i + (j % 2 ? 1 : 0.5)) * w;
        const cy2 = (j + 0.5) * rh;
        // Farbe über die Facette gemittelt
        let R = 0;
        let G2 = 0;
        let B = 0;
        let c = 0;
        const m = Math.max(1, Math.min(9, Math.round((w / s) * N)));
        for (let u = 0; u < m; u++)
          for (let k = 0; k < m; k++) {
            const x = Math.max(0, Math.min(N - 1, Math.floor(((cx + (u / m - 0.5 + 0.5 / m) * w) / s) * N)));
            const y = Math.max(0, Math.min(N - 1, Math.floor(((cy2 + (k / m - 0.5 + 0.5 / m) * w) / s) * N)));
            const o = (y * N + x) * 4;
            R += data[o]!;
            G2 += data[o + 1]!;
            B += data[o + 2]!;
            c++;
          }
        g.fillStyle = `rgb(${Math.round(R / c)},${Math.round(G2 / c)},${Math.round(B / c)})`;
        if (!hex) {
          g.fillRect(q.x + cx - w / 2, q.y + cy2 - rh / 2, w + 0.6, rh + 0.6);
          continue;
        }
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const t = (k / 6) * Math.PI * 2 + Math.PI / 6;
          const rr = w * 0.577 - (w > 9 ? 0.8 : 0.1);
          g.lineTo(q.x + cx + Math.cos(t) * rr, q.y + cy2 + Math.sin(t) * rr);
        }
        g.closePath();
        g.fill();
      }
  });
  const c = v.hide ? T(v, 'Jedes Sechseck ist ein Bildpunkt.', 'Each hexagon is one picture point.') : T(v, `Sehwinkel ${v.fmt.num(viewAngle(d), 0)}°, etwa ${n} Bildpunkte quer`, `visual angle ${v.fmt.num(viewAngle(d), 0)}°, about ${n} picture points across`);
  label(v, c, b.x + b.w / 2, b.y + b.h - 18, { size: fit(v, c, 14, b.w - 24), align: 'center', color: v.th.muted });
}

/* ---------- Arbeit im Bienenstock ---------- */
export function drawWork(v: PanelView, r: Rect, age: number, set: (age: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.54);
  const k = job(age);
  const acc = v.th.series[3]!;
  card(v, a, acc);
  const A = v.fmt.num(age, 0);
  const y0 = cardTitle(v, a, v.hide ? T(v, `Arbeiterin, ${A} ${age === 1 ? 'Tag' : 'Tage'} alt`, `Worker, ${A} ${age === 1 ? 'day' : 'days'} old`) : `${T(v, 'Tag', 'Day')} ${A}: ${loc(v, JOB_NAMES[k])}`, acc);
  const th = f.narrow ? 64 : 84;
  const m: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - y0 - th - 14 };
  clip(g, m, 12, () => {
    const t = v.still ? 0 : v.time;
    if (k === 'sammeln') {
      const c = g.createLinearGradient(0, m.y, 0, m.y + m.h);
      c.addColorStop(0, '#bfe0f5');
      c.addColorStop(0.72, '#e8f5ee');
      c.addColorStop(0.73, '#8dbb62');
      c.addColorStop(1, '#5f9440');
      g.fillStyle = c;
      g.fillRect(m.x, m.y, m.w, m.h);
      photo(v, 'sonnenblume', { x: m.x + m.w * 0.56, y: m.y + m.h * 0.06, w: m.w * 0.4, h: m.h * 0.94 });
      photo(v, 'honigbiene', { x: m.x + m.w * 0.1 + Math.sin(t * 1.3) * 8, y: m.y + m.h * 0.14 + Math.sin(t * 2.6) * 5, w: m.w * 0.42, h: m.h * 0.42 });
    } else if (k === 'wachen') {
      // Brett mit Flugloch
      g.fillStyle = '#c98f4e';
      g.fillRect(m.x, m.y, m.w, m.h);
      for (let i = 1; i < 5; i++) line(g, [[m.x, m.y + (m.h * i) / 5], [m.x + m.w, m.y + (m.h * i) / 5]], 'rgba(90,50,15,0.45)', 2);
      roundRect(g, m.x + m.w * 0.16, m.y + m.h * 0.5, m.w * 0.68, m.h * 0.24, 10);
      g.fillStyle = '#2b190a';
      g.fill();
      g.fillStyle = '#a06c34';
      g.fillRect(m.x, m.y + m.h * 0.78, m.w, m.h * 0.22);
      const w = m.w * 0.38;
      photo(v, 'honigbiene', { x: m.x + m.w * 0.12 + Math.sin(t) * 6, y: m.y + m.h * 0.82 - w * 0.66, w, h: w * 0.667 });
      photo(v, 'wespe', { x: m.x + m.w * 0.62 + Math.sin(t * 1.7) * 7, y: m.y + m.h * 0.04 + Math.cos(t * 2.3) * 5, w: m.w * 0.3, h: m.h * 0.4 });
    } else {
      if (!cover(v, 'bienenwabe', m)) {
        g.fillStyle = '#e0a13a';
        g.fillRect(m.x, m.y, m.w, m.h);
      }
      if (k === 'bauen') {
        // Wachsplättchen in der Nahaufnahme
        const s = Math.min(m.w, m.h) * 0.8;
        g.fillStyle = 'rgba(255,250,235,0.86)';
        roundRect(g, m.x + m.w / 2 - s * 0.62, m.y + m.h / 2 - s * 0.46, s * 1.24, s * 0.92, 14);
        g.fill();
        beeTop(g, m.x + m.w / 2, m.y + m.h / 2, s * 0.95, 0);
        for (let i = 0; i < 4; i++) for (const d of [-1, 1]) {
          roundRect(g, m.x + m.w / 2 - s * (0.36 - i * 0.075), m.y + m.h / 2 + d * s * 0.055 - s * 0.022, s * 0.05, s * 0.044, 3);
          g.fillStyle = '#fffbe6';
          g.fill();
          g.strokeStyle = '#b08a3a';
          g.lineWidth = 1.2;
          g.stroke();
        }
      }
    }
  });
  paragraph(v, v.hide ? T(v, 'Welche Aufgabe passt zu diesem Alter? Warum arbeiten erst ältere Bienen draußen?', 'Which task suits this age? Why do only older bees work outside?') : loc(v, JOB_TEXT[k]), a.x + 14, a.y + a.h - th - 2, a.w - 28, { size: f.narrow ? 14 : 15, maxH: th - 4 });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Ein Bienenleben im Sommer', 'A bee’s life in summer'));
  const lx = b.x + 18;
  const rx = b.x + b.w - 20;
  const yb = b.y + b.h - 50;
  const X = (q: number) => lx + ((q - 1) / (AGE_MAX - 1)) * (rx - lx);
  const rh = (yb - y1 - 4) / JOBS.length;
  for (const q of [1, 10, 20, 30, 40]) {
    line(g, [[X(q), y1], [X(q), yb]], withAlpha(v.th.text, 0.12), 1);
    label(v, String(q), X(q), yb + 14, { size: 13, align: 'center', color: v.th.muted });
  }
  label(v, T(v, 'Alter in Tagen (Richtwerte)', 'age in days (approximate)'), rx, yb + 34, { size: 13, align: 'right', color: v.th.muted });
  line(g, [[X(age), y1], [X(age), yb]], acc, 2.5);
  JOBS.forEach((j, i) => {
    const y = y1 + i * rh;
    const on = j.k === k && !v.hide;
    const n = v.hide ? '?' : loc(v, JOB_NAMES[j.k]);
    const x0 = X(j.from - (i ? 0.5 : 0));
    const x1 = X(Math.min(AGE_MAX, j.to + 0.5));
    const tw = Math.min(rx - lx - 8, 200);
    const tx = Math.max(lx, Math.min(rx - tw, x0));
    label(v, n, i === 4 ? rx : tx, y + 10, { size: fit(v, n, 13.5, rx - tx, on ? 700 : 500), weight: on ? 700 : 500, align: i === 4 ? 'right' : 'left', halo: true });
    if (v.hide) return;
    roundRect(g, x0, y + 20, x1 - x0, Math.min(18, rh - 26), 7);
    g.fillStyle = withAlpha(v.th.series[i]!, on ? 0.95 : 0.4);
    g.fill();
  });
  dot(g, X(age), yb, 9, acc);
  v.grab('alter', { x: lx - 12, y: y1, w: rx - lx + 24, h: yb - y1 + 22 }, (x) => set(Math.round(Math.max(1, Math.min(AGE_MAX, 1 + ((x - lx) / (rx - lx)) * (AGE_MAX - 1))))));
}

/* ---------- Königin, Arbeiterin, Drohn ---------- */
export function drawCastes(v: PanelView, r: Rect): void {
  const g = v.g;
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const n = CASTES.length;
  const names = [T(v, 'Ei', 'egg'), T(v, 'Larve', 'larva'), T(v, 'Puppe', 'pupa')];
  CASTES.forEach((k, i) => {
    const a: Rect = f.narrow
      ? { x: r.x + f.pad, y: r.y + f.pad + i * ((H - 2 * f.gap) / n + f.gap), w: W, h: (H - 2 * f.gap) / n }
      : { x: r.x + f.pad + i * ((W - 2 * f.gap) / n + f.gap), y: r.y + f.pad, w: (W - 2 * f.gap) / n, h: H };
    const acc = v.th.series[[2, 3, 4][i]!]!;
    card(v, a, acc);
    const y0 = cardTitle(v, a, loc(v, CASTE_NAMES[k]), acc);
    const pic: Rect = f.narrow ? { x: a.x + 10, y: y0, w: a.w * 0.3, h: a.h - (y0 - a.y) - 62 } : { x: a.x + 12, y: y0, w: a.w - 24, h: a.h - (y0 - a.y) - 220 };
    if (k === 'drohn') {
      const s = Math.min(pic.w / 1.08, pic.h / 1.02);
      beeTop(g, pic.x + pic.w / 2 - s * 0.04, pic.y + pic.h / 2, s, 0, { drone: true });
    } else photo(v, k === 'koenigin' ? 'bienenkoenigin' : 'honigbiene', pic);
    const c = CASTE_TEXT[k];
    const rows = [
      [T(v, 'im Volk', 'number'), loc(v, c.n)],
      [T(v, 'lebt', 'lives'), loc(v, c.life)],
      [T(v, 'Aufgabe', 'task'), loc(v, c.what)],
    ] as const;
    const tx = f.narrow ? a.x + a.w * 0.3 + 18 : a.x + 14;
    const ty = f.narrow ? y0 + 2 : a.y + a.h - 206;
    const tw = a.x + a.w - 12 - tx;
    const step = f.narrow ? Math.min(40, pic.h / 3) : 42;
    rows.forEach(([p, q], j) => {
      const y = ty + j * step;
      const s = v.hide ? '?' : q;
      if (f.narrow) {
        label(v, p, tx, y + 12, { size: fit(v, p, 13, 62), color: v.th.muted });
        label(v, s, tx + 62, y + 12, { size: fit(v, s, 14, tw - 62, 650), weight: 650 });
      } else {
        label(v, p, tx, y + 7, { size: 13, color: v.th.muted });
        label(v, s, tx, y + 24, { size: fit(v, s, 14.5, tw, 650), weight: 650 });
      }
    });
    // Entwicklung als Balken, gleicher Maßstab in allen drei Karten
    const bw = a.w - 28;
    const by = a.y + a.h - (f.narrow ? 48 : 66);
    const t = v.hide ? T(v, 'Entwicklung: ? Tage', 'development: ? days') : T(v, `Entwicklung: ${growDays(k)} Tage`, `development: ${growDays(k)} days`);
    label(v, t, a.x + 14, by, { size: 13.5, weight: 650 });
    let x = a.x + 14;
    GROW[k].forEach((d, j) => {
      const w = (d / 24) * bw;
      roundRect(g, x, by + 11, w - 2, f.narrow ? 24 : 30, 5);
      g.fillStyle = withAlpha(v.th.series[[3, 2, 4][j]!]!, v.hide ? 0.15 : v.th.dark ? 0.5 : 0.35);
      g.fill();
      const s = v.hide ? '?' : `${names[j]} ${d}`;
      const s2 = v.hide || measureOk(v, s, w - 6) ? s : String(d);
      label(v, s2, x + w / 2 - 1, by + 11 + (f.narrow ? 12 : 15), { size: 13, weight: 600, align: 'center' });
      x += w;
    });
  });
}
const measureOk = (v: PanelView, s: string, w: number): boolean => fit(v, s, 13, w, 600) >= 12.5;
