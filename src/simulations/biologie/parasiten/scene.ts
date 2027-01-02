/** Ansichten: Bandwurm, Zecke, Mistel, Kuckuck, Beziehungen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chipRow, curve, fit, frame, handle, ink, L, label, loc, meter, paragraph, photo, photoRow, plate, slider, split, T, zoomCircle, type BiText, type PanelView, type SortGroup, type SortItem } from '../../../sim-core/bio';
import { clipBox, cyst, disc, egg, grass, meat, muscle, nest, sun, TAU, tick, toothwort, worm } from './draw';
import { brushes, GENERATIONS, HOSTS, likeness, ownSugar, reached, rejects, SEGMENTS, sitAt, STAGES } from './model';

export type Put = (x: Record<string, number | string | boolean>) => void;
const size = (f: { narrow: boolean }): number => (f.narrow ? 14 : 15);

/* ---------- Bandwurm ---------- */
export const STATION: readonly { name: BiText; role: BiText; text: BiText }[] = [
  { name: L('Mensch', 'Human'), role: L('Endwirt', 'Final host'), text: L('Im Darm lebt der Bandwurm, meist einer allein. Er hat keinen Darm und nimmt Nährstoffe über seine Haut auf. Reife Glieder gehen mit dem Kot ab.', 'The tapeworm lives in the gut, usually alone. It has no gut of its own and takes up nutrients through its skin. Ripe segments leave with the stool.') },
  { name: L('Weide', 'Pasture'), role: L('Eier', 'Eggs'), text: L(`Gelangt menschlicher Kot auf die Weide, liegen dort die Eier. Bei ${SEGMENTS} Gliedern am Tag mit je 100 000 Eiern sind es 600 000 am Tag.`, `If human stool gets onto the pasture, the eggs lie there. With ${SEGMENTS} segments per day and 100,000 eggs each, that makes 600,000 per day.`) },
  { name: L('Rind', 'Cattle'), role: L('Zwischenwirt', 'Intermediate host'), text: L('Das Rind frisst Eier mit dem Gras. Die Larven wandern in die Muskeln und werden dort zu Finnen: kleinen Blasen mit dem Kopf eines neuen Bandwurms.', 'Cattle eat eggs with the grass. The larvae move into the muscles and become bladder worms: small bladders holding the head of a new tapeworm.') },
  { name: L('Fleisch', 'Meat'), role: L('Finnen', 'Bladder worms'), text: L('Isst ein Mensch rohes oder nicht durchgegartes Fleisch mit Finnen, heftet sich der Kopf im Darm fest. Ein neuer Bandwurm wächst heran.', 'If a person eats raw or undercooked meat with bladder worms, the head attaches in the gut. A new tapeworm grows.') },
];
const STOPS: readonly { name: BiText; text: BiText }[] = [
  { name: L('Toilette', 'Toilet'), text: L('Der Kot kommt in die Kläranlage und nicht auf die Weide. Das Rind nimmt keine Eier auf.', 'The stool goes to the sewage plant, not onto the pasture. Cattle take up no eggs.') },
  { name: L('Sauberes Futter', 'Clean fodder'), text: L('Ohne Eier im Futter entstehen im Rind keine Finnen.', 'Without eggs in the fodder no bladder worms form in the cattle.') },
  { name: L('Fleischkontrolle', 'Meat inspection'), text: L('Fachleute untersuchen die Muskeln. Befallenes Fleisch kommt nicht in den Handel.', 'Experts examine the muscles. Infested meat is not sold.') },
  { name: L('Durchgaren', 'Cooking through'), text: L('Gründliches Garen tötet die Finnen ab. Im Darm wächst kein neuer Bandwurm.', 'Thorough cooking kills the bladder worms. No new tapeworm grows in the gut.') },
];
export function drawCycle(v: PanelView, r: Rect, sel: number, stop: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.5);
  const [blue, red, orange] = [v.th.series[0]!, v.th.series[1]!, v.th.series[3]!];
  card(v, a, orange);
  const y = cardTitle(v, a, T(v, 'Der Kreislauf des Rinderbandwurms', 'The life cycle of the beef tapeworm'), orange, T(v, 'Kreislauf des Bandwurms', 'Tapeworm life cycle'));
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const cx = q.x + q.w / 2;
  const cy = q.y + q.h / 2;
  const s = Math.min(q.w * 0.27, q.h * 0.3);
  const spots: [number, number][] = [
    [cx, q.y + s * 0.5],
    [q.x + q.w - s * 0.62, cy],
    [cx, q.y + q.h - s * 0.5],
    [q.x + s * 0.62, cy],
  ];
  const time = v.still ? 1.3 : v.time;
  // im Aufgabenmodus ist nur die Sperre zu sehen, nicht ihre Folgen
  const seen = v.hide ? 0 : stop;
  // Pfeile im Bogen von Station zu Station, unterwegs Punkte
  for (let i = 0; i < 4; i++) {
    const p = spots[i]!;
    const n = spots[(i + 1) % 4]!;
    const right = i === 0 || i === 1;
    const c: [number, number] = [right ? q.x + q.w - s * 0.45 : q.x + s * 0.45, i === 0 || i === 3 ? q.y + s * 0.4 : q.y + q.h - s * 0.4];
    const at = (t: number): [number, number] => [(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * c[0] + t * t * n[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * c[1] + t * t * n[1]];
    const blocked = stop === i + 1;
    const live = !blocked && reached(seen, i);
    const [t0, t1] = [0.34, 0.68];
    g.strokeStyle = blocked ? red : live ? orange : withAlpha(v.th.muted, 0.4);
    g.lineWidth = 3;
    g.setLineDash(live ? [] : [5, 5]);
    g.beginPath();
    for (let k = 0; k <= 14; k++) g.lineTo(...at(t0 + ((t1 - t0) * k) / 14));
    g.stroke();
    g.setLineDash([]);
    const [ex, ey] = at(t1);
    const [bx, by] = at(t1 - 0.05);
    const w = Math.atan2(ey - by, ex - bx);
    g.fillStyle = g.strokeStyle;
    g.beginPath();
    g.moveTo(ex + Math.cos(w) * 9, ey + Math.sin(w) * 9);
    g.lineTo(ex + Math.cos(w + 2.4) * 9, ey + Math.sin(w + 2.4) * 9);
    g.lineTo(ex + Math.cos(w - 2.4) * 9, ey + Math.sin(w - 2.4) * 9);
    g.closePath();
    g.fill();
    if (live && (stop === 0 || !v.hide)) for (let k = 0; k < 3; k++) disc(v, ...at(t0 + (t1 - t0) * ((time * 0.35 + k / 3) % 1)), 4, '#ffffff', orange, 2);
    if (blocked) {
      const [mx, my] = at((t0 + t1) / 2);
      disc(v, mx, my, 13, red, '#ffffff', 2);
      g.fillStyle = '#ffffff';
      g.fillRect(mx - 7, my - 2.2, 14, 4.4);
    }
  }
  spots.forEach(([x, sy], i) => {
    const box: Rect = { x: x - s / 2, y: sy - s / 2, w: s, h: s };
    const on = reached(seen, i);
    disc(v, x, sy, s * 0.5, withAlpha(sel === i ? blue : v.th.text, sel === i ? 0.14 : 0.05), sel === i ? blue : undefined, 2.5);
    g.save();
    if (!on) g.globalAlpha = 0.3;
    if (i === 0) photo(v, 'person-vorne', { x: box.x, y: box.y + s * 0.05, w: s, h: s * 0.9 });
    else if (i === 1) {
      grass(v, box.x + s * 0.16, sy + s * 0.27, s * 0.7, s * 0.62, 5, 22);
      if (on) for (const [u, w] of [[-0.2, 0.2], [0.04, 0.27], [0.24, 0.18]] as const) egg(v, x + u * s, sy + w * s, s * 0.055);
    } else if (i === 2) photo(v, 'rind', { x: box.x + s * 0.05, y: box.y + s * 0.08, w: s * 0.9, h: s * 0.8 });
    else meat(v, x, sy, s * 0.34, on && seen !== 4);
    g.restore();
    const pw = Math.min(s * 0.95, 104);
    plate(v, { x: x - pw / 2, y: sy + s * 0.5 - 20, w: pw, h: 21 }, loc(v, STATION[i]!.name), sel === i ? blue : orange, 13, sel === i);
    v.hit(`band-${i}`, { x: x - s * 0.55, y: sy - s * 0.55, w: s * 1.1, h: s * 1.1 }, loc(v, STATION[i]!.name));
  });
  // Lupe in der Mitte: So sieht der Bandwurm an dieser Station aus
  const R = Math.min(q.w * 0.17, q.h * 0.2);
  const k = sel < 0 ? 0 : sel;
  zoomCircle(v, cx, cy, R, (box) => {
    const on = reached(seen, k);
    g.fillStyle = k === 0 ? '#f3c4b8' : k === 1 ? '#dfe9c8' : '#b4453f';
    g.fillRect(box.x, box.y, box.w, box.h);
    if (k >= 2) muscle(v, box);
    if (k === 0) worm(v, cx, cy, R * 0.95);
    else if (!on) return;
    else if (k === 1) egg(v, cx, cy, R * 0.6);
    else if (seen !== 4 || k === 2) cyst(v, cx, cy, R * 0.45);
  });

  card(v, b);
  const at = sel < 0 ? 0 : sel;
  const y1 = cardTitle(v, b, v.hide ? loc(v, STATION[at]!.name) : `${loc(v, STATION[at]!.name)}: ${loc(v, STATION[at]!.role)}`, blue);
  const [x, w] = [b.x + 14, b.w - 28];
  const say = v.hide ? T(v, 'In welcher Form lebt der Bandwurm hier? Ist dies der Endwirt, ein Zwischenwirt oder keiner von beiden?', 'In which form does the tapeworm live here? Is this the final host, an intermediate host or neither?') : loc(v, STATION[at]!.text);
  let ty = y1 + paragraph(v, say, x, y1, w, { size: size(f), maxH: f.narrow ? 92 : 128 }) + 12;
  label(v, T(v, 'Wo willst du den Kreis sperren?', 'Where do you want to block the cycle?'), x, ty + 7, { size: fit(v, T(v, 'Wo willst du den Kreis sperren?', 'Where do you want to block the cycle?'), 14.5, w, 650), weight: 650 });
  ty += 20;
  ty += chipRow(v, x, ty, w, STOPS.map((o, i) => ({ id: `stopp-${i + 1}`, name: o.name, on: stop === i + 1, color: red })), 2) + 11;
  const out = v.hide
    ? T(v, 'Begründe: Läuft der Kreis mit dieser Sperre weiter?', 'Give reasons: does the cycle go on with this block?')
    : stop === 0
      ? T(v, 'Der Kreis läuft. Sperre eine Stelle.', 'The cycle goes on. Block one point.')
      : `${loc(v, STOPS[stop - 1]!.text)} ${T(v, 'Eine einzige Sperre genügt.', 'A single block is enough.')}`;
  const end = f.narrow ? b.y + b.h : b.y + b.h - 112;
  paragraph(v, out, x, ty, w, { size: size(f), maxH: end - ty - 6 });
  if (f.narrow) return;
  const facts: [string, string][] = [
    [T(v, 'Länge', 'Length'), T(v, '4 bis 12 m', '4 to 12 m')],
    [T(v, 'reife Glieder am Tag', 'ripe segments per day'), T(v, '4 bis 9', '4 to 9')],
    [T(v, 'Eier je Glied', 'eggs per segment'), T(v, 'rund 100 000', 'about 100,000')],
  ];
  roundRect(g, x - 4, end, w + 8, 100, 10);
  g.fillStyle = withAlpha(orange, 0.1);
  g.fill();
  facts.forEach(([n, t], i) => {
    label(v, n, x + 8, end + 22 + i * 28, { size: 14 });
    label(v, t, x + w - 8, end + 22 + i * 28, { size: 14, weight: 650, align: 'right' });
  });
}

/* ---------- Zecke ---------- */
const STAGE: readonly { name: BiText; text: BiText }[] = [
  { name: L('Ei', 'Egg'), text: L('Das Weibchen legt viele Eier auf einmal am Boden ab. Ein Ei braucht keinen Wirt.', 'The female lays many eggs at once on the ground. An egg needs no host.') },
  { name: L('Larve', 'Larva'), text: L('Sechs Beine. Sie saugt einmal Blut, oft an Mäusen, fällt ab, häutet sich und wird zur Nymphe.', 'Six legs. It sucks blood once, often on mice, drops off, moults and becomes a nymph.') },
  { name: L('Nymphe', 'Nymph'), text: L('Acht Beine. Sie saugt an kleinen und mittelgroßen Tieren, auch an Menschen. Danach häutet sie sich zur erwachsenen Zecke.', 'Eight legs. It feeds on small and medium-sized animals, on people too. Then it moults into an adult tick.') },
  { name: L('Erwachsen', 'Adult'), text: L('Das Weibchen saugt an größeren Tieren wie Reh und Hund, auch an Menschen. Dann legt es Eier und stirbt.', 'The female feeds on larger animals such as deer and dogs, on people too. Then it lays eggs and dies.') },
];
const HOST_NAME: readonly BiText[] = [L('Maus', 'Mouse'), L('Amsel', 'Blackbird'), L('Hund', 'Dog'), L('Reh', 'Deer')];
/** Lage von Rücken (Bildmitte) und Füßen in den quadratischen Fotos, als Anteil der Höhe */
const BODY = [
  [0.27, 0.86],
  [0.36, 0.86],
  [0.35, 0.845],
  [0.385, 0.955],
] as const;
export function drawTick(v: PanelView, r: Rect, stage: number, height: number, host: number, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.5);
  const [blue, red, green] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  const h = sitAt(stage, height);
  card(v, a, green);
  const y = cardTitle(v, a, T(v, 'Wer streift die Zecke ab?', 'Who brushes against the tick?'), green);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const ground = q.y + q.h - 58;
  const left = q.x + 42;
  // kleine Tiere: Ausschnitt bis zur größten Höhe dieser Stufe, sonst die ganze Höhe
  const range = HOSTS[host]!.top < 20 && stage > 0 ? STAGES[stage]!.reach + 8 : 125;
  const k = (ground - q.y - 10) / range;
  const step = range < 50 ? 5 : 20;
  const lawn = Math.min(26 * k, (ground - q.y) * 0.4);
  const Y = (cm: number) => ground - cm * k;
  const tx = (left + q.x + q.w) / 2;
  clipBox(v, q, () => {
    const sky = g.createLinearGradient(0, q.y, 0, ground);
    sky.addColorStop(0, v.th.dark ? '#22394f' : '#cfe6f5');
    sky.addColorStop(1, v.th.dark ? '#36513f' : '#eef6e4');
    g.fillStyle = sky;
    g.fillRect(q.x, q.y, q.w, q.h);
    g.fillStyle = v.th.dark ? '#3d5a2c' : '#8fb866';
    g.fillRect(q.x, ground, q.w, q.h);
    grass(v, q.x, ground + 4, q.w, lawn, 3, 46);
    const [back, foot] = BODY[host]!;
    const S = (HOSTS[host]!.top * k) / (foot - back);
    photo(v, HOSTS[host]!.id, { x: tx - S / 2, y: ground - foot * S, w: S, h: S });
    grass(v, q.x, ground + 5, q.w, Math.min(9 * k, HOSTS[host]!.top * k * 0.3), 9, 46);
    // der lange Halm, auf dem die Zecke sitzt
    g.strokeStyle = '#4a8234';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(tx, ground + 4);
    g.lineTo(tx, Y(range - 3));
    g.stroke();
  });
  for (let cm = 0; cm <= range - 4; cm += step) {
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(left - 8, Y(cm));
    g.lineTo(left, Y(cm));
    g.stroke();
    if (cm % (2 * step) === 0) plate(v, { x: q.x + 2, y: Y(cm) - 9, w: 31, h: 18 }, String(cm), v.th.muted, 12);
  }
  chipRow(v, q.x + 6, q.y + q.h - 42, q.w - 12, HOSTS.map((_, i) => ({ id: `tier-${i}`, name: L(...(['de', 'en'] as const).map((l) => `${HOST_NAME[i]![l]}${!v.hide && stage > 0 && brushes(i, h) ? ' ✓' : ''}`) as [string, string]), on: host === i, color: green })), 4);
  // Höhe der Zecke als gestrichelte Linie
  g.strokeStyle = withAlpha(red, 0.8);
  g.lineWidth = 1.6;
  g.setLineDash([6, 5]);
  g.beginPath();
  g.moveTo(left, Y(h));
  g.lineTo(tx, Y(h));
  g.stroke();
  g.setLineDash([]);
  const s = [12, 10, 13, 16][stage]!;
  tick(v, tx, Y(h) - (stage === 0 ? 2 : 0), s, stage);
  if (stage > 0) v.grab('hoehe', { x: tx - 24, y: q.y, w: 48, h: ground - q.y + 10 }, (_x, yy) => put({ hoehe: Math.round(Math.max(1, Math.min(STAGES[stage]!.reach, (ground - yy) / k))) }));

  card(v, b);
  const st = STAGES[stage]!;
  const y1 = cardTitle(v, b, loc(v, STAGE[stage]!.name), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1 + chipRow(v, x, y1, w, STAGE.map((o, i) => ({ id: `stufe-${i}`, name: o.name, on: stage === i, color: blue })), f.narrow ? 4 : 2) + 10;
  const ph = f.narrow ? 74 : 128;
  const pic: Rect = { x, y: ty, w: ph * 1.15, h: ph };
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 10);
  g.fillStyle = withAlpha(v.th.text, 0.05);
  g.fill();
  if (stage !== 3 || !photo(v, 'zecke', { x: pic.x + 5, y: pic.y + 4, w: pic.w - 10, h: pic.h - 8 })) tick(v, pic.x + pic.w / 2, pic.y + pic.h * 0.52, ph * (stage === 0 ? 0.42 : 0.35), stage);
  const fx = pic.x + pic.w + 12;
  const legs = stage === 0 ? T(v, 'noch keine Beine', 'no legs yet') : v.hide ? T(v, 'Zähle die Beine.', 'Count the legs.') : T(v, `${st.legs} Beine`, `${st.legs} legs`);
  label(v, legs, fx, pic.y + ph * 0.28, { size: fit(v, legs, 14.5, x + w - fx, 650), weight: 650 });
  const mm = T(v, `etwa ${v.fmt.num(st.mm, 1)} mm groß`, `about ${v.fmt.num(st.mm, 1)} mm in size`);
  label(v, mm, fx, pic.y + ph * 0.52, { size: fit(v, mm, 13.5, x + w - fx) });
  const z = T(v, 'in echt etwa', 'real size about');
  const zw = label(v, z, fx, pic.y + ph * 0.77, { size: 13, color: v.th.muted });
  // 1 mm entspricht auf dem Bildschirm rund 3,8 Pixeln
  disc(v, fx + (zw || 92) + 12, pic.y + ph * 0.77, Math.max(0.8, (st.mm * 3.78) / 2), v.th.text);
  ty += ph + 9;
  if (stage > 0) {
    slider(v, { x, y: ty, w, h: 40 }, { id: 'hoehe-r', text: T(v, 'Höhe am Halm', 'Height on the blade'), value: `${h} cm`, min: 1, max: st.reach, x: h, color: red, set: (n) => put({ hoehe: Math.round(n) }) });
    ty += 46;
  }
  const name = loc(v, HOST_NAME[host]!);
  const hit = brushes(host, h);
  const met = stage === 0 ? '' : hit ? T(v, `${name}: streift die Zecke ab. `, `${name}: brushes against the tick. `) : T(v, `${name}: läuft unter der Zecke durch. `, `${name}: passes below the tick. `);
  const say = v.hide
    ? T(v, 'Welche Tiere streifen die Zecke in dieser Höhe ab? Warum findet man sie nicht hoch oben in Bäumen?', 'Which animals brush against the tick at this height? Why is it not found high up in trees?')
    : `${met}${loc(v, STAGE[stage]!.text)}${h > HOSTS[3].top ? T(v, ' Zecken fallen nicht von Bäumen.', ' Ticks do not fall from trees.') : ''}`;
  paragraph(v, say, x, ty, w, { size: size(f), maxH: b.y + b.h - ty - 6 });
}

/* ---------- Mistel ---------- */
export function drawMistletoe(v: PanelView, r: Rect, kind: number, light: number, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.46);
  const [blue, red, green, orange] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[3]!];
  const green0 = kind === 0;
  const sugar = ownSugar(green0, light);
  const names = [L('Mistel', 'Mistletoe'), L('Schuppenwurz', 'Toothwort')] as const;
  card(v, a, green);
  const y = cardTitle(v, a, green0 ? T(v, 'Mistel auf einem Ast', 'Mistletoe on a branch') : T(v, 'Schuppenwurz auf einer Baumwurzel', 'Toothwort on a tree root'), green, loc(v, names[kind]!));
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const time = v.still ? 1.1 : v.time;
  const split2 = q.y + q.h * 0.56;
  clipBox(v, q, () => {
    const lum = light / 100;
    const sky = g.createLinearGradient(0, q.y, 0, split2);
    const dark = v.th.dark;
    sky.addColorStop(0, dark ? '#1d2c3e' : '#dcecf6');
    sky.addColorStop(1, dark ? '#2a3b35' : '#f4f8ec');
    g.fillStyle = sky;
    g.fillRect(q.x, q.y, q.w, q.h);
    g.fillStyle = `rgba(20,30,60,${(0.38 * (1 - lum)).toFixed(3)})`;
    g.fillRect(q.x, q.y, q.w, split2 - q.y);
  });
  const R = Math.min(q.w * 0.055, 20);
  sun(v, q.x + q.w - R * 2.6, q.y + R * 2.5, R, light / 100);
  const pic: Rect = { x: q.x + q.w * 0.14, y: q.y + 6, w: q.w * 0.66, h: split2 - q.y - 8 };
  if (!green0) toothwort(v, pic);
  else if (!photo(v, 'mistel', pic)) label(v, loc(v, names[0]), pic.x + pic.w / 2, pic.y + pic.h / 2, { size: 16, align: 'center' });
  // Schnitt durch den Wirt: Bast außen, Holz innen, darin die Saugwurzel
  const box: Rect = { x: q.x, y: split2, w: q.w, h: q.y + q.h - split2 };
  clipBox(v, box, () => {
    const band = (u0: number, u1: number, c: string) => {
      g.fillStyle = c;
      g.fillRect(box.x, box.y + u0 * box.h, box.w, (u1 - u0) * box.h + 1);
    };
    band(0, 0.1, '#6b5138');
    band(0.1, 0.34, '#c9d39a');
    band(0.34, 1, '#dcb986');
    g.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) {
      const yy = box.y + box.h * (0.4 + i * 0.09);
      g.strokeStyle = 'rgba(120,80,35,0.45)';
      g.beginPath();
      g.moveTo(box.x, yy);
      g.lineTo(box.x + box.w, yy);
      g.stroke();
    }
    g.strokeStyle = 'rgba(80,100,40,0.5)';
    for (const u of [0.18, 0.26]) {
      g.beginPath();
      g.moveTo(box.x, box.y + u * box.h);
      g.lineTo(box.x + box.w, box.y + u * box.h);
      g.stroke();
    }
    const mx = box.x + box.w * 0.47;
    const deep = box.y + box.h * 0.74;
    const wide = Math.min(box.w * 0.075, 30);
    g.beginPath();
    g.moveTo(mx - wide, box.y);
    g.quadraticCurveTo(mx - wide * 0.9, box.y + box.h * 0.45, mx, deep);
    g.quadraticCurveTo(mx + wide * 0.9, box.y + box.h * 0.45, mx + wide, box.y);
    g.closePath();
    g.fillStyle = green0 ? '#8db45a' : '#e7cfc9';
    g.fill();
    g.strokeStyle = green0 ? '#4f7530' : '#a5647c';
    g.lineWidth = 2;
    g.stroke();
    // Wasser fließt im Holz und biegt in die Saugwurzel ab
    const flow = (c: string, n: number, lane: number, off: number, speed: number) => {
      for (let i = 0; i < n; i++) {
        const t = (time * speed + i / n + off) % 1;
        const yy = box.y + box.h * lane;
        const turn = i % 2 === 0;
        const end = turn ? mx - 2 + off * 8 : box.x + box.w;
        const len = turn ? end - box.x + (yy - box.y) : box.w;
        const d = t * len;
        const along = end - box.x;
        if (!turn || d < along) disc(v, box.x + d, yy, 4.2, c, 'rgba(0,0,0,0.35)', 1);
        else disc(v, end, yy - (d - along), 4.2, c, 'rgba(0,0,0,0.35)', 1);
      }
    };
    flow(blue, 10, 0.45, 0.02, 0.09);
    flow(blue, 10, 0.62, 0.55, 0.09);
    if (!green0) flow(orange, 10, 0.52, 0.3, 0.08);
    else {
      // Zucker im Bast des Wirts zieht vorbei
      for (let i = 0; i < 7; i++) {
        const t = (time * 0.06 + i / 7) % 1;
        const px = box.x + t * box.w;
        if (Math.abs(px - mx) > wide + 4) disc(v, px, box.y + box.h * 0.22, 4.2, orange, 'rgba(0,0,0,0.35)', 1);
      }
    }
  });
  const cap = (u: number, text: string, c: string, wide = 104) => {
    const w = Math.min(box.w * 0.34, wide);
    plate(v, { x: box.x + box.w - w - 6, y: box.y + box.h * u - 10, w, h: 20 }, text, c, 12);
  };
  cap(0.2, T(v, 'Bast: Zucker', 'phloem: sugar'), orange);
  cap(0.84, v.hide ? T(v, 'Holz', 'wood') : green0 ? T(v, 'Holz: Wasser', 'wood: water') : T(v, 'Holz: auch Zucker', 'wood: sugar too'), blue, green0 || v.hide ? 104 : 136);
  plate(v, { x: box.x + 6, y: box.y + box.h - 27, w: Math.min(box.w * 0.44, 150), h: 21 }, T(v, 'Schnitt: Saugwurzel', 'section: sucker root'), green, 12.5);

  card(v, b);
  const y1 = cardTitle(v, b, v.hide ? loc(v, names[kind]!) : green0 ? T(v, 'Ein Halbparasit', 'A hemiparasite') : T(v, 'Ein Vollparasit', 'A full parasite'), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1 + chipRow(v, x, y1, w, names.map((n, i) => ({ id: `art-${i}`, name: n, on: kind === i, color: green })), 2) + 10;
  slider(v, { x, y: ty, w, h: 40 }, { id: 'licht', text: T(v, 'Licht', 'Light'), value: `${light} %`, min: 0, max: 100, x: light, color: orange, set: (n) => put({ licht: Math.round(n / 5) * 5 }) });
  ty += 47;
  const word = (s: number) => (s > 0.6 ? T(v, 'viel', 'much') : s > 0.25 ? T(v, 'mittel', 'medium') : s > 0.02 ? T(v, 'wenig', 'little') : T(v, 'nichts', 'nothing'));
  meter(v, x, ty, w, T(v, 'Wasser vom Wirt', 'Water from the host'), word(1), v.hide ? null : 0.9, blue);
  meter(v, x, ty + 36, w, T(v, 'Zucker selbst gebildet', 'Sugar made itself'), word(sugar), v.hide ? null : sugar, green);
  meter(v, x, ty + 72, w, T(v, 'Zucker vom Wirt', 'Sugar from the host'), word(green0 ? 0.15 : 0.9), v.hide ? null : green0 ? 0.15 : 0.9, red);
  ty += 112;
  const short = f.narrow && !v.hide;
  const say = v.hide
    ? T(v, 'Achte auf die Farbe der Pflanze. Welche Stoffe holt sie vom Wirt, welche bildet sie selbst?', 'Look at the colour of the plant. Which substances does it take from the host, which does it make itself?')
    : green0
      ? light < 15
        ? T(v, 'Ohne Licht bildet auch die Mistel kaum Zucker.', 'Without light even the mistletoe makes hardly any sugar.')
        : short
          ? T(v, 'Grüne Blätter: Die Mistel betreibt selbst Fotosynthese. Vom Baum holt sie Wasser und Mineralstoffe.', 'Green leaves: mistletoe carries out its own photosynthesis. It takes water and minerals from the tree.')
          : T(v, 'Grüne Blätter: Die Mistel betreibt selbst Fotosynthese. Vom Baum holt sie vor allem Wasser und Mineralstoffe. Ein starker Befall schwächt den Baum.', 'Green leaves: mistletoe carries out its own photosynthesis. It mainly takes water and minerals from the tree. Heavy growth weakens the tree.')
      : T(v, 'Kein Blattgrün: Die Schuppenwurz kann keinen Zucker bilden, auch nicht bei viel Licht. Sie holt alles vom Wirt.', 'No chlorophyll: toothwort cannot make sugar, not even in strong light. Everything comes from the host.');
  paragraph(v, say, x, ty, w, { size: size(f), maxH: b.y + b.h - ty - 6 });
}

/* ---------- Kuckuck ---------- */
const BIRD = [L('Teichrohrsänger', 'Reed warbler'), L('Heckenbraunelle', 'Dunnock')] as const;
export function drawCuckoo(v: PanelView, r: Rect, start: number, host: number, gen: number, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.41);
  const [blue, red, green, , violet] = v.th.series as readonly string[] as [string, string, string, string, string];
  const line = likeness(host, start / 100);
  const now = line[gen]!;
  const p = rejects(host, now);
  card(v, a, violet);
  const y = cardTitle(v, a, T(v, `Nest: ${BIRD[host]!.de}`, `Nest: ${BIRD[host]!.en.toLowerCase()}`), violet);
  const q: Rect = { x: a.x + 12, y, w: a.w - 24, h: a.y + a.h - 10 - y };
  const rowH = 52;
  const R = Math.min(q.w * 0.45, (q.h - rowH - 8) / 2.16);
  nest(v, q.x + q.w / 2, q.y + R * 1.1, R, host, now);
  const tagW = 92;
  plate(v, { x: q.x + q.w - tagW, y: q.y, w: tagW, h: 21 }, T(v, 'Kuckucksei', 'cuckoo egg'), red, 12.5);
  // von 20 Nestern: entfernte Eier durchgestrichen
  const ry = q.y + q.h - rowH;
  const out = Math.round(p * 20);
  label(v, v.hide ? T(v, '20 Nester: Wie viele Eier fliegen hinaus?', '20 nests: how many eggs are thrown out?') : T(v, `Ei entfernt: in ${out} von 20 Nestern`, `Egg removed: in ${out} of 20 nests`), q.x, ry + 7, { size: fit(v, '20 Nester: Wie viele Eier fliegen hinaus?', 13.5, q.w, 650), weight: 650 });
  const step = q.w / 20;
  for (let i = 0; i < 20; i++) {
    const [ex, ey] = [q.x + (i + 0.5) * step, ry + 33];
    const e = Math.min(step * 0.4, 9);
    const gone = !v.hide && i < out;
    g.beginPath();
    g.ellipse(ex, ey, e * 0.8, e, 0, 0, TAU);
    g.fillStyle = v.hide ? withAlpha(v.th.text, 0.12) : gone ? withAlpha(red, 0.2) : green;
    g.fill();
    g.strokeStyle = v.hide ? v.th.muted : gone ? red : withAlpha(ink(v), 0.4);
    g.lineWidth = 1.3;
    g.stroke();
    if (gone) {
      g.beginPath();
      g.moveTo(ex - e, ey + e);
      g.lineTo(ex + e, ey - e);
      g.stroke();
    }
  }

  const textH = f.narrow ? 60 : 84;
  const ax = chart(v, b, { title: T(v, 'Ähnlichkeit der Kuckuckseier', 'Likeness of the cuckoo eggs'), accent: blue, x1: GENERATIONS, y1: 100, xTicks: [0, 10, 20, 30, 40], yTicks: [0, 25, 50, 75, 100], xLabel: '', yLabel: '%', extraTop: 86, extraBottom: textH });
  const [x, w] = [b.x + 14, b.w - 28];
  const top = b.y + 39;
  chipRow(v, x, top, w, BIRD.map((n, i) => ({ id: `wirt-${i}`, name: n, on: host === i, color: violet })), 2);
  slider(v, { x, y: top + 40, w, h: 40 }, { id: 'aehn', text: T(v, 'Ähnlichkeit am Anfang', 'Likeness at the start'), value: `${start} %`, min: 0, max: 100, x: start, color: blue, set: (n) => put({ aehn: Math.round(n / 5) * 5 }) });
  label(v, T(v, 'Generation', 'generation'), ax.right, ax.bottom + 28, { size: 12, align: 'right', color: v.th.muted });
  if (!v.hide) curve(v, ax, GENERATIONS, (t) => {
    const i = Math.min(GENERATIONS - 1, Math.floor(t));
    return 100 * (line[i]! + (line[i + 1]! - line[i]!) * (t - i));
  }, blue, { fill: true });
  handle(v, ax, gen, v.hide ? null : 100 * now, red);
  v.grab('gen', { x: ax.left - 12, y: ax.top - 8, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 24 }, (px) => put({ gen: Math.round(Math.max(0, Math.min(GENERATIONS, ax.invX(px)))) }));
  const ty = ax.bottom + 39;
  const say = v.hide
    ? T(v, 'Wie ändert sich die Ähnlichkeit über viele Generationen? Begründe.', 'How does the likeness change over many generations? Give reasons.')
    : host === 0
      ? T(v, `Generation ${gen}: ${Math.round(100 * now)} % ähnlich. Unähnliche Eier wirft der Wirt öfter hinaus. Ähnliche bleiben liegen und haben Nachkommen.`, `Generation ${gen}: ${Math.round(100 * now)}% alike. The host throws out unlike eggs more often. Similar ones stay and have offspring.`)
      : T(v, `Generation ${gen}: ${Math.round(100 * now)} % ähnlich. Die Heckenbraunelle entfernt fremde Eier kaum. So bringt Ähnlichkeit fast keinen Vorteil.`, `Generation ${gen}: ${Math.round(100 * now)}% alike. The dunnock hardly ever removes foreign eggs. So likeness brings almost no advantage.`);
  paragraph(v, say, x, ty, w, { size: size(f), maxH: b.y + b.h - ty - 5 });
}

/* ---------- Beziehungen ---------- */
export const groupsOf = (v: PanelView): SortGroup[] => [
  { key: 'p', name: L('Parasitismus', 'Parasitism'), color: v.th.series[1]! },
  { key: 's', name: L('Symbiose', 'Symbiosis'), color: v.th.series[2]! },
  { key: 'r', name: L('Räuber, Beute', 'Predation'), color: v.th.series[3]! },
];
export const PAIRS: readonly SortItem[] = [
  { pic: 'floh', name: L('Floh und Hund', 'Flea and dog'), clue: L('Der Floh saugt Blut. Der Hund lebt weiter, es juckt ihn.', 'The flea sucks blood. The dog lives on, but it itches.'), group: 'p' },
  { pic: 'honigbiene', name: L('Honigbiene und Blüte', 'Honeybee and flower'), clue: L('Die Biene bekommt Nektar, die Blüte wird bestäubt.', 'The bee gets nectar, the flower is pollinated.'), group: 's' },
  { pic: 'luchs', name: L('Luchs und Reh', 'Lynx and deer'), clue: L('Der Luchs tötet das Reh und frisst davon.', 'The lynx kills the deer and feeds on it.'), group: 'r' },
  { pic: 'mistel', name: L('Mistel und Apfelbaum', 'Mistletoe and apple tree'), clue: L('Die Mistel zapft das Wasser des Baums an.', 'The mistletoe taps the water of the tree.'), group: 'p' },
  { pic: 'marienkaefer', name: L('Marienkäfer und Blattlaus', 'Ladybird and aphid'), clue: L('Der Käfer frisst am Tag viele ganze Blattläuse.', 'The beetle eats many whole aphids a day.'), group: 'r' },
  { pic: 'wurzelknoellchen', name: L('Klee und Knöllchenbakterien', 'Clover and nodule bacteria'), clue: L('Der Klee bekommt Stickstoff, die Bakterien bekommen Zucker.', 'The clover gets nitrogen, the bacteria get sugar.'), group: 's' },
  { pic: 'kopflaus', name: L('Kopflaus und Mensch', 'Head louse and human'), clue: L('Sie saugt Blut und klammert sich an Haare. Mit Sauberkeit hat das nichts zu tun.', 'It sucks blood and clings to hair. This has nothing to do with cleanliness.'), group: 'p' },
  { pic: 'steinpilz', name: L('Steinpilz und Fichte', 'Penny bun and spruce'), clue: L('Der Pilz liefert Wasser und Mineralstoffe, der Baum Zucker.', 'The fungus supplies water and minerals, the tree supplies sugar.'), group: 's' },
  { pic: 'waldkauz', name: L('Waldkauz und Maus', 'Tawny owl and mouse'), clue: L('Der Kauz fängt die Maus und verschluckt sie ganz.', 'The owl catches the mouse and swallows it whole.'), group: 'r' },
  { pic: 'bandwurm', name: L('Bandwurm und Mensch', 'Tapeworm and human'), clue: L('Er lebt im Darm von Nährstoffen seines Wirts, oft jahrelang.', 'It lives in the gut on nutrients of its host, often for years.'), group: 'p' },
  { pic: 'ameise', name: L('Ameise und Blattlaus', 'Ant and aphid'), clue: L('Die Ameise trinkt Honigtau und verteidigt dafür die Blattläuse.', 'The ant drinks honeydew and defends the aphids in return.'), group: 's' },
  { pic: 'hecht', name: L('Hecht und Rotauge', 'Pike and roach'), clue: L('Der Hecht lauert im Kraut und packt kleinere Fische.', 'The pike lurks among the plants and seizes smaller fish.'), group: 'r' },
];

/* ---------- Bilder der Aufgaben ---------- */
export interface TaskFigure {
  pics?: readonly string[];
  /** Zeckenstufe */
  tick?: number;
  /** Nest mit Ähnlichkeit 0 bis 1 */
  nest?: { host: number; like: number };
  /** Finne im Muskel */
  cyst?: boolean;
  egg?: boolean;
}
export function drawTaskPic(v: PanelView, r: Rect, t: TaskFigure): void {
  const R = Math.min(r.w, r.h) * 0.45;
  const [cx, cy] = [r.x + r.w / 2, r.y + r.h / 2];
  if (t.tick !== undefined) tick(v, cx, cy + R * 0.05, R * 0.72, t.tick);
  else if (t.nest) nest(v, cx, cy, R, t.nest.host, t.nest.like);
  else if (t.cyst) zoomCircle(v, cx, cy, R, (b) => {
    muscle(v, b);
    cyst(v, cx, cy, R * 0.42);
  });
  else if (t.egg) egg(v, cx, cy, R * 0.8);
  else photoRow(v, r, t.pics ?? []);
}
