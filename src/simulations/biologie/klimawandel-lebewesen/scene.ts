/** Ansichten: Futter zur rechten Zeit, Apfelblüte, Am Berg, Korallen, Borkenkäfer, Arten. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chipRow, cover, curve, fit, frame, handle, ink, label, legend, lineIcon, loc, meter, paragraph, photo, plate, split, veil, type PanelView } from '../../../sim-core/bio';
import { algae, areaLeft, beetles, bell, BLOOM_DAYS, broods, CHICKS, dayTemp, deadTrees, fed, FROST, frostYears, generations, heatWeeks, JULY_LIMIT, KINDS_OF_LIFE, LEVELS, LOSS, lowerEdge, PEAK, PEAKS, recovers, reef, SEASON_END, SHIFT_MAX, spruces, TREES, WEEKS, year, YEARS, type LevelKey } from './model';
import { COOLED, CORAL_LOSS, date, LEVEL_NAMES, LIFE_NAMES, LIFE_PIC, REEF_NAMES, REEF_TEXT } from './names';

type G = CanvasRenderingContext2D;
const oval = (g: G, x: number, y: number, rx: number, ry: number, color: string, rot = 0): void => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  g.fill();
};
function line(g: G, pts: readonly (readonly [number, number])[], color: string, width: number, dash: number[] = []): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
}
const clampTo = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const signed = (v: PanelView, x: number): string => `+${v.fmt.num(x, 1)} °C`;

/* ---------- Futter zur rechten Zeit ---------- */
/** Nest mit sechs Küken: satt mit geschlossenem Schnabel, hungrig mit offenem */
function nest(v: PanelView, r: Rect, full: number | null): void {
  const g = v.g;
  const s = Math.min(r.w / 6.6, r.h / 2.3);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - s * 0.75;
  for (let i = 0; i < CHICKS; i++) {
    const hungry = full !== null && i >= full;
    const x = cx + (i - 2.5) * s * 0.88;
    const bob = v.still ? 0 : Math.sin(v.time * (hungry ? 7 : 2) + i * 1.7) * s * (hungry ? 0.06 : 0.02);
    const y = cy - s * (0.62 - Math.abs(i - 2.5) * 0.06) + bob;
    oval(g, x, y, s * 0.4, s * 0.44, v.th.dark ? '#7d7366' : '#9a8f80');
    oval(g, x, y + s * 0.18, s * 0.3, s * 0.26, v.th.dark ? '#a99d8d' : '#cfc4b4');
    for (let k = -1; k <= 1; k++) line(g, [[x + k * s * 0.08, y - s * 0.4], [x + k * s * 0.16, y - s * 0.56]], '#8a7f70', 1.4);
    if (hungry) {
      g.fillStyle = '#f2b631';
      g.beginPath();
      g.moveTo(x - s * 0.2, y - s * 0.02);
      g.lineTo(x, y - s * 0.34);
      g.lineTo(x + s * 0.2, y - s * 0.02);
      g.lineTo(x, y + s * 0.2);
      g.closePath();
      g.fill();
      oval(g, x, y - s * 0.03, s * 0.1, s * 0.13, '#d2453f');
    } else {
      g.fillStyle = '#f2b631';
      g.beginPath();
      g.moveTo(x - s * 0.11, y - s * 0.02);
      g.lineTo(x + s * 0.11, y - s * 0.02);
      g.lineTo(x, y + s * 0.13);
      g.closePath();
      g.fill();
      for (const d of [-1, 1]) line(g, [[x + d * s * 0.21 - 3, y - s * 0.1], [x + d * s * 0.21 + 3, y - s * 0.1]], '#2b241c', 2);
    }
  }
  // Nest aus Halmen
  const rnd = seededRandom(9);
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, s * 3, s * 0.72, 0, 0, Math.PI);
  g.ellipse(cx, cy, s * 3, s * 0.18, 0, Math.PI, Math.PI * 2, true);
  g.closePath();
  g.fillStyle = '#7a5a35';
  g.fill();
  g.clip();
  for (let i = 0; i < 90; i++) {
    const x = cx + (rnd() - 0.5) * s * 6;
    const y = cy + rnd() * s * 0.75;
    const a = (rnd() - 0.5) * 0.9;
    line(g, [[x, y], [x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.3]], ['#a47c48', '#5e4224', '#c49a5e'][i % 3]!, 1.6);
  }
  g.restore();
}
export function drawTiming(v: PanelView, r: Rect, food: number, birds: number, set: (k: 'food' | 'birds', x: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.46, 0.5);
  const c1 = v.th.series[2]!;
  const c2 = v.th.series[1]!;
  const n = fed(food, birds);
  card(v, a, c2);
  const y0 = cardTitle(v, a, v.hide ? T(v, 'Sechs Küken im Nest', 'Six chicks in the nest') : T(v, `${n} von ${CHICKS} Küken werden satt`, `${n} of ${CHICKS} chicks get enough food`), c2);
  const th = f.narrow ? 62 : 84;
  const area: Rect = { x: a.x + 14, y: y0, w: a.w - 28, h: a.y + a.h - th - y0 - 6 };
  const top = area.h * (f.narrow ? 0.46 : 0.5);
  photo(v, 'trauerschnaeper', { x: area.x, y: area.y, w: area.w * 0.48, h: top });
  photo(v, 'raupe', { x: area.x + area.w * 0.54, y: area.y + top * 0.12, w: area.w * 0.42, h: top * 0.88 });
  nest(v, { x: area.x, y: area.y + top + 4, w: area.w, h: area.h - top - 4 }, v.hide ? null : n);
  const gap = food - birds;
  const text = v.hide
    ? T(v, 'Vergleiche die beiden Gipfel. Wie gut sind die Küken versorgt?', 'Compare the two peaks. How well are the chicks supplied?')
    : Math.abs(gap) <= 3
      ? T(v, 'Es gibt die meisten Raupen genau dann, wenn die Küken am meisten fressen.', 'There are most caterpillars exactly when the chicks eat the most.')
      : gap > 0
        ? T(v, `Die Raupen sind ${gap} Tage zu früh da. Wenn die Küken schlüpfen, sind viele schon verpuppt.`, `The caterpillars come ${gap} days too early. When the chicks hatch, many have already pupated.`)
        : T(v, `Die Küken schlüpfen ${-gap} Tage zu früh. Es gibt noch zu wenige Raupen.`, `The chicks hatch ${-gap} days too early. There are still too few caterpillars.`);
  paragraph(v, text, a.x + 14, a.y + a.h - th, a.w - 28, { size: 15, maxH: th - 8 });

  const ax = chart(v, b, { title: T(v, 'Angebot und Bedarf im Frühling', 'Supply and demand in spring'), short: T(v, 'Angebot und Bedarf', 'Supply and demand'), accent: v.th.series[4]!, x1: 61, y1: 1.15, xTicks: [0, 10, 20, 31, 41, 51], yTicks: [], xText: (x) => date(121 + x, v.lang).replace(/ (Mai|May|Juni|June)$/, (m) => (x === 0 || x === 31 ? m : '')), xLabel: T(v, 'Datum', 'date'), yLabel: T(v, 'Menge', 'amount'), extraTop: f.narrow ? 44 : 26 });
  const items = [
    { text: T(v, 'Raupen im Wald', 'caterpillars in the wood'), icon: lineIcon(v, c1) },
    { text: T(v, 'Hunger der Küken', 'hunger of the chicks'), icon: lineIcon(v, c2) },
  ];
  legend(v, items, b.x + 14, b.y + 38, b.w - 28);
  const m1 = PEAK - food;
  const m2 = PEAK - birds;
  line(v.g, [[ax.X(PEAK), ax.top], [ax.X(PEAK), ax.bottom]], withAlpha(v.th.muted, 0.7), 1.4, [4, 4]);
  label(v, '1985', ax.X(PEAK), ax.top - 9, { size: 13, align: 'center', color: v.th.muted });
  curve(v, ax, 61, (x) => bell(x, m1), c1, { width: 3, fill: true });
  curve(v, ax, 61, (x) => bell(x, m2), c2, { width: 3, fill: true });
  const grip = (x: number, c: string, t: string, y: number): void => {
    line(v.g, [[ax.X(x), ax.Y(1)], [ax.X(x), ax.bottom]], withAlpha(c, 0.6), 1.5, [3, 4]);
    oval(v.g, ax.X(x), y, 11, 11, c);
    label(v, t, ax.X(x), y + 0.5, { size: 15, weight: 700, align: 'center', color: ink(v) });
  };
  const yA = ax.Y(0.78);
  const yB = ax.Y(0.38);
  grip(m1, c1, '↔', yA);
  grip(m2, c2, '↔', yB);
  const half = (ax.bottom - ax.top) * 0.45;
  const at = (x: number): number => Math.round(clampTo(PEAK - ax.invX(x), 0, SHIFT_MAX));
  v.grab('raupen', { x: ax.left, y: ax.top, w: ax.right - ax.left, h: half }, (x) => set('food', at(x)));
  v.grab('kueken', { x: ax.left, y: ax.top + half, w: ax.right - ax.left, h: ax.bottom - ax.top - half }, (x) => set('birds', at(x)));
}

/* ---------- Apfelblüte ---------- */
export function drawBloom(v: PanelView, r: Rect, plus: number, no: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.4, 0.42);
  const y = year(no, plus);
  const old = year(no, 0);
  const c = v.th.series[1]!;
  card(v, a, c);
  const y0 = cardTitle(v, a, v.hide ? T(v, `Wetterjahr ${no}`, `Weather year ${no}`) : T(v, `Blüte ab ${date(y.bloom, 'de')}`, `In bloom from ${date(y.bloom, 'en')}`), c);
  const th = f.narrow ? 92 : 148;
  const z: Rect = { x: a.x + 16, y: y0, w: a.w - 32, h: a.y + a.h - th - y0 - 8 };
  photo(v, 'apfelbluete', z);
  if (y.hit && !v.hide) {
    // Eiskristalle über der Blüte
    const rnd = seededRandom(4);
    const side = Math.min(z.w, z.h);
    for (let i = 0; i < 9; i++) {
      const x = z.x + z.w / 2 + (rnd() - 0.5) * side * 0.85;
      const q = z.y + z.h - side * (0.15 + rnd() * 0.75);
      const s = 7 + rnd() * 6;
      for (let k = 0; k < 3; k++) {
        const w = (k * Math.PI) / 3 + 0.3;
        line(g, [[x - Math.cos(w) * s, q - Math.sin(w) * s], [x + Math.cos(w) * s, q + Math.sin(w) * s]], '#2f7fc4', 2.2);
      }
    }
  }
  let ty = a.y + a.h - th;
  if (!v.hide) {
    label(v, y.hit ? T(v, 'Frost in der Blüte: kaum Äpfel', 'Frost during bloom: hardly any apples') : T(v, 'Kein Frost in der Blüte', 'No frost during bloom'), a.x + 14, ty + 8, { size: fit(v, 'Frost in der Blüte: kaum Äpfel', 15, a.w - 28, 700), weight: 700, color: y.hit ? v.th.series[0]! : v.th.series[2]! });
    ty += 24;
    if (!f.narrow) {
      const n = frostYears(plus);
      meter(v, a.x + 14, ty, a.w - 28, T(v, `Frostschaden in ${YEARS} Modelljahren`, `Frost damage in ${YEARS} model years`), `${n}`, n / YEARS, v.th.series[0]!);
      ty += 36;
    }
  }
  paragraph(v, v.hide ? T(v, 'Schätze: Wann beginnt die Blüte? Trifft sie eine Frostnacht?', 'Estimate: when does the bloom start? Does a frosty night hit it?') : T(v, `Der Apfelbaum blüht, wenn genug Wärme zusammengekommen ist: ${old.bloom - y.bloom > 0 ? `${old.bloom - y.bloom} Tage früher als ohne Erwärmung.` : 'je wärmer der Frühling, desto früher.'}`, `The apple tree blooms once enough warmth has added up: ${old.bloom - y.bloom > 0 ? `${old.bloom - y.bloom} days earlier than without warming.` : 'the warmer the spring, the earlier.'}`), a.x + 14, ty, a.w - 28, { size: 15, maxH: a.y + a.h - ty - 8 });

  const X0 = 74;
  const X1 = 151;
  const blue = v.th.series[0]!;
  const ax = chart(v, b, { title: T(v, `Nächte im Wetterjahr ${no}, ${signed(v, plus)}`, `Nights in weather year ${no}, ${signed(v, plus)}`), short: T(v, `Nächte, ${signed(v, plus)}`, `Nights, ${signed(v, plus)}`), accent: blue, x0: X0, x1: X1, y0: -12, y1: 18, xTicks: [74, 91, 105, 121, 135], yTicks: [-10, -5, 0, 5, 10, 15], xText: (x) => date(x, v.lang), xLabel: '', yLabel: T(v, 'tiefste Temperatur in °C', 'lowest temperature in °C') });
  // Blühzeit
  const band = (d: number, col: string, h: number): void => {
    g.fillStyle = withAlpha(col, h);
    g.fillRect(ax.X(d), ax.top, ax.X(Math.min(X1, d + BLOOM_DAYS)) - ax.X(d), ax.bottom - ax.top);
  };
  if (!v.hide) {
    if (plus > 0) line(g, [[ax.X(old.bloom), ax.top], [ax.X(old.bloom), ax.bottom]], withAlpha(v.th.muted, 0.9), 1.5, [5, 4]);
    if (plus > 0) label(v, T(v, 'ohne Erwärmung', 'without warming'), ax.X(old.bloom) + 5, ax.bottom - 12, { size: 13, color: v.th.muted, halo: true });
    band(y.bloom, c, v.th.dark ? 0.32 : 0.2);
    label(v, T(v, 'Blüte', 'bloom'), ax.X(y.bloom + BLOOM_DAYS / 2), ax.top + 11, { size: 14, weight: 700, align: 'center', color: c });
  }
  line(g, [[ax.left, ax.Y(FROST)], [ax.right, ax.Y(FROST)]], withAlpha(blue, 0.8), 1.6);
  label(v, T(v, 'Blüten erfrieren', 'blossoms freeze'), ax.right - 4, ax.Y(FROST) + 12, { size: 13, align: 'right', color: blue });
  const pts: (readonly [number, number])[] = [];
  for (let d = X0; d <= X1; d++) pts.push([ax.X(d), ax.Y(clampTo(y.night[d]!, -12, 18))]);
  line(g, pts, withAlpha(v.th.text, 0.55), 1.8);
  for (let d = X0; d <= X1; d++) if (y.night[d]! < FROST) oval(g, ax.X(d), ax.Y(clampTo(y.night[d]!, -12, 18)), 4.5, 4.5, !v.hide && d >= y.bloom && d < y.bloom + BLOOM_DAYS ? c : blue);
  if (v.hide) label(v, T(v, 'Beginn der Blüte: ?', 'start of bloom: ?'), (ax.left + ax.right) / 2, ax.top + 12, { size: 15, weight: 700, align: 'center', color: v.th.series[4] });
}

/* ---------- Am Berg ---------- */
export function drawMountain(v: PanelView, r: Rect, plus: number, top: number, set: (p: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.56);
  card(v, a, v.th.series[2]!);
  const edge = lowerEdge(plus);
  const left = areaLeft(top, plus);
  const y0 = cardTitle(v, a, v.hide ? T(v, `Sommer ${signed(v, plus)}`, `Summer ${signed(v, plus)}`) : edge < top ? T(v, `Kühl genug ab ${v.fmt.num(Math.round(edge / 10) * 10)} m`, `Cool enough above ${v.fmt.num(Math.round(edge / 10) * 10)} m`) : T(v, 'Nirgends mehr kühl genug', 'Nowhere cool enough any more'), v.th.series[2]!);
  const z: Rect = { x: a.x + 10, y: y0 + 2, w: a.w - 20, h: a.y + a.h - y0 - 12 };
  const LO = 1000;
  const HI = 3800;
  const Y = (h: number): number => z.y + z.h - ((h - LO) / (HI - LO)) * z.h;
  g.save();
  roundRect(g, z.x, z.y, z.w, z.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, z.y, 0, z.y + z.h);
  sky.addColorStop(0, v.th.dark ? '#16273d' : '#bfdcf3');
  sky.addColorStop(1, v.th.dark ? '#2a3b4d' : '#eaf4fb');
  g.fillStyle = sky;
  g.fillRect(z.x, z.y, z.w, z.h);
  // Berg mit gezacktem Umriss
  const cx = z.x + z.w * 0.54;
  const half = (h: number): number => ((top - h) / (top - LO)) * z.w * 0.52;
  const rnd = seededRandom(top);
  const N = 22;
  const zig = Array.from({ length: N + 1 }, () => (rnd() - 0.5) * 16);
  const zag = Array.from({ length: N + 1 }, () => (rnd() - 0.5) * 16);
  const side = (s: number, z0: number[]) => Array.from({ length: N + 1 }, (_, i) => {
    const h = top - ((top - LO) * i) / N;
    return [cx + s * half(h) + (i ? z0[i]! : 0), Y(h)] as const;
  });
  const outline = [...side(-1, zig).reverse(), ...side(1, zag)];
  const fill = (from: number, to: number, color: string): void => {
    g.save();
    g.beginPath();
    g.rect(z.x, Y(to), z.w, Y(from) - Y(to));
    g.clip();
    g.beginPath();
    outline.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = color;
    g.fill();
    g.restore();
  };
  const dk = v.th.dark;
  fill(LO, HI, dk ? '#77807f' : '#a9aca6');
  fill(LO, 2300, dk ? '#566b45' : '#a8bf84');
  fill(LO, 1800, dk ? '#2f4b35' : '#5d8a5c');
  // geeigneter Lebensraum
  if (edge < top) {
    fill(edge, top, withAlpha('#3f9be0', dk ? 0.5 : 0.45));
    fill(Math.max(edge, top - 260), top, withAlpha('#ffffff', 0.55));
  }
  // Fichten im Waldgürtel
  const tr = seededRandom(3);
  for (let i = 0; i < 60; i++) {
    const h = LO + 30 + tr() * 760;
    const x = cx + (tr() * 2 - 1) * half(h) * 0.93;
    const s = z.h * 0.035;
    g.fillStyle = mixColor(dk ? '#1f3a28' : '#2f6540', '#000000', tr() * 0.25);
    g.beginPath();
    g.moveTo(x, Y(h) - s * 1.7);
    g.lineTo(x - s * 0.55, Y(h));
    g.lineTo(x + s * 0.55, Y(h));
    g.closePath();
    g.fill();
  }
  // Grenze heute und mit Erwärmung
  const mark = (h: number, color: string, t: string, up: boolean): void => {
    line(g, [[z.x, Y(h)], [z.x + z.w, Y(h)]], color, 2.2, [7, 5]);
    plate(v, { x: z.x + 6, y: Y(h) + (up ? -28 : 5), w: f.narrow ? 92 : 108, h: 23 }, t, color, 13);
  };
  mark(lowerEdge(0), v.th.muted, T(v, 'Grenze um 1975', 'limit about 1975'), false);
  if (plus > 0 && edge < HI) mark(edge, v.th.series[0]!, T(v, `mit ${signed(v, plus)}`, `with ${signed(v, plus)}`), true);
  if (edge < top) {
    const s = z.h * (f.narrow ? 0.22 : 0.24);
    const h = Math.min(edge + 60, top - 60);
    photo(v, 'alpenschneehuhn', { x: cx - s / 2 + half(h) * 0.25, y: Y(h) - s, w: s, h: s });
  }
  for (const h of [1000, 1500, 2000, 2500, 3000, 3500]) label(v, `${v.fmt.num(h)} m`, z.x + z.w - 7, h === LO ? z.y + z.h - 9 : Y(h), { size: 12.5, align: 'right', halo: true });
  g.restore();
  v.grab('berg', z, (_x, y) => {
    const h = LO + ((z.y + z.h - y) / z.h) * (HI - LO);
    set(Math.round(clampTo(((h - 2000) / 100) * 0.6, 0, 5) * 10) / 10);
  });

  const c = v.th.series[0]!;
  card(v, b, c);
  const y1 = cardTitle(v, b, T(v, 'Lebensraum des Alpenschneehuhns', 'Habitat of the rock ptarmigan'), c, T(v, 'Lebensraum', 'Habitat'));
  const w = b.w - 28;
  let y = y1 + 4;
  const items = PEAKS.map((p) => ({ id: `gipfel-${p}`, name: { de: `${p} m`, en: `${p} m` }, on: p === top, color: c }));
  label(v, T(v, 'Gipfelhöhe', 'Height of the summit'), b.x + 14, y + 6, { size: 14, weight: 600 });
  y += 18;
  y += chipRow(v, b.x + 14, y, w, items, 3) + 14;
  meter(v, b.x + 14, y, w, T(v, 'Fläche gegenüber 1975', 'area compared with 1975'), `${v.fmt.num(Math.round(left * 100))} %`, v.hide ? null : left, c);
  y += 42;
  const text = v.hide
    ? T(v, 'Um wie viele Meter steigt die Grenze? Was bedeutet das für die Fläche?', 'By how many metres does the limit rise? What does that mean for the area?')
    : left === 0
      ? T(v, `Auf einem Berg mit ${v.fmt.num(top)} m bleibt kein Platz. Höher ausweichen geht hier nicht.`, `On a mountain of ${v.fmt.num(top)} m no room is left. It is not possible to move higher here.`)
      : T(v, `Das Schneehuhn meidet Gebiete mit mehr als etwa ${JULY_LIMIT} °C im Juli. Je 1 °C rückt die Grenze rund 170 m höher. Oben ist der Berg schmaler: Die Fläche schrumpft schneller als die Höhe.`, `The ptarmigan avoids areas above about ${JULY_LIMIT} °C in July. For each 1 °C the limit moves up about 170 m. The mountain is narrower at the top: the area shrinks faster than the height.`);
  const h = paragraph(v, text, b.x + 14, y, w, { size: 15, maxH: b.y + b.h - y - (f.narrow ? 8 : 94) });
  if (!f.narrow && !v.hide) paragraph(v, T(v, 'Gemessen: Auf der Alpensüdseite stieg die mittlere Höhe der Nachweise in 37 Jahren um 147 m. Das Foto zeigt das Winterkleid.', 'Measured: on the southern side of the Alps the mean height of sightings rose by 147 m in 37 years. The photo shows the winter plumage.'), b.x + 14, Math.max(y + h + 10, b.y + b.h - 90), w, { size: 14, color: v.th.muted, maxH: 82 });
}

/* ---------- Korallen ---------- */
/** Polyp mit Algen im Gewebe */
function polyp(v: PanelView, cx: number, cy: number, s: number, share: number): void {
  const g = v.g;
  const flesh = mixColor('#ffffff', '#c98b4e', share * 0.8);
  oval(g, cx, cy + s * 0.62, s * 0.62, s * 0.16, v.th.dark ? '#c9c4b6' : '#e6e1d2');
  for (let i = -3; i <= 3; i++) {
    const sway = v.still ? 0 : Math.sin(v.time * 1.6 + i) * s * 0.05;
    line(g, [[cx + i * s * 0.11, cy - s * 0.2], [cx + i * s * 0.17 + sway * 0.5, cy - s * 0.5], [cx + i * s * 0.22 + sway, cy - s * 0.78 + Math.abs(i) * s * 0.06]], withAlpha(flesh, 0.95), s * 0.085);
  }
  g.beginPath();
  g.moveTo(cx - s * 0.42, cy + s * 0.6);
  g.quadraticCurveTo(cx - s * 0.5, cy, cx - s * 0.38, cy - s * 0.22);
  g.quadraticCurveTo(cx, cy - s * 0.4, cx + s * 0.38, cy - s * 0.22);
  g.quadraticCurveTo(cx + s * 0.5, cy, cx + s * 0.42, cy + s * 0.6);
  g.closePath();
  g.fillStyle = withAlpha(flesh, 0.85);
  g.fill();
  g.strokeStyle = mixColor(flesh, '#5a3b1c', 0.5);
  g.lineWidth = 1.5;
  g.stroke();
  const rnd = seededRandom(12);
  const total = 46;
  for (let i = 0; i < total; i++) {
    const x = (rnd() - 0.5) * 0.76;
    const y = -0.16 + rnd() * 0.72;
    const gone = i >= total * share;
    if (!gone) oval(g, cx + x * s, cy + y * s, s * 0.032, s * 0.032, '#7a8a1e');
    else if (i % 4 === 0) {
      // ausgestoßene Algen treiben davon
      const u = v.still ? 0.5 : (v.time * 0.12 + i * 0.13) % 1;
      oval(g, cx + x * s * (1 + u * 1.1), cy + (y - 0.25 - u * 0.9) * s, s * 0.028, s * 0.028, withAlpha('#7a8a1e', 0.75 * (1 - u)));
    }
  }
}
export function drawReef(v: PanelView, r: Rect, over: number, weeks: number, cooled: boolean, set: (w: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.56);
  const dhw = heatWeeks(over, weeks);
  const state = reef(dhw);
  const after = cooled ? COOLED[recovers(dhw) ? 'ja' : 'nein'] : null;
  const back = cooled && recovers(dhw);
  const col = back || state === 'gesund' ? v.th.series[2]! : state === 'stress' ? v.th.series[3]! : v.th.series[1]!;
  card(v, a, col);
  const y0 = cardTitle(v, a, v.hide ? T(v, `${weeks} Wochen bei ${signed(v, over)}`, `${weeks} weeks at ${signed(v, over)}`) : `${T(v, 'Riff', 'Reef')}: ${loc(v, after ? after.name : REEF_NAMES[state])}`, col);
  const th = f.narrow ? 62 : 82;
  const z: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - th - y0 - 8 };
  const white = clampTo((dhw - 1) / 4, 0, 1) * (back ? 0.3 : 1);
  cover(v, 'korallen-gesund', z);
  if (!v.hide && white > 0) {
    g.save();
    g.globalAlpha = white;
    cover(v, 'korallen-gebleicht', z);
    g.restore();
    if (state === 'tod') {
      // tote Korallen werden von Algen überwachsen
      g.save();
      roundRect(g, z.x, z.y, z.w, z.h, 10);
      g.clip();
      const film = g.createLinearGradient(0, z.y + z.h * 0.3, 0, z.y + z.h * 0.75);
      film.addColorStop(0, withAlpha('#5d5a2c', 0));
      film.addColorStop(1, withAlpha('#5d5a2c', clampTo((dhw - 7) / 12, 0.1, 0.55)));
      g.fillStyle = film;
      g.fillRect(z.x, z.y, z.w, z.h);
      g.restore();
    }
  }
  const s = Math.min(z.h * 0.36, z.w * 0.2);
  const px = z.x + z.w - s * 0.95 - 8;
  const py = z.y + z.h - s * 0.95 - 8;
  oval(g, px, py, s * 0.95 + 3, s * 0.95 + 3, '#ffffff');
  oval(g, px, py, s * 0.95, s * 0.95, v.th.dark ? '#1d4058' : '#cfe7f3');
  g.save();
  g.beginPath();
  g.arc(px, py, s * 0.95, 0, Math.PI * 2);
  g.clip();
  polyp(v, px, py + s * 0.1, s * 0.95, v.hide ? 1 : back ? Math.max(0.7, algae(dhw)) : algae(dhw));
  g.restore();
  plate(v, { x: z.x + z.w - 158, y: Math.max(z.y + 6, py - s * 0.95 - 34), w: 150, h: 25 }, T(v, 'Lupe: ein Polyp', 'Magnified: one polyp'), v.th.series[3]!, 13.5);
  paragraph(v, v.hide ? T(v, 'Berechne die Gradwochen. Wie sieht das Riff dann aus?', 'Work out the degree weeks. What does the reef look like then?') : loc(v, after ? after.text : REEF_TEXT[state]), a.x + 14, a.y + a.h - th, a.w - 28, { size: 15, maxH: th - 8 });

  const c = v.th.series[1]!;
  const ax = chart(v, b, { title: T(v, 'Hitze sammelt sich an', 'Heat adds up'), accent: c, x1: WEEKS, y1: 24, xTicks: [0, 2, 4, 6, 8, 10, 12], yTicks: [0, 4, 8, 12, 16, 20, 24], xLabel: T(v, 'Wochen', 'weeks'), yLabel: T(v, 'Gradwochen (°C · Wochen)', 'degree weeks (°C × weeks)') });
  for (const [q, t] of [[4, T(v, 'Bleiche', 'bleaching')], [8, T(v, 'Korallen sterben', 'corals die')]] as const) {
    line(g, [[ax.left, ax.Y(q)], [ax.right, ax.Y(q)]], withAlpha(v.th.text, 0.65), 1.6);
    label(v, t, ax.right - 4, ax.Y(q) - 9, { size: 13.5, weight: 650, align: 'right', halo: true });
  }
  if (!v.hide) {
    curve(v, ax, WEEKS, (x) => heatWeeks(over, x), c, { width: 3 });
    if (over < 1) label(v, T(v, 'Unter +1 °C zählt die Woche nicht.', 'Below +1 °C the week does not count.'), (ax.left + ax.right) / 2, ax.Y(14), { size: fit(v, 'Unter +1 °C zählt die Woche nicht.', 14, ax.right - ax.left - 10), align: 'center' });
  }
  handle(v, ax, weeks, v.hide ? null : Math.min(24, dhw), c);
  v.grab('wochen', { x: ax.left - 12, y: ax.top, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 30 }, (x) => set(Math.round(clampTo(ax.invX(x), 0, WEEKS))));
}

/* ---------- Borkenkäfer ---------- */
function spruce(g: G, x: number, y: number, s: number, dead: boolean, dark: boolean, tone: number): void {
  line(g, [[x, y], [x, y - s * 0.95]], dead ? '#8a7f73' : '#6b4a2c', s * 0.05);
  if (dead) {
    for (let i = 0; i < 6; i++) {
      const h = y - s * (0.22 + i * 0.12);
      const w = s * (0.26 - i * 0.035);
      line(g, [[x - w, h + s * 0.06], [x, h], [x + w, h + s * 0.06]], '#9c9185', Math.max(1, s * 0.022));
    }
    return;
  }
  for (let i = 0; i < 4; i++) {
    const h = y - s * (0.14 + i * 0.2);
    const w = s * (0.3 - i * 0.055);
    g.fillStyle = mixColor(dark ? '#2f6a45' : '#2f7a48', '#000000', tone * 0.25 + i * 0.03);
    g.beginPath();
    g.moveTo(x - w, h);
    g.quadraticCurveTo(x, h + s * 0.05, x + w, h);
    g.lineTo(x, h - s * 0.3);
    g.closePath();
    g.fill();
  }
}
/** Laubbaum: runde Krone aus mehreren Ballen */
function beech(g: G, x: number, y: number, s: number, dark: boolean, tone: number): void {
  line(g, [[x, y], [x, y - s * 0.5]], '#7d7466', s * 0.07);
  const c = mixColor(dark ? '#6f8f3a' : '#8fb04a', '#000000', tone * 0.2);
  for (const [dx, dy, q] of [[-0.18, 0.5, 0.2], [0.18, 0.5, 0.2], [-0.1, 0.72, 0.2], [0.12, 0.74, 0.19], [0, 0.6, 0.24]] as const) oval(g, x + dx * s, y - dy * s, q * s, q * s * 0.92, mixColor(c, '#ffffff', dy > 0.7 ? 0.12 : 0));
}
export function drawBeetles(v: PanelView, r: Rect, plus: number, dry: boolean, mixed: boolean): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.52);
  const n = generations(plus);
  const dead = deadTrees(plus, dry, mixed);
  const stand = spruces(mixed);
  card(v, a, v.th.series[2]!);
  const y0 = cardTitle(v, a, v.hide ? T(v, 'Fichtenwald im Herbst', 'Spruce forest in autumn') : T(v, `${dead} von ${stand} Fichten sind abgestorben`, `${dead} of ${stand} spruces have died`), v.th.series[2]!, T(v, `${dead} von ${stand} Fichten tot`, `${dead} of ${stand} spruces dead`));
  const th = f.narrow ? 62 : 84;
  const all: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - th - y0 - 8 };
  const strip = all.h * 0.3;
  photo(v, 'borkenkaefer', { x: all.x, y: all.y, w: all.w * 0.42, h: strip });
  cover(v, 'fichten-tot', { x: all.x + all.w * 0.46, y: all.y, w: all.w * 0.54, h: strip });
  const z: Rect = { x: all.x, y: all.y + strip + 8, w: all.w, h: all.h - strip - 8 };
  g.save();
  roundRect(g, z.x, z.y, z.w, z.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, z.y, 0, z.y + z.h);
  sky.addColorStop(0, v.th.dark ? '#1b2c40' : '#cfe4f4');
  sky.addColorStop(0.55, v.th.dark ? '#26402f' : dry ? '#d9cf9f' : '#b9d3a0');
  sky.addColorStop(1, v.th.dark ? (dry ? '#4b432a' : '#2c4a2f') : dry ? '#c5b273' : '#8fb870');
  g.fillStyle = sky;
  g.fillRect(z.x, z.y, z.w, z.h);
  const order = Array.from({ length: TREES }, (_, i) => i).filter((i) => !mixed || i % 3 === 0);
  const rnd = seededRandom(8);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const sick = new Set(v.hide ? [] : order.slice(0, dead));
  const rows = 5;
  const cols = TREES / rows;
  for (let i = 0; i < TREES; i++) {
    const row = Math.floor(i / cols);
    const s = Math.min(z.h * 0.27, z.w * 0.12) * (0.8 + row * 0.1);
    const x = z.x + z.w * ((i % cols) + 0.5 + (row % 2 ? 0.25 : -0.25) + (rnd() - 0.5) * 0.25) / cols;
    const y = z.y + z.h * (0.27 + row * 0.172);
    if (mixed && i % 3) beech(g, x, y, s, v.th.dark, rnd());
    else spruce(g, x, y, s, sick.has(i), v.th.dark, rnd());
  }
  g.restore();
  paragraph(v, v.hide ? T(v, 'Zähle die fertigen Generationen im Diagramm. Was ändert Trockenheit?', 'Count the completed generations in the chart. What does drought change?') : mixed ? T(v, 'Der Buchdrucker befällt vor allem Fichten. Im Mischwald findet er weniger davon, und die Laubbäume bleiben stehen.', 'The spruce bark beetle mainly attacks spruces. In a mixed forest it finds fewer of them, and the broadleaved trees remain.') : dry ? T(v, 'Trockene Fichten bilden zu wenig Harz. Viele Käfer überleben, jede Generation ist viel größer als die vorige.', 'Dry spruces form too little resin. Many beetles survive, and each generation is much larger than the last.') : T(v, 'Gut mit Wasser versorgte Fichten wehren Käfer mit Harz ab. Die Käfer vermehren sich nur langsam.', 'Spruces with enough water fight off beetles with resin. The beetles multiply only slowly.'), a.x + 14, a.y + a.h - th, a.w - 28, { size: 15, maxH: th - 8 });

  const c = v.th.series[3]!;
  const list = broods(plus);
  const ax = chart(v, b, { title: v.hide ? T(v, 'Bruten im Jahreslauf', 'Broods over the year') : T(v, `${n} Generationen in einem Jahr`, `${n} generations in one year`), accent: c, x0: 91, x1: SEASON_END, y1: 27, xTicks: [91, 121, 152, 182, 213, 244, 274], yTicks: [0, 5, 10, 15, 20, 25], xText: (x) => date(x, v.lang).replace(/^\d+\.? /, ''), xLabel: '', yLabel: T(v, 'mittlere Tagestemperatur in °C', 'mean daily temperature in °C') });
  const colors = [v.th.series[0]!, v.th.series[2]!, v.th.series[4]!];
  curve(v, ax, SEASON_END, (x) => dayTemp(x, plus), v.th.series[1]!, { x0: 91, width: 2.6 });
  const h = Math.min(30, (ax.bottom - ax.top) * 0.13);
  list.forEach((w, i) => {
    const y = ax.bottom - h * 1.2 * (i + 1);
    const x1 = ax.X(w.to ?? SEASON_END);
    const z2: Rect = { x: ax.X(w.from), y, w: x1 - ax.X(w.from), h };
    const t = v.hide ? '?' : z2.w < 100 ? `${i + 1}.` : w.to === null ? T(v, 'nicht fertig', 'not finished') : T(v, `${i + 1}. Generation`, `generation ${i + 1}`);
    plate(v, z2, t, colors[i % 3]!, 13);
  });
  if (!v.hide) label(v, T(v, `Aus 1000 Käfern werden ${v.fmt.num(beetles(plus, dry))}`, `1000 beetles become ${v.fmt.num(beetles(plus, dry))}`), ax.left + 8, ax.top + 10, { size: fit(v, `Aus 1000 Käfern werden ${v.fmt.num(beetles(plus, dry))}`, 14.5, ax.right - ax.left - 16, 650), weight: 650, halo: true });
}

/* ---------- Arten ---------- */
export function drawSpecies(v: PanelView, r: Rect, level: LevelKey): void {
  const g = v.g;
  const f = frame(r);
  const m: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  card(v, m, v.th.series[1]!);
  const y0 = cardTitle(v, m, T(v, 'Arten, die mehr als die Hälfte ihres Gebiets verlieren', 'Species losing more than half of their range'), v.th.series[1]!, T(v, 'Mehr als halbes Gebiet verloren', 'More than half of range lost'));
  const chips = LEVELS.map((k) => ({ id: `stufe-${k}`, name: LEVEL_NAMES[k], on: k === level, color: v.th.series[1]! }));
  let y = y0 + 2;
  y += chipRow(v, m.x + 14, y, m.w - 28, chips, 3) + 12;
  const th = f.narrow ? 78 : 60;
  const hh = m.y + m.h - th - y - 6;
  const gap = f.narrow ? 8 : 14;
  KINDS_OF_LIFE.forEach((k, i) => {
    const z: Rect = f.narrow ? { x: m.x + 12, y: y + (i * (hh + gap)) / 3, w: m.w - 24, h: (hh - 2 * gap) / 3 } : { x: m.x + 14 + (i * (m.w - 28 + gap)) / 3, y, w: (m.w - 28 - 2 * gap) / 3, h: hh };
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    g.fillStyle = withAlpha(v.th.text, 0.045);
    g.fill();
    const loss = LOSS[level][k];
    const ph: Rect = f.narrow ? { x: z.x + 6, y: z.y + 8, w: 78, h: z.h - 40 } : { x: z.x + 12, y: z.y + 10, w: z.w - 24, h: z.h * 0.34 };
    photo(v, LIFE_PIC[k], ph);
    const nx = f.narrow ? z.x + 45 : z.x + z.w / 2;
    const ny = f.narrow ? z.y + z.h - 16 : ph.y + ph.h + 17;
    label(v, loc(v, LIFE_NAMES[k]), nx, ny, { size: f.narrow ? 13.5 : 16, weight: 700, align: 'center' });
    // hundert Punkte: jeder steht für eine von hundert Arten
    const q: Rect = f.narrow ? { x: z.x + 94, y: z.y + 30, w: z.w - 104, h: z.h - 38 } : { x: z.x + 14, y: ny + 36, w: z.w - 28, h: z.y + z.h - ny - 48 };
    const nc = f.narrow ? 20 : 10;
    const nr = 100 / nc;
    const step = Math.min(q.w / nc, q.h / nr);
    const ox = q.x + (q.w - step * nc) / 2;
    label(v, v.hide ? T(v, '? von 100 Arten', '? in 100 species') : T(v, `${loss} von 100 Arten`, `${loss} in 100 species`), f.narrow ? q.x + 2 : z.x + z.w / 2, f.narrow ? z.y + 16 : ny + 20, { size: 15, weight: 650, align: f.narrow ? 'left' : 'center', color: v.th.series[1]! });
    for (let j = 0; j < 100; j++) {
      const on = !v.hide && j < loss;
      oval(g, ox + ((j % nc) + 0.5) * step, q.y + (Math.floor(j / nc) + 0.5) * step, step * 0.36, step * 0.36, on ? v.th.series[1]! : withAlpha(v.th.series[2]!, v.th.dark ? 0.5 : 0.4));
    }
  });
  paragraph(v, v.hide ? T(v, 'Schätze: Wie viele von 100 Arten sind je Gruppe betroffen? Vergleiche die drei Erwärmungen.', 'Estimate: how many in 100 species are affected in each group? Compare the three levels of warming.') : `${loc(v, CORAL_LOSS[level])} ${T(v, 'Jedes Zehntelgrad weniger hilft. Berechnet wurde, wo das Klima noch passt, für über 100 000 Arten.', 'Every tenth of a degree less helps. Calculated was where the climate still fits, for over 100,000 species.')}`, m.x + 16, m.y + m.h - th, m.w - 32, { size: 15, maxH: th - 8 });
}
