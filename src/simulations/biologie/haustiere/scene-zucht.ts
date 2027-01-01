/** Ansichten: Züchten über Generationen, Wildtier und Haustier, Alter der Haustiere. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, fit, frame, handle, label, loc, measure, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { clip, drawDog, hut, meadow, tag, tent } from './draw';
import { FARMING, GOALS, lineage, MAX_GEN, mean, noSelection, PETS, SINCE, status, T_MAX, trait, WILD, type Goal, type Pet } from './model';
import { CHANGE, GOAL, GOAL_WHY, PET, TRAIT, USE, WILD_NAME } from './names';

const TAU = Math.PI * 2;
export function drawBreeding(v: PanelView, r: Rect, goal: Goal, pairs: string, sel: string): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.6, 0.5);
  const acc = v.th.series[2]!;
  const line = lineage(pairs);
  const n = line.length - 1;
  const now = line[n]!;
  const pc = (x: number): string => `${v.fmt.num(x * 100, 0)} %`;
  card(v, p, acc);
  const y0 = cardTitle(v, p, n === 0 ? T(v, 'Die ersten sechs Hunde', 'The first six dogs') : T(v, `Generation ${n}: sechs Junge`, `Generation ${n}: six young`), acc);
  const bh = 36;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - y0 - 24 - bh };
  const cols = 3;
  const cw = m.w / cols;
  const ch = m.h / 2;
  clip(v, m, () => {
    for (let row = 0; row < 2; row++) meadow(v, { x: m.x, y: m.y + row * ch, w: m.w, h: ch }, 0.5);
    now.forEach((d, i) => {
      const x = m.x + (i % cols) * cw;
      const y = m.y + Math.floor(i / cols) * ch;
      const on = sel.includes(String(i + 1));
      const unit = Math.min(ch * 0.62, cw * 0.66) * (goal === 'gross' ? 0.78 : 1);
      if (on) {
        roundRect(g, x + 4, y + 4, cw - 8, ch - 8, 10);
        g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.14 : 0.42);
        g.fill();
        g.strokeStyle = acc;
        g.lineWidth = 3;
        g.stroke();
      }
      drawDog(v, d, x + cw / 2, y + ch - 31, unit);
      const t = f.narrow ? pc(trait(goal, d)) : `${loc(v, TRAIT[goal])} ${pc(trait(goal, d))}`;
      tag(v, t, x + cw / 2, y + ch - 16, f.narrow ? 13 : fit(v, t, 13, cw - 26, 600));
      v.hit(`hund-${i + 1}`, { x, y, w: cw, h: ch }, `${T(v, 'Hund', 'Dog')} ${i + 1}: ${t}${on ? `, ${T(v, 'gewählt', 'chosen')}` : ''}`);
    });
  });
  const b: Rect = { x: m.x, y: m.y + m.h + 10, w: m.w, h: bh };
  const done = n >= MAX_GEN;
  const t = done
    ? T(v, 'Zwölf Generationen. Von vorn?', 'Twelve generations. Start again?')
    : sel.length === 2
      ? T(v, 'Mit diesen Eltern weiterzüchten', 'Breed on with these parents')
      : T(v, `Wähle zwei Eltern (${sel.length} von 2)`, `Choose two parents (${sel.length} of 2)`);
  chip(v, b, t, sel.length === 2 || done, acc, fit(v, t, 15, b.w - 20, 650));
  if (sel.length === 2 || done) v.hit(done ? 'neu-0' : 'weiter-0', b, t);

  const gh = 34;
  const th = f.narrow ? 0 : 66;
  const top: Rect = { x: q.x, y: q.y, w: q.w, h: f.narrow ? gh + 18 : gh + 52 };
  card(v, top);
  const y1 = f.narrow ? top.y + 9 : cardTitle(v, top, T(v, 'Zuchtziel', 'Breeding goal'));
  const w = (top.w - 24 - 14) / 3;
  GOALS.forEach((x, i) => {
    const z: Rect = { x: top.x + 12 + i * (w + 7), y: y1, w, h: gh };
    const s = loc(v, GOAL[x]);
    chip(v, z, s, x === goal, acc, fit(v, s, 14.5, w - 8, 650));
    v.hit(`ziel-${x}`, z, s);
  });
  const c: Rect = { x: q.x, y: top.y + top.h + 10, w: q.w, h: q.y + q.h - top.y - top.h - 10 - (th ? th + 10 : 0) };
  const means = line.map((x) => mean(goal, x) * 100);
  const big = goal === 'gross';
  const ax = chart(v, c, {
    title: v.hide ? T(v, 'Mit und ohne Auslese', 'With and without selection') : T(v, `Mittel: ${pc(means[n]! / 100)}`, `Mean: ${pc(means[n]! / 100)}`),
    accent: acc,
    x1: MAX_GEN,
    y0: big ? 80 : 20,
    y1: big ? 160 : 120,
    xTicks: [0, 2, 4, 6, 8, 10, 12],
    yTicks: big ? [80, 100, 120, 140, 160] : [20, 40, 60, 80, 100, 120],
    xLabel: 'Generation',
    yLabel: `${loc(v, TRAIT[goal])} ${T(v, 'in % des Anfangs', 'in % of the start')}`,
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere beide Linien', 'Sketch both lines'));
  else {
    const at = (a: readonly number[], x: number): number => {
      const i = Math.min(a.length - 1, Math.floor(x));
      const e = a[Math.min(a.length - 1, i + 1)]!;
      return a[i]! + (e - a[i]!) * (x - i);
    };
    curve(v, ax, MAX_GEN, (x) => at(noSelection, x) * 100, v.th.muted, { dash: [6, 5], width: 2 });
    label(v, T(v, 'ohne Auslese', 'without selection'), ax.right - 4, ax.Y(100) + (big ? 15 : -14), { size: 13, weight: 600, color: v.th.muted, align: 'right' });
    if (n > 0) curve(v, ax, n, (x) => at(means, x), acc, { width: 3 });
    means.forEach((y, i) => {
      g.beginPath();
      g.arc(ax.X(i), ax.Y(y), i === n ? 6 : 3.6, 0, TAU);
      g.fillStyle = acc;
      g.fill();
    });
  }
  if (th) paragraph(v, loc(v, GOAL_WHY[goal]), q.x + 6, q.y + q.h - th + 2, q.w - 12, { size: 14, maxH: th });
}

/** Körperlänge des Wildtiers geteilt durch die des Haustiers (gerundet) */
const SIZE: Record<Pet, number> = { hund: 1.18, rind: 1.12, schwein: 0.92, ziege: 1.04, katze: 1, pferd: 0.87 };
/** sichtbarer Teil der Fotos: links, rechts, unten als Anteil */
const SEEN: Record<string, readonly [number, number, number]> = {
  hund: [0.044, 0.956, 0.849], wolf: [0.064, 0.938, 0.961], rind: [0.021, 0.977, 0.859], auerochse: [0.041, 0.961, 0.875], schwein: [0.021, 0.977, 0.792], wildschwein: [0.041, 0.961, 0.922],
  ziege: [0.086, 0.902, 0.948], bezoarziege: [0.04, 0.96, 0.912], katze: [0.044, 0.956, 0.859], falbkatze: [0.041, 0.961, 0.948], pferd: [0.109, 0.891, 0.961], wildpferd: [0.041, 0.961, 0.94],
};
/** Tier mit sichtbarer Breite `w` mittig auf den Boden stellen, höchstens `h` hoch */
function stand(v: PanelView, key: string, cx: number, ground: number, w: number, h: number): void {
  const im = v.image(key);
  const [a, b, c] = SEEN[key] ?? [0, 1, 1];
  const asp = im ? im.height / im.width : 0.75;
  const full = Math.min(w / (b - a), (h * 1.12) / (asp * c));
  photo(v, key, { x: cx - (full * (a + b)) / 2, y: ground + 3 - full * asp * c, w: full, h: full * asp });
}

export function drawPairs(v: PanelView, r: Rect, pet: Pet, guess: string): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.68, 0.72);
  const acc = v.th.series[1]!;
  card(v, p, acc);
  const shown: Pet | null = v.hide ? (PETS.find((x) => x === guess) ?? null) : pet;
  const y0 = cardTitle(v, p, v.hide ? T(v, `${PET[pet].de}: Welches Wildtier ist der Vorfahr?`, `${PET[pet].en}: which wild animal is the ancestor?`) : T(v, `Vom Wildtier zum Haustier: ${WILD_NAME[pet].de} und ${PET[pet].de}`, `From wild to domestic: ${WILD_NAME[pet].en} and ${PET[pet].en}`), acc, v.hide ? T(v, 'Welcher Vorfahr?', 'Which ancestor?') : `${loc(v, WILD_NAME[pet])} → ${loc(v, PET[pet])}`);
  const th = f.narrow ? 112 : 96;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - y0 - th - 10 };
  clip(v, m, () => {
    meadow(v, m, 0.52);
    const w = m.w * 0.42;
    const ground = m.y + m.h * 0.86;
    const h = m.h * 0.66;
    const L0: Rect = { x: m.x + m.w * 0.03, y: ground - h, w, h };
    const R0: Rect = { x: m.x + m.w * 0.55, y: ground - h, w, h };
    for (const z of [L0, R0]) {
      g.beginPath();
      g.ellipse(z.x + w / 2, ground, w * 0.46, 8, 0, 0, TAU);
      g.fillStyle = 'rgba(20,40,10,0.22)';
      g.fill();
    }
    // im richtigen Größenverhältnis, Füße auf dem Boden
    const wide = w * 1.02;
    const ratio = SIZE[shown ?? pet];
    if (shown) stand(v, WILD[shown], L0.x + w / 2, ground, wide * Math.min(1, ratio), h);
    else label(v, '?', L0.x + w / 2, ground - h * 0.45, { size: 64, weight: 750, align: 'center', color: v.th.series[4]! });
    stand(v, pet, R0.x + w / 2, ground, v.hide ? w * 0.9 : wide * Math.min(1, 1 / ratio), h);
    const cx = m.x + m.w * 0.5;
    const cy = ground - h * 0.35;
    g.strokeStyle = acc;
    g.fillStyle = acc;
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - 15, cy);
    g.lineTo(cx + 10, cy);
    g.stroke();
    g.beginPath();
    g.moveTo(cx + 20, cy);
    g.lineTo(cx + 7, cy - 9);
    g.lineTo(cx + 7, cy + 9);
    g.fill();
    tag(v, shown ? `${loc(v, WILD_NAME[shown])}` : T(v, 'Wildtier', 'wild animal'), L0.x + w / 2, m.y + 18, 14);
    tag(v, loc(v, PET[pet]), R0.x + w / 2, m.y + 18, 14);
  });
  const ty = m.y + m.h + 10;
  if (v.hide) {
    const w = (p.w - 24 - 14) / 3;
    PETS.forEach((x, i) => {
      const z: Rect = { x: p.x + 12 + (i % 3) * (w + 7), y: ty + Math.floor(i / 3) * 41, w, h: 35 };
      const s = loc(v, WILD_NAME[x]);
      chip(v, z, s, x === guess, acc, fit(v, s, 14, w - 10, 650));
      v.hit(`ahn-${x}`, z, s);
    });
  } else {
    const rows = [
      [T(v, 'Wofür?', 'What for?'), USE[pet]],
      [T(v, 'Was ist anders?', 'What is different?'), CHANGE[pet]],
    ] as const;
    let y = ty;
    for (const [a, b] of rows) {
      if (f.narrow) {
        label(v, a, p.x + 14, y + 8, { size: 13, weight: 700, color: acc });
        y += 17 + paragraph(v, loc(v, b), p.x + 14, y + 17, p.w - 28, { size: 14, maxH: 38 }) + 3;
      } else {
        label(v, a, p.x + 14, y + 10, { size: 14.5, weight: 700, color: acc });
        y += Math.max(24, paragraph(v, loc(v, b), p.x + 150, y, p.w - 164, { size: 14.5, maxH: 40 }) + 4);
      }
    }
  }

  card(v, q);
  const y1 = f.narrow ? q.y + 10 : cardTitle(v, q, T(v, 'Haustier wählen', 'Choose an animal'));
  const cols = f.narrow ? 3 : 2;
  const rows = 6 / cols;
  const gap = 7;
  const w = (q.w - 20 - gap * (cols - 1)) / cols;
  const h = (q.y + q.h - 10 - y1 - gap * (rows - 1)) / rows;
  PETS.forEach((x, i) => {
    const z: Rect = { x: q.x + 10 + (i % cols) * (w + gap), y: y1 + Math.floor(i / cols) * (h + gap), w, h };
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    g.fillStyle = x === pet ? withAlpha(acc, v.th.dark ? 0.28 : 0.12) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = x === pet ? acc : withAlpha(v.th.text, 0.16);
    g.lineWidth = x === pet ? 2.3 : 1.1;
    g.stroke();
    photo(v, x, { x: z.x + 6, y: z.y + 2, w: w - 12, h: h - 20 });
    const s = loc(v, PET[x]);
    label(v, s, z.x + w / 2, z.y + h - 12, { size: fit(v, s, 13.5, w - 6, 650), weight: 650, align: 'center' });
    v.hit(`tier-${x}`, z, s);
  });
}

export function drawSince(v: PanelView, r: Rect, ago: number, set: (ago: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.52, 0.5);
  const acc = v.th.series[3]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, ago === 0 ? T(v, 'Heute', 'Today') : T(v, `Vor ${v.fmt.num(ago, 0)} Jahren`, `${v.fmt.num(ago, 0)} years ago`), acc);
  const th = f.narrow ? 42 : 46;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - y0 - th - 8 };
  const farm = ago <= FARMING;
  clip(v, m, () => {
    meadow(v, m, 0.42);
    // Siedlung
    const gy = m.y + m.h * 0.5;
    const s = m.h * 0.3;
    for (const x of [0.17, 0.5, 0.83]) (farm ? hut : tent)(g, m.x + m.w * x, gy, farm ? s * 0.9 : s);
    // Feld oder Feuerstelle
    if (farm) {
      g.fillStyle = v.th.dark ? '#7a6a2c' : '#dcbf5c';
      roundRect(g, m.x + m.w * 0.62, gy + 3, m.w * 0.42, m.h * 0.07, 4);
      g.fill();
    }
    const order: readonly Pet[] = ['rind', 'pferd', 'schwein', 'ziege', 'hund', 'katze'];
    const spots: readonly (readonly [number, number, number])[] = [
      [0.2, 0.76, 0.3],
      [0.56, 0.74, 0.34],
      [0.84, 0.76, 0.24],
      [0.14, 0.97, 0.24],
      [0.47, 0.97, 0.22],
      [0.8, 0.97, 0.17],
    ];
    order.forEach((x, i) => {
      const [a, b, k] = spots[i]!;
      const st = v.hide ? 'nein' : status(x, ago);
      if (st === 'nein') return;
      const h = m.h * k;
      const w = h * 1.35;
      g.save();
      g.globalAlpha = st === 'ja' ? 1 : 0.4;
      photo(v, x, { x: m.x + m.w * a - w / 2, y: m.y + m.h * b - h, w, h: h * 1.1 });
      g.restore();
      if (st === 'vielleicht') label(v, '?', m.x + m.w * a, m.y + m.h * b - h * 0.5, { size: 26, weight: 750, align: 'center' });
    });
  });
  const text = v.hide
    ? T(v, 'Welches Haustier war das erste? Lege eine Reihenfolge fest.', 'Which domestic animal came first? Decide on an order.')
    : ago > SINCE.hund[1]
      ? T(v, 'Die Menschen jagen und sammeln. Haustiere gibt es noch nicht.', 'People hunt and gather. There are no domestic animals yet.')
      : ago > FARMING
        ? T(v, 'Der Hund lebt als Erster bei den Menschen, schon vor dem Ackerbau.', 'The dog is the first to live with people, even before farming.')
        : ago > 6000
          ? T(v, 'Die Menschen werden sesshaft und halten Tiere für Fleisch und Milch.', 'People settle down and keep animals for meat and milk.')
          : T(v, 'Nun helfen auch Pferde beim Reiten und Ziehen.', 'Now horses help with riding and pulling too.');
  paragraph(v, text, p.x + 14, m.y + m.h + 7, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 4 });

  card(v, q);
  const y1 = cardTitle(v, q, T(v, 'Seit wann Haustier?', 'Domestic since when?'));
  const left = q.x + 16;
  const right = q.x + q.w - 22;
  const X = (t: number): number => right - ((right - left) * t) / T_MAX;
  const bottom = q.y + q.h - 54;
  const order = [...PETS].sort((a, b) => SINCE[b][0] - SINCE[a][0] || SINCE[b][1] - SINCE[a][1]);
  const rh = (bottom - y1 - 2) / 6;
  g.strokeStyle = withAlpha(v.th.text, 0.14);
  g.lineWidth = 1;
  for (let t = 0; t <= T_MAX; t += 5000) {
    g.beginPath();
    g.moveTo(X(t), y1);
    g.lineTo(X(t), bottom);
    g.stroke();
    label(v, t === 0 ? T(v, 'heute', 'today') : v.fmt.num(t, 0), t === 0 ? right + 12 : Math.max(X(t), q.x + 30), bottom + 19, { size: 12, color: v.th.muted, align: t === 0 ? 'right' : 'center' });
  }
  label(v, T(v, 'Jahre vor heute', 'years ago'), left, q.y + q.h - 14, { size: 12.5, color: v.th.muted });
  (v.hide ? PETS : order).forEach((x, i) => {
    const y = y1 + i * rh;
    const [a, b] = SINCE[x];
    const bh = Math.min(13, rh * 0.34);
    const by = y + rh * 0.66;
    const st = status(x, ago);
    const name = loc(v, PET[x]);
    label(v, name, left, y + rh * 0.34, { size: 14, weight: 650 });
    if (v.hide) {
      label(v, '?', right, y + rh * 0.5, { size: 18, weight: 750, align: 'right', color: v.th.series[4]! });
      return;
    }
    label(v, `${v.fmt.num(a, 0)}–${v.fmt.num(b, 0)}`, left + measure(v, name, 14, 650) + 10, y + rh * 0.34, { size: 13, color: v.th.muted });
    roundRect(g, X(a), by, X(0) - X(a), bh, 5);
    g.fillStyle = st === 'ja' ? acc : withAlpha(acc, 0.45);
    g.fill();
    // frühere, unsichere Angaben: gestreift
    clip(v, { x: X(b), y: by, w: X(a) - X(b), h: bh }, () => {
      g.fillStyle = withAlpha(acc, 0.16);
      g.fillRect(X(b), by, X(a) - X(b), bh);
      g.strokeStyle = withAlpha(acc, 0.8);
      g.lineWidth = 1.6;
      g.beginPath();
      for (let xx = X(b) - bh; xx < X(a); xx += 6) {
        g.moveTo(xx, by + bh);
        g.lineTo(xx + bh, by);
      }
      g.stroke();
    }, 4);
  });
  if (!v.hide) label(v, T(v, 'gestreift: unsicher', 'striped: uncertain'), right + 12, q.y + q.h - 14, { size: 12.5, color: v.th.muted, align: 'right' });
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(X(ago), y1);
  g.lineTo(X(ago), bottom);
  g.stroke();
  g.beginPath();
  g.arc(X(ago), bottom, 8, 0, TAU);
  g.fillStyle = v.th.text;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.stroke();
  v.grab('j', { x: left - 8, y: y1, w: right - left + 24, h: bottom - y1 + 20 }, (x) => set(Math.round(Math.max(0, Math.min(T_MAX, ((right - x) / (right - left)) * T_MAX)) / 500) * 500));
}
