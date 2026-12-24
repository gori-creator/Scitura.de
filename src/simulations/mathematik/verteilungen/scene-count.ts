/**
 * Ansicht „Zählen“: Ereignisse auf Zeitachsen oder Flächen, Häufigkeiten aus
 * vielen Abschnitten neben der Poisson-Verteilung.
 */
import { seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, paragraph, pl, panel, pc, table, text, titleRow, veilCard, type Base, type Message, type TableCol, type Txt, type View, L } from './common';
import { barChart, legend } from './chart';
import { histogram, INTERVALS, mean, poissonKMax, poissonPmf, roundedRows, roundedAt, roundedAtLeast, simulatePoisson } from './model';
import { drawTiles, type ImageKey } from './tiles';

export const SITUATIONS = ['anruf', 'auto', 'fehler', 'rosinen', 'zerfall'] as const;
export type SitId = (typeof SITUATIONS)[number];

export interface SitInfo {
  name: Txt;
  /** was gezählt wird (Mehrzahl) */
  what: Txt;
  one: Txt;
  /** ein Abschnitt (Einzahl) */
  unit: Txt;
  units: Txt;
  tiles: [ImageKey, ImageKey];
  note: Txt;
}
export const SIT: Record<SitId, SitInfo> = {
  anruf: { name: L('Anrufe', 'Calls'), what: L('Anrufe', 'calls'), one: L('Anruf', 'call'), unit: L('Minute', 'minute'), units: L('Minuten', 'minutes'), tiles: ['headset', 'handy'], note: L('Gilt nur, solange die mittlere Anrufrate gleich bleibt (nicht zur Mittagsspitze).', 'Only valid while the average call rate stays the same (not at the lunchtime peak).') },
  auto: { name: L('Autos', 'Cars'), what: L('Autos', 'cars'), one: L('Auto', 'car'), unit: L('Minute', 'minute'), units: L('Minuten', 'minutes'), tiles: ['autoOben', 'ampel'], note: L('Hinter einer Ampel kommen Autos in Gruppen – dann passt das Modell nicht.', 'Behind traffic lights cars come in groups – then the model does not fit.') },
  fehler: { name: L('Tippfehler', 'Typos'), what: L('Fehler', 'typos'), one: L('Fehler', 'typo'), unit: L('Seite', 'page'), units: L('Seiten', 'pages'), tiles: ['buch', 'lupe'], note: L('Gilt, wenn Fehler unabhängig voneinander entstehen.', 'Valid if the typos arise independently of each other.') },
  rosinen: { name: L('Rosinen', 'Raisins'), what: L('Rosinen', 'raisins'), one: L('Rosine', 'raisin'), unit: L('Stück', 'slice'), units: L('Stücke', 'slices'), tiles: ['rosinenkuchen', 'brot'], note: L('Gilt, wenn der Teig gut gerührt ist und die Rosinen sich nicht gegenseitig verdrängen.', 'Valid if the dough is well mixed and raisins do not push each other aside.') },
  zerfall: { name: L('Zerfälle', 'Decays'), what: L('Zerfälle', 'decays'), one: L('Zerfall', 'decay'), unit: L('Sekunde', 'second'), units: L('Sekunden', 'seconds'), tiles: ['zaehlrohr', 'zaehlgeraet'], note: L('Gilt, solange das Präparat kaum schwächer wird (lange Halbwertszeit).', 'Valid while the source barely weakens (long half-life).') },
};

export interface CountState {
  sit: SitId;
  lam: number;
  /** Stufe der Abschnittszahl */
  st: number;
  k: number;
  seed: number;
}

export function countData(s: CountState) {
  const m = INTERVALS[s.st]!;
  const run = simulatePoisson(s.lam, m, s.seed, 5);
  const kMax = Math.min(30, Math.max(poissonKMax(s.lam), s.k));
  const hist = histogram(run.counts, kMax);
  const theory = roundedRows((i) => poissonPmf(s.lam, i), kMax);
  const observed = roundedRows((i) => (hist.freq[i] ?? 0) / m, kMax);
  return { m, run, kMax, hist, theory, observed, mean: mean(run.counts) };
}

const pmf = (s: CountState) => (i: number) => poissonPmf(s.lam, i);

export function countMessage(b: Base, s: CountState): Message {
  const d = countData(s);
  const info = SIT[s.sit];
  const u = (d.m === 1 ? info.unit : info.units)[b.lang];
  if (b.veiled) return { tone: 'info', text: b.say(`${d.m} ${u} beobachtet. Rechne selbst mit λ = ${b.fmt.num(s.lam, 1)}.`, `${d.m} ${u} observed. Work it out yourself with λ = ${b.fmt.num(s.lam, 1)}.`) };
  const total = d.run.counts.reduce((a, c) => a + c, 0);
  const base = b.say(`${d.m} ${u}, zusammen ${total} ${pl(total, info.one.de, info.what.de)}: im Mittel ${b.fmt.num(d.mean, 2)} je ${info.unit.de} (Modell: λ = ${b.fmt.num(s.lam, 1)}).`, `${d.m} ${u}, ${total} ${pl(total, info.one.en, info.what.en)} in total: on average ${b.fmt.num(d.mean, 2)} per ${info.unit.en} (model: λ = ${b.fmt.num(s.lam, 1)}).`);
  const tail = d.m < 20 ? b.say(' Wenige Abschnitte schwanken stark.', ' A few sections fluctuate a lot.') : d.m < 200 ? b.say(' λ ist ein Mittelwert, keine feste Zahl je Abschnitt.', ' λ is an average, not a fixed number per section.') : b.say(' Die Säulen nähern sich den Punkten.', ' The bars approach the dots.');
  return { tone: 'info', text: base + tail };
}

export function countResult(b: Base, s: CountState): string {
  const at = roundedAt(pmf(s), s.k);
  const v = b.say('P(X = {k}) ≈ {a}, P(X ≤ {k}) ≈ {b}, P(X ≥ {k}) ≈ {c}; Erwartungswert und Varianz λ = {l}', 'P(X = {k}) ≈ {a}, P(X ≤ {k}) ≈ {b}, P(X ≥ {k}) ≈ {c}; mean and variance λ = {l}');
  return v
    .replace(/\{k\}/g, String(s.k))
    .replace('{a}', pc(b, at.p))
    .replace('{b}', pc(b, at.c))
    .replace('{c}', pc(b, roundedAtLeast(pmf(s), s.k)))
    .replace('{l}', b.fmt.num(s.lam, 1));
}

/** Ereignisse der ersten Abschnitte zeichnen. */
function strip(v: View, r: Rect, s: CountState, d: ReturnType<typeof countData>): void {
  const events = d.run.events.slice(0, v.compact ? 3 : 5);
  const info = SIT[s.sit];
  const g = v.g;
  const color = v.th.series[1]!;
  panel(v, r, 0.035);
  const shown = events.length;
  text(v, v.say(`Erste ${shown === 1 ? info.unit.de : `${shown} ${info.units.de}`}, rechts die Anzahl`, `First ${shown === 1 ? info.unit.en : `${shown} ${info.units.en}`}, count on the right`), r.x + 8, r.y + 15, { size: 12, color: v.th.muted });
  const top = r.y + 22;
  const h = r.h - 26;
  if (s.sit === 'rosinen') {
    const size = Math.min(h - 18, (r.w - 16) / shown - 8);
    events.forEach((ev, i) => {
      const x = r.x + 8 + i * ((r.w - 16) / shown) + ((r.w - 16) / shown - size) / 2;
      g.save();
      g.fillStyle = withAlpha(v.th.series[3]!, 0.3);
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      g.fillRect(x, top, size, size);
      g.strokeRect(x, top, size, size);
      const rnd = seededRandom(s.seed * 31 + i + 1);
      g.fillStyle = color;
      for (const e of ev) {
        g.beginPath();
        g.arc(x + 4 + e * (size - 8), top + 4 + rnd() * (size - 8), 3.2, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      text(v, String(ev.length), x + size / 2, top + size + 14, { size: 13, weight: 700, align: 'center' });
    });
    return;
  }
  const rowH = h / Math.max(shown, 1);
  events.forEach((ev, i) => {
    const y = top + i * rowH + rowH / 2;
    const x0 = r.x + 24;
    const x1 = r.x + r.w - 34;
    text(v, String(i + 1), r.x + 10, y, { size: 12, color: v.th.muted, base: 'middle' });
    g.save();
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x0, y);
    g.lineTo(x1, y);
    g.moveTo(x0, y - 5);
    g.lineTo(x0, y + 5);
    g.moveTo(x1, y - 5);
    g.lineTo(x1, y + 5);
    g.stroke();
    g.fillStyle = color;
    for (const e of ev) {
      g.beginPath();
      g.arc(x0 + e * (x1 - x0), y, Math.min(4.5, rowH * 0.34), 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    text(v, String(ev.length), r.x + r.w - 14, y, { size: 13, weight: 700, align: 'center', base: 'middle' });
  });
}

export function drawCount(v: View, r: Rect, s: CountState): void {
  const d = countData(s);
  const info = SIT[s.sit];
  titleRow(v, v.say(`Zählen: ${info.name.de} pro ${info.unit.de} (Poisson)`, `Counting: ${info.name.en} per ${info.unit.en} (Poisson)`), r.w);
  const bottom = footer(v, r, countMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, info.tiles);
  const m = a.main;
  const stripH = v.compact ? 86 : Math.min(140, m.h * 0.3);
  strip(v, { x: m.x, y: m.y, w: m.w, h: stripH }, s, d);
  let y = m.y + stripH + 6;
  // Die Voraussetzung steht am Handy unter der Bühne („Modell und Grenzen“)
  if (!v.compact) y += paragraph(v, info.note[v.lang], m.x, y, m.w, { size: 12, color: v.th.muted }) + 4;
  const rest: Rect = { x: m.x, y, w: m.w, h: m.y + m.h - y };
  if (v.veiled) return veilCard(v, rest);
  const tableH = Math.min(rest.h * (v.compact ? 0.4 : 0.42), 24 + 17 * Math.min(8, d.kMax + 1) + 4);
  const lh = legend(v, rest.x, rest.y, rest.w, [
    { label: v.say(`beobachtet`, `observed`), color: v.th.series[0]!, style: 'bar' },
    { label: 'Poisson', color: v.th.series[3]!, style: 'dot' },
    { label: v.say(`k = ${s.k}`, `k = ${s.k}`), color: v.th.series[1]!, style: 'bar' },
  ]);
  barChart(
    v,
    { x: rest.x, y: rest.y + lh, w: rest.w, h: rest.h - lh - tableH - 4 },
    { values: d.hist.freq.map((f) => f / d.m), marks: d.theory.map((row) => poissonPmf(s.lam, row.k)), hi: s.k, xLabel: v.say(`k = Anzahl je ${info.unit.de}`, `k = number per ${info.unit.en}`), yLabel: v.say('Anteil in %', 'share in %') },
  );
  const cols: TableCol[] = [{ head: 'k', cells: d.theory.map((row) => String(row.k)) }];
  if (!v.compact) cols.push({ head: v.say('Anzahl', 'count'), cells: d.hist.freq.map(String) });
  cols.push(
    { head: v.say('beobachtet', 'observed'), cells: d.observed.map((row) => pc(v, row.p, 1)), color: v.th.series[0]! },
    { head: 'P(X = k)', cells: d.theory.map((row) => pc(v, row.p)) },
    { head: 'P(X ≤ k)', cells: d.theory.map((row) => pc(v, row.c)) },
  );
  table(v, { x: rest.x, y: rest.y + rest.h - tableH, w: rest.w, h: tableH }, cols, s.k);
}
