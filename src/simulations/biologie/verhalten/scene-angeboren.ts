/** Ansichten „Attrappe“, „Prägung“ und „Angeboren oder erlernt?“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, fit, frame, handle, label, loc, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { chick, gullHead } from './draw';
import { answer, CASES, imprint, ORIGIN, ORIGINS, PECKS, SPOTS, tested, type Case, type Origin, type Spot } from './model';
import { CASE_TEXT, ORIGIN_NAMES, SPOT_COLOR, SPOT_NAMES } from './names';

/** sandiger Boden mit Himmel, abgerundet */
export function ground(v: PanelView, r: Rect, share = 0.24): number {
  const g = v.g;
  const y = r.y + r.h * (1 - share);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, y);
  sky.addColorStop(0, v.th.dark ? '#1b2c40' : '#d9ecf8');
  sky.addColorStop(1, v.th.dark ? '#22364a' : '#eef7fb');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = v.th.dark ? '#3b4a35' : '#c5d9a4';
  g.fillRect(r.x, y, r.w, r.h);
  g.restore();
  return y;
}

/* ---------- Attrappe ---------- */
export function drawDummy(v: PanelView, r: Rect, spot: Spot, probe: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.5);
  const acc = v.th.series[1]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, 'Attrappe: Möwenkopf aus Pappe', 'Dummy: cardboard gull head'), acc, T(v, 'Attrappe aus Pappe', 'Cardboard dummy'));
  // Auswahl
  const ch = 30;
  const cw = (a.w - 24 - 2 * 8) / 3;
  const cy = a.y + a.h - 12 - 2 * ch - 8;
  SPOTS.forEach((s, i) => {
    const q: Rect = { x: a.x + 12 + (i % 3) * (cw + 8), y: cy + Math.floor(i / 3) * (ch + 8), w: cw, h: ch };
    chip(v, q, loc(v, SPOT_NAMES[s]), s === spot, acc);
    v.hit(`fleck-${s}`, q, loc(v, SPOT_NAMES[s]));
  });
  const m: Rect = { x: a.x + 12, y: y0 + 2, w: a.w - 24, h: cy - y0 - 12 };
  const yy = ground(v, m, 0.2);
  const seen = tested(probe).includes(spot);
  const hw = Math.min(m.w * 0.68, (m.h - 20) * 1.5);
  const s = Math.min(m.h * 0.52, m.w * 0.34);
  // der Fleck hängt auf Höhe des Kükenschnabels
  const hy = Math.max(m.y + 6, yy + m.h * 0.1 - s * 0.86 - hw * 0.345);
  const at = gullHead(v, { x: m.x + m.w - hw - 6, y: hy, w: hw, h: hw * 0.55 }, SPOT_COLOR[spot]);
  // Küken hüpft beim Picken zum Fleck
  const rate = PECKS[spot] / 30;
  const t = v.still || v.hide || !seen ? 0 : Math.max(0, Math.sin(v.time * rate * Math.PI * 4)) ** 6;
  const x = Math.max(m.x + s * 0.5, at.x - s * 0.62);
  const cx = x + t * s * 0.1;
  const cb = yy + m.h * 0.1 - t * s * 0.1;
  if (!photo(v, 'moewenkueken', { x: cx - s * 0.5, y: cb - s * 0.98, w: s, h: s })) chick(v, cx, cb, s, { down: '#d9c9a2', spots: '#8d7a55', bill: '#4a3b2b', tilt: 0.55 });

  card(v, b, v.th.series[0]!);
  const y1 = cardTitle(v, b, T(v, 'Schnabelhiebe in 30 Sekunden', 'Pecks in 30 seconds'), v.th.series[0]!);
  const text = v.hide
    ? T(v, 'Vermute zuerst: Welcher Fleck löst das meiste Picken aus? Was haben diese Flecken gemeinsam?', 'Guess first: which spot triggers the most pecking? What do these spots have in common?')
    : tested(probe).length < 3
      ? T(v, 'Das Picken ist angeboren. Auslöser ist ein einfacher Reiz am Schnabel. Teste mehrere Flecken und vergleiche.', 'Pecking is innate. The trigger is a simple stimulus on the bill. Test several spots and compare.')
      : T(v, 'Flecken mit starkem Kontrast zum Schnabel wirken am besten, auch schwarze. Ein ganzer Kopf ist gar nicht nötig. So ein Auslöser heißt Schlüsselreiz.', 'Spots with a strong contrast to the bill work best, even black ones. A complete head is not needed at all. Such a trigger is called a key stimulus.');
  const th = f.narrow ? 82 : 92;
  const row = (b.y + b.h - y1 - th - 8) / SPOTS.length;
  const lw = 84;
  const bw = b.w - 28 - lw - 34;
  SPOTS.forEach((q, i) => {
    const y = y1 + (i + 0.5) * row;
    const on = tested(probe).includes(q);
    label(v, loc(v, SPOT_NAMES[q]), b.x + 14, y, { size: 13.5, weight: q === spot ? 700 : 500 });
    const h = Math.min(20, row - 6);
    roundRect(g, b.x + 14 + lw, y - h / 2, bw, h, 5);
    g.fillStyle = withAlpha(v.th.text, 0.07);
    g.fill();
    if (on && !v.hide) {
      roundRect(g, b.x + 14 + lw, y - h / 2, (bw * PECKS[q]) / 20, h, 5);
      g.fillStyle = withAlpha(v.th.series[0]!, q === spot ? 1 : 0.55);
      g.fill();
    }
    label(v, on && !v.hide ? String(PECKS[q]) : '?', b.x + b.w - 14, y, { size: 14, weight: 700, align: 'right', color: on ? v.th.text : v.th.muted });
  });
  paragraph(v, text, b.x + 14, b.y + b.h - th, b.w - 28, { size: 13.5, maxH: th - 6 });
}

/* ---------- Prägung ---------- */
export type Target = 'ente' | 'ball';
export function drawImprint(v: PanelView, r: Rect, age: number, target: Target, set: (age: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.48);
  const acc = v.th.series[2]!;
  const p = imprint(age);
  card(v, a, acc);
  const h0 = T(v, `Erster Kontakt nach ${v.fmt.num(age, 0)} Stunden`, `First contact after ${v.fmt.num(age, 0)} hours`);
  const y0 = cardTitle(v, a, h0, acc);
  const th = f.narrow ? 66 : 78;
  const m: Rect = { x: a.x + 12, y: y0 + 2, w: a.w - 24, h: a.y + a.h - y0 - th - 8 };
  const yy = ground(v, m, 0.32) + m.h * 0.16;
  // Ziel wandert nach rechts, Küken folgen im Verhältnis p
  const big = Math.min(m.h * 0.66, m.w * 0.34);
  const u = v.still ? 0.72 : (0.42 + v.time * 0.09) % 1;
  g.save();
  roundRect(g, m.x, m.y, m.w, m.h, 10);
  g.clip();
  const tx = m.x - big * 0.5 + u * (m.w + big * 2.6);
  const s = big * 0.42;
  const n = 5;
  const k = Math.round(p * n);
  for (let i = 0; i < n; i++) {
    const go = !v.hide && i < k;
    // wer nicht folgt, bleibt sitzen
    const x = go ? tx - big * 0.55 - (i + 0.5) * s * 0.66 : m.x + m.w * (0.1 + i * 0.1);
    const by = yy + (i % 2) * 5;
    const hop = go && !v.still ? Math.abs(Math.sin(v.time * 9 + i)) * s * 0.05 : 0;
    if (!photo(v, 'entenkueken', { x: x - s * 0.5, y: by - s * 0.97 - hop, w: s, h: s })) chick(v, x, by, s, { down: '#f0cf58', spots: '#8a6a2c', bill: '#c98b32', step: go && !v.still ? v.time * 11 + i * 2 : 0 });
  }
  const box: Rect = { x: tx - big / 2, y: yy - big, w: big, h: big };
  if (target === 'ball') {
    const d = big * 0.6;
    g.save();
    g.translate(tx, yy - d / 2 + 3);
    g.rotate(v.still ? 0 : (u * (m.w + big * 2.6)) / (d / 2));
    if (!photo(v, 'ball', { x: -d / 2, y: -d / 2, w: d, h: d })) {
      g.beginPath();
      g.arc(0, 0, d / 2, 0, Math.PI * 2);
      g.fillStyle = '#e8e8e8';
      g.fill();
    }
    g.restore();
  } else if (!photo(v, 'ente-weibchen', box)) chick(v, tx, yy, big, { down: '#8a6b48', spots: '#5b452e', bill: '#d2a23c' });
  g.restore();
  const who = target === 'ball' ? T(v, 'dem Ball', 'the ball') : T(v, 'der Ente', 'the duck');
  const text = v.hide
    ? T(v, `Folgen die Küken später ${who}? Vermute und begründe mit dem Alter.`, `Will the ducklings follow ${who} later? Guess and use their age as a reason.`)
    : p > 0.7
      ? T(v, `Fast alle folgen ${who}. Das Nachlaufen ist angeboren, das Ziel wird gelernt. So ein Lernen heißt Prägung.`, `Almost all follow ${who}. Following is innate, the target is learned. This kind of learning is called imprinting.`)
      : p > 0.05
        ? T(v, `Nur ein Teil folgt ${who}. Die Küken waren ${age < 14 ? 'noch sehr jung' : 'schon recht alt'}.`, `Only some follow ${who}. The ducklings were ${age < 14 ? 'still very young' : 'already rather old'}.`)
        : T(v, `Kein Küken folgt ${who}. ${age < 14 ? 'Kurz nach dem Schlüpfen gelingt Prägung selten.' : 'Die empfindliche Zeit ist vorbei.'}`, `No duckling follows ${who}. ${age < 14 ? 'Right after hatching imprinting rarely works.' : 'The sensitive period is over.'}`);
  paragraph(v, text, a.x + 14, a.y + a.h - th, a.w - 28, { size: 13.5, maxH: th - 6 });

  const ax = chart(v, b, {
    title: T(v, 'Wann gelingt die Prägung?', 'When does imprinting work?'),
    accent: v.th.series[0]!,
    x1: 36,
    y1: 100,
    xTicks: [0, 6, 12, 18, 24, 30, 36],
    yTicks: [0, 50, 100],
    xLabel: T(v, 'Alter beim ersten Kontakt in h', 'age at first contact in h'),
    yLabel: T(v, 'Küken, die folgen, in %', 'ducklings that follow in %'),
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 2, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 8 }, T(v, 'Skizziere die Kurve', 'Sketch the curve'));
  else curve(v, ax, 36, (x) => imprint(x) * 100, v.th.series[0]!, { fill: true });
  handle(v, ax, age, v.hide ? null : p * 100, v.th.series[3]!);
  v.grab('alter', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 24 }, (x) => set(Math.round(Math.max(1, Math.min(36, ((x - ax.left) / (ax.right - ax.left)) * 36)))));
}

/* ---------- Angeboren oder erlernt? ---------- */
const PIC: Record<Case, string> = { spinne: 'spinne', hund: 'hund', ente: 'ente-weibchen', katze: 'katze', blaumeise: 'blaumeise', amsel: 'amsel', nuss: 'eichhoernchen', biene: 'honigbiene' };
export function drawOrigin(v: PanelView, r: Rect, i: number, zu: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.58);
  const c = CASES[i]!;
  const t = CASE_TEXT[c];
  const col: Record<Origin, string> = { a: v.th.series[2]!, e: v.th.series[3]!, b: v.th.series[4]! };
  const got = answer(zu, i);
  card(v, a, v.th.series[0]!);
  const y0 = cardTitle(v, a, loc(v, t.short), v.th.series[0]!);
  const bh = 38;
  const by = a.y + a.h - 12 - bh;
  const bw = (a.w - 28 - 16) / 3;
  ORIGINS.forEach((o, k) => {
    const q: Rect = { x: a.x + 14 + k * (bw + 8), y: by, w: bw, h: bh };
    chip(v, q, loc(v, ORIGIN_NAMES[o]), got === o, col[o], 14);
    v.hit(`zu-${o}`, q, loc(v, ORIGIN_NAMES[o]));
  });
  const ok = got === ORIGIN[c];
  const th = f.narrow ? 124 : 138;
  const ty = by - th;
  photo(v, PIC[c], { x: a.x + 20, y: y0 + 6, w: a.w - 40, h: ty - y0 - 16 });
  const h = paragraph(v, loc(v, t.what), a.x + 14, ty, a.w - 28, { size: 14.5, weight: 600, maxH: 62 });
  const head = !got ? '' : v.hide ? T(v, 'Begründe deine Wahl.', 'Give reasons for your choice.') : ok ? T(v, `Stimmt. ${loc(v, t.why)}`, `Correct. ${loc(v, t.why)}`) : T(v, 'Noch nicht. Konnte das Tier es sofort? Brauchte es ein Vorbild oder Übung?', 'Not yet. Could the animal do it at once? Did it need a model or practice?');
  if (head) paragraph(v, head, a.x + 14, ty + h + 6, a.w - 28, { size: 14, color: v.hide ? v.th.text : ok ? v.th.series[2]! : v.th.series[3]!, maxH: th - h - 10 });

  card(v, b);
  const n = CASES.filter((q, j) => answer(zu, j) === ORIGIN[q]).length;
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Alle acht Beispiele', 'All eight examples') : T(v, `${n} von 8 richtig`, `${n} of 8 correct`), v.th.series[4]!);
  const cols = f.narrow ? 4 : 2;
  const rows = 8 / cols;
  const w = (b.w - 20 - (cols - 1) * 8) / cols;
  const rh = (b.y + b.h - 10 - y1 - (rows - 1) * 8) / rows;
  CASES.forEach((q, j) => {
    const z: Rect = { x: b.x + 10 + (j % cols) * (w + 8), y: y1 + Math.floor(j / cols) * (rh + 8), w, h: rh };
    const o = answer(zu, j);
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = o ? withAlpha(col[o], v.th.dark ? 0.28 : 0.16) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = j === i ? v.th.series[0]! : o ? withAlpha(col[o], 0.7) : withAlpha(v.th.text, 0.15);
    g.lineWidth = j === i ? 2.5 : 1.2;
    g.stroke();
    photo(v, PIC[q], { x: z.x + 6, y: z.y + 5, w: z.w - 12, h: z.h - 28 });
    const s = o ? loc(v, ORIGIN_NAMES[o]) : '?';
    if (o && !v.hide) label(v, o === ORIGIN[q] ? '✓' : '✗', z.x + z.w - 9, z.y + 13, { size: 15, weight: 700, align: 'right', color: o === ORIGIN[q] ? v.th.series[2]! : v.th.series[1]! });
    label(v, s, z.x + z.w / 2, z.y + z.h - 12, { size: fit(v, s, 13, z.w - 8, 600), weight: 600, align: 'center' });
    v.hit(`fall-${j + 1}`, z, loc(v, CASE_TEXT[q].short));
  });
}
