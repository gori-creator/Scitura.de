/** Ansichten: Leistung von Nutztieren (Eier, Milch), Haltung von Hühnern. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, fit, frame, handle, label, loc, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { bottle, clip, egg, henTop, meadow, tag } from './draw';
import { A4, areaPerHen, eggs, EGGS, HOUSING, laysHen, laysWild, MILK, milk, RULES, type Housing } from './model';
import { HOUSE, HOUSE_SHORT } from './names';

const TAU = Math.PI * 2;
/** Umschalter Huhn/Rind; gibt die Unterkante zurück */
function kinds(v: PanelView, x: number, y: number, w: number, who: string): number {
  const list = [
    ['huhn', T(v, 'Huhn: Eier', 'Hen: eggs')],
    ['rind', T(v, 'Kuh: Milch', 'Cow: milk')],
  ] as const;
  list.forEach(([k, s], i) => {
    const z: Rect = { x: x + i * (w / 2 + 4), y, w: w / 2 - 4, h: 34 };
    chip(v, z, s, who === k, v.th.series[3]!, 14.5);
    v.hit(`wer-${k}`, z, s);
  });
  return y + 42;
}
function calendar(v: PanelView, r: Rect, lays: (d: number) => boolean, day: number, color: string): void {
  const g = v.g;
  // zwölf Spalten oder Zeilen mit je rund 30 Tagen
  let cols = 1;
  let s = 0;
  for (let c = 8; c <= 40; c++) {
    const k = Math.min(r.w / c, r.h / Math.ceil(365 / c));
    if (k > s) [s, cols] = [k, c];
  }
  const x0 = r.x + (r.w - cols * s) / 2;
  for (let d = 1; d <= 365; d++) {
    const x = x0 + ((d - 1) % cols) * s + s / 2;
    const y = r.y + Math.floor((d - 1) / cols) * s + s / 2;
    if (d <= day && lays(d)) egg(g, x, y, s * 0.94, color);
    else {
      g.beginPath();
      g.arc(x, y, s * (d <= day ? 0.13 : 0.08), 0, TAU);
      g.fillStyle = withAlpha(v.th.text, d <= day ? 0.34 : 0.15);
      g.fill();
    }
  }
}
export function drawYield(v: PanelView, r: Rect, who: string, day: number, year: number, set: (o: { tg?: number; jr?: number }) => void): void {
  const g = v.g;
  const f = frame(r);
  const acc = v.th.series[3]!;
  if (who === 'huhn') {
    const [p, q] = split(r, f, 0.5, 0.5);
    const boxes = [
      [p, laysWild, T(v, 'Wildes Huhn', 'Wild hen'), '#ead6b4', EGGS.wild],
      [q, laysHen, T(v, 'Legehenne', 'Laying hen'), '#d2915a', EGGS.henne],
    ] as const;
    boxes.forEach(([z, lays, name, c], i) => {
      card(v, z, acc);
      const n = eggs(lays, day);
      let y = cardTitle(v, z, v.hide ? name : `${name}: ${n} ${n === 1 ? T(v, 'Ei', 'egg') : T(v, 'Eier', 'eggs')}`, acc);
      if (i === 0) y = kinds(v, z.x + 12, y, z.w - 24, who);
      const foot = i === 1 ? 54 : f.narrow ? 24 : 54;
      const m: Rect = { x: z.x + 14, y: y + 2, w: z.w - 28, h: z.y + z.h - y - foot - 6 };
      if (v.hide) veil(v, m, T(v, 'Wie viele Eier im Jahr?', 'How many eggs a year?'));
      else calendar(v, m, lays, day, c);
      if (i === 0) paragraph(v, v.hide ? T(v, 'Schätze zuerst.', 'Estimate first.') : T(v, 'Legt nur, um zu brüten: zwei bis drei Gelege im Jahr.', 'Lays only to breed: two or three clutches a year.'), z.x + 14, z.y + z.h - foot + 4, z.w - 28, { size: f.narrow ? 13 : 14.5, maxH: foot });
      else {
        const X0 = z.x + 24;
        const X1 = z.x + z.w - 24;
        const sy = z.y + z.h - 36;
        const kx = X0 + ((X1 - X0) * (day - 1)) / 364;
        roundRect(g, X0, sy - 3, X1 - X0, 6, 3);
        g.fillStyle = withAlpha(v.th.text, 0.18);
        g.fill();
        roundRect(g, X0, sy - 3, kx - X0, 6, 3);
        g.fillStyle = acc;
        g.fill();
        g.beginPath();
        g.arc(kx, sy, 11, 0, TAU);
        g.fillStyle = acc;
        g.fill();
        g.strokeStyle = v.th.bg;
        g.lineWidth = 3;
        g.stroke();
        label(v, T(v, `Tag ${day} von 365`, `day ${day} of 365`), (X0 + X1) / 2, z.y + z.h - 14, { size: 13, color: v.th.muted, align: 'center' });
        v.grab('tg', { x: X0 - 14, y: sy - 16, w: X1 - X0 + 28, h: 32 }, (x) => set({ tg: 1 + Math.round(Math.max(0, Math.min(1, (x - X0) / (X1 - X0))) * 364) }));
      }
    });
    return;
  }
  const [p, q] = split(r, f, 0.5, 0.52);
  const kg = milk(year);
  const perDay = kg / 365;
  card(v, p, acc);
  let y = cardTitle(v, p, v.hide ? T(v, `Eine Kuh im Jahr ${year}`, `One cow in ${year}`) : T(v, `${year}: ${v.fmt.num(perDay, 0)} Flaschen am Tag`, `${year}: ${v.fmt.num(perDay, 0)} bottles a day`), acc);
  y = kinds(v, p.x + 12, y, p.w - 24, who);
  const th = f.narrow ? 24 : 46;
  const m: Rect = { x: p.x + 12, y: y + 2, w: p.w - 24, h: p.y + p.h - y - th - 8 };
  clip(v, m, () => {
    meadow(v, m, 0.34);
    const h = m.h * 0.56;
    photo(v, 'rind', { x: m.x + m.w / 2 - h * 0.75, y: m.y + 4, w: h * 1.5, h: h * 1.08 });
    if (v.hide) {
      label(v, '?', m.x + m.w / 2, m.y + m.h * 0.8, { size: 40, weight: 750, align: 'center' });
      return;
    }
    // 12 Flaschen je Reihe; die letzte ist anteilig gefüllt
    const bw = (m.w - 20) / 12;
    const bh = Math.min(m.h * 0.2, bw * 2.5);
    for (let i = 0; i < Math.ceil(perDay - 0.1); i++) {
      const row = Math.floor(i / 12);
      bottle(g, m.x + 10 + ((i % 12) + 0.5) * bw, m.y + m.h * 0.8 + row * bh * 0.86, bh, Math.min(1, perDay - i));
    }
  });
  paragraph(v, f.narrow ? T(v, 'Eine Flasche = etwa 1 kg Milch', 'One bottle = about 1 kg of milk') : T(v, 'Eine Flasche fasst etwa 1 kg Milch. Ursprünglich reicht die Milch für ein Kalb.', 'One bottle holds about 1 kg of milk. Originally the milk is enough for one calf.'), p.x + 14, m.y + m.h + 6, p.w - 28, { size: f.narrow ? 13 : 14.5, maxH: th });
  const X = (t: number): number => t - MILK.from;
  const ax = chart(v, q, {
    title: v.hide ? T(v, 'Milch je Kuh und Jahr', 'Milk per cow and year') : T(v, `${v.fmt.num(Math.round(kg / 10) * 10, 0)} kg im Jahr`, `${v.fmt.num(Math.round(kg / 10) * 10, 0)} kg a year`),
    accent: acc,
    x1: 80,
    y1: 10000,
    xTicks: [0, 20, 40, 60, 80],
    yTicks: [0, 2500, 5000, 7500, 10000],
    xLabel: T(v, 'Jahre seit 1950', 'years since 1950'),
    yLabel: T(v, 'Milch in kg', 'milk in kg'),
  });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Steigt oder fällt der Wert?', 'Does the value rise or fall?'));
    handle(v, ax, X(year), null, acc);
  } else {
    curve(v, ax, X(MILK.to), (t) => milk(MILK.from + t), acc, { width: 2.4, dash: [7, 5] });
    for (const [t, val] of [[MILK.from, MILK.a], [MILK.to, MILK.b]] as const) {
      g.beginPath();
      g.arc(ax.X(X(t)), ax.Y(val), 5, 0, TAU);
      g.fillStyle = v.th.text;
      g.fill();
    }
    label(v, T(v, 'Punkte: Messwerte', 'dots: measured'), ax.right - 4, ax.bottom - 32, { size: 13, color: v.th.muted, align: 'right' });
    label(v, T(v, 'gestrichelt: vereinfacht', 'dashed: simplified'), ax.right - 4, ax.bottom - 14, { size: 13, color: v.th.muted, align: 'right' });
    handle(v, ax, X(year), kg, acc);
  }
  v.grab('jr', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set({ jr: Math.round(MILK.from + Math.max(0, Math.min(MILK.to - MILK.from, ax.invX(x)))) }));
}

export function drawHens(v: PanelView, r: Rect, h: Housing, n: number, set: (n: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.56, 0.56);
  const acc = v.th.series[1]!;
  const rule = RULES[h];
  card(v, p, acc);
  const y0 = cardTitle(v, p, v.hide ? loc(v, HOUSE[h]) : T(v, `${HOUSE[h].de}: bis zu ${rule.perM2} Hennen auf 1 m²`, `${HOUSE[h].en}: up to ${rule.perM2} hens on 1 m²`), acc, v.hide ? undefined : T(v, `Bis zu ${rule.perM2} Hennen auf 1 m²`, `Up to ${rule.perM2} hens on 1 m²`));
  const th = f.narrow ? 40 : 46;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - y0 - th - 8 };
  clip(v, m, () => {
    meadow(v, m, 0);
    const pad = 12;
    // 1 m² Stall von oben; der Auslauf einer Henne (4 m²) im gleichen Maßstab, wenn er passt
    const side = Math.min(m.h - pad * 2 - 22, rule.run ? (m.w - pad * 3) * 0.44 : m.w - pad * 2);
    const sx = rule.run ? m.x + pad : m.x + (m.w - side) / 2;
    const sy = m.y + pad + 22 + (m.h - pad * 2 - 22 - side) / 2;
    g.fillStyle = v.th.dark ? '#8d744a' : '#e3c892';
    g.fillRect(sx, sy, side, side);
    clip(v, { x: sx, y: sy, w: side, h: side }, () => {
      g.strokeStyle = v.th.dark ? 'rgba(240,215,150,0.35)' : 'rgba(150,105,40,0.4)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let i = 0; i < 90; i++) {
        const x = sx + side * ((i * 0.7549) % 1);
        const y = sy + side * ((i * 0.5698) % 1);
        const a = i * 2.4;
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11);
      }
      g.stroke();
      const k = rule.perM2 === 9 ? 3 : 2;
      const rows = 3;
      if (v.hide) label(v, '?', sx + side / 2, sy + side / 2, { size: 48, weight: 750, align: 'center', color: '#5a3f88' });
      for (let i = 0; i < (v.hide ? 0 : rule.perM2); i++) {
        const x = sx + side * (((i % k) + 0.5) / k + (v.still ? 0 : 0.012 * Math.sin(v.time * 0.8 + i * 2)));
        const y = sy + side * ((Math.floor(i / k) + 0.5) / rows);
        // Maßstab: eine Henne ist rund 40 cm lang
        henTop(g, x, y, side * (k === 3 ? 0.32 : 0.36), [0.5, 2.5, -0.7, 3.9, 0.9, 2.3, 3.8, -0.6, 0.8][i]!, i % 4 === 1);
      }
    }, 2);
    g.strokeStyle = '#6b4a24';
    g.lineWidth = 4;
    g.strokeRect(sx, sy, side, side);
    tag(v, T(v, 'Stall: 1 m × 1 m', 'Barn: 1 m × 1 m'), sx + side / 2, sy - 14, fit(v, 'Stall: 1 m × 1 m', 13.5, side, 600));
    if (rule.run) {
      const rx = sx + side + pad * 1.6;
      const rs = Math.min(m.x + m.w - pad - rx, m.h - pad * 2 - 22);
      const ry = sy + side / 2 - rs / 2;
      g.fillStyle = v.th.dark ? 'rgba(130,190,90,0.25)' : 'rgba(90,160,50,0.28)';
      g.fillRect(rx, ry, rs, rs);
      g.setLineDash([8, 6]);
      g.strokeStyle = v.th.dark ? '#dff0c8' : '#35591d';
      g.lineWidth = 2;
      g.strokeRect(rx, ry, rs, rs);
      g.setLineDash([]);
      // 2 m Kantenlänge, Henne im Maßstab der Fläche
      const t = v.still ? 0 : v.time * 0.25;
      henTop(g, rx + rs * (0.5 + 0.2 * Math.cos(t)), ry + rs * (0.52 + 0.22 * Math.sin(t)), rs * 0.18, t + Math.PI / 2);
      if (!v.hide) tag(v, T(v, 'Auslauf: 2 m × 2 m', 'Outdoors: 2 m × 2 m'), rx + rs / 2, ry - 14, fit(v, 'Outdoors: 2 m × 2 m', 13.5, rs - 4, 600));
    }
  });
  paragraph(v, v.hide ? T(v, 'Wie viele Hennen dürfen auf 1 m² leben?', 'How many hens may live on 1 m²?') : rule.run ? T(v, 'Dazu kommen mindestens 4 m² Auslauf für jede Henne, hier kleiner gezeichnet.', 'In addition each hen has at least 4 m² outdoors, drawn smaller here.') : T(v, 'Die Hennen leben im Stall. Einen Auslauf gibt es nicht.', 'The hens live in the barn. There is no outdoor run.'), p.x + 14, m.y + m.h + 7, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 2 });

  card(v, q);
  let y = cardTitle(v, q, T(v, 'Haltung wählen', 'Choose the housing'));
  const w = (q.w - 24 - 14) / 3;
  HOUSING.forEach((x, i) => {
    const z: Rect = { x: q.x + 12 + i * (w + 7), y, w, h: 34 };
    const s = loc(v, HOUSE_SHORT[x]);
    chip(v, z, s, x === h, acc, fit(v, s, 14.5, w - 8, 650));
    v.hit(`hf-${x}`, z, loc(v, HOUSE[x]));
  });
  y += 46;
  const a = areaPerHen(h);
  const num = (x: number, d = 0): string => v.fmt.num(x, d);
  const q2 = v.hide ? '?' : null;
  const rows: readonly (readonly [string, string])[] = [
    [T(v, 'Stall je Henne', 'Barn per hen'), q2 ?? T(v, `${num(a)} cm² (${num(a / A4, 1)} Blatt A4)`, `${num(a)} cm² (${num(a / A4, 1)} A4 sheets)`)],
    [T(v, 'Auslauf je Henne', 'Outdoors per hen'), q2 ?? (rule.run ? `${rule.run} m²` : T(v, 'keiner', 'none'))],
    [T(v, `Stall für ${num(n)}`, `Barn for ${num(n)}`), q2 ?? `${num(Math.ceil(n / rule.perM2))} m²`],
    [T(v, `Auslauf für ${num(n)}`, `Outdoors for ${num(n)}`), q2 ?? (rule.run ? `${num(n * rule.run)} m²` : '–')],
  ];
  const eh = f.narrow ? 0 : Math.min(110, q.h * 0.26);
  const rh = Math.min(34, (q.y + q.h - (eh ? 52 : 58) - eh - y) / 4);
  rows.forEach(([s, t], i) => {
    const yy = y + i * rh;
    if (i % 2 === 0) {
      roundRect(g, q.x + 10, yy, q.w - 20, rh, 6);
      g.fillStyle = withAlpha(v.th.text, 0.045);
      g.fill();
    }
    label(v, s, q.x + 18, yy + rh / 2, { size: fit(v, s, 14, q.w * 0.42, 500) });
    label(v, t, q.x + q.w - 18, yy + rh / 2, { size: fit(v, t, 14, q.w * 0.5, 650), weight: 650, align: 'right' });
  });
  // Schieber für die Zahl der Hennen
  const X0 = q.x + 24;
  const X1 = q.x + q.w - 24;
  const sy = y + 4 * rh + 20;
  const kx = X0 + ((X1 - X0) * (n - 100)) / 2900;
  roundRect(g, X0, sy - 3, X1 - X0, 6, 3);
  g.fillStyle = withAlpha(v.th.text, 0.18);
  g.fill();
  roundRect(g, X0, sy - 3, kx - X0, 6, 3);
  g.fillStyle = acc;
  g.fill();
  g.beginPath();
  g.arc(kx, sy, 11, 0, TAU);
  g.fillStyle = acc;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 3;
  g.stroke();
  v.grab('n', { x: X0 - 14, y: sy - 17, w: X1 - X0 + 28, h: 34 }, (x) => set(Math.round(1 + Math.max(0, Math.min(1, (x - X0) / (X1 - X0))) * 29) * 100));
  if (eh) {
    const ey = sy + 22 + (q.y + q.h - sy - 30) / 2;
    const hh = Math.min(eh, q.y + q.h - sy - 34);
    egg(g, q.x + 24 + hh * 0.38, ey, hh, '#cf9460');
    label(v, `${v.hide ? '?' : rule.code}-DE`, q.x + 24 + hh * 0.38, ey + hh * 0.08, { size: 15, weight: 750, align: 'center', color: mixColor('#a02020', '#000000', 0.15) });
    paragraph(v, T(v, 'Die erste Ziffer auf dem Ei steht für die Haltung: 0 Bio, 1 Freiland, 2 Boden.', 'The first digit on the egg stands for the housing: 0 organic, 1 free range, 2 barn.'), q.x + 44 + hh * 0.76, ey - 30, q.w - 60 - hh * 0.76, { size: 14, maxH: 80 });
  } else label(v, T(v, 'Ziffer auf dem Ei', 'digit on the egg') + `: ${v.hide ? '?' : rule.code}`, q.x + 18, sy + 24, { size: 13.5, color: v.th.muted });
}
