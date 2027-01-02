/** Ansichten: Körperbau, Ordnungen, Verwandlung, Mundwerkzeuge, Rüssellänge. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, fit, frame, handle, label, loc, paragraph, photo, split, veil, type BiText, type PanelView } from '../../../sim-core/bio';
import { beeTop, dot, line, mouth, pointer, thorax } from './draw';
import { ANIMALS, answer, BEATS, bodyLength, DAYS, DEPTH_MAX, EATERS, FLYERS, moults, MOULTS, ORDER_OF, ORDERS, PARTS, reaches, SITS, stage, STAGES, stroke, TONGUES, type Animal, type Eater, type Flyer, type Order, type Part, type Species, type StageKey } from './model';
import { ANIMAL_NAMES, CLUES, MOUTH, ORDER_NAMES, PART_NAMES, PART_TEXT, SPECIES_NAMES, STAGE_TEXT, stageName } from './names';

/** Knöpfe in Reihen; gibt die Höhe zurück (`draw: false` misst nur) */
export function chipRow(v: PanelView, x: number, y: number, w: number, items: readonly { id: string; name: BiText; on: boolean; color: string }[], cols: number, draw = true): number {
  const rows = Math.ceil(items.length / cols);
  if (draw)
    items.forEach((it, i) => {
      const row = Math.floor(i / cols);
      const n = row === rows - 1 ? items.length - row * cols : cols;
      const bw = (w - (n - 1) * 7) / n;
      const q: Rect = { x: x + (i % cols) * (bw + 7), y: y + row * 40, w: bw, h: 33 };
      const name = loc(v, it.name);
      chip(v, q, name, it.on, it.color, 14);
      v.hit(it.id, q, name);
    });
  return rows * 40 - 7;
}

/* ---------- Körperbau ---------- */
/** Zeigepunkte im Foto der Honigbiene (Anteile) und Platz des Schilds */
const SPOT: Record<Part, readonly [number, number, number, number]> = {
  kopf: [0.72, 0.36, 0.78, 0.04],
  brust: [0.56, 0.33, 0.52, -0.02],
  hinterleib: [0.2, 0.58, 0.08, 0.99],
  beine: [0.745, 0.76, 0.62, 1.04],
  fluegel: [0.24, 0.13, 0.1, 0.04],
  fuehler: [0.86, 0.52, 0.94, 0.86],
};

export function drawBody(v: PanelView, r: Rect, part: Part, pull: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.52);
  card(v, a, v.th.series[3]!);
  const y0 = cardTitle(v, a, T(v, 'Honigbiene: Tippe ein Körperteil an', 'Honeybee: tap a part of the body'), v.th.series[3]!, T(v, 'Körperteile', 'Parts of the body'));
  const th = f.narrow ? 62 : 84;
  const m: Rect = { x: a.x + 12, y: y0 + 18, w: a.w - 24, h: a.h - (y0 - a.y) - th - 46 };
  const k = Math.min(m.w / 768, m.h / 512);
  const p: Rect = { x: m.x + (m.w - 768 * k) / 2, y: m.y + (m.h - 512 * k) / 2, w: 768 * k, h: 512 * k };
  photo(v, 'honigbiene', p);
  const area: Rect = { x: a.x + 6, y: y0, w: a.w - 12, h: m.h + 40 };
  PARTS.forEach((q, i) => {
    const [x, y, lx, ly] = SPOT[q];
    const name = v.hide ? String(i + 1) : loc(v, PART_NAMES[q]);
    const box = pointer(v, area, name, p.x + p.w * lx, Math.max(y0 + 13, Math.min(y0 + m.h + 24, p.y + p.h * ly)), p.x + p.w * x, p.y + p.h * y, q === part);
    v.hit(`teil-${q}`, { x: box.x - 4, y: box.y - 6, w: box.w + 8, h: box.h + 12 }, loc(v, PART_NAMES[q]));
  });
  paragraph(v, v.hide ? T(v, 'Benenne die Teile 1 bis 6. Woran erkennst du, dass es ein Insekt ist?', 'Name parts 1 to 6. How can you tell that it is an insect?') : loc(v, PART_TEXT[part]), a.x + 14, a.y + a.h - th, a.w - 28, { size: f.narrow ? 14 : 15, maxH: th - 8 });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Bauplan von oben', 'Body plan from above'));
  const c: Rect = { x: b.x + 10, y: y1, w: b.w - 20, h: b.y + b.h - y1 - 62 };
  const s = Math.min(c.w * 0.82, c.h / 1.02);
  const mid = beeTop(g, c.x + c.w / 2 - s * 0.04, c.y + c.h / 2, s, pull, { on: part });
  const ly = b.y + b.h - 44;
  const keys = ['hinterleib', 'brust', 'kopf'] as const;
  keys.forEach((q, i) => {
    const on = SITS[part] === q;
    const x = b.x + 10 + ((b.w - 20) * (i + 0.5)) / 3;
    line(g, [[x, ly - 14], [mid[q][0], mid[q][1] + s * (q === 'kopf' ? 0.1 : q === 'brust' ? 0.13 : 0.14)]], withAlpha(v.th.text, on ? 0.8 : 0.3), on ? 2 : 1.2);
    label(v, v.hide ? '?' : loc(v, PART_NAMES[q]), x, ly, { size: 14.5, weight: on ? 750 : 600, align: 'center', color: on ? v.th.series[1]! : v.th.text });
    const n = q === 'kopf' ? T(v, '2 Fühler, Augen', '2 antennae, eyes') : q === 'brust' ? T(v, '6 Beine, 4 Flügel', '6 legs, 4 wings') : T(v, 'keine Beine', 'no legs');
    const z = v.hide ? '' : n;
    label(v, z, x, ly + 20, { size: fit(v, z, 13, b.w / 3 - 16), align: 'center', color: v.th.muted });
  });
}

/* ---------- Ordnungen ---------- */
const orderColor = (v: PanelView, o: Order): string => (o === 'n' ? v.th.muted : v.th.series[ORDERS.indexOf(o) % v.th.series.length]!);

export function drawOrders(v: PanelView, r: Rect, i: number, zu: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.56);
  const q = ANIMALS[i]!;
  const got = answer(zu, i);
  const chips = ORDERS.map((o) => ({ id: `zu-${o}`, name: ORDER_NAMES[o], on: got === o, color: orderColor(v, o) }));
  card(v, a, v.th.series[3]!);
  const y0 = cardTitle(v, a, loc(v, ANIMAL_NAMES[q]), v.th.series[3]!);
  const cols = f.narrow ? 3 : 3;
  const ch = chipRow(v, 0, 0, 0, chips, cols, false);
  const cy = a.y + a.h - 12 - ch;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, cols);
  const ok = got === ORDER_OF[q];
  const th = f.narrow ? 68 : 82;
  const ty = cy - th;
  photo(v, q, { x: a.x + 20, y: y0, w: a.w - 40, h: ty - y0 - 8 });
  const h = paragraph(v, loc(v, CLUES[q]), a.x + 14, ty, a.w - 28, { size: 14.5, weight: 600, maxH: 44 });
  const say = !got ? '' : v.hide ? T(v, 'Welches Merkmal ist entscheidend?', 'Which feature is decisive?') : ok ? T(v, 'Stimmt.', 'Correct.') : ORDER_OF[q] === 'n' ? T(v, 'Noch nicht. Zähle die Beine.', 'Not yet. Count the legs.') : T(v, 'Noch nicht. Achte auf die Flügel.', 'Not yet. Look at the wings.');
  if (say) label(v, say, a.x + 14, ty + h + 12, { size: 14, weight: 650, color: v.hide ? v.th.muted : ok ? v.th.series[2]! : v.th.series[1]! });

  card(v, b);
  const n = ANIMALS.filter((x, j) => answer(zu, j) === ORDER_OF[x]).length;
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Alle zwölf Tiere', 'All twelve animals') : T(v, `${n} von 12 richtig`, `${n} of 12 correct`), v.th.series[4]!);
  const nc = f.narrow ? 4 : 3;
  const rows = 12 / nc;
  const gap = f.narrow ? 5 : 7;
  const pad = f.narrow ? 7 : 10;
  const w = (b.w - 2 * pad - (nc - 1) * gap) / nc;
  const rh = (b.y + b.h - 10 - y1 - (rows - 1) * 7) / rows;
  ANIMALS.forEach((x, j) => {
    const z: Rect = { x: b.x + pad + (j % nc) * (w + gap), y: y1 + Math.floor(j / nc) * (rh + 7), w, h: rh };
    const o = answer(zu, j);
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = o ? withAlpha(orderColor(v, o), v.th.dark ? 0.28 : 0.15) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = j === i ? v.th.series[0]! : o ? withAlpha(orderColor(v, o), 0.7) : withAlpha(v.th.text, 0.15);
    g.lineWidth = j === i ? 2.5 : 1.2;
    g.stroke();
    photo(v, x, { x: z.x + 6, y: z.y + 4, w: z.w - 12, h: z.h - 26 });
    const t = !o ? '?' : o === 's' && f.narrow ? T(v, 'Falter', 'Butterflies') : loc(v, ORDER_NAMES[o]);
    if (o && !v.hide) label(v, o === ORDER_OF[x] ? '✓' : '✗', z.x + z.w - 7, z.y + 12, { size: 15, weight: 700, align: 'right', color: o === ORDER_OF[x] ? v.th.series[2]! : v.th.series[1]! });
    label(v, t, z.x + z.w / 2, z.y + z.h - 11, { size: fit(v, t, 13, z.w - 4, 550), weight: 550, align: 'center' });
    v.hit(`tier-${j + 1}`, z, loc(v, ANIMAL_NAMES[x]));
  });
}

/* ---------- Verwandlung ---------- */
const PIC: Record<Species, Record<StageKey, string>> = {
  falter: { ei: 'tagpfauenauge-eier', larve: 'tagpfauenauge-raupe', puppe: 'tagpfauenauge-puppe', adult: 'tagpfauenauge' },
  schrecke: { ei: 'heuschrecke-larve', larve: 'heuschrecke-larve', puppe: 'heuschrecke-larve', adult: 'heuschrecke' },
};
export function drawGrowth(v: PanelView, r: Rect, s: Species, day: number, set: (d: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.47, 0.5);
  const st = stage(s, day);
  const acc = v.th.series[1]!;
  const name = s === 'falter' && st === 'larve' ? T(v, 'Larve (Raupe)', 'Larva (caterpillar)') : loc(v, stageName(s, st));
  card(v, a, acc);
  const y0 = cardTitle(v, a, `${T(v, 'Tag', 'Day')} ${v.fmt.num(day, 0)}: ${v.hide ? '?' : name}`, acc);
  const chips = (['falter', 'schrecke'] as const).map((k) => ({ id: `art-${k}`, name: SPECIES_NAMES[k], on: s === k, color: acc }));
  const cy = a.y + a.h - 45;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, 2);
  const th = f.narrow ? 62 : 86;
  const ty = cy - th - 4;
  // Foto wächst mit: Maßstab der Larven steigt mit der Länge
  const box: Rect = { x: a.x + 14, y: y0, w: a.w - 28, h: ty - y0 - 10 };
  const q = st === 'larve' ? 0.45 + 0.55 * Math.min(1, bodyLength(s, day) / (s === 'falter' ? 38 : 13)) : 1;
  const z = { w: box.w * q, h: box.h * q };
  photo(v, PIC[s][st], { x: box.x + (box.w - z.w) / 2, y: box.y + (box.h - z.h) / 2, w: z.w, h: z.h });
  const text = v.hide ? T(v, 'Beschreibe das Tier. Frisst es? Kann es fliegen? Was hat sich verändert?', 'Describe the animal. Does it eat? Can it fly? What has changed?') : loc(v, STAGE_TEXT[s][st] ?? STAGE_TEXT[s].larve!);
  paragraph(v, text, a.x + 14, ty, a.w - 28, { size: f.narrow ? 14 : 15, maxH: th });

  const len = bodyLength(s, day);
  const top = s === 'falter' ? 50 : 22;
  const m0 = moults(s, day);
  const mt = T(v, m0 === 1 ? '1 Häutung' : `${m0} Häutungen`, m0 === 1 ? '1 moult' : `${m0} moults`);
  const ax = chart(v, b, {
    title: v.hide ? T(v, 'Körperlänge', 'Body length') : T(v, `Länge ${v.fmt.num(len, 0)} mm, ${mt}`, `Length ${v.fmt.num(len, 0)} mm, ${mt}`),
    short: mt,
    accent: v.th.series[0]!,
    x1: DAYS,
    y1: top,
    xTicks: [0, 10, 20, 30, 40, 50, 60],
    yTicks: s === 'falter' ? [0, 10, 20, 30, 40, 50] : [0, 5, 10, 15, 20],
    xLabel: s === 'falter' ? T(v, 'Tage seit der Eiablage (Modell)', 'days since egg laying (model)') : T(v, 'Tage seit dem Schlüpfen (Modell)', 'days since hatching (model)'),
    yLabel: T(v, 'Körperlänge in mm', 'body length in mm'),
  });
  // Abschnitte als farbige Bänder über dem Diagramm
  if (!v.hide) STAGES[s].forEach((x, i) => {
    const x0 = ax.X(x.from);
    const x1 = ax.X(STAGES[s][i + 1]?.from ?? DAYS);
    const c = v.th.series[{ ei: 3, larve: 2, puppe: 4, adult: 1 }[x.key]]!;
    g.fillStyle = withAlpha(c, v.th.dark ? 0.16 : 0.1);
    g.fillRect(x0, ax.top - 6, x1 - x0, ax.bottom - ax.top + 6);
    const n = x.key === 'adult' ? T(v, 'erwachsen', 'adult') : loc(v, stageName(s, x.key));
    label(v, n, (x0 + x1) / 2, ax.top + 7, { size: fit(v, n, 13.5, x1 - x0 - 4, 650), weight: 650, align: 'center' });
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere den Verlauf', 'Sketch the curve'));
  else {
    curve(v, ax, DAYS, (x) => bodyLength(s, x), v.th.series[0]!, { width: 3 });
    for (const m of MOULTS[s]) {
      line(g, [[ax.X(m), ax.bottom], [ax.X(m), ax.bottom - 9]], v.th.series[1]!, 3);
    }
    label(v, T(v, 'rote Striche: Häutung', 'red marks: moult'), ax.right - 4, ax.bottom - 20, { size: 13, align: 'right', color: v.th.muted });
  }
  handle(v, ax, day, v.hide ? null : len, acc);
  v.grab('tag', { x: ax.left - 10, y: ax.top - 10, w: ax.right - ax.left + 20, h: ax.bottom - ax.top + 24 }, (x) => set(Math.round(Math.max(0, Math.min(DAYS, ax.invX(x))))));
}

/* ---------- Mundwerkzeuge ---------- */
export function drawMouth(v: PanelView, r: Rect, k: Eater): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.42, 0.44);
  const m = MOUTH[k];
  const acc = v.th.series[2]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, `${loc(v, ANIMAL_NAMES[k])}: ${v.hide ? '?' : loc(v, m.name)}`, acc, loc(v, ANIMAL_NAMES[k]));
  const chips = EATERS.map((x) => ({ id: `mund-${x}`, name: ANIMAL_NAMES[x], on: x === k, color: acc }));
  const cols = f.narrow ? 3 : 2;
  const ch = chipRow(v, 0, 0, 0, chips, cols, false);
  const cy = a.y + a.h - 12 - ch;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, cols);
  const text = v.hide ? T(v, 'Beobachte die Mundwerkzeuge. Welche Nahrung passt dazu? Mit welchem Werkzeug lassen sie sich vergleichen?', 'Watch the mouthparts. Which food do they suit? Which tool can they be compared with?') : loc(v, m.text);
  if (f.narrow) {
    const h = cy - y0 - 10;
    const w = Math.min(a.w * 0.38, h * 1.2);
    photo(v, k, { x: a.x + 10, y: y0, w, h });
    paragraph(v, text, a.x + w + 20, y0 + 4, a.w - w - 32, { size: 14, maxH: h });
  } else {
    const ty = cy - 96;
    photo(v, k, { x: a.x + 20, y: y0, w: a.w - 40, h: ty - y0 - 10 });
    paragraph(v, text, a.x + 14, ty, a.w - 28, { size: 15, maxH: 90 });
  }
  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Stark vergrößert, Schema', 'Strongly magnified, diagram'));
  const box: Rect = { x: b.x + 12, y: y1 + 2, w: b.w - 24, h: b.y + b.h - y1 - 14 };
  const [p, q] = mouth(v, box, k);
  const left = box.x + box.w * 0.18;
  const right = box.x + box.w * 0.82;
  const low = box.y + box.h;
  pointer(v, box, v.hide ? '1' : loc(v, m.a), k === 'heuschrecke' ? right : left, k === 'stubenfliege' ? low - 18 : box.y + box.h * (k === 'stechmuecke' ? 0.38 : k === 'heuschrecke' ? 0.36 : 0.6), p[0], p[1]);
  pointer(v, box, v.hide ? '2' : loc(v, m.b), k === 'heuschrecke' ? left : right, k === 'stechmuecke' ? box.y + box.h * 0.6 : k === 'stubenfliege' ? box.y + box.h * 0.62 : low - 18, q[0], q[1]);
}

/* ---------- Fliegen ---------- */
export function drawFlight(v: PanelView, r: Rect, k: Flyer): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.42, 0.5);
  const acc = v.th.series[0]!;
  const s = stroke(v.still ? 0.3 : (v.time * 0.55) % 1);
  card(v, a, acc);
  const n = v.fmt.num(BEATS[k], 0);
  const y0 = cardTitle(v, a, v.hide ? loc(v, ANIMAL_NAMES[k]) : T(v, `${loc(v, ANIMAL_NAMES[k])}: ${n} Schläge in 1 s`, `${loc(v, ANIMAL_NAMES[k])}: ${n} beats per second`), acc, loc(v, ANIMAL_NAMES[k]));
  const chips = FLYERS.map((x) => ({ id: `flug-${x}`, name: ANIMAL_NAMES[x], on: x === k, color: acc }));
  const ch = chipRow(v, 0, 0, 0, chips, 2, false);
  const cy = a.y + a.h - 12 - ch;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, 2);
  // Balken: alle vier Arten im Vergleich
  const bh = FLYERS.length * 21;
  const by = cy - bh - 8;
  const lx = a.x + Math.min(128, a.w * 0.36);
  FLYERS.forEach((x, i) => {
    const y = by + i * 21 + 8;
    const name = loc(v, ANIMAL_NAMES[x]);
    label(v, name, a.x + 14, y, { size: fit(v, name, 13.5, lx - a.x - 20, x === k ? 700 : 500), weight: x === k ? 700 : 500 });
    const w = a.x + a.w - 52 - lx;
    roundRect(v.g, lx, y - 6, w, 12, 6);
    v.g.fillStyle = withAlpha(v.th.text, 0.07);
    v.g.fill();
    if (!v.hide) {
      roundRect(v.g, lx, y - 6, Math.max(5, (w * BEATS[x]) / 400), 12, 6);
      v.g.fillStyle = withAlpha(acc, x === k ? 1 : 0.4);
      v.g.fill();
    }
    label(v, v.hide ? '?' : v.fmt.num(BEATS[x], 0), a.x + a.w - 14, y, { size: 13.5, weight: x === k ? 700 : 500, align: 'right' });
  });
  label(v, T(v, 'Flügelschläge in einer Sekunde', 'wing beats in one second'), a.x + 14, by - 12, { size: 13, color: v.th.muted });
  photo(v, k, { x: a.x + 20, y: y0, w: a.w - 40, h: by - 26 - y0 });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Brust im Querschnitt, in Zeitlupe', 'Thorax in cross-section, slow motion'), undefined, T(v, 'Brust im Querschnitt', 'Thorax in cross-section'));
  const th = f.narrow ? 92 : 80;
  const m: Rect = { x: b.x + 12, y: y1 + 2, w: b.w - 24, h: b.y + b.h - y1 - th - 14 };
  const [p, q] = thorax(v, m, s);
  pointer(v, m, v.hide ? '1' : T(v, 'senkrechte Muskeln', 'vertical muscles'), m.x + m.w * 0.22, m.y + m.h - 16, p[0], p[1], s.upright > 0);
  pointer(v, m, v.hide ? '2' : T(v, 'Längsmuskeln', 'longitudinal muscles'), m.x + m.w * 0.78, m.y + m.h - 16, q[0], q[1], s.lengthwise > 0);
  paragraph(v, v.hide ? T(v, 'Welche Muskeln spannen sich an, wenn sich die Flügel heben?', 'Which muscles contract when the wings go up?') : T(v, 'Die Muskeln ziehen nicht am Flügel, sondern verformen die feste Hülle der Brust. Senkrechte Muskeln ziehen die Decke nach unten, die Flügel gehen hoch. Längsmuskeln wölben sie wieder auf, die Flügel schlagen nach unten.', 'The muscles do not pull on the wing but deform the firm shell of the thorax. Vertical muscles pull the roof down and the wings go up. Longitudinal muscles arch it again and the wings beat down.'), b.x + 14, b.y + b.h - th - 4, b.w - 28, { size: f.narrow ? 13.5 : 15, maxH: th });
}

/* ---------- Rüssellänge ---------- */
export function drawTongues(v: PanelView, r: Rect, depth: number, set: (d: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const a: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  const D = v.fmt.num(depth, 0);
  card(v, a, v.th.series[4]!);
  const y0 = cardTitle(v, a, T(v, `Nektar in ${D} mm Tiefe: Wer kommt heran?`, `Nectar ${D} mm deep: who can reach it?`), v.th.series[4]!, T(v, `Nektar in ${D} mm Tiefe`, `Nectar ${D} mm deep`));
  const n = TONGUES.length;
  const lx = a.x + 34;
  const w = (a.x + a.w - 8 - lx) / n;
  const ph = Math.min(w * 0.72, a.h * 0.2);
  const top = y0 + ph + (f.narrow ? 54 : 46);
  const bottom = a.y + a.h - (f.narrow ? 84 : 62);
  const Y = (mm: number) => top + (mm / DEPTH_MAX) * (bottom - top - 16);
  for (const mm of [0, 5, 10, 15, 20]) {
    line(g, [[lx - 6, Y(mm)], [a.x + a.w - 10, Y(mm)]], withAlpha(v.th.text, mm ? 0.1 : 0.35), 1);
    label(v, String(mm), lx - 10, Y(mm), { size: 13, align: 'right', color: v.th.muted });
  }
  label(v, 'mm', lx - 10, top - 18, { size: 13, align: 'right', color: v.th.muted });
  TONGUES.forEach((q, i) => {
    const cx = lx + (i + 0.5) * w;
    const yn = Y(depth);
    const half = Math.min(w * 0.17, 24);
    const ok = reaches(q.mm, depth);
    photo(v, q.k, { x: cx - w * 0.46, y: y0, w: w * 0.92, h: ph });
    const name = f.narrow && q.k === 'tagpfauenauge' ? T(v, 'Tagpfauenauge', 'Peacock') : loc(v, ANIMAL_NAMES[q.k]);
    label(v, name, cx, y0 + ph + 12 + (f.narrow && i % 2 ? 16 : 0), { size: fit(v, name, 14, w - 4, 650), weight: 650, align: 'center' });
    // Blüte im Schnitt
    g.beginPath();
    g.moveTo(cx - w * 0.42, top - 12);
    g.quadraticCurveTo(cx - half * 1.1, top - 2, cx - half, top + 14);
    g.lineTo(cx - half * 0.72, yn + 10);
    g.quadraticCurveTo(cx, yn + 26, cx + half * 0.72, yn + 10);
    g.lineTo(cx + half, top + 14);
    g.quadraticCurveTo(cx + half * 1.1, top - 2, cx + w * 0.42, top - 12);
    const c = g.createLinearGradient(0, top, 0, yn + 20);
    c.addColorStop(0, v.th.dark ? '#a24f8f' : '#e58fc4');
    c.addColorStop(1, v.th.dark ? '#6c3a75' : '#f6d6ea');
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = '#9a3c7f';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#f5c022';
    g.beginPath();
    g.ellipse(cx, yn + 6, half * 0.62, 8, 0, 0, Math.PI * 2);
    g.fill();
    if (!v.hide) {
      const yt = Math.min(Y(q.mm), yn + 4);
      line(g, [[cx, top - 12], [cx, yt]], '#2a1d10', 6);
      line(g, [[cx, top - 12], [cx, yt]], '#b9803a', 3);
      dot(g, cx, yt, 4.5, '#2a1d10');
    }
    const t = v.hide ? '?' : ok ? (f.narrow ? T(v, '✓ reicht', '✓ enough') : T(v, '✓ kommt heran', '✓ reaches it')) : T(v, '✗ zu kurz', '✗ too short');
    const yb = a.y + a.h - (f.narrow ? 62 : 38);
    label(v, t, cx, yb, { size: fit(v, t, 14.5, w - 2, 700), weight: 700, align: 'center', color: v.hide ? v.th.muted : ok ? v.th.series[2]! : v.th.series[1]! });
    if (!v.hide) label(v, `${v.fmt.num(q.mm, 1)} mm`, cx, yb + 19, { size: 13, align: 'center', color: v.th.muted });
  });
  const note = T(v, 'Rüssellängen sind Richtwerte.', 'Tongue lengths are approximate.');
  if (f.narrow) label(v, note, a.x + 14, a.y + a.h - 18, { size: 13, color: v.th.muted });
  v.grab('tiefe', { x: a.x, y: top - 14, w: a.w, h: bottom - top + 20 }, (_x, y) => set(Math.round(Math.max(1, Math.min(DEPTH_MAX, ((y - top) / (bottom - top - 16)) * DEPTH_MAX)))));
}

export const figurePhoto = (v: PanelView, r: Rect, pics: readonly (Animal | string)[]): void => {
  const n = pics.length;
  const cols = n === 1 ? 1 : r.w > r.h * 1.6 ? n : 2;
  const rows = Math.ceil(n / cols);
  const w = (r.w - 16) / cols;
  const h = (r.h - 16) / rows;
  pics.forEach((p, i) => photo(v, p, { x: r.x + 8 + (i % cols) * w + 5, y: r.y + 8 + Math.floor(i / cols) * h + 4, w: w - 10, h: h - 8 }));
};
