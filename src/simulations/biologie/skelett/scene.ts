/** Ansichten: Knochen finden, Im Knochen, Federn, Heben und Tragen, Tierskelette. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chipRow, curve, fit, frame, handle, L, label, loc, meter, paragraph, photoRow, plate, slider, split, T, type PanelView } from '../../../sim-core/bio';
import { arrow, clampedBone, column, crop, lifter, MODEL_CM, tag } from './draw';
import { bend, BONES, broken, combo, DROP, findOk, found, foundAt, has, LOAD_MAX, MARK, nameAt, PARTS, pull, SAME, shock, tested, travel } from './model';

export type Put = (x: Record<string, number | string | boolean>) => void;
const size = (f: { narrow: boolean }): number => (f.narrow ? 14 : 15);

/* ---------- Knochen finden ---------- */
export const BONE_NAME = [
  L('Schädel', 'Skull'),
  L('Schlüsselbein', 'Collarbone'),
  L('Brustbein', 'Breastbone'),
  L('Rippen', 'Ribs'),
  L('Oberarmknochen', 'Upper arm bone'),
  L('Elle und Speiche', 'Ulna and radius'),
  L('Wirbelsäule', 'Spine'),
  L('Becken', 'Pelvis'),
  L('Oberschenkelknochen', 'Thigh bone'),
  L('Schien- und Wadenbein', 'Shin and calf bone'),
] as const;
const CLUE = [
  L('Schützt das Gehirn.', 'Protects the brain.'),
  L('Verbindet Schulter und Brustbein. Du kannst es unter der Haut ertasten.', 'Connects shoulder and breastbone. You can feel it under the skin.'),
  L('Liegt vorn in der Mitte. Die meisten Rippen sind daran befestigt.', 'Lies in the middle at the front. Most ribs are attached to it.'),
  L('Sie bilden einen Korb um Herz und Lunge.', 'They form a cage around heart and lungs.'),
  L('Ein einzelner Knochen zwischen Schulter und Ellenbogen.', 'A single bone between shoulder and elbow.'),
  L('Zwei Knochen nebeneinander. So lässt sich die Hand drehen.', 'Two bones side by side. This lets the hand turn.'),
  L('Trägt Kopf und Rumpf und schützt das Rückenmark.', 'Carries head and trunk and protects the spinal cord.'),
  L('Verbindet Wirbelsäule und Beine.', 'Connects spine and legs.'),
  L('Der längste Knochen des Körpers.', 'The longest bone of the body.'),
  L('Zwei Knochen nebeneinander zwischen Knie und Fuß.', 'Two bones side by side between knee and foot.'),
] as const;
/** Lage der Nummern auf dem Foto des Skeletts (Anteile) */
export const SPOTS = [
  [0.5, 0.075],
  [0.395, 0.18],
  [0.5, 0.222],
  [0.6, 0.285],
  [0.337, 0.27],
  [0.305, 0.405],
  [0.5, 0.345],
  [0.42, 0.395],
  [0.41, 0.54],
  [0.415, 0.745],
] as const;
const HUMAN = [384, 640] as const;
const HUMAN_PART = [0.21, 0.03, 0.79, 0.91] as const;
const HAND_PART = [0.245, 0.02, 0.755, 0.98] as const;
const HAND_SPOTS = [
  [0.512, 0.72],
  [0.512, 0.53],
  [0.505, 0.235],
] as const;
const HAND_TEXT = [
  L('Handwurzel: 8 kleine Knochen. Sie machen das Handgelenk beweglich.', 'Wrist: 8 small bones. They make the wrist flexible.'),
  L('Mittelhand: 5 Knochen, für jeden Finger einer.', 'Palm: 5 bones, one for each finger.'),
  L('Finger: 14 Knochen. Der Daumen hat zwei, jeder andere Finger drei.', 'Fingers: 14 bones. The thumb has two, every other finger three.'),
] as const;
export function drawNames(v: PanelView, r: Rect, spot: number, state: string, hand: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.49);
  const [blue, red, green, , violet] = v.th.series as string[] as [string, string, string, string, string];
  card(v, a, blue);
  const y = cardTitle(v, a, T(v, 'Welcher Knochen ist das?', 'Which bone is this?'), blue);
  const h = a.y + a.h - 10 - y;
  const sk = crop(v, 'skelettmodell', HUMAN, HUMAN_PART, { x: a.x + 8, y, w: a.w * 0.5, h });
  const hw = Math.min(a.w - 24 - a.w * 0.5, f.narrow ? 150 : 190);
  const hr: Rect = { x: a.x + a.w - 12 - hw, y: y + h * 0.1, w: hw, h: Math.min(h * 0.8, hw * 1.45) };
  const from = sk.at(0.715, 0.5);
  v.g.save();
  v.g.strokeStyle = withAlpha(v.th.muted, 0.7);
  v.g.setLineDash([4, 4]);
  v.g.lineWidth = 1.4;
  v.g.beginPath();
  v.g.moveTo(from.x, from.y);
  const hand1 = crop(v, 'roentgenbild-hand', [512, 384], HAND_PART, hr);
  v.g.lineTo(hand1.box.x - 2, hand1.box.y + hand1.box.h * 0.6);
  v.g.stroke();
  v.g.restore();
  label(v, T(v, 'Hand im Röntgenbild', 'X-ray of a hand'), hand1.box.x + hand1.box.w / 2, hand1.box.y + hand1.box.h + 13, { size: 12.5, align: 'center', color: v.th.muted });
  HAND_SPOTS.forEach(([ux, uy], i) => {
    const p = hand1.at(ux, uy);
    tag(v, p.x, p.y, 'ABC'[i]!, hand === i, violet, f.narrow ? 10 : 12);
    v.hit(`hand-${i}`, { x: p.x - 17, y: p.y - 17, w: 34, h: 34 }, T(v, `Hand, Teil ${'ABC'[i]}`, `Hand, part ${'ABC'[i]}`));
  });
  SPOTS.forEach(([ux, uy], i) => {
    const p = sk.at(ux, uy);
    const n = nameAt(state, i);
    tag(v, p.x, p.y, String(i + 1), spot === i && hand < 0, v.hide || n < 0 ? blue : n === i ? green : red, f.narrow ? 9 : 11);
    const q = f.narrow ? 12 : 15;
    v.hit(`ort-${i}`, { x: p.x - q, y: p.y - q, w: 2 * q, h: 2 * q }, T(v, `Nummer ${i + 1}`, `Number ${i + 1}`));
  });

  const mine = nameAt(state, spot);
  const ok = mine < 0 ? null : mine === spot;
  const all = found(state);
  card(v, b, v.hide || hand >= 0 || ok === null ? undefined : ok ? green : red);
  const done = Array.from({ length: BONES }, (_, i) => nameAt(state, i) >= 0).filter(Boolean).length;
  const y1 = cardTitle(v, b, v.hide ? T(v, `Nummer ${spot + 1} (${done} von ${BONES})`, `Number ${spot + 1} (${done} of ${BONES})`) : T(v, `Nummer ${spot + 1}, richtig: ${all} von ${BONES}`, `Number ${spot + 1}, correct: ${all} of ${BONES}`), blue);
  const [x, w] = [b.x + 12, b.w - 24];
  // Namen in fester, gemischter Reihenfolge
  const ORDER = [6, 1, 9, 3, 0, 8, 5, 2, 7, 4];
  let ty = y1 + chipRow(v, x, y1, w, ORDER.map((i) => {
    const used = !v.hide && nameAt(state, i) === i;
    const name = BONE_NAME[i]!;
    return { id: `name-${i}`, name: used ? L(`${name.de} ✓`, `${name.en} ✓`) : name, on: mine === i || used, color: used ? green : mine === i && !v.hide ? red : blue };
  }), 2) + 12;
  const say =
    hand >= 0
      ? v.hide
        ? T(v, `Wie heißt Teil ${'ABC'[hand]} der Hand? Wie viele Knochen liegen dort?`, `What is part ${'ABC'[hand]} of the hand called? How many bones are there?`)
        : `${loc(v, HAND_TEXT[hand]!)} ${T(v, 'Zusammen sind es 27.', 'Together there are 27.')}`
      : v.hide
        ? T(v, 'Tippe den Namen an, der zu dieser Nummer gehört.', 'Tap the name that belongs to this number.')
        : ok === null
          ? `${T(v, 'Hinweis:', 'Clue:')} ${loc(v, CLUE[spot]!)}`
          : ok
            ? `${T(v, 'Richtig.', 'Correct.')} ${loc(v, BONE_NAME[spot]!)}: ${loc(v, CLUE[spot]!)}`
            : `${T(v, 'Nein.', 'No.')} ${T(v, 'Hinweis:', 'Clue:')} ${loc(v, CLUE[spot]!)}`;
  ty += paragraph(v, say, x + 2, ty, w - 4, { size: size(f), maxH: b.y + b.h - ty - 6 }) + 8;
  if (!v.hide && all === BONES && hand < 0) paragraph(v, T(v, 'Alle gefunden. Ein Erwachsener hat etwa 206 Knochen.', 'All found. An adult has about 206 bones.'), x + 2, ty, w - 4, { size: size(f), weight: 650, maxH: Math.max(0, b.y + b.h - ty - 6), draw: b.y + b.h - ty > 22 });
}

/* ---------- Im Knochen ---------- */
const KIND = [L('unbehandelt', 'untreated'), L('in Essig', 'in vinegar'), L('ausgeglüht', 'burnt')] as const;
const INNER = [
  L('Feste Rinde: dichte Schicht, trägt die größte Last.', 'Compact bone: dense layer that carries most of the load.'),
  L('Schwammknochen: feine Bälkchen. Leicht und trotzdem stabil.', 'Spongy bone: fine struts. Light and still stable.'),
  L('Knochenmark: Das gelbe speichert Fett. Rotes Mark bildet Blutzellen.', 'Bone marrow: the yellow kind stores fat. Red marrow makes blood cells.'),
] as const;
const INNER_SPOTS = [
  [0.52, 0.437],
  [0.1, 0.42],
  [0.6, 0.53],
] as const;
export function drawInside(v: PanelView, r: Rect, kind: number, load: number, inner: number, put: Put): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.56);
  const [blue, red, green, orange, violet] = v.th.series as string[] as [string, string, string, string, string];
  const crack = broken(kind, load);
  card(v, a, orange);
  const y = cardTitle(v, a, T(v, `Knochen ${['unbehandelt', 'aus dem Essigbad', 'nach dem Ausglühen'][kind]}`, `Bone ${['untreated', 'after the vinegar bath', 'after burning'][kind]}`), orange);
  const h = a.y + a.h - 8 - y;
  const top = h * 0.6;
  // Aufgabenmodus: Versuch nur aufgebaut, Ergebnis verdeckt
  clampedBone(v, { x: a.x + 10, y, w: a.w - 20, h: top }, kind, v.hide ? 0 : bend(kind, load), !v.hide && crack, v.hide ? 0 : load, `${load} g`);
  const ph: Rect = { x: a.x + 14, y: y + top + 12, w: a.w - 28, h: h - top - 14 };
  const c = crop(v, 'knochen-laengsschnitt', [512, 384], [0.02, 0.27, 0.98, 0.77], ph);
  INNER_SPOTS.forEach(([ux, uy], i) => {
    const p = c.at(ux, uy);
    tag(v, p.x, p.y, 'ABC'[i]!, inner === i, violet, f.narrow ? 10 : 12);
    v.hit(`innen-${i}`, { x: p.x - 17, y: p.y - 17, w: 34, h: 34 }, T(v, `Knochen innen, Teil ${'ABC'[i]}`, `Inside the bone, part ${'ABC'[i]}`));
  });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Was macht den Knochen stabil?', 'What makes bone strong?'), blue, T(v, 'Was macht ihn stabil?', 'What makes it strong?'));
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1 + chipRow(v, x, y1, w, KIND.map((name, i) => ({ id: `art-${i}`, name, on: kind === i, color: orange })), 3) + 8;
  slider(v, { x, y: ty, w, h: 40 }, { id: 'last-g', text: T(v, 'Gewicht am Ende', 'Weight at the end'), value: `${load} g`, min: 0, max: LOAD_MAX, x: load, color: blue, set: (q) => put({ g: Math.round(q / 50) * 50 }) });
  ty += 48;
  const q = has(kind);
  meter(v, x, ty, w, T(v, 'Mineral (Kalksalze)', 'Mineral (calcium salts)'), q.mineral ? `${PARTS.mineral} %` : T(v, 'gelöst', 'dissolved'), v.hide ? null : q.mineral ? PARTS.mineral / 100 : 0, orange);
  ty += 33;
  meter(v, x, ty, w, T(v, 'Fasern (Kollagen)', 'Fibres (collagen)'), q.fibre ? `${PARTS.fibre} %` : T(v, 'verbrannt', 'burnt'), v.hide ? null : q.fibre ? PARTS.fibre / 100 : 0, green);
  ty += 36;
  const say =
    inner >= 0
      ? v.hide
        ? T(v, `Wie heißt Teil ${'ABC'[inner]} und wozu dient er?`, `What is part ${'ABC'[inner]} called and what is it for?`)
        : loc(v, INNER[inner]!)
      : v.hide
        ? T(v, 'Sage voraus: Bleibt der Knochen fest, biegt er sich oder bricht er?', 'Predict: does the bone stay firm, bend or break?')
        : kind === 0
          ? T(v, 'Mineral macht den Knochen hart, Fasern machen ihn zäh. Zusammen hält er.', 'Mineral makes bone hard, fibres make it tough. Together they hold.')
          : kind === 1
            ? load > 0
              ? T(v, 'Essig löst das Mineral. Nur die Fasern bleiben: Der Knochen biegt sich wie Gummi.', 'Vinegar dissolves the mineral. Only the fibres remain: the bone bends like rubber.')
              : T(v, 'Der Knochen lag mehrere Tage in Essig. Hänge ein Gewicht an.', 'The bone lay in vinegar for several days. Add a weight.')
            : crack
              ? T(v, 'Die Fasern sind verbrannt. Das Mineral allein ist spröde und zerbricht.', 'The fibres are burnt. The mineral alone is brittle and breaks.')
              : T(v, 'Die Form ist noch da, die Fasern fehlen. Erhöhe das Gewicht.', 'The shape is still there, the fibres are gone. Increase the weight.');
  paragraph(v, say, x, ty, w, { size: size(f), color: crack && !v.hide && inner < 0 ? red : undefined, maxH: b.y + b.h - ty - 6 });
}

/* ---------- Federn ---------- */
const COMBO = [L('gerade, dünn', 'straight, thin'), L('gerade, dick', 'straight, thick'), L('geschwungen, dünn', 'curved, thin'), L('geschwungen, dick', 'curved, thick')] as const;
const REGION = [L('Hals', 'Neck'), L('Brust', 'Chest'), L('Lende', 'Loin'), L('Becken', 'Pelvis')] as const;
/** `tau` Sekunden seit dem Loslassen, null: kein Fall */
export function drawSpring(v: PanelView, r: Rect, curved: boolean, thick: boolean, tests: string, tau: number | null): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.47);
  const [blue, red, green, orange] = v.th.series as string[] as [string, string, string, string];
  const i = combo(curved, thick);
  const way = travel(curved, thick);
  const known = tested(tests, i);
  card(v, a, blue);
  const y = cardTitle(v, a, T(v, 'Die Wirbelsäule federt', 'The spine acts as a spring'), blue);
  const h = a.y + a.h - 10 - y;
  // Foto mit drei Abschnitten
  const pw = a.w * 0.42;
  const c = crop(v, 'wirbelsaeule', HUMAN, [0.3, 0.03, 0.7, 0.99], { x: a.x + 10, y, w: pw * 0.62, h });
  ([
    [0.05, 0.19],
    [0.2, 0.47],
    [0.48, 0.71],
    [0.72, 0.95],
  ] as const).forEach(([u0, u1], j) => {
    const [p0, p1] = [c.at(0.7, u0), c.at(0.7, u1)];
    const g = v.g;
    g.strokeStyle = [red, blue, green, orange][j]!;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(p0.x + 2, p0.y);
    g.lineTo(p0.x + 2, p1.y);
    g.stroke();
    label(v, loc(v, REGION[j]!), p0.x + 9, (p0.y + p1.y) / 2, { size: 13, weight: 650 });
  });
  // Modell
  const mx = a.x + a.w * 0.71;
  const floor = a.y + a.h - 20;
  const k = Math.min((h - 14) / (MODEL_CM + 13.5), (a.w * 0.5) / 15);
  v.g.fillStyle = v.th.dark ? '#4a3a2c' : '#c9a77c';
  v.g.fillRect(mx - a.w * 0.24, floor, a.w * 0.48, 7);
  let [lift, press, jolt] = [known ? 0 : DROP, known ? 0.25 : 0, 0];
  if (tau !== null) {
    if (tau < 0.4) lift = DROP * (1 - (tau / 0.4) ** 2);
    else {
      const s = tau - 0.4;
      lift = 0;
      press = Math.max(0, way * Math.exp(-3.2 * s) * Math.abs(Math.cos(s * 9 - Math.PI / 2))) + 0.15;
      jolt = s < 0.45 ? shock(way) : 0;
      if (v.hide) press = 0;
    }
  } else if (!known) lift = DROP;
  column(v, mx, floor, k, { curved, thick, lift, press, jolt: v.hide ? 0 : jolt });
  if (lift > 1) {
    const ax = mx - 7.8 * k;
    const g = v.g;
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(ax, floor);
    g.lineTo(ax, floor - lift * k);
    for (const q of [floor, floor - lift * k]) {
      g.moveTo(ax - 4, q);
      g.lineTo(ax + 4, q);
    }
    g.stroke();
    if (tau === null) label(v, `${DROP} cm`, ax - 6, floor - (lift * k) / 2, { size: 12.5, align: 'right' });
  }

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Modell bauen und fallen lassen', 'Build the model and drop it'), orange);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1 + chipRow(v, x, y1, w, [
    { id: 'form-0', name: L('gerade', 'straight'), on: !curved, color: blue },
    { id: 'form-1', name: L('geschwungen', 'curved'), on: curved, color: blue },
  ], 2) + 7;
  ty += chipRow(v, x, ty, w, [
    { id: 'scheibe-0', name: L('dünne Scheiben', 'thin discs'), on: !thick, color: blue },
    { id: 'scheibe-1', name: L('dicke Scheiben', 'thick discs'), on: thick, color: blue },
  ], 2) + 12;
  label(v, T(v, 'Stoß am Kopf, verglichen mit dem Gewicht', 'Shock at the head compared with the weight'), x, ty + 6, { size: fit(v, T(v, 'Stoß am Kopf, verglichen mit dem Gewicht', 'Shock at the head compared with the weight'), 13, w), color: v.th.muted });
  ty += 20;
  COMBO.forEach((name, j) => {
    const s = shock(travel(j > 1, j % 2 === 1));
    const open = !tested(tests, j);
    meter(v, x, ty, w, loc(v, name), open ? '–' : T(v, `${v.fmt.num(s, 1)}-fach`, `${v.fmt.num(s, 1)} times`), v.hide && !open ? null : open ? 0 : s / 6, j === i ? orange : withAlpha(orange, 0.55));
    ty += 31;
  });
  ty += 6;
  const all = [0, 1, 2, 3].every((j) => tested(tests, j));
  const say = v.hide
    ? T(v, 'Welches Modell fängt den Stoß am besten ab? Begründe.', 'Which model absorbs the shock best? Give a reason.')
    : all
      ? T(v, 'Je weiter die Säule nachgibt, desto kleiner ist der Stoß. Bögen und Bandscheiben federn zusammen.', 'The further the column gives way, the smaller the shock. Curves and discs cushion together.')
      : known
        ? T(v, `Diese Säule gibt ${v.fmt.num(way, 1)} cm nach. Teste die anderen Modelle.`, `This column gives way by ${v.fmt.num(way, 1)} cm. Test the other models.`)
        : T(v, 'Wähle Form und Scheiben, dann „Fallen lassen“.', 'Choose shape and discs, then “Drop”.');
  paragraph(v, say, x, ty, w, { size: size(f), maxH: b.y + b.h - ty - 6 });
}

/* ---------- Heben und Tragen ---------- */
export function drawLift(v: PanelView, r: Rect, dist: number, load: number, put: Put): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.48, 0.5);
  const [blue, red] = v.th.series as string[] as [string, string];
  const p = pull(load, dist);
  card(v, a, blue);
  const y = cardTitle(v, a, T(v, 'Rucksack vor dem Körper halten', 'Holding a backpack in front'), blue);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const z = lifter(v, q, dist, load);
  // Abstand
  const g = v.g;
  const dy = z.pack.y + z.pack.h + 36;
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(z.spine.x, dy);
  g.lineTo(z.pack.x, dy);
  for (const px of [z.spine.x, z.pack.x]) {
    g.moveTo(px, dy - 5);
    g.lineTo(px, dy + 5);
  }
  g.stroke();
  const text = `${dist} cm`;
  plate(v, { x: z.pack.x + 8, y: dy - 11, w: 58, h: 22 }, text, blue, 13);
  // Kräfte nach unten, gleicher Maßstab: Gewicht des Rucksacks und Zug der Muskeln
  const scale = (q.h * 0.42) / 240;
  const gy = z.pack.y + z.pack.h + 2;
  arrow(v, z.pack.x, gy, z.pack.x, gy + Math.max(9, load * scale), blue, 3);
  label(v, `${load} kg`, z.pack.x + 9, gy + 10, { size: 13, weight: 650, color: blue });
  const mx = z.spine.x - 7 * z.k;
  const my = z.spine.y - 38 * z.k;
  if (!v.hide) arrow(v, mx, my, mx, my + Math.max(20, p * scale), red, 5);
  [T(v, 'Rücken-', 'back'), T(v, 'muskeln', 'muscles')].forEach((t, i) => label(v, t, mx - 9, my + 4 + i * 16, { size: 13, weight: 650, align: 'right', color: red }));

  const narrow = f.narrow;
  const o = chart(v, b, {
    title: T(v, 'Zug der Rückenmuskeln', 'Pull of the back muscles'),
    accent: red,
    x0: 25,
    x1: 62,
    y1: 250,
    xTicks: [30, 40, 50, 60],
    yTicks: [0, 50, 100, 150, 200, 250],
    xLabel: T(v, 'Abstand in cm', 'distance in cm'),
    yLabel: T(v, 'so stark wie das Gewicht von … kg', 'as strong as the weight of … kg'),
    extraTop: 92,
    extraBottom: 0,
  });
  const [x, w] = [b.x + 14, b.w - 28];
  const y1 = b.y + 39;
  slider(v, { x, y: y1, w, h: 40 }, { id: 'ab', text: T(v, 'Abstand von der Wirbelsäule', 'Distance from the spine'), value: text, min: 30, max: 60, x: dist, color: blue, set: (s) => put({ ab: Math.round(s / 5) * 5 }) });
  slider(v, { x, y: y1 + 44, w, h: 40 }, { id: 'kg', text: T(v, 'Rucksack', 'Backpack'), value: `${load} kg`, min: 5, max: 20, x: load, color: blue, set: (s) => put({ kg: Math.round(s) }) });
  if (!v.hide) curve(v, o, 61, (s) => pull(load, s), red, { x0: 28, fill: true });
  handle(v, o, dist, v.hide ? null : p, red);
  v.grab('punkt', { x: o.left - 6, y: o.top - 6, w: o.right - o.left + 12, h: o.bottom - o.top + 16 }, (px) => put({ ab: Math.max(30, Math.min(60, Math.round(o.invX(px) / 5) * 5)) }));
  const say = v.hide ? T(v, 'Wie ändert sich der Zug?', 'How does the pull change?') : T(v, `${v.fmt.num(p, 0)} kg`, `${v.fmt.num(p, 0)} kg`);
  const pw = v.hide ? Math.min(170, o.right - o.left - 20) : 76;
  plate(v, { x: o.left + 12, y: o.top + (narrow ? 2 : 8), w: pw, h: 26 }, say, red, 15, true);
}

/* ---------- Tierskelette ---------- */
export const SAME_NAME = [L('Halswirbel', 'Neck vertebrae'), L('Rippen', 'Ribs'), L('Becken', 'Pelvis'), L('Oberschenkel', 'Thigh bone'), L('Knie', 'Knee'), L('Fußgelenk', 'Ankle')] as const;
const HUMAN_SAME = [
  [0.5, 0.163],
  [0.6, 0.285],
  [0.42, 0.395],
  [0.41, 0.54],
  [0.42, 0.638],
  [0.42, 0.838],
] as const;
export const ANIMAL = [
  { pic: 'katzenskelett', size: [512, 384] as const, part: [0.03, 0.05, 0.97, 0.94] as const, name: L('Katze', 'Cat'), spots: [[0.765, 0.215], [0.55, 0.4], [0.245, 0.235], [0.255, 0.355], [0.3, 0.455], [0.17, 0.655]] as const },
  { pic: 'vogelskelett', size: [384, 512] as const, part: [0.03, 0.14, 0.97, 0.86] as const, name: L('Vogel', 'Bird'), spots: [[0.75, 0.3], [0.56, 0.425], [0.265, 0.435], [0.36, 0.45], [0.41, 0.515], [0.28, 0.637]] as const },
] as const;
const SAY: readonly (readonly [ReturnType<typeof L>, ReturnType<typeof L>])[] = [
  [L('Mensch und Katze haben sieben Halswirbel, sogar die Giraffe. Ihre sind nur länger.', 'Humans and cats have seven neck vertebrae, even the giraffe. Hers are just longer.'), L('Vögel haben mehr Halswirbel als Säugetiere. Der Hals ist sehr beweglich.', 'Birds have more neck vertebrae than mammals. The neck is very flexible.')],
  [L('Der Brustkorb schützt auch bei der Katze Herz und Lunge.', 'In the cat too, the rib cage protects heart and lungs.'), L('Darunter sitzt ein großer Brustbeinkamm. Dort setzen die Flugmuskeln an.', 'Below them is a large keel. The flight muscles attach there.')],
  [L('Das Becken der Katze ist schmal und liegt fast waagerecht.', 'The pelvis of the cat is narrow and lies almost level.'), L('Das Becken des Vogels ist lang und mit der Wirbelsäule verwachsen.', 'The pelvis of the bird is long and fused with the spine.')],
  [L('Der Oberschenkel der Katze liegt dicht am Körper.', 'The thigh of the cat lies close to the body.'), L('Der Oberschenkel des Vogels ist kurz und unter den Federn versteckt.', 'The thigh of the bird is short and hidden under the feathers.')],
  [L('Das Knie der Katze zeigt nach vorn, wie bei uns.', 'The knee of the cat points forwards, as ours does.'), L('Das Knie zeigt auch beim Vogel nach vorn. Es liegt hoch am Bauch.', 'The bird’s knee points forwards too. It lies high up at the belly.')],
  [L('Die Ferse der Katze liegt weit über dem Boden. Sie läuft auf den Zehen.', 'The heel of the cat is far above the ground. It walks on its toes.'), L('Was wie ein Knie nach hinten aussieht, ist das Fußgelenk.', 'What looks like a knee bending backwards is the ankle.')],
];
export function drawAnimals(v: PanelView, r: Rect, animal: number, bone: number, state: string): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.62, 0.55);
  const [blue, red, green, orange] = v.th.series as string[] as [string, string, string, string];
  const z = ANIMAL[animal]!;
  const ok = findOk(state, animal, bone);
  const at = foundAt(state, animal, bone);
  card(v, a, orange);
  const y = cardTitle(v, a, T(v, `Wo liegt der Knochen ${animal ? 'beim Vogel' : 'bei der Katze'}?`, `Where is this bone in the ${animal ? 'bird' : 'cat'}?`), orange);
  const h = a.y + a.h - 10 - y;
  const hw = a.w * 0.27;
  const m = crop(v, 'skelettmodell', HUMAN, [0.23, 0.03, 0.77, 0.91], { x: a.x + 10, y, w: hw, h: h - 20 });
  label(v, T(v, 'Mensch', 'Human'), m.box.x + m.box.w / 2, a.y + a.h - 16, { size: 13, weight: 650, align: 'center' });
  const [hx, hy] = HUMAN_SAME[bone]!;
  const hp = m.at(hx, hy);
  const g = v.g;
  g.beginPath();
  g.arc(hp.x, hp.y, f.narrow ? 9 : 12, 0, Math.PI * 2);
  g.fillStyle = withAlpha(orange, 0.4);
  g.fill();
  g.strokeStyle = orange;
  g.lineWidth = 3;
  g.stroke();
  const c = crop(v, z.pic, z.size, z.part, { x: a.x + hw + 18, y, w: a.w - hw - 28, h: h - 20 });
  label(v, loc(v, z.name), c.box.x + c.box.w / 2, a.y + a.h - 16, { size: 13, weight: 650, align: 'center' });
  z.spots.forEach((s, k) => {
    const n = MARK[k]!;
    const p = c.at(s[0], s[1]);
    const mine = at === n;
    tag(v, p.x, p.y, String(n + 1), mine, mine && !v.hide ? (ok ? green : red) : blue, f.narrow ? 9 : 11);
    const q = f.narrow ? 12 : 15;
    v.hit(`fund-${n}`, { x: p.x - q, y: p.y - q, w: 2 * q, h: 2 * q }, T(v, `Nummer ${n + 1}`, `Number ${n + 1}`));
  });

  card(v, b, v.hide || ok === null ? undefined : ok ? green : red);
  const y1 = cardTitle(v, b, T(v, 'Gleiche Knochen', 'The same bones'), blue);
  const [x, w] = [b.x + 12, b.w - 24];
  let ty = y1 + chipRow(v, x, y1, w, ANIMAL.map((q, i) => ({ id: `tier-${i}`, name: q.name, on: animal === i, color: blue })), 2) + 9;
  ty += chipRow(v, x, ty, w, SAME_NAME.map((name, i) => {
    const t = v.hide ? null : findOk(state, animal, i);
    const mark = t === null ? '' : t ? ' ✓' : ' ✗';
    return { id: `knochen-${i}`, name: L(name.de + mark, name.en + mark), on: bone === i, color: t === null ? orange : t ? green : red };
  }), f.narrow ? 3 : 2) + 12;
  const say =
    at === null || v.hide
      ? T(v, `Links ist beim Menschen markiert: ${loc(v, SAME_NAME[bone]!)}. Tippe die passende Nummer am Tier an.`, `Marked in the human on the left: ${loc(v, SAME_NAME[bone]!)}. Tap the matching number on the animal.`)
      : ok
        ? `${T(v, 'Richtig.', 'Correct.')} ${loc(v, SAY[bone]![animal]!)}`
        : bone > 2
          ? T(v, 'Nein. Gehe beim Menschen von der Hüfte zum Fuß und zähle die Gelenke mit.', 'No. Go from hip to foot in the human and count the joints.')
          : T(v, 'Nein. Vergleiche die Lage: Was liegt zwischen Kopf und Beinen?', 'No. Compare the position: what lies between head and legs?');
  ty += paragraph(v, say, x + 2, ty, w - 4, { size: size(f), maxH: b.y + b.h - ty - 6 }) + 8;
  const n = Array.from({ length: SAME }, (_, i) => findOk(state, animal, i) === true).filter(Boolean).length;
  if (!v.hide && n === SAME) paragraph(v, T(v, 'Gleicher Bauplan, andere Längen: Die Arten sind verwandt.', 'Same body plan, other lengths: the species are related.'), x + 2, ty, w - 4, { size: size(f), weight: 650, maxH: Math.max(0, b.y + b.h - ty - 6), draw: b.y + b.h - ty > 24 });
}

/* ---------- Aufgaben ---------- */
export interface TaskFigure {
  pics?: readonly string[];
  /** Nummer des markierten Knochens am Menschen */
  bone?: number;
  /** Tier und Knochen */
  animal?: readonly [number, number];
  /** Versuch: Behandlung und Last */
  test?: readonly [number, number];
  /** Modell: geschwungen, dick */
  model?: readonly [boolean, boolean];
  /** Heben: Abstand und Last */
  lift?: readonly [number, number];
}
/** Ring um die gesuchte Stelle, das Fragezeichen steht daneben und verdeckt nichts */
function spotlight(v: PanelView, x: number, y: number, color: string): void {
  const g = v.g;
  for (const [w, c] of [
    [6, v.th.dark ? '#10161f' : '#ffffff'],
    [3, color],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(x, y, 12, 0, Math.PI * 2);
    g.moveTo(x - 12, y);
    g.lineTo(x - 48, y);
    g.stroke();
  }
  tag(v, x - 58, y, '?', true, color, 12);
}
export function drawTaskPic(v: PanelView, r: Rect, f: TaskFigure): void {
  const q: Rect = { x: r.x + 10, y: r.y + 8, w: r.w - 20, h: r.h - 16 };
  const violet = v.th.series[4]!;
  if (f.bone !== undefined) {
    // Ausschnitt um den Knochen, damit er auch in flachen Flächen groß ist
    const [sx, sy] = SPOTS[f.bone]!;
    const tall = q.h > q.w * 1.1;
    const half = tall ? 0.45 : 0.2;
    const mid = Math.max(0.03 + half, Math.min(0.91 - half, sy));
    const c = crop(v, 'skelettmodell', HUMAN, [0.21, mid - half, 0.79, mid + half], q);
    const p = c.at(sx, sy);
    spotlight(v, p.x, p.y, violet);
  } else if (f.animal) {
    const z = ANIMAL[f.animal[0]]!;
    const c = crop(v, z.pic, z.size, z.part, q);
    const s = z.spots[f.animal[1]]!;
    const p = c.at(s[0], s[1]);
    spotlight(v, p.x, p.y, violet);
  } else if (f.test) clampedBone(v, q, f.test[0], 0, false, f.test[1], `${f.test[1]} g`);
  else if (f.model) column(v, q.x + q.w / 2, q.y + q.h - 6, Math.min(q.h / (MODEL_CM + 8), q.w / 16), { curved: f.model[0], thick: f.model[1], lift: 0, press: 0, jolt: 0 });
  else if (f.lift) lifter(v, q, f.lift[0], f.lift[1]);
  else photoRow(v, r, f.pics ?? []);
}
