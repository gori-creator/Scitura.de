/** Ansichten: Körpergröße, Pinguine, Dämmung, Wüste. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, cover, curve, fit, frame, handle, label, loc, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { CAMEL, camelTemp, cooled, heatLoss, LAYERS, PENGUINS, ratio, savedWater, T_BODY, type Layer } from './model';
import { LAYER, LAYER_TEXT, PENGUIN } from './names';
import { clip } from './scene-winter';

const TAU = Math.PI * 2;
/** Farbe von kalt (blau) bis warm (rot), t in °C von 0 bis 40 */
function heat(t: number): string {
  const u = Math.max(0, Math.min(1, t / 40));
  const a = [70, 130, 205];
  const b = [225, 92, 62];
  const c = a.map((x, i) => Math.round(x + (b[i]! - x) * u));
  return `rgb(${c.join(',')})`;
}
/** Würfel in Schrägansicht, s Kantenlänge in px, unten mittig bei (x, y) */
function cube(v: PanelView, x: number, y: number, s: number, col: string): void {
  const g = v.g;
  const d = s * 0.32;
  const x0 = x - (s + d) / 2;
  const face = (pts: readonly (readonly [number, number])[], shade: string): void => {
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.closePath();
    g.fillStyle = col;
    g.fill();
    g.fillStyle = shade;
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 1.2;
    g.stroke();
  };
  face([[x0, y], [x0 + s, y], [x0 + s, y - s], [x0, y - s]], 'rgba(0,0,0,0)');
  face([[x0, y - s], [x0 + s, y - s], [x0 + s + d, y - s - d], [x0 + d, y - s - d]], 'rgba(255,255,255,0.28)');
  face([[x0 + s, y], [x0 + s + d, y - d], [x0 + s + d, y - s - d], [x0 + s, y - s]], 'rgba(0,0,0,0.2)');
}

export const SMALL = 2;
export function drawSize(v: PanelView, r: Rect, a: number, t: number, set: (t: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.5, 0.5);
  const n = (x: number, k = 0) => v.fmt.num(x, k);
  const A = v.th.series[1]!;
  const B = v.th.series[0]!;
  card(v, p, A);
  const y0 = cardTitle(v, p, T(v, 'Zwei warme Würfel in der Kälte', 'Two warm cubes in the cold'), A);
  const th = f.narrow ? 104 : 124;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - th - y0 - 8 };
  clip(g, m, () => {
    cover(v, 'winterlandschaft', m, 11);
    const k = Math.min((m.h * 0.66) / 12 / 1.32, (m.w * 0.52) / 12 / 1.32);
    const base = m.y + Math.min(m.h * 0.84, m.h - 34);
    for (const [s, x] of [[SMALL, m.x + m.w * 0.2], [a, m.x + m.w * 0.62]] as const) {
      g.fillStyle = 'rgba(40,60,80,0.25)';
      g.beginPath();
      g.ellipse(x, base, s * k * 0.85, 5, 0, 0, TAU);
      g.fill();
      cube(v, x, base, s * k, v.hide ? '#8b95a1' : heat(cooled(s, t)));
      const txt = `${n(s, 1)} cm`;
      const w = 58;
      roundRect(g, x - w / 2, base + 7, w, 20, 7);
      g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.88);
      g.fill();
      label(v, txt, x, base + 17, { size: 13, weight: 700, align: 'center' });
    }
  });
  const ty = m.y + m.h + 8;
  label(v, T(v, 'Oberfläche je cm³', 'surface per cm³'), p.x + 14, ty + 9, { size: 14, weight: 600 });
  const R = (s: number) => (v.hide ? '?' : `${n(ratio(s), 2)} cm²`);
  label(v, `${T(v, 'klein', 'small')}: ${R(SMALL)}`, p.x + 14, ty + 31, { size: 14, color: B, weight: 700 });
  label(v, `${T(v, 'groß', 'large')}: ${R(a)}`, p.x + p.w * 0.5, ty + 31, { size: 14, color: A, weight: 700 });
  paragraph(v, v.hide ? T(v, 'Welcher Würfel kühlt langsamer ab? Begründe mit der Oberfläche.', 'Which cube cools more slowly? Give reasons using the surface.') : T(v, 'Der große Würfel hat im Verhältnis weniger Oberfläche. Darum kühlt er langsamer ab.', 'The large cube has less surface in proportion. So it cools more slowly.'), p.x + 14, ty + 48, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 58 });

  const ax = chart(v, q, {
    title: T(v, `Nach ${n(t)} Minuten`, `After ${n(t)} minutes`),
    accent: v.th.series[3]!,
    x1: 120,
    y1: 45,
    xTicks: [0, 30, 60, 90, 120],
    yTicks: [0, 10, 20, 30, 40],
    xLabel: T(v, 'Zeit in Minuten', 'time in minutes'),
    yLabel: T(v, 'Temperatur in °C', 'temperature in °C'),
  });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere beide Kurven', 'Sketch both curves'));
    handle(v, ax, t, null, v.th.series[3]!);
  } else {
    curve(v, ax, 120, (x) => cooled(SMALL, x), B, { width: 3 });
    curve(v, ax, 120, (x) => cooled(a, x), A, { width: 3 });
    for (const [s, c] of [[SMALL, B], [a, A]] as const) {
      handle(v, ax, t, cooled(s, t), c);
    }
    label(v, T(v, `groß: ${n(cooled(a, t))} °C`, `large: ${n(cooled(a, t))} °C`), ax.right - 4, ax.top + 2, { size: 14, weight: 700, align: 'right', color: A });
    label(v, T(v, `klein: ${n(cooled(SMALL, t))} °C`, `small: ${n(cooled(SMALL, t))} °C`), ax.right - 4, ax.top + 22, { size: 14, weight: 700, align: 'right', color: B });
  }
  v.grab('t', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(120, ax.invX(x))))));
}

const PIC: Record<(typeof PENGUINS)[number]['id'], string> = { galapagos: 'galapagospinguin', humboldt: 'humboldtpinguin', magellan: 'magellanpinguin', koenig: 'koenigspinguin', kaiser: 'pinguin' };
export function drawPenguins(v: PanelView, r: Rect, art: number): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.56, 0.52);
  const acc = v.th.series[0]!;
  const n = (x: number, k = 1) => v.fmt.num(x, k);
  const P = PENGUINS[art]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, loc(v, PENGUIN[P.id]), acc);
  const th = f.narrow ? 74 : 84;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - th - y0 - 8 };
  clip(g, m, () => {
    const sky = g.createLinearGradient(0, m.y, 0, m.y + m.h);
    sky.addColorStop(0, v.th.dark ? '#3a566d' : '#cfe4f1');
    sky.addColorStop(1, v.th.dark ? '#59758a' : '#f1f8fb');
    g.fillStyle = sky;
    g.fillRect(m.x, m.y, m.w, m.h);
    const base = m.y + m.h * 0.9;
    g.fillStyle = v.th.dark ? '#a9bccb' : '#ffffff';
    g.fillRect(m.x, base - 8, m.w, m.h);
  });
  const base = m.y + m.h * 0.9;
  // Platz je nach Größe, gemeinsamer Maßstab für alle
  const tot = PENGUINS.reduce((s, x) => s + x.h + 26, 0);
  const room = (h: number) => ((h + 26) / tot) * (m.w - 12);
  const k = Math.min((m.h * 0.8) / 120, ...PENGUINS.map((u) => (room(u.h) - 4) / (u.h * 0.58)));
  for (const h of [50, 100]) {
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(m.x, base - h * k);
    g.lineTo(m.x + m.w, base - h * k);
    g.stroke();
    label(v, `${h} cm`, m.x + 8, base - h * k - 10, { size: 12, color: v.th.muted });
  }
  let x = m.x + 6;
  PENGUINS.forEach((u, i) => {
    const w = room(u.h);
    const z: Rect = { x, y: m.y, w, h: m.h };
    if (i === art) {
      roundRect(g, x + 1, m.y + 4, w - 2, m.h - 8, 9);
      g.fillStyle = withAlpha(acc, 0.22);
      g.fill();
      g.strokeStyle = acc;
      g.lineWidth = 2;
      g.stroke();
    }
    const box: Rect = { x: x + 2, y: base - u.h * k, w: w - 4, h: u.h * k };
    if (!photo(v, PIC[u.id], box)) photo(v, 'pinguin', box);
    v.hit(`art-${i}`, z, loc(v, PENGUIN[u.id]));
    x += w;
  });
  const ty = m.y + m.h + 8;
  label(v, T(v, `${P.h} cm hoch, ${n(P.m)} kg, ${P.lat === 0 ? 'am Äquator' : `etwa ${P.lat}° Süd`}`, `${P.h} cm tall, ${n(P.m)} kg, ${P.lat === 0 ? 'at the equator' : `about ${P.lat}° south`}`), p.x + 14, ty + 9, { size: fit(v, T(v, `${P.h} cm hoch, ${n(P.m)} kg, etwa ${P.lat}° Süd`, `${P.h} cm tall, ${n(P.m)} kg, about ${P.lat}° south`), 15, p.w - 28, 700), weight: 700 });
  paragraph(v, T(v, 'Alle fünf Arten stehen im gleichen Maßstab nebeneinander.', 'All five species stand side by side at the same scale.'), p.x + 14, ty + 23, p.w - 28, { size: 13, color: v.th.muted, maxH: th - 34 });

  const ex = f.narrow ? 68 : 74;
  const ax = chart(v, q, {
    title: T(v, 'Masse und Lebensraum', 'Mass and habitat'),
    accent: v.th.series[1]!,
    x1: 80,
    y1: 45,
    xTicks: [0, 20, 40, 60, 80],
    yTicks: [0, 10, 20, 30, 40],
    xLabel: '',
    yLabel: T(v, 'Masse in kg', 'mass in kg'),
    extraBottom: ex,
  });
  label(v, T(v, 'Abstand vom Äquator in Grad Süd', 'distance from the equator in degrees south'), ax.right, ax.bottom + 30, { size: 12, align: 'right', color: v.th.muted });
  paragraph(v, v.hide ? T(v, 'Welcher Zusammenhang ist zu sehen? Gilt er immer?', 'Which relationship can you see? Does it always hold?') : T(v, 'In der Kälte leben hier die größeren Arten (Bergmannsche Regel). Es gibt viele Ausnahmen.', 'Here the larger species live in the cold (Bergmann’s rule). There are many exceptions.'), q.x + 14, ax.bottom + 42, q.w - 28, { size: 13.5, maxH: ex + 4 });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Trage die fünf Arten ein', 'Plot the five species'));
  else
    PENGUINS.forEach((u, i) => {
      g.beginPath();
      g.arc(ax.X(u.lat), ax.Y(u.m), i === art ? 9 : 6, 0, TAU);
      g.fillStyle = i === art ? v.th.series[1]! : withAlpha(v.th.series[0]!, 0.75);
      g.fill();
      g.strokeStyle = v.th.bg;
      g.lineWidth = 2;
      g.stroke();
      v.hit(`art-${i}`, { x: ax.X(u.lat) - 16, y: ax.Y(u.m) - 16, w: 32, h: 32 }, loc(v, PENGUIN[u.id]));
    });
}

const LAYER_COLOR: Record<Layer, readonly [string, string]> = { fell: ['#e9dfc8', '#8a6a42'], fett: ['#f3dc9a', '#d9b65c'], nass: ['#9ec6da', '#5f4a30'] };
export function drawLayer(v: PanelView, r: Rect, l: Layer, d: number, t: number, set: (d: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.5, 0.52);
  const n = (x: number, k = 0) => v.fmt.num(x, k);
  const col = (k: Layer) => v.th.series[k === 'fell' ? 2 : k === 'fett' ? 3 : 0]!;
  const P = heatLoss(l, d, t);
  // Achse wächst mit, damit der Punkt immer auf der Kurve liegt
  const yMax = [400, 800, 2000, 4000, 8000].find((x) => P <= x) ?? 8000;
  card(v, p, col(l));
  const y0 = cardTitle(v, p, T(v, `${loc(v, LAYER[l])}, ${n(d, 1)} cm dick`, `${loc(v, LAYER[l])}, ${n(d, 1)} cm thick`), col(l));
  const by = p.y + p.h - 46;
  const bw = (p.w - 24 - 16) / 3;
  LAYERS.forEach((k, i) => {
    const z: Rect = { x: p.x + 12 + i * (bw + 8), y: by, w: bw, h: 34 };
    const s = loc(v, LAYER[k]);
    chip(v, z, s, k === l, col(k), fit(v, s, 14, bw - 10, 650));
    v.hit(`schicht-${k}`, z, s);
  });
  const th = f.narrow ? 70 : 88;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: by - th - y0 - 8 };
  const skinY = m.y + m.h * 0.78;
  const px = (m.h * 0.62) / 10;
  const top = skinY - d * px;
  clip(g, m, () => {
    const cold = g.createLinearGradient(0, m.y, 0, skinY);
    cold.addColorStop(0, v.th.dark ? '#234a6b' : '#b9d9ef');
    cold.addColorStop(1, v.th.dark ? '#2f5b7d' : '#d7eaf6');
    g.fillStyle = cold;
    g.fillRect(m.x, m.y, m.w, m.h);
    const c = LAYER_COLOR[l];
    if (l === 'fett') {
      const o = g.createLinearGradient(0, top, 0, skinY);
      o.addColorStop(0, c[0]);
      o.addColorStop(1, c[1]);
      g.fillStyle = o;
      g.fillRect(m.x, top, m.w, skinY - top);
      // Fettzellen
      g.strokeStyle = 'rgba(160,118,40,0.45)';
      g.lineWidth = 1.2;
      const z = 15;
      for (let y = top + z / 2, j = 0; y < skinY; y += z * 0.9, j++)
        for (let x = m.x + (j % 2 ? z / 2 : 0); x < m.x + m.w + z; x += z) {
          g.beginPath();
          g.arc(x, y, z * 0.48, 0, TAU);
          g.stroke();
        }
      g.fillStyle = '#6f7f8e';
      g.fillRect(m.x, top - 5, m.w, 6);
    } else {
      if (l === 'nass') {
        g.fillStyle = withAlpha('#5fa3c9', 0.65);
        g.fillRect(m.x, top, m.w, skinY - top);
      }
      g.strokeStyle = c[1];
      g.lineCap = 'round';
      const k = Math.round(m.w / (l === 'nass' ? 9 : 5));
      for (let i = 0; i <= k; i++) {
        const x = m.x + (i / k) * m.w;
        const clump = l === 'nass' ? Math.sin(i * 1.9) * 9 : Math.sin(i * 2.7) * 4;
        g.lineWidth = l === 'nass' ? 2.4 : 1.6;
        g.globalAlpha = 0.55 + 0.45 * ((i * 0.618) % 1);
        g.beginPath();
        g.moveTo(x, skinY + 6);
        g.quadraticCurveTo(x + clump, (skinY + top) / 2, x + clump * 1.6 + 5, top + ((i * 0.377) % 1) * (skinY - top) * 0.14);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    const s = g.createLinearGradient(0, skinY, 0, m.y + m.h);
    s.addColorStop(0, '#e9a487');
    s.addColorStop(1, '#c9523f');
    g.fillStyle = s;
    g.fillRect(m.x, skinY, m.w, m.h);
    // Wärme nach außen: Zahl der Pfeile nach dem Verlust
    if (!v.hide) {
      const k = Math.max(1, Math.min(9, Math.round(P / 55)));
      const u = v.still ? 0.5 : (v.time * 0.5) % 1;
      for (let i = 0; i < k; i++) {
        const x = m.x + ((i + 0.5) / k) * m.w;
        const a = skinY - 2 - u * 8;
        const b = Math.max(m.y + 10, top - 16 - u * 8);
        g.strokeStyle = g.fillStyle = '#e04a32';
        g.lineWidth = 3.5;
        g.beginPath();
        g.moveTo(x, a);
        g.lineTo(x, b + 8);
        g.stroke();
        g.beginPath();
        g.moveTo(x, b);
        g.lineTo(x - 7, b + 11);
        g.lineTo(x + 7, b + 11);
        g.closePath();
        g.fill();
      }
    }
  });
  const pill = (s: string, x: number, y: number, al: 'left' | 'right'): void => {
    const w = s.length * 7.4 + 16;
    roundRect(g, al === 'left' ? x : x - w, y - 11, w, 22, 8);
    g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.88);
    g.fill();
    label(v, s, al === 'left' ? x + w / 2 : x - w / 2, y, { size: 13, weight: 650, align: 'center' });
  };
  pill(T(v, `außen ${n(t)} °C`, `outside ${n(t)} °C`), m.x + 8, m.y + 18, 'left');
  pill(T(v, `Körper ${T_BODY} °C`, `body ${T_BODY} °C`), m.x + m.w - 8, m.y + m.h - 15, 'right');
  paragraph(v, v.hide ? T(v, 'Wie viel Wärme geht durch diese Schicht verloren? Vergleiche die drei Schichten.', 'How much heat is lost through this layer? Compare the three layers.') : loc(v, LAYER_TEXT[l]), p.x + 14, m.y + m.h + 9, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 6 });

  const ax = chart(v, q, {
    title: v.hide ? T(v, 'Wärmeverlust je m² Haut', 'Heat loss per m² of skin') : T(v, `Verlust: ${n(P)} W je m² Haut`, `Loss: ${n(P)} W per m² of skin`),
    accent: v.th.series[1]!,
    x1: 10,
    y1: yMax,
    xTicks: [0, 2, 4, 6, 8, 10],
    yTicks: [0, 1, 2, 3, 4].map((i) => (i * yMax) / 4),
    xLabel: T(v, 'Dicke der Schicht in cm', 'thickness of the layer in cm'),
    yLabel: T(v, 'Wärmeverlust in W je m²', 'heat loss in W per m²'),
  });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere die drei Kurven', 'Sketch the three curves'));
    handle(v, ax, d, null, col(l));
  } else {
    LAYERS.forEach((k) => curve(v, ax, 10, (x) => heatLoss(k, x, t), k === l ? col(k) : withAlpha(col(k), 0.45), { x0: 0.05, width: k === l ? 3.2 : 2 }));
    LAYERS.forEach((k, i) => label(v, loc(v, LAYER[k]), ax.right - 4, ax.top + 4 + (2 - i) * 19, { size: 13, weight: k === l ? 700 : 500, align: 'right', color: col(k) }));
    handle(v, ax, d, P, col(l));
  }
  v.grab('d', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0.5, Math.min(10, ax.invX(x))) * 2) / 2));
}

/** Dromedar von der Seite, nach rechts; Füße bei y, Höhe h */
function camel(v: PanelView, x: number, y: number, h: number): void {
  const g = v.g;
  if (v.image('dromedar')) {
    photo(v, 'dromedar', { x: x - h / 2, y: y - h, w: h, h });
    return;
  }
  const X = (a: number) => x + (a - 0.5) * h;
  const Y = (b: number) => y - b * h;
  g.fillStyle = 'rgba(90,60,20,0.3)';
  g.beginPath();
  g.ellipse(x - h * 0.05, y, h * 0.4, h * 0.025, 0, 0, TAU);
  g.fill();
  const leg = (a: number, back: boolean, col: string): void => {
    g.strokeStyle = col;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = h * 0.07;
    g.beginPath();
    g.moveTo(X(a), Y(0.46));
    g.lineTo(X(a + (back ? -0.03 : 0.005)), Y(0.27));
    g.stroke();
    g.lineWidth = h * 0.036;
    g.beginPath();
    g.moveTo(X(a + (back ? -0.03 : 0.005)), Y(0.27));
    g.lineTo(X(a + (back ? 0 : 0.005)), Y(0.03));
    g.stroke();
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(X(a + (back ? 0.01 : 0.015)), Y(0.018), h * 0.034, h * 0.02, 0, 0, TAU);
    g.fill();
  };
  leg(0.23, true, '#8f6231');
  leg(0.62, false, '#8f6231');
  const c = g.createLinearGradient(0, Y(0.95), 0, Y(0.3));
  c.addColorStop(0, '#d9a862');
  c.addColorStop(0.55, '#c38c48');
  c.addColorStop(1, '#94642f');
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(X(0.13), Y(0.5));
  g.bezierCurveTo(X(0.13), Y(0.63), X(0.2), Y(0.66), X(0.27), Y(0.68));
  g.bezierCurveTo(X(0.31), Y(0.74), X(0.35), Y(0.85), X(0.42), Y(0.85));
  g.bezierCurveTo(X(0.49), Y(0.85), X(0.52), Y(0.72), X(0.58), Y(0.68));
  g.bezierCurveTo(X(0.64), Y(0.65), X(0.69), Y(0.62), X(0.73), Y(0.64));
  g.bezierCurveTo(X(0.78), Y(0.67), X(0.79), Y(0.8), X(0.8), Y(0.9));
  g.bezierCurveTo(X(0.81), Y(0.96), X(0.86), Y(0.97), X(0.9), Y(0.945));
  g.bezierCurveTo(X(0.94), Y(0.925), X(0.99), Y(0.91), X(1.0), Y(0.875));
  g.bezierCurveTo(X(1.0), Y(0.845), X(0.95), Y(0.84), X(0.9), Y(0.85));
  g.bezierCurveTo(X(0.87), Y(0.84), X(0.87), Y(0.76), X(0.86), Y(0.68));
  g.bezierCurveTo(X(0.85), Y(0.57), X(0.8), Y(0.5), X(0.71), Y(0.46));
  g.bezierCurveTo(X(0.64), Y(0.39), X(0.5), Y(0.37), X(0.4), Y(0.41));
  g.bezierCurveTo(X(0.3), Y(0.4), X(0.15), Y(0.38), X(0.13), Y(0.5));
  g.closePath();
  g.fill();
  leg(0.19, true, '#b27c3d');
  leg(0.67, false, '#b27c3d');
  // Schwanz, Ohr, Auge, Maul
  g.strokeStyle = '#8f6231';
  g.lineWidth = h * 0.016;
  g.beginPath();
  g.moveTo(X(0.135), Y(0.55));
  g.quadraticCurveTo(X(0.08), Y(0.46), X(0.1), Y(0.36));
  g.stroke();
  g.fillStyle = '#8f6231';
  g.beginPath();
  g.ellipse(X(0.825), Y(0.965), h * 0.014, h * 0.026, -0.4, 0, TAU);
  g.fill();
  g.fillStyle = '#20140a';
  g.beginPath();
  g.arc(X(0.888), Y(0.915), h * 0.009, 0, TAU);
  g.fill();
  g.strokeStyle = '#5f3f1c';
  g.lineWidth = h * 0.006;
  g.beginPath();
  g.moveTo(X(0.995), Y(0.865));
  g.quadraticCurveTo(X(0.965), Y(0.872), X(0.945), Y(0.866));
  g.stroke();
}

export function drawDesert(v: PanelView, r: Rect, rise: number, set: (x: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.52, 0.5);
  const n = (x: number, k = 1) => v.fmt.num(x, k);
  const acc = v.th.series[3]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, T(v, 'Ein Tag in der Wüste', 'A day in the desert'), acc);
  const th = f.narrow ? 92 : 118;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - th - y0 - 8 };
  const hour = v.still ? 15 : (8 + v.time * 1.5) % 24;
  const day = Math.max(0, Math.sin(((hour - 6) / 13) * Math.PI));
  clip(g, m, () => {
    if (!cover(v, 'wueste', m, 11)) {
      g.fillStyle = '#e0a860';
      g.fillRect(m.x, m.y, m.w, m.h);
    }
    camel(v, m.x + m.w * 0.5, m.y + m.h * 0.93, Math.min(m.h * 0.86, m.w * 0.62));
    g.fillStyle = `rgba(10,20,52,${0.62 * (1 - Math.min(1, day * 2.2))})`;
    g.fillRect(m.x, m.y, m.w, m.h);
  });
  roundRect(g, m.x + 8, m.y + 8, 74, 24, 8);
  g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.88);
  g.fill();
  label(v, T(v, `${Math.floor(hour)} Uhr`, `${Math.floor(hour)}:00`), m.x + 45, m.y + 20, { size: 14, weight: 700, align: 'center' });
  const ty = m.y + m.h + 9;
  label(v, v.hide ? T(v, 'Gespartes Wasser: ?', 'Water saved: ?') : T(v, `Gespartes Wasser: ${n(savedWater(rise))} Liter`, `Water saved: ${n(savedWater(rise))} litres`), p.x + 14, ty + 9, { size: 16, weight: 700, color: v.th.series[0]! });
  paragraph(
    v,
    v.hide
      ? T(v, 'Was hat eine steigende Körpertemperatur mit Wasser zu tun? Denke ans Schwitzen.', 'What does a rising body temperature have to do with water? Think of sweating.')
      : rise < 0.3
        ? T(v, 'Hält das Tier seine Temperatur gleich, muss es die ganze Wärme durch Schwitzen abgeben.', 'If the animal keeps its temperature constant, it has to get rid of all the heat by sweating.')
        : T(v, `Der Körper darf am Tag ${n(rise)} °C wärmer werden. Diese Wärme gibt er nachts ohne Schwitzen ab.`, `The body may become ${n(rise)} °C warmer during the day. At night it gives off this heat without sweating.`),
    p.x + 14,
    ty + 26,
    p.w - 28,
    { size: f.narrow ? 13.5 : 14.5, maxH: th - 36 },
  );

  const ax = chart(v, q, {
    title: T(v, 'Körpertemperatur am Tag', 'Body temperature during the day'),
    short: T(v, 'Körpertemperatur', 'Body temperature'),
    accent: v.th.series[1]!,
    x1: 24,
    y0: 32,
    y1: 43,
    xTicks: [0, 6, 12, 18, 24],
    yTicks: [32, 34, 36, 38, 40, 42],
    xLabel: T(v, 'Uhrzeit', 'time of day'),
    yLabel: T(v, 'in °C', 'in °C'),
  });
  const peak = CAMEL.night + rise;
  curve(v, ax, 24, () => 38, withAlpha(v.th.text, 0.35), { dash: [6, 5], width: 2 });
  label(v, T(v, 'gleich warm', 'constant'), ax.left + 6, ax.Y(38) - 11, { size: 13, color: v.th.muted });
  if (v.hide) label(v, '?', ax.X(17), ax.Y(40.5), { size: 26, weight: 700, align: 'center', color: v.th.series[4]! });
  else {
    curve(v, ax, 24, (x) => camelTemp(rise, x), v.th.series[1]!, { width: 3, fill: true });
    handle(v, ax, 17, peak, v.th.series[1]!);
    g.beginPath();
    g.arc(ax.X(hour), ax.Y(camelTemp(rise, hour)), 5, 0, TAU);
    g.fillStyle = acc;
    g.fill();
  }
  v.grab('rise', { x: ax.left, y: ax.top - 6, w: ax.right - ax.left, h: ax.bottom - ax.top + 6 }, (_x, y) => {
    const t = 32 + ((ax.bottom - y) / (ax.bottom - ax.top)) * 11;
    set(Math.round(Math.max(0, Math.min(7, t - CAMEL.night)) * 2) / 2);
  });
}
