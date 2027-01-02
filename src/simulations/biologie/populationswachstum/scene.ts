/** Ansichten: Teich, Geburten und Todesfälle, Faktoren, Nachkommen, Fischen, Rentiere. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chipRow, curve, frame, handle, L, label, loc, meter, num as formatted, paragraph, photoRow, plate, row, slider, split, T, type Axes, type PanelView } from '../../../sim-core/bio';
import { clipBox, disc, drawIsland, drawMeadow, drawPond, drawSea, stand } from './draw';
import { adults, ADULT, BEST, birthRate, capacity, COUNTS, cover, deathRate, decode, dense, estimate, FACTORS, fishery, fullDay, gain, halfDay, herd, K, lichen, LOSS, survivors, YEARS, type Factor } from './model';
import { FACTOR_NAMES, FACTOR_WHY } from './names';

const clampTo = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const dec = (v: PanelView, x: number, d = 1): string => x.toFixed(d).replace('-', '−').replace('.', v.lang === 'de' ? ',' : '.');
type Set = (x: Record<string, number | string | boolean>) => void;
const axisText = (v: PanelView, ax: Axes, text: string): void => void label(v, text, ax.right, ax.bottom + 30, { size: 12, align: 'right', color: v.th.muted });
function dashed(v: PanelView, color: string, ...p: readonly [number, number][]): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1.8;
  g.setLineDash([6, 5]);
  g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
}

/* ---------- Teich ---------- */
export function drawDuckweed(v: PanelView, r: Rect, t: number, d: number, tip: number, set: Set): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.47);
  const green = v.th.series[2]!;
  const tone = v.th.series[4]!;
  const end = fullDay(d);
  const now = Math.min(t, end);
  const c = cover(now, d);
  const pct = c * 100;
  const text = pct < 1 ? T(v, 'unter 1 %', 'below 1%') : `${Math.round(pct)} %`;
  card(v, a, green);
  const y = cardTitle(v, a, `${T(v, 'Tag', 'Day')} ${dec(v, now, now % 1 ? 1 : 0)}${v.hide ? '' : `: ${text} ${T(v, 'bedeckt', 'covered')}`}`, green);
  drawPond(v, { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 54 - y }, c);
  slider(v, { x: a.x + 14, y: a.y + a.h - 46, w: a.w - 28, h: 40 }, { id: 't', text: T(v, 'Zeit', 'Time'), value: `${T(v, 'Tag', 'day')} ${dec(v, now, now % 1 ? 1 : 0)}`, min: 0, max: end, x: now, color: green, set: (x) => set({ t: Math.round(x * 2) / 2 }) });

  const ex = f.narrow ? 96 : 138;
  const ax = chart(v, b, { title: T(v, 'Wann ist der Teich halb voll?', 'When is the pond half full?'), accent: tone, x1: end, y1: 100, xTicks: [0, 2, 4, 6, 8, 10].map((k) => k * d), yTicks: [0, 25, 50, 75, 100], xLabel: '', yLabel: T(v, '% vom Teich bedeckt', '% of the pond covered'), extraBottom: ex });
  axisText(v, ax, T(v, 'Tage', 'days'));
  dashed(v, withAlpha(v.th.muted, 0.8), [ax.left, ax.Y(50)], [ax.right, ax.Y(50)]);
  if (!v.hide) curve(v, ax, now, (x) => cover(x, d) * 100, green, { width: 3.4, fill: true });
  // Tipp als Fahne
  const guess = Math.min(tip, end);
  const px = ax.X(guess);
  dashed(v, tone, [px, ax.top], [px, ax.bottom]);
  const pw = f.narrow ? 74 : 84;
  plate(v, { x: clampTo(px - pw / 2, ax.left, ax.right - pw), y: ax.top - 4, w: pw, h: 25 }, `${T(v, 'Tipp', 'guess')}: ${dec(v, guess, 0)}`, tone, 13, true);
  disc(v.g, ax.X(now), v.hide ? ax.bottom : ax.Y(pct), 6, green);
  v.grab('tipp', { x: ax.left - 8, y: ax.top - 10, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 24 }, (x) => set({ tipp: clampTo(Math.round(ax.invX(x)), 0, end) }));
  const sy = ax.bottom + 40;
  slider(v, { x: b.x + 14, y: sy, w: b.w - 28, h: 40 }, { id: 'd', text: T(v, 'verdoppelt sich in', 'doubles in'), value: d === 1 ? T(v, '1 Tag', '1 day') : `${d} ${T(v, 'Tagen', 'days')}`, min: 1, max: 4, x: d, color: v.th.series[0]!, set: (x) => set({ d: Math.round(x), t: 0, tipp: Math.round((guess / end) * fullDay(Math.round(x))) }) });
  const done = !v.hide && now >= end;
  const say = done
    ? guess === halfDay(d)
      ? T(v, `Richtig getippt: Am Tag ${halfDay(d)} ist er halb voll, eine Verdopplung später ganz.`, `Good guess: it is half full on day ${halfDay(d)} and completely full one doubling later.`)
      : T(v, `Halb voll erst am Tag ${halfDay(d)}. Die zweite Hälfte kommt in einer einzigen Verdopplung dazu.`, `Half full only on day ${halfDay(d)}. The second half is added in a single doubling.`)
    : T(v, `Am Anfang ist etwa 1/1000 bedeckt, am Tag ${end} alles. Ziehe die Fahne, dann lass die Tage laufen.`, `At the start about 1/1000 is covered, on day ${end} everything. Drag the flag, then let the days pass.`);
  paragraph(v, say, b.x + 14, sy + 46, b.w - 28, { size: 14.5, maxH: b.y + b.h - sy - 54 });
}

/* ---------- Geburten und Todesfälle ---------- */
export function drawRates(v: PanelView, r: Rect, n: number, b0: number, d0: number, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.46, 0.42);
  const green = v.th.series[2]!;
  const red = v.th.series[1]!;
  const k = capacity(b0, d0);
  const born = birthRate(b0, n) * n;
  const dead = deathRate(d0, n) * n;
  const diff = Math.round(born) - Math.round(dead);
  const same = Math.abs(n - k) < 6;
  card(v, a, green);
  const y = cardTitle(v, a, `${Math.round(n)} ${T(v, 'Kaninchen auf der Wiese', 'rabbits in the meadow')}`, green, `${Math.round(n)} ${T(v, 'Kaninchen', 'rabbits')}`);
  const low = f.narrow ? 62 : 104;
  drawMeadow(v, { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - low - y - 4 }, Math.min(40, Math.ceil(n / 25)), 0, f.narrow ? 54 : 74, 12);
  const my = a.y + a.h - low + 8;
  row(v, a.x + 14, my, a.w - 28, green, T(v, 'Geburten in einem Jahr', 'births in one year'), v.hide ? '?' : `+${Math.round(born)}`);
  row(v, a.x + 14, my + 22, a.w - 28, red, T(v, 'Todesfälle in einem Jahr', 'deaths in one year'), v.hide ? '?' : `−${Math.round(dead)}`);
  if (!f.narrow) {
    const say = v.hide ? T(v, 'Wächst oder schrumpft der Bestand?', 'Does the population grow or shrink?') : same ? T(v, 'Gleich viele: Die Zahl bleibt, obwohl Junge geboren werden.', 'Equal: the number stays although young are born.') : diff > 0 ? T(v, `Der Bestand wächst um ${diff} im Jahr.`, `The population grows by ${diff} a year.`) : T(v, `Der Bestand schrumpft um ${-diff} im Jahr.`, `The population shrinks by ${-diff} a year.`);
    paragraph(v, say, a.x + 14, my + 40, a.w - 28, { size: 14.5, maxH: 46 });
  }

  const ex = f.narrow ? 92 : 56;
  const ax = chart(v, b, { title: v.hide ? T(v, 'Wo bleibt die Zahl stehen?', 'Where does the number stop?') : T(v, `Kapazität: ${Math.round(k)} Tiere`, `Capacity: ${Math.round(k)} animals`), accent: v.th.series[0]!, x1: 1000, y1: 1, xTicks: [0, 200, 400, 600, 800, 1000], yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1], xLabel: '', yLabel: T(v, 'je Tier und Jahr', 'per animal and year'), extraBottom: ex });
  axisText(v, ax, T(v, 'Kaninchen auf der Wiese', 'rabbits in the meadow'));
  curve(v, ax, 1000, (x) => birthRate(b0, x), green, { width: 3.4 });
  curve(v, ax, 1000, (x) => Math.min(1, deathRate(d0, x)), red, { width: 3.4 });
  label(v, T(v, 'Geburten', 'births'), ax.X(20), ax.Y(birthRate(b0, 0)) - 11, { size: 13, weight: 650, color: green });
  label(v, T(v, 'Todesfälle', 'deaths'), ax.X(900), ax.Y(Math.min(1, deathRate(d0, 900))) - 14, { size: 13, weight: 650, align: 'right', color: red });
  if (!v.hide && k > 0) {
    const kx = ax.X(k);
    const ky = ax.Y(birthRate(b0, k));
    dashed(v, withAlpha(v.th.text, 0.6), [kx, ky], [kx, ax.bottom]);
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(kx, ky, 8, 0, Math.PI * 2);
    g.stroke();
  }
  // Abstand zwischen beiden Geraden beim jetzigen Bestand
  const nx = ax.X(n);
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.85);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(nx, ax.Y(birthRate(b0, n)));
  g.lineTo(nx, ax.Y(Math.min(1, deathRate(d0, n))));
  g.stroke();
  handle(v, ax, n, null, v.th.series[0]!);
  v.grab('n', { x: ax.left - 8, y: ax.top - 8, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 26 }, (x) => set({ n: clampTo(Math.round(ax.invX(x) / 10) * 10, 10, 1000) }));
  const sy = ax.bottom + 42;
  const sw = f.narrow ? b.w - 28 : (b.w - 46) / 2;
  slider(v, { x: b.x + 14, y: sy, w: sw, h: 40 }, { id: 'b0', text: T(v, 'Futter (Geburten)', 'Food (births)'), value: dec(v, b0, 2), min: 0.3, max: 0.9, x: b0, color: green, set: (x) => set({ b0: Math.round(x * 20) / 20 }) });
  slider(v, { x: f.narrow ? b.x + 14 : b.x + 32 + sw, y: f.narrow ? sy + 42 : sy, w: sw, h: 40 }, { id: 'd0', text: T(v, 'Gefahr (Todesfälle)', 'Danger (deaths)'), value: dec(v, d0, 2), min: 0, max: 0.4, x: d0, color: red, set: (x) => set({ d0: Math.round(x * 20) / 20 }) });
}

/* ---------- Was trifft wen? ---------- */
export function drawFactors(v: PanelView, r: Rect, fk: Factor, loose: boolean, said: string): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const blue = v.th.series[0]!;
  const top: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: W, h: Math.round((r.h - 2 * f.pad - f.gap) * (f.narrow ? 0.76 : 0.7)) };
  const bot: Rect = { x: top.x, y: top.y + top.h + f.gap, w: W, h: r.h - 2 * f.pad - f.gap - top.h };
  card(v, top, blue);
  let y = cardTitle(v, top, loose ? loc(v, FACTOR_NAMES[fk]) : T(v, 'Wähle, was auf beide Wiesen wirkt', 'Choose what acts on both meadows'), blue);
  y += chipRow(v, top.x + 10, y, top.w - 20, FACTORS.map((x) => ({ id: `fk-${x}`, name: FACTOR_NAMES[x], on: loose && x === fk, color: blue })), f.narrow ? 2 : 5) + 8;
  const h = top.y + top.h - y - 10;
  const box = (i: number): Rect => (f.narrow ? { x: top.x + 10, y: y + i * ((h + 6) / 2), w: top.w - 20, h: (h - 6) / 2 } : { x: top.x + 10 + i * ((top.w - 12) / 2), y, w: (top.w - 28) / 2, h });
  const loss = LOSS[fk];
  ([10, 40] as const).forEach((n, i) => {
    const q = box(i);
    drawMeadow(v, q, n, loose ? (loss[i]! * n) / 10 : 0, f.narrow ? 46 : 62, 51 + i * 9, loose && (fk === 'kaelte' || fk === 'flut') ? fk : undefined);
    plate(v, { x: q.x + 8, y: q.y + 8, w: f.narrow ? 122 : 136, h: 26 }, i ? T(v, 'dicht besiedelt', 'dense') : T(v, 'dünn besiedelt', 'sparse'), blue, 13, true);
    if (loose) plate(v, { x: q.x + q.w - 104, y: q.y + 8, w: 96, h: 26 }, v.hide ? '− ? %' : loss[i] ? `− ${loss[i]! * 10} %` : '0 %', v.th.series[1]!, 14, true);
  });

  const i = FACTORS.indexOf(fk);
  const got = said[i] === 'j' || said[i] === 'n' ? said[i]! : null;
  const ok = got === (dense(fk) ? 'j' : 'n');
  const tone = v.th.series[4]!;
  card(v, bot, tone);
  const y1 = cardTitle(v, bot, T(v, 'Hängt der Anteil der Verluste von der Dichte ab?', 'Does the share of losses depend on density?'), tone, T(v, 'Kommt es auf die Dichte an?', 'Does density matter?'));
  if (!loose) {
    paragraph(v, T(v, 'Auf beiden Wiesen ist gleich viel Platz und Gras. Jedes Bild steht für eine Kaninchenfamilie.', 'Both meadows have the same space and grass. Each picture stands for one rabbit family.'), bot.x + 14, y1 + 4, bot.w - 28, { size: 14.5, maxH: bot.h - 50 });
    return;
  }
  const cw = f.narrow ? bot.w - 24 : bot.w * 0.5;
  const ch = chipRow(v, bot.x + 12, y1, cw, [
    { id: 'zu-j', name: L('ja, dichteabhängig', 'yes, density-dependent'), on: got === 'j', color: tone },
    { id: 'zu-n', name: L('nein, unabhängig', 'no, independent'), on: got === 'n', color: tone },
  ], 2);
  const say = !got ? T(v, 'Vergleiche die Anteile, nicht die Anzahl.', 'Compare the shares, not the numbers.') : v.hide ? T(v, 'Gemerkt. Begründe deine Wahl.', 'Noted. Give reasons for your choice.') : `${ok ? T(v, '✓ Passt.', '✓ Correct.') : T(v, 'Passt nicht.', 'Not correct.')} ${loc(v, FACTOR_WHY[fk])}`;
  const px = f.narrow ? bot.x + 14 : bot.x + 26 + cw;
  paragraph(v, say, px, f.narrow ? y1 + ch + 8 : y1 + 2, f.narrow ? bot.w - 28 : bot.w - cw - 42, { size: 14.5, maxH: bot.y + bot.h - y1 - (f.narrow ? ch + 14 : 8) });
  if (!f.narrow && bot.h > 130) {
    const n = FACTORS.filter((x, j) => said[j] === (dense(x) ? 'j' : 'n')).length;
    label(v, v.hide ? T(v, 'Prüfe alle fünf Faktoren.', 'Check all five factors.') : T(v, `${n} von 5 Faktoren richtig`, `${n} of 5 factors correct`), bot.x + 14, y1 + ch + 20, { size: 13.5, color: v.th.muted });
  }
}

/* ---------- Viele oder wenige Junge ---------- */
export function drawOffspring(v: PanelView, r: Rect, care: number, young: number, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.5);
  const orange = v.th.series[3]!;
  const blue = v.th.series[0]!;
  const grown = adults(young, care);
  const big = Math.round(grown);
  const who = care >= 6 ? 'elefant' : 'feldmaus';
  card(v, a, orange);
  const y = cardTitle(v, a, T(v, `${young} Junge in einem Leben`, `${young} young in one lifetime`), orange);
  const at = chipRow(v, a.x + 10, y, a.w - 20, [
    { id: 'art-maus', name: L('Feldmaus', 'Common vole'), on: care === 2 && young === 30, color: orange },
    { id: 'art-elefant', name: L('Elefant', 'Elephant'), on: care === 10 && young === 5, color: orange },
  ], 2);
  const low = f.narrow ? 96 : 146;
  const q: Rect = { x: a.x + 10, y: y + at + 8, w: a.w - 20, h: a.y + a.h - low - y - at - 12 };
  clipBox(v, q, () => {
    const w = g.createLinearGradient(0, q.y, 0, q.y + q.h);
    w.addColorStop(0, v.th.dark ? '#3d4a35' : '#e6e2b8');
    w.addColorStop(1, v.th.dark ? '#2b3626' : '#c3c98a');
    g.fillStyle = w;
    g.fillRect(q.x, q.y, q.w, q.h);
  });
  const mw = Math.min(q.w * 0.34, q.h * 0.72);
  stand(v, who, q.x + mw * 0.55, q.y + q.h - 8, mw);
  const z: Rect = { x: q.x + mw * 1.12, y: q.y + 4, w: q.w - mw * 1.12 - 6, h: q.h - 10 };
  const cols = Math.max(1, Math.min(young, Math.round(Math.sqrt((young * z.w) / z.h)) || 1));
  const rows = Math.ceil(young / cols);
  const s = Math.min(z.w / cols, (z.h / rows) * 1.25, 74) * 0.96;
  for (let i = 0; i < young; i++) stand(v, who, z.x + ((i % cols) + 0.5) * (z.w / cols), z.y + (Math.floor(i / cols) + 0.92) * (z.h / rows), s, v.hide || (i * 7) % young < big ? 1 : 0.2, i % 2 > 0);
  const sy = a.y + a.h - low + 4;
  const sw = f.narrow ? a.w - 28 : (a.w - 46) / 2;
  slider(v, { x: a.x + 14, y: sy, w: sw, h: 40 }, { id: 'j', text: T(v, 'Zahl der Jungen', 'Number of young'), value: String(young), min: 1, max: 60, x: young, color: orange, set: (x) => set({ j: Math.round(x) }) });
  slider(v, { x: f.narrow ? a.x + 14 : a.x + 32 + sw, y: f.narrow ? sy + 44 : sy, w: sw, h: 40 }, { id: 'pfl', text: T(v, 'Pflege je Jungtier', 'Care per young'), value: care < 3 ? T(v, 'wenig', 'little') : care < 7 ? T(v, 'mittel', 'medium') : T(v, 'viel', 'much'), min: 0, max: 10, x: care, color: blue, set: (x) => set({ pfl: Math.round(x) }) });
  if (!f.narrow) {
    const t1 = who === 'elefant' ? T(v, 'Elefant: 22 Monate Tragzeit, meist ein Junges, lange Betreuung.', 'Elephant: pregnant for 22 months, usually one calf, long care.') : T(v, 'Feldmaus: 3 Wochen Tragzeit, 5 bis 8 Junge je Wurf.', 'Vole: pregnant for 3 weeks, 5 to 8 young per litter.');
    paragraph(v, t1, a.x + 14, sy + 50, a.w - 28, { size: 14.5, maxH: 44 });
    label(v, T(v, 'Viele Arten liegen zwischen diesen Enden.', 'Many species lie between these extremes.'), a.x + 14, sy + 112, { size: 13, color: v.th.muted });
  }

  const ex = f.narrow ? 62 : 118;
  const ax = chart(v, b, { title: T(v, 'Von 100 Neugeborenen leben noch', 'Of 100 newborns still alive'), accent: blue, x1: 100, y1: 100, xTicks: [0, 25, 50, 75, 100], yTicks: [0, 25, 50, 75, 100], xLabel: '', yLabel: T(v, 'Überlebende', 'survivors'), extraBottom: ex });
  axisText(v, ax, T(v, '% der möglichen Lebenszeit', '% of the possible lifetime'));
  dashed(v, withAlpha(v.th.muted, 0.9), [ax.X(ADULT * 100), ax.top], [ax.X(ADULT * 100), ax.bottom]);
  label(v, T(v, 'erwachsen', 'adult'), ax.X(ADULT * 100) + 6, ax.Y(62), // zwischen beiden Kurven frei
    { size: 12.5, color: v.th.muted });
  if (!v.hide) {
    curve(v, ax, 100, (x) => survivors(x / 100, 2), withAlpha(orange, 0.35), { width: 2, dash: [5, 4] });
    curve(v, ax, 100, (x) => survivors(x / 100, 10), withAlpha(orange, 0.35), { width: 2, dash: [5, 4] });
    curve(v, ax, 100, (x) => survivors(x / 100, care), blue, { width: 3.6 });
    handle(v, ax, ADULT * 100, survivors(ADULT, care), blue);
  }
  const ry = ax.bottom + 48;
  row(v, b.x + 14, ry, b.w - 28, blue, T(v, 'werden erwachsen', 'reach adulthood'), v.hide ? '?' : T(v, `${dec(v, grown)} von ${young}`, `${dec(v, grown)} of ${young}`));
  const say = v.hide ? T(v, 'Zwei müssen die Eltern ersetzen.', 'Two must replace the parents.') : grown < 1.8 ? T(v, 'Weniger als zwei: Der Bestand schrumpft.', 'Fewer than two: the population shrinks.') : grown < 2.3 ? T(v, 'Etwa zwei: Sie ersetzen die Eltern, der Bestand bleibt.', 'About two: they replace the parents, the population stays.') : T(v, 'Mehr als zwei: Der Bestand kann wachsen, solange Platz und Futter reichen.', 'More than two: the population can grow as long as space and food last.');
  paragraph(v, say, b.x + 14, ry + 16, b.w - 28, { size: 14.5, maxH: b.y + b.h - ry - 22 });
}

/* ---------- Fischen ---------- */
export function drawFishing(v: PanelView, r: Rect, q: number, log: string, view: string, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.46, 0.42);
  const blue = v.th.series[0]!;
  const red = v.th.series[1]!;
  const green = v.th.series[2]!;
  const orange = v.th.series[3]!;
  const { stock, caught } = fishery(log);
  const year = caught.length;
  const n = stock.at(-1)!;
  const est = n <= 0 ? 0 : estimate(n, year);
  const empty = n <= 0;
  const over = year >= YEARS || empty;
  const total = Math.round(caught.reduce((x, y) => x + y, 0));
  card(v, a, blue);
  const y = cardTitle(v, a, empty ? T(v, `Jahr ${year}: Der Bestand ist weg`, `Year ${year}: the stock is gone`) : T(v, `Jahr ${year} von ${YEARS}`, `Year ${year} of ${YEARS}`), empty ? red : blue);
  const low = f.narrow ? 74 : 150;
  drawSea(v, { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - low - y - 4 }, Math.ceil(est / 60), q / 175);
  const sy = a.y + a.h - low + 4;
  slider(v, { x: a.x + 14, y: sy, w: a.w - 28, h: 40 }, { id: 'q', text: T(v, 'erlaubter Fang im Jahr', 'allowed catch per year'), value: `${q} t`, min: 0, max: 175, x: q, color: orange, set: (x) => set({ q: Math.round(x / 5) * 5 }) });
  row(v, a.x + 14, sy + 56, a.w - 28, orange, T(v, 'bisher gefangen', 'caught so far'), `${total} t`);
  if (!f.narrow) {
    row(v, a.x + 14, sy + 78, a.w - 28, blue, T(v, 'Bestand, geschätzt', 'stock, estimated'), empty ? '0 t' : T(v, `etwa ${est} t`, `about ${est} t`));
    paragraph(v, over ? T(v, 'Jetzt siehst du rechts den wirklichen Bestand. Versuche es noch einmal anders.', 'Now you see the real stock on the right. Try again in another way.') : T(v, 'Lege die Menge fest und fische. Zählungen im Meer sind ungenau.', 'Set the amount and fish. Counts at sea are inaccurate.'), a.x + 14, sy + 94, a.w - 28, { size: 14.5, maxH: 44 });
  }

  const zu = view === 'zuwachs';
  const head = zu ? T(v, 'So viel wächst in einem Jahr nach', 'This much grows back in one year') : T(v, 'Bestand und Fang', 'Stock and catch');
  const opts = { accent: zu ? green : blue, title: head, xLabel: '', extraTop: 40, extraBottom: f.narrow ? 46 : 58 };
  const chips = [
    { id: 'blick-verlauf', name: L('Verlauf', 'Over time'), on: !zu, color: blue },
    { id: 'blick-zuwachs', name: L('Zuwachs', 'Growth'), on: zu, color: green },
  ];
  let say: string;
  if (zu) {
    const ax = chart(v, b, { ...opts, x1: K, y1: 175, xTicks: [0, 250, 500, 750, 1000], yTicks: [0, 50, 100, 150], yLabel: T(v, 'Tonnen im Jahr', 'tonnes per year') });
    chipRow(v, b.x + 12, ax.top - 64, b.w - 24, chips, 2);
    axisText(v, ax, T(v, 'Bestand in t', 'stock in t'));
    if (!v.hide) curve(v, ax, K, gain, green, { width: 3.6, fill: true });
    dashed(v, orange, [ax.left, ax.Y(q)], [ax.right, ax.Y(q)]);
    label(v, T(v, `Fang ${q} t`, `catch ${q} t`), ax.right - 4, ax.Y(q) + (q > 155 ? 13 : -10), { size: 13, weight: 650, align: 'right', color: orange });
    if (over && !v.hide) handle(v, ax, clampTo(n, 0, K), gain(n), blue);
    say = v.hide ? T(v, 'Bei welchem Bestand wächst am meisten nach?', 'At which stock does most grow back?') : q > BEST ? T(v, 'Der Fang liegt immer über dem Zuwachs. Auf Dauer wird der Bestand leer.', 'The catch is always above the growth. In the long run the stock runs out.') : T(v, 'Am meisten wächst beim halben Bestand nach: 100 t. Bei vollem Meer bleibt kaum Zuwachs.', 'Most grows back at half the stock: 100 t. When the sea is full, there is hardly any growth.');
    paragraph(v, say, b.x + 14, ax.bottom + 42, b.w - 28, { size: 14.5, maxH: b.y + b.h - ax.bottom - 48 });
    return;
  }
  const ax = chart(v, b, { ...opts, x1: YEARS, y1: 1200, xTicks: [0, 5, 10, 15, 20, 25, 30], yTicks: [0, 300, 600, 900, 1200], yLabel: T(v, 'Tonnen', 'tonnes') });
  chipRow(v, b.x + 12, ax.top - 64, b.w - 24, chips, 2);
  axisText(v, ax, T(v, 'Jahre', 'years'));
  const bw = ((ax.right - ax.left) / YEARS) * 0.62;
  caught.forEach((c, i) => {
    g.fillStyle = withAlpha(orange, 0.75);
    g.fillRect(ax.X(i + 0.5) - bw / 2, ax.Y(c), bw, ax.bottom - ax.Y(c));
  });
  stock.forEach((x, i) => {
    if (x <= 0) return;
    const e = estimate(x, i);
    const px = ax.X(i);
    g.strokeStyle = withAlpha(blue, 0.55);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(px, ax.Y(Math.min(1200, e * 1.2)));
    g.lineTo(px, ax.Y(e * 0.8));
    g.stroke();
    disc(g, px, ax.Y(e), 4, blue);
  });
  if (over && !v.hide) {
    g.strokeStyle = green;
    g.lineWidth = 3.4;
    g.beginPath();
    stock.forEach((x, i) => (i ? g.lineTo(ax.X(i), ax.Y(x)) : g.moveTo(ax.X(i), ax.Y(x))));
    g.stroke();
  }
  const quotas = decode(log);
  say = v.hide
    ? T(v, 'Punkte: geschätzter Bestand. Säulen: Fang. Was ist auf Dauer möglich?', 'Dots: estimated stock. Bars: catch. What is possible in the long run?')
    : empty
      ? T(v, `Nach ${year} Jahren ist nichts mehr da. Mehr als 100 t im Jahr wachsen nie nach.`, `After ${year} years nothing is left. More than 100 t a year never grow back.`)
      : over
        ? T(v, `${total} t in ${YEARS} Jahren, übrig sind ${Math.round(n)} t. Grün: der wirkliche Bestand.`, `${total} t in ${YEARS} years, ${Math.round(n)} t remain. Green: the real stock.`)
        : quotas.length
          ? T(v, 'Punkte: geschätzter Bestand mit Unsicherheit. Säulen: Fang.', 'Dots: estimated stock with uncertainty. Bars: catch.')
          : T(v, 'Hole in 30 Jahren möglichst viel Fisch, ohne den Bestand zu leeren.', 'Catch as much fish as possible in 30 years without emptying the stock.');
  paragraph(v, say, b.x + 14, ax.bottom + 42, b.w - 28, { size: 14.5, maxH: b.y + b.h - ax.bottom - 48 });
}

/* ---------- Rentiere ---------- */
export function drawReindeer(v: PanelView, r: Rect, year: number, tip: number, open: boolean, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.48, 0.44);
  const blue = v.th.series[0]!;
  const red = v.th.series[1]!;
  const tone = v.th.series[4]!;
  const shown = open && !v.hide;
  const last = shown ? 1966 : 1963;
  const yr = Math.min(year, last);
  const n = herd(yr);
  const counted = COUNTS.find(([y]) => y === yr);
  const food = lichen(yr);
  card(v, a, blue);
  const num = (x: number) => formatted(x, v.lang);
  const y = cardTitle(v, a, `${yr}: ${counted ? num(counted[1]) : T(v, `etwa ${num(Math.round(n / (n > 999 ? 50 : 5)) * (n > 999 ? 50 : 5))}`, `about ${num(Math.round(n / (n > 999 ? 50 : 5)) * (n > 999 ? 50 : 5))}`)} ${T(v, 'Rentiere', 'reindeer')}`, blue);
  const low = f.narrow ? 84 : 138;
  drawIsland(v, { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - low - y - 4 }, n < 100 ? 1 : Math.ceil(n / 250), food);
  const sy = a.y + a.h - low + 4;
  slider(v, { x: a.x + 14, y: sy, w: a.w - 28, h: 40 }, { id: 'jahr', text: T(v, 'Jahr', 'Year'), value: String(yr), min: 1944, max: 1966, x: yr, color: blue, set: (x) => set({ jahr: clampTo(Math.round(x), 1944, last) }) });
  meter(v, a.x + 14, sy + 46, a.w - 28, T(v, 'Flechten als Winterfutter (Modell)', 'Lichens as winter food (model)'), food > 0.66 ? T(v, 'viel', 'plenty') : food > 0.25 ? T(v, 'weniger', 'less') : T(v, 'fast keine', 'hardly any'), v.hide ? null : food, v.th.series[2]!);
  if (!f.narrow) paragraph(v, T(v, 'Jedes Tier im Bild steht für bis zu 250. Raubtiere gibt es auf der Insel nicht.', 'Each animal in the picture stands for up to 250. There are no predators on the island.'), a.x + 14, sy + 84, a.w - 28, { size: 14.5, maxH: 44 });

  const ex = f.narrow ? 62 : 84;
  const title = shown ? T(v, '1966 lebten noch 42 Tiere', 'In 1966 only 42 animals were left') : T(v, 'Wie viele sind es 1966?', 'How many will there be in 1966?');
  const ax = chart(v, b, { title, accent: shown ? red : tone, x0: 1944, x1: 1967, y1: 12000, xTicks: [1945, 1950, 1955, 1960, 1965], yTicks: [0, 3000, 6000, 9000], xLabel: '', yLabel: T(v, 'Rentiere', 'reindeer'), extraBottom: ex });
  axisText(v, ax, T(v, 'Jahr', 'year'));
  curve(v, ax, Math.min(yr, 1963), herd, withAlpha(blue, 0.6), { x0: 1944, width: 2.6, dash: [6, 4] });
  if (shown && yr > 1963) {
    g.strokeStyle = red;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(ax.X(1963), ax.Y(6000));
    for (const x of [1964, yr]) g.lineTo(ax.X(x), ax.Y(42));
    g.stroke();
  }
  for (const [x, c] of COUNTS) {
    if (x > yr) continue;
    disc(g, ax.X(x), ax.Y(c), 6.5, x === 1966 ? red : blue);
    label(v, num(c), ax.X(x) - (x === 1944 ? -10 : 10), ax.Y(c) - 12, { size: 13, weight: 700, align: x === 1944 ? 'left' : 'right' });
  }
  // Tipp für 1966
  const px = ax.X(1966);
  const py = ax.Y(tip);
  if (yr >= 1963 || shown) dashed(v, tone, [ax.X(1963), ax.Y(6000)], [px, py]);
  disc(g, px, py, 10, '#ffffff');
  disc(g, px, py, 7.5, tone);
  const pw = f.narrow ? 92 : 106;
  plate(v, { x: px - pw - 14, y: clampTo(py - 13, ax.top, ax.bottom - 28), w: pw, h: 26 }, `${T(v, 'Tipp', 'guess')}: ${num(tip)}`, tone, 13, true);
  v.grab('tipp66', { x: px - pw - 16, y: ax.top - 10, w: pw + 34, h: ax.bottom - ax.top + 20 }, (_, yy) => set({ tr: clampTo(Math.round(((ax.bottom - yy) / (ax.bottom - ax.top)) * 120) * 100, 0, 12000) }));
  const say = shown
    ? T(v, 'Im Winter 1963/64 starb fast die ganze Herde. Die Flechten waren abgeweidet und der Winter war hart. Wie viel welcher Grund zählt, ist umstritten.', 'In the winter of 1963/64 almost the whole herd died. The lichens had been grazed down and the winter was harsh. How much each cause counts is disputed.')
    : yr < 1963
      ? T(v, 'Schiebe das Jahr bis 1963 und trage die Zählungen ein.', 'Move the year to 1963 and enter the counts.')
      : T(v, 'Ziehe den Punkt auf deine Vermutung für 1966. Decke danach auf.', 'Drag the dot to your guess for 1966. Then reveal.');
  paragraph(v, say, b.x + 14, ax.bottom + 42, b.w - 28, { size: 14.5, maxH: b.y + b.h - ax.bottom - 48 });
}

export function drawTaskPic(v: PanelView, r: Rect, pics: readonly string[]): void {
  photoRow(v, r, pics);
}
