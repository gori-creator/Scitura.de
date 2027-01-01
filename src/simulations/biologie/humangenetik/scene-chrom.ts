/** Ansichten: Karyogramm auswerten, Rot-Grün-Sehschwäche nachstellen. */
import { seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chipRow, drawChromosome, frame, label, loc, paragraph, photo, split, type ChromatidPiece, type PanelView } from '../../../sim-core/bio';
import { CHROMOSOMES, counts, dots, FINDINGS, onDigit, pairColors, PLATES, seen, SIGHTS, total, type Finding, type Sight } from './model';
import { FINDING_NAMES, FINDING_TEXT, SIGHT_NAMES, SIGHT_TEXT } from './names';

/** Reihen wie in einem gedruckten Karyogramm */
const ROWS: readonly (readonly string[])[] = [
  ['1', '2', '3', '4', '5', '6'],
  ['7', '8', '9', '10', '11', '12'],
  ['13', '14', '15', '16', '17', '18'],
  ['19', '20', '21', '22', 'X', 'Y'],
];
/** Bänder aus dunklen und hellen Stücken, für beide Chromosomen eines Paars gleich */
function bands(name: string, dark: string, light: string): ChromatidPiece[] {
  const r = seededRandom(name.charCodeAt(0) * 131 + name.length * 977 + (Number(name) || 50) * 17);
  const n = Math.max(4, Math.round(CHROMOSOMES[name]![0] / 17));
  const cuts = Array.from({ length: n }, () => 0.5 + r());
  const sum = cuts.reduce((a, b) => a + b, 0);
  let t = 0;
  return cuts.map((c, i) => ({ to: i === n - 1 ? 1 : (t += c / sum), color: i % 2 ? dark : light }));
}
export function drawKaryogram(v: PanelView, r: Rect, f: Finding, mark = false): void {
  const g = v.g;
  const c = counts(f);
  const cw = r.w / 6;
  // kleine Aufgabenbilder: nur die letzte Reihe, dafür groß
  const small = r.h < 210;
  const rows = small ? ROWS.slice(3) : ROWS;
  const need = rows.map((row) => Math.max(...row.map((n) => CHROMOSOMES[n]![0])));
  const k = Math.min((r.h - rows.length * 24 - (small ? 24 : 0)) / need.reduce((a, b) => a + b, 0), small ? 1 : (cw * 1.2) / 249);
  const wd = Math.max(3, Math.min(cw * 0.085, 7.5));
  const gap = (r.h - k * need.reduce((a, b) => a + b, 0) - rows.length * 20 - (small ? 22 : 0)) / rows.length;
  const dark = v.th.dark ? '#9fb2d8' : '#39507e';
  const light = v.th.dark ? '#4b5f8a' : '#c3d0ea';
  let y = r.y;
  if (small) label(v, T(v, 'Chromosomen 1 bis 18: jeweils zweimal', 'Chromosomes 1 to 18: two each'), r.x + r.w / 2, r.y + r.h - 9, { size: 13, align: 'center', color: v.th.muted });
  rows.forEach((row, j) => {
    const base = y + k * need[j]!;
    row.forEach((name, i) => {
      const [mb, cen] = CHROMOSOMES[name]!;
      const n = c[name]!;
      const cx = r.x + (i + 0.5) * cw;
      const step = Math.min(wd * 4.1, (cw - wd * 3) / Math.max(1, n - 1 || 1));
      const odd = name === 'X' || name === 'Y' ? f !== 'mann' && f !== 'frau' && (name === 'X' || n > 0) && f !== 'trisomie21' : n !== 2;
      if (mark && odd) {
        g.fillStyle = withAlpha(v.th.series[3]!, 0.24);
        g.beginPath();
        g.ellipse(cx, base - (k * mb) / 2, cw * 0.48, (k * mb) / 2 + 9, 0, 0, Math.PI * 2);
        g.fill();
      }
      const pieces = bands(name, dark, light);
      for (let q = 0; q < n; q++) drawChromosome(g, v.th, cx + (q - (n - 1) / 2) * step, base - k * mb + k * cen, { length: k * mb, width: wd, centromere: cen / mb, chromatids: [pieces, pieces] });
      g.strokeStyle = withAlpha(v.th.text, 0.35);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(cx - cw * 0.36, base + 5);
      g.lineTo(cx + cw * 0.36, base + 5);
      g.stroke();
      label(v, name, cx, base + 15, { size: 13, weight: 650, align: 'center' });
    });
    y = base + 20 + gap;
  });
}
export function drawKaryotype(v: PanelView, r: Rect, nr: number, f: Finding, guess: string): void {
  const fr = frame(r);
  const [a, b] = split(r, fr, 0.6, 0.58);
  const right = guess === f && !v.hide;
  card(v, a, v.th.series[0]!);
  const y = cardTitle(v, a, T(v, `Karyogramm ${nr}: Chromosomen einer Körperzelle`, `Karyogram ${nr}: chromosomes of a body cell`), v.th.series[0]!, T(v, `Karyogramm ${nr}`, `Karyogram ${nr}`));
  drawKaryogram(v, { x: a.x + 8, y: y + 2, w: a.w - 16, h: a.y + a.h - y - 10 }, f, right);
  card(v, b, v.th.series[4]!);
  const x = b.x + fr.inner;
  const w = b.w - 2 * fr.inner;
  let cy = cardTitle(v, b, T(v, 'Zähle und entscheide', 'Count and decide'), v.th.series[4]!) + 4;
  cy += chipRow(v, x, cy, w, FINDINGS.map((k) => ({ id: `tipp-${k}`, name: FINDING_NAMES[k], on: guess === k, color: v.hide || guess !== k ? v.th.series[4]! : right ? v.th.series[2]! : v.th.series[1]! })), fr.narrow ? 2 : 1) + 10;
  const maxH = b.y + b.h - fr.inner - cy;
  const t = right
    ? `${T(v, `Stimmt: ${total(f)} Chromosomen.`, `Correct: ${total(f)} chromosomes.`)} ${loc(v, FINDING_TEXT[f])}`
    : guess && !v.hide
      ? T(v, 'Noch nicht. Prüfe jedes Paar und vergleiche X und Y.', 'Not yet. Check every pair and compare X and Y.')
      : T(v, 'Im Karyogramm liegen gleiche Chromosomen nebeneinander, der Größe nach geordnet. Schau, ob jede Nummer zweimal da ist.', 'In a karyogram matching chromosomes lie side by side, sorted by size. See whether every number is present twice.');
  paragraph(v, t, x, cy, w, { size: 14, maxH });
}

/* ---------- Farben sehen ---------- */
const tone = (c: readonly number[]): string => `rgb(${c[0]},${c[1]},${c[2]})`;
const plates = new Map<string, { x: number; y: number; r: number; color: string }[]>();
function plateDots(nr: number, s: Sight): { x: number; y: number; r: number; color: string }[] {
  const key = `${nr}-${s}`;
  const known = plates.get(key);
  if (known) return known;
  const text = PLATES[nr - 1]!;
  const list = dots(nr).map((d) => {
    const pair = pairColors(d.k);
    return { ...d, color: tone(seen(onDigit(text, d.x, d.y) ? pair.red : pair.green, s)) };
  });
  plates.set(key, list);
  return list;
}
/** Foto mit umgerechneten Farben, je Bild und Sehweise einmal berechnet */
let filtered: { src: unknown; sight: Sight; out: HTMLCanvasElement } | null = null;
function photoSeen(v: PanelView, key: string, r: Rect, s: Sight): void {
  const img = v.image(key);
  if (!img) {
    // Ersatzgrafik: Beere mit Kelch
    const g = v.g;
    const k = Math.min(r.w, r.h);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    g.fillStyle = tone(seen([200, 30, 30], s));
    g.beginPath();
    g.moveTo(cx - k * 0.34, cy - k * 0.15);
    g.bezierCurveTo(cx - k * 0.38, cy + k * 0.15, cx - k * 0.12, cy + k * 0.42, cx, cy + k * 0.42);
    g.bezierCurveTo(cx + k * 0.12, cy + k * 0.42, cx + k * 0.38, cy + k * 0.15, cx + k * 0.34, cy - k * 0.15);
    g.fill();
    g.fillStyle = tone(seen([110, 150, 60], s));
    g.beginPath();
    g.ellipse(cx, cy - k * 0.17, k * 0.38, k * 0.09, 0, 0, Math.PI * 2);
    g.fill();
    return;
  }
  if (s === 'normal') {
    photo(v, key, r);
    return;
  }
  if (filtered?.src !== img || filtered.sight !== s) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, c.width, c.height);
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const q = seen([d[i]!, d[i + 1]!, d[i + 2]!], s);
      d[i] = q[0];
      d[i + 1] = q[1];
      d[i + 2] = q[2];
    }
    g.putImageData(data, 0, 0);
    filtered = { src: img, sight: s, out: c };
  }
  const k = Math.min(r.w / img.width, r.h / img.height);
  v.g.drawImage(filtered.out, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
}
export function drawSight(v: PanelView, r: Rect, nr: number, s: Sight): void {
  const g = v.g;
  const th = v.th;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.47);
  card(v, a, th.series[3]!);
  const y = cardTitle(v, a, T(v, 'Farbtafel und Walderdbeere', 'Colour plate and wild strawberry'), th.series[3]!) + 2;
  const h = a.y + a.h - y - 10;
  const w = a.w - 2 * f.inner;
  // breite Ansicht: Tafel oben, Beere darunter; Handy: nebeneinander
  const rad = f.narrow ? Math.min(h / 2, w * 0.36) : Math.min(w / 2, h * 0.37);
  const cx = f.narrow ? a.x + f.inner + rad : a.x + a.w / 2;
  const cy = f.narrow ? y + h / 2 : y + rad;
  g.fillStyle = tone(seen([246, 241, 228], s));
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fill();
  for (const d of plateDots(nr, s)) {
    g.fillStyle = d.color;
    g.beginPath();
    g.arc(cx + d.x * rad, cy + d.y * rad, d.r * rad, 0, Math.PI * 2);
    g.fill();
  }
  const pw = w - 2 * rad - 10;
  photoSeen(v, 'walderdbeere', f.narrow ? { x: cx + rad + 10, y: cy - Math.min(pw, h) / 2, w: pw, h: Math.min(pw, h) } : { x: a.x + f.inner, y: cy + rad + 8, w, h: h - 2 * rad - 8 }, s);

  card(v, b, th.series[0]!);
  const x = b.x + f.inner;
  const bw = b.w - 2 * f.inner;
  let yy = cardTitle(v, b, T(v, 'Wie sieht das Auge?', 'How does the eye see it?'), th.series[0]!) + 4;
  yy += chipRow(v, x, yy, bw, SIGHTS.map((k) => ({ id: `sicht-${k}`, name: SIGHT_NAMES[k], on: k === s, color: th.series[0]! })), 1) + 10;
  const bottom = b.y + b.h - f.inner;
  const gridH = 66;
  const maxH = bottom - yy - gridH - 8;
  paragraph(v, `${loc(v, SIGHT_TEXT[s])} ${T(v, 'Das ist eine Nachbildung, kein Sehtest.', 'This is a simulation, not an eye test.')}`, x, yy, bw, { size: 13.5, maxH });
  // je 100 Männer und Frauen
  const half = (bw - 14) / 2;
  (['m', 'f'] as const).forEach((sex, i) => {
    const px = x + i * (half + 14);
    const t = sex === 'm' ? T(v, '8 von 100 Männern', '8 in 100 men') : T(v, '1 von 200 Frauen', '1 in 200 women');
    label(v, t, px, bottom - gridH + 6, { size: 13, weight: 650 });
    const n = sex === 'm' ? 100 : 200;
    const cols = sex === 'm' ? 20 : 25;
    const st = Math.min(half / cols, 44 / (n / cols));
    for (let k = 0; k < n; k++) {
      const on = sex === 'm' ? k % 13 === 6 : k === 87;
      g.fillStyle = on ? th.series[4]! : withAlpha(th.text, 0.16);
      const qx = px + ((k % cols) + 0.5) * st;
      const qy = bottom - gridH + 20 + (Math.floor(k / cols) + 0.5) * st;
      g.beginPath();
      if (sex === 'm') g.rect(qx - st * 0.36, qy - st * 0.36, st * 0.72, st * 0.72);
      else g.arc(qx, qy, st * 0.38, 0, Math.PI * 2);
      g.fill();
    }
  });
}
