/** Ansichten: Klassen zuordnen, Haut, Atmung, Temperatur, Nachwuchs, Frosch. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, fit, frame, handle, label, loc, meter, paragraph, photo, split, veil, type BiText, type PanelView } from '../../../sim-core/bio';
import { clip, clutch, drawTadpole, organ, pointer, pond, skin } from './draw';
import { ANIMALS, answer, bodyTemp, BROOD, CLASS_OF, CLASSES, DRYING, energy, has, PARTS, SPAN, stage, tadpole, T_MAX, warm, WEEKS, type Cls } from './model';
import { ANIMAL_NAMES, BREATH, CLASS_NAMES, CLUES, PART_NAMES, SKIN, STAGES, YOUNG } from './names';

const color = (v: PanelView, c: Cls): string => v.th.series[CLASSES.indexOf(c)]!;

/** fünf Klassenknöpfe in einer oder zwei Reihen; gibt die Höhe zurück */
function classChips(v: PanelView, x: number, y: number, w: number, on: Cls | null, id: string, draw = true): number {
  const cols = w < 430 ? 3 : 5;
  const bw = (w - (cols - 1) * 8) / cols;
  if (draw)
    CLASSES.forEach((c, i) => {
      const last = cols === 3 && i > 2;
      const ww = last ? (w - 8) / 2 : bw;
      const q: Rect = { x: x + (last ? i - 3 : i % cols) * (ww + 8), y: y + (last ? 42 : 0), w: ww, h: 34 };
      const name = loc(v, CLASS_NAMES[c]);
      chip(v, q, name, on === c, color(v, c), fit(v, name, 14, ww - 12, 650));
      v.hit(`${id}-${c}`, q, name);
    });
  return cols === 3 ? 76 : 34;
}

export function drawClasses(v: PanelView, r: Rect, i: number, zu: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.56);
  const q = ANIMALS[i]!;
  const got = answer(zu, i);
  card(v, a, v.th.series[0]!);
  const y0 = cardTitle(v, a, loc(v, ANIMAL_NAMES[q]), v.th.series[0]!);
  const ch = classChips(v, 0, 0, a.w - 24, null, '', false);
  const cy = a.y + a.h - 12 - ch;
  classChips(v, a.x + 12, cy, a.w - 24, got, 'zu');
  const ok = got === CLASS_OF[q];
  const th = f.narrow ? 100 : 104;
  const ty = cy - th;
  photo(v, q, { x: a.x + 20, y: y0 + 4, w: a.w - 40, h: ty - y0 - 14 });
  const h = paragraph(v, loc(v, CLUES[q]), a.x + 14, ty, a.w - 28, { size: 14.5, weight: 600, maxH: 44 });
  const say = !got ? '' : v.hide ? T(v, 'Welches Merkmal ist entscheidend? Begründe.', 'Which feature is decisive? Give reasons.') : ok ? T(v, 'Stimmt.', 'Correct.') : T(v, 'Noch nicht. Achte auf Haut, Atmung und Junge.', 'Not yet. Look at skin, breathing and young.');
  if (say) paragraph(v, say, a.x + 14, ty + h + 5, a.w - 28, { size: 14, weight: 600, color: v.hide ? v.th.muted : ok ? v.th.series[2]! : v.th.series[1]!, maxH: 40 });

  card(v, b);
  const n = ANIMALS.filter((x, j) => answer(zu, j) === CLASS_OF[x]).length;
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Alle zwölf Tiere', 'All twelve animals') : T(v, `${n} von 12 richtig`, `${n} of 12 correct`), v.th.series[4]!);
  const cols = f.narrow ? 4 : 3;
  const rows = 12 / cols;
  const w = (b.w - 20 - (cols - 1) * 7) / cols;
  const rh = (b.y + b.h - 10 - y1 - (rows - 1) * 7) / rows;
  ANIMALS.forEach((x, j) => {
    const z: Rect = { x: b.x + 10 + (j % cols) * (w + 7), y: y1 + Math.floor(j / cols) * (rh + 7), w, h: rh };
    const o = answer(zu, j);
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = o ? withAlpha(color(v, o), v.th.dark ? 0.28 : 0.15) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = j === i ? v.th.series[0]! : o ? withAlpha(color(v, o), 0.7) : withAlpha(v.th.text, 0.15);
    g.lineWidth = j === i ? 2.5 : 1.2;
    g.stroke();
    photo(v, x, { x: z.x + 6, y: z.y + 4, w: z.w - 12, h: z.h - 26 });
    const s = o ? loc(v, CLASS_NAMES[o]) : '?';
    if (o && !v.hide) label(v, o === CLASS_OF[x] ? '✓' : '✗', z.x + z.w - 7, z.y + 12, { size: 15, weight: 700, align: 'right', color: o === CLASS_OF[x] ? v.th.series[2]! : v.th.series[1]! });
    label(v, s, z.x + z.w / 2, z.y + z.h - 11, { size: fit(v, s, 13, z.w - 8, 600), weight: 600, align: 'center' });
    v.hit(`tier-${j + 1}`, z, loc(v, ANIMAL_NAMES[x]));
  });
}

/** linke Karte mit Foto, Text und Klassenknöpfen */
function classCard(v: PanelView, a: Rect, narrow: boolean, c: Cls, name: BiText, text: string, lines: number): void {
  const acc = color(v, c);
  card(v, a, acc);
  const y0 = cardTitle(v, a, `${loc(v, CLASS_NAMES[c])}: ${v.hide ? '?' : loc(v, name)}`, acc, loc(v, CLASS_NAMES[c]));
  const ch = classChips(v, 0, 0, a.w - 24, null, '', false);
  classChips(v, a.x + 12, a.y + a.h - 12 - ch, a.w - 24, c, 'klasse');
  const th = lines * 21 + 8;
  if (narrow) {
    // Handy: Foto links, Text rechts daneben
    const h = a.y + a.h - 12 - ch - y0 - 10;
    const w = Math.min(a.w * 0.34, h);
    photo(v, BROOD[c].animal, { x: a.x + 12, y: y0, w, h: Math.min(h, w * 1.1) });
    paragraph(v, text, a.x + w + 22, y0 + 2, a.w - w - 34, { size: 13.5, maxH: h });
    return;
  }
  const ty = a.y + a.h - 12 - ch - th;
  photo(v, BROOD[c].animal, { x: a.x + 24, y: y0 + 2, w: a.w - 48, h: ty - y0 - 12 });
  paragraph(v, text, a.x + 14, ty, a.w - 28, { size: narrow ? 13.5 : 14.5, maxH: th - 4 });
}

export function drawSkin(v: PanelView, r: Rect, c: Cls): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.47, 0.5);
  const s = SKIN[c];
  classCard(v, a, f.narrow, c, s.name, v.hide ? T(v, 'Beschreibe die Haut unter der Lupe. Wovor schützt sie? Was ist ihr Nachteil?', 'Describe the skin under the magnifier. What does it protect against? What is its disadvantage?') : loc(v, s.text), f.narrow ? 4 : 5);
  card(v, b);
  const y0 = cardTitle(v, b, T(v, 'Haut unter der Lupe', 'Skin under the magnifier'));
  const mh = 46;
  const m: Rect = { x: b.x + 14, y: y0 + 2, w: b.w - 28, h: b.y + b.h - y0 - mh - 14 };
  const [p, q] = skin(v, m, c);
  const A = v.hide ? '1' : loc(v, s.a);
  const B = v.hide ? '2' : loc(v, s.b);
  pointer(v, m, A, m.x + m.w * 0.24, m.y + 20, p[0], p[1]);
  pointer(v, m, B, m.x + m.w * 0.72, m.y + (c === 's' ? m.h - 16 : 20), q[0], q[1]);
  meter(v, b.x + 14, b.y + b.h - mh, b.w - 28, T(v, 'Wasserverlust in trockener Luft (Modell)', 'Water loss in dry air (model)'), '', v.hide ? null : DRYING[c], v.th.series[0]!);
}

export function drawBreath(v: PanelView, r: Rect, c: Cls): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.47, 0.48);
  const s = BREATH[c];
  classCard(v, a, f.narrow, c, s.name, v.hide ? T(v, 'Verfolge die blauen Punkte (Sauerstoff). Wo gelangen sie ins Blut?', 'Follow the blue dots (oxygen). Where do they get into the blood?') : loc(v, s.text), f.narrow ? 4 : 5);
  card(v, b);
  const y0 = cardTitle(v, b, T(v, 'So kommt Sauerstoff hinein', 'How oxygen gets in'));
  const m: Rect = { x: b.x + 14, y: y0 + 2, w: b.w - 28, h: b.y + b.h - y0 - 38 };
  const [p, q] = organ(v, m, c);
  const A = v.hide ? '1' : loc(v, s.a);
  const B = v.hide ? '2' : loc(v, s.b);
  const left = c === 'f' || c === 'v' ? 0.74 : 0.17;
  pointer(v, m, A, m.x + m.w * left, m.y + (c === 'v' ? 18 : 18), p[0], p[1]);
  pointer(v, m, B, m.x + m.w * (c === 'f' ? 0.16 : c === 'v' ? 0.8 : 0.8), m.y + (c === 'f' || c === 'a' || c === 'v' ? m.h - 16 : 18), q[0], q[1]);
  const g = v.g;
  g.fillStyle = '#3f8fe0';
  g.beginPath();
  g.arc(b.x + 22, b.y + b.h - 18, 5, 0, Math.PI * 2);
  g.fill();
  label(v, T(v, 'Sauerstoff · Schema, nicht maßstäblich', 'oxygen · diagram, not to scale'), b.x + 34, b.y + b.h - 18, { size: 13, color: v.th.muted });
}

export function drawYoung(v: PanelView, r: Rect, c: Cls): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.62);
  const s = YOUNG[c];
  const acc = color(v, c);
  card(v, a, acc);
  const y0 = cardTitle(v, a, loc(v, v.hide ? CLASS_NAMES[c] : s.name), acc);
  const ch = classChips(v, 0, 0, a.w - 24, null, '', false);
  classChips(v, a.x + 12, a.y + a.h - 12 - ch, a.w - 24, c, 'klasse');
  const th = f.narrow ? 88 : 92;
  const ty = a.y + a.h - 12 - ch - th;
  clutch(v, { x: a.x + 12, y: y0 + 2, w: a.w - 24, h: ty - y0 - 12 }, c);
  paragraph(v, v.hide ? T(v, 'Wo liegen die Eier? Was schützt sie? Kümmern sich die Eltern?', 'Where are the eggs? What protects them? Do the parents take care?') : loc(v, s.text), a.x + 14, ty, a.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 6 });

  const { n } = BROOD[c];
  card(v, b);
  const t = v.hide ? T(v, 'Viele oder wenige Nachkommen?', 'Many or few offspring?') : loc(v, s.count);
  const y1 = cardTitle(v, b, t);
  const m: Rect = { x: b.x + 14, y: y1 + 4, w: b.w - 28, h: b.y + b.h - y1 - 44 };
  if (v.hide) veil(v, m, T(v, 'Schätze die Zahl', 'Estimate the number'));
  else {
    // ein Punkt je Ei, Raster füllt die Fläche
    const d = Math.min(m.w / 5, Math.sqrt((m.w * m.h) / n) * 0.985);
    const cols = Math.max(1, Math.floor(m.w / d));
    const rows = Math.ceil(n / cols);
    const q = Math.min(d, m.h / rows);
    g.fillStyle = acc;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const x = m.x + ((i % cols) + 0.5) * d;
      const y = m.y + (Math.floor(i / cols) + 0.5) * q;
      g.moveTo(x + q * 0.36, y);
      g.arc(x, y, q * 0.36, 0, Math.PI * 2);
    }
    g.fill();
  }
  label(v, c === 's' ? T(v, '1 Punkt = 1 Jungtier', '1 dot = 1 young') : T(v, '1 Punkt = 1 Ei', '1 dot = 1 egg'), b.x + 14, b.y + b.h - 18, { size: 13, color: v.th.muted });
}

export function drawTemp(v: PanelView, r: Rect, c: Cls, t: number, set: (t: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.47, 0.5);
  const acc = color(v, c);
  const n = (x: number) => v.fmt.num(x, 0);
  card(v, a, acc);
  const y0 = cardTitle(v, a, `${loc(v, CLASS_NAMES[c])}: ${v.hide ? '?' : warm(c) ? T(v, 'gleichwarm', 'warm-blooded') : T(v, 'wechselwarm', 'cold-blooded')}`, acc);
  const ch = classChips(v, 0, 0, a.w - 24, null, '', false);
  classChips(v, a.x + 12, a.y + a.h - 12 - ch, a.w - 24, c, 'klasse');
  const th = f.narrow ? 66 : 74;
  const my = a.y + a.h - 12 - ch - th - 8;
  const text = v.hide
    ? T(v, 'Wie ändert sich die Körpertemperatur, wenn es draußen kälter wird?', 'How does the body temperature change when it gets colder outside?')
    : warm(c)
      ? t < 12
        ? T(v, 'Der Körper bleibt warm. Das Heizen kostet viel Energie, das Tier muss viel fressen oder sparen.', 'The body stays warm. Heating costs much energy, the animal has to eat a lot or save energy.')
        : T(v, 'Der Körper bleibt warm, egal wie warm es draußen ist. Das kostet ständig Energie.', 'The body stays warm no matter how warm it is outside. This constantly costs energy.')
      : t < 8
        ? T(v, 'Der Körper ist kalt, das Tier bewegt sich kaum. Viele Arten liegen in Kältestarre.', 'The body is cold, the animal hardly moves. Many species are in cold torpor.')
        : T(v, 'Der Körper ist etwa so warm wie die Umgebung. Das Tier braucht wenig Nahrung.', 'The body is about as warm as the surroundings. The animal needs little food.');
  const nw = f.narrow ? a.w * 0.32 : 0;
  paragraph(v, text, a.x + 14 + (nw ? nw + 8 : 0), nw ? y0 + 2 : my + 8, a.w - 28 - (nw ? nw + 8 : 0), { size: f.narrow ? 13.5 : 14.5, maxH: nw ? 110 : th });
  meter(v, a.x + 14, nw ? a.y + a.h - 12 - ch - 38 : my - 34, a.w - 28, T(v, 'Energiebedarf (Modell)', 'Energy demand (model)'), '', v.hide ? null : energy(c, t), v.th.series[3]!);
  if (nw) photo(v, BROOD[c].animal, { x: a.x + 12, y: y0, w: nw, h: Math.min(nw, a.y + a.h - 12 - ch - 46 - y0) });
  const box: Rect = { x: a.x + 20, y: y0 + 2, w: a.w - 40, h: my - 42 - y0 };
  const s = Math.min(box.h, box.w * 0.66);
  const px = box.x + (box.w - s) * 0.3;
  if (!nw) photo(v, BROOD[c].animal, { x: px, y: box.y, w: s, h: box.h });
  if (!nw) thermometer(v, box.x + box.w - 34, box.y + 8, box.h - 12, v.hide ? null : bodyTemp(c, t), acc);

  const ax = chart(v, b, {
    title: v.hide ? T(v, `Außen ${n(t)} °C`, `Outside ${n(t)} °C`) : T(v, `Außen ${n(t)} °C, Körper ${n(bodyTemp(c, t))} °C`, `Outside ${n(t)} °C, body ${n(bodyTemp(c, t))} °C`),
    short: T(v, `Außen ${n(t)} °C`, `Outside ${n(t)} °C`),
    accent: v.th.series[0]!,
    x1: T_MAX,
    y1: 45,
    xTicks: [0, 10, 20, 30],
    yTicks: [0, 10, 20, 30, 40],
    xLabel: T(v, 'Außentemperatur in °C', 'outside temperature in °C'),
    yLabel: T(v, 'Körpertemperatur in °C', 'body temperature in °C'),
  });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere die Kurve', 'Sketch the curve'));
    handle(v, ax, t, null, acc);
  } else {
    for (const q of CLASSES) if (q !== c) curve(v, ax, T_MAX, (x) => bodyTemp(q, x), withAlpha(v.th.text, 0.28), { width: 2 });
    curve(v, ax, T_MAX, (x) => bodyTemp(c, x), acc, { width: 3.5 });
    label(v, T(v, 'Vögel', 'birds'), ax.left + 8, ax.Y(41) - 10, { size: 13 });
    label(v, T(v, 'Säugetiere', 'mammals'), ax.left + 8, ax.Y(38) + 12, { size: 13 });
    label(v, T(v, 'Fische, Amphibien, Reptilien', 'fish, amphibians, reptiles'), ax.right - 6, ax.Y(4), { size: 13, align: 'right' });
    handle(v, ax, t, bodyTemp(c, t), acc);
  }
  v.grab('t', { x: ax.left - 10, y: ax.top, w: ax.right - ax.left + 20, h: ax.bottom - ax.top }, (x) => set(Math.round(Math.max(0, Math.min(T_MAX, ax.invX(x))))));
}

function thermometer(v: PanelView, x: number, y: number, h: number, t: number | null, col: string): void {
  const g = v.g;
  const yb = y + h - 14;
  const Y = (q: number) => yb - 10 - (q / 45) * (h - 34);
  roundRect(g, x - 7, y, 14, h - 14, 7);
  g.fillStyle = v.th.dark ? '#dfe7ee' : '#ffffff';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  g.stroke();
  for (const q of [0, 20, 40]) label(v, String(q), x + 13, Y(q), { size: 12.5 });
  g.fillStyle = t === null ? withAlpha(v.th.muted, 0.6) : col;
  g.beginPath();
  g.arc(x, yb, 12, 0, Math.PI * 2);
  g.fill();
  if (t === null) label(v, '?', x, y + h / 2 - 10, { size: 15, weight: 700, align: 'center' });
  else g.fillRect(x - 3.5, Y(t), 7, yb - Y(t));
}

export function drawFrog(v: PanelView, r: Rect, w: number, set: (w: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.52);
  const acc = v.th.series[1]!;
  const s = stage(w);
  const q = tadpole(w);
  card(v, a, acc);
  const W = v.fmt.num(w, 1);
  const y0 = cardTitle(v, a, v.hide ? T(v, `Woche ${W}`, `Week ${W}`) : T(v, `Woche ${W}: ${loc(v, STAGES[s].name)}`, `Week ${W}: ${loc(v, STAGES[s].name)}`), acc, v.hide ? undefined : loc(v, STAGES[s].name));
  const th = f.narrow ? 64 : 76;
  const m: Rect = { x: a.x + 12, y: y0 + 2, w: a.w - 24, h: a.y + a.h - y0 - th - 16 };
  clip(g, m, 12, () => {
    const out = s === 'frosch';
    const y = pond(v, m, out ? 0.66 : 0.12);
    const k = Math.min(m.w * 0.62, m.h * 1.05);
    if (s === 'laich') {
      // Eier mit wachsendem Keim
      const d = Math.min(m.h * 0.17, m.w * 0.1);
      for (let i = 0; i < 17; i++) {
        const row = i < 5 ? 0 : i < 11 ? 1 : i < 15 ? 2 : 3;
        const n = [5, 6, 4, 2][row]!;
        const j = i - [0, 5, 11, 15][row]!;
        const x = m.x + m.w / 2 + (j - (n - 1) / 2) * d * 1.55;
        const yy = y + d * 1.05 + row * d * 1.32;
        g.fillStyle = 'rgba(236,249,252,0.42)';
        g.strokeStyle = 'rgba(255,255,255,0.75)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(x, yy, d * 0.86, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = '#1f1a13';
        g.beginPath();
        g.ellipse(x, yy, d * (0.27 + 0.16 * (w / 2)), d * (0.27 - 0.05 * w), i * 0.9, 0, Math.PI * 2);
        g.fill();
      }
    } else if (out) {
      g.fillStyle = '#7f7a70';
      g.beginPath();
      g.ellipse(m.x + m.w / 2, m.y + m.h * 0.82, m.w * 0.34, m.h * 0.16, 0, 0, Math.PI * 2);
      g.fill();
      const z = Math.min(m.h * 0.62, m.w * 0.46);
      photo(v, 'grasfrosch', { x: m.x + (m.w - z) / 2, y: m.y + m.h * 0.78 - z, w: z, h: z });
    } else drawTadpole(v, m.x + m.w * (0.36 + 0.1 * (1 - q.tail)), m.y + m.h * 0.52, k * 1.25, q);
  });
  paragraph(v, v.hide ? T(v, 'Beschreibe das Tier. Womit atmet es? Was hat sich verändert?', 'Describe the animal. What does it breathe with? What has changed?') : loc(v, STAGES[s].text), a.x + 14, a.y + a.h - th - 4, a.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Was ist wann da?', 'What is there when?'));
  const lx = b.x + (f.narrow ? 112 : 124);
  const rx = b.x + b.w - 22;
  const yb = b.y + b.h - 48;
  const X = (q0: number) => lx + (q0 / WEEKS) * (rx - lx);
  const rh = (yb - y1 - 6) / PARTS.length;
  for (const k of [0, 2, 4, 6, 8, 10, 12]) {
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(X(k), y1 + 4);
    g.lineTo(X(k), yb);
    g.stroke();
    label(v, String(k), X(k), yb + 13, { size: 12.5, align: 'center', color: v.th.muted });
  }
  label(v, T(v, 'Alter in Wochen (kühler Teich, Modell)', 'age in weeks (cool pond, model)'), rx, yb + 32, { size: 12.5, align: 'right', color: v.th.muted });
  PARTS.forEach((p, i) => {
    const y = y1 + 6 + (i + 0.5) * rh;
    const on = has(p, w);
    const name = loc(v, PART_NAMES[p]);
    label(v, name, b.x + 14, y, { size: fit(v, name, 13.5, lx - b.x - 22, 650), weight: on && !v.hide ? 700 : 500 });
    const h = Math.min(22, rh * 0.6);
    roundRect(g, lx, y - h / 2, rx - lx, h, h / 2);
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fill();
    if (v.hide) {
      label(v, '?', (lx + rx) / 2, y, { size: 14, weight: 700, align: 'center', color: v.th.muted });
      return;
    }
    const [s0, s1] = SPAN[p];
    const col = v.th.series[p === 'aussen' || p === 'innen' ? 0 : p === 'lunge' ? 1 : p === 'schwanz' ? 3 : 2]!;
    roundRect(g, X(s0), y - h / 2, X(s1) - X(s0), h, h / 2);
    g.fillStyle = withAlpha(col, on ? 0.9 : 0.35);
    g.fill();
  });
  g.strokeStyle = acc;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(X(w), y1 + 2);
  g.lineTo(X(w), yb);
  g.stroke();
  g.fillStyle = acc;
  g.beginPath();
  g.arc(X(w), yb, 9, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2.5;
  g.stroke();
  v.grab('w', { x: lx - 12, y: y1, w: rx - lx + 24, h: yb - y1 + 20 }, (x) => set(Math.round(Math.max(0, Math.min(WEEKS, ((x - lx) / (rx - lx)) * WEEKS)) * 2) / 2));
}
