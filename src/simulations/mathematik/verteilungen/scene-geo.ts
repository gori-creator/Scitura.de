/**
 * Ansicht „Erster Treffer“ (geometrisch): Versuch für Versuch, beide
 * Zählweisen und die Gedächtnislosigkeit.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, panel, pl, pc, table, text, titleRow, veilCard, wrap, type Base, type Message, type View, fitSize } from './common';
import { barChart, legend } from './chart';
import { failsPmf, geoCdf, geoMemory, geoMinTrials, geoMoments, geoPmf, roundedAt, roundedAtLeast, roundedRows, trialsUntilHit } from './model';
import { drawTiles } from './tiles';

export interface GeoState {
  p: number;
  k: number;
  /** schon beobachtete Fehlversuche */
  m: number;
  /** Zählweise: Nummer des Treffers (ab 1) oder Fehlversuche (ab 0) */
  count: 'versuch' | 'fehl';
  seed: number;
  /** schon gezeigte Versuche */
  shown: number;
}

export function geoData(s: GeoState) {
  const fails = s.count === 'fehl';
  const k = fails ? s.k : Math.max(1, s.k);
  const need = geoMinTrials(s.p, 0.95);
  const last = Math.min(30, Math.max(8, need, fails ? k : k));
  const first = fails ? 0 : 1;
  const pmf = fails ? (i: number) => failsPmf(s.p, i) : (i: number) => geoPmf(s.p, i);
  const rows = roundedRows(pmf, last).slice(first);
  const seq = trialsUntilHit(s.p, s.seed);
  return { fails, k, first, last, pmf, rows, seq, shown: Math.min(s.shown, seq.length) };
}

export function geoMessage(b: Base, s: GeoState): Message {
  const d = geoData(s);
  const done = d.shown === d.seq.length && d.seq[d.seq.length - 1] === true;
  if (b.veiled) return { tone: 'info', text: b.say(`p = ${b.fmt.num(s.p, 2)}, Versuche unabhängig. Rechne selbst.`, `p = ${b.fmt.num(s.p, 2)}, independent trials. Work it out yourself.`) };
  const head = done
    ? b.say(`Erster Treffer im ${d.seq.length}. Versuch.`, `First hit on trial ${d.seq.length}.`)
    : d.shown === 0
      ? b.say('Noch kein Versuch gespielt.', 'No trial played yet.')
      : b.say(`${d.shown} ${pl(d.shown, 'Versuch', 'Versuche')} ohne Treffer.`, `${d.shown} ${pl(d.shown, 'trial', 'trials')} without a hit.`);
  return {
    tone: done ? 'ok' : 'info',
    text: head + b.say(' Egal wie lange du schon wartest: Die Chance beim nächsten Versuch bleibt p.', ' However long you have been waiting, the chance on the next trial stays p.'),
  };
}

export function geoResult(b: Base, s: GeoState): string {
  const d = geoData(s);
  const at = roundedAt(d.pmf, d.k);
  const mom = geoMoments(s.p);
  const mean = d.fails ? mom.mean - 1 : mom.mean;
  const name = d.fails ? 'Y' : 'X';
  return b.say(
    `P(${name} = ${d.k}) ≈ ${pc(b, at.p)}, P(${name} ≤ ${d.k}) ≈ ${pc(b, at.c)}, P(${name} ≥ ${d.k}) ≈ ${pc(b, roundedAtLeast(d.pmf, d.k))}; E(${name}) ≈ ${b.fmt.num(mean, 2)}`,
    `P(${name} = ${d.k}) ≈ ${pc(b, at.p)}, P(${name} ≤ ${d.k}) ≈ ${pc(b, at.c)}, P(${name} ≥ ${d.k}) ≈ ${pc(b, roundedAtLeast(d.pmf, d.k))}; E(${name}) ≈ ${b.fmt.num(mean, 2)}`,
  );
}

function trials(v: View, r: Rect, d: ReturnType<typeof geoData>): void {
  panel(v, r, 0.035);
  text(v, v.say('Versuch für Versuch (✓ Treffer, ✗ kein Treffer)', 'Trial by trial (✓ hit, ✗ no hit)'), r.x + 8, r.y + 15, { size: 12, color: v.th.muted });
  const size = v.compact ? 24 : 26;
  const cols = Math.floor((r.w - 12) / size);
  const rows = Math.max(1, Math.floor((r.h - 26) / size));
  const max = cols * rows;
  const first = Math.max(0, d.shown - max);
  const g = v.g;
  for (let i = first; i < d.shown; i++) {
    const j = i - first;
    const x = r.x + 6 + (j % cols) * size + size / 2;
    const y = r.y + 22 + Math.floor(j / cols) * size + size / 2;
    const hit = d.seq[i]!;
    g.save();
    g.beginPath();
    g.arc(x, y, size * 0.42, 0, Math.PI * 2);
    g.fillStyle = withAlpha(hit ? v.th.series[2]! : v.th.text, hit ? 0.35 : 0.08);
    g.fill();
    g.strokeStyle = hit ? v.th.series[2]! : withAlpha(v.th.text, 0.45);
    g.lineWidth = hit ? 2.4 : 1.2;
    g.stroke();
    g.restore();
    text(v, hit ? '✓' : '✗', x, y + 0.5, { size: 14, weight: 700, align: 'center', base: 'middle', color: hit ? v.th.series[2]! : v.th.muted });
  }
  if (first > 0) text(v, v.say(`${first} frühere ausgeblendet`, `${first} earlier ones hidden`), r.x + r.w - 8, r.y + 15, { size: 12, color: v.th.muted, align: 'right' });
}

function memory(v: View, r: Rect, s: GeoState): void {
  panel(v, r, 0.05);
  const tail = (k: number) => 1 - geoCdf(s.p, k);
  const k = Math.max(1, s.k);
  const lines = [
    v.say(`Von Anfang an: P(noch kein Treffer in ${k} ${pl(k, 'Versuch', 'Versuchen')}) ≈ ${pc(v, 100 * tail(k))}`, `From the start: P(no hit in ${k} ${pl(k, 'trial', 'trials')}) ≈ ${pc(v, 100 * tail(k))}`),
    v.say(`Nach ${s.m} ${pl(s.m, 'Fehlversuch', 'Fehlversuchen')}: P(in den nächsten ${k} wieder keiner) ≈ ${pc(v, 100 * geoMemory(s.p, s.m, k))}`, `After ${s.m} ${pl(s.m, 'miss', 'misses')}: P(none in the next ${k} either) ≈ ${pc(v, 100 * geoMemory(s.p, s.m, k))}`),
  ];
  let y = r.y + 6;
  lines.forEach((l) => {
    let size = v.compact ? 12 : 12.5;
    let w = wrap(v, l, r.w - 16, size);
    while (w.length > 2 && size > 11) {
      size -= 0.5;
      w = wrap(v, l, r.w - 16, size);
    }
    w.forEach((ln) => {
      text(v, ln, r.x + 8, y + 12, { size: fitSize(v, ln, r.w - 16, size) });
      y += 16;
    });
    y += 2;
  });
}

export function drawGeo(v: View, r: Rect, s: GeoState): void {
  const d = geoData(s);
  titleRow(v, v.say('Erster Treffer (geometrisch)', 'First hit (geometric)'), r.w);
  const bottom = footer(v, r, geoMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['wuerfel', 'muenze']);
  const m = a.main;
  // Höhe nach der Zahl der Versuche des ganzen Laufs (bleibt beim Abspielen gleich)
  const size = v.compact ? 24 : 26;
  const need = Math.ceil(d.seq.length / Math.floor((m.w - 12) / size));
  const stripH = 30 + Math.min(Math.max(1, need), 3) * size;
  trials(v, { x: m.x, y: m.y, w: m.w, h: stripH }, d);
  const rest: Rect = { x: m.x, y: m.y + stripH + 8, w: m.w, h: m.h - stripH - 8 };
  if (v.veiled) return veilCard(v, rest);
  const memH = v.compact ? 74 : 52;
  memory(v, { x: rest.x, y: rest.y, w: rest.w, h: memH }, s);
  const body: Rect = { x: rest.x, y: rest.y + memH + 8, w: rest.w, h: rest.h - memH - 8 };
  const tableH = Math.min(body.h * 0.44, 24 + 17 * Math.min(8, d.rows.length) + 4);
  const name = d.fails ? 'Y' : 'X';
  const lh = legend(v, body.x, body.y, body.w, [
    { label: `P(${name} = k)`, color: v.th.series[0]!, style: 'bar' },
    { label: `k = ${d.k}`, color: v.th.series[1]!, style: 'bar' },
  ]);
  barChart(v, { x: body.x, y: body.y + lh, w: body.w, h: body.h - lh - tableH - 4 }, {
    values: d.rows.map((row) => d.pmf(row.k)),
    start: d.first,
    hi: d.k,
    xLabel: d.fails ? v.say('k = Fehlversuche vor dem Treffer', 'k = misses before the hit') : v.say('k = Nummer des Versuchs', 'k = number of the trial'),
    yLabel: `P(${name} = k) in %`,
  });
  table(v, { x: body.x, y: body.y + body.h - tableH, w: body.w, h: tableH }, [
    { head: 'k', cells: d.rows.map((row) => String(row.k)) },
    { head: `P(${name} = k)`, cells: d.rows.map((row) => pc(v, row.p)) },
    { head: `P(${name} ≤ k)`, cells: d.rows.map((row) => pc(v, row.c)) },
  ], d.k - d.first);
}
