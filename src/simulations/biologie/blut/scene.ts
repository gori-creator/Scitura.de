/** Ansichten: Zentrifuge, Mikroskop, Wunde, Testkarte, Spenden. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chipRow, cover, fit, frame, L, label, legend, loc, meter, num, paragraph, photo, photoRow, plate, slider, split, T, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { antibody, clipBox, disc, MARK, marker, redCell, smear, TAU, tube, type Mark } from './draw';
import { abo, at, clumps, conflicts, donors, groupName, GROUPS, layers, leak, SAMPLES, settled, SLIDE, slide, SPIN, STEPS, WHITES, type BloodCell, type Group, type Kind } from './model';

export type Put = (x: Record<string, number | string | boolean>) => void;
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const marksOf = (g: Group): Mark[] => [...(g.a ? (['A'] as const) : []), ...(g.b ? (['B'] as const) : []), ...(g.d ? (['D'] as const) : [])];

/* ---------- Zentrifuge ---------- */
const LAYER = [
  { name: L('Plasma', 'Plasma'), what: L('Wasser mit Eiweißen, Salzen, Zucker', 'water with proteins, salts, sugar'), job: L('Gelbliche Flüssigkeit. Sie trägt Nährstoffe, Abfallstoffe, Hormone und Wärme durch den Körper.', 'Yellowish liquid. It carries nutrients, waste, hormones and heat through the body.') },
  { name: L('Weiße Zellen und Plättchen', 'White cells and platelets'), what: L('dünner heller Saum, unter 1 %', 'thin pale band, below 1%'), job: L('Weiße Blutkörperchen wehren Erreger ab. Blutplättchen helfen, Wunden zu verschließen.', 'White blood cells fight pathogens. Platelets help to close wounds.') },
  { name: L('Rote Blutkörperchen', 'Red blood cells'), what: L('schwerste Teilchen, ganz unten', 'densest particles, at the bottom'), job: L('Sie enthalten Hämoglobin. Es nimmt in der Lunge Sauerstoff auf und gibt ihn im Gewebe ab.', 'They contain haemoglobin. It takes up oxygen in the lungs and releases it in the tissues.') },
] as const;
export function drawSpin(v: PanelView, r: Rect, t: number, hk: number, part: number, run: boolean, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.52);
  const red = v.th.series[1]!;
  const blue = v.th.series[0]!;
  const sep = settled(t);
  card(v, a, red);
  const y = cardTitle(v, a, sep < 0.02 ? T(v, 'Frisches Blut, gut gemischt', 'Fresh blood, well mixed') : sep > 0.97 ? T(v, 'Getrennt in drei Schichten', 'Separated into three layers') : T(v, 'Die Zellen sinken nach unten', 'The cells sink down'), red);
  const q: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - 54 - y };
  // Röhrchen links, Rotor der Zentrifuge rechts
  const tr: Rect = { x: q.x, y: q.y, w: q.w * 0.5, h: q.h };
  const k = layers(t, hk);
  const box = tube(v, tr, k, sep);
  const colors = ['#c99a00', v.th.series[4]!, red];
  const ends = [
    [box.y0, box.y1],
    [box.y1, box.y2],
    [box.y2, box.y3],
  ] as const;
  // Nummern mit Mindestabstand, damit sie sich nicht überdecken
  const tags = ends.map(([p0, p1]) => (p0 + p1) / 2);
  tags[0] = Math.min(tags[0]!, tags[1]! - 29);
  tags[2] = Math.max(tags[2]!, tags[1]! + 29);
  ends.forEach(([p0, p1], i) => {
    if (sep < 0.25 && i < 2) return;
    const my = (p0 + p1) / 2;
    const on = part === i;
    g.strokeStyle = on ? colors[i]! : withAlpha(v.th.text, 0.45);
    g.lineWidth = on ? 2.6 : 1.3;
    g.beginPath();
    g.moveTo(box.x + box.w + 2, my);
    g.lineTo(box.x + box.w + 18, tags[i]!);
    g.stroke();
    const w = f.narrow ? 26 : 30;
    chipText(v, box.x + box.w + 18 + w / 2, tags[i]!, String(i + 1), on, colors[i]!);
    if (on) {
      g.strokeStyle = colors[i]!;
      g.lineWidth = 3;
      roundRect(g, box.x - 3, p0, box.w + 6, Math.max(5, p1 - p0), 5);
      g.stroke();
    }
    v.hit(`schicht-${i}`, { x: box.x - 8, y: Math.min(p0, tags[i]! - 14), w: box.w + w + 30, h: Math.max(28, p1 - p0) }, loc(v, LAYER[i]!.name));
  });
  // Rotor von oben
  const R = Math.min(q.w * 0.2, q.h * 0.24);
  const cx = q.x + q.w * 0.77;
  const cy = q.y + q.h * 0.42;
  const turn = run && !v.still ? v.time * 9 : 0.5;
  disc(g, cx, cy, R * 1.16, v.th.dark ? '#5d6a79' : '#b9c3ce');
  disc(g, cx, cy, R * 1.05, v.th.dark ? '#2b3541' : '#e7ecf1');
  for (let i = 0; i < 6; i++) {
    const an = turn + (i / 6) * TAU;
    g.save();
    g.translate(cx, cy);
    g.rotate(an);
    if (run)
      for (let j = 1; j < 5; j++) {
        g.rotate(-0.06);
        roundRect(g, R * 0.32, -R * 0.1, R * 0.6, R * 0.2, R * 0.09);
        g.fillStyle = withAlpha(red, 0.1);
        g.fill();
      }
    roundRect(g, R * 0.32, -R * 0.1, R * 0.6, R * 0.2, R * 0.09);
    g.fillStyle = '#e9c53a';
    g.fill();
    roundRect(g, R * (0.32 + 0.6 * (k.plasma + k.buffy) * (sep > 0.05 ? 1 : 0)), -R * 0.1, R * 0.6 * (sep > 0.05 ? k.red : 1), R * 0.2, R * 0.09);
    g.fillStyle = '#8e1f1f';
    g.fill();
    roundRect(g, R * 0.24, -R * 0.12, R * 0.12, R * 0.24, 2);
    g.fillStyle = '#d6332c';
    g.fill();
    g.restore();
  }
  disc(g, cx, cy, R * 0.2, v.th.dark ? '#8b98a8' : '#8f9aa6');
  label(v, run ? T(v, 'Zentrifuge dreht', 'centrifuge spinning') : T(v, 'Zentrifuge von oben', 'centrifuge from above'), cx, cy + R * 1.16 + 16, { size: fit(v, T(v, 'Zentrifuge von oben', 'centrifuge from above'), 13.5, q.w * 0.46), align: 'center', color: v.th.muted });
  slider(v, { x: a.x + 14, y: a.y + a.h - 46, w: a.w - 28, h: 40 }, { id: 't', text: T(v, 'Zeit in der Zentrifuge', 'Time in the centrifuge'), value: `${num(t, v.lang, Number.isInteger(t) ? 0 : 1)} min`, min: 0, max: SPIN, x: t, color: blue, set: (x) => put({ t: Math.round(x * 2) / 2, an: false }) });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Woraus besteht Blut?', 'What is blood made of?'), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  const rh = f.narrow ? 42 : 58;
  let cy1 = y1;
  LAYER.forEach((l, i) => {
    const on = part === i;
    const z: Rect = { x, y: cy1, w, h: rh };
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    g.fillStyle = withAlpha(on ? colors[i]! : v.th.text, on ? 0.16 : 0.045);
    g.fill();
    g.strokeStyle = withAlpha(on ? colors[i]! : v.th.text, on ? 0.9 : 0.14);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    chipText(v, z.x + 22, z.y + rh / 2, String(i + 1), on, colors[i]!);
    const shown = v.hide && !on;
    label(v, shown ? T(v, `Schicht ${i + 1}`, `Layer ${i + 1}`) : loc(v, l.name), z.x + 44, z.y + rh * 0.33, { size: fit(v, loc(v, l.name), 15, w - 110, 650), weight: 650 });
    label(v, shown ? T(v, 'Was ist das?', 'What is it?') : loc(v, l.what), z.x + 44, z.y + rh * 0.72, { size: fit(v, loc(v, l.what), 13.5, w - 54), color: v.th.muted });
    const amount = [`${num(100 - hk, v.lang, 0)} %`, '< 1 %', `${num(hk, v.lang, 0)} %`][i]!;
    label(v, v.hide ? '?' : amount, z.x + z.w - 12, z.y + rh * 0.33, { size: 15, weight: 700, align: 'right', color: colors[i]! });
    v.hit(`schicht-${i}`, z, loc(v, l.name));
    cy1 += rh + 7;
  });
  slider(v, { x, y: cy1 + 2, w, h: 40 }, { id: 'hk', text: T(v, 'Anteil der Zellen', 'Share of cells'), value: v.hide ? '?' : `${num(hk, v.lang, 0)} %`, min: 30, max: 55, x: hk, color: red, set: (k2) => put({ hk: Math.round(k2) }) });
  cy1 += 52;
  const say = part >= 0 ? (v.hide ? T(v, 'Welche Aufgabe hat diese Schicht?', 'What is the job of this layer?') : loc(v, LAYER[part]!.job)) : v.hide ? T(v, 'Benenne die Schichten und ihre Aufgaben.', 'Name the layers and their jobs.') : T(v, 'Tippe eine Schicht an. Rot sind nur die Zellen, die Flüssigkeit ist gelblich.', 'Tap a layer. Only the cells are red, the liquid is yellowish.');
  paragraph(v, say, x, cy1, w, { size: f.narrow ? 14 : 15, maxH: b.y + b.h - cy1 - 5 });
}
function chipText(v: PanelView, x: number, y: number, text: string, on: boolean, color: string): void {
  disc(v.g, x, y, 13, on ? color : v.th.dark ? '#2c3948' : '#ffffff');
  v.g.strokeStyle = color;
  v.g.lineWidth = 2;
  v.g.beginPath();
  v.g.arc(x, y, 13, 0, TAU);
  v.g.stroke();
  label(v, text, x, y + 0.5, { size: 14, weight: 750, align: 'center', color: on ? (v.th.dark ? '#10161f' : '#ffffff') : v.th.text });
}

/* ---------- Blutausstrich ---------- */
const WHITE = [
  { name: L('Neutrophiler Granulozyt', 'Neutrophil'), job: L('Kern in mehreren Lappen. Die häufigste weiße Zelle frisst Bakterien.', 'Nucleus with several lobes. The most common white cell eats bacteria.') },
  { name: L('Lymphozyt', 'Lymphocyte'), job: L('Großer runder Kern, wenig Rand. Lymphozyten erkennen Erreger, manche bilden Antikörper.', 'Large round nucleus, little rim. Lymphocytes recognise pathogens, some make antibodies.') },
  { name: L('Monozyt', 'Monocyte'), job: L('Größte Zelle, Kern wie eine Bohne. Im Gewebe wird sie zur Fresszelle.', 'Largest cell, bean-shaped nucleus. In tissue it becomes a macrophage.') },
  { name: L('Eosinophiler Granulozyt', 'Eosinophil'), job: L('Orangerote Körnchen. Diese Zelle hilft gegen Würmer und ist bei Allergien beteiligt.', 'Orange-red granules. This cell helps against worms and takes part in allergies.') },
  { name: L('Basophiler Granulozyt', 'Basophil'), job: L('Dunkle Körnchen mit Histamin. Die seltenste weiße Zelle.', 'Dark granules with histamine. The rarest white cell.') },
] as const;
let CELLS: readonly BloodCell[] | null = null;
const cells = (): readonly BloodCell[] => (CELLS ??= slide());
/** Breite des Sehfelds in roten Radien */
const VIEW = 24;
/** laufendes Ziehen im Sehfeld; ohne Bewegung gilt es als Antippen */
let drag: { hx: number; hy: number; mx: number; my: number; moved: boolean } | null = null;
export function drawSmear(v: PanelView, r: Rect, px: number, py: number, found: string, sel: string, put: Put, pick: (i: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.53);
  const violet = v.th.series[4]!;
  card(v, a, violet);
  const y = cardTitle(v, a, T(v, 'Finde alle fünf weißen Blutkörperchen', 'Find all five white blood cells'), violet, T(v, 'Finde fünf weiße Zellen', 'Find five white cells'));
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const R = Math.min(q.w, q.h) / 2 - 2;
  const wide = q.w > q.h * 1.15;
  const cx = wide ? q.x + R + 4 : q.x + q.w / 2;
  const cy = q.y + q.h / 2;
  const k = (2 * R) / VIEW;
  const half = VIEW / 2;
  const mx = half * 0.8 + (px / 100) * (SLIDE.w - half * 1.6);
  const my = half * 0.8 + (py / 100) * (SLIDE.h - half * 1.6);
  const move = (ux: number, uy: number) => put({ x: Math.round(clamp(((ux - half * 0.8) / (SLIDE.w - half * 1.6)) * 500, 0, 500)) / 5, y: Math.round(clamp(((uy - half * 0.8) / (SLIDE.h - half * 1.6)) * 500, 0, 500)) / 5 });
  roundRect(g, q.x, q.y, q.w, q.h, 10);
  g.fillStyle = '#10141b';
  g.fill();
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.clip();
  g.fillStyle = '#f6eef1';
  g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const sx = (c: BloodCell) => cx + (c.x - mx) * k;
  const sy = (c: BloodCell) => cy + (c.y - my) * k;
  const seen: { c: BloodCell; i: number }[] = [];
  cells().forEach((c, i) => {
    if (Math.hypot(c.x - mx, c.y - my) > half + c.r) return;
    seen.push({ c, i });
    smear(g, c, sx(c), sy(c), k);
    if ((c.kind === 'weiss' && found.includes(String(c.type))) || sel === String(i)) {
      g.strokeStyle = c.kind === 'weiss' ? '#17a05a' : '#2456c8';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(sx(c), sy(c), Math.max(c.r * k + 4, 9), 0, TAU);
      g.stroke();
    }
  });
  g.restore();
  // Ziehen verschiebt das Sehfeld, kurzes Antippen wählt die nächste Zelle
  v.grab(
    'feld',
    { x: cx - R, y: cy - R, w: 2 * R, h: 2 * R },
    (hx, hy) => {
      drag ??= { hx, hy, mx, my, moved: false };
      if (Math.hypot(hx - drag.hx, hy - drag.hy) > 5) drag.moved = true;
      if (drag.moved) move(drag.mx - (hx - drag.hx) / k, drag.my - (hy - drag.hy) / k);
    },
    () => {
      const d = drag;
      drag = null;
      if (!d || d.moved) return;
      const near = seen.map(({ c, i }) => ({ i, e: Math.hypot(sx(c) - d.hx, sy(c) - d.hy) - c.r * k - (c.kind === 'weiss' ? 6 : 0) })).sort((m, n) => m.e - n.e)[0];
      if (near && near.e < 8) pick(near.i);
    },
  );
  // Übersicht über das ganze Präparat
  const ow = wide ? Math.max(70, q.x + q.w - (cx + R) - 4) : q.w * 0.21;
  const oh = (ow * SLIDE.h) / SLIDE.w;
  const o: Rect = { x: q.x + q.w - ow - 6, y: q.y + 6, w: ow, h: oh };
  roundRect(g, o.x, o.y, o.w, o.h, 5);
  g.fillStyle = '#efd5da';
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 1.5;
  g.stroke();
  for (const c of cells().slice(0, WHITES)) if (found.includes(String(c.type))) disc(g, o.x + (c.x / SLIDE.w) * o.w, o.y + (c.y / SLIDE.h) * o.h, 4, '#17a05a');
  g.strokeStyle = '#2456c8';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(o.x + (mx / SLIDE.w) * o.w, o.y + (my / SLIDE.h) * o.h, (half / SLIDE.w) * o.w, 0, TAU);
  g.stroke();
  v.grab('karte', o, (hx, hy) => move(((hx - o.x) / o.w) * SLIDE.w, ((hy - o.y) / o.h) * SLIDE.h));

  card(v, b);
  const y1 = cardTitle(v, b, `${T(v, 'Gefunden', 'Found')}: ${found.length} ${T(v, 'von', 'of')} ${WHITES}`, v.th.series[2]!);
  const [x, w] = [b.x + 14, b.w - 28];
  const cw = w / WHITES;
  const cr = Math.min(cw * 0.4, f.narrow ? 24 : 27);
  for (let i = 0; i < WHITES; i++) {
    const on = found.includes(String(i));
    const ux = x + cw * (i + 0.5);
    disc(g, ux, y1 + cr + 2, cr, on ? '#f6eef1' : withAlpha(v.th.text, 0.08));
    if (on) {
      const c = cells()[i]!;
      smear(g, c, ux, y1 + cr + 2, (cr * 0.84) / c.r);
    } else label(v, '?', ux, y1 + cr + 2, { size: 18, weight: 700, align: 'center', color: v.th.muted });
    v.hit(`weiss-${i}`, { x: ux - cr, y: y1, w: 2 * cr, h: 2 * cr + 4 }, on ? loc(v, WHITE[i]!.name) : '?');
  }
  let ty = y1 + 2 * cr + 18;
  const c = sel === '' ? undefined : cells()[Number(sel)];
  const info = !c
    ? { name: T(v, 'Noch nichts angetippt', 'Nothing tapped yet'), job: T(v, 'Verschiebe das Sehfeld und tippe Zellen an. Gefärbt ist der Zellkern violett.', 'Move the field of view and tap cells. The stain makes the nucleus violet.') }
    : c.kind === 'rot'
      ? { name: T(v, 'Rotes Blutkörperchen', 'Red blood cell'), job: T(v, 'Kein Zellkern, in der Mitte dünner und darum heller. 4 bis 6 Millionen je Mikroliter.', 'No nucleus, thinner in the middle and so paler. 4 to 6 million per microlitre.') }
      : c.kind === 'platte'
        ? { name: T(v, 'Blutplättchen', 'Platelet'), job: T(v, 'Winziges Zellstück ohne Kern. 150 000 bis 400 000 je Mikroliter.', 'Tiny piece of a cell without a nucleus. 150,000 to 400,000 per microlitre.') }
        : { name: v.hide ? T(v, 'Weißes Blutkörperchen', 'White blood cell') : loc(v, WHITE[c.type]!.name), job: v.hide ? T(v, 'Woran erkennst du diese Zelle?', 'How do you recognise this cell?') : loc(v, WHITE[c.type]!.job) };
  label(v, info.name, x, ty, { size: fit(v, info.name, 16, w, 700), weight: 700, color: violet });
  ty += 16;
  ty += paragraph(v, info.job, x, ty, w, { size: f.narrow ? 14 : 15, maxH: f.narrow ? 62 : 86 }) + 10;
  const rest = b.y + b.h - ty - 8;
  const note = T(v, 'Hier liegen mehr weiße Zellen als üblich. Im Blut kommt etwa eine auf 700 rote.', 'There are more white cells here than usual. In blood there is about one for every 700 red ones.');
  const ph = Math.min(rest - 46, f.narrow ? 90 : 170);
  if (ph > 50) {
    cover(v, 'blutausstrich', { x, y: ty, w, h: ph }, 9);
    plate(v, { x: x + 6, y: ty + 6, w: 96, h: 22 }, T(v, 'Vergleichsfoto', 'for comparison'), v.th.muted, 12, true);
    ty += ph + 8;
  }
  paragraph(v, note, x, ty, w, { size: 13.5, color: v.th.muted, maxH: b.y + b.h - ty - 4 });
}

/* ---------- Wunde ---------- */
const STEP = [
  { name: L('Gefäß ist verletzt', 'Vessel is injured'), why: L('Blut tritt durch den Riss aus.', 'Blood leaks through the tear.') },
  { name: L('Gefäß zieht sich zusammen', 'Vessel narrows'), why: L('Muskeln in der Wand machen es enger. Es fließt weniger Blut aus.', 'Muscles in the wall narrow it. Less blood flows out.') },
  { name: L('Plättchen bilden einen Pfropf', 'Platelets form a plug'), why: L('Blutplättchen haften am Riss und aneinander. Der Pfropf ist noch locker.', 'Platelets stick to the tear and to each other. The plug is still loose.') },
  { name: L('Fibrinnetz entsteht', 'Fibrin net forms'), why: L('Mithilfe von Calcium entsteht Thrombin. Es macht aus gelöstem Fibrinogen Fäden aus Fibrin.', 'With the help of calcium thrombin forms. It turns dissolved fibrinogen into threads of fibrin.') },
  { name: L('Wunde ist dicht', 'Wound is sealed'), why: L('Im Netz hängen rote Blutkörperchen. Darunter wächst neues Gewebe, später löst sich das Netz auf.', 'Red blood cells are caught in the net. New tissue grows below, later the net dissolves.') },
] as const;
export function drawWound(v: PanelView, r: Rect, step: number, pl: boolean, ca: boolean): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.5);
  const red = v.th.series[1]!;
  const green = v.th.series[2]!;
  const done = at(step, pl, ca);
  const stuck = step > done;
  const flow = leak(done);
  const time = v.still ? 1.3 : v.time;
  card(v, a, red);
  const title = loc(v, STEP[done]!.name);
  const y = cardTitle(v, a, v.hide && done ? T(v, `Schritt ${done}`, `Step ${done}`) : title, red);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  clipBox(v, q, () => {
    // Gewebe
    const t = g.createLinearGradient(0, q.y, 0, q.y + q.h);
    t.addColorStop(0, '#f3cdb4');
    t.addColorStop(1, '#e2a58c');
    g.fillStyle = t;
    g.fillRect(q.x, q.y, q.w, q.h);
    const rnd = seededRandom(4);
    g.strokeStyle = 'rgba(160,80,60,0.25)';
    g.lineWidth = 1.4;
    for (let i = 0; i < 70; i++) {
      g.beginPath();
      g.ellipse(q.x + rnd() * q.w, q.y + rnd() * q.h, 12 + rnd() * 16, 7 + rnd() * 6, rnd() * 0.6 - 0.3, 0, TAU);
      g.stroke();
    }
    const mid = q.y + q.h * 0.63;
    const wide = q.h * 0.25;
    const gx = q.x + q.w * 0.52;
    const gap = Math.min(54, q.w * 0.11);
    const nar = done >= 1 ? 0.24 : 0;
    const half = (px: number) => wide * (1 - nar * Math.exp(-(((px - gx) / (q.w * 0.17)) ** 2)));
    // Lumen
    g.beginPath();
    for (let px = q.x; px <= q.x + q.w + 4; px += 4) g.lineTo(px, mid - half(px));
    for (let px = q.x + q.w + 4; px >= q.x; px -= 4) g.lineTo(px, mid + half(px));
    g.closePath();
    g.fillStyle = '#f5dfa6';
    g.fill();
    // Wundkanal nach oben
    const top = q.y + q.h * 0.06;
    g.beginPath();
    g.moveTo(gx - gap, mid - half(gx) + 4);
    g.bezierCurveTo(gx - gap * 1.1, mid - wide * 1.6, gx - gap * 1.9, top + 30, gx - gap * 1.7, q.y);
    g.lineTo(gx + gap * 1.9, q.y);
    g.bezierCurveTo(gx + gap * 1.5, top + 40, gx + gap, mid - wide * 1.6, gx + gap, mid - half(gx) + 4);
    g.closePath();
    g.fillStyle = flow > 0.3 ? '#d98b6a' : '#e9b79a';
    g.fill();
    // Wand des Gefäßes, mit Lücke
    for (const side of [-1, 1]) {
      for (const [lw, c] of [
        [16, '#a8433c'],
        [9, '#dd8377'],
      ] as const) {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.lineCap = 'butt';
        g.beginPath();
        let pen = false;
        for (let px = q.x - 4; px <= q.x + q.w + 4; px += 3) {
          if (side < 0 && Math.abs(px - gx) < gap) {
            pen = false;
            continue;
          }
          const wy = mid + side * (half(px) + 6);
          if (pen) g.lineTo(px, wy);
          else g.moveTo(px, wy);
          pen = true;
        }
        g.stroke();
      }
    }
    const cell = (x: number, cy: number, s: number, tilt: number) => {
      g.save();
      g.translate(x, cy);
      g.rotate(tilt);
      g.beginPath();
      g.ellipse(0, 0, s, s * 0.72, 0, 0, TAU);
      g.fillStyle = '#c4302c';
      g.fill();
      g.beginPath();
      g.ellipse(0, 0, s * 0.45, s * 0.3, 0, 0, TAU);
      g.fillStyle = '#98201f';
      g.fill();
      g.restore();
    };
    const s = Math.min(15, q.h * 0.042);
    // Strom im Gefäß
    const rs = seededRandom(9);
    const N = Math.round((q.w * wide) / (f.narrow ? 620 : 900));
    for (let i = 0; i < N; i++) {
      const u = ((i + rs() * 0.8) / N + time * 0.07) % 1;
      const px = q.x + u * (q.w + 40) - 20;
      const off = (((i * 0.382 + rs() * 0.16) % 1) - 0.5) * 2;
      cell(px, mid + off * (half(px) - s - 3), s, i + time * 0.4);
    }
    if (pl)
      for (let i = 0; i < 16; i++) {
        const u = (rs() + time * 0.07) % 1;
        const px = q.x + u * (q.w + 40) - 20;
        const off = (rs() - 0.5) * 2;
        disc(g, px, mid + off * (half(px) - 8), s * 0.34, '#8a5fd0');
      }
    // Austritt
    const n = Math.round(22 * flow);
    for (let i = 0; i < n; i++) {
      const u = (i / n + time * 0.16) % 1;
      cell(gx + Math.sin(i * 2.3 + u * 3) * gap * (0.4 + u * 0.8), mid - half(gx) - u * (mid - half(gx) - q.y + 20), s, i + u * 4);
    }
    const wy = mid - half(gx);
    if (done >= 2) {
      const rn = seededRandom(12);
      for (let i = 0; i < 58; i++) {
        const u = rn() * 2 - 1;
        const h = Math.sqrt(1 - u * u);
        const px = gx + u * (gap + 7);
        const py = wy - 7 + (rn() * 2 - 1) * h * gap * 0.55;
        disc(g, px, py, s * (0.34 + rn() * 0.18), i % 3 ? '#8a5fd0' : '#a985e2');
      }
    }
    if (done >= 3) {
      const rn = seededRandom(31);
      if (done >= 4) for (let i = 0; i < 9; i++) cell(gx + (rn() * 2 - 1) * gap, wy - gap * (0.1 + rn() * 1), s, rn() * 3);
      g.lineCap = 'round';
      for (let i = 0; i < 34; i++) {
        const a0 = rn() * TAU;
        const a1 = a0 + 2 + rn() * 2;
        const [rx, ry] = [gap + 10, gap * (done >= 4 ? 1.1 : 0.85)];
        g.strokeStyle = i % 2 ? '#fff6dc' : '#f2dfae';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(gx + Math.cos(a0) * rx, wy - gap * 0.3 + Math.sin(a0) * ry);
        g.quadraticCurveTo(gx + (rn() - 0.5) * gap, wy - gap * 0.3 + (rn() - 0.5) * gap, gx + Math.cos(a1) * rx, wy - gap * 0.3 + Math.sin(a1) * ry);
        g.stroke();
      }
    }
    plate(v, { x: q.x + 8, y: q.y + q.h - 32, w: 116, h: 24 }, T(v, 'im Blutgefäß', 'in the vessel'), v.th.muted, 13);
    plate(v, { x: q.x + 8, y: q.y + 8, w: 84, h: 24 }, T(v, 'Gewebe', 'tissue'), v.th.muted, 13);
  });

  card(v, b, stuck ? red : undefined);
  const y1 = cardTitle(v, b, T(v, 'Schritt für Schritt', 'Step by step'), v.th.series[0]!);
  const [x, w] = [b.x + 14, b.w - 28];
  const chips = [
    { id: 'plaett', name: L('Blutplättchen', 'Platelets'), on: pl, color: v.th.series[4]! },
    { id: 'ca', name: L('Calcium', 'Calcium'), on: ca, color: v.th.series[3]! },
  ];
  let cy = y1 + chipRow(v, x, y1, w, chips, 2) + 12;
  const rh = f.narrow ? 26 : 34;
  for (let i = 1; i <= STEPS; i++) {
    const ok = done >= i;
    const bad = stuck && i === done + 1;
    disc(g, x + 11, cy + rh / 2 - 4, 11, ok ? green : bad ? red : withAlpha(v.th.text, 0.12));
    label(v, ok ? '✓' : bad ? '✗' : String(i), x + 11, cy + rh / 2 - 3.5, { size: 13, weight: 750, align: 'center', color: ok || bad ? (v.th.dark ? '#10161f' : '#ffffff') : v.th.muted });
    const name = v.hide ? T(v, `Schritt ${i}: ?`, `Step ${i}: ?`) : loc(v, STEP[i]!.name);
    label(v, name, x + 30, cy + rh / 2 - 4, { size: fit(v, name, 15, w - 32, ok ? 650 : 500), weight: ok ? 650 : 500, color: ok || bad ? v.th.text : v.th.muted });
    cy += rh;
  }
  cy += 6;
  const low = b.y + b.h - 36;
  const say = v.hide
    ? T(v, 'Was ist hier geschehen? Was käme als Nächstes?', 'What has happened here? What would come next?')
    : stuck
      ? pl
        ? T(v, 'Ohne Calcium entsteht kein Thrombin und kein Fibrin. Der lockere Pfropf hält nicht lange.', 'Without calcium no thrombin and no fibrin form. The loose plug does not hold for long.')
        : T(v, 'Ohne Blutplättchen fehlt der Pfropf. Die Wunde blutet weiter.', 'Without platelets there is no plug. The wound keeps bleeding.')
      : loc(v, STEP[done]!.why);
  cy += paragraph(v, say, x, cy, w, { size: f.narrow ? 14 : 15, maxH: Math.max(20, low - cy - 4) }) + 8;
  const ph = low - cy - 10;
  if (ph > 80 && done === STEPS) cover(v, 'pflaster', { x, y: cy, w, h: ph }, 9);
  meter(v, x, low, w, T(v, 'Blutaustritt', 'Blood loss'), v.hide ? '?' : flow === 0 ? T(v, 'keiner', 'none') : flow > 0.8 ? T(v, 'stark', 'strong') : flow > 0.3 ? T(v, 'weniger', 'less') : T(v, 'wenig', 'little'), v.hide ? null : flow, red);
}

/* ---------- Testkarte ---------- */
const SERUM = ['Anti-A', 'Anti-B', 'Anti-D'] as const;
function spot(v: PanelView, cx: number, cy: number, R: number, clump: boolean, dropped: boolean, seed: number): void {
  const g = v.g;
  disc(g, cx, cy, R + 4, v.th.dark ? '#cfd6de' : '#eef1f4');
  disc(g, cx, cy, R, dropped && clump ? '#ecc3ba' : '#c33a35');
  const rnd = seededRandom(seed);
  if (dropped && clump)
    for (let i = 0; i < 26; i++) {
      const a = rnd() * TAU;
      const d = Math.sqrt(rnd()) * R * 0.86;
      const s = R * (0.06 + rnd() * 0.12);
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const m = s * (0.7 + rnd() * 0.6);
        g.lineTo(cx + Math.cos(a) * d + Math.cos((k / 8) * TAU) * m, cy + Math.sin(a) * d + Math.sin((k / 8) * TAU) * m);
      }
      g.closePath();
      g.fillStyle = i % 3 ? '#a11f1f' : '#bd3029';
      g.fill();
    }
  else {
    const q = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    q.addColorStop(0, 'rgba(255,190,180,0.45)');
    q.addColorStop(0.5, 'rgba(255,120,110,0)');
    q.addColorStop(1, 'rgba(90,0,0,0.25)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.fill();
  }
}
export function drawTest(v: PanelView, r: Rect, sample: number, drops: string, tip: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.5);
  const red = v.th.series[1]!;
  const green = v.th.series[2]!;
  const real = SAMPLES[sample - 1] ?? 0;
  const p = GROUPS[real]!;
  const all = drops === '111';
  card(v, a, red);
  const y = cardTitle(v, a, all ? T(v, 'Lies das Ergebnis ab', 'Read the result') : T(v, 'Tippe ein Feld an, um Testflüssigkeit zuzugeben', 'Tap a field to add test liquid'), red, all ? undefined : T(v, 'Tippe ein Feld an', 'Tap a field'));
  const q: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - 10 - y };
  // Testkarte
  const ch = Math.min(q.h * (f.narrow ? 0.56 : 0.46), q.w * 0.5);
  const c: Rect = { x: q.x + 2, y: q.y + 2, w: q.w - 4, h: ch };
  roundRect(g, c.x, c.y, c.w, c.h, 12);
  g.fillStyle = v.th.dark ? '#e6e9ec' : '#ffffff';
  g.fill();
  g.strokeStyle = withAlpha('#33404f', 0.35);
  g.lineWidth = 1.5;
  g.stroke();
  label(v, `${T(v, 'Probe', 'Sample')} ${sample}`, c.x + 14, c.y + 16, { size: 13.5, weight: 650, color: '#3a4654' });
  const R = Math.min(c.w / 7.4, (c.h - 62) / 2);
  for (let i = 0; i < 3; i++) {
    const cx = c.x + (c.w * (i + 0.5)) / 3;
    const cy = c.y + 30 + R + 4;
    spot(v, cx, cy, R, clumps(p, i), drops[i] === '1', i + 3);
    label(v, SERUM[i]!, cx, c.y + c.h - 15, { size: 14.5, weight: 700, align: 'center', color: [MARK.A, MARK.B, MARK.D][i]! });
    if (drops[i] !== '1') {
      disc(g, cx + R * 0.7, cy - R * 0.7, 11, '#2456c8');
      label(v, '+', cx + R * 0.7, cy - R * 0.7, { size: 17, weight: 750, align: 'center', color: '#ffffff' });
    }
    v.hit(`tropf-${i}`, { x: cx - c.w / 6, y: c.y + 24, w: c.w / 3, h: c.h - 24 }, SERUM[i]!);
  }
  // darunter die Zellen in der Lupe
  const zy = c.y + c.h + 10;
  const z: Rect = { x: q.x + 2, y: zy, w: q.w - 4, h: q.y + q.h - zy };
  const solved = all && tip === real && !v.hide;
  const list = marksOf(p);
  clipBox(v, z, () => {
    g.fillStyle = v.th.dark ? '#3a3423' : '#fbf1d6';
    g.fillRect(z.x, z.y, z.w, z.h);
    const s = Math.min(z.h * 0.24, z.w / 9.5);
    const pos = [0.13, 0.375, 0.62, 0.865].map((u, i) => ({ x: z.x + z.w * u, y: z.y + (z.h - 30) * (i % 2 ? 0.62 : 0.4) }));
    pos.forEach((c, i) => redCell(v, c.x, c.y, s, solved ? list : [], i * 0.4));
    if (solved && list.length)
      for (let i = 0; i < 3; i++)
        for (const side of [-1, 1]) {
          const [m, n] = [pos[i]!, pos[i + 1]!];
          antibody(g, (m.x + n.x) / 2, (m.y + n.y) / 2 + side * s * 0.42, side * 0.5, Math.max(6, s * 0.17), list[(i + (side > 0 ? 1 : 0)) % list.length]!);
        }
  });
  const note = solved ? (list.length ? T(v, 'Antikörper verbinden die Zellen', 'antibodies link the cells') : T(v, 'kein Merkmal, keine Verklumpung', 'no marker, no clumping')) : T(v, 'Welche Merkmale tragen diese Zellen?', 'Which markers do these cells carry?');
  plate(v, { x: z.x + 8, y: z.y + z.h - 32, w: Math.min(z.w - 16, 290), h: 24 }, note, v.th.muted, 13);

  card(v, b, tip >= 0 && !v.hide ? (tip === real ? green : red) : undefined);
  const y1 = cardTitle(v, b, T(v, 'Welche Blutgruppe ist das?', 'Which blood group is this?'), v.th.series[0]!);
  const [x, w] = [b.x + 14, b.w - 28];
  const chips = GROUPS.map((k, i) => ({ id: `tipp-${i}`, name: L(groupName(k), groupName(k)), on: tip === i, color: tip === i && !v.hide && all ? (i === real ? green : red) : v.th.series[0]! }));
  let cy = y1 + chipRow(v, x, y1, w, chips, 4) + 14;
  for (let i = 0; i < 3; i++) {
    const on = drops[i] === '1';
    const text = v.hide ? '?' : !on ? '–' : clumps(p, i) ? T(v, 'verklumpt', 'clumped') : T(v, 'bleibt glatt', 'stays smooth');
    disc(g, x + 7, cy, 6, [MARK.A, MARK.B, MARK.D][i]!);
    label(v, SERUM[i]!, x + 20, cy, { size: 15 });
    label(v, text, x + w, cy, { size: 15, weight: 650, align: 'right' });
    cy += 23;
  }
  cy += 2;
  const say =
    tip < 0
      ? T(v, 'Verklumpt das Blut mit Anti-A, tragen die Zellen das Merkmal A. Genauso ist es mit B und D. D bedeutet Rhesus-positiv.', 'If the blood clumps with anti-A, the cells carry marker A. It is the same with B and D. D means Rhesus positive.')
      : !all
        ? T(v, 'Gib erst alle drei Testflüssigkeiten zu.', 'First add all three test liquids.')
        : v.hide
          ? T(v, 'Begründe deine Wahl mit den drei Feldern.', 'Justify your choice with the three fields.')
          : tip === real
            ? T(v, `Richtig, ${groupName(p)}. Im Plasma schwimmen ${p.a && p.b ? 'weder Anti-A noch Anti-B' : p.a ? 'Anti-B' : p.b ? 'Anti-A' : 'Anti-A und Anti-B'}.`, `Correct, ${groupName(p)}. The plasma contains ${p.a && p.b ? 'neither anti-A nor anti-B' : p.a ? 'anti-B' : p.b ? 'anti-A' : 'anti-A and anti-B'}.`)
            : T(v, 'Das passt nicht. Nur verklumpte Felder zeigen ein Merkmal an.', 'That does not fit. Only clumped fields show a marker.');
  cy += paragraph(v, say, x, cy, w, { size: f.narrow ? 14 : 15, maxH: f.narrow ? 66 : 110 }) + 12;
  const keys = (['A', 'B', 'D'] as const).map((k) => ({ icon: (ix: number, iy: number) => marker(g, ix - 6, iy, 0, 7, k), text: T(v, `Merkmal ${k}`, `marker ${k}`) }));
  const lh = legend(v, keys, x, 0, w, false);
  if (b.y + b.h - cy > lh + 8) legend(v, keys, x, b.y + b.h - lh - 10, w);
  const ph = b.y + b.h - lh - 22 - cy;
  if (ph > 110) photo(v, 'blutroehrchen', { x, y: cy, w, h: ph });
}

/* ---------- Spenden ---------- */
export function drawGive(v: PanelView, r: Rect, e: number, k: number, kind: Kind): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.5);
  const red = v.th.series[1]!;
  const green = v.th.series[2]!;
  const blue = v.th.series[0]!;
  const to = GROUPS[e]!;
  const from = GROUPS[k]!;
  const bad = conflicts(to, from, kind) as Mark[];
  const ok = bad.length === 0;
  const tone = v.hide ? blue : ok ? green : red;
  card(v, a, tone);
  const y = cardTitle(v, a, v.hide ? T(v, 'Verträgt sich das?', 'Is this compatible?') : ok ? T(v, 'Verträglich', 'Compatible') : T(v, 'Unverträglich: Zellen verklumpen', 'Not compatible: cells clump'), tone);
  const q: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - 10 - y };
  // Beutel links, Blut des Empfängers in der Lupe rechts
  const bw = Math.min(q.w * 0.39, q.h * 0.7);
  const bh = (bw * 512) / 384;
  const bag: Rect = { x: q.x, y: q.y + (q.h - bh) / 2, w: bw, h: bh };
  const img = v.image('blutbeutel');
  if (img) {
    g.drawImage(img, bag.x, bag.y, bag.w, bag.h);
    if (kind === 'plasma') {
      // nur der Inhalt wird gelb, die Hülle bleibt, wie sie ist
      g.save();
      roundRect(g, bag.x + bag.w * 0.1, bag.y + bag.h * 0.285, bag.w * 0.6, bag.h * 0.59, bag.w * 0.05);
      g.clip();
      g.filter = 'hue-rotate(48deg) brightness(2.1) saturate(0.85)';
      g.drawImage(img, bag.x, bag.y, bag.w, bag.h);
      g.restore();
    }
  }
  const lx = bag.x + bag.w * 0.397;
  const ly = bag.y + bag.h * 0.58;
  label(v, groupName(from), lx, ly - bag.h * 0.03, { size: bag.w * 0.15, weight: 800, align: 'center', color: '#1c2430' });
  const sort = kind === 'zellen' ? T(v, 'Blutzellen', 'blood cells') : T(v, 'Plasma', 'plasma');
  label(v, sort, lx, ly + bag.h * 0.065, { size: fit(v, sort, 13, bag.w * 0.46), weight: 600, align: 'center', color: '#3a4654' });
  const R = Math.min((q.w - bw) * 0.485, q.h * 0.46);
  const cx = q.x + q.w - R - 4;
  const cy = q.y + q.h * 0.5;
  // fremde Zellen (bei Plasma die eigenen) und die Antikörper, die auf sie treffen
  const cellsOf = kind === 'zellen' ? from : to;
  const plasmaOf = kind === 'zellen' ? to : from;
  const anti: Mark[] = [...(!plasmaOf.a ? (['A'] as const) : []), ...(!plasmaOf.b ? (['B'] as const) : []), ...(kind === 'zellen' && bad.includes('D') ? (['D'] as const) : [])];
  zoomCircle(v, cx, cy, R, (box) => {
    g.fillStyle = v.th.dark ? '#3d3722' : '#fbf0cf';
    g.fillRect(box.x, box.y, box.w, box.h);
    const clump = !ok && !v.hide;
    const s = R * 0.19;
    const spots: readonly (readonly [number, number])[] = clump
      ? [
          [-0.26, -0.28],
          [0.25, -0.3],
          [-0.5, 0.1],
          [0, 0.1],
          [0.5, 0.08],
          [-0.26, 0.48],
          [0.26, 0.47],
        ]
      : [
          [-0.52, -0.42],
          [0.06, -0.62],
          [0.58, -0.3],
          [-0.02, -0.02],
          [-0.6, 0.28],
          [0.56, 0.36],
          [-0.06, 0.6],
        ];
    spots.forEach(([ux, uy], i) => redCell(v, cx + ux * R, cy + uy * R, s, marksOf(cellsOf), i * 0.7));
    if (v.hide) return;
    const n = anti.length ? (clump ? 9 : 8) : 0;
    const wob = v.still ? 0 : v.time;
    for (let i = 0; i < n; i++) {
      // bei Unverträglichkeit sitzen Antikörper zwischen den Zellen, sonst schwimmen sie frei
      const kindOf = clump ? bad[i % bad.length]! : anti[i % anti.length]!;
      const pos = clump
        ? ([
            [0, -0.3],
            [-0.38, -0.08],
            [0.38, -0.1],
            [-0.14, -0.1],
            [0.14, -0.1],
            [-0.25, 0.11],
            [0.25, 0.1],
            [-0.13, 0.3],
            [0.13, 0.3],
          ][i]! as [number, number])
        : ([
            [-0.22, -0.3],
            [0.33, -0.45],
            [0.3, 0.06],
            [-0.32, 0.1],
            [-0.34, 0.55],
            [0.26, 0.5],
            [0.76, 0.05],
            [-0.78, -0.08],
          ][i]! as [number, number]);
      antibody(g, cx + pos[0] * R, cy + pos[1] * R + (clump ? 0 : Math.sin(wob + i) * 4), clump ? i * 1.1 : i * 0.9 + wob * 0.15, R * 0.06, kindOf);
    }
  });
  plate(v, { x: cx - R * 0.8, y: cy + R - 18, w: R * 1.6, h: 24 }, T(v, `im Körper von ${groupName(to)}`, `in the body of ${groupName(to)}`), v.th.muted, 13);

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Empfänger', 'Recipient'), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  const row = (id: string, sel: number, color: string) => GROUPS.map((n, i) => ({ id: `${id}-${i}`, name: L(groupName(n), groupName(n)), on: sel === i, color }));
  const cols = f.narrow ? 8 : 4;
  let ty = y1 + chipRow(v, x, y1, w, row('emp', e, blue), cols) + 10;
  label(v, T(v, 'Konserve', 'Blood bag'), x, ty + 4, { size: 16, weight: 700 });
  ty += 20;
  ty += chipRow(v, x, ty, w, row('kon', k, red), cols) + 4;
  ty +=
    chipRow(
      v,
      x,
      ty,
      w,
      [
        { id: 'art-zellen', name: L('Blutzellen', 'Blood cells'), on: kind === 'zellen', color: v.th.series[4]! },
        { id: 'art-plasma', name: L('Plasma', 'Plasma'), on: kind === 'plasma', color: v.th.series[4]! },
      ],
      2,
    ) + 10;
  const list = bad.join(T(v, ' und ', ' and '));
  const say = v.hide
    ? T(v, 'Vergleiche die Merkmale der Zellen mit den Antikörpern im Plasma.', 'Compare the markers on the cells with the antibodies in the plasma.')
    : ok
      ? kind === 'zellen'
        ? T(v, 'Die fremden Zellen tragen kein Merkmal, das dem Empfänger fehlt.', 'The donated cells carry no marker that the recipient lacks.')
        : T(v, 'Im Spenderplasma ist kein Antikörper gegen die Zellen des Empfängers.', 'The donated plasma has no antibody against the recipient’s cells.')
      : kind === 'zellen'
        ? T(v, `Den eigenen Zellen fehlt ${list}. Antikörper dagegen verbinden die fremden Zellen.${list === 'D' ? ' Anti-D entsteht erst nach einem ersten Kontakt.' : ''}`, `The recipient’s own cells lack ${list}. Antibodies against it link the donated cells.${list === 'D' ? ' Anti-D only forms after a first contact.' : ''}`)
        : T(v, `Das Spenderplasma enthält Antikörper gegen ${list}. Sie greifen die Zellen des Empfängers an.`, `The donated plasma contains antibodies against ${list}. They attack the recipient’s cells.`);
  const low = b.y + b.h - 38;
  paragraph(v, say, x, ty, w, { size: f.narrow ? 14 : 15, maxH: low - ty - 4 });
  const d = donors(to, kind);
  meter(v, x, low, w, f.narrow ? T(v, 'passende Spender', 'suitable donors') : T(v, 'passende Spender in Mitteleuropa', 'suitable donors in central Europe'), v.hide ? '?' : `${num(d, v.lang, d < 10 ? 1 : 0)} %`, v.hide ? null : d / 100, green);
}

/* ---------- Aufgabenbilder ---------- */
export type TaskFigure = { pics?: readonly string[]; group?: number; cell?: number };
export function drawTaskPic(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  if (f.group !== undefined) {
    const p = GROUPS[f.group]!;
    const R = Math.min(r.w / 7.6, r.h * 0.34);
    for (let i = 0; i < 3; i++) {
      const cx = r.x + (r.w * (i + 0.5)) / 3;
      spot(v, cx, r.y + r.h * 0.44, R, clumps(p, i), true, i + 3);
      label(v, SERUM[i]!, cx, r.y + r.h * 0.44 + R + 20, { size: 14.5, weight: 700, align: 'center', color: [MARK.A, MARK.B, MARK.D][i]! });
    }
  } else if (f.cell !== undefined) {
    const p = GROUPS[f.cell]!;
    const R = Math.min(r.h * 0.27, r.w * 0.2);
    const [x, y] = [r.x + r.w / 2, r.y + r.h * 0.44];
    redCell(v, x, y, R, marksOf(p), 0.3);
    label(v, `${T(v, 'Zelle der Gruppe', 'cell of group')} ${abo(p)}`, x, y + R + 30, { size: 14.5, weight: 650, align: 'center' });
  } else photoRow(v, r, f.pics ?? []);
}
