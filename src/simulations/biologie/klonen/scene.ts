/** Ansichten: Pflanzen vermehren sich, Klonschaf, Vergleich, künstliche Befruchtung, Abwägen. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chipRow, fit, frame, L, label, loc, paragraph, photo, photoRow, plate, slider, split, T, zoomCircle, type BiText, type PanelView } from '../../../sim-core/bio';
import { arrow, bean, bolt, breedColor, cell, chromosomes, disc, embryo, holder, needle, nucleus, sheep, sperm, TAU } from './draw';
import { bed, cellsAt, count, DAYS, DOLLY, FACTOR, falls, fertilised, lamb, lean, PRONUCLEI, ROUNDS, shared, SHOWN, STEPS, tipOk, weightAt } from './model';

export type Put = (x: Record<string, number | string | boolean>) => void;
const size = (f: { narrow: boolean }): number => (f.narrow ? 14 : 15);
/** Absatz unten in einer Karte, mit der verbleibenden Höhe */
const say = (v: PanelView, b: Rect, text: string, x: number, y: number, w: number, px: number, weight?: number): number => (b.y + b.h - y > 24 ? paragraph(v, text, x, y, w, { size: px, weight, maxH: b.y + b.h - y - 8 }) : 0);

/** Ablauf als antippbare Liste, wenn unten in der Karte Platz ist */
function plan(v: PanelView, b: Rect, y: number, names: readonly BiText[], at: number, key: string): void {
  const g = v.g;
  const rh = Math.min(32, (b.y + b.h - 10 - y) / names.length);
  if (rh < 25) return;
  const top = b.y + b.h - 8 - rh * names.length;
  const blue = v.th.series[0]!;
  g.strokeStyle = withAlpha(v.th.text, 0.2);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(b.x + 26, top + rh / 2);
  g.lineTo(b.x + 26, top + rh * (names.length - 0.5));
  g.stroke();
  names.forEach((n, i) => {
    const cy = top + rh * (i + 0.5);
    disc(v, b.x + 26, cy, 10, i <= at ? blue : v.th.bg, i <= at ? blue : withAlpha(v.th.text, 0.35), 1.5);
    label(v, String(i + 1), b.x + 26, cy + 0.5, { size: 12, weight: 700, align: 'center', color: i <= at ? '#ffffff' : v.th.muted });
    const t = loc(v, n);
    label(v, t, b.x + 46, cy, { size: fit(v, t, 14, b.w - 62, i === at ? 700 : 400), weight: i === at ? 700 : 400, color: i === at ? undefined : v.th.muted });
    v.hit(`${key}-${i}`, { x: b.x + 10, y: cy - rh / 2, w: b.w - 20, h: rh }, t);
  });
}

/* ---------- Pflanzen vermehren sich ---------- */
const KIND = [
  { name: L('Ausläufer', 'Runners'), pic: 'erdbeer-auslaeufer', unit: L('Erdbeerpflanzen', 'strawberry plants'), text: L('Die Erdbeere bildet lange Triebe. An ihren Enden wachsen neue Pflanzen, ganz ohne Samen.', 'The strawberry grows long shoots. New plants grow at their ends, without any seeds.') },
  { name: L('Knolle', 'Tuber'), pic: 'kartoffel-keime', unit: L('Kartoffelknollen', 'potato tubers'), text: L('Aus jedem Auge der Knolle kann ein Trieb wachsen. Im Boden entstehen daran viele neue Knollen.', 'A shoot can grow from each eye of the tuber. Many new tubers form on it in the soil.') },
  { name: L('Gewebekultur', 'Tissue culture'), pic: 'gewebekultur', unit: L('Gläser', 'jars'), text: L('Im Labor wachsen winzige Pflanzenstücke auf Nährboden. Jedes Glas wird auf neue Gläser verteilt.', 'In the lab tiny pieces of plant grow on a nutrient medium. Each jar is divided among new jars.') },
] as const;
const typeColor = (v: PanelView, t: number): string => v.th.series[[0, 3, 4, 1, 5][t]!] ?? v.th.series[0]!;
/** Pflanze im Beet: Ausschnitt des Fotos, bei Erdbeeren nur die Mutterpflanze */
function crop(v: PanelView, kind: number, r: Rect): void {
  const img = v.image(KIND[kind]!.pic);
  if (!img) return disc(v, r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.3, '#3f8f45', '#1f5a28');
  const [sx, sy, sw, sh] = kind === 0 ? [0.04, 0.02, 0.6, 0.76] : [0, 0, 1, 1];
  const [iw, ih] = [img.width * sw, img.height * sh];
  const k = Math.min(r.w / iw, r.h / ih);
  v.g.drawImage(img, img.width * sx, img.height * sy, iw, ih, r.x + (r.w - iw * k) / 2, r.y + r.h - ih * k, iw * k, ih * k);
}
export function drawPlants(v: PanelView, r: Rect, kind: number, rounds: number, seeds: boolean, ill: boolean, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.48);
  const [blue, red, green] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  const N = count(kind, rounds);
  const types = bed(kind, rounds, seeds);
  const sick = ill ? types.filter(falls).length : 0;
  card(v, a, green);
  const y = cardTitle(v, a, kind === 2 ? T(v, 'Im Labor', 'In the lab') : T(v, 'Im Beet', 'In the bed'), green);
  const q: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - 38 - y };
  roundRect(g, q.x, q.y, q.w, q.h, 12);
  const soil = g.createLinearGradient(0, q.y, 0, q.y + q.h);
  soil.addColorStop(0, kind === 2 ? '#dfe7ee' : '#8a6446');
  soil.addColorStop(1, kind === 2 ? '#c3d0dc' : '#5f412b');
  g.fillStyle = soil;
  g.fill();
  if (kind !== 2) {
    const rnd = seededRandom(4);
    for (let i = 0; i < 90; i++) disc(v, q.x + 6 + rnd() * (q.w - 12), q.y + 6 + rnd() * (q.h - 12), 1 + rnd() * 1.8, i % 2 ? 'rgba(40,24,12,0.35)' : 'rgba(210,180,150,0.3)');
  }
  const n = types.length;
  // Spalten so wählen, dass die Kacheln möglichst groß werden
  let cols = 1;
  let best = 0;
  for (let c = 1; c <= n; c++) {
    const s = Math.min((q.w - 12) / c, (q.h - 10) / Math.ceil(n / c));
    if (s > best + 0.01) [best, cols] = [s, c];
  }
  const rows = Math.ceil(n / cols);
  const cw = (q.w - 12) / cols;
  const ch = (q.h - 10) / rows;
  types.forEach((t, i) => {
    const s = Math.min(cw, ch, 170);
    const cx = q.x + 6 + ((i % cols) + 0.5) * cw;
    const cy = q.y + 5 + (Math.floor(i / cols) + 0.5) * ch;
    const down = ill && falls(t);
    // Erbgut als farbiger Ring am Boden
    g.beginPath();
    g.ellipse(cx, cy + s * 0.37, s * 0.33, s * 0.065, 0, 0, TAU);
    g.fillStyle = typeColor(v, t);
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = Math.max(1, s * 0.018);
    g.stroke();
    g.save();
    if (down && !v.hide) g.globalAlpha = 0.34;
    crop(v, kind, { x: cx - s * 0.4, y: cy - s * 0.44, w: s * 0.8, h: s * 0.84 });
    g.restore();
    if (down && !v.hide) {
      const k = Math.max(2.5, s * 0.13);
      g.lineCap = 'round';
      for (const [c, w] of [['#ffffff', 0.62], ['#a11a1a', 0.34]] as const) {
        g.strokeStyle = c;
        g.lineWidth = k * w;
        g.beginPath();
        g.moveTo(cx - k, cy - k);
        g.lineTo(cx + k, cy + k);
        g.moveTo(cx + k, cy - k);
        g.lineTo(cx - k, cy + k);
        g.stroke();
      }
    }
  });
  const foot = N > SHOWN ? T(v, `Das Bild zeigt ${SHOWN} davon. Ringfarbe: Erbgut.`, `The picture shows ${SHOWN} of them. Ring colour: genes.`) : T(v, 'Gleiche Ringfarbe: gleiches Erbgut', 'Same ring colour: same genes');
  label(v, foot, a.x + a.w / 2, a.y + a.h - 19, { size: fit(v, foot, 13, a.w - 24), align: 'center', color: v.th.muted });

  card(v, b);
  const unit = loc(v, KIND[kind]!.unit);
  const num = v.hide ? '?' : v.fmt.num(N, 0);
  const y1 = cardTitle(v, b, rounds === 0 ? T(v, 'Eine Mutterpflanze', 'One mother plant') : `${num} ${unit}`, blue);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1 + chipRow(v, x, y1, w, KIND.map((k, i) => ({ id: `art-${i}`, name: k.name, on: i === kind, color: green })), 3) + 8;
  ty += chipRow(v, x, ty, w, [
    { id: 'samen-0', name: L('aus Teilen der Pflanze', 'from parts of the plant'), on: !seeds, color: blue },
    { id: 'samen-1', name: L('aus Samen', 'from seeds'), on: seeds, color: blue },
  ], 2) + 8;
  slider(v, { x, y: ty, w, h: 40 }, { id: 'g', text: T(v, 'Runden', 'Rounds'), value: String(rounds), min: 0, max: ROUNDS, x: rounds, color: blue, set: (k) => put({ g: Math.round(k) }) });
  ty += 46;
  ty += chipRow(v, x, ty, w, [{ id: 'krank', name: ill ? L('Krankheit beenden', 'End the disease') : L('Eine Krankheit kommt', 'A disease arrives'), on: ill, color: red }], 1) + 10;
  const room = b.y + b.h - ty;
  if (!f.narrow && room > 190) {
    photo(v, KIND[kind]!.pic, { x, y: ty, w, h: Math.min(room - 92, 130) });
    ty += Math.min(room - 92, 130) + 10;
  }
  const text = ill
    ? v.hide
      ? T(v, 'Welche Pflanzen werden krank? Achte auf die Ringfarben.', 'Which plants fall ill? Look at the ring colours.')
      : seeds
        ? T(v, `${sick} von ${n} gezeigten sind krank. Die Sämlinge haben verschiedenes Erbgut, darum bleiben viele gesund.`, `${sick} of ${n} shown are ill. The seedlings have different genes, so many stay healthy.`)
        : T(v, 'Alle werden krank. Sie haben dasselbe Erbgut wie die anfällige Mutterpflanze. Wäre sie widerstandsfähig, blieben alle gesund.', 'All fall ill. They have the same genes as the susceptible mother plant. If it were resistant, all would stay healthy.')
    : seeds
      ? T(v, 'Aus Samen wachsen Pflanzen mit neu gemischtem Erbgut. Jede ist ein wenig anders.', 'Plants with newly mixed genes grow from seeds. Each one is a little different.')
      : `${loc(v, KIND[kind]!.text)} ${T(v, `Im Modell werden aus 1 in jeder Runde ${FACTOR[kind]}. Alle sind Klone.`, `In the model 1 becomes ${FACTOR[kind]} in each round. All are clones.`)}`;
  say(v, b, text, x, ty, w, size(f));
}

/* ---------- Klonschaf ---------- */
const BREED = [L('weißer Kopf', 'white head'), L('schwarzer Kopf', 'black head')] as const;
const ROLE = [L('Zellkern', 'nucleus'), L('Eizelle', 'egg cell'), L('Leihmutter', 'surrogate')] as const;
const STEP = [
  { t: L('Drei Schafe wählen', 'Choose three sheep'), s: L('Tippe ein Schaf an, um die Rasse zu wechseln. Gib dann einen Tipp ab.', 'Tap a sheep to change its breed. Then make your guess.') },
  { t: L('Eizelle ohne Kern', 'Egg without nucleus'), s: L('Unter dem Mikroskop wird das Erbgut der Eizelle mit einer feinen Nadel abgesaugt.', 'Under the microscope the genetic material of the egg is drawn off with a fine needle.') },
  { t: L('Zellen verschmelzen', 'Fusing the cells'), s: L('Eine Körperzelle wird an die leere Eizelle gelegt. Ein kurzer Stromstoß verschmilzt beide.', 'A body cell is placed next to the empty egg. A short electric pulse fuses them.') },
  { t: L('Ein Embryo wächst', 'An embryo grows'), s: L('Die Zelle teilt sich wie nach einer Befruchtung. Jede Tochterzelle hat denselben Kern.', 'The cell divides as after fertilisation. Each daughter cell has the same nucleus.') },
  { t: L('In die Leihmutter', 'Into the surrogate'), s: L('Der Embryo kommt in die Gebärmutter der Leihmutter. Sie trägt das Lamm aus, gibt aber kein Erbgut weiter.', 'The embryo is placed in the womb of the surrogate. She carries the lamb but passes on no genes.') },
  { t: L('Ein Lamm wird geboren', 'A lamb is born'), s: L('', '') },
] as const;
export function drawSheep(v: PanelView, r: Rect, s: number, who: readonly [number, number, number], tip: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, s >= STEPS ? 0.47 : 0.54);
  const [blue, red, green, violet] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[4]!];
  card(v, a, violet);
  const y = cardTitle(v, a, T(v, 'Klonen durch Kernübertragung', 'Cloning by nuclear transfer'), violet);
  const cw = (a.w - 20) / 3;
  const ph = (a.y + a.h - y) * 0.36;
  who.forEach((breed, i) => {
    const q: Rect = { x: a.x + 10 + i * cw + 3, y, w: cw - 6, h: ph + 46 };
    roundRect(g, q.x, q.y, q.w, q.h, 10);
    const lit = i === 2 && s >= 4;
    g.fillStyle = withAlpha(lit ? green : v.th.text, lit ? 0.12 : 0.045);
    g.fill();
    if (lit) {
      g.strokeStyle = green;
      g.lineWidth = 2;
      g.stroke();
    }
    sheep(v, breed, { x: q.x + 4, y: q.y + 4, w: q.w - 8, h: ph - 4 });
    const name = loc(v, ROLE[i]!);
    label(v, name, q.x + q.w / 2, q.y + ph + 13, { size: fit(v, name, 13, q.w - 6, 650), weight: 650, align: 'center' });
    const br = loc(v, BREED[breed]!);
    label(v, br, q.x + q.w / 2, q.y + ph + 31, { size: fit(v, br, 12, q.w - 6), align: 'center', color: v.th.muted });
    v.hit(`tier-${i}`, q, `${name}: ${br}`);
  });
  const top = y + ph + 54;
  const R = Math.min(cw * 0.4, (a.y + a.h - top - 30) / 2);
  const cy = Math.min(top + Math.max(R + 2, (a.y + a.h - top) * 0.46), a.y + a.h - R - 25);
  const X = [0, 1, 2].map((i) => a.x + 10 + (i + 0.5) * cw);
  const nuc = breedColor(v, who[0]);
  const mito = (k: number) => (who[k] ? '#c98a3c' : '#8fb3d9');
  // Körperzelle
  if (s < 2) cell(v, X[0]!, cy, R * 0.72, { nuc, mito: mito(0) });
  else {
    g.setLineDash([5, 5]);
    disc(v, X[0]!, cy, R * 0.66, withAlpha(v.th.text, 0.03), withAlpha(v.th.muted, 0.6));
    g.setLineDash([]);
  }
  // Eizelle
  if (s === 0) cell(v, X[1]!, cy, R, { nuc: breedColor(v, who[1]), egg: true, mito: mito(1), at: [0.1, -0.1] });
  else if (s === 1) {
    holder(v, X[1]! - R * 0.98, cy, R * 0.5, R * 0.6);
    cell(v, X[1]!, cy, R, { egg: true, mito: mito(1) });
    needle(v, X[1]! + R * 0.3, cy, R * 1.05, R * 0.3, -0.25);
    nucleus(v, X[1]! + R * 1, cy - R * 0.18, R * 0.12, breedColor(v, who[1]));
  } else if (s === 2) {
    cell(v, X[1]!, cy, R, { egg: true, mito: mito(1) });
    cell(v, X[1]! - R * 0.5, cy - R * 0.12, R * 0.3, { nuc, mito: mito(0) });
    bolt(v, X[1]! + R * 0.45, cy - R * 0.1, R * 0.42);
  } else cell(v, X[1]!, cy, R, { nuc, egg: true, mito: mito(1) });
  // Ergebnis
  const born = lamb(...who);
  if (s >= STEPS && !v.hide) sheep(v, born, { x: X[2]! - cw * 0.44, y: cy - R * 0.95, w: cw * 0.88, h: R * 1.8 });
  else if (s >= 3 && s < STEPS) embryo(v, X[2]!, cy, R * 0.9, s === 3 ? 8 : 100, [nuc]);
  else {
    g.setLineDash([5, 5]);
    disc(v, X[2]!, cy, R * 0.9, withAlpha(v.th.text, 0.03), withAlpha(v.th.muted, 0.6));
    g.setLineDash([]);
    label(v, '?', X[2]!, cy, { size: R * 0.8, weight: 750, align: 'center', color: violet });
  }
  arrow(v, X[0]! + R * 0.86, cy, X[1]! - R * (s === 1 ? 1.52 : 1.08), cy, v.th.muted);
  arrow(v, X[1]! + R * (s === 1 ? 1.4 : 1.1), cy, X[2]! - R * 1.02, cy, v.th.muted);
  const under = [T(v, 'Körperzelle', 'body cell'), T(v, 'Eizelle', 'egg cell'), s >= STEPS ? (v.hide ? '?' : T(v, 'Klon, ausgewachsen', 'clone, full-grown')) : s === 4 ? T(v, 'Embryo, einige Tage', 'embryo, a few days') : s === 3 ? 'Embryo' : T(v, 'Lamm', 'lamb')];
  under.forEach((t, i) => label(v, s === 3 && i === 2 ? T(v, 'Embryo', 'embryo') : t, X[i]!, cy + R + 14, { size: fit(v, t, 13, cw - 4), align: 'center' }));

  const ok = tip === '' ? null : Number(tip) === born;
  const done = s >= STEPS && !v.hide;
  card(v, b, done && ok !== null ? (ok ? green : red) : undefined);
  const y1 = cardTitle(v, b, `${s + 1}/${STEPS + 1} · ${loc(v, STEP[s]!.t)}`, blue);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1;
  if (s < STEPS) ty += say(v, b, loc(v, STEP[s]!.s), x, ty, w, size(f)) + 12;
  label(v, T(v, 'Dein Tipp: Das Lamm bekommt später …', 'Your guess: the lamb will later have …'), x, ty + 8, { size: fit(v, T(v, 'Dein Tipp: Das Lamm bekommt später …', 'Your guess: the lamb will later have …'), 14, w, 650), weight: 650 });
  ty += 22;
  ty += chipRow(v, x, ty, w, BREED.map((n, i) => ({ id: `tipp-${i}`, name: L(`${n.de === 'weißer Kopf' ? 'einen weißen Kopf' : 'einen schwarzen Kopf'}`, `a ${n.en}`), on: tip === String(i), color: breedColor(v, i) })), 2) + 12;
  if (s < STEPS) return plan(v, b, ty, STEP.map((q) => q.t), s, 'schritt');
  if (v.hide) {
    say(v, b, T(v, 'Begründe deinen Tipp: Woher kommt das Erbgut im Kern?', 'Give reasons for your guess: where does the genetic material in the nucleus come from?'), x, ty, w, size(f));
    return;
  }
  if (ok !== null) ty += say(v, b, ok ? T(v, 'Richtig getippt.', 'Correct guess.') : T(v, 'Der Tipp stimmt nicht.', 'The guess is not correct.'), x, ty, w, size(f), 700) + 6;
  ty += say(v, b, T(v, 'Das Aussehen folgt dem Kern der Körperzelle. Die Mitochondrien stammen fast alle aus der Eizelle. Auch ein Klon beginnt als Embryo und wird als Lamm geboren.', 'The looks follow the nucleus of the body cell. Nearly all mitochondria come from the egg cell. A clone, too, starts as an embryo and is born as a lamb.'), x, ty, w, size(f)) + 8;
  say(v, b, T(v, `Beim Schaf Dolly (1996) führten ${DOLLY.transfers} Übertragungen zu ${DOLLY.embryos} Embryonen und einem Lamm.`, `With the sheep Dolly (1996), ${DOLLY.transfers} transfers led to ${DOLLY.embryos} embryos and one lamb.`), x, ty, w, size(f));
}

/* ---------- Gleich oder nicht? ---------- */
export const PAIR = [L('Klon und Vorbild', 'Clone and original'), L('Eineiige Zwillinge', 'Identical twins'), L('Geschwister', 'Siblings')] as const;
const ROW = [L('Erbgut im Zellkern', 'Genes in the nucleus'), L('Erbgut der Mitochondrien', 'Genes of the mitochondria'), L('Mutterleib und Geburt', 'Womb and birth')] as const;
const BORN = [
  [L('früher geboren', 'born earlier'), L('später, aus Leihmutter', 'later, from surrogate')],
  [L('zusammen im Mutterleib', 'together in the womb'), L('zusammen im Mutterleib', 'together in the womb')],
  [L('früher geboren', 'born earlier'), L('später geboren', 'born later')],
] as const;
const PAIR_WHY = [
  L('Der Kern ist gleich. Eizelle, Mutterleib und Umwelt sind andere. Ein Klon ist daher sehr ähnlich, aber keine genaue Kopie.', 'The nucleus is the same. Egg cell, womb and environment are different. So a clone is very similar but no exact copy.'),
  L('Eineiige Zwillinge entstehen aus einer befruchteten Eizelle. Sie sind von Natur aus Klone voneinander.', 'Identical twins come from one fertilised egg. They are natural clones of each other.'),
  L('Geschwister teilen im Mittel die Hälfte der Unterschiede im Erbgut. Die Mitochondrien stammen von derselben Mutter.', 'Siblings share on average half of the genetic variants. Their mitochondria come from the same mother.'),
] as const;
export function drawPair(v: PanelView, r: Rect, pair: number): void {
  const g = v.g;
  const small = r.h < 300;
  const hw = r.w / 2;
  for (const who of [0, 1]) {
    const x = r.x + who * hw;
    const q: Rect = { x: x + 4, y: r.y, w: hw - 8, h: r.h };
    roundRect(g, q.x, q.y, q.w, q.h, 10);
    g.fillStyle = withAlpha(v.th.text, 0.045);
    g.fill();
    const h1 = q.h * 0.36;
    // der Klon und das jüngere Geschwister sind noch kleiner
    const k = who === 1 && pair !== 1 ? 0.68 : 1;
    sheep(v, 0, { x: q.x + 6 + (q.w - 12) * (1 - k) * 0.5, y: q.y + 6 + (h1 - 6) * (1 - k), w: (q.w - 12) * k, h: (h1 - 6) * k });
    chromosomes(v, { x: q.x + 6, y: q.y + h1 + 8, w: q.w - 12, h: q.h * 0.3 }, pair, who);
    if (q.w > 130 && !small) {
      const t1 = T(v, 'Chromosomen', 'chromosomes');
      const t2 = T(v, 'Mitochondrien', 'mitochondria');
      label(v, t1, q.x + q.w / 2, q.y + h1 + 14, { size: fit(v, t1, 13, q.w - 8), align: 'center', color: v.th.muted });
      label(v, t2, q.x + q.w / 2, q.y + h1 + q.h * 0.34, { size: fit(v, t2, 13, q.w - 8), align: 'center', color: v.th.muted });
    }
    const my = q.y + h1 + 8 + q.h * 0.3 + q.h * 0.1;
    const color = pair === 0 && who === 1 ? '#c98a3c' : '#8fb3d9';
    const s = Math.min(11, q.h * 0.035 + 2);
    for (let i = 0; i < 5; i++) bean(v, q.x + q.w * (0.18 + i * 0.16), my + (i % 2 ? 4 : -4), s, i * 0.7, color);
    const t = loc(v, BORN[pair]![who]!);
    label(v, t, q.x + q.w / 2, q.y + q.h - (small ? 13 : 20), { size: fit(v, t, 13, q.w - 8), align: 'center' });
  }
}
export function drawSame(v: PanelView, r: Rect, pair: number, tips: string): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.55, 0.48);
  const [blue, red, green, violet] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[4]!];
  card(v, a, violet);
  const y = cardTitle(v, a, loc(v, PAIR[pair]!), violet);
  drawPair(v, { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 10 - y }, pair);
  const marks = [0, 1, 2].map((i) => tipOk(tips, pair, i));
  const all = marks.every((m) => m !== null);
  const right = marks.filter((m) => m === true).length;
  card(v, b, v.hide || !all ? undefined : right === 3 ? green : red);
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Gleich oder verschieden?', 'Same or different?') : T(v, `Gleich oder verschieden? ${right} von 3`, `Same or different? ${right} of 3`), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1 + chipRow(v, x, y1, w, [L('Klon', 'Clone'), L('Zwillinge', 'Twins'), L('Geschwister', 'Siblings')].map((name, i) => ({ id: `paar-${i}`, name, on: pair === i, color: violet })), 3) + 10;
  ROW.forEach((name, i) => {
    label(v, loc(v, name), x, ty + 8, { size: fit(v, loc(v, name), 14, w, 600), weight: 600 });
    const m = v.hide ? null : marks[i];
    const col = m === true ? green : m === false ? red : blue;
    const sign = m === true ? ' ✓' : m === false ? ' ✗' : '';
    const key = tips[i];
    ty += 20;
    ty += chipRow(v, x, ty, w, [
      { id: `gl-${i}g`, name: L(`gleich${key === 'g' ? sign : ''}`, `same${key === 'g' ? sign : ''}`), on: key === 'g', color: col },
      { id: `gl-${i}v`, name: L(`verschieden${key === 'v' ? sign : ''}`, `different${key === 'v' ? sign : ''}`), on: key === 'v', color: col },
    ], 2) + 8;
  });
  ty += 2;
  if (!v.hide && all && right === 3) ty += say(v, b, loc(v, PAIR_WHY[pair]!), x, ty, w, size(f)) + 8;
  else say(v, b, T(v, 'Vergleiche die Farben in beiden Feldern.', 'Compare the colours in both panels.'), x, ty, w, size(f));
  if (!v.hide && all && right === 3 && pair === 2) say(v, b, T(v, `Im Bild stimmen ${shared(2)} von 6 Chromosomen überein.`, `In the picture ${shared(2)} of 6 chromosomes match.`), x, ty, w, size(f));
}

/* ---------- Künstliche Befruchtung ---------- */
const IVF = [
  { t: L('Eizellen gewinnen', 'Collecting egg cells'), s: L('Hormone lassen mehrere Eizellen gleichzeitig reifen. Eine Ärztin oder ein Arzt entnimmt sie mit einer feinen Nadel.', 'Hormones let several egg cells mature at the same time. A doctor collects them with a fine needle.') },
  { t: L('Ei- und Samenzelle treffen sich', 'Egg and sperm meet'), s: L('', '') },
  { t: L('Hat es geklappt?', 'Did it work?'), s: L('Am nächsten Tag zeigt das Mikroskop: Befruchtet ist eine Eizelle mit genau zwei Vorkernen. Einer stammt von der Eizelle, einer von der Samenzelle.', 'The next day the microscope shows: a fertilised egg has exactly two pronuclei. One comes from the egg, one from the sperm.') },
  { t: L('Der Embryo wächst', 'The embryo grows'), s: L('', '') },
  { t: L('In die Gebärmutter', 'Into the womb'), s: L('Ein dünner Schlauch bringt meist einen Embryo in die Gebärmutter. Nistet er sich ein, beginnt eine Schwangerschaft. Das klappt nicht immer.', 'A thin tube brings usually one embryo into the womb. If it implants, a pregnancy begins. This does not always work.') },
] as const;
/** Farben des Erbguts von Ei- und Samenzelle */
const two = (v: PanelView): [string, string] => [v.th.series[1]!, v.th.series[0]!];
export function eggAt(v: PanelView, x: number, y: number, r: number, pro: number): void {
  const [her, his] = two(v);
  cell(v, x, y, r, { egg: true, mito: '#d9b76a' });
  const spots = pro === 1 ? [[0, 0]] : [[-0.16, 0.02], [0.18, -0.04]];
  for (let i = 0; i < pro; i++) nucleus(v, x + spots[i]![0]! * r, y + spots[i]![1]! * r, r * 0.15, i ? his : her);
}
export function drawIvf(v: PanelView, r: Rect, s: number, needleWay: boolean, pickEgg: number, day: number, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.5);
  const [blue, red, green, violet] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[4]!];
  const [her, his] = two(v);
  card(v, a, blue);
  const y = cardTitle(v, a, s === 4 ? T(v, 'Gebärmutter (Schema)', 'Womb (diagram)') : T(v, 'Blick durch das Mikroskop', 'View through the microscope'), blue);
  const h = a.y + a.h - 10 - y;
  const cx = a.x + a.w / 2;
  const cy = y + h / 2;
  const R = Math.min(h / 2 - 2, a.w / 2 - 14);
  const time = v.still ? 0 : v.time;
  if (s < 4)
    zoomCircle(v, cx, cy, R, (box) => {
      const bg = g.createRadialGradient(cx, cy, R * 0.2, cx, cy, R);
      bg.addColorStop(0, '#eef1f2');
      bg.addColorStop(1, '#bcc6ca');
      g.fillStyle = bg;
      g.fillRect(box.x, box.y, box.w, box.h);
      const e = R * 0.36;
      const three = [[-0.44, -0.3], [0.46, -0.26], [0, 0.46]] as const;
      if (s === 0) for (const [ux, uy] of three) cell(v, cx + ux * R, cy + uy * R, e, { nuc: her, egg: true, mito: '#d9b76a', at: [0.3, -0.3] });
      else if (s === 1 && !needleWay) {
        cell(v, cx, cy, R * 0.44, { nuc: her, egg: true, mito: '#d9b76a', at: [0.2, -0.1] });
        const rnd = seededRandom(8);
        for (let i = 0; i < 16; i++) {
          const q = (i / 16) * TAU + rnd() * 0.3;
          const d = R * (0.52 + 0.4 * ((rnd() + time * 0.05) % 1));
          sperm(v, cx + Math.cos(q) * d, cy + Math.sin(q) * d, R * 0.032, q + Math.PI, his, time * 9 + i);
        }
      } else if (s === 1) {
        holder(v, cx - R * 0.42, cy, R * 0.6, R * 0.3);
        cell(v, cx, cy, R * 0.44, { nuc: her, egg: true, mito: '#d9b76a', at: [0, -0.5] });
        needle(v, cx + R * 0.08, cy, R * 0.95, R * 0.1, 0);
        sperm(v, cx + R * 0.04, cy, R * 0.035, Math.PI, his);
      } else if (s === 2)
        three.forEach(([ux, uy], i) => {
          const [px, py] = [cx + ux * R, cy + uy * R];
          eggAt(v, px, py, e, PRONUCLEI[i]!);
          if (pickEgg === i) {
            g.beginPath();
            g.arc(px, py, e + 5, 0, TAU);
            g.strokeStyle = v.hide ? violet : fertilised(i) ? green : red;
            g.lineWidth = 4;
            g.stroke();
          }
          plate(v, { x: px - 13, y: py + e * 0.72, w: 26, h: 22 }, String(i + 1), violet, 14);
          v.hit(`ei-${i}`, { x: px - e, y: py - e, w: 2 * e, h: 2 * e }, T(v, `Eizelle ${i + 1}`, `Egg cell ${i + 1}`));
        });
      else if (day <= 1) eggAt(v, cx, cy, R * 0.72, 2);
      else embryo(v, cx, cy, R * 0.72, cellsAt(day), [her, his]);
    });
  else womb(v, { x: cx - Math.min(a.w - 24, h * 1.05) / 2, y, w: Math.min(a.w - 24, h * 1.05), h });

  const sel = s === 2 && pickEgg >= 0 && !v.hide;
  card(v, b, sel ? (fertilised(pickEgg) ? green : red) : undefined);
  const y1 = cardTitle(v, b, `${s + 1}/5 · ${loc(v, IVF[s]!.t)}`, blue);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1;
  if (s === 1) {
    ty += chipRow(v, x, ty, w, [
      { id: 'weg-0', name: L('in der Schale', 'in the dish'), on: !needleWay, color: blue },
      { id: 'weg-1', name: L('mit der Nadel', 'with the needle'), on: needleWay, color: blue },
    ], 2) + 12;
    ty += say(v, b, needleWay ? T(v, 'Eine einzelne Samenzelle wird in die Eizelle gespritzt. Das hilft, wenn es zu wenige bewegliche Samenzellen gibt.', 'A single sperm is injected into the egg. This helps if there are too few moving sperm.') : T(v, 'Viele Samenzellen schwimmen um die Eizelle. Eine dringt von selbst ein.', 'Many sperm swim around the egg. One enters by itself.'), x, ty, w, size(f)) + 10;
  } else if (s === 3) {
    slider(v, { x, y: ty, w, h: 40 }, { id: 'tag', text: T(v, 'Tag nach der Befruchtung', 'Day after fertilisation'), value: String(day), min: 1, max: DAYS, x: day, color: blue, set: (k) => put({ tag: Math.round(k) }) });
    ty += 52;
    const n = cellsAt(day);
    const t = day <= 1 ? T(v, 'Noch eine Zelle mit zwei Vorkernen.', 'Still one cell with two pronuclei.') : day >= DAYS ? T(v, 'Etwa 100 Zellen bilden eine Keimblase. Aus dem Zellhaufen innen kann der Körper entstehen, aus dem Rand ein Teil der Plazenta.', 'About 100 cells form a blastocyst. The body can develop from the clump inside, part of the placenta from the edge.') : T(v, `Etwa ${n} Zellen. Der ganze Embryo ist noch so klein wie die Eizelle.`, `About ${n} cells. The whole embryo is still as small as the egg cell.`);
    ty += say(v, b, t, x, ty, w, size(f)) + 10;
  } else ty += say(v, b, s === 2 && v.hide ? T(v, 'Welche Eizelle ist befruchtet? Zähle die Vorkerne und tippe sie an.', 'Which egg is fertilised? Count the pronuclei and tap it.') : loc(v, IVF[s]!.s), x, ty, w, size(f)) + 10;
  if (s === 2 && !v.hide)
    say(v, b, pickEgg < 0 ? T(v, 'Welche ist es? Tippe sie an.', 'Which one is it? Tap it.') : fertilised(pickEgg) ? T(v, 'Richtig: zwei Vorkerne.', 'Correct: two pronuclei.') : pickEgg === 0 ? T(v, 'Nein. Hier ist nur ein Vorkern zu sehen.', 'No. Only one pronucleus is visible here.') : T(v, 'Nein. Hier ist kein Vorkern zu sehen.', 'No. No pronucleus is visible here.'), x, ty, w, size(f), 700);
  else if (s === 4) {
    const t = T(v, 'Das Kind hat Erbgut von zwei Menschen, neu gemischt. Künstliche Befruchtung ist also kein Klonen: Dort stammt der ganze Kern aus einer Körperzelle.', 'The child has genes from two people, newly mixed. So in vitro fertilisation is not cloning: there the whole nucleus comes from one body cell.');
    if (!v.hide) ty += say(v, b, t, x, ty, w, size(f), 600);
    else ty += say(v, b, T(v, 'Ist das Klonen? Begründe mit der Herkunft des Erbguts.', 'Is this cloning? Give reasons using the origin of the genes.'), x, ty, w, size(f), 600);
  }
  if (s < 4) {
    if (s === 2) ty += v.hide ? 0 : 30;
    const items = [[her, T(v, 'Erbgut der Eizelle', 'genes of the egg')], [his, T(v, 'Erbgut der Samenzelle', 'genes of the sperm')]] as const;
    if (b.y + b.h - ty > 48) items.forEach(([c, t], i) => {
      disc(v, x + 7, ty + 8 + i * 22, 6, c);
      label(v, t, x + 20, ty + 8 + i * 22, { size: 14 });
    });
    ty += 52;
  }
  plan(v, b, ty, IVF.map((q) => q.t), s, 'phase');
}
/** Gebärmutter im Schnitt mit Schlauch und Embryo */
function womb(v: PanelView, r: Rect): void {
  const g = v.g;
  const X = (u: number) => r.x + u * r.w;
  const Y = (u: number) => r.y + u * r.h;
  const shape = (k: number) => {
    const p = (ux: number, uy: number) => [X(0.5 + (ux - 0.5) * k), Y(0.4 + (uy - 0.4) * k)] as const;
    g.beginPath();
    g.moveTo(...p(0.5, 0.1));
    g.bezierCurveTo(...p(0.7, 0.08), ...p(0.86, 0.14), ...p(0.8, 0.3));
    g.bezierCurveTo(...p(0.76, 0.48), ...p(0.6, 0.56), ...p(0.58, 0.74));
    g.lineTo(...p(0.58, 0.9));
    g.lineTo(...p(0.42, 0.9));
    g.lineTo(...p(0.42, 0.74));
    g.bezierCurveTo(...p(0.4, 0.56), ...p(0.24, 0.48), ...p(0.2, 0.3));
    g.bezierCurveTo(...p(0.14, 0.14), ...p(0.3, 0.08), ...p(0.5, 0.1));
    g.closePath();
  };
  g.lineCap = 'round';
  // Eileiter
  for (const d of [-1, 1]) {
    for (const [c, w] of [['#a9504f', 0.05], ['#e7a19b', 0.032]] as const) {
      g.strokeStyle = c;
      g.lineWidth = r.w * w;
      g.beginPath();
      g.moveTo(X(0.5 + d * 0.26), Y(0.2));
      g.quadraticCurveTo(X(0.5 + d * 0.4), Y(0.05), X(0.5 + d * 0.45), Y(0.3));
      g.stroke();
    }
    disc(v, X(0.5 + d * 0.4), Y(0.42), r.w * 0.045, '#f2d7c0', '#b98a6a', 2);
  }
  shape(1);
  g.fillStyle = '#d9817b';
  g.fill();
  g.strokeStyle = '#9c4442';
  g.lineWidth = 3;
  g.stroke();
  g.beginPath();
  g.moveTo(X(0.34), Y(0.25));
  g.quadraticCurveTo(X(0.5), Y(0.3), X(0.66), Y(0.25));
  g.quadraticCurveTo(X(0.56), Y(0.48), X(0.525), Y(0.72));
  g.lineTo(X(0.52), Y(0.93));
  g.lineTo(X(0.48), Y(0.93));
  g.lineTo(X(0.475), Y(0.72));
  g.quadraticCurveTo(X(0.44), Y(0.48), X(0.34), Y(0.25));
  g.closePath();
  g.fillStyle = '#f9dfd8';
  g.fill();
  g.strokeStyle = '#b5605c';
  g.lineWidth = 1.5;
  g.stroke();
  g.strokeStyle = '#5b7c93';
  g.lineWidth = Math.max(4, r.w * 0.018);
  g.beginPath();
  g.moveTo(X(0.5), Y(1));
  g.lineTo(X(0.5), Y(0.5));
  g.stroke();
  embryo(v, X(0.5), Y(0.38), r.w * 0.04, 100, two(v));
  const t = T(v, 'Embryo, stark vergrößert', 'embryo, greatly enlarged');
  const pw = Math.max(168, Math.min(r.w * 0.46, 190));
  plate(v, { x: X(1) - pw, y: Y(0.6), w: pw, h: 24 }, t, v.th.series[4]!, 13);
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(X(0.55), Y(0.4));
  g.lineTo(X(1) - pw * 0.6, Y(0.6));
  g.stroke();
}

/* ---------- Abwägen ---------- */
export const CASE = [
  {
    name: L('Apfelsorte', 'Apple variety'),
    arg: [L('Jeder Baum trägt dieselben Früchte.', 'Every tree bears the same fruit.'), L('Viele Bäume in kurzer Zeit.', 'Many trees in a short time.'), L('Gesunde Jungpflanzen aus dem Labor.', 'Healthy young plants from the lab.'), L('Eine Krankheit kann alle treffen.', 'One disease can hit all of them.'), L('Alte Sorten verschwinden leichter.', 'Old varieties vanish more easily.'), L('Es entstehen kaum neue Mischungen.', 'Hardly any new mixtures arise.')],
  },
  {
    name: L('Nutztier', 'Farm animal'),
    arg: [L('Ein besonderes Erbgut bleibt erhalten.', 'A special set of genes is preserved.'), L('Hilft der medizinischen Forschung.', 'Helps medical research.'), L('Bedrohte Rassen lassen sich stützen.', 'Threatened breeds can be supported.'), L('Die meisten Versuche schlagen fehl.', 'Most attempts fail.'), L('Leihmütter und Junge können leiden.', 'Surrogates and young can suffer.'), L('Die Herde wird einheitlicher.', 'The herd becomes more uniform.')],
  },
  {
    name: L('Seltene Art', 'Rare species'),
    arg: [L('Erbgut seltener Tiere geht nicht verloren.', 'Genes of rare animals are not lost.'), L('Auch eingefrorene Zellen sind nutzbar.', 'Frozen cells can be used too.'), L('Es verschafft der Art Zeit.', 'It gains time for the species.'), L('Der Lebensraum wird nicht geschützt.', 'The habitat is not protected.'), L('Aus wenigen Vorbildern folgt wenig Vielfalt.', 'Few originals give little diversity.'), L('Das Geld fehlt an anderer Stelle.', 'The money is missing elsewhere.')],
  },
  {
    name: L('Mensch', 'Human'),
    arg: [L('Wunsch nach einem verwandten Kind.', 'Wish for a related child.'), L('Selbst über Fortpflanzung entscheiden.', 'Deciding on reproduction oneself.'), L('Neues Wissen für die Forschung.', 'New knowledge for research.'), L('Hohe Gefahr für Kind und Schwangere.', 'High danger for child and pregnant person.'), L('Ein Kind stünde im Schatten des Vorbilds.', 'A child would live in the original’s shadow.'), L('Das Kind kann vorher nicht zustimmen.', 'The child cannot agree beforehand.')],
  },
] as const;
export function drawScales(v: PanelView, r: Rect, kase: number, k: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.46, 0.36);
  const [blue, orange, violet] = [v.th.series[0]!, v.th.series[3]!, v.th.series[4]!];
  card(v, a, violet);
  const y = cardTitle(v, a, T(v, 'Deine Waage', 'Your balance'), violet);
  const q: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - y - (f.narrow ? 8 : 62) };
  const cx = q.x + q.w / 2;
  const top = q.y + q.h * 0.16;
  const base = q.y + q.h * 0.95;
  const arm = Math.min(q.w * 0.27, q.h * 0.62);
  const tilt = lean(k) * 0.3;
  g.lineCap = 'round';
  // Säule und Fuß
  const metal = g.createLinearGradient(cx - 9, 0, cx + 9, 0);
  metal.addColorStop(0, '#8d6a2f');
  metal.addColorStop(0.45, '#e9cf8c');
  metal.addColorStop(1, '#8d6a2f');
  g.fillStyle = metal;
  roundRect(g, cx - 6, top, 12, base - top, 5);
  g.fill();
  roundRect(g, cx - q.h * 0.2, base - 9, q.h * 0.4, 12, 6);
  g.fill();
  const end = (d: number) => [cx + d * arm * Math.cos(tilt), top + d * arm * Math.sin(tilt)] as const;
  g.strokeStyle = '#a9823f';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(...end(-1));
  g.lineTo(...end(1));
  g.stroke();
  disc(v, cx, top, 8, '#e9cf8c', '#8d6a2f', 2);
  const drop = (base - top) * 0.52;
  const pw = Math.min(arm * 0.78, q.w * 0.2);
  for (const d of [-1, 1]) {
    const [px, py] = end(d);
    const color = d < 0 ? blue : orange;
    const bowl = py + drop;
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(px - pw, bowl);
    g.lineTo(px, py);
    g.lineTo(px + pw, bowl);
    g.stroke();
    // Gewichtsstücke, von unten nach oben gestapelt
    const stones: number[] = [];
    for (let i = 0; i < 3; i++) for (let n = 0; n < weightAt(k, i + (d > 0 ? 3 : 0)); n++) stones.push(i);
    const s = Math.min(pw * 0.42, drop * 0.2);
    stones.forEach((i, n) => {
      const row = n < 4 ? 0 : n < 7 ? 1 : 2;
      const inRow = [4, 3, 2][row]!;
      const at = n - [0, 4, 7][row]!;
      const sx = px + (at - (Math.min(inRow, stones.length - [0, 4, 7][row]!) - 1) / 2) * s * 1.06;
      roundRect(g, sx - s * 0.48, bowl - (row + 1) * s, s * 0.96, s * 0.94, 3);
      g.fillStyle = withAlpha(color, [1, 0.74, 0.5][i]!);
      g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.4)';
      g.lineWidth = 1;
      g.stroke();
    });
    g.beginPath();
    g.moveTo(px - pw * 1.05, bowl);
    g.quadraticCurveTo(px, bowl + drop * 0.34, px + pw * 1.05, bowl);
    g.closePath();
    g.fillStyle = '#d9b968';
    g.fill();
    g.strokeStyle = '#8d6a2f';
    g.lineWidth = 2;
    g.stroke();
    const t = d < 0 ? T(v, 'dafür', 'for') : T(v, 'dagegen', 'against');
    label(v, t, px, Math.min(base + 2, bowl + drop * 0.17 + 16), { size: 14, weight: 700, align: 'center', halo: true });
  }
  const note = T(v, 'Die Waage zeigt deine Gewichte. Andere wägen anders ab. Ein richtiges Ergebnis gibt es hier nicht.', 'The balance shows your weights. Others weigh differently. There is no correct result here.');
  if (!f.narrow) paragraph(v, note, a.x + 14, a.y + a.h - 56, a.w - 28, { size: 13.5, maxH: 50, color: v.th.muted });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Wie wichtig ist dir das? Tippe an.', 'How important is this to you? Tap.'), blue);
  const [x, w] = [b.x + 12, b.w - 24];
  let ty = y1 + chipRow(v, x, y1, w, CASE.map((c, i) => ({ id: `fall-${i}`, name: c.name, on: kase === i, color: violet })), f.narrow ? 4 : 2) + 8;
  const law = kase === 3 ? T(v, 'In Deutschland ist das Klonen von Menschen verboten.', 'In Germany cloning humans is prohibited.') : f.narrow ? T(v, 'Andere wägen anders ab. Ein richtiges Ergebnis gibt es nicht.', 'Others weigh differently. There is no correct result.') : '';
  const foot = law ? 24 : 4;
  const rh = Math.min(46, (b.y + b.h - foot - ty) / 6);
  CASE[kase]!.arg.forEach((t, i) => {
    const color = i < 3 ? blue : orange;
    const z: Rect = { x, y: ty, w, h: rh - 5 };
    const n = weightAt(k, i);
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = withAlpha(color, n ? (v.th.dark ? 0.26 : 0.14) : 0.05);
    g.fill();
    g.strokeStyle = withAlpha(color, n ? 0.8 : 0.35);
    g.lineWidth = 1.3;
    g.stroke();
    const s = loc(v, t);
    label(v, s, z.x + 10, z.y + z.h / 2, { size: fit(v, s, 14, z.w - 72) });
    for (let j = 0; j < 3; j++) {
      const sx = z.x + z.w - 52 + j * 16;
      roundRect(g, sx, z.y + z.h / 2 - 6.5, 13, 13, 3);
      g.fillStyle = j < n ? color : withAlpha(v.th.text, 0.1);
      g.fill();
    }
    v.hit(`gew-${i}`, z, `${i < 3 ? T(v, 'Dafür', 'For') : T(v, 'Dagegen', 'Against')}: ${s} (${n})`);
    ty += rh;
  });
  if (law) label(v, law, x + 2, b.y + b.h - 14, { size: fit(v, law, 13, w, kase === 3 ? 650 : 400), weight: kase === 3 ? 650 : 400, color: kase === 3 ? undefined : v.th.muted });
}

/* ---------- Bilder zu den Aufgaben ---------- */
export interface TaskFigure {
  pics?: readonly string[];
  /** drei Schafe: Kern, Eizelle, Leihmutter */
  trio?: readonly [number, number, number];
  pair?: number;
  /** drei Eizellen mit 1, 2 und 0 Vorkernen */
  eggs?: boolean;
  embryo?: number;
}
export function drawTaskPic(v: PanelView, r: Rect, t: TaskFigure): void {
  // schmales, hohes Feld: untereinander statt nebeneinander
  const tall = r.h > r.w * 1.2;
  const cellAt = (i: number, n: number): Rect => (tall ? { x: r.x, y: r.y + (i * r.h) / n, w: r.w, h: r.h / n } : { x: r.x + (i * r.w) / n, y: r.y, w: r.w / n, h: r.h });
  if (t.trio) {
    t.trio.forEach((b, i) => {
      const q = cellAt(i, 3);
      sheep(v, b, { x: q.x + 4, y: q.y + 8, w: q.w - 8, h: q.h * 0.74 - 8 });
      const s = loc(v, ROLE[i]!);
      label(v, s, q.x + q.w / 2, q.y + q.h * 0.74 + 13, { size: fit(v, s, 14, q.w - 6, 650), weight: 650, align: 'center' });
    });
  } else if (t.pair !== undefined) {
    for (const who of [0, 1]) {
      const q = cellAt(who, 2);
      const h = Math.min(q.h - 20, (q.w - 16) * 0.5);
      chromosomes(v, { x: q.x + 8, y: q.y + (q.h - h) / 2, w: q.w - 16, h }, t.pair, who);
    }
    v.g.strokeStyle = withAlpha(v.th.text, 0.2);
    v.g.lineWidth = 1.5;
    v.g.beginPath();
    v.g.moveTo(tall ? r.x + 12 : r.x + r.w / 2, tall ? r.y + r.h / 2 : r.y + 12);
    v.g.lineTo(tall ? r.x + r.w - 12 : r.x + r.w / 2, tall ? r.y + r.h / 2 : r.y + r.h - 12);
    v.g.stroke();
  } else if (t.eggs) {
    PRONUCLEI.forEach((p, i) => {
      const q = cellAt(i, 3);
      const e = Math.min(q.w * 0.45, (q.h - 30) * 0.48);
      eggAt(v, q.x + q.w / 2, q.y + q.h / 2 - 10, e, p);
      label(v, String(i + 1), q.x + q.w / 2, q.y + q.h / 2 + e + 5, { size: 16, weight: 700, align: 'center' });
    });
  } else if (t.embryo) embryo(v, r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.44, t.embryo, two(v));
  else photoRow(v, r, t.pics ?? []);
}
